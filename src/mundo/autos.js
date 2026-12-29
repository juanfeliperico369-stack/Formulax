/* Fórmula X · mundo/autos.js — carros, motos, monoplazas, aviones y gente, modelados con secciones. Ninguno copia un modelo real. */
import { T, Forma, MAT } from './arte.js';
import { lim, mez, azar } from '../nucleo/util.js';
import { hexa, mezcla } from './pista.js';

/* una sección: z, media anchura abajo, media anchura arriba, altura baja, cintura y alta */
const S = (z, w, wt, y0, ym, y1) => ({ z, w, wt, y0, ym, y1 });
const mide = (a, b, t) => { const o = {}; for (const k in a) o[k] = mez(a[k], b[k], t); return o; };
/* las pintas: reciben el lugar en la carrocería (u: 0 cola … 1 trompa, v: -1 … 1 a lo ancho, y si es techo) y dicen el color: 0 base, 1 segundo, 2 tercero */
export const PINTAS = {
  lisa: () => 0, banda: (u, v, a) => a && Math.abs(v) < 0.34 ? 1 : 0, doble: (u, v, a) => a && Math.abs(v) > 0.2 && Math.abs(v) < 0.5 ? 1 : 0, dostonos: (u, v, a) => a ? 1 : 0,
  rayo: (u, v, a) => !a && Math.abs(u - 0.5) < 0.2 ? 1 : a && u > 0.75 ? 1 : 0, tablero: (u, v, a) => (Math.floor(u * 12) + (a ? v > 0 ? 1 : 0 : 1)) % 2 ? 1 : 0, llamas: (u, v, a) => u > 0.62 + 0.13 * Math.sin(v * 9 + u * 30) ? 1 : u > 0.5 + 0.13 * Math.sin(v * 7 + 1) ? 2 : 0,
  plena: (u, v, a) => Math.floor(u * 9) % 3, trompa: u => u > 0.72 ? 1 : 0, cola: u => u < 0.28 ? 1 : 0, vejigante: (u, v, a) => { const q = Math.sin(u * 41 + v * 17) * 43.7; return q - Math.floor(q) > 0.62 ? (q * 7 - Math.floor(q * 7) > 0.5 ? 1 : 2) : 0; }, mitad: (u, v) => v > 0 ? 1 : 0, pizarron: (u, v, a) => a && (Math.floor(u * 14) % 4 === 1) ? 1 : 0,
};
function casco(F, L, col, pinta, tipo = 6, cortes = 3) {
  const D = []; for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < cortes; k++) D.push(mide(L[i], L[i + 1], k / cortes)); D.push(L[L.length - 1]);
  const z0 = L[0].z, z1 = L[L.length - 1].z, ring = q => [[-q.w * 0.94, q.y0], [-q.w, q.ym], [-q.wt, q.y1], [-q.wt * 0.42, q.y1 + 0.02], [q.wt * 0.42, q.y1 + 0.02], [q.wt, q.y1], [q.w, q.ym], [q.w * 0.94, q.y0]].map(([x, y]) => [x, y, q.z]), V = [-1, -0.9, -0.7, 0, 0.7, 0.9, 1];
  for (let i = 0; i < D.length - 1; i++) { const A = ring(D[i]), B = ring(D[i + 1]), u = ((D[i].z + D[i + 1].z) / 2 - z0) / (z1 - z0); for (let j = 0; j < 7; j++) { const c = col[pinta ? pinta(u, V[j], j > 1 && j < 5) : 0] ?? col[0]; F.quad(A[j], A[j + 1], B[j + 1], B[j], c, tipo); } }
  for (const [q, s] of [[D[0], 1], [D[D.length - 1], -1]]) { const R = ring(q); for (let j = 1; j < 7; j++) s > 0 ? F.tri(R[0], R[j + 1], R[j], col[0], tipo) : F.tri(R[0], R[j], R[j + 1], col[0], tipo); }
}
const RUEDA = {}; const NEGRO = 0x1c1826, VIDRIO = 0x27354a;
export const AROS = ['liso', 'estrella', 'disco', 'rayos', 'flor', 'equis'];
function rueda(r, a, aro, col) {
  const k = [r, a, aro, col].join(); if (RUEDA[k]) return RUEDA[k]; const F = new Forma(); F.cilindro(-a / 2, 0, 0, r, a, NEGRO, 12, r, 0, 'x'); const c = col ?? 0xd8d4dc;
  for (const s of [-1, 1]) { const x = s * (a / 2 + 0.012); if (aro === 'disco') F.cilindro(x - 0.01, 0, 0, r * 0.68, 0.02, c, 12, r * 0.68, 0, 'x'); else { F.cilindro(x - 0.01, 0, 0, r * 0.68, 0.012, 0x3a3446, 12, r * 0.68, 0, 'x'); const n = { liso: 5, estrella: 5, rayos: 10, flor: 7, equis: 2 }[aro] || 5; for (let i = 0; i < n; i++) { const an = i / n * (aro === 'equis' ? Math.PI : 6.283) + 0.4, l = r * 0.64, g = aro === 'rayos' ? 0.03 : aro === 'equis' ? 0.09 : 0.055, A = [Math.cos(an) * l, Math.sin(an) * l], N = [-Math.sin(an) * g, Math.cos(an) * g], o = aro === 'equis' ? -1 : 0.1, P = (p, q) => [x + s * 0.02, p[0] * q + 0, p[1] * q], Q = [P(A, 1), P(A, 1), P(A, o), P(A, o)]; Q[0][1] += N[0]; Q[0][2] += N[1]; Q[1][1] -= N[0]; Q[1][2] -= N[1]; Q[2][1] -= N[0]; Q[2][2] -= N[1]; Q[3][1] += N[0]; Q[3][2] += N[1]; F.quad(...Q, c); F.quad(...Q.reverse(), c); } } }
  const g = F.geo(); g.fija = true; return RUEDA[k] = g;
}
/* siluetas: L largo, W media anchura, cuerpo y cabina como fracciones del largo */
const SIL = {
  compacto: { L: 3.7, W: 0.82, r: 0.31, c: [[-0.5, .9, .8, .3, .62, .86], [-0.42, 1, .9, .22, .62, .92], [0.18, 1, .92, .22, .6, .9], [0.42, .97, .84, .22, .56, .78], [0.5, .86, .74, .3, .5, .64]], v: [[-0.47, .82, .7, .86, 1.0, 1.02], [-0.36, .86, .7, .9, 1.2, 1.44], [0.06, .86, .7, .9, 1.18, 1.44], [0.26, .84, .72, .84, .9, .92]] },
  sedan: { L: 4.5, W: 0.88, r: 0.33, c: [[-0.5, .9, .8, .32, .62, .84], [-0.42, 1, .9, .22, .62, .92], [0.2, 1, .92, .22, .6, .9], [0.43, .97, .86, .22, .56, .8], [0.5, .88, .76, .3, .5, .66]], v: [[-0.36, .84, .72, .88, .95, .96], [-0.22, .86, .68, .9, 1.16, 1.38], [0.04, .86, .68, .9, 1.16, 1.38], [0.2, .84, .72, .86, .9, .92]] },
  musculo: { L: 4.75, W: 0.95, r: 0.36, c: [[-0.5, .92, .84, .34, .66, .9], [-0.4, 1.02, .9, .22, .66, .98], [-0.1, .97, .88, .22, .62, .92], [0.3, 1.02, .9, .22, .62, .94], [0.46, .98, .88, .22, .56, .86], [0.5, .9, .82, .32, .52, .74]], v: [[-0.4, .8, .66, .9, 1.0, 1.0], [-0.2, .84, .64, .94, 1.14, 1.32], [0.0, .84, .64, .92, 1.14, 1.32], [0.13, .82, .7, .9, .95, .96]] },
  cupe: { L: 4.35, W: 0.9, r: 0.33, c: [[-0.5, .88, .78, .34, .64, .88], [-0.4, 1.03, .9, .2, .62, .94], [0.0, .96, .86, .2, .56, .82], [0.3, 1.02, .86, .2, .54, .8], [0.45, .96, .76, .2, .46, .62], [0.5, .84, .66, .26, .4, .5]], v: [[-0.44, .74, .6, .86, .92, .94], [-0.2, .82, .62, .86, 1.08, 1.26], [-0.02, .84, .64, .82, 1.06, 1.26], [0.2, .82, .7, .78, .8, .82]] },
  super: { L: 4.55, W: 0.98, r: 0.35, c: [[-0.5, .94, .84, .34, .66, .84], [-0.36, 1.04, .9, .16, .62, .9], [-0.05, .94, .84, .16, .5, .72], [0.28, 1.02, .84, .16, .48, .7], [0.44, .95, .7, .16, .36, .48], [0.5, .84, .58, .2, .3, .36]], v: [[-0.36, .7, .52, .84, .88, .9], [-0.14, .8, .58, .8, .98, 1.13], [0.02, .82, .6, .72, .96, 1.12], [0.24, .78, .66, .66, .68, .7]] },
  clasico: { L: 4.9, W: 0.95, r: 0.36, c: [[-0.5, .86, .74, .42, .72, 1.02], [-0.42, .98, .84, .28, .72, 1.02], [-0.1, 1, .9, .28, .68, .92], [0.3, 1, .86, .28, .7, .98], [0.46, .94, .8, .28, .66, .94], [0.5, .86, .72, .4, .6, .82]], v: [[-0.32, .8, .66, .92, 1.0, 1.02], [-0.22, .82, .62, .94, 1.24, 1.48], [0.02, .82, .62, .92, 1.24, 1.48], [0.13, .8, .68, .92, .96, .98]] },
  descapotado: { L: 4.1, W: 0.84, r: 0.34, c: [[-0.5, .7, .56, .42, .62, .78], [-0.36, .98, .8, .26, .64, .88], [-0.08, .92, .82, .26, .58, .78], [0.28, .98, .72, .26, .62, .86], [0.44, .84, .56, .28, .56, .76], [0.5, .64, .44, .36, .52, .64]], v: [[-0.05, .7, .6, .76, .8, .82], [0.03, .7, .56, .78, .96, 1.12], [0.06, .7, .58, .78, .84, .86]] },
  stock: { L: 5.0, W: 1.0, r: 0.36, c: [[-0.5, .96, .9, .24, .66, .98], [-0.36, 1, .94, .14, .62, 1.0], [0.1, 1, .94, .14, .6, .92], [0.4, 1, .9, .1, .5, .78], [0.5, .96, .84, .1, .36, .5]], v: [[-0.36, .84, .7, .94, .98, 1.0], [-0.16, .86, .68, .92, 1.12, 1.34], [0.02, .86, .68, .9, 1.12, 1.34], [0.2, .86, .76, .86, .88, .9]] },
  camioneta: { L: 4.9, W: 0.95, r: 0.42, c: [[-0.5, .96, .94, .44, .78, 1.12], [-0.12, 1, .94, .34, .78, 1.12], [0.2, 1, .94, .34, .76, 1.12], [0.42, .98, .9, .34, .74, 1.06], [0.5, .92, .84, .42, .68, .94]], v: [[-0.12, .88, .78, 1.1, 1.4, 1.76], [0.06, .88, .76, 1.1, 1.4, 1.76], [0.2, .86, .78, 1.08, 1.12, 1.14]] },
};
export function crearAuto(v, piel = {}) {
  const g = new T.Group(), cuerpo = new T.Group(); g.add(cuerpo); const C = [piel.c1 ?? v.color, piel.c2 ?? 0xf3ead6, piel.c3 ?? 0xf4c534], pinta = PINTAS[piel.pinta || v.pinta || 'lisa'], F = new Forma(), R = []; let ruedas = [];
  const pone = (x, z, r, a, dir) => { const w = new T.Mesh(rueda(r, a, piel.aro || v.aro || 'liso', piel.cAro), MAT.doble); w.position.set(x, r, z); w.rotation.order = 'YXZ'; g.add(w); R.push({ w, dir }); };
  if (v.forma === 'moto') {
    casco(F, [S(-0.75, .1, .06, .78, .84, .9), S(-0.2, .17, .12, .5, .7, .86), S(0.25, .2, .14, .5, .8, 1.0), S(0.68, .13, .07, .66, .82, .96)], C, pinta, 6, 2); F.caja(0, 0.36, 0, 0.26, 0.34, 0.6, 0x3a3446); for (const s of [-1, 1]) { F.caja(s * 0.07, 0.3, 0.72, 0.05, 0.62, 0.07, 0xb8b2c0); F.caja(s * 0.28, 1.02, 0.5, 0.26, 0.05, 0.05, NEGRO); } F.caja(0, 0.8, 0.74, 0.17, 0.14, 0.05, 0xfff3c0, 11); F.caja(0, 0.82, -0.78, 0.15, 0.08, 0.05, 0xff3a2f, 11);
    const ro = piel.ropa ?? 0x2f5f7f; F.tronco(0, 0.88, -0.28, 0.36, 0.26, 0.44, 0.24, 0.56, ro, 0, 0, 0, 0.26); F.bola(0, 1.6, 0.06, 0.18, C[1], 1.1); F.caja(0, 1.54, 0.2, 0.24, 0.11, 0.08, VIDRIO); for (const s of [-1, 1]) { F.tronco(s * 0.24, 1.0, 0.36, 0.1, 0.12, 0.12, 0.12, 0.4, ro, 0, 0, -s * 0.03, -0.36); F.tronco(s * 0.2, 0.42, -0.1, 0.13, 0.16, 0.16, 0.18, 0.5, 0x2a2436, 0, 0, 0, -0.1); }
    pone(0, 0.72, 0.32, 0.14, 1); pone(0, -0.66, 0.33, 0.18, 0); g.userData.moto = 1;
  } else if (v.forma === 'formula') {
    casco(F, [S(-2.35, .2, .14, .32, .42, .5), S(-1.5, .36, .2, .1, .4, .74), S(-0.5, .78, .5, .08, .34, .62), S(0.2, .72, .4, .08, .34, .58), S(0.7, .36, .26, .1, .36, .56), S(1.6, .22, .14, .18, .32, .44), S(2.6, .12, .08, .16, .22, .28)], C, pinta, 6, 2);
    casco(F, [S(-1.7, .06, .04, .5, .56, .62), S(-0.6, .2, .12, .6, .84, 1.06), S(-0.42, .22, .14, .6, .86, 1.04)], [C[1]], null, 6, 1); F.bola(0, 0.78, 0.02, 0.17, C[2], 1); F.caja(0, 0.75, 0.15, 0.24, 0.08, 0.08, VIDRIO); F.tronco(0, 0.56, 0.42, 0.05, 0.05, 0.05, 0.05, 0.34, NEGRO); for (const s of [-1, 1]) F.tronco(s * 0.34, 0.6, -0.3, 0.06, 0.1, 0.05, 0.08, 0.34, NEGRO, 0, 0, -s * 0.24, 0.6);
    F.caja(0, 0.08, 2.5, 1.86, 0.05, 0.42, C[1]); F.caja(0, 0.2, 2.42, 1.8, 0.04, 0.24, C[0]); for (const s of [-1, 1]) { F.caja(s * 0.93, 0.08, 2.46, 0.04, 0.24, 0.5, C[2]); F.caja(s * 0.5, 0.42, -2.3, 0.04, 0.66, 0.5, C[1]); for (const z of [1.55, -1.55]) { F.caja(s * 0.5, 0.36, z, 0.7, 0.04, 0.06, NEGRO); F.caja(s * 0.5, 0.26, z - 0.16, 0.7, 0.04, 0.05, NEGRO); } } F.caja(0, 0.98, -2.3, 1.04, 0.05, 0.42, C[0]); F.caja(0, 0.84, -2.36, 1.0, 0.04, 0.2, C[2]); F.caja(0, 0.36, -2.42, 0.14, 0.14, 0.05, 0xff3a2f, 11);
    for (const s of [-1, 1]) { pone(s * 0.82, 1.55, 0.34, 0.32, 1); pone(s * 0.8, -1.55, 0.35, 0.4, 0); }
  } else if (v.forma === 'avion') {
    casco(F, [S(-3.4, .08, .05, .3, .4, .52), S(-1.4, .4, .26, -.1, .25, .56), S(0.4, .5, .34, -.3, .2, .62), S(1.9, .46, .3, -.28, .12, .5), S(2.7, .22, .16, -.08, .1, .28)], C, pinta, 6, 2); casco(F, [S(-0.9, .24, .16, .5, .58, .62), S(-0.2, .3, .2, .55, .8, .98), S(0.5, .3, .2, .55, .78, .94), S(1.1, .24, .18, .45, .5, .52)], [VIDRIO], null, 16, 1);
    const ala = (z, l, c, y, dz, col) => { for (const s of [-1, 1]) { const P = [[0, y, z + c / 2], [0, y, z - c / 2], [s * l, y + l * 0.07, z - c * 0.35 + dz], [s * l, y + l * 0.07, z + c * 0.25 + dz]]; const Q = P.map(p => [p[0], p[1] + 0.1, p[2]]); const o = s > 0 ? [0, 1, 2, 3] : [3, 2, 1, 0]; F.quad(...o.map(i => Q[i]).reverse(), col); F.quad(...o.map(i => P[i]), col); F.quad(P[3], P[0], Q[0], Q[3], col); F.quad(P[0], P[3], Q[3], Q[0], col); } };
    ala(0.6, 4.6, 1.5, 0, -0.2, C[0]); ala(-3, 1.6, 0.8, 0.4, -0.1, C[1]); F.tronco(0, 0.45, -2.95, 0.09, 1, 0.07, 0.5, 1.2, C[1], 0, 0, 0, -0.35); for (const s of [-1, 1]) { F.caja(s * 3.4, 0.12, 0.45, 0.8, 0.27, 1.05, C[1]); F.cilindro(s * 0.8, -0.75, 0.9, 0.2, 0.12, NEGRO, 8, 0.2, 0, 'x'); F.caja(s * 0.7, -0.65, 0.9, 0.07, 0.6, 0.1, 0x3a3446); } const h = new Forma(); h.caja(0, -1.1, 0, 0.14, 2.2, 0.06, NEGRO); h.bola(0, 0, 0.05, 0.2, C[2]); const he = h.malla(); he.position.set(0, 0.1, 2.78); cuerpo.add(he); g.userData.helice = he;
  } else {
    const q = SIL[v.forma] || SIL.sedan, L = q.L, W = q.W, f = ([z, w, wt, a, b, c], k = 1) => S(z * L, w * W * k, wt * W * k, a, b, c); casco(F, q.c.map(p => f(p)), C, pinta); casco(F, q.v.map(p => f(p)), [VIDRIO], null, 16, 1);
    if (v.forma !== 'descapotado') { const a = q.v[1], b = q.v[2]; F.caja(0, a[5] - 0.02, (a[0] + b[0]) / 2 * L, a[2] * W * 1.96, 0.05, (b[0] - a[0]) * L * 1.04, C[pinta(0.5, 0, true)], 6); } else { F.bola(0.3, 1.02, -0.35, 0.17, 0xc98a5f, 1.15); F.caja(0.3, 0.7, -0.42, 0.4, 0.3, 0.24, piel.ropa ?? 0x2f5f7f); }
    const fr = q.c[q.c.length - 1], at = q.c[0]; for (const s of [-1, 1]) { F.caja(s * W * 0.62, fr[4] - 0.02, L / 2 - 0.03, W * 0.4, 0.13, 0.1, 0xfff3c0, 11); F.caja(s * W * 0.62, at[4] + 0.04, -L / 2 + 0.02, W * 0.42, 0.11, 0.08, 0xff3a2f, 11); F.caja(s * W * 1.02, 0.92, L * 0.14, 0.18, 0.12, 0.14, C[0]); } F.caja(0, 0.26, -L / 2 + 0.02, W * 1.5, 0.14, 0.12, NEGRO); F.caja(0, 0.3, L / 2 - 0.05, W * 1.1, 0.14, 0.12, NEGRO); F.caja(0, 0.5, -L / 2 - 0.02, 0.5, 0.17, 0.04, 0xf7f4e6);
    if (v.forma === 'camioneta') F.caja(0, 1.1, -L * 0.31, W * 1.6, 0.05, L * 0.32, NEGRO); if (v.forma === 'clasico') for (const s of [-1, 1]) F.tronco(s * W * 0.84, 1.0, -L * 0.4, 0.12, 1.1, 0.05, 0.3, 0.3, C[1], 0, 0, 0, -0.38);
    const al = piel.alero ?? v.alero; if (al) { const h = al === 2 ? 0.42 : 0.2, y = q.c[1][5]; for (const s of [-1, 1]) F.caja(s * W * 0.6, y - 0.05, -L * 0.45, 0.07, h, 0.24, NEGRO); F.caja(0, y + h - 0.05, -L * 0.46, W * 1.8, 0.06, 0.36, C[1]); }
    if (v.taxi) F.caja(0, q.v[1][5], -0.2, 0.7, 0.2, 0.26, 0xfff3c0, 11);
    const dz = L * 0.31; for (const s of [-1, 1]) { pone(s * (W - 0.08), dz, q.r, 0.24, 1); pone(s * (W - 0.08), -dz, q.r, 0.26, 0); } g.userData.L = L;
  }
  cuerpo.add(F.malla(MAT.doble));
  /* la equis de tiza en el techo: así se reconoce el carro propio desde arriba */
  if (piel.equis) { const X = new Forma(), y = (SIL[v.forma]?.v[1][5] ?? (v.forma === 'formula' ? 1.09 : v.forma === 'moto' ? 1.84 : 1.02)) + 0.05, z = v.forma === 'formula' ? -0.6 : v.forma === 'moto' ? 0.05 : -0.35, r = v.forma === 'formula' || v.forma === 'moto' ? 0.16 : 0.5; for (const s of [1, -1]) { const q = [[-r, -r * s], [-r + 0.17 * r * 2, -r * s - 0.0], [r, r * s], [r - 0.17 * r * 2, r * s]].map(([a, b]) => [a, y, z + b]); X.quad(q[0], q[1], q[2], q[3], 0xfffdf2, 11); } cuerpo.add(X.malla(MAT.doble)); }
  const som = new Forma(), a = v.forma === 'moto' ? 0.45 : v.forma === 'avion' ? 2.6 : 1.12, b = v.forma === 'moto' ? 1.15 : 2.6, Q = []; for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283, u = Math.cos(t), w = Math.sin(t); Q.push([Math.sign(u) * Math.abs(u) ** 0.5 * a, 0.045, Math.sign(w) * Math.abs(w) ** 0.5 * b]); } for (let i = 0; i < 12; i++) som.tri([0, 0.045, 0], Q[(i + 1) % 12], Q[i], 0x241c34, 18); const sm = som.malla(MAT.calco); g.add(sm);
  g.userData = { ...g.userData, cuerpo, ruedas: R, sombra: sm, giro: 0 }; return g;
}
/* mover el modelo: ruedas, balanceo y dirección */
export function animarAuto(g, { v = 0, dir = 0, ladeo = 0, cabeceo = 0 }, dt) { const u = g.userData; u.giro += v * dt / 0.34; for (const { w, dir: d } of u.ruedas) { w.rotation.x = u.giro % 6.283; if (d) w.rotation.y = dir * 0.42; } if (u.moto) { u.cuerpo.rotation.z = -dir * lim(v / 22, 0, 1) * 0.62; for (const { w } of u.ruedas) w.rotation.z = u.cuerpo.rotation.z * 0.8; } else { u.cuerpo.rotation.z = ladeo; u.cuerpo.rotation.x = cabeceo; } if (u.helice) u.helice.rotation.z += dt * 38; }

