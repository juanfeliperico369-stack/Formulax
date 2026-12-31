/* Punto de Fuga · juego/rutas.js — las carreras del mapa abierto: por carretera, sobre la sal, por mar, en el lago y en el aire. Se
   corren sin pantalla de carga, en el mismo mundo: puertas en orden, cuatro rivales y al final se sigue andando. */
import { T, Forma, MAT } from '../mundo/arte.js';
import { crearAuto, animarAuto } from '../mundo/autos.js';
import { AERO, LAGO, SAL, agua, curva, en, geografia } from '../mundo/isla.js';
import { deClase } from './catalogo.js';
import { apunta } from './fisica.js';
import { colorTiza } from './comun.js';
import { trazado, muros, encierra, ancho } from './circuito.js';
import { P } from '../nucleo/guardado.js';
import { azar, lim, mez, dif } from '../nucleo/util.js';

const elipse = (o, a, b, n, f = () => 1) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return [o.x + Math.cos(t) * a * f(t), o.z + Math.sin(t) * b * f(t)]; });
/* lugar: dónde se inscribe; de/a: tramo de la carretera (0 puerta oeste, 1 el festival, 2 puerta sur); L: circuito propio */
export const RUTAS = {
  centro: { modo: 'auto', lugar: 'circuito', calle: 1, vueltas: 3, paso: 120, premio: 700 },
  avenidas: { modo: 'auto', lugar: 'circuito', calle: 1, vueltas: 2, paso: 170, premio: 900 },
  esquinas: { modo: 'auto', lugar: 'circuito', calle: 1, vueltas: 2, paso: 120, premio: 1000 },
  pareja: { modo: 'auto', lugar: 'circuito', calle: 1, vueltas: 2, paso: 120, premio: 1000, pareja: 1 },
  costa: { modo: 'auto', lugar: 'peaje', de: 0, a: 1, paso: 190, premio: 900 },
  sierra: { modo: 'auto', lugar: 'festival', de: 1, a: 2, paso: 170, premio: 900 },
  sal: { modo: 'auto', lugar: 'festival', L: elipse(SAL, 440, 325, 14, t => 1 + 0.13 * Math.sin(t * 3 + 1)), vueltas: 2, paso: 150, premio: 700 },
  cuarto: { modo: 'auto', clase: 'arrancon', lugar: 'festival', premio: 1100 },
  bahia: { modo: 'lancha', lugar: 'muelle', L: [[345, 735], [700, 800], [1100, 880], [1480, 850], [1700, 960], [1250, 1070], [650, 1010], [120, 970], [-120, 830], [90, 735]], vueltas: 1, paso: 130, premio: 700 },
  laguna: { modo: 'lancha', lugar: 'laguna', L: elipse(LAGO, 225, 145, 10, t => 1 + 0.12 * Math.cos(t * 2 + 0.6)), vueltas: 3, paso: 110, premio: 600 },
  cordillera: { modo: 'avion', lugar: 'aeropuerto', L: [[1700, 340], [2300, 60], [2700, -480], [2480, -1080], [1950, -1300], [1400, -1000], [900, -900], [660, -350], [980, 180]], vueltas: 1, paso: 260, premio: 900 },
  cabos: { modo: 'avion', lugar: 'aeropuerto', L: [[1800, 460], [2500, 690], [3400, 690], [4150, 350], [4460, -400], [4350, -1150], [3800, -1650], [3250, -1680], [2650, -1350], [2150, -850], [1750, -150], [1500, 260]], vueltas: 1, paso: 300, premio: 1000 },
};
const hechas = {}, FEST = () => geografia().cerca(3320, -1330).s;
/* cada ciudad guarda su propia marca en los circuitos de calle */
export const marcaDe = (id, m) => 'r.' + id + (RUTAS[id].calle ? '.' + m : '');
function camino(id, ciu) {
  const q = RUTAS[id]; if (q.calle) { const p = trazado(id, ciu); return { p, s0: 0, s1: p.largo * q.vueltas }; } if (hechas[id]) return hechas[id]; const G = geografia(); if (!q.L) { const L = G.via.largo, s = [70, FEST(), L - 60]; return hechas[id] = { p: G.via, s0: s[q.de], s1: s[q.a] }; } const p = curva(q.L, 8, true); for (let i = 0; i <= p.M; i++) p.Y[i] = q.modo === 'lancha' ? agua(p.X[i], p.Z[i]) : q.modo === 'avion' ? Math.max(G.suelo(p.X[i], p.Z[i]), 0) + 46 : G.alto(p.X[i], p.Z[i]); if (q.modo === 'avion') for (let v = 0; v < 4; v++) { const Y = p.Y.slice(); for (let i = 0; i <= p.M; i++) { let s = 0; for (let k = -12; k <= 12; k++) s += Y[(i + k + p.M) % p.M]; p.Y[i] = s / 25; } }
  return hechas[id] = { p, s0: 0, s1: p.largo * q.vueltas };
}
let PUERTA = null; const puerta = modo => { const k = modo + colorTiza(); if ((PUERTA ||= {})[k]) return PUERTA[k]; const F = new Forma(), c = colorTiza(); if (modo === 'avion') for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, b = (i + 0.74) / 24 * 6.283, Q = (t, r, z) => [Math.cos(t) * r, Math.sin(t) * r, z]; for (const z of [-0.4, 0.4]) F.quad(Q(a, 13, z), Q(b, 13, z), Q(b, 11.6, z), Q(a, 11.6, z), c, 11); } else if (modo === 'lancha') for (const s of [-1, 1]) { F.cilindro(s * 13, -0.6, 0, 1.3, 1.5, 0xe0423a, 12, 1.1); F.cilindro(s * 13, 0.9, 0, 1.1, 2.6, 0xf6f3ea, 12, 0.35); F.bola(s * 13, 3.9, 0, 0.55, c, 1, 11); } else { for (const s of [-1, 1]) { F.caja(s * 9.6, -0.4, 0, 0.5, 7.6, 0.5, 0x23282c); F.caja(s * 9.6, 0.4, 0.3, 0.2, 6.4, 0.1, c, 11); F.caja(s * 9.6, 0.4, -0.3, 0.2, 6.4, 0.1, c, 11); } F.caja(0, 6.6, 0, 19.7, 1.1, 0.5, 0x23282c); for (const z of [-0.3, 0.3]) for (let k = 0; k < 11; k++) F.quad([-8.6 + k * 1.6, 6.8, z], [-7.9 + k * 1.6, 6.8, z], [-7.3 + k * 1.6, 7.5, z], [-8 + k * 1.6, 7.5, z], c, 11); } const g = F.geo(); g.fija = true; return PUERTA[k] = g; };

