# Diseño en Stitch: landing de diciembre JDN

Fase B del plan (`docs/plan.md` §5). Diseño generado en Google Stitch por su MCP (llamado por HTTP con `scripts/stitch-mcp.mjs`) y revisado contra la sección 3 del plan, «De la noche del Tepeyac al amanecer de Navidad».

> Versiones posteriores, en el mismo proyecto de Stitch: `v2/` (calendario de Adviento y cierre) y `v3/` (rostro de la Virgen de Guadalupe en constelación, la figura del hero en escritorio).

## Proyecto en Stitch

| Campo | Valor |
|---|---|
| Proyecto | «JDN Diciembre 2026» |
| Id del proyecto | `11461136912887667221` (`projects/11461136912887667221`) |
| Sistema de diseño | «JDN Diciembre · Noche del Tepeyac», `assets/14761843500395760461` |
| Modelo usado | `GEMINI_3_8_FLASH` en todas las llamadas |
| Fecha | 30 nov 2026 |

Sistema de diseño (`create_design_system`): modo oscuro, color semilla y primario oro `#F2C43D`, secundario oliva `#989606`, terciario rosa `#C8506A`, neutro manto `#0B2A33`, variante `FIDELITY`, redondez `ROUND_FULL` (botones píldora), cuerpo Montserrat. Stitch no ofrece Alegreya en su lista cerrada de fuentes, así que el campo `headlineFont` quedó en `LITERATA`, pero la tipografía (`display-lg` 88/1.0, `headline-lg` 56/1.05, `headline-md` 36/1.1, `title-lg` 26/1.15, `quote-md` 22/1.3, `body-lg` 19/1.6, `body-md` 16/1.6, `label-md` 13/1.2 +0.14em) y el `designMd` piden Alegreya. Resultado: **todo el HTML generado usa Alegreya y Montserrat** (`fontFamily: headline: Alegreya, body: Montserrat`), con los colores de marca y de temporada como tokens `jd-*`.

## Pantallas finales

La landing se dividió en tres tramos para que Stitch no truncara contenido. Cada tramo existe en escritorio y en móvil.

| Tramo | Dispositivo | Id de pantalla en Stitch | HTML | Captura (portadas reales) | Captura original de Stitch |
|---|---|---|---|---|---|
| 1. Hero, Hoy toca, Ruta del mes | Escritorio 1440 | `2d45a6c5501443a2b7296f564449a4c6` | `escritorio-1-noche.html` | `escritorio-1-noche.png` | `escritorio-1-noche-stitch-original.png` |
| 2. Estaciones 1 a 5 | Escritorio 1440 | `25e7ab2a23464d66862e07d5c11f5c52` | `escritorio-2-estaciones.html` | `escritorio-2-estaciones.png` | `escritorio-2-estaciones-stitch-original.png` |
| 3. ¿Por dónde empezar?, Compartir, CTA final | Escritorio 1440 | `be25bb67dda4446182943deddd9623c9` | `escritorio-3-amanecer.html` | `escritorio-3-amanecer.png` | `escritorio-3-amanecer-stitch-original.png` |
| 1. Hero, Hoy toca, Ruta del mes | Móvil 390 | `d6da887e99034a338acb8928f6ddf4f0` | `movil-1-noche.html` | `movil-1-noche.png` | `movil-1-noche-stitch-original.png` |
| 2. Estaciones 1 a 5 | Móvil 390 | `d747681c32824676a5b519d92d0244f9` | `movil-2-estaciones.html` | `movil-2-estaciones.png` | `movil-2-estaciones-stitch-original.png` |
| 3. ¿Por dónde empezar?, Compartir, CTA final | Móvil 390 | `9ef9c84f821044a9bc97df9354ad67fb` | `movil-3-amanecer.html` | `movil-3-amanecer.png` | `movil-3-amanecer-stitch-original.png` |

Pantallas intermedias que siguen en el proyecto (versiones anteriores a cada edición): escritorio `88ef9d61f53a4b608c58dadd32fdd464`, `32c86090e6d8446d8cbefac32f0613a1`, `40f1d79b65e242a482d55c0dc6638244`; móvil `ad6b2d00f7d94879934a7c658255c1ae`, `f05f9ec494304a8691e16962fa967bc9`, `61c46bfc85f8476fb0859ab785c7885f`, `ed2de99ebcd74776acfb4cc4be7904ed`.

### Portadas: qué se cambió al exportar

Stitch **no respeta URLs de imágenes externas**: aunque el prompt daba las URLs reales de Captivate, sustituyó cada portada por una imagen generada por IA (alojada en `lh3.googleusercontent.com/aida-public/…`) con texto inventado. Esas imágenes falsas se ven en las capturas `*-stitch-original.png`.

Para la exportación, el único cambio aplicado al HTML de Stitch fue reemplazar el `src` de cada `<img>` por la URL real de la portada (`portadaOriginal` de `docs/research/podcasts-fuente.json`), emparejando por el `alt` que Stitch dejó en cada imagen. Ni una clase, medida o texto se tocó. Las capturas `*.png` sin sufijo se renderizaron con Playwright a partir de ese HTML (1440 o 390 px de ancho, página completa) y son la referencia visual para implementar: así se ve el diseño con las portadas de verdad. Las capturas largas se guardaron en PNG de 256 colores con difuminado para quedar bajo 1.5 MB.

## Presupuesto

**11 de 12** llamadas de generación o edición usadas:

| # | Herramienta | Pantalla resultante |
|---|---|---|
| 1 | `generate_screen_from_text` (escritorio, tramo 1) | `88ef9d61…` |
| 2 | `generate_screen_from_text` (escritorio, tramo 2) | `32c86090…` |
| 3 | `generate_screen_from_text` (escritorio, tramo 3) | `40f1d79b…` |
| 4 | `edit_screens` tramo 2 escritorio | `25e7ab2a…` (final) |
| 5 | `edit_screens` tramo 1 escritorio | `2d45a6c5…` (final) |
| 6 | `edit_screens` tramo 3 escritorio | `be25bb67…` (final) |
| 7 a 9 | `generate_screen_from_text` (móvil, tramos 1, 2 y 3, en paralelo) | `ad6b2d00…`, `f05f9ec4…`, `61c46bfc…` |
| 10 | `edit_screens` sobre las tres móviles a la vez | `d6da887e…` (final), `d747681c…` (final), `ed2de99e…` |
| 11 | `edit_screens` tramo 3 móvil | `9ef9c84f…` (final) |

Además, sin costo de generación: `create_project`, `create_design_system` y `download_file`. No hubo errores ni timeouts; cada generación tardó unos 2 minutos.

## Valoración contra la sección 3 del plan

Lo que cumple (visto en las capturas):

- **La caminata nocturna funciona.** El hero es manto `#0B2A33` con estrellas doradas y un óvalo de estrellas de ocho puntas a la derecha que evoca el manto de la Virgen. Las estaciones van de morado a verde azulado, terracota, rojo profundo y marino, y el tramo 3 amanece de marino a rosa de alba y crema, con un sol dorado naciendo sobre el CTA.
- **Las portadas son protagonistas.** Dos cintas inclinadas -3° cruzan el pie del hero de borde a borde; en las estaciones cada tarjeta abre con la portada cuadrada a todo el ancho, con brillo dorado. Con las portadas reales el resultado es fuerte y colorido sobre la noche.
- **Tipografía editorial.** H1 en Alegreya 700 a 112 px con «diciembre» en itálica dorada; frases en Alegreya itálica; cuerpo en Montserrat. No parece plantilla SaaS.
- **Textos reales del brief** en todas las tarjetas, botones con el texto exacto, insignia «EN», rótulo «Si el inglés es tu primera lengua», errata «acompáñanos» corregida.
- **Hoy toca** con hoja de calendario, episodio principal con play grande, un «también hoy», un «para la noche», botón «¿Te lo mandamos cada mañana?» y enlace «¿Llegaste tarde? Empieza por el Día 1». Respeta el tope.
- **Móvil**: cinta única de portadas, botones a todo el ancho, carruseles con la siguiente tarjeta asomando en estaciones 2 y 5, tarjetas apiladas en 1, 3 y 4, formulario apilado.

## Diferencias conocidas con el plan

El plan manda en fondos, tokens y textos; Stitch manda en composición, proporciones, espaciado y detalle visual de tarjetas. Quien implemente debe resolver así:

1. **Portadas falsas en Stitch.** Ver arriba. Usar siempre las URLs reales (y en Beamly, el proxy de imágenes de D3).
2. **Descripciones truncadas.** En escritorio, las tarjetas de la estación 2 usan `line-clamp-4` y cortan la descripción con «…». El plan exige el texto completo: quitar el `line-clamp` y dejar que la tarjeta crezca; alinear la fila de botones al pie con `margin-top: auto`.
3. **Hilo dorado.** En escritorio es una línea vertical fija a `x=80px` en el tramo 2, nace bajo los botones en el tramo 1 y no llega visible hasta el sol en el tramo 3 (Stitch ignoró esa instrucción). En móvil va pegado al borde izquierdo (`x≈12–20px`). Implementarlo como un solo SVG continuo a lo largo de la página, por detrás del contenido, que nunca cruce texto y termine en el centro del sol; se dibuja con el scroll (capa de movimiento).
4. **Transiciones entre estaciones.** Stitch funde cada estación con la siguiente con degradados (`from-[#3B1D5E] via-[#331853] to-[#25133E]`, etc.). Se aceptan, pero el color pleno de cada estación debe ser el de la tabla del plan: morado `#3B1D5E`, verde azulado `#103B46`, terracota `#8A3B1E`, rojo profundo `#7A1A1F`, marino `#101B4A`.
5. **Motivos SVG pequeños y toscos.** La corona de Adviento, las rosas, los nopales, los farolitos y la luna salieron como iconos de unos 100 a 180 px y con trazo pobre; la corona no muestra con claridad «velas encendidas según la semana». Rehacerlos en SVG propio con trazo fino, a mayor tamaño, y la corona con 4 velas cuyo encendido dependa de la semana.
6. **Estación 3 «más juguetona».** Las dos tarjetas giran -2° y +2° en escritorio; bien. El motivo de nopales y cerritos es mínimo.
7. **Ruta del mes.** Correcta en escritorio (6 nodos en fila, actual con pulso, 12 dic en rosa). En móvil es carril deslizable con el nodo actual centrado, como pide el plan. El tramo actual debe calcularse por fecha, no fijo en 29 nov.
8. **¿Por dónde empezar?** En escritorio quedaron 6 píldoras en 2 columnas por 3 filas (el plan dice 2 filas de 3); vale cualquiera de las dos, el resultado va a la derecha. El estado seleccionado es oro relleno. En móvil, píldoras apiladas y resultado debajo.
9. **CTA final.** Casilla de consentimiento sin marcar (corregido). Stitch inventó la frase «Sin buscarle, sin perderte ninguno.»: aceptable en voz JDN, pero queda a criterio del equipo. El enlace de privacidad usa `font-semibold` (600) en escritorio y hay un `font-medium` en móvil: el plan prohíbe esos pesos; usar 700 o 400. En móvil, el formulario apilado; en escritorio, campo y botón en una línea dentro de una píldora blanca.
10. **Estado sin configuración.** Stitch no diseñó el estado del plan D6 en que el formulario se oculta y se ofrece WhatsApp, ni los estados de éxito y error del formulario, ni el estado «Feliz Navidad» de Hoy toca, ni el reproductor sticky. Se construyen con la misma anatomía (tarjeta translúcida, píldoras).
11. **Enlaces `href="#…"`.** El HTML de Stitch usa anclas `#hoy-toca`, `#la-ruta` y `href="#"`. El plan las prohíbe (el sitio tiene `<base href="/">`): usar `<button>` con `scrollIntoView`.
12. **Tailwind y Material Symbols.** El HTML exportado carga `cdn.tailwindcss.com` y la fuente de Material Symbols. Es solo referencia: la implementación es CSS puro con prefijo `#jdn-dic`, sin Tailwind ni fuentes de iconos. Ver `DESIGN.md` para los valores traducidos.
13. **Número del calendario.** El «30» usa Alegreya 700, que por defecto dibuja cifras elzevirianas (el «3» baja de la línea). Si se quiere cifra alineada, `font-variant-numeric: lining-nums`.
14. **Encabezado del hero en móvil.** El rótulo «JUAN DIEGO NETWORK · ADVIENTO Y NAVIDAD 2026» se parte en dos líneas a 390 px; acortar el tracking o el texto.

