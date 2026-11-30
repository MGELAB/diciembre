# Guía: publicar la página en juandiegonetwork.com (Beamly)

Esta guía es para quien va a publicar la página de diciembre en el sitio de JDN. No hace falta saber programar. Si algo no coincide con lo que ves en pantalla, detente y avisa al equipo técnico (o a Claude) en el issue [MAT-77](https://linear.app/mateo-evlab/issue/MAT-77).

**Qué sabemos y qué no.** Lo que dice esta guía sobre Beamly viene de su documentación pública. Nadie del proyecto ha entrado al panel de Beamly de JDN. Cuando no sabemos cómo se llama un botón, lo decimos («busca la opción para…») en vez de inventarlo.

## Antes de empezar

Ten a la mano:

1. Tu usuario y contraseña del panel de Beamly de juandiegonetwork.com.
2. Acceso al repositorio de GitHub `MGELAB/diciembre`.
3. El archivo de la imagen para compartir: `dist/assets/og-diciembre.jpg` (descárgalo de GitHub a tu computadora).
4. Un iPhone y un teléfono Android para revisar al final.
5. Unos 30 minutos.

**Rama de GitHub.** Mientras el trabajo no se una a `main`, los archivos actualizados están en la rama `claude/elegant-pasteur-d51unf`. En GitHub, elige esa rama en el selector de ramas (arriba a la izquierda de la lista de archivos) antes de abrir cualquier archivo. Si ya se unió a `main`, usa `main`.

**Dirección de la página.** La página asume que vivirá en `https://juandiegonetwork.com/diciembre2026`. Ese enlace va dentro del mensaje de WhatsApp que manda el botón «Compartir por WhatsApp». Si usan otra dirección, avisa al equipo técnico **antes** de pegar: hay que cambiar `urlPagina` en `src/config.json` (es el único lugar: de ahí salen también los correos diarios) y volver a generar los archivos (`npm run build` y `npm run build:correos`).

## Paso 1. Copiar el contenido del embed

El archivo que se pega es `dist/beamly-embed.html`. Pesa unos 149 KB y es una sola pieza: hay que copiarlo **completo**, de la primera a la última línea.

Opción A, desde GitHub en el navegador:

1. Abre el repositorio `MGELAB/diciembre` en GitHub.
2. Elige la rama correcta (ver arriba).
3. Entra a la carpeta `dist`.
4. Haz clic en `beamly-embed.html`.
5. Haz clic en el botón «Raw». Se abre una página con solo el texto del archivo.
6. Haz clic en cualquier parte del texto.
7. Selecciona todo con Ctrl+A (Windows) o Cmd+A (Mac).
8. Copia con Ctrl+C o Cmd+C.

Opción B, descargando el archivo:

1. En la página del archivo en GitHub, haz clic en el botón para descargar el archivo crudo (el icono de flecha hacia abajo, «Download raw file»).
2. Abre el archivo descargado con un editor de texto simple (Bloc de notas en Windows, TextEdit en Mac). No lo abras con el navegador: ahí verías la página, no el código.
3. Selecciona todo y copia.

Comprueba lo copiado: el texto empieza con `<!-- Landing «Prepárate este diciembre con JDN»` y termina con `</script>`.

## Paso 2. Crear la página en Beamly

Según la documentación de Beamly, las páginas se manejan en la pantalla «Pages».

1. Entra al panel de Beamly.
2. Ve a «Pages».
3. Busca la opción para crear una página nueva.
4. Llena los ajustes de la página:
   - «Title»: `Prepárate este diciembre con JDN`
   - «Slug»: `diciembre2026`
   - «SEO Title»: `Prepárate este diciembre con JDN`
   - «SEO Description»: `Podcasts para vivir el Adviento, la Virgen de Guadalupe y la Navidad, un día a la vez.` (propuesta; el equipo puede cambiarla)
   - «SEO Image»: sube `og-diciembre.jpg`. Es la imagen que aparece cuando alguien comparte el enlace por WhatsApp.
   - «Page Status»: déjalo en «Draft» (borrador) por ahora.
5. Guarda los ajustes.

## Paso 3. Pegar el código en el widget «Embed Code»

1. Abre la página nueva en el constructor de Beamly.
2. Agrega el widget «Embed Code». Importante: usa este widget, no un bloque de texto.
3. Pega el contenido que copiaste en el paso 1.
4. Guarda.

**Normal: en el editor no se ve igual.** Beamly no ejecuta JavaScript dentro del editor, solo en el sitio publicado. En el editor puedes ver la página sin animaciones, sin fecha de hoy y sin reproductor. No es un error.

**No sabemos todavía:**

- Si Beamly tiene un límite de tamaño para el widget. Si al guardar se corta el código, ve la tabla de problemas.
- Cómo quitar el título de la página o los márgenes que pone Beamly. Si arriba aparece un título duplicado o un espacio en blanco, busca en los ajustes de la página o de la sección la opción para ocultar el título o quitar el relleno. Si no existe, avisa: la página funciona igual.

## Paso 4. Publicar

1. En los ajustes de la página, cambia «Page Status» a «Published».
2. Guarda.
3. Abre `https://juandiegonetwork.com/diciembre2026` en una ventana privada del navegador.

**El menú del sitio.** Las páginas nuevas no aparecen solas en el menú de juandiegonetwork.com. Si quieren que esté en el menú, se agrega desde «Customize». Es opcional.

## Paso 5. Lista de comprobación después de publicar

Revisa todo en la página publicada, no en el editor. Hazlo en computadora y en los dos teléfonos.

- [ ] La página ocupa todo el ancho de la pantalla (el fondo azul noche llega de borde a borde).
- [ ] En el celular no hay scroll horizontal: al deslizar a los lados, la página no se mueve.
- [ ] Las portadas de los podcasts cargan (en la cinta de arriba y en las tarjetas).
- [ ] El botón «Empezar por hoy» baja a la sección «Hoy toca». No debe mandarte al inicio del sitio.
- [ ] «Hoy toca» muestra la fecha de hoy y el episodio del día.
- [ ] «La ruta del mes» es un calendario de ventanas del 29 nov al 25 dic, con la de hoy en dorado y las de días pasados abiertas. En el celular se desliza de lado y al abrir la página queda centrado en hoy.
- [ ] Al tocar un día del calendario se abre un popup «Lo del…» con lo de ese día, por encima de todo (también del menú del sitio). «Hoy toca» no cambia y la página no se mueve. El popup se cierra con la X de arriba a la derecha, tocando fuera de él y con «Volver a hoy»; mientras está abierto, la página de fondo no se desplaza.
- [ ] Dentro del popup, el play de un episodio suena en el reproductor de abajo y sigue sonando al cerrar el popup.
- [ ] Los botones del calendario no salen vacíos (cada ventana trae su día de la semana y su número).
- [ ] El botón «Escucha un adelanto» de una tarjeta reproduce audio.
- [ ] Al dar play aparece el reproductor abajo a la izquierda, completo y sin tapar los botones redondos del sitio (subir y micrófono). Sigue ahí al bajar hasta el pie de la página.
- [ ] El menú del sitio sigue funcionando y nada de la página lo tapa.
- [ ] Ve a otra página del sitio con el menú y vuelve a la de diciembre: todo sigue bien (animaciones, «Hoy toca», audio).
- [ ] El botón «Compartir por WhatsApp» abre WhatsApp con el mensaje y el enlace `https://juandiegonetwork.com/diciembre2026`.
- [ ] Mientras el correo no esté configurado, la página termina con el aviso «Próximamente · Un correo diario» bajo el sol, sin botón ni campo de correo. En el celular, el título «Este diciembre, no camines solo.» se lee bien sobre el fondo rosa.
- [ ] Al pegar el enlace en un chat de WhatsApp aparece la vista previa con la imagen (puede tardar unos minutos la primera vez).
- [ ] Probado en iPhone con Safari.
- [ ] Probado en Android con Chrome.

**Ver otro día.** Para revisar cómo se verá «Hoy toca» en otra fecha, agrega `?jd_hoy=` y la fecha al final de la dirección, por ejemplo `https://juandiegonetwork.com/diciembre2026?jd_hoy=2026-12-12`. Esto se probó en las pruebas automáticas, pero no en Beamly publicado.

**Correo.** Mientras Acumbamail no esté configurado, la página no promete correo: «Hoy toca» no trae el botón «¿Te lo mandamos cada mañana?» y el cierre invita a volver cada día y a compartir por WhatsApp. Es lo esperado. Ver `docs/guia-acumbamail.md`.

## Si algo falla

| Síntoma | Causa probable | Arreglo |
|---|---|---|
| Se ve el código como texto en la página | Se pegó en un bloque de texto y no en el widget «Embed Code» | Borra ese bloque y pega de nuevo en «Embed Code» |
| Todo se ve sin estilo: letras de sistema, sin fondo de noche | El widget recortó o quitó el `<style>` del inicio | Vuelve a pegar asegurándote de que el texto empieza con `<!-- Landing` y sigue con `<style>`. Si se repite, usa el plan B |
| Se ve el contenido pero no se mueve nada, «Hoy toca» no muestra el día y el audio no suena | El JavaScript no corre. Normal en el editor; en la página publicada indica que se cortó el final del código | Revisa en la página publicada. Si sigue igual, vuelve a pegar comprobando que termina en `</script>`. Si se repite, usa el plan B |
| Las portadas no cargan | El proxy de imágenes de Beamly (`images.beamly.com`) falló | La página prueba sola otra versión más chica del proxy y, si tampoco responde, la imagen original de Captivate. Recarga una vez. Si siguen sin cargar, avisa al equipo técnico |
| El código se corta al guardar | Posible límite de tamaño del widget (no documentado) | Avisa al equipo técnico. Plan B |
| «Empezar por hoy» manda al inicio del sitio | Se pegó una versión vieja o editada a mano | Vuelve a copiar `dist/beamly-embed.html` desde la rama correcta |
| Hay scroll horizontal en el celular | Algún margen de Beamly alrededor del widget | Manda una captura al equipo técnico con el modelo de teléfono |
| El reproductor o algo de la página tapa el menú o los botones flotantes del sitio | Choque con estilos del sitio no previsto | Captura de pantalla al equipo técnico |
| WhatsApp manda un enlace equivocado | La página se publicó con otro slug y no se actualizó `urlPagina` | El equipo técnico cambia `urlPagina` en `src/config.json`, corre `npm run build` y se vuelve a pegar |
| Al compartir no sale imagen en WhatsApp | Falta la «SEO Image» o WhatsApp guardó una vista previa vieja | Sube `og-diciembre.jpg` como «SEO Image»; prueba con el enlace en otro chat |

## Plan B: iframe a la versión de Vercel

Si el embed no funciona dentro de Beamly, se puede mostrar la página completa dentro de un recuadro (iframe) que ajusta su alto solo. El archivo es `dist/beamly-iframe.html`.

**Requisito: antes hay que publicar la versión de Vercel** (siguiente sección). Hoy el archivo apunta a `about:blank`, es decir, a una página vacía.

1. Publica en Vercel y anota la dirección que te da.
2. El equipo técnico pone esa dirección en `urlVercel` dentro de `src/config.json` y corre `npm run build`.
3. Copia `dist/beamly-iframe.html` completo, igual que en el paso 1.
4. En Beamly, reemplaza el contenido del widget «Embed Code» por ese texto.
5. Publica y repite la lista de comprobación.

## Publicar en Vercel (opcional)

**Nadie ha publicado esta página en Vercel todavía.** Es opcional: solo hace falta para el plan B o si quieren una dirección propia fuera de Beamly.

**Antes de crear el proyecto: confirmar que no genera costo.** La regla del proyecto (`CLAUDE.md` §3) prohíbe activar cualquier cosa con costo sin aprobación explícita. Revisa en qué plan está la cuenta de Vercel de JDN y sus condiciones de uso. Si hay cualquier duda, se asume que cuesta y se pregunta. Registra la aprobación como comentario en MAT-77.

El repositorio ya está listo: `vercel.json` le dice a Vercel que no instale ni compile nada y que publique la carpeta `dist/` tal cual.

Pasos generales:

1. Entra a tu cuenta de Vercel.
2. Busca la opción para crear un proyecto nuevo importando un repositorio de GitHub.
3. Elige `MGELAB/diciembre`. Si no aparece, Vercel te pedirá permiso para ver los repositorios de GitHub.
4. Si te pregunta el tipo de proyecto o framework, elige la opción sin framework (en Vercel suele llamarse «Other»).
5. No cambies los comandos de build ni la carpeta de salida: ya vienen de `vercel.json`.
6. Despliega.
7. Anota la dirección que te da Vercel y pásala al equipo técnico para llenar `urlVercel` en `src/config.json`. Con eso, la vista previa para redes de la versión Vercel usa una imagen con dirección completa y el plan B queda listo.

Ojo: la configuración de Vercel publica la rama que elijas como producción (normalmente `main`). Si el trabajo sigue en otra rama, únelo a `main` antes o elige esa rama.
