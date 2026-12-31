#!/usr/bin/env node
/* Punto de Fuga · herramientas/negocio.mjs — simulación del primer año con el modelo del autor. Es una hipótesis, no un pronóstico:
   se cambian los supuestos de BASE y se vuelve a correr. Uso: node herramientas/negocio.mjs > docs/SIMULACION.md */
const N = 20000; let s = 20261228;
const r = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const tri = ([a, m, b]) => { const u = r(), c = (m - a) / (b - a); return u < c ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); };
const cola = ([med, p90]) => med * Math.exp(Math.log(p90 / med) / 1.2816 * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()));
export const BASE = {
  instalan: [[20000, 300000], 'Instalaciones en Google Play y App Store en el año (mediana y uno de cada diez casos)', 'supuesto propio'],
  niveles: [[3, 8, 20], 'Niveles nuevos por persona: es lo mismo que anuncios (tope 100)', 'supuesto propio'],
  llegan: [[0.5, 0.75, 0.92], 'Anuncios que sí cargan: el juego funciona sin internet', 'supuesto propio'],
  ecpm: [[1.5, 2.8, 6], 'US$ por mil anuncios de pantalla completa, mezcla con mayoría de América Latina', 'rangos publicados de 1,5 a 5 en la región y cerca de 10 en Estados Unidos'],
  compran: [[0.003, 0.01, 0.025], 'Personas que compran algo', 'supuesto propio'],
  gasto: [[1.2, 3.2, 5.5], 'US$ por comprador: el tope útil es «todo» a 4,99', 'supuesto propio'],
  tienda: [0.15, 'Comisión de Google y Apple para ingresos pequeños', 'programas para menos de un millón al año'],
  deseos: [[1500, 15000], 'Listas de deseos en Steam al lanzar', 'supuesto propio'],
  semana: [[0.05, 0.15, 0.3], 'Copias la primera semana por cada deseo', 'mediana publicada: 0,15'],
  anio: [[2, 3.2, 5], 'Copias del año frente a la primera semana', 'supuesto propio'],
  precio: [4.99, 'Precio en computador, US$', 'propuesta por decidir'],
  neto: [0.6, 'Lo que queda del precio tras precios por país, rebajas y devoluciones', 'supuesto propio'],
  steam: [0.3, 'Comisión de Steam', 'publicada'],
  otras: [[0.05, 0.12, 0.25], 'Epic, Microsoft y otras frente a Steam', 'supuesto propio'],
  web: [[8000, 100000], 'Personas que juegan en la web', 'supuesto propio'], donan: [[0.0002, 0.001, 0.004], 'De ellas, cuántas donan', 'supuesto propio'], donacion: [[2, 4, 8], 'US$ por donación', 'supuesto propio'],
  fijos: [324, 'Cuentas: Google 25, Apple 99, Steam 100, Epic 100', 'tarifas públicas; confirmar el día del pago'], gastos: [[300, 1200, 4500], 'Marca, revisión de traducciones, celulares de prueba y difusión', 'supuesto propio'],
};
const corrida = x => { const q = Object.fromEntries(Object.entries(BASE).map(([k, v]) => [k, v[0]])), d = cola(q.instalan) * x, anuncios = d * tri(q.niveles) * tri(q.llegan) * tri(q.ecpm) / 1000, compras = d * tri(q.compran) * tri(q.gasto) * (1 - q.tienda), pc = cola(q.deseos) * x * tri(q.semana) * tri(q.anio) * q.precio * q.neto * (1 - q.steam) * (1 + tri(q.otras)), dona = cola(q.web) * x * tri(q.donan) * tri(q.donacion), total = anuncios + compras + pc + dona; return { d, anuncios, compras, pc, dona, total, queda: total - q.fijos - tri(q.gastos) }; };
const nu = n => Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+$)/g, '.'), us = n => (n < 0 ? '−' : '') + 'US$ ' + nu(n), pct = (l, k, p) => l.map(q => q[k]).sort((a, b) => a - b)[Math.floor(l.length * p)], es = v => Array.isArray(v) ? v.map(es).join(' · ') : String(v).replace('.', ',');
console.log(`# Punto de Fuga · simulación de ganancias del primer año

> **Es una hipótesis, no un pronóstico.** Sale de \`node herramientas/negocio.mjs\`, con ${nu(N)} corridas por escenario. No cuenta tu tiempo, sueldos ni impuestos. La mayoría de los supuestos son míos: en cuanto haya datos reales de un mes, se cambian y se vuelve a correr.
`);
for (const [t, x] of [['Sin comunidad', 1], ['Con comunidad armada antes: tres veces el alcance', 3], ['Un video se vuelve viral: diez veces el alcance', 10]]) {
  const l = Array.from({ length: N }, () => corrida(x)); console.log(`## ${t}\n| | Malo (P10) | Probable (P50) | Bueno (P90) |\n|---|---|---|---|`);
  for (const [n, k] of [['Instalaciones en el celular', 'd'], ['Anuncios', 'anuncios'], ['Compras en el celular', 'compras'], ['Computador, de pago', 'pc'], ['Donaciones', 'dona'], ['**Ingresos**', 'total'], ['**Lo que queda**', 'queda']]) console.log(`| ${n} | ${[0.1, 0.5, 0.9].map(p => (k === 'd' ? nu : us)(pct(l, k, p))).join(' | ')} |`);
  console.log(`\nEn ${Math.round(l.filter(q => q.queda > 0).length / N * 100)} de cada 100 corridas se recuperan los gastos.\n`);
}
const m = a => a[1], por = 1000 * (m(BASE.niveles[0]) * m(BASE.llegan[0]) * m(BASE.ecpm[0]) / 1000 + m(BASE.compran[0]) * m(BASE.gasto[0]) * 0.85); console.log(`## Por persona\nCon los valores del medio, mil instalaciones dejan cerca de **${us(por)}**: ${us(m(BASE.niveles[0]) * m(BASE.llegan[0]) * m(BASE.ecpm[0]))} en anuncios y ${us(m(BASE.compran[0]) * m(BASE.gasto[0]) * 850)} en compras. Una persona que ve los cien anuncios deja unos ${es((100 * m(BASE.ecpm[0]) / 1000).toFixed(2))} dólares; una que compra «todo» deja ${es((4.99 * 0.85).toFixed(2))}.\n\nLas filas no suman exacto: cada una es su propio percentil.\n`);
console.log('## Los supuestos\n| Qué | Valor (mínimo · medio · máximo, o mediana · P90) | De dónde sale |\n|---|---|---|'); for (const [v, t, d] of Object.values(BASE)) console.log(`| ${t} | ${es(v)} | ${d} |`);
