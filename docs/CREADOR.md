# Punto de Fuga · el creador de carros
Está en el garaje: «+ Crear», «Editar diseño» en un carro propio, o «Tuneo → Crear a partir de este» en uno de fábrica. Todo dentro del mismo juego y sin internet.

| Hoja | Qué hace |
|---|---|
| Forma | Silueta de la liga y seis medidas |
| Plano | El plano sale del carro mismo. En las carrocerías cerradas se arrastran 18 puntos: siete de altura y cuatro del vidrio en la vista de lado, siete de ancho en la de arriba. En monoplaza, moto, kart, camión, dragster, lancha y avioneta el plano se ve y se guarda; sus medidas se cambian en Forma y sus piezas en Tuneo. «Guardar plano» entrega una lámina de 2400 × 1700 con cuatro vistas, cotas en milímetros y cajetín |
| Ingeniería | Los puntos del reglamento de la liga |
| Fórmula | Cilindrada (o voltaje), revoluciones, turbo (o corriente), peso, goma y carga del ala. Se pueden guardar doce fórmulas con nombre y usarlas en cualquier diseño |
| Tuneo | Seis reglajes y hasta trece piezas según el carro |
| Pintura · Código | Colores, diseño, aros y número · un código para pasarle el carro a otra persona |

## Las cuentas de la fórmula
- Potencia: P = pme · V · n / 1200 (kW, bar, litros, vueltas por minuto). En las eléctricas, P = U · I.
- Punta: v = ∛(2Pη / ρCdA). Arranque: a = F / m. Curva: v = √(a · r). Frenada: d = v² / 2b.
- El 0 a 100 y la frenada se miden con la misma física del juego.
- Las cilindradas, pesos y áreas de cada liga son cifras propias, de orden de magnitud real; no son de ningún carro.

## Que nada rompa el juego
- Lo que suma cilindrada, revoluciones, turbo, aligerar o goma tiene que dar cero o menos; el ala se cobra en velocidad.
- La fórmula nunca mueve una cifra más de 12 %. El conjunto se revisa con todo al máximo en cada silueta (`npm run revisar`).
- La carrera de la semana no toma en cuenta el tuneo: ahí todos corren igual.
- Los códigos viejos (empiezan por X) siguen sirviendo; con plano, fórmula o tuneo el código es más largo y empieza por Z.

## Dónde está el código
`src/juego/banco.js` (cuentas) · `src/juego/p-taller.js` (hojas) · `src/mundo/plano.js` (dibujo del plano) · `src/mundo/kit.js` (piezas).