## Capa de movimiento

Stitch no genera animación. Todo lo de la sección 3 «Movimiento» se construye encima del diseño, sin cambiar composición: parpadeo y paralaje de estrellas (canvas propio), hilo dorado que se dibuja con el scroll (`stroke-dashoffset`), fondo que pasa de noche a amanecer según el avance, cintas de portadas en marquee CSS (dos sentidos en escritorio, una en móvil), inclinación 3D de portadas al pasar el cursor y entrada escalonada. El pulso del nodo actual de la ruta (`animate-ping` en el HTML de Stitch) se traduce a un `@keyframes` propio. Todo se apaga con `prefers-reduced-motion`.

## Prompts exactos

Textos enviados tal cual. Única alteración: donde el prompt contenía el carácter de raya larga (U+2014) para prohibirlo, aquí se escribe `[raya larga]`.

### Sistema de diseño (`create_design_system`, campo `designMd`)

```text
# JDN Diciembre 2026: "De la noche del Tepeyac al amanecer de Navidad"

Brand: Juan Diego Network (JDN), Catholic Spanish-language podcast network.

## Fonts (Google Fonts)
- Headlines: **Alegreya** 700. Taglines/quotes: **Alegreya 400 italic**. Never Alegreya 600 or 700 italic.
- Body: **Montserrat** 400 and 700 (300 allowed for large lead text).
- Buttons: pill shape (border-radius 50px / 9999px), label in Alegreya 700.

## Colors
- jd-oro #F2C43D: gold thread, stars, primary button on dark backgrounds (text on it: tinta #232322)
- jd-tinta #232322: text on gold and cream
- jd-oliva #989606: button and links on light backgrounds (hover #8E9205)
- jd-crema #FEFFEC: final dawn background, text on dark backgrounds
- jd-pizarra #333A43: body text on light
- jd-manto #0B2A33 -> #103B46: night (mantle of Our Lady, deep teal blue with gold stars)
- jd-morado #3B1D5E: Advent
- jd-rosa #C8506A: roses of Tepeyac
- jd-rojo #B3282D: Christmas, minimal accents
- Season backgrounds: terracota #8A3B1E, rojo profundo #7A1A1F, marino #101B4A, alba #E8A598

## Mood
Dark mode first. The page is a night walk under a starry mantle that slowly dawns into warm cream at the end. Real podcast cover art is the hero of every section: large, glowing, square, with soft gold glow. Not a SaaS template.
```

### 1. Generación escritorio, tramo 1

```text
Design a stunning, cinematic DESKTOP landing page section (1440px wide) for "Prepárate este diciembre con JDN", the December 2026 listening route of Juan Diego Network. This screen is PART 1 of 3 of one long landing page: Hero + "Hoy toca" + "La ruta del mes".

GOAL: make Latino Catholics in the US and Mexico (many on phones, families, busy in December) feel "I want to press play right now" and follow 13 podcasts from Advent to Christmas. Concept: "From the night of Tepeyac to the dawn of Christmas". The whole page is a walk that starts at night under the Virgin's mantle (deep teal-blue #0B2A33 sprinkled with small gold stars) and slowly dawns toward cream at the end. A thin golden thread (the path) is born in the hero and runs down the page.

BRAND AND STYLE RULES (strict):
- Brand: Juan Diego Network (JDN), a Catholic Spanish-language podcast network. Warm, close, Mexican voice with light humor.
- Fonts from Google Fonts: Alegreya 700 for all headings and pill button labels; Alegreya 400 italic for taglines and quotes; Montserrat 400/700 for body and small caps labels. Do NOT use any other font. Never Alegreya 600 or bold italic.
- Colors: gold #F2C43D (thread, stars, primary button on dark, text on it #232322), ink #232322, olive #989606 (buttons/links on light), cream #FEFFEC (text on dark, final background), slate #333A43 (body text on light), mantle night #0B2A33 to #103B46, Advent purple #3B1D5E, Tepeyac rose #C8506A, Christmas red #B3282D.
- All buttons are pills (border-radius 9999px). Primary on dark = gold fill + ink text. Secondary = 1.5px cream/gold outline.
- Real podcast cover art (square JPG URLs given below) is the protagonist: large, square, rounded 20px, with a soft warm gold glow (box-shadow 0 30px 80px -20px rgba(242,196,61,.45)) and a thin 1px rgba(242,196,61,.35) border. Use the exact image URLs in <img src>. Never use placeholder images or stock photos.
- Decoration only with inline SVG and CSS: tiny gold stars, a thin continuous golden thread (2px line, #F2C43D) that runs vertically down the page connecting sections like a pilgrim's path, fine-line ornaments. No emojis. No em dashes ([raya larga]) anywhere in the copy.
- It must NOT look like a generic SaaS template: no feature grids with icons, no gradient blobs, no stat counters, no testimonial cards. It should feel like a sacred, cinematic, night pilgrimage under the starry mantle of Our Lady of Guadalupe, with editorial typography and generous dark space.
- Language: all copy in Spanish exactly as given (English only where indicated, with a small "EN" badge).

SECTION 1. HERO (full viewport height ~900px, background #0B2A33 with a subtle radial glow of #103B46 and many tiny gold and cream stars of varied sizes, a few brighter four-point stars).
- Small top label in Montserrat 700 uppercase, letter-spacing .2em, gold: "JUAN DIEGO NETWORK · ADVIENTO Y NAVIDAD 2026".
- H1 on the left spanning ~7 of 12 columns, Alegreya 700 about 96px, line-height 1, cream #FEFFEC: "Prepárate este diciembre con JDN" where the single word "diciembre" is in Alegreya 400 ITALIC and gold #F2C43D.
- Subtitle in Alegreya 400 italic 28px cream: "13 podcasts para vivir el Adviento, celebrar a la Virgen de Guadalupe y llegar a Navidad con el corazón listo."
- Paragraph Montserrat 18px, cream at 85% opacity, max-width 560px: "Diciembre se llena de compras, posadas, tráfico y pendientes. Nos consta. Este año te proponemos algo distinto: una selección de podcasts para rezar, aprender y disfrutar en familia, desde el primer día de Adviento hasta la Nochebuena. Elige uno o acompáñanos con todos. Un podcast a la vez."
- Buttons: primary gold pill with a small play triangle icon "Empezar por hoy"; secondary outline pill "Ver los 13 podcasts".
- Across the bottom of the hero, TWO continuous ribbons of the 13 square podcast covers (each ~200px, rounded 20px, glowing), tilted -3 degrees, running edge to edge and bleeding off both sides of the screen, the second row offset. These covers are the visual star of the hero. Use these exact URLs in order: https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg , https://artwork.captivate.fm/a6d01d3b-f6eb-4ba3-b3ce-ed556ec6b515/Adviento-Ingle-s.jpg , https://artwork.captivate.fm/b0c659a7-6d0e-4e01-9d86-d9435d9f33f4/FLYPj04NFMXeQmB7N9_74BF0.jpg , https://artwork.captivate.fm/72bc2aed-14e6-44d9-b62b-4d5a27162557/dJkVTCT8oPVBvpLykzzwPizH.jpeg , https://artwork.captivate.fm/fda9f2aa-26c0-479a-84da-f20ba55d50de/z0sZOFmqVrqa_PVOo7n4pXDn.jpg , https://artwork.captivate.fm/19248a2d-2318-46a6-a095-10a316cfbe51/zhMj5gyvn8iTBkxrt204fZ_x.jpg , https://artwork.captivate.fm/c3554863-a40a-4997-9dc8-4c673ccdd5d6/CoverArt-Final.jpg , https://artwork.captivate.fm/74a0ceb4-8c32-4b58-9f20-03d068410d0c/_wV1qtxOyO8T1y4fP068zoWy.jpg , https://artwork.captivate.fm/a918cee2-10ab-40a6-97d6-09e9821be676/YpPKevO9qHPMdHxsPLPY20Fo.jpeg , https://artwork.captivate.fm/30b0f2ce-28c8-4a43-8666-6568c82a1d2a/hvvM3E2lm25OmH7T-puORtfc.jpg , https://artwork.captivate.fm/2a137b9b-fa64-4707-be21-957ef6f79da0/_fFdLESGEwrdJvRGeBN39EmO.jpg , https://artwork.captivate.fm/34024716-c421-4bf8-9b33-2b6909545549/BBF1l-l613CVkAyZ7SHBbm2c.jpeg , https://artwork.captivate.fm/5f538742-7b4d-4f23-a3cf-48bee8d128a0/WouHuZNn1jH88ocNG-zzerxA.png
- The golden thread starts as a small glowing point under the buttons and descends.

SECTION 2. "HOY TOCA" (same night background #0B2A33, stars continue). Centered card 960px wide, background cream at 8% opacity with backdrop blur, 1px gold border, radius 28px, padding 48px. Left column: a big tear-off calendar page (cream paper, ink text) showing "LUNES" small caps, huge "30" in Alegreya 700 120px, "NOVIEMBRE", with a gold binding strip on top. Above the card, section label "HOY TOCA" gold small caps and heading Alegreya 700 48px cream "Lo de hoy, listo para escuchar". Right column:
  - Celebration line in Alegreya italic gold: "Primera semana de Adviento".
  - MAIN episode row (largest): cover https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg at 120px, podcast name "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego", episode title Alegreya 700 28px "Día 1: ¿Cuál es el Tepeyac de tu vida?", duration "13 min", and a big round gold PLAY button (64px circle with ink triangle). Under it a discreet link "In English: Day 1: Finding Heaven in Your Desolate Places" with EN badge.
  - Small label "TAMBIÉN HOY" with one compact row: cover https://artwork.captivate.fm/2a137b9b-fa64-4707-be21-957ef6f79da0/_fFdLESGEwrdJvRGeBN39EmO.jpg 56px, "Rosario del Día · Misterios Gozosos", "24 min", small play icon.
  - Small label "PARA LA NOCHE" with a crescent moon icon and one compact row: cover https://artwork.captivate.fm/5f538742-7b4d-4f23-a3cf-48bee8d128a0/WouHuZNn1jH88ocNG-zzerxA.png 56px, "Salmozzzz · Salmos 1 al 4", "10 min", small play icon.
  - Footer of the card: outline pill button "¿Te lo mandamos cada mañana?" and a text link "¿Llegaste tarde? Empieza por el Día 1".

SECTION 3. "LA RUTA DEL MES" (background gradient from #0B2A33 at top to Advent purple #3B1D5E at bottom). Label "LA RUTA DEL MES" gold small caps, heading Alegreya 700 48px cream "Del primer día de Adviento a la Nochebuena". The golden thread turns horizontal here and connects 6 round nodes in ONE row, each node a gold circle (the current one glowing larger, filled, with a pulse ring and a "ESTÁS AQUÍ" tag). Under each node: date in Alegreya 700 24px cream, celebration in Alegreya italic gold, and podcasts in Montserrat 14px cream 75%:
  1 (current) "29 nov" · "Empieza el Adviento" · "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego · Advent: Following the Path"
  2 "9 dic" · "Fiesta de San Juan Diego" · "Novena a San Juan Diego · Las Aventuras de Juan Diego"
  3 "12 dic" · "Fiesta de la Virgen de Guadalupe" · "Novena a la Virgen de Guadalupe · Secretos del Tepeyac · Las Aventuras de Juan Diego · Here Is Told" (this node uses rose #C8506A accent with a tiny rose)
  4 "16 al 24 dic" · "Posadas y novena de Navidad" · "Las Posadas · Novena de Navidad · Novena de Navidad para Niños"
  5 "24 y 25 dic" · "Nochebuena y Navidad" · "¡Llegó el Niño Dios!" (Star of Bethlehem node)
  6 "Todos los días" · "Oración diaria y descanso" · "Rosario del Día · Oraciones de la noche · Salmozzzz" (crescent moon node)
End the screen with the purple background and the golden thread continuing down off the bottom edge.
```