export class Ruta {
  static modo(id) { return RUTAS[id].modo; }
  constructor(j, id) {
    const q = this.q = RUTAS[id], K = camino(id, j.ciu), r = azar(id + P.aj.dif), c = j.c; this.id = id; this.j = j; this.p = K.p; this.s0 = K.s0; this.s1 = K.s1; this.modo = q.modo; this.t = 0; this.cuenta = 3.2; this.fin = false; this.G = []; const n = Math.round((K.s1 - K.s0) / q.paso); for (let i = 1; i <= n; i++) { const s = K.s0 + (K.s1 - K.s0) * i / n; this.G.push({ ...en(this.p, s), s }); } this.g = 0; this.prog = K.s0; this.puesto = 5; this.ancho = { auto: q.L ? 26 : q.calle ? 14 : 19, lancha: 21, avion: 34 }[q.modo];
    const pon = (s, l) => { const o = en(this.p, s); return { x: o.x + o.tz * l, z: o.z - o.tx * l, y: o.y, h: Math.atan2(o.tx, o.tz) }; }, sep = { auto: 3, lancha: 6, avion: 13 }[q.modo], o = pon(K.s0 + 2, -sep); Object.assign(c, { x: o.x, z: o.z, y: o.y, h: o.h, vx: 0, vz: 0, v: q.modo === 'avion' ? j.f.vmax * 0.75 : 0, lat: 0, dir: 0, derrape: 0, vy: 0 });
    const V = q.modo === 'auto' ? deClase(j.v.clase === 'moto' ? 'moto' : 'calle').filter(v => !v.mio && v.id !== j.v.id) : deClase(q.modo).filter(v => !v.mio), col = [0xe0524a, 0x4f8fb0, 0x5fa06a, 0xb58ae0]; this.R = (q.pareja ? col.slice(0, 1) : col).map((k, i) => { const v = V[(i + (id.length * 3)) % V.length], m = crearAuto({ ...v, color: k }, { dos: 40, c1: k, c2: 0xf3ead6, pinta: ['banda', 'cola', 'llamas', 'banda'][i] }); if (q.modo !== 'auto') m.userData.sombra.visible = false; j.escena.add(m); const l = (i % 2 ? -1 : 1) * sep; return { m, n: v.nombre, s: K.s0 + 2 + (1.5 - i) * { auto: 7, lancha: 11, avion: 18 }[q.modo], l, l0: l * r.entre(0.5, 1.15), v: 0, k: [0.88, 0.97, 1.03][P.aj.dif] * (1.03 - i * 0.026) * r.entre(0.99, 1.01), f: r() * 6, col: k, x: 0, z: 0, y: 0, h: 0 }; });
    const g = puerta(q.modo); this.M = [0, 1, 2].map(i => { const m = new T.Mesh(g, MAT.doble); m.scale.setScalar(i ? 0.94 : 1); j.escena.add(m); return m; }); if (q.calle) { this.muro = muros(this.p); j.escena.add(this.muro); this.i = 0; j.ciu.cerrada = true; } this.coloca(0);
  }
  /* la siguiente puerta: a ella apuntan la flecha, el piloto de un dedo y la altura de la avioneta */
  get meta() { return this.G[Math.min(this.g, this.G.length - 1)]; }
  coloca(dt) {
    const q = this.q, f = this.j.f, vivo = this.cuenta <= 0; for (const r of this.R) { const o = en(this.p, r.s), a = en(this.p, r.s + 14 + r.v * 0.7), k = Math.max(Math.abs(o.k), Math.abs(a.k), 1e-5), tope = Math.min(f.vmax * r.k * (1 + lim((this.prog - r.s) / 700, -0.08, 0.1)), Math.sqrt((q.modo === 'avion' ? 60 : f.agarre * 0.86) / k) * (0.9 + r.k * 0.1)); if (vivo && dt) { r.v += lim(tope - r.v, -f.fre * 0.7 * dt, f.ace * 0.85 * lim(1.25 - r.v / (f.vmax * 1.15), 0.12, 1) * dt); r.s += r.v * dt; if (r.s >= this.s1 && !r.t) r.t = this.t; }
      let lq = r.l0 * (1 + 0.25 * Math.sin(r.s * 0.011 + r.f)); for (const e of [...this.R, { s: this.prog, l: this.lado || 0, yo: 1 }]) if (e !== r) { const d = e.s - r.s; if (d > 0 && d < 16 && Math.abs(e.l - r.l) < 2.4) lq = e.l + (r.l >= e.l ? 1 : -1) * 3.4; } const mx = q.modo === 'auto' && !q.L ? 5.4 : 12, a_ = q.calle ? 1.5 - ancho(this.p, r.s + r.v * 0.25, -1) : -mx, b_ = q.calle ? ancho(this.p, r.s + r.v * 0.25, 1) - 1.5 : mx; if (dt) r.l += lim(lim(lq, a_, b_) - r.l, -3.2 * dt, 3.2 * dt); if (q.calle) r.l = lim(r.l, 1.2 - ancho(this.p, r.s, -1), ancho(this.p, r.s, 1) - 1.2);
      const h = Math.atan2(o.tx, o.tz), fa = lim(1 - (r.s - this.s1) / 60, 0, 1); r.dir = lim(dif(Math.atan2(a.tx, a.tz), h) * 2.4, -1, 1); r.x = o.x + o.tz * r.l; r.z = o.z - o.tx * r.l; r.h = h; r.y = q.modo === 'auto' ? (q.L ? this.j.alto(r.x, r.z) : o.y) : o.y; if (r.s > this.s1 && dt) r.v = Math.max(q.modo === 'avion' ? 30 : 0, r.v - f.fre * 0.4 * dt * (1 - fa * 0.5)); r.lejos = r.s > this.s1 + 160; }
  }
  paso(dt) {
    if (this.fin) return;
    const j = this.j, c = j.c; if (this.cuenta > 0) { const a = Math.ceil(this.cuenta); this.cuenta -= dt; const b = Math.ceil(this.cuenta); if (a !== b) j.avisa(b <= 0 ? 'ya' : 'cuenta', b); } else this.t += dt; const g = this.meta, dx = c.x - g.x, dz = c.z - g.z, al = dx * g.tx + dz * g.tz; this.lado = lim(dx * g.tz - dz * g.tx, -20, 20); this.falta = Math.hypot(dx, dz); this.prog = Math.min(g.s, g.s - Math.hypot(Math.min(0, al), Math.max(0, Math.abs(this.lado) - this.ancho))); if (this.muro) { const L = this.p.largo, b = this.i * this.p.paso; this.prog = Math.min(g.s, b + Math.round((this.prog - b) / L) * L); }
    if (al >= -2 && al < 45 && Math.abs(dx * g.tz - dz * g.tx) < this.ancho) { this.prog = g.s; this.g++; j.tiza = lim(j.tiza + 0.07, 0, 1); if (this.g >= this.G.length) return this.termina(); j.avisa('aro'); }
    this.coloca(dt); this.puesto = 1 + this.R.filter(r => r.t || r.s > this.prog).length;
    const R = { auto: 2.4, lancha: 3.4, avion: 6 }[this.modo]; for (const r of this.R) { const x = c.x - r.x, z = c.z - r.z, d = Math.hypot(x, z); if (d < R && d > 0.01 && Math.abs(c.y - r.y) < 4) { const nx = x / d, nz = z / d, h = R - d, rv = (Math.sin(r.h) * r.v - c.vx) * nx + (Math.cos(r.h) * r.v - c.vz) * nz; c.x += nx * h * 0.7; c.z += nz * h * 0.7; r.l -= lim((nx * Math.cos(r.h) - nz * Math.sin(r.h)) * h, -0.5, 0.5); if (rv > 0) { c.vx += nx * rv * 0.6; c.vz += nz * rv * 0.6; r.v *= 0.97; if (rv > 3) { j.avisa('toque', lim(rv / 16, 0.1, 1)); c.golpe = Math.max(c.golpe, 0.3); } } } }
  }
  /* en las calles cerradas el muro también cuenta */
  choca(c, rad) { if (!this.muro) return null; const e = encierra(this.p, this.i, c, rad); this.i = e.i; return e.n; }
  termina() { const k = marcaDe(this.id, this.j.q.m), puesto = 1 + this.R.filter(r => r.t).length, a = P.mejor[k], premio = Math.round(this.q.premio * [1, 0.55, 0.3, 0.1, 0.05][puesto - 1] * (a ? 0.6 : 1) / 10) * 10; this.puesto = puesto; const marca = !a || this.t < a; if (marca) P.mejor[k] = this.t; this.fin = true; const d = { id: this.id, puesto, premio, tiempo: this.t, marca, saca: puesto > 1 ? 0 : this.prog - Math.max(...this.R.map(r => r.s)), orden: this.R.map(r => [r, r.t || 1e6 - r.s]).sort((a, b) => a[1] - b[1]).map(a => a[0]) }; this.j.avisa('rutafin', d); if (!d.espera) this.j.deja(); }
  /* con un dedo: sigue la línea mirando adelante según la velocidad y afloja antes de cada curva */
  piloto(c) { if (this.muro) { /* entre muros: abre, toca adentro y vuelve a abrir */ const p = this.p, s = this.i * p.paso, v = Math.abs(c.v), m = s + 5 + v * 0.36, o = en(p, m), W = l => ancho(p, m, l) - 2; let k0 = 0, k1 = 0, tope = 1e9; for (let d = -8; d <= 72; d += 4) { const k = en(p, s + d).k; if (Math.abs(k) < 0.02) continue; if (!k1) { k1 = k; k0 = d; } tope = Math.min(tope, Math.sqrt(this.j.f.agarre * 0.94 / Math.abs(k) + 2 * 11 * Math.max(0, d - 5))); } const g = Math.sign(k1), aqui = Math.abs(en(p, m).k) > 0.02, l = !k1 ? 0 : aqui ? g * Math.min(1.6, W(g)) : k0 > 6 ? -g * Math.min(2.6, W(-g)) * lim((62 - k0) / 25, 0, 1) : 0, e = apunta(c, o.x + o.tz * l, o.z - o.tx * l); return { dir: e.dir, freno: c.v > tope ? 1 : 0 }; }
    const s = this.prog + 8 + Math.abs(c.v) * 0.55, o = en(this.p, Math.min(s, this.p.cerrada ? 1e9 : this.p.largo)), X = this.falta < 60 && this.prog < this.meta.s - 60 ? this.meta : o; let tope = 1e9; for (let d = 0; d < 90; d += 15) { const k = Math.abs(en(this.p, s + d).k); if (k > 1e-4) tope = Math.min(tope, Math.sqrt(this.j.f.agarre * 0.8 / k + 2 * 9 * d)); } return { dir: apunta(c, X.x, X.z).dir, freno: this.modo !== 'avion' && c.v > tope ? 1 : 0 }; }
  dibuja(dt) {
    const t = this.j.reloj; for (const r of this.R) { const m = r.m; m.visible = !r.lejos; const b = this.modo === 'lancha' ? Math.sin(t * 2.3 + r.f) * 0.1 : this.modo === 'avion' ? Math.sin(t + r.f) * 0.7 : 0; m.position.set(r.x, r.y + b, r.z); m.rotation.order = 'YXZ'; m.rotation.set(this.modo === 'lancha' ? -lim(r.v / 34, 0, 1) * 0.11 : 0, r.h, this.modo === 'avion' ? -r.dir * 0.7 : this.modo === 'lancha' ? r.dir * 0.2 : 0); if (this.modo === 'auto') animarAuto(m, { v: r.v, dir: r.dir }, dt); if (m.userData.helice) m.userData.helice.rotation.z += dt * 38; if (this.modo === 'lancha' && r.v > 6 && Math.random() < dt * 14) this.j.ef.polvo(r.x - Math.sin(r.h) * 3.6, r.y + 0.3, r.z - Math.cos(r.h) * 3.6, 0xf4fbfc, 1.4, 1.4, 'agua'); }
    this.M.forEach((m, i) => { const g = this.G[this.g + i]; m.visible = !!g; if (!g) return; m.position.set(g.x, this.modo === 'avion' && !i ? mez(g.y, this.j.c.y, lim(1 - this.falta / 70, 0, 1)) : this.modo === 'lancha' ? agua(g.x, g.z) + Math.sin(t * 1.4 + i) * 0.12 : g.y, g.z); m.rotation.y = Math.atan2(g.tx, g.tz); });
  }
  quita() { if (this.muro) { this.j.escena.remove(this.muro); this.muro.traverse(o => { o.geometry?.dispose(); o.dispose?.(); }); this.j.ciu.reabre(this.j.c); } for (const r of this.R) { this.j.escena.remove(r.m); r.m.traverse(o => o.geometry && !o.geometry.fija && o.geometry.dispose()); } for (const m of this.M) this.j.escena.remove(m); }
}
