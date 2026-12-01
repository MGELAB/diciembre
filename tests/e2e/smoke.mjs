// Prueba de humo con Playwright (npm run test:e2e). Carga la versión Vercel y una página anfitriona
// hostil que incrusta el embed en un contenedor angosto con <base href="/">, en 390, 768 y 1440 px.
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { construir } from "../../scripts/build.mjs";
import {
  cargarPlaywright,
  crearRegistro,
  guardarReducida,
  medirReproductor,
  playCerca,
  servir,
} from "./comun.mjs";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const leerJson = (r) => JSON.parse(readFileSync(join(RAIZ, r), "utf8"));
const CONTENIDO = leerJson("src/data/contenido.json");
const FECHAS = leerJson("src/data/calendario.json").dias.map((d) => d.fecha);
const DIST = join(RAIZ, "dist");
const CAPTURAS = join(RAIZ, "docs/capturas");
const { chromium } = await cargarPlaywright();
const r = crearRegistro();

// Build fresco en dist/ y uno con configuración simulada de Acumbamail para el formulario.
const normal = construir({ silencioso: true });
const configBase = JSON.parse(readFileSync(join(RAIZ, "src/config.json"), "utf8"));
const dirForm = mkdtempSync(join(tmpdir(), "jd-form-"));
construir({
  salida: dirForm,
  silencioso: true,
  config: {
    ...configBase,
    acumbamail: { ...configBase.acumbamail, uuid: "uuid-prueba", formId: "999", dobleOptIn: true },
    privacyUrl: "https://juandiegonetwork.com/privacidad",
  },
});

// Embed con config.urlVercel: el segundo respaldo de portadas es la copia local de Vercel.
const VERCEL_FALSA = "https://vercel.prueba.jdn";
const conVercel = construir({
  salida: mkdtempSync(join(tmpdir(), "jd-vercel-")),
  silencioso: true,
  config: { ...configBase, urlVercel: VERCEL_FALSA },
});

// Página anfitriona hostil con el embed dentro de un contenedor angosto.
const dirHost = mkdtempSync(join(tmpdir(), "jd-host-"));
const anfitriona = (extra = "", embedHtml = normal.embedHtml) => `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<base href="/">
<title>Anfitrión hostil</title>
<style>
body{margin:0;font-family:"Times New Roman",serif;background:#fff}
a{color:red;text-decoration:underline wavy}h2{font-size:10px;color:green}h3{font-size:9px}
img{max-width:50%;border:3px solid lime}*{box-sizing:content-box}p{color:#333;margin:30px;font-size:11px}
button{background:pink;border:2px solid blue}section{padding:40px;background:#eee}ul{padding-left:40px}
li{list-style:square}svg{width:12px;height:12px}
.sitio{max-width:600px;margin:0 auto;padding:0 20px}header.sitio-cabeza,footer.sitio-pie{background:#ddd;padding:20px;height:60px}
</style>
<script>window.__clavesAntes = Object.keys(window);</script>
</head><body>
<header class="sitio-cabeza">Encabezado del sitio</header>
<main class="sitio"><p>Texto del sitio antes.</p>
${embedHtml.replace(/<div id="[^"]+"(?=[^>]*data-jd-modo)/, (m) => m + extra)}
<p>Texto del sitio después.</p></main>
<footer class="sitio-pie">Pie del sitio</footer>
</body></html>`;
writeFileSync(join(dirHost, "index.html"), anfitriona());
writeFileSync(join(dirHost, "fecha.html"), anfitriona(' data-jd-hoy="2026-12-12"'));
writeFileSync(join(dirHost, "vercel.html"), anfitriona("", conVercel.embedHtml));
// Embed a todo lo ancho, como en Beamly: ahí el hero lleva el rostro en constelación.
writeFileSync(
  join(dirHost, "ancha.html"),
  `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><base href="/"><style>body{margin:0}</style></head><body>${normal.embedHtml}</body></html>`,
);
// El HTML llega 15 s después del script (hidratación lenta): el script va primero, solo.
const scriptEmbed = normal.embedHtml.match(/<script>[\s\S]*<\/script>/)[0];
writeFileSync(
  join(dirHost, "tarde.html"),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="/"></head><body><main id="app"></main>${scriptEmbed}</body></html>`,
);
// Plan B: iframe a la versión de Vercel (se arma cuando ya se conoce la URL del servidor).
const dirIframe = mkdtempSync(join(tmpdir(), "jd-iframe-"));

const { servidor, base } = await servir({
  "/": DIST,
  "/host/": dirHost,
  "/form/": dirForm,
  "/form/assets/": join(DIST, "assets"),
  "/iframe/": dirIframe,
  "/iframe/assets/": join(DIST, "assets"),
});
const planB = construir({
  salida: dirIframe,
  silencioso: true,
  config: { ...configBase, urlVercel: `${base}/iframe` },
});
writeFileSync(
  join(dirIframe, "madre.html"),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><base href="/"><style>body{margin:0}header,footer{height:120px;background:#ddd}main{max-width:700px;margin:0 auto}</style></head><body><header>Sitio</header><main>${planB.iframeHtml}</main><footer>Pie</footer></body></html>`,
);
const navegador = await chromium.launch();

// En el embed las clases van acortadas: S(".jd-tarjeta") da el selector real.
const mapa = normal.clasesEmbed;
const S = (sel, embed) =>
  embed ? sel.replace(/\.jd-[a-z0-9-]+/g, (m) => `.${mapa[m.slice(1)] || m.slice(1)}`) : sel;

// Instrumentación: cuenta requestAnimationFrame y simula el audio para no depender de la red.
const instrumentar = () => {
  window.__raf = 0;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (f) => {
    window.__raf++;
    return raf(f);
  };
  window.__audios = [];
  HTMLMediaElement.prototype.play = function () {
    if (!window.__audios.includes(this)) window.__audios.push(this);
    this.__sonando = true;
    this.dispatchEvent(new Event("play"));
    return Promise.resolve();
  };
  HTMLMediaElement.prototype.pause = function () {
    this.__sonando = false;
    this.dispatchEvent(new Event("pause"));
  };
};

async function abrir(url, { ancho = 1440, contexto = {} } = {}) {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: 900 }, ...contexto });
  await ctx.addInitScript(instrumentar);
  const pagina = await ctx.newPage();
  const errores = [];
  // El proxy de imágenes de Beamly a veces responde 404 («could not be fetched from source») y lo
  // guarda unos minutos; app.js cambia a la URL directa. Esos avisos de red se cuentan aparte y se
  // exige que al final todas las portadas hayan cargado.
  pagina.__proxy404 = 0;
  pagina.on("console", (m) => {
    if (m.type() !== "error") return;
    if (
      /^Failed to load resource/.test(m.text()) &&
      /images\.beamly\.com\/fetch\//.test(m.location().url || "")
    )
      pagina.__proxy404++;
    else errores.push(m.text());
  });
  pagina.on("pageerror", (e) => errores.push(String(e)));
  await pagina.goto(url, { waitUntil: "networkidle" });
  await pagina.waitForTimeout(400);
  return { ctx, pagina, errores };
}

async function recorrer(pagina) {
  const alto = await pagina.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < alto; y += 600) {
    await pagina.evaluate((yy) => window.scrollTo(0, yy), y);
    await pagina.waitForTimeout(40);
  }
}

