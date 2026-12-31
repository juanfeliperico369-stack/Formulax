/* Punto de Fuga · mundo/pista.js — las pistas: de unos pocos puntos salen la vía, sus curvas medidas, el terreno, las barreras y lo de
   alrededor. Cada curva guarda su radio: con él se calcula la velocidad máxima, v = √(a·r), y dónde frenar (juego/carrera.js). */
import { T, Forma, MAT, U, instancias } from './arte.js';
import { azar, lim, mez, suave, TAU } from '../nucleo/util.js';
import { arboles, edificio, hito, matas } from './decorado.js';
import { Panel } from './rotulo.js';

const PASO = 4;
/* Trazados propios: puntos en una hoja de 100 × 100 y cuántos metros mide cada unidad. No copian ningún circuito real. */
export const TRAZADOS = {
  salon: { e: 7, p: [[20, 20], [50, 14], [82, 20], [88, 45], [70, 58], [78, 82], [48, 88], [20, 80], [12, 50]] },
  garita: { e: 6.5, p: [[10, 30], [30, 12], [60, 14], [66, 34], [88, 40], [90, 66], [64, 70], [58, 90], [30, 88], [34, 62], [14, 56]] },
  caleta: { e: 7.5, p: [[12, 18], [45, 10], [86, 14], [92, 36], [66, 40], [62, 56], [90, 66], [84, 88], [50, 84], [40, 62], [22, 84], [8, 60]] },
  puente: { e: 8, p: [[8, 22], [40, 18], [92, 20], [94, 40], [74, 46], [70, 66], [92, 76], [86, 92], [50, 90], [14, 92], [6, 70], [28, 58], [26, 42], [8, 40]] },
  muelle: { e: 7, p: [[10, 12], [36, 10], [42, 30], [60, 32], [66, 10], [90, 12], [92, 50], [90, 88], [64, 90], [60, 66], [40, 64], [34, 90], [10, 86], [8, 50]] },
  avenida: { e: 8.5, p: [[6, 40], [30, 36], [48, 20], [70, 22], [94, 36], [92, 56], [72, 58], [56, 72], [34, 66], [20, 78], [6, 64]] },
  terraza: { e: 7.5, p: [[14, 10], [52, 12], [58, 28], [82, 24], [92, 44], [78, 60], [90, 84], [62, 90], [50, 70], [36, 88], [12, 80], [22, 58], [8, 36]] },
  corniche: { e: 6.8, p: [[8, 50], [16, 22], [40, 26], [46, 10], [72, 10], [76, 30], [94, 38], [88, 60], [66, 56], [58, 74], [72, 90], [40, 92], [30, 72], [12, 76]] },
  parque: { e: 9.5, p: [[10, 14], [60, 8], [90, 16], [92, 40], [80, 48], [88, 70], [76, 90], [44, 86], [30, 90], [10, 78], [16, 50]] },
  ribera: { e: 8.6, p: [[6, 30], [24, 10], [56, 18], [88, 8], [94, 30], [72, 42], [90, 58], [82, 84], [54, 74], [30, 92], [8, 76], [26, 52]] },
  herradura: { e: 8, p: [[10, 10], [90, 12], [92, 34], [40, 36], [36, 52], [88, 54], [92, 86], [60, 90], [12, 86], [8, 48]] },
  ultima: { e: 9, p: [[6, 26], [28, 10], [58, 14], [70, 28], [92, 24], [94, 48], [70, 52], [64, 66], [90, 74], [82, 92], [48, 86], [40, 68], [22, 90], [6, 72], [22, 48]] },
  ovalo: { e: 10, peralte: 0.34, ancho: 11, p: [[26, 22], [50, 21], [74, 22], [92, 32], [96, 46], [92, 60], [74, 70], [50, 71], [26, 70], [8, 60], [4, 46], [8, 32]] },
  triovalo: { e: 11, peralte: 0.3, ancho: 11, p: [[24, 24], [50, 14], [76, 24], [94, 38], [96, 52], [90, 66], [72, 74], [50, 74], [28, 74], [10, 66], [4, 52], [6, 38]] },
  /* resistencia: rectas largas y noches enteras */
  vigilia: { e: 12, p: [[8, 74], [15, 83], [34, 83], [39, 77], [46, 83], [62, 83], [67, 77], [74, 83], [88, 82], [94, 72], [85, 60], [70, 56], [60, 44], [64, 30], [52, 20], [38, 27], [24, 17], [12, 26], [8, 46]] },
  duna: { e: 11, p: [[8, 14], [16, 8], [50, 8], [86, 9], [94, 17], [86, 25], [64, 27], [62, 38], [84, 43], [92, 52], [84, 61], [60, 60], [50, 49], [38, 52], [38, 65], [58, 74], [60, 87], [46, 91], [16, 88], [8, 80], [8, 48]] },
  faro: { e: 11, p: [[6, 50], [20, 32], [18, 12], [44, 12], [58, 28], [80, 14], [94, 30], [86, 50], [66, 52], [60, 68], [76, 84], [58, 94], [34, 86], [30, 66], [12, 72]] },
  /* turismos: cortas, apretadas y con sitio para pasar codo a codo */
  talleres: { e: 7, p: [[8, 24], [14, 13], [28, 14], [33, 26], [50, 27], [56, 14], [72, 12], [88, 14], [92, 28], [76, 36], [74, 52], [90, 60], [90, 76], [74, 82], [54, 78], [48, 62], [32, 60], [27, 76], [13, 78], [8, 64]] },
  cerro: { e: 8.5, p: [[8, 58], [20, 36], [10, 16], [36, 9], [52, 24], [46, 44], [62, 50], [76, 32], [94, 42], [84, 64], [92, 86], [66, 90], [50, 72], [34, 78], [22, 92], [8, 80]] },
  /* rally: caminos largos y angostos, sin asfalto. Cada carro sale con su propia distancia */
  cafetal: { e: 11, ancho: 5, p: [[6, 30], [16, 10], [30, 20], [44, 8], [60, 18], [76, 8], [94, 20], [86, 36], [68, 34], [58, 46], [74, 56], [94, 58], [90, 78], [74, 74], [62, 90], [46, 82], [44, 64], [30, 62], [26, 82], [10, 88], [6, 66], [18, 48]] },
  nevada: { e: 11, ancho: 5, p: [[10, 20], [32, 8], [50, 22], [72, 10], [92, 24], [82, 42], [94, 60], [78, 74], [84, 92], [60, 88], [52, 70], [64, 52], [46, 40], [32, 50], [36, 72], [22, 90], [6, 78], [16, 56], [6, 40]] },
  canon: { e: 11.5, ancho: 5, p: [[6, 50], [10, 20], [28, 10], [36, 30], [54, 34], [60, 14], [82, 8], [94, 26], [80, 40], [92, 58], [84, 78], [66, 70], [54, 84], [36, 90], [32, 68], [16, 72]] },
  pinar: { e: 11, ancho: 5, p: [[12, 8], [24, 20], [42, 10], [54, 24], [70, 22], [86, 10], [94, 32], [80, 46], [60, 42], [48, 54], [64, 66], [86, 64], [94, 82], [74, 92], [54, 84], [38, 92], [20, 84], [26, 66], [10, 54], [18, 36], [6, 20]] },
  cantera: { e: 10, ancho: 5.2, p: [[8, 34], [22, 12], [46, 14], [58, 30], [78, 14], [94, 34], [84, 54], [64, 50], [54, 62], [72, 78], [56, 92], [32, 86], [34, 62], [14, 58]] },
  /* karts: una vuelta de medio minuto y ni un segundo para descansar */
  trompo: { e: 2.9, ancho: 4.2, paso: 2, p: [[12, 20], [50, 10], [88, 16], [90, 40], [64, 42], [60, 60], [88, 68], [82, 90], [44, 88], [36, 64], [12, 58]] },
  yoyo: { e: 2.9, ancho: 4.2, paso: 2, p: [[10, 50], [14, 16], [36, 12], [48, 32], [62, 14], [86, 16], [92, 46], [72, 56], [74, 70], [86, 80], [74, 92], [50, 88], [38, 70], [16, 80]] },
  canicas: { e: 2.9, ancho: 4.2, paso: 2, p: [[10, 12], [84, 12], [90, 30], [44, 32], [42, 48], [88, 52], [90, 86], [68, 88], [58, 68], [44, 74], [36, 90], [12, 84]] },
  rayuela: { e: 3, ancho: 4.2, paso: 2, p: [[8, 30], [26, 10], [46, 26], [66, 10], [90, 20], [86, 44], [64, 46], [60, 62], [84, 72], [84, 90], [60, 92], [46, 80], [38, 64], [26, 70], [22, 90], [8, 84]] },
};
function puntosDe(d) {
  const r = azar(d.semilla ?? d.trazado ?? 1);
  if (d.trazado === 'sierra') { /* una bajada en zigzag: avanza siempre hacia el mismo lado y por eso nunca se cruza */
    const n = d.n || 9, P = [[0, -60], [0, 0]]; let z = 0, lado = r() < 0.5 ? 1 : -1; for (let i = 0; i < n; i++) { const a = r.entre(45, 115), dz = r.entre(62, 105); z += dz; P.push([lado * a, z]); if (r() < 0.45) { z += r.entre(45, 70); P.push([lado * (a + r.entre(-18, 14)), z]); } lado = -lado; if (r() < 0.22) lado = -lado; } P.push([0, z + 90], [0, z + 170]); return { P, cerrada: false };
  }
  if (d.trazado === 'azar') { const n = r.ent(9, 13), R = r.entre(230, 330), P = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + r.entre(-0.12, 0.12), q = R * (i % 2 ? r.entre(0.5, 0.85) : r.entre(0.85, 1.2)); P.push([Math.cos(a) * q * 1.2, Math.sin(a) * q]); } return { P, cerrada: true }; }
  const t = TRAZADOS[d.trazado]; let P = t.p.map(([x, z]) => [(x - 50) * t.e * (d.espejo ? -1 : 1), (z - 50) * t.e]); if (d.reves) P.reverse(); return { P, cerrada: true, ...t };
}
export function trazar(d) {
  const { P, cerrada, peralte = 0, ancho, paso: PASO = 4 } = puntosDe(d), n = P.length, fino = [], tr = cerrada ? n : n - 1, at = i => cerrada ? P[(i + n * 2) % n] : P[lim(i, 0, n - 1)];
  for (let i = 0; i < tr; i++) { const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)], q = (p, u) => Math.hypot(u[0] - p[0], u[1] - p[1]) ** 0.5 || 1e-4, t1 = q(a, b), t2 = t1 + q(b, c), t3 = t2 + q(c, e);
    for (let k = 0; k < 40; k++) { const t = t1 + (t2 - t1) * k / 40, L = (u, v, x, y) => [0, 1].map(j => u[j] * (y - t) / (y - x) + v[j] * (t - x) / (y - x)), A1 = L(a, b, 0, t1), A2 = L(b, c, t1, t2), A3 = L(c, e, t2, t3), B1 = L(A1, A2, 0, t2), B2 = L(A2, A3, t1, t3); fino.push(L(B1, B2, t1, t2)); } }
  if (!cerrada) fino.push(P[n - 1]);
  let largo = 0; const ac = [0], m = fino.length; for (let i = 1; i <= (cerrada ? m : m - 1); i++) { const a = fino[i - 1], b = fino[i % m]; largo += Math.hypot(b[0] - a[0], b[1] - a[1]); ac.push(largo); }
  const N = Math.round(largo / PASO), paso = largo / N, M = cerrada ? N : N + 1; let X = new Float32Array(M), Z = new Float32Array(M), j = 0;
  for (let i = 0; i < M; i++) { const s = Math.min(i * paso, largo - 1e-3); while (ac[j + 1] < s) j++; const f = (s - ac[j]) / (ac[j + 1] - ac[j]), a = fino[j], b = fino[(j + 1) % m]; X[i] = mez(a[0], b[0], f); Z[i] = mez(a[1], b[1], f); }
  const ix = i => cerrada ? (i % M + M) % M : lim(i, 0, M - 1);
  for (let v = 0; v < 3; v++) { const A = X.slice(), B = Z.slice(); for (let i = cerrada ? 0 : 1; i < (cerrada ? M : M - 1); i++) { X[i] = (A[ix(i - 1)] + 2 * A[i] + A[ix(i + 1)]) / 4; Z[i] = (B[ix(i - 1)] + 2 * B[i] + B[ix(i + 1)]) / 4; } }
  const TX = new Float32Array(M), TZ = new Float32Array(M), K0 = new Float32Array(M), Y = new Float32Array(M), r = azar((d.semilla ?? 0) + 'alto' + d.trazado), am = d.alto ?? 6, f1 = r() * TAU, f2 = r() * TAU, kk = cerrada ? [1, 2, 3] : [1.5, 2.7, 4.1];
  for (let i = 0; i < M; i++) { const a = ix(i - 1), b = ix(i + 1), x = X[b] - X[a], z = Z[b] - Z[a], l = Math.hypot(x, z) || 1; TX[i] = x / l; TZ[i] = z / l; const u = i / N * TAU; Y[i] = am * (0.55 * Math.sin(kk[0] * u + f1) + 0.3 * Math.sin(kk[1] * u + f2) + 0.15 * Math.sin(kk[2] * u + f1 * 2)) + (cerrada ? 0 : (d.baja ?? 60) * (1 - i / M)); }
  for (let i = 0; i < M; i++) { const a = ix(i - 1), b = ix(i + 1); K0[i] = (TZ[a] * TX[b] - TX[a] * TZ[b]) / (2 * paso) * (a === i || b === i ? 0 : 1); }
  const lisa = (v, w) => { const o = new Float32Array(M); for (let i = 0; i < M; i++) { let q = 0, t = 0; for (let k = -w; k <= w; k++) { const g = w + 1 - Math.abs(k); q += v[ix(i + k)] * g; t += g; } o[i] = q / t; } return o; };
  const K = lisa(K0, 2), kc = lisa(K0, 5), kl = lisa(K0, 16), mitad = d.ancho || ancho || 7, IDEAL = lisa(Float32Array.from(kc, (k, i) => lim((k * 1.5 - kl[i] * 1.1) * 42, -1, 1) * (mitad - 2.2)), 4);
  /* las curvas: tramos seguidos con radio menor de 130 m */
  const curvas = []; let c = null; for (let i = 0; i < M; i++) { const k = Math.abs(kc[i]), s = Math.sign(kc[i]); if (k > 1 / 130) { if (!c || c.dir !== s) { if (c) curvas.push(c); c = { i0: i, dir: s, k: 0, ia: i, i1: i }; } if (k > c.k) { c.k = k; c.ia = i; } c.i1 = i; } else if (c && i - c.i1 > 3) { curvas.push(c); c = null; } } if (c) curvas.push(c);
  const C = curvas.filter(q => q.k > 1 / 95 && q.i1 - q.i0 > 2).map((q, i) => ({ n: i + 1, s0: Math.max(0, (q.i0 + (q.ia - q.i0) * 0.45)) * paso, sa: q.ia * paso, s1: q.i1 * paso, r: 1 / q.k, dir: q.dir }));
  return { cerrada, largo, paso, M, X, Y, Z, TX, TZ, K, IDEAL, mitad, borde: mitad + (d.angosta ? 0.8 : 3), curvas: C, peralte, ix };
}
/* consultas */
export const enS = (p, s) => { const u = p.cerrada ? ((s % p.largo) + p.largo) % p.largo : lim(s, 0, p.largo - 0.01), i = Math.floor(u / p.paso), f = u / p.paso - i, a = p.ix(i), b = p.ix(i + 1); return { a, b, f }; };
export function punto(p, s, lat = 0, o = {}) { const { a, b, f } = enS(p, s), tx = mez(p.TX[a], p.TX[b], f), tz = mez(p.TZ[a], p.TZ[b], f), l = Math.hypot(tx, tz) || 1; o.tx = tx / l; o.tz = tz / l; o.k = mez(p.K[a], p.K[b], f); o.x = mez(p.X[a], p.X[b], f) + o.tz * lat; o.z = mez(p.Z[a], p.Z[b], f) - o.tx * lat; o.y = mez(p.Y[a], p.Y[b], f) + alza(p, o.k, lat); o.ideal = mez(p.IDEAL[a], p.IDEAL[b], f); return o; }
/* lat > 0 es la izquierda de quien maneja, hacia (tz, -tx); k > 0 gira hacia ese mismo lado */
const alza = (p, k, lat) => p.peralte ? -lat * p.peralte * lim(k * 160, -1, 1) + p.peralte * p.mitad * Math.min(1, Math.abs(k) * 160) : 0;
export function proyectar(p, x, z, i0 = -1) {
  let mejor = -1, d = 1e12; if (i0 >= 0) { for (let k = -14; k <= 14; k++) { const i = p.ix(i0 + k), q = (p.X[i] - x) ** 2 + (p.Z[i] - z) ** 2; if (q < d) { d = q; mejor = i; } } } if (i0 < 0 || d > 3600) { d = 1e12; for (let i = 0; i < p.M; i++) { const q = (p.X[i] - x) ** 2 + (p.Z[i] - z) ** 2; if (q < d) { d = q; mejor = i; } } }
  const i = mejor, dx = x - p.X[i], dz = z - p.Z[i], av = dx * p.TX[i] + dz * p.TZ[i], s = i * p.paso + av, o = punto(p, s); o.i = i; o.lat = (x - o.x) * o.tz - (z - o.z) * o.tx; o.s = p.cerrada ? ((s % p.largo) + p.largo) % p.largo : lim(s, 0, p.largo); o.y += alza(p, o.k, o.lat) - alza(p, o.k, 0); return o;
}

