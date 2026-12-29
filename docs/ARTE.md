# Fórmula X · arte
## La idea
**Un profesor dibujó este mundo.** Tinta, papel, trama de imprenta y tiza. Es rudo en las sombras y tierno en las caras.

## Reglas
- **Tres tonos por objeto:** luz, sombra y tinta. La sombra lleva trama de puntos, nunca degradado.
- **Dos colores mandan en cada temporada.** El rojo y el amarillo de la X se cuidan para que la marca siempre resalte.
- **La X nunca es adorno.** Si aparece, algo hay que frenar, cerrar o despejar.
- **Las caras son formas simples** con una sola marca: las gafas cuadradas de Elías, el pañuelo de Meca, el mechón de Octavia, los audífonos de Kiko.
- **Nada pintado en el suelo que confunda.** Solo la pista, la X, la tiza de la ruta y el paso de peatones.
- **La letra** va grande y corta. Títulos en Londrina Solid, texto en Balsamiq Sans (también en ruso), Kalam para el hindi y Jersey 10 para el estilo píxel; japonés y chino usan la letra del sistema. Todas con licencia OFL.

## Cómo está hecho
Todo se dibuja con código: en el juego no hay fotos, modelos ni imágenes ajenas. Un solo material para el mundo entero, con luz por escalones y trama. Un paso final aplica la línea de tinta y el estilo elegido. Los personajes y el cómic son SVG.

## La luz
La luz se calcula con las técnicas de un juego grande, pero llega al papel por escalones, trama y tinta. Todo sale de código, en `src/mundo/luz.js` y `src/mundo/arte.js`.

| Técnica | Cómo se ve aquí | Desde el nivel |
|---|---|---|
| Ruido procedural | Manchas de asfalto, pasto, nubes y charcos | Ligero |
| Texturas PBR, mapas de normales y de rugosidad | Seis superficies: asfalto, tierra, ladrillo, repello, agua y tela. El relieve sale en tres tonos | Ligero |
| Dispersión subsuperficial | Hojas, piel y ropa se encienden a contraluz | Ligero |
| Luz de borde fresnel | Un filo claro recorta carros, gente y árboles | Ligero |
| Cáustica | Red de luz en el agua, la orilla y los charcos | Ligero |
| Cielo panorámico HDR | Montañas, ciudad con ventanas o mar en el horizonte. Pinta, vidrios y agua lo reflejan | Ligero |
| Nubes volumétricas | Se calculan por dentro y se recortan en tres tonos | Ligero |
| Dispersión atmosférica | La bruma se calienta hacia el sol y se enfría al otro lado | Ligero |
| Ciclo de día y noche | Ciudad libre: un día en ocho minutos. Sin fin: la hora sale del número. Historia: la hora de cada temporada, que se corre un poco | Ligero |
| Mapeo de tonos ACES y etalonaje | Cada lugar tiene su tinte, contraste y saturación | Ligero |
| Partículas | Lluvia, polen y cocuyos, además del humo y las chispas | Ligero |
| Geometría procedural | Todo el mundo, y ahora matas de pasto que mueve el viento | Ligero |
| Sombras suaves direccionales | La penumbra se imprime con puntos que crecen | Medio |
| Oclusión ambiental | Achurado de plumilla en los rincones | Medio |
| Luz y niebla volumétricas | Rayos de sol y haz de los faros, por escalones | Medio |
| Resplandor emisivo | Ventanas, faros y neón | Medio |
| Desenfoque de movimiento | Barre lo que pasa; quien juega queda nítido. Se apaga con «Movimiento» | Medio |
| Reflejo planar | Vía mojada y mar | Completo |

**Niveles.** Ligero, medio y completo. En automático, el celular empieza en medio y el computador en completo; si el aparato no alcanza, baja solo y lo recuerda.

**Lo que no cambia:** la X, el modo de alto contraste, los filtros para daltonismo y los cinco estilos.

## Lugares
| Lugar | Seña |
|---|---|
| San Juan | Casas de colores, garita, mar y flamboyanes |
| Nueva York | Ladrillo, tanques de agua, puente de cables |
| Medellín | Laderas de ladrillo y luces subiendo la montaña |
| Barcelona | Esquinas cortadas, torres y mar |
| Óvalo, costa, bosque, neón, lluvia | Un color dueño para cada uno |

Son retratos inventados: se reconoce la ciudad, no un edificio real.

## Sonido
Todo se sintetiza en el momento: motores, llantas, choques y siete temas (plena, montuno, noche, pizarra, autopista, máquina y duelo). No hay ninguna grabación.
