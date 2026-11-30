import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  cargarFuente,
  EXCLUIDOS,
  episodiosPropios,
  ROSARIO_EXCEPCIONES,
  TOPE_TAMBIEN_HOY,
} from "../scripts/build-calendar.mjs";

const leer = (ruta) => JSON.parse(readFileSync(new URL(`../${ruta}`, import.meta.url), "utf8"));
const fuente = leer("docs/research/podcasts-fuente.json");
const calendario = leer("src/data/calendario.json");
const dias = calendario.dias;
const dia = (fecha) => dias.find((d) => d.fecha === fecha);
const DIAS_SEMANA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

test("conteos de episodios propios tras filtrar, en el orden de la fuente", () => {
  const conteos = fuente.podcasts.map((p) => episodiosPropios(p).length);
  assert.deepEqual(conteos, [27, 27, 9, 9, 21, 6, 10, 9, 10, 9, 5, 29, 41]);
});

test("cada guid excluido existe en la fuente bajo su podcast", () => {
  for (const x of EXCLUIDOS) {
    const p = fuente.podcasts.find((q) => q.id === x.podcastId);
    assert.ok(
      p.episodios.some((e) => e.guid === x.guid),
      `${x.podcastId} ${x.guid}`,
    );
  }
});

test("27 días seguidos del 29 nov al 25 dic de 2026, sin huecos", () => {
  assert.equal(dias.length, 27);
  assert.equal(dias[0].fecha, "2026-11-29");
  assert.equal(dias.at(-1).fecha, "2026-12-25");
  for (let i = 1; i < dias.length; i++) {
    const [a, m, d] = dias[i - 1].fecha.split("-").map(Number);
    const siguiente = new Date(a, m - 1, d + 1);
    const esperado = `${siguiente.getFullYear()}-${String(siguiente.getMonth() + 1).padStart(2, "0")}-${String(siguiente.getDate()).padStart(2, "0")}`;
    assert.equal(dias[i].fecha, esperado);
  }
});

test("días de la semana correctos para 2026", () => {
  for (const d of dias) {
    const [a, m, n] = d.fecha.split("-").map(Number);
    assert.equal(d.diaSemana, DIAS_SEMANA[new Date(a, m - 1, n).getDay()], d.fecha);
  }
  assert.equal(dia("2026-11-29").diaSemana, "domingo");
  assert.equal(dia("2026-12-12").diaSemana, "sábado");
  assert.equal(dia("2026-12-25").diaSemana, "viernes");
});

test("Adviento: introducción el 29 nov, Día 1 el 30 nov, Día 13 el 12 dic y Día 26 el 25 dic", () => {
  assert.match(dia("2026-11-29").principal.titulo, /^Introducción/);
  assert.match(dia("2026-11-30").principal.titulo, /^Día 1:/);
  assert.match(dia("2026-12-12").principal.titulo, /^Día 13:/);
  assert.match(dia("2026-12-25").principal.titulo, /^Día 26:/);
  assert.match(dia("2026-12-12").enIngles.titulo, /^Day 13:/);
  assert.match(dia("2026-12-25").enIngles.titulo, /^Day 26:/);
  for (const d of dias) {
    assert.equal(d.principal.podcastId, "adviento-guadalupano");
    assert.equal(d.enIngles.podcastId, "advent-english");
  }
});

test("cada novena termina en su fiesta", () => {
  const ultimo = (podcastId) =>
    dias.filter((d) => d.todos.some((e) => e.podcastId === podcastId && e.rol !== "fiesta")).at(-1);
  const casos = {
    "novena-san-juan-diego": ["2026-12-01", "2026-12-09", /Oración 9$/],
    "novena-guadalupe": ["2026-12-04", "2026-12-12", /Día 9$/],
    "novena-navidad": ["2026-12-16", "2026-12-24", /Día 9$/],
    "novena-navidad-ninos": ["2026-12-16", "2026-12-24", /Día 9$/],
    "las-posadas": ["2026-12-16", "2026-12-24", /^Día 9:/],
  };
  for (const [id, [desde, hasta, titulo]] of Object.entries(casos)) {
    const conNovena = dias.filter((d) =>
      d.todos.some((e) => e.podcastId === id && e.rol !== "fiesta"),
    );
    assert.equal(conNovena.length, 9, id);
    assert.equal(conNovena[0].fecha, desde, id);
    assert.equal(ultimo(id).fecha, hasta, id);
    assert.match(ultimo(id).todos.find((e) => e.podcastId === id).titulo, titulo, id);
  }
  assert.match(
    dia("2026-12-15").todos.find((e) => e.podcastId === "las-posadas").titulo,
    /Qué son las posadas/,
  );
});

