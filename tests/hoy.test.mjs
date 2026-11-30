import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  BANDAS_CAL,
  estadoDelDia,
  estadoVentana,
  fechaLocalISO,
  fiestaDelDia,
} from "../src/lib/hoy.mjs";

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

test("estadoVentana: pasado, hoy y por venir con fechas simuladas", () => {
  const casos = {
    "2026-11-28": ["futuro", "futuro", "futuro"],
    "2026-11-29": ["hoy", "futuro", "futuro"],
    "2026-11-30": ["pasado", "futuro", "futuro"],
    "2026-12-09": ["pasado", "futuro", "futuro"],
    "2026-12-12": ["pasado", "hoy", "futuro"],
    "2026-12-16": ["pasado", "pasado", "futuro"],
    "2026-12-24": ["pasado", "pasado", "futuro"],
    "2026-12-25": ["pasado", "pasado", "hoy"],
    "2026-12-26": ["pasado", "pasado", "pasado"],
  };
  for (const [hoy, esperado] of Object.entries(casos))
    assert.deepEqual(
      ["2026-11-29", "2026-12-12", "2026-12-25"].map((f) => estadoVentana(f, hoy)),
      esperado,
      hoy,
    );
  // Ninguna ventana es «hoy» fuera del rango.
  for (const hoy of ["2026-11-28", "2026-12-26"])
    assert.ok(
      calendario.dias.every((d) => estadoVentana(d.fecha, hoy) !== "hoy"),
      hoy,
    );
});

test("fiestaDelDia: velas los domingos de Adviento, rosa el 12, farolitos y estrella", () => {
  const fiestas = Object.fromEntries(
    calendario.dias.map((d) => [d.fecha, fiestaDelDia(d.fecha)]).filter(([, f]) => f),
  );
  assert.deepEqual(fiestas, {
    "2026-11-29": "domingo",
    "2026-12-06": "domingo",
    "2026-12-09": "sjd",
    "2026-12-12": "gpe",
    "2026-12-13": "gaudete",
    "2026-12-16": "posada",
    "2026-12-17": "posada",
    "2026-12-18": "posada",
    "2026-12-19": "posada",
    "2026-12-20": "domingo",
    "2026-12-21": "posada",
    "2026-12-22": "posada",
    "2026-12-23": "posada",
    "2026-12-24": "nochebuena",
    "2026-12-25": "navidad",
  });
  // Los domingos de la tabla son domingos de verdad.
  for (const f of ["2026-11-29", "2026-12-06", "2026-12-13", "2026-12-20"]) {
    const [a, m, d] = f.split("-").map(Number);
    assert.equal(new Date(a, m - 1, d).getDay(), 0, f);
  }
});

test("los rótulos del calendario cuadran con las fechas de la ruta en contenido.json", () => {
  const dias = calendario.dias.map((d) => d.fecha);
  assert.equal(dias.length, 27);
  assert.equal(dias[0], "2026-11-29");
  assert.equal(dias[26], "2026-12-25");
  assert.equal(
    BANDAS_CAL.reduce((n, [, v]) => n + v, 0),
    27,
  );
  // Fila 1: 13 ventanas (29 nov a 11 dic); fila 2: 14 (12 a 25 dic).
  assert.equal(
    BANDAS_CAL.slice(0, 2).reduce((n, [, v]) => n + v, 0),
    13,
  );
  let k = 0;
  for (const [id, n] of BANDAS_CAL) {
    const h = contenido.ruta.hitos.find((x) => x.id === id);
    assert.ok(h, id);
    const tramo = dias.slice(k, k + n);
    assert.ok(tramo[0] >= h.desde && tramo[tramo.length - 1] <= h.hasta, `${id}: ${tramo}`);
    k += n;
  }
  // Cada hito con fechas tiene su rótulo, y el de todos los días va aparte.
  const conFechas = contenido.ruta.hitos.filter((h) => !h.siempre).map((h) => h.id);
  assert.deepEqual([...new Set(BANDAS_CAL.map(([id]) => id))], conFechas);
  assert.equal(contenido.ruta.hitos.length, 6);
});

test("hoy.mjs se puede incrustar en un script de navegador", () => {
  const codigo = readFileSync(new URL("../src/lib/hoy.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(codigo, /\bimport\b|\brequire\(|\bprocess\.|\bdocument\.|\bwindow\./);
  const sinExport = codigo.replace(/^export /gm, "");
  const fn = new Function(
    `${sinExport}; return { fechaLocalISO, estadoDelDia, estadoVentana, fiestaDelDia, BANDAS_CAL };`,
  );
  assert.equal(fn().fiestaDelDia("2026-12-12"), "gpe");
  assert.equal(fn().BANDAS_CAL.length, 5);
});
