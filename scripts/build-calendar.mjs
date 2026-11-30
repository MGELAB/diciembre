#!/usr/bin/env node
// Genera src/data/calendario.json (29 nov al 25 dic de 2026) a partir de
// docs/research/podcasts-fuente.json y src/data/podcasts.json, siguiendo la decisión D5 del plan.
//
// Uso:
//   node scripts/build-calendar.mjs              reutiliza src/data/enlaces-verificados.json (sin red)
//   node scripts/build-calendar.mjs --verificar  comprueba cada enlace de episodio con HTTP y
//                                                reescribe src/data/enlaces-verificados.json
//
// Sin dependencias. La caché de peticiones vive fuera del repo (~/.cache/jdn-diciembre) para no
// repetir cientos de peticiones al sitio de JDN entre corridas.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const RUTA_FUENTE = join(RAIZ, "docs/research/podcasts-fuente.json");
const RUTA_PODCASTS = join(RAIZ, "src/data/podcasts.json");
const RUTA_SALIDA = join(RAIZ, "src/data/calendario.json");
const RUTA_ENLACES = join(RAIZ, "src/data/enlaces-verificados.json");
const DIR_CACHE = join(homedir(), ".cache/jdn-diciembre");
const RUTA_CACHE = join(DIR_CACHE, "http-cache.json");

const INICIO = "2026-11-29";
const FIN = "2026-12-25";
const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

// Episodios ajenos que los feeds traen como promoción de otros programas. Se excluyen por
// (podcast, guid) porque el mismo guid puede ser propio en un feed y ajeno en otro: el Día 1 de
// «Advent» es propio en advent-english y promoción dentro de here-is-told.
export const EXCLUIDOS = [
  {
    podcastId: "secretos-del-tepeyac",
    guid: "c141e7f4-01b3-4c54-80ad-a19c917dcf22",
    motivo: "Tráiler de «Demonios: El Expediente Oculto», otro programa.",
  },
  {
    podcastId: "here-is-told",
    guid: "c995be0a-3d27-4f21-812c-9259ae6fbc29",
    motivo: "Bonus de «Spanish Prayers for Young Believers» (Our Father), otro programa.",
  },
  {
    podcastId: "here-is-told",
    guid: "a539f2bc-4c03-4ed1-99ec-b74574a2d3d4",
    motivo: "Bonus que repite el Día 1 de «Advent: Following the Path», otro programa.",
  },
  {
    podcastId: "salmozzzz",
    guid: "75b73940-351a-4b5a-a66e-b8f4d970748c",
    motivo: "Bonus de «Descifrando a León», otro programa.",
  },
];

// Erratas de origen en títulos de episodio. Se corrige solo lo que es errata evidente.
export const TITULOS_CORREGIDOS = {
  "ed881697-764d-40a6-a42c-1e2268f952d5": "Introducción: una peregrinación espiritual en Adviento",
  "6e794604-": "Día 2: La maternidad de María",
  "165bac98-": "Day 4: Where Are You Going?",
  "962a20d8-": "Day 6: Commission and Commitment",
  "19db8283-": "Day 9: Unworthiness vs. Humility",
  "0b3883ba-51c7-422d-9834-1b67777005a6":
    "P. Miguel Sánchez, el presunto autor del mito guadalupano",
};

// Excepciones a «el Rosario según el día de la semana». El 25 dic de 2026 cae en viernes, que
// tocaría Dolorosos, pero es Navidad: la costumbre es rezar los Gozosos (el Nacimiento es el
// tercer misterio gozoso). Si se agrega otra fecha, la prueba de calendario la vigila.
export const ROSARIO_EXCEPCIONES = {
  "2026-12-25": { misterios: "gozosos", motivo: "Navidad: misterios del Nacimiento" },
};

const DIAS_SEMANA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

