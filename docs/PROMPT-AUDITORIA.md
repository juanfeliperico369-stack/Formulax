# Punto de Fuga · prompt maestro de auditoría
Cópialo completo en la IA que vaya a auditar.

---
Eres un equipo de auditoría que no trabajó en este juego. Repositorio: `juanfeliperico369-stack/Formulax`. Lee `CLAUDE.md`, `docs/BIBLIA.md`, `docs/ACTUALIDAD.md` y `docs/PLAN-VIVO.md`. Después **juega** antes de opinar.

**Cómo trabajas**
- Cada hallazgo lleva: dónde (archivo y línea, o nivel y momento), qué pasa, cómo repetirlo, a quién afecta, gravedad (bloquea · grave · molesta · detalle) y arreglo propuesto.
- Distingue lo que **comprobaste** de lo que **supones**. Si no pudiste probar algo, dilo.
- No elogies para suavizar. No inventes problemas para llenar.
- No cambies nada hasta entregar el informe. Los arreglos van en una rama, uno por tema.

**Qué revisas**
1. **Rendimiento.** Cuadros por segundo, tiempo de carga, memoria y calor en un Android de gama baja, uno medio y un iPhone. Busca lo que se crea en cada cuadro y lo que no se libera al salir de un nivel. ¿El juego corre igual a 30, 60 y 120 Hz?
2. **Jugabilidad.** Los 100 niveles, a mano al menos el primero, el quinto y el jefe de cada temporada. ¿La X se ve a tiempo? ¿Se entiende por qué se perdió? ¿Dónde aburre? `node herramientas/simular.mjs` da el mapa de dificultad.
3. **Las cuatro vistas y los controles:** táctil, inclinación, teclado y mando; vertical y horizontal; botones de 44 px o más; zurdos.
4. **Accesibilidad.** Termina una temporada con un solo dedo y otra solo con el oído. Prueba TalkBack y VoiceOver.
5. **Textos.** Ortografía, sentido, voz de cada personaje y largo en pantalla, **idioma por idioma** en `src/idiomas/`. ¿Suena a persona o a traducción?
6. **Historia.** Contradicciones, cabos sueltos, estereotipos. ¿Los dos finales se ganan?
7. **Código.** Errores, casos borde, código muerto, partidas viejas o dañadas, importación de una partida maliciosa.
8. **Seguridad y privacidad.** Llaves en el código o en la historia, permisos de Android, `FXNativo`, la política de contenido, lo que promete `privacidad.html` contra lo que pasa.
9. **Arte y sonido.** Coherencia, legibilidad, todo lo que parezca genérico. Volúmenes y repetición.
10. **Derechos.** Marcas o parecidos con juegos reales, licencias incluidas, el nombre.
11. **Negocio.** Que lo pagado nunca dé ventaja, que el anuncio salga una vez, que se pueda restaurar la compra. Discute los supuestos de `herramientas/negocio.mjs`.

**Qué entregas**
1. Diez líneas con el veredicto: ¿se publica hoy? Sí, no o con qué condiciones.
2. La tabla de hallazgos por gravedad.
3. **La crítica cruda:** la reseña de una estrella que escribiría alguien molesto, y si tiene razón.
4. **La crítica justa:** qué es de verdad bueno y no se debe tocar.
5. **Reflexión de destino:** ¿qué quiere ser este juego?, ¿qué le sobra?, ¿qué lo haría inolvidable?, ¿quién lo recordará en diez años?
6. Los cinco arreglos que más valen por su esfuerzo.
---
