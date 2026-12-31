#!/usr/bin/env node
/* Punto de Fuga · herramientas/simular.mjs — un piloto prudente (el modo de un dedo, que frena donde dice la X) corre los cien niveles
   sin pantalla, y sale una línea por nivel. Sirve para saber si alguno quedó imposible, roto o regalado.
   Uso: node herramientas/simular.mjs [desde] [hasta] | node herramientas/simular.mjs sinfin [cuántos] */
import { Carrera } from '../src/juego/carrera.js';
import { Calle } from '../src/juego/calle.js';
import { Vuelo } from '../src/juego/vuelo.js';
import { nivel, TOTAL, EN_CIUDAD, sinfin } from '../src/juego/niveles.js';
import { P } from '../src/nucleo/guardado.js';
import { AMBIENTES } from '../src/mundo/arte.js';
const [a, b] = process.argv.slice(2), inf = a === 'sinfin', vista = { ambiente: k => AMBIENTES[k], vertical: false }; P.aj.unDedo = true; P.aj.ayudaFreno = true;
const lista = inf ? Array.from({ length: +b || 20 }, (_, i) => sinfin(i + 1)) : Array.from({ length: (+b || TOTAL) - (+a || 1) + 1 }, (_, i) => nivel((+a || 1) + i)); let malos = 0;
lista.forEach((q, ix) => {
  const c = q.t === 'vuelo' ? new Vuelo(vista, q) : EN_CIUDAD.includes(q.t) ? new Calle(vista, q) : new Carrera(vista, q); let k = 0, h = 0;
  while (!c.fin && k++ < 60 * 600) { let freno = 0; if (q.t === 'derrape') { const e = Math.abs(c.guia().e); if (e > 0.05 && h <= -20) h = 33; h--; freno = h > 0 ? 1 : 0; } c.paso(1 / 60, { dir: 0, gas: 1, freno, poder: c.tiza > 0.8 }); }
  const f = c.fin || {}, mal = !f.nota; malos += mal; console.log(`${mal ? '✗' : ' '} ${String(q.n ?? ix + 1).padStart(3)} ${q.t.padEnd(8)} ${q.m.padEnd(9)} nota ${f.nota ?? '—'}  t ${f.tiempo?.toFixed(0) ?? '—'} s  puesto ${f.puesto ?? '—'}/${f.total ?? '—'}  golpes ${f.choques ?? '—'}`);
});
console.log(malos ? `${malos} sin pasar para este piloto (una persona decide mejor: míralos antes de cambiar nada)` : '✓ todos se pueden pasar');
