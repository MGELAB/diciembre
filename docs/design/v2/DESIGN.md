# DESIGN v2: guía de implementación en CSS puro

Alcance: solo las dos piezas de esta ronda (ver `README.md`). Todo va bajo el prefijo `#jdn-dic`, sin Tailwind ni fuentes de iconos; iconos en SVG en línea. Tokens, tipografías y pesos son los de `docs/plan.md` §3 y `docs/design/DESIGN.md` (v1), que siguen vigentes para todo lo que aquí no se menciona. Los valores salen del HTML final de Stitch (`escritorio-hoy-calendario.html`, `movil-hoy-calendario.html`, `escritorio-cierre.html`, `movil-cierre.html`); donde Stitch falló, se indica la corrección y manda la corrección.

Tokens nuevos de esta ronda:

```css
#jdn-dic {
  --jd-ambar-noche: #3A2A10;   /* interior de la ventana ya abierta */
  --jd-alba: #E8A598;
  --jd-ventana-w: 76px;  --jd-ventana-h: 100px;  --jd-ventana-gap: 10px;
}
```

## 1. «Hoy toca» (cambios respecto a la v1)

La anatomía de la v1 se conserva. Ajustes vistos en la v2:

| Elemento | Escritorio | Móvil |
|---|---|---|
| Sección | fondo manto `#0B2A33`, `padding-top: 120px` | `padding-top: 72px`, laterales 20px |
| Tarjeta | 1040px, `padding: 48px`, `grid-template-columns: 300px 1fr`, `gap: 56px`, radio 28px, fondo `rgba(254,255,236,.06)` + `backdrop-filter: blur(12px)`, borde 1px `rgba(242,196,61,.4)`, sombra `0 24px 50px rgba(0,0,0,.45)` | ancho completo, `padding: 20px`, radio 24px |
| Hoja de calendario | 280px, crema, radio 16px, `rotate(-2deg)`, dos anillas oro 16×28px; «30» Alegreya 700 120px, `letter-spacing: -.02em`; «LUNES» y «NOVIEMBRE» Montserrat 700 12px `.18em` | tira horizontal: «LUNES · 30 · NOVIEMBRE», número 56px |
| Nombre del podcast | Montserrat 700 11px, mayúsculas, `.18em`, oro, **siempre envuelve** (nunca elipsis) | ídem 10px |
| Título del episodio | Alegreya 700 34px, crema | 24px |
| Portada principal | **120px** (Stitch la dejó en 80px: corregir), radio 16px, play oro 48px en la esquina inferior derecha | 112px, play 48px |
| Filas «También hoy» / «Para la noche» | portada 48 a 56px radio 10px, fondo `rgba(254,255,236,.04)`, radio 12px, `padding: 10px`; subtítulo envuelve | ídem, sin elipsis |

Regla general: **ningún texto de «Hoy toca» se corta con «…»**. Usar `min-width: 0` en la columna de texto y dejar que envuelva.

### Estado «día elegido distinto de hoy» (no generado en Stitch)

Al tocar una ventana futura o pasada:
- El rótulo «HOY TOCA» cambia a «LO DEL 3 DE DICIEMBRE» (mismo estilo) y el título de la sección no cambia.
- La hoja de calendario muestra el día elegido («JUEVES / 3 / DICIEMBRE») con la misma anatomía, pero sin la línea «Primera semana de Adviento» si no aplica; se mantiene la semana correspondiente si aplica.
- Junto al pie de la tarjeta aparece un botón píldora secundario «Volver a hoy» (borde 1.5px crema al 60 %, Alegreya 700 14px, icono de flecha circular a la izquierda), alineado a la izquierda del de «¿Te lo mandamos cada mañana?».
- En el calendario, la ventana elegida lleva anillo crema 2px por fuera (`outline: 2px solid #FEFFEC; outline-offset: 3px`) y conserva su estado (pasado o futuro); «hoy» sigue en oro.
- Datos reales para el 3 dic (de `calendario.json`): principal «Día 4: ¿Sabes a dónde te diriges? El rumbo de la conversión» (7 min); en inglés «Day 4: Where Are You Going?»; también hoy: Novena a San Juan Diego «Oración 3», Las Aventuras de Juan Diego «La aventura que cambió el destino de una nación», Rosario del Día «Misterios Luminosos (jueves)»; para la noche: Oraciones de la noche «Te suplicamos Señor». El tope del plan se respeta: máximo 3 «también hoy».