### 2. Generación escritorio, tramo 2

```text
Design PART 2 of 3 of a cinematic DESKTOP landing page (1440px wide) for "Prepárate este diciembre con JDN" (Juan Diego Network, Catholic podcasts in Spanish). This part shows the 5 "stations" of the December pilgrimage, each a full-width band with its own background color, accent and fine-line SVG motif. A thin 2px gold #F2C43D thread runs vertically down the center-left of the page through all stations, with a glowing gold node and the station number at the start of each band. The whole page is still NIGHT; colors get slightly warmer station after station.

BRAND AND STYLE RULES (strict):
- Brand: Juan Diego Network (JDN), a Catholic Spanish-language podcast network. Warm, close, Mexican voice with light humor.
- Fonts from Google Fonts: Alegreya 700 for all headings and pill button labels; Alegreya 400 italic for taglines and quotes; Montserrat 400/700 for body and small caps labels. Do NOT use any other font. Never Alegreya 600 or bold italic.
- Colors: gold #F2C43D (thread, stars, primary button on dark, text on it #232322), ink #232322, olive #989606 (buttons/links on light), cream #FEFFEC (text on dark, final background), slate #333A43 (body text on light), mantle night #0B2A33 to #103B46, Advent purple #3B1D5E, Tepeyac rose #C8506A, Christmas red #B3282D.
- All buttons are pills (border-radius 9999px). Primary on dark = gold fill + ink text. Secondary = 1.5px cream/gold outline.
- Real podcast cover art (square JPG URLs given below) is the protagonist: large, square, rounded 20px, with a soft warm gold glow (box-shadow 0 30px 80px -20px rgba(242,196,61,.45)) and a thin 1px rgba(242,196,61,.35) border. Use the exact image URLs in <img src>. Never use placeholder images or stock photos.
- Decoration only with inline SVG and CSS: tiny gold stars, a thin continuous golden thread (2px line, #F2C43D) that runs vertically down the page connecting sections like a pilgrim's path, fine-line ornaments. No emojis. No em dashes ([raya larga]) anywhere in the copy.
- It must NOT look like a generic SaaS template: no feature grids with icons, no gradient blobs, no stat counters, no testimonial cards. It should feel like a sacred, cinematic, night pilgrimage under the starry mantle of Our Lady of Guadalupe, with editorial typography and generous dark space.
- Language: all copy in Spanish exactly as given (English only where indicated, with a small "EN" badge).

PODCAST CARD ANATOMY (use consistently): a vertical card with no heavy box, background rgba(254,255,236,0.06), 1px rgba(242,196,61,0.25) border, radius 28px, padding 24px. The square cover sits at the top, full card width, rounded 20px, with a warm gold glow; on hover it would tilt in 3D. Below: title, italic tagline, description, buttons. Covers must be BIG: in 2-card stations each card is ~520px wide; in 3 and 4-card stations they fill the row.

Each station header: big station number in Alegreya 700 italic outline style or gold (e.g. "01"), small caps label "ESTACIÓN 1", heading Alegreya 700 56px cream, entry line Alegreya 400 italic 24px cream 85%.

STATION 1 · background Advent purple #3B1D5E, accent gold. Motif: an Advent wreath drawn in fine gold line SVG with 4 candles, the first candle lit (small flame glow), placed to the right of the heading.
Heading: "Camina el Adviento". Entry: "Cuatro semanas para preparar el corazón, de la mano de la Virgen de Guadalupe."
Two cards side by side. The second card sits under a small caps gold label "SI EL INGLÉS ES TU PRIMERA LENGUA".
  CARD: cover image https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg (large square, the protagonist of the card); title Alegreya 700 26px: "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego"; tagline Alegreya 400 italic 21px gold-tinted: "Un Adviento de la mano de la Morenita."; description Montserrat 16px cream 80%: "Cada día, un pedacito del Nican Mopohua, una reflexión y un reto práctico. El relato de las apariciones en el Tepeyac se vuelve tu camino hacia la Navidad."; primary pill button: "Empezar el camino"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".
  CARD: cover image https://artwork.captivate.fm/a6d01d3b-f6eb-4ba3-b3ce-ed556ec6b515/Adviento-Ingle-s.jpg (large square, the protagonist of the card) with a small gold "EN" badge on the cover corner; title Alegreya 700 26px: "Advent: Following the Path of Guadalupe and St. Juan Diego"; tagline Alegreya 400 italic 21px gold-tinted: "Advent with Our Lady of Guadalupe, now in English."; description Montserrat 16px cream 80%: "A daily Advent pilgrimage through the Nican Mopohua, the original account of the apparitions. Short reflections and practical challenges to escape the holiday rush and make room for Christ."; primary pill button: "Start listening"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".

STATION 2 · background deep teal #103B46, accent rose #C8506A (thread nodes, tagline color, button outline glow). Motif: Castilian roses drawn in thin rose line art scattered near the heading.
Heading: "Con la Guadalupana y San Juan Diego". Entry: "Rezar, conocer y entender el acontecimiento que cambió la historia de un continente."
Four cards in one row:
  CARD: cover image https://artwork.captivate.fm/b0c659a7-6d0e-4e01-9d86-d9435d9f33f4/FLYPj04NFMXeQmB7N9_74BF0.jpg (large square, the protagonist of the card); title Alegreya 700 26px: "Novena a San Juan Diego"; tagline Alegreya 400 italic 21px gold-tinted: "Prepárate para la fiesta del mensajero del Tepeyac."; description Montserrat 16px cream 80%: "Nueve días de oración junto a San Juan Diego Cuauhtlatoatzin, el indígena humilde que la Virgen eligió como su mensajero. Los católicos latinos nos unimos rumbo a su fiesta."; primary pill button: "Rezar la novena"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".
  CARD: cover image https://artwork.captivate.fm/72bc2aed-14e6-44d9-b62b-4d5a27162557/dJkVTCT8oPVBvpLykzzwPizH.jpeg (large square, the protagonist of the card); title Alegreya 700 26px: "Novena a la Virgen de Guadalupe"; tagline Alegreya 400 italic 21px gold-tinted: "Llega al 12 de diciembre con el corazón listo."; description Montserrat 16px cream 80%: "Los católicos latinos nos unimos a nuestra Madre, Santa María de Guadalupe, en los días previos a su fiesta. Reza con nosotros, estés donde estés."; primary pill button: "Rezar la novena"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".
  CARD: cover image https://artwork.captivate.fm/fda9f2aa-26c0-479a-84da-f20ba55d50de/z0sZOFmqVrqa_PVOo7n4pXDn.jpg (large square, the protagonist of the card); title Alegreya 700 26px: "Secretos del Tepeyac"; tagline Alegreya 400 italic 21px gold-tinted: "¿Existió Juan Diego? ¿Y qué hay de Tonantzin?"; description Montserrat 16px cream 80%: "Con Monseñor Eduardo Chávez como guía, explora las preguntas incómodas, las teorías polémicas y los enigmas del Tepeyac. Una producción de JDN y el Instituto Superior de Estudios Guadalupanos."; primary pill button: "Descubrir los secretos"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".
  CARD: cover image https://artwork.captivate.fm/19248a2d-2318-46a6-a095-10a316cfbe51/zhMj5gyvn8iTBkxrt204fZ_x.jpg (large square, the protagonist of the card) with a small gold "EN" badge on the cover corner; title Alegreya 700 26px: "Here Is Told «The Story of Our Lady of Guadalupe» The Nican Mopohua"; tagline Alegreya 400 italic 21px gold-tinted: "The story of Guadalupe, as it was first told."; description Montserrat 16px cream 80%: "The English version of the Nican Mopohua (“Here is told” in Nahuatl), the text that preserves the encounter between the Mother of God and St. Juan Diego on Tepeyac hill in December 1531."; primary pill button: "Listen now"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".

STATION 3 · background warm terracotta #8A3B1E, accent gold. Motif: playful rounded-stroke nopales (prickly pear cactus) and little hills in cream line art. Cards here are more playful: two LARGE cards, the first rotated -2deg and the second +2deg, like photos on a fridge.
Heading: "Para los peques". Entry: "Para que los niños también vivan diciembre con fe (y con aventura)."
  CARD: cover image https://artwork.captivate.fm/c3554863-a40a-4997-9dc8-4c673ccdd5d6/CoverArt-Final.jpg (large square, the protagonist of the card); title Alegreya 700 26px: "Las Aventuras de Juan Diego"; tagline Alegreya 400 italic 21px gold-tinted: "Acción, misterio y una misión del Cielo."; description Montserrat 16px cream 80%: "Acompaña a Juan Diego y a su amiga Jade desde las pirámides de Tenochtitlán hasta el Cerro del Tepeyac, donde la Señora del Cielo le confía una misión que cambiará la historia."; primary pill button: "Escuchar la aventura"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".
  CARD: cover image https://artwork.captivate.fm/74a0ceb4-8c32-4b58-9f20-03d068410d0c/_wV1qtxOyO8T1y4fP068zoWy.jpg (large square, the protagonist of the card); title Alegreya 700 26px: "Novena de Navidad para Niños"; tagline Alegreya 400 italic 21px gold-tinted: "¡En familia, rumbo a la Navidad!"; description Montserrat 16px cream 80%: "Una novena pensada para que los más pequeños se preparen para recibir al Niño Jesús. Para rezarla juntos, en casa o en el camino."; primary pill button: "Rezar con los niños"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".

STATION 4 · background deep red #7A1A1F, accent gold. Motif: a string of posada paper lanterns (farolitos) hanging across the top in gold line art, and a Star of Bethlehem.
Heading: "Rumbo a Navidad". Entry: "Las últimas noches antes de recibir al Niño Dios."
Two cards side by side:
  CARD: cover image https://artwork.captivate.fm/a918cee2-10ab-40a6-97d6-09e9821be676/YpPKevO9qHPMdHxsPLPY20Fo.jpeg (large square, the protagonist of the card); title Alegreya 700 26px: "Las Posadas +Día a día hasta Navidad+ (feat. Caballeros de Colón)"; tagline Alegreya 400 italic 21px gold-tinted: "Pidamos posada, noche a noche, hasta Navidad."; description Montserrat 16px cream 80%: "Junto con los Caballeros de Colón, acompaña a María y José en su camino a Belén, una noche a la vez. Para vivir la tradición en casa, en tu parroquia o con tu comunidad."; primary pill button: "Ir a la posada"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".
  CARD: cover image https://artwork.captivate.fm/30b0f2ce-28c8-4a43-8666-6568c82a1d2a/hvvM3E2lm25OmH7T-puORtfc.jpg (large square, the protagonist of the card); title Alegreya 700 26px: "Novena de Navidad"; tagline Alegreya 400 italic 21px gold-tinted: "Hagamos espacio para Jesús."; description Montserrat 16px cream 80%: "Nos preparamos en este Adviento para darle la bienvenida a Jesús en nuestro corazón, rezando juntos esta novena de Navidad."; primary pill button: "Rezar la novena"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".

STATION 5 · background navy #101B4A, accent pale gold #F5DD8A. Motif: a large thin crescent moon and still, quiet stars.
Heading: "Todos los días y todas las noches". Entry: "Para que el ajetreo de diciembre no te gane la paz."
Three cards in a row:
  CARD: cover image https://artwork.captivate.fm/2a137b9b-fa64-4707-be21-957ef6f79da0/_fFdLESGEwrdJvRGeBN39EmO.jpg (large square, the protagonist of the card); title Alegreya 700 26px: "Rosario del Día"; tagline Alegreya 400 italic 21px gold-tinted: "El Rosario de cada día, en tu bolsillo."; description Montserrat 16px cream 80%: "Reza el Rosario con los misterios que tocan cada día. En el trayecto, mientras cocinas o con la familia reunida."; primary pill button: "Rezar el Rosario"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".
  CARD: cover image https://artwork.captivate.fm/34024716-c421-4bf8-9b33-2b6909545549/BBF1l-l613CVkAyZ7SHBbm2c.jpeg (large square, the protagonist of the card); title Alegreya 700 26px: "Oraciones de la noche"; tagline Alegreya 400 italic 21px gold-tinted: "Antes de dormir, un momento para Dios."; description Montserrat 16px cream 80%: "Oraciones nocturnas acompañadas de una breve preparación física para meditar. Un buen primer paso para una vida de oración, aunque el día haya sido de locos."; primary pill button: "Orar esta noche"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".
  CARD: cover image https://artwork.captivate.fm/5f538742-7b4d-4f23-a3cf-48bee8d128a0/WouHuZNn1jH88ocNG-zzerxA.png (large square, the protagonist of the card); title Alegreya 700 26px: "Salmozzzz +Descansa con la Palabra de Dios+"; tagline Alegreya 400 italic 21px gold-tinted: "Diciembre cansa. Descansa con la Palabra."; description Montserrat 16px cream 80%: "Vete a dormir rumiando la Palabra del Señor con los Salmos. Con Su Palabra, el ASMR sale sobrando."; primary pill button: "Descansar con los Salmos"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".

Between stations use soft gradient transitions (no hard lines). Generous vertical rhythm: ~140px padding per station. No header, no footer in this part.
```

