// Pruebas sobre las salidas del build (plan D2, D4, D6). Se construye en una carpeta temporal y
// además se exige que dist/ esté al día con src/.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Script } from "node:vm";
import {
  acortarClases,
  construir,
  minificarCss,
  origenesFigura,
  segunCorreo,
} from "../scripts/build.mjs";
import { minificarJs } from "../scripts/minificar.mjs";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), "utf8");
const podcasts = JSON.parse(leer("src/data/podcasts.json")).podcasts;
const contenido = JSON.parse(leer("src/data/contenido.json"));
const configVacia = JSON.parse(leer("src/config.json"));
const salida = construir({ salida: mkdtempSync(join(tmpdir(), "jd-build-")), silencioso: true });
const { embedHtml, indexHtml, iframeHtml } = salida;

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
// En el embed la hoja completa viaja dentro del script (Beamly reescribe los <style> y pierde
// declaraciones); en <style> solo queda el CSS crítico.
const cssCritico = embedHtml.match(/<style>([\s\S]*?)<\/style>/)[1];
const css = JSON.parse(embedHtml.match(/"css":("(?:[^"\\]|\\.)*")/)[1]);
// La raíz del embed lleva un id propio de cada versión (ver scripts/build.mjs).
const idEmbed = embedHtml.match(/<div id="(j[0-9a-z]{5})"[^>]*data-jd-modo="embed"/)[1];
const sinScript = (html) => html.replace(/<script>[\s\S]*?<\/script>/g, "");

// Recorre el CSS y devuelve cada selector de regla normal con la @-regla que lo contiene.
function selectores(fuente) {
  const lista = [];
  const recorrer = (texto, dentro) => {
    let i = 0;
    while (i < texto.length) {
      const abre = texto.indexOf("{", i);
      if (abre < 0) break;
      const prelude = texto.slice(i, abre).trim();
      let nivel = 1;
      let j = abre + 1;
      while (j < texto.length && nivel > 0) {
        if (texto[j] === "{") nivel++;
        else if (texto[j] === "}") nivel--;
        j++;
      }
      const cuerpo = texto.slice(abre + 1, j - 1);
      if (prelude.startsWith("@keyframes")) {
        // Los fotogramas (from, to, 50%) no son selectores.
      } else if (prelude.startsWith("@")) recorrer(cuerpo, prelude);
      else {
        let prof = 0;
        let actual = "";
        for (const c of prelude) {
          if (c === "(") prof++;
          if (c === ")") prof--;
          if (c === "," && prof === 0) {
            lista.push({ sel: actual.trim(), dentro });
            actual = "";
          } else actual += c;
        }
        lista.push({ sel: actual.trim(), dentro });
      }
      i = j;
    }
  };
  recorrer(fuente.replace(/@import url\("[^"]*"\);/g, ""), null);
  return lista;
}

test("dist/ está al día con src/ (correr npm run build)", () => {
  assert.equal(leer("dist/beamly-embed.html"), embedHtml);
  assert.equal(leer("dist/index.html"), indexHtml);
  assert.equal(leer("dist/beamly-iframe.html"), iframeHtml);
});

// El límite era 150 KB, lo único que entonces se sabía que Beamly aceptaba. El 30 nov Beamly
// aceptó en producción una versión de 151.8 KB (la del popup del calendario), así que ese número no
// era un tope real. Se deja en 156 KB; por encima de eso no hay nada probado.
test("el embed pesa menos de 156 KB", () => {
  const bytes = Buffer.byteLength(embedHtml);
  assert.ok(bytes < 156 * 1024, `${(bytes / 1024).toFixed(1)} KB`);
});

// El rostro en constelación del hero (Stitch, docs/design/v3) no viaja dentro del bloque: pesa más
// que todo el embed. Sale del repo público con el commit fijado (ADR 0007).
test("la figura del hero se sirve desde el repo, con respaldo, y no va incrustada", () => {
  const f = configVacia.figuraHero;
  assert.match(f.commit, /^[0-9a-f]{40}$/);
  assert.ok(existsSync(new URL(`../${f.archivo}`, import.meta.url)), f.archivo);
  const ruta = `${f.repo}@${f.commit}/${f.archivo}`;
  assert.ok(embedHtml.includes(`"https://cdn.jsdelivr.net/gh/${ruta}"`));
  assert.ok(
    embedHtml.includes(`"https://raw.githubusercontent.com/${f.repo}/${f.commit}/${f.archivo}"`),
  );
  assert.ok(!embedHtml.includes("data:image/"), "sin imágenes incrustadas");
  assert.ok(!sinScript(embedHtml).includes("constelacion-"), "la pide el script, no el HTML");
  assert.ok(indexHtml.includes('"figura":["assets/constelacion-guadalupe.webp"]'));
  assert.deepEqual(origenesFigura({ ...f, commit: "main" }, true), undefined, "commit sin fijar");
  assert.deepEqual(origenesFigura(undefined, true), undefined);
});

// La URL del embed apunta a un commit: el archivo de ese commit tiene que ser el que está en dist/.
test("el commit fijado de la figura trae el mismo archivo que dist/", (t) => {
  const f = configVacia.figuraHero;
  const git = (...a) => execFileSync("git", a, { cwd: RAIZ, encoding: "utf8" }).trim();
  let enCommit;
  try {
    enCommit = git("rev-parse", `${f.commit}:${f.archivo}`);
  } catch {
    return t.skip("el commit no está en este clon");
  }
  assert.equal(enCommit, git("hash-object", f.archivo));
});

test('sin href="#…", sin url(#…) y sin raya larga', () => {
  for (const [nombre, html] of [
    ["embed", embedHtml],
    ["index", indexHtml],
    ["iframe", iframeHtml],
  ]) {
    assert.ok(!html.includes('href="#'), nombre);
    assert.ok(!html.includes("url(#"), nombre);
    assert.ok(!html.includes("—"), nombre);
  }
});

test("todo selector CSS del embed empieza por el id de su raíz", () => {
  const lista = selectores(css);
  assert.ok(lista.length > 200);
  const malos = lista.filter(({ sel }) => !sel.startsWith(`#${idEmbed}`));
  assert.deepEqual(malos, []);
  // Sin @import: bloquearía el render y el sitio ya carga las fuentes (app.js las pide si faltan).
  assert.ok(!css.includes("@import"));
});

test("las clases del embed llevan el prefijo jd-", () => {
  const clases = [...sinScript(embedHtml).matchAll(/class="([^"]*)"/g)].flatMap((m) =>
    m[1].split(/\s+/),
  );
  const malas = clases.filter((c) => c && !c.startsWith("jd-"));
  assert.deepEqual([...new Set(malas)], []);
});

test("los 13 títulos y los 13 textos de botón del brief, exactos", () => {
  for (const html of [embedHtml, indexHtml]) {
    for (const p of podcasts) {
      assert.ok(html.includes(`>${esc(p.titulo)}</h3>`), p.titulo);
      assert.ok(html.includes(`>${esc(p.boton)}</a>`), p.boton);
    }
  }
});

test("sin JS ya está todo el contenido: bloques, tabla y mensaje de WhatsApp", () => {
  for (const html of [sinScript(embedHtml), sinScript(indexHtml)]) {
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
    for (const b of contenido.bloques) {
      assert.ok(html.includes(esc(b.titulo)), b.titulo);
      assert.ok(html.includes(esc(b.entrada)), b.entrada);
    }
    for (const p of podcasts) {
      assert.ok(html.includes(esc(p.frase)), p.frase);
      assert.ok(html.includes(esc(p.descripcion)), p.id);
    }
    assert.ok(html.includes("<table"));
    for (const f of contenido.dondeEmpezar.filas) assert.ok(html.includes(esc(f.si)), f.si);
    const mensaje = contenido.compartir.mensajeWhatsApp.replace(" {link}", "");
    assert.ok(html.includes(esc(mensaje)));
    const wa = `https://wa.me/?text=${encodeURIComponent(
      contenido.compartir.mensajeWhatsApp.replace("{link}", configVacia.urlPagina),
    )}`;
    assert.ok(html.includes(esc(wa)));
    for (const h of contenido.ruta.hitos) assert.ok(html.includes(esc(h.escuchar)), h.id);
    assert.ok(html.includes(esc(contenido.hero.parrafo)));
  }
});

test("con la configuración vacía no hay campo de correo y se ofrece WhatsApp", () => {
  assert.equal(configVacia.acumbamail.uuid, "");
  for (const html of [embedHtml, indexHtml]) {
    assert.ok(!/<input[^>]*type="email"/.test(html));
    assert.ok(html.includes("data-jd-compartir"));
  }
});

test("con la configuración completa aparece el formulario con consentimiento sin marcar", () => {
  const config = {
    ...configVacia,
    acumbamail: { ...configVacia.acumbamail, uuid: "abc", formId: "123" },
    privacyUrl: "https://juandiegonetwork.com/privacidad",
  };
  const { embedHtml: conForm } = construir({
    config,
    salida: mkdtempSync(join(tmpdir(), "jd-build-form-")),
    silencioso: true,
  });
  assert.match(conForm, /<input[^>]*type="email"/);
  assert.match(conForm, /<input type="checkbox" name="consiento" required>/);
  assert.ok(conForm.includes("https://juandiegonetwork.com/privacidad"));
});

test("UTM solo en Vercel; el embed usa el proxy de Beamly y Vercel las portadas locales", () => {
  assert.ok(!sinScript(embedHtml).includes("utm_"));
  assert.ok(
    indexHtml.includes(
      "utm_source=diciembre&amp;utm_medium=landing&amp;utm_campaign=diciembre2026",
    ),
  );
  assert.ok(embedHtml.includes("https://images.beamly.com/fetch/"));
  assert.ok(!sinScript(indexHtml).includes("images.beamly.com"));
  assert.ok(indexHtml.includes('src="assets/covers/'));
  assert.match(indexHtml, /<meta property="og:image" content="[^"]*og-diciembre\.jpg">/);
});

test("el embed incrusta solo los campos del calendario que usa", () => {
  const js = embedHtml.match(/<script>([\s\S]*)<\/script>/)[1];
  assert.ok(!js.includes('"todos"'));
  assert.ok(!js.includes('"guid"'));
  assert.ok(!js.includes("enlaceTipo"));
  new Script(js);
});

test("el JS es una IIFE que no declara globales", () => {
  const js = embedHtml.match(/<script>([\s\S]*)<\/script>/)[1];
  assert.ok(js.startsWith("(()=>{"));
  assert.ok(js.trimEnd().endsWith("})();"));
});

test("el iframe de respaldo valida el origen del mensaje de alto", () => {
  assert.ok(iframeHtml.includes("e.origin !== origen"));
  assert.ok(iframeHtml.includes('id="jdn-dic-iframe"'));
});

test("los textos nuevos están marcados para aprobación", () => {
  const T = contenido.textosNuevos;
  assert.match(T.nota, /NO vienen del brief/);
  assert.equal(T.deStitch.ctaRemate, "Sin buscarle, sin perderte ninguno.");
  for (const n of ["1", "2", "3", "4", "5"]) assert.ok(T.deStitch.rotulosEstacion[n]);
});

test("minificarJs respeta cadenas, plantillas, regex y división", () => {
  const fuente = `// comentario
const a = 10 / 2; // mitad
const r = /a\\/b[/]c/g.test("x // y");
const t = \`uno \${ a > 1 ? "dos" : \`tres \${a}\` } // no es comentario\`;
const f = (x) => x
  .replace(/ +/g, " ");
return a - -1;`;
  const min = minificarJs(fuente);
  assert.ok(!min.startsWith("//"));
  assert.ok(!min.includes("mitad"));
  assert.ok(min.includes("10/2"));
  assert.ok(min.includes("/a\\/b[/]c/g"));
  assert.ok(min.includes("// no es comentario"));
  assert.ok(min.includes("a- -1"));
  new Script(`(function(){${min}})`);
});

const configCompleta = {
  ...configVacia,
  acumbamail: { ...configVacia.acumbamail, uuid: "abc", formId: "123" },
  privacyUrl: "https://juandiegonetwork.com/privacidad",
};
const conCorreo = construir({
  config: configCompleta,
  salida: mkdtempSync(join(tmpdir(), "jd-build-correo-")),
  silencioso: true,
});
const T = contenido.textosNuevos;
// En el embed el contenido de cada botón viaja en data-jd-b; aquí se devuelve a su sitio.
const conBotones = (html) =>
  html.replace(
    /<button([^>]*) data-jd-b="([^"]*)"><\/button>/g,
    (_m, attrs, dentro) => `<button${attrs}>${decodeURIComponent(dentro)}</button>`,
  );
