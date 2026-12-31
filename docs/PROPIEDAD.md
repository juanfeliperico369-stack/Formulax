# Punto de Fuga · derechos, marca, patentes y reclamos
No reemplaza a un abogado. Es lo que se encontró y el orden recomendado.

## 1. El nombre: Punto de Fuga
El autor lo decidió el 30‑dic‑2026. El juego se llamaba Fórmula X, un nombre que ya usan otros juegos y marcas y que se acerca demasiado a los de la Fórmula 1. Punto de Fuga es la huida, el punto donde se unen las líneas de un dibujo y la curva nueve. La X sigue siendo el símbolo.

- **Lo que se buscó:** una búsqueda web rápida, el mismo día. No salió ningún juego de carreras con ese nombre; sí un prototipo de escape room en itch.io (https://happygoatling.itch.io/punto-de-fuga). **No es un estudio de marcas:** antes de vender falta buscarlo en la SIC, la USPTO y la EUIPO, clases 9 y 41, y en las tiendas.
- **En los nueve idiomas se llama igual.**
- **Lo que conserva el nombre viejo por dentro:** la clave de las partidas (`formulax.v1`), el repositorio, la dirección web y el paquete de Android (`com.infinitetree.formulax`). El paquete se ve en la dirección de Google Play y **no se puede cambiar después de publicar allá**: hay que decidirlo antes. Cambiarlo hace que el teléfono lo tome por otra app, así que la partida se pasa con Ajustes → Exportar.

## 2. Derecho de autor
La obra está protegida desde que existe. El registro es la prueba.
1. **Dirección Nacional de Derecho de Autor**, en línea y gratis. El videojuego terminado se registra como **software (soporte lógico)**.
2. Se adjunta el programa y una descripción. Sirven `PuntoDeFuga-TODO.html` y `BIBLIA.md`.
3. Aparte se pueden registrar la **historia** (obra literaria: `HISTORIA.md` y `GUION.md`) y los **personajes y el cómic** (obra artística).
4. Guarda la fecha, el número y la huella de lo enviado: `sha256sum archivo`.

**Sobre la ayuda de las IA:** se declara con honestidad. Lo protegible con más fuerza es lo que hizo el autor: la idea convertida en decisiones, la dirección, la selección y las correcciones. Guarda los pedidos con su fecha.

## 3. Marca
Se registra en la **Superintendencia de Industria y Comercio**, clases **9** (juegos descargables) y **41** (entretenimiento). En 2026 costaba cerca de 1,35 millones de pesos por clase en línea; la prensa anuncia 1.441.000 para 2027. Hay descuento para micro, pequeñas y medianas empresas. Primero se busca el nombre en SIPI, que es gratis.

## 4. Patentes
En Colombia ni las reglas de un juego ni los programas como tales son patentables. En otros países a veces sí, así que se revisó lo más parecido a la X.

| Patente de EE. UU. | De qué trata | Estado según Google Patents | Frente a nosotros |
|---|---|---|---|
| 7.837.544 y 9.643.086 (Microsoft) | Línea de manejo con colores según lo que hay que frenar | Vencidas (14‑nov‑2025) | Libres para inspirar |
| 10.357.716 (Microsoft) | Una línea que vuelve a la ideal cuando te sales | Vencida (9‑may‑2026) | Lo mismo |
| 12.083.429 (Sony) | Una red neuronal entrenada corre junto al jugador y le sugiere qué hacer | **Vigente hasta 2042**, con familia en Europa, Japón y China | No la usamos: la X es una fórmula, y Dariel es un rival con tres números, no una red que aconseja. **No agregar un consejero con IA entrenada sin consultar** |

Se leyeron resúmenes de las reclamaciones, no el texto completo. Antes de vender en Estados Unidos o Japón, que lo mire un especialista.

**¿Patentar la X?** No se recomienda: es cara, lenta y dudosa. Vale más publicar primero, con fecha, y proteger la marca y la obra.

## 5. Lo ajeno que sí usamos
| Qué | Licencia | Qué exige |
|---|---|---|
| three.js | MIT | Conservar el aviso |
| Sofia Sans Condensed, Londrina Solid, Balsamiq Sans, Kalam, Jersey 10 | OFL 1.1 | Incluir la licencia: está en `src/fuentes/` |
| Blender, solo como herramienta en `taller/` | GPL | Nada: no viaja en el juego y las imágenes que produce son de quien las hace |
| Electron (solo escritorio) | MIT | Conservar el aviso |

## 6. Si alguien copia el juego
1. **No contestes en caliente.** Guarda primero la dirección, capturas con fecha y el archivo con su huella.
2. **Compara.** Las ideas y las mecánicas no se protegen. El código, los dibujos, los textos, los personajes y la marca, sí.
3. **Pide que lo bajen** con el formulario de la plataforma (GitHub, Google Play, App Store, Steam, YouTube). Un aviso por enlace, sin adjetivos.
4. **Carta** a la persona o empresa.
5. **Conciliación** en la Dirección de Derecho de Autor y, si no para, demanda. Con la marca, la Superintendencia.

> **Aviso corto.** Soy titular de la obra «[nombre]», registro [número]. En [enlace] se publica sin mi permiso [qué copiaron], que corresponde a [enlace original]. Solicito que se retire. Declaro de buena fe que la información es cierta. [Nombre, contacto, firma, fecha]

Los datos personales se llenan en tu computador, nunca aquí.

## Fuentes
- [Marca FORMULA X, solicitud de 2024](https://trademarks.justia.com/986/55/formula-98655316.html)
- [Guía de marcas de la Fórmula 1](https://www.formula1.com/en/toolbar/guidelines.html)
- [Registro de videojuegos en la DNDA](https://www.asuntoslegales.com.co/actualidad/asi-funciona-el-registro-de-derechos-de-autor-para-los-juegos-de-video-ante-la-dnda-3297704)
- [Tasas de la SIC](https://sedeelectronica.sic.gov.co/temas/propiedad-industrial/tasas-marcas) · [Tarifas de 2027](https://www.valoraanalitik.com/registrar-una-marca-sera-mas-costoso-en-colombia-estas-son-las-nuevas-tarifas-de-2027/)
- Patentes: [US7837544](https://patents.google.com/patent/US7837544B2/en), [US9643086](https://patents.google.com/patent/US9643086B2/en), [US10357716](https://patents.google.com/patent/US10357716B2/en), [US12083429](https://patents.google.com/patent/US12083429B2/en)

## Nombres de las fábricas de carros
Las 25 fábricas de `FABRICAS` (`src/juego/catalogo.js`) y los nombres de los modelos son inventados. El 30‑dic‑2026 se hizo una búsqueda web rápida de 19 de los nombres de fábrica y no salió ningún fabricante de carros que se llame igual. **No es un estudio de marcas:** faltan los otros seis (Coamo, Guayacán, Jacarandá, Valois, Lucerna y Okabe), y antes de vender el juego un abogado debe revisarlos todos en los registros de Colombia, Estados Unidos y Europa. Los nombres de los modelos no se buscaron uno por uno; se cambiaron los que coincidían con carros conocidos. Cambiar uno es editar una línea.