### 3. Generación escritorio, tramo 3

```text
Design PART 3 of 3 (the ending) of a cinematic DESKTOP landing page (1440px wide) for "Prepárate este diciembre con JDN" (Juan Diego Network, Catholic podcasts in Spanish). The page has been a night pilgrimage under a starry mantle; in this final part THE SKY DAWNS: the background goes from navy night #101B4A at the very top, through a dawn rose #E8A598, to warm cream #FEFFEC at the bottom, like a sunrise on Christmas morning. A thin 2px gold #F2C43D thread (the path) comes down from the top and ends at the final call to action, where a golden sun is rising. Stars fade out as the sky brightens.

BRAND AND STYLE RULES (strict):
- Brand: Juan Diego Network (JDN), a Catholic Spanish-language podcast network. Warm, close, Mexican voice with light humor.
- Fonts from Google Fonts: Alegreya 700 for all headings and pill button labels; Alegreya 400 italic for taglines and quotes; Montserrat 400/700 for body and small caps labels. Do NOT use any other font. Never Alegreya 600 or bold italic.
- Colors: gold #F2C43D (thread, stars, primary button on dark, text on it #232322), ink #232322, olive #989606 (buttons/links on light), cream #FEFFEC (text on dark, final background), slate #333A43 (body text on light), mantle night #0B2A33 to #103B46, Advent purple #3B1D5E, Tepeyac rose #C8506A, Christmas red #B3282D.
- All buttons are pills (border-radius 9999px). Primary on dark = gold fill + ink text. Secondary = 1.5px cream/gold outline.
- Real podcast cover art (square JPG URLs given below) is the protagonist: large, square, rounded 20px, with a soft warm gold glow (box-shadow 0 30px 80px -20px rgba(242,196,61,.45)) and a thin 1px rgba(242,196,61,.35) border. Use the exact image URLs in <img src>. Never use placeholder images or stock photos.
- Decoration only with inline SVG and CSS: tiny gold stars, a thin continuous golden thread (2px line, #F2C43D) that runs vertically down the page connecting sections like a pilgrim's path, fine-line ornaments. No emojis. No em dashes ([raya larga]) anywhere in the copy.
- It must NOT look like a generic SaaS template: no feature grids with icons, no gradient blobs, no stat counters, no testimonial cards. It should feel like a sacred, cinematic, night pilgrimage under the starry mantle of Our Lady of Guadalupe, with editorial typography and generous dark space.
- Language: all copy in Spanish exactly as given (English only where indicated, with a small "EN" badge).
On the light (rose and cream) parts, text is ink #232322 / slate #333A43 and buttons are olive #989606 with cream text, or gold with ink text.

SECTION A. "¿No sabes por dónde empezar?" (background: navy #101B4A fading into dawn rose #E8A598, last stars visible at top). Small caps label "UN EMPUJONCITO", heading Alegreya 700 56px "¿No sabes por dónde empezar?". Layout in two columns: LEFT, six situation buttons as large pills in 2 rows of 3 (Montserrat 16px, outline style, the first one selected/filled gold), each starting with "Si…":
"Tienes 10 minutos al día" · "Vas en el coche con los niños" · "Te preguntan si lo de Guadalupe es cierto" · "Organizas la posada de tu familia o parroquia" · "No puedes dormir de tanto pendiente y evento navideño" · "Tienes familia que habla inglés".
RIGHT, a result card (cream at 10% with gold border, radius 28px) showing the recommendation for the selected situation: label "ESCUCHA", big square cover https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg (240px, glowing), title Alegreya 700 28px "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego", tagline italic "Un Adviento de la mano de la Morenita.", gold pill "Empezar el camino" and a ghost pill "▶ Escucha un adelanto".

SECTION B. "Compartir" (background: dawn rose #E8A598 to cream, text ink #232322, accent olive #989606). Centered. Heading Alegreya 700 56px ink: "Este diciembre, no camines solo." Paragraph Montserrat 18px slate: "Comparte esta página con tu familia, tu grupo de la parroquia o ese amigo que siempre llega corriendo a Navidad. Prepárense juntos." Big pill button in WhatsApp style but brand colored (olive #989606 fill, cream text, WhatsApp glyph): "Compartir por WhatsApp". Below, a preview of the pre-written message as a chat bubble (white-cream bubble, small text): "Encontré esta selección de podcasts de Juan Diego Network para vivir el Adviento, la fiesta de la Virgen de Guadalupe y la Navidad. Hay novenas, posadas, historias para niños y hasta Salmos para dormir. ¡Echémosle ganas juntos!". Then a line: "Síguenos en Instagram, Facebook y YouTube como @juandiegonetwork y cuéntanos con #DiciembreConJDN qué estás escuchando." with small social icons and the hashtag in olive bold.

SECTION C. FINAL CTA "¿Quieres que sea más fácil?" (background cream #FEFFEC). At the top edge of this section a large golden half-sun (semicircle, #F2C43D with soft radial glow and thin rays) rises from the horizon, and the gold thread ends at its center. Heading Alegreya 700 64px ink: "¿Quieres que sea más fácil?" Text Montserrat 18px slate, max 620px, centered: "Cada mañana te llega al correo el episodio exacto de ese día, hasta Navidad. Sin buscarle, sin perderte ninguno." Form on ONE line, centered, 640px: email field (pill, white, 1px ink 20% border, placeholder "tu@correo.com") joined with an olive pill button "Quiero mi episodio diario". Under the form a checkbox line Montserrat 14px: "Acepto recibir el correo diario de diciembre de Juan Diego Network" and a link "Aviso de privacidad" in olive underline. Below, a small row of the 13 tiny round cover thumbnails (40px) as a final farewell, then a small JDN wordmark "Juan Diego Network" in ink with the N in gold, and the phrase in Alegreya italic: "Un podcast a la vez." Covers for thumbnails: https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg , https://artwork.captivate.fm/a6d01d3b-f6eb-4ba3-b3ce-ed556ec6b515/Adviento-Ingle-s.jpg , https://artwork.captivate.fm/b0c659a7-6d0e-4e01-9d86-d9435d9f33f4/FLYPj04NFMXeQmB7N9_74BF0.jpg , https://artwork.captivate.fm/72bc2aed-14e6-44d9-b62b-4d5a27162557/dJkVTCT8oPVBvpLykzzwPizH.jpeg , https://artwork.captivate.fm/fda9f2aa-26c0-479a-84da-f20ba55d50de/z0sZOFmqVrqa_PVOo7n4pXDn.jpg , https://artwork.captivate.fm/19248a2d-2318-46a6-a095-10a316cfbe51/zhMj5gyvn8iTBkxrt204fZ_x.jpg , https://artwork.captivate.fm/c3554863-a40a-4997-9dc8-4c673ccdd5d6/CoverArt-Final.jpg , https://artwork.captivate.fm/74a0ceb4-8c32-4b58-9f20-03d068410d0c/_wV1qtxOyO8T1y4fP068zoWy.jpg , https://artwork.captivate.fm/a918cee2-10ab-40a6-97d6-09e9821be676/YpPKevO9qHPMdHxsPLPY20Fo.jpeg , https://artwork.captivate.fm/30b0f2ce-28c8-4a43-8666-6568c82a1d2a/hvvM3E2lm25OmH7T-puORtfc.jpg , https://artwork.captivate.fm/2a137b9b-fa64-4707-be21-957ef6f79da0/_fFdLESGEwrdJvRGeBN39EmO.jpg , https://artwork.captivate.fm/34024716-c421-4bf8-9b33-2b6909545549/BBF1l-l613CVkAyZ7SHBbm2c.jpeg , https://artwork.captivate.fm/5f538742-7b4d-4f23-a3cf-48bee8d128a0/WouHuZNn1jH88ocNG-zzerxA.png

No site header or footer navigation (the host site already provides them).
```