## 2. Calendario de Adviento (sustituye a «La ruta del mes»)

Encabezado: rótulo «LA RUTA DEL MES» (Montserrat 700 11 a 12px, oro, `.2em`), título Alegreya 700 52px escritorio / 36px móvil «Del primer día de Adviento a la Nochebuena», línea Alegreya itálica 16px oro «Toca un día para ver lo que toca escuchar.». Fondo `linear-gradient(#103B46, #211E49, #3B1D5E)`.

### 2.1 Rejilla (escritorio)

Una sola rejilla de 14 columnas para las dos filas, así las columnas coinciden:

```css
#jdn-dic .cal { display: grid; grid-template-columns: repeat(14, var(--jd-ventana-w)); column-gap: var(--jd-ventana-gap); justify-content: center; }
/* 14 × 76 + 13 × 10 = 1118px */
```

- Fila 1 (14): dom 29 nov … sáb 12 dic.
- Fila 2 (13): dom 13 dic … vie 25 dic; la columna 14 queda vacía.
- Cada fila lleva encima su banda de rótulos (otra fila de la rejilla con `grid-column: span N`) y 32px de separación con la siguiente.

### 2.2 Ventana: anatomía

- Caja 76 × 100px (móvil 64 × 88px). Arco de nicho: `border-radius: 38px 38px 12px 12px` (móvil `32px 32px 8px 8px`).
- Contenido en columna, `justify-content: space-between`, `padding: 8px 0`:
  - Día de la semana: Montserrat 700 9px (móvil 10px), mayúsculas, `letter-spacing: .08em`: DOM, LUN, MAR, MIÉ, JUE, VIE, SÁB.
  - Número: Alegreya 700 32px (móvil 28px), `line-height: 1`, `font-variant-numeric: lining-nums`.
  - Icono: hueco fijo de 22px (móvil 18px), vacío si no es fiesta. **Sin puntitos ni círculos en días normales** (Stitch los puso en móvil: quitarlos).
- Toda ventana es un `<button>` con `aria-label="Jueves 3 de diciembre"` y `aria-pressed` cuando está elegida.

### 2.3 Tres estados

| Estado | Fondo | Borde | Número | Extra |
|---|---|---|---|---|
| Futuro | `rgba(254,255,236,.05)` | 1px `rgba(242,196,61,.4)` | crema al 60 % | hover: fondo `.08` y número al 100 % |
| Hoy | `#F2C43D` | 2px `#FEFFEC` | tinta `#232322` | `box-shadow: 0 0 40px rgba(242,196,61,.6)`, `transform: scale(1.08)`, `z-index: 2`; etiqueta «HOY» encima: píldora oro, Montserrat 700 8px, tinta, centrada a `top: -14px` |
| Pasado | `--jd-ambar-noche` con brillo interior `inset 0 0 18px rgba(242,196,61,.35)` | 1px `#F2C43D` | oro | puerta abierta (abajo) |

**Puerta abierta (corregir lo de Stitch).** Stitch puso un rectángulo verde girado 68° que tapa media ventana. Dibujarla así: un pseudo-elemento `::before` con la misma silueta de nicho, fondo `#0B2A33`, borde 1px `rgba(242,196,61,.6)`, `transform-origin: left center; transform: perspective(400px) rotateY(-62deg)`, colocado **fuera** de la ventana, a su izquierda (`left: 0`, se abre hacia fuera), con un pomo de 3px oro al 50 % a 8px del borde libre. Debe leerse como hoja fina en perspectiva, no como bloque. El interior ámbar queda completamente visible. Con `prefers-reduced-motion: no-preference`, al abrirse un día se anima de 0° a -62° en 500ms `cubic-bezier(.2,.8,.2,1)`.

### 2.4 Variantes de fiesta (se suman al estado)

| Día | Icono (22px, trazo 1.5px) | Ventana |
|---|---|---|
| Domingos de Adviento: 29 nov, 6, 13 y 20 dic | vela (cuerpo 6 × 12 + llama en gota); el 13 dic, vela rosa `#C8506A` (Gaudete) | sin cambio |
| 12 dic | rosa de Castilla en línea, rosa | fondo `rgba(200,80,106,.10)`, borde 2px `#C8506A`, texto rosa, `box-shadow: 0 0 20px rgba(200,80,106,.3)` |
| 16 a 24 dic | farolito de papel (trapecio con tapa y base) | sin cambio; el 20 dic muestra la vela (domingo manda) |
| 24 dic | farolito | fondo `rgba(179,40,45,.2)`, borde 1px `#B3282D` |
| 25 dic | estrella de Belén (8 puntas, la inferior más larga) | fondo `rgba(242,196,61,.2)`, borde 2px oro, `box-shadow: 0 0 25px rgba(242,196,61,.4)`, número crema |

