// Motivos SVG en línea: trazo fino dorado, sin referencias url(#id) (el sitio anfitrión usa
// <base href="/">, que rompe esas referencias). Los brillos van en CSS, no en filtros SVG.

const r1 = (n) => Math.round(n * 10) / 10;

// Estrella de N puntas como polígono cerrado, en coordenadas relativas (más corto en el HTML).
export function estrella(cx, cy, R, r, puntas = 8, giro = -90) {
  const pts = [];
  for (let i = 0; i < puntas * 2; i++) {
    const rad = i % 2 === 0 ? R : r;
    const a = ((giro + (180 / puntas) * i) * Math.PI) / 180;
    pts.push([r1(cx + rad * Math.cos(a)), r1(cy + rad * Math.sin(a))]);
  }
  const num = (n) => {
    const t = String(r1(n));
    return t.startsWith("-") ? t : ` ${t}`;
  };
  let d = `M${pts[0][0]} ${pts[0][1]}l`;
  for (let i = 1; i < pts.length; i++)
    d += `${num(pts[i][0] - pts[i - 1][0])}${num(pts[i][1] - pts[i - 1][1])}`;
  return `${d.replace("l ", "l")}z`;
}

function svg(viewBox, clase, cuerpo, etiqueta) {
  const a11y = etiqueta ? `role="img" aria-label="${etiqueta}"` : `aria-hidden="true"`;
  return `<svg class="${clase}" viewBox="${viewBox}" ${a11y}>${cuerpo}</svg>`;
}

// Hoja (para corona y rosas): almendra con nervio central, rotada en (x, y).
function hoja(x, y, largo, ancho, angulo) {
  const l = largo;
  const w = ancho;
  const e = Math.round;
  return `<path transform="translate(${e(x)} ${e(y)})rotate(${e(angulo)})" d="M0 0Q${e(l / 2)}-${e(w)} ${e(l)} 0Q${e(l / 2)} ${e(w)} 0 0M${e(l * 0.12)} 0H${e(l * 0.82)}"/>`;
}

// Corona de Adviento: 4 velas (la tercera rosa, Gaudete) y una vela blanca de Navidad al centro.
// Cada vela lleva data-jd-vela; app.js marca .jd-encendida según la semana.
export function corona(encendidas = 1) {
  const partes = [];
  // Ramas de la corona: hojas alrededor de una elipse.
  const cx = 110;
  const cy = 156;
  partes.push(
    `<ellipse class="jd-follaje" cx="${cx}" cy="${cy}" rx="78" ry="21" stroke-dasharray="7 5"/>`,
    `<ellipse class="jd-follaje" cx="${cx}" cy="${cy + 2}" rx="66" ry="15" stroke-dasharray="5 6"/>`,
    `<ellipse cx="${cx}" cy="${cy}" rx="88" ry="27"/>`,
    `<ellipse cx="${cx}" cy="${cy + 1}" rx="56" ry="11" opacity=".6"/>`,
  );
  for (let i = 0; i < 10; i++) {
    const t = (i / 10) * Math.PI * 2 + 0.3;
    partes.push(
      hoja(cx + 84 * Math.cos(t), cy + 25 * Math.sin(t), 16, 4.5, (t * 180) / Math.PI + 70),
    );
  }
  // Bayas.
  const bayas = [
    [44, 150],
    [62, 172],
    [98, 178],
    [140, 177],
    [172, 166],
    [178, 146],
    [70, 140],
    [150, 140],
  ];
  for (const [x, y] of bayas) partes.push(`<circle class="jd-baya" cx="${x}" cy="${y}" r="2.6"/>`);

  // Velas: [x, base, ancho, alto, clase]. Las de atrás primero.
  const velas = [
    [74, 146, 13, 54, "", 2],
    [146, 146, 13, 54, "jd-vela-rosa", 3],
    [110, 150, 14, 74, "jd-vela-blanca", 5],
    [56, 166, 15, 64, "", 1],
    [164, 166, 15, 64, "", 4],
  ];
  for (const [x, base, w, h, extra, orden] of velas) {
    const top = base - h;
    const llama = `M${x} ${top - 26}C${x + 7} ${top - 15} ${x + 6} ${top - 6} ${x} ${top - 5}C${x - 6} ${top - 6} ${x - 7} ${top - 15} ${x} ${top - 26}Z`;
    const nucleo = `M${x} ${top - 16}C${x + 3} ${top - 11} ${x + 2.5} ${top - 7.5} ${x} ${top - 7}C${x - 2.5} ${top - 7.5} ${x - 3} ${top - 11} ${x} ${top - 16}Z`;
    const on = orden <= encendidas ? " jd-encendida" : "";
    partes.push(
      `<g class="jd-vela ${extra}${on}" data-jd-vela="${orden}">` +
        `<circle class="jd-halo" cx="${x}" cy="${top - 14}" r="16"/>` +
        `<path class="jd-cera" d="M${x - w / 2} ${base}L${x - w / 2} ${top + 3}Q${x - w / 2} ${top} ${x - w / 2 + 3} ${top}L${x + w / 2 - 3} ${top}Q${x + w / 2} ${top} ${x + w / 2} ${top + 3}L${x + w / 2} ${base}"/>` +
        `<path class="jd-goteo" d="M${x - w / 2 + 3} ${top + 1}L${x - w / 2 + 3} ${top + 12}"/>` +
        `<path d="M${x} ${top}L${x} ${top - 5}"/>` +
        `<path class="jd-llama" d="${llama}"/>` +
        `<path class="jd-nucleo" d="${nucleo}"/>` +
        `</g>`,
    );
  }
  return svg("0 0 220 200", "jd-motivo jd-motivo-corona", partes.join(""));
}

