# Punto de Fuga · entrega a la IA central (29‑dic‑2026)
Todo lo que hizo esta sección de apoyo, con su estado real, para que la IA central lo verifique y añada lo que falte. El autor pidió parar aquí: no quedó nada empezado a medias.

- **Repositorio:** `juanfeliperico369-stack/Formulax`
- **Rama:** `claude/cool-fermi-6681fn`. No hay PR abierto y `main` no se tocó: solo tiene el commit inicial.
- **Revisión automática en GitHub:** en verde en `ae2bf37`, el último commit con código. Este documento va después.

## 1. Lo que se hizo
| Commit | Qué entró |
|---|---|
| `fedd83f` | El juego completo: 100 niveles, diez temporadas de cómic, dos finales, cuatro ciudades abiertas a pie, vuelo, sin fin y nueve idiomas |
| `4b559a9` | La X levantada sobre la pista, página oficial, Android, escritorio y publicación |
| `cd0e1a5` | Niveles simulados y corregidos, documentos, skill propia y relevo |
| `3357d53` | Los finales los narra Kiko |
| `826efac` | Menús acostados, encargo de la semana, lector de pantalla |
| `4948ab5` | Repetición de la mejor parte, en video |
| `2ef0c8b` | Luz nueva: sombras, reflejos, nubes, día y noche, materiales; tres niveles de gráficos |
| `ae2bf37` | Escudería (modo mánager) en seis ligas y mesa de diseño para crear vehículos en siete clases |

## 2. Dónde está cada cosa
| Qué | Dónde |
|---|---|
| Pedidos del autor y su estado | `PLAN-VIVO.md`, `PLAN-FASES.md` |
| Estado y pruebas hechas | `ACTUALIDAD.md`, `SIMULACION.md` |
| Prompt para continuar y trampas del código | `RELEVO.md` |
| El juego, la historia y el arte | `BIBLIA.md`, `HISTORIA.md`, `GUION.md`, `ARTE.md` |
| Negocio, mercado, lanzamiento y comunidad | `NEGOCIO.md`, `MERCADO.md`, `LANZAMIENTO.md`, `COMUNIDAD.md` |
| Llaves y propiedad | `LLAVES.md`, `PROPIEDAD.md` |
| Mapa del código | `.claude/skills/formula-x-desarrollo/SKILL.md` |
| Prompt de auditoría total | `PROMPT-AUDITORIA.md` |

El HTML, el APK y el archivo con todo no están en el repositorio: `dist/` está excluido y se arman con los comandos de abajo. Al autor se le entregaron por el chat.

## 3. Cómo verificarlo
```
npm install
npm run revisar                                                  # segundos: compila, idiomas, niveles, códigos, ligas, repetición
node herramientas/construir.mjs dist/escritorio --edicion descarga   # el juego en un solo HTML
node herramientas/simular.mjs 1 25                               # largo si se corren los 100: por tandas
npm run docs                                                     # guion, datos y dist/PuntoDeFuga-TODO.html
herramientas/apk.sh                                              # APK con firma de prueba; pide el SDK de Android
```
En la partida:
1. Temporada 1 completa, con dedo y con teclado.
2. **Escudería:** una liga de ocho fechas, unas desde el muro y otras corriendo.
3. **Garaje → + Crear:** un vehículo en cada clase, copiar su código y traerlo.
4. Cerrar y abrir: la partida, la liga y los diseños siguen ahí.
5. La consola del navegador sin errores. Un fallo de sombreador no sale en `npm run revisar`.

## 4. Lo que sí se comprobó
- Los 100 niveles con piloto automático. El 93 depende de cuándo se frena: falló en una corrida y pasó en otra. Esa pasada completa es **anterior** a la luz, la escudería y la mesa de diseño; después solo se repitieron los niveles 1 a 12 y algunos entre el 21 y el 34.
- Mánager: 1080 temporadas simuladas. La fuerza de los rivales al correr uno mismo se ajustó después, y se probó en cuatro ligas.
- Mesa de diseño: siete vehículos con medidas extremas vistos en pantalla y 450 códigos de ida y vuelta.
- Una temporada cerrada, recargada y vuelta a empezar, con la página servida por `http`. Abriendo el archivo directo, el navegador de pruebas no conservó ni sus propios datos al recargar: **hay que confirmarlo en un navegador normal.**

## 5. Lo que NO se comprobó
| Qué | Por qué importa |
|---|---|
| El juego en un celular real | No se sabe a cuántos cuadros por segundo corre, menos con la luz nueva |
| El APK abierto en un aparato | Compila, pero nadie lo ha usado. Tampoco el video desde ahí |
| iPhone | Ni el juego ni el video |
| Las ocho traducciones | Las hizo una IA. Ningún nativo las ha leído |
| La dificultad con personas | Todo se midió con un piloto automático que frena perfecto |
| Lectores de pantalla reales | Solo se revisó la estructura |

## 6. Defectos y dudas conocidas
- **Correr uno mismo en la escudería puede estar fácil:** el piloto automático gana casi todas las fechas, y subir la fuerza de los rivales cambió poco, salvo en óvalo. Se ajusta en `retoDe()` de `manager.js`.
- En algunos diseños propios (descapotado con trompa afilada), los espejos quedan un poco separados de la carrocería.
- Con el celular acostado, en la hoja «Vehículo» de la escudería el nombre se monta sobre el carro.
- En pantallas de menos de 600 px de ancho acostadas, el muro pide desplazarse para ver a los dos pilotos.

## 7. Lo que falta
| Qué | De quién |
|---|---|
| Decidir el nombre: Fórmula X o Punto de Fuga | Autor |
| Unir la rama a `main` (saca la página y las descargas) | Autor |
| Dirección de donación, cuentas de tiendas y red de anuncios | Autor |
| Compra y anuncios reales en Android | IA central, con esas cuentas |
| Firma definitiva del APK | Autor. La llave nunca va al repositorio |
| Prueba en celulares y ajuste de gráficos | IA central y autor |
| Revisión de traducciones por nativos | Autor |
| Editor de pistas y fantasma del mejor tiempo | Solo son propuestas: no hay nada de código |

El resto de preguntas abiertas está en `PREGUNTAS-PENDIENTES.md`.

## 8. Otras ramas y repositorios
- En este repositorio hay dos ramas de otras secciones, `claude/bold-keller-jmonhv` y `claude/upbeat-bell-dh083d`. Solo agregan skills de otros juegos. No son de esta sección y no se tocaron.
- La skill `formula-x-desarrollo` se compartió en la rama `claude/cool-fermi-6681fn` de 13 repositorios: motorcity, BicicletasUno, MetroZero, RunRunZero, RobloxPower, doczero, unonexus, Run-City, Todo, Trivia-H, Turno-Cero, Libros y Like-Music. Ninguna rama está unida desde aquí.
- **Esas 13 copias están atrasadas:** no mencionan la escudería ni la mesa de diseño. La buena es la de este repositorio.
- En motorcity esa rama también cambia `herramientas/kit-ecosistema.mjs`, para que el kit incluya la skill. Conviene leerlo antes de unir.
