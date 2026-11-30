# Plan: landing «Prepárate este diciembre con JDN»

Issue: [MAT-77](https://linear.app/mateo-evlab/issue/MAT-77) · Proyecto Linear: `diciembre` · Rama: `claude/elegant-pasteur-d51unf`
Fecha: 30 nov 2026. El Adviento empezó ayer (domingo 29 nov), así que la página debe quedar publicable hoy.

## 1. Qué se entrega

Una página que hace que la audiencia de Juan Diego Network quiera escuchar los 13 podcasts de diciembre, y que capture correos para mandar cada día el episodio exacto.

| # | Entregable | Ruta |
|---|---|---|
| 1 | Bloque único para pegar en el widget «Embed Code» de Beamly | `dist/beamly-embed.html` |
| 2 | Sitio estático desplegable en Vercel (misma página, documento completo) | `dist/index.html` + `vercel.json` |
| 3 | Calendario día a día, 29 nov al 25 dic, con episodio exacto y enlace | `src/data/calendario.json` |
| 4 | Tabla de los 27 correos diarios lista para cargar en Acumbamail | `docs/correos-diarios.md` y `.csv` |
| 5 | Diseño en Stitch exportado | `docs/design/` |
| 6 | Guías de publicación: Beamly, Acumbamail, Vercel | `docs/guia-beamly.md`, `docs/guia-acumbamail.md`, `README.md` |
| 7 | Decisiones registradas | `docs/decisions/0001…0004` |

Fuera de alcance, porque necesita cuentas de Mateo: crear lista, formulario y envíos en Acumbamail; pegar y publicar en Beamly; deploy a producción en Vercel.

## 2. Hechos verificados (no volver a investigar)

**Sitio y marca.** juandiegonetwork.com corre sobre Beamly. Tipografías: Alegreya 700 para títulos, Montserrat para texto. Colores del sitio: oliva `#989606` (primario), hover `#8E9205`, crema `#FEFFEC`, crema-lima `#F1F5B3`, texto `#333A43`. Logo: tinta `#232322` y dorado `#F2C43D`. Botones tipo píldora (radio 50px) en Alegreya bold. Voz: cercana, mexicana, con humor ligero («Nos consta», «Un podcast a la vez»). Referencias en `docs/research/`.

No se pudo leer el brand guideline oficial: Google Drive no dio permiso en esta sesión. La marca se tomó del sitio en vivo y del logo. Queda como pendiente para Mateo.

**Podcasts.** Datos crudos en `docs/research/podcasts-fuente.json`: título, feed, portada, enlaces y todos los episodios con su mp3.

- 11 de los 13 tienen página en juandiegonetwork.com (`/podcast/<slug>`), con episodios en `/podcast/<slug>/episode/<slug-episodio>`.
- **«Advent: Following the Path…» y «Las Posadas» no tienen página en el sitio de JDN.** Existen en Captivate (`adventguadalupe.captivate.fm`, `posadas.captivate.fm`) y Apple (ids 1856683058 y 1785559920). No hay enlace de Spotify confirmado para estos dos, ni para «Here Is Told».
- Varios feeds traen episodios promocionales de otros programas (Salmozzzz, Here Is Told, Secretos, novenas). Hay que filtrarlos.
- Los episodios de Adviento (ES y EN) se publicaron en 2025 ligados a la fecha: «Día 13: Día de la Virgen de Guadalupe» salió el 12 dic.

**Beamly.** El widget «Embed Code» acepta HTML, `<style>`, iframes y JavaScript. El JS solo corre en el sitio publicado, no en el editor. La documentación no dice: límite de tamaño, si acepta `<link>`, si el código va aislado o en línea, ni cómo ocultar encabezado o pie en una página.

**Acumbamail.**
- Un formulario clásico expone un endpoint AJAX: `POST https://acumbamail.com/newform/js/subscribe/<uuid-cuenta>/<form_id>/`, cuerpo urlencoded con `email_1`, tres honeypots vacíos, `signup_form_id` y `signup_url`. Responde JSON `status`: 0 suscrito, -2 ya suscrito, 1 parámetros inválidos, -3 faltan parámetros, -1 error. El preflight devolvió `access-control-allow-origin: *`.
- Página alojada del mismo formulario: `https://acumbamail.com/newform/web/<uuid>/<form_id>/`.
- La API con `auth_token` da acceso a toda la cuenta. Nunca va en el navegador.
- No verificado: nombres exactos de los campos del formulario que cree Mateo, ni un envío real. Se prueba cuando exista el formulario.
- Las automatizaciones solo se activan en plan de pago y cada correo consume créditos. Es gasto de la cuenta de JDN, no lo activa este proyecto.

**Stitch.** El MCP responde por HTTP con la variable de entorno `STITCH_API_KEY` (JSON-RPC a `https://stitch.googleapis.com/mcp`, cabecera `X-Goog-Api-Key`). Herramientas útiles: `create_project`, `create_design_system`, `generate_screen_from_text`, `edit_screens`, `list_screens`, `get_screen`, `download_file`. La llave nunca se escribe en archivos.

## 3. Concepto de diseño: «De la noche del Tepeyac al amanecer de Navidad»

La página es una caminata. Empieza de noche, bajo el manto de la Virgen (azul verdoso profundo con estrellas doradas), y va aclarando bloque a bloque hasta terminar en el crema cálido del sitio de JDN, como un amanecer. Un hilo dorado, el camino, baja por toda la página y une las cinco estaciones. Las portadas reales de los podcasts son las protagonistas: sobre fondo oscuro, grandes, con brillo.

Lo que debe provocar: «quiero darle play ya».

**Tokens** (los de marca no se cambian; los de temporada extienden la paleta):

| Token | Valor | Uso |
|---|---|---|
| `--jd-oro` | `#F2C43D` | hilo, estrellas, botón principal sobre oscuro |
| `--jd-tinta` | `#232322` | texto sobre oro y crema |
| `--jd-oliva` | `#989606` | botón y enlaces sobre claro |
| `--jd-crema` | `#FEFFEC` | amanecer final, texto sobre oscuro |
| `--jd-pizarra` | `#333A43` | texto de cuerpo sobre claro |
| `--jd-manto` | `#0B2A33` → `#103B46` | noche inicial |
| `--jd-morado` | `#3B1D5E` | Adviento |
| `--jd-rosa` | `#C8506A` | rosas del Tepeyac, 12 dic |
| `--jd-rojo` | `#B3282D` | Navidad, acentos mínimos |

Tipografía: Alegreya 700 para títulos y Alegreya 400 itálica para las frases; Montserrat 400 y 700 para cuerpo. Son exactamente los pesos que ya carga el sitio (Alegreya 400/700/400 itálica, Montserrat 300/400/700): no usar 600 ni 700 itálica. Escala fluida con `clamp()`. Botones píldora.

**Recorrido de fondos.** Toda la caminata es de noche hasta el bloque 5; el amanecer llega al final.

| Sección | Fondo | Acento | Motivo | Móvil (390) | Escritorio (1440) |
|---|---|---|---|---|---|
| Hero | manto `#0B2A33` con estrellas | oro | estrellas del manto, hilo que nace | H1 arriba, una cinta de portadas abajo | H1 a la izquierda en 7 columnas; dos cintas de portadas inclinadas -3° cruzando el pie del hero |
| Hoy toca | manto, tarjeta crema translúcida con borde oro | oro | fecha grande tipo calendario de hojas | tarjeta a todo el ancho | tarjeta centrada de 960px, fecha a la izquierda y episodios a la derecha |
| Ruta del mes | manto a morado | oro | calendario de Adviento: 27 ventanas en forma de nicho | carril deslizable centrado en hoy, con los rótulos encima | rejilla de 14 columnas en dos filas (29 nov a 11 dic, 12 a 25 dic); al tocar un día, popup con su tarjeta |
| Bloque 1 Adviento | morado `#3B1D5E` | oro | corona de Adviento: 4 velas en SVG, encendidas según la semana | tarjetas apiladas | 2 tarjetas lado a lado |
| Bloque 2 Guadalupe | verde azulado `#103B46` | rosa `#C8506A` | rosas de Castilla en línea fina | carrusel, 1 tarjeta y asoma la siguiente | 4 tarjetas en fila |
| Bloque 3 Peques | terracota cálido `#8A3B1E` | oro | nopales y cerritos en trazo redondeado | tarjetas apiladas | 2 tarjetas grandes, más juguetonas (giro leve) |
| Bloque 4 Navidad | rojo profundo `#7A1A1F` | oro | farolitos de posada y estrella de Belén | tarjetas apiladas | 2 tarjetas lado a lado |
| Bloque 5 Noches | azul marino `#101B4A` | oro pálido | luna creciente y estrellas quietas | carrusel | 3 tarjetas en fila |
| ¿Por dónde empezar? | degradado de marino a rosa de alba `#E8A598` | tinta | el cielo empieza a aclarar | botones apilados | 6 botones en 2 filas, resultado al lado |
| Compartir | rosa de alba (el título siempre sobre rosa, contraste AA) | oliva | el hilo llega al final | centrado | centrado |
| Cierre (sin correo: «Próximamente») | alba a crema | oliva y oro | estrella de Belén sobre el sol naciendo | sol de 240px, 13 miniaturas en dos filas | sol de 360px, 13 miniaturas en una fila |
| Cierre (con correo: formulario) | crema `#FEFFEC` | oliva y oro | sol naciendo | formulario apilado | campo y botón en una línea |

El texto sobre cada fondo debe cumplir contraste AA: crema sobre los fondos oscuros, tinta sobre alba y crema.

Esta sección manda. El prompt de Stitch se escribe a partir de ella y, si el resultado de Stitch se aparta, se corrige en Stitch con `edit_screens` hasta que coincida.

**Secciones, en orden:**

1. **Hero.** H1 «Prepárate este diciembre con JDN», con «diciembre» en Alegreya itálica dorada. Subtítulo y párrafo del brief, textuales. Fondo: cielo estrellado en canvas. Las 13 portadas pasan en cinta continua (marquee CSS): una fila en móvil, dos filas en sentidos opuestos en escritorio. Estas portadas cargan sin `lazy`, a 320px. Botón principal «Empezar por hoy» (baja a la sección 2). Secundario «Ver los 13 podcasts».
2. **Hoy toca.** Tarjeta que sabe qué día es: fecha, qué celebramos y lo de hoy con botón de play. **Tope: 1 episodio principal, hasta 3 «también hoy» y 1 «para la noche».** Nada más. Trae un botón corto «¿Te lo mandamos cada mañana?» que baja al CTA final, y un enlace «¿Llegaste tarde? Empieza por el Día 1». Sin JS muestra un texto fijo de arranque. Después del 25 dic muestra «Feliz Navidad» con los programas de todos los días.
3. **La ruta del mes.** Calendario de Adviento de 27 ventanas, del 29 nov al 25 dic (diseño v2 de Stitch, `docs/design/v2/`). Cada ventana muestra el día de la semana, el número y, si toca, un icono: vela los domingos de Adviento (rosa el 13, Gaudete), cruz el 9 dic (San Juan Diego, con contorno dorado), rosa el 12, farolito del 16 al 24 y estrella el 25. Tres estados: ya pasó (abierta, interior ámbar), hoy (oro) y por venir. Encima de cada tramo, los rótulos con la fecha y «qué celebramos» de la tabla del brief, tal cual; «Todos los días» va como línea de cierre. **Al tocar un día se abre un popup** con la misma tarjeta de «Hoy toca» para ese día («Lo del 3 de diciembre», con el mismo tope); «Hoy toca» se queda siempre en hoy y la página no se mueve. El popup se cierra con la X, tocando fuera, con Escape o con «Volver a hoy», y el foco vuelve a la ventana. Escritorio: rejilla en dos filas (29 nov a 11 dic y 12 a 25 dic). Móvil: carril deslizable centrado en hoy. Se maneja con teclado (flechas, Inicio, Fin, Enter; en el popup, Tab no sale de él). Las ventanas las arma el script; sin JS se ve la tabla de la ruta como lista. Fuera del 29 nov al 25 dic ninguna ventana es «hoy», pero todas se pueden tocar.
4. **Bloques 1 a 5.** Cada bloque: número de estación, título, entrada y sus podcasts como tarjetas en carrusel deslizable (en escritorio se ven todas si son 2 o 3). Tarjeta: portada, frase en itálica, descripción, botón con el texto exacto del brief, y accesos pequeños a Spotify, Apple y web cuando existan. Botón de adelanto «▶ Escucha un adelanto» que reproduce el tráiler o primer episodio en un reproductor único. Los programas en inglés llevan insignia «EN» y `lang="en"`. En el bloque 1 el de inglés va bajo el rótulo «Si el inglés es tu primera lengua».
5. **¿No sabes por dónde empezar?** Seis situaciones del brief como botones; al tocar una aparece el podcast recomendado con su botón. Sin JS es la tabla completa.
6. **Compartir.** «Este diciembre, no camines solo.» Botón de WhatsApp con el mensaje pre-escrito del brief y el enlace de la página. Redes `@juandiegonetwork` y `#DiciembreConJDN`. Mientras el correo no esté configurado, es la última sección con acciones.
7. **Cierre.** Depende de `src/config.json` (D6):
   - **Sin correo configurado (estado actual): aviso «Próximamente».** Estrella de Belén sobre el sol naciendo, antetítulo «Próximamente», título «Un correo diario» y el texto «Cada mañana, el episodio exacto de ese día en tu correo, hasta Navidad. Lo estamos preparando. Mientras tanto, aquí siempre está lo de hoy.» Debajo, las 13 miniaturas y la firma «Juan Diego Network · Un podcast a la vez.». Sin botón (el de WhatsApp está en compartir) y sin campo de correo.
   - **Con el correo configurado: «¿Quieres que sea más fácil?»** Ya en fondo crema. Texto: cada mañana te llega al correo el episodio exacto de ese día, hasta Navidad. Campo de correo, casilla de consentimiento con enlace a privacidad, botón «Quiero mi episodio diario». Al suscribirse: confirmación y botón de WhatsApp otra vez.
   - El build solo incluye el CSS y el JS del estado que toca (bloques `@jd:correo` y `@jd:pronto` de `src/styles.css` y `src/app.js`).

Encabezado y pie propios solo en la versión Vercel. En Beamly ya los pone el sitio.

**Movimiento** (todo se apaga con `prefers-reduced-motion`):
- Estrellas con parpadeo suave y paralaje leve al mover el cursor.
- El hilo dorado se dibuja con el scroll (SVG `stroke-dashoffset`).
- El fondo cambia de noche a amanecer según el avance.
- Portadas con inclinación 3D al pasar el cursor; entrada escalonada al aparecer.
- Nada de librerías: CSS, SVG y canvas propios.

Los textos del brief se usan tal cual, incluidos los títulos de tarjeta (por ejemplo «Las Posadas +Día a día hasta Navidad+ (feat. Caballeros de Colón)», no el título del feed). Se corrige solo la errata «acómpañanos» → «acompáñanos». Los títulos de episodio con erratas de origen se muestran corregidos: el episodio de introducción de Adviento, que en el feed dice «…en esta Cuaresma», se rotula «Introducción: una peregrinación espiritual en Adviento». Texto nuevo, como el del CTA final, sigue la voz de JDN. Sin rayas largas (—) en ningún texto.

## 4. Decisiones técnicas

**D1. Una sola fuente, dos salidas.** Fuente en `src/` (HTML parcial, CSS, JS, datos JSON). `scripts/build.mjs`, sin dependencias, arma `dist/index.html` (documento completo) y `dist/beamly-embed.html` (fragmento con `<style>`, marcado y `<script>`). `dist/` se commitea porque es el entregable que Mateo copia.

**D2. Aislamiento dentro de Beamly.**
- Todo vive dentro de `<div id="jdn-dic">`. Todo selector CSS empieza por `#jdn-dic`. Clases con prefijo `jd-`. Reset local dentro del contenedor.
- Ancho completo aunque el contenedor de Beamly sea angosto: `width:100vw; margin-left:calc(50% - 50vw)`, cuidando no crear scroll horizontal.
- JS en una IIFE, sin variables globales, sin tocar nada fuera de `#jdn-dic`.
- Fuentes: el sitio ya carga Alegreya y Montserrat (400/700/400 itálica y 300/400/700). El embed no usa `@import` (bloquearía el render): desde JS revisa las `@font-face` de `document.fonts` y solo si falta alguna inyecta un `<link>` de Google Fonts con `display=swap`, marcado con `data-jd-fuentes` para no duplicarlo. (`document.fonts.check` sola no sirve: da `true` cuando la familia no está declarada.) La versión Vercel las carga con `<link>` normal y `preconnect`.
- Todo el contenido existe en el HTML sin JS. El JS solo mejora.
- Meta de tamaño del embed: menos de 150 KB. Imágenes siempre por URL.
- El reproductor va `position: fixed` abajo a la izquierda (`left:14px; bottom:14px`), con 300 px de ancho máximo en móvil para no tocar los botones flotantes de Beamly, que empiezan en x≈325 con 390 de ancho. Al principio se planeó `sticky` dentro de `#jdn-dic`, pero en el sitio real `app-page-template` tiene `overflow:hidden`, que anula sticky: al dar play el reproductor quedaba a miles de píxeles y el audio sonaba sin controles a la vista. En Vercel va centrado abajo. Como `fixed` no ocupa lugar, tampoco queda una franja oscura bajo el cierre. El `container` de las container queries va en un envoltorio interno (`.jd-lienzo`) y no en la raíz, para que el reproductor no quede anclado a la raíz en Safari. En el plan B iframe la página madre avisa por `postMessage` dónde termina la parte visible del iframe y el reproductor se apoya ahí.
- **El sitio sirve `<base href="/">`: un `href="#seccion"` mandaría al inicio del sitio.** Los saltos internos son `<button>` con `scrollIntoView` y `scroll-margin-top`. No hay ningún `href="#…"`. En SVG no se usa `url(#id)` (degradados, máscaras, filtros por referencia); los degradados van en CSS.
- **Beamly es una app Angular con SSR, hidratación y router sin recarga.** El script puede ejecutarse cero, una o dos veces, y el DOM puede reemplazarse:
  - Inicio idempotente: marca `data-jd-init` en la raíz; si ya está, no repite. Si la raíz aún no existe, reintenta en `DOMContentLoaded` y con un sondeo de espera creciente hasta 60 s. Mientras la raíz no está activa, los botones de salto no se ven (no hay botones muertos).
  - Un solo listener delegado en `#jdn-dic`; nada colgado de `window` o `document` sin registro para quitarlo.
  - Autodesmontaje: el bucle de animación y el audio se detienen y los listeners se quitan cuando la raíz deja de estar en el documento (`isConnected`).
  - Rama iframe: si `window.self !== window.top`, no se usa `100vw` y los enlaces llevan `target="_top"`.
  - Diseño adaptable con container queries sobre `#jdn-dic`, no solo media queries.
- Playwright no puede probar el editor de Beamly. `docs/guia-beamly.md` trae una lista de comprobación para después de publicar y un plan B: `dist/beamly-iframe.html`, un iframe a la versión de Vercel con ajuste de alto por `postMessage`.

**D3. Imágenes.** Decoración solo con CSS, SVG en línea y canvas: cero imágenes decorativas externas. Portadas: URL oficial de Captivate pasada por el proxy de imágenes de Beamly (`https://images.beamly.com/fetch/<url-codificada>?w=640&q=80`), con `srcset`, `loading="lazy"`, dimensiones fijas y una cadena de respaldo por imagen si el proxy falla: 1) proxy `?w=640&q=80`; 2) el mismo proxy con `?w=296`, la variante exacta que usa el propio sitio y que suele estar en caché (si `config.urlVercel` está lleno, en su lugar la copia local `assets/covers/<id>.webp` servida desde Vercel); 3) solo entonces el original de Captivate. Así un fallo del proxy no dispara los 7.2 MB de los 13 originales. La versión Vercel usa copias locales optimizadas (WebP, 640px) en `dist/assets/covers/`.