const textoPlano = (html) =>
  conBotones(sinScript(html))
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

test('la raíz declara lang="es" (el sitio anfitrión sirve <html lang="en">)', () => {
  assert.match(indexHtml, /<div id="jdn-dic" [^>]*lang="es"/);
  assert.match(embedHtml, /<div id="j[0-9a-z]{5}" [^>]*lang="es"/);
});

test('todo target="_blank" lleva rel="noopener"', () => {
  for (const html of [embedHtml, indexHtml, conCorreo.embedHtml]) {
    const nuevas = sinScript(html).match(/<a [^>]*target="_blank"[^>]*>/g) || [];
    assert.ok(nuevas.length > 10);
    for (const a of nuevas) assert.ok(a.includes('rel="noopener"'), a);
  }
  const js = embedHtml.match(/<script>([\s\S]*)<\/script>/)[1];
  for (const a of js.match(/target=\\?"_blank\\?"[^>]*/g) || [])
    assert.ok(a.includes("noopener"), a);
});

test("sin correo: el cierre es el aviso «Próximamente», sin botón ni campo", () => {
  assert.equal(T.estados.proximamente, "Próximamente");
  assert.equal(T.estados.correoTitulo, "Un correo diario");
  assert.equal(
    T.estados.correoTexto,
    "Cada mañana, el episodio exacto de ese día en tu correo, hasta Navidad. Lo estamos preparando. Mientras tanto, aquí siempre está lo de hoy.",
  );
  assert.equal(T.estados.ctaSinCorreo, undefined, "el texto viejo del cierre ya no existe");
  for (const html of [embedHtml, indexHtml]) {
    const texto = textoPlano(html);
    // El cierre es la última sección del lienzo.
    const cierre = sinScript(html).split("<section").pop().split("</section>")[0];
    for (const t of [T.estados.proximamente, T.estados.correoTitulo, T.estados.correoTexto])
      assert.ok(textoPlano(cierre).includes(t), t);
    assert.ok(textoPlano(cierre).includes(`Juan Diego Network · ${T.deStitch.firma}`));
    assert.ok(
      !/<(a|button|input|form)[\s>]/.test(cierre),
      "el aviso no lleva botón, enlace ni campo",
    );
    assert.ok(!texto.includes(T.delPlan.ctaTitulo), "«¿Quieres que sea más fácil?»");
    assert.ok(!texto.includes(T.delPlan.ctaTexto), "«Cada mañana te llega al correo…»");
    assert.ok(!texto.includes(T.delPlan.hoyMandar), "botón «¿Te lo mandamos cada mañana?»");
    assert.ok(!sinScript(html).includes('data-jd-ir="cta"'));
    assert.ok(!sinScript(html).includes("data-jd-form"));
    // Compartir es la última sección con acciones: el único WhatsApp está ahí.
    assert.equal((sinScript(html).match(/data-jd-compartir="whatsapp"/g) || []).length, 1);
    assert.ok(
      texto.lastIndexOf(contenido.compartir.titulo) < texto.lastIndexOf(T.estados.proximamente),
    );
  }
});

