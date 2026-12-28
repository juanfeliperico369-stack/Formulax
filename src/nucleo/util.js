/* Fórmula X · nucleo/util.js — números, azar con semilla y ayudas de DOM. */
export const TAU = Math.PI * 2, G = 9.8;
export const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
export const mez = (a, b, t) => a + (b - a) * t;
export const suave = t => { t = lim(t, 0, 1); return t * t * (3 - 2 * t); };
export const dif = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export const amort = (a, b, k, dt) => mez(a, b, 1 - Math.exp(-k * dt));
export const semilla = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
/* mulberry32 */
export function azar(s) {
  let a = typeof s === 'number' ? s >>> 0 : semilla(s);
  const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.entre = (x, y) => x + (y - x) * r(); r.ent = (x, y) => Math.floor(x + (y - x + 1) * r()); r.de = l => l[Math.floor(r() * l.length)];
  return r;
}
export const tiempo = s => { if (!isFinite(s)) return '--:--'; const m = Math.floor(s / 60), c = (s % 60).toFixed(2).padStart(5, '0'); return m + ':' + c; };
export const hex = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
export const css = h => '#' + h.toString(16).padStart(6, '0');
/* el DOM sin innerHTML para lo que viene de fuera: los textos entran siempre como texto */
export function el(sel, attrs = {}, ...hijos) {
  const [t, ...cl] = sel.split('.'), e = document.createElement(t || 'div'); if (cl.length) e.className = cl.join(' ');
  for (const [k, v] of Object.entries(attrs)) { if (v == null || v === false) continue; if (k === 'al') e.addEventListener('click', v); else if (k === 'svg') e.innerHTML = v; else if (k === 'estilo') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v); }
  for (const h of hijos.flat()) if (h != null && h !== false) e.append(h); return e;
}