// 1. Tres anchos, versión Vercel y anfitrión hostil
for (const ancho of [390, 768, 1440]) {
  for (const [nombre, url, embed] of [
    ["vercel", `${base}/index.html?jd_hoy=2026-11-30`, false],
    ["anfitrión", `${base}/host/index.html`, true],
  ]) {
    console.log(`\n${nombre} ${ancho}px`);
    const { ctx, pagina, errores } = await abrir(url, { ancho });
    await recorrer(pagina);
    await pagina.evaluate(() => window.scrollTo(0, 0));
    await pagina.waitForTimeout(300);
    const medidas = await pagina.evaluate(() => {
      const raiz = document.querySelector("[data-jd-modo]").getBoundingClientRect();
      return {
        doc: document.documentElement.scrollWidth,
        vista: document.documentElement.clientWidth,
        izq: Math.round(raiz.left),
        ancho: Math.round(raiz.width),
      };
    });
    r.ok(
      errores.length === 0,
      `${nombre} ${ancho}: cero errores de consola ${errores.join(" | ")}`,
    );
    const rotas = await pagina.evaluate(
      () =>
        [...document.querySelectorAll("[data-jd-modo] img[src]")].filter(
          (i) => i.complete && i.naturalWidth === 0,
        ).length,
    );
    r.ok(
      rotas === 0,
      `${nombre} ${ancho}: todas las portadas cargaron (respaldo del proxy usado ${pagina.__proxy404} veces)`,
    );
    r.ok(
      medidas.doc <= medidas.vista,
      `${nombre} ${ancho}: sin scroll horizontal (${medidas.doc} ≤ ${medidas.vista})`,
    );
    r.ok(
      medidas.izq === 0 && medidas.ancho === medidas.vista,
      `${nombre} ${ancho}: la página ocupa todo el ancho (${medidas.izq}, ${medidas.ancho})`,
    );
    const antes = pagina.url();
    await pagina.click(S(".jd-hero-botones [data-jd-ir='hoy']", embed));
    await pagina.waitForTimeout(1300);
    const y = await pagina.evaluate(() => window.scrollY);
    r.ok(
      y > 300 && pagina.url() === antes,
      `${nombre} ${ancho}: «Empezar por hoy» hace scroll (y=${Math.round(y)}) sin navegar`,
    );
    // Sin configuración de correo no hay botón «¿Te lo mandamos cada mañana?» (I1).
    r.ok(
      (await pagina.$$("[data-jd-ir='cta']")).length === 0,
      `${nombre} ${ancho}: sin correo configurado no aparece «¿Te lo mandamos cada mañana?»`,
    );
    // B1: el reproductor queda completo dentro de la vista, pulsando play desde media página y
    // desde el final.
    const selRep = S(".jd-reproductor", embed);
    for (const [donde, fraccion] of [
      ["media página", 0.5],
      ["el final", 0.97],
    ]) {
      await pagina.evaluate(playCerca, [
        "[data-jd-modo] [data-jd-play], [data-jd-modo] [data-jd-ep]",
        fraccion,
      ]);
      await pagina.waitForTimeout(500);
      const m = await pagina.evaluate(medirReproductor, [selRep, null]);
      r.ok(
        m.visible && m.dentro && m.encima && m.pos === "fixed",
        `${nombre} ${ancho}: play desde ${donde}, reproductor completo y visible (${m.caja} en ${m.vista})`,
      );
    }
    const franja = await pagina.evaluate(
      ([sel]) => {
        const raiz = document.querySelector("[data-jd-modo]").getBoundingClientRect();
        const cta = document.querySelector(sel).getBoundingClientRect();
        return Math.round(raiz.bottom - cta.bottom);
      },
      [S(".jd-cta", embed)],
    );
    r.ok(franja <= 1, `${nombre} ${ancho}: sin franja oscura bajo el cierre (${franja}px)`);
    if (embed) {
      const estilos = await pagina.evaluate(() => {
        const h2 = document.querySelector("[data-jd-modo] h2");
        const cs = getComputedStyle(h2);
        const cab = document.querySelector(".sitio-cabeza");
        return {
          fuente: cs.fontFamily,
          tam: parseFloat(cs.fontSize),
          cab: getComputedStyle(cab).backgroundColor,
        };
      });
      r.ok(
        estilos.fuente.includes("Alegreya") && estilos.tam >= 30,
        `anfitrión ${ancho}: el h2 del sitio no pisa al nuestro (${estilos.tam}px)`,
      );
      r.ok(
        estilos.cab === "rgb(221, 221, 221)",
        `anfitrión ${ancho}: nuestros estilos no tocan el encabezado del sitio`,
      );
    }
    await ctx.close();
  }
}

// 2. «Hoy toca» con fechas simuladas
console.log("\nHoy toca con fechas simuladas");
const casos = {
  "2026-11-28": { antes: "Mañana empieza el Adviento", velas: 0 },
  "2026-11-29": {
    titulo: /^Introducción/,
    num: "29",
    celebra: "Empieza el Adviento",
    velas: 1,
  },
  "2026-11-30": { titulo: /^Día 1:/, num: "30", velas: 1 },
  "2026-12-09": {
    titulo: /^Día 10:/,
    celebra: "Fiesta de San Juan Diego",
    velas: 2,
    ingles: "Here Is Told",
  },
  "2026-12-12": {
    titulo: /^Día 13:/,
    celebra: "Fiesta de la Virgen de Guadalupe",
    velas: 2,
  },
  "2026-12-16": { titulo: /^Día 17:/, velas: 3, noche: "Las Posadas" },
  "2026-12-24": { titulo: /^Día 25:/, celebra: "Nochebuena", velas: 5 },
  "2026-12-25": { titulo: /^Día 26:/, celebra: "Navidad", velas: 5 },
  "2026-12-26": { feliz: true, velas: 5 },
};
{
  const { ctx, pagina } = await abrir(`${base}/index.html`, { ancho: 1440 });
  for (const [fecha, esperado] of Object.entries(casos)) {
    await pagina.goto(`${base}/index.html?jd_hoy=${fecha}`, { waitUntil: "domcontentloaded" });
    await pagina.waitForTimeout(250);
    const v = await pagina.evaluate(() => {
      const q = (s) => document.querySelector(s);
      return {
        titulo: q(".jd-hoy-titulo")?.textContent || "",
        num: q(".jd-hoja-num")?.textContent || "",
        celebra: q(".jd-hoy-celebra")?.textContent || "",
        tambien: document.querySelectorAll(".jd-hoy-grupo .jd-fila").length,
        grupos: document.querySelectorAll(".jd-hoy-grupo").length,
        ingles: q(".jd-ingles")?.textContent || "",
        noche: [...document.querySelectorAll(".jd-hoy-grupo")].pop()?.textContent || "",
        ventanas: document.querySelectorAll(".jd-cal [data-jd-dia]").length,
        hoyCal: [...document.querySelectorAll(".jd-v-hoy")].map((b) =>
          b.getAttribute("data-jd-dia"),
        ),
        actual: q('[aria-current="date"]')?.getAttribute("data-jd-dia") || null,
        pasadas: document.querySelectorAll(".jd-v-pasado").length,
        etiquetaHoy: q(".jd-v-hoy")?.getAttribute("aria-label") || "",
        velas: document.querySelectorAll(".jd-vela.jd-encendida").length,
      };
    });
    if (esperado.antes)
      r.ok(v.celebra.includes(esperado.antes), `${fecha}: antes del Adviento «${v.celebra}»`);
    else if (esperado.feliz)
      r.ok(
        v.celebra.includes("Feliz Navidad") && v.tambien === 3,
        `${fecha}: «Feliz Navidad» con los programas diarios`,
      );
    else {
      r.ok(esperado.titulo.test(v.titulo), `${fecha}: episodio principal «${v.titulo}»`);
      r.ok(v.tambien <= 4 && v.grupos <= 2, `${fecha}: respeta el tope (filas ${v.tambien})`);
    }
    if (esperado.num) r.ok(v.num === esperado.num, `${fecha}: hoja con el ${v.num}`);
    if (esperado.celebra)
      r.ok(v.celebra.includes(esperado.celebra), `${fecha}: celebra «${v.celebra}»`);
    if (esperado.ingles)
      r.ok(
        v.ingles.includes(esperado.ingles),
        `${fecha}: enlaces en inglés incluyen ${esperado.ingles}`,
      );
    if (esperado.noche)
      r.ok(v.noche.includes(esperado.noche), `${fecha}: para la noche ${esperado.noche}`);
    const enRango = FECHAS.includes(fecha);
    r.ok(v.ventanas === 27, `${fecha}: el calendario tiene 27 ventanas (${v.ventanas})`);
    r.ok(
      enRango
        ? v.hoyCal.length === 1 && v.hoyCal[0] === fecha && v.actual === fecha
        : v.hoyCal.length === 0 && v.actual === null,
      `${fecha}: ventana de hoy ${v.hoyCal.join(",") || "ninguna"}`,
    );
    r.ok(
      v.pasadas === FECHAS.filter((f) => f < fecha).length,
      `${fecha}: ${v.pasadas} ventanas abiertas (ya pasó)`,
    );
    if (enRango)
      r.ok(/\(hoy\)$/.test(v.etiquetaHoy), `${fecha}: la ventana de hoy dice «${v.etiquetaHoy}»`);
    r.ok(v.velas === esperado.velas, `${fecha}: velas encendidas ${v.velas}`);
  }
  await ctx.close();
}
{
  const { ctx, pagina, errores } = await abrir(`${base}/host/fecha.html`, { ancho: 390 });
  const titulo = await pagina.textContent(S(".jd-hoy-titulo", true));
  r.ok(
    /^Día 13:/.test(titulo) && errores.length === 0,
    `data-jd-hoy en la raíz fija la fecha (${titulo})`,
  );
  await ctx.close();
}

