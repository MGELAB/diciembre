# DESIGN.md: valores para implementar en CSS puro

Resumen accionable del diseño final de Stitch (`docs/design/*.html`), traducido de las clases Tailwind del HTML exportado a valores CSS. El plan (`docs/plan.md` §3) manda en fondos, tokens y textos; este documento manda en composición, proporciones, espaciado y detalle de tarjetas. Todo selector va bajo `#jdn-dic` y las clases con prefijo `jd-` (plan D2). Lo que aquí no aparece se toma de las capturas `*.png`.

Notación: `1rem = 16px`. «Esc.» = escritorio 1440; «Móv.» = móvil 390.

## 1. Tokens

```css
#jdn-dic {
  --jd-oro: #F2C43D;     --jd-tinta: #232322;   --jd-oliva: #989606;  --jd-oliva-hover: #8E9205;
  --jd-crema: #FEFFEC;   --jd-pizarra: #333A43; --jd-manto: #0B2A33;  --jd-manto-2: #103B46;
  --jd-morado: #3B1D5E;  --jd-rosa: #C8506A;    --jd-rojo: #B3282D;
  --jd-terracota: #8A3B1E; --jd-rojo-profundo: #7A1A1F; --jd-marino: #101B4A; --jd-alba: #E8A598;
  --jd-oro-palido: #F5DD8A;

  --jd-f-titulo: "Alegreya", Georgia, serif;     /* solo 700 y 400 itálica */
  --jd-f-cuerpo: "Montserrat", system-ui, sans-serif; /* 300, 400, 700 */

  --jd-r-tarjeta: 28px;  --jd-r-portada: 20px;  --jd-r-mini: 14px;  --jd-r-pildora: 9999px;
  --jd-brillo-portada: 0 30px 80px -20px rgba(242,196,61,.45);
  --jd-borde-portada: 1px solid rgba(242,196,61,.35);
  --jd-borde-tarjeta: 1px solid rgba(242,196,61,.25);
  --jd-fondo-tarjeta: rgba(254,255,236,.06);  /* + backdrop-filter: blur(12px) */
}
```

Pesos: el HTML de Stitch trae un `font-semibold` (enlace de privacidad, esc.) y un `font-medium` (móv.). No usarlos: 700 o 400.

## 2. Escala tipográfica observada

| Uso | Familia | Esc. tamaño / interlineado | Móv. tamaño / interlineado | Notas |
|---|---|---|---|---|
| H1 hero | Alegreya 700 | 112px / 0.95, tracking -0.01em | 46px / 1.05 | «diciembre» en Alegreya 400 itálica, oro. Recomendado: `clamp(2.875rem, 7.4vw, 7rem)`; a 1440 cabe en 2 líneas dentro de 7 columnas |
| Subtítulo hero | Alegreya 400 itálica | 28px / 1.375 | 20px / 1.4 | crema, máx. 680px |
| Párrafo hero | Montserrat 400 | 18px / 1.625 | 16px / 1.6 | crema al 85 %, máx. 560px |
| Rótulo (eyebrow) | Montserrat 700 mayúsculas | 12px, tracking 0.2 a 0.25em | 11px | oro (rosa en estación 2) |
| H2 de sección | Alegreya 700 | 48px (Hoy toca, Ruta), 56px (estaciones, «¿No sabes…?», «no camines solo»), 64px (CTA final) / 1.1 | 32 a 38px / 1.15 | |
| Entrada de estación | Alegreya 400 itálica | 24px / 1.625 | 18px | crema al 85 % |
| Título de tarjeta | Alegreya 700 | 24px / 1.25 (tarjetas de 2 y 3), 22px en filas de 4 | 20 a 22px / 1.25 | crema |
| Frase de tarjeta | Alegreya 400 itálica | 20px / 1.375 | 17px | oro (rosa en estación 2, oro pálido en estación 5) |
| Descripción de tarjeta | Montserrat 400 | 15px / 1.625 | 15px / 1.6 | crema al 80 %. **Sin `line-clamp`**: texto completo |
| Botón | Alegreya 700 | 16px (tarjetas), 18px (hero y CTA) | 17px | |
| Episodio principal (Hoy toca) | Alegreya 700 | 28px / 1.375 | 22px | |
| Número de calendario | Alegreya 700 | 128px / 1 | 40px en tira horizontal | cifras elzevirianas; `lining-nums` opcional |
| Fecha de nodo (Ruta) | Alegreya 700 | 24px | 20px | |
| Accesos Spotify · Apple · Web | Montserrat 400 mayúsculas | 12px, tracking 0.1em | 12px | crema al 60 % |

