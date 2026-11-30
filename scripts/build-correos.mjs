#!/usr/bin/env node
// Genera docs/correos-diarios.md y docs/correos-diarios.csv desde src/data/calendario.json.
// Un correo por día, con el mismo tope que «Hoy toca». Sin dependencias.
//
// Uso: node scripts/build-correos.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const calendario = JSON.parse(readFileSync(join(RAIZ, "src/data/calendario.json"), "utf8"));
const podcasts = JSON.parse(readFileSync(join(RAIZ, "src/data/podcasts.json"), "utf8")).podcasts;
// Única fuente de la dirección pública de la página: src/config.json (también la usa WhatsApp).
const config = JSON.parse(readFileSync(join(RAIZ, "src/config.json"), "utf8"));
const nombre = Object.fromEntries(podcasts.map((p) => [p.id, p.titulo]));

// La lista arranca el 30 nov; el primer envío programable es el 1 dic.
const PRIMERA_FECHA_ENVIABLE = "2026-12-01";
const UTM = "utm_source=diciembre&utm_medium=email&utm_campaign=diciembre2026";
const MESES = { 11: "noviembre", 12: "diciembre" };

// Asunto (máx. 50 caracteres) y preencabezado de cada día, en voz JDN.
const TEXTOS = {
  "2026-11-29": [
    "Hoy empieza el Adviento. Caminamos juntos",
    "Cinco minutos para arrancar el camino con la Morenita.",
  ],
  "2026-11-30": [
    "Día 1: ¿Cuál es el Tepeyac de tu vida?",
    "Arranca el camino diario con el Nican Mopohua.",
  ],
  "2026-12-01": [
    "Empieza la Novena a San Juan Diego",
    "Adviento Día 2 y la primera oración rumbo al 9 de diciembre.",
  ],
  "2026-12-02": [
    "Día 3: el miedo a un llamado",
    "La novena a San Juan Diego va en su segunda oración.",
  ],
  "2026-12-03": [
    "Juan Diego, ahora en modo aventura",
    "Hoy toca el tráiler de Las Aventuras para los peques.",
  ],
  "2026-12-04": [
    "Día 5: obediencia recetada",
    "Novena a San Juan Diego, día 4, y el primer capítulo de Las Aventuras.",
  ],
  "2026-12-05": [
    "Obediencias chiquitas, misiones grandes",
    "Adviento Día 6, la novena y otra aventura para el fin de semana.",
  ],
  "2026-12-06": ["Día 7: atrévete a creer", "Domingo con la novena a San Juan Diego en su día 6."],
  "2026-12-07": [
    "Día 8: la humildad de Juan Diego",
    "Ya casi llega su fiesta: la novena va en el día 7.",
  ],
  "2026-12-08": [
    "Mañana es la fiesta de San Juan Diego",
    "Penúltima oración de la novena y Adviento Día 9.",
  ],
  "2026-12-09": [
    "¡Hoy celebramos a San Juan Diego!",
    "Última oración de la novena y un episodio para escuchar en familia.",
  ],
  "2026-12-10": [
    "Rumbo al 12: la Guadalupana nos espera",
    "Novena a la Virgen de Guadalupe, día 7, y Adviento Día 11.",
  ],
  "2026-12-11": [
    "Mañana es 12: llega con el corazón listo",
    "Penúltimo día de la novena. Las mañanitas ya casi.",
  ],
  "2026-12-12": [
    "¡Felicidades, Morenita! Hoy es su día",
    "Adviento Día 13, el último día de la novena y el final de la aventura.",
  ],
  "2026-12-13": [
    "Día 14: acuérdate de que morirás",
    "Y para el domingo, uno de los secretos del Tepeyac.",
  ],
  "2026-12-14": [
    "Día 15: la caridad que sana y envía",
    "Un día tranquilo: el episodio de hoy y tu Rosario.",
  ],
  "2026-12-15": [
    "Mañana empiezan las posadas",
    "¿Qué son las posadas? Te lo contamos en dos minutos.",
  ],
  "2026-12-16": [
    "¡Hoy empiezan las posadas y la novena!",
    "Primer día de la Novena de Navidad, también para los niños.",
  ],
  "2026-12-17": [
    "Posada 2: la maternidad de María",
    "Novena de Navidad, día 2, y Adviento Día 18.",
  ],
  "2026-12-18": [
    "Posada 3: José, modelo de obediencia",
    "Novena de Navidad, día 3, para rezar en familia.",
  ],
  "2026-12-19": ["Posada 4: el Magníficat", "Fin de semana de posadas: aquí va lo de hoy."],
  "2026-12-20": [
    "Posada 5: la familia siempre en marcha",
    "Novena de Navidad, día 5, y Adviento Día 21.",
  ],
  "2026-12-21": ["Posada 6: mensajeros de la Navidad", "Última semana. La novena va en el día 6."],
  "2026-12-22": ["Posada 7: confianza en Dios", "Faltan tres noches para Navidad."],
  "2026-12-23": [
    "Posada 8: no hay posada para Él",
    "Mañana es Nochebuena. Hoy, día 8 de la novena.",
  ],
  "2026-12-24": [
    "¡Nochebuena! Último día de la novena",
    "Día 9 de las novenas, la última posada y Adviento Día 25.",
  ],
  "2026-12-25": [
    "¡Llegó el Niño Dios! Feliz Navidad",
    "Cerramos con el Día 26 de Adviento. Gracias por caminar con nosotros.",
  ],
};

