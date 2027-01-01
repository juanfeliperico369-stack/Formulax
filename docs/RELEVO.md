# Punto de Fuga · relevo
> La entrega de la IA de apoyo (29‑dic) quedó recibida e integrada: `ENTREGA-IA-CENTRAL.md` es historia. **La última entrega, para verificar todo, es `ENTREGA-IA-CENTRAL-2027-01-01.md`.** Para continuar manda este archivo.

## Prompt maestro
Cópialo completo en la IA que siga.

---
Continúas **Punto de Fuga** (antes Fórmula X; por dentro siguen con ese nombre el repositorio, la skill, la clave `formulax.v1` y el paquete de Android), un juego de carreras con historia. Repositorio `juanfeliperico369-stack/Formulax`. El autor es One Zero · Infinite Tree. Háblale en español de Colombia, corto.

**Lee, en orden:** `CLAUDE.md` → este archivo → `docs/PLAN-VIVO.md` → `docs/BIBLIA.md` → la skill `formula-x-desarrollo`. Lo demás, solo cuando haga falta.

**Cómo quiere el autor que trabajes**
- Cada versión sale profesional y entera. Nunca una demo.
- Diseño original: las referencias inspiran, ningún material ajeno entra.
- Divertido, atractivo, intuitivo y profundo. Ni lento ni acelerado.
- Preciso y quirúrgico. Verifica por sintaxis y conexiones con `npm run revisar`. **Las pruebas largas, solo cuando él las pida** o en la auditoría final.
- Poco chat y sin capturas, salvo que hagan falta.
- No audites a otras IA: suma. Él dice qué falla y se corrige en el acto.
- Si algo falta o pide más esfuerzo, dilo.
- Al cerrar: estados en `PLAN-VIVO.md`, una línea en `BITACORA.md` y este archivo al día.

**Lo que no se negocia:** nadie sube directo a `main` (rama y PR cuando el autor lo pida); nunca se fuerza un push; ninguna llave ni dato personal; ninguna marca ni carro real; un solo HTML sin internet; no romper las partidas guardadas (`formulax.v1`); historia adulta sin sangre ni violencia en pantalla; cada universo de la casa se entiende solo (`UNIVERSO.md`).

**Empieza por** la primera línea sin terminar de «Lo que sigue».
---

## Dónde vamos
Versión 1.0.0 en la rama `claude/cool-fermi-6681fn`, sin publicar. El 30‑dic entraron el mundo único (el autor no quiere modos separados), el estilo realista, el elenco esculpido, el creador de eventos y la historia adulta. El detalle, en `ACTUALIDAD.md`.

## Lo que sigue
| Qué | Estado |
|---|---|
| Corregir lo que diga el autor al jugar | Del autor |
| Decir si las caras y el mundo realista van por donde quiere | Del autor |
| Mundo híbrido (dibujo, vector, píxel y texto dentro del 3D): `HIBRIDO.md` | Completado; faltan teléfono real y nativos |
| Más charlas encadenadas (hoy trece) | En proceso |
| Gestos en los bustos 3D (hoy solo la cara en calma; los gestos están en los retratos) | No completado |
| Empezar entregas, fugas y alcances sin pantalla de carga, en la misma ciudad | Completado (30‑dic) |
| Carreras en calles cerradas dentro de cada ciudad (tres circuitos por ciudad, sin carga) | Completado (30‑dic) |
| Andar por ahí con juego: cadena, radares, retos, barrios y persecución con récord | Completado (30‑dic) |
| Podio en 3D al terminar carreras, ligas y circuitos de calle | Completado (30‑dic) |
| Derrape en pareja: circuito propio en las cuatro ciudades, una vuelta persiguiendo y otra adelante | Completado (30‑dic); falta sentir la dificultad con una persona |
| Creador de carros: plano que se dibuja, fórmulas y tuneo (`CREADOR.md`) | Completado (30‑dic) |
| Mandos nuevos: volante, pedales, palanca de mano y leva, según el vehículo (`MANDOS.md`) | Completado (30‑dic); falta sentirlos en un teléfono real |
| Estación en la carretera y encuentro nocturno (salen de `INVESTIGACION.md`) | No completado |
| Que los capítulos de carrera de la historia también usen esas calles (hoy abren su propia pista) | No completado |
| Página y descargas públicas (31‑dic). Para sacar otra versión se sube el número en `package.json` | Completado |
| Abrir el APK en un celular real y medir la velocidad | No completado |
| Compra y anuncios reales en Android (`LLAVES.md`) | No completado |
| Traducciones revisadas por nativos | No completado |

