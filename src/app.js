// Comportamiento de la landing de diciembre. Una sola IIFE, sin variables globales y sin tocar
// nada fuera de #jdn-dic (plan D2). El build sustituye el objeto JD por los datos reales y la
// lógica de src/lib/hoy.mjs. Todo el contenido ya está en el HTML: esto solo lo mejora.
(() => {
  const JD = /* @jd:inyectar */ {
    datos: null,
    config: null,
    textos: null,
    iconos: null,
    hoy: null,
  };
  if (!JD.datos) return;

  const { datos: DATOS, config: CONFIG, textos: T, iconos: ICONOS, hoy: HOY } = JD;
  const DIAS_SEMANA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const MESES = [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
  ];
  const UTM = "utm_source=diciembre&utm_medium=landing&utm_campaign=diciembre2026";

  const esc = (s) =>
    String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // Los prefijos largos de las URL se comprimen en el build (~1 … ~4) para que el embed pese menos.
  const expandir = (s) => {
    let r = s;
    for (let i = 0; i < DATOS.x.length; i++) r = r.split(`~${i + 1}`).join(DATOS.x[i]);
    return r;
  };

  // Misma regla que scripts/build.mjs para deducir el enlace del episodio desde su título.
  const slug = (t) =>
    t
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const episodio = (i) => {
    if (i == null || i < 0) return null;
    const e = DATOS.e[i];
    const enlace = e[4] === 0 ? `${expandir(DATOS.b[e[0]])}/episode/${slug(e[1])}` : expandir(e[4]);
    return { i, pid: e[0], titulo: e[1], duracion: e[2], mp3: expandir(e[3]), enlace };
  };

  const DIAS = DATOS.d.map((d) => ({
    fecha: d[0],
    celebracion: d[1],
    titular: d[2],
    principal: episodio(d[3]),
    enIngles: episodio(d[4]),
    masEnIngles: d[5].map(episodio),
    tambienHoy: d[6].map(episodio),
    noche: episodio(d[7]),
  }));

  const url = (u) => {
    if (CONFIG.modo !== "pagina" || !/^https:\/\/juandiegonetwork\.com\//.test(u)) return u;
    if (u.indexOf("utm_") >= 0) return u;
    return u + (u.indexOf("?") >= 0 ? "&" : "?") + UTM;
  };

  const minutos = (dur) => {
    const partes = String(dur || "").split(":");
    if (partes.length < 2) return "";
    const total = partes.length === 3 ? +partes[0] * 60 + +partes[1] : +partes[0];
    return `${Math.max(1, total)} min`;
  };

  const reloj = (seg) => {
    if (!Number.isFinite(seg) || seg < 0) return "0:00";
    const m = Math.floor(seg / 60);
    const s = Math.floor(seg % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const medir = (evento, params) => {
    try {
      if (typeof window.gtag === "function") window.gtag("event", evento, params);
    } catch (_e) {
      // La medición nunca debe romper la página.
    }
  };

  const movimientoReducido = () =>
    !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  function iniciar(raiz) {
    raiz.setAttribute("data-jd-init", "1");
    // El constructor de Beamly (GrapesJS) reescribe el CSS de cualquier <style> del bloque y pierde
    // toda declaración abreviada que use var() (fondos, bordes, contornos). El script sí lo conserva
    // intacto, así que en el embed la hoja de estilos viaja aquí dentro y se inyecta al arrancar.
    if (JD.config.css && !raiz.querySelector("style[data-jd-css]")) {
      const hoja = document.createElement("style");
      hoja.setAttribute("data-jd-css", "");
      hoja.textContent = JD.config.css;
      raiz.insertBefore(hoja, raiz.firstChild);
    }
    raiz.setAttribute("data-jd-css", "1");
    // Única regla que sale del bloque, y solo si la configuración lo pide: oculta los dos botones
    // flotantes del sitio en esta página. Vive dentro de la raíz, así que se va con ella.
    if (JD.config.sinFlotantes && !raiz.querySelector("style[data-jd-sitio]")) {
      const sitio = document.createElement("style");
      sitio.setAttribute("data-jd-sitio", "");
      sitio.textContent = "app-voice-message-button,app-scroll-to-top{display:none!important}";
      raiz.appendChild(sitio);
    }
    // Beamly vacía los <button> que traen elementos dentro: el contenido llega en data-jd-b.
    for (const b of raiz.querySelectorAll("button[data-jd-b]")) {
      if (!b.firstChild)
        b.innerHTML = decodeURIComponent(b.getAttribute("data-jd-b")).replace(
          "~f~",
          JD.iconos.flecha || "",
        );
      b.removeAttribute("data-jd-b");
    }
    // Beamly también quita los alt vacíos; sin ellos un lector de pantalla leería la URL.
    for (const i of raiz.querySelectorAll("img:not([alt])")) i.setAttribute("alt", "");
    // El orden de entrada de cada tarjeta va como dato y no como style="": Beamly convierte los
    // estilos en línea en reglas con id propio.
    for (const el of raiz.querySelectorAll("[data-jd-i]"))
      el.style.setProperty("--jd-i", el.getAttribute("data-jd-i"));
    const limpiezas = [];
    const escuchar = (el, tipo, fn, opciones) => {
      el.addEventListener(tipo, fn, opciones);
      limpiezas.push(() => el.removeEventListener(tipo, fn, opciones));
    };
    const $ = (sel, base) => (base || raiz).querySelector(sel);
    const $$ = (sel, base) => Array.prototype.slice.call((base || raiz).querySelectorAll(sel));

    // Datos de cada podcast: se leen de su tarjeta (ya está en el HTML) para no repetirlos.
    const fichas = {};
    const podcast = (id) => {
      if (fichas[id]) return fichas[id];
      const t = $(`.jd-tarjeta[data-jd-id="${id}"]`);
      const texto = (sel) => (t && $(sel, t) ? $(sel, t).textContent : "");
      const attr = (sel, a) => (t && $(sel, t) ? $(sel, t).getAttribute(a) || "" : "");
      const img = $(`.jd-cinta-1 [data-jd-id="${id}"] img`);
      const extra = DATOS.p[id] || [];
      const titulo = texto(".jd-tarjeta-titulo");
      fichas[id] = {
        id,
        corto: extra[0] || titulo,
        adelantoTitulo: extra[1] || "",
        titulo,
        enlace: attr(".jd-btn-oro", "href"),
        adelantoMp3: attr("[data-jd-play]", "href"),
        portada: img ? img.getAttribute("src") : attr("img", "src"),
        idioma: t && t.getAttribute("lang") === "en" ? "en" : "es",
      };
      return fichas[id];
    };
    const quieto = movimientoReducido();
    let enIframe = false;
    try {
      enIframe = window.self !== window.top;
    } catch (_e) {
      enIframe = true;
    }

    raiz.classList.add("jd-js");
    if (enIframe) raiz.setAttribute("data-jd-iframe", "");

    // Se recalcula al volver a la pestaña: quien la deja abierta de un día para otro ve lo de hoy.
    const calcularFecha = () => {
      let f = raiz.getAttribute("data-jd-hoy");
      try {
        const q = new URLSearchParams(window.location.search).get("jd_hoy");
        if (q) f = q;
      } catch (_e) {
        // Sin URLSearchParams se usa la fecha real.
      }
      return f && /^\d{4}-\d{2}-\d{2}$/.test(f) ? f : HOY.fechaLocalISO(new Date());
    };
    let fecha = calcularFecha();

    // Ancho completo aunque el contenedor de Beamly sea angosto, sin scroll horizontal.
    function ajustarAncho() {
      if (raiz.getAttribute("data-jd-modo") !== "embed" || enIframe) return;
      const ancho = document.documentElement.clientWidth;
      raiz.style.width = `${ancho}px`;
      raiz.style.maxWidth = `${ancho}px`;
      raiz.style.marginLeft = "0px";
      raiz.style.marginRight = "0px";
      const izquierda = raiz.getBoundingClientRect().left;
      raiz.style.marginLeft = `${-izquierda}px`;
    }
    ajustarAncho();

    // Fuentes: el sitio ya carga Alegreya y Montserrat. Solo si falta alguna se pide a Google
    // Fonts, sin bloquear el render y una sola vez. No basta document.fonts.check: devuelve true
    // cuando la familia no está declarada en ninguna @font-face.
    if (CONFIG.fuentes && document.fonts && !document.querySelector("link[data-jd-fuentes]")) {
      const caras = [];
      document.fonts.forEach((c) => {
        caras.push([c.family.replace(/["']/g, ""), c.style, c.weight]);
      });
      const hay = (familia, estilo, peso) =>
        caras.some(([f, e, p]) => {
          const [min, max] = String(p).split(" ").map(Number);
          return f === familia && e === estilo && peso >= min && peso <= (max || min);
        });
      if (
        !(
          hay("Alegreya", "normal", 400) &&
          hay("Alegreya", "normal", 700) &&
          hay("Alegreya", "italic", 400) &&
          hay("Montserrat", "normal", 400) &&
          hay("Montserrat", "normal", 700)
        )
      ) {
        const l = document.createElement("link");
        l.rel = "stylesheet";
        l.href = CONFIG.fuentes;
        l.setAttribute("data-jd-fuentes", "");
        document.head.appendChild(l);
      }
    }

    // Portadas: si el proxy de Beamly falla, 1) el mismo proxy con ?w=296, la variante que usa el
    // propio sitio y que suele estar en caché (o la copia local de Vercel si hay config.v), y
    // 2) solo entonces el original de Captivate, que pesa mucho más.
    const original = (src) => {
      const i = src.indexOf("/fetch/");
      return i < 0 ? "" : decodeURIComponent(src.slice(i + 7).split("?")[0]);
    };
    const idPortada = {};
    $$(".jd-cinta-1 [data-jd-id] img").forEach((img) => {
      idPortada[original(img.getAttribute("src") || "")] =
        img.parentNode.getAttribute("data-jd-id");
    });
    const respaldo = (img) => {
      const src = img.getAttribute("src") || "";
      const orig = img.getAttribute("data-jd-o") || original(src);
      const paso = +img.getAttribute("data-jd-r");
      if (!orig || paso > 1) return;
      img.setAttribute("data-jd-o", orig);
      img.setAttribute("data-jd-r", paso + 1);
      img.removeAttribute("srcset");
      const local = CONFIG.v && idPortada[orig];
      img.src = paso
        ? orig
        : local
          ? `${CONFIG.v}/assets/covers/${local}.webp`
          : `${src.split("?")[0]}?w=296`;
    };
    escuchar(
      raiz,
      "error",
      (ev) => {
        if (ev.target && ev.target.tagName === "IMG") respaldo(ev.target);
      },
      true,
    );
    $$("img").forEach((img) => {
      if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) respaldo(img);
    });

    // HOY TOCA
    const portadaImg = (p, clase, lado) =>
      `<img class="${clase}" src="${esc(p.portada)}" alt="" width="${lado}" height="${lado}" loading="lazy" decoding="async">`;
    const lang = (p) => (p.idioma === "en" ? ' lang="en"' : "");

    function fila(ep) {
      const p = podcast(ep.pid);
      return `<li class="jd-fila"${lang(p)}>${portadaImg(p, "jd-fila-portada", 56)}<div><p class="jd-fila-t"><a href="${esc(url(ep.enlace))}">${esc(p.corto)}</a><span class="jd-fila-ep"> · ${esc(ep.titulo)}</span></p><p class="jd-fila-meta">${minutos(ep.duracion)}</p></div><button type="button" class="jd-play" data-jd-ep="${ep.i}" aria-label="${esc(T.reproducir)}: ${esc(ep.titulo)}"></button></li>`;
    }

    function filaPodcast(p) {
      return `<li class="jd-fila">${portadaImg(p, "jd-fila-portada", 56)}<div><p class="jd-fila-t"><a href="${esc(url(p.enlace))}">${esc(p.corto)}</a></p><p class="jd-fila-meta">${esc(p.adelantoTitulo)}</p></div><button type="button" class="jd-play" data-jd-play="${p.id}" data-jd-mp3="${esc(p.adelantoMp3)}" data-jd-titulo="${esc(p.adelantoTitulo)}" aria-label="${esc(T.reproducir)}: ${esc(p.adelantoTitulo)}"></button></li>`;
    }

    function semanaAdviento(f) {
      if (f < "2026-11-29") return 0;
      if (f <= "2026-12-05") return 1;
      if (f <= "2026-12-12") return 2;
      if (f <= "2026-12-19") return 3;
      if (f <= "2026-12-23") return 4;
      return 5;
    }

    // La tarjeta de un día (hoja de calendario y episodios). La usan «Hoy toca», siempre con lo de
    // hoy, y el popup del calendario con el día que se tocó.
    function tarjetaDia(f) {
      const estado = HOY.estadoDelDia(DIAS, f);
      const [a, m, d] = f.split("-").map(Number);
      const diaSemana = DIAS_SEMANA[new Date(a, m - 1, d).getDay()];
      const hoja = `<div class="jd-hoja" aria-hidden="true"><span class="jd-anilla"></span><span class="jd-anilla"></span><span class="jd-anilla"></span><span class="jd-hoja-dia">${esc(diaSemana)}</span><span class="jd-hoja-num">${d}</span><span class="jd-hoja-mes">${esc(MESES[m - 1])}</span></div><p class="jd-oculto">${esc(diaSemana)} ${d} de ${esc(MESES[m - 1])}</p>`;
      let detalle;
      if (estado.tipo === "despues") {
        const diarios = ["rosario-del-dia", "oraciones-de-la-noche", "salmozzzz"].map(podcast);
        detalle = `<p class="jd-hoy-celebra">${esc(T.feliz)}</p><p class="jd-hoy-nota">${esc(T.felizTexto)}</p><div class="jd-hoy-grupo"><ul class="jd-filas">${diarios.map(filaPodcast).join("")}</ul></div>`;
      } else {
        const dia = estado.tipo === "dia" ? estado.dia : DIAS[0];
        let celebra;
        if (estado.tipo === "antes") {
          const faltan = Math.round((new Date(2026, 10, 29) - new Date(a, m - 1, d)) / 86400000);
          celebra = faltan === 1 ? T.hoyAntesUno : T.hoyAntes.replace("{n}", String(faltan));
        } else if (dia.celebracion) {
          celebra = dia.titular ? `${dia.celebracion} · ${dia.titular}` : dia.celebracion;
        } else {
          celebra = T.semanasAdviento[Math.min(semanaAdviento(f), 4) - 1] || "";
        }
        const ep = dia.principal;
        const p = podcast(ep.pid);
        const ingles = [dia.enIngles].concat(dia.masEnIngles).filter(Boolean);
        const inglesHtml = ingles.length
          ? `<p class="jd-ingles" lang="en"><span class="jd-en">EN</span>${ingles
              .map(
                (e) =>
                  `<a href="${esc(url(e.enlace))}">${esc(e.pid === "advent-english" ? T.hoyEnIngles : podcast(e.pid).corto)}: ${esc(e.titulo)}</a>`,
              )
              .join('<span aria-hidden="true"> · </span>')}</p>`
          : "";
        const grupo = (titulo, lista, icono) =>
          lista.length
            ? `<div class="jd-hoy-grupo"><p class="jd-rotulo jd-hoy-grupo-t">${icono || ""}${esc(titulo)}</p><ul class="jd-filas">${lista.map(fila).join("")}</ul></div>`
            : "";
        detalle = `<p class="jd-hoy-celebra">${esc(celebra)}</p><div class="jd-hoy-principal">${portadaImg(p, "jd-hoy-portada", 120)}<div class="jd-hoy-textos"><p class="jd-hoy-prog">${esc(p.titulo)}</p><h3 class="jd-hoy-titulo"><a href="${esc(url(ep.enlace))}">${esc(ep.titulo)}</a></h3></div><p class="jd-hoy-meta">${minutos(ep.duracion)}</p><button type="button" class="jd-play jd-play-grande" data-jd-ep="${ep.i}" aria-label="${esc(T.reproducir)}: ${esc(ep.titulo)}"></button></div>${inglesHtml}${grupo(T.tambienHoy, dia.tambienHoy.filter(Boolean))}${grupo(T.paraLaNoche, dia.noche ? [dia.noche] : [], ICONOS.luna)}`;
      }
      return { tipo: estado.tipo, html: `${hoja}<div class="jd-hoy-detalle">${detalle}</div>` };
    }

    function renderHoy() {
      const cuerpo = $(".jd-hoy-cuerpo");
      if (!cuerpo) return;
      const t = tarjetaDia(fecha);
      const tarde = $(".jd-hoy-tarde");
      const mandar = $('.jd-hoy-pie [data-jd-ir="cta"]');
      if (tarde) tarde.hidden = !(t.tipo === "dia" && fecha > "2026-11-30");
      if (mandar) mandar.hidden = t.tipo === "despues";
      cuerpo.innerHTML = t.html;
    }

    // Corona de Adviento según la fecha.
    function marcarFecha() {
      const semana = semanaAdviento(fecha);
      $$("[data-jd-vela]").forEach((v) => {
        v.classList.toggle("jd-encendida", +v.getAttribute("data-jd-vela") <= semana);
      });
    }

    // CALENDARIO DE ADVIENTO. Las 27 ventanas se arman aquí con los datos del calendario que ya
    // viajan en el script: no van en el HTML (pesan menos y Beamly no las toca). Los rótulos salen
    // de la lista de hitos del HTML, que es lo que se ve sin JS.
    const VELA =
      '<path d="M9.5 10.5h5V20h-5z"/><path class="jd-v-relleno" d="M12 3.5c1.7 2 1.7 3.8 0 5.2-1.7-1.4-1.7-3.2 0-5.2Z"/>';
    const FAROL = '<path d="M8.5 7.5h7L14 18h-4zM9.5 5.5h5M10.5 20h3M12 3.5v2"/>';
    const ICO_DIA = {
      domingo: VELA,
      gaudete: VELA,
      sjd: '<path d="M12 4v16M7.5 9h9"/>',
      gpe: '<circle cx="12" cy="9.5" r="4.5"/><path d="M12 7.3c1.6.7 1.6 2.9-.3 3.3-1.4-.2-1.6-1.8-.6-2.5M12 14v6.5l-3-2"/>',
      posada: FAROL,
      nochebuena: FAROL,
      navidad:
        '<path class="jd-v-relleno" d="M12 2l1.2 7.3 6.8 1.7-6.8 1.6L12 22l-1.2-9.4L4 11l6.8-1.7z"/>',
    };
    const ruta = $(".jd-ruta");
    const listaRuta = $(".jd-ruta-lista");
    let cal = null;
    if (ruta && listaRuta) {
      const hito = (id, sel) => {
        const li = $(`[data-jd-hito="${id}"]`, listaRuta);
        return li && $(sel, li) ? esc($(sel, li).textContent) : "";
      };
      let html = "";
      let k = 0;
      const ventanas = (n) => {
        for (const fin = k + n; k < fin && k < DIAS.length; k++) {
          const f = DIAS[k].fecha;
          const [a, m, d] = f.split("-").map(Number);
          const sem = DIAS_SEMANA[new Date(a, m - 1, d).getDay()];
          const fiesta = HOY.fiestaDelDia(f);
          html += `<button type="button" class="jd-v${k === 0 || k === 13 ? " jd-cal-ini" : ""}" data-jd-dia="${f}"${fiesta ? ` data-jd-fiesta="${fiesta}"` : ""} data-jd-l="${esc(sem.charAt(0).toUpperCase() + sem.slice(1))} ${d} de ${MESES[m - 1]}" aria-pressed="false"><span class="jd-v-et">${esc(T.calHoy)}</span><span class="jd-v-sem">${esc(sem.slice(0, 3))}</span><span class="jd-v-num">${d}</span>${fiesta ? `<svg class="jd-v-ico" viewBox="0 0 24 24" aria-hidden="true">${ICO_DIA[fiesta]}</svg>` : '<span class="jd-v-ico"></span>'}</button>`;
        }
      };
      HOY.BANDAS_CAL.forEach(([id, n], i) => {
        const cuando = hito(id, ".jd-nodo-fecha");
        const celebra = hito(id, ".jd-nodo-celebra");
        html += `<p class="jd-cal-banda${i > 1 ? " jd-cal-b2" : ""}${i === 2 ? " jd-cal-ini" : ""}${id === "guadalupe" ? " jd-cal-gpe" : ""}" data-jd-n="${n}">${cuando ? `<span class="jd-cal-fecha">${cuando}</span>` : ""}${celebra ? `<span class="jd-cal-celebra">${celebra}</span>` : ""}</p>`;
        if (i === 1) ventanas(13);
        if (i === 4) ventanas(14);
      });
      const caja = document.createElement("div");
      caja.className = "jd-cal-caja";
      caja.innerHTML = `<p class="jd-cal-toca">${esc(T.calToca)}</p><div class="jd-cal" role="group" aria-label="${esc(($(".jd-rotulo", ruta) || ruta).textContent)}">${html}</div><p class="jd-cal-desliza" aria-hidden="true">${esc(T.deslizaRuta)} →</p><p class="jd-cal-ley" aria-hidden="true"><span class="jd-ley-pasado">${esc(T.calYaPaso)}</span><span class="jd-ley-hoy">${esc(T.calHoy)}</span><span class="jd-ley-futuro">${esc(T.calPorVenir)}</span></p><p class="jd-cal-siempre"><span class="jd-cal-luna">${ICONOS.luna}</span><span><em>${hito("todos-los-dias", ".jd-nodo-fecha")} · ${hito("todos-los-dias", ".jd-nodo-celebra")}:</em> ${hito("todos-los-dias", ".jd-nodo-escucha")}</span></p>`;
      listaRuta.parentNode.insertBefore(caja, listaRuta);
      cal = $(".jd-cal", caja);
      // El tramo que cubre cada rótulo solo importa en la rejilla (en móvil van en fila sobre el carril).
      $$("[data-jd-n]", cal).forEach((b) => {
        b.style.gridColumnEnd = `span ${b.getAttribute("data-jd-n")}`;
      });
      ruta.classList.add("jd-cal-listo");
    }

    // Estado de cada ventana: pasada, hoy o por venir. La de su popup abierto lleva aria-pressed.
    // Con Tab se entra por la de hoy; las flechas mueven entre ventanas.
    function marcarCal() {
      if (!cal) return;
      const todas = $$("[data-jd-dia]", cal);
      const fechas = todas.map((b) => b.getAttribute("data-jd-dia"));
      const foco =
        fechas.indexOf(fecha) >= 0
          ? fecha
          : fecha < fechas[0]
            ? fechas[0]
            : fechas[fechas.length - 1];
      const textos = { pasado: T.calYaPaso, hoy: T.calHoy, futuro: T.calPorVenir };
      todas.forEach((b, i) => {
        const e = HOY.estadoVentana(fechas[i], fecha);
        b.classList.toggle("jd-v-pasado", e === "pasado");
        b.classList.toggle("jd-v-hoy", e === "hoy");
        b.setAttribute("aria-pressed", String(fechas[i] === elegido));
        b.setAttribute("aria-label", `${b.getAttribute("data-jd-l")} (${textos[e].toLowerCase()})`);
        if (e === "hoy") b.setAttribute("aria-current", "date");
        else b.removeAttribute("aria-current");
        b.tabIndex = fechas[i] === foco ? 0 : -1;
      });
    }

    // Carril de móvil: al cargar queda centrado en la ventana de hoy.
    function centrarCal() {
      if (!cal || cal.scrollWidth <= cal.clientWidth + 1) return;
      const v = $('[data-jd-dia][tabindex="0"]', cal);
      if (!v) return;
      const rc = cal.getBoundingClientRect();
      const rv = v.getBoundingClientRect();
      cal.scrollLeft += rv.left + rv.width / 2 - (rc.left + rc.width / 2);
    }

    // POPUP del día elegido: la misma tarjeta que «Hoy toca». Va fuera de .jd-lienzo, como el
    // reproductor: dentro, el `container` de .jd-lienzo anclaría ahí su position: fixed. El propio
    // fondo del popup es el contenedor de las container queries de la tarjeta.
    let elegido = null;
    let abridor = null;
    let overflowPrevio = null;
    const modal = document.createElement("div");
    modal.className = "jd-modal";
    modal.hidden = true;
    modal.innerHTML = `<div class="jd-hoy-tarjeta jd-modal-panel" role="dialog" aria-modal="true" aria-labelledby="jd-modal-t" tabindex="-1"><button type="button" class="jd-modal-x" aria-label="${esc(T.cerrarPopup)}">${$(".jd-rep-cerrar")?.innerHTML || ""}</button><h2 class="jd-h2 jd-modal-t" id="jd-modal-t" tabindex="-1"></h2><div class="jd-hoy-cuerpo"></div><div class="jd-hoy-pie"><button type="button" class="jd-btn jd-btn-linea jd-btn-chico jd-volver"><svg class="jd-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V1L7 6l5 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8Z"/></svg><span>${esc(T.volverHoy)}</span></button></div></div>`;
    raiz.insertBefore(modal, $(".jd-reproductor"));
    const panel = $(".jd-modal-panel", modal);

    function abrirDia(f, boton) {
      const [, m, d] = f.split("-").map(Number);
      elegido = f;
      abridor = boton;
      $(".jd-modal-t", modal).textContent = T.loDel.replace("{fecha}", `${d} de ${MESES[m - 1]}`);
      $(".jd-hoy-cuerpo", modal).innerHTML = tarjetaDia(f).html;
      enlacesIframe();
      marcarCal();
      if (modal.hidden) {
        // Única regla que sale del bloque además de la de los flotantes: el fondo no se desplaza.
        overflowPrevio = document.documentElement.style.overflow;
        document.documentElement.style.overflow = "hidden";
        raiz.classList.add("jd-con-modal");
        modal.hidden = false;
        void modal.offsetWidth;
        modal.classList.add("jd-abierto");
      }
      panel.scrollTop = 0;
      $(".jd-modal-t", modal).focus({ preventScroll: true });
      medir("jd_dia", { fecha: f });
    }

    function cerrarDia() {
      if (modal.hidden) return;
      modal.classList.remove("jd-abierto");
      modal.hidden = true;
      raiz.classList.remove("jd-con-modal");
      document.documentElement.style.overflow = overflowPrevio || "";
      elegido = null;
      marcarCal();
      if (abridor?.isConnected) {
        $$("[data-jd-dia]", cal).forEach((b) => {
          b.tabIndex = b === abridor ? 0 : -1;
        });
        abridor.focus({ preventScroll: true });
      }
    }
    limpiezas.push(cerrarDia);

    renderHoy();
    marcarFecha();
    marcarCal();
    centrarCal();

    // Enlaces dentro de un iframe salen a la ventana principal.
    function enlacesIframe() {
      if (!enIframe) return;
      $$("a[href]").forEach((a) => {
        if (!a.getAttribute("target")) a.setAttribute("target", "_top");
      });
    }
    enlacesIframe();

    // Segunda cinta del hero y miniaturas del cierre: se clonan de la primera cinta.
    const porId = {};
    $$(".jd-cinta-1 .jd-cinta-item").forEach((li) => {
      porId[li.getAttribute("data-jd-id")] = li;
    });
    const segunda = $(".jd-cinta-2 .jd-pista");
    if (segunda && !segunda.children.length) {
      (segunda.getAttribute("data-jd-orden") || "").split(" ").forEach((id) => {
        if (porId[id]) segunda.appendChild(porId[id].cloneNode(true));
      });
    }
    const minis = $(".jd-minis");
    if (minis && !minis.children.length) {
      Object.keys(porId).forEach((id) => {
        const img = $("img", porId[id]);
        if (!img) return;
        const li = document.createElement("li");
        const copia = img.cloneNode(true);
        copia.className = "jd-mini";
        copia.setAttribute("loading", "lazy");
        li.appendChild(copia);
        minis.appendChild(li);
      });
    }

    // Cintas del hero: se duplica el contenido para que el bucle no tenga costura.
    if (!quieto) {
      $$(".jd-pista").forEach((pista) => {
        if (pista.classList.contains("jd-duplicada")) return;
        const copia = document.createDocumentFragment();
        Array.prototype.forEach.call(pista.children, (li) => {
          copia.appendChild(li.cloneNode(true));
        });
        pista.appendChild(copia);
        pista.classList.add("jd-duplicada");
      });
    }

    // REPRODUCTOR único
    const rep = $(".jd-reproductor");
    // Plan B (Vercel dentro de un iframe en Beamly): el iframe es tan alto como la página, así que
    // «fixed» quedaría al final. La página madre avisa dónde termina la parte visible del iframe.
    if (enIframe)
      escuchar(window, "message", (e) => {
        const fin = e.data && e.source === window.parent && e.data.tipo === "jdn-dic-vista";
        if (fin)
          raiz.style.setProperty(
            "--jd-vista",
            `${Math.max(90, Math.min(+e.data.fin || 0, raiz.offsetHeight))}px`,
          );
      });
    let audio = null;
    let sonando = null;
    let origen = null;

    function estadoRep(pausado) {
      if (!rep) return;
      rep.classList.toggle("jd-en-pausa", pausado);
      const b = $(".jd-rep-play", rep);
      if (b) b.setAttribute("aria-label", pausado ? T.reproducir : T.pausar);
    }

    function crearAudio() {
      audio = new Audio();
      audio.preload = "none";
      const barra = $(".jd-rep-barra", rep);
      const tiempo = $(".jd-rep-tiempo", rep);
      escuchar(audio, "timeupdate", () => {
        const dur = audio.duration;
        const avance = Number.isFinite(dur) && dur > 0 ? audio.currentTime / dur : 0;
        if (barra) {
          barra.value = String(Math.round(avance * 1000));
          barra.style.setProperty("--jd-avance", `${(avance * 100).toFixed(1)}%`);
        }
        if (tiempo)
          tiempo.textContent = `${reloj(audio.currentTime)}${Number.isFinite(dur) ? ` / ${reloj(dur)}` : ""}`;
      });
      escuchar(audio, "play", () => estadoRep(false));
      escuchar(audio, "pause", () => estadoRep(true));
      escuchar(audio, "ended", () => estadoRep(true));
      if (barra)
        escuchar(barra, "input", () => {
          if (Number.isFinite(audio.duration))
            audio.currentTime = (+barra.value / 1000) * audio.duration;
        });
    }

    function reproducir(info, boton) {
      if (!rep || !info.mp3) return false;
      if (!audio) crearAudio();
      if (sonando === info.mp3) {
        if (audio.paused) audio.play().catch(() => {});
        else audio.pause();
        return true;
      }
      sonando = info.mp3;
      origen = boton || null;
      const p = podcast(info.pid);
      const img = $(".jd-rep-portada", rep);
      if (img && p.portada) {
        img.removeAttribute("data-jd-r");
        img.removeAttribute("data-jd-o");
        img.src = p.portada;
      }
      $(".jd-rep-prog", rep).textContent = p.corto;
      $(".jd-rep-titulo", rep).textContent = info.titulo;
      const barra = $(".jd-rep-barra", rep);
      if (barra) {
        barra.value = "0";
        barra.style.setProperty("--jd-avance", "0%");
      }
      $(".jd-rep-tiempo", rep).textContent = "0:00";
      rep.hidden = false;
      audio.src = info.mp3;
      estadoRep(false);
      const promesa = audio.play();
      if (promesa?.catch) promesa.catch(() => estadoRep(true));
      medir("jd_play", { podcast: info.pid, episodio: info.titulo });
      return true;
    }

    function cerrarRep() {
      if (audio) {
        audio.pause();
        audio.removeAttribute("src");
        try {
          audio.load();
        } catch (_e) {
          // Algunos navegadores se quejan al vaciar la fuente; no importa.
        }
      }
      sonando = null;
      if (rep) rep.hidden = true;
      if (origen?.isConnected) origen.focus();
    }
    limpiezas.push(() => {
      if (audio) {
        audio.pause();
        audio.removeAttribute("src");
      }
    });

    // Saltos internos: botones con scrollIntoView, nunca href="#…" (el sitio usa <base href="/">).
    function saltar(destino) {
      const meta = $(`[data-jd-destino="${destino}"]`);
      if (!meta) return;
      meta.scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "start" });
      const titulo = $("h2[tabindex]", meta);
      if (titulo) {
        try {
          titulo.focus({ preventScroll: true });
        } catch (_e) {
          // Navegadores sin preventScroll: el foco no es imprescindible.
        }
      }
    }

    // ¿Por dónde empezar? El resultado se arma con piezas clonadas de la tarjeta del podcast.
    function elegir(boton) {
      const caja = $(".jd-resultados");
      if (!caja) return;
      $$(".jd-opcion").forEach((b) => {
        b.setAttribute("aria-pressed", String(b === boton));
      });
      const ids = (boton.getAttribute("data-jd-opcion") || "").split(" ");
      const tarjeta = $(`.jd-tarjeta[data-jd-id="${ids[0]}"]`);
      if (!tarjeta) return;
      const clon = (sel, base) => {
        const el = $(sel, base || tarjeta);
        return el ? el.cloneNode(true) : document.createElement("span");
      };
      const panel = document.createElement("div");
      panel.className = "jd-resultado";
      const rotulo = document.createElement("p");
      rotulo.className = "jd-rotulo";
      rotulo.textContent = T.escucha;
      const cuerpo = document.createElement("div");
      if (tarjeta.getAttribute("lang")) cuerpo.setAttribute("lang", tarjeta.getAttribute("lang"));
      const img = clon(".jd-portada-img");
      img.className = "jd-resultado-img";
      img.removeAttribute("loading");
      if (img.hasAttribute("sizes")) img.setAttribute("sizes", "240px");
      const titulo = clon(".jd-tarjeta-titulo");
      titulo.className = "jd-resultado-titulo";
      cuerpo.append(img, titulo, clon(".jd-frase"));
      panel.append(rotulo, cuerpo, clon(".jd-botones"));
      const otra = ids[1] && $(`.jd-tarjeta[data-jd-id="${ids[1]}"]`);
      if (otra) {
        const fila = document.createElement("p");
        fila.className = "jd-resultado-otro";
        if (otra.getAttribute("lang")) fila.setAttribute("lang", otra.getAttribute("lang"));
        const etiqueta = document.createElement("span");
        etiqueta.setAttribute("lang", "es");
        etiqueta.textContent = `${T.tambien}:`;
        const mini = clon(".jd-portada-img", otra);
        mini.className = "jd-mini";
        mini.removeAttribute("srcset");
        const enlace = clon(".jd-botones .jd-btn-oro", otra);
        enlace.className = "jd-enlace";
        enlace.textContent = $(".jd-tarjeta-titulo", otra).textContent;
        fila.append(etiqueta, mini, enlace);
        panel.appendChild(fila);
      }
      caja.replaceChildren(panel);
      enlacesIframe();
    }

    // Un solo listener delegado en la raíz para todos los clics.
    escuchar(raiz, "click", (ev) => {
      const t = ev.target instanceof Element ? ev.target : null;
      if (!t) return;
      const ir = t.closest("[data-jd-ir]");
      if (ir) {
        ev.preventDefault();
        saltar(ir.getAttribute("data-jd-ir"));
        return;
      }
      const dia = t.closest("[data-jd-dia]");
      if (dia) {
        abrirDia(dia.getAttribute("data-jd-dia"), dia);
        return;
      }
      // Fuera del panel, la X o «Volver a hoy» cierran el popup.
      if (t === modal || t.closest(".jd-modal-x, .jd-volver")) {
        cerrarDia();
        return;
      }
      const ep = t.closest("[data-jd-ep]");
      if (ep) {
        ev.preventDefault();
        const e = episodio(+ep.getAttribute("data-jd-ep"));
        if (e) reproducir({ mp3: e.mp3, titulo: e.titulo, pid: e.pid }, ep);
        return;
      }
      const pl = t.closest("[data-jd-play]");
      if (pl) {
        const pid = pl.getAttribute("data-jd-play");
        const ok = reproducir(
          {
            mp3: pl.getAttribute("data-jd-mp3") || pl.getAttribute("href"),
            titulo: pl.getAttribute("data-jd-titulo") || podcast(pid).adelantoTitulo,
            pid,
          },
          pl,
        );
        if (ok) ev.preventDefault();
        return;
      }
      if (t.closest(".jd-rep-play")) {
        if (audio) {
          if (audio.paused) audio.play().catch(() => {});
          else audio.pause();
        }
        return;
      }
      if (t.closest(".jd-rep-cerrar")) {
        cerrarRep();
        return;
      }
      const opcion = t.closest(".jd-opcion");
      if (opcion) {
        elegir(opcion);
        return;
      }
      const punto = t.closest("[data-jd-punto]");
      if (punto) {
        const carrusel = punto.parentElement?.previousElementSibling;
        const tarjeta = carrusel?.children[+punto.getAttribute("data-jd-punto")];
        if (tarjeta)
          carrusel.scrollTo({
            left: tarjeta.offsetLeft - carrusel.offsetLeft - 32,
            behavior: quieto ? "auto" : "smooth",
          });
        return;
      }
      const a = t.closest("a[href]");
      const tarjeta = a?.closest("[data-jd-id]");
      if (tarjeta) {
        medir("jd_click_podcast", {
          podcast: tarjeta.getAttribute("data-jd-id"),
          destino: a.classList.contains("jd-acceso") ? a.textContent.toLowerCase() : "principal",
        });
        return;
      }
      const comp = t.closest("[data-jd-compartir]");
      if (comp) medir("jd_compartir", { canal: comp.getAttribute("data-jd-compartir") });
    });

    // Teclado: en el popup, Escape cierra y Tab no sale de él; en el calendario, flechas izquierda
    // y derecha entre ventanas, Inicio y Fin.
    // En el documento y no en la raíz: un clic en un hueco del popup deja el foco en <body>.
    escuchar(document, "keydown", (ev) => {
      if (!modal.hidden) {
        if (ev.key === "Escape") cerrarDia();
        if (ev.key !== "Tab") return;
        const focos = $$("a[href], button:not([hidden])", panel);
        const i = focos.indexOf(document.activeElement);
        if (ev.shiftKey ? i <= 0 : i === focos.length - 1 || i < 0) {
          ev.preventDefault();
          focos[ev.shiftKey ? focos.length - 1 : 0].focus();
        }
        return;
      }
      const v = ev.target instanceof Element ? ev.target.closest("[data-jd-dia]") : null;
      const paso = { ArrowLeft: -1, ArrowRight: 1, Home: -99, End: 99 }[ev.key];
      if (!v || !paso) return;
      const todas = $$("[data-jd-dia]", cal);
      const s = todas[Math.max(0, Math.min(todas.length - 1, todas.indexOf(v) + paso))];
      ev.preventDefault();
      todas.forEach((b) => {
        b.tabIndex = b === s ? 0 : -1;
      });
      s.focus();
    });

    // Puntos de los carruseles (móvil).
    $$(".jd-carrusel").forEach((carrusel) => {
      const puntos = carrusel.nextElementSibling;
      if (!puntos?.classList.contains("jd-puntos")) return;
      let pendiente = 0;
      escuchar(
        carrusel,
        "scroll",
        () => {
          if (pendiente) return;
          pendiente = requestAnimationFrame(() => {
            pendiente = 0;
            const primera = carrusel.children[0];
            if (!primera) return;
            const paso = primera.getBoundingClientRect().width + 16;
            const maximo = carrusel.scrollWidth - carrusel.clientWidth;
            let i = Math.round(carrusel.scrollLeft / paso);
            if (carrusel.scrollLeft >= maximo - 4) i = carrusel.children.length - 1;
            Array.prototype.forEach.call(puntos.children, (p, k) => {
              p.classList.toggle("jd-punto-activo", k === i);
            });
          });
        },
        { passive: true },
      );
    });

    // Inclinación 3D de la portada al pasar el cursor, con brillo dorado.
    if (!quieto) {
      let tarjetaActiva = null;
      let cuadro = 0;
      let ultimoEvento = null;
      const soltar = () => {
        if (!tarjetaActiva) return;
        const p = $(".jd-portada", tarjetaActiva);
        if (p) {
          p.classList.remove("jd-inclinada");
          p.style.removeProperty("--jd-rx");
          p.style.removeProperty("--jd-ry");
        }
        tarjetaActiva = null;
      };
      escuchar(raiz, "pointermove", (ev) => {
        if (ev.pointerType !== "mouse") return;
        ultimoEvento = ev;
        if (cuadro) return;
        cuadro = requestAnimationFrame(() => {
          cuadro = 0;
          const e = ultimoEvento;
          const t = e.target instanceof Element ? e.target.closest(".jd-tarjeta") : null;
          if (t !== tarjetaActiva) soltar();
          if (!t) return;
          const p = $(".jd-portada", t);
          if (!p) return;
          tarjetaActiva = t;
          const r = p.getBoundingClientRect();
          const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
          const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
          p.classList.add("jd-inclinada");
          p.style.setProperty("--jd-rx", `${((0.5 - y) * 10).toFixed(2)}deg`);
          p.style.setProperty("--jd-ry", `${((x - 0.5) * 12).toFixed(2)}deg`);
          p.style.setProperty("--jd-bx", `${(x * 100).toFixed(1)}%`);
          p.style.setProperty("--jd-by", `${(y * 100).toFixed(1)}%`);
        });
      });
      escuchar(raiz, "pointerleave", soltar);
      limpiezas.push(() => cancelAnimationFrame(cuadro));
    }

    // Entrada escalonada y sol que sube al entrar en vista.
    const revelables = $$(".jd-revelar, .jd-cta");
    if ("IntersectionObserver" in window && !quieto) {
      const io = new IntersectionObserver(
        (entradas) => {
          entradas.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add("jd-visto");
              io.unobserve(en.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
      );
      revelables.forEach((el) => {
        io.observe(el);
      });
      limpiezas.push(() => io.disconnect());
    } else {
      revelables.forEach((el) => {
        el.classList.add("jd-visto");
      });
    }

    // CIELO ESTRELLADO del hero (canvas propio).
    const hero = $(".jd-hero");
    const cielo = (() => {
      const canvas = $(".jd-cielo");
      const ctx = canvas?.getContext ? canvas.getContext("2d") : null;
      if (!ctx || !hero) return null;
      let W = 0;
      let H = 0;
      let estrellas = [];
      let fugaz = null;
      let proximaFugaz = 0;
      let raf = 0;
      let ultimo = 0;
      let mx = 0;
      let my = 0;
      let px = 0;
      let py = 0;
      let activo = false;

      function dimensionar() {
        const r = hero.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = r.width;
        H = r.height;
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const n = Math.min(320, Math.round((W * H) / 4200));
        estrellas = [];
        for (let i = 0; i < n; i++) {
          const azar = Math.random();
          estrellas.push({
            x: Math.random() * W,
            y: Math.random() * H * 0.94,
            r: 0.35 + azar * azar * 1.45,
            a: 0.35 + Math.random() * 0.6,
            v: 0.5 + Math.random() * 1.6,
            f: Math.random() * 6.283,
            oro: Math.random() < 0.4,
            p: 0.25 + Math.random() * 0.75,
            destello: azar > 0.965,
          });
        }
        dibujar(performance.now());
      }

      function dibujar(t) {
        ctx.clearRect(0, 0, W, H);
        for (let pasada = 0; pasada < 2; pasada++) {
          ctx.fillStyle = pasada ? "#F2C43D" : "#FEFFEC";
          ctx.strokeStyle = ctx.fillStyle;
          for (let i = 0; i < estrellas.length; i++) {
            const s = estrellas[i];
            if (s.oro !== !!pasada) continue;
            const brillo = quieto ? 1 : 0.6 + 0.4 * Math.sin(t * 0.001 * s.v + s.f);
            const x = s.x + px * s.p;
            const y = s.y + py * s.p;
            ctx.globalAlpha = s.a * brillo;
            ctx.beginPath();
            ctx.arc(x, y, s.r, 0, 6.283);
            ctx.fill();
            if (s.destello) {
              const l = 5 + s.r * 3 * brillo;
              ctx.lineWidth = 0.7;
              ctx.beginPath();
              ctx.moveTo(x - l, y);
              ctx.lineTo(x + l, y);
              ctx.moveTo(x, y - l);
              ctx.lineTo(x, y + l);
              ctx.stroke();
            }
          }
        }
        if (fugaz) {
          const f = fugaz;
          const cola = 90;
          const g = ctx.createLinearGradient(f.x, f.y, f.x - f.vx * cola, f.y - f.vy * cola);
          g.addColorStop(0, "rgba(255,244,210,0.95)");
          g.addColorStop(1, "rgba(242,196,61,0)");
          ctx.globalAlpha = Math.min(1, (1 - f.vida) * 1.6);
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(f.x, f.y);
          ctx.lineTo(f.x - f.vx * cola, f.y - f.vy * cola);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      function cuadroCielo(t) {
        raf = requestAnimationFrame(cuadroCielo);
        if (t - ultimo < 32) return;
        const dt = ultimo ? Math.min(64, t - ultimo) : 16;
        ultimo = t;
        px += (mx - px) * 0.05;
        py += (my - py) * 0.05;
        if (!fugaz && t > proximaFugaz) {
          const ang = 0.5 + Math.random() * 0.35;
          fugaz = {
            x: W * (0.35 + Math.random() * 0.6),
            y: H * (0.04 + Math.random() * 0.3),
            vx: -Math.cos(ang),
            vy: Math.sin(ang),
            vida: 0,
          };
        }
        if (fugaz) {
          fugaz.x += fugaz.vx * dt * 0.9;
          fugaz.y += fugaz.vy * dt * 0.9;
          fugaz.vida += dt / 1100;
          if (fugaz.vida >= 1) {
            fugaz = null;
            proximaFugaz = t + 5000 + Math.random() * 8000;
          }
        }
        dibujar(t);
      }

      function encender(si) {
        if (quieto || si === activo) return;
        activo = si;
        if (si) {
          ultimo = 0;
          if (!proximaFugaz) proximaFugaz = performance.now() + 2500;
          raf = requestAnimationFrame(cuadroCielo);
        } else cancelAnimationFrame(raf);
      }

      escuchar(hero, "pointermove", (ev) => {
        if (ev.pointerType !== "mouse" || !W) return;
        const r = hero.getBoundingClientRect();
        mx = ((ev.clientX - r.left) / W - 0.5) * -26;
        my = ((ev.clientY - r.top) / H - 0.5) * -16;
      });
      dimensionar();
      hero.classList.add("jd-cielo-vivo");
      limpiezas.push(() => cancelAnimationFrame(raf));
      return { dimensionar, encender };
    })();

    // Pausa del cielo, las cintas y el halo de la constelación fuera de vista o con la pestaña oculta.
    let heroVisible = true;
    const actualizarPausa = () => {
      const ver = heroVisible && !document.hidden;
      if (hero) hero.classList.toggle("jd-fuera", !ver);
      if (cielo) cielo.encender(ver);
    };
    if (hero && "IntersectionObserver" in window) {
      const ioHero = new IntersectionObserver((en) => {
        heroVisible = en[en.length - 1].isIntersecting;
        actualizarPausa();
      });
      ioHero.observe(hero);
      limpiezas.push(() => ioHero.disconnect());
    }
    escuchar(document, "visibilitychange", () => {
      actualizarPausa();
      const nueva = calcularFecha();
      if (!document.hidden && nueva !== fecha) {
        fecha = nueva;
        renderHoy();
        marcarFecha();
        marcarCal();
        centrarCal();
      }
    });
    actualizarPausa();

    // EL HILO DORADO: un trazo continuo del hero al sol que se dibuja con el scroll.
    const hilo = (() => {
      const svg = $(".jd-hilo");
      const trazo = svg && $(".jd-hilo-trazo", svg);
      if (!trazo || typeof trazo.getTotalLength !== "function") return null;
      const guia = $(".jd-hilo-guia", svg);
      const halo = $(".jd-hilo-halo", svg);
      const punta = $(".jd-hilo-punta", svg);
      let largo = 0;
      let muestras = [];
      let medallones = [];
      let actual = 0;
      let objetivo = 0;
      let raf = 0;

      function medirHilo() {
        const base = raiz.getBoundingClientRect();
        const rel = (el) => {
          const r = el.getBoundingClientRect();
          return {
            x: r.left - base.left,
            y: r.top - base.top,
            r: r.right - base.left,
            b: r.bottom - base.top,
            cx: r.left - base.left + r.width / 2,
            cy: r.top - base.top + r.height / 2,
          };
        };
        const necesarios = [".jd-hilo-origen", ".jd-e1", ".jd-riel", ".jd-redes", ".jd-sol"];
        if (necesarios.some((s) => !$(s))) return false;
        // El SVG mide lo mismo que la raíz; se encoge antes de medir para no estirar la página.
        svg.setAttribute("height", "0");
        const W = raiz.clientWidth;
        const H = Math.floor(base.height);
        svg.setAttribute("width", String(W));
        svg.setAttribute("height", String(H));
        svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

        const o = rel($(".jd-hilo-origen"));
        const e1 = rel($(".jd-e1"));
        const riel = rel($(".jd-riel"));
        const xr = riel.x + 1;
        const redes = rel($(".jd-redes"));
        const sol = rel($(".jd-sol"));
        const r2 = (n) => Math.round(n * 10) / 10;
        let x = r2(o.cx);
        let y = r2(o.cy);
        const d = [`M${x} ${y}`];
        const linea = (nx, ny) => {
          x = r2(nx);
          y = r2(ny);
          d.push(`L${x} ${y}`);
        };
        const curva = (nx, ny) => {
          const k = (ny - y) / 2;
          d.push(`C${x} ${r2(y + k)} ${r2(nx)} ${r2(ny - k)} ${r2(nx)} ${r2(ny)}`);
          x = r2(nx);
          y = r2(ny);
        };
        // Baja recto por el margen izquierdo, como en las estaciones: pasa junto a «Hoy toca» y al
        // calendario sin cruzar sus ventanas, y al final se curva hacia el sol del cierre.
        if (Math.abs(xr - x) > 1) curva(xr, e1.y + 40);
        linea(xr, redes.b + 12);
        curva(sol.cx, sol.y - 116);
        linea(sol.cx, sol.b);
        const camino = d.join("");
        trazo.setAttribute("d", camino);
        if (guia) guia.setAttribute("d", camino);
        if (halo) halo.setAttribute("d", camino);
        largo = trazo.getTotalLength();
        // Muestras (largo → y) para saber cuánto dibujar según el scroll; y nunca retrocede.
        muestras = [];
        let maxY = 0;
        const paso = 16;
        for (let l = 0; l <= largo; l += paso) {
          const p = trazo.getPointAtLength(l);
          maxY = Math.max(maxY, p.y);
          muestras.push([l, maxY]);
        }
        muestras.push([largo, Math.max(maxY, trazo.getPointAtLength(largo).y)]);
        const dash = `${largo} ${largo}`;
        trazo.style.strokeDasharray = dash;
        if (halo) halo.style.strokeDasharray = dash;
        medallones = $$(".jd-insignia").map((el) => ({ el, y: rel(el).cy }));
        svg.classList.add("jd-listo");
        return true;
      }

      function largoPara(yObjetivo) {
        let lo = 0;
        let hi = muestras.length - 1;
        if (!muestras.length) return 0;
        if (yObjetivo <= muestras[0][1]) return 0;
        if (yObjetivo >= muestras[hi][1]) return largo;
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1;
          if (muestras[mid][1] <= yObjetivo) lo = mid;
          else hi = mid;
        }
        return muestras[lo][0];
      }

      function pintar(l) {
        const off = String(largo - l);
        trazo.style.strokeDashoffset = off;
        if (halo) halo.style.strokeDashoffset = off;
        const p = trazo.getPointAtLength(Math.max(0, l));
        if (punta) {
          punta.setAttribute("cx", String(p.x));
          punta.setAttribute("cy", String(p.y));
          punta.style.opacity = l >= largo - 1 || l <= 0 ? "0" : "1";
        }
        for (let i = 0; i < medallones.length; i++) {
          const m = medallones[i];
          if (m.y <= p.y + 8) m.el.classList.add("jd-encendida");
        }
      }

      function paso() {
        raf = 0;
        actual += (objetivo - actual) * 0.16;
        if (Math.abs(objetivo - actual) < 0.6) actual = objetivo;
        pintar(actual);
        if (actual !== objetivo) raf = requestAnimationFrame(paso);
      }

      function alScroll() {
        if (!largo) return;
        if (quieto) {
          pintar(largo);
          return;
        }
        const base = raiz.getBoundingClientRect();
        objetivo = largoPara(-base.top + window.innerHeight * 0.62);
        if (!raf) raf = requestAnimationFrame(paso);
      }

      limpiezas.push(() => cancelAnimationFrame(raf));
      return {
        medir: () => {
          if (medirHilo()) {
            if (quieto) actual = objetivo = largo;
            alScroll();
          }
        },
        alScroll,
      };
    })();

    // Amanecer: la luz del alba crece al bajar por «¿Por dónde empezar?». La misma intensidad
    // pinta el arranque de «Compartir» (--jd-amanece), así la unión no tiene costura.
    const alba = $(".jd-alba-luz");
    function amanecer() {
      if (!alba || quieto) return;
      const r = alba.getBoundingClientRect();
      const v = window.innerHeight;
      const avance = Math.min(1, Math.max(0, (v - r.top) / (r.height + v * 0.4)));
      raiz.style.setProperty("--jd-amanece", (0.15 + avance * 0.85).toFixed(3));
    }

    let pendienteScroll = 0;
    escuchar(
      window,
      "scroll",
      () => {
        if (pendienteScroll) return;
        pendienteScroll = requestAnimationFrame(() => {
          pendienteScroll = 0;
          if (hilo) hilo.alScroll();
          amanecer();
        });
      },
      { passive: true },
    );
    limpiezas.push(() => cancelAnimationFrame(pendienteScroll));

    // Rostro en constelación del hero. Solo se pide cuando su columna se muestra (escritorio), así
    // el móvil no la descarga. Viene del repo público por CDN, con un segundo origen de respaldo;
    // si ninguno responde, la columna queda con el cielo y no se anuncia una imagen que no está.
    const figura = raiz.querySelector(".jd-const");
    let figuraPedida = false;
    const cargarFigura = () => {
      if (figuraPedida || !figura || !JD.config.figura) return;
      if (getComputedStyle(figura).display === "none") return;
      figuraPedida = true;
      const origenes = JD.config.figura.slice();
      const img = document.createElement("img");
      img.className = "jd-const-img";
      img.alt = "";
      img.width = 800;
      img.height = 800;
      img.decoding = "async";
      img.onload = () => requestAnimationFrame(() => img.classList.add("jd-lista"));
      img.onerror = () => {
        if (origenes.length) img.src = origenes.shift();
        else {
          img.remove();
          figura.removeAttribute("role");
          figura.removeAttribute("aria-label");
        }
      };
      img.src = origenes.shift();
      figura.appendChild(img);
    };
    cargarFigura();

    // Medidas que dependen del tamaño: ancho, cielo, hilo y alto para el iframe.
    let temporizador = 0;
    let anchoCal = raiz.clientWidth;
    const remedir = () => {
      clearTimeout(temporizador);
      temporizador = setTimeout(() => {
        ajustarAncho();
        cargarFigura();
        if (cielo) cielo.dimensionar();
        if (hilo) hilo.medir();
        if (anchoCal !== raiz.clientWidth) {
          anchoCal = raiz.clientWidth;
          centrarCal();
        }
        amanecer();
        avisarAlto();
      }, 120);
    };
    limpiezas.push(() => clearTimeout(temporizador));
    escuchar(window, "resize", remedir);
    if ("ResizeObserver" in window) {
      let anterior = 0;
      const ro = new ResizeObserver(() => {
        const alto = Math.round(raiz.getBoundingClientRect().height);
        if (alto !== anterior) {
          anterior = alto;
          remedir();
        }
      });
      ro.observe(raiz);
      limpiezas.push(() => ro.disconnect());
    }

    // Versión Vercel dentro de un iframe (plan B de Beamly): avisa su alto a la página madre.
    let altoAvisado = 0;
    function avisarAlto() {
      if (!enIframe) return;
      const alto = Math.ceil(raiz.getBoundingClientRect().height);
      if (alto === altoAvisado) return;
      altoAvisado = alto;
      try {
        window.parent.postMessage({ tipo: "jdn-dic-alto", alto }, "*");
      } catch (_e) {
        // Sin acceso a la página madre no hay nada que hacer.
      }
    }

    const primeraOpcion = $(".jd-opcion");
    if (primeraOpcion) elegir(primeraOpcion);

    if (hilo) hilo.medir();
    amanecer();
    avisarAlto();
    if (document.fonts?.ready) document.fonts.ready.then(remedir, () => {});

    // @jd:correo
    // FORMULARIO (solo existe en el HTML cuando la configuración está completa; sin ella el build
    // quita este bloque y su CSS, marcados con @jd:correo).
    const form = $("[data-jd-form]");
    if (form) {
      form.hidden = false;
      const A = CONFIG.acumbamail;
      const msg = $(".jd-form-msg", form);
      const enviar = $(".jd-enviar", form);
      const exito = $(".jd-form-exito");
      const respaldo = `https://acumbamail.com/newform/web/${encodeURIComponent(A.uuid)}/${encodeURIComponent(A.formId)}/`;
      const textoBoton = enviar ? enviar.textContent : "";
      const aviso = (texto, error, conEnlace) => {
        msg.classList.toggle("jd-error", !!error);
        msg.innerHTML =
          esc(texto) +
          (conEnlace
            ? ` <a href="${esc(respaldo)}" target="_blank" rel="noopener">${esc(T.errorEnlace)}</a>`
            : "");
      };
      const terminar = (texto) => {
        form.hidden = true;
        if (exito) {
          exito.hidden = false;
          const t = $(".jd-exito-titulo", exito);
          t.textContent = texto;
          t.setAttribute("tabindex", "-1");
          t.focus({ preventScroll: true });
        }
      };
      escuchar(form, "submit", (ev) => {
        ev.preventDefault();
        const correo = String(form.elements.correo.value || "").trim();
        if (form.elements.jd_web?.value) {
          terminar(A.dobleOptIn ? T.exitoDobleOptIn : T.exito);
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) {
          aviso(T.errorCorreo, true);
          form.elements.correo.focus();
          return;
        }
        if (!form.elements.consiento.checked) {
          aviso(T.errorConsentimiento, true);
          form.elements.consiento.focus();
          return;
        }
        const cuerpo = new URLSearchParams();
        cuerpo.append(A.emailField || "email_1", correo);
        cuerpo.append("signup_form_id", A.formId);
        cuerpo.append("signup_url", window.location.href);
        const extra = A.extraFields || {};
        Object.keys(extra).forEach((k) => {
          cuerpo.append(k, extra[k]);
        });
        enviar.disabled = true;
        enviar.textContent = T.enviando;
        aviso("", false);
        // Sin respuesta en 12 s se corta y se ofrece la página alojada, igual que ante un error.
        const corte = "AbortController" in window ? new AbortController() : null;
        const plazo = setTimeout(() => corte?.abort(), 12000);
        fetch(
          `https://acumbamail.com/newform/js/subscribe/${encodeURIComponent(A.uuid)}/${encodeURIComponent(A.formId)}/`,
          { method: "POST", body: cuerpo, signal: corte?.signal },
        )
          .then((r) => r.json())
          .then((res) => {
            const estado = res ? Number(res.status) : NaN;
            if (estado === 0) {
              medir("jd_suscripcion", { estado: "suscrito" });
              terminar(A.dobleOptIn ? T.exitoDobleOptIn : T.exito);
            } else if (estado === -2) {
              medir("jd_suscripcion", { estado: "ya_suscrito" });
              terminar(T.yaSuscrito);
            } else throw new Error(`estado ${estado}`);
          })
          .catch(() => {
            medir("jd_suscripcion", { estado: "error" });
            aviso(T.error, true, true);
          })
          .then(() => {
            clearTimeout(plazo);
            enviar.disabled = false;
            enviar.textContent = textoBoton;
          });
      });
    }
    // @jd:fin

    // Autodesmontaje: si la raíz sale del documento (router de Beamly), se para todo.
    const vigia = setInterval(() => {
      if (raiz.isConnected) return;
      clearInterval(vigia);
      for (let i = 0; i < limpiezas.length; i++) {
        try {
          limpiezas[i]();
        } catch (_e) {
          // Seguir limpiando aunque una limpieza falle.
        }
      }
      limpiezas.length = 0;
      arrancar();
    }, 700);
  }

  // Inicio idempotente: el script puede ejecutarse cero, una o dos veces, antes o después del DOM.
  // Si el HTML tarda (hidratación lenta), se sigue buscando hasta 60 s con espera creciente.
  function arrancar() {
    let espera = 250;
    let total = 0;
    let sondeo = 0;
    const probar = () => {
      const r = document.getElementById("jdn-dic");
      if (!r) return false;
      if (!r.hasAttribute("data-jd-init")) iniciar(r);
      return true;
    };
    const otraVez = () => {
      if (probar() || total > 60000) return;
      total += espera;
      sondeo = setTimeout(otraVez, espera);
      espera = Math.min(espera * 1.5, 5000);
    };
    if (probar()) return;
    otraVez();
    if (document.readyState === "loading")
      document.addEventListener(
        "DOMContentLoaded",
        () => {
          if (probar()) clearTimeout(sondeo);
        },
        { once: true },
      );
  }

  arrancar();
})();
