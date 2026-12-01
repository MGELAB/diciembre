# Hero v3: rostro de la Virgen de Guadalupe como constelación dorada (Stitch)

Fecha: 1 dic 2026. Pedido del cliente: «en un dorado la silueta perfecta de la Virgen, solo el rostro de la Virgen de Guadalupe, perfecto, pero dibujado en un dorado como si fuera una constelación. ¡Hazlo bien! Y usa Stitch».

Estado: **integrada la B** en el hero (solo escritorio). La A queda como alternativa lista para cambiar.

## Cómo llegó a la página

1. De las dos finalistas se eligió la **B** para publicar: es la más dorada, la de rostro más fino y la que mejor se lee al tamaño del hero (unos 520 px). La A es más «constelación» pero su trazo es tan delgado que a ese tamaño se ve pálido. La valoración de abajo, escrita antes de verlas montadas, recomendaba la A; montadas en la página gana la B. La decisión final es de Mateo.
2. `recortar.py` quita el fondo plano de Stitch, centra el dibujo en un lienzo cuadrado y desvanece la parte de abajo, donde Stitch corta el manto en seco. No redibuja nada.
   `python3 docs/design/v3/recortar.py docs/design/v3/constelacion-b.png dist/assets/constelacion-guadalupe.webp 800 80`
   (para la A: mismo comando con `constelacion-a.png` y un quinto argumento `70`, que sube la opacidad de su trazo fino).
3. El resultado es `dist/assets/constelacion-guadalupe.webp` (800×800, transparente, 164 KB). En Beamly se sirve desde este repo: ver `docs/decisions/0007-figura-del-hero-servida-desde-el-repo.md`.
4. En la página: clase `jd-const` (plantilla y estilos), carga en `src/app.js` (`cargarFigura`). Lleva un halo tenue y un resplandor dorado por CSS; en móvil no existe ni se descarga.

Sustituye al manto calcado a mano de la versión anterior, que Mateo descartó («hagamos con Stitch, no tú»).

## Archivos finales

| Archivo | Pantalla de imagen en Stitch | Tamaño |
|---|---|---|
| `constelacion-a.png` (alternativa) | `506668a4f0dd4fe39176370291949a0e` | 1200×896 |
| `constelacion-b.png` (publicada) | `6cb6b60002f74b19ba5952a76c1ec3e6` | 1200×896 |

1200×896 es la resolución nativa del modelo de imagen de Stitch: la URL de googleusercontent con `=s0` o `=w2400` devuelve el mismo 1200×896 (no hay versión mayor).

## Proyecto y llamadas en Stitch

Proyecto «JDN Diciembre 2026», id `11461136912887667221`. Modelo `GEMINI_3_8_FLASH`, dispositivo `DESKTOP`.

| # | Herramienta | Partió de | Pantallas de imagen resultantes |
|---|---|---|---|
| 1 | generate_screen_from_text (P1) | solo texto | `066efc334ad64be7b56cdc5b1c51c50d` (HTML `abb31bbf53114a1a9d8958c18a6e8da5`) |
| 2 | edit_screens (P2) | `abb31bbf…` tras subirle la foto de la tilma con `update_screen` | `272eb2ef0b5c443b8ccb9f37925fb046` (HTML `002a1331565846bd9c8ffe96bfee53b9`) |
| 3 | generate_screen_from_text (P3) | mostrar la tilma por URL | HTML `329fa241b68a477c96e485c936a17928` (Stitch bloqueó la URL externa) |
| 4 | edit_screens (P4) | `329fa241…` tras subirle la tilma como data URI y captura | `deb2843d4e75451a90b7b03970cd6da3` (HTML `e3196c8a0ea340efa72f5c7ffc2cdb9f`) |
| 5 | generate_variants, 4, EXPLORE, IMAGES (P5) | `e3196c8a…` | `ccfa7a5b28414b66ba4dab6f5a2324d0`, `1db5f36342974304a376fcb2bf209612`, `41b14a59f47b4f299e935acff33220d9`, `57264245216747d8bd7711d9d6ee3ca5` |
| 6 | edit_screens (P6) | `ccfa7a5b…` | `0f18f738b3c148928726922252db96f2` (descartada) |
| 7 | generate_variants, 3, REFINE, IMAGES (P7) | `57264245…` | `580865f86c354618b0d1aa67a39ce178`, `cab47f5cca5f42f6a2ccd1eaaaefb882`, `4d81b10109ba40ca8009c1f108ef1a29` |
| 8 | generate_screen_from_text (P8) | solo texto | `39e8e114a5e94896a7822150547e0ce6` (descartada) |
| 9 | generate_variants, 3, REFINE, IMAGES (P9) | `cab47f5c…` | `6cb6b60002f74b19ba5952a76c1ec3e6` (= B), `506668a4f0dd4fe39176370291949a0e` (= A), `f724d1bd773a4ef48dff8ea37c69af14` |

