# Optimización y renderizado: la lista para cualquier proyecto 3D

> Sirve para otros juegos web con Three.js o WebGL. Copia el § 1 en el encargo de la otra IA y dale este archivo.
> Origen: un reel de @sonaria_rafa (30‑dic‑2026) que apaga, uno por uno, los trucos de un juego de carreras. El video dice que son 13, pero solo nombra 5; los otros 8 van en una guía privada que no hemos visto. Los puntos 6 a 18 son nuestros, no de ese video.

## 1. Instrucciones para pegar en el encargo
1. Mide antes y después: llamadas de dibujo, triángulos y milisegundos **por pasada** (sombra, reflejo, escena, efectos), en la misma escena y el mismo instante.
2. No cambies el aspecto sin avisar. Compara la imagen con el truco y sin él; si cambia, dilo.
3. Lo que se repite, con instancias. Lo quieto que comparte material, fundido en pocos bloques por zona.
4. Las sombras de lo quieto, guardadas. En cada cuadro solo se dibujan las de lo que se mueve.
5. La luz fija, calculada una vez. Cada punto consulta solo las luces que tiene cerca.
6. Nada que no se vea ni dé sombra llega a la tarjeta gráfica.
7. Cada truco debe poder apagarse por separado, para saber cuánto aporta.
8. La velocidad del juego nunca depende de los cuadros por segundo.
9. Termina probando en un celular modesto de verdad, durante diez minutos, por el calor.

## 2. La lista
Los cuadros por segundo de los puntos 1 a 5 son los del video, al apagar solo ese truco: parte de 91 en un portátil de gama alta. En otro equipo salen otros.

| # | Truco | Qué se hace | Cuidado con | Punto de Fuga |
|---|---|---|---|---|
| 1 | **Rejilla de luces** (video: 91 → 5) | El mundo se parte en celdas y cada punto calcula solo las luces de la suya | Si las luces no se mueven, sale mejor el punto 4 | ✅ Los postes son fijos: van en el mapa del punto 4 y cada punto lee un dato |
| 2 | **Instancias** (91 → 9) | Un molde y muchas copias en una sola llamada: árboles, público, postes, tráfico | Una malla de instancias no se recorta sola: ver punto 6 | ✅ Ya estaba |
| 3 | **Fusión** (91 → 11) | Edificios y calles con el mismo material en pocos bloques, con el color en cada vértice | Un solo bloque gigante nunca queda fuera de cámara: fundir por zonas | ✅ Ya estaba |
| 4 | **Luz precalculada** (91 → 14) | El brillo de lo fijo se calcula al cargar y se guarda en una textura | Guardar también la altura, o un poste ilumina el puente de arriba | ✅ Nuevo: `alumbra()` |
| 5 | **Caché de sombras** (91 → 17) | Dos mapas: uno guardado con lo quieto, que se copia, y encima lo que se mueve | Rehacer el guardado al acercarse al borde, al moverse el sol o al arrancar algo que estaba quieto | ✅ Nuevo: `centra()`, `mira()`, `sombrea()` |
| 6 | **Recorte de copias** | De cada grupo de instancias se dejan solo las que se ven o dan sombra. Se recalcula cada 6 m u 8° | Dejar margen para lo que falta por girar, y no quitar lo que da sombra desde fuera | ✅ Nuevo: `plantadas()`, `recorta()`, `SE_VE` |
| 7 | **Vértices compartidos y compactos** | Geometría con índice, color en 4 bytes y normal en 8 | Quien lea los vértices debe recorrer el índice | ✅ Nuevo: `compacta()` |
| 8 | **Matrices una vez por cuadro** | Three.js las recalcula en cada pasada: apagar `matrixWorldAutoUpdate` de la escena y actualizar una vez | Actualizar antes de la primera pasada | ✅ Nuevo |
| 9 | **Niveles de detalle** | Modelo completo cerca y sencillo lejos | Cambiar a una distancia donde no se note | ✅ Ya estaba |
| 10 | **Subir solo lo que cambió** | `addUpdateRange` en los datos de instancias | Limpiar los rangos anteriores | ✅ Nuevo |
| 11 | **Resolución que se ajusta** | Baja sola si el aparato no alcanza y vuelve a subir | Esperar más de un segundo entre cambios | ✅ Ya estaba |
| 12 | **Tres calidades** | Ligera (sin sombras ni reflejo), media y completa, según el aparato, y se recuerda | Compilar distinto por nivel, no con condiciones | ✅ Ya estaba |
| 13 | **Tope de nitidez** | No dibujar a 3× en pantallas densas: 1,5 basta | Los textos van aparte, en HTML | ✅ Ya estaba |
| 14 | **Efectos a menor tamaño** | Niebla a la mitad, resplandor a un cuarto, reflejo a 2,5 veces menos | Suavizar al ampliar | ✅ Ya estaba |
| 15 | **Trabajo por turnos** | El cielo se rehace por franjas, una por cuadro | Hacerlo entero al cambiar de lugar | ✅ Ya estaba |
| 16 | **Reflejo solo si hace falta** | La pasada se apaga con el piso seco o sin agua a la vista | Es una escena entera más: es de lo más caro | ✅ Ya estaba |
| 17 | **Física a paso fijo** | La lógica corre a 60 por segundo y el dibujo interpola | Limitar los pasos por cuadro si el aparato se atrasa | ✅ Ya estaba |
| 18 | **No dibujar en pausa ni oculto** | Se detiene al pausar o cambiar de aplicación | Volver sin salto de tiempo | ✅ Ya estaba |

