// Lógica de «Hoy toca» y de la ruta del mes. Funciones puras, sin DOM y sin imports, para que el
// build pueda incrustarlas tal cual en un <script> de navegador (basta con quitar `export`).

// Hitos de la ruta del mes (src/data/contenido.json). Se repiten aquí para que la función no
// dependa de cargar el JSON; una prueba vigila que ambos coincidan.
export const HITOS_RUTA = [
  { id: "adviento", desde: "2026-11-29", hasta: "2026-12-08" },
  { id: "san-juan-diego", desde: "2026-12-09", hasta: "2026-12-11" },
  { id: "guadalupe", desde: "2026-12-12", hasta: "2026-12-15" },
  { id: "posadas", desde: "2026-12-16", hasta: "2026-12-24" },
  { id: "navidad", desde: "2026-12-24", hasta: "2026-12-25" },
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

// Devuelve el id del hito activo, o null antes del 29 nov y después del 25 dic. Cuando dos se
// traslapan (24 dic: posadas y Nochebuena) gana el que empezó más tarde, que es el más específico.
export function tramoDeRuta(fechaISO, hitos) {
  const lista = hitos || HITOS_RUTA;
  let activo = null;
  for (let i = 0; i < lista.length; i++) {
    const h = lista[i];
    if (h.siempre || !h.desde) continue;
    if (fechaISO >= h.desde && fechaISO <= h.hasta) {
      if (!activo || h.desde > activo.desde) activo = h;
    }
  }
  return activo ? activo.id : null;
}