**Generaciones usadas: 9 de 16** (más 2 llamadas `update_screen`, que no generan).

Candidatas revisadas (en el scratchpad de la sesión, `stitch3/candidatas/c1…c9.png` y `hoja.png`): c1 `066efc…`, c2 `deb2843d…`, c3 `ccfa7a5b…`, c4 `1db5f363…`, c5 `57264245…`, c6 `cab47f5c…`, c7 `4d81b101…`, c8 `6cb6b600…` (= B), c9 `506668a4…` (= A).

## ¿Usó Stitch la referencia de la tilma?

Solo en parte, y no se puede confirmar del todo:

- **Por URL: no.** Stitch bloquea imágenes de dominios externos (Wikimedia) y deja un marcador de posición (llamada 3).
- **Subiendo la foto a una pantalla (`update_screen`) y editando: dudoso.** En la llamada 2 Stitch ignoró la foto y reutilizó su propia imagen anterior (salió el mismo rostro de la llamada 1 con una carta celeste alrededor). En la llamada 4 (foto incrustada como data URI más captura) el prompt interno de Stitch cita una imagen de referencia (`IMAGE_57`) y el resultado ganó rasgos de la tilma que antes no tenía: inclinación más marcada y broche redondo con cruz. Pero el dibujo conserva la composición de la llamada 1, así que parece que tomó de base su imagen previa y la foto como mucho influyó. Todo lo posterior desciende de esa llamada 4.
- Además, Stitch tiende a partir de la imagen previa del proyecto incluso en generaciones «desde texto» (la llamada 8 repite manto y pelo de las anteriores).

## Prompts exactos

### P1

```text
A single full-bleed desktop canvas (1440x1024) that contains ONLY one large illustration on a flat, solid, very dark teal night background #0B2A33. No navigation, no header, no text, no buttons, no cards, no frames, no borders, no UI of any kind. The illustration is centered and big (about 80% of the canvas height), with generous empty dark margin all around it so it can be cropped cleanly. Render the illustration as ONE generated image (an <img>) that fills the canvas; the image itself must have the same flat #0B2A33 background.

THE ILLUSTRATION: a golden CONSTELLATION portrait of the face of Our Lady of Guadalupe, exactly as she appears on the 1531 tilma of Tepeyac (Mexico City). Bust framing: head and the beginning of the shoulders only. No hands, no angel, no moon, no sunburst, no text, no letters.

Faithful likeness to the tilma:
- Her head is gently tilted toward her right shoulder, which is the VIEWER'S LEFT; the face is turned slightly down and toward the viewer's left.
- Eyes downcast, eyelids lowered and almost closed, looking humbly down; both eyes symmetric and calm.
- Long, straight, slender nose; small closed lips with a faint serene expression; soft rounded chin; young, gentle, mestiza oval face.
- Dark hair parted exactly in the middle, visible as two smooth bands framing the forehead and cheeks; on the viewer's left the hair falls lower, toward the shoulder.
- A mantle (veil) covers the head like a hood, forming a soft arch above the hair and falling down both sides of the face to the shoulders; its edge is a clear continuous border line, and a few eight-pointed stars are scattered on the mantle.
- At the neck: the high round collar of her tunic with a small round brooch bearing a tiny cross.

STYLE: an antique celestial star-map drawing. Everything is drawn ONLY with very thin luminous gold lines (#F2C43D) connecting star points of varying sizes (small dots and a few brighter four-pointed sparkles in #F7D263), like a constellation chart: mostly straight thin segments plus a few gently curved strokes for the face contour, eyelids, nose, lips and mantle edge. Hairline strokes, elegant and sparse but enough to read the face instantly. NO fill, NO painting, NO shading, NO skin tones, NO gradients, NO glow blobs, NO photorealism. Gold line art on dark teal only, plus a faint scattering of tiny background stars. The face must be beautiful, dignified, reverent and serene: not cartoonish, not childish, not eerie.
```