// Fiesta a la que conduce cada novena; decide cuál entra primero en «también hoy».
const NOVENAS = {
  "novena-san-juan-diego": "2026-12-09",
  "novena-guadalupe": "2026-12-12",
  "novena-navidad": "2026-12-25",
  "novena-navidad-ninos": "2026-12-25",
};
const PROGRAMAS_NINOS = new Set(["aventuras-juan-diego", "novena-navidad-ninos"]);
const PROPUESTA_EDITORIAL = new Set([
  "aventuras-juan-diego",
  "here-is-told",
  "secretos-del-tepeyac",
]);

const CELEBRACIONES = {
  "2026-11-29": { celebracion: "Empieza el Adviento", titular: null },
  "2026-12-09": { celebracion: "Fiesta de San Juan Diego", titular: null },
  "2026-12-12": { celebracion: "Fiesta de la Virgen de Guadalupe", titular: null },
  "2026-12-24": { celebracion: "Nochebuena", titular: "¡Llegó el Niño Dios!" },
  "2026-12-25": { celebracion: "Navidad", titular: "¡Llegó el Niño Dios!" },
};
for (let d = 16; d <= 23; d++) {
  CELEBRACIONES[`2026-12-${d}`] = { celebracion: "Posadas y novena de Navidad", titular: null };
}

// ---------- utilidades de fecha (solo cadenas AAAA-MM-DD, sin zona horaria) ----------