**D4. Enlaces y medición.** Botón principal de cada tarjeta: página del podcast en juandiegonetwork.com. Los parámetros `utm_source=diciembre&utm_medium=landing&utm_campaign=diciembre2026` van solo en la versión Vercel y en los correos; dentro de Beamly no, porque entre páginas del mismo dominio borrarían la fuente real de la visita. El sitio usa GA4: si existe `window.gtag`, se envían eventos `jd_play`, `jd_click_podcast`, `jd_suscripcion` y `jd_compartir`; si no existe, no pasa nada. Para los dos sin página en JDN: su página `captivate.fm/listen`. Accesos secundarios: Spotify y Apple cuando haya enlace verificado. Todo enlace se comprueba con HTTP 200 en las pruebas.

**D5. Calendario.** `scripts/build-calendar.mjs` lee `docs/research/podcasts-fuente.json` y genera `src/data/calendario.json`.

Primero se filtran los episodios ajenos (promociones de otros programas), con una lista de exclusión por `guid` y revisando `type` y título; por ejemplo, en Secretos hay un tráiler que promociona «Demonios: El Expediente Oculto». Una prueba fija los conteos de episodios propios tras filtrar, en el orden de `podcasts-fuente.json`: 27, 27, 9, 9, 21, 6, 10, 9, 10, 9, 5, 29, 41. Si un conteo no cuadra, se revisa a mano antes de seguir.

