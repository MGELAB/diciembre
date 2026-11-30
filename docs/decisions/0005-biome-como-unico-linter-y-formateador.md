# 0005. Biome como único linter y formateador

- Estado: aceptada
- Fecha: 30 nov 2026
- Issue: [MAT-77](https://linear.app/mateo-evlab/issue/MAT-77)
- Plan: `docs/plan.md`, decisión D8

## Contexto

`CLAUDE.md` §7 pide un solo formateador y un solo linter definidos en el repo, y §5 pide justificar cada dependencia nueva. El proyecto no tiene dependencias de producción (ver ADR 0001). Las pruebas usan `node --test`, que ya trae Node. Las pruebas con navegador y la imagen para compartir usan Playwright.

## Opciones consideradas

1. **ESLint + Prettier.** Estándar, pero son dos herramientas con su configuración y varios paquetes.
2. **Biome.** Una sola herramienta que formatea y revisa JavaScript, JSON y CSS, con un solo paquete.
3. **Sin linter.** Va contra `CLAUDE.md` §7.

Para Playwright:

1. **Agregarlo como dependencia de desarrollo.** Descarga navegadores pesados en cada `npm install`.
2. **Usar el Playwright que ya trae el entorno de trabajo**, cargándolo solo en los scripts que lo necesitan.

## Decisión

- **Biome (`@biomejs/biome` 2.6.9, versión fija) es la única dependencia de desarrollo.** Configuración en `biome.json`: sangría de 2 espacios, ancho de línea 100, reglas recomendadas. Ignora `dist/`, `docs/design/`, `docs/research/`, `email/`, los archivos Markdown y los JSON generados del calendario.
- `npm run lint` corre `biome check .` y `npm run format` aplica el formato.
- **Playwright no se agrega al `package.json`.** `tests/e2e/comun.mjs` y `scripts/build-og.mjs` lo cargan del entorno.

## Consecuencias

- `npm install` solo instala Biome.
- `npm test` y `npm run lint` corren en cualquier máquina con Node 22.
- `npm run test:e2e` y `npm run build:og` solo corren donde Playwright y Chromium ya estén instalados. En otra máquina hay que instalarlos aparte; no forman parte del flujo para publicar.
- `npm run build:covers` usa Python 3 con Pillow, también fuera de `package.json`. Solo hace falta para volver a bajar las portadas.

## Actualización del 30 nov

Se añade una segunda dependencia de desarrollo: `grapesjs` (versión exacta `0.21.13`). Es el motor del constructor de páginas de Beamly y solo la usa la prueba `tests/e2e/editor-beamly.mjs`. Sin ella no hay forma de reproducir lo que Beamly hace con el bloque al guardarlo (ver ADR 0002). No va en el código que se publica.
