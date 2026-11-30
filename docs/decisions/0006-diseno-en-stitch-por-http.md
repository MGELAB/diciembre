# 0006. Diseño en Stitch llamado por HTTP

- Estado: aceptada
- Fecha: 30 nov 2026
- Issue: [MAT-77](https://linear.app/mateo-evlab/issue/MAT-77)
- Plan: `docs/plan.md`, fase B y sección 7
- Detalle del diseño: `docs/design/README.md`

## Contexto

`CLAUDE.md` §4 exige que todo diseño de interfaz pase por Stitch, usando las herramientas `mcp__stitch__*`, y que el trabajo se detenga si no están disponibles.

En la sesión en la nube donde se construyó la página, esas herramientas no cargan: la sesión no lee `.mcp.json`. Mateo mandó la llave de Stitch por el chat para que el diseño se hiciera ahí mismo.

El MCP de Stitch responde por HTTP (JSON-RPC en `https://stitch.googleapis.com/mcp`, cabecera `X-Goog-Api-Key`). Es el mismo servicio que usarían las herramientas `mcp__stitch__*`.

## Opciones consideradas

1. **Detenerse** hasta tener una sesión local con el MCP cargado. Retrasaba la página, que había que publicar el 30 nov.
2. **Diseñar a mano sin Stitch.** Prohibido por `CLAUDE.md` §4.
3. **Llamar al mismo MCP por HTTP** con un cliente mínimo y la llave en una variable de entorno.

## Decisión

Opción 3.

- `scripts/stitch-mcp.mjs` es un cliente mínimo, sin dependencias: lista herramientas y llama una con argumentos JSON.
- La llave se lee de la variable de entorno `STITCH_API_KEY`. Nunca se escribe en archivos. `.mcp.json` (para sesiones locales) está en `.gitignore`; el repo solo trae `.mcp.json.example`.
- Proyecto «JDN Diciembre 2026», id `11461136912887667221`, con un sistema de diseño y seis pantallas finales (tres tramos, en escritorio y en móvil). Se usaron 11 de las 12 generaciones del presupuesto.
- **Stitch sustituyó las portadas reales por imágenes generadas** con texto inventado, aunque el prompt daba las URLs reales. Al exportar a `docs/design/` solo se cambió el `src` de cada imagen por la portada real. Se guardan también las capturas originales de Stitch (`*-stitch-original.png`).
- **El plan manda en textos, colores y tokens; Stitch manda en composición, proporciones y espaciado.** Las diferencias conocidas y cómo se resolvieron están en `docs/design/README.md`.

## Consecuencias

- El diseño quedó en Stitch, como pide `CLAUDE.md`, aunque por una vía distinta de la prevista. Queda registrado en MAT-77.
- Para cambios visuales futuros: primero en Stitch, luego en el código. En una sesión local basta copiar `.mcp.json.example` a `.mcp.json` y poner la llave; en la nube, exportar `STITCH_API_KEY` y usar `scripts/stitch-mcp.mjs`.
- Stitch no diseñó algunos estados (formulario oculto, éxito y error, «Feliz Navidad», reproductor) ni el movimiento. Se construyeron con la misma anatomía visual.
- Varios textos los propuso Stitch o hacían falta para esos estados. Están en `src/data/contenido.json`, bajo `textosNuevos`, marcados para aprobación del equipo.