### 4. Edición escritorio, tramo 2 (`32c86090…` → `25e7ab2a…`)

```text
Refine this screen, keep everything else exactly as it is (copy, colors, card anatomy, thread, motifs):
1. Make the podcast covers much more dominant. Reduce the empty left gutter: keep the gold thread at x≈80px but start the content column at ~150px and let it extend to 1360px (content width ~1210px). In STATION 2 the four cards must fill that width (each ~280px wide) so each square cover is at least 240px. In 2-card stations make each card ~560px wide with a ~500px cover; in STATION 5 each card ~380px with a ~330px cover.
2. Make the station number badge on the thread bigger and more ceremonial: a 72px gold-ringed circle with the number "01"… "05" in Alegreya 700 italic 28px gold, with a soft glow, and the "ESTACIÓN N" pill below it.
3. Make all card titles Alegreya 700 and keep descriptions max 4 lines by tightening line length; align the buttons row to the bottom of each card so all cards in a row share the same baseline.
4. Make the fine-line SVG motifs larger and more beautiful (about 180px): Advent wreath with 4 candles (first lit with a glowing flame), Castilian roses in rose #C8506A, playful nopales and hills, a garland of posada lanterns with a Star of Bethlehem, a large thin crescent moon with still stars. Add a few tiny gold stars scattered in every station background so the night continues.
```

### 5. Edición escritorio, tramo 1 (`88ef9d61…` → `2d45a6c5…`)

```text
Refine this screen, keep all copy, colors, layout and the two tilted cover ribbons exactly as they are:
1. HERO right side (columns 8 to 12) feels empty. Fill it with the Virgin's starry mantle: a large, soft, glowing constellation of gold eight-point stars (like the stars on the mantle of Our Lady of Guadalupe), arranged loosely in an oval/mandorla shape with faint gold rays, very subtle (20 to 40% opacity) so the H1 stays dominant. No photos, no figures, only stars and fine gold lines.
2. Make the hero H1 even bigger and more majestic (about 112px) and keep "diciembre" in Alegreya italic gold.
3. In "HOY TOCA" the calendar page number "30" must be Alegreya 700 (serif), ink #232322, 128px; "LUNES" and "NOVIEMBRE" in Montserrat 700 small caps. Add two small gold binding rings on top of the calendar page.
4. Reduce the empty vertical gap between the "Hoy toca" card and "La ruta del mes" by about half.
5. In "La ruta del mes" make the 6 nodes larger (current node 56px with pulse ring) and give each column's podcast list a little more breathing room. The thread line between nodes should be gold 2px with a soft glow.
```

### 6. Edición escritorio, tramo 3 (`40f1d79b…` → `be25bb67…`)

```text
Refine this screen, keep all copy, colors and the dawn gradient exactly as they are:
1. The consent checkbox in the final form must be UNCHECKED by default (empty box with 1.5px ink 40% border, radius 4px). Consent cannot be pre-checked.
2. Draw the thin 2px gold #F2C43D thread (the pilgrim's path) coming down from the very top of the screen, passing to the left of "¿No sabes por dónde empezar?", curving gently behind the share section and ending exactly at the center of the rising golden sun in the final section, where it merges with a small glowing point.
3. In "¿No sabes por dónde empezar?", arrange the six "Si…" situation pills in a 2-column grid (3 rows) on the left instead of a single column, so the block is shorter and the result card on the right stays at the same height as the grid. Make the cover in the result card larger (280px).
4. The farewell row of 13 tiny covers: make them 56px rounded squares (radius 14px) instead of circles, with a 1px gold border.
```

### 7. Generación móvil, tramo 1

