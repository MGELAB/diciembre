// Genera dist/assets/og-diciembre.jpg (1200×630) para la vista previa de WhatsApp y redes (plan D8b).
// Usa Playwright, que viene instalado en el entorno (no es dependencia del repo).
// Uso: npm run build:og
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { mandorla } from "../src/motivos.mjs";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require("playwright");
} catch {
  pw = await import("playwright");
}

const contenido = JSON.parse(readFileSync(join(RAIZ, "src/data/contenido.json"), "utf8"));
const { podcasts } = JSON.parse(readFileSync(join(RAIZ, "src/data/podcasts.json"), "utf8"));
const portada = (id) =>
  pathToFileURL(join(RAIZ, "dist", podcasts.find((p) => p.id === id).portada.local)).href;
// Mismo cuidado que en el hero: Adviento ES y EN no van juntas.
const filas = [
  ["adviento-guadalupano", "novena-guadalupe", "aventuras-juan-diego", "las-posadas"],
  ["secretos-del-tepeyac", "novena-navidad", "advent-english", "salmozzzz"],
  ["novena-san-juan-diego", "oraciones-de-la-noche", "here-is-told", "novena-navidad-ninos"],
];

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,400;0,700;1,400&family=Montserrat:wght@400;700&display=swap">
<style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:radial-gradient(circle at 25% 35%,#103b46 0%,#0b2a33 70%);font-family:Montserrat,sans-serif;color:#feffec;position:relative}
.estrellas{position:absolute;inset:0;background-image:radial-gradient(2px 2px at 8% 14%,#f2c43d,transparent),radial-gradient(1.5px 1.5px at 30% 8%,#feffec,transparent),radial-gradient(2px 2px at 44% 80%,#f2c43d,transparent),radial-gradient(1.5px 1.5px at 18% 88%,#feffec,transparent),radial-gradient(2px 2px at 52% 22%,#feffec,transparent)}
.texto{position:absolute;z-index:2;left:64px;top:86px;width:600px}
.rotulo{font-size:15px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#f2c43d}
h1{font-family:Alegreya,serif;font-weight:700;font-size:80px;line-height:.98;letter-spacing:-.02em;margin-top:22px}
h1 em{font-weight:400;color:#f2c43d}
.sub{font-family:Alegreya,serif;font-style:italic;font-size:26px;line-height:1.35;margin-top:24px;color:#feffecdd;max-width:540px}
.hilo{position:absolute;left:70px;bottom:0;width:2px;height:70px;background:#f2c43d;box-shadow:0 0 10px #f2c43dcc}
.hilo::before{content:"";position:absolute;left:-5px;top:-6px;width:12px;height:12px;border-radius:50%;background:#f2c43d;box-shadow:0 0 14px 4px #f2c43dbb}
.mandorla{position:absolute;right:120px;top:30px;width:460px;height:520px;opacity:.45}
.mandorla svg{width:100%;height:100%}
.mandorla .jd-m-orla{fill:none;stroke:#f2c43d88;stroke-dasharray:2 7}.mandorla .jd-m-orla2{fill:none;stroke:#f2c43d44}.mandorla .jd-m-rayos{fill:none;stroke:#f2c43d55}.mandorla .jd-m-estrellas,.mandorla .jd-m-centro{fill:#f2c43d}.mandorla .jd-m-centro2{fill:none;stroke:#f2c43d66}
.portadas{position:absolute;left:690px;top:-10px;display:flex;flex-direction:column;gap:18px;transform:rotate(-6deg)}
.fila{display:flex;gap:20px}.fila:nth-child(2){margin-left:-60px}
.fila img{width:160px;height:160px;border-radius:18px;border:1px solid #f2c43d66;object-fit:cover;box-shadow:0 20px 40px -14px #000c,0 0 34px -10px #f2c43d99}
.firma{position:absolute;z-index:2;left:64px;bottom:44px;font-weight:700;font-size:22px}.firma span{color:#f2c43d}
</style></head><body><div class="estrellas"></div>
<div class="mandorla">${mandorla()}</div>
<div class="portadas">${filas.map((f) => `<div class="fila">${f.map((id) => `<img src="${portada(id)}" alt="">`).join("")}</div>`).join("")}</div>
<div class="texto"><p class="rotulo">Adviento y Navidad 2026</p><h1>Prepárate este <em>diciembre</em> con JDN</h1><p class="sub">${contenido.hero.subtitulo}</p></div>
<p class="firma">Juan Diego <span>Network</span></p>
</body></html>`;

const plantilla = join(RAIZ, "dist/assets/.og-plantilla.html");
writeFileSync(plantilla, html);
const navegador = await pw.chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 } });
await pagina.goto(pathToFileURL(plantilla).href, { waitUntil: "networkidle" });
await pagina.evaluate(() => document.fonts.ready);
await pagina.waitForTimeout(300);
await pagina.screenshot({
  path: join(RAIZ, "dist/assets/og-diciembre.jpg"),
  type: "jpeg",
  quality: 86,
});
await navegador.close();
const { unlinkSync } = await import("node:fs");
unlinkSync(plantilla);
console.log("dist/assets/og-diciembre.jpg");