test("el build quita el formulario sin correo y el aviso con correo (@jd:correo, @jd:pronto)", () => {
  const fuente =
    "a/* @jd:correo */B/* @jd:fin */c/* @jd:pronto */D/* @jd:fin */e\n// @jd:correo\nF\n// @jd:fin\ng";
  assert.equal(segunCorreo(fuente, false), "acDe\ng");
  assert.equal(segunCorreo(fuente, true), "aBce\nF\ng");
  const jsSin = embedHtml.match(/<script>([\s\S]*)<\/script>/)[1];
  const jsCon = conCorreo.embedHtml.match(/<script>([\s\S]*)<\/script>/)[1];
  assert.ok(!jsSin.includes("acumbamail.com/newform/js/subscribe"), "sin correo no viaja el envío");
  assert.ok(jsCon.includes("acumbamail.com/newform/js/subscribe"));
  assert.ok(!indexHtml.includes(".jd-campo{") && !css.includes("::placeholder"));
  assert.ok(conCorreo.indexHtml.includes(".jd-campo{"));
  assert.ok(
    indexHtml.includes(".jd-pronto-ante{") && !conCorreo.indexHtml.includes(".jd-pronto-ante{"),
  );
  for (const html of [embedHtml, indexHtml, conCorreo.embedHtml]) assert.ok(!html.includes("@jd:"));
});

