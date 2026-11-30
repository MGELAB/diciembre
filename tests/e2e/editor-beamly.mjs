// Pasa el embed por GrapesJS, el motor del constructor de páginas de Beamly, y comprueba que lo
// que Beamly guarda se ve igual que lo que entregamos. GrapesJS reescribe el CSS de los <style> y
// pierde declaraciones; por eso la hoja viaja dentro del script. Esta prueba existe porque ese
// fallo llegó a producción: inyectar el embed directo en una página no pasa por el editor.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
// JD_EMBED permite probar otro archivo, por ejemplo una versión anterior del embed.
const embed = readFileSync(process.env.JD_EMBED || join(RAIZ, "dist", "beamly-embed.html"), "utf8");
const gjsJs = require.resolve("grapesjs/dist/grapes.min.js");

let fallos = 0;
let total = 0;
const ok = (cond, texto, detalle = "") => {
  total++;
  if (!cond) fallos++;
  console.log(`  ${cond ? "ok  " : "FALLA"} ${texto} ${detalle}`);
};

// Página anfitriona parecida a la de Beamly: <base href="/">, letra base chica y estilos globales.
// Las dos reglas con !important están copiadas de la hoja real de juandiegonetwork.com.
const HOSTIL =
  "html{font-size:13px}body{margin:0;background:#fff;color:#333a43;font-family:serif}a{color:#989606}h2{font-size:54px}" +
  "body h1,body h2,body h3,body h4,body h5,body h6{line-height:1.3!important}body img:not([src]){visibility:hidden!important}";
const anfitrion = (
  bloque,
  estilos = HOSTIL,
) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="/">
<style>${estilos}</style>
</head><body><header style="height:80px">Sitio</header><div style="max-width:1280px;margin:0 auto;overflow:hidden">${bloque}</div><footer>Pie</footer></body></html>`;

const PROPS = [
  "display",
  "position",
  "color",
  "background-color",
  "background-image",
  "border-top-color",
  "border-top-width",
  "border-top-left-radius",
  "outline-style",
  "font-size",
  "font-weight",
  "padding-top",
  "padding-left",
  "margin-top",
  "opacity",
  "box-shadow",
  "line-height",
  "letter-spacing",
  "text-transform",
];

const navegador = await chromium.launch();

// 1. Lo que guardaría Beamly.
const editor = await navegador.newPage();
await editor.setContent('<!doctype html><html><body><div id="gjs"></div></body></html>');
await editor.addScriptTag({ path: gjsJs });
const guardado = await editor.evaluate(async (src) => {
  const ed = grapesjs.init({
    container: "#gjs",
    height: "300px",
    storageManager: false,
    parser: { optionsHtml: { allowScripts: true } },
  });
  ed.setComponents(src);
  await new Promise((r) => setTimeout(r, 800));
  return { html: ed.getHtml(), css: ed.getCss() };
}, embed);
await editor.close();
const bloqueBeamly = `<style>${guardado.css}</style>${guardado.html}`;
ok(guardado.html.includes("<script>"), "el editor conserva el script");
ok(
  !/var\(/.test(guardado.css),
  "el CSS que queda en manos del editor no usa var()",
  `(${guardado.css.length} caracteres)`,
);

// 2. Mismo embed, directo y pasado por el editor, elemento por elemento.
async function medir(bloque, ancho, estilos) {
  const p = await navegador.newPage({
    viewport: { width: ancho, height: 900 },
    reducedMotion: "reduce",
  });
  const errores = [];
  p.on("pageerror", (e) => errores.push(e.message));
  await p.route("**/*", (r) => (r.request().url().startsWith("data:") ? r.continue() : r.abort()));
  await p.setContent(
    anfitrion(bloque.replace('id="jdn-dic"', 'id="jdn-dic" data-jd-hoy="2026-11-30"'), estilos),
    { waitUntil: "load" },
  );
  await p.waitForTimeout(1500);
  const datos = await p.evaluate((props) => {
    const raiz = document.getElementById("jdn-dic");
    const lista = [];
    for (const el of raiz.querySelectorAll("*")) {
      if (el.tagName === "STYLE" || el.closest("svg")) continue;
      const cs = getComputedStyle(el);
      lista.push({
        quien: `${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]}`,
        v: props.map((n) => cs.getPropertyValue(n)),
      });
    }
    const fondo = (sel) => {
      const e = raiz.querySelector(sel);
      return e ? getComputedStyle(e).backgroundColor : "(no existe)";
    };
    return {
      lista,
      init: raiz.getAttribute("data-jd-init"),
      css: raiz.getAttribute("data-jd-css"),
      hoja: fondo("[data-jd-hoja]"),
    };
  }, PROPS);
  await p.close();
  return { ...datos, errores };
}

for (const ancho of [390, 1440]) {
  // Referencia: el embed en una página sin estilos propios, con la misma letra base.
  const limpio = await medir(embed, ancho, "html{font-size:13px}body{margin:0}");
  const directo = await medir(embed, ancho);
  const fugas = [];
  for (let i = 0; i < Math.min(limpio.lista.length, directo.lista.length); i++) {
    limpio.lista[i].v.forEach((val, k) => {
      if (val !== directo.lista[i].v[k])
        fugas.push(
          `${limpio.lista[i].quien} ${PROPS[k]}: ${val.slice(0, 30)} => ${directo.lista[i].v[k].slice(0, 30)}`,
        );
    });
  }
  ok(
    fugas.length === 0,
    `${ancho}: los estilos del sitio no se cuelan en el bloque`,
    fugas.length ? `(${fugas.length}) ${fugas.slice(0, 6).join(" ; ")}` : "",
  );
  const beamly = await medir(bloqueBeamly, ancho);
  ok(
    beamly.init === "1" && beamly.css === "1",
    `${ancho}: tras el editor el script arranca y pone el CSS`,
  );
  ok(
    beamly.errores.length === 0,
    `${ancho}: sin excepciones tras el editor`,
    beamly.errores.join(" | "),
  );
  ok(
    directo.lista.length === beamly.lista.length,
    `${ancho}: mismo número de elementos`,
    `(${directo.lista.length} y ${beamly.lista.length})`,
  );
  const difs = [];
  for (let i = 0; i < Math.min(directo.lista.length, beamly.lista.length); i++) {
    directo.lista[i].v.forEach((val, k) => {
      if (val !== beamly.lista[i].v[k])
        difs.push(
          `${directo.lista[i].quien} ${PROPS[k]}: ${val.slice(0, 40)} => ${beamly.lista[i].v[k].slice(0, 40)}`,
        );
    });
  }
  ok(
    difs.length === 0,
    `${ancho}: ningún estilo calculado cambia al pasar por el editor`,
    difs.length
      ? `(${difs.length}) ${difs.slice(0, 6).join(" ; ")}`
      : `(${directo.lista.length} elementos, ${PROPS.length} propiedades)`,
  );
}

await navegador.close();
console.log(`\n${total - fallos} de ${total} comprobaciones pasaron.`);
process.exit(fallos ? 1 : 0);
