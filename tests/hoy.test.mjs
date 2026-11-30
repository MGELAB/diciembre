import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { estadoDelDia, fechaLocalISO, HITOS_RUTA, tramoDeRuta } from "../src/lib/hoy.mjs";

const leer = (ruta) => JSON.parse(readFileSync(new URL(`../${ruta}`, import.meta.url), "utf8"));
const calendario = leer("src/data/calendario.json");
const contenido = leer("src/data/contenido.json");

test("fechaLocalISO usa año, mes y día locales", () => {
  assert.equal(fechaLocalISO(new Date(2026, 11, 12, 23, 59)), "2026-12-12");
  assert.equal(fechaLocalISO(new Date(2026, 10, 29, 0, 0)), "2026-11-29");
  assert.equal(fechaLocalISO(new Date(2027, 0, 1, 0, 5)), "2027-01-01");
});

test("estadoDelDia con fechas simuladas", () => {
  assert.deepEqual(estadoDelDia(calendario, "2026-11-28"), { tipo: "antes" });
  const casos = {
    "2026-11-29": /^Introducción/,
    "2026-12-09": /^Día 10:/,
    "2026-12-12": /^Día 13:/,
    "2026-12-16": /^Día 17:/,
    "2026-12-24": /^Día 25:/,
    "2026-12-25": /^Día 26:/,
  };
  for (const [fecha, titulo] of Object.entries(casos)) {
    const r = estadoDelDia(calendario, fecha);
    assert.equal(r.tipo, "dia", fecha);
    assert.equal(r.dia.fecha, fecha);
    assert.match(r.dia.principal.titulo, titulo);
  }
  assert.equal(estadoDelDia(calendario, "2026-12-09").dia.celebracion, "Fiesta de San Juan Diego");
  assert.equal(estadoDelDia(calendario, "2026-12-26").tipo, "despues");
  assert.equal(estadoDelDia(calendario.dias, "2027-01-06").tipo, "despues");
});

test("tramoDeRuta resalta el hito correcto", () => {
  const casos = {
    "2026-11-28": null,
    "2026-11-29": "adviento",
    "2026-12-08": "adviento",
    "2026-12-09": "san-juan-diego",
    "2026-12-12": "guadalupe",
    "2026-12-15": "guadalupe",
    "2026-12-16": "posadas",
    "2026-12-23": "posadas",
    "2026-12-24": "navidad",
    "2026-12-25": "navidad",
    "2026-12-26": null,
  };
  for (const [fecha, id] of Object.entries(casos)) assert.equal(tramoDeRuta(fecha), id, fecha);
  assert.equal(tramoDeRuta("2026-12-10", contenido.ruta.hitos), "san-juan-diego");
});

test("los hitos de hoy.mjs coinciden con contenido.json", () => {
  const delJson = contenido.ruta.hitos
    .filter((h) => !h.siempre)
    .map(({ id, desde, hasta }) => ({ id, desde, hasta }));
  assert.deepEqual(delJson, HITOS_RUTA);
  assert.equal(contenido.ruta.hitos.length, 6);
});

test("hoy.mjs se puede incrustar en un script de navegador", () => {
  const codigo = readFileSync(new URL("../src/lib/hoy.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(codigo, /\bimport\b|\brequire\(|\bprocess\.|\bdocument\.|\bwindow\./);
  const sinExport = codigo.replace(/^export /gm, "");
  const fn = new Function(`${sinExport}; return { fechaLocalISO, estadoDelDia, tramoDeRuta };`);
  assert.equal(fn().tramoDeRuta("2026-12-12"), "guadalupe");
});
