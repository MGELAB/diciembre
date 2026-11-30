// Pruebas sobre las salidas del build (plan D2, D4, D6). Se construye en una carpeta temporal y
// además se exige que dist/ esté al día con src/.
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Script } from "node:vm";
import { construir } from "../scripts/build.mjs";
import { minificarJs } from "../scripts/minificar.mjs";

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
const css = embedHtml.match(/<style>([\s\S]*?)<\/style>/)[1];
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

test("el embed pesa menos de 150 KB", () => {
  const bytes = Buffer.byteLength(embedHtml);
  assert.ok(bytes < 150 * 1024, `${(bytes / 1024).toFixed(1)} KB`);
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

test("todo selector CSS del embed empieza por #jdn-dic", () => {
  const lista = selectores(css);
  assert.ok(lista.length > 200);
  const malos = lista.filter(({ sel }) => !sel.startsWith("#jdn-dic"));
  assert.deepEqual(malos, []);
  assert.ok(css.startsWith('@import url("https://fonts.googleapis.com/'));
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
