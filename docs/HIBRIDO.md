# Punto de Fuga · un solo mundo, varias formas de dibujar

En la misma calle conviven el 3D, el dibujo, el vector, el píxel y el texto. No son modos ni filtros: cada técnica hace el trabajo que hace mejor, y todas comparten cámara, luz, niebla y escala. El resto de la dirección de arte está en `ARTE.md`.

## La regla
**El 3D dice dónde está todo. Lo demás dice qué significa.** Si algo choca, pesa o proyecta sombra, es 3D. Si dura menos de un segundo, es dibujo. Si se lee a distancia, es vector. Si es una máquina que informa, es píxel. Si obliga a decidir, es texto.

## La tabla
| Familia | Para qué está | Cómo se hace | Cómo vive en el juego | Escala | Luz, niebla y sombra | Choca | Lejos y barato |
|---|---|---|---|---|---|---|---|
| Carros, casas, árboles, gente | Volumen y manejo | 3D por código, `Forma` | Mallas e instancias con índice | Metros reales; pivote en el piso | Completas; da sombra | Sí | Versión sencilla a 30, 48 o 75 m según la calidad |
| Humo, espuma, golpe, hojas | Contar la fuerza de lo que pasó | Dibujo en `canvas` al arrancar: atlas de 8 × 5 | Una malla con instancias, de cara a la cámara (`dibujo.js`) | 0,3 a 3 m; nace en la rueda, el casco o el punto del golpe | Sol, sombra y niebla del mundo; se funde con el piso; no da sombra | No | 34, 64 o 110 estampas a la vez |
| Murales | Que la ciudad recuerde a su gente | Los trazos del retrato sobre pintura de brocha | Una hoja de textura por ciudad | Hasta 15 m; pegado a la pared | Como la pared | No | Un dibujo por ciudad |
| Señales y tiendas | Leer sin parar | Curvas y polígonos vectoriales, convertidos en triángulos una sola vez | Dentro de la malla de la cuadra o de la carretera | Tabla de 5,6 × 1,7 m; aviso de 1 m | Como cualquier objeto | El poste, no | Los mismos triángulos |
| Pantallas de la vía, del arco y del festival | Dar información viva | Dibujos de 12 × 12 puntos escritos como texto | Un cuadro por instancia (`Panel`) | 4,2, 4,9 y 50 m | Luz propia; la niebla sí las tapa | No | Los puntos se vuelven un color liso cuando ya no caben en un píxel |
| Charlas | Decidir y cargar con la decisión | Datos en `charla.js`, frases en los nueve idiomas | Recuadro del tablero | Botones de 44 px o más | No aplica | No | No aplica |

## Medidas que se cumplen
- Los efectos dibujados cambian de pose 12 veces por segundo. Su posición se mueve con la pantalla, así que siguen al objeto.
- En los estilos dibujados, brazos, tronco y cabeza también van a 12 poses por segundo. Piernas y paso no: si se saltaran cuadros, el pie patinaría. En el estilo real todo es continuo.
- Ninguna de estas animaciones toca la simulación: la repetición sale igual, y `npm run revisar` lo comprueba.
- El vector nunca se recalcula por cuadro.
- El píxel se lee con muestreo por punto de cerca y se promedia de lejos: ni borroso ni titilando.
- Ninguna pantalla parpadea. El muro del festival cambia de brillo un 12 % con el golpe de la música.
- Pasar de árbol completo a sencillo y al revés tiene un margen del 12 % de distancia, para que no salte en el borde.

## Las charlas
Trece conversaciones en los sitios del mundo. Aparecen al llegar, detenerse y no traer patrullas.
- **El mundo no se detiene.** Contestar es opcional: con irse basta. La acción de entrar al sitio sigue siendo la misma.
- El texto sale entero de una vez. Se contesta con el dedo, con 1 y 2, o con la cruceta del control.
- Cada respuesta cambia algo que ya existe: chavos, prestigio, fama, una mejora del carro, la tiza, el rumbo o cuánto insisten las patrullas.
- La decisión se guarda en el mismo instante y no se puede cobrar dos veces. Si vendes el sitio donde entrena Vera, ella lo sabe y te lo dice; si no, también.
- Si la mejora ya está al máximo, se paga en chavos: nadie pierde por haber jugado antes.
- `npm run revisar` comprueba que los nombres no se repitan, que cada sitio, voz y requisito exista, que las cinco frases estén en los nueve idiomas, que nada se cobre dos veces y que la decisión sobreviva al guardado.