## Lo que cuesta descubrir
- **Andar por ahí:** `src/juego/paseo.js` solo vive en el mundo abierto. `recoge()` lo deja limpio antes de una carrera, un encargo o un viaje; si agregas algo que quede en la escena, quítalo ahí. Los récords van en `P.mejor`: `p.cadena`, `p.fuga`, `p.retos` y `v.<ciudad>.<n>`.
- **Calles cerradas:** `src/juego/circuito.js`. Un trazado es una lista de esquinas desde el centro; los muros, el choque, los rivales y el piloto salen solos de ahí. No repitas ni cruces una calle en el mismo trazado. `VER=1 npm run -s revisar` muestra tiempo, puesto y golpes de cada circuito.
- **Encargos dentro del mundo:** `J.jugar` usa la ciudad abierta si es la misma (`Calle.tarea`) y `terminar` la devuelve (`Calle.vuelve`). Todo lo que un reto empieza de cero va en `alista()`; si agregas un campo que cambie la simulación y lo olvidas ahí, la repetición sale distinta. `revisar` lo comprueba en cuatro niveles.
- **El elenco sale de `taller/`** (Python con numpy, SciPy, scikit-image, Pillow y Blender como módulo `bpy`). `elenco.py` describe a cada persona; `retratar.py` la esculpe y la ilumina; `pintar.py` saca ilustración, vectorial y píxel a `src/juego/caras.js`; `bustos.py` saca el 3D a `src/mundo/bustos.js`; `esculturas.py` saca los bustos de cerca a `src/mundo/esculturas.js`; `lugares.py` hace las escenas. Esos cuatro archivos no se editan a mano.
- El orden real es escultura → ilustración, vectorial, píxel y 3D. Así las cuatro versiones son la misma cara.
- **Los bustos de cerca** (`mundo/retrato3d.js`) son la escultura del retrato simplificada, con color y relieve horneados. `python taller/esculturas.py <carpeta> E` hace uno (un minuto); `--une <carpeta> src/mundo/esculturas.js` los junta. Pide `fast-simplification`. Solo salen en el estilo real: los dibujados y la gente de la calle usan `bustos.js`.
- **El tablero de carrera** está en `tablero.js` (`torre`, `luces`, `rev`, `marcha`) y al final de `estilo.css`. Solo se ve en el estilo real; los dibujados conservan el suyo.
- Los bustos usan el gesto `amable` de `elenco.py`. El autor no quiere caras que asusten: míralas de frente y de lado antes de entregar.
- **Para añadir una liga:** clase al final de `CLASES` y `LIGAS` (los códigos guardan la posición), `PRIMERO` y carros en `catalogo.js`; silueta en `SIL` (`autos.js`) y en `FORMAS` (`diseno.js`); `PIDE`, `CAL` y `VUELTASDE` en `manager.js`; `GUSTO`, `CUPO` y `PELIGRO` en `promotor.js`; `CARTEL` en `p-equipo.js`; `c_…` y `f_…` en los nueve idiomas.
- **Para añadir una pista:** `TRAZADOS` (`pista.js`), `SITIO` (`niveles.js`: lugar, suelo, agarre), nombre al final de `PISTAS` y su ala en `ALA`. `npm run revisar` avisa si se toca a sí misma.
- **Los códigos de evento** empiezan por EX (seis ligas y quince pistas), EY (diez ligas) o EZ (las catorce de ahora). Si crecen otra vez las listas, hace falta una letra nueva para no dañar los EZ.
- **Rally:** `q.tramo` separa la salida y cada rival lleva su ventaja en `sal`; el puesto se cuenta sin ella. **Resistencia:** la hora corre sola (`q.hora`, `q.ritmo`) y hay boxes.
- **No hay modos: hay una ciudad.** `J.mundo()` abre o retoma la calle; `terminar(true)` la guarda en `sus` y `olvida()` la suelta antes de cargar un nivel. Los sitios están en `ponLugares()` de `calle.js` y lo que abre cada uno, en `entra()` de `pantallas.js`. Toda pantalla nueva vuelve con `casa()`.
- **La isla (solo San Juan, andando libre).** `mundo/isla.js` arma relieve, costa, carretera, lago, salar, festival y aeropuerto; `geografia()` se calcula una vez y `alto(x, z)` es el piso que se dibuja y el que se pisa. +z es el norte y +x el oeste. Los niveles de la historia siguen con la ciudad cerrada (`abierta: false`).
- **Carreras de la isla:** tabla `RUTAS` en `juego/rutas.js`. Una nueva son puntos, un lugar, un premio y su nombre `r_…` en los nueve idiomas. `Calle.cambia('auto' | 'lancha' | 'avion')` cambia de vehículo; al guardar siempre se queda en tierra (`donde()`).
- **Para añadir un carro:** una línea en `entrada(…)` de `catalogo.js`: id, nombre, fábrica, silueta, color, qué tan arriba de su liga está, inclinación y medidas. Las fábricas están en `FABRICAS`; el país sale traducido solo. Las variantes (`tipo`: chopper, trocha, biplano, hidro, junior, electrico) se dibujan en `autos.js`.
- **Los carros:** `SIL` (`autos.js`) trae las medidas y los ejes de cada silueta, promedio de varios carros reales y nunca el plano de uno solo. `carroceria.js` calcula la superficie y apoya en ella uniones, faros y parrilla; la cara de cada silueta está en `CARA`. `especiales.js` trae monoplaza, moto, kart, camión, dragster, lancha y avión. `piel.lejos` pide la versión sencilla (tráfico) y `piel.dos` las dos, según la distancia (rivales).
- **El rendimiento:** `docs/OPTIMIZACION.md`. Lo repetido y quieto se pone con `plantadas()`, no con `instancias()`. Lo que se mueve en grupo pregunta `SE_VE.f` antes de dibujarse. Las geometrías llevan índice. Lo quieto entra solo a la caché de sombras.
- **El movimiento de la gente:** `docs/MOVIMIENTO.md`. Las curvas viven en `src/mundo/movimiento.js` y las usan `andar()` y la multitud (`GENTE_GLSL`). Quien baila lleva `baila: 1` en `crearPersona`.
- **Peso:** `instanciasDos` (`arte.js`) reparte un mismo objeto entre una malla completa cerca y una sencilla lejos. Un árbol o adorno nuevo con muchas hojas va marcado `frondoso` en `decorado.js`. Lo que más pesa ahora es la gente de la ciudad (2.358 triángulos por persona).
- **Derrape:** solo suma en curva (`enCurva`). Las metas se midieron con un piloto que gira a tope y reacciona cada 0,2 a 0,3 s, como alguien en un celular.
- **Citas del mundo** (`citas.js`): trece eventos sueltos en «Viajar». Se guardan en `P.mejor['c.' + i]`, así que solo se añaden al final, con su nombre y su frase en `cit` de los nueve idiomas. `des` es la fuerza de los rivales: si se toca una pista o un carro, hay que volver a medirla.
- **Arrancones** (`arrancada.js`): no usan la física del carro, sino una propia de marchas y vueltas. El botón X sale y cambia; el verde va de 0,87 a 0,985. El carro es el de la clase `arrancon` y al terminar vuelve el de siempre.
- **Lejos de la ciudad** se alarga la vista (`lejanias()`); `terminar()` la devuelve a su sitio. Los árboles pesados tienen una versión liviana desde 300 m.
- `ciudadDe(n)` en `niveles.js` dice en qué ciudad empieza cada capítulo.
- La interfaz sobria cuelga de `<html data-arte="real">`. Los otros estilos conservan la suya: si cambias una regla, mira los dos.
- En el shader, `uReal` separa lo realista de lo dibujado.
- El promotor (`promotor.js`) son números puros con semilla. Si tocas costos, simula sesenta eventos seguidos: con prudencia se crece despacio; sin seguridad se estanca.
- El código de un evento empieza por `EX` y el de un diseño, por `FX`.
- La luz vive en `mundo/luz.js` (pasadas y texturas) y `mundo/arte.js` (material y hoja final). Un error en un sombreador no lo ve `npm run revisar`: el objeto solo desaparece. Abre el juego y mira la consola.
- Cada vértice lleva un `tipo` (pintura, vidrio, hoja, agua…): la lista está encima de `FRAG`. El alfa del dibujo guarda la línea de tinta; no lo uses para transparencias.
- Lo que no deba dar sombra ni reflejarse va en la capa 1; el cielo, en la 2.
- La repetición guarda mandos, no imágenes (`repeticion.js`). En `paso()` no puede entrar `Math.random` ni la hora: usa `azar()`. `npm run revisar` lo comprueba.
- El mánager son números puros en `manager.js` (sin pantallas ni 3D) y sale igual con la misma semilla. Si cambias `valor()`, el gasto de llantas o los costos, simula temporadas enteras antes de darlo por bueno.
- **El muro en 3D:** `Muro` (`manager.js`) lleva la carrera en vueltas; `Transmision` (`transmision.js`) la pasa a metros con una tabla de tiempos por curva y solo dibuja; `p-muro.js` son las órdenes. Entra por `J.enVivo({cuadro, motor})` y sale con `J.enVivo(null)` más `quitar()`, que devuelve la memoria. Si no hay 3D, el muro funciona igual sin la imagen.
- Un diseño propio (`diseno.js`) entra a `DE` con `inscribir()`, no a `VEHICULOS`: así nunca sale como rival. Para listar los de una clase usa `deClase()`. Si agregas siluetas o cosméticos, ponlos al final de su lista: los códigos compartidos guardan la posición.
- El encargo de la semana sale de `semana()` en `niveles.js`. Si cambias `sinfin()`, cambia el reto de todos: publícalo un lunes.
- La X se calcula en vivo: si cambias la física en `fisica.js`, cambian los 100 niveles. Corre `node herramientas/simular.mjs`.
- `P.aj.unDedo` cambia la guía: busca carril libre, derrapa al frenar y echa para atrás si se pega a una pared.
- El juego en la web queda en `publicar/jugar/`; la raíz de `publicar/` es la página.
- Cuatro ediciones salen del mismo código por `FX_EDICION`: `web`, `movil`, `descarga`, `pago`. Solo `movil` se abre poco a poco.
- Los textos van en el mismo orden en los nueve idiomas. `npm run revisar` avisa si uno se desfasa.