## 3. Cómo se midió aquí
| Qué | Escena | Antes | Ahora |
|---|---|---|---|
| Triángulos por cuadro | Ciudad, calidad alta | 505 mil | 169 mil |
| Triángulos por cuadro | Carrera con rivales, alta | 1.149 mil | 693 mil |
| Pasada de sombras | Ciudad, alta | 56 ms | 19 ms |
| Pasada de sombras | Carrera, alta | 41 ms | 12 ms |
| Cuadro completo | Ciudad, alta | 265 ms | 250 ms |
| Cuadro completo | Carrera, alta | 377 ms | 282 ms |
| Cuadro completo | Ciudad, calidad baja | 142 ms | 101 ms |
| Cuadro completo | Carrera, calidad baja | 177 ms | 183 ms (sin mejora) |
| Memoria de la geometría | Isla | 41 MB | 15 MB |
| Carga del mundo | Isla | 2,9 s | 3,2 s (un poco más, por el punto 7) |

- **Es la misma imagen:** se comparó el cuadro con la caché y el recorte puestos y quitados, andando, en tres escenas. Cambió, como mucho, el 0,07 % de los puntos.
- **Los milisegundos salen de un computador sin tarjeta gráfica.** Sirven para comparar antes y después, no para saber cuántos cuadros por segundo dará un celular. Eso falta medirlo.
- **Lo que sí cambia a la vista:** de noche, en el estilo real, la luz cae donde está cada poste; antes seguía un patrón inventado. La sombra de las hojas ya no se mece con el viento.

## 4. Contador para cualquier juego WebGL2
Pégalo antes de que arranque el juego y lee `cuenta` en cada cuadro:

```js
const cuenta = { llamadas: 0, triangulos: 0 }, P = WebGL2RenderingContext.prototype;
for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
  const o = P[f];
  P[f] = function (...a) {
    cuenta.llamadas++;
    cuenta.triangulos += (f.includes('Elements') ? a[1] : a[2]) / 3 * (f.endsWith('Instanced') ? a.at(-1) : 1);
    return o.apply(this, a);
  };
}
```

Para medir el tiempo de una pasada hay que obligar a la tarjeta a terminar con un `readPixels` de un punto; si no, solo se mide el envío.

## 5. En qué orden conviene hacerlo
1. Medir por pasada y ver cuál pesa más.
2. Si hay muchas llamadas: 2 y 3. Si hay muchos triángulos: 6 y 9. Si pesan las sombras: 5. Si pesa la luz: 4 y 1.
3. Si pesa rellenar la pantalla: 11, 13 y 14. En celulares suele ser lo primero.
4. Volver a medir y comparar la imagen.