### P2

```text
This screen currently shows a REFERENCE photograph: the real face of Our Lady of Guadalupe on the 1531 tilma (public domain). Look closely at it and replace that photograph with a NEW generated illustration that traces THIS EXACT face and pose, keeping its composition, proportions and likeness: the head strongly tilted toward the viewer's left, the face turned three-quarters toward the viewer's left and down, the nearly closed downcast eyelids, the long straight nose, the small closed mouth, the soft chin, the dark hair parted in the middle falling on both sides of the face, the mantle covering the head and falling to the shoulders with its border line and eight-pointed stars, and the small round brooch with a cross at the collar. Crop as a bust: head and the start of the shoulders only; no hands, no rays, no angel.

Render it as a golden CONSTELLATION: an antique celestial star-map drawing made only of very thin luminous gold lines (#F2C43D) joining star points of different sizes (small dots and a few bright four-pointed sparkles #F7D263); straight segments plus a few gentle curves for the face contour, eyelids, nose, lips, hair and mantle edge. No fill, no painting, no shading, no skin tones, no gradients. Flat solid #0B2A33 background inside the image, with generous empty margin around the drawing. The canvas must contain only this illustration, centered and large: no text, no UI, no frame. Beautiful, dignified and serene; not cartoonish, not eerie.
```

### P3

```text
Create a very simple desktop screen (1440x1024) titled "Referencia tilma". It must contain ONLY this existing photograph, centered, as an <img> with this exact src (do not generate a new image, do not replace it, use this URL verbatim): https://commons.wikimedia.org/wiki/Special:FilePath/Virgen_de_guadalupe1.jpg?width=1400
Show the image 960px tall, object-fit: cover, object-position: 50% 0 (so the face at the top is visible), on a flat #0B2A33 background. No other elements, no text, no navigation.
```

### P4

```text
The <img id="referencia"> in this screen is a real photograph of the face of Our Lady of Guadalupe on the 1531 tilma. Use that photograph as the IMAGE REFERENCE (image-to-image): generate a new image that traces this exact face, keeping its pose and likeness, and replace the photograph with it. Do not reuse any earlier illustration from this project.

What to keep from the photograph: head strongly tilted toward the viewer's left; face turned three-quarters toward the viewer's left and slightly down; eyelids lowered almost closed; long straight nose; small closed mouth; soft rounded chin; dark hair parted in the middle, a dark band of hair on each side of the face; the mantle over the head, its edge a continuous border line falling to the shoulders, with a few eight-pointed stars; high collar with a small round brooch bearing a cross. Bust only: head and the start of the shoulders, no hands, no rays.

Style: golden constellation, an antique star-map drawing made only of very thin gold lines (#F2C43D) joining star points of different sizes (dots and a few four-pointed sparkles #F7D263). No fill, no shading, no skin color, no gradients, no zodiac circles or chart grid. Flat solid #0B2A33 background with generous empty margin. Only the illustration on the canvas, centered and large; no text, no UI.
```

