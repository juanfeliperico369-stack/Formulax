/* Punto de Fuga · juego/comun.js — lo que comparten las tres formas de jugar: cámaras, polvo, huellas y el carro de quien juega. */
import { T, Forma, MAT, U } from '../mundo/arte.js';
import { crearAuto, animarAuto } from '../mundo/autos.js';
import { Dibujos, FILAS } from '../mundo/dibujo.js';
import { P } from '../nucleo/guardado.js';
import { COSA, DE, PRIMERO, ficha } from './catalogo.js';
import { conTuneo } from './banco.js';
import { lim, mez, amort, dif, hex, suave } from '../nucleo/util.js';

export const VISTAS = ['tercera', 'cenital', 'panoramica', 'cabina'];
/* lo tuneado viaja con el diseño si el carro es propio; si es del catálogo, se guarda por carro */
export const tuneoDe = v => (v.mio ? v.tuneo : P.tuneo[v.id]) || null;
export function pielPropia(v, q = 'e') { const p = P.puesto, d = k => p[k] && COSA[p[k]]?.dato; if (v.mio) return { ...v.piel, kit: v.tuneo, ropa: q === 'd' ? 0xe98a3c : d('ropa'), equis: true }; return { kit: tuneoDe(v), c1: q === 'd' && !p.color ? v.color : d('color') ?? v.color, c2: d('segundo'), c3: 0xf4c534, pinta: p.pinta ? p.pinta.slice(6) : v.pinta || 'lisa', aro: p.aro?.slice(4), ropa: q === 'd' ? 0xe98a3c : d('ropa'), equis: true }; }
export const vehiculoDe = q => DE[q.vh] || DE[P.puesto.clase[q.c]] || DE[PRIMERO[q.c] || 'coqui'];
export const fichaDe = (v, q) => { const f = ficha(v, q?.mejoras ? q.mejoras : q?.semana ? {} : P.mejoras[v.id]); return q?.semana ? f : conTuneo(f, v, tuneoDe(v)); }; /* en el encargo de la semana todos corren sin mejoras */
export const colorTiza = () => COSA[P.puesto.tiza]?.dato ?? 0xfffdf2;

export class Efectos {
  constructor(g) {
    this.d = new Dibujos(g);
    this.n = 260; const h = this.h = new T.BufferGeometry(), nv = this.n * 6; for (const [k, s, v] of [['position', 3], ['normal', 3], ['color', 3], ['tipo', 1]]) h.setAttribute(k, new T.BufferAttribute(new Float32Array(nv * s).fill(k === 'tipo' ? 9 : 0), s)); for (let i = 0; i < nv; i++) h.attributes.normal.array[i * 3 + 1] = 1; const mh = new T.Mesh(h, MAT.calco); mh.frustumCulled = false; mh.layers.set(1); g.add(mh); this.k = 0; this.ult = [null, null];
  }
  /* `que`: humo (también polvo y tiza), agua o estela. Todo es dibujo: nada de esto toca la simulación */
  polvo(x, y, z, col, s = 1, sube = 1.2, que = 'humo', h = 0) { const R = Math.random, real = U.uReal.value > 0.5, n = (a, b) => a + R() * b; if (que === 'agua') this.d.pon({ x, y: y + s * 0.42, z, s: s * n(1.1, 0.8), d: n(0.42, 0.2), f: FILAS.agua, col, a: 0.85, vx: n(-0.8, 1.6), vy: sube * 0.4, vz: n(-0.8, 1.6), crece: 0.8, suelo: y - 0.3 }); else if (que === 'estela') this.d.pon({ x, y, z, s: s * 0.7, d: n(0.9, 0.5), f: FILAS.humo2, col, a: 0.4, estira: 1.5, dx: Math.sin(h), dz: Math.cos(h), suelo: y - 50, crece: 0.9 }); else this.d.pon({ x, y, z, s: s * n(0.75, 0.55), d: n(0.75, 0.55), f: R() < 0.5 ? FILAS.humo : FILAS.humo2, col, a: real ? 0.5 : 0.94, vx: n(-1, 2), vy: sube * n(0.5, 0.8), vz: n(-1, 2) }); }
  /* un golpe: el destello dibujado, seis dibujos y se acaba, y el polvo que levanta */
  golpe(x, y, z, f = 0.5) { if (P.aj.movimiento) this.d.pon({ x, y, z, s: 0.9 + f * 1.5, d: 0.34, f: FILAS.golpe, col: 0xffd9a0, a: 0.9, crece: 0.5, suelo: y - 9 }); for (let i = 0; i < 2 + f * 5; i++) this.polvo(x, y - 0.2, z, 0xb8b0a8, 0.8 + f, 1.4); }
  /* hojas que el carro levanta al pasar: suben, planean y se quedan en el suelo */
  hojas(c, dt, cols, alto) { const v = Math.abs(c.v); if (v < 11 || Math.random() > dt * v * 0.16) return; const s = Math.sin(c.h), k = Math.cos(c.h), l = (Math.random() - 0.5) * 7, x = c.x - s * 2 + k * l, z = c.z - k * 2 - s * l, y = alto ? alto(x, z) : c.y; this.d.pon({ x, y: y + 0.15, z, s: 0.17 + Math.random() * 0.09, d: 2.6 + Math.random(), f: FILAS.hoja, col: cols[Math.floor(Math.random() * cols.length)], vx: s * v * 0.3 + k * l * 0.5, vy: 2.2 + Math.random() * 1.6, vz: k * v * 0.3 - s * l * 0.5, cae: 4.2, freno: 1.1, gira: 3, suelo: y }); }
  huella(i, x, y, z, nx, nz, col) { const u = this.ult[i], w = 0.13; if (u && Math.hypot(u[0] - x, u[2] - z) < 3) { const p = this.h.attributes.position, c = this.h.attributes.color, b = this.k * 6, A = [u[0] - u[3] * w, u[1], u[2] - u[4] * w], B = [u[0] + u[3] * w, u[1], u[2] + u[4] * w], C = [x + nx * w, y, z + nz * w], D = [x - nx * w, y, z - nz * w], k = hex(col); [A, B, C, A, C, D].forEach((q, j) => { p.setXYZ(b + j, q[0], q[1] + 0.05, q[2]); c.setXYZ(b + j, ...k); }); p.needsUpdate = c.needsUpdate = true; this.k = (this.k + 1) % this.n; } this.ult[i] = [x, y, z, nx, nz]; }
  corta() { this.ult = [null, null]; }
  paso(dt, ojo) { this.d.paso(dt, ojo); }
}