El **adelanto** de cada tarjeta es el tráiler propio del programa si existe; si no, su primer episodio. Queda en una tabla explícita dentro de `src/data/podcasts.json`.

Reglas para 2026:

| Programa | Regla |
|---|---|
| Adviento ES y EN | 29 nov: episodio de introducción. 30 nov al 25 dic: Día 1 al 26, igual que se publicaron (Día 13 cae el 12 dic) |
| Novena a San Juan Diego | 1 al 9 dic, Oración 1 a 9 |
| Novena a la Virgen de Guadalupe | 4 al 12 dic, Día 1 a 9 |
| Las Aventuras de Juan Diego | tráiler el 3 dic; episodios 1 a 9 del 4 al 12 dic |
| Here Is Told | 9 dic: introducción y Parte 1. 10 y 11 dic: Partes 2 y 3. 12 dic: Parte 4 y oración final |
| Secretos del Tepeyac | sin fecha fija; se sugiere el tráiler el 5 dic y la serie como «para profundizar» los fines de semana |
| Las Posadas, Novena de Navidad, Novena de Navidad para Niños | 16 al 24 dic, Día 1 a 9. «¿Qué son las posadas?» el 15 dic |
| Rosario del Día | según el día de la semana que dice cada episodio. La Coronilla de la Divina Misericordia no entra |
| Oraciones de la noche, Salmozzzz | se alternan: noches impares Oraciones, noches pares Salmozzzz, cada uno en orden. Oraciones empieza en «Tú Señor» y Salmozzzz en «Salmos 1 al 4»; las introducciones no cuentan |
| 24 dic | Día 9 de las tres novenas más Adviento Día 25 |
| 25 dic | Adviento Día 26. «¡Llegó el Niño Dios!» es el titular de la celebración del 24 y 25, no un episodio |

