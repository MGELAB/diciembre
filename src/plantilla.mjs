// Plantilla de la página: arma el HTML estático de <div id="jdn-dic"> desde los JSON.
// Todo el contenido queda en el HTML sin JS; app.js solo mejora (plan D2).
import {
  belen,
  corona,
  farolitos,
  ICONOS,
  luna,
  mandorla,
  nopales,
  rayosSol,
  rosas,
} from "./motivos.mjs";

export const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const UTM = "utm_source=diciembre&utm_medium=landing&utm_campaign=diciembre2026";

// Nombres cortos para filas compactas; salen de cómo el brief los nombra en la ruta del mes.
export const NOMBRE_CORTO = {
  "adviento-guadalupano": "Adviento con la Virgen de Guadalupe",
  "advent-english": "Advent: Following the Path",
  "here-is-told": "Here Is Told",
  "las-posadas": "Las Posadas",
  salmozzzz: "Salmozzzz",
};

// Orden de las cintas del hero: Adviento ES y EN (casi idénticas) nunca quedan juntas,
// tampoco al dar la vuelta la cinta.
const CINTAS = [
  [
    "adviento-guadalupano",
    "novena-san-juan-diego",
    "secretos-del-tepeyac",
    "aventuras-juan-diego",
    "las-posadas",
    "rosario-del-dia",
    "advent-english",
    "novena-guadalupe",
    "novena-navidad-ninos",
    "oraciones-de-la-noche",
    "here-is-told",
    "novena-navidad",
    "salmozzzz",
  ],
  [
    "aventuras-juan-diego",
    "advent-english",
    "novena-guadalupe",
    "salmozzzz",
    "secretos-del-tepeyac",
    "novena-navidad",
    "rosario-del-dia",
    "adviento-guadalupano",
    "novena-san-juan-diego",
    "las-posadas",
    "here-is-told",
    "novena-navidad-ninos",
    "oraciones-de-la-noche",
  ],
];

const SOCIALES = [
  ["Instagram", "https://www.instagram.com/juandiegonetwork/", "instagram"],
  ["Facebook", "https://www.facebook.com/juandiegonetwork", "facebook"],
  ["YouTube", "https://www.youtube.com/@JuanDiegoNetwork", "youtube"],
];

const MOTIVOS = { 1: () => null, 2: rosas, 3: nopales, 4: farolitos, 5: luna };

export function proxy(original, w) {
  return `https://images.beamly.com/fetch/${encodeURIComponent(original)}?w=${w}&q=80`;
}

