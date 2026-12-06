# Horizon 2027 · formulario

- Las preguntas están en `js/horizon-form.js` (`ALL`, bilingüe). Hay dos formularios: `horizon2027/solicitud.html` (corto, dos pasos) y `horizon2027/consultoria.html` (completo, cinco pasos).
- `formulario.gs` es el Apps Script que recibe las solicitudes: una fila por envío en una hoja de Google (pestaña «Solicitudes» o «Consultoría») y un aviso por correo. Las instrucciones de instalación están al principio del archivo.
- Tras publicarlo, pega la URL `/exec` en `ENDPOINT` (principio de `js/horizon-form.js`). Mientras `ENDPOINT` esté vacío, el formulario prepara un correo en lugar de enviar.
- Las columnas de la hoja se crean solas con la clave de cada pregunta (`k`). Si añades una pregunta, aparece una columna nueva al final; no hay que tocar el script.
- Los valores se guardan siempre en español, aunque el visitante rellene el formulario en inglés (la columna `idioma` lo indica).
