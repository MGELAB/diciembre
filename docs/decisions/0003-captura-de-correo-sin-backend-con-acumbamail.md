# 0003. Captura de correo sin backend, con el formulario de Acumbamail

- Estado: aceptada
- Fecha: 30 nov 2026
- Issue: [MAT-77](https://linear.app/mateo-evlab/issue/MAT-77)
- Plan: `docs/plan.md`, decisión D6

## Contexto

La página debe ofrecer «el episodio exacto de cada día» por correo. JDN ya usa Acumbamail. La página no tiene servidor propio: vive como bloque pegado en Beamly y, opcionalmente, como sitio estático en Vercel.

Lo verificado sobre Acumbamail:

- Un formulario clásico expone un endpoint que se puede llamar desde el navegador: `POST https://acumbamail.com/newform/js/subscribe/<uuid-cuenta>/<form_id>/`. Responde JSON con `status`: 0 suscrito, -2 ya suscrito, 1 parámetros inválidos, -3 faltan parámetros, -1 error. La respuesta permite llamadas desde cualquier origen.
- El mismo formulario tiene una página alojada: `https://acumbamail.com/newform/web/<uuid>/<form_id>/`.
- La API con `auth_token` da acceso a toda la cuenta.

No verificado: un envío real, porque el formulario todavía no existe, ni los nombres exactos de los campos del formulario que se cree.

## Opciones consideradas

1. **API de Acumbamail con token.** El token daría control total de la cuenta. No puede ir en el navegador.
2. **Función serverless (por ejemplo en Vercel) que guarde el token y llame a la API.** Segura, pero suma un servicio que desplegar y mantener, y posible costo.
3. **Insertar el script oficial del formulario de Acumbamail.** Sin control del diseño ni de los mensajes, y más código ajeno dentro de Beamly.
4. **Formulario propio que llama al endpoint del formulario clásico.** Sin token, sin servidor, con nuestro diseño.

## Decisión

Opción 4.

- Configuración en un solo lugar, `src/config.json`: `acumbamail.uuid`, `acumbamail.formId`, `acumbamail.emailField` (por defecto `email_1`), `acumbamail.extraFields`, `acumbamail.dobleOptIn` y `privacyUrl`.
- **Mientras falte `uuid`, `formId` o `privacyUrl`, el campo de correo no se muestra** y la sección ofrece compartir por WhatsApp. La página nunca recibe correos que no van a ningún lado. El build avisa en consola.
- `status` 0 o -2 cuentan como éxito. Cualquier otro resultado, o un error de red, muestra un mensaje claro con enlace a la página alojada del formulario.
- Validación de correo, casilla de consentimiento obligatoria y sin marcar, y un campo trampa propio contra robots.
- `extraFields` permite mandar campos que el formulario exija además del correo.
- Si existe `window.gtag` (GA4 del sitio), se registra el evento `jd_suscripcion` con el resultado.
- **Se recomienda doble opt-in en la lista.** El endpoint es público: sin confirmación, cualquiera podría inscribir correos ajenos. Con `dobleOptIn: true` el mensaje de éxito dice «Revisa tu correo y confirma tu suscripción».

## Consecuencias

- Activar el correo requiere que alguien con la cuenta de JDN cree la lista y el formulario y pase dos datos. Pasos en `docs/guia-acumbamail.md`.
- El flujo se probó con un endpoint simulado (éxito, ya suscrito y error) en `tests/e2e/smoke.mjs`. **Falta la prueba real** con el formulario de JDN.
- Si Acumbamail cambia ese endpoint, la página muestra el error con el enlace de respaldo; no se pierde nada en silencio, pero tampoco se inscribe a nadie.
- `dobleOptIn` en la configuración debe coincidir con lo que tenga la lista en Acumbamail, porque solo cambia el texto de éxito.
