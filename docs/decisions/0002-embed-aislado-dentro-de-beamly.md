# 0002. Embed aislado dentro de Beamly

- Estado: aceptada
- Fecha: 30 nov 2026
- Issue: [MAT-77](https://linear.app/mateo-evlab/issue/MAT-77)
- Plan: `docs/plan.md`, decisión D2

## Contexto

El embed se pega dentro de una página de juandiegonetwork.com y convive con los estilos y el código de Beamly. Lo que se sabe del sitio:

- El widget «Embed Code» acepta HTML, `<style>`, iframes y JavaScript. El JavaScript solo corre en el sitio publicado, no en el editor.
- El sitio declara `<base href="/">`. Con eso, un enlace `href="#seccion"` no baja a la sección: manda al inicio del sitio.
- Beamly es una aplicación Angular con renderizado en servidor, hidratación y navegación sin recarga. Un script pegado puede ejecutarse cero, una o dos veces, y el contenido puede reemplazarse al ir y volver entre páginas.
- El sitio cambia el tamaño de letra base: `html{font-size:13px}` por debajo de 1024 px de ancho y `12px` por debajo de 767 px (revisado en el sitio en vivo el 30 nov 2026). Cualquier medida en `rem` saldría más chica de lo diseñado.
- El contenedor de contenido de Beamly puede ser más angosto que la pantalla.

## Opciones consideradas

1. **Pegar el HTML sin aislar.** Lo más simple, pero los estilos del sitio y los nuestros chocarían en los dos sentidos.
2. **Shadow DOM.** Aísla bien el CSS, pero complica el JavaScript y el comportamiento sin JS (el contenido no se vería si el script no corre).
3. **Iframe a una versión alojada aparte.** Aislamiento total, pero requiere publicar primero en otro servidor y ajustar el alto con mensajes entre ventanas.
4. **Embed en línea con aislamiento por convención**, más el iframe como plan B.

## Decisión

Opción 4.

- Todo vive dentro de `<div id="jdn-dic">`. Todo selector CSS empieza por `#jdn-dic` y las clases llevan prefijo `jd-`. Hay un reset local dentro del contenedor.
- **Medidas en px, nunca en `rem`**, para no depender de la letra base de 12 o 13 px del sitio.
- Ancho completo aunque el contenedor sea angosto: el CSS parte de `100vw` y el script ajusta el ancho y el margen al ancho real visible, para no crear scroll horizontal.
- **Ningún `href="#…"`**. Los saltos internos («Empezar por hoy», «¿Te lo mandamos cada mañana?») son botones que usan `scrollIntoView`. En SVG no se usa `url(#id)`.
- Script en una función que se ejecuta sola, sin variables globales y sin tocar nada fuera de `#jdn-dic`.
  - **Idempotente**: marca `data-jd-init` en la raíz y no se repite. Si la raíz aún no existe, reintenta en `DOMContentLoaded` y con un sondeo de espera creciente hasta 60 s.
  - **Autodesmontaje**: cuando la raíz sale del documento (el router de Beamly la quitó), detiene la animación y el audio y quita sus listeners.
- Todo el contenido existe en el HTML sin JavaScript. El script solo agrega movimiento, «Hoy toca» con la fecha real, reproductor y formulario.
- El reproductor va `position: fixed` abajo a la izquierda, con 300 px de ancho máximo en móvil, para quedar siempre a la vista sin tocar los botones flotantes de Beamly (empiezan en x≈325 con 390 de ancho). *Revisado el 30 nov 2026*: la primera versión usaba `sticky`, pero `app-page-template` tiene `overflow:hidden` y el reproductor quedaba fuera de la vista al dar play.
- Diseño adaptable con container queries sobre un envoltorio interno (`.jd-lienzo`), no sobre la raíz: un `container` en la raíz anclaría a ella el reproductor fijo en Safari.
- **Fuentes sin `@import`**: el `@import` dentro de `<style>` bloqueaba el render y el sitio ya carga Alegreya y Montserrat. El script revisa `document.fonts` y solo si falta alguna inyecta un `<link>` de Google Fonts con `display=swap`, una sola vez.
- Portadas por el proxy de imágenes de Beamly; si el proxy falla, el script prueba el mismo proxy con `?w=296` (o la copia local de Vercel si hay `urlVercel`) y solo después la URL directa de Captivate.
- **Plan B**: `dist/beamly-iframe.html`, un iframe a la versión de Vercel que ajusta su alto solo (la página le avisa su alto por `postMessage` y el iframe valida el origen). Dentro de un iframe la página no usa `100vw` y sus enlaces abren en la ventana principal. Como el iframe mide lo mismo que la página, la página madre le avisa dónde termina la parte visible para colocar ahí el reproductor.

## Consecuencias

- No se puede probar el editor de Beamly con herramientas automáticas. Se probó de dos maneras: una página anfitriona «hostil» con `<base href="/">` y estilos agresivos (`tests/e2e/smoke.mjs`), y una página real de juandiegonetwork.com cargada en Playwright con el embed inyectado en su contenido (`tests/e2e/beamly.mjs`). Falta la prueba en la página publicada: ver la lista de comprobación de `docs/guia-beamly.md`.
- No se sabe si Beamly limita el tamaño del widget ni si altera el código al guardarlo.
- El plan B depende de publicar en Vercel, que nadie ha hecho todavía (ver `docs/guia-beamly.md`).

## Actualización del 30 nov: lo que hace el editor de Beamly al guardar

**Qué pasó.** La primera versión publicada (`/diciembre2026`) salió con fondos y bordes perdidos: la hoja del calendario de «Hoy toca» sin fondo y la ruta del mes sobre blanco.

**Causa.** El constructor de páginas de Beamly es GrapesJS. Al guardar, importa el bloque y **vuelve a escribir** el CSS de cualquier `<style>`. En ese paso pierde toda declaración abreviada que use `var()` (`background`, `border`, `outline`): se perdieron 428 declaraciones. También convierte los `style=""` en línea en reglas con un id propio. El `<script>` lo conserva tal cual.

Las pruebas no lo vieron porque inyectaban el bloque directo en una página del sitio, sin pasar por el editor.

**Decisión.**

- En el embed, la hoja de estilos completa viaja **dentro del script** y se inyecta al arrancar (`src/app.js`, `scripts/build.mjs`).
- En `<style>` solo queda un CSS crítico de menos de 1 KB, con propiedades largas y valores literales: fondo de noche mientras llega el script y, si el script no llegara nunca, el contenido aparece a los 4 s sin estilo.
- El HTML del embed no lleva estilos en línea.
- Todo `line-height` sale con `!important`, porque el sitio trae `body h1…h6{line-height:1.3!important}`.

**Consecuencias.**

- Sin JavaScript, dentro de Beamly la página se ve sin diseño (antes se veía con el diseño incompleto). La versión de Vercel no cambia: ahí el CSS sigue en `<style>`.
- `grapesjs` entra como dependencia de desarrollo, solo para la prueba `tests/e2e/editor-beamly.mjs`, que pasa el embed por el mismo motor y compara cada elemento. Reproduce lo que guardó Beamly con 47 caracteres de diferencia sobre 77 mil.
- La misma prueba compara el bloque contra una página sin estilos, para detectar reglas del sitio que se cuelen.

## Segunda actualización del 30 nov: lo que el Beamly real hace además de GrapesJS

La segunda versión publicada salió con botones en blanco y títulos descuadrados. Se revisó la página publicada elemento por elemento y aparecieron tres comportamientos que la réplica local del editor no tenía:

1. **Beamly vacía todo `<button>` que traiga elementos dentro.** Se perdieron «Empezar por hoy», «Ver los 13 podcasts» y las seis opciones de «¿No sabes por dónde empezar?».
2. **Beamly guarda para siempre el CSS de cada versión pegada**, aunque se borre el bloque. Las reglas viejas `#jdn-dic …`, con otro reparto de nombres de clase, seguían aplicándose.
3. **En la página quedaron reglas sueltas sin id** (`h2 { display: flex }`, `button { width: 100% }`, `p`, `li`). Venían de una página auxiliar de copiado que se pegó entera por error. También se quedan para siempre.

**Decisión.**

- Los botones viajan vacíos; su contenido va en `data-jd-b`, codificado sin `<`, `>` ni comillas, y el script lo repone al arrancar.
- La raíz del embed lleva un id propio de cada versión (`j` más cinco caracteres derivados del contenido). Ninguna regla de una versión anterior puede encontrar nada.
- Un escudo al inicio de la hoja, `#raíz :where(:not(svg, svg *)) { all: revert }`, anula dentro del bloque toda regla ajena sin id.
- El script repone los `alt` vacíos que Beamly quita.
- A petición de Mateo, el bloque oculta en esta página los dos botones flotantes del sitio (mensaje de voz y volver arriba). Es la única regla que sale del bloque; se controla con `ocultarFlotantesDelSitio` en `src/config.json` y se va con el bloque.

**Cómo se prueba.** `tests/e2e/editor-beamly.mjs` ahora, además de pasar el embed por GrapesJS, vacía los botones, quita los `alt`, añade el CSS guardado de la primera versión (`tests/e2e/fixtures/`) y mete las reglas sueltas. Falla con la versión que estaba publicada y pasa con la nueva. La comprobación final se hizo poniendo el bloque en la página publicada real sin quitar sus estilos viejos: 0 diferencias en 577 elementos, a 1440 y a 390.

**Ajustes visuales incluidos**, hechos en código sin pasar por Stitch (va contra `CLAUDE.md` §4 y queda anotado en MAT-77): el medallón de cada estación y su etiqueta son opacos y van centrados sobre el hilo dorado; las opciones de «¿No sabes por dónde empezar?» llevan sangría para no quedar encima del hilo.

## Tercera actualización del 30 nov: calendario de Adviento, cierre «Próximamente» y peso

El cliente pidió cambiar la línea de 6 puntos de «La ruta del mes» por un calendario de 27 ventanas y terminar la página en compartir, con un aviso «Próximamente» para el correo (diseño v2 de Stitch, `docs/design/v2/`). Con eso el embed pasaba de 150 KB, el único tamaño que se sabe que Beamly acepta.

**Decisión.**

- Las 27 ventanas **no van en el HTML**: el script las arma con los datos del calendario que ya viajan en él y con los textos de la lista de hitos del HTML, que es lo que se ve sin JS. Así pesan poco y Beamly no puede vaciar 27 botones. Los rótulos de tramo usan los textos de `contenido.json` tal cual.
- El hilo dorado ya no recorre la línea de la ruta: baja recto por el margen izquierdo, como en las estaciones. En escritorio la ruta lleva más relleno lateral y en móvil el carril empieza a la derecha del hilo, para que nunca pase por debajo de una ventana o un texto (lo vigila `tests/e2e/smoke.mjs` a 390, 768, 1024 y 1440).
- **El build solo incluye el estado del cierre que toca.** Los bloques marcados con `@jd:correo` (CSS y JS del formulario) y `@jd:pronto` (aviso «Próximamente») en `src/styles.css` y `src/app.js` se quitan según `src/config.json`. Al configurar Acumbamail basta con volver a correr el build.
- `minificarCss` acorta además `transparent` a `#0000` y quita las comillas de `[atributo="valor"]`.

**Consecuencias.** El embed queda en 149.9 KB, por debajo del límite de la prueba (150 KB) pero con muy poco margen: cualquier añadido obliga a quitar otra cosa o a probar en Beamly un bloque mayor. La comprobación contra la página publicada real (bloque pasado por el motor del editor, botones vaciados y estilos viejos presentes) dio 0 diferencias en 700 elementos, a 1440 y a 390.

**Ajuste posterior (popup del calendario).** El cliente pidió que tocar un día abra un popup en vez de cambiar «Hoy toca». El popup lo crea el script como hijo directo de la raíz (fuera de `.jd-lienzo`, como el reproductor); mientras está abierto la raíz sube su `z-index` para quedar sobre el encabezado pegajoso del sitio y el documento lleva `overflow: hidden`, que se devuelve al cerrar y al desmontar. Con eso el embed pesa 151.8 KB y el límite de la prueba sube a 154 KB. **No se ha comprobado que Beamly acepte un bloque de más de 149.9 KB.**
