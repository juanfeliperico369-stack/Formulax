# Punto de Fuga · arte
## La idea
**Una película de carreras contada de noche.** Color contenido, luz con motivo y caras con años encima. La X roja es lo único que grita.

## Estilos
| Estilo | Cómo se ve | De dónde sale |
|---|---|---|
| **Real** (de entrada) | Materiales, sombra y reflejo físicos; interfaz oscura y sobria | Sin trama ni línea de tinta |
| Cómic · Píxel · Pizarra · Tinta · Plano | Tres tonos, trama y línea | Se cambian en el garaje |

## El elenco
Cada persona se esculpe con fórmulas en `taller/`: cráneo, piel, arrugas, pelo hebra por hebra y ropa. De esa escultura salen las demás versiones, y por eso son la misma cara:

| Versión | Uso |
|---|---|
| Ilustración, con cinco gestos | Diálogos, páginas y escudería |
| Vectorial y píxel | Los estilos que las piden |
| 3D de cerca, con piel, ojos y pelo hebra por hebra | Galería del elenco, en el estilo real |
| 3D liviano | La gente de la calle y los estilos dibujados |
| Tinta | Cómic clásico, en SVG |

La luz y el sombreado de la escultura los calcula Blender, que es solo la herramienta: no se usó ningún modelo, foto ni material ajeno.

## Reglas
- **Caras con historia, no caricaturas.** Asimetría, edad y cansancio. Nadie es bonito porque sí.
- **Una seña por persona:** las gafas de Elías, el pañuelo de Meca, el blazer de Octavia, los audífonos de Kiko.
- **La X nunca es adorno.** Si aparece, algo hay que frenar, cerrar o despejar.
- **Nada pintado en el suelo que confunda.** Solo la pista, la X, la tiza de la ruta y el paso de peatones.
- **En los estilos dibujados** la sombra lleva trama y nunca degradado.
- **La letra:** Sofia Sans Condensed en lo real; Londrina Solid, Balsamiq Sans, Kalam y Jersey 10 en lo dibujado. Todas OFL. Japonés y chino usan la letra del sistema.
- **Cada técnica con su oficio:** el 3D ocupa, el dibujo cuenta lo que dura un instante, el vector se lee de lejos, el píxel informa y el texto decide (`HIBRIDO.md`).

## Cómo está hecho
Todo es propio. El mundo se dibuja con código al jugar; los retratos y las dieciséis escenas se generan antes, en `taller/`, y viajan comprimidos dentro del HTML.

## La luz
La luz se calcula con las técnicas de un juego grande. En el estilo real llega continua; en los dibujados, por escalones, trama y tinta, que es lo que describe la tabla. Todo sale de código, en `src/mundo/luz.js` y `src/mundo/arte.js`.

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