Adviento queda un día corrido respecto al calendario litúrgico de 2026: el Día 1 cae en lunes 30 nov y los episodios pensados para domingo caen en lunes. Se mantiene así a propósito, porque protege que el Día 13 caiga el 12 dic y el Día 26 el 25 dic. Va a pendientes para que el equipo lo confirme.

Quién entra en «también hoy», por prioridad y hasta 3: todas las novenas en curso, la de fiesta más cercana primero; el programa para niños que toque; lo propio de la fiesta del día; y si sobra lugar, Secretos y el Rosario. Del 4 al 9 dic conviven las dos novenas y Aventuras. Del 16 al 24 dic Las Posadas ocupan «para la noche». Los programas en inglés no ocupan lugar: aparecen como un enlace discreto «In English».

Cada día tiene: fecha, celebración si la hay, episodio principal (Adviento ES), su par en inglés, «también hoy» y «para la noche». Cada episodio lleva título, duración, mp3 y el mejor enlace disponible: página del episodio en JDN si responde 200; si no, la página del programa. El JSON fuente no trae el slug del episodio; se deriva del título (patrón comprobado: «Día 24: Empezar otra vez» → `dia-24-empezar-otra-vez`) y se verifica con una petición. Las fechas usan la hora local de quien visita y se comparan como cadenas `AAAA-MM-DD` armadas con año, mes y día locales; nunca `new Date('2026-12-12')`, que se interpreta en UTC.