// 2b. Calendario de Adviento: rótulos, fiestas, tocar un día, teclado, carril y hilo dorado
console.log("\nCalendario de Adviento");
// Se ejecuta en la página: ¿algún punto del hilo dorado cae sobre una ventana, un rótulo, la
// leyenda o un texto de la ruta? Devuelve los choques.
function choquesDelHilo() {
  const raiz = document.querySelector("[data-jd-modo]");
  const trazo = raiz.querySelector(".jd-hilo-trazo");
  const base = raiz.getBoundingClientRect();
  const cajas = [
    ...raiz.querySelectorAll(
      ".jd-cal [data-jd-dia], .jd-cal-banda > *, .jd-cal-ley > *, .jd-cal-toca, .jd-cal-siempre > span:last-child, .jd-ruta .jd-h2, .jd-ruta .jd-rotulo, .jd-cal-desliza",
    ),
  ]
    .flatMap((el) => {
      // Las ventanas cuentan enteras; de los textos, solo lo que ocupan sus líneas.
      let rects = [el.getBoundingClientRect()];
      if (!el.hasAttribute("data-jd-dia")) {
        const rango = document.createRange();
        rango.selectNodeContents(el);
        rects = [...rango.getClientRects()];
      }
      return rects.map((r) => ({
        el,
        l: r.left - base.left,
        r: r.right - base.left,
        t: r.top - base.top,
        b: r.bottom - base.top,
      }));
    })
    .filter((c) => c.r > c.l);
  // Solo cuenta lo que se ve: en el carril, lo que queda fuera de su caja está recortado.
  const cal = raiz.querySelector(".jd-cal").getBoundingClientRect();
  const visibles = cajas.filter(
    (c) => !c.el.closest(".jd-cal") || (c.r > cal.left - base.left && c.l < cal.right - base.left),
  );
  const largo = trazo.getTotalLength();
  const choques = [];
  for (let l = 0; l <= largo; l += 3) {
    const p = trazo.getPointAtLength(l);
    for (const c of visibles) {
      const lc = c.el.closest(".jd-cal") ? Math.max(c.l, cal.left - base.left) : c.l;
      if (p.x > lc - 5 && p.x < c.r + 5 && p.y > c.t - 2 && p.y < c.b + 2)
        choques.push(`${c.el.className || c.el.tagName}@${Math.round(p.x)},${Math.round(p.y)}`);
    }
  }
  return { largo: Math.round(largo), choques: [...new Set(choques)].slice(0, 4) };
}
for (const ancho of [390, 768, 1024, 1440]) {
  const { ctx, pagina, errores } = await abrir(`${base}/index.html?jd_hoy=2026-12-16`, { ancho });
  await recorrer(pagina);
  await pagina.waitForTimeout(300);
  const h = await pagina.evaluate(choquesDelHilo);
  r.ok(
    h.largo > 1000 && h.choques.length === 0,
    `${ancho}: el hilo dorado (${h.largo}px) no cruza ventanas ni textos de la ruta ${h.choques.join(" ")}`,
  );
  const v = await pagina.evaluate(() => {
    const cal = document.querySelector(".jd-cal");
    const caja = (s) => document.querySelector(s).getBoundingClientRect();
    const hoy = caja(".jd-v-hoy");
    const c = cal.getBoundingClientRect();
    return {
      desliza: getComputedStyle(cal).overflowX,
      ancho: cal.scrollWidth > cal.clientWidth + 1,
      centro: Math.round(hoy.left + hoy.width / 2 - (c.left + c.width / 2)),
      p29: caja('[data-jd-dia="2026-11-29"]'),
      p13: caja('[data-jd-dia="2026-12-13"]'),
      p12: caja('[data-jd-dia="2026-12-12"]'),
      pista: getComputedStyle(document.querySelector(".jd-cal-desliza")).display,
      scrollW: document.documentElement.scrollWidth,
      vista: document.documentElement.clientWidth,
    };
  });
  if (ancho >= 1024) {
    r.ok(
      v.desliza === "visible" &&
        Math.abs(v.p29.left - v.p12.left) < 1 &&
        v.p12.top > v.p29.bottom &&
        Math.abs(v.p13.top - v.p12.top) < 1,
      `${ancho}: rejilla de 14 columnas en dos filas (29 nov y 12 dic en la misma columna)`,
    );
    r.ok(v.pista === "none", `${ancho}: sin la pista «Desliza» en escritorio`);
  } else {
    r.ok(v.ancho && v.desliza === "auto", `${ancho}: carril deslizable en móvil y tableta`);
    r.ok(
      Math.abs(v.centro) <= 2,
      `${ancho}: al cargar, el carril queda centrado en hoy (${v.centro}px)`,
    );
    r.ok(v.pista !== "none", `${ancho}: pista «Desliza para ver la ruta» visible`);
  }
  r.ok(v.scrollW <= v.vista, `${ancho}: el calendario no crea scroll horizontal`);
  r.ok(errores.length === 0, `${ancho}: sin errores ${errores.join(" | ")}`);
  await ctx.close();
}
{
  const { ctx, pagina, errores } = await abrir(`${base}/index.html?jd_hoy=2026-11-30`, {
    ancho: 1440,
  });
  await pagina.evaluate(() => {
    window.__medidas = [];
    window.gtag = (...a) => window.__medidas.push(a);
  });
  // Rótulos con los textos exactos de contenido.json
  const rotulos = await pagina.evaluate(() =>
    [...document.querySelectorAll(".jd-cal-banda")].map((b) => [
      b.querySelector(".jd-cal-fecha")?.textContent || "",
      b.querySelector(".jd-cal-celebra")?.textContent || "",
    ]),
  );
  const H = Object.fromEntries(CONTENIDO.ruta.hitos.map((x) => [x.id, x]));
  r.ok(
    JSON.stringify(rotulos) ===
      JSON.stringify([
        [H.adviento.fecha, H.adviento.celebracion],
        [H["san-juan-diego"].fecha, H["san-juan-diego"].celebracion],
        [H.guadalupe.fecha, H.guadalupe.celebracion],
        [H.posadas.fecha, H.posadas.celebracion],
        [H.navidad.fecha, H.navidad.celebracion],
      ]),
    `rótulos con los textos exactos de la ruta ${JSON.stringify(rotulos)}`,
  );
  const otros = await pagina.evaluate(() => ({
    ley: [...document.querySelectorAll(".jd-cal-ley > *")].map((x) => x.textContent),
    siempre: document.querySelector(".jd-cal-siempre").textContent.trim(),
    toca: document.querySelector(".jd-cal-toca").textContent,
    lista: getComputedStyle(document.querySelector(".jd-ruta-lista")).display,
  }));
  const S0 = H["todos-los-dias"];
  r.ok(otros.ley.join("|") === "Ya pasó|Hoy|Por venir", `leyenda ${otros.ley.join(" · ")}`);
  r.ok(
    otros.siempre === `${S0.fecha} · ${S0.celebracion}: ${S0.escuchar}`,
    `línea de cierre «${otros.siempre}»`,
  );
  r.ok(
    otros.toca === CONTENIDO.textosNuevos.estados.calToca && otros.lista === "none",
    "con JS: calendario en lugar de la lista",
  );
  // Iconos de fiesta en los días correctos
  const fiestas = await pagina.evaluate(() =>
    Object.fromEntries(
      [...document.querySelectorAll("[data-jd-fiesta]")].map((b) => [
        b.getAttribute("data-jd-dia"),
        `${b.getAttribute("data-jd-fiesta")}${b.querySelector("svg.jd-v-ico") ? "+ico" : ""}`,
      ]),
    ),
  );
  const domingos = ["2026-11-29", "2026-12-06", "2026-12-20"].every(
    (f) => fiestas[f] === "domingo+ico",
  );
  const farolitos = ["2026-12-16", "2026-12-19", "2026-12-23"].every(
    (f) => fiestas[f] === "posada+ico",
  );
  r.ok(
    domingos &&
      farolitos &&
      fiestas["2026-12-13"] === "gaudete+ico" &&
      fiestas["2026-12-12"] === "gpe+ico" &&
      fiestas["2026-12-24"] === "nochebuena+ico" &&
      fiestas["2026-12-25"] === "navidad+ico" &&
      fiestas["2026-12-09"] === "sjd+ico" &&
      !fiestas["2026-12-10"] &&
      Object.keys(fiestas).length === 15,
    `iconos de fiesta en los días correctos (${Object.keys(fiestas).length})`,
  );
  const sjd = await pagina.evaluate(() => {
    const cs = getComputedStyle(document.querySelector('[data-jd-dia="2026-12-09"]'));
    return { borde: cs.borderTopColor, ancho: cs.borderTopWidth, fondo: cs.backgroundColor };
  });
  r.ok(
    sjd.borde === "rgb(242, 196, 61)" && sjd.ancho === "2px" && sjd.fondo !== "rgb(242, 196, 61)",
    `9 dic con contorno dorado, sin relleno (${sjd.ancho} ${sjd.borde}, fondo ${sjd.fondo})`,
  );
  // Tocar un día abre el popup; «Hoy toca» se queda en hoy y la página no se mueve.
  const leer = () =>
    pagina.evaluate(() => {
      const m = document.querySelector(".jd-modal");
      const hoy = document.querySelector(".jd-hoy");
      const panel = m.querySelector("[role=dialog]");
      return {
        abierto: !m.hidden && getComputedStyle(m).display !== "none",
        hijoDeRaiz: m.parentElement === document.querySelector("[data-jd-modo]"),
        modal: panel.getAttribute("aria-modal"),
        etiqueta: document.getElementById(panel.getAttribute("aria-labelledby"))?.textContent,
        num: m.querySelector(".jd-hoja-num")?.textContent || "",
        titulo: m.querySelector(".jd-hoy-titulo")?.textContent || "",
        tambien: m.querySelectorAll(".jd-hoy-grupo .jd-fila").length,
        grupos: m.querySelectorAll(".jd-hoy-grupo").length,
        ingles: m.querySelector(".jd-ingles")?.textContent || "",
        cerrarX: m.querySelector(".jd-modal-x")?.getAttribute("aria-label"),
        volver: !!m.querySelector(".jd-volver"),
        hoyH2: hoy.querySelector("#jd-hoy-t").textContent,
        hoyNum: hoy.querySelector(".jd-hoja-num").textContent,
        hoyTitulo: hoy.querySelector(".jd-hoy-titulo").textContent,
        hoyVolver: !!hoy.querySelector(".jd-volver"),
        pulsadas: [...document.querySelectorAll('[aria-pressed="true"][data-jd-dia]')].map((b) =>
          b.getAttribute("data-jd-dia"),
        ),
        foco: document.activeElement?.getAttribute("data-jd-dia") || "",
        focoDentro: panel.contains(document.activeElement),
        y: Math.round(scrollY),
        overflow: document.documentElement.style.overflow,
        modales: document.querySelectorAll(".jd-modal").length,
        hojas: m.querySelectorAll(".jd-hoja").length,
        medidas: JSON.stringify(window.__medidas),
      };
    });
  const inicial = await leer();
  r.ok(
    !inicial.abierto && inicial.hijoDeRaiz && !inicial.hoyVolver,
    "el popup existe cerrado, como hijo directo de la raíz, y «Hoy toca» no tiene «Volver a hoy»",
  );
  const casosPopup = {
    "2026-12-09": /^Día 10:/,
    "2026-12-12": /^Día 13:/,
    "2026-12-16": /^Día 17:/,
    "2026-12-24": /^Día 25:/,
    "2026-12-25": /^Día 26:/,
  };
  // Cada caso se cierra de una forma distinta: X, clic fuera, Escape, «Volver a hoy».
  const cierres = [
    ["la X", () => pagina.click(".jd-modal-x")],
    ["clic fuera", () => pagina.mouse.click(12, 450)],
    ["Escape", () => pagina.keyboard.press("Escape")],
    ["«Volver a hoy»", () => pagina.click(".jd-modal .jd-volver")],
    ["la X", () => pagina.click(".jd-modal-x")],
  ];
  let k = 0;
  for (const [f, titulo] of Object.entries(casosPopup)) {
    const dia = Number(f.slice(8));
    await pagina.locator(`[data-jd-dia="${f}"]`).scrollIntoViewIfNeeded();
    const yAntes = await pagina.evaluate(() => Math.round(scrollY));
    await pagina.click(`[data-jd-dia="${f}"]`);
    await pagina.waitForTimeout(400);
    const v = await leer();
    r.ok(
      v.abierto &&
        v.modal === "true" &&
        v.etiqueta === `Lo del ${dia} de diciembre` &&
        v.num === String(dia) &&
        titulo.test(v.titulo),
      `${f}: el popup muestra «${v.etiqueta}», hoja ${v.num}, «${v.titulo}»`,
    );
    r.ok(
      v.tambien <= 4 && v.grupos <= 2 && v.cerrarX === "Cerrar" && v.volver,
      `${f}: mismo tope (${v.tambien} filas en ${v.grupos} grupos), X «${v.cerrarX}» y «Volver a hoy»`,
    );
    r.ok(
      v.hoyH2 === inicial.hoyH2 && v.hoyNum === "30" && v.hoyTitulo === inicial.hoyTitulo,
      `${f}: «Hoy toca» sigue en hoy («${v.hoyH2}», hoja ${v.hoyNum})`,
    );
    r.ok(
      v.y === yAntes && v.focoDentro && v.pulsadas.join() === f && v.overflow === "hidden",
      `${f}: sin scroll (${yAntes} → ${v.y}), foco dentro, aria-pressed y fondo bloqueado`,
    );
    const [como, cerrar] = cierres[k++];
    await cerrar();
    await pagina.waitForTimeout(250);
    const c = await leer();
    r.ok(
      !c.abierto && c.foco === f && c.pulsadas.length === 0 && c.overflow === "",
      `${f}: se cierra con ${como}, el foco vuelve a su ventana y el fondo se libera`,
    );
  }
  r.ok(
    inicial.medidas !== (await leer()).medidas &&
      (await leer()).medidas.includes('["event","jd_dia",{"fecha":"2026-12-12"}]'),
    "mide jd_dia con la fecha",
  );
  // Clic dentro del panel no lo cierra; dos aperturas seguidas no duplican nada.
  await pagina.click('[data-jd-dia="2026-12-03"]');
  await pagina.waitForTimeout(300);
  await pagina.click(".jd-modal .jd-hoja");
  const dentro = await leer();
  await pagina.keyboard.press("Escape");
  await pagina.click('[data-jd-dia="2026-12-04"]');
  await pagina.waitForTimeout(300);
  const otra = await leer();
  r.ok(dentro.abierto && /^Día 4:/.test(dentro.titulo), "un clic dentro del panel no lo cierra");
  r.ok(
    otra.modales === 1 && otra.hojas === 1 && /^Día 5:/.test(otra.titulo),
    `dos aperturas seguidas no duplican nada (${otra.modales} popup, ${otra.hojas} hoja)`,
  );
  // Tab no sale del popup, ni hacia delante ni hacia atrás.
  let fuera = 0;
  for (let i = 0; i < 25; i++) {
    await pagina.keyboard.press(i < 14 ? "Tab" : "Shift+Tab");
    if (!(await leer()).focoDentro) fuera++;
  }
  r.ok(fuera === 0, `Tab y Mayús+Tab no sacan el foco del popup (${fuera} fugas)`);
  // El fondo no se desplaza con la rueda mientras está abierto; al cerrar, sí.
  const y0 = (await leer()).y;
  await pagina.mouse.move(12, 450);
  await pagina.mouse.wheel(0, 900);
  await pagina.waitForTimeout(400);
  const y1 = (await leer()).y;
  // Play dentro del popup: suena en el reproductor de siempre y sigue al cerrar.
  await pagina.click(".jd-modal .jd-play-grande");
  await pagina.waitForTimeout(300);
  const sonando = () =>
    pagina.evaluate(() => ({
      rep: !document.querySelector(".jd-reproductor").hidden,
      audio: window.__audios.some((a) => a.__sonando),
    }));
  const s1 = await sonando();
  await pagina.keyboard.press("Escape");
  await pagina.waitForTimeout(200);
  const s2 = await sonando();
  await pagina.mouse.wheel(0, 900);
  await pagina.waitForTimeout(400);
  const y2 = (await leer()).y;
  r.ok(
    y1 === y0 && y2 > y1,
    `el fondo no se desplaza con el popup abierto (${y0} → ${y1}) y al cerrar sí (${y2})`,
  );
  r.ok(s1.rep && s1.audio, "play dentro del popup hace sonar el reproductor");
  r.ok(s2.audio, "cerrar el popup no detiene el audio");
  // Teclado: flechas entre ventanas, Enter abre el popup
  await pagina.focus('[data-jd-dia="2026-11-30"]');
  await pagina.keyboard.press("ArrowRight");
  await pagina.keyboard.press("ArrowRight");
  const foco = await pagina.evaluate(() => document.activeElement.getAttribute("data-jd-dia"));
  const anillo = await pagina.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  await pagina.keyboard.press("Enter");
  await pagina.waitForTimeout(300);
  const conTeclado = await leer();
  await pagina.keyboard.press("Escape");
  await pagina.waitForTimeout(200);
  const trasEscape = await leer();
  await pagina.keyboard.press("Home");
  const inicio = await pagina.evaluate(() => [
    document.activeElement.getAttribute("data-jd-dia"),
    [...document.querySelectorAll('[data-jd-dia][tabindex="0"]')].length,
  ]);
  r.ok(
    foco === "2026-12-02" && anillo !== "none",
    `flecha derecha mueve el foco visible (${foco}, ${anillo})`,
  );
  r.ok(
    conTeclado.abierto &&
      conTeclado.etiqueta === "Lo del 2 de diciembre" &&
      trasEscape.foco === "2026-12-02",
    `Enter abre el popup (${conTeclado.etiqueta}) y Escape devuelve el foco a la ventana`,
  );
  r.ok(
    inicio[0] === "2026-11-29" && inicio[1] === 1,
    "Inicio va al 29 nov y solo una ventana queda en el orden de Tab",
  );
  // La ventana de hoy también abre el popup, con lo de hoy.
  await pagina.click('[data-jd-dia="2026-11-30"]');
  await pagina.waitForTimeout(300);
  const deHoy = await leer();
  r.ok(
    deHoy.abierto &&
      deHoy.etiqueta === "Lo del 30 de noviembre" &&
      deHoy.titulo === inicial.hoyTitulo,
    `la ventana de hoy abre el popup con lo de hoy («${deHoy.titulo}»)`,
  );
  // Si la raíz sale del documento con el popup abierto, se devuelve el overflow del documento.
  await pagina.evaluate(() => document.querySelector("[data-jd-modo]").remove());
  await pagina.waitForTimeout(1500);
  const ov = await pagina.evaluate(() => document.documentElement.style.overflow);
  r.ok(ov === "", `quitar la raíz con el popup abierto restaura el overflow («${ov}»)`);
  r.ok(errores.length === 0, `calendario sin errores ${errores.join(" | ")}`);
  await ctx.close();
}
// A 390 el popup cabe en la pantalla y su contenido se desplaza por dentro.
{
  const { ctx, pagina, errores } = await abrir(`${base}/index.html?jd_hoy=2026-11-30`, {
    ancho: 390,
  });
  await pagina.locator('[data-jd-dia="2026-12-16"]').scrollIntoViewIfNeeded();
  await pagina.click('[data-jd-dia="2026-12-16"]');
  await pagina.waitForTimeout(400);
  const v = await pagina.evaluate(() => {
    const p = document.querySelector(".jd-modal [role=dialog]");
    const r0 = p.getBoundingClientRect();
    const alto = p.scrollHeight - p.clientHeight;
    p.scrollTop = 200;
    return {
      cabe: r0.left >= 0 && r0.top >= 0 && r0.right <= innerWidth && r0.bottom <= innerHeight,
      caja: [r0.left, r0.top, r0.right, r0.bottom].map(Math.round).join(","),
      ancho: Math.round(r0.width),
      alto,
      desplazado: p.scrollTop,
      // Lo que se ve en la esquina superior es el popup, no el encabezado ni otra cosa.
      encima: p.contains(document.elementFromPoint(r0.left + 30, r0.top + 30)),
    };
  });
  r.ok(
    v.cabe && v.ancho >= 360 && v.encima,
    `390: el popup cabe en la pantalla y está encima de todo (${v.caja})`,
  );
  r.ok(v.alto > 0 && v.desplazado > 0, `390: su contenido se desplaza por dentro (${v.alto}px)`);
  r.ok(errores.length === 0, `390: popup sin errores ${errores.join(" | ")}`);
  await ctx.close();
}
// Fuera del rango ninguna ventana es «hoy», pero el calendario se puede tocar.
for (const fecha of ["2026-11-28", "2026-12-26"]) {
  const { ctx, pagina } = await abrir(`${base}/index.html?jd_hoy=${fecha}`, { ancho: 390 });
  await pagina.locator('[data-jd-dia="2026-12-12"]').scrollIntoViewIfNeeded();
  await pagina.click('[data-jd-dia="2026-12-12"]');
  await pagina.waitForTimeout(500);
  const v = await pagina.evaluate(() => ({
    t: document.querySelector(".jd-modal .jd-modal-t").textContent,
    titulo: document.querySelector(".jd-modal .jd-hoy-titulo")?.textContent || "",
    hoy: document.querySelectorAll(".jd-v-hoy").length,
  }));
  r.ok(
    v.hoy === 0 && v.t === "Lo del 12 de diciembre" && /^Día 13:/.test(v.titulo),
    `${fecha}: sin ventana de hoy y el 12 dic abre su popup («${v.titulo}»)`,
  );
  await ctx.close();
}

