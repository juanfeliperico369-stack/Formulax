# Punto de Fuga · el movimiento de la gente
Movimiento humano medido en películas viejas, sin traje ni estudio de captura. En el juego solo quedan curvas propias (`src/mundo/movimiento.js`, menos de 2 KB): ninguna imagen, grabación ni modelo de nadie.

## De dónde salió cada movimiento
| Movimiento | Fuente | Licencia declarada en la ficha | Tramo |
|---|---|---|---|
| Caminar | [U.S. Army Physical Fitness (1967)](https://archive.org/details/TF73856PhysicalFitness1967) | Dominio público | 24:55 a 25:00, un oficial de perfil |
| Correr | [Speedy Time 3: Treadmill, NASA (2017)](https://archive.org/details/jsc2017m000676_SpeedyTime_3_Treadmill_2) | Dominio público | 0:32 a 0:38, en la cinta de la estación espacial |
| Estar de pie, cruzar los brazos, manos en la cintura, conversar | [Speech: Platform Posture and Appearance (1949)](https://archive.org/details/SpeechPl1949) | Dominio público | 4:54 a 5:23 |
| Comparación del caminar | [Health: Your Posture (1953)](https://archive.org/details/HealthYo1953) | Dominio público | 3:32 a 3:49 |

El saludo con la mano y el baile no salieron de un video: son hechos a mano.

## Cómo se hace (sirve para otros proyectos)
1. Buscar un video de dominio público con la persona **de perfil, entera y sin nadie que la tape**. A 60 cuadros por segundo sale mucho mejor.
2. `taller/movimiento/pose.py` detecta 33 puntos del cuerpo en cada cuadro (MediaPipe, `pose.task`).
3. `taller/movimiento/perfil.py` saca los ángulos de cadera, rodilla, tobillo, hombro y codo, corta los ciclos y toma la mediana.
4. `taller/movimiento/limpia.py` lo limpia. Los picos y los tiempos medidos se conservan; el pie apoyado se clava al suelo y de ahí se despeja la cadera. Lo que el detector pierde se completa con los [rangos publicados de la marcha](https://medicine.missouri.edu/sites/default/files/pm-r/Normal_Gait.pdf).
5. Cada curva se resume en una serie de Fourier corta.

**Qué es medido y qué es ajuste.** Medidos: la flexión de la rodilla al caminar (62° en el aire), el braceo, los codos, el ritmo y las poses de pie. Ajustados: la cadera, el tobillo, y buena parte de la pierna al correr, porque en la cinta una pierna tapa a la otra y el arnés cambia el paso.

## Qué hace el juego
- **El cuerpo:** cada pierna tiene muslo, canilla y pie; cada brazo, brazo y antebrazo. Antes eran piezas rígidas.
- **Caminar y correr** se mezclan según la velocidad. El pie apoyado casi no patina (0,07 m/s caminando a 1,4 m/s) y el ritmo es humano: 117 pasos por minuto.
- **Quietos** respiran, cambian el peso de pierna, miran alrededor y alternan poses según el personaje.
- **Los personajes de la historia** voltean a mirarte, saludan una vez al llegar y luego conversan con las manos.
- **La gente de la calle** usa las mismas curvas en la tarjeta gráfica, sin costo por persona en el procesador. Ya nadie camina hacia atrás.