/* la gente */
export const PIELES = [0x8a5a3c, 0xc98a5f, 0xe2ad84, 0x5f3c2c, 0xb0744c];
export function crearPersona(o = {}) {
  const g = new T.Group(), piel = o.piel ?? PIELES[1], ropa = o.ropa ?? 0x2f5f7f, pant = o.pant ?? 0x3a3446, pelo = o.pelo ?? 0x2a1f24, pieza = (fn, x, y, z) => { const F = new Forma(); fn(F); const m = F.malla(); m.position.set(x, y, z); g.add(m); return m; };
  const T0 = pieza(F => { F.tronco(0, 0, 0, 0.4, 0.24, 0.5, 0.28, 0.56, ropa, 8); if (o.chaqueta) F.caja(0, 0.02, 0.13, 0.14, 0.52, 0.04, o.chaqueta); F.caja(0, 0.56, 0, 0.14, 0.1, 0.14, piel, 8); F.bola(0, 0.79, 0, 0.17, piel, 1.18); F.tronco(0, 0.82, -0.03, 0.36, 0.34, 0.26, 0.26, 0.2, pelo, 8); F.caja(0, 0.68, -0.12, 0.31, 0.17, 0.13, pelo, 8); if (o.gafas) F.caja(0, 0.77, 0.15, 0.27, 0.06, 0.05, NEGRO); if (o.barba) F.caja(0, 0.63, 0.08, 0.2, 0.1, 0.18, o.barba); }, 0, 0.84, 0);
  const pierna = s => pieza(F => { F.caja(0, -0.84, 0, 0.17, 0.84, 0.2, pant, 8); F.caja(0, -0.84, 0.05, 0.18, 0.1, 0.3, 0xf3ead6); }, s * 0.11, 0.86, 0), brazo = s => pieza(F => { F.caja(0, -0.34, 0, 0.13, 0.36, 0.16, ropa, 8); F.caja(0, -0.6, 0, 0.11, 0.28, 0.13, piel, 8); }, s * 0.31, 1.38, 0);
  g.userData = { p: [pierna(-1), pierna(1)], b: [brazo(-1), brazo(1)], t: T0, f: 0 }; return g;
}
export function andar(g, v, dt) { const u = g.userData; u.f += v * dt * 2.3; const a = Math.sin(u.f) * lim(v / 4, 0, 1) * 0.85; u.p[0].rotation.x = a; u.p[1].rotation.x = -a; u.b[0].rotation.x = -a; u.b[1].rotation.x = a; u.t.position.y = 0.84 + Math.abs(Math.cos(u.f)) * 0.04 * lim(v / 4, 0, 1); }