Corrección: Stitch resaltó el **9 dic** en oro como si fuera «hoy». Es un futuro normal; si se quiere marcar la fiesta de San Juan Diego, usar un icono pequeño de tilma o cruz en línea, nunca relleno oro.

### 2.5 Rótulos de hitos

Encima de cada tramo: línea superior 1px `rgba(242,196,61,.5)` del ancho exacto de sus ventanas (`grid-column: span N`), `padding-top: 8px`, centrado; fecha en Alegreya 700 17px crema y celebración en Alegreya itálica 15px oro (rosa en Guadalupe). **Textos: los de `contenido.json`, no los que inventó Stitch.**

| Fila | Columnas | Fecha | Celebración (texto real) |
|---|---|---|---|
| 1 | 1 a 10 | 29 nov | Empieza el Adviento |
| 1 | 11 a 13 | 9 dic | Fiesta de San Juan Diego |
| 1 | 14 | 12 dic | Fiesta de la Virgen de Guadalupe (rosa; en 76px puede ir en dos líneas o abreviarse a «Guadalupe» solo visualmente, con el texto completo en `aria-label`) |
| 2 | 1 a 3 | 12 dic (continuación) | Fiesta de la Virgen de Guadalupe, rosa, al 70 % |
| 2 | 4 a 11 | 16 al 24 dic | Posadas y novena de Navidad |
| 2 | 12 y 13 | 24 y 25 dic | Nochebuena y Navidad |

Al pie del calendario:
- Leyenda centrada, Montserrat 12px crema al 70 %, `gap: 32px`: mini nicho 16 × 20px (radio `8px 8px 4px 4px`) en cada estado + «Ya pasó», «Hoy» (en oro y negrita), «Por venir».
- Línea 1px `rgba(242,196,61,.3)` a todo el ancho con una luna creciente oro de 20px en el centro, y debajo en Alegreya itálica 18px crema al 85 %: «Todos los días · Oración diaria y descanso: Rosario del Día, Oraciones de la noche y Salmozzzz».

### 2.6 Móvil: carril

- Carril horizontal con `overflow-x: auto; scroll-snap-type: x mandatory`, ventanas 64 × 88px, `gap: 10px`, sangrado hasta los bordes; al cargar, `scrollIntoView({inline: 'center'})` sobre hoy.
- Degradado de desvanecimiento en el borde derecho (`mask-image: linear-gradient(90deg, #000 80%, transparent)`).
- Encima: el hito actual en una cápsula `[ 29 nov · Empieza el Adviento ]` (Alegreya 700 15px crema + itálica oro, fondo `rgba(0,0,0,.25)`, borde interior 1px oro al 40 %, radio 8px). Cambia al hacer scroll según el hito del centro.
- Debajo: «Desliza para ver la ruta →» (Montserrat 12px oro), leyenda en cápsula `rgba(0,0,0,.2)` radio 12px, y los 6 chips de hitos en dos filas (píldora, borde 1px oro, Montserrat 700 12px; activo en oro relleno; 12 dic con borde rosa y rosita). Tocar un chip desplaza el carril a ese tramo.
- Quitar la barrita bajo el «30» y los círculos de días normales que dejó Stitch.

## 3. Cierre: compartir + «Próximamente»

El cierre es un solo fondo continuo, sin cortes de banda.

### 3.1 Fondo

Escritorio (de `escritorio-cierre.html`, correcto): marino `#101B4A` solo en los primeros 120px con 4 o 5 estrellas tenues, y paso rápido a rosa de alba antes del título:

```css
background: linear-gradient(180deg, #101B4A 0, #101B4A 80px, #E8A598 170px, #E8A598 52%, #F5D3B8 70%, #FEFFEC 85%);
```

Móvil: **corregir el de Stitch**, que deja el título sobre `#623F6E` y no se lee. El rosa debe estar puesto antes del título (que empieza a 160px):

```css
background: linear-gradient(180deg, #101B4A 0, #101B4A 70px, #E8A598 150px, #E8A598 760px, #F5D3B8 900px, #FEFFEC 1040px);
```