test("24 dic: Día 9 de las tres novenas más Adviento Día 25, todo visible en «Hoy toca»", () => {
  const d = dia("2026-12-24");
  assert.match(d.principal.titulo, /^Día 25:/);
  const visibles = [...d.tambienHoy, d.noche].map((e) => e.podcastId);
  for (const id of ["las-posadas", "novena-navidad", "novena-navidad-ninos"])
    assert.ok(visibles.includes(id), id);
  assert.equal(d.titular, "¡Llegó el Niño Dios!");
  assert.equal(dia("2026-12-25").titular, "¡Llegó el Niño Dios!");
});

test("Rosario coincide con el día de la semana (salvo Navidad) y nunca entra la Coronilla", () => {
  for (const d of dias) {
    const rosarios = d.todos.filter((e) => e.podcastId === "rosario-del-dia");
    assert.equal(rosarios.length, 1, d.fecha);
    if (d.fecha === "2026-12-25") continue;
    assert.ok(
      rosarios[0].titulo.toLowerCase().includes(d.diaSemana),
      `${d.fecha} ${rosarios[0].titulo}`,
    );
    for (const e of [...d.todos, ...d.tambienHoy]) assert.doesNotMatch(e.titulo, /Coronilla/i);
  }
});

test("el 25 dic (viernes) el Rosario son los Misterios Gozosos, no los Dolorosos", () => {
  const navidad = dias.find((d) => d.fecha === "2026-12-25");
  assert.equal(navidad.diaSemana, "viernes");
  const rosario = navidad.todos.find((e) => e.podcastId === "rosario-del-dia");
  assert.match(rosario.titulo, /^Misterios Gozosos/);
  assert.deepEqual(Object.keys(ROSARIO_EXCEPCIONES), ["2026-12-25"]);
});

test("títulos de episodio sin la errata «Miguél»", () => {
  for (const d of dias)
    for (const e of [...d.todos, d.principal, ...d.tambienHoy])
      if (e) assert.doesNotMatch(e.titulo, /Miguél/, d.fecha);
  assert.ok(
    dias.some((d) => d.todos.some((e) => e.titulo.startsWith("P. Miguel Sánchez"))),
    "el episodio de Secretos sigue en el calendario",
  );
});

test("noches: impares Oraciones y pares Salmozzzz, en orden y sin introducciones", () => {
  const oraciones = [];
  const salmos = [];
  for (const d of dias) {
    const n = Number(d.fecha.slice(8));
    const e = d.todos.find((x) => x.rol === "noche");
    assert.equal(e.podcastId, n % 2 ? "oraciones-de-la-noche" : "salmozzzz", d.fecha);
    (n % 2 ? oraciones : salmos).push(e.titulo);
  }
  assert.equal(oraciones[0], "Tú Señor");
  assert.equal(salmos[0], "Salmos 1 al 4");
  assert.equal(new Set(oraciones).size, oraciones.length);
  assert.equal(new Set(salmos).size, salmos.length);
});