/* ── lo que se ve ── */
function franja(p, a, b, ya, yb, col, tipo, f = null) {
  const F = new Forma(), n = p.cerrada ? p.M : p.M - 1; let A = null; for (let i = 0; i <= n; i++) { const s = i * p.paso, q = punto(p, s, a), w = punto(p, s, b), B = [[q.x, q.y + ya, q.z], [w.x, w.y + yb, w.z]]; if (A && (!f || f(i - 1))) { const c = typeof col === 'function' ? col(i - 1) : col; F.quad(A[0], A[1], B[1], B[0], c, tipo); } A = B; } return F;
}
/* los suelos del rally: huellas en vez de pintura, y un talud de lo mismo en vez de muro */
const TERRENO = { tierra: { via: 0x9a7350, huella: 0x7d5a3c, talud: 0x8a6a45 }, nieve: { via: 0xdde8f2, huella: 0xb4c6da, talud: 0xf6fafe }, arena: { via: 0xc99a62, huella: 0xad7f4c, talud: 0xc28a52 }, grava: { via: 0xa39c92, huella: 0x857e76, talud: 0x8f877c } };
export function levantar(p, amb, d = {}) {
  const ter = TERRENO[d.terreno], de_noche = c => amb.noche > 0.5 ? mezcla(c, 0x1c1a40, 0.5) : c;
  const g = new T.Group(), r = azar((d.semilla ?? 1) + 'x' + d.trazado), W = p.mitad, B = p.borde;
  const pon = (F, m) => { const q = F.malla(m); g.add(q); return q; };
  const dos = MAT.doble, tierra = mezcla(amb.suelo, amb.via, 0.35);
  if (ter) { /* camino: dos huellas hundidas, la cresta en medio y el talud. Estacas cada tanto para leer la orilla */
    const v = de_noche(ter.via), h = de_noche(ter.huella), t = de_noche(ter.talud), F = new Forma(), nieve = d.terreno === 'nieve'; pon(franja(p, -B, B, 0, 0, i => mezcla(v, h, (i * 37 % 11) / 26), 3), dos);
    for (const l of [-1, 1]) { pon(franja(p, l * 0.75, l * 1.75, 0.03, 0.03, i => mezcla(h, v, (i * 53 % 7) / 18), 3), MAT.calco); pon(franja(p, l * (B - 0.9), l * B, 0.01, 0.95, i => mezcla(t, v, (i * 29 % 9) / 20), 3), dos); pon(franja(p, l * B, l * (B + 1.4), 0.95, 0.5, t, 3), dos); pon(franja(p, l * (B + 1.4), l * (B + 9), 0.5, -7, mezcla(amb.suelo, amb.suelo2, 0.3), 3), dos); }
    for (let s = 0, n = 0; s < p.largo; s += 26, n++) for (const l of [-1, 1]) { const q = punto(p, s, l * (B + 0.5)); F.caja(q.x, q.y + 0.6, q.z, 0.13, 1.5, 0.13, nieve ? 0xe0524a : 0xf3ead6, 0); F.caja(q.x, q.y + 1.7, q.z, 0.15, 0.32, 0.15, nieve ? 0x1a1624 : 0xe0524a, 11); }
    pon(F);
  } else pon(franja(p, -W, W, 0, 0, i => i % 14 < 7 ? amb.via : mezcla(amb.via, 0xffffff, 0.035), 4), dos);
  if (!ter) for (const l of [-1, 1]) {
    pon(franja(p, l * W, l * B, 0.02, 0.02, tierra, 3), dos); pon(franja(p, l * B, l * (B + 9), 0.02, -7, mezcla(amb.suelo, amb.suelo2, 0.3), 3), dos);
    pon(franja(p, l * (W - 0.5), l * (W - 0.2), 0.05, 0.05, amb.linea, 9), MAT.calco);
    pon(franja(p, l * (W - 0.1), l * (W + 1), 0.06, 0.1, i => i % 2 ? 0xd8322f : 0xf7f1e4, 9, i => Math.abs(p.K[i]) > 1 / 120), MAT.calco); /* pianos */
    const tono = i => (Math.floor(i / 6) % 2 ? 0xf3ead6 : [0xc8403a, 0x2f6f8f, 0xe0a030][Math.floor(i / 60) % 3]); pon(franja(p, l * B, l * B, 0, 0.95, tono, 9), dos); pon(franja(p, l * B, l * (B + 0.35), 0.95, 0.95, 0xf3ead6, 9), dos);
  }
  if (!d.pista && !ter) pon(franja(p, -0.12, 0.12, 0.05, 0.05, amb.linea, 9, i => i % 4 < 2), MAT.calco);
  /* la meta, a cuadros */
  const meta = new Forma(), s0 = p.cerrada ? 0 : p.largo - 40; for (let k = 0; k < 2; k++) for (let j = 0; j < 10; j++) { const a = -W + j * W / 5, q = [punto(p, s0 + k, a), punto(p, s0 + k, a + W / 5), punto(p, s0 + k + 1, a + W / 5), punto(p, s0 + k + 1, a)].map(v => [v.x, v.y + 0.07, v.z]); meta.quad(q[0], q[1], q[2], q[3], (j + k) % 2 ? 0x15131c : 0xffffff, 9); } pon(meta, MAT.calco);
  const arco = new Forma(), m0 = punto(p, s0), ga = Math.atan2(m0.tx, m0.tz); for (const l of [-1, 1]) { const q = punto(p, s0, l * (B + 0.6)); arco.caja(q.x, q.y - 1, q.z, 0.7, 8.5, 0.7, 0x2a2436); } arco.caja(m0.x, m0.y + 6.2, m0.z, B * 2 + 2, 1.7, 0.5, 0xf4c534, 9, ga); for (let i = 0; i < 12; i++) { const q = punto(p, s0, -B + (i + 0.5) * B / 6); arco.caja(q.x, q.y + 6.4 + (i % 2) * 0.65, q.z, B / 6, 0.65, 0.56, 0x1a1624, 9, ga); } arco.caja(m0.x, m0.y + 7.95, m0.z, 5.2, 1.5, 0.4, 0x15181b, 9, ga); pon(arco); const panel = new Panel(g, [[m0.x - m0.tx * 0.23, m0.y + 8.7, m0.z - m0.tz * 0.23, ga + Math.PI]], 4.9, 1.225, 4);
  /* el terreno: baja la vía y se levanta lejos de ella */
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, ym = 1e9; for (let i = 0; i < p.M; i++) { x0 = Math.min(x0, p.X[i]); x1 = Math.max(x1, p.X[i]); z0 = Math.min(z0, p.Z[i]); z1 = Math.max(z1, p.Z[i]); ym = Math.min(ym, p.Y[i]); }
  const O = 330, NX = 64, NZ = 64, H = new Float32Array((NX + 1) * (NZ + 1)), D = new Float32Array(H.length), px = i => x0 - O + (x1 - x0 + 2 * O) * i / NX, pz = i => z0 - O + (z1 - z0 + 2 * O) * i / NZ, mar = d.mar, cerro = d.cerros ?? 0;
  const cerca = (x, z, salto = 3) => { let b = 1e12, k = 0; for (let i = 0; i < p.M; i += salto) { const q = (p.X[i] - x) ** 2 + (p.Z[i] - z) ** 2; if (q < b) { b = q; k = i; } } return [Math.sqrt(b), k]; };
  const celda = Math.max((x1 - x0 + 2 * O) / NX, (z1 - z0 + 2 * O) / NZ);
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const x = px(i), z = pz(j), [dd, k] = cerca(x, z), f = suave((dd - B - celda) / 170); let y = p.Y[k] - 1.2 - Math.min(5, dd * 0.05); y = dd < B + celda * 1.5 ? y - 2.5 : y; y += f * cerro * (0.5 + 0.5 * Math.sin(x * 0.011 + 1) * Math.cos(z * 0.013) + 0.6 * Math.sin(x * 0.027 + z * 0.021)); if (mar) { const q = z1 - z; if (q < 0) y -= -q * 0.35; } H[j * (NX + 1) + i] = y; D[j * (NX + 1) + i] = dd; }
  const te = new Forma(), v = (i, j) => [px(i), H[j * (NX + 1) + i], pz(j)]; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const c = mezcla(amb.suelo, amb.suelo2, r() < 0.45 ? 0.36 : r() < 0.5 ? 0.48 : 0.6); te.quad(v(i, j + 1), v(i + 1, j + 1), v(i + 1, j), v(i, j), hexa(c), 3); } pon(te);
  const altura = (x, z) => { const u = lim((x - px(0)) / (px(NX) - px(0)) * NX, 0, NX - 0.001), w = lim((z - pz(0)) / (pz(NZ) - pz(0)) * NZ, 0, NZ - 0.001), i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j, h = (q, t) => H[t * (NX + 1) + q]; return a + b < 1 ? h(i, j) + a * (h(i + 1, j) - h(i, j)) + b * (h(i, j + 1) - h(i, j)) : h(i + 1, j + 1) + (1 - a) * (h(i, j + 1) - h(i + 1, j + 1)) + (1 - b) * (h(i + 1, j) - h(i + 1, j + 1)); };
  if (mar) { const a = new Forma(), y = ym - 5; a.quad([x0 - 1200, y, z1 + 1500], [x1 + 1200, y, z1 + 1500], [x1 + 1200, y, z0 - 400], [x0 - 1200, y, z0 - 400], 0x2f9fb5, 5); pon(a); }
  /* lo de alrededor: nada se monta en la vía y todo toca el suelo */
  const puestos = [], libre = (x, z, rad) => { if (cerca(x, z, 1)[0] < B + 2.5 + rad) return false; for (const q of puestos) if ((q[0] - x) ** 2 + (q[1] - z) ** 2 < (q[2] + rad) ** 2) return false; puestos.push([x, z, rad]); return true; };
  const casas = [], tr = [], den = d.densidad ?? 1, h1 = punto(p, p.cerrada ? p.largo * 0.02 : 30, 0);
  const lh = hito(d.hito); if (lh) for (let i = 0; i < 40; i++) { const q = punto(p, p.largo * ((i * 0.137) % 1), (i % 2 ? 1 : -1) * (B + 22 + lh.radio)); if (libre(q.x, q.z, lh.radio)) { lh.malla.position.set(q.x, altura(q.x, q.z) - 0.4, q.z); lh.malla.rotation.y = Math.atan2(h1.x - q.x, h1.z - q.z); g.add(lh.malla); break; } }
  if (d.pista) { /* tribunas, frente a la recta de la meta */
    const G = new Forma(); for (let k = -2; k <= 2; k++) for (const l of [-1, 1]) { const q = punto(p, p.largo + k * 34 + 17, l * (B + 14)); if (Math.abs(q.k) > 0.004 || !libre(q.x, q.z, 13)) continue; const a = Math.atan2(q.tx, q.tz) + (l > 0 ? -Math.PI / 2 : Math.PI / 2), F = (dx, dz) => [q.x + Math.cos(a) * dx + Math.sin(a) * dz, q.z - Math.sin(a) * dx + Math.cos(a) * dz], y = altura(q.x, q.z) - 1; for (let e = 0; e < 6; e++) { const [x, z] = F(0, 6 - e * 2.2); G.caja(x, y, z, 30, 2.4 + e * 1.3, 2.2, e % 2 ? 0x8c8798 : 0xb8b2c0, 0, a); for (let u = 0; u < 15; u++) if (r() < 0.8) { const [xx, zz] = F(-14 + u * 2 + r(), 6 - e * 2.2); G.caja(xx, y + 2.4 + e * 1.3, zz, 0.6, 1, 0.5, r.de([0xf4c534, 0xe0524a, 0x3f8fb0, 0xf3ead6, 0x5a3f7a]), 0, a); } } const [x, z] = F(0, -8); G.caja(x, y, z, 31, 14, 0.8, 0x2a2436, 0, a); const [xt, zt] = F(0, -2); G.caja(xt, y + 13.4, zt, 32, 0.6, 14, 0xd8433c, 0, a); } if (G.p.length) pon(G); }
  for (let s = 0; s < p.largo; s += 9 / den) for (const l of [-1, 1]) { if (r() < 0.22) continue; const an = r.entre(8, 15), q = punto(p, s, l * (B + 5 + an / 2 + r() * r() * 34)), rad = an * 0.72; if (!libre(q.x, q.z, rad)) continue; const y = altura(q.x, q.z); if (mar && q.z > z1 + 25) continue; if (r() < (d.urbano ?? 0.7)) casas.push({ x: q.x, y, z: q.z, w: an, d: r.entre(8, 14), h: r.entre(...amb.alto) * (r() < 0.12 ? 1.4 : 1), g: Math.atan2(-l * q.tz, l * q.tx), c: r.de(amb.casas), r: r() }); else tr.push({ x: q.x, y: y - 0.2, z: q.z, s: r.entre(0.8, 1.5), g: r() * 6 }); }
  for (let i = 0; i < 520 * den; i++) { const x = r.entre(x0 - O * 0.7, x1 + O * 0.7), z = r.entre(z0 - O * 0.7, z1 + (mar ? 10 : O * 0.7)); if (libre(x, z, 4)) tr.push({ x, y: altura(x, z) - 0.2, z, s: r.entre(0.8, 1.9), g: r() * 6 }); }
  if (d.densidad !== 0) edificio(casas, d.barrio || 'casa', amb, r).forEach(m => g.add(m)); arboles(tr, d.flora || 'copa', r).forEach(m => g.add(m));
  /* vallas de curva: flechas del lado de afuera */
  const fl = new Forma(); for (const c of p.curvas) for (let k = 0; k < 3; k++) { const q = punto(p, c.sa + (k - 1) * 9, -c.dir * (B + 0.9)), a = Math.atan2(q.tx, q.tz); fl.caja(q.x, q.y - 0.5, q.z, 0.2, 2.6, 0.2, 0x2a2436, 9); fl.caja(q.x, q.y + 1.5, q.z, 2.6, 1.3, 0.16, 0x1f2f2c, 9, a); const e = -c.dir; for (let t = 0; t < 2; t++) { const x = e * (t * 0.9 - 0.7); for (const s of [1, -1]) { const P = (u, v) => [q.x + Math.cos(a) * u - Math.sin(a) * 0.1, q.y + 2.15 + v, q.z - Math.sin(a) * u - Math.cos(a) * 0.1]; const Q = [P(x, 0), P(x + e * 0.3, 0), P(x - e * 0.15, 0.5 * s), P(x - e * 0.45, 0.5 * s)]; fl.quad(Q[0], Q[1], Q[2], Q[3], 0xf7f4e6, 11); fl.quad(Q[3], Q[2], Q[1], Q[0], 0xf7f4e6, 11); } } } if (fl.p.length) pon(fl, dos);
  /* el pasto de la orilla. Usa su propio azar para no mover nada de lo demás */
  const rp = azar('pasto' + (d.semilla ?? 1)), mt = []; for (let i = 0; i < (amb.pelado ? 0 : 1100); i++) { const u = rp(), t = 0.04 + rp() * rp() * 0.4, l = (rp() < 0.5 ? -1 : 1) * (B + 0.4 + t * 9), q = punto(p, rp() * p.largo, l); mt.push({ x: q.x, y: q.y - 7 * t - 0.12, z: q.z, s: 0.6 + u * 0.9, g: u * 40, c: mezcla(amb.suelo2, amb.suelo, rp() * 0.55) }); } if (mt.length) g.add(matas(mt));
  return { grupo: g, panel, agua: mar ? ym - 5 : null, altura, limites: [x0, x1, z0, z1] };
}
export const hexa = h => typeof h === 'number' ? [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255] : h;
export function mezcla(a, b, t) { const x = hexa(a), y = hexa(b); return x.map((v, i) => mez(v, y[i], t)); }