**Agregar una:** al final de `CHARLAS`, y su frase al final de `ch` en los nueve idiomas: `línea|opción a|opción b|respuesta a|respuesta b`.

## Decisiones
| Decisión | Por qué | Qué cuesta | Lo que se descartó |
|---|---|---|---|
| Efectos dibujados en tarjetas | Las bolas de antes no decían humo ni agua | Mirando recto hacia abajo se nota que son planas | Partículas 3D: más triángulos y menos carácter |
| Atlas dibujado por código | Cero archivos ajenos y poco peso | Se dibuja al arrancar | Imágenes incluidas: más peso en el HTML |
| Vector a triángulos | Filo limpio a cualquier distancia y sin textura | No sirve para dibujos con degradados | Textura: se ve borrosa de cerca |
| Letra de las señales en textura | Los nueve idiomas usan la letra del sistema | De muy cerca pierde filo | Convertir cada letra en triángulos: demasiadas en japonés, chino e hindi |
| Pantallas de puntos dibujados a mano | Se entienden igual en los nueve idiomas | Caben pocas ideas por cuadro | Texto en la pantalla: no cabe traducido |
| Charla sin pausa | Conserva la cámara, el control y el ritmo | Frases cortas | Ventana aparte: sería otro modo |
| **No** usar árboles en tarjeta | Se midió: quitar todos los árboles no bajó el tiempo del cuadro | El monte sigue siendo 3D | Tarjetas de varios ángulos: más memoria y un salto visible, sin ganancia |

## Lo medido
Navegador sin tarjeta gráfica (dibujo por procesador), 412 × 860, San Juan, 30 de diciembre de 2026. **Estos milisegundos solo sirven para comparar antes y después; no son los de un teléfono.**

| | Antes | Ahora |
|---|---|---|
| Cuadro completo, calidad alta (dos tomas) | 230 y 236 ms | 207 y 231 ms |
| Cuadro completo, calidad baja | 108 ms | 102 ms |
| Órdenes de dibujo de la escena, alta | 63 | 66 |
| Triángulos de la escena, alta | 156 mil | 172 mil |
| Triángulos de la escena, baja | 144 mil | 160 mil |
| Peso del juego | 5.246 KB | 5.301 KB |

La diferencia de tiempo cabe en la variación entre tomas: se lee como «no empeoró», no como mejora.

**Los árboles:** en cuatro puntos del mapa se midió el cuadro con vegetación, sin ella y otra vez con ella. Ciudad: 166, 170 y 176 ms. Costa: 239, 251 y 259. Sierra: 244, 243 y 249. Salar: 194, 233 y 237. Sin árboles no fue más rápido en ninguno.

## Lo que se arregló de paso
- **El mar tapaba la calle** en algunas vistas, sobre todo con el teléfono acostado. Eran dos triángulos de dieciocho kilómetros y la profundidad no alcanzaba. Ahora el mar va por baldosas y no pasa por debajo de la ciudad.
- **El piso en sombra parecía agua.** La luz del cielo se leía justo en el cenit, donde el rumbo no existe, y saltaba con el relieve.
- **En teléfonos de 360 de ancho** el acelerador pisaba la flecha derecha.

## Lo que falta
- **No completado:** medir en teléfonos reales, revisar las frases con hablantes nativos y oír el resultado.
- **En proceso:** trece charlas son un comienzo. La estructura admite cadenas más largas sin tocar código.

## Para otra IA o para otro proyecto
1. Empieza por la regla, no por la técnica: si dos formas de dibujar hacen el mismo trabajo, sobra una.
2. Una sola fuente de luz, niebla y escala para todas. Es lo que las une.
3. Separa los relojes: simulación, pantalla y dibujo.
4. Lo transparente no debe escribir en el canal donde el estilo guarda la tinta (`VELO` en `arte.js`).
5. Mide antes de optimizar. Aquí la tarjeta de árbol parecía obligatoria y no hacía falta.
