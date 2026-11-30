# Diseño v2 en Stitch: «Hoy toca» + calendario de Adviento, y cierre nuevo

Fecha: 30 nov 2026 · Issue: MAT-77 · Dirección de arte: [`BRIEF.md`](BRIEF.md) · Guía de implementación: [`DESIGN.md`](DESIGN.md)

## Alcance de esta ronda

A mitad de la ronda el cliente redujo el alcance: ya vio la página publicada (v1), le gustó, y para salir en vivo solo pide **dos piezas**:

1. **«Hoy toca» + calendario de Adviento de 27 ventanas**, que sustituye a «La ruta del mes» (la línea con 6 puntos). El hero no se rediseña: se queda como en la v1.
2. **Cierre nuevo**: la página termina en «Este diciembre, no camines solo.» y, debajo, un aviso sereno de «Próximamente: Un correo diario», **sin campo de correo y sin botón**. «¿No sabes por dónde empezar?» va antes, sin cambios respecto a la v1 (no está en estas pantallas).

**Queda pendiente para una ronda posterior** (no se entrega aquí): §1 aureola guadalupana y cerros del Tepeyac en el hero, §2 textura en toda la página, §4 estaciones editoriales (numeral gigante, papel picado, tarjetas horizontales, play sobre portada, disco de vinilo), §5 iconos y tarjetas de «¿No sabes por dónde empezar?», y el estado «día elegido distinto de hoy» de «Hoy toca». Algunas de esas cosas sí se generaron antes del cambio de alcance (ver «Pantallas generadas y descartadas»), pero no se revisaron ni se exportan.

## Proyecto en Stitch

Proyecto existente «JDN Diciembre 2026», id `11461136912887667221`, sistema de diseño `assets/14761843500395760461` (el de la v1). Modelo `GEMINI_3_8_FLASH` en todas las llamadas. No se creó ningún proyecto nuevo.

## Pantallas finales

| Pieza | Dispositivo | Id de pantalla en Stitch | HTML | Captura (portadas reales) |
|---|---|---|---|---|
| Hoy toca + calendario | Escritorio 1440 | `49546817558643cfac4933784b456bf4` | `escritorio-hoy-calendario.html` | `escritorio-hoy-calendario.png` |
| Hoy toca + calendario | Móvil 390 | `525915edc6a94ef288d6240b3f56025e` | `movil-hoy-calendario.html` | `movil-hoy-calendario.png` |
| Cierre (compartir + próximamente) | Escritorio 1440 | `4bbfbee6ab1c43afb5a87ac03be88582` | `escritorio-cierre.html` | `escritorio-cierre.png` |
| Cierre (compartir + próximamente) | Móvil 390 | `6653cc0ab2704c4a97a54de08f7b12a3` | `movil-cierre.html` | `movil-cierre.png` |

**Exportación.** Igual que en la v1: el único cambio al HTML de Stitch fue reponer el `src` de cada `<img>` con la portada real (`portada.original` de `src/data/podcasts.json`), emparejando por `alt`. Todas las imágenes encontraron pareja (3 por pantalla de calendario, 13 por pantalla de cierre). Las capturas se sacaron con Playwright (`chromium.launch()`, ancho 1440 o 390, página completa) a partir de ese HTML. No se guardan las capturas de Stitch: en esta ronda dos de ellas salieron rotas (una sin estilos, a 11 000 px de alto, y otra con la fuente del sistema), mientras que el HTML renderizado localmente era correcto o se corrigió.

## Generaciones gastadas: 12 de 14

| # | Herramienta | Resultado | Estado |
|---|---|---|---|
| 1 | `generate_screen_from_text` escritorio, tramo 1 (hero v2 + Hoy toca + calendario) | `a19a9845b2b640f1b78fbc7c2f43d109` | base de la pieza 1 |
| 2 | `generate_screen_from_text` escritorio, tramo 2 (estaciones) | `45b8733af0d94d6cb1dfa2049505bc10` | fuera de alcance, sin revisar |
| 3 | `generate_screen_from_text` escritorio, tramo 3 (empezar + compartir + CTA) | `027b8feaca6a4e72b65469f8c912074d` | base de la pieza 2 |
| 4 | `generate_screen_from_text` móvil, tramo 1 | `0549ee10267447a1ad9bae2459f98090` | base de la pieza 1 |
| 5 | `generate_screen_from_text` móvil, tramo 2 | `8e03599492454cf8b7faba51e597cd95` | fuera de alcance, sin revisar |
| 6 | `generate_screen_from_text` móvil, tramo 3 | `965f49ff80e74d328caad02e37c59437` | base de la pieza 2 |
| 7 | `edit_screens` sobre 1 (quitar hero, rejilla de 14 columnas, estados) | `49546817558643cfac4933784b456bf4` | **final** |
| 8 | `edit_screens` sobre 4 (quitar hero, sin elipsis, estados) | `525915edc6a94ef288d6240b3f56025e` | **final** |
| 9 | `edit_screens` sobre 3 (quitar «empezar», CTA → próximamente) | `e5baf4927e8a434b8309415bb2706ff6` | intermedia |
| 10 | `edit_screens` sobre 6 (ídem móvil) | `b61c6b8f2be94c86965019dcddf9b58b` | intermedia (estilos rotos) |
| 11 | `edit_screens` sobre 9 (contraste, fila única de miniaturas) | `4bbfbee6ab1c43afb5a87ac03be88582` | **final** |
| 12 | `edit_screens` sobre 10 (restaurar fuentes, botón y globo) | `6653cc0ab2704c4a97a54de08f7b12a3` | **final** |

Las 6 primeras se lanzaron antes del cambio de alcance; después se usaron 6 (el máximo indicado). Sin errores ni timeouts; cada llamada tardó de 2 a 5 minutos. Sin costo: Stitch es gratuito.

## Qué logró Stitch y qué no

Visto en las capturas finales:

**Calendario de Adviento (lo logró en buena parte).** Ventanas en arco de nicho de capilla, 76 × 100 px, en una rejilla estricta de 14 columnas (fila 1: 29 nov a 12 dic; fila 2: 13 a 25 dic). Hoy (30 nov) en oro sólido con brillo y etiqueta «HOY»; futuros en vidrio oscuro con número al 60 %; 12 dic con marco rosa; 25 dic con estrella y marco oro; 24 dic en rojo; farolitos del 16 al 24; velas los domingos. Rótulos de hitos con su línea de corchete del ancho exacto de sus ventanas, leyenda «Ya pasó / Hoy / Por venir» y la línea de «Todos los días» con luna. Se entiende de un vistazo y es claramente mejor que la línea de 6 puntos de la v1.

No logró, o lo hizo mal:
- **Día pasado**: la puerta abierta es un rectángulo verde oscuro girado con `rotateY(-68deg)` que tapa media ventana y se ve tosco. Dibujarla como se describe en `DESIGN.md`.
- **Textos inventados** en los rótulos de hitos: «Tiempo de espera y preparación», «Celebración y acción de gracias», «Preparando el pesebre en familia», y rótulos abreviados («San Juan Diego», «Guadalupe», «Fiesta Guadalupana»). Hay que usar las celebraciones de `contenido.json` (`ruta.hitos[].celebracion`). Ver tabla en `DESIGN.md`.
- El **9 dic** sale resaltado en oro como si fuera otro «hoy»; debe ser un día futuro normal con icono de fiesta.
- **Móvil**: el carril muestra solo 5 ventanas, con un círculo vacío como icono en días sin fiesta y una barrita bajo el «30». Correcto en lo esencial.
- **Hoy toca**: arreglado el desbordamiento de la primera generación, pero la portada principal quedó en 80 px (la v1 tenía 120 px). Subirla a 120 px en escritorio.
- **Estado «día elegido distinto de hoy»** («Lo del 3 de diciembre» + «Volver a hoy»): no se generó por presupuesto. Especificado en `DESIGN.md`.

**Cierre (escritorio lo logró; móvil a medias).** En escritorio: degradado continuo de marino a rosa de alba a crema, título de compartir en tinta sobre rosa con buen contraste, botón oliva de WhatsApp, globo crema, redes, y debajo el sol (360 px) con la estrella de Belén y el aviso «Próximamente / Un correo diario» en tamaño menor, sin caja, con las 13 miniaturas en una fila y la firma. Se lee como un remate sereno que no compite con compartir.

