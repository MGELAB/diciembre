// Arma las salidas de la landing desde src/ (plan D1), sin dependencias:
//   dist/index.html          documento completo para Vercel (portadas locales, UTM, OG)
//   dist/beamly-embed.html   fragmento único para el widget «Embed Code» de Beamly
//   dist/beamly-iframe.html  plan B: iframe a la versión de Vercel con alto automático
// Uso: node scripts/build.mjs   (o `npm run build`)
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Script } from "node:vm";
import { ICONOS } from "../src/motivos.mjs";
import { crearPlantilla, esc, NOMBRE_CORTO } from "../src/plantilla.mjs";
import { minificarJs } from "./minificar.mjs";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const leer = (r) => readFileSync(join(RAIZ, r), "utf8");
const leerJson = (r) => JSON.parse(leer(r));

const FUENTES =
  "https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,400;0,700;1,400&family=Montserrat:wght@400;700&display=swap";

// Prefijos largos que se repiten en el calendario; app.js los expande (~1 … ~4).
const PREFIJOS = [
  "https://dts.podtrac.com/redirect.mp3/",
  "episodes.captivate.fm/episode/",
  "podcasts.captivate.fm/media/",
  "https://juandiegonetwork.com/podcast/",
];

const hex = (n) => Math.round(n).toString(16).padStart(2, "0");