function partes(iso) {
  const [a, m, d] = iso.split("-").map(Number);
  return { a, m, d };
}
function sumarDias(iso, n) {
  const { a, m, d } = partes(iso);
  const t = new Date(Date.UTC(a, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}
function diferenciaDias(desde, hasta) {
  const p = partes(desde);
  const q = partes(hasta);
  return Math.round((Date.UTC(q.a, q.m - 1, q.d) - Date.UTC(p.a, p.m - 1, p.d)) / 86400000);
}
function diaSemana(iso) {
  const { a, m, d } = partes(iso);
  return DIAS_SEMANA[new Date(Date.UTC(a, m - 1, d)).getUTCDay()];
}
export function fechasDelCalendario() {
  const fechas = [];
  for (let f = INICIO; f <= FIN; f = sumarDias(f, 1)) fechas.push(f);
  return fechas;
}

// ---------- datos ----------

export function slugDeTitulo(titulo) {
  return (
    titulo
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      // El sitio de JDN quita los apóstrofos sin dejar guion: «Guadalupe's» da «guadalupes».
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
  );
}

export function episodiosPropios(podcast) {
  const fuera = new Set(EXCLUIDOS.filter((x) => x.podcastId === podcast.id).map((x) => x.guid));
  return podcast.episodios.filter((e) => !fuera.has(e.guid));
}

function tituloCorregido(ep) {
  for (const [clave, titulo] of Object.entries(TITULOS_CORREGIDOS)) {
    if (ep.guid === clave || (clave.endsWith("-") && ep.guid.startsWith(clave))) return titulo;
  }
  return ep.title;
}

export function cargarFuente() {
  const fuente = JSON.parse(readFileSync(RUTA_FUENTE, "utf8"));
  const podcasts = JSON.parse(readFileSync(RUTA_PODCASTS, "utf8")).podcasts;
  const porId = Object.fromEntries(podcasts.map((p) => [p.id, p]));
  const programas = {};
  for (const p of fuente.podcasts) {
    programas[p.id] = { ...p, propios: episodiosPropios(p), info: porId[p.id] };
  }
  return { fuente, programas };
}

// ---------- selección de episodios por regla ----------

function crearSelector(programas) {
  const porNumero = (id, n) => {
    const ep = programas[id].propios.find((e) => e.type === "full" && Number(e.ep) === n);
    if (!ep) throw new Error(`No encontré el episodio ${n} de ${id}`);
    return ep;
  };
  const trailer = (id) => {
    const ep = programas[id].propios.find((e) => e.type === "trailer");
    if (!ep) throw new Error(`No encontré tráiler propio de ${id}`);
    return ep;
  };
  // `clave` es un día de la semana («viernes») o un tipo de misterio («gozosos»).
  const rosario = (clave) => {
    const ep = programas["rosario-del-dia"].propios.find(
      (e) => !/coronilla/i.test(e.title) && e.title.toLowerCase().includes(clave),
    );
    if (!ep) throw new Error(`No hay misterios para ${clave}`);
    return ep;
  };
  return { porNumero, trailer, rosario };
}

// Devuelve todo lo que toca un día, sin tope, cada uno con su rol.
function loQueToca(fecha, sel) {
  const { porNumero, trailer, rosario } = sel;
  const { m, d } = partes(fecha);
  const items = [];
  const poner = (podcastId, ep, rol) => items.push({ podcastId, ep, rol });

  // Adviento ES y EN: 29 nov introducción; 30 nov = Día 1 ... 25 dic = Día 26.
  if (fecha === INICIO) {
    poner("adviento-guadalupano", trailer("adviento-guadalupano"), "principal");
    poner("advent-english", trailer("advent-english"), "enIngles");
  } else {
    const n = diferenciaDias(INICIO, fecha);
    poner("adviento-guadalupano", porNumero("adviento-guadalupano", n), "principal");
    poner("advent-english", porNumero("advent-english", n), "enIngles");
  }

  if (m === 12) {
    if (d >= 1 && d <= 9)
      poner("novena-san-juan-diego", porNumero("novena-san-juan-diego", d), "novena");
    if (d >= 4 && d <= 12)
      poner("novena-guadalupe", porNumero("novena-guadalupe", d - 3), "novena");

    if (d === 3) poner("aventuras-juan-diego", trailer("aventuras-juan-diego"), "ninos");
    if (d >= 4 && d <= 12)
      poner("aventuras-juan-diego", porNumero("aventuras-juan-diego", d - 3), "ninos");

    if (d === 9) {
      poner("here-is-told", trailer("here-is-told"), "enIngles");
      poner("here-is-told", porNumero("here-is-told", 1), "enIngles");
    }
    if (d === 10) poner("here-is-told", porNumero("here-is-told", 2), "enIngles");
    if (d === 11) poner("here-is-told", porNumero("here-is-told", 3), "enIngles");
    if (d === 12) {
      poner("here-is-told", porNumero("here-is-told", 4), "enIngles");
      poner("here-is-told", porNumero("here-is-told", 5), "enIngles");
    }

    // Secretos: tráiler el 5 dic; después, un episodio por día de fin de semana. El 12 dic es
    // además lo propio de la fiesta de Guadalupe.
    if (d === 5) poner("secretos-del-tepeyac", trailer("secretos-del-tepeyac"), "profundizar");
    const finesDeSemana = fechasDelCalendario().filter(
      (f) => f > "2026-12-05" && ["sábado", "domingo"].includes(diaSemana(f)),
    );
    const iSecreto = finesDeSemana.indexOf(fecha);
    if (iSecreto >= 0)
      poner(
        "secretos-del-tepeyac",
        porNumero("secretos-del-tepeyac", iSecreto + 1),
        fecha === "2026-12-12" ? "fiesta" : "profundizar",
      );

    if (d === 15) poner("las-posadas", trailer("las-posadas"), "fiesta");
    if (d >= 16 && d <= 24) {
      poner("novena-navidad", porNumero("novena-navidad", d - 15), "novena");
      poner("novena-navidad-ninos", porNumero("novena-navidad-ninos", d - 15), "novena");
      // Las posadas se celebran de noche: ocupan «para la noche» del 16 al 24.
      poner("las-posadas", porNumero("las-posadas", d - 15), "posada");
    }
  }

  poner(
    "rosario-del-dia",
    rosario(ROSARIO_EXCEPCIONES[fecha]?.misterios ?? diaSemana(fecha)),
    "diario",
  );

  // Noches impares Oraciones, pares Salmozzzz, cada uno en orden. 29 nov es impar y noviembre
  // tiene 30 días, así que la alternancia no se rompe al cambiar de mes.
  const noches = fechasDelCalendario().filter((f) => f <= fecha);
  const delMismoTipo = noches.filter((f) => partes(f).d % 2 === d % 2).length;
  if (d % 2 === 1)
    poner("oraciones-de-la-noche", porNumero("oraciones-de-la-noche", delMismoTipo), "noche");
  else poner("salmozzzz", porNumero("salmozzzz", delMismoTipo), "noche");

  return items;
}

// Aplica el tope de «Hoy toca»: 1 principal, hasta 3 «también hoy», 1 «para la noche».
export const TOPE_TAMBIEN_HOY = 3;
function repartir(fecha, items) {
  const principal = items.find((x) => x.rol === "principal");
  const ingles = items.filter((x) => x.rol === "enIngles");
  const enIngles = ingles.find((x) => x.podcastId === "advent-english") ?? null;
  const masEnIngles = ingles.filter((x) => x !== enIngles);

  const novenas = items
    .filter((x) => x.rol === "novena")
    .map((x) => ({
      x,
      distancia: diferenciaDias(fecha, NOVENAS[x.podcastId]),
      esNinos: PROGRAMAS_NINOS.has(x.podcastId),
    }))
    .sort((a, b) => a.distancia - b.distancia || Number(a.esNinos) - Number(b.esNinos))
    .map((o) => o.x);
  // Todas las novenas en curso van primero (fiesta más cercana antes); después el programa para
  // niños, lo propio de la fiesta y, si sobra lugar, Secretos y el Rosario.
  const ninos = items.find((x) => PROGRAMAS_NINOS.has(x.podcastId) && !novenas.includes(x));
  const prioridad = [
    ...novenas,
    ninos,
    ...items.filter((x) => x.rol === "fiesta"),
    ...items.filter((x) => x.rol === "profundizar"),
    ...items.filter((x) => x.rol === "diario"),
  ].filter(Boolean);
  const tambienHoy = [...new Set(prioridad)].slice(0, TOPE_TAMBIEN_HOY);

  const noche =
    items.find((x) => x.rol === "posada") ?? items.find((x) => x.rol === "noche") ?? null;
  return { principal, enIngles, masEnIngles, tambienHoy, noche };
}

// ---------- enlaces ----------

function urlEpisodioCandidata(programa, ep) {
  const slug = slugDeTitulo(ep.title);
  if (programa.paginaJDN) return `${programa.paginaJDN}/episode/${slug}`;
  // Sin página en JDN: la página del episodio en Captivate, si existe.
  return programa.paginaCaptivate.replace(/\/listen$/, `/episode/${slug}`);
}

function leerJSON(ruta, defecto) {
  try {
    return JSON.parse(readFileSync(ruta, "utf8"));
  } catch {
    return defecto;
  }
}

async function comprobar(url, cache) {
  if (cache[url]) return cache[url];
  let resultado;
  try {
    const r = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow" });
    await r.arrayBuffer();
    // Un 200 tras redirigir a otra ruta (por ejemplo, a la portada) no cuenta.
    const mismaRuta =
      new URL(r.url).pathname.replace(/\/$/, "") === new URL(url).pathname.replace(/\/$/, "");
    resultado = { estado: r.status, ok: r.status === 200 && mismaRuta };
  } catch (e) {
    resultado = { estado: 0, ok: false, error: String(e.message || e) };
  }
  resultado.fecha = new Date().toISOString();
  if (resultado.estado !== 0) cache[url] = resultado;
  return resultado;
}

async function verificarEnlaces(episodios, programas) {
  mkdirSync(DIR_CACHE, { recursive: true });
  const cache = leerJSON(RUTA_CACHE, {});
  const salida = {};
  const cola = [...episodios.values()];
  let hechas = 0;
  async function trabajador() {
    while (cola.length) {
      const { podcastId, ep } = cola.shift();
      const programa = programas[podcastId];
      const candidata = urlEpisodioCandidata(programa, ep);
      const r = await comprobar(candidata, cache);
      const programaUrl = programa.info.enlacePrincipal;
      salida[ep.guid] = {
        podcastId,
        titulo: ep.title,
        candidata,
        estado: r.estado,
        enlace: r.ok ? candidata : programaUrl,
        tipo: r.ok ? "episodio" : "programa",
      };
      hechas++;
      if (hechas % 20 === 0) {
        writeFileSync(RUTA_CACHE, JSON.stringify(cache));
        console.log(`  ${hechas}/${episodios.size} enlaces comprobados`);
      }
    }
  }
  await Promise.all([trabajador(), trabajador(), trabajador()]);
  writeFileSync(RUTA_CACHE, JSON.stringify(cache));
  const ordenado = Object.fromEntries(
    Object.entries(salida).sort(([a], [b]) => a.localeCompare(b)),
  );
  return ordenado;
}

// ---------- armado ----------

function episodioSalida(item, enlaces, programas) {
  const { podcastId, ep } = item;
  const verificado = enlaces[ep.guid];
  const out = {
    podcastId,
    titulo: tituloCorregido(ep),
    duracion: ep.duration,
    mp3: ep.audio,
    enlace: verificado ? verificado.enlace : programas[podcastId].info.enlacePrincipal,
    enlaceTipo: verificado ? verificado.tipo : "programa",
    guid: ep.guid,
    idioma: programas[podcastId].idioma,
    rol: item.rol,
  };
  if (PROPUESTA_EDITORIAL.has(podcastId)) out.propuestaEditorial = true;
  return out;
}

export async function construir({ verificar = false } = {}) {
  const { programas } = cargarFuente();
  const sel = crearSelector(programas);
  const fechas = fechasDelCalendario();
  const porDia = fechas.map((fecha) => ({ fecha, items: loQueToca(fecha, sel) }));

  let enlaces;
  if (verificar) {
    const unicos = new Map();
    for (const { items } of porDia) for (const it of items) unicos.set(it.ep.guid, it);
    console.log(`Comprobando ${unicos.size} enlaces de episodio…`);
    enlaces = await verificarEnlaces(unicos, programas);
    writeFileSync(
      RUTA_ENLACES,
      `${JSON.stringify({ generado: new Date().toISOString(), enlaces }, null, 2)}\n`,
    );
  } else if (existsSync(RUTA_ENLACES)) {
    enlaces = leerJSON(RUTA_ENLACES, { enlaces: {} }).enlaces;
  } else {
    console.warn("Aviso: no existe enlaces-verificados.json; se usa la página de cada programa.");
    enlaces = {};
  }

  const dias = porDia.map(({ fecha, items }) => {
    const r = repartir(fecha, items);
    const ep = (x) => (x ? episodioSalida(x, enlaces, programas) : null);
    const cel = CELEBRACIONES[fecha] ?? { celebracion: null, titular: null };
    return {
      fecha,
      diaSemana: diaSemana(fecha),
      celebracion: cel.celebracion,
      titular: cel.titular,
      principal: ep(r.principal),
      enIngles: ep(r.enIngles),
      masEnIngles: r.masEnIngles.map(ep),
      tambienHoy: r.tambienHoy.map(ep),
      noche: ep(r.noche),
      todos: items.map(ep),
    };
  });

  return {
    generado: "scripts/build-calendar.mjs",
    desde: INICIO,
    hasta: FIN,
    nota: "Adviento va alineado por fecha (Día 1 el 30 nov, Día 13 el 12 dic, Día 26 el 25 dic). Las asignaciones con propuestaEditorial son propuesta y requieren confirmación del equipo.",
    excluidos: EXCLUIDOS,
    dias,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const verificar = process.argv.includes("--verificar");
  const calendario = await construir({ verificar });
  writeFileSync(RUTA_SALIDA, `${JSON.stringify(calendario, null, 2)}\n`);
  const conPagina = calendario.dias
    .flatMap((d) => d.todos)
    .filter((e) => e.enlaceTipo === "episodio").length;
  const total = calendario.dias.flatMap((d) => d.todos).length;
  console.log(
    `calendario.json: ${calendario.dias.length} días; ${conPagina}/${total} apariciones con página de episodio.`,
  );
}