export function conUtm(url) {
  return `${url}${url.includes("?") ? "&" : "?"}${UTM}`;
}

function fechaLarga(iso, diaSemana) {
  const [, m, d] = iso.split("-").map(Number);
  return `${diaSemana[0].toUpperCase()}${diaSemana.slice(1)} ${d} de ${MESES[m]}`;
}

export function filas() {
  return calendario.dias.map((dia) => {
    const [asunto, preencabezado] = TEXTOS[dia.fecha];
    const visibles = [
      dia.principal,
      ...dia.tambienHoy,
      dia.noche,
      dia.enIngles,
      ...dia.masEnIngles,
    ];
    const guidsVisibles = new Set(visibles.map((e) => e.guid));
    const propuesta = [
      ...new Set(visibles.filter((e) => e.propuestaEditorial).map((e) => nombre[e.podcastId])),
    ];
    return {
      fecha: dia.fecha,
      fechaLarga: fechaLarga(dia.fecha, dia.diaSemana),
      estado: dia.fecha < PRIMERA_FECHA_ENVIABLE ? "ya pasó" : "por programar",
      celebracion: [dia.celebracion, dia.titular].filter(Boolean).join(". "),
      encabezado: dia.titular || dia.celebracion || "Tu camino de Adviento",
      asunto,
      preencabezado,
      principal: dia.principal,
      tambienHoy: dia.tambienHoy,
      noche: dia.noche,
      enIngles: [dia.enIngles, ...dia.masEnIngles],
      fueraDelTope: dia.todos.filter((e) => !guidsVisibles.has(e.guid)),
      propuestaEditorial: propuesta,
    };
  });
}

const textoEp = (e) => `${nombre[e.podcastId]}: ${e.titulo} (${e.duracion})`;
const mdEp = (e) => `[${e.titulo}](${conUtm(e.enlace)}) · ${nombre[e.podcastId]} · ${e.duracion}`;
const csvEp = (e) => `${textoEp(e)} ${conUtm(e.enlace)}`;
const celdaMd = (s) => String(s).replaceAll("|", "\\|").replaceAll("\n", "<br>");
const celdaCsv = (s) => `"${String(s).replaceAll('"', '""')}"`;