En móvil quedó un defecto que no se pudo corregir sin gastar más: **el título «Este diciembre, no camines solo.» y su párrafo caen sobre la zona morada del degradado (#623F6E) y no se leen**. Además el sol es demasiado grande (220 px de semicírculo lleno que domina la pantalla). Ambas correcciones están en `DESIGN.md`.

**Aureola del hero (fuera de alcance, observación).** En la generación 1 Stitch dibujó una almendra turquesa con estrellas y rayos dorados rectos: se parece más a una mandorla genérica que a la aureola de la tilma (no alterna rayos rectos y ondulados, y no salió la luna). Queda para la próxima ronda, probablemente en SVG propio.

## Prompts exactos

Texto enviado tal cual. En las generaciones, `@@ESTILO@@` se sustituyó por el bloque de estilo común. Las ediciones se enviaron sin ese bloque.

### Bloque de estilo común (`@@ESTILO@@`)

```text
BRAND AND ART DIRECTION (strict, read carefully):
- This is VERSION 2 of an existing design. Version 1 was correct but flat and repetitive. Version 2 must look like a first-class, award-level editorial piece: nocturnal, devotional and festive, unmistakably Mexican, made with craft. It must NOT look like a SaaS template: no feature grids, no generic rounded cards repeated identically, no gradient blobs, no stat counters, no testimonials, no emojis.
- Brand: Juan Diego Network (JDN), Catholic Spanish-language podcast network. Warm, close, Mexican voice.
- Fonts (Google Fonts only): Alegreya 700 for headings, numerals and pill button labels; Alegreya 400 italic for taglines and quotes; Montserrat 400/700 for body and small-caps labels (uppercase, letter-spacing .18em). Never Alegreya 600 or bold italic. No other fonts. No icon fonts if you can draw the icon in inline SVG.
- Color tokens (do not invent others): gold #F2C43D (text on gold: ink #232322), ink #232322, olive #989606, cream #FEFFEC (text on dark), slate #333A43, mantle night #0B2A33 to #103B46, Advent purple #3B1D5E, Tepeyac rose #C8506A, Christmas red #B3282D, terracotta #8A3B1E, deep red #7A1A1F, navy #101B4A, dawn pink #E8A598.
- Texture and depth on EVERY dark background: a fine film grain (inline SVG feTurbulence noise overlay, ~6% opacity, mix-blend overlay), star dust (many tiny gold and cream dots of varied sizes and opacity, a few brighter four-point stars), and a soft dark vignette on the edges (radial-gradient to rgba(0,0,0,.45)).
- Ornaments are inline SVG in fine gold line (1.5px stroke #F2C43D), drawn with care, never clip-art.
- All buttons are pills (radius 9999px). Primary on dark: gold fill, ink text. Secondary: 1.5px cream outline.
- Podcast cover art is the protagonist: square, radius 16px, 1px rgba(242,196,61,.35) border, warm gold glow (box-shadow 0 30px 80px -20px rgba(242,196,61,.45)). Use the exact image URLs given in <img src> with alt = the podcast title. Never placeholders or stock photos.
- Every text below is final copy in Spanish: use it exactly. No lorem ipsum. Never use the long dash character anywhere.
```

### 1. Generación escritorio, tramo 1

```text
Design PART 1 of 3 of a cinematic DESKTOP landing page (1440px wide) for "Prepárate este diciembre con JDN", the December 2026 listening route of Juan Diego Network. Concept: "From the night of Tepeyac to the dawn of Christmas". This part contains, in order: HERO, "HOY TOCA" and "LA RUTA DEL MES" (an Advent calendar of 27 windows). Today is Monday 30 November 2026.

@@ESTILO@@

SECTION 1. HERO (height about 980px, background mantle #0B2A33 with radial glow of #103B46, grain, star dust, vignette).
- RIGHT HALF: a monumental GUADALUPAN AUREOLE like the one on the tilma of Our Lady of Guadalupe, about 640px wide and 1100px tall, centered at x=1050, so it BLEEDS OFF the top and the bottom of the hero (cropped by the hero edges). Anatomy, drawn in inline SVG: a tall almond/mandorla outline; from the outline radiate about 90 golden rays (#F2C43D, from 100% to 40% opacity toward the tips) that ALTERNATE one straight ray and one wavy flame-like ray, rays 60 to 110px long, like the sunburst that surrounds Our Lady on the tilma. Inside the almond: a field of deep turquoise mantle (#0F4C52 fading to #0B2A33 at the center) sprinkled with about 30 small gold EIGHT-POINTED stars. At the bottom of the almond a dark crescent moon (horns pointing up, #071E24 with a thin gold edge). Do NOT draw any face, body or figure of the Virgin: the inside is only the starry mantle. Soft golden glow behind the whole aureole.
- LEFT (columns 1 to 7, starting x=96): small label Montserrat 700 uppercase gold "JUAN DIEGO NETWORK · ADVIENTO Y NAVIDAD 2026". H1 Alegreya 700, 112px, line-height .98, cream: "Prepárate este diciembre con JDN", where only the word "diciembre" is Alegreya 400 ITALIC in gold. Subtitle Alegreya 400 italic 28px cream: "13 podcasts para vivir el Adviento, celebrar a la Virgen de Guadalupe y llegar a Navidad con el corazón listo." Paragraph Montserrat 18px cream 85%, max-width 560px: "Diciembre se llena de compras, posadas, tráfico y pendientes. Nos consta. Este año te proponemos algo distinto: una selección de podcasts para rezar, aprender y disfrutar en familia, desde el primer día de Adviento hasta la Nochebuena. Elige uno o acompáñanos con todos. Un podcast a la vez." Buttons: gold pill with play triangle "Empezar por hoy", cream outline pill "Ver los 13 podcasts".
- HORIZON: at the bottom of the hero, the HILLS OF TEPEYAC as three layered dark silhouettes of soft rounded hills spanning the full width: back plane #134650 at 70% opacity, middle plane #0D323A, front plane #071E24. On the crest of the middle hill, slightly right of center, a SMALL HERMITAGE (ermita: little chapel with a dome, a bell gable and a tiny cross) drawn only in thin gold line, about 70px tall. The aureole's crescent moon sits just above the hills.
- COVER RIBBON resting on the horizon: ONE continuous ribbon of the 13 square covers, 180px each, gap 20px, tilted -3 degrees, bleeding off both sides, sitting on the front hill line, with a long horizontal golden light glow under it (radial ellipse rgba(242,196,61,.35)). Covers in order: https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg (alt "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego"), https://artwork.captivate.fm/a6d01d3b-f6eb-4ba3-b3ce-ed556ec6b515/Adviento-Ingle-s.jpg (alt "Advent: Following the Path of Guadalupe and St. Juan Diego"), https://artwork.captivate.fm/b0c659a7-6d0e-4e01-9d86-d9435d9f33f4/FLYPj04NFMXeQmB7N9_74BF0.jpg (alt "Novena a San Juan Diego"), https://artwork.captivate.fm/72bc2aed-14e6-44d9-b62b-4d5a27162557/dJkVTCT8oPVBvpLykzzwPizH.jpeg (alt "Novena a la Virgen de Guadalupe"), https://artwork.captivate.fm/fda9f2aa-26c0-479a-84da-f20ba55d50de/z0sZOFmqVrqa_PVOo7n4pXDn.jpg (alt "Secretos del Tepeyac"), https://artwork.captivate.fm/19248a2d-2318-46a6-a095-10a316cfbe51/zhMj5gyvn8iTBkxrt204fZ_x.jpg (alt "Here Is Told"), https://artwork.captivate.fm/c3554863-a40a-4997-9dc8-4c673ccdd5d6/CoverArt-Final.jpg (alt "Las Aventuras de Juan Diego"), https://artwork.captivate.fm/74a0ceb4-8c32-4b58-9f20-03d068410d0c/_wV1qtxOyO8T1y4fP068zoWy.jpg (alt "Novena de Navidad para Niños"), https://artwork.captivate.fm/a918cee2-10ab-40a6-97d6-09e9821be676/YpPKevO9qHPMdHxsPLPY20Fo.jpeg (alt "Las Posadas"), https://artwork.captivate.fm/30b0f2ce-28c8-4a43-8666-6568c82a1d2a/hvvM3E2lm25OmH7T-puORtfc.jpg (alt "Novena de Navidad"), https://artwork.captivate.fm/2a137b9b-fa64-4707-be21-957ef6f79da0/_fFdLESGEwrdJvRGeBN39EmO.jpg (alt "Rosario del Día"), https://artwork.captivate.fm/34024716-c421-4bf8-9b33-2b6909545549/BBF1l-l613CVkAyZ7SHBbm2c.jpeg (alt "Oraciones de la noche"), https://artwork.captivate.fm/5f538742-7b4d-4f23-a3cf-48bee8d128a0/WouHuZNn1jH88ocNG-zzerxA.png (alt "Salmozzzz").

SECTION 2. "HOY TOCA" (background continues the night #071E24 to #0B2A33, grain and star dust). Section label "HOY TOCA" gold small caps, heading Alegreya 700 52px cream "Lo de hoy, listo para escuchar". One card 1040px wide, background rgba(254,255,236,.06) with backdrop blur, 1px rgba(242,196,61,.4) border, radius 28px, padding 48px, two columns:
- LEFT: a tear-off calendar page (cream #FEFFEC paper, ink text, slight -2deg tilt, two gold rings on top, soft shadow): "LUNES" small caps, huge "30" Alegreya 700 132px, "NOVIEMBRE". Under it in gold italic "Primera semana de Adviento".
- RIGHT: MAIN episode row (the largest): cover https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg (alt "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego") at 140px with a round 56px gold play button overlapping its bottom-right corner; podcast name small caps "ADVIENTO CAMINANDO CON LA VIRGEN DE GUADALUPE Y SAN JUAN DIEGO"; episode title Alegreya 700 32px "Día 1: ¿Cuál es el Tepeyac de tu vida?"; "13 min". Under it a discreet line with a small "EN" badge: "In English: Day 1: Finding Heaven in Your Desolate Places".
  Then label "TAMBIÉN HOY" and one compact row: cover https://artwork.captivate.fm/2a137b9b-fa64-4707-be21-957ef6f79da0/_fFdLESGEwrdJvRGeBN39EmO.jpg (alt "Rosario del Día") 56px, "Rosario del Día · Misterios Gozosos (lunes y sábados)", "24 min", small gold outline play circle.
  Then label "PARA LA NOCHE" with a tiny crescent moon and one compact row: cover https://artwork.captivate.fm/5f538742-7b4d-4f23-a3cf-48bee8d128a0/WouHuZNn1jH88ocNG-zzerxA.png (alt "Salmozzzz") 56px, "Salmozzzz · Salmos 1 al 4", "10 min", small play circle.
  Card footer: outline pill "¿Te lo mandamos cada mañana?" and text link "¿Llegaste tarde? Empieza por el Día 1".

SECTION 3. "LA RUTA DEL MES" as an ADVENT CALENDAR OF 27 WINDOWS (background gradient from #0B2A33 to Advent purple #3B1D5E, grain and star dust). Label "LA RUTA DEL MES" gold small caps, heading Alegreya 700 52px cream "Del primer día de Adviento a la Nochebuena", and a small cream 70% line "Toca un día para ver lo que toca escuchar.".
- The calendar: 27 small windows from Sunday 29 November to Friday 25 December, in TWO ROWS: row 1 = 29 nov to 11 dic (13 windows), row 2 = 12 dic to 25 dic (14 windows). Each window is 84px wide x 104px tall with an ARCHED TOP (like the niche windows of a Mexican chapel), gap 8px, rows centered.
- Window anatomy: a thin gold frame (1px rgba(242,196,61,.5)), the day number centered in Alegreya 700 34px, the short weekday above it in Montserrat 700 10px uppercase ("DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"), and a small 18px fine-line gold icon at the bottom when it is a feast: a CANDLE on the Sundays of Advent (29 nov, 6 dic, 13 dic, 20 dic), a ROSE on 12 dic (rose #C8506A, this window also has a rose-colored frame), a paper LANTERN (farolito) on every day from 16 to 24 dic, a STAR OF BETHLEHEM on 25 dic.
- Three states: PAST (only 29 nov): the window is OPEN, its little door swung open to the left as a thin parallelogram, showing a warm gold-lit interior and the number in ink. TODAY (30 nov): filled gold #F2C43D, ink number, strong gold glow (0 0 40px rgba(242,196,61,.6)), slightly larger (scale 1.08) and a small tag above it "HOY". FUTURE (1 dic onward): dark glass rgba(254,255,236,.04), number in cream at 55% opacity, icons at 60%.
- MILESTONE LABELS: above the windows, thin gold brackets spanning their stretch of days, each with the date in Alegreya 700 18px cream and the celebration in Alegreya italic 16px gold: over 29 nov to 8 dic "29 nov · Empieza el Adviento"; over 9 to 11 dic "9 dic · Fiesta de San Juan Diego"; over 12 to 15 dic "12 dic · Fiesta de la Virgen de Guadalupe" (in rose); over 16 to 23 dic "16 al 24 dic · Posadas y novena de Navidad"; over 24 and 25 dic "24 y 25 dic · Nochebuena y Navidad". Under the whole calendar, a full-width thin gold line with a crescent moon and the label "Todos los días · Oración diaria y descanso: Rosario del Día, Oraciones de la noche y Salmozzzz".
End the screen in Advent purple.
```

### 2. Generación escritorio, tramo 2 (fuera de alcance)

```text
Design PART 2 of 3 of a cinematic DESKTOP landing page (1440px wide) for "Prepárate este diciembre con JDN" (Juan Diego Network, Catholic podcasts in Spanish). This part shows the 5 STATIONS of the December pilgrimage, each a full-width band with its own night color. Each station must have a DIFFERENT editorial composition: they must be easy to tell apart at a glance.

@@ESTILO@@

COMMON ANATOMY OF EVERY STATION (band with padding 140px top, 120px bottom, content width 1200px centered):
- PAPEL PICADO GARLAND as the top crown of the band: a full-width string (thin gold line sagging slightly) with a row of small rectangular papel picado flags about 56px wide x 64px tall, drawn ONLY in fine gold outline with cut-out patterns (little stars, flowers, diamonds, a scalloped bottom edge), 8px apart, at 70% opacity.
- GIANT NUMERAL behind the title: "01", "02", "03", "04", "05" in Alegreya 700 at 260px, ONLY a gold outline stroke (1.5px #F2C43D, fill transparent) at 22% opacity, placed top-left, partly behind the label and title.
- Over it: small caps gold label "ESTACIÓN 1 · TIEMPO DE ESPERA Y LUZ" (etc.), title Alegreya 700 64px cream, entry line Alegreya italic 24px cream 85%.
- PLAY ON COVER: every cover has a round GOLD play button 56px (gold fill, ink triangle, shadow 0 8px 24px rgba(0,0,0,.4)) overlapping the bottom-right corner of the cover, 16px inside. This button is "Escucha un adelanto" (aria-label). The card itself also has the main pill button with its exact text and small links "Spotify · Apple · Web".

STATION 1 (background Advent purple #3B1D5E, accent gold). Label "ESTACIÓN 1 · TIEMPO DE ESPERA Y LUZ". Title "Camina el Adviento". Entry "Cuatro semanas para preparar el corazón, de la mano de la Virgen de Guadalupe." Motif at right of title: an Advent wreath in fine gold line with 4 candles, the first one lit (three purple, one rose).
Layout: TWO HORIZONTAL CARDS stacked vertically, each 1200px wide: cover 300px on the LEFT, text on the right. Right side: title Alegreya 700 32px; the tagline BIG as a quote in Alegreya italic 30px gold with an oversized opening quotation mark; description Montserrat 17px cream 85%; buttons row.
  Card A: cover https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg alt "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego". Title "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego". Quote "Un Adviento de la mano de la Morenita." Description "Cada día, un pedacito del Nican Mopohua, una reflexión y un reto práctico. El relato de las apariciones en el Tepeyac se vuelve tu camino hacia la Navidad." Button gold pill "Empezar el camino".
  Small gold label between both cards: "Si el inglés es tu primera lengua".
  Card B (mirrored: cover on the RIGHT): cover https://artwork.captivate.fm/a6d01d3b-f6eb-4ba3-b3ce-ed556ec6b515/Adviento-Ingle-s.jpg alt "Advent: Following the Path of Guadalupe and St. Juan Diego", "EN" badge. Title "Advent: Following the Path of Guadalupe and St. Juan Diego". Quote "Advent with Our Lady of Guadalupe, now in English." Description "A daily Advent pilgrimage through the Nican Mopohua, the original account of the apparitions. Short reflections and practical challenges to escape the holiday rush and make room for Christ." Button "Start listening".

STATION 2 (background deep teal #103B46, accent rose #C8506A). Label "ESTACIÓN 2 · LA SEÑORA DEL TEPEYAC". Title "Con la Guadalupana y San Juan Diego". Entry "Rezar, conocer y entender el acontecimiento que cambió la historia de un continente." Motif: Castilian roses in fine rose line.
Layout: COMPACT GRID of 4 vertical cards in one row (each ~285px): cover on top (square, full card width, play button on it), title Alegreya 700 22px, tagline Alegreya italic 18px rose, full description Montserrat 15px (never truncated), button at the bottom.
  1 cover https://artwork.captivate.fm/b0c659a7-6d0e-4e01-9d86-d9435d9f33f4/FLYPj04NFMXeQmB7N9_74BF0.jpg alt "Novena a San Juan Diego". "Novena a San Juan Diego" / "Prepárate para la fiesta del mensajero del Tepeyac." / "Nueve días de oración junto a San Juan Diego Cuauhtlatoatzin, el indígena humilde que la Virgen eligió como su mensajero. Los católicos latinos nos unimos rumbo a su fiesta." / "Rezar la novena".
  2 cover https://artwork.captivate.fm/72bc2aed-14e6-44d9-b62b-4d5a27162557/dJkVTCT8oPVBvpLykzzwPizH.jpeg alt "Novena a la Virgen de Guadalupe". "Novena a la Virgen de Guadalupe" / "Llega al 12 de diciembre con el corazón listo." / "Los católicos latinos nos unimos a nuestra Madre, Santa María de Guadalupe, en los días previos a su fiesta. Reza con nosotros, estés donde estés." / "Rezar la novena".
  3 cover https://artwork.captivate.fm/fda9f2aa-26c0-479a-84da-f20ba55d50de/z0sZOFmqVrqa_PVOo7n4pXDn.jpg alt "Secretos del Tepeyac". "Secretos del Tepeyac" / "¿Existió Juan Diego? ¿Y qué hay de Tonantzin?" / "Con Monseñor Eduardo Chávez como guía, explora las preguntas incómodas, las teorías polémicas y los enigmas del Tepeyac. Una producción de JDN y el Instituto Superior de Estudios Guadalupanos." / "Descubrir los secretos".
  4 cover https://artwork.captivate.fm/19248a2d-2318-46a6-a095-10a316cfbe51/zhMj5gyvn8iTBkxrt204fZ_x.jpg alt "Here Is Told". "EN" badge. "Here Is Told «The Story of Our Lady of Guadalupe» The Nican Mopohua" / "The story of Guadalupe, as it was first told." / "The English version of the Nican Mopohua (“Here is told” in Nahuatl), the text that preserves the encounter between the Mother of God and St. Juan Diego on Tepeyac hill in December 1531." / "Listen now".

STATION 3 (background warm terracotta #8A3B1E, accent gold, more playful). Label "ESTACIÓN 3 · FE EN FAMILIA". Title "Para los peques". Entry "Para que los niños también vivan diciembre con fe (y con aventura)." Motif: nopales and little rounded hills in thick rounded gold line.
Layout: TWO HORIZONTAL CARDS stacked vertically, cover 300px left, with a playful slight rotation (-1.5deg and +1.5deg) and the cover overlapping the card edge.
  Card A: cover https://artwork.captivate.fm/c3554863-a40a-4997-9dc8-4c673ccdd5d6/CoverArt-Final.jpg alt "Las Aventuras de Juan Diego". "Las Aventuras de Juan Diego" / quote "Acción, misterio y una misión del Cielo." / "Acompaña a Juan Diego y a su amiga Jade desde las pirámides de Tenochtitlán hasta el Cerro del Tepeyac, donde la Señora del Cielo le confía una misión que cambiará la historia." / "Escuchar la aventura".
  Card B: cover https://artwork.captivate.fm/74a0ceb4-8c32-4b58-9f20-03d068410d0c/_wV1qtxOyO8T1y4fP068zoWy.jpg alt "Novena de Navidad para Niños". "Novena de Navidad para Niños" / quote "¡En familia, rumbo a la Navidad!" / "Una novena pensada para que los más pequeños se preparen para recibir al Niño Jesús. Para rezarla juntos, en casa o en el camino." / "Rezar con los niños".

STATION 4 (background deep red #7A1A1F, accent gold). Label "ESTACIÓN 4 · LA NOCHEBUENA SE ACERCA". Title "Rumbo a Navidad". Entry "Las últimas noches antes de recibir al Niño Dios." Motif: a string of glowing paper lanterns (farolitos) and a Star of Bethlehem.
Layout: TWO HORIZONTAL CARDS stacked, cover 300px left, card B mirrored (cover right).
  Card A: cover https://artwork.captivate.fm/a918cee2-10ab-40a6-97d6-09e9821be676/YpPKevO9qHPMdHxsPLPY20Fo.jpeg alt "Las Posadas". "Las Posadas +Día a día hasta Navidad+ (feat. Caballeros de Colón)" / quote "Pidamos posada, noche a noche, hasta Navidad." / "Junto con los Caballeros de Colón, acompaña a María y José en su camino a Belén, una noche a la vez. Para vivir la tradición en casa, en tu parroquia o con tu comunidad." / "Ir a la posada".
  Card B: cover https://artwork.captivate.fm/30b0f2ce-28c8-4a43-8666-6568c82a1d2a/hvvM3E2lm25OmH7T-puORtfc.jpg alt "Novena de Navidad". "Novena de Navidad" / quote "Hagamos espacio para Jesús." / "Nos preparamos en este Adviento para darle la bienvenida a Jesús en nuestro corazón, rezando juntos esta novena de Navidad." / "Rezar la novena".

STATION 5 (background navy #101B4A, accent pale gold #F6DC8A, quiet). Label "ESTACIÓN 5 · PAZ Y CONTEMPLACIÓN". Title "Todos los días y todas las noches". Entry "Para que el ajetreo de diciembre no te gane la paz." Motif: a large thin crescent moon and still stars.
Layout: COMPACT GRID of 3 vertical cards in one row (each ~380px), same anatomy as station 2.
  1 cover https://artwork.captivate.fm/2a137b9b-fa64-4707-be21-957ef6f79da0/_fFdLESGEwrdJvRGeBN39EmO.jpg alt "Rosario del Día". "Rosario del Día" / "El Rosario de cada día, en tu bolsillo." / "Reza el Rosario con los misterios que tocan cada día. En el trayecto, mientras cocinas o con la familia reunida." / "Rezar el Rosario".
  2 cover https://artwork.captivate.fm/34024716-c421-4bf8-9b33-2b6909545549/BBF1l-l613CVkAyZ7SHBbm2c.jpeg alt "Oraciones de la noche". "Oraciones de la noche" / "Antes de dormir, un momento para Dios." / "Oraciones nocturnas acompañadas de una breve preparación física para meditar. Un buen primer paso para una vida de oración, aunque el día haya sido de locos." / "Orar esta noche".
  3 cover https://artwork.captivate.fm/5f538742-7b4d-4f23-a3cf-48bee8d128a0/WouHuZNn1jH88ocNG-zzerxA.png alt "Salmozzzz". "Salmozzzz +Descansa con la Palabra de Dios+" / "Diciembre cansa. Descansa con la Palabra." / "Vete a dormir rumiando la Palabra del Señor con los Salmos. Con Su Palabra, el ASMR sale sobrando." / "Descansar con los Salmos".
```

### 3. Generación escritorio, tramo 3

```text
Design PART 3 of 3 of a cinematic DESKTOP landing page (1440px wide) for "Prepárate este diciembre con JDN" (Juan Diego Network, Catholic podcasts in Spanish). This is the DAWN: the night walk ends and the sky clears from navy to dawn pink to warm cream. Sections in order: "¿NO SABES POR DÓNDE EMPEZAR?", "COMPARTIR" and the FINAL CTA with the rising sun and the Star of Bethlehem.

@@ESTILO@@
(In this part grain and star dust fade out as the background gets light; on light backgrounds text is ink #232322 and buttons are olive #989606 with cream text.)

SECTION 1. "¿NO SABES POR DÓNDE EMPEZAR?" (background navy #101B4A at the top, still night, star dust). Label "UN EMPUJONCITO" gold small caps, title Alegreya 700 56px cream "¿No sabes por dónde empezar?". Two columns:
- LEFT (7 columns): SIX SITUATION CARDS in a 3 x 2 grid (each about 230px wide x 150px tall, radius 20px, background rgba(254,255,236,.05), 1px rgba(242,196,61,.3) border). Each card: a 36px fine-line GOLD ICON at the top-left drawn in inline SVG, then the small caps "SI…" label in gold and the situation in Alegreya 700 20px cream. Cards:
  1 icon CLOCK: "Tienes 10 minutos al día" (SELECTED state: gold fill #F2C43D, ink text and ink icon, small arrow at the right edge pointing to the result)
  2 icon CAR: "Vas en el coche con los niños"
  3 icon QUESTION MARK in a circle: "Te preguntan si lo de Guadalupe es cierto"
  4 icon PAPER LANTERN (farolito): "Organizas la posada de tu familia o parroquia"
  5 icon CRESCENT MOON: "No puedes dormir de tanto pendiente y evento navideño"
  6 icon SPEECH BUBBLE with the letters "EN" inside: "Tienes familia que habla inglés"
- RIGHT (5 columns): the RESULT card for the selected situation, taller, glass background with gold border, radius 28px: small caps "ESCUCHA", cover https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg alt "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego" at 240px with the round gold 56px play button on its bottom-right corner, title Alegreya 700 28px "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego", quote Alegreya italic 22px gold "Un Adviento de la mano de la Morenita.", gold pill "Empezar el camino".

SECTION 2. "COMPARTIR" (background gradient navy #101B4A to dawn pink #E8A598, the sky starts to clear; last faint stars). Centered. Title Alegreya 700 56px ink "Este diciembre, no camines solo." Text Montserrat 18px slate "Comparte esta página con tu familia, tu grupo de la parroquia o ese amigo que siempre llega corriendo a Navidad. Prepárense juntos." Olive pill with WhatsApp glyph "Compartir por WhatsApp". Under it, a message bubble (cream paper, radius 20px, tail at top) with the pre-written message in Alegreya italic 18px: "Encontré esta selección de podcasts de Juan Diego Network para vivir el Adviento, la fiesta de la Virgen de Guadalupe y la Navidad. Hay novenas, posadas, historias para niños y hasta Salmos para dormir. ¡Echémosle ganas juntos!". Then Montserrat 15px: "Síguenos en Instagram, Facebook y YouTube como @juandiegonetwork y cuéntanos con #DiciembreConJDN qué estás escuchando." with the handle and hashtag in bold.

SECTION 3. FINAL CTA (background warm cream #FEFFEC, from dawn pink at the top). At the top edge of this section a big RISING SUN: a gold #F2C43D semicircle about 520px wide rising from a thin olive horizon line, with about 32 long thin gold rays (alternating long and short) around it, and a soft warm halo. Directly ABOVE the sun, centered, the STAR OF BETHLEHEM: an elegant eight-pointed gold star, about 72px, with one long ray pointing down toward the sun, drawn in fine line with a glow. Then centered: label "UN PODCAST A LA VEZ" in olive small caps, title Alegreya 700 64px ink "¿Quieres que sea más fácil?", text Montserrat 19px slate "Cada mañana te llega al correo el episodio exacto de ese día, hasta Navidad.", a white pill form 640px wide containing the email field (placeholder "tu@correo.com", label "Tu correo electrónico") and the olive button "Quiero mi episodio diario" inside the pill. Under it an UNCHECKED checkbox "Acepto recibir el correo diario de diciembre de Juan Diego Network" and a link "Aviso de privacidad" (Montserrat 700, underlined). Final signature in Alegreya italic 22px olive: "Un podcast a la vez."
```

### 4. Generación móvil, tramo 1

```text
Design PART 1 of 3 of a cinematic MOBILE landing page (390px wide) for "Prepárate este diciembre con JDN", the December 2026 listening route of Juan Diego Network. Concept: "From the night of Tepeyac to the dawn of Christmas". This part contains, in order: HERO, "HOY TOCA" and "LA RUTA DEL MES" (an Advent calendar). Today is Monday 30 November 2026. Side padding 20px.

@@ESTILO@@

SECTION 1. HERO (background mantle #0B2A33, grain, star dust, vignette).
- BEHIND THE TITLE, large and faint (35% opacity): a GUADALUPAN AUREOLE like the one on the tilma, about 360px wide and 620px tall, centered, bleeding off the top: a tall almond outline from which about 70 golden rays radiate, ALTERNATING straight rays and wavy flame-like rays; inside the almond a deep turquoise mantle field (#0F4C52) with small gold eight-pointed stars; a dark crescent moon at its base. No face or figure of the Virgin.
- Over it: label Montserrat 700 11px uppercase gold "ADVIENTO Y NAVIDAD 2026". H1 Alegreya 700 52px, line-height 1, cream: "Prepárate este diciembre con JDN", only "diciembre" in Alegreya 400 italic gold. Subtitle Alegreya italic 21px cream: "13 podcasts para vivir el Adviento, celebrar a la Virgen de Guadalupe y llegar a Navidad con el corazón listo." Paragraph Montserrat 16px cream 85%: "Diciembre se llena de compras, posadas, tráfico y pendientes. Nos consta. Este año te proponemos algo distinto: una selección de podcasts para rezar, aprender y disfrutar en familia, desde el primer día de Adviento hasta la Nochebuena. Elige uno o acompáñanos con todos. Un podcast a la vez." Full-width buttons: gold pill "Empezar por hoy" with play triangle, cream outline pill "Ver los 13 podcasts".
- HORIZON: the HILLS OF TEPEYAC as three layered dark silhouettes (#134650 70%, #0D323A, #071E24) with a small HERMITAGE (little chapel with dome and tiny cross) in thin gold line on the middle hill, about 44px tall.
- ONE ribbon of square covers (130px, gap 14px, tilted -3deg, bleeding off both sides) resting on the front hill, with a golden glow under it. Covers: https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg (alt "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego"), https://artwork.captivate.fm/b0c659a7-6d0e-4e01-9d86-d9435d9f33f4/FLYPj04NFMXeQmB7N9_74BF0.jpg (alt "Novena a San Juan Diego"), https://artwork.captivate.fm/72bc2aed-14e6-44d9-b62b-4d5a27162557/dJkVTCT8oPVBvpLykzzwPizH.jpeg (alt "Novena a la Virgen de Guadalupe"), https://artwork.captivate.fm/fda9f2aa-26c0-479a-84da-f20ba55d50de/z0sZOFmqVrqa_PVOo7n4pXDn.jpg (alt "Secretos del Tepeyac"), https://artwork.captivate.fm/c3554863-a40a-4997-9dc8-4c673ccdd5d6/CoverArt-Final.jpg (alt "Las Aventuras de Juan Diego").

SECTION 2. "HOY TOCA". Label "HOY TOCA" gold small caps, heading Alegreya 700 36px cream "Lo de hoy, listo para escuchar". A full-width card (glass rgba(254,255,236,.06), 1px gold 40% border, radius 24px, padding 20px):
- A horizontal tear-off calendar strip (cream paper, two gold rings on top): "LUNES" · big "30" Alegreya 700 56px · "NOVIEMBRE". Under it in gold italic "Primera semana de Adviento".
- MAIN episode: cover https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg (alt "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego") at 112px with a round 48px gold play button on its bottom-right corner; small caps "ADVIENTO CAMINANDO CON LA VIRGEN DE GUADALUPE Y SAN JUAN DIEGO"; title Alegreya 700 24px "Día 1: ¿Cuál es el Tepeyac de tu vida?"; "13 min". Line with "EN" badge: "In English: Day 1: Finding Heaven in Your Desolate Places".
- "TAMBIÉN HOY" row: cover https://artwork.captivate.fm/2a137b9b-fa64-4707-be21-957ef6f79da0/_fFdLESGEwrdJvRGeBN39EmO.jpg (alt "Rosario del Día") 48px, "Rosario del Día · Misterios Gozosos (lunes y sábados)", "24 min", play circle.
- "PARA LA NOCHE" with tiny moon: cover https://artwork.captivate.fm/5f538742-7b4d-4f23-a3cf-48bee8d128a0/WouHuZNn1jH88ocNG-zzerxA.png (alt "Salmozzzz") 48px, "Salmozzzz · Salmos 1 al 4", "10 min", play circle.
- Full-width outline pill "¿Te lo mandamos cada mañana?" and link "¿Llegaste tarde? Empieza por el Día 1".

SECTION 3. "LA RUTA DEL MES" as an ADVENT CALENDAR (gradient #0B2A33 to Advent purple #3B1D5E). Label "LA RUTA DEL MES", heading Alegreya 700 36px "Del primer día de Adviento a la Nochebuena", small line "Toca un día para ver lo que toca escuchar."
- A HORIZONTAL SCROLLING RAIL of windows centered on TODAY, bleeding off both sides (show about 5.5 windows: 28 nov is not shown; visible: 29 nov, 30 nov (center), 1 dic, 2 dic, 3 dic, 4 dic partially cut). Each window 64px wide x 84px tall with ARCHED TOP like a chapel niche, thin gold frame, weekday Montserrat 700 9px ("DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE"), number Alegreya 700 28px, small 14px gold icon on feasts (candle on Sundays of Advent).
- States: 29 nov PAST = little door swung open, warm gold interior, ink number, small candle icon. 30 nov TODAY = filled gold, ink number, gold glow, tag "HOY" above it, scale 1.08. Future days = dark glass, cream 55% number.
- Above the rail, the current milestone label with a thin gold bracket: "29 nov · Empieza el Adviento" (Alegreya 700 cream + italic gold). Under the rail a hint with a small arrow "Desliza para ver la ruta" and a row of 6 tiny milestone chips (pill, gold outline, Montserrat 700 11px): "29 nov", "9 dic", "12 dic" (rose), "16 al 24 dic", "24 y 25 dic", "Todos los días".
```

### 5. Generación móvil, tramo 2 (fuera de alcance)

```text
Design PART 2 of 3 of a cinematic MOBILE landing page (390px wide) for "Prepárate este diciembre con JDN" (Juan Diego Network, Catholic podcasts in Spanish). This part shows the 5 STATIONS of the December pilgrimage, each a full-width band with its own night color and a different layout so they are easy to tell apart. Side padding 20px.

@@ESTILO@@

COMMON ANATOMY OF EVERY STATION (padding 96px top, 72px bottom):
- PAPEL PICADO GARLAND crowning the band: a thin gold string sagging slightly with a row of small papel picado flags (~40px x 46px) drawn ONLY in fine gold outline with cut-out patterns (stars, flowers, diamonds, scalloped bottom edge), bleeding off both sides, 70% opacity.
- GIANT NUMERAL "01" to "05" in Alegreya 700 160px, ONLY gold outline stroke (1.5px, transparent fill) at 22% opacity, top-left behind the label and title.
- Small caps gold label, title Alegreya 700 38px cream, entry Alegreya italic 19px cream 85%.
- PLAY ON COVER: every cover has a round gold play button 48px (ink triangle) on its bottom-right corner, 12px inside.

STATIONS 1, 3 and 4 use the HORIZONTAL CARD STACKED for mobile: full-width card, glass background, radius 24px; the cover is large (full card width minus padding, square) on top with the play button; then title Alegreya 700 24px, the tagline as a BIG QUOTE in Alegreya italic 24px gold with an oversized opening quotation mark, description Montserrat 15px cream 85%, full-width gold pill button, small links "Spotify · Apple · Web".
STATIONS 2 and 5 use a HORIZONTAL CAROUSEL of COMPACT cards (each 260px wide, the next card peeking from the right edge): square cover with play button, title Alegreya 700 20px, tagline italic 16px, full description Montserrat 14px, button.

STATION 1 (Advent purple #3B1D5E): "ESTACIÓN 1 · TIEMPO DE ESPERA Y LUZ" / "Camina el Adviento" / "Cuatro semanas para preparar el corazón, de la mano de la Virgen de Guadalupe." Small Advent wreath in gold line (4 candles, first lit).
  Card: cover https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg alt "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego" / "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego" / quote "Un Adviento de la mano de la Morenita." / "Cada día, un pedacito del Nican Mopohua, una reflexión y un reto práctico. El relato de las apariciones en el Tepeyac se vuelve tu camino hacia la Navidad." / "Empezar el camino".
  Gold label "Si el inglés es tu primera lengua", then card: cover https://artwork.captivate.fm/a6d01d3b-f6eb-4ba3-b3ce-ed556ec6b515/Adviento-Ingle-s.jpg alt "Advent: Following the Path of Guadalupe and St. Juan Diego", "EN" badge / "Advent: Following the Path of Guadalupe and St. Juan Diego" / quote "Advent with Our Lady of Guadalupe, now in English." / "A daily Advent pilgrimage through the Nican Mopohua, the original account of the apparitions. Short reflections and practical challenges to escape the holiday rush and make room for Christ." / "Start listening".

STATION 2 (deep teal #103B46, accent rose #C8506A, rose motif): "ESTACIÓN 2 · LA SEÑORA DEL TEPEYAC" / "Con la Guadalupana y San Juan Diego" / "Rezar, conocer y entender el acontecimiento que cambió la historia de un continente." Carousel:
  cover https://artwork.captivate.fm/b0c659a7-6d0e-4e01-9d86-d9435d9f33f4/FLYPj04NFMXeQmB7N9_74BF0.jpg alt "Novena a San Juan Diego" / "Novena a San Juan Diego" / "Prepárate para la fiesta del mensajero del Tepeyac." / "Nueve días de oración junto a San Juan Diego Cuauhtlatoatzin, el indígena humilde que la Virgen eligió como su mensajero. Los católicos latinos nos unimos rumbo a su fiesta." / "Rezar la novena".
  cover https://artwork.captivate.fm/72bc2aed-14e6-44d9-b62b-4d5a27162557/dJkVTCT8oPVBvpLykzzwPizH.jpeg alt "Novena a la Virgen de Guadalupe" / "Novena a la Virgen de Guadalupe" / "Llega al 12 de diciembre con el corazón listo." / "Rezar la novena".
  (then Secretos del Tepeyac and Here Is Told continue off-screen)

STATION 3 (terracotta #8A3B1E, playful, nopales in rounded gold line, cards with slight -1.5deg / +1.5deg tilt): "ESTACIÓN 3 · FE EN FAMILIA" / "Para los peques" / "Para que los niños también vivan diciembre con fe (y con aventura)."
  Card: cover https://artwork.captivate.fm/c3554863-a40a-4997-9dc8-4c673ccdd5d6/CoverArt-Final.jpg alt "Las Aventuras de Juan Diego" / "Las Aventuras de Juan Diego" / quote "Acción, misterio y una misión del Cielo." / "Acompaña a Juan Diego y a su amiga Jade desde las pirámides de Tenochtitlán hasta el Cerro del Tepeyac, donde la Señora del Cielo le confía una misión que cambiará la historia." / "Escuchar la aventura".
  Card: cover https://artwork.captivate.fm/74a0ceb4-8c32-4b58-9f20-03d068410d0c/_wV1qtxOyO8T1y4fP068zoWy.jpg alt "Novena de Navidad para Niños" / "Novena de Navidad para Niños" / quote "¡En familia, rumbo a la Navidad!" / "Una novena pensada para que los más pequeños se preparen para recibir al Niño Jesús. Para rezarla juntos, en casa o en el camino." / "Rezar con los niños".

STATION 4 (deep red #7A1A1F, string of paper lanterns and Star of Bethlehem): "ESTACIÓN 4 · LA NOCHEBUENA SE ACERCA" / "Rumbo a Navidad" / "Las últimas noches antes de recibir al Niño Dios."
  Card: cover https://artwork.captivate.fm/a918cee2-10ab-40a6-97d6-09e9821be676/YpPKevO9qHPMdHxsPLPY20Fo.jpeg alt "Las Posadas" / "Las Posadas +Día a día hasta Navidad+ (feat. Caballeros de Colón)" / quote "Pidamos posada, noche a noche, hasta Navidad." / "Junto con los Caballeros de Colón, acompaña a María y José en su camino a Belén, una noche a la vez. Para vivir la tradición en casa, en tu parroquia o con tu comunidad." / "Ir a la posada".
  Card: cover https://artwork.captivate.fm/30b0f2ce-28c8-4a43-8666-6568c82a1d2a/hvvM3E2lm25OmH7T-puORtfc.jpg alt "Novena de Navidad" / "Novena de Navidad" / quote "Hagamos espacio para Jesús." / "Nos preparamos en este Adviento para darle la bienvenida a Jesús en nuestro corazón, rezando juntos esta novena de Navidad." / "Rezar la novena".

STATION 5 (navy #101B4A, pale gold, big thin crescent moon): "ESTACIÓN 5 · PAZ Y CONTEMPLACIÓN" / "Todos los días y todas las noches" / "Para que el ajetreo de diciembre no te gane la paz." Carousel:
  cover https://artwork.captivate.fm/2a137b9b-fa64-4707-be21-957ef6f79da0/_fFdLESGEwrdJvRGeBN39EmO.jpg alt "Rosario del Día" / "Rosario del Día" / "El Rosario de cada día, en tu bolsillo." / "Reza el Rosario con los misterios que tocan cada día. En el trayecto, mientras cocinas o con la familia reunida." / "Rezar el Rosario".
  cover https://artwork.captivate.fm/34024716-c421-4bf8-9b33-2b6909545549/BBF1l-l613CVkAyZ7SHBbm2c.jpeg alt "Oraciones de la noche" / "Oraciones de la noche" / "Antes de dormir, un momento para Dios." / "Orar esta noche".
  (Salmozzzz continues off-screen)
```

### 6. Generación móvil, tramo 3

```text
Design PART 3 of 3 of a cinematic MOBILE landing page (390px wide) for "Prepárate este diciembre con JDN" (Juan Diego Network, Catholic podcasts in Spanish). This is the DAWN: the sky clears from navy to dawn pink to warm cream. Sections: "¿NO SABES POR DÓNDE EMPEZAR?", "COMPARTIR" and the FINAL CTA with the rising sun and the Star of Bethlehem. Side padding 20px.

@@ESTILO@@
(Grain and star dust fade out as the background gets light; on light backgrounds text is ink #232322 and buttons are olive #989606 with cream text.)

SECTION 1 (navy #101B4A, star dust). Label "UN EMPUJONCITO" gold small caps, title Alegreya 700 36px cream "¿No sabes por dónde empezar?". SIX SITUATION CARDS in a 2-column grid (each ~167px wide x 132px tall, radius 18px, glass background, 1px gold 30% border): a 30px fine-line GOLD ICON in inline SVG at the top-left, small caps "SI…" in gold, situation in Alegreya 700 17px cream:
  1 CLOCK "Tienes 10 minutos al día" (SELECTED: gold fill, ink text and icon)
  2 CAR "Vas en el coche con los niños"
  3 QUESTION MARK in circle "Te preguntan si lo de Guadalupe es cierto"
  4 PAPER LANTERN "Organizas la posada de tu familia o parroquia"
  5 CRESCENT MOON "No puedes dormir de tanto pendiente y evento navideño"
  6 SPEECH BUBBLE with "EN" "Tienes familia que habla inglés"
Below the grid, the RESULT card (glass, gold border, radius 24px): "ESCUCHA", cover https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg alt "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego" at 200px with a 48px round gold play button on its bottom-right corner, title Alegreya 700 24px "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego", quote Alegreya italic 19px gold "Un Adviento de la mano de la Morenita.", full-width gold pill "Empezar el camino".

SECTION 2 "COMPARTIR" (gradient navy to dawn pink #E8A598). Centered. Title Alegreya 700 36px ink "Este diciembre, no camines solo." Text Montserrat 16px slate "Comparte esta página con tu familia, tu grupo de la parroquia o ese amigo que siempre llega corriendo a Navidad. Prepárense juntos." Full-width olive pill with WhatsApp glyph "Compartir por WhatsApp". Message bubble (cream, radius 18px) in Alegreya italic 16px: "Encontré esta selección de podcasts de Juan Diego Network para vivir el Adviento, la fiesta de la Virgen de Guadalupe y la Navidad. Hay novenas, posadas, historias para niños y hasta Salmos para dormir. ¡Echémosle ganas juntos!". Then Montserrat 14px: "Síguenos en Instagram, Facebook y YouTube como @juandiegonetwork y cuéntanos con #DiciembreConJDN qué estás escuchando."

SECTION 3 FINAL CTA (warm cream #FEFFEC). A RISING SUN: gold semicircle ~300px wide rising from a thin olive horizon line, with ~24 thin gold rays alternating long and short and a soft warm halo; directly ABOVE it the STAR OF BETHLEHEM, an elegant eight-pointed gold star ~52px with one long ray pointing down to the sun, fine line with glow. Then centered: label "UN PODCAST A LA VEZ" olive small caps, title Alegreya 700 40px ink "¿Quieres que sea más fácil?", text Montserrat 16px slate "Cada mañana te llega al correo el episodio exacto de ese día, hasta Navidad.", stacked form: label "Tu correo electrónico", white pill field placeholder "tu@correo.com", full-width olive pill "Quiero mi episodio diario", UNCHECKED checkbox "Acepto recibir el correo diario de diciembre de Juan Diego Network" and link "Aviso de privacidad" (Montserrat 700 underlined). Signature Alegreya italic 20px olive "Un podcast a la vez."
```

### 7. Edición escritorio, Hoy toca + calendario

```text
Edit this DESKTOP screen (1440px wide). Scope change: this screen must contain ONLY two sections, "HOY TOCA" and the ADVENT CALENDAR that replaces "La ruta del mes". Keep the art direction, fonts (Alegreya and Montserrat), colors, grain, star dust and vignette. Never use the long dash character.

1. DELETE THE HERO completely (title, aureole, hills, cover ribbon). The screen starts directly with the "HOY TOCA" section on the night mantle background #0B2A33 with grain and star dust, padding-top 120px.

2. HOY TOCA: keep the content and the tear-off calendar page, but FIX THE OVERFLOW: everything must stay inside the card (card 1040px wide, padding 48px, two columns 300px + 1fr, gap 56px). The long podcast name in small caps must wrap to two lines, never overflow or be cut. The "TAMBIÉN HOY" and "PARA LA NOCHE" rows and the footer must end inside the card's right padding. Make the main episode title "Día 1: ¿Cuál es el Tepeyac de tu vida?" Alegreya 700 34px. Keep the whole screen a bit brighter: lighten the vignette so the card and the calendar read clearly.

3. ADVENT CALENDAR ("LA RUTA DEL MES", title "Del primer día de Adviento a la Nochebuena", line "Toca un día para ver lo que toca escuchar."). Keep the arched chapel-niche windows, but rebuild the layout on ONE STRICT 14-COLUMN GRID (each window 76px wide x 100px tall, gap 10px, total width 1204px, centered) so both rows align column by column:
   - Row 1 = 14 windows: DOM 29 nov, LUN 30, MAR 1 dic, MIÉ 2, JUE 3, VIE 4, SÁB 5, DOM 6, LUN 7, MAR 8, MIÉ 9, JUE 10, VIE 11, SÁB 12.
   - Row 2 = 13 windows: DOM 13, LUN 14, MAR 15, MIÉ 16, JUE 17, VIE 18, SÁB 19, DOM 20, LUN 21, MAR 22, MIÉ 23, JUE 24, VIE 25 (the 14th column stays empty).
   - Milestone labels go DIRECTLY ABOVE EACH ROW, each with a thin gold bracket line whose width matches EXACTLY the windows it covers: Row 1: "29 nov · Empieza el Adviento" over columns 1 to 10 (29 nov to 8 dic); "9 dic · San Juan Diego" over columns 11 to 13 (9 to 11 dic); "12 dic · Guadalupe" over column 14 (in rose #C8506A). Row 2: "Fiesta de la Virgen de Guadalupe" continuation over columns 1 to 3 (13 to 15 dic, rose, smaller); "16 al 24 dic · Posadas y novena de Navidad" over columns 4 to 11 (16 to 23 dic); "24 y 25 dic · Nochebuena y Navidad" over columns 12 and 13. Date in Alegreya 700 17px cream, celebration in Alegreya italic 15px gold.
   - Icons 22px, fine gold line, clearly visible: CANDLE on Sundays 29 nov, 6, 13 (rose candle) and 20 dic; ROSE on 12 dic (window with rose frame); PAPER LANTERN (farolito) on 16 to 24 dic; STAR OF BETHLEHEM on 25 dic (window with gold frame and soft glow). Ordinary days have no icon (remove the little dots).
   - THREE STATES clearly different: PAST (29 nov): the little door is swung open to the left (thin parallelogram in perspective, gold edge), and the inside of the niche is dark warm amber (#3A2A10 with inner gold glow), number in gold; it is NOT filled gold. TODAY (30 nov): solid gold fill #F2C43D, ink number, gold glow 0 0 40px rgba(242,196,61,.6), scale 1.08, tag "HOY" above. FUTURE (1 dic onward): dark glass rgba(254,255,236,.05), thin gold frame at 40%, number cream at 60%.
   - Under the calendar: a small legend in Montserrat 12px with three mini windows: "Ya pasó", "Hoy", "Por venir". Then the full-width thin gold line with a crescent moon and "Todos los días · Oración diaria y descanso: Rosario del Día, Oraciones de la noche y Salmozzzz" in Alegreya italic 18px cream 85% (not tracked caps).
End the screen in Advent purple #3B1D5E.
```

### 8. Edición móvil, Hoy toca + calendario

```text
Edit this MOBILE screen (390px wide). Scope change: this screen must contain ONLY two sections, "HOY TOCA" and the ADVENT CALENDAR that replaces "La ruta del mes". Keep the art direction, fonts, colors, grain and star dust. Never use the long dash character.

1. DELETE THE HERO completely (title, aureole, hills, buttons, cover ribbon). The screen starts directly with "HOY TOCA" on the night mantle #0B2A33, padding-top 72px.

2. HOY TOCA: NO TEXT MAY BE TRUNCATED WITH ELLIPSIS. Let the small caps podcast name wrap to 2 or 3 lines ("ADVENTO CAMINANDO..." full: "ADVIENTO CAMINANDO CON LA VIRGEN DE GUADALUPE Y SAN JUAN DIEGO"), "In English: Day 1: Finding Heaven in Your Desolate Places" wraps to two lines, and "Misterios Gozosos (lunes y sábados)" wraps. Keep the rest.

3. ADVENT CALENDAR: keep the horizontal rail centered on today (30 nov) with arched niche windows 64x88px, but:
   - Clearly different states: 29 nov PAST = door swung open to the left as a thin gold-edged parallelogram, inside dark warm amber (#3A2A10) with gold number and a candle icon, NOT filled gold; 30 nov TODAY = solid gold, ink number, glow, "HOY" tag; future = dark glass, cream 60% number.
   - Remove the month line under each window and the small dots; use 18px fine gold icons only on feasts.
   - The rail shows, bleeding off the right edge: 29 nov, 30 nov, 1, 2, 3 dic and part of 4 dic; a soft fade on the right edge suggests more.
   - Above the rail the current milestone with a gold bracket over 29 nov to the right edge: "29 nov · Empieza el Adviento".
   - Below: "Desliza para ver la ruta" with arrow, then the 6 milestone chips in two rows: "29 nov" (active: gold fill, ink text), "9 dic", "12 dic" (rose outline), "16 al 24 dic", "24 y 25 dic", "Todos los días".
   - Add a small legend: three mini windows "Ya pasó", "Hoy", "Por venir".
End in Advent purple #3B1D5E.
```

### 9. Edición escritorio, cierre

```text
Edit this DESKTOP screen (1440px wide). Scope change: this screen is now the NEW ENDING of the page and must contain ONLY two things: the "COMPARTIR" section and, below it, a quiet "PRÓXIMAMENTE" note on the dawn. Keep fonts (Alegreya, Montserrat), colors and art direction. Never use the long dash character.

1. DELETE the "¿No sabes por dónde empezar?" section entirely (it stays as it was in version 1 and is not part of this screen). The screen starts with a short band of navy #101B4A with the last faint stars that fades into the dawn.

2. COMPARTIR is now the climax of the ending. Background: smooth gradient from navy #101B4A at the top to dawn pink #E8A598 at the bottom; place all the text where the background is already light pink so ink text has strong contrast (AA). Title Alegreya 700 64px ink #232322 "Este diciembre, no camines solo." Text Montserrat 19px slate #333A43 max-width 640px "Comparte esta página con tu familia, tu grupo de la parroquia o ese amigo que siempre llega corriendo a Navidad. Prepárense juntos." Olive pill #989606 with cream text and WhatsApp glyph "Compartir por WhatsApp" (large: height 60px). The cream message bubble with the tail pointing up to the button, Alegreya italic 19px: "Encontré esta selección de podcasts de Juan Diego Network para vivir el Adviento, la fiesta de la Virgen de Guadalupe y la Navidad. Hay novenas, posadas, historias para niños y hasta Salmos para dormir. ¡Echémosle ganas juntos!". Then "Síguenos en Instagram, Facebook y YouTube como @juandiegonetwork y cuéntanos con #DiciembreConJDN qué estás escuchando." (handle and hashtag Montserrat 700) and three small ink line icons for Instagram, Facebook and YouTube.

3. The background continues seamlessly (NO hard edge, NO band boundary) from dawn pink into warm cream #FEFFEC. The golden RISING SUN stays (gold semicircle on a thin olive horizon line, thin rays, soft halo) with the Star of Bethlehem above it, but SMALLER and calmer: sun 360px wide. 

4. REPLACE the email CTA completely: NO email field, NO button, NO checkbox. Instead, a SERENE "coming soon" note centered under the sun, visually quieter than the share section (smaller type, lots of air, no card or box):
   - Overline Montserrat 700 12px uppercase letter-spacing .2em olive: "Próximamente"
   - Title Alegreya 700 40px ink: "Un correo diario"
   - Text Alegreya italic 21px slate, max-width 560px: "Cada mañana, el episodio exacto de ese día en tu correo, hasta Navidad. Lo estamos preparando. Mientras tanto, aquí siempre está lo de hoy."
   - Below, a single centered row of 13 small square cover thumbnails (44px, radius 8px, gap 10px, slight shadow), using these exact images in this order, alt = podcast title: https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg (alt "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego"), https://artwork.captivate.fm/a6d01d3b-f6eb-4ba3-b3ce-ed556ec6b515/Adviento-Ingle-s.jpg (alt "Advent: Following the Path of Guadalupe and St. Juan Diego"), https://artwork.captivate.fm/b0c659a7-6d0e-4e01-9d86-d9435d9f33f4/FLYPj04NFMXeQmB7N9_74BF0.jpg (alt "Novena a San Juan Diego"), https://artwork.captivate.fm/72bc2aed-14e6-44d9-b62b-4d5a27162557/dJkVTCT8oPVBvpLykzzwPizH.jpeg (alt "Novena a la Virgen de Guadalupe"), https://artwork.captivate.fm/fda9f2aa-26c0-479a-84da-f20ba55d50de/z0sZOFmqVrqa_PVOo7n4pXDn.jpg (alt "Secretos del Tepeyac"), https://artwork.captivate.fm/19248a2d-2318-46a6-a095-10a316cfbe51/zhMj5gyvn8iTBkxrt204fZ_x.jpg (alt "Here Is Told"), https://artwork.captivate.fm/c3554863-a40a-4997-9dc8-4c673ccdd5d6/CoverArt-Final.jpg (alt "Las Aventuras de Juan Diego"), https://artwork.captivate.fm/74a0ceb4-8c32-4b58-9f20-03d068410d0c/_wV1qtxOyO8T1y4fP068zoWy.jpg (alt "Novena de Navidad para Niños"), https://artwork.captivate.fm/a918cee2-10ab-40a6-97d6-09e9821be676/YpPKevO9qHPMdHxsPLPY20Fo.jpeg (alt "Las Posadas"), https://artwork.captivate.fm/30b0f2ce-28c8-4a43-8666-6568c82a1d2a/hvvM3E2lm25OmH7T-puORtfc.jpg (alt "Novena de Navidad"), https://artwork.captivate.fm/2a137b9b-fa64-4707-be21-957ef6f79da0/_fFdLESGEwrdJvRGeBN39EmO.jpg (alt "Rosario del Día"), https://artwork.captivate.fm/34024716-c421-4bf8-9b33-2b6909545549/BBF1l-l613CVkAyZ7SHBbm2c.jpeg (alt "Oraciones de la noche"), https://artwork.captivate.fm/5f538742-7b4d-4f23-a3cf-48bee8d128a0/WouHuZNn1jH88ocNG-zzerxA.png (alt "Salmozzzz").
   - Signature in Alegreya italic 18px olive: "Juan Diego Network · Un podcast a la vez."
   - Padding-bottom 120px on cream. Nothing else after it.
```

### 10. Edición móvil, cierre

```text
Edit this MOBILE screen (390px wide). Scope change: this screen is now the NEW ENDING of the page and must contain ONLY two things: the "COMPARTIR" section and, below it, a quiet "PRÓXIMAMENTE" note on the dawn. Keep fonts (Alegreya, Montserrat), colors and art direction. Never use the long dash character.

1. DELETE the "¿No sabes por dónde empezar?" section entirely (it stays as it was in version 1 and is not part of this screen). The screen starts with a short band of navy #101B4A with the last faint stars that fades into the dawn.

2. COMPARTIR is now the climax of the ending. Background: smooth gradient from navy #101B4A at the top to dawn pink #E8A598 at the bottom; place all the text where the background is already light pink so ink text has strong contrast (AA). Title Alegreya 700 40px ink #232322 "Este diciembre, no camines solo." Text Montserrat 16px slate #333A43 "Comparte esta página con tu familia, tu grupo de la parroquia o ese amigo que siempre llega corriendo a Navidad. Prepárense juntos." Olive pill #989606 with cream text and WhatsApp glyph "Compartir por WhatsApp" (full width, height 56px). The cream message bubble with the tail pointing up to the button, Alegreya italic 16px: "Encontré esta selección de podcasts de Juan Diego Network para vivir el Adviento, la fiesta de la Virgen de Guadalupe y la Navidad. Hay novenas, posadas, historias para niños y hasta Salmos para dormir. ¡Echémosle ganas juntos!". Then "Síguenos en Instagram, Facebook y YouTube como @juandiegonetwork y cuéntanos con #DiciembreConJDN qué estás escuchando." (handle and hashtag Montserrat 700) and three small ink line icons for Instagram, Facebook and YouTube.

3. The background continues seamlessly (NO hard edge, NO band boundary) from dawn pink into warm cream #FEFFEC. The golden RISING SUN stays (gold semicircle on a thin olive horizon line, thin rays, soft halo) with the Star of Bethlehem above it, but SMALLER and calmer: sun 240px wide. 

4. REPLACE the email CTA completely: NO email field, NO button, NO checkbox. Instead, a SERENE "coming soon" note centered under the sun, visually quieter than the share section (smaller type, lots of air, no card or box):
   - Overline Montserrat 700 12px uppercase letter-spacing .2em olive: "Próximamente"
   - Title Alegreya 700 30px ink: "Un correo diario"
   - Text Alegreya italic 18px slate: "Cada mañana, el episodio exacto de ese día en tu correo, hasta Navidad. Lo estamos preparando. Mientras tanto, aquí siempre está lo de hoy."
   - Below, a centered wrap of 13 small square cover thumbnails in two rows of 7 and 6 (40px, radius 8px, gap 8px, slight shadow), using these exact images in this order, alt = podcast title: https://artwork.captivate.fm/f84078f2-3459-4c9b-a253-f691e3898c00/Cover-Adviento-Guadalupano.jpg (alt "Adviento Caminando con la Virgen de Guadalupe y San Juan Diego"), https://artwork.captivate.fm/a6d01d3b-f6eb-4ba3-b3ce-ed556ec6b515/Adviento-Ingle-s.jpg (alt "Advent: Following the Path of Guadalupe and St. Juan Diego"), https://artwork.captivate.fm/b0c659a7-6d0e-4e01-9d86-d9435d9f33f4/FLYPj04NFMXeQmB7N9_74BF0.jpg (alt "Novena a San Juan Diego"), https://artwork.captivate.fm/72bc2aed-14e6-44d9-b62b-4d5a27162557/dJkVTCT8oPVBvpLykzzwPizH.jpeg (alt "Novena a la Virgen de Guadalupe"), https://artwork.captivate.fm/fda9f2aa-26c0-479a-84da-f20ba55d50de/z0sZOFmqVrqa_PVOo7n4pXDn.jpg (alt "Secretos del Tepeyac"), https://artwork.captivate.fm/19248a2d-2318-46a6-a095-10a316cfbe51/zhMj5gyvn8iTBkxrt204fZ_x.jpg (alt "Here Is Told"), https://artwork.captivate.fm/c3554863-a40a-4997-9dc8-4c673ccdd5d6/CoverArt-Final.jpg (alt "Las Aventuras de Juan Diego"), https://artwork.captivate.fm/74a0ceb4-8c32-4b58-9f20-03d068410d0c/_wV1qtxOyO8T1y4fP068zoWy.jpg (alt "Novena de Navidad para Niños"), https://artwork.captivate.fm/a918cee2-10ab-40a6-97d6-09e9821be676/YpPKevO9qHPMdHxsPLPY20Fo.jpeg (alt "Las Posadas"), https://artwork.captivate.fm/30b0f2ce-28c8-4a43-8666-6568c82a1d2a/hvvM3E2lm25OmH7T-puORtfc.jpg (alt "Novena de Navidad"), https://artwork.captivate.fm/2a137b9b-fa64-4707-be21-957ef6f79da0/_fFdLESGEwrdJvRGeBN39EmO.jpg (alt "Rosario del Día"), https://artwork.captivate.fm/34024716-c421-4bf8-9b33-2b6909545549/BBF1l-l613CVkAyZ7SHBbm2c.jpeg (alt "Oraciones de la noche"), https://artwork.captivate.fm/5f538742-7b4d-4f23-a3cf-48bee8d128a0/WouHuZNn1jH88ocNG-zzerxA.png (alt "Salmozzzz").
   - Signature in Alegreya italic 18px olive: "Juan Diego Network · Un podcast a la vez."
   - Padding-bottom 80px on cream. Nothing else after it.
```

### 11. Edición escritorio, cierre (contraste y miniaturas)

```text
Refine this DESKTOP screen (1440px wide). Keep content, order and texts exactly. Never use the long dash character.
- CONTRAST: the share title "Este diciembre, no camines solo." and its paragraph currently sit on a dark purple-gray part of the gradient and read poorly. Make the navy #101B4A top band shorter (120px, with a few faint gold stars) and reach dawn pink #E8A598 before the title starts, so the ink #232322 title and slate text have strong contrast. Smooth gradient, no hard edges, then from pink to cream #FEFFEC around the sun.
- The WhatsApp pill label must use Alegreya 700 20px cream (not Montserrat).
- The 13 cover thumbnails must be ONE single centered row of 13 (44px each, gap 10px, row width 692px); widen their container so none wraps to a second row.
- Keep the "Próximamente" note quiet and serene as it is. Keep the sun and the Star of Bethlehem.
```

### 12. Edición móvil, cierre (restaurar estilos)

```text
Fix this MOBILE screen (390px wide). Its styling broke: fonts fell back to a system sans, the WhatsApp button lost its fill and the message bubble lost its background. Keep the same content, order and texts exactly, and restore the brand system. Never use the long dash character.
- Fonts from Google Fonts ONLY: titles in Alegreya 700, quotes and the "Próximamente" text in Alegreya 400 italic, body and labels in Montserrat 400/700. Load both fonts with a <link> and set them explicitly on every element. No Inter, no Arial, no system fonts.
- Background: one smooth vertical gradient with NO hard edges: navy #101B4A (top 140px, a few faint gold stars) to dawn pink #E8A598 (by the time the share title appears, so the ink title has strong contrast) to warm cream #FEFFEC (from the sun downward).
- "Este diciembre, no camines solo." Alegreya 700 40px ink #232322, line-height 1.05. Text Montserrat 16px slate #333A43.
- "Compartir por WhatsApp": full-width pill, height 56px, SOLID olive fill #989606, cream #FEFFEC label in Alegreya 700 19px, WhatsApp glyph in cream, soft shadow.
- Message bubble: SOLID cream #FEFFEC background, radius 18px, padding 20px, shadow 0 12px 30px rgba(35,35,34,.12), tail pointing up to the button, Alegreya italic 17px ink.
- Socials line Montserrat 14px slate with @juandiegonetwork and #DiciembreConJDN in Montserrat 700 ink; three ink line icons.
- Sun: gold semicircle 220px wide on a thin olive horizon line, with thin gold rays and a soft halo, the Star of Bethlehem (eight points, fine line, one long ray down) above it. Calm, not dominant.
- "PRÓXIMAMENTE" Montserrat 700 12px olive #989606 tracked .2em; "Un correo diario" Alegreya 700 30px ink; text Alegreya italic 18px slate.
- Keep the 13 cover thumbnails (40px, radius 8px) in two centered rows of 7 and 6, with their current alt texts.
- Signature "Juan Diego Network · Un podcast a la vez." Alegreya italic 17px olive, on one or two balanced lines. Padding-bottom 80px.
```
