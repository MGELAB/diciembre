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