Las asignaciones de Aventuras, Here Is Told y Secretos son propuesta editorial y se marcan así en la tabla de correos para que el equipo las confirme.

**D6. Captura de correo sin backend.** Formulario propio, con nuestro diseño, que hace `fetch` al endpoint AJAX del formulario clásico de Acumbamail. Configuración en un solo lugar (`src/config.json`): `uuid`, `formId`, `emailField` (por defecto `email_1`), URL de privacidad.
- `status` 0 o -2: éxito. Otro: mensaje claro y enlace a la página alojada del formulario como respaldo.
- Honeypot propio además de los de Acumbamail. Validación de correo. Casilla de consentimiento obligatoria.
- **Mientras `uuid`, `formId` o `privacyUrl` estén vacíos, el campo de correo no se muestra** y la sección ofrece compartir por WhatsApp. La página nunca recibe correos que no llegan a ningún lado. El build avisa en consola que falta la configuración.
- `extraFields` en la configuración, para mandar campos adicionales que el formulario de Mateo exija (por ejemplo su casilla de aceptación).
- Error de red o respuesta inesperada: mismo respaldo, enlace a la página alojada.
- Texto de consentimiento: «Acepto recibir el correo diario de diciembre de Juan Diego Network» más el enlace de privacidad. No promete nada sobre lo que pase después del 25 dic; eso lo decide el equipo.
- Se recomienda dejar activo el doble opt-in de la lista: el endpoint es abierto y sin él cualquiera podría inscribir correos ajenos. Con doble opt-in, el mensaje de éxito dice «Revisa tu correo y confirma».
- Funciona igual en Beamly y en Vercel. No se usa la API con token.