### P5

```text
Keep the canvas exactly as it is (only the illustration, flat #0B2A33 background, no text, no UI) and regenerate ONLY the illustration image, improving it while keeping the same likeness of Our Lady of Guadalupe from the 1531 tilma (head tilted toward the viewer's left, face three-quarters to the viewer's left and down, eyelids lowered almost closed, long straight nose, small closed mouth, hair parted in the middle, mantle over the head with border line and eight-pointed stars, round brooch with a small cross at the collar; bust only).
Improvements:
- Make it truly a CONSTELLATION: every contour (face outline, eyelids, brow, nose, lips, hair, mantle edge, collar) is built from star points of varied size joined by very thin straight or gently curved gold segments (#F2C43D, sparkles #F7D263), like an antique celestial atlas figure; fewer continuous pen lines, more star nodes.
- Both eyes calm and symmetric, lids lowered and gently curved, no visible staring pupils; small, delicate, closed lips (not full or pouty); serene, tender, young face.
- No choker: the collar is a simple thin round neckline with the small brooch.
- Hairline-thin strokes, no fill, no shading, no gradients, no zodiac circles, no text. Generous empty margin around the figure.
```

### P6

```text
Refine this exact illustration (keep the same composition, pose, face, mantle, stars, colors and flat #0B2A33 background; same size and margins). Only fix these details:
1. Mouth: make the lips smaller, thinner and more delicate, a gentle closed mouth with a faint serene smile, not full or pouty.
2. Remove the stray short curved line on the chin just below the lower lip; the chin is one clean soft contour.
3. Collar: replace the wide double-line choker band with a single thin round neckline of the tunic, keeping the small round brooch with the cross at its center.
4. Keep the eyelids lowered and closed exactly as now, both eyes symmetric and calm.
Everything stays thin luminous gold line and star points (#F2C43D, sparkles #F7D263), no fill, no shading, no text.
```

### P7

```text
Subtle refinement of this golden constellation portrait of Our Lady of Guadalupe. Keep the same pose (head tilted toward the viewer's left, face three-quarters down), the same constellation technique (contours made of many tiny star points joined by hairline gold segments, bright four-pointed sparkles, eight-pointed stars on the mantle), the same flat #0B2A33 background and the same generous margins.
Fix only:
- Lips smaller and more delicate, a gentle closed mouth, not full.
- Remove the stray curved stroke on the chin below the lower lip.
- Collar: a single thin neckline with the small round cross brooch, not a wide double choker band.
- Eyelids lowered, calm and symmetric; serene, young, tender face.
No fill, no shading, no text, no chart grid.
```

### P8

```text
A single desktop canvas containing ONLY one large generated illustration (an <img> filling the canvas) on a flat solid very dark teal background #0B2A33. No header, no text, no buttons, no frame, no UI.

THE ILLUSTRATION: the face of Our Lady of Guadalupe (1531 tilma of Tepeyac) drawn as a golden CONSTELLATION in an antique celestial atlas, like the figures of Andromeda or Cassiopeia in an old star chart: every contour is a chain of star points of varied sizes (tiny dots, medium dots and a few bright four-pointed sparkles in #F7D263) joined by hairline gold segments (#F2C43D). No fill, no shading, no skin tone, no gradients, no grid, no zodiac circle, no text.

Likeness, faithful to the tilma: a young, gentle, serene face, head clearly tilted about 20 degrees toward the viewer's left, the face turned three-quarters toward the viewer's left and gazing down; upper eyelids lowered almost closed in humble contemplation, both eyes calm and alike; long straight fine nose; small delicate closed mouth; soft rounded chin. Dark hair parted in the center, shown as two bands of fine parallel star-lines framing the forehead and both cheeks. The mantle covers the head like a hood, its border is one continuous chain of brighter stars that arches over the head and falls to both shoulders; a few eight-pointed gold stars rest on the mantle. At the neck, a thin round neckline with a small oval brooch bearing a tiny cross. Bust only: head and the start of the shoulders; no hands, no rays, no angel.

Composition: figure centered, occupying about 75% of the height, with wide empty dark margin on all sides; a very faint sprinkle of tiny stars in the surrounding sky. Dignified, reverent and beautiful; never cartoonish, never eerie.
```

