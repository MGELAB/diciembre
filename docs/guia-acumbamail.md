# Guía: activar el correo diario con Acumbamail

Esta guía explica cómo encender el correo diario de diciembre: la suscripción desde la página y el envío de un correo por día hasta Navidad. No hace falta saber programar. Las decisiones técnicas están en `docs/decisions/0003-captura-de-correo-sin-backend-con-acumbamail.md` y `docs/decisions/0004-calendario-por-fecha-y-tope-de-hoy-toca.md`.

**Qué sabemos y qué no.** Nadie del proyecto ha entrado a la cuenta de Acumbamail de JDN. Lo verificado es cómo responde un formulario clásico de Acumbamail desde fuera. Los nombres de botones y menús de Acumbamail no los conocemos con certeza: cuando no se sepa, la guía dice «busca la opción para…».

## Qué hace la página hoy

Mientras falte configuración, **la página no pide ningún correo**: no muestra el campo, «Hoy toca» no trae el botón «¿Te lo mandamos cada mañana?» y la página termina en «Compartir» y, debajo, un aviso sereno sin botón:

> **Próximamente · Un correo diario.** Cada mañana, el episodio exacto de ese día en tu correo, hasta Navidad. Lo estamos preparando. Mientras tanto, aquí siempre está lo de hoy.

Así nadie deja su correo en un formulario que no lleva a ningún lado. Se puede publicar la página hoy así, y activar el correo después. **Al configurar el correo (paso B), el aviso «Próximamente» se convierte en el formulario** «¿Quieres que sea más fácil?» y aparece el botón «¿Te lo mandamos cada mañana?» en «Hoy toca». Es automático: lo decide el build según `src/config.json`.

## Paso A. Crear la lista y el formulario en Acumbamail

Lo hace alguien con acceso a la cuenta de JDN.

1. Entra a Acumbamail.
2. Busca la opción para crear una lista nueva. Nombre sugerido: `Diciembre 2026 · episodio diario`.
3. En la configuración de la lista, deja activo el **doble opt-in** (confirmación por correo). Ver «Por qué doble opt-in» más abajo.
4. Busca la opción para crear un formulario de suscripción para esa lista. Elige el formulario **clásico** (no uno emergente).
5. Deja el campo de correo. Si agregas otros campos obligatorios (nombre, casilla de aceptación), anótalos.
6. Guarda el formulario.

### Dónde encontrar los dos datos

Hacen falta dos datos: el **uuid** de la cuenta y el **formId** del formulario. Aparecen en dos lugares:

- En la dirección de la página alojada del formulario (la versión que Acumbamail publica en su propio sitio):
  `https://acumbamail.com/newform/web/<uuid>/<formId>/`
- En el código de inserción que da Acumbamail para poner el formulario en una web, dentro de la dirección del script:
  `https://acumbamail.com/newform/dynamic/js/<uuid>/<formId>/`

Ejemplo inventado: en `https://acumbamail.com/newform/web/AbC123xYz/98765/`, el uuid es `AbC123xYz` y el formId es `98765`.

Busca en el formulario la opción para compartirlo o insertarlo en una web; ahí suele aparecer una de esas dos direcciones.

### Qué mandarle al equipo técnico (o a Claude)