**D7. Envío diario.** Recomendación: 27 campañas programadas por fecha (una por día) a la lista, no una secuencia relativa a la suscripción. Así quien se suscribe el 10 dic recibe el episodio del 10 dic. `docs/correos-diarios.md` trae por día: asunto, preencabezado, episodio principal, enlaces y texto breve, con el mismo tope que «Hoy toca». La tabla cubre del 29 nov al 25 dic, pero marca como «ya pasó» los días anteriores a la primera fecha enviable. Se incluye una plantilla HTML de correo simple en `email/plantilla-diaria.html`, con enlace de baja (etiqueta de Acumbamail) y espacio para la dirección postal. La guía explica cómo estimar el consumo: suscriptores por días restantes; el gasto es de la cuenta de JDN y lo decide el equipo.

**D8. Calidad.** Un solo formateador y linter: Biome como única dependencia de desarrollo. Pruebas con `node --test` para las reglas del calendario y la lógica de «Hoy toca». Prueba de humo con Playwright, que ya viene instalado en el entorno.

**D8b. Imagen para compartir.** El canal principal es WhatsApp, así que hace falta vista previa. Se genera `dist/assets/og-diciembre.jpg` (1200×630) con Playwright a partir de una plantilla HTML con el título y portadas. En Vercel va en las etiquetas Open Graph; en Beamly se sube como «SEO Image» en los ajustes de la página (lo explica la guía).

