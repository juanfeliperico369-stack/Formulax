/* Punto de Fuga · mundo/decorado.js — edificios por ciudad, árboles y los hitos inventados de cada lugar. */
import { T, Forma, MAT, instanciasDos, plantadas } from './arte.js';
import { azar } from '../nucleo/util.js';
const hexa = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];

/* casas: {x,y,z,w,d,h,g,c,r}. Todas van en una sola malla: son pocas y así cada una puede ser distinta */
export function edificio(L, barrio, amb, r) {
  const F = new Forma(), claro = 0xf6ecd8;
  for (const q of L) {
    const { x, y, z, w, d, h, g, c } = q, cs = Math.cos(g), sn = Math.sin(g), P = (a, b) => [x + a * cs + b * sn, z - a * sn + b * cs], base = y - 7, caja = (a, b0, b, ww, hh, dd, col, t = 0) => { const [X, Z] = P(a, b); F.caja(X, b0, Z, ww, hh, dd, col, t, g); };
    F.caja(x, base, z, w + 0.8, 7.6, d + 0.8, 0x6a6474, 0, g);
    if (barrio === 'rascacielos') { caja(0, y, 0, w, h, d, c, 1); if (h > 30) { caja(0, y + h, 0, w * 0.7, h * 0.22, d * 0.7, c, 1); caja(0, y + h * 1.22, 0, w * 0.35, 4, d * 0.35, 0x3a3446); } else { const [X, Z] = P(w * 0.2, 0); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const [u, v] = P(w * 0.2 + a, b); F.caja(u, y + h, v, 0.25, 2, 0.25, 0x2a2436); } F.cilindro(X, y + h + 2, Z, 1.7, 2.6, 0x8a5a3c, 7); F.cilindro(X, y + h + 4.6, Z, 1.8, 1.3, 0x4a3a3a, 7, 0.05); } caja(0, y, d / 2 + 0.1, w * 0.9, 3.4, 0.5, 0x2a2436); caja(0, y + 3.2, d / 2 + 0.9, w * 0.9, 0.3, 1.8, q.r < 0.5 ? 0xd8433c : 0x2f7f8f); }
    else if (barrio === 'ladrillo') { caja(0, y, 0, w, h, d, c, 1); caja(0, y + h, 0, w + 0.5, 0.7, d + 0.5, claro); if (h < 13) { const [X, Z] = P(0, 0); F.tronco(X, y + h + 0.7, Z, w + 1, d + 1, w + 1, 0.4, 2.4, 0xb5532f, 0, g); } else { for (let k = 6; k < h - 2; k += 6.2) caja(q.r < 0.5 ? -w * 0.2 : w * 0.2, y + k, d / 2 + 0.6, w * 0.4, 1, 1.3, claro); caja(w * 0.2, y + h, 0, 3, 3, 3, claro); } }
    else if (barrio === 'ensanche') { caja(0, y, 0, w, h, d, c, 1); caja(0, y + 3.6, d / 2, w + 0.3, 0.5, 0.9, claro); for (let k = 7; k < h - 2; k += 3.1) caja(0, y + k - 0.7, d / 2 + 0.5, w * 0.55, 0.9, 0.9, 0x3f3850); caja(0, y + h, 0, w + 0.7, 0.8, d + 0.7, claro); if (q.r < 0.3) { const [X, Z] = P(0, 0); F.tronco(X, y + h + 0.8, Z, w * 0.5, d * 0.5, 0.5, 0.5, 5, 0x4f8f8a, 0, g); } }
    else { caja(0, y, 0, w, h, d, c, 1); caja(0, y + h, 0, w + 0.4, 0.8, d + 0.4, claro); if (h > 8) { caja(0, y + 3.3, d / 2 + 0.7, w * 0.8, 0.25, 1.5, claro); caja(0, y + 4.3, d / 2 + 1.35, w * 0.8, 0.14, 0.12, 0x2a2436); for (let k = -2; k <= 2; k++) caja(k * w * 0.19, y + 3.5, d / 2 + 1.35, 0.12, 0.85, 0.12, 0x2a2436); } if (q.r < 0.35) caja(w * 0.2, y + h + 0.8, -d * 0.2, 2, 1.8, 2, 0x3f7fa8); }
  }
  return L.length ? [F.malla()] : [];
}
let sencillo = false;
/* follaje: un corazón oscuro y muchas hojas sueltas mirando hacia afuera; el tono sube hacia la luz */
function follaje(F, x, y, z, R, ach, col, n = 90) {
  const r = azar('hoja' + n + R), k = hexa(col); F.bola(x, y, z, R * 0.8, k.map(q => q * 0.5), ach, 8, sencillo ? 6 : 9, sencillo ? 4 : 6); const paso = sencillo ? 4 : 1;
  for (let i = 0; i < n; i++) { const b = Math.asin(r.entre(-0.75, 1)), a = r() * 6.283, d = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)], e = R * r.entre(0.72, 1.08), c = [x + d[0] * e, y + d[1] * e * ach, z + d[2] * e], t = R * r.entre(0.2, 0.36) * (sencillo ? 1.75 : 1), u = r.entre(0, 6.283), v = [-d[2], 0, d[0]], w = [-d[1] * d[0], 1 - d[1] * d[1], -d[1] * d[2]], P = (q, m) => [0, 1, 2].map(h => c[h] + (v[h] * Math.cos(u + q) + w[h] * Math.sin(u + q)) * t * m + d[h] * t * (m > 0.9 ? -0.25 : 0.1)), l = 0.72 + 0.34 * d[1] + r.entre(-0.12, 0.14), co = k.map(h => Math.min(1, h * l)); if (i % paso) continue;
    F.pano(P(0, 1), P(1.35, 0.72), P(3.1, 0.95), P(4.6, 0.7), co, 8, [d, d, d, d]); }
}
export const FLORA = {
  palma(F) { let x = 0; for (let i = 0; i < 6; i++) { F.cilindro(x, i * 1.25, 0, 0.26 - i * 0.02, 1.28, i % 2 ? 0x9a7a58 : 0x8a6a4c, 6); x += 0.07 * i; } for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, c = Math.cos(a), s = Math.sin(a), Q = (u, h, w) => [x + c * u - s * w, 7.5 + h, s * u + c * w]; for (const l of [1, -1]) { F.tri(Q(0, 0, 0), Q(1.7, 0.75, 0.55 * l), Q(1.7, 0.95, 0), i % 2 ? 0x3f9a5a : 0x2f7f50, 8); F.tri(Q(1.7, 0.75, 0.55 * l), Q(3.5, -0.7, 0), Q(1.7, 0.95, 0), i % 2 ? 0x3f9a5a : 0x2f7f50, 8); } } },
  flamboyan(F) { F.cilindro(0, 0, 0, 0.35, 3, 0x6a4a3c, 6, 0.25); follaje(F, 0, 4.2, 0, 3.1, 0.42, 0x4f7a3a, 90); follaje(F, 0.3, 4.7, 0.2, 2.9, 0.36, 0xc8412c, 110); },
  copa(F) { F.cilindro(0, 0, 0, 0.3, 2.4, 0x6a4a3c, 6, 0.22); follaje(F, 0, 4, 0, 2.1, 0.9, 0x4c7f3e, 120); follaje(F, 0.9, 5.2, 0.5, 1.4, 0.85, 0x6a9a4a, 70); follaje(F, -1, 4.7, -0.6, 1.3, 0.8, 0x557f3c, 60); },
  pino(F) { F.cilindro(0, 0, 0, 0.3, 1.6, 0x5a4038, 6); F.cilindro(0, 1.4, 0, 1.3, 5.6, 0x24452e, 7, 0.02, 8); for (let i = 0; i < 9; i++) { const y = 1.5 + i * 0.62, R = 2.1 * (1 - i / 9.6); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283 + i * 0.7, c = Math.cos(a), s = Math.sin(a), n = [c * 0.7, 0.7, s * 0.7], Q = (u, v, h) => [c * u - s * v, y + h, s * u + c * v]; F.pano(Q(0.1, 0, 0.5), Q(R * 0.62, R * 0.2, 0.12), Q(R, 0, -0.28), Q(R * 0.62, -R * 0.2, 0.12), k % 2 ? 0x3a6a45 : 0x477a50, 8, [n, n, n, n]); } } },
  pinonieve(F) { F.cilindro(0, 0, 0, 0.3, 1.6, 0x5a4038, 6); for (let i = 0; i < 4; i++) { const y = 1.2 + i * 1.45, R = 2.1 - i * 0.45; F.cilindro(0, y, 0, R, 2.1, 0x2c5040, 9, R * 0.22, 0); F.cilindro(0, y + 0.55, 0, R * 0.82, 1.62, 0xf2f7fc, 9, R * 0.12, 0); } },
  cactus(F) { F.cilindro(0, 0, 0, 0.42, 4.2, 0x5f8a4c, 9, 0.36); F.bola(0, 4.2, 0, 0.37, 0x6a9a55, 1); for (const [s, y, h] of [[1, 1.7, 1.7], [-1, 2.3, 1.2]]) { F.cilindro(s * 0.35, y, 0, 0.24, 0.95, 0x5f8a4c, 7, 0.24, 0, 'x'); F.cilindro(s * 1.05, y - 0.1, 0, 0.26, h, 0x6a9a55, 8, 0.22); F.bola(s * 1.05, y - 0.1 + h, 0, 0.23, 0x7aa862, 1); } },
  penasco(F) { F.tronco(0, -0.6, 0, 3.4, 2.8, 1.6, 1.5, 2.6, 0xb9804e, 3, 0, 0.3, 0.2); F.tronco(1.5, -0.6, 0.7, 1.9, 2, 0.9, 1, 1.7, 0xa5703f, 3, 0, 0.2, -0.1); F.tronco(-1.4, -0.6, -0.7, 1.7, 1.5, 0.8, 0.8, 1.3, 0xc68f5c, 3); },
  seco(F) { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, s = Math.sin(a), c = Math.cos(a); F.tronco(c * 0.12, 0, s * 0.12, 0.09, 0.09, 0.03, 0.03, 0.8 + (i % 3) * 0.25, i % 2 ? 0x9a8248 : 0x7f7a44, 0, 0, c * 0.5, s * 0.5); } },
  cipres(F) { F.cilindro(0, 0, 0, 0.25, 1, 0x5a4038, 6); follaje(F, 0, 2.6, 0, 1.0, 1.9, 0x3a6242, 70); follaje(F, 0, 5.4, 0, 0.8, 3.0, 0x44704a, 70); },
};
for (const k in FLORA) FLORA[k].doble = 1;
for (const k of ['copa', 'flamboyan', 'cipres']) FLORA[k].frondoso = 1;
const arbol = (k, lejos) => { const F = new Forma(); sencillo = lejos; FLORA[k](F); sencillo = false; return F.geo(); };
/* faroles: el poste, el brazo y la luz */
export function faroles(L) { const F = new Forma(); F.cilindro(0, 0, 0, 0.13, 6.2, 0x2f3238, 8, 0.07); F.caja(0, 6.1, 0.8, 0.09, 0.09, 1.7, 0x2f3238); F.caja(0, 6.0, 1.55, 0.3, 0.12, 0.62, 0x2f3238); F.caja(0, 5.95, 1.55, 0.24, 0.06, 0.5, 0xffd9a0, 11); const I = plantadas(F.geo(), L); I.userData.luces = L; return I; }
const MEZCLA = { tropico: ['palma', 'flamboyan', 'copa'], copa: ['copa', 'copa', 'pino'], bosque: ['pino', 'copa', 'pino'], nieve: ['pinonieve'], seca: ['cactus', 'penasco', 'seco', 'seco'], medi: ['cipres', 'copa', 'palma'], ciudad: ['copa'], farol: ['copa'] };
export function arboles(L, flora, r) { const tipos = MEZCLA[flora] || MEZCLA.copa, gr = tipos.map(() => []); L.forEach(q => gr[Math.floor(r() * tipos.length)].push({ ...q, c: r() < 0.5 ? 0xffffff : 0xe4ecd8 })); return tipos.flatMap((t, i) => !gr[i].length ? [] : FLORA[t].frondoso ? instanciasDos(arbol(t), arbol(t, true), gr[i], MAT.doble) : [plantadas(arbol(t), gr[i], FLORA[t].doble ? MAT.doble : MAT.todo)]); }