// Rosa vista de frente: copa, pétalos y espiral central.
function rosa(cx, cy, r) {
  const p = (a, b) => `${r1(cx + a * r)} ${r1(cy + b * r)}`;
  return (
    `<g class="jd-rosa-flor">` +
    `<path d="M${p(-1, 0)}C${p(-1, 0.95)} ${p(1, 0.95)} ${p(1, 0)}"/>` +
    `<path d="M${p(-1, 0)}C${p(-0.95, -0.75)} ${p(-0.25, -0.95)} ${p(0.05, -0.55)}"/>` +
    `<path d="M${p(1, 0)}C${p(0.95, -0.75)} ${p(0.25, -0.95)} ${p(-0.05, -0.55)}"/>` +
    `<path d="M${p(-0.62, 0.18)}C${p(-0.45, 0.62)} ${p(0.45, 0.62)} ${p(0.62, 0.18)}"/>` +
    `<path d="M${p(-0.32, -0.08)}C${p(-0.34, -0.48)} ${p(0.36, -0.5)} ${p(0.32, -0.06)}C${p(0.28, 0.28)} ${p(-0.18, 0.3)} ${p(-0.14, 0)}C${p(-0.1, -0.18)} ${p(0.12, -0.16)} ${p(0.1, 0.02)}"/>` +
    `</g>`
  );
}

// Rosas de Castilla: tres flores atadas, como las que llevó Juan Diego en su tilma.
export function rosas() {
  const partes = [
    // Tallos que se juntan abajo.
    `<path d="M70 82C76 110 92 140 108 172"/>`,
    `<path d="M112 58C112 100 110 140 108 172"/>`,
    `<path d="M156 86C146 116 124 146 108 172"/>`,
    `<path d="M108 172L104 192M108 172L114 192"/>`,
    // Lazo.
    `<path d="M96 168C90 160 84 168 92 172C98 175 104 172 108 170C112 172 118 175 124 172C132 168 126 160 120 168"/>`,
    hoja(82, 120, 30, 9, -150),
    hoja(98, 104, 24, 7, -60),
    hoja(111, 112, 28, 8, -20),
    hoja(140, 118, 30, 9, -30),
    hoja(126, 140, 22, 7, 20),
    // Espinas.
    `<path d="M78 100L72 98M117 86L122 83M150 104L156 104M95 140L89 140"/>`,
  ];
  partes.push(rosa(68, 66, 26), rosa(112, 40, 28), rosa(158, 70, 24));
  // Pétalos sueltos que caen.
  partes.push(
    `<path class="jd-petalo" d="M40 120c4-6 10-6 12 0c-2 5-8 6-12 0Z"/>`,
    `<path class="jd-petalo" d="M182 130c4-6 10-6 12 0c-2 5-8 6-12 0Z"/>`,
    `<path class="jd-petalo" d="M170 168c4-5 9-5 11 0c-2 4-7 5-11 0Z"/>`,
  );
  return svg("0 0 220 200", "jd-motivo jd-motivo-rosas", partes.join(""));
}

