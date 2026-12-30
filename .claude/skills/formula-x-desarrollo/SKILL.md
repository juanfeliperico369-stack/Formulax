---
name: formula-x-desarrollo
description: Trabajar en Punto de Fuga, antes Fórmula X (repositorio Formulax), el juego de carreras 3D con novela gráfica de One Zero · Infinite Tree. Cubre el mapa del código, la mecánica de la X, los niveles, los textos en nueve idiomas, las ediciones, el arte por código, la simulación, la publicación y el relevo. Úsala antes de cambiar cualquier archivo de ese repositorio.
---
# Punto de Fuga: cómo se trabaja
Módulos de JavaScript sin marco, three.js r170 incluida y esbuild. Todo sale en un solo HTML sin internet.

## Mapa
| Dónde | Qué |
|---|---|
| `src/principal.js` | Arranque, bucle, enlaces `#n=34` y `#x=1234` |
| `src/config.js` | Nombre, direcciones y tiendas |
| `src/juego/niveles.js` | Los 100 niveles y `sinfin(semilla)` |
| `src/juego/fisica.js` | `mover()`: la única física de carros |
| `src/juego/carrera.js` | Pista: la X, rivales, rebufo, tiza, `guia()` y `carril()` |
| `src/juego/repeticion.js` | Repetición: guarda los mandos, vuelve a correr el reto y arma el video |
| `src/juego/manager.js` · `p-equipo.js` | Modo mánager: los números · sus pantallas |
| `src/juego/p-muro.js` · `transmision.js` | La carrera del muro: órdenes por radio · la pista en 3D con sus cámaras |
| `src/juego/promotor.js` · `p-promotor.js` | Creador de eventos: los números y el código `EX…` · sus pantallas |
| `src/juego/diseno.js` · `p-diseno.js` | Vehículos propios: ficha, código y cupo · la mesa |
| `src/nucleo/entrada.js` · `src/juego/piezas-mando.js` | Los mandos (dedos, teclas, control) · su dibujo en vector. Reglas en `docs/MANDOS.md` |
| `src/juego/banco.js` · `p-taller.js` · `src/mundo/plano.js` · `src/mundo/kit.js` | Fórmula, reglajes y plano (datos y cuentas) · sus hojas · el dibujo del plano desde la malla · las piezas del tuneo. Una pieza nueva va al final de `PIEZAS`: el código Z depende del orden |
| `src/mundo/podio.js` · `src/juego/pareja.js` | La ceremonia (no toca la simulación) · el derrape en pareja |
| `src/juego/calle.js` · `vuelo.js` | Ciudad (entrega, fuga, caza, libre) · aire |
| `src/mundo/isla.js` · `src/juego/rutas.js` · `src/juego/circuito.js` (calles cerradas) · `src/juego/paseo.js` (cadena, radares, retos, barrios) · `src/juego/arrancada.js` · `src/juego/citas.js` | La isla abierta de San Juan · sus carreras por carretera, sal, agua y aire · los arrancones · los eventos lejanos |
| `src/juego/comic.js` | Caras y viñetas: escoge ilustración, vectorial, píxel o tinta según el estilo |
| `src/juego/caras.js` · `lugares.js` · `src/mundo/bustos.js` · `src/mundo/esculturas.js` | Generados por `taller/`; no se editan |
| `taller/` | Python y Blender: `elenco.py` (quién es cada uno), `retratar.py`, `pintar.py`, `bustos.py` (3D liviano), `esculturas.py` (3D de cerca), `lugares.py` |
| `J.mundo()` en `principal.js` · `ponLugares()` en `calle.js` · `mapa()` y `entra()` en `pantallas.js` | El mundo único: no hay modos, todo es un sitio de la ciudad. Las pantallas vuelven con `casa()` |
| `src/juego/pantallas.js` · `tablero.js` | Menús · lo que se ve al correr |
| `src/juego/catalogo.js` · `negocio.js` | Vehículos y cosméticos · anuncios y compra |
| `src/mundo/` | Material único (`arte.js`), luz y pasadas (`luz.js`), pistas, decorado, ciudad y autos (`autos.js` medidas, `carroceria.js` carros cerrados, `especiales.js` monoplaza, moto, kart, camión, dragster, lancha y avión) |
| `src/idiomas/` | Nueve idiomas con la misma forma; manda `es.js` |
| `src/nucleo/guardado.js` | La partida (`formulax.v1`) y `sanear()` |

## Reglas
- Historia adulta y sobria, sin sangre. Los guiños a otros mundos siguen `docs/UNIVERSO.md`.
- La interfaz realista cuelga de `<html data-arte="real">`; mira siempre también un estilo dibujado.
- La X es matemática: `d = (v² − u²) / 2b`. Nunca la pongas a mano.
- Mánager: solo números en `manager.js`, con semilla. Diseños: `inscribir()` los mete en `DE`; las listas de siluetas y cosméticos crecen por el final, porque los códigos guardan la posición.
- Nada se crea por cuadro: reutiliza vectores y geometrías. Todo material sale de `MAT`.
- Un texto nuevo va en los nueve idiomas, en el mismo lugar.
- Un campo nuevo de la partida se agrega en `base()` y en `sanear()`; nunca se quita uno.
- Un vehículo es invención propia: ni marca ni silueta reconocible.
- Todo nivel se puede pasar con un solo dedo.
- La edición `movil` es la única que se abre poco a poco. Lo pagado nunca da ventaja.

## Comprobar
```
npm run revisar                     # 1 segundo: ediciones, idiomas, niveles, marcas y llaves
npm run construir                   # página y juego en publicar/
node herramientas/simular.mjs 1 25  # solo si tocaste física, rivales o ciudad; parte los 100 en tandas
npm run docs                        # guion, datos y el HTML con todo
herramientas/apk.sh                 # APK sin Gradle
```
Las pruebas largas, solo cuando el autor las pida.

## Al cerrar
Estados en `docs/PLAN-VIVO.md`, una línea en `docs/BITACORA.md`, `docs/RELEVO.md` al día. Rama y PR; nunca directo a `main` ni `push --force`.

**El rendimiento:** `docs/OPTIMIZACION.md`. Lo repetido y quieto se pone con `plantadas()`, no con `instancias()`. Lo que se mueve en grupo pregunta `SE_VE.f` antes de dibujarse. Las geometrías llevan índice. Lo quieto entra solo a la caché de sombras.

**El movimiento de la gente:** `docs/MOVIMIENTO.md`. Las curvas viven en `src/mundo/movimiento.js` y las usan `andar()` y la multitud (`GENTE_GLSL`). Quien baila lleva `baila: 1` en `crearPersona`.

**El mundo híbrido:** `docs/HIBRIDO.md`. Efectos dibujados en `src/mundo/dibujo.js` (se usan por `Efectos`), señales, tiendas, murales y pantallas en `src/mundo/rotulo.js`, charlas en `src/juego/charla.js` con sus frases en `ch` de cada idioma, siempre agregando al final. Una superficie horizontal enorme se parte en baldosas: con triángulos de kilómetros la profundidad falla.
