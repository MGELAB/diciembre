// Prueba dentro de Beamly real, sin publicar nada: abre juandiegonetwork.com/nosotros en Playwright,
// reemplaza su contenido principal por dist/beamly-embed.html (ejecutando su script) y comprueba que
// el encabezado y el pie del sitio no cambian y que los estilos del sitio no rompen los nuestros.
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  apilar,
  cargarPlaywright,
  crearRegistro,
  guardarReducida,
  medirReproductor,
  playCerca,
} from "./comun.mjs";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const embed = readFileSync(join(RAIZ, "dist/beamly-embed.html"), "utf8");
const marcado = embed.replace(/<script>[\s\S]*<\/script>\s*$/, "");
const codigo = embed.match(/<script>([\s\S]*)<\/script>\s*$/)[1];
const URLS = ["https://juandiegonetwork.com/nosotros", "https://juandiegonetwork.com/contacto"];
const CAPTURAS_EXTRA = process.env.JD_CAPTURAS || "";

const { chromium } = await cargarPlaywright();
const r = crearRegistro();
const navegador = await chromium.launch();

const medirSitio = () => {
  const datos = (el) => {
    if (!el) return null;
    const cs = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    return {
      alto: Math.round(rect.height),
      ancho: Math.round(rect.width),
      fuente: cs.fontFamily,
      tam: cs.fontSize,
      color: cs.color,
      fondo: cs.backgroundColor,
    };
  };
  const enlaces = [...document.querySelectorAll("app-header a")].slice(0, 5).map((a) => {
    const cs = getComputedStyle(a);
    return `${cs.color}|${cs.fontFamily}|${cs.fontSize}`;
  });
  return {
    cabeza: datos(document.querySelector("app-header header")),
    pie: datos(document.querySelector("app-footer footer")),
    pieTexto: datos(document.querySelector("app-footer p")),
    enlaces,
  };
};