// Nopales y cerritos, en trazo redondeado y juguetón.
export function nopales() {
  const pala = (cx, cy, rx, ry, ang) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${ang} ${cx} ${cy})"/>`;
  const espinas = [
    [104, 140],
    [116, 128],
    [96, 120],
    [80, 100],
    [74, 84],
    [134, 96],
    [140, 80],
    [118, 162],
    [100, 160],
  ]
    .map(([x, y]) => `<path d="M${x} ${y}l3 -3"/>`)
    .join("");
  const partes = [
    // Cerritos.
    `<path d="M4 182C34 150 64 150 96 174C126 146 170 140 216 176"/>`,
    `<path d="M20 194C60 180 150 178 206 192" opacity=".6"/>`,
    // Sol pequeño.
    `<circle cx="178" cy="40" r="11"/>`,
    `<circle cx="178" cy="40" r="19" stroke-dasharray="2 5"/>`,
    // Nopal.
    pala(108, 150, 20, 28, 0),
    pala(84, 98, 15, 22, -28),
    pala(132, 92, 16, 23, 24),
    pala(72, 60, 10, 14, -12),
    espinas,
    // Tunas (frutos), en rosa.
    `<g class="jd-tuna"><ellipse cx="128" cy="62" rx="6" ry="8"/><ellipse cx="146" cy="68" rx="5.5" ry="7.5" transform="rotate(25 146 68)"/><ellipse cx="66" cy="42" rx="5" ry="7"/></g>`,
    // Estrellitas.
    `<path class="jd-relleno" d="${estrella(36, 58, 7, 2.2, 4)}"/>`,
    `<path class="jd-relleno" d="${estrella(198, 112, 5, 1.6, 4)}"/>`,
  ];
  return svg("0 0 220 200", "jd-motivo jd-motivo-nopales", partes.join(""));
}

// Farolitos de posada colgando de un cordel y la estrella de Belén.
export function farolitos() {
  const farol = (x, y, s) => {
    const w = 18 * s;
    const h = 26 * s;
    return (
      `<g class="jd-farol">` +
      `<path d="M${x} ${y - 8 * s}L${x} ${y}"/>` +
      `<path d="M${r1(x - w * 0.35)} ${y}L${r1(x + w * 0.35)} ${y}L${r1(x + w / 2)} ${r1(y + h)}L${r1(x - w / 2)} ${r1(y + h)}Z"/>` +
      `<path d="M${r1(x - w * 0.42)} ${r1(y + h * 0.35)}L${r1(x + w * 0.42)} ${r1(y + h * 0.35)}M${r1(x - w * 0.46)} ${r1(y + h * 0.7)}L${r1(x + w * 0.46)} ${r1(y + h * 0.7)}"/>` +
      `<circle class="jd-relleno jd-luz" cx="${x}" cy="${r1(y + h * 0.52)}" r="${r1(2.6 * s)}"/>` +
      `</g>`
    );
  };
  const partes = [
    `<path d="M4 34C50 70 96 70 140 40"/>`,
    farol(30, 52, 1),
    farol(66, 62, 1.15),
    farol(106, 58, 1),
    // Estrella de Belén: ocho puntas con un rayo largo hacia abajo.
    `<path class="jd-relleno jd-belen" d="${estrella(168, 92, 15, 3.4, 8)}"/>`,
    `<path d="M168 52L168 76M168 108L168 170M128 92L152 92M184 92L208 92M140 64L156 80M196 64L180 80M140 120L156 104M196 120L180 104"/>`,
    `<circle cx="168" cy="92" r="26" stroke-dasharray="1.5 5"/>`,
    `<path class="jd-relleno" d="${estrella(118, 140, 5, 1.6, 4)}"/>`,
    `<path class="jd-relleno" d="${estrella(36, 150, 6, 1.8, 4)}"/>`,
    `<path class="jd-relleno" d="${estrella(76, 120, 3.5, 1.2, 4)}"/>`,
  ];
  return svg("0 0 220 200", "jd-motivo jd-motivo-farolitos", partes.join(""));
}