/* cuatro vistas. Todas miran hacia adelante de quien maneja y ninguna atraviesa el piso */
export class Camara {
  constructor(vista) { this.v = vista; this.h = null; this.p = new T.Vector3(); this.m = new T.Vector3(); this.f = 60; this.t = 0; this.cerca = 1; this.listo = false; }
  mira(o, modo, dt, extra = {}) {
    const c = this.v.cam, ver = this.v.vertical, vk = lim(Math.abs(o.v) / (o.vmax || 50), 0, 1.15), calma = P.aj.movimiento ? 1 : 0; this.t += dt; if (this.h === null) this.h = o.h; const rumbo = o.h + (extra.angulo || 0) * 0.35; this.h += dif(rumbo, this.h) * (1 - Math.exp(-dt * (modo === 'cabina' ? 30 : modo === 'cenital' ? 3.2 : 5.2)));
    const s = Math.sin(this.h), k = Math.cos(this.h), P0 = new T.Vector3(), M = new T.Vector3(); let fov = 60, arriba = [0, 1, 0]; const ch = this.cerca;
    if (extra.presenta > 0) { const a = this.h + 2.5 + extra.presenta * 0.55, d = 8 + extra.presenta * 2; P0.set(o.x + Math.sin(a) * d, o.y + 1.6 + extra.presenta * 0.9, o.z + Math.cos(a) * d); M.set(o.x, o.y + 0.8, o.z); fov = 50; }
    else if (modo === 'cenital') { const al = ((ver ? 46 : 36) + vk * 16 * calma) * ch, ad = (ver ? 15 : 9) * (0.4 + vk); P0.set(o.x + s * (ad - al * 0.2), o.y + al, o.z + k * (ad - al * 0.2)); M.set(o.x + s * ad, o.y, o.z + k * ad); fov = 48; arriba = [s, 0, k]; }
    else if (modo === 'panoramica') { const d = (ver ? 40 : 30) * ch, ad = 6 * vk; P0.set(o.x - d * 0.72 + s * ad, o.y + d * 0.92, o.z - d * 0.72 + k * ad); M.set(o.x + s * ad, o.y, o.z + k * ad); fov = 42; }
    else if (modo === 'cabina') { P0.set(o.x + s * 0.1, o.y + (o.alto || 1.18), o.z + k * 0.1); M.set(o.x + s * 12, o.y + (o.alto || 1.18) - 0.35 + (o.cae || 0) * 12, o.z + k * 12); fov = 72 + vk * 10 * calma; }
    else if (modo === 'costado') { const g = (o.grande || 1) * (ver ? 1.55 : 1), l = o.lado || 1; P0.set(o.x + s * 5.4 * g + k * 4.2 * g * l, o.y + 1.15 * g, o.z + k * 5.4 * g - s * 4.2 * g * l); M.set(o.x - s * 0.6, o.y + 0.75 * g, o.z - k * 0.6); fov = 52; } /* solo en la repetición */
    else { const d = (6.4 + vk * 1.5 * calma) * (o.grande || 1) * ch, al = (2.5 + vk * 0.35) * (o.grande || 1) * (0.6 + 0.4 * ch); P0.set(o.x - s * d, o.y + al, o.z - k * d); M.set(o.x + s * 7, o.y + (ver ? 2.3 : 1.1), o.z + k * 7); fov = 60 + vk * 13 * calma; }
    if (ver) fov = Math.min(92, fov * (modo === 'tercera' || modo === 'cabina' ? 1.22 : 1.12)); const sq = this.listo && this.modo === modo && modo !== 'costado' && !extra.salta; const kp = modo === 'tercera' ? 26 : 14; if (sq) { this.p.lerp(P0, 1 - Math.exp(-dt * (extra.presenta > 0 ? 4 : kp))); this.m.lerp(M, 1 - Math.exp(-dt * 18)); } else { this.p.copy(P0); this.m.copy(M); this.listo = true; this.modo = modo; } this.f = amort(this.f, fov, 5, dt);
    if (extra.pisoY != null && this.p.y < extra.pisoY + 0.8) this.p.y = extra.pisoY + 0.8; c.position.copy(this.p); if (calma && extra.tiembla > 0.02) { const q = extra.tiembla * 0.35; c.position.x += Math.sin(this.t * 71) * q; c.position.y += Math.sin(this.t * 83) * q; }
    c.up.set(...arriba); c.lookAt(this.m); if (Math.abs(c.fov - this.f) > 0.02) { c.fov = this.f; c.updateProjectionMatrix(); } U.uFoco.value.set(o.x, o.y, o.z); U.uRumbo.value.set(Math.sin(o.h), Math.cos(o.h));
  }
}
/* el carro propio en la pantalla, con su balanceo suavizado */
export class Propio {
  constructor(g, v, q) { this.v = v; this.m = crearAuto(v, pielPropia(v, q)); g.add(this.m); this.l = 0; this.k = 0; }
  dibuja(c, dt, ef, col, inclina = 0, ladera = 0) { const g = this.m; g.position.set(c.x, c.y, c.z); g.rotation.set(0, 0, 0); g.rotation.order = 'YXZ'; g.rotation.y = c.h; g.rotation.x = -inclina; g.rotation.z = ladera; this.l = amort(this.l, lim(-c.ax * 0.0032, -0.09, 0.09), 8, dt); this.k = amort(this.k, lim(-c.ay * 0.0022, -0.05, 0.05), 8, dt); animarAuto(g, { v: c.v, dir: c.dir, ladeo: this.l, cabeceo: this.k }, dt);
    if (ef) { const des = Math.abs(c.lat) > 2.6 && Math.abs(c.v) > 6, s = Math.sin(c.h), k = Math.cos(c.h); if (des || c.frena) { for (const [i, l] of [[0, -0.75], [1, 0.75]]) { const x = c.x - s * 1.35 + k * l, z = c.z - k * 1.35 - s * l; ef.huella(i, x, c.y, z, k, -s, 0x2a2436); if (des && Math.random() < dt * 34) ef.polvo(x, c.y + 0.25, z, col ?? 0xf3ead6, 1.6); } } else ef.corta(); if (c.turbo > 0 && Math.random() < dt * 60) ef.polvo(c.x - s * 2.4 + (Math.random() - 0.5), c.y + 0.45, c.z - k * 2.4, colorTiza(), 0.36, 0.5); } }
}
export const nota = (v, c) => { for (let i = 0; i < c.length; i++) if (v >= c[i]) return 4 - i; return 0; };