for (const ancho of [1440, 390]) {
  console.log(`\nBeamly real ${ancho}px`);
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: 900 } });
  const pagina = await ctx.newPage();
  let url = null;
  for (const u of URLS) {
    try {
      await pagina.goto(u, { waitUntil: "networkidle", timeout: 60000 });
      if (await pagina.$("app-page-template .main-content-container")) {
        url = u;
        break;
      }
    } catch (e) {
      console.log(`  no cargó ${u}: ${String(e).slice(0, 120)}`);
    }
  }
  if (!url) {
    r.ok(false, `${ancho}: no se pudo cargar una página real de juandiegonetwork.com (¿sin red?)`);
    await ctx.close();
    continue;
  }
  await pagina.waitForTimeout(1500);
  const antes = await pagina.evaluate(medirSitio);

  const errores = [];
  pagina.on("pageerror", (e) => errores.push(String(e)));
  pagina.on("console", (m) => {
    if (m.type() === "error") errores.push(m.text());
  });
  await pagina.evaluate(
    ([html, js]) => {
      const caja = document.querySelector("app-page-template .main-content-container");
      caja.innerHTML = html;
      const s = document.createElement("script");
      s.textContent = js;
      caja.appendChild(s);
    },
    [marcado, codigo],
  );
  await pagina.waitForTimeout(2000);
  const alto = await pagina.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < alto; y += 700) {
    await pagina.evaluate((yy) => window.scrollTo(0, yy), y);
    await pagina.waitForTimeout(60);
  }
  await pagina.evaluate(() => window.scrollTo(0, 0));
  await pagina.waitForTimeout(800);
  const despues = await pagina.evaluate(medirSitio);
  r.ok(
    JSON.stringify(antes.cabeza) === JSON.stringify(despues.cabeza) &&
      JSON.stringify(antes.enlaces) === JSON.stringify(despues.enlaces),
    `${ancho}: el encabezado del sitio queda igual (${url})`,
  );
  r.ok(
    JSON.stringify(antes.pieTexto) === JSON.stringify(despues.pieTexto) &&
      antes.pie?.fondo === despues.pie?.fondo,
    `${ancho}: el pie del sitio queda igual`,
  );

  const nuestro = await pagina.evaluate(() => {
    const raiz = document.querySelector("[data-jd-modo]");
    const rect = raiz.getBoundingClientRect();
    const h1 = raiz.querySelector("h1");
    const h2 = raiz.querySelector("h2");
    const tarjeta = raiz.querySelector("article");
    return {
      init: raiz.hasAttribute("data-jd-init"),
      izq: Math.round(rect.left),
      ancho: Math.round(rect.width),
      vista: document.documentElement.clientWidth,
      doc: document.documentElement.scrollWidth,
      h1: getComputedStyle(h1).fontFamily,
      h1Tam: parseFloat(getComputedStyle(h1).fontSize),
      h2Tam: parseFloat(getComputedStyle(h2).fontSize),
      cajaTarjeta: tarjeta ? getComputedStyle(tarjeta).boxSizing : "",
      imgs: [...raiz.querySelectorAll("img[src]")].filter((i) => i.complete && i.naturalWidth === 0)
        .length,
    };
  });
  r.ok(nuestro.init, `${ancho}: el script se inició dentro de Beamly`);
  r.ok(
    nuestro.izq === 0 && nuestro.ancho === nuestro.vista,
    `${ancho}: ancho completo pese al contenedor (${nuestro.izq}, ${nuestro.ancho})`,
  );
  r.ok(
    nuestro.doc <= nuestro.vista,
    `${ancho}: sin scroll horizontal (${nuestro.doc} ≤ ${nuestro.vista})`,
  );
  r.ok(
    nuestro.h1.includes("Alegreya") && nuestro.h1Tam >= 46 && nuestro.h2Tam >= 30,
    `${ancho}: tipografía propia intacta (h1 ${nuestro.h1Tam}px, h2 ${nuestro.h2Tam}px)`,
  );
  r.ok(
    nuestro.cajaTarjeta === "border-box",
    `${ancho}: el reset local manda dentro de [data-jd-modo]`,
  );
  r.ok(nuestro.imgs === 0, `${ancho}: todas las portadas cargaron (${nuestro.imgs} rotas)`);

  // Salto interno con el encabezado sticky de Beamly encima.
  const urlAntes = pagina.url();
  await pagina.click("[data-jd-modo] [data-jd-ir='hoy']");
  await pagina.waitForTimeout(1500);
  const salto = await pagina.evaluate(() => {
    const cab = document.querySelector("app-header header").getBoundingClientRect();
    const h2 = document
      .querySelector("[data-jd-modo] [data-jd-destino='hoy'] h2")
      .getBoundingClientRect();
    return { cab: Math.round(cab.bottom), h2: Math.round(h2.top), y: Math.round(window.scrollY) };
  });
  r.ok(
    pagina.url() === urlAntes && salto.y > 200,
    `${ancho}: «Empezar por hoy» hace scroll sin navegar pese a <base href="/">`,
  );
  r.ok(
    salto.h2 >= salto.cab - 4,
    `${ancho}: el título de «Hoy toca» queda debajo del encabezado sticky (${salto.h2} ≥ ${salto.cab})`,
  );

  // B1. El reproductor es fijo: tras pulsar play desde cualquier punto queda completo en la vista,
  // nada del sitio lo tapa y no toca los botones flotantes (.voice-btn, .scroll-to-top). Antes era
  // sticky y el overflow:hidden de app-page-template lo dejaba a miles de píxeles.
  await pagina.evaluate(() => {
    HTMLMediaElement.prototype.play = function () {
      this.dispatchEvent(new Event("play"));
      return Promise.resolve();
    };
  });
  const selRep = "[data-jd-modo] > [role='region']";
  for (const [donde, fraccion] of [
    ["el inicio", 0.12],
    ["media página", 0.5],
    ["el final", 0.97],
  ]) {
    await pagina.evaluate(playCerca, [
      "[data-jd-modo] [data-jd-play], [data-jd-modo] [data-jd-ep]",
      fraccion,
    ]);
    await pagina.waitForTimeout(600);
    const m = await pagina.evaluate(medirReproductor, [selRep, ".voice-btn, .scroll-to-top"]);
    r.ok(
      m.visible && m.dentro && m.encima && m.pos === "fixed",
      `${ancho}: play desde ${donde}, reproductor completo y visible (${m.caja} en ${m.vista})`,
    );
    r.ok(
      // Con ocultarFlotantesDelSitio activo no queda ninguno a la vista; si se desactiva, el
      // reproductor sigue sin poder tocarlos.
      !m.choca,
      `${ancho}: el reproductor no toca los botones flotantes del sitio (${m.flotantes} a la vista)`,
    );
    if (CAPTURAS_EXTRA && fraccion === 0.5)
      await pagina.screenshot({ path: join(CAPTURAS_EXTRA, `beamly-reproductor-${ancho}.png`) });
  }
  // Al bajar hasta el pie del sitio sigue a la vista.
  await pagina.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await pagina.waitForTimeout(600);
  const alPie = await pagina.evaluate(medirReproductor, [selRep, ".voice-btn, .scroll-to-top"]);
  r.ok(
    alPie.dentro && alPie.encima && !alPie.choca,
    `${ancho}: con el pie del sitio a la vista, el reproductor sigue visible`,
  );

  const nuestros = errores.filter(
    (e) =>
      /jdn|jd-|IIFE|app\.js/i.test(e) || !/Failed to load resource|favicon|gtag|analytics/i.test(e),
  );
  if (errores.length)
    console.log(`  (consola del sitio tras inyectar: ${errores.length} mensajes)`);
  r.ok(
    !errores.some((e) => !/Failed to load resource/.test(e)) || nuestros.length === 0,
    `${ancho}: sin excepciones de nuestro script ${nuestros.join(" | ").slice(0, 300)}`,
  );

  // Captura: encabezado + inicio, mitad y cierre + pie, apilados.
  await pagina.evaluate(() =>
    document.querySelector("[data-jd-modo] [aria-label] button:last-of-type")?.click(),
  );
  const vistas = [];
  const total = await pagina.evaluate(() => document.documentElement.scrollHeight);
  for (const y of [0, Math.round(total * 0.42), total]) {
    await pagina.evaluate((yy) => window.scrollTo(0, yy), y);
    await pagina.waitForTimeout(900);
    vistas.push(await pagina.screenshot({ type: "png" }));
  }
  const destino = join(RAIZ, `docs/capturas/beamly-${ancho}.png`);
  const peso = await guardarReducida(navegador, await apilar(navegador, vistas), destino, {
    png: true,
  });
  r.ok(
    peso < 1.5 * 1024 * 1024,
    `docs/capturas/beamly-${ancho}.png (${(peso / 1024).toFixed(0)} KB)`,
  );
  await ctx.close();
}

await navegador.close();
r.resumen();
