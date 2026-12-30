# Punto de Fuga · el archivo privado
Qué se guarda aparte cuando el proyecto pase a privado, y cómo hacerlo sin perder nada.

| Queda público | Pasa a privado |
|---|---|
| La página, el juego en la web y las descargas | El código y las herramientas |
| La privacidad y las licencias de terceros | Negocio, simulación, propuestas y preguntas |
| Una nota de prensa y las capturas | La historia completa y el guion, que cuentan el final |

## Cómo
1. Crear un repositorio **privado** y subir allí **toda la historia**: es la prueba de autoría.
   `git clone --mirror [este repositorio]` y `git push --mirror [el privado]`.
2. En el público queda solo lo que produce `npm run construir` y las descargas.
3. Mover los secretos de Actions al privado y borrarlos del público.
4. Cambiar `descargas` en `src/config.js` si cambia la dirección.

**Ojo:** lo que ya fue público pudo copiarse. Volverlo privado protege lo que venga. La página gratuita de GitHub pide un repositorio público o un plan de pago.

## Nunca en ningún repositorio, ni privado
El almacén de firma, claves, cédula, contratos firmados y datos de probadores. Van en un gestor de contraseñas y en una copia fuera de línea.
