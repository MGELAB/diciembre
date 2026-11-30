// Utilidades de las pruebas con Playwright (preinstalado en el entorno; no es dependencia del repo).
import { createReadStream, existsSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, normalize } from "node:path";

const require = createRequire(import.meta.url);

export async function cargarPlaywright() {
  try {
    return require("playwright");
  } catch {
    return import("playwright");
  }
}

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
};

// Servidor estático mínimo: cada prefijo de URL apunta a una carpeta.
export function servir(rutas) {
  const servidor = createServer((req, res) => {
    const ruta = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const prefijo = Object.keys(rutas)
      .sort((a, b) => b.length - a.length)
      .find((p) => ruta.startsWith(p));
    if (prefijo === undefined) {
      res.writeHead(404).end();
      return;
    }
    let archivo = normalize(join(rutas[prefijo], ruta.slice(prefijo.length)));
    if (existsSync(archivo) && statSync(archivo).isDirectory())
      archivo = join(archivo, "index.html");
    if (!archivo.startsWith(normalize(rutas[prefijo])) || !existsSync(archivo)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { "content-type": TIPOS[extname(archivo)] || "application/octet-stream" });
    createReadStream(archivo).pipe(res);
  });
  return new Promise((ok) => {
    servidor.listen(0, "127.0.0.1", () =>
      ok({ servidor, base: `http://127.0.0.1:${servidor.address().port}` }),
    );
  });
}

// Guarda una captura por debajo de un peso máximo, bajando calidad y escala con un canvas.
export async function guardarReducida(
  navegador,
  buffer,
  destino,
  { maxBytes = 1.5 * 1024 * 1024, png = false } = {},
) {
  if (buffer.length <= maxBytes) {
    writeFileSync(destino, buffer);
    return buffer.length;
  }
  const pagina = await navegador.newPage();
  const tipo = png ? "image/png" : "image/jpeg";
  const origen = `data:${png ? "image/png" : "image/jpeg"};base64,${buffer.toString("base64")}`;
  let escala = 1;
  let calidad = 0.8;
  let datos = null;
  for (let intento = 0; intento < 12; intento++) {
    datos = await pagina.evaluate(
      async ({ origen, escala, calidad, tipo }) => {
        const img = new Image();
        img.src = origen;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * escala);
        c.height = Math.round(img.height * escala);
        const ctx = c.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, c.width, c.height);
        return c.toDataURL(tipo, calidad).split(",")[1];
      },
      { origen, escala, calidad, tipo },
    );
    if ((datos.length * 3) / 4 <= maxBytes) break;
    if (!png && calidad > 0.55) calidad -= 0.1;
    else escala *= 0.85;
  }
  await pagina.close();
  const salida = Buffer.from(datos, "base64");
  writeFileSync(destino, salida);
  return salida.length;
}

// Apila varias capturas en una sola imagen (para mostrar encabezado, contenido y pie).
export async function apilar(navegador, buffers) {
  const pagina = await navegador.newPage();
  const datos = await pagina.evaluate(
    async (lista) => {
      const imgs = [];
      for (const b of lista) {
        const img = new Image();
        img.src = `data:image/png;base64,${b}`;
        await img.decode();
        imgs.push(img);
      }
      const sep = 24;
      const c = document.createElement("canvas");
      c.width = Math.max(...imgs.map((i) => i.width));
      c.height = imgs.reduce((a, i) => a + i.height, 0) + sep * (imgs.length - 1);
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#ff00aa";
      ctx.fillRect(0, 0, c.width, c.height);
      let y = 0;
      for (const img of imgs) {
        ctx.drawImage(img, 0, y);
        y += img.height + sep;
      }
      return c.toDataURL("image/png").split(",")[1];
    },
    buffers.map((b) => b.toString("base64")),
  );
  await pagina.close();
  return Buffer.from(datos, "base64");
}

// Registro simple de comprobaciones: imprime y acumula fallos sin cortar la ejecución.
export function crearRegistro() {
  const fallos = [];
  let total = 0;
  return {
    ok(condicion, mensaje) {
      total++;
      if (condicion) console.log(`  ok   ${mensaje}`);
      else {
        fallos.push(mensaje);
        console.log(`  FALLA ${mensaje}`);
      }
    },
    resumen() {
      console.log(`\n${total - fallos.length} de ${total} comprobaciones pasaron.`);
      if (fallos.length) {
        console.log(`Fallaron:\n- ${fallos.join("\n- ")}`);
        process.exitCode = 1;
      }
    },
  };
}