test("la ruta: sin ventanas en el HTML y con los seis hitos exactos de contenido.json", () => {
  for (const html of [embedHtml, indexHtml]) {
    const sin = sinScript(html);
    assert.ok(!sin.includes("data-jd-dia"), "las 27 ventanas las arma el script");
    const ruta = sin.split("<section").find((x) => x.includes("data-jd-hito"));
    for (const h of contenido.ruta.hitos) {
      assert.ok(ruta.includes(`>${esc(h.fecha)}<`), h.fecha);
      assert.ok(ruta.includes(`>${esc(h.celebracion)}<`), h.celebracion);
      assert.ok(ruta.includes(`>${esc(h.escuchar)}<`), h.escuchar);
    }
  }
  // Los textos que inventó Stitch para los rótulos no aparecen en ningún lado.
  for (const inventado of [
    "Tiempo de espera y preparación",
    "Celebración y acción de gracias",
    "Preparando el pesebre en familia",
    "Fiesta Guadalupana",
  ])
    for (const html of [embedHtml, indexHtml]) assert.ok(!html.includes(inventado), inventado);
  const E = T.estados;
  assert.deepEqual(
    [E.calToca, E.calYaPaso, E.calHoy, E.calPorVenir, E.loDel, E.volverHoy, E.deslizaRuta],
    [
      "Toca un día para ver lo que toca escuchar.",
      "Ya pasó",
      "Hoy",
      "Por venir",
      "Lo del {fecha}",
      "Volver a hoy",
      "Desliza para ver la ruta",
    ],
  );
  // Al script solo viajan los textos que usa, y estos sí.
  const js = embedHtml.match(/<script>([\s\S]*)<\/script>/)[1];
  for (const k of [
    "calToca",
    "calYaPaso",
    "calHoy",
    "calPorVenir",
    "loDel",
    "volverHoy",
    "cerrarPopup",
  ])
    assert.ok(js.includes(`"${k}":`), k);
  // El popup lo crea el script: no viaja en el HTML, que no lleva «Volver a hoy».
  assert.equal(T.estados.cerrarPopup, "Cerrar");
  for (const html of [embedHtml, indexHtml]) {
    assert.ok(!sinScript(html).includes('role="dialog"'));
    assert.ok(!textoPlano(html).includes(T.estados.volverHoy));
  }
  assert.ok(js.includes('aria-modal=\\"true\\"') || js.includes('aria-modal="true"'));
});