// 2c. Cierre sin correo: compartir y, debajo, el aviso «Próximamente»
console.log("\nCierre sin correo");
// Color de fondo real (de una captura) en un punto de la página: el gradiente no se puede leer del CSS.
async function colorEn(pagina, x, y) {
  const png = await pagina.screenshot({ clip: { x, y, width: 1, height: 1 } });
  const otra = await navegador.newPage();
  const rgb = await otra.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0);
    return [...g.getImageData(0, 0, 1, 1).data.slice(0, 3)];
  }, png.toString("base64"));
  await otra.close();
  return rgb;
}
const luminancia = ([r0, g0, b0]) =>
  [r0, g0, b0]
    .map((c) => c / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
const contraste = (a, b) => {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
for (const ancho of [390, 1440]) {
  const { ctx, pagina } = await abrir(`${base}/index.html?jd_hoy=2026-11-30`, { ancho });
  await recorrer(pagina);
  const v = await pagina.evaluate(() => {
    const cta = document.querySelector(".jd-cta");
    const comp = document.querySelector(".jd-compartir");
    return {
      ultima: [...document.querySelectorAll("[data-jd-modo] section")].pop() === cta,
      antes: cta.previousElementSibling === comp,
      acciones: cta.querySelectorAll("a, button, input, form").length,
      textos: [".jd-pronto-ante", ".jd-h2-cta", ".jd-cta-p", ".jd-firma-pronto"].map(
        (s) => cta.querySelector(s)?.textContent,
      ),
      minis: cta.querySelectorAll(".jd-mini").length,
      filasMinis: new Set(
        [...cta.querySelectorAll(".jd-mini")].map((i) => Math.round(i.getBoundingClientRect().top)),
      ).size,
      sol: Math.round(cta.querySelector(".jd-sol-disco").getBoundingClientRect().width),
      estrella: !!cta.querySelector(".jd-belen"),
      wa: comp.querySelectorAll("[data-jd-compartir]").length,
    };
  });
  const E = CONTENIDO.textosNuevos.estados;
  r.ok(
    v.ultima && v.antes && v.wa === 1,
    `${ancho}: compartir va justo antes del cierre y lleva el WhatsApp`,
  );
  r.ok(v.acciones === 0, `${ancho}: el aviso no tiene botón, enlace ni campo (${v.acciones})`);
  r.ok(
    v.textos.join("|") ===
      `${E.proximamente}|${E.correoTitulo}|${E.correoTexto}|Juan Diego Network · ${CONTENIDO.textosNuevos.deStitch.firma}`,
    `${ancho}: textos del aviso «${v.textos[0]} / ${v.textos[1]}»`,
  );
  r.ok(
    v.minis === 13 && v.filasMinis === (ancho < 768 ? 2 : 1) && v.estrella,
    `${ancho}: 13 miniaturas en ${v.filasMinis} fila(s) y estrella de Belén`,
  );
  r.ok(v.sol <= (ancho < 768 ? 114 : 172), `${ancho}: sol proporcionado (${v.sol}px de diámetro)`);
  // Contraste del título de compartir sobre su fondo real (a la izquierda del texto).
  const t = await pagina.evaluate(() => {
    const h = document.querySelector(".jd-compartir .jd-h2");
    h.scrollIntoView({ block: "center" });
    const rango = document.createRange();
    rango.selectNodeContents(h);
    const rr = rango.getClientRects()[0];
    return {
      x: Math.max(2, Math.round(rr.left) - 6),
      y: Math.round(rr.top + 2),
      color: getComputedStyle(h).color,
    };
  });
  await pagina.waitForTimeout(200);
  const fondo = await colorEn(pagina, t.x, t.y);
  const tinta = t.color.match(/\d+/g).slice(0, 3).map(Number);
  const c = contraste(fondo, tinta);
  r.ok(
    c >= 4.5,
    `${ancho}: el título de compartir se lee (contraste ${c.toFixed(1)}:1 sobre rgb(${fondo}))`,
  );
  await ctx.close();
}
{
  const { ctx, pagina } = await abrir(`${base}/form/index.html`, { ancho: 1440 });
  const v = await pagina.evaluate(() => ({
    titulo: document.querySelector(".jd-h2-cta").textContent,
    aviso: !!document.querySelector(".jd-pronto, .jd-pronto-ante"),
    form: !!document.querySelector("[data-jd-form]"),
  }));
  r.ok(
    v.titulo === CONTENIDO.textosNuevos.delPlan.ctaTitulo && !v.aviso && v.form,
    `con correo el cierre sigue igual: «${v.titulo}» con formulario y sin «Próximamente»`,
  );
  await ctx.close();
}

// 3. Robustez en el anfitrión: globales, doble ejecución, desmontaje
console.log("\nRobustez en el anfitrión");
{
  const { ctx, pagina, errores } = await abrir(`${base}/host/index.html`, { ancho: 1440 });
  const globales = await pagina.evaluate(() =>
    Object.keys(window).filter((k) => !window.__clavesAntes.includes(k) && k !== "__clavesAntes"),
  );
  r.ok(globales.length === 0, `sin variables globales nuevas ${globales.join(",")}`);
  const contar = () =>
    pagina.evaluate(
      (sels) => sels.map((s) => document.querySelectorAll(s).length),
      [
        S(".jd-cinta-1 .jd-cinta-item", true),
        S(".jd-cinta-2 .jd-cinta-item", true),
        S(".jd-minis li", true),
        S(".jd-resultado", true),
        "[data-jd-dia]",
      ],
    );
  const antes = await contar();
  await pagina.evaluate(() => {
    const original = [...document.scripts].find((s) => s.textContent.includes("data-jd-init"));
    const otra = document.createElement("script");
    otra.textContent = original.textContent;
    document.body.appendChild(otra);
  });
  await pagina.waitForTimeout(600);
  const despues = await contar();
  r.ok(
    JSON.stringify(antes) === JSON.stringify(despues),
    `ejecutar el script dos veces no duplica nada (${antes} → ${despues})`,
  );

  await pagina.click(`${S(".jd-e1 .jd-tarjeta", true)} [data-jd-play]`);
  await pagina.waitForTimeout(300);
  const rep = await pagina.evaluate(
    ([sel]) => ({
      visible: !document.querySelector(sel).hidden,
      sonando: window.__audios.some((a) => a.__sonando),
    }),
    [S(".jd-reproductor", true)],
  );
  r.ok(rep.visible && rep.sonando, "«Escucha un adelanto» abre el reproductor y reproduce");
  const pos = await pagina.evaluate(
    ([sel]) => getComputedStyle(document.querySelector(sel)).position,
    [S(".jd-reproductor", true)],
  );
  r.ok(pos === "fixed", "el reproductor es fixed (sticky no sirve dentro de Beamly)");
  const fuentes = await pagina.evaluate(
    () => document.querySelectorAll("link[data-jd-fuentes]").length,
  );
  r.ok(
    fuentes === 1,
    `sin las fuentes en el sitio, el embed inyecta un solo <link> de Google Fonts (${fuentes})`,
  );
  await pagina.evaluate(() => document.querySelector("[data-jd-modo]").remove());
  await pagina.waitForTimeout(1500);
  const raf1 = await pagina.evaluate(() => window.__raf);
  await pagina.waitForTimeout(1000);
  const fin = await pagina.evaluate(() => ({
    raf: window.__raf,
    sonando: window.__audios.some((a) => a.__sonando),
    src: window.__audios.some((a) => a.getAttribute("src")),
  }));
  r.ok(fin.raf === raf1, `quitar la raíz detiene la animación (rAF ${raf1} → ${fin.raf})`);
  r.ok(!fin.sonando && !fin.src, "quitar la raíz detiene el audio");
  const quedan = await pagina.evaluate(
    ([sel]) => document.querySelectorAll(sel).length,
    [S(".jd-reproductor", true)],
  );
  r.ok(quedan === 0, "quitar la raíz desmonta el reproductor fijo");
  r.ok(errores.length === 0, `sin errores de consola en la robustez ${errores.join(" | ")}`);
  await ctx.close();
}

// 4. Formulario con configuración simulada
console.log("\nFormulario (Acumbamail simulado)");
for (const [estado, esperado] of [
  [0, "Revisa tu correo y confirma"],
  [-2, "Ya estabas en la lista"],
  [1, "No pudimos inscribirte"],
]) {
  const { ctx, pagina, errores } = await abrir(`${base}/form/index.html`, { ancho: 1440 });
  await pagina.evaluate(() => {
    window.__medidas = [];
    window.gtag = (...a) => window.__medidas.push(a);
  });
  let cuerpo = "";
  await pagina.route("https://acumbamail.com/newform/js/subscribe/**", (ruta) => {
    cuerpo = ruta.request().postData() || "";
    ruta.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify({ status: estado }),
    });
  });
  await pagina.fill("#jd-correo", "persona@ejemplo.com");
  await pagina.click(".jd-enviar");
  const sinCasilla = await pagina.textContent(".jd-form-msg");
  r.ok(sinCasilla.includes("Marca la casilla"), `estado ${estado}: sin consentimiento no se envía`);
  await pagina.check(".jd-consiento input");
  await pagina.click(".jd-enviar");
  await pagina.waitForTimeout(500);
  const texto = await pagina.evaluate(() => {
    const exito = document.querySelector(".jd-form-exito");
    return exito && !exito.hidden
      ? exito.textContent
      : document.querySelector(".jd-form-msg").innerHTML;
  });
  r.ok(texto.includes(esperado), `estado ${estado}: «${esperado}»`);
  if (estado === 1)
    r.ok(
      texto.includes("acumbamail.com/newform/web/uuid-prueba/999/"),
      "el error ofrece la página alojada del formulario",
    );
  r.ok(
    cuerpo.includes("email_1=persona%40ejemplo.com") && cuerpo.includes("signup_form_id=999"),
    `estado ${estado}: envía email_1 y signup_form_id`,
  );
  const medidas = await pagina.evaluate(() => JSON.stringify(window.__medidas));
  r.ok(
    medidas.includes("jd_suscripcion") && !medidas.includes("@"),
    `estado ${estado}: la medición no lleva el correo ${medidas}`,
  );
  r.ok(errores.length === 0, `estado ${estado}: sin errores de consola`);
  await ctx.close();
}
{
  const { ctx, pagina } = await abrir(`${base}/form/index.html?jd_hoy=2026-12-01`, { ancho: 390 });
  const antes = await pagina.evaluate(() => window.scrollY);
  await pagina.click(".jd-hoy-pie [data-jd-ir='cta']");
  await pagina.waitForTimeout(1300);
  const v = await pagina.evaluate(() => ({
    y: window.scrollY,
    form: !document.querySelector("[data-jd-form]").hidden,
    alojado: getComputedStyle(document.querySelector("[data-jd-alojado]")).display,
    texto: document.querySelector(".jd-cta-p").textContent,
  }));
  r.ok(v.y > antes, "con correo: «¿Te lo mandamos cada mañana?» baja al cierre");
  r.ok(v.form && v.alojado === "none", "con JS el formulario se muestra y el enlace alojado no");
  r.ok(v.texto.includes("Cada mañana te llega al correo"), "con correo: el texto del diseño");
  await ctx.close();
}
{
  // Sin respuesta de Acumbamail: a los 12 s se corta y se ofrece la página alojada.
  const ctx = await navegador.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.clock.install();
  const pagina = await ctx.newPage();
  await pagina.route("https://acumbamail.com/newform/js/subscribe/**", () => {});
  await pagina.goto(`${base}/form/index.html`, { waitUntil: "load" });
  await pagina.fill("#jd-correo", "persona@ejemplo.com");
  await pagina.check(".jd-consiento input");
  await pagina.click(".jd-enviar");
  await pagina.clock.fastForward(11000);
  const a11 = await pagina.textContent(".jd-form-msg");
  await pagina.clock.fastForward(2000);
  await pagina.waitForTimeout(300);
  const a13 = await pagina.innerHTML(".jd-form-msg");
  r.ok(
    a11 === "" && a13.includes("acumbamail.com/newform/web/uuid-prueba/999/"),
    "sin respuesta en 12 s el envío se corta y ofrece la página alojada",
  );
  await ctx.close();
}