### P9

```text
Very subtle refinement of this exact golden constellation portrait of Our Lady of Guadalupe. Keep identical: composition, size, margins, flat #0B2A33 background, mantle and hair made of star chains, the eight-pointed stars, the thin neckline with the small round cross brooch, the closed downcast eyelids and the head tilt toward the viewer's left.
Change only:
- The mouth: smaller and finer, upper and lower lip as two short delicate strokes, softly closed, a faint serene expression (no full or pouty lips).
- Draw the eyebrows, eyelids, nose and mouth also as fine chains of tiny star points (like the face outline), so the whole face reads as a constellation, while staying clear and readable.
- Keep the face young, tender and beautiful; both eyelids symmetric.
No fill, no shading, no text, no grid, no paper texture.
```

## Valoración honesta

**A, `constelacion-a.png` (recomendada).** Es la más «constelación»: todo el dibujo, incluidos cejas, párpados, nariz, labios y contorno del rostro, está hecho de cadenas de puntos de estrella, con destellos de cuatro puntas y estrellas de ocho puntas en el manto unidas por trazos rectos, como un atlas celeste. Rostro sereno, joven y digno, párpados bajados casi cerrados, cabeza inclinada hacia la izquierda de quien mira, raya al medio, manto que enmarca y broche redondo con cruz en un escote fino. Se reconoce como la Guadalupana por el conjunto (inclinación, mirada baja, manto con estrellas, broche), aunque el rostro es una estilización y no un calco de la tilma. Defectos: los labios siguen algo llenos; bajo el labio inferior hay un trazo corto suelto que se lee como sombra del labio pero sobra; la inclinación es más suave que en la tilma; el fondo es un teal plano cercano pero no idéntico a `#0B2A33` (aprox. `#0F2E39`), así que conviene integrarla con `mix-blend-mode: screen` o recortarla a transparente; el trazo del manto llega casi al borde inferior y conviene un desvanecido abajo. A tamaño grande en pantalla retina, 1200 px puede quedarse justo.

**B, `constelacion-b.png`.** El rostro más bello y clásico de todas, el más cercano a una imagen devota tradicional: cabello visible a ambos lados con ondas de estrellas, rasgos finos, párpados cerrados muy serenos, manto con estrellas de ocho puntas grandes. Pero es menos constelación: el manto y el escote son líneas continuas sin nodos, y las estrellas del manto no están unidas entre sí. También tiene el trazo suelto bajo el labio, labios algo llenos, un escote ancho tipo gargantilla y el dibujo toca los bordes laterales e inferior (poco aire para recortar). Fondo plano exacto `#0D2E35`.

**Descartadas.** c1 y c2: primeras versiones, línea continua, ojos con pupila mirando, «gargantilla» con colgante, más genéricas. c3: bonita pero labios gruesos y gargantilla. c4: punteada y etérea pero ojos abiertos con pupilas, algo fría. c5: muy estrellada, pero labios gruesos y trazo suelto en la barbilla. c6: casi idéntica a A, con párpados en línea continua (A la mejora). c7: rostro en línea continua, menos constelación. La edición 6 redibujó todo como clipart grueso y recortado; la generación 8 metió fondo de papel, retícula y números de carta celeste y deformó el rostro.

**Conclusión.** Publicaría A, y B como alternativa si el cliente prefiere un rostro más clásico sobre el efecto constelación. Ninguna es un calco fiel de la tilma: Stitch no permite trabajar a partir de la foto de forma controlada.
