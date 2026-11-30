import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import { filas } from "../scripts/build-correos.mjs";

const ruta = (r) => new URL(`../${r}`, import.meta.url);
const leer = (r) => readFileSync(ruta(r), "utf8");
const podcasts = JSON.parse(leer("src/data/podcasts.json")).podcasts;
const fuente = JSON.parse(leer("docs/research/podcasts-fuente.json")).podcasts;

const ARCHIVOS_DE_TEXTO = [
  "src/data/podcasts.json",
  "src/data/contenido.json",
  "src/data/calendario.json",
  "docs/correos-diarios.md",
  "docs/correos-diarios.csv",
  "email/plantilla-diaria.html",
];

test("ningún texto contiene raya larga (—)", () => {
  for (const r of ARCHIVOS_DE_TEXTO) assert.ok(!leer(r).includes("—"), r);
});

test("la errata del brief está corregida", () => {
  const c = leer("src/data/contenido.json");
  assert.ok(c.includes("acompáñanos"));
  assert.ok(!c.includes("acómpañanos"));
});

test("13 podcasts en el orden y bloques del brief, con ids de la fuente", () => {
  assert.deepEqual(
    podcasts.map((p) => p.id),
    [
      "adviento-guadalupano",
      "advent-english",
      "novena-san-juan-diego",
      "novena-guadalupe",
      "secretos-del-tepeyac",
      "here-is-told",
      "aventuras-juan-diego",
      "novena-navidad-ninos",
      "las-posadas",
      "novena-navidad",
      "rosario-del-dia",
      "oraciones-de-la-noche",
      "salmozzzz",
    ],
  );
  assert.deepEqual(
    podcasts.map((p) => p.bloque),
    [1, 1, 2, 2, 2, 2, 3, 3, 4, 4, 5, 5, 5],
  );
  for (const p of podcasts)
    assert.ok(
      fuente.some((f) => f.id === p.id),
      p.id,
    );
  assert.equal(
    podcasts.find((p) => p.id === "las-posadas").titulo,
    "Las Posadas +Día a día hasta Navidad+ (feat. Caballeros de Colón)",
  );
});

test("cada podcast trae enlaces https, portada y adelanto completos", () => {
  for (const p of podcasts) {
    for (const k of ["titulo", "frase", "descripcion", "boton", "idioma", "feed"])
      assert.ok(p[k], `${p.id} ${k}`);
    assert.match(p.enlacePrincipal, /^https:\/\//);
    for (const u of Object.values(p.enlaces)) assert.match(u, /^https:\/\//, p.id);
    assert.match(p.portada.original, /^https:\/\/artwork\.captivate\.fm\//);
    assert.ok(p.portada.proxy.startsWith("https://images.beamly.com/fetch/"));
    assert.match(p.adelanto.mp3, /^https:\/\//);
    assert.ok(p.adelanto.titulo && p.adelanto.duracion, p.id);
  }
  const sinJdn = podcasts.filter((p) => !p.paginaJDN).map((p) => p.id);
  assert.deepEqual(sinJdn, ["advent-english", "las-posadas"]);
  for (const id of sinJdn)
    assert.match(podcasts.find((p) => p.id === id).enlacePrincipal, /\.captivate\.fm\/listen$/);
});

test("portadas optimizadas en dist/assets/covers", () => {
  for (const p of podcasts) {
    const archivo = ruta(`dist/${p.portada.local}`);
    assert.ok(existsSync(archivo), p.portada.local);
    assert.ok(statSync(archivo).size < 80 * 1024, `${p.id} pesa más de 80 KB`);
  }
  assert.ok(existsSync(ruta("dist/assets/jdn-logo.png")));
});

test("correos: asunto de máximo 50 caracteres, UTM y «ya pasó» en 29 y 30 nov", () => {
  const lista = filas();
  assert.equal(lista.length, 27);
  for (const f of lista) assert.ok(f.asunto.length <= 50, `${f.fecha}: ${f.asunto}`);
  assert.deepEqual(
    lista.filter((f) => f.estado === "ya pasó").map((f) => f.fecha),
    ["2026-11-29", "2026-11-30"],
  );
  const md = leer("docs/correos-diarios.md");
  const enlaces = md.match(/\]\((https:[^)]+)\)/g) ?? [];
  assert.ok(enlaces.length > 100);
  for (const e of enlaces)
    assert.ok(e.includes("utm_source=diciembre&utm_medium=email&utm_campaign=diciembre2026"), e);
});

test("plantilla de correo con baja, dirección postal y 600 px", () => {
  const html = leer("email/plantilla-diaria.html");
  assert.ok(html.includes("*|UNSUBSCRIBE_URL|*"));
  assert.ok(html.includes("{{direccion_postal}}"));
  assert.ok(html.includes('width="600"'));
});

// Estos tres enlaces de Spotify los publica el propio sitio de JDN, pero abren podcasts de otros
// autores (comprobado con el oEmbed de Spotify). Quedan fuera y en la lista de exclusión de
// podcasts.json, para que no vuelvan si alguien copia otra vez docs/research/podcasts-fuente.json.
test("novenas de Guadalupe y de Navidad sin Spotify (los del sitio son de otros autores)", () => {
  const datos = JSON.parse(leer("src/data/podcasts.json"));
  const ids = ["novena-guadalupe", "novena-navidad-ninos", "novena-navidad"];
  for (const id of ids)
    assert.equal(podcasts.find((p) => p.id === id).enlaces.spotify, undefined, id);
  assert.deepEqual(Object.keys(datos.spotifyExcluido.enlaces).sort(), [...ids].sort());
  for (const id of ids) {
    const url = datos.spotifyExcluido.enlaces[id];
    for (const html of [leer("dist/beamly-embed.html"), leer("dist/index.html")])
      assert.ok(!html.includes(url), `${id} en dist`);
  }
});