// 5. Movimiento reducido y sin JS
console.log("\nMovimiento reducido y sin JavaScript");
{
  const { ctx, pagina } = await abrir(`${base}/index.html`, {
    ancho: 1440,
    contexto: { reducedMotion: "reduce" },
  });
  await recorrer(pagina);
  const v = await pagina.evaluate(() => ({
    animaciones: document.getAnimations().filter((a) => a.playState === "running").length,
    ocultas: [...document.querySelectorAll(".jd-revelar")].filter(
      (e) => getComputedStyle(e).opacity !== "1",
    ).length,
    duplicadas: document.querySelectorAll(".jd-pista.jd-duplicada").length,
  }));
  r.ok(v.animaciones === 0, `prefers-reduced-motion: sin animaciones (${v.animaciones})`);
  r.ok(
    v.ocultas === 0 && v.duplicadas === 0,
    "prefers-reduced-motion: todo visible y cintas quietas",
  );
  await ctx.close();
}
{
  const { ctx, pagina } = await abrir(`${base}/index.html`, {
    ancho: 390,
    contexto: { javaScriptEnabled: false },
  });
  const v = await pagina.evaluate(() => {
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.opacity !== "0";
    };
    return {
      titulos: [...document.querySelectorAll(".jd-tarjeta-titulo")].filter(visible).length,
      descripciones: [...document.querySelectorAll(".jd-desc")].filter(visible).length,
      tabla: visible(document.querySelector(".jd-tabla")),
      hoy: visible(document.querySelector(".jd-hoy-titulo")),
      whatsapp: visible(document.querySelector("[data-jd-compartir]")),
      hitos: [...document.querySelectorAll(".jd-ruta-lista li")].filter(visible).length,
      ventanas: document.querySelectorAll("[data-jd-dia]").length,
      correo: document.querySelectorAll('input[type="email"]').length,
    };
  });
  r.ok(
    v.titulos === 13 && v.descripciones === 13,
    `sin JS: las 13 tarjetas completas visibles (${v.titulos})`,
  );
  r.ok(
    v.tabla && v.hoy && v.whatsapp,
    "sin JS: tabla «¿Por dónde empezar?», «Hoy toca» y WhatsApp visibles",
  );
  r.ok(v.correo === 0, "sin JS y sin configurar: no hay campo de correo");
  r.ok(
    v.hitos === 6 && v.ventanas === 0,
    `sin JS: la ruta se ve como lista de 6 hitos (${v.hitos})`,
  );
  const saltos = await pagina.evaluate(() =>
    [...document.querySelectorAll("[data-jd-ir]")].map((b) => getComputedStyle(b).visibility),
  );
  r.ok(
    saltos.length > 0 && saltos.every((x) => x === "hidden"),
    "sin JS los botones de salto no se ven (no hay botones muertos)",
  );
  await ctx.close();
}
{
  const { ctx, pagina } = await abrir(`${base}/form/index.html`, {
    ancho: 390,
    contexto: { javaScriptEnabled: false },
  });
  const v = await pagina.evaluate(() => {
    const form = document.querySelector("[data-jd-form]");
    const alojado = document.querySelector("[data-jd-alojado] a");
    return {
      form: form.hidden && form.getBoundingClientRect().height === 0,
      metodo: form.getAttribute("method"),
      alojado: alojado.getBoundingClientRect().height > 0 ? alojado.href : "",
    };
  });
  r.ok(
    v.form && v.metodo === "post",
    "sin JS el formulario no se muestra ni puede enviarse por GET",
  );
  r.ok(
    v.alojado.includes("acumbamail.com/newform/web/uuid-prueba/999/"),
    "sin JS se ofrece la página alojada",
  );
  await ctx.close();
}