```text
MOBILE LAYOUT (390px wide phone, this overrides any desktop sizes below): 16 to 20px side gutters. Hero: label, then H1 in Alegreya 700 about 48px (word "diciembre" italic gold), subtitle 20px italic, paragraph 16px, buttons full width stacked (gold "Empezar por hoy" first). Below the hero text, ONE single continuous horizontal ribbon of covers (each ~132px, tilted -3deg, bleeding off both edges). "Hoy toca": full-width card; the tear-off calendar becomes a compact horizontal strip at the top of the card (LUNES 30 NOVIEMBRE, "30" Alegreya 700 64px); main episode with cover 88px and a 56px gold play button; also-today and tonight rows compact; buttons stacked full width. "La ruta del mes": a horizontally scrollable lane of the 6 nodes, with the current node (29 nov, ESTÁS AQUÍ) centered and the next node peeking; each node column ~220px wide.

Design a stunning, cinematic MOBILE landing page (390px wide phone) for "Prepárate este diciembre con JDN", the December 2026 listening route of Juan Diego Network. This screen is PART 1 of 3 of one long landing page: Hero + "Hoy toca" + "La ruta del mes".

GOAL: make Latino Catholics in the US and Mexico (many on phones, families, busy in December) feel "I want to press play right now" and follow 13 podcasts from Advent to Christmas. Concept: "From the night of Tepeyac to the dawn of Christmas". The whole page is a walk that starts at night under the Virgin's mantle (deep teal-blue #0B2A33 sprinkled with small gold stars) and slowly dawns toward cream at the end. A thin golden thread (the path) is born in the hero and runs down the page.

BRAND AND STYLE RULES (strict):
- Brand: Juan Diego Network (JDN), a Catholic Spanish-language podcast network. Warm, close, Mexican voice with light humor.
- Fonts from Google Fonts: Alegreya 700 for all headings and pill button labels; Alegreya 400 italic for taglines and quotes; Montserrat 400/700 for body and small caps labels. Do NOT use any other font. Never Alegreya 600 or bold italic.
- Colors: gold #F2C43D (thread, stars, primary button on dark, text on it #232322), ink #232322, olive #989606 (buttons/links on light), cream #FEFFEC (text on dark, final background), slate #333A43 (body text on light), mantle night #0B2A33 to #103B46, Advent purple #3B1D5E, Tepeyac rose #C8506A, Christmas red #B3282D.
- All buttons are pills (border-radius 9999px). Primary on dark = gold fill + ink text. Secondary = 1.5px cream/gold outline.
- Real podcast cover art (square JPG URLs given below) is the protagonist: large, square, rounded 20px, with a soft warm gold glow (box-shadow 0 30px 80px -20px rgba(242,196,61,.45)) and a thin 1px rgba(242,196,61,.35) border. Use the exact image URLs in <img src>. Never use placeholder images or stock photos.
- Decoration only with inline SVG and CSS: tiny gold stars, a thin continuous golden thread (2px line, #F2C43D) that runs vertically down the page connecting sections like a pilgrim's path, fine-line ornaments. No emojis. No em dashes ([raya larga]) anywhere in the copy.
- It must NOT look like a generic SaaS template: no feature grids with icons, no gradient blobs, no stat counters, no testimonial cards. It should feel like a sacred, cinematic, night pilgrimage under the starry mantle of Our Lady of Guadalupe, with editorial typography and generous dark space.
- Language: all copy in Spanish exactly as given (English only where indicated, with a small "EN" badge).

SECTION 1. HERO (full viewport height ~900px, background #0B2A33 with a subtle radial glow of #103B46 and many tiny gold and cream stars of varied sizes, a few brighter four-point stars).
- Small top label in Montserrat 700 uppercase, letter-spacing .2em, gold: "JUAN DIEGO NETWORK · ADVIENTO Y NAVIDAD 2026".
- H1 on the left spanning ~7 of 12 columns, Alegreya 700 about 96px, line-height 1, cream #FEFFEC: "Prepárate este diciembre con JDN" where the single word "diciembre" is in Alegreya 400 ITALIC and gold #F2C43D.
- Subtitle in Alegreya 400 italic 28px cream: "13 podcasts para vivir el Adviento, celebrar a la Virgen de Guadalupe y llegar a Navidad con el corazón listo."
- Paragraph Montserrat 18px, cream at 85% opacity, max-width 560px: "Diciembre se llena de compras, posadas, tráfico y pendientes. Nos consta. Este año te proponemos algo distinto: una selección de podcasts para rezar, aprender y disfrutar en familia, desde el primer día de Adviento hasta la Nochebuena. Elige uno o acompáñanos con todos. Un podcast a la vez."
- Buttons: primary gold pill with a small play triangle icon "Empezar por hoy"; secondary outline pill "Ver los 13 podcasts".
- Across the bottom of the hero, TWO continuous ribbons of the 13 square podcast covers (each ~200px, rounded 20px, glowing), tilted -3 degrees, running edge to edge and bleeding off both sides of the screen, the second row offset. These covers are the visual star of the hero. Use these exact URLs in order: https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg , https://artwork.captivate.fm/a6d01d3b-f6eb-4ba3-b3ce-ed556ec6b515/Adviento-Ingle-s.jpg , https://artwork.captivate.fm/b0c659a7-6d0e-4e01-9d86-d9435d9f33f4/FLYPj04NFMXeQmB7N9_74BF0.jpg , https://artwork.captivate.fm/72bc2aed-14e6-44d9-b62b-4d5a27162557/dJkVTCT8oPVBvpLykzzwPizH.jpeg , https://artwork.captivate.fm/fda9f2aa-26c0-479a-84da-f20ba55d50de/z0sZOFmqVrqa_PVOo7n4pXDn.jpg , https://artwork.captivate.fm/19248a2d-2318-46a6-a095-10a316cfbe51/zhMj5gyvn8iTBkxrt204fZ_x.jpg , https://artwork.captivate.fm/c3554863-a40a-4997-9dc8-4c673ccdd5d6/CoverArt-Final.jpg , https://artwork.captivate.fm/74a0ceb4-8c32-4b58-9f20-03d068410d0c/_wV1qtxOyO8T1y4fP068zoWy.jpg , https://artwork.captivate.fm/a918cee2-10ab-40a6-97d6-09e9821be676/YpPKevO9qHPMdHxsPLPY20Fo.jpeg , https://artwork.captivate.fm/30b0f2ce-28c8-4a43-8666-6568c82a1d2a/hvvM3E2lm25OmH7T-puORtfc.jpg , https://artwork.captivate.fm/2a137b9b-fa64-4707-be21-957ef6f79da0/_fFdLESGEwrdJvRGeBN39EmO.jpg , https://artwork.captivate.fm/34024716-c421-4bf8-9b33-2b6909545549/BBF1l-l613CVkAyZ7SHBbm2c.jpeg , https://artwork.captivate.fm/5f538742-7b4d-4f23-a3cf-48bee8d128a0/WouHuZNn1jH88ocNG-zzerxA.png
- The golden thread starts as a small glowing point under the buttons and descends.

SECTION 2. "HOY TOCA" (same night background #0B2A33, stars continue). Centered card 960px wide, background cream at 8% opacity with backdrop blur, 1px gold border, radius 28px, padding 48px. Left column: a big tear-off calendar page (cream paper, ink text) showing "LUNES" small caps, huge "30" in Alegreya 700 120px, "NOVIEMBRE", with a gold binding strip on top. Above the card, section label "HOY TOCA" gold small caps and heading Alegreya 700 48px cream "Lo de hoy, listo para escuchar". Right column:
  - Celebration line in Alegreya italic gold: "Primera semana de Adviento".
  - MAIN episode row (largest): cover https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg at 120px, podcast name "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego", episode title Alegreya 700 28px "Día 1: ¿Cuál es el Tepeyac de tu vida?", duration "13 min", and a big round gold PLAY button (64px circle with ink triangle). Under it a discreet link "In English: Day 1: Finding Heaven in Your Desolate Places" with EN badge.
  - Small label "TAMBIÉN HOY" with one compact row: cover https://artwork.captivate.fm/2a137b9b-fa64-4707-be21-957ef6f79da0/_fFdLESGEwrdJvRGeBN39EmO.jpg 56px, "Rosario del Día · Misterios Gozosos", "24 min", small play icon.
  - Small label "PARA LA NOCHE" with a crescent moon icon and one compact row: cover https://artwork.captivate.fm/5f538742-7b4d-4f23-a3cf-48bee8d128a0/WouHuZNn1jH88ocNG-zzerxA.png 56px, "Salmozzzz · Salmos 1 al 4", "10 min", small play icon.
  - Footer of the card: outline pill button "¿Te lo mandamos cada mañana?" and a text link "¿Llegaste tarde? Empieza por el Día 1".

SECTION 3. "LA RUTA DEL MES" (background gradient from #0B2A33 at top to Advent purple #3B1D5E at bottom). Label "LA RUTA DEL MES" gold small caps, heading Alegreya 700 48px cream "Del primer día de Adviento a la Nochebuena". The golden thread turns horizontal here and connects 6 round nodes in ONE row, each node a gold circle (the current one glowing larger, filled, with a pulse ring and a "ESTÁS AQUÍ" tag). Under each node: date in Alegreya 700 24px cream, celebration in Alegreya italic gold, and podcasts in Montserrat 14px cream 75%:
  1 (current) "29 nov" · "Empieza el Adviento" · "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego · Advent: Following the Path"
  2 "9 dic" · "Fiesta de San Juan Diego" · "Novena a San Juan Diego · Las Aventuras de Juan Diego"
  3 "12 dic" · "Fiesta de la Virgen de Guadalupe" · "Novena a la Virgen de Guadalupe · Secretos del Tepeyac · Las Aventuras de Juan Diego · Here Is Told" (this node uses rose #C8506A accent with a tiny rose)
  4 "16 al 24 dic" · "Posadas y novena de Navidad" · "Las Posadas · Novena de Navidad · Novena de Navidad para Niños"
  5 "24 y 25 dic" · "Nochebuena y Navidad" · "¡Llegó el Niño Dios!" (Star of Bethlehem node)
  6 "Todos los días" · "Oración diaria y descanso" · "Rosario del Día · Oraciones de la noche · Salmozzzz" (crescent moon node)
End the screen with the purple background and the golden thread continuing down off the bottom edge.
```

### 8. Generación móvil, tramo 2

