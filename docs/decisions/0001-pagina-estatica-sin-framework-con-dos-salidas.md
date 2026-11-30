# 0001. Página estática sin framework, con una fuente y dos salidas

- Estado: aceptada
- Fecha: 30 nov 2026
- Issue: [MAT-77](https://linear.app/mateo-evlab/issue/MAT-77)
- Plan: `docs/plan.md`, decisión D1

## Contexto

La página tiene que vivir en dos lugares:

1. Dentro de una página de juandiegonetwork.com, que corre sobre Beamly. Ahí solo se puede pegar código en el widget «Embed Code». No hay forma de subir archivos sueltos de CSS o JS.
2. Como sitio propio y completo, por si Beamly da problemas (plan B) y para tener una versión con etiquetas Open Graph y parámetros UTM.

Quien publica (Mateo y su equipo) no escribe código. Necesita un archivo listo para copiar y pegar, sin pasos de compilación de por medio.

## Opciones consideradas

1. **Framework de sitios (Astro, Vite, Eleventy u otro).** Da comodidad al programar, pero suma dependencias, y su salida natural es un sitio de varios archivos, no un fragmento único para pegar.
2. **Escribir el HTML a mano directo en bloques de Beamly.** Sin control de versiones, sin pruebas y sin forma de tener la versión de Vercel igual.
3. **Una sola fuente en `src/` y un script de build propio, sin dependencias, que genera las dos salidas.**

## Decisión

Opción 3.

- La fuente vive en `src/`: plantilla (`plantilla.mjs`), estilos (`styles.css`), script (`app.js`), motivos SVG (`motivos.mjs`), datos JSON (`src/data/`) y configuración (`config.json`).
- `scripts/build.mjs` usa solo módulos que ya trae Node. Genera:
  - `dist/beamly-embed.html`: un solo bloque con `<style>`, marcado y `<script>`, para el widget «Embed Code».
  - `dist/index.html`: documento completo para Vercel, con encabezado y pie propios, Open Graph y portadas locales en `dist/assets/covers/`.
  - `dist/beamly-iframe.html`: plan B (ver ADR 0002).
- El build minifica CSS y JS con un minificador propio (`scripts/minificar.mjs`), comprueba que el JS resultante compila y acorta los nombres de clase del embed, conservando el prefijo `jd-`. Hoy el embed pesa 148.5 KB; la meta del plan es menos de 150 KB.
- `dist/` se commitea, porque es el entregable que se copia.

## Consecuencias

- Tras cualquier cambio en `src/` hay que correr `npm run build` y commitear `dist/`. La prueba «dist/ está al día con src/» de `npm test` falla si alguien lo olvida.
- La prueba «el embed pesa menos de 150 KB» vigila el tamaño. El margen es poco (1.5 KB): agregar mucho contenido obligará a recortar en otro lado.
- No hay dependencias de producción que actualizar ni vulnerabilidades de terceros en la página.
- Vercel no necesita compilar nada: sirve `dist/` tal cual (`vercel.json` deja vacíos los comandos de instalación y de build).
- El minificador propio es deliberadamente prudente. Si falla, el build se detiene en vez de producir un archivo roto.
