/* Punto de Fuga · nucleo/util.js — números, azar con semilla y ayudas de DOM. */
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
/* DEFLATE en crudo (RFC 1951): los iPhone con iOS 16.0 a 16.3 todavía no lo traen en DecompressionStream */
export function abrir(d) {
  let p = 0, b = 0, n = 0, s = new Uint8Array(d.length * 4), w = 0; const pide = k => { while (n < k) { b |= d[p++] << n; n += 8; } const v = b & (1 << k) - 1; b >>>= k; n -= k; return v; }, cabe = k => { if (w + k > s.length) { const q = new Uint8Array(Math.max(s.length * 2, w + k)); q.set(s); s = q; } };
  const arbol = L => { const c = new Uint16Array(16), o = new Uint16Array(16), y = new Uint16Array(L.length); for (const l of L) c[l]++; c[0] = 0; for (let i = 1; i < 16; i++) o[i] = o[i - 1] + c[i - 1]; L.forEach((l, i) => { if (l) y[o[l]++] = i; }); return { c, y }; }, lee = h => { let c = 0, f = 0, i = 0; for (let l = 1; l < 16; l++) { c |= pide(1); const k = h.c[l]; if (c - k < f) return h.y[i + c - f]; i += k; f = f + k << 1; c <<= 1; } throw Error('deflate'); };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], OR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  for (let fin = 0; !fin;) { fin = pide(1); const t = pide(2); if (t === 0) { b = n = 0; const l = d[p] | d[p + 1] << 8; p += 4; cabe(l); s.set(d.subarray(p, p + l), w); w += l; p += l; continue; } let H, D; if (t === 1) { H = arbol([...Array(288)].map((_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); D = arbol(Array(30).fill(5)); } else { const a = pide(5) + 257, e = pide(5) + 1, c = pide(4) + 4, C = Array(19).fill(0); for (let i = 0; i < c; i++) C[OR[i]] = pide(3); const K = arbol(C), L = []; while (L.length < a + e) { const x = lee(K); if (x < 16) L.push(x); else { const v = x === 16 ? L[L.length - 1] : 0; for (let r = x === 16 ? 3 + pide(2) : x === 17 ? 3 + pide(3) : 11 + pide(7); r--;) L.push(v); } } H = arbol(L.slice(0, a)); D = arbol(L.slice(a)); }
    for (;;) { const x = lee(H); if (x === 256) break; if (x < 256) { cabe(1); s[w++] = x; continue; } const l = LB[x - 257] + pide(LX[x - 257]), y = lee(D), q = DB[y] + pide(Math.max(0, (y >> 1) - 1)); cabe(l); for (let i = 0; i < l; i++, w++) s[w] = s[w - q]; } }
  return s.subarray(0, w);
}