test("Aventuras, Here Is Told y Secretos siguen la propuesta editorial", () => {
  assert.match(
    dia("2026-12-03").todos.find((e) => e.podcastId === "aventuras-juan-diego").titulo,
    /aventura que cambió/,
  );
  assert.match(
    dia("2026-12-04").todos.find((e) => e.podcastId === "aventuras-juan-diego").titulo,
    /^Episodio 1/,
  );
  assert.match(
    dia("2026-12-12").todos.find((e) => e.podcastId === "aventuras-juan-diego").titulo,
    /^Episodio 9/,
  );
  const hit = (f) =>
    dia(f)
      .todos.filter((e) => e.podcastId === "here-is-told")
      .map((e) => e.titulo);
  assert.equal(hit("2026-12-09").length, 2);
  assert.match(hit("2026-12-09")[1], /^Part 1/);
  assert.match(hit("2026-12-10")[0], /^Part 2/);
  assert.match(hit("2026-12-11")[0], /^Part 3/);
  assert.deepEqual(
    hit("2026-12-12").map((t) => t.slice(0, 6)),
    ["Part 4", "Final "],
  );
  const secretos = dias.filter((d) => d.todos.some((e) => e.podcastId === "secretos-del-tepeyac"));
  assert.equal(secretos[0].fecha, "2026-12-05");
  for (const d of secretos) assert.ok(["sábado", "domingo"].includes(d.diaSemana), d.fecha);
  for (const d of dias)
    for (const e of d.todos)
      if (["aventuras-juan-diego", "here-is-told", "secretos-del-tepeyac"].includes(e.podcastId))
        assert.equal(e.propuestaEditorial, true);
});

test("ningún día supera el tope de «Hoy toca» y el inglés no ocupa lugar", () => {
  for (const d of dias) {
    assert.ok(d.principal, d.fecha);
    assert.ok(d.tambienHoy.length <= 3, d.fecha);
    assert.ok(d.noche, d.fecha);
    for (const e of d.tambienHoy) assert.equal(e.idioma, "es", d.fecha);
    const ids = d.tambienHoy.map((e) => e.guid);
    assert.equal(new Set(ids).size, ids.length);
  }
});

test("ningún episodio ajeno aparece", () => {
  const { programas } = cargarFuente();
  const fuera = new Set(EXCLUIDOS.map((x) => `${x.podcastId}|${x.guid}`));
  for (const d of dias) {
    for (const e of [
      ...d.todos,
      d.principal,
      d.enIngles,
      d.noche,
      ...d.tambienHoy,
      ...d.masEnIngles,
    ]) {
      assert.ok(!fuera.has(`${e.podcastId}|${e.guid}`), `${d.fecha} ${e.titulo}`);
      assert.ok(
        programas[e.podcastId].propios.some((p) => p.guid === e.guid),
        e.titulo,
      );
    }
  }
});

test("todo enlace y mp3 del calendario es https", () => {
  for (const d of dias)
    for (const e of [...d.todos, ...d.masEnIngles]) {
      assert.match(e.enlace, /^https:\/\//, e.titulo);
      assert.match(e.mp3, /^https:\/\//, e.titulo);
      assert.match(e.duracion, /^\d{1,2}:\d{2}(:\d{2})?$/);
    }
});

test("título de la introducción de Adviento corregido (sin «Cuaresma»)", () => {
  const todos = dias.flatMap((d) => d.todos);
  assert.ok(todos.every((e) => !/Cuaresma/.test(e.titulo)));
});

test("tope de «también hoy» en 3: las novenas en curso van primero", () => {
  assert.equal(TOPE_TAMBIEN_HOY, 3);
  const ids = (f) => dia(f).tambienHoy.map((e) => e.podcastId);
  for (let n = 4; n <= 9; n++) {
    const f = `2026-12-0${n}`;
    assert.deepEqual(
      ids(f),
      ["novena-san-juan-diego", "novena-guadalupe", "aventuras-juan-diego"],
      f,
    );
  }
  for (const f of ["2026-12-10", "2026-12-11", "2026-12-12"]) {
    assert.equal(ids(f)[0], "novena-guadalupe", f);
    assert.ok(ids(f).includes("aventuras-juan-diego"), f);
  }
  for (let n = 16; n <= 24; n++) {
    const f = `2026-12-${n}`;
    assert.deepEqual(ids(f).slice(0, 2), ["novena-navidad", "novena-navidad-ninos"], f);
  }
  for (const d of dias) {
    const rosario = d.tambienHoy.findIndex((e) => e.podcastId === "rosario-del-dia");
    if (rosario >= 0) assert.equal(rosario, d.tambienHoy.length - 1, d.fecha);
  }
});