export function crearPlantilla(ctx) {
  const { modo, contenido, config, porId, semanaInicial = 1 } = ctx;
  const T = contenido.textosNuevos;
  const S = T.deStitch;
  const P = T.delPlan;
  const E = T.estados;
  const esPagina = modo === "pagina";
  const A = config.acumbamail;
  // El correo diario solo se ofrece cuando el formulario está configurado de verdad (plan D6).
  const conCorreo = Boolean(A.uuid && A.formId && config.privacyUrl);
  const formularioAlojado = `https://acumbamail.com/newform/web/${encodeURIComponent(A.uuid)}/${encodeURIComponent(A.formId)}/`;

  // UTM solo en la versión Vercel y solo hacia juandiegonetwork.com (plan D4).
  const url = (u) => {
    if (!esPagina || !/^https:\/\/juandiegonetwork\.com\//.test(u)) return u;
    return u + (u.includes("?") ? "&" : "?") + UTM;
  };
  const NUEVA = ` target="_blank" rel="noopener"`;
  const externo = (u) => (/^https:\/\/juandiegonetwork\.com\//.test(u) ? "" : NUEVA);
  const enlace = (u, clase, cuerpo, extra = "") =>
    `<a class="${clase}" href="${esc(url(u))}"${externo(u)}${extra}>${cuerpo}</a>`;

  const whatsapp = `https://wa.me/?text=${encodeURIComponent(
    contenido.compartir.mensajeWhatsApp.replace("{link}", config.urlPagina),
  )}`;

  function img(p, { w = 640, clase = "", alt = "", lazy = true, lado = 640 } = {}) {
    const comun = `class="${clase}" alt="${esc(alt)}" width="${lado}" height="${lado}"${lazy ? ` loading="lazy"` : ""}`;
    if (esPagina) return `<img ${comun} src="${esc(p.portada.local)}">`;
    // Si el proxy falla, app.js cambia a la URL directa (la deduce de la URL del proxy).
    return `<img ${comun} src="${esc(proxy(p.portada.original, w))}">`;
  }

  const ir = (destino, clase, cuerpo) =>
    `<button type="button" class="${clase}" data-jd-ir="${destino}">${cuerpo}</button>`;

  const lang = (p) => (p.idioma === "en" ? ` lang="en"` : "");

  // En móvil se oculta «Juan Diego Network ·» para que el rótulo quepa en una línea.
  const rotuloHero = () => {
    const [marca, resto] = S.heroRotulo.split(" · ");
    return resto
      ? `<span class="jd-solo-ancho">${esc(marca)} · </span>${esc(resto)}`
      : esc(S.heroRotulo);
  };

  // Hero
  function hero() {
    // La segunda cinta (solo escritorio) la arma app.js clonando la primera en otro orden.
    const cinta = (ids, i) =>
      i === 0
        ? `<div class="jd-cinta jd-cinta-1"><ul class="jd-pista">${ids
            .map(
              (id) =>
                `<li class="jd-cinta-item" data-jd-id="${id}">${img(porId[id], { w: 320, clase: "jd-cinta-img", lazy: false, lado: 200 })}</li>`,
            )
            .join("")}</ul></div>`
        : `<div class="jd-cinta jd-cinta-2"><ul class="jd-pista" data-jd-orden="${ids.join(" ")}"></ul></div>`;
    const [antes, despues] = contenido.hero.titulo.split(contenido.hero.tituloResaltado);
    return `<section class="jd-hero" aria-labelledby="jd-h1">
<canvas class="jd-cielo" aria-hidden="true"></canvas>
<div class="jd-int jd-hero-int">
<div class="jd-hero-texto">
<p class="jd-rotulo jd-hero-rotulo">${rotuloHero()}</p>
<h1 class="jd-h1" id="jd-h1">${esc(antes)}<em>${esc(contenido.hero.tituloResaltado)}</em>${esc(despues)}</h1>
<p class="jd-hero-sub">${esc(contenido.hero.subtitulo)}</p>
<p class="jd-hero-p">${esc(contenido.hero.parrafo)}</p>
<div class="jd-hero-botones">
${ir("hoy", "jd-btn jd-btn-oro jd-btn-grande jd-con-play", `<span>${esc(contenido.hero.botonPrincipal)}</span>`)}
${ir("estacion-1", "jd-btn jd-btn-linea jd-btn-grande", `<span>${esc(contenido.hero.botonSecundario)}</span>`)}
</div>
<span class="jd-hilo-origen" aria-hidden="true"></span>
</div>
<div class="jd-mandorla"><span class="jd-mandorla-luz" aria-hidden="true"></span>${mandorla()}<p class="jd-manto-nota">${esc(P.mantoNota)}</p></div>
</div>
<div class="jd-cintas" aria-hidden="true">${CINTAS.map(cinta).join("")}</div>
</section>`;
  }

  // Hoy toca: versión fija sin JS (texto de arranque). app.js la reemplaza por la del día.
  function hoy() {
    const cal = ctx.calendario.dias[1];
    const ep = cal.principal;
    const pod = porId[ep.podcastId];
    return `<section class="jd-hoy" data-jd-destino="hoy" aria-labelledby="jd-hoy-t">
<div class="jd-int jd-hoy-int">
<p class="jd-rotulo">${esc(P.hoyRotulo)}</p>
<h2 class="jd-h2" id="jd-hoy-t" tabindex="-1">${esc(S.hoyTitulo)}</h2>
<div class="jd-hoy-tarjeta jd-revelar">
<div class="jd-hoy-cuerpo" aria-live="polite">
<div class="jd-hoja" aria-hidden="true"><span class="jd-anilla"></span><span class="jd-anilla"></span><span class="jd-anilla"></span><span class="jd-hoja-dia">Día</span><span class="jd-hoja-num">1</span><span class="jd-hoja-mes">de Adviento</span></div>
<div class="jd-hoy-detalle">
<p class="jd-hoy-celebra">${esc(E.hoySinJs)}</p>
<p class="jd-hoy-intro">${esc(E.hoySinJsTexto)}</p>
<div class="jd-hoy-principal">
${img(pod, { w: 320, clase: "jd-hoy-portada", lado: 120 })}
<div class="jd-hoy-textos">
<p class="jd-hoy-prog">${esc(pod.titulo)}</p>
<h3 class="jd-hoy-titulo"><a href="${esc(url(ep.enlace))}">${esc(ep.titulo)}</a></h3>
</div>
<p class="jd-hoy-meta">${esc(ep.duracion.replace(/^0?(\d+):\d+$/, "$1"))} min</p>
<a class="jd-play jd-play-grande" href="${esc(ep.mp3)}" data-jd-play="${pod.id}" data-jd-titulo="${esc(ep.titulo)}" aria-label="${esc(E.reproducir)}: ${esc(ep.titulo)}"></a>
</div>
</div>
</div>
<div class="jd-hoy-pie">
${conCorreo ? ir("cta", "jd-btn jd-btn-linea jd-btn-chico", esc(P.hoyMandar)) : ""}
<a class="jd-hoy-tarde" href="${esc(url(ep.enlace))}">${esc(P.hoyTarde)}</a>
</div>
</div>
</div>
</section>`;
  }

  // Sin JS se ve la tabla de la ruta (fecha, qué celebramos, qué escuchar). Con JS, app.js arma
  // encima el calendario de Adviento con estos mismos textos y la lista se oculta.
  function ruta() {
    const hitos = contenido.ruta.hitos
      .map(
        (h) =>
          `<li class="jd-nodo" data-jd-hito="${h.id}"><p class="jd-nodo-fecha">${esc(h.fecha)}</p><p class="jd-nodo-celebra">${esc(h.celebracion)}</p><p class="jd-nodo-escucha">${esc(h.escuchar)}</p></li>`,
      )
      .join("");
    return `<section class="jd-ruta" aria-labelledby="jd-ruta-t">
<div class="jd-int jd-ruta-int">
<p class="jd-rotulo">${esc(contenido.ruta.titulo)}</p>
<h2 class="jd-h2" id="jd-ruta-t">${esc(S.rutaTitulo)}</h2>
<ol class="jd-ruta-lista">${hitos}</ol>
</div>
</section>`;
  }

  function accesos(p) {
    const nombres = { spotify: "Spotify", apple: "Apple", web: "Web" };
    const items = ["spotify", "apple", "web"]
      .filter((k) => p.enlaces[k])
      .map((k) => enlace(p.enlaces[k], "jd-acceso", nombres[k]));
    return items.length ? `<p class="jd-accesos">${items.join("")}</p>` : "";
  }

  function adelanto(p) {
    return `<a class="jd-btn jd-btn-linea jd-con-play" href="${esc(p.adelanto.mp3)}" lang="es" data-jd-play="${p.id}">${esc(P.adelanto)}</a>`;
  }

  function tarjeta(p, b, i) {
    const ingles = b.rotuloIngles && p.idioma === "en";
    return `<article class="jd-tarjeta jd-revelar" data-jd-id="${p.id}" data-jd-i="${i}"${lang(p)}>
${ingles ? `<p class="jd-tarjeta-rotulo" lang="es">${esc(b.rotuloIngles)}</p>` : ""}
<div class="jd-portada">${img(p, { w: 640, clase: "jd-portada-img", alt: `Portada de ${p.titulo}` })}${p.idioma === "en" ? `<span class="jd-insignia-en">EN</span>` : ""}<span class="jd-brillo" aria-hidden="true"></span></div>
<h3 class="jd-tarjeta-titulo">${esc(p.titulo)}</h3>
<p class="jd-frase">${esc(p.frase)}</p>
<p class="jd-desc">${esc(p.descripcion)}</p>
<div class="jd-acciones">
<div class="jd-botones">${enlace(p.enlacePrincipal, "jd-btn jd-btn-oro", esc(p.boton))}${adelanto(p)}</div>
${accesos(p)}
</div>
</article>`;
  }

  function estacion(b) {
    const n = b.numero;
    const estacionN = S.estacion.replace("{n}", n);
    const motivo = n === 1 ? corona(semanaInicial) : MOTIVOS[n]();
    const carrusel = b.podcasts.length >= 3;
    const puntos = carrusel
      ? `<div class="jd-puntos" aria-hidden="true">${b.podcasts.map((_, i) => `<button type="button" tabindex="-1" class="jd-punto${i === 0 ? " jd-punto-activo" : ""}" data-jd-punto="${i}"></button>`).join("")}</div>`
      : "";
    return `<section class="jd-estacion jd-e${n}" data-jd-destino="estacion-${n}" aria-labelledby="jd-e${n}-t">
<div class="jd-int jd-estacion-int">
<span class="jd-riel" aria-hidden="true"></span>
<header class="jd-estacion-cabeza">
<div class="jd-insignia" aria-hidden="true"><span class="jd-insignia-num">0${n}</span><span class="jd-insignia-pildora">${esc(estacionN)}</span></div>
<div class="jd-estacion-textos">
<p class="jd-rotulo">${esc(S.rotulosEstacion[n])}</p>
<h2 class="jd-h2 jd-h2-estacion" id="jd-e${n}-t" tabindex="-1"><span class="jd-oculto">${esc(estacionN)}: </span>${esc(b.titulo)}</h2>
<p class="jd-entrada">${esc(b.entrada)}</p>
</div>
<div class="jd-motivo-caja">${motivo}</div>
</header>
<div class="jd-tarjetas jd-tarjetas-${b.podcasts.length}${carrusel ? " jd-carrusel" : ""}"${carrusel ? ` tabindex="0" role="region" aria-label="${esc(b.titulo)}"` : ""}>
${b.podcasts.map((id, i) => tarjeta(porId[id], b, i)).join("")}
</div>
${puntos}
</div>
</section>`;
  }

  function empezar() {
    const D = contenido.dondeEmpezar;
    // Columna «Escucha» con el texto literal del brief; cada nombre enlaza a su podcast, en el
    // mismo orden que f.podcasts («Salmozzzz u Oraciones de la noche» → salmozzzz, oraciones…).
    const escucha = (f) => {
      const partes = f.escucha.split(/( · | u )/);
      const nombres = partes.filter((_, i) => i % 2 === 0);
      if (nombres.length !== f.podcasts.length)
        throw new Error(`«${f.escucha}» no cuadra con ${f.podcasts.join(", ")}`);
      return partes
        .map((t, i) => {
          if (i % 2) return esc(t);
          const p = porId[f.podcasts[i / 2]];
          return enlace(p.enlacePrincipal, "jd-enlace", esc(t), lang(p));
        })
        .join("");
    };
    const filas = D.filas
      .map((f) => `<tr><td>${esc(f.si)}</td><td>${escucha(f)}</td></tr>`)
      .join("");
    const opciones = D.filas
      .map(
        (f, i) =>
          `<button type="button" class="jd-opcion" data-jd-opcion="${f.podcasts.join(" ")}" aria-pressed="${i === 0}"><span>${esc(D.columnas[0])} ${esc(f.si)}</span>${ICONOS.flecha}</button>`,
      )
      .join("");
    return `<section class="jd-empezar" aria-labelledby="jd-empezar-t">
<span class="jd-alba-luz" aria-hidden="true"></span>
<div class="jd-int jd-empezar-int">
<p class="jd-rotulo">${esc(S.empezarRotulo)}</p>
<h2 class="jd-h2" id="jd-empezar-t">${esc(D.titulo)}</h2>
<table class="jd-tabla">
<caption class="jd-oculto">${esc(D.titulo)}</caption>
<thead><tr><th scope="col">${esc(D.columnas[0])}</th><th scope="col">${esc(D.columnas[1])}</th></tr></thead>
<tbody>${filas}</tbody>
</table>
<div class="jd-empezar-ui">
<div class="jd-opciones" role="group" aria-label="${esc(D.titulo)}">${opciones}</div>
<div class="jd-resultados" aria-live="polite"></div>
</div>
</div>
</section>`;
  }

  function compartir() {
    const C = contenido.compartir;
    const redes = esc(C.redes)
      .replace(esc(C.hashtag), `<strong class="jd-hashtag">${esc(C.hashtag)}</strong>`)
      .replace(esc(C.usuario), `<strong>${esc(C.usuario)}</strong>`);
    return `<section class="jd-compartir" aria-labelledby="jd-compartir-t">
<div class="jd-int jd-compartir-int">
<h2 class="jd-h2" id="jd-compartir-t">${esc(C.titulo)}</h2>
<p class="jd-compartir-p">${esc(C.texto)}</p>
<a class="jd-btn jd-btn-oliva jd-btn-grande" href="${esc(whatsapp)}"${NUEVA} data-jd-compartir="whatsapp">${ICONOS.whatsapp}<span>${esc(C.boton)}</span></a>
<blockquote class="jd-burbuja"><p>«${esc(C.mensajeWhatsApp.replace(" {link}", ""))}»</p></blockquote>
<div class="jd-redes"><p>${redes}</p><p class="jd-redes-iconos">${SOCIALES.map(([n, u, ico]) => `<a class="jd-red" href="${u}"${NUEVA} aria-label="${n}">${ICONOS[ico]}</a>`).join("")}</p></div>
</div>
</section>`;
  }

  function cta() {
    // Sin correo configurado el cierre es un aviso sereno: sin botón y sin campo (la última acción
    // de la página es compartir). Al configurarlo se convierte en el formulario (plan D6).
    if (!conCorreo)
      return `<section class="jd-cta jd-pronto" aria-labelledby="jd-cta-t">
<div class="jd-int jd-cta-int">
${belen()}
<div class="jd-sol" aria-hidden="true">${rayosSol()}<span class="jd-sol-disco"></span><span class="jd-hilo-fin"></span></div>
<p class="jd-pronto-ante">${esc(E.proximamente)}</p>
<h2 class="jd-h2 jd-h2-cta" id="jd-cta-t">${esc(E.correoTitulo)}</h2>
<p class="jd-cta-p">${esc(E.correoTexto)}</p>
<ul class="jd-minis" aria-hidden="true"></ul>
<p class="jd-firma-pronto">Juan Diego Network · ${esc(S.firma)}</p>
</div>
</section>`;
    const wa = `<a class="jd-btn jd-btn-oliva" href="${esc(whatsapp)}"${NUEVA} data-jd-compartir="whatsapp">${ICONOS.whatsapp}<span>${esc(contenido.compartir.boton)}</span></a>`;
    // El formulario nace oculto y app.js lo muestra: sin JS (o si el script no corre) nunca se
    // envía por su cuenta, y quien no tiene JS usa la página alojada de Acumbamail. method="post"
    // y action="about:blank" son solo por si acaso: el correo jamás debe acabar en la URL.
    return `<section class="jd-cta" data-jd-destino="cta" aria-labelledby="jd-cta-t">
<div class="jd-int jd-cta-int">
<div class="jd-sol" aria-hidden="true">${rayosSol()}<span class="jd-sol-disco"></span><span class="jd-hilo-fin"></span></div>
<h2 class="jd-h2 jd-h2-cta" id="jd-cta-t" tabindex="-1">${esc(P.ctaTitulo)}</h2>
<p class="jd-cta-p">${esc(P.ctaTexto)} ${esc(S.ctaRemate)}</p>
<form class="jd-form" method="post" action="about:blank" novalidate data-jd-form hidden>
<div class="jd-form-fila">
<label class="jd-oculto" for="jd-correo">${esc(E.correoEtiqueta)}</label>
<input class="jd-campo" id="jd-correo" type="email" name="correo" autocomplete="email" inputmode="email" required placeholder="${esc(E.correoEjemplo)}">
<button class="jd-btn jd-btn-oliva jd-btn-grande jd-enviar" type="submit">${esc(P.ctaBoton)}</button>
</div>
<div class="jd-trampa" aria-hidden="true"><label>Web <input type="text" name="jd_web" tabindex="-1" autocomplete="off"></label></div>
<label class="jd-consiento"><input type="checkbox" name="consiento" required> <span>${esc(P.consentimiento)} y el <a class="jd-enlace-fuerte" href="${esc(config.privacyUrl)}"${NUEVA}>${esc(P.privacidad)}</a>.</span></label>
<p class="jd-form-msg" role="status" aria-live="polite"></p>
</form>
<p class="jd-form-alojado" data-jd-alojado><a class="jd-btn jd-btn-oliva jd-btn-grande" href="${esc(formularioAlojado)}"${NUEVA}>${esc(P.ctaBoton)}</a></p>
<div class="jd-form-exito" hidden>
<p class="jd-exito-titulo" role="status"></p>
<p class="jd-exito-p">${esc(E.despuesExito)}</p>
${wa}
</div>
<ul class="jd-minis" aria-hidden="true"></ul>
<p class="jd-firma">Juan Diego <span>Network</span></p>
<p class="jd-firma-lema">${esc(S.firma)}</p>
</div>
</section>`;
  }

  function reproductor() {
    return `<div class="jd-reproductor" role="region" aria-label="${esc(E.reproductor)}" hidden>
<img class="jd-rep-portada" alt="" width="56" height="56">
<div class="jd-rep-info">
<p class="jd-rep-prog"></p>
<p class="jd-rep-titulo"></p>
<div class="jd-rep-linea"><input class="jd-rep-barra" type="range" min="0" max="1000" step="1" value="0" aria-label="${esc(E.avance)}"><span class="jd-rep-tiempo">0:00</span></div>
</div>
<button type="button" class="jd-rep-play" aria-label="${esc(E.pausar)}">${ICONOS.pausa}${ICONOS.play}</button>
<button type="button" class="jd-rep-cerrar" aria-label="${esc(E.cerrar)}">${ICONOS.cerrar}</button>
</div>`;
  }

  return function render() {
    // .jd-lienzo lleva el `container` de las container queries: si lo llevara la raíz, el
    // reproductor (position: fixed, hijo directo de la raíz) quedaría anclado a ella en Safari.
    return `<div id="jdn-dic" class="jd-raiz" lang="es" data-jd-modo="${modo}">
<div class="jd-lienzo">
<svg class="jd-hilo" aria-hidden="true"><path class="jd-hilo-guia"/><path class="jd-hilo-halo"/><path class="jd-hilo-trazo"/><circle class="jd-hilo-punta" r="5" cx="-20" cy="-20"/></svg>
${hero()}
${hoy()}
${ruta()}
${contenido.bloques.map(estacion).join("\n")}
${empezar()}
${compartir()}
${cta()}
</div>
${reproductor()}
</div>`;
  };
}
