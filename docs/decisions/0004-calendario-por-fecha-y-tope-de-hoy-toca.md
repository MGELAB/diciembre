# 0004. Calendario por fecha y tope de «Hoy toca»

- Estado: aceptada (con puntos editoriales por confirmar)
- Fecha: 30 nov 2026
- Issue: [MAT-77](https://linear.app/mateo-evlab/issue/MAT-77)
- Plan: `docs/plan.md`, decisiones D5 y D7

## Contexto

Son 13 podcasts. Del 29 nov al 25 dic, varios tocan el mismo día: Adviento en español y en inglés, dos novenas que se enciman del 4 al 9 dic, Las Aventuras de Juan Diego, Here Is Told, el Rosario del Día, programas para la noche y, del 16 al 24 dic, tres novenas de Navidad más Las Posadas. Si «Hoy toca» los muestra todos, nadie sabe por dónde empezar.

Los episodios de Adviento se publicaron en 2025 ligados a la fecha: «Día 13: Día de la Virgen de Guadalupe» salió el 12 dic. En 2026 el Adviento empezó el domingo 29 nov.

Varios feeds traen episodios promocionales de otros programas.

## Opciones consideradas

1. **Adviento alineado al calendario litúrgico de 2026** (Día 1 el domingo 29 nov). El Día 13 caería el 11 dic y el Día 26 el 24 dic: los episodios de fiesta quedarían un día antes.
2. **Adviento alineado por fecha**, como se publicó (Día 1 el 30 nov). El Día 13 cae el 12 dic y el Día 26 el 25 dic, pero los episodios pensados para domingo caen en lunes.
3. Para el correo: **secuencia automática que arranca el día de la suscripción**, o **una campaña por fecha** para toda la lista.

## Decisión

- **Adviento por fecha (opción 2).** 29 nov: introducción. 30 nov al 25 dic: Día 1 al 26. Se acepta el día corrido respecto a los domingos de 2026 para proteger el 12 dic y el 25 dic. Queda como pendiente que el equipo lo confirme.
- **Filtro de episodios ajenos.** `scripts/build-calendar.mjs` excluye promociones de otros programas con una lista por `guid`, revisando tipo y título. Una prueba fija cuántos episodios propios quedan por programa; si un conteo cambia, se revisa a mano.
- **Tope de «Hoy toca»: 1 episodio principal + hasta 3 «también hoy» + 1 «para la noche».** Nada más. El principal es Adviento en español. En «también hoy» entran, por prioridad: las novenas en curso (la de la fiesta más cercana primero), el programa para niños que toque, lo propio de la fiesta y, si sobra lugar, Secretos y el Rosario. Del 16 al 24 dic Las Posadas ocupan «para la noche». Los programas en inglés no ocupan lugar: van como enlace discreto «In English».
- **Fechas en hora local de quien visita**, comparadas como texto `AAAA-MM-DD`. Antes del 29 nov muestra un texto de arranque; después del 25 dic, «Feliz Navidad».
- **Correo: una campaña programada por fecha, una por día (opción 3b).** Así quien se suscribe el 10 dic recibe lo del 10 dic, igual que la página. `docs/correos-diarios.md` y `.csv` usan el mismo tope.
- Las asignaciones de Las Aventuras de Juan Diego, Here Is Told y Secretos del Tepeyac son **propuesta editorial** y van marcadas así en la tabla de correos.

## Consecuencias

- La lógica vive en `src/lib/hoy.mjs` y la prueban `tests/hoy.test.mjs` y `tests/calendario.test.mjs`. Las pruebas unitarias cubren, entre otras, 28 y 29 nov, 9, 12, 16, 24, 25 y 26 dic; la prueba con navegador revisa 30 nov, 9, 12, 16, 24, 25 y 26 dic.
- Se puede ver cualquier día agregando `?jd_hoy=2026-12-12` a la dirección de la página.
- Lo que toca pero no cabe en el tope aparece en la columna «Fuera del tope» de `docs/correos-diarios.md`, para que el equipo decida si cambia prioridades.
- Las campañas por fecha son más trabajo de carga (una por día) que una secuencia, pero no dependen de cuándo se suscribió cada persona.
- Si el equipo decide alinear Adviento a la liturgia, hay que cambiar la regla en `scripts/build-calendar.mjs` y regenerar calendario, página y correos.