## 3. Espaciado y retícula

- Contenedor esc.: 1440 máx., gutters de 64px (hero, Hoy toca, Ruta). Estaciones: hilo a `left: 80px`; contenido desde `padding-left: 150px`, `padding-right: 48px`, ancho útil máx. 1210px.
- Gutter móv.: 20px (16px mínimo). Estaciones en móv.: hilo a `left: 12–20px`, contenido a `padding-left: 24px`.
- Ritmo vertical de estación: `padding: 112px 0 144px` (esc.); `64px 0 80px` (móv.). Cabecera de estación a tarjetas: 64px.
- Separación entre tarjetas: 32 a 40px en filas de 2; 24px en filas de 3 y 4; 16px en carrusel móvil.
- Retícula de tarjetas por estación (esc.): E1 2 columnas, E2 4 columnas, E3 2 columnas, E4 2 columnas, E5 3 columnas.

## 4. Botones píldora

| Tipo | Fondo / borde | Texto | Relleno |
|---|---|---|---|
| Principal sobre oscuro | `--jd-oro` | `--jd-tinta`, Alegreya 700 | 16px 32px (hero), 12px 24px (tarjeta) |
| Secundario sobre oscuro | transparente, borde 1.5px crema al 50–70 % | crema | 16px 32px / 10px 20px |
| Principal sobre claro | `--jd-oliva` (hover `--jd-oliva-hover`) | crema | 14px 32px |
| Play grande (Hoy toca) | círculo 64px oro, triángulo tinta 24px | | sombra amplia |
| Play pequeño | círculo 40px, oro al 20 %; hover oro pleno | oro / tinta | |

Todos `border-radius: 9999px`. En tarjetas de esc. van en fila con `gap: 12px` y `flex-wrap`; en filas de 4 y en móvil van apilados a todo el ancho de la tarjeta.

## 5. Tarjeta de podcast

```
article.jd-tarjeta            flex column; height 100%; padding 28px (esc.) / 16px (móv.)
                              background var(--jd-fondo-tarjeta); border var(--jd-borde-tarjeta)
                              border-radius 28px (esc.) / 24px (móv.); backdrop-filter blur(12px)
  [rótulo opcional]           píldora oro al 15 %, texto oro 11px 700 mayúsculas, margin-bottom 12px
                              («SI EL INGLÉS ES TU PRIMERA LENGUA»)
  .jd-portada                 aspect-ratio 1; width 100%; border-radius 16–20px; overflow hidden
                              border var(--jd-borde-portada); box-shadow var(--jd-brillo-portada)
    img                       object-fit cover; hover: scale(1.05) en 500ms (aquí entra la inclinación 3D)
    .jd-insignia-en           absolute top 16px right 16px; fondo oro, texto tinta 12px 700, radius 6px, padding 4px 10px
  h3 título                   margin-top 28px
  p.frase                     margin-top 8px
  p.descripción               margin-top 16px
  .jd-acciones                margin-top auto (empuja al pie); padding-top 16px; border-top 1px crema al 10 %
    botón principal + «▶ Escucha un adelanto»
    accesos pequeños          margin-top 16px
```

Variantes: estación 3 gira las tarjetas `rotate(-2deg)` y `rotate(2deg)` (esc.; móv. ±1.5°). Móvil, carrusel (estaciones 2 y 5): tarjetas de 275px, `scroll-snap-type: x mandatory`, `scroll-snap-align: start`, `padding-inline: 24px 32px` para que asome la siguiente, puntos indicadores debajo (activo en el acento de la estación). Estaciones 1, 3 y 4 en móv.: apiladas, ancho completo.

