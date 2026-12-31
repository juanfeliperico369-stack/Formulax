/* Punto de Fuga · juego/citas.js — las citas del mundo: los eventos grandes que quedan lejos. Se viaja en avión y cada una carga su
   lugar, con su categoría, su hora y su premio. No son una liga: se gana una vez y se vuelve cuando se quiera. */
import { P } from '../nucleo/guardado.js';
import { vestir } from './niveles.js';
/* v: vueltas; r: rivales; n: temporada a la que se parece; des: qué tan bravos son (medido para que el piloto automático quede cerca del podio sin ganar); pide: podios que hacen falta. El nombre y la frase están en `cit`, en el mismo orden */
export const CITAS = [
  { c: 'kart', m: 'rayuela', v: 4, r: 9, n: 30, des: 1.13, premio: 600, img: 'taller' },
  { c: 'clasico', m: 'ribera', v: 2, r: 9, n: 40, des: 1.02, premio: 800, hora: 16.8, img: 'costa' },
  { c: 'moto', m: 'caleta', v: 3, r: 9, n: 45, des: 1.02, premio: 900, mar: 1, img: 'playa' },
  { t: 'derrape', c: 'calle', m: 'cerro', n: 45, premio: 900, hora: 22, img: 'montana' },
  { c: 'camion', m: 'herradura', v: 2, r: 9, n: 45, des: 1.06, premio: 1000, hora: 17.6, img: 'parqueo' },
  { t: 'reloj', c: 'lujo', m: 'sierra', semilla: 88, n: 50, premio: 1000, img: 'montana' },
  { c: 'raid', m: 'canon', v: 2, r: 11, n: 50, des: 1, premio: 1200, img: 'playa' },
  { c: 'rally', m: 'nevada', v: 1, r: 9, n: 55, des: 1.02, premio: 1200, hora: 17.2, tramo: true, img: 'negro' },
  { c: 'electrica', m: 'avenida', v: 4, r: 11, n: 60, des: 1.03, premio: 1300, hora: 21, img: 'noche' },
  { c: 'stock', m: 'triovalo', v: 8, r: 15, n: 60, des: 0.92, premio: 1500, pits: 1, img: 'ovalo' },
  { c: 'formula', m: 'corniche', v: 4, r: 11, n: 70, des: 1.035, premio: 1800, hora: 21, mar: 1, img: 'parrilla' },
  { c: 'resistencia', m: 'vigilia', v: 4, r: 11, n: 75, des: 0.945, premio: 2200, pits: 1, img: 'boxes' },
  { c: 'formula', m: 'ultima', v: 5, r: 15, n: 90, des: 0.955, premio: 5000, hora: 17.4, pits: 1, pide: 8, img: 'subasta' },
];
export const notaCita = i => P.mejor['c.' + i] || 0;
export const podios = () => CITAS.filter((_, i) => notaCita(i) > 0).length;
export const abiertaCita = i => podios() >= (CITAS[i].pide || 0);
export function retoCita(i) { const { t = 'carrera', premio, img, pide, n, v, hora, tramo, ...o } = CITAS[i], q = vestir({ t, q: i % 3 === 1 ? 'd' : 'e', semilla: 700 + i, tema: 'autopista', ...o }, n); q.v = v; q.cita = i; if (hora != null && o.c !== 'resistencia') q.hora = hora; if (tramo) q.tramo = true; return q; }
/* lo que deja: completo la primera vez, una parte después; devuelve si con esta se ganaron todas */
export function cobrarCita(i, nota) { if (!nota) return { chavos: 0 }; const a = notaCita(i), chavos = Math.round(CITAS[i].premio * [0, 0.4, 0.6, 0.9, 1][nota] * (a ? 0.35 : 1) / 10) * 10; if (nota > a) P.mejor['c.' + i] = nota; return { chavos, todas: CITAS.every((_, k) => notaCita(k) >= 3) }; }
