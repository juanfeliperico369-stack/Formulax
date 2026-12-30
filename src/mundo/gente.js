/* Punto de Fuga · mundo/gente.js — las personas en 3D. El cuerpo se tornea con secciones redondas; la cara de cada personaje
   viene de su busto esculpido (taller/bustos.py), y la gente de la calle se arma aquí con rasgos propios. */
import { T, Forma, MAT } from './arte.js';
import { lim } from '../nucleo/util.js';
import { BUSTOS } from './bustos.js';
export { andar } from './movimiento.js';
export const PIELES = [0x8a5a3c, 0xc98a5f, 0xe2ad84, 0x5f3c2c, 0xb0744c];
/* la ropa de cada quien, de la cintura para abajo y en los brazos */
const ROPA = { E: { ropa: 0x33475a, piel: 0xc48f6d, pant: 0x2b2a2e, cano: 0xc48f6d }, D: { ropa: 0x8a4a22, piel: 0x8a5638, pant: 0x2c3a4c }, M: { ropa: 0x8d8a84, piel: 0x6e4029, pant: 0x2f3a48, corta: 1 }, L: { ropa: 0x6d3a4c, piel: 0xad7d5e, pant: 0x3a2a34 }, O: { ropa: 0x17141c, piel: 0xd2a688, pant: 0x141218 }, B: { ropa: 0x1f1d24, piel: 0xc08a6a, pant: 0x1b1920 }, V: { ropa: 0x8e2620, piel: 0xd5a584, pant: 0x8e2620 }, T: { ropa: 0x46523c, piel: 0xbb8361, pant: 0x33302c }, R: { ropa: 0x75684f, piel: 0xb88a6b, pant: 0x3d3830 }, K: { ropa: 0x24565a, piel: 0xcd9674, pant: 0x26262c, corta: 1 } };
/* tubo de secciones ovaladas: [x, y, z, ancho, fondo] */
let LADOS = 12; function torno(F, S, col, tipo = 8, N = LADOS) {
  const P = (s, a) => [s[0] + Math.cos(a) * s[3], s[1], s[2] + Math.sin(a) * s[4]], n = (i, a) => { const A = S[Math.max(0, i - 1)], B = S[Math.min(S.length - 1, i + 1)], dy = B[1] - A[1] || 1e-3, k = -(B[3] - A[3]) / dy, x = Math.cos(a) / S[i][3], z = Math.sin(a) / S[i][4], l = Math.hypot(x, z) || 1, m = Math.hypot(1, k); return [x / l / m, k / m, z / l / m]; };
  for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < N; j++) { const a = j / N * 6.28319, b = (j + 1) / N * 6.28319; F.pano(P(S[i], b), P(S[i], a), P(S[i + 1], a), P(S[i + 1], b), Array.isArray(col) ? col[i] : col, tipo, [n(i, b), n(i, a), n(i + 1, a), n(i + 1, b)]); }
}
/* una cabeza sin nombre: cráneo, quijada, nariz, cejas, orejas y el pelo como volumen */
function cabeza(F, piel, pelo, estilo) {
  const y = 0.79; torno(F, [[0, y - 0.13, 0.03, 0.035, 0.03], [0, y - 0.115, 0.032, 0.052, 0.056], [0, y - 0.07, 0.018, 0.07, 0.088], [0, y - 0.01, 0.006, 0.08, 0.1], [0, y + 0.045, 0, 0.082, 0.104], [0, y + 0.09, -0.005, 0.07, 0.092], [0, y + 0.118, -0.008, 0.042, 0.056], [0, y + 0.127, -0.008, 0.004, 0.005]], piel);
  F.tronco(0, y - 0.035, 0.108, 0.034, 0.03, 0.016, 0.014, 0.05, piel, 8, 0, 0, -0.008); F.caja(0, y - 0.066, 0.103, 0.05, 0.012, 0.012, 0x7a3f34, 8); for (const s of [-1, 1]) { F.bola(s * 0.082, y - 0.005, 0, 0.022, piel, 1.3, 8); F.bola(s * 0.032, y + 0.018, 0.094, 0.0125, 0xe9e2d8, 0.6, 8); F.bola(s * 0.032, y + 0.018, 0.1, 0.0075, 0x1a1210, 0.9, 8); F.caja(s * 0.033, y + 0.036, 0.1, 0.036, 0.008, 0.012, pelo, 8); }
  if (estilo === 3) { torno(F, [[0, y + 0.05, -0.004, 0.09, 0.112], [0, y + 0.1, -0.01, 0.08, 0.1], [0, y + 0.14, -0.012, 0.045, 0.06], [0, y + 0.145, -0.012, 0.004, 0.005]], pelo); F.caja(0, y + 0.05, 0.13, 0.13, 0.012, 0.09, pelo, 8); return; }
  const b = estilo === 1 ? -0.2 : estilo === 2 ? -0.02 : -0.07; torno(F, [[0, y + b, -0.05, 0.07, 0.066], [0, y + 0.0, -0.034, 0.088, 0.084], [0, y + 0.06, -0.02, 0.092, 0.1], [0, y + 0.105, -0.012, 0.078, 0.1], [0, y + 0.138, -0.012, 0.046, 0.062], [0, y + 0.147, -0.012, 0.004, 0.005]], pelo);
}
/* el busto que salió del taller, ya como geometría del juego; con `ropa` trae los hombros */
const lista = {}; export function busto(id, ropa = false) {
  const k = id + ropa; if (lista[k]) return lista[k]; const [nv, nt, nc, b64] = BUSTOS[id], s = atob(b64), B = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) B[i] = s.charCodeAt(i); const D = new DataView(B.buffer), P = new Float32Array(nv * 3), C = new Float32Array(nv * 3), t0 = nv * 6 + nv * 3 + (nv * 9 % 2), e = ropa ? 0.001 * 0.06 : 0.001 * 0.012, L = (ropa ? nt : nc) * 3, X = new Uint16Array(L);
  for (let i = 0; i < nv; i++) { P[i * 3] = -D.getInt16(i * 6, true) * e; P[i * 3 + 1] = D.getInt16(i * 6 + 4, true) * e; P[i * 3 + 2] = D.getInt16(i * 6 + 2, true) * e; for (let j = 0; j < 3; j++) C[i * 3 + j] = B[nv * 6 + i * 3 + j] / 255; } for (let i = 0; i < L; i++) X[i] = D.getUint16(t0 + i * 2, true);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('tipo', new T.BufferAttribute(new Float32Array(nv).fill(8), 1)); g.setIndex(new T.BufferAttribute(X, 1)); g.computeVertexNormals(); return lista[k] = g;
}
/* o: { id } para un personaje; { piel, ropa, pant, pelo, estilo } para alguien de la calle */
export function crearPersona(o = {}) {
  LADOS = o.lejos ? 7 : 14;
  const g = new T.Group(), cu = new T.Group(), R = ROPA[o.id] || {}, piel = o.piel ?? R.piel ?? PIELES[1], ropa = o.ropa ?? R.ropa ?? 0x2f5f7f, pant = o.pant ?? R.pant ?? 0x2f3440, pelo = o.pelo ?? 0x2a1f24, corta = o.corta ?? R.corta, pieza = (fn, x, y, z, marca = 0, de = cu) => { const F = new Forma(); fn(F); const m = F.malla(); m.position.set(x, y, z); m.userData.marca = marca; de.add(m); return m; }; g.add(cu); let cab = null;
  const T0 = pieza(F => {
    torno(F, [[0, 0, 0, 0.15, 0.105], [0, 0.1, 0, 0.158, 0.112], [0, 0.22, 0.004, 0.15, 0.108], [0, 0.38, 0.01, 0.178, 0.124], [0, 0.5, 0, 0.196, 0.114], [0, 0.565, -0.008, 0.165, 0.09], [0, 0.61, -0.012, 0.08, 0.066], [0, 0.62, -0.01, 0.058, 0.055]], ropa, 8, LADOS + 2); torno(F, [[0, 0.56, -0.01, 0.056, 0.054], [0, 0.7, 0.004, 0.05, 0.052]], piel); torno(F, [[0, 0.0, 0, 0.154, 0.11], [0, 0.035, 0, 0.16, 0.114]], 0x1a181c); torno(F, [[0, -0.1, 0, 0.1, 0.085], [0, -0.065, 0, 0.156, 0.11], [0, -0.02, 0, 0.166, 0.114], [0, 0.008, 0, 0.157, 0.111]], pant); if (o.chaqueta) F.caja(0, 0.1, 0.112, 0.1, 0.44, 0.02, o.chaqueta, 8); if (!o.id) cabeza(F, piel, pelo, o.estilo ?? 0);
  }, 0, 0.84, 0); if (o.id) { const m = new T.Mesh(busto(o.id), MAT.doble); m.position.set(0, 0.775, 0.012); T0.add(m); cab = m; }
  /* cada pierna son muslo, canilla y pie, y cada brazo, brazo y antebrazo: se doblan donde dobla la gente */
  const mp = o.baila ? 0.18 : 0.1, mb = o.baila ? 0.38 : 0.3, r_ = [], q = [], e = [];
  const pierna = s => {
    const m = pieza(F => torno(F, [[0, -0.47, 0.002, 0.03, 0.034], [0, -0.445, 0.004, 0.058, 0.064], [0, -0.38, 0.006, 0.067, 0.074], [0, -0.12, 0, 0.081, 0.09], [0, -0.04, 0, 0.082, 0.096], [0, 0.0, 0, 0.066, 0.08]], pant), s * 0.088, 0.86, 0, mp);
    const c = pieza(F => torno(F, [[0, -0.375, 0, 0.05, 0.056], [0, -0.28, -0.002, 0.054, 0.062], [0, -0.14, -0.008, 0.062, 0.071], [0, -0.02, 0, 0.062, 0.069], [0, 0.03, 0.002, 0.056, 0.062], [0, 0.05, 0.002, 0.03, 0.034]], pant), 0, -0.42, 0, mp, m); r_.push(c);
    q.push(pieza(F => torno(F, [[0, -0.065, 0.045, 0.05, 0.125], [0, -0.03, 0.045, 0.054, 0.13], [0, 0.005, 0.02, 0.05, 0.09], [0, 0.045, 0, 0.045, 0.052]], 0x201d20), 0, -0.37, 0, mp, c)); return m;
  };
  const brazo = s => {
    const m = pieza(F => torno(F, [[s * 0.016, -0.312, 0.006, 0.02, 0.022], [s * 0.016, -0.29, 0.006, 0.04, 0.044], [s * 0.012, -0.17, 0, 0.05, 0.055], [0, -0.05, 0, 0.058, 0.063], [0, 0.015, 0, 0.055, 0.06], [0, 0.045, 0, 0.036, 0.042], [0, 0.056, 0, 0.012, 0.014]], corta ? [piel, piel, ropa, ropa, ropa, ropa] : ropa), s * 0.192, 1.36, 0, mb);
    e.push(pieza(F => { torno(F, [[0, -0.22, 0.004, 0.031, 0.034], [0, -0.09, 0, 0.041, 0.045], [0, 0.008, 0, 0.041, 0.045], [0, 0.03, 0, 0.02, 0.022]], corta ? piel : ropa); torno(F, [[s * -0.004, -0.385, 0.014, 0.014, 0.022], [s * -0.004, -0.34, 0.014, 0.026, 0.044], [s * -0.002, -0.27, 0.01, 0.024, 0.042], [0, -0.21, 0.004, 0.025, 0.028]], piel); F.bola(s * -0.022, -0.29, 0.042, 0.017, piel, 1.7, 8, 8, 6); }, s * 0.016, -0.28, 0.006, mb, m)); return m;
  };
  g.userData = { p: [pierna(-1), pierna(1)], b: [brazo(-1), brazo(1)], r_, q, e, c: cu, cab, t: T0, f: 0, id: o.id, k: o.fase ?? (o.id ? o.id.charCodeAt(0) * 1.7 % 6 : 0) }; return g;
}