// 5b. Portadas: cadena de respaldo cuando falla el proxy de Beamly (I4)
console.log("\nRespaldo de portadas");
for (const [nombre, url, segundo] of [
  ["sin urlVercel", `${base}/host/index.html`, /images\.beamly\.com\/fetch\/.*\?w=296$/],
  ["con urlVercel", `${base}/host/vercel.html`, /^https:\/\/vercel\.prueba\.jdn\/assets\/covers\//],
]) {
  const ctx = await navegador.newContext({ viewport: { width: 1440, height: 900 } });
  const pagina = await ctx.newPage();
  const pedidas = { proxy: 0, segundo: 0, original: [] };
  const webp = readFileSync(join(DIST, "assets/covers/salmozzzz.webp"));
  const servirWebp = (ruta) => ruta.fulfill({ status: 200, contentType: "image/webp", body: webp });
  // El paso 2 falla solo para Salmozzzz: así se ve el paso 3 (original) y nada más.
  const esSalmo = (u) => u.includes("5f538742") || u.includes("salmozzzz");
  await pagina.route(/images\.beamly\.com|vercel\.prueba\.jdn/, (ruta) => {
    const u = ruta.request().url();
    if (segundo.test(u)) {
      pedidas.segundo++;
      return esSalmo(u) ? ruta.fulfill({ status: 404, body: "" }) : servirWebp(ruta);
    }
    pedidas.proxy++;
    return ruta.fulfill({ status: 404, body: "" });
  });
  await pagina.route("https://artwork.captivate.fm/**", (ruta) => {
    pedidas.original.push(ruta.request().url());
    return servirWebp(ruta);
  });
  await pagina.goto(url, { waitUntil: "networkidle" });
  await recorrer(pagina);
  await pagina.waitForTimeout(800);
  const rotas = await pagina.evaluate(
    () =>
      [...document.querySelectorAll("[data-jd-modo] img[src]")].filter(
        (i) => i.complete && i.naturalWidth === 0,
      ).length,
  );
  const ajenos = pedidas.original.filter((u) => !esSalmo(u));
  r.ok(
    rotas === 0 && pedidas.segundo > 0,
    `${nombre}: con el proxy caído todas las portadas cargan por el paso 2 (${pedidas.segundo} pedidas)`,
  );
  r.ok(
    pedidas.original.length > 0 && ajenos.length === 0,
    `${nombre}: el original solo se pide si también falla el paso 2 (${pedidas.original.length} de Salmozzzz, ${ajenos.length} otras)`,
  );
  await ctx.close();
}

// 5c. Hoy toca se recalcula al volver a la pestaña; el HTML que llega tarde se activa igual
console.log("\nFecha que cambia y HTML que llega tarde");
{
  const ctx = await navegador.newContext({
    viewport: { width: 1440, height: 900 },
    timezoneId: "America/Mexico_City",
  });
  await ctx.clock.install({ time: new Date("2026-12-09T23:58:00-06:00") });
  const pagina = await ctx.newPage();
  await pagina.goto(`${base}/index.html`, { waitUntil: "load" });
  const antes = await pagina.textContent(".jd-hoy-titulo");
  await pagina.clock.setSystemTime(new Date("2026-12-10T07:30:00-06:00"));
  await pagina.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  const despues = await pagina.textContent(".jd-hoy-titulo");
  const hoyCal = await pagina.getAttribute(".jd-v-hoy", "data-jd-dia");
  r.ok(
    /^Día 10:/.test(antes) && /^Día 11:/.test(despues) && hoyCal === "2026-12-10",
    `al volver a la pestaña al día siguiente cambia «Hoy toca» («${antes}» → «${despues}»)`,
  );
  await ctx.close();
}
{
  const ctx = await navegador.newContext({ viewport: { width: 390, height: 900 } });
  await ctx.clock.install();
  const pagina = await ctx.newPage();
  const errores = [];
  pagina.on("pageerror", (e) => errores.push(String(e)));
  await pagina.goto(`${base}/host/tarde.html`, { waitUntil: "load" });
  await pagina.clock.fastForward(15000);
  await pagina.evaluate(
    (html) => {
      document.getElementById("app").innerHTML = html;
    },
    normal.embedHtml.replace(/<script>[\s\S]*<\/script>/, ""),
  );
  const antes = await pagina.evaluate(() => ({
    init: document.querySelector("[data-jd-modo]").hasAttribute("data-jd-init"),
    saltos: [...document.querySelectorAll("[data-jd-ir]")].map(
      (b) => getComputedStyle(b).visibility,
    ),
  }));
  await pagina.clock.fastForward(6000);
  const despues = await pagina.evaluate(() => ({
    init: document.querySelector("[data-jd-modo]").hasAttribute("data-jd-init"),
    saltos: [...document.querySelectorAll("[data-jd-ir]")].map(
      (b) => getComputedStyle(b).visibility,
    ),
  }));
  r.ok(
    !antes.init && antes.saltos.every((x) => x === "hidden"),
    "antes de activarse la raíz, los botones de salto no se ven",
  );
  r.ok(
    despues.init && despues.saltos.every((x) => x === "visible") && errores.length === 0,
    "el HTML que aparece 15 s después del script se activa igual",
  );
  await ctx.close();
}

// 5d. Plan B: la versión de Vercel dentro de un iframe en el sitio
console.log("\nPlan B (iframe)");
for (const ancho of [390, 1440]) {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: 844 } });
  await ctx.addInitScript(instrumentar);
  const pagina = await ctx.newPage();
  await pagina.goto(`${base}/iframe/madre.html`, { waitUntil: "networkidle" });
  await pagina.waitForTimeout(800);
  const alto = await pagina.evaluate(
    () => document.getElementById("jdn-dic-iframe").getBoundingClientRect().height,
  );
  for (const [donde, fraccion] of [
    ["media página", 0.5],
    ["el final", 0.97],
  ]) {
    await pagina.evaluate(playCerca, [
      "[data-jd-modo] [data-jd-play], [data-jd-modo] [data-jd-ep]",
      fraccion,
      "#jdn-dic-iframe",
    ]);
    await pagina.waitForTimeout(700);
    const m = await pagina.evaluate(medirReproductor, [".jd-reproductor", null, "#jdn-dic-iframe"]);
    r.ok(
      alto > 3000 && m.visible && m.dentro && m.encima,
      `iframe ${ancho}: play desde ${donde}, reproductor visible (${m.caja} en ${m.vista})`,
    );
  }
  await ctx.close();
}