// Luna creciente y estrellas quietas.
export function luna() {
  const partes = [
    `<path d="M118 30C80 36 56 70 62 108C68 146 104 170 142 162C112 152 92 124 94 92C96 64 106 42 118 30Z"/>`,
    `<path d="M110 50C94 62 86 84 90 106" opacity=".5"/>`,
    `<path class="jd-relleno" d="${estrella(156, 62, 12, 2.4, 4)}"/>`,
    `<path class="jd-relleno" d="${estrella(176, 112, 7, 1.6, 4)}"/>`,
    `<path class="jd-relleno" d="${estrella(40, 46, 5, 1.4, 4)}"/>`,
    `<circle class="jd-relleno" cx="150" cy="140" r="1.8"/>`,
    `<circle class="jd-relleno" cx="190" cy="40" r="1.4"/>`,
    `<circle class="jd-relleno" cx="34" cy="150" r="1.6"/>`,
    `<circle class="jd-relleno" cx="128" cy="186" r="1.2"/>`,
    `<path d="M20 186C60 176 100 176 140 184" opacity=".45" stroke-dasharray="2 6"/>`,
  ];
  return svg("0 0 220 200", "jd-motivo jd-motivo-luna", partes.join(""));
}

// Manto de la Virgen de Guadalupe para el hero. No es un dibujo inventado: el contorno está calcado
// a mano sobre una fotografía de la tilma (Wikimedia Commons, «Virgen de guadalupe1.jpg», 788x1226,
// imagen del siglo XVI en dominio público) y las estrellas están en la posición en que se detectaron
// en esa foto (36 de las 46 que cuenta la tradición; las demás no se distinguen ahí). Solo se dibuja
// el manto: ni el rostro ni la figura. Coordenadas en píxeles de la foto.
const MANTO = [
  [318, -6],
  [375, 2],
  [415, 35],
  [436, 85],
  [446, 140],
  [478, 168],
  [520, 205],
  [550, 250],
  [570, 310],
  [583, 380],
  [590, 450],
  [590, 520],
  [581, 590],
  [566, 650],
  [561, 705],
  [571, 765],
  [586, 825],
  [598, 885],
  [606, 946],
  [572, 932],
  [548, 918],
  [532, 960],
  [522, 1008],
  [504, 1002],
  [492, 905],
  [482, 805],
  [471, 705],
  [462, 605],
  [466, 538],
  [385, 531],
  [383, 425],
  [392, 400],
  [404, 330],
  [398, 312],
  [428, 258],
  [438, 215],
  [416, 150],
  [388, 82],
  [350, 14],
  [288, 24],
  [276, 62],
  [273, 120],
  [281, 180],
  [300, 214],
  [287, 298],
  [250, 350],
  [243, 430],
  [250, 510],
  [239, 588],
  [221, 650],
  [214, 705],
  [211, 800],
  [217, 880],
  [231, 950],
  [246, 1002],
  [236, 1004],
  [221, 965],
  [205, 922],
  [193, 872],
  [190, 822],
  [176, 772],
  [163, 728],
  [169, 690],
  [172, 640],
  [165, 580],
  [160, 520],
  [158, 460],
  [165, 400],
  [178, 340],
  [195, 282],
  [215, 236],
  [246, 200],
  [272, 184],
  [262, 132],
  [258, 82],
  [268, 32],
];
// Índices de MANTO que son esquinas vivas; el resto se suaviza.
const MANTO_ESQUINAS = new Set([0, 18, 22, 23, 28, 29, 30, 55, 56, 62]);
const MANTO_ESTRELLAS = [
  [401, 98],
  [430, 159],
  [275, 199],
  [456, 208],
  [514, 226],
  [244, 232],
  [445, 265],
  [211, 269],
  [269, 270],
  [493, 276],
  [545, 281],
  [240, 305],
  [445, 321],
  [494, 331],
  [550, 333],
  [193, 334],
  [224, 377],
  [531, 384],
  [468, 396],
  [572, 418],
  [504, 423],
  [184, 425],
  [235, 443],
  [479, 455],
  [544, 456],
  [577, 485],
  [204, 486],
  [512, 487],
  [541, 519],
  [240, 521],
  [173, 526],
  [567, 553],
  [204, 557],
  [178, 605],
  [558, 614],
  [177, 666],
];