test("con configuración: formulario oculto hasta que JS lo muestre, por POST y con respaldo", () => {
  for (const html of [conCorreo.embedHtml, conCorreo.indexHtml]) {
    const form = html.match(/<form [^>]*>/)[0];
    assert.match(form, /\bhidden\b/);
    assert.match(form, /method="post"/);
    assert.match(form, /action="about:blank"/);
    assert.ok(html.includes('href="https://acumbamail.com/newform/web/abc/123/"'));
    const texto = textoPlano(html);
    assert.ok(texto.includes(T.delPlan.ctaTexto));
    assert.ok(texto.includes(T.delPlan.hoyMandar));
    assert.ok(texto.includes(T.delPlan.ctaTitulo), "«¿Quieres que sea más fácil?»");
    assert.ok(!texto.includes(T.estados.correoTitulo), "con correo no hay «Próximamente»");
  }
  const js = conCorreo.embedHtml.match(/<script>([\s\S]*)<\/script>/)[1];
  assert.ok(js.includes("AbortController") && js.includes("12e3") === false);
  assert.ok(js.includes("12000"), "plazo de 12 s para el fetch");
  // Los eventos de medición nunca llevan el correo.
  for (const m of js.matchAll(/jd_suscripcion",\{([^}]*)\}/g)) assert.doesNotMatch(m[1], /correo/);
});

test("la tabla «¿No sabes por dónde empezar?» usa el texto literal del brief, enlazado", () => {
  for (const html of [embedHtml, indexHtml]) {
    const tabla = html.match(/<table[\s\S]*?<\/table>/)[0];
    const filas = tabla.match(/<tr><td>[\s\S]*?<\/tr>/g);
    assert.equal(filas.length, contenido.dondeEmpezar.filas.length);
    contenido.dondeEmpezar.filas.forEach((f, i) => {
      const celda = filas[i].match(/<td>([\s\S]*?)<\/td>/g)[1];
      assert.equal(celda.replace(/<[^>]+>/g, ""), esc(f.escucha), f.si);
      assert.equal((celda.match(/<a /g) || []).length, f.podcasts.length, f.si);
    });
  }
  assert.deepEqual(
    contenido.dondeEmpezar.filas.map((f) => f.escucha),
    [
      "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego",
      "Las Aventuras de Juan Diego",
      "Secretos del Tepeyac",
      "Las Posadas",
      "Salmozzzz u Oraciones de la noche",
      "Advent: Following the Path · Here Is Told",
    ],
  );
});

test("«Estación N» sale de textosNuevos y la ruta escribe «Las Aventuras de Juan Diego»", () => {
  assert.equal(T.deStitch.estacion, "Estación {n}");
  for (const n of [1, 2, 3, 4, 5]) assert.ok(embedHtml.includes(`>Estación ${n}<`));
  const hito = contenido.ruta.hitos.find((h) => h.id === "san-juan-diego");
  assert.ok(hito.escuchar.includes("Las Aventuras de Juan Diego"));
  assert.ok(!JSON.stringify(contenido).includes("Las aventuras"));
});

test("una sola urlPagina: src/config.json", () => {
  assert.equal(contenido.urlPagina, undefined);
  assert.ok(configVacia.urlPagina);
  assert.ok(leer("docs/correos-diarios.md").includes(configVacia.urlPagina));
});

test("el reproductor es fixed, fuera del envoltorio que lleva el `container`", () => {
  const fuente = leer("src/styles.css");
  const raiz = fuente.match(/^#jdn-dic \{[^}]*\}/m)[0];
  assert.ok(!raiz.includes("container"), "la raíz no debe ser contenedor");
  assert.match(fuente, /#jdn-dic \.jd-lienzo \{\s*container: jdn/);
  assert.match(fuente, /#jdn-dic \.jd-reproductor \{\s*position: fixed;/);
  // Solo los rótulos del carril del calendario son sticky (dentro de su propio carril).
  assert.deepEqual(
    [...fuente.matchAll(/([^{}]+)\{[^}]*position: sticky/g)].map((m) => m[1].trim()),
    ["#jdn-dic .jd-cal-banda > *"],
  );
  const html = sinScript(indexHtml);
  const lienzo = html.indexOf('<div class="jd-lienzo">');
  const rep = html.indexOf('<div class="jd-reproductor"');
  assert.ok(lienzo > 0 && rep > lienzo);
  // El reproductor va después del cierre del lienzo: es hijo directo de la raíz.
  assert.ok(html.slice(lienzo, rep).trimEnd().endsWith("</section></div>"));
});

test("minificarJs: regex tras «)», «//» en cadenas, plantillas y regex", () => {
  const fuente = `if (x) / +a\\// .test(y);
while (z) /b c/g.exec(w);
const d = (x) / 2 / (y);
const u = "http://a.b//c"; const v = 'x // y';
const t = \`a // \${"b//c"} \${ /d e\\//.source } f\`;
const r = /\\/\\/ +/g;`;
  const min = minificarJs(fuente);
  assert.ok(min.includes("if(x)/ +a\\//.test(y)"), min);
  assert.ok(min.includes("while(z)/b c/g.exec(w)"), min);
  assert.ok(min.includes("(x)/2/(y)"), min);
  assert.ok(min.includes('"http://a.b//c"') && min.includes("'x // y'"), min);
  // biome-ignore lint/suspicious/noTemplateCurlyInString: es el código fuente esperado, literal.
  assert.ok(min.includes('`a // ${"b//c"} ${ /d e\\//.source } f`'), min);
  assert.ok(min.includes("/\\/\\/ +/g"), min);
  const f = new Function("x", "y", "z", "w", `${min}; return [d, u, v, t, r.source];`);
  assert.deepEqual(f(4, 2, false, ""), [
    1,
    "http://a.b//c",
    "x // y",
    "a // b//c d e\\/ f",
    "\\/\\/ +",
  ]);
});

test("minificarCss no toca url() ni cadenas", () => {
  const min = minificarCss(
    `a { background: url("img-0.5x.png"), url(foto-0.5.jpg) ; content: "x ,  0.5" ; opacity: 0.5 }`,
  );
  assert.equal(
    min,
    `a{background:url("img-0.5x.png"),url(foto-0.5.jpg);content:"x ,  0.5";opacity:.5}`,
  );
  // Para ganar peso: transparent → #0000 y comillas fuera en [atributo="valor"].
  assert.equal(
    minificarCss(
      `a[data-x="uno"] { background: linear-gradient(#000, transparent); content: "transparent" }`,
    ),
    `a[data-x=uno]{background:linear-gradient(#000,#0000);content:"transparent"}`,
  );
});

test("acortarClases no reescribe /jd-… dentro de URL", () => {
  const { aplicar } = acortarClases(['<a class="jd-foto">', ".jd-foto{}"]);
  const salida = aplicar(".jd-foto{background:url(/img/jd-foto.png)} https://x.com/jd-foto");
  assert.ok(salida.startsWith(".jd-0{"));
  assert.ok(salida.includes("url(/img/jd-foto.png)"));
  assert.ok(salida.endsWith("https://x.com/jd-foto"));
});

test("fuentes: el embed las pide desde JS solo si faltan; Vercel con <link> y preconnect", () => {
  const js = embedHtml.match(/<script>([\s\S]*)<\/script>/)[1];
  assert.ok(js.includes("data-jd-fuentes"));
  assert.ok(js.includes("display=swap"));
  assert.match(
    indexHtml,
    /<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>/,
  );
  assert.match(
    indexHtml,
    /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/[^"]*display=swap" data-jd-fuentes>/,
  );
});

test("en <style> del embed solo va el CSS crítico, a salvo del constructor de Beamly", () => {
  assert.ok(cssCritico.length < 1024, `${cssCritico.length} caracteres`);
  assert.ok(!cssCritico.includes("var("), "el CSS crítico no puede usar var()");
  // GrapesJS convierte los estilos en línea en reglas con id y pierde los que usan var().
  assert.ok(!/\sstyle="/.test(sinScript(embedHtml)), "el HTML del embed no lleva style en línea");
  assert.ok(
    css.includes(`#${idEmbed}`) && css.length > 30000,
    "la hoja completa va dentro del script",
  );
  assert.equal((embedHtml.match(/<style>/g) || []).length, 1);
});

test("el embed no usa el id fijo: Beamly conserva el CSS de versiones anteriores", () => {
  // Cualquier regla vieja `#jdn-dic …` que Beamly siga guardando no debe encontrar nada.
  assert.ok(!/jdn-dic(?![\w-])/.test(embedHtml), "queda algún jdn-dic en el embed");
  assert.ok(cssCritico.includes(`#${idEmbed}`));
});

test("los botones del embed viajan vacíos, con su contenido en data-jd-b", () => {
  // Beamly vacía todo <button> que traiga elementos dentro.
  const botones = sinScript(embedHtml).match(/<button[^>]*>[\s\S]*?<\/button>/g) || [];
  assert.ok(botones.length >= 10, `${botones.length} botones`);
  for (const b of botones) assert.match(b, /^<button[^>]*><\/button>$/, b.slice(0, 80));
  assert.ok(sinScript(embedHtml).includes('data-jd-b="%3Cspan%3EEmpezar por hoy%3C/span%3E"'));
  // El editor devuelve los atributos sin escapar: no pueden llevar <, > ni comillas.
  for (const b of botones)
    assert.doesNotMatch(b.replace(/^<button|><\/button>$/g, ""), /[<>]|&quot;|&lt;/);
});