Comprobación: tinta `#232322` sobre `#E8A598` da 7.7:1 y pizarra `#333A43` da 5.6:1 (AA de sobra).

### 3.2 Compartir (protagonista del cierre)

| Elemento | Escritorio | Móvil |
|---|---|---|
| Título «Este diciembre, no camines solo.» | Alegreya 700 64px, tinta, `line-height: 1.05`, `letter-spacing: -.01em` | 40px |
| Texto | Montserrat 400 19px pizarra, `max-width: 640px`, `line-height: 1.6` | 16px |
| Botón «Compartir por WhatsApp» | píldora oliva `#989606`, alto 60px, `padding: 0 36px`, Alegreya 700 20px crema, glifo WhatsApp 24px crema, sombra `0 10px 24px rgba(152,150,6,.3)`; hover `#8E9205` | ancho completo, alto 56px, 19px |
| Globo del mensaje | crema `#FEFFEC`, radio 20px, `padding: 24px 28px`, `max-width: 680px`, sombra `0 12px 30px rgba(35,35,34,.12)`, cola triangular de 10px hacia el botón; Alegreya itálica 19px tinta, `line-height: 1.6`, entre comillas «» | radio 18px, `padding: 20px`, 16 a 17px |
| Redes | Montserrat 15px pizarra, `@juandiegonetwork` y `#DiciembreConJDN` en 700 tinta; tres iconos de línea 20px tinta con `gap: 20px` | 14px |

Separación: 24px título-texto, 40px texto-botón, 32px botón-globo, 32px globo-redes.

### 3.3 Sol y estrella de Belén

- Sol: SVG 360 × 140px (móvil **240 × 96px**; Stitch lo dejó en 220px de semicírculo lleno que domina la pantalla: reducir). Semicírculo `#F2C43D` de radio 85 (móvil 56), segundo semicírculo interior `#F6D166` al 60 %, 13 rayos de 1px oro al 55 % que salen del centro de la base, línea de horizonte 1.5px oliva al 30 %. Halo: `radial-gradient(circle, rgba(242,196,61,.25), transparent 70%)` de 520px detrás.
- Rayos con giro muy lento (`rotate` 360° en 240s, `transform-origin` en el centro de la base), apagado con `prefers-reduced-motion`.
- Estrella de Belén: SVG 62 × 72px (móvil 48 × 56px), centrada 40px por encima del sol, ocho puntas con la vertical inferior más larga apuntando al sol, punto central crema de 3.5px, `filter: drop-shadow(0 0 10px rgba(242,196,61,.7))`.
- Separación entre redes y la estrella: 120px escritorio, 72px móvil. Es el respiro que separa compartir del aviso.

### 3.4 Aviso «Próximamente» (remate sereno)

Sin caja, sin botón, sin campo. Centrado, más pequeño que compartir:

| Elemento | Escritorio | Móvil |
|---|---|---|
| Antetítulo «Próximamente» | Montserrat 700 12px, mayúsculas, `letter-spacing: .2em`, oliva `#989606`, `margin-bottom: 12px` | ídem |
| Título «Un correo diario» | Alegreya 700 40px tinta, `margin-bottom: 16px` | 30px |
| Texto | Alegreya itálica 21px pizarra, `max-width: 560px`, `line-height: 1.6`, `margin-bottom: 40px` | 18px |
| Tira de portadas | una fila de 13 miniaturas 44 × 44px, radio 8px, `gap: 10px` (ancho 692px), borde 1px `rgba(242,196,61,.3)`, sombra suave; `alt` con el título de cada podcast | 40px, `gap: 8px`, dos filas centradas de 7 y 6 |
| Firma | filete superior 1px `rgba(35,35,34,.1)` de 384px, `padding-top: 32px`; «Juan Diego Network · Un podcast a la vez.» en Alegreya itálica 18px oliva | 17px |
| Final | `padding-bottom: 120px` sobre crema | 80px |

Las miniaturas son decorativas y no enlazan (si enlazaran competirían con compartir); con `loading="lazy"`.

## 4. Lo que queda fuera de esta guía

Aureola guadalupana, cerros del Tepeyac, grano y polvo de estrellas en toda la página, estaciones editoriales (numeral gigante, papel picado, tarjetas horizontales, play sobre portada, disco de vinilo, ecualizador) e iconos de «¿No sabes por dónde empezar?». Siguen descritos en `BRIEF.md` para una ronda posterior.