**D9. Sin costos.** No se crea proyecto ni deploy en Vercel, no se compra dominio, no se toca Acumbamail. Stitch es gratuito con límite de generaciones: máximo 12 generaciones en total.

## 5. Fases de construcción

Cada fase termina con commit (`feat:`/`docs:`/`test:` + `MAT-77`) y push a la rama.

**Fase A. Datos y calendario.** `build-calendar.mjs`, `src/data/podcasts.json` (los 13 con textos del brief, enlaces verificados y adelanto), `calendario.json`, pruebas. Portadas optimizadas a `dist/assets/covers/`.

**Fase B. Diseño en Stitch.** En paralelo con A.
1. Crear proyecto «JDN Diciembre 2026» y un sistema de diseño con los tokens de la sección 3.
2. Generar la landing en escritorio y en móvil con un prompt detallado: objetivo, audiencia, contenido real, estados y restricciones de marca.
3. Revisar las capturas contra la sección 3 e iterar con `edit_screens` hasta que cumpla.
4. Exportar HTML y capturas a `docs/design/`, con un `README.md` que lista proyecto, pantallas y prompts usados.
5. Anotar el ID del proyecto en `CLAUDE.md` y en Linear.

Si Stitch falla por timeout, consultar `list_screens` antes de reintentar. Si tras tres intentos no hay pantallas, la fase se detiene y lo reporta; no se implementa la página sin diseño en Stitch.

