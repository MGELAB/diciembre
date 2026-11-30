// Lógica de «Hoy toca» y del calendario de Adviento. Funciones puras, sin DOM y sin imports, para
// que el build pueda incrustarlas tal cual en un <script> de navegador (basta con quitar `export`).

// Rótulos del calendario de Adviento, en orden: [id del hito en contenido.json, ventanas que cubre].
// Las 27 ventanas (29 nov a 25 dic) van en dos filas de 13 y 14 en escritorio; las dos primeras
// bandas son la fila 1. La fila 2 empieza el 12 dic, para que la fiesta de Guadalupe lleve su
// rótulo completo sobre sus propios días y no quede partido entre dos filas. Una prueba vigila que
// cuadren con las fechas de contenido.json.
export const BANDAS_CAL = [
  ["adviento", 10],
  ["san-juan-diego", 3],
  ["guadalupe", 4],
  ["posadas", 8],
  ["navidad", 2],
];

function dosCifras(n) {
  return n < 10 ? `0${n}` : String(n);
}

// Año, mes y día locales de quien visita. Nunca se usa toISOString ni new Date("AAAA-MM-DD"):
// ambos trabajan en UTC y en México por la noche ya darían el día siguiente.
export function fechaLocalISO(fecha) {
  return `${fecha.getFullYear()}-${dosCifras(fecha.getMonth() + 1)}-${dosCifras(fecha.getDate())}`;
}

// Las cadenas AAAA-MM-DD se comparan bien como texto.
export function estadoDelDia(calendario, fechaISO) {
  const dias = Array.isArray(calendario) ? calendario : calendario.dias;
  if (!dias || dias.length === 0) return { tipo: "despues" };
  if (fechaISO < dias[0].fecha) return { tipo: "antes" };
  if (fechaISO > dias[dias.length - 1].fecha) return { tipo: "despues" };
  for (let i = 0; i < dias.length; i++) {
    if (dias[i].fecha === fechaISO) return { tipo: "dia", dia: dias[i] };
  }
  return { tipo: "antes" };
}

// Ventana del calendario: pasada, hoy o por venir (todas se pueden tocar).
export function estadoVentana(fechaISO, hoyISO) {
  if (fechaISO < hoyISO) return "pasado";
  return fechaISO === hoyISO ? "hoy" : "futuro";
}

// Fiesta de cada ventana: vela los domingos de Adviento (rosa el 13 dic, Gaudete), cruz el 9 dic
// (San Juan Diego), rosa el 12 (Guadalupe), farolito del 16 al 24 y estrella el 25. El domingo 20
// lleva vela aunque caiga en posadas.
export function fiestaDelDia(fechaISO) {
  const f = fechaISO;
  if (f === "2026-12-13") return "gaudete";
  if (f === "2026-11-29" || f === "2026-12-06" || f === "2026-12-20") return "domingo";
  if (f === "2026-12-09") return "sjd";
  if (f === "2026-12-12") return "gpe";
  if (f === "2026-12-24") return "nochebuena";
  if (f === "2026-12-25") return "navidad";
  return f >= "2026-12-16" && f <= "2026-12-23" ? "posada" : "";
}