Manda en el issue [MAT-77](https://linear.app/mateo-evlab/issue/MAT-77):

1. El **uuid**.
2. El **formId**.
3. La dirección del **aviso de privacidad** de JDN (para el enlace junto a la casilla de consentimiento). Sin ella el campo de correo tampoco aparece.
4. Si el formulario tiene **campos obligatorios además del correo**, cuáles son. Si puedes, pega también el código de inserción completo: ahí se ven los nombres internos de los campos.
5. Si dejaste el doble opt-in activo o no.

Estos datos no son secretos: aparecen en cualquier formulario publicado. **No mandes** la contraseña de Acumbamail ni el «auth token» de la API; no hacen falta y no deben ir en la página.

## Paso B. Qué pasa después

Lo hace el equipo técnico:

1. Llena en `src/config.json`: `acumbamail.uuid`, `acumbamail.formId`, `privacyUrl` y, si el formulario lo exige, `acumbamail.extraFields` (campos extra) o `acumbamail.emailField` (si el campo de correo no se llama `email_1`). Ajusta `acumbamail.dobleOptIn` a lo que tenga la lista: cambia el mensaje de éxito.
2. Corre `npm run build`. El aviso «falta configurar Acumbamail» debe desaparecer y el cierre de `dist/` pasa del aviso «Próximamente» al formulario.
3. Corre `npm test` y `npm run lint`.
4. Hace commit y push con `MAT-77` en el mensaje.
5. Se vuelve a pegar `dist/beamly-embed.html` en el widget «Embed Code» de Beamly (pasos en `docs/guia-beamly.md`).

Después, **prueba real con un correo propio**:

- [ ] En la página publicada aparece el campo de correo, la casilla de consentimiento sin marcar y el botón «Quiero mi episodio diario».
- [ ] Al enviar sin marcar la casilla, la página pide marcarla.
- [ ] Al enviar con todo bien, aparece el mensaje de éxito. Con doble opt-in: «¡Listo! Revisa tu correo y confirma tu suscripción para empezar a recibir tu episodio diario.»
- [ ] Llega el correo de confirmación de Acumbamail (si hay doble opt-in). Confirma.
- [ ] El correo aparece en la lista de Acumbamail como suscrito.
- [ ] Al enviar el mismo correo otra vez, la página dice «Ya estabas en la lista. Mañana te llega el episodio del día.»
- [ ] Borra tu correo de prueba de la lista si no quieres recibir los envíos.

**Honeypots de Acumbamail.** El formulario clásico de Acumbamail trae campos trampa ocultos con nombres como `a<N>c`, `b<N>c` y `c<N>c` (con `<N>` el número del formulario), que deben llegar vacíos. Si el formulario los exige, se mandan vacíos con `extraFields`, por ejemplo `"extraFields": { "a123c": "", "b123c": "", "c123c": "" }`. Copia los nombres exactos del HTML del formulario de Mateo. Esto tampoco se ha probado contra un formulario real.

**Sin JavaScript.** El formulario nace oculto (`hidden`) y solo el script lo muestra; así nunca se envía por su cuenta ni deja el correo en la dirección de la página (que leen GA4 y el píxel de Meta del sitio). Quien no tiene JavaScript ve un botón a la página alojada del formulario. El envío espera como máximo 12 s; después muestra el mismo mensaje de error con el enlace a la página alojada. Los eventos de medición (`jd_suscripcion`) solo llevan el estado, nunca el correo.

**Importante: el envío real nunca se ha probado**, porque el formulario no existe todavía. Se probó con una simulación de las respuestas de Acumbamail (éxito, ya suscrito y error). Si la prueba real falla, la página muestra «No pudimos inscribirte desde aquí» con un enlace a la página alojada del formulario, así que nadie queda sin opción. Avisa en MAT-77 con una captura.

### Por qué doble opt-in

El formulario es público: cualquiera puede escribir cualquier correo, también uno ajeno. Con doble opt-in, solo entra a la lista quien confirma desde su propio buzón. Eso evita inscribir a personas que no lo pidieron, cuida la reputación de envío de JDN y deja constancia de cada consentimiento.

## Paso C. Los correos diarios

### Recomendación: una campaña programada por fecha

Programa **una campaña por día**, con fecha y hora fijas, a toda la lista. No uses una secuencia automática que empiece el día en que cada persona se suscribe.

Así, quien se suscribe el 10 de diciembre recibe el correo del 10, que es lo mismo que «Hoy toca» muestra en la página. Con una secuencia, esa persona recibiría el 10 de diciembre el episodio del 29 de noviembre.

### Qué material hay

- `docs/correos-diarios.md`: tabla legible, un renglón por día del 29 nov al 25 dic. Trae asunto, preencabezado (el texto corto que se ve junto al asunto), episodio principal, «también hoy», «para la noche», «In English», lo que quedó fuera del tope y si el día lleva propuesta editorial. Todos los enlaces ya llevan parámetros de medición (`utm_…`).
- `docs/correos-diarios.csv`: los mismos datos en hoja de cálculo, por columnas.
- `email/plantilla-diaria.html`: diseño del correo. Tiene huecos como `{{asunto}}` o `{{principal_titulo}}` que se llenan con la fila del día del CSV.

Los días 29 y 30 nov ya pasaron. Según la tabla, **quedan 25 correos por programar, del 1 al 25 de diciembre**.

### Cómo armar cada campaña

1. Abre `docs/correos-diarios.csv` en Excel o Google Sheets.
2. En Acumbamail, busca la opción para crear una campaña nueva con código HTML propio.
3. Pega el contenido de `email/plantilla-diaria.html`.
4. Reemplaza cada `{{hueco}}` con el dato de la fila del día. Si ese día no hay segundo o tercer «también hoy», o no hay «In English», borra esa fila de la tabla del correo.
5. Llena `{{logo_url}}` con la dirección de una imagen del logo de JDN y `{{direccion_postal}}` con la dirección postal de JDN.
6. Pon el asunto y el preencabezado de la tabla.
7. Elige la lista de diciembre como destinataria.
8. Manda una prueba a tu correo y revísala en el celular.
9. Programa el envío para la fecha del día a la hora elegida.

Si el equipo prefiere, el equipo técnico (o Claude) puede generar los 25 correos ya llenos a partir del CSV.

### Hora sugerida

**6:00 a. m., hora del centro de México.** La audiencia de JDN está en México y en Estados Unidos. En diciembre, las 6:00 en la Ciudad de México son las 6:00 en Chicago, las 7:00 en Nueva York y las 4:00 en Los Ángeles. Así el correo ya está en la bandeja al despertar, en México y en la mayor parte de Estados Unidos, y nadie lo recibe a medianoche del día anterior.

Antes de programar, revisa en qué zona horaria tiene configurada la cuenta de Acumbamail la programación de envíos.

### Qué revisar antes de programar

- [ ] **Asuntos y textos son propuesta.** Los escribió Claude en la voz de JDN; el equipo debe aprobarlos o cambiarlos.
- [ ] **Filas con «Propuesta editorial».** Las asignaciones de Las Aventuras de Juan Diego, Here Is Told y Secretos del Tepeyac las propuso el proyecto; confírmalas.
- [ ] **Adviento va por fecha** (Día 1 el 30 nov, Día 13 el 12 dic, Día 26 el 25 dic). Los episodios pensados para domingo caen en lunes. Confirma que así está bien.
- [ ] **Etiqueta de baja.** La plantilla usa `*|UNSUBSCRIBE_URL|*` en el enlace «Darme de baja». No está verificado que esa sea la etiqueta de Acumbamail. Busca en el editor de Acumbamail la opción para insertar el enlace de baja y usa la que dé. Sin enlace de baja válido no se debe enviar.
- [ ] **Dirección postal** de JDN en el pie. Es obligatoria en correos masivos.
- [ ] **Enlace a la página.** El pie apunta a `https://juandiegonetwork.com/diciembre2026`. Si la página se publicó con otra dirección, avisa al equipo técnico para regenerar la tabla.

## Costos

Este proyecto **no activó ningún gasto**. Crear campañas, automatizaciones y envíos en Acumbamail consume los créditos o el plan de la cuenta de JDN. Según lo investigado, las automatizaciones solo funcionan en planes de pago y cada correo enviado consume créditos. Es decisión del equipo.

Para estimar cuántos envíos serán:

**suscriptores × días que faltan**

Ejemplo: 500 suscriptores el 1 de diciembre × 25 correos = 12,500 envíos. Como la lista crece durante el mes, el total real será menor que tomar la cifra final por 25. Compara ese número con lo que permite el plan actual antes de programar. Si hace falta ampliar el plan, eso requiere aprobación y se registra en MAT-77.

## Privacidad

La casilla de consentimiento de la página dice:

> Acepto recibir el correo diario de diciembre de Juan Diego Network y el Aviso de privacidad.

con enlace al aviso de privacidad que nos pasen. La casilla aparece sin marcar y es obligatoria.

El texto **no promete nada sobre lo que pase después del 25 de diciembre**. El equipo decide:

- si la lista se borra, se archiva o se invita a esas personas a otra lista al terminar diciembre;
- si se manda un último correo explicando qué sigue.

Lo que se decida debe ser coherente con el aviso de privacidad de JDN. Si la idea es seguir escribiéndoles después de Navidad, lo más claro es pedir ese permiso aparte (por ejemplo, en el último correo).
