/* Punto de Fuga · juego/charla.js — lo que la gente dice y lo que uno decide, dentro del mundo y sin cortar la cámara.
   Cada charla tiene un nombre fijo; la decisión se guarda como `ch.nombre` y `ch.nombre.a|b`, y desde ahí la leen las demás.
   Un efecto se cobra una sola vez: si ya hay decisión, no hay nada que elegir, aunque se cierre y se vuelva a abrir el juego.
   El mundo no se detiene: solo se puede hablar quieto y sin patrullas encima, y con irse basta para no contestar. */
import { P, guardar } from '../nucleo/guardado.js';
import { I } from '../idiomas/indice.js';
import { lim } from '../nucleo/util.js';

/* lugar, quién habla, qué pide y qué hace cada respuesta. El texto está en `I.ch`, en este mismo orden (se agrega solo al final) */
export const CHARLAS = [
  { id: 'llanta', en: 'garaje', q: 'M', a: { cuesta: 150, mejora: 'llantas' }, b: { mejora: 'frenos' } },
  { id: 'oferta', en: 'eventos', q: 'O', a: { chavos: 900, prestigio: -3 }, b: { prestigio: 2 } },
  { id: 'vendida', en: 'semana', q: 'V', pide: 'oferta.a', a: { cuesta: 900, prestigio: 4 }, b: { prestigio: -2 } },
  { id: 'callada', en: 'semana', q: 'V', pide: 'oferta.b', a: { prestigio: 2 }, b: { tesoro: 1 } },
  { id: 'primo', en: 'escuderia', q: 'T', a: { cuesta: 200, calma: 1 }, b: { prestigio: 2 } },
  { id: 'carta', en: 'viajar', q: 'R', ciudad: 'sanjuan', a: { rumbo: 'laguna' }, b: { vuelve: 1 } },
  { id: 'sobre', en: 'laguna', q: 'M', pide: 'carta.a', a: { mejora: 'motor' }, b: { prestigio: 1 } },
  { id: 'marcas', en: 'encargo', q: 'K', porCiudad: 1, tes: 1, a: { tesoro: 1 }, b: { tiza: 1 } },
  { id: 'peaje', en: 'peaje', q: 'R', a: { cuesta: 50, tiza: 1 }, b: { prestigio: 1, rumbo: 'festival' } },
  { id: 'firma', en: 'muelle', q: 'B', a: { prestigio: 3 }, b: { chavos: 300 } },
  { id: 'viento', en: 'aeropuerto', q: 'V', a: { chavos: 250 }, b: { prestigio: 1, tiza: 1 } },
  { id: 'pared', en: 'festival', q: 'O', a: { cuesta: 500, fama: 12 }, b: { prestigio: 2 } },
  { id: 'rabia', en: 'garaje', q: 'M', pide: 'llanta.b', a: { tiza: 1 }, b: { mejora: 'llantas' } },
];
export const EFECTOS = ['cuesta', 'chavos', 'prestigio', 'fama', 'mejora', 'tesoro', 'tiza', 'rumbo', 'calma', 'vuelve'];
const clave = (c, ciudad) => 'ch.' + c.id + (c.porCiudad ? '.' + ciudad : '');
export const decidio = q => !!P.vistos['ch.' + q];
/* la charla que toca en un lugar, o nada. `tes`: cuántas marcas quedan por encontrar en la ciudad */
export function charlaDe(lugar, ciudad, tes = 0) { const i = CHARLAS.findIndex(c => c.en === lugar && (!c.ciudad || c.ciudad === ciudad) && (!c.pide || decidio(c.pide)) && (!c.tes || tes > 0) && !P.vistos[clave(c, ciudad)]); return i < 0 ? null : i; }
export function texto(i) { const [t, a, b, ra, rb] = I.ch[i].split('|'); return { t, a, b, ra, rb }; }
export const alcanza = (i, k) => P.chavos >= (CHARLAS[i][k].cuesta || 0);
/* decide: cobra, paga y guarda de una vez. Devuelve los efectos que le tocan al mundo, o null si no se podía */
export function decide(i, k, ciudad, auto) {
  const c = CHARLAS[i], e = c?.[k], K = clave(c, ciudad); if (!e || P.vistos[K] || !alcanza(i, k)) return null; const h = []; if (e.vuelve) return h;
  P.vistos[K] = P.vistos[K + '.' + k] = true; if (e.cuesta) { P.chavos -= e.cuesta; h.push(['chavos', -e.cuesta]); } if (e.chavos) { P.chavos += e.chavos; h.push(['chavos', e.chavos]); } if (e.prestigio) { const a = P.prestigio; P.prestigio = Math.max(0, a + e.prestigio); if (P.prestigio !== a) h.push(['prestigio', P.prestigio - a]); } if (e.fama) { const a = P.eventos.fama; P.eventos.fama = lim(a + e.fama, 0, 100); h.push(['fama', P.eventos.fama - a]); }
  /* si esa pieza ya está al máximo, vale en chavos: nadie pierde por haber mejorado antes */ if (e.mejora) { const m = P.mejoras[auto] ||= { motor: 0, frenos: 0, llantas: 0 }; if (m[e.mejora] < 5) { m[e.mejora]++; h.push(['mejora', e.mejora]); } else { P.chavos += 250; h.push(['chavos', 250]); } }
  for (const q of ['tesoro', 'tiza', 'rumbo', 'calma']) if (e[q]) h.push([q, e[q]]); guardar(); return h;
}
