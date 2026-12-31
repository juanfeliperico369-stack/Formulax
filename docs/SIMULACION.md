# Punto de Fuga · simulación de ganancias del primer año

> **Es una hipótesis, no un pronóstico.** Sale de `node herramientas/negocio.mjs`, con 20.000 corridas por escenario. No cuenta tu tiempo, sueldos ni impuestos. La mayoría de los supuestos son míos: en cuanto haya datos reales de un mes, se cambian y se vuelve a correr.

## Sin comunidad
| | Malo (P10) | Probable (P50) | Bueno (P90) |
|---|---|---|---|
| Instalaciones en el celular | 1.297 | 19.553 | 308.337 |
| Anuncios | US$ 28 | US$ 454 | US$ 7.662 |
| Compras en el celular | US$ 39 | US$ 632 | US$ 10.491 |
| Computador, de pago | US$ 175 | US$ 1.915 | US$ 20.038 |
| Donaciones | US$ 4 | US$ 57 | US$ 801 |
| **Ingresos** | US$ 992 | US$ 6.049 | US$ 44.012 |
| **Lo que queda** | −US$ 1.393 | US$ 3.726 | US$ 41.609 |

En 76 de cada 100 corridas se recuperan los gastos.

## Con comunidad armada antes: tres veces el alcance
| | Malo (P10) | Probable (P50) | Bueno (P90) |
|---|---|---|---|
| Instalaciones en el celular | 3.899 | 60.896 | 902.750 |
| Anuncios | US$ 84 | US$ 1.404 | US$ 22.816 |
| Compras en el celular | US$ 114 | US$ 1.910 | US$ 31.879 |
| Computador, de pago | US$ 531 | US$ 5.747 | US$ 58.357 |
| Donaciones | US$ 12 | US$ 170 | US$ 2.371 |
| **Ingresos** | US$ 3.002 | US$ 17.799 | US$ 128.594 |
| **Lo que queda** | US$ 637 | US$ 15.473 | US$ 126.334 |

En 93 de cada 100 corridas se recuperan los gastos.

## Un video se vuelve viral: diez veces el alcance
| | Malo (P10) | Probable (P50) | Bueno (P90) |
|---|---|---|---|
| Instalaciones en el celular | 13.386 | 194.887 | 2.967.567 |
| Anuncios | US$ 290 | US$ 4.493 | US$ 71.830 |
| Compras en el celular | US$ 397 | US$ 6.277 | US$ 100.146 |
| Computador, de pago | US$ 1.796 | US$ 18.263 | US$ 195.225 |
| Donaciones | US$ 41 | US$ 568 | US$ 8.030 |
| **Ingresos** | US$ 9.669 | US$ 57.854 | US$ 423.355 |
| **Lo que queda** | US$ 7.356 | US$ 55.569 | US$ 420.986 |

En 99 de cada 100 corridas se recuperan los gastos.

## Por persona
Con los valores del medio, mil instalaciones dejan cerca de **US$ 44**: US$ 17 en anuncios y US$ 27 en compras. Una persona que ve los cien anuncios deja unos 0,28 dólares; una que compra «todo» deja 4,24.

Las filas no suman exacto: cada una es su propio percentil.

## Los supuestos
| Qué | Valor (mínimo · medio · máximo, o mediana · P90) | De dónde sale |
|---|---|---|
| Instalaciones en Google Play y App Store en el año (mediana y uno de cada diez casos) | 20000 · 300000 | supuesto propio |
| Niveles nuevos por persona: es lo mismo que anuncios (tope 100) | 3 · 8 · 20 | supuesto propio |
| Anuncios que sí cargan: el juego funciona sin internet | 0,5 · 0,75 · 0,92 | supuesto propio |
| US$ por mil anuncios de pantalla completa, mezcla con mayoría de América Latina | 1,5 · 2,8 · 6 | rangos publicados de 1,5 a 5 en la región y cerca de 10 en Estados Unidos |
| Personas que compran algo | 0,003 · 0,01 · 0,025 | supuesto propio |
| US$ por comprador: el tope útil es «todo» a 4,99 | 1,2 · 3,2 · 5,5 | supuesto propio |
| Comisión de Google y Apple para ingresos pequeños | 0,15 | programas para menos de un millón al año |
| Listas de deseos en Steam al lanzar | 1500 · 15000 | supuesto propio |
| Copias la primera semana por cada deseo | 0,05 · 0,15 · 0,3 | mediana publicada: 0,15 |
| Copias del año frente a la primera semana | 2 · 3,2 · 5 | supuesto propio |
| Precio en computador, US$ | 4,99 | propuesta por decidir |
| Lo que queda del precio tras precios por país, rebajas y devoluciones | 0,6 | supuesto propio |
| Comisión de Steam | 0,3 | publicada |
| Epic, Microsoft y otras frente a Steam | 0,05 · 0,12 · 0,25 | supuesto propio |
| Personas que juegan en la web | 8000 · 100000 | supuesto propio |
| De ellas, cuántas donan | 0,0002 · 0,001 · 0,004 | supuesto propio |
| US$ por donación | 2 · 4 · 8 | supuesto propio |
| Cuentas: Google 25, Apple 99, Steam 100, Epic 100 | 324 | tarifas públicas; confirmar el día del pago |
| Marca, revisión de traducciones, celulares de prueba y difusión | 300 · 1200 · 4500 | supuesto propio |
