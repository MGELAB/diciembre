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
  "2026-11-28": { antes: "Mañana empieza el Adviento", tramo: null, velas: 0 },
  "2026-11-29": {
    titulo: /^Introducción/,
    num: "29",
    celebra: "Empieza el Adviento",
    tramo: "adviento",
    velas: 1,
  },
  "2026-11-30": { titulo: /^Día 1:/, num: "30", tramo: "adviento", velas: 1 },
  "2026-12-09": {
    titulo: /^Día 10:/,
    celebra: "Fiesta de San Juan Diego",
    tramo: "san-juan-diego",
    velas: 2,
    ingles: "Here Is Told",
  },
  "2026-12-12": {
    titulo: /^Día 13:/,
    celebra: "Fiesta de la Virgen de Guadalupe",
    tramo: "guadalupe",
    velas: 2,
  },
  "2026-12-16": { titulo: /^Día 17:/, tramo: "posadas", velas: 3, noche: "Las Posadas" },
  "2026-12-24": { titulo: /^Día 25:/, celebra: "Nochebuena", tramo: "navidad", velas: 5 },
  "2026-12-25": { titulo: /^Día 26:/, celebra: "Navidad", tramo: "navidad", velas: 5 },
  "2026-12-26": { feliz: true, tramo: null, velas: 5 },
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
        tramo: q(".jd-nodo.jd-actual")?.getAttribute("data-jd-hito") || null,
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
    r.ok(v.tramo === esperado.tramo, `${fecha}: tramo actual de la ruta ${v.tramo}`);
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
      ([a, b, c, d]) => [a, b, c, d].map((s) => document.querySelectorAll(s).length),
      [
        S(".jd-cinta-1 .jd-cinta-item", true),
        S(".jd-cinta-2 .jd-cinta-item", true),
        S(".jd-minis li", true),
        S(".jd-resultado", true),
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
  const tramo = await pagina.getAttribute(".jd-nodo.jd-actual", "data-jd-hito");
  r.ok(
    /^Día 10:/.test(antes) && /^Día 11:/.test(despues) && tramo === "san-juan-diego",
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