// Rostro en constelación del hero: se ve en escritorio, el móvil no lo descarga y en Beamly sale
// del repo público, con un segundo origen si el primero falla.
console.log("\nConstelación del hero");
{
  const FIGURA = join(DIST, "assets/constelacion-guadalupe.webp");
  const medir = () => {
    const caja = document.querySelector(".jd-const, [role=img][aria-label*=constelaci]");
    const img = caja?.querySelector("img");
    return {
      visible: !!caja && getComputedStyle(caja).display !== "none",
      nombre: caja?.getAttribute("aria-label") || "",
      ancho: img ? img.naturalWidth : 0,
      opacidad: img ? getComputedStyle(img).opacity : "",
      alt: img ? img.getAttribute("alt") : null,
    };
  };
  for (const ancho of [390, 1440]) {
    const ctx = await navegador.newContext({ viewport: { width: ancho, height: 900 } });
    const pagina = await ctx.newPage();
    let pedidas = 0;
    pagina.on("request", (q) => {
      if (/constelacion-guadalupe/.test(q.url())) pedidas++;
    });
    await pagina.goto(`${base}/index.html`, { waitUntil: "networkidle" });
    await pagina.waitForTimeout(2200);
    const v = await pagina.evaluate(medir);
    if (ancho === 390)
      r.ok(!v.visible && pedidas === 0, `390: sin figura y sin descargarla (${pedidas} pedidos)`);
    else
      r.ok(
        v.visible && v.ancho === 800 && v.opacidad === "1" && v.alt === "" && pedidas === 1,
        `1440: el rostro en constelación se ve (${v.ancho}px, opacidad ${v.opacidad})`,
      );
    if (ancho === 1440) {
      r.ok(/Virgen de Guadalupe/.test(v.nombre), `1440: se anuncia como imagen («${v.nombre}»)`);
      await pagina.setViewportSize({ width: 390, height: 844 });
      await pagina.waitForTimeout(400);
      const chico = await pagina.evaluate(medir);
      r.ok(!chico.visible, "al angostar la ventana la figura se oculta");
    }
    await ctx.close();
  }
  // En el embed: primer origen caído, entra el respaldo; los dos caídos, no queda nada roto.
  for (const caso of ["respaldo", "sin red"]) {
    const ctx = await navegador.newContext({ viewport: { width: 1440, height: 900 } });
    const pagina = await ctx.newPage();
    const errores = [];
    pagina.on("pageerror", (e) => errores.push(String(e)));
    const pedidas = [];
    await pagina.route(/constelacion-guadalupe\.webp/, (ruta) => {
      const u = ruta.request().url();
      pedidas.push(new URL(u).hostname);
      if (caso === "respaldo" && /raw\.githubusercontent\.com/.test(u))
        return ruta.fulfill({ path: FIGURA, contentType: "image/webp" });
      return ruta.abort();
    });
    await pagina.goto(`${base}/host/ancha.html`, { waitUntil: "load" });
    await pagina.waitForTimeout(2600);
    const v = await pagina.evaluate(medir);
    const orden = pedidas.join(" > ");
    if (caso === "respaldo")
      r.ok(
        orden === "cdn.jsdelivr.net > raw.githubusercontent.com" && v.ancho === 800,
        `embed: si falla el CDN entra el respaldo (${orden})`,
      );
    else {
      const resto = await pagina.evaluate(
        () => document.querySelectorAll("[data-jd-modo] [role=img] img").length,
      );
      r.ok(
        pedidas.length === 2 && v.ancho === 0 && resto === 0 && v.nombre === "",
        `embed: sin ningún origen no queda imagen rota ni se anuncia (${orden})`,
      );
    }
    r.ok(errores.length === 0, `embed (${caso}): sin errores ${errores.join(" | ")}`);
    await ctx.close();
  }
}

// 6. Capturas para docs/capturas (página completa, hilo dibujado)
console.log("\nCapturas");
for (const ancho of [390, 1440]) {
  const { ctx, pagina } = await abrir(`${base}/index.html?jd_hoy=2026-11-30`, { ancho });
  await recorrer(pagina);
  await pagina.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await pagina.waitForTimeout(1500);
  const buffer = await pagina.screenshot({ fullPage: true, type: "jpeg", quality: 72 });
  const peso = await guardarReducida(navegador, buffer, join(CAPTURAS, `pagina-${ancho}.jpg`));
  r.ok(
    peso < 1.5 * 1024 * 1024,
    `docs/capturas/pagina-${ancho}.jpg (${(peso / 1024).toFixed(0)} KB)`,
  );
  await ctx.close();
}

await navegador.close();
servidor.close();
r.resumen();