Las portadas reales se le dan a Stitch por URL en el prompt. Presupuesto: 12 generaciones.

**Fase C. Página.** Implementar en `src/` fiel al diseño de Stitch, con las reglas D1 a D6. El movimiento de la sección 3 es la capa que Stitch no genera; se construye encima sin cambiar el diseño.

**Fase D. Verificación.**
- Capturas en 390, 768 y 1440 px. Revisión visual contra `docs/design/`.
- Cero errores de consola. Sin scroll horizontal. Navegable con teclado. Contraste AA en texto.
- Todos los enlaces responden 200.
- Sin JS: todo el contenido sigue visible.
- `prefers-reduced-motion`: sin animación.
- **Prueba dentro de Beamly sin publicar:** cargar con Playwright una página real de juandiegonetwork.com, inyectar el embed en su contenedor principal y capturar. Confirma que los estilos de Beamly y los nuestros no chocan.
- «Hoy toca» probado con fechas simuladas: 28 nov, 29 nov, 9 dic, 12 dic, 16 dic, 24 dic, 25 dic, 26 dic.
- Formulario: sin configurar, configurado con endpoint simulado en éxito, ya suscrito y error.

**Fase E. Documentación y cierre.** README, ADRs, guías, datos del proyecto en `CLAUDE.md`, comentario en MAT-77, issues nuevos para los pendientes.

**Revisión independiente.** Un agente distinto revisa el resultado completo (código, capturas, enlaces, textos contra el brief) antes de darlo por terminado. Lo que encuentre se corrige y se vuelve a verificar.

## 6. Pendientes que solo puede resolver Mateo

1. Crear en Acumbamail la lista y el formulario clásico, y pasar `uuid` y `formId`. Con eso se activa el campo de correo y se hace la prueba real.
2. Confirmar la URL del aviso de privacidad para la casilla de consentimiento.
3. Confirmar la propuesta editorial del calendario (Aventuras, Here Is Told, Secretos) y que Adviento vaya alineado por fecha (Día 1 el 30 nov, Día 13 el 12 dic), aunque quede un día corrido respecto a los domingos de 2026.
4. Compartir el brand guideline oficial, o dar permiso a Drive, para contrastarlo.
5. Decidir si «Advent» en inglés y «Las Posadas» se dan de alta en juandiegonetwork.com, y pasar sus enlaces de Spotify.
6. Pegar en Beamly y publicar. La URL final de la página se necesita para el mensaje de WhatsApp; mientras tanto se usa `https://juandiegonetwork.com/diciembre`.

## 7. Notas de proceso

- `CLAUDE.md` pide ramas `<ABC-123>-descripcion`. Esta sesión solo puede empujar a `claude/elegant-pasteur-d51unf`. Los commits llevan `MAT-77`.
- `CLAUDE.md` §4 pide las herramientas `mcp__stitch__*`. En la sesión en la nube no cargan; Mateo mandó la llave de Stitch por el chat para que el diseño se genere ahí, y se usa el mismo MCP por HTTP (`scripts/stitch-mcp.mjs`). Registrado en MAT-77.
- El plan fue revisado por un agente independiente el 30 nov; sus hallazgos están incorporados (enlaces internos con `<base href>`, robustez ante Angular/SSR, filtro de promociones, tope de «Hoy toca», medición, formulario, tabla de fondos por sección).
- `CLAUDE.md` pide modo Plan con aprobación. Mateo pidió expresamente que el plan lo revise otro agente y que la construcción corra de noche sin esperarlo. Se registra en MAT-77.
- **Corrección tras publicar (30 nov).** La página quedó en `https://juandiegonetwork.com/diciembre2026`. El editor de Beamly reescribía el CSS y perdía fondos y bordes; ahora la hoja de estilos viaja dentro del script. Detalle en `docs/decisions/0002-embed-aislado-dentro-de-beamly.md`.