export function mandorla() {
  const n = MANTO.length;
  let manto = `M${MANTO[0][0]} ${MANTO[0][1]}`;
  for (let i = 0; i < n; i++) {
    const p0 = MANTO[(i - 1 + n) % n];
    const p1 = MANTO[i];
    const p2 = MANTO[(i + 1) % n];
    const p3 = MANTO[(i + 2) % n];
    const t = 0.17;
    const c1 = MANTO_ESQUINAS.has(i)
      ? p1
      : [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t];
    const c2 = MANTO_ESQUINAS.has((i + 1) % n)
      ? p2
      : [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
    manto += `C${Math.round(c1[0])} ${Math.round(c1[1])} ${Math.round(c2[0])} ${Math.round(c2[1])} ${p2[0]} ${p2[1]}`;
  }
  // Rayos de la aureola: salen del borde del manto hacia una almendra, alternando largos y cortos.
  const borde = (y) => {
    let izq = 1e9;
    let der = -1e9;
    for (let i = 0; i < n; i++) {
      const a = MANTO[i];
      const b = MANTO[(i + 1) % n];
      if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) {
        const x = a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
        izq = Math.min(izq, x);
        der = Math.max(der, x);
      }
    }
    return [izq, der];
  };
  let rayos = "";
  for (let y = 18, k = 0; y < 1010; y += 15.5, k++) {
    const [izq, der] = borde(y);
    if (izq > 1e8) continue;
    const fuera = 345 * Math.sqrt(Math.max(0, 1 - ((y - 520) / 575) ** 2)) * (k % 2 ? 1 : 0.86);
    const dy = Math.round((y - 520) * 0.1);
    for (const [x0, sentido] of [
      [izq - 12, -1],
      [der + 12, 1],
    ]) {
      const dx = Math.round(385 + sentido * fuera - x0);
      if (dx * sentido < 30) continue;
      rayos += `M${Math.round(x0)} ${Math.round(y)}l${dx} ${dy}`;
    }
  }
  // Estrella de ocho puntas como cuatro trazos cruzados.
  const estrellas = MANTO_ESTRELLAS.map(
    ([x, y]) => `M${x} ${y}m-9 0h18m-9-9v18m-6-15l12 12m-12 0l12-12`,
  ).join("");
  const luna =
    "M150 888C190 1010 300 1080 392 1082C490 1080 596 1016 632 902C590 985 500 1034 392 1036C290 1034 196 985 150 888Z";
  return svg(
    "20 -30 730 1140",
    "jd-mandorla-svg",
    `<path class="jd-m-rayos" d="${rayos}"/><path class="jd-m-luna" d="${luna}"/><path class="jd-m-manto" d="${manto}Z"/><path class="jd-m-estrellas" d="${estrellas}"/>`,
  );
}

