/* Punto de Fuga · idiomas/indice.js — un archivo por lengua, todos con el mismo orden. Lo que falte cae en español. */
import es from './es.js'; import en from './en.js'; import pt from './pt.js'; import fr from './fr.js'; import it from './it.js'; import ru from './ru.js'; import ja from './ja.js'; import zh from './zh.js'; import hi from './hi.js';
export const LENGUAS = { es, en, pt, fr, it, ru, ja, zh, hi };
export let I = es;
export const lengua = () => Object.keys(LENGUAS).find(k => LENGUAS[k] === I);
export function hablar(id) { I = LENGUAS[id] || es; if (globalThis.document) { document.documentElement.lang = lengua(); document.documentElement.dataset.lengua = lengua(); } }
export const deAqui = () => { for (const l of navigator.languages || [navigator.language || 'es']) { const k = String(l).slice(0, 2).toLowerCase(); if (LENGUAS[k]) return k; } return 'es'; };
export const tr = (k, n) => { const s = I.u[k] ?? es.u[k] ?? k; return n === undefined ? s : s.replace('{n}', n); };
export const cosa = id => { const k = id.split('.')[1]; return I.cos[k] ?? es.cos[k] ?? k; };
/* un nivel: «título|X:frase|Y:frase» */
export function letra(n) { const T = Math.floor((n - 1) / 10), [titulo, ...l] = I.t[T].k[(n - 1) % 10].split('|'); return { titulo, voces: l.map(s => [s[0], s.slice(2)]) }; }