Cabecera de estación (esc.): insignia en el hilo, círculo 72px con fondo oscuro, borde 2px oro al 80 %, brillo `0 0 25px rgba(242,196,61,.35)`, número «01» en Alegreya 400 itálica 28px oro; debajo píldora «ESTACIÓN 1» (10px, tracking 0.25em, fondo oro al 15 %). A la derecha, motivo SVG de 180px. Móv.: insignia de 48px y píldora en una fila encima del H2, motivo a la derecha de esa fila.

Fondos de estación (degradado vertical que funde con la vecina; el centro es el color del plan):
E1 `#3B1D5E → #331853 → #25133E` · E2 `#25133E → #103B46 → #0A262D` · E3 `#0A262D → #8A3B1E → #4F1A12` · E4 `#4F1A12 → #7A1A1F → #2B0A1C` · E5 `#2B0A1C → #101B4A → #080E27`.

## 6. Hero

- Fondo `radial-gradient(circle at 28% 32%, #103B46 0%, #0B2A33 65%)`, estrellas de 1 a 2.5px (oro y crema, opacidad 0.45 a 0.9) y algunas estrellas de 4 puntas.
- Esc.: retícula de 12 columnas; texto en 7, a la derecha (5) un óvalo de estrellas de 8 puntas de ~460×520px con rayos finos, opacidad 20 a 40 % y brillo central. Altura mínima 900px.
- Cintas: portadas de 200px (esc.) / 132px (móv.), radio 20px, `gap: 24px`, contenedor `rotate(-3deg) scale(1.06)`, segunda fila desplazada; sangran por ambos lados. Esc. 2 filas, móv. 1.
- Botones: «Empezar por hoy» (principal con triángulo de play 16px) y «Ver los 13 podcasts» (secundario), `gap: 20px`; móv. apilados a todo el ancho, alto 56px.
- Nace el hilo: punto oro de 12px con brillo `0 0 16px 4px rgba(242,196,61,.75)` y línea de 2px.

## 7. Bloque «Hoy toca»

- Esc.: tarjeta de 960px centrada, radio 28px, `padding: 48px`, fondo `rgba(254,255,236,.08)` + `blur(16px)`, borde 1px oro al 45 %. Retícula 4/8 con `gap: 40px`.
- Hoja de calendario (izq.): papel crema, texto tinta, radio 20px, franja oro de 16px arriba y dos anillas oro (16×24px) asomando; «LUNES» 12px 700 tracking ancho tinta al 70 %; número 128px; «NOVIEMBRE» 14px 700.
- Derecha: celebración en Alegreya itálica 20px oro; fila principal con portada 120px (radio 20px, brillo), nombre del programa 12px mayúsculas tracking 0.12em crema al 75 %, título del episodio 28px, duración 14px, play de 64px a la derecha; debajo enlace «In English…» con insignia EN (10px, fondo crema al 15 %).
- «TAMBIÉN HOY» y «PARA LA NOCHE» (con luna): rótulo 11px oro tracking 0.18em; filas compactas `padding: 12px`, radio 16px, fondo crema al 5 %, portada 56px radio 14px, título Alegreya 700 18px, meta 12px, play de 40px.
- Pie: «¿Te lo mandamos cada mañana?» píldora secundaria pequeña (12px 24px, 14px) y a la derecha el enlace «¿Llegaste tarde? Empieza por el Día 1» (14px, oro).
- Móv.: tarjeta a todo el ancho; la hoja de calendario se vuelve tira horizontal (DÍA LUNES · 30 · MES NOVIEMBRE) con tres anillas; portada 88px y play 56px; botones apilados.

## 8. Ruta del mes