function markdown(lista) {
  const enviables = lista.filter((f) => f.estado !== "ya pasó").length;
  const cab = [
    "# Correos diarios de diciembre",
    "",
    "Generado por `scripts/build-correos.mjs` desde `src/data/calendario.json`. No editar a mano: cambia el calendario o los textos del script y vuelve a generar.",
    "",
    "- Un correo por día, del 29 nov al 25 dic de 2026, programado por fecha para toda la lista (decisión D7). Quien se suscribe el 10 dic recibe el del 10 dic.",
    `- «ya pasó»: días anteriores al primer envío posible (${PRIMERA_FECHA_ENVIABLE}). Quedan ${enviables} correos por programar.`,
    "- Mismo tope que «Hoy toca»: 1 episodio principal, hasta 3 «también hoy» y 1 «para la noche». Los episodios en inglés van aparte como «In English».",
    "- «Fuera del tope» lista lo que también toca ese día pero no cabe en el correo; sirve para decidir si se cambia alguna prioridad.",
    "- Columna «Propuesta editorial»: asignaciones de Las Aventuras de Juan Diego, Here Is Told y Secretos del Tepeyac que el equipo debe confirmar.",
    `- Todos los enlaces llevan \`${UTM}\`.`,
    `- Enlace de la página para el pie del correo: ${conUtm(config.urlPagina)}`,
    "- Plantilla HTML: `email/plantilla-diaria.html`. Sus huecos `{{…}}` se llenan con las columnas del CSV (`encabezado`, `fecha_larga`, `asunto`, `preencabezado` y los episodios).",
    "- Consumo estimado de envíos: suscriptores × días que faltan. Ejemplo: 500 suscriptores el 1 dic × 25 correos = 12,500 envíos. El gasto es de la cuenta de JDN en Acumbamail y lo decide el equipo.",
    "",
  ];
  const tabla = [
    "| Fecha | Estado | Celebración | Asunto | Preencabezado | Episodio principal | También hoy | Para la noche | In English | Fuera del tope | Propuesta editorial |",
    "|---|---|---|---|---|---|---|---|---|---|---|",
    ...lista.map((f) =>
      [
        f.fechaLarga,
        f.estado,
        f.celebracion || "",
        f.asunto,
        f.preencabezado,
        mdEp(f.principal),
        f.tambienHoy.map(mdEp).join("<br>"),
        mdEp(f.noche),
        f.enIngles.map(mdEp).join("<br>"),
        f.fueraDelTope.map(textoEp).join("<br>"),
        f.propuestaEditorial.length ? `Sí: ${f.propuestaEditorial.join(", ")}` : "",
      ]
        .map(celdaMd)
        .join(" | ")
        .replace(/^/, "| ")
        .concat(" |"),
    ),
  ];
  return `${[...cab, ...tabla].join("\n")}\n`;
}

function csv(lista) {
  const cab = [
    "fecha",
    "fecha_larga",
    "estado",
    "celebracion",
    "encabezado",
    "asunto",
    "preencabezado",
    "principal_titulo",
    "principal_enlace",
    "principal_mp3",
    "tambien_hoy",
    "para_la_noche",
    "in_english",
    "fuera_del_tope",
    "propuesta_editorial",
  ];
  const lineas = lista.map((f) =>
    [
      f.fecha,
      f.fechaLarga,
      f.estado,
      f.celebracion || "",
      f.encabezado,
      f.asunto,
      f.preencabezado,
      `${nombre[f.principal.podcastId]}: ${f.principal.titulo} (${f.principal.duracion})`,
      conUtm(f.principal.enlace),
      f.principal.mp3,
      f.tambienHoy.map(csvEp).join("\n"),
      csvEp(f.noche),
      f.enIngles.map(csvEp).join("\n"),
      f.fueraDelTope.map(textoEp).join("\n"),
      f.propuestaEditorial.length ? `Sí: ${f.propuestaEditorial.join(", ")}` : "",
    ]
      .map(celdaCsv)
      .join(","),
  );
  // BOM para que Excel y Google Sheets abran bien los acentos.
  return `\uFEFF${[cab.join(","), ...lineas].join("\r\n")}\r\n`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const lista = filas();
  for (const f of lista) {
    if (f.asunto.length > 50)
      throw new Error(`Asunto de ${f.fecha} con ${f.asunto.length} caracteres`);
  }
  writeFileSync(join(RAIZ, "docs/correos-diarios.md"), markdown(lista));
  writeFileSync(join(RAIZ, "docs/correos-diarios.csv"), csv(lista));
  console.log(`docs/correos-diarios.md y .csv: ${lista.length} días.`);
}