```text
MOBILE LAYOUT (390px wide phone, this overrides any desktop layout below): 16px side gutters, the gold thread runs along the left edge at x=20px with station badges (56px) on it; content starts at x=52px. Station headings Alegreya 700 36px, entry 18px italic. Cards are ~300 to 320px wide with the square cover full card width (~280px). STATION 1, 3 and 4: cards STACKED vertically, one under another (station 3 cards keep a slight -2/+2deg tilt). STATION 2 and STATION 5: horizontal swipe carousels showing 1 card and the edge (~40px) of the next card peeking at the right, with small dot indicators below. Buttons: primary pill full card width, then the ghost "Escucha un adelanto" pill, then tiny links. Show full descriptions, never truncate text with ellipsis. Motifs smaller (~96px) next to each heading.

Design PART 2 of 3 of a cinematic MOBILE landing page (390px wide phone) for "Prepárate este diciembre con JDN" (Juan Diego Network, Catholic podcasts in Spanish). This part shows the 5 "stations" of the December pilgrimage, each a full-width band with its own background color, accent and fine-line SVG motif. A thin 2px gold #F2C43D thread runs vertically down the center-left of the page through all stations, with a glowing gold node and the station number at the start of each band. The whole page is still NIGHT; colors get slightly warmer station after station.

BRAND AND STYLE RULES (strict):
- Brand: Juan Diego Network (JDN), a Catholic Spanish-language podcast network. Warm, close, Mexican voice with light humor.
- Fonts from Google Fonts: Alegreya 700 for all headings and pill button labels; Alegreya 400 italic for taglines and quotes; Montserrat 400/700 for body and small caps labels. Do NOT use any other font. Never Alegreya 600 or bold italic.
- Colors: gold #F2C43D (thread, stars, primary button on dark, text on it #232322), ink #232322, olive #989606 (buttons/links on light), cream #FEFFEC (text on dark, final background), slate #333A43 (body text on light), mantle night #0B2A33 to #103B46, Advent purple #3B1D5E, Tepeyac rose #C8506A, Christmas red #B3282D.
- All buttons are pills (border-radius 9999px). Primary on dark = gold fill + ink text. Secondary = 1.5px cream/gold outline.
- Real podcast cover art (square JPG URLs given below) is the protagonist: large, square, rounded 20px, with a soft warm gold glow (box-shadow 0 30px 80px -20px rgba(242,196,61,.45)) and a thin 1px rgba(242,196,61,.35) border. Use the exact image URLs in <img src>. Never use placeholder images or stock photos.
- Decoration only with inline SVG and CSS: tiny gold stars, a thin continuous golden thread (2px line, #F2C43D) that runs vertically down the page connecting sections like a pilgrim's path, fine-line ornaments. No emojis. No em dashes ([raya larga]) anywhere in the copy.
- It must NOT look like a generic SaaS template: no feature grids with icons, no gradient blobs, no stat counters, no testimonial cards. It should feel like a sacred, cinematic, night pilgrimage under the starry mantle of Our Lady of Guadalupe, with editorial typography and generous dark space.
- Language: all copy in Spanish exactly as given (English only where indicated, with a small "EN" badge).

PODCAST CARD ANATOMY (use consistently): a vertical card with no heavy box, background rgba(254,255,236,0.06), 1px rgba(242,196,61,0.25) border, radius 28px, padding 24px. The square cover sits at the top, full card width, rounded 20px, with a warm gold glow; on hover it would tilt in 3D. Below: title, italic tagline, description, buttons. Covers must be BIG: in 2-card stations each card is ~520px wide; in 3 and 4-card stations they fill the row.

Each station header: big station number in Alegreya 700 italic outline style or gold (e.g. "01"), small caps label "ESTACIÓN 1", heading Alegreya 700 56px cream, entry line Alegreya 400 italic 24px cream 85%.

STATION 1 · background Advent purple #3B1D5E, accent gold. Motif: an Advent wreath drawn in fine gold line SVG with 4 candles, the first candle lit (small flame glow), placed to the right of the heading.
Heading: "Camina el Adviento". Entry: "Cuatro semanas para preparar el corazón, de la mano de la Virgen de Guadalupe."
Two cards side by side. The second card sits under a small caps gold label "SI EL INGLÉS ES TU PRIMERA LENGUA".
  CARD: cover image https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg (large square, the protagonist of the card); title Alegreya 700 26px: "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego"; tagline Alegreya 400 italic 21px gold-tinted: "Un Adviento de la mano de la Morenita."; description Montserrat 16px cream 80%: "Cada día, un pedacito del Nican Mopohua, una reflexión y un reto práctico. El relato de las apariciones en el Tepeyac se vuelve tu camino hacia la Navidad."; primary pill button: "Empezar el camino"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".
  CARD: cover image https://artwork.captivate.fm/a6d01d3b-f6eb-4ba3-b3ce-ed556ec6b515/Adviento-Ingle-s.jpg (large square, the protagonist of the card) with a small gold "EN" badge on the cover corner; title Alegreya 700 26px: "Advent: Following the Path of Guadalupe and St. Juan Diego"; tagline Alegreya 400 italic 21px gold-tinted: "Advent with Our Lady of Guadalupe, now in English."; description Montserrat 16px cream 80%: "A daily Advent pilgrimage through the Nican Mopohua, the original account of the apparitions. Short reflections and practical challenges to escape the holiday rush and make room for Christ."; primary pill button: "Start listening"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".

STATION 2 · background deep teal #103B46, accent rose #C8506A (thread nodes, tagline color, button outline glow). Motif: Castilian roses drawn in thin rose line art scattered near the heading.
Heading: "Con la Guadalupana y San Juan Diego". Entry: "Rezar, conocer y entender el acontecimiento que cambió la historia de un continente."
Four cards in one row:
  CARD: cover image https://artwork.captivate.fm/b0c659a7-6d0e-4e01-9d86-d9435d9f33f4/FLYPj04NFMXeQmB7N9_74BF0.jpg (large square, the protagonist of the card); title Alegreya 700 26px: "Novena a San Juan Diego"; tagline Alegreya 400 italic 21px gold-tinted: "Prepárate para la fiesta del mensajero del Tepeyac."; description Montserrat 16px cream 80%: "Nueve días de oración junto a San Juan Diego Cuauhtlatoatzin, el indígena humilde que la Virgen eligió como su mensajero. Los católicos latinos nos unimos rumbo a su fiesta."; primary pill button: "Rezar la novena"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".
  CARD: cover image https://artwork.captivate.fm/72bc2aed-14e6-44d9-b62b-4d5a27162557/dJkVTCT8oPVBvpLykzzwPizH.jpeg (large square, the protagonist of the card); title Alegreya 700 26px: "Novena a la Virgen de Guadalupe"; tagline Alegreya 400 italic 21px gold-tinted: "Llega al 12 de diciembre con el corazón listo."; description Montserrat 16px cream 80%: "Los católicos latinos nos unimos a nuestra Madre, Santa María de Guadalupe, en los días previos a su fiesta. Reza con nosotros, estés donde estés."; primary pill button: "Rezar la novena"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".
  CARD: cover image https://artwork.captivate.fm/fda9f2aa-26c0-479a-84da-f20ba55d50de/z0sZOFmqVrqa_PVOo7n4pXDn.jpg (large square, the protagonist of the card); title Alegreya 700 26px: "Secretos del Tepeyac"; tagline Alegreya 400 italic 21px gold-tinted: "¿Existió Juan Diego? ¿Y qué hay de Tonantzin?"; description Montserrat 16px cream 80%: "Con Monseñor Eduardo Chávez como guía, explora las preguntas incómodas, las teorías polémicas y los enigmas del Tepeyac. Una producción de JDN y el Instituto Superior de Estudios Guadalupanos."; primary pill button: "Descubrir los secretos"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".
  CARD: cover image https://artwork.captivate.fm/19248a2d-2318-46a6-a095-10a316cfbe51/zhMj5gyvn8iTBkxrt204fZ_x.jpg (large square, the protagonist of the card) with a small gold "EN" badge on the cover corner; title Alegreya 700 26px: "Here Is Told «The Story of Our Lady of Guadalupe» The Nican Mopohua"; tagline Alegreya 400 italic 21px gold-tinted: "The story of Guadalupe, as it was first told."; description Montserrat 16px cream 80%: "The English version of the Nican Mopohua (“Here is told” in Nahuatl), the text that preserves the encounter between the Mother of God and St. Juan Diego on Tepeyac hill in December 1531."; primary pill button: "Listen now"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".

STATION 3 · background warm terracotta #8A3B1E, accent gold. Motif: playful rounded-stroke nopales (prickly pear cactus) and little hills in cream line art. Cards here are more playful: two LARGE cards, the first rotated -2deg and the second +2deg, like photos on a fridge.
Heading: "Para los peques". Entry: "Para que los niños también vivan diciembre con fe (y con aventura)."
  CARD: cover image https://artwork.captivate.fm/c3554863-a40a-4997-9dc8-4c673ccdd5d6/CoverArt-Final.jpg (large square, the protagonist of the card); title Alegreya 700 26px: "Las Aventuras de Juan Diego"; tagline Alegreya 400 italic 21px gold-tinted: "Acción, misterio y una misión del Cielo."; description Montserrat 16px cream 80%: "Acompaña a Juan Diego y a su amiga Jade desde las pirámides de Tenochtitlán hasta el Cerro del Tepeyac, donde la Señora del Cielo le confía una misión que cambiará la historia."; primary pill button: "Escuchar la aventura"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".
  CARD: cover image https://artwork.captivate.fm/74a0ceb4-8c32-4b58-9f20-03d068410d0c/_wV1qtxOyO8T1y4fP068zoWy.jpg (large square, the protagonist of the card); title Alegreya 700 26px: "Novena de Navidad para Niños"; tagline Alegreya 400 italic 21px gold-tinted: "¡En familia, rumbo a la Navidad!"; description Montserrat 16px cream 80%: "Una novena pensada para que los más pequeños se preparen para recibir al Niño Jesús. Para rezarla juntos, en casa o en el camino."; primary pill button: "Rezar con los niños"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".

STATION 4 · background deep red #7A1A1F, accent gold. Motif: a string of posada paper lanterns (farolitos) hanging across the top in gold line art, and a Star of Bethlehem.
Heading: "Rumbo a Navidad". Entry: "Las últimas noches antes de recibir al Niño Dios."
Two cards side by side:
  CARD: cover image https://artwork.captivate.fm/a918cee2-10ab-40a6-97d6-09e9821be676/YpPKevO9qHPMdHxsPLPY20Fo.jpeg (large square, the protagonist of the card); title Alegreya 700 26px: "Las Posadas +Día a día hasta Navidad+ (feat. Caballeros de Colón)"; tagline Alegreya 400 italic 21px gold-tinted: "Pidamos posada, noche a noche, hasta Navidad."; description Montserrat 16px cream 80%: "Junto con los Caballeros de Colón, acompaña a María y José en su camino a Belén, una noche a la vez. Para vivir la tradición en casa, en tu parroquia o con tu comunidad."; primary pill button: "Ir a la posada"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".
  CARD: cover image https://artwork.captivate.fm/30b0f2ce-28c8-4a43-8666-6568c82a1d2a/hvvM3E2lm25OmH7T-puORtfc.jpg (large square, the protagonist of the card); title Alegreya 700 26px: "Novena de Navidad"; tagline Alegreya 400 italic 21px gold-tinted: "Hagamos espacio para Jesús."; description Montserrat 16px cream 80%: "Nos preparamos en este Adviento para darle la bienvenida a Jesús en nuestro corazón, rezando juntos esta novena de Navidad."; primary pill button: "Rezar la novena"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".

STATION 5 · background navy #101B4A, accent pale gold #F5DD8A. Motif: a large thin crescent moon and still, quiet stars.
Heading: "Todos los días y todas las noches". Entry: "Para que el ajetreo de diciembre no te gane la paz."
Three cards in a row:
  CARD: cover image https://artwork.captivate.fm/2a137b9b-fa64-4707-be21-957ef6f79da0/_fFdLESGEwrdJvRGeBN39EmO.jpg (large square, the protagonist of the card); title Alegreya 700 26px: "Rosario del Día"; tagline Alegreya 400 italic 21px gold-tinted: "El Rosario de cada día, en tu bolsillo."; description Montserrat 16px cream 80%: "Reza el Rosario con los misterios que tocan cada día. En el trayecto, mientras cocinas o con la familia reunida."; primary pill button: "Rezar el Rosario"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".
  CARD: cover image https://artwork.captivate.fm/34024716-c421-4bf8-9b33-2b6909545549/BBF1l-l613CVkAyZ7SHBbm2c.jpeg (large square, the protagonist of the card); title Alegreya 700 26px: "Oraciones de la noche"; tagline Alegreya 400 italic 21px gold-tinted: "Antes de dormir, un momento para Dios."; description Montserrat 16px cream 80%: "Oraciones nocturnas acompañadas de una breve preparación física para meditar. Un buen primer paso para una vida de oración, aunque el día haya sido de locos."; primary pill button: "Orar esta noche"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".
  CARD: cover image https://artwork.captivate.fm/5f538742-7b4d-4f23-a3cf-48bee8d128a0/WouHuZNn1jH88ocNG-zzerxA.png (large square, the protagonist of the card); title Alegreya 700 26px: "Salmozzzz +Descansa con la Palabra de Dios+"; tagline Alegreya 400 italic 21px gold-tinted: "Diciembre cansa. Descansa con la Palabra."; description Montserrat 16px cream 80%: "Vete a dormir rumiando la Palabra del Señor con los Salmos. Con Su Palabra, el ASMR sale sobrando."; primary pill button: "Descansar con los Salmos"; a small ghost pill "▶ Escucha un adelanto"; and a row of tiny text links "Spotify · Apple · Web".

Between stations use soft gradient transitions (no hard lines). Generous vertical rhythm: ~140px padding per station. No header, no footer in this part.
```