- Fondo `linear-gradient(180deg, #0B2A33 0%, #3B1D5E 100%)`.
- Esc.: 6 columnas iguales (`gap: 24px`), línea de 2px oro de 8 % a 92 % del ancho a la altura del centro de los nodos, con `box-shadow: 0 0 10px rgba(242,196,61,.8)`.
- Nodo actual: 56px, disco oro de 36px con brillo `0 0 24px rgba(242,196,61,.95)`, anillo de pulso y píldora «ESTÁS AQUÍ» (oro, tinta, 10px). Nodos normales: 24px, fondo de la noche, borde 2px oro, punto interior de 8px. 12 dic: disco rosa `#C8506A` de 44px con rosa. 24 y 25 dic: estrella de Belén. Todos los días: luna creciente.
- Bajo cada nodo: fecha (Alegreya 700 24px), celebración (Alegreya itálica 16px oro; rosa el 12 dic), programas (Montserrat 14px / 1.625, crema al 75 %).
- Móv.: carril deslizable con «Desliza para ver la ruta →», columnas de ~220px en tarjetas translúcidas (radio 16px, borde oro al 40 %), nodo actual centrado y el siguiente asomando.

## 9. «¿No sabes por dónde empezar?» y Compartir

- Fondo del tramo: `#101B4A` arriba, pasa a `#E8A598` hacia Compartir y a crema al final.
- Esc.: retícula 7/5. Izquierda 6 píldoras en 2 columnas (`gap: 14px`), `padding: 16px 24px`, Montserrat 16px; normal: fondo blanco al 5 %, borde 1.5px crema al 30 %; seleccionada: oro relleno, texto tinta 700, flecha, sombra `0 10px 25px rgba(242,196,61,.35)`. Derecha: tarjeta de resultado máx. 448px, radio 28px, `padding: 32px`, fondo crema al 10 %, borde oro al 40 %, rótulo «ESCUCHA», portada 240 a 280px, título 28px, frase, botón principal y adelanto.
- Móv.: píldoras apiladas a todo el ancho, resultado debajo con portada de 200px.
- Compartir: centrado, H2 tinta, párrafo 18px pizarra máx. 620px, botón WhatsApp oliva con glifo (alto 52px), burbuja de mensaje (fondo crema, radio 20px con piquito arriba a la izquierda, Montserrat itálica 14px), línea de redes con `#DiciembreConJDN` en oliva 700 e iconos oliva de 20px.

## 10. CTA final

- Fondo `--jd-crema`. Sol: semicírculo de 360×180px (móv. 240×120), `linear-gradient(to top, #F2C43D, #FAD368, #F2C43D)`, `border-radius: 9999px 9999px 0 0`, halo `0 0 100px 30px rgba(242,196,61,.35)`, rayos finos en SVG; el hilo termina en un punto oro de 12px en la base del sol.
- H2 64px tinta (móv. 38px), `margin-top: 48px`; texto 18px pizarra máx. 620px, `margin-bottom: 40px`.
- Formulario esc.: una píldora blanca de 640px máx., `padding: 8px`, borde 1px tinta al 20 %, sombra suave; dentro el campo (16px, `padding: 12px 24px`) y el botón oliva «Quiero mi episodio diario» (Alegreya 700 18px, `padding: 14px 32px`). Móv.: campo y botón apilados, cada uno a todo el ancho.
- Consentimiento: casilla de 16px **sin marcar**, `accent-color: var(--jd-oliva)`, texto 14px pizarra, enlace «Aviso de privacidad» oliva subrayado en 700.
- Despedida: 13 miniaturas de 56px (móv. 48px en fila deslizable), radio 14px, borde 1px oro, `gap: 10px`; firma «Juan Diego Network» (Network en oro) y «Un podcast a la vez.» en Alegreya itálica.

## 11. Hilo dorado

Un solo trazo de 2px `--jd-oro` con `box-shadow`/`filter: drop-shadow(0 0 6px rgba(242,196,61,.6))`, detrás del contenido (`z-index` bajo y `pointer-events: none`), que nunca cruza texto: nace bajo los botones del hero, baja al centro antes de «Hoy toca», se vuelve horizontal en la Ruta, corre por la izquierda en las estaciones (esc. `x = 80px`, móv. `x ≈ 12–20px`) y termina en la base del sol. Se dibuja con el scroll (ver «Capa de movimiento» en `README.md`).
