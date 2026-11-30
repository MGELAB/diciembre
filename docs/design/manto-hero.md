# El manto del hero

Fecha: 30 nov 2026 · Issue: MAT-77

## Por qué

Mateo pidió quitar la figura de estrellas del lado derecho del hero porque se veía hecha por IA, y poner en su lugar «solo el manto de la Virgen de Guadalupe con las estrellas», de una forma que tuviera sentido.

El sentido: según la tradición guadalupana, las estrellas del manto reproducen el cielo de diciembre de 1531 sobre el Tepeyac. Es el mismo cielo bajo el que arranca esta página.

## Cómo se hizo

No es un dibujo inventado ni generado.

- **Fuente:** fotografía de la tilma en Wikimedia Commons, archivo «Virgen de guadalupe1.jpg» (788×1226). La imagen original es del siglo XVI y está en dominio público.
- **Contorno del manto:** calcado a mano sobre esa fotografía, con 71 puntos, y suavizado con curvas. Se comprobó superponiéndolo a la foto.
- **Estrellas:** detectadas en la misma foto por su color y colocadas en su posición real. Se dibujan 36; la tradición cuenta 46, pero las demás no se distinguen en esa fotografía. Por eso el pie no menciona un número.
- **Rayos y luna:** los rayos salen del borde del manto hacia una almendra, alternando largos y cortos, como la aureola de la imagen. La luna va a los pies.
- **Lo que no se dibuja:** ni el rostro ni la figura. Donde estaría la Virgen queda luz.

El código está en `src/motivos.mjs` (función `mandorla`, con las coordenadas en píxeles de la foto).

## Texto nuevo

Pie bajo el manto: «Las estrellas de su manto: según la tradición, el cielo de diciembre de 1531.» Está en `src/data/contenido.json > textosNuevos.delPlan.mantoNota` y debe aprobarlo el equipo. Dice «según la tradición» a propósito: es una lectura devocional, no un dato astronómico establecido.

## Sin Stitch

Este cambio se hizo directo en código. Stitch habría generado otro dibujo inventado, que es justo lo que se quería evitar.

## Dónde se ve

Solo en escritorio (contenedor de 1024 px o más), igual que la figura anterior. En celular el hero no lleva figura.
