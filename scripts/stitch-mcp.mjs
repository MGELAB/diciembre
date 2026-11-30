#!/usr/bin/env node
// Cliente mínimo del MCP de Stitch por HTTP. La sesión en la nube no carga `.mcp.json`,
// así que las herramientas se llaman directo. La llave sale de STITCH_API_KEY, nunca de un archivo.
//
// Uso:
//   node scripts/stitch-mcp.mjs tools
//   node scripts/stitch-mcp.mjs call <herramienta> '<json de argumentos>'   (o @ruta/args.json)
//   node scripts/stitch-mcp.mjs call <herramienta> @args.json --out resp.json
import { readFileSync, writeFileSync } from "node:fs";

const ENDPOINT = "https://stitch.googleapis.com/mcp";
const key = process.env.STITCH_API_KEY;
if (!key) {
  console.error("Falta STITCH_API_KEY en el entorno.");
  process.exit(2);
}

async function rpc(method, params, timeoutMs) {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "X-Goog-Api-Key": key,
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method, params }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  let text = await res.text();
  if (text.trimStart().startsWith("event:") || text.trimStart().startsWith("data:")) {
    text = text
      .split("\n")
      .filter((l) => l.startsWith("data:"))
      .map((l) => l.slice(5))
      .join("\n");
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 500)}`);
  const body = JSON.parse(text);
  if (body.error) throw new Error(`MCP: ${JSON.stringify(body.error)}`);
  return body.result;
}

const [cmd, name, rawArgs, ...rest] = process.argv.slice(2);
const outIdx = rest.indexOf("--out");
const outFile = outIdx >= 0 ? rest[outIdx + 1] : null;

if (cmd === "tools") {
  const { tools } = await rpc("tools/list", {}, 60_000);
  for (const t of tools) console.log(`${t.name}\n  ${JSON.stringify(t.inputSchema)}\n`);
} else if (cmd === "call" && name) {
  const src = rawArgs?.startsWith("@") ? readFileSync(rawArgs.slice(1), "utf8") : rawArgs || "{}";
  // Las generaciones tardan minutos; un timeout no significa que no se creó (ver list_screens).
  const result = await rpc("tools/call", { name, arguments: JSON.parse(src) }, 600_000);
  const out = JSON.stringify(result, null, 1);
  if (outFile) {
    writeFileSync(outFile, out);
    console.log(`Respuesta guardada en ${outFile} (${out.length} caracteres)`);
  } else {
    console.log(out);
  }
} else {
  console.error("Uso: stitch-mcp.mjs tools | call <herramienta> '<json>' [--out archivo]");
  process.exit(2);
}