/* hitos: evocan el lugar sin copiar ningún edificio registrado */
const HITOS = {
  garita: [9, F => { F.tronco(0, -6, 0, 20, 20, 16, 16, 13, 0xc9a878); F.caja(0, 7, 0, 17, 1.2, 17, 0xb8956a); F.cilindro(5.5, 8, 5.5, 2, 4.6, 0xd8ba8a, 8, 1.9); F.caja(5.5, 9.6, 7.3, 0.6, 1.6, 0.4, 0x2a2436); F.bola(5.5, 12.6, 5.5, 2.1, 0xc9a878, 0.9); F.cilindro(5.5, 14.2, 5.5, 0.35, 1.3, 0xb8956a, 6, 0.05); F.cilindro(-4, 8, -4, 0.14, 9, 0x3a3446, 5); }],
  puente: [16, F => { for (const x of [-22, 22]) { F.caja(x, -8, 0, 5, 44, 7, 0x8a6a5a); F.caja(x, 36, 0, 7, 3, 9, 0x6a4e48); } F.caja(0, 13, 0, 110, 1.6, 9, 0x4a4456); for (let i = -10; i <= 10; i++) { const x = i * 2.1, y = 15 + (x / 22) ** 2 * 19; for (const z of [-4, 4]) F.caja(x, 14, z, 0.2, y - 13, 0.2, 0x3a3446); } }],
  aguja: [9, F => { F.tronco(0, -4, 0, 15, 15, 12, 12, 40, 0xb0552f, 1); F.tronco(0, 36, 0, 12, 12, 0.6, 0.6, 34, 0xc9683a); F.caja(0, -2, 0, 24, 5, 24, 0xe8d9bf); }],
  torres: [12, F => { for (const [x, z, h] of [[-6, -6, 40], [6, -6, 46], [-6, 6, 37], [6, 6, 43]]) { F.cilindro(x, -4, z, 3.2, h * 0.55, 0xd3a878, 8, 2.7); F.cilindro(x, h * 0.55 - 4, z, 2.7, h * 0.45, 0xc2946a, 8, 0.35); F.bola(x, h - 3.6, z, 0.9, 0xf4c534); } F.caja(0, -4, 0, 16, 20, 16, 0xdcb88a, 1); }],
  noria: [15, F => { for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; F.caja(Math.cos(a) * 17, 20 + Math.sin(a) * 17, 0, 5.6, 0.6, 1.2, 0xe0524a, 0); if (i % 2) F.caja(Math.cos(a) * 17, 18 + Math.sin(a) * 17, 0, 2.2, 2, 2.2, [0xf4c534, 0x3f8fb0, 0xf3ead6][i % 3]); } for (const x of [-1, 1]) F.tronco(x * 7, -4, 0, 1.4, 3, 1, 1, 24, 0x3a3446, 0, 0, -x * 7); }],
  silo: [7, F => { for (const x of [-4, 4]) { F.cilindro(x, -4, 0, 3.6, 22, 0xd8d4cc, 10); F.bola(x, 18, 0, 3.6, 0xc8463c, 0.6); } }],
};
export function hito(id) { const h = HITOS[id]; if (!h) return null; const F = new Forma(); h[1](F); return { malla: F.malla(), radio: h[0] }; }
/* matas de pasto junto a la pista: tres hojas por mata, mecidas por el viento */
export function matas(L) { const F = new Forma(); for (let i = 0; i < 4; i++) { const a = i * 1.7, c = Math.cos(a), s = Math.sin(a), b = 0.09; F.tri([c * 0.1 - s * b, 0, s * 0.1 + c * b], [c * 0.1 + s * b, 0, s * 0.1 - c * b], [c * 0.42, 0.5 + 0.12 * i, s * 0.42], 0xffffff, 8); } return plantadas(F.geo(), L, MAT.doble); }
