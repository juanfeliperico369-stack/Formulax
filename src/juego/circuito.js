/* Punto de Fuga · juego/circuito.js — calles cerradas: el mismo centro de siempre, con muros a los dos lados y sin tráfico. El trazado se
   escribe con esquinas (columna y fila desde el centro), así que cabe en cualquiera de las cuatro ciudades. */
import { T, Forma, MAT, instancias } from '../mundo/arte.js';
import { curva } from '../mundo/isla.js';
import { colorTiza } from './comun.js';
import { lim } from '../nucleo/util.js';

export const CALLES = {
  centro: [[-1, -1], [2, -1], [2, 1], [1, 1], [1, 2], [-1, 2]],
  avenidas: [[-3, -2], [3, -2], [3, 1], [1, 1], [1, 3], [-3, 3]],
  esquinas: [[-2, -3], [0, -3], [0, -2], [2, -2], [2, 0], [3, 0], [3, 2], [1, 2], [1, 3], [-1, 3], [-1, 1], [-2, 1]],
  pareja: [[-2, -1], [0, -1], [0, 0], [2, 0], [2, 2], [0, 2], [0, 1], [-2, 1]],
};
const hechos = new Map();
/* el eje de la calle, y a cada paso cuánto hay hasta el muro de un lado y del otro */
export function trazado(id, C) {
  const q = C.id + id; if (hechos.has(q)) return hechos.get(q); const m = Math.floor(C.n / 2), E = CALLES[id].map(([i, j]) => [(m + i) * C.px, (m + j) * C.pz]), n = E.length, w = C.d.calle, R = w, L = [];
  const recta = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(d / 6)); for (let i = 0; i < k; i++) L.push([a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k]); };
  const S = [(E[0][0] + E[1][0]) / 2, (E[0][1] + E[1][1]) / 2]; let de = S; for (let i = 1; i <= n; i++) {
    const a = E[i - 1], b = E[i % n], c = E[(i + 1) % n], u = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])], v = [Math.sign(c[0] - b[0]), Math.sign(c[1] - b[1])], p = [b[0] - u[0] * R, b[1] - u[1] * R]; recta(de, p);
    for (let k = 0; k < 6; k++) { const t = k / 6 * Math.PI / 2, s = Math.sin(t) * R, o = (1 - Math.cos(t)) * R; L.push([p[0] + u[0] * s + v[0] * o, p[1] + u[1] * s + v[1] * o]); } de = [b[0] + v[0] * R, b[1] + v[1] * R];
  }
  recta(de, S); const p = curva(L, 4, true); p.K[0] = p.K[p.M] = 0; const tope = w / 2 - 0.35, libre = (x, z) => Math.abs(x - Math.round(x / C.px) * C.px) < tope || Math.abs(z - Math.round(z / C.pz) * C.pz) < tope;
  p.lados = [-1, 1].map(s => Float32Array.from({ length: p.M + 1 }, (_, i) => { const a = (i + p.M - 1) % p.M, b = (i + 1) % p.M, dx = p.X[b] - p.X[a], dz = p.Z[b] - p.Z[a], l = Math.hypot(dx, dz) || 1; let d = 0; while (d < tope && libre(p.X[i] + dz / l * s * (d + 0.2), p.Z[i] - dx / l * s * (d + 0.2))) d += 0.2; return Math.min(d, tope); })); hechos.set(q, p); return p;
}
/* hasta dónde se puede ir hacia ese lado en el punto s del recorrido */
export const ancho = (p, s, lado) => { const f = (((s % p.largo) + p.largo) % p.largo) / p.paso, i = Math.min(p.M - 1, Math.floor(f)), t = f - i, A = p.lados[lado > 0 ? 1 : 0]; return A[i] * (1 - t) + A[i + 1] * t; };

/* los muros: bajos en las rectas y con flechas en la parte de afuera de cada curva */
export function muros(p) {
  const F = new Forma(), H = new Forma(), c = colorTiza(), R = [], K = []; F.tronco(0, 0, 0, 0.5, 4.3, 0.22, 4.3, 0.78, 0xb9bcc0); F.caja(0, 0.78, -1.07, 0.24, 0.16, 2.15, 0xc23a34); F.caja(0, 0.78, 1.07, 0.24, 0.16, 2.15, 0xf1f0ea);
  H.tronco(0, 0, 0, 0.5, 4.3, 0.22, 4.3, 0.78, 0xb9bcc0); H.caja(0, 0.78, 0, 0.14, 0.95, 4.2, 0x1c2126); for (const x of [-0.09, 0.09]) for (const z of [-1.3, 0.1, 1.5]) { const a = Math.sign(x), T_ = [[z - 0.5, 0.86], [z - 0.05, 0.86], [z + 0.4, 1.25], [z - 0.05, 1.64], [z - 0.5, 1.64], [z - 0.05, 1.25]].map(([q, y]) => [x, y, q]); for (const t of [[0, 1, 2, 5], [5, 2, 3, 4]]) { const Q = t.map(i => T_[i]); H.quad(...(a > 0 ? Q.reverse() : Q), c, 11); } }
  for (let i = 0; i < p.M; i++) for (const s of [0, 1]) { const j = i + 1, l = s ? 1 : -1, P = k => { const a = (k + p.M - 1) % p.M, b = (k + 1) % p.M, dx = p.X[b] - p.X[a], dz = p.Z[b] - p.Z[a], h = Math.hypot(dx, dz) || 1, d = p.lados[s][k % p.M] + 0.25; return [p.X[k % p.M] + dz / h * l * d, p.Z[k % p.M] - dx / h * l * d]; }, a = P(i), b = P(j), dx = b[0] - a[0], dz = b[1] - a[1], q = { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, g: Math.atan2(dx, dz), sx: 1, sy: 1, sz: Math.hypot(dx, dz) / 4.1 }; if (q.sz < 0.05) continue; const k = p.K[i]; (Math.abs(k) > 0.02 && k * l < 0 ? K : R).push(q); }
  const g = new T.Group(); g.add(instancias(F.geo(), R, MAT.doble), instancias(H.geo(), K, MAT.doble)); return g;
}
/* si el carro pasa del muro, lo devuelve a la calle y dice de qué lado vino el golpe */
export function encierra(p, i0, o, rad) {
  let mejor = i0, m = 1e9; for (let k = -5; k <= 5; k++) { const i = (i0 + k + p.M) % p.M, d = (o.x - p.X[i]) ** 2 + (o.z - p.Z[i]) ** 2; if (d < m) { m = d; mejor = i; } }
  const a = (mejor + p.M - 1) % p.M, b = (mejor + 1) % p.M, dx = p.X[b] - p.X[a], dz = p.Z[b] - p.Z[a], l = Math.hypot(dx, dz) || 1, tx = dx / l, tz = dz / l, X = o.x - p.X[mejor], Z = o.z - p.Z[mejor], s = mejor * p.paso + X * tx + Z * tz, la = X * tz - Z * tx, W = ancho(p, s, la) - rad; if (Math.abs(la) <= W) return { i: mejor, n: null };
  const g = Math.sign(la), f = Math.abs(la) - W; o.x -= tz * g * f; o.z += tx * g * f; return { i: mejor, n: [-tz * g, tx * g] };
}