### 9. Generación móvil, tramo 3

```text
MOBILE LAYOUT (390px wide phone, this overrides any desktop layout below): 20px side gutters. "¿No sabes por dónde empezar?": heading 34px; the six "Si…" pills stacked full width (first one selected gold); the result card appears right below the pills, cover 200px. Share: heading 34px centered, WhatsApp pill full width, chat bubble full width. Final CTA: sun semicircle 240px wide at the top of the cream section; heading 38px; form STACKED: email pill field full width, then the olive pill button full width; consent checkbox UNCHECKED by default below. Farewell covers as a single horizontally scrolling row of 48px rounded squares.

Design PART 3 of 3 (the ending) of a cinematic MOBILE landing page (390px wide phone) for "Prepárate este diciembre con JDN" (Juan Diego Network, Catholic podcasts in Spanish). The page has been a night pilgrimage under a starry mantle; in this final part THE SKY DAWNS: the background goes from navy night #101B4A at the very top, through a dawn rose #E8A598, to warm cream #FEFFEC at the bottom, like a sunrise on Christmas morning. A thin 2px gold #F2C43D thread (the path) comes down from the top and ends at the final call to action, where a golden sun is rising. Stars fade out as the sky brightens.

BRAND AND STYLE RULES (strict):
- Brand: Juan Diego Network (JDN), a Catholic Spanish-language podcast network. Warm, close, Mexican voice with light humor.
- Fonts from Google Fonts: Alegreya 700 for all headings and pill button labels; Alegreya 400 italic for taglines and quotes; Montserrat 400/700 for body and small caps labels. Do NOT use any other font. Never Alegreya 600 or bold italic.
- Colors: gold #F2C43D (thread, stars, primary button on dark, text on it #232322), ink #232322, olive #989606 (buttons/links on light), cream #FEFFEC (text on dark, final background), slate #333A43 (body text on light), mantle night #0B2A33 to #103B46, Advent purple #3B1D5E, Tepeyac rose #C8506A, Christmas red #B3282D.
- All buttons are pills (border-radius 9999px). Primary on dark = gold fill + ink text. Secondary = 1.5px cream/gold outline.
- Real podcast cover art (square JPG URLs given below) is the protagonist: large, square, rounded 20px, with a soft warm gold glow (box-shadow 0 30px 80px -20px rgba(242,196,61,.45)) and a thin 1px rgba(242,196,61,.35) border. Use the exact image URLs in <img src>. Never use placeholder images or stock photos.
- Decoration only with inline SVG and CSS: tiny gold stars, a thin continuous golden thread (2px line, #F2C43D) that runs vertically down the page connecting sections like a pilgrim's path, fine-line ornaments. No emojis. No em dashes ([raya larga]) anywhere in the copy.
- It must NOT look like a generic SaaS template: no feature grids with icons, no gradient blobs, no stat counters, no testimonial cards. It should feel like a sacred, cinematic, night pilgrimage under the starry mantle of Our Lady of Guadalupe, with editorial typography and generous dark space.
- Language: all copy in Spanish exactly as given (English only where indicated, with a small "EN" badge).
On the light (rose and cream) parts, text is ink #232322 / slate #333A43 and buttons are olive #989606 with cream text, or gold with ink text.

SECTION A. "¿No sabes por dónde empezar?" (background: navy #101B4A fading into dawn rose #E8A598, last stars visible at top). Small caps label "UN EMPUJONCITO", heading Alegreya 700 56px "¿No sabes por dónde empezar?". Layout in two columns: LEFT, six situation buttons as large pills in 2 rows of 3 (Montserrat 16px, outline style, the first one selected/filled gold), each starting with "Si…":
"Tienes 10 minutos al día" · "Vas en el coche con los niños" · "Te preguntan si lo de Guadalupe es cierto" · "Organizas la posada de tu familia o parroquia" · "No puedes dormir de tanto pendiente y evento navideño" · "Tienes familia que habla inglés".
RIGHT, a result card (cream at 10% with gold border, radius 28px) showing the recommendation for the selected situation: label "ESCUCHA", big square cover https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg (240px, glowing), title Alegreya 700 28px "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego", tagline italic "Un Adviento de la mano de la Morenita.", gold pill "Empezar el camino" and a ghost pill "▶ Escucha un adelanto".

SECTION B. "Compartir" (background: dawn rose #E8A598 to cream, text ink #232322, accent olive #989606). Centered. Heading Alegreya 700 56px ink: "Este diciembre, no camines solo." Paragraph Montserrat 18px slate: "Comparte esta página con tu familia, tu grupo de la parroquia o ese amigo que siempre llega corriendo a Navidad. Prepárense juntos." Big pill button in WhatsApp style but brand colored (olive #989606 fill, cream text, WhatsApp glyph): "Compartir por WhatsApp". Below, a preview of the pre-written message as a chat bubble (white-cream bubble, small text): "Encontré esta selección de podcasts de Juan Diego Network para vivir el Adviento, la fiesta de la Virgen de Guadalupe y la Navidad. Hay novenas, posadas, historias para niños y hasta Salmos para dormir. ¡Echémosle ganas juntos!". Then a line: "Síguenos en Instagram, Facebook y YouTube como @juandiegonetwork y cuéntanos con #DiciembreConJDN qué estás escuchando." with small social icons and the hashtag in olive bold.

SECTION C. FINAL CTA "¿Quieres que sea más fácil?" (background cream #FEFFEC). At the top edge of this section a large golden half-sun (semicircle, #F2C43D with soft radial glow and thin rays) rises from the horizon, and the gold thread ends at its center. Heading Alegreya 700 64px ink: "¿Quieres que sea más fácil?" Text Montserrat 18px slate, max 620px, centered: "Cada mañana te llega al correo el episodio exacto de ese día, hasta Navidad. Sin buscarle, sin perderte ninguno." Form on ONE line, centered, 640px: email field (pill, white, 1px ink 20% border, placeholder "tu@correo.com") joined with an olive pill button "Quiero mi episodio diario". Under the form a checkbox line Montserrat 14px: "Acepto recibir el correo diario de diciembre de Juan Diego Network" and a link "Aviso de privacidad" in olive underline. Below, a small row of the 13 tiny round cover thumbnails (40px) as a final farewell, then a small JDN wordmark "Juan Diego Network" in ink with the N in gold, and the phrase in Alegreya italic: "Un podcast a la vez." Covers for thumbnails: https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg , https://artwork.captivate.fm/a6d01d3b-f6eb-4ba3-b3ce-ed556ec6b515/Adviento-Ingle-s.jpg , https://artwork.captivate.fm/b0c659a7-6d0e-4e01-9d86-d9435d9f33f4/FLYPj04NFMXeQmB7N9_74BF0.jpg , https://artwork.captivate.fm/72bc2aed-14e6-44d9-b62b-4d5a27162557/dJkVTCT8oPVBvpLykzzwPizH.jpeg , https://artwork.captivate.fm/fda9f2aa-26c0-479a-84da-f20ba55d50de/z0sZOFmqVrqa_PVOo7n4pXDn.jpg , https://artwork.captivate.fm/19248a2d-2318-46a6-a095-10a316cfbe51/zhMj5gyvn8iTBkxrt204fZ_x.jpg , https://artwork.captivate.fm/c3554863-a40a-4997-9dc8-4c673ccdd5d6/CoverArt-Final.jpg , https://artwork.captivate.fm/74a0ceb4-8c32-4b58-9f20-03d068410d0c/_wV1qtxOyO8T1y4fP068zoWy.jpg , https://artwork.captivate.fm/a918cee2-10ab-40a6-97d6-09e9821be676/YpPKevO9qHPMdHxsPLPY20Fo.jpeg , https://artwork.captivate.fm/30b0f2ce-28c8-4a43-8666-6568c82a1d2a/hvvM3E2lm25OmH7T-puORtfc.jpg , https://artwork.captivate.fm/2a137b9b-fa64-4707-be21-957ef6f79da0/_fFdLESGEwrdJvRGeBN39EmO.jpg , https://artwork.captivate.fm/34024716-c421-4bf8-9b33-2b6909545549/BBF1l-l613CVkAyZ7SHBbm2c.jpeg , https://artwork.captivate.fm/5f538742-7b4d-4f23-a3cf-48bee8d128a0/WouHuZNn1jH88ocNG-zzerxA.png

No site header or footer navigation (the host site already provides them).
```

### 10. Edición móvil, los tres tramos

```text
Fix these three mobile screens (390px). Keep all copy, colors, covers, card anatomy and section order exactly as they are; only fix the overlaps:
1. The gold thread (the pilgrim's path) must NEVER cross over text, buttons or cards. On every screen, route it as a straight 2px vertical line along the left edge at x=16px (behind everything, z-index below content), or hide it behind cards; where a section heading is centered, the thread stops above the label and resumes below the block.
2. Screen "Las 5 Estaciones" (stations): the station badge (number circle + "ESTACIÓN N" pill) currently overlaps the heading and the italic entry text. Put the badge ABOVE the heading, on its own row: a 48px gold-ringed circle with the number in Alegreya italic, and the "ESTACIÓN N" pill to its right; then the heading (Alegreya 700 34px) and the entry line below, all left-aligned at x=24px with full width for the text. The motif icon goes to the right of the badge row.
3. Screen "Hoy toca / Ruta": the vertical thread segment above "HOY TOCA" must not cut through the label and heading. Also reduce the empty purple space at the end of "La ruta del mes" to 48px.
4. Final screen: keep the consent checkbox unchecked; make the farewell row of 13 small covers a single horizontally scrolling row.
```

### 11. Edición móvil, tramo 3 (`ed2de99e…` → `9ef9c84f…`)

```text
Only one change on this mobile screen, keep everything else identical: REMOVE the curvy golden thread SVG path that crosses over the "Si…" pills, the result card, the share text and the chat bubble. Replace it with a straight, thin (1.5px) gold #F2C43D vertical line at x=12px along the left edge, behind all content, running from the top of the screen down to the top edge of the cream final section, where it bends with a small curve into the center of the rising sun. No line may pass over any text, pill, card or button.
```