// Rayos del sol del CTA final.
// Rayos del sol del cierre: 26 en círculo alrededor del centro de la base; el CSS recorta la mitad
// de abajo y los hace girar despacio, así siempre se ven 13.
export function rayosSol() {
  const d = [];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 2 * Math.PI - Math.PI / 2;
    const r = i % 2 ? 122 : 138;
    d.push(
      `M${r1(180 + 96 * Math.cos(a))} ${r1(140 + 96 * Math.sin(a))}L${r1(180 + r * Math.cos(a))} ${r1(140 + r * Math.sin(a))}`,
    );
  }
  return svg("0 0 360 280", "jd-sol-rayos", `<path d="${d.join("")}"/>`);
}

// Estrella de Belén: ocho puntas, la de abajo más larga, apuntando al sol.
export function belen() {
  const largos = [28, 12, 21, 12, 41, 12, 21, 12];
  const p = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    const r = i % 2 ? 4.5 : largos[i / 2];
    p.push(`${r1(31 + r * Math.cos(a))} ${r1(30 + r * Math.sin(a))}`);
  }
  return svg(
    "0 0 62 72",
    "jd-belen",
    `<path d="M${p.join("L")}Z"/><circle class="jd-belen-c" cx="31" cy="30" r="3.5"/>`,
  );
}

// Iconos pequeños de interfaz.
export const ICONOS = {
  play: `<svg class="jd-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>`,
  pausa: `<svg class="jd-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>`,
  cerrar: `<svg class="jd-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z"/></svg>`,
  flecha: `<svg class="jd-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.2 5.3 11.8 6.7l4.3 4.3H4v2h12.1l-4.3 4.3 1.4 1.4L20 12z"/></svg>`,
  luna: `<svg class="jd-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 3a9 9 0 1 0 6.4 14.9A8 8 0 0 1 14.5 3Z"/></svg>`,
  whatsapp: `<svg class="jd-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3Z"/></svg>`,
  instagram: `<svg class="jd-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4Zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM21.2 8c0-1.6-.5-3.1-1.6-4.1C18.6 2.9 17.1 2.4 15.5 2.4c-1.6-.1-5.4-.1-7 0-1.6 0-3.1.5-4.1 1.5S2.9 6.4 2.8 8c-.1 1.6-.1 6.4 0 8 0 1.6.5 3.1 1.6 4.1 1.1 1 2.5 1.5 4.1 1.6 1.6.1 6.4.1 8 0 1.6 0 3.1-.5 4.1-1.6 1-1 1.5-2.5 1.6-4.1.1-1.6.1-6.4 0-8Zm-2 9.7a3.2 3.2 0 0 1-1.8 1.8c-1.3.5-4.3.4-5.4.4s-4.1.1-5.4-.4a3.2 3.2 0 0 1-1.8-1.8c-.5-1.3-.4-4.3-.4-5.7s-.1-4.4.4-5.7a3.2 3.2 0 0 1 1.8-1.8c1.3-.5 4.3-.4 5.4-.4s4.1-.1 5.4.4a3.2 3.2 0 0 1 1.8 1.8c.5 1.3.4 4.3.4 5.7s.1 4.4-.4 5.7Z"/></svg>`,
  facebook: `<svg class="jd-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8.5V6.6c0-.8.2-1.3 1.4-1.3H17V2.2A21 21 0 0 0 14.7 2C12.4 2 10.8 3.4 10.8 6v2.5H8.3v3.4h2.5V22H14V11.9h2.6l.4-3.4Z"/></svg>`,
  youtube: `<svg class="jd-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M22.5 7.2a2.8 2.8 0 0 0-2-2C18.8 4.8 12 4.8 12 4.8s-6.8 0-8.5.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 1 12a29 29 0 0 0 .5 4.8 2.8 2.8 0 0 0 2 2c1.7.4 8.5.4 8.5.4s6.8 0 8.5-.4a2.8 2.8 0 0 0 2-2A29 29 0 0 0 23 12a29 29 0 0 0-.5-4.8ZM9.8 15V9l5.7 3Z"/></svg>`,
};
