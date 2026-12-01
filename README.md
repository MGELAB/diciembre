# Prepárate este diciembre con JDN

Página de diciembre de Juan Diego Network: presenta los 13 podcasts para vivir el Adviento, la fiesta de la Virgen de Guadalupe y la Navidad, dice cada día qué episodio toca y, cuando se configure Acumbamail, invita a recibir ese episodio por correo cada mañana hasta el 25 de diciembre.

Se publica como un bloque que se pega en el widget «Embed Code» de Beamly, dentro de juandiegonetwork.com. También genera una versión completa que se puede publicar en Vercel.

- Issue en Linear: [MAT-77](https://linear.app/mateo-evlab/issue/MAT-77) · Proyecto: [diciembre](https://linear.app/mateo-evlab/project/diciembre-de62b2166e3e)
- Plan completo: [`docs/plan.md`](docs/plan.md)
- Diseño en Stitch: [`docs/design/README.md`](docs/design/README.md)
- Decisiones: [`docs/decisions/`](docs/decisions/)
- Publicar en Beamly: [`docs/guia-beamly.md`](docs/guia-beamly.md)
- Activar el correo: [`docs/guia-acumbamail.md`](docs/guia-acumbamail.md)

## Qué hay en el repo

| Carpeta o archivo | Qué contiene |
|---|---|
| `dist/` | **Lo que se publica.** `beamly-embed.html` (para Beamly), `index.html` y `assets/` (versión Vercel), `beamly-iframe.html` (plan B). Generado; no se edita a mano |
| `src/` | Fuente de la página: plantilla, estilos, script, datos (`src/data/`) y configuración (`config.json`) |
| `scripts/` | Build de la página, del calendario, de los correos, de la imagen para compartir y de las portadas; cliente de Stitch |
| `tests/` | Pruebas de lógica y del embed (`*.test.mjs`) y pruebas con navegador (`tests/e2e/`) |
| `docs/` | Plan, guías, decisiones, diseño exportado de Stitch, capturas, tabla de correos diarios e investigación |
| `email/` | Plantilla HTML del correo diario |
| `vercel.json` | Configuración para publicar `dist/` en Vercel sin compilar |

## Requisitos

- Node 22.
- Opcional, solo para algunos comandos: Playwright con Chromium (`npm run test:e2e`, `npm run build:og`) y Python 3 con Pillow (`npm run build:covers`). No están en `package.json`; ver [ADR 0005](docs/decisions/0005-biome-como-unico-linter-y-formateador.md).

## Comandos

| Comando | Qué hace |
|---|---|
| `npm install` | Instala la única dependencia de desarrollo (Biome) |
| `npm run build` | Genera `dist/` desde `src/`. Avisa en consola si falta configuración |
| `npm test` | Pruebas de calendario, «Hoy toca», textos y embed. Incluye que `dist/` esté al día y que el embed pese menos de 150 KB |
| `npm run lint` | Revisa formato y estilo de código con Biome |
| `npm run format` | Aplica el formato de Biome |
| `npm run test:e2e` | Pruebas con navegador: tres anchos, anfitrión «hostil», fechas simuladas, formulario simulado, sin JS, y el embed dentro de una página real de juandiegonetwork.com. Necesita Playwright y red |
| `npm run build:calendar` | Regenera `src/data/calendario.json` desde `docs/research/podcasts-fuente.json`, sin red |
| `npm run build:calendar:verificar` | Igual, pero comprueba cada enlace de episodio con una petición HTTP |
| `npm run build:correos` | Regenera `docs/correos-diarios.md` y `.csv` desde el calendario |
| `npm run build:og` | Regenera la imagen para compartir `dist/assets/og-diciembre.jpg` (necesita Playwright) |
| `npm run build:covers` | Vuelve a bajar y optimizar las 13 portadas en `dist/assets/covers/` (necesita Python 3 y Pillow) |

Antes de commitear: `npm run build`, `npm test` y `npm run lint`.

## Ver la página en local

1. `npm install`
2. `npm run build`
3. `npx serve dist` (o, sin descargar nada, `python3 -m http.server 8000 -d dist`)
4. Abre la dirección que indique la consola (con Python: `http://localhost:8000`).

Esto muestra la versión Vercel. Para ver «Hoy toca» de otro día, agrega `?jd_hoy=AAAA-MM-DD` a la dirección, por ejemplo `http://localhost:8000/?jd_hoy=2026-12-12`.

## Configuración: `src/config.json`

| Campo | Para qué sirve | Valor hoy |
|---|---|---|
| `acumbamail.uuid` | Identificador de la cuenta de Acumbamail | vacío |
| `acumbamail.formId` | Número del formulario clásico de Acumbamail | vacío |
| `acumbamail.emailField` | Nombre interno del campo de correo en ese formulario | `email_1` |
| `acumbamail.extraFields` | Campos adicionales que el formulario exija, como pares nombre y valor | `{}` |
| `acumbamail.dobleOptIn` | Debe coincidir con la lista. Si es `true`, el mensaje de éxito pide confirmar desde el correo | `true` |
| `privacyUrl` | Dirección del aviso de privacidad, enlazada junto a la casilla de consentimiento | vacío |
| `urlPagina` | Dirección pública de la página. Va dentro del mensaje de WhatsApp y en el pie de los correos diarios. Es la única fuente | `https://juandiegonetwork.com/diciembre2026` |
| `urlVercel` | Dirección de la versión en Vercel, si se publica. Hace absoluta la imagen para redes, activa el plan B iframe y da al embed un segundo respaldo de portadas (las copias locales de `assets/covers/`) | vacío |
| `ocultarFlotantesDelSitio` | Solo en el bloque de Beamly: oculta en esta página los dos botones flotantes del sitio (mensaje de voz y volver arriba) | `true` |

Mientras `uuid`, `formId` o `privacyUrl` estén vacíos, **la página no promete ningún correo**: no muestra el campo, quita el botón «¿Te lo mandamos cada mañana?» de «Hoy toca» y el cierre dice «Vuelve a esta página cada día: aquí siempre está el episodio exacto de hoy. Muy pronto también te lo mandamos al correo.», con el botón de WhatsApp.

**Después de cambiar cualquier campo hay que correr `npm run build`**, commitear `dist/` y volver a pegar `dist/beamly-embed.html` en Beamly.

Si cambia `urlPagina`, corre también `npm run build:correos`: el pie de los correos diarios la toma del mismo `src/config.json`.

## Cómo se publica

1. Se crea en Beamly una página con slug `diciembre` y se pega `dist/beamly-embed.html` completo en el widget «Embed Code».
2. Se sube `dist/assets/og-diciembre.jpg` como «SEO Image» para la vista previa en WhatsApp.
3. Se publica y se recorre la lista de comprobación en computadora, iPhone y Android.
4. Cuando existan la lista y el formulario de Acumbamail, se llena `src/config.json`, se reconstruye y se vuelve a pegar.
5. Vercel es opcional y nadie lo ha desplegado; antes hay que confirmar que no genera costo.

Pasos completos: [`docs/guia-beamly.md`](docs/guia-beamly.md) y [`docs/guia-acumbamail.md`](docs/guia-acumbamail.md).

## Setup de Stitch

El diseño se hace en Stitch (`CLAUDE.md` §4), proyecto «JDN Diciembre 2026», id `11461136912887667221`. La llave de Stitch **nunca se commitea**.

- **Sesión local de Claude Code:** copia `.mcp.json.example` a `.mcp.json` y reemplaza `PEGA_AQUI_TU_API_KEY_DE_STITCH` por la llave. `.mcp.json` está en `.gitignore`.
- **Sesión en la nube** (donde las herramientas `mcp__stitch__*` no cargan): exporta la llave en la variable de entorno `STITCH_API_KEY` y usa el cliente por HTTP:
  - `node scripts/stitch-mcp.mjs tools` lista las herramientas.
  - `node scripts/stitch-mcp.mjs call <herramienta> '<json>'` llama una.

Por qué y cómo: [ADR 0006](docs/decisions/0006-diseno-en-stitch-por-http.md).

## Decisiones

| ADR | Tema |
|---|---|
| [0001](docs/decisions/0001-pagina-estatica-sin-framework-con-dos-salidas.md) | Página estática sin framework, una fuente y dos salidas |
| [0002](docs/decisions/0002-embed-aislado-dentro-de-beamly.md) | Embed aislado dentro de Beamly |
| [0003](docs/decisions/0003-captura-de-correo-sin-backend-con-acumbamail.md) | Captura de correo sin backend, con Acumbamail |
| [0004](docs/decisions/0004-calendario-por-fecha-y-tope-de-hoy-toca.md) | Calendario por fecha y tope de «Hoy toca» |
| [0005](docs/decisions/0005-biome-como-unico-linter-y-formateador.md) | Biome como único linter y formateador |
| [0006](docs/decisions/0006-diseno-en-stitch-por-http.md) | Diseño en Stitch llamado por HTTP |
| [0007](docs/decisions/0007-figura-del-hero-servida-desde-el-repo.md) | La figura del hero (rostro en constelación) se sirve desde el repo público |

## Pendientes

Del plan (sección 6), solo los puede resolver Mateo o su equipo:

1. Crear en Acumbamail la lista y el formulario clásico, y pasar `uuid` y `formId`. Con eso se activa el campo de correo y se hace la prueba real.
2. Confirmar la URL del aviso de privacidad para la casilla de consentimiento.
3. Confirmar la propuesta editorial del calendario (Las Aventuras de Juan Diego, Here Is Told, Secretos del Tepeyac) y que Adviento vaya alineado por fecha (Día 1 el 30 nov, Día 13 el 12 dic), aunque quede un día corrido respecto a los domingos de 2026.
4. Compartir el brand guideline oficial, o dar permiso a Drive, para contrastarlo.
5. Decidir si «Advent» en inglés y «Las Posadas» se dan de alta en juandiegonetwork.com, y pasar sus enlaces de Spotify.
6. Pegar en Beamly y publicar. Confirmar la dirección final; mientras tanto se usa `https://juandiegonetwork.com/diciembre2026`.

Avisos del build (`npm run build`, 30 nov 2026):

7. «falta configurar Acumbamail (uuid, formId) o privacyUrl»: el formulario queda oculto y se ofrece WhatsApp. Se resuelve con los puntos 1 y 2.
8. «falta config.urlVercel»: la imagen para redes de la versión Vercel queda con dirección relativa y `dist/beamly-iframe.html` apunta a una página vacía. Solo importa si se publica en Vercel.

Otros:

9. Aprobar los textos nuevos que no vienen del brief (propuestos por Stitch o necesarios para estados de la página). Están en `src/data/contenido.json`, bajo `textosNuevos`.
10. Aprobar asuntos y textos de los correos diarios, verificar la etiqueta de baja de Acumbamail y agregar la dirección postal (ver `docs/guia-acumbamail.md`).
11. El embed pesa 148.5 KB, cerca de la meta de 150 KB. Agregar contenido obligará a recortar en otro lado.