export function minificarCss(css) {
  // Cadenas y url(…) se apartan antes de minificar y se devuelven intactas al final: dentro de
  // ellas «0.5» o «, » son parte de un nombre de archivo o de un texto, no de un valor CSS.
  const apartados = [];
  const apartar = (m) => `\uE000${apartados.push(m) - 1}\uE000`;
  return (
    css
      .replace(/\/\*[\s\S]*?\*\//g, "")
      // [data-x="valor"] → [data-x=valor] cuando el valor es un identificador.
      .replace(/\[([\w-]+)="([a-z][\w-]*)"\]/gi, "[$1=$2]")
      .replace(/url\((?:"[^"]*"|'[^']*'|[^)]*)\)|"[^"]*"|'[^']*'/g, apartar)
      .replace(/\s+/g, " ")
      .replace(/\s*([{};,>])\s*/g, "$1")
      .replace(/: /g, ":")
      .replace(/;}/g, "}")
      .replace(
        /rgba\((\d+),(\d+),(\d+),([\d.]+)\)/g,
        (_m, r, g, b, a) => `#${hex(r)}${hex(g)}${hex(b)}${+a >= 1 ? "" : hex(a * 255)}`,
      )
      .replace(/([\s:,(-])0\.(\d)/g, "$1.$2")
      .replace(/([\s:,(])transparent(?=[\s,;)}!])/g, "$1#0000")
      .trim()
      .replace(/\uE000(\d+)\uE000/g, (_m, i) => apartados[i])
  );
}

const minificarHtml = (html) => html.replace(/>\s*\n\s*</g, "><").replace(/\n\s*/g, " ");

// Acorta los nombres de clase (y de keyframes e ids) del embed manteniendo el prefijo jd-.
// Solo cambia tokens que empiezan por «jd-» y no van precedidos de letra, guion o «/», así que
// no toca data-jd-*, --jd-* ni rutas de URL (…/jd-foto.png). Los más usados reciben los nombres
// más cortos.
export function acortarClases(partes) {
  const re = /(?<![\w/-])jd-[a-z0-9-]*[a-z0-9]/g;
  const cuenta = new Map();
  for (const p of partes)
    for (const m of p.matchAll(re)) cuenta.set(m[0], (cuenta.get(m[0]) || 0) + 1);
  const mapa = new Map();
  [...cuenta.entries()]
    .sort((a, b) => b[1] * b[0].length - a[1] * a[0].length)
    .forEach(([n], k) => {
      mapa.set(n, `jd-${k.toString(36)}`);
    });
  return { mapa, aplicar: (s) => s.replace(re, (m) => mapa.get(m)) };
}

function comprimir(u) {
  let r = u;
  PREFIJOS.forEach((p, i) => {
    r = r.split(p).join(`~${i + 1}`);
  });
  return r;
}

// Misma regla que app.js: «Día 24: Empezar otra vez» → «dia-24-empezar-otra-vez».
export const slug = (t) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// Solo los campos del calendario que usa la página (nada de todos[] ni guid). Los enlaces de
// episodio que se deducen del título se guardan como 0 y app.js los reconstruye.
function datosCliente({ calendario, podcasts }) {
  const indice = new Map();
  const episodios = [];
  const bases = {};
  for (const d of calendario.dias)
    for (const e of d.todos) {
      const m = e.enlace.match(/^(.*)\/episode\/([^/]+)$/);
      if (m && m[2] === slug(e.titulo) && !bases[e.podcastId]) bases[e.podcastId] = m[1];
    }
  const enlace = (e) =>
    bases[e.podcastId] && e.enlace === `${bases[e.podcastId]}/episode/${slug(e.titulo)}`
      ? 0
      : comprimir(e.enlace);
  const ep = (e) => {
    if (!e) return -1;
    for (const campo of [e.titulo, e.mp3, e.enlace])
      if (String(campo).includes("~")) throw new Error(`Texto con «~» no admitido: ${campo}`);
    const clave = `${e.podcastId}|${e.mp3}|${e.titulo}`;
    if (!indice.has(clave)) {
      indice.set(clave, episodios.length);
      episodios.push([e.podcastId, e.titulo, e.duracion, comprimir(e.mp3), enlace(e)]);
    }
    return indice.get(clave);
  };
  const dias = calendario.dias.map((d) => [
    d.fecha,
    d.celebracion,
    d.titular,
    ep(d.principal),
    ep(d.enIngles),
    d.masEnIngles.map(ep),
    d.tambienHoy.map(ep),
    ep(d.noche),
  ]);
  // Del podcast solo va lo que no está en su tarjeta: nombre corto y título del adelanto.
  const p = {};
  for (const x of podcasts) p[x.id] = [NOMBRE_CORTO[x.id] || "", x.adelanto.titulo];
  const b = Object.fromEntries(Object.entries(bases).map(([k, v]) => [k, comprimir(v)]));
  return { x: PREFIJOS, b, p, e: episodios, d: dias };
}

function libHoy() {
  const fuente = leer("src/lib/hoy.mjs").replace(/^export /gm, "");
  return `(() => {\n${fuente}\nreturn { estadoDelDia, estadoVentana, fiestaDelDia, fechaLocalISO, BANDAS_CAL };\n})()`;
}

// En el embed el CSS va dentro del script (ver CSS_CRITICO). Se sustituye después de minificar y
// de acortar clases, para que ninguno de los dos pasos lo trate como JavaScript.
const MARCA_CSS = "__JD_CSS__";

// Lo único que viaja en <style> dentro del embed. El constructor de Beamly (GrapesJS) reescribe el
// CSS que encuentra y descarta toda declaración abreviada con var(): con la hoja completa ahí se
// perdían fondos y bordes. Esto es lo mínimo, escrito con propiedades largas y valores literales:
// fondo de noche mientras llega el script y, si el script no llegara nunca, el contenido aparece
// a los 4 s sin estilo en vez de quedarse oculto.
export const CSS_CRITICO =
  "#jdn-dic{background-color:#0b2a33;color:#feffec;min-height:100vh}" +
  "#jdn-dic:not([data-jd-css])>*{opacity:0;animation-name:jd-espera;animation-duration:.3s;animation-delay:4s;animation-fill-mode:forwards}" +
  "#jdn-dic:not([data-jd-css]){padding-left:16px;padding-right:16px}" +
  "#jdn-dic:not([data-jd-css]) img{max-width:100%;height:auto}" +
  "#jdn-dic:not([data-jd-css]) svg{max-width:64px;max-height:64px}" +
  // Los botones de salto solo sirven con el script: mientras no arranque, no se muestran.
  "#jdn-dic:not([data-jd-init]) [data-jd-ir]{visibility:hidden}" +
  "@keyframes jd-espera{from{opacity:0}to{opacity:1}}";

// El correo diario solo existe con la configuración completa (plan D6). Sin ella el build quita el
// CSS y el JS del formulario (bloques marcados con @jd:correo); con ella quita el aviso
// «Próximamente» (@jd:pronto). Así ninguna versión carga el peso de la otra.
export const hayCorreo = (cfg) =>
  Boolean(cfg.acumbamail.uuid && cfg.acumbamail.formId && cfg.privacyUrl);

export function segunCorreo(texto, conCorreo) {
  const elegir = (_m, tipo, dentro) => ((tipo === "correo") === conCorreo ? dentro : "");
  return texto
    .replace(/\/\* @jd:(correo|pronto) \*\/([\s\S]*?)\/\* @jd:fin \*\//g, elegir)
    .replace(/\/\/ @jd:(correo|pronto)\n([\s\S]*?)\/\/ @jd:fin\n/g, elegir);
}

// Rostro en constelación del hero. En Beamly no puede viajar dentro del bloque (pesa más que todo
// el resto junto), así que se sirve desde este mismo repo, que es público: jsDelivr con el commit
// fijado y GitHub como respaldo (ADR 0007). La página de Vercel usa su copia local.
export function origenesFigura(figura, embed) {
  if (!figura?.archivo) return undefined;
  if (!embed) return [figura.archivo.replace(/^dist\//, "")];
  if (!figura.repo || !/^[0-9a-f]{40}$/.test(figura.commit || "")) return undefined;
  return [
    `https://cdn.jsdelivr.net/gh/${figura.repo}@${figura.commit}/${figura.archivo}`,
    `https://raw.githubusercontent.com/${figura.repo}/${figura.commit}/${figura.archivo}`,
  ];
}

function scriptCliente({ datos, config, textos, modo }) {
  const embed = modo === "embed";
  const app = segunCorreo(leer("src/app.js"), hayCorreo(config));
  // El objeto marcado con /* @jd:inyectar */ se sustituye entero (el formateador puede partirlo).
  const marca = /\/\* @jd:inyectar \*\/ \{[^}]*\}/;
  if (!marca.test(app)) throw new Error("No encuentro el punto de inyección en src/app.js");
  // Solo el embed necesita las fuentes (si el sitio no las tuviera) y la URL de Vercel (copias
  // locales de las portadas como segundo respaldo del proxy de Beamly).
  const iny = `{ datos: ${JSON.stringify(datos)}, config: ${JSON.stringify({
    modo,
    acumbamail: hayCorreo(config) ? config.acumbamail : undefined,
    fuentes: embed ? FUENTES : undefined,
    css: embed ? MARCA_CSS : undefined,
    // Solo en el embed: quitar de esta página los dos botones flotantes del sitio (mensaje de voz
    // y volver arriba), que tapan las tarjetas. Lo pidió Mateo el 30 nov.
    sinFlotantes: embed && config.ocultarFlotantesDelSitio ? true : undefined,
    v: embed ? (config.urlVercel || "").replace(/\/+$/, "") || undefined : undefined,
    figura: origenesFigura(config.figuraHero, embed),
  })}, textos: ${JSON.stringify(textos)}, iconos: ${JSON.stringify({ luna: ICONOS.luna, flecha: embed ? ICONOS.flecha : undefined })}, hoy: ${libHoy()} }`;
  const js = minificarJs(app.replace(marca, () => iny));
  new Script(js); // Falla el build si el minificado rompió la sintaxis.
  return js;
}

export function construir({ config, salida = join(RAIZ, "dist"), silencioso = false } = {}) {
  const cfg = config || leerJson("src/config.json");
  const contenido = leerJson("src/data/contenido.json");
  const datosPodcasts = leerJson("src/data/podcasts.json");
  // Enlaces de Spotify que abren podcasts de otros autores: nunca se publican, aunque alguien los
  // vuelva a copiar de docs/research/podcasts-fuente.json (ver spotifyExcluido en podcasts.json).
  const ajenos = new Set(Object.values(datosPodcasts.spotifyExcluido?.enlaces || {}));
  const podcasts = datosPodcasts.podcasts.map((p) =>
    ajenos.has(p.enlaces.spotify)
      ? {
          ...p,
          enlaces: Object.fromEntries(Object.entries(p.enlaces).filter(([k]) => k !== "spotify")),
        }
      : p,
  );
  const calendario = leerJson("src/data/calendario.json");
  const porId = Object.fromEntries(podcasts.map((p) => [p.id, p]));
  // Al cliente solo van los textos que app.js usa de verdad.
  const app = segunCorreo(leer("src/app.js"), hayCorreo(cfg));
  const todos = { ...contenido.textosNuevos.estados, ...contenido.textosNuevos.delPlan };
  const textos = Object.fromEntries(
    Object.entries(todos).filter(([k]) => new RegExp(`\\bT\\.${k}\\b`).test(app)),
  );
  // juandiegonetwork.com trae `body h1…h6{line-height:1.3!important}`. Sin esto, todos nuestros
  // títulos salen con el interlineado del sitio. Se marca todo line-height por igual para no
  // alterar el orden entre nuestras propias reglas.
  const css = minificarCss(segunCorreo(leer("src/styles.css"), hayCorreo(cfg))).replace(
    /line-height:([^;}!]+)(?=[;}])/g,
    "line-height:$1!important",
  );

  const pieza = (modo) => {
    const html = minificarHtml(
      crearPlantilla({ modo, contenido, config: cfg, porId, podcasts, calendario })(),
    );
    const js = scriptCliente({
      datos: datosCliente({ calendario, podcasts }),
      config: cfg,
      textos,
      modo,
    });
    return { html, js };
  };

  mkdirSync(salida, { recursive: true });

  // 1. Embed para Beamly (con nombres de clase acortados para quedar bajo 150 KB)
  const embed = pieza("embed");
  const corto = acortarClases([css, embed.html, embed.js]);
  // Sin @import de fuentes: bloquearía el render y el sitio ya carga Alegreya y Montserrat. Si
  // faltaran, app.js las pide sin bloquear.
  if (!embed.js.includes(JSON.stringify(MARCA_CSS)))
    throw new Error("El script del embed no trae el hueco para el CSS");
  const jsEmbed = corto
    .aplicar(embed.js)
    .replace(JSON.stringify(MARCA_CSS), () =>
      JSON.stringify(corto.aplicar(css)).replace(/<\//g, "<\\/"),
    );
  new Script(jsEmbed);
  // Dos cosas que hace Beamly con el bloque y que aquí se esquivan (ADR 0002):
  // 1. Vacía todo <button> que traiga elementos dentro. El contenido viaja en data-jd-b y el script
  //    lo repone al arrancar.
  //    Va codificado con %XX para que el atributo no lleve <, > ni comillas (el editor los
  //    devuelve sin escapar). La flecha de las seis opciones se abrevia como ~f~.
  const flecha = corto.aplicar(ICONOS.flecha);
  const codificar = (t) =>
    t
      .split(flecha)
      .join("~f~")
      .replace(/[%<>"&]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  const htmlEmbed = corto
    .aplicar(embed.html)
    .replace(/<button([^>]*)>([\s\S]*?)<\/button>/g, (_m, attrs, dentro) =>
      dentro.trim()
        ? `<button${attrs} data-jd-b="${codificar(dentro)}"></button>`
        : `<button${attrs}></button>`,
    );
  // 2. Guarda para siempre el CSS de cada versión que se haya pegado en la página, aunque se borre
  //    el bloque. Con un id de raíz propio de cada versión, las reglas viejas ya no encuentran nada.
  // Seis caracteres (j + 5 en base 36): un carácter menos que el id fijo, que aparece cientos de veces.
  const idEmbed = `j${BigInt(
    `0x${createHash("sha256").update(css).update(htmlEmbed).digest("hex").slice(0, 12)}`,
  )
    .toString(36)
    .padStart(5, "0")
    .slice(0, 5)}`;
  const conId = (t) => t.replace(/jdn-dic(?![\w-])/g, idEmbed);
  const embedHtml = `<!-- Landing «Prepárate este diciembre con JDN». Pegar completo en el widget «Embed Code» de Beamly. Generado por scripts/build.mjs: no editar a mano. -->
<style>${conId(CSS_CRITICO)}</style>
${conId(htmlEmbed)}
<script>${conId(jsEmbed)}</script>
`;
  writeFileSync(join(salida, "beamly-embed.html"), embedHtml);

  // 2. Documento completo para Vercel
  const pagina = pieza("pagina");
  const titulo = `${contenido.hero.titulo} · Juan Diego Network`;
  const descripcion = contenido.hero.subtitulo;
  const base = (cfg.urlVercel || "").replace(/\/+$/, "");
  const ogImagen = base ? `${base}/assets/og-diciembre.jpg` : "assets/og-diciembre.jpg";
  const utm = "utm_source=diciembre&utm_medium=landing&utm_campaign=diciembre2026";
  const indexHtml = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
<meta name="theme-color" content="#0B2A33">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_MX">
<meta property="og:site_name" content="Juan Diego Network">
<meta property="og:title" content="${esc(contenido.hero.titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:image" content="${esc(ogImagen)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(contenido.hero.titulo)}: portadas de los 13 podcasts de diciembre">
${base ? `<meta property="og:url" content="${esc(base)}/">\n` : ""}<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/jdn-logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FUENTES}" data-jd-fuentes>
<style>
html{background:#0b2a33}body{margin:0;background:#0b2a33}
.jd-pagina-cabeza,.jd-pagina-pie{font-family:Montserrat,system-ui,sans-serif;background:#feffec;color:#232322}
.jd-pagina-cabeza{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 20px}
.jd-pagina-cabeza img{display:block;width:auto;height:36px}
.jd-pagina-cabeza a,.jd-pagina-pie a{color:#232322}
.jd-pagina-ir{font-size:14px;font-weight:700;text-decoration:underline;text-underline-offset:3px}
.jd-pagina-pie{padding:24px 20px;border-top:1px solid rgba(35,35,34,.12);font-size:14px;text-align:center}
.jd-pagina-cabeza a:focus-visible,.jd-pagina-pie a:focus-visible{outline:3px solid #232322;outline-offset:3px}
${css}
</style>
</head>
<body>
<header class="jd-pagina-cabeza"><a href="https://juandiegonetwork.com/?${utm}"><img src="assets/jdn-logo.png" alt="Juan Diego Network" width="66" height="36"></a><a class="jd-pagina-ir" href="https://juandiegonetwork.com/?${utm}">juandiegonetwork.com</a></header>
<main>
${pagina.html}
</main>
<footer class="jd-pagina-pie"><p>© 2026 Juan Diego Network · <a href="https://juandiegonetwork.com/?${utm}">juandiegonetwork.com</a></p></footer>
<script>${pagina.js}</script>
</body>
</html>
`;
  writeFileSync(join(salida, "index.html"), indexHtml);

  // 3. Plan B: iframe a la versión de Vercel
  const urlIframe = base ? `${base}/` : "";
  const iframeHtml = `<!-- Plan B para Beamly: muestra la versión de Vercel en un iframe que ajusta su alto solo. ${
    urlIframe
      ? ""
      : "FALTA config.urlVercel: vuelve a correr npm run build después de llenarlo en src/config.json. "
  }Generado por scripts/build.mjs: no editar a mano. -->
<div id="jdn-dic-iframe-caja" style="width:100vw;max-width:100vw;margin-left:calc(50% - 50vw);margin-right:calc(50% - 50vw);background:#0b2a33">
<iframe id="jdn-dic-iframe" src="${esc(urlIframe || "about:blank")}" title="${esc(contenido.hero.titulo)}" loading="eager" allow="autoplay" style="display:block;width:100%;height:4200px;border:0"></iframe>
</div>
<script>(() => {const f = document.getElementById("jdn-dic-iframe");if (!f) return;let origen = "";try {origen = new URL(f.src).origin;} catch (_e) {return;}window.addEventListener("message", (e) => {if (e.origin !== origen || !e.data || e.data.tipo !== "jdn-dic-alto") return;const alto = Number(e.data.alto);if (alto > 200 && alto < 60000) f.style.height = alto + "px";});const vista = () => {if (f.contentWindow) f.contentWindow.postMessage({ tipo: "jdn-dic-vista", fin: Math.round(window.innerHeight - f.getBoundingClientRect().top) }, origen);};window.addEventListener("scroll", vista, { passive: true });window.addEventListener("resize", vista);f.addEventListener("load", vista);})();</script>
`;
  writeFileSync(join(salida, "beamly-iframe.html"), iframeHtml);

  const A = cfg.acumbamail;
  if (!silencioso) {
    const kb = (s) => `${(Buffer.byteLength(s) / 1024).toFixed(1)} KB`;
    console.log(`dist/beamly-embed.html  ${kb(embedHtml)}`);
    console.log(`dist/index.html         ${kb(indexHtml)}`);
    console.log(`dist/beamly-iframe.html ${kb(iframeHtml)}`);
    if (!(A.uuid && A.formId && cfg.privacyUrl))
      console.warn(
        "Aviso: falta configurar Acumbamail (uuid, formId) o privacyUrl en src/config.json; sin formulario: el cierre es el aviso «Próximamente».",
      );
    if (!base)
      console.warn(
        "Aviso: falta config.urlVercel; og:image queda relativa y beamly-iframe.html apunta a about:blank.",
      );
  }
  return { embedHtml, indexHtml, iframeHtml, clasesEmbed: Object.fromEntries(corto.mapa) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) construir();
