# 0007. La figura del hero se sirve desde el repo público

- Estado: aceptada
- Fecha: 1 dic 2026
- Issue: [MAT-77](https://linear.app/mateo-evlab/issue/MAT-77)
- Diseño: `docs/design/v3/README.md`

## Contexto

El hero lleva a la derecha, solo en escritorio, el rostro de la Virgen de Guadalupe dibujado como una constelación dorada. Mateo pidió que se hiciera en Stitch y no a mano. Stitch entrega una imagen (1200×896), no un vector: recortada a transparente y a 800 px pesa 164 KB.

El bloque de Beamly completo pesa unos 149 KB y lo más grande que Beamly ha aceptado en producción son 151.8 KB. Incrustar la imagen dentro del bloque lo duplicaría, sin saber si Beamly lo admite, y además la descargarían los celulares, que no la muestran.

## Opciones consideradas

1. **Incrustarla en el bloque** como data URI. Sin dependencias externas, pero el bloque pasaría de 149 KB a más de 360 KB (o unos 200 KB bajando mucho la calidad), por encima de todo lo probado en Beamly, y el móvil cargaría con ella.
2. **Subirla a la biblioteca de medios de Beamly.** Queda en el mismo sitio, pero es un paso manual más para quien publica y hay que volver a tocar el código con la URL que Beamly asigne.
3. **Vectorizarla o volver a dibujarla en código.** Deja de ser la ilustración de Stitch; justo lo que Mateo pidió evitar.
4. **Servirla desde este repo**, que es público: jsDelivr (CDN gratuito sobre GitHub) con el commit fijado, y `raw.githubusercontent.com` como segundo origen.

## Decisión

Opción 4.

- La imagen vive en `dist/assets/constelacion-guadalupe.webp` (igual que las portadas). `src/config.json` → `figuraHero` guarda el archivo, el repo y el commit que la contiene.
- En el embed, `scripts/build.mjs` arma dos URLs con ese commit: `cdn.jsdelivr.net/gh/<repo>@<commit>/<archivo>` y, de respaldo, `raw.githubusercontent.com/<repo>/<commit>/<archivo>`. La página de Vercel usa su copia local.
- `src/app.js` pide la imagen solo cuando la columna de la figura se muestra (contenedor de 1024 px o más), prueba los orígenes en orden y, si ninguno responde, quita la imagen y su nombre accesible: la columna queda con el cielo de estrellas.
- Costo: cero. No se contrata nada.

## Consecuencias

- El bloque de Beamly bajó a 149 KB (el manto calcado anterior iba dentro) y el móvil no descarga la figura.
- **Para cambiar la imagen:** reemplazar el archivo, hacer commit y push, poner ese commit en `figuraHero.commit` y correr `npm run build`. Una prueba (`tests/embed.test.mjs`) falla si el commit fijado no trae el mismo archivo que `dist/`.
- El commit fijado está hoy en la rama de trabajo. jsDelivr guarda de forma permanente lo que ya sirvió, pero el respaldo de GitHub depende de que el commit siga existiendo: al pasar el trabajo a `main` sin aplastar commits no cambia nada; si se aplasta o se borra la rama, conviene volver a fijar un commit de `main`.
- La figura depende de dos servicios ajenos (jsDelivr y GitHub). Si ambos fallan a la vez, la página funciona igual, sin la figura.
- Si algún día el repo deja de ser público, las dos URLs dejan de responder: habría que pasar a la opción 2.
