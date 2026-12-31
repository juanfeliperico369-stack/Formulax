/* Punto de Fuga · juego/arrancada.js — los arrancones del festival: 400 metros derechos sobre la sal, de a dos. No se dirige: se
   sale con la luz verde y se cambia de marcha con el mismo botón cuando el motor canta. Tres rondas; quien pierde se va. */
import { T, Forma, MAT } from '../mundo/arte.js';
import { crearAuto, animarAuto } from '../mundo/autos.js';
import { SAL } from '../mundo/isla.js';
import { deClase } from './catalogo.js';
import { P } from '../nucleo/guardado.js';
import { azar, lim } from '../nucleo/util.js';

export const LARGO = 402, X0 = SAL.x - 430, Z0 = SAL.z - 335, CARRIL = 5.2, VERDE = [0.87, 0.985], RELACION = [0.27, 0.45, 0.63, 0.81, 1.02];
/* lo que empuja el motor según las vueltas: flojo abajo, lleno cerca del verde y nada al llegar al corte */
const empuje = u => u > 1.02 ? 0 : u > 0.985 ? 0.35 : 0.62 + 0.38 * lim(u / 0.86, 0, 1);
const nuevo = () => ({ s: 0, v: 0, g: 0, hueco: 0, bono: 0, sale: false, reac: null, t: null });
export const vueltas = (o, f) => o.v / (f.vmax * RELACION[o.g]);
function cambiar(o, f) { const u = vueltas(o, f); if (o.g > 3) return null; const c = u >= VERDE[0] && u <= VERDE[1] ? 'perfecto' : u > VERDE[1] ? 'tarde' : 'temprano'; o.g++; o.hueco = c === 'perfecto' ? 0.07 : 0.24; o.bono = c === 'perfecto' ? 0.7 : 0; return c; }
function avanza(o, f, dt) { if (!o.sale) return; if (o.t != null) { o.v = Math.max(0, o.v - f.fre * 1.15 * dt); o.s += o.v * dt; return; } o.hueco -= dt; o.bono -= dt; const u = Math.max(0.3, vueltas(o, f)), a = o.hueco > 0 ? 0 : f.ace * 1.25 * empuje(u) * [1.15, 1.05, 0.95, 0.85, 0.75][o.g] * (o.bono > 0 ? 1.12 : 1); o.v += (a - 0.0009 * o.v * o.v * (f.ace / 38)) * dt; o.s += o.v * dt; }

export class Arrancada {
  constructor(j, id, q) {
    this.j = j; this.id = id; this.q = q; this.p = null; this.arranca = true; this.modo = 'auto'; this.r = azar(id + P.aj.dif + (P.cuenta.ganadas || 0)); this.R = []; this.g = new T.Group(); const F = new Forma(), y = this.y = j.alto(X0, Z0) + 0.03, X = u => X0 + u;
    F.quad([X(-30), y, Z0 + 11], [X(LARGO + 330), y, Z0 + 11], [X(LARGO + 330), y, Z0 - 11], [X(-30), y, Z0 - 11], 0x2b2c31); for (const z of [-10.4, 0, 10.4]) F.quad([X(-30), y + 0.02, Z0 + z + 0.16], [X(LARGO + 330), y + 0.02, Z0 + z + 0.16], [X(LARGO + 330), y + 0.02, Z0 + z - 0.16], [X(-30), y + 0.02, Z0 + z - 0.16], z ? 0xf3ead6 : 0xf4c534);
    for (let k = 0; k < 20; k++) for (const f of [0, 1]) if ((k + f) % 2) F.quad([X(LARGO + f * 1.1), y + 0.025, Z0 - 9.3 + k], [X(LARGO + 1.1 + f * 1.1), y + 0.025, Z0 - 9.3 + k], [X(LARGO + 1.1 + f * 1.1), y + 0.025, Z0 - 10.3 + k], [X(LARGO + f * 1.1), y + 0.025, Z0 - 10.3 + k], 0xfffdf2, 9); F.quad([X(0), y + 0.025, Z0 + 10], [X(0.5), y + 0.025, Z0 + 10], [X(0.5), y + 0.025, Z0 - 10], [X(0), y + 0.025, Z0 - 10], 0xfffdf2);
    for (let u = 0; u <= LARGO; u += 67) for (const s of [-1, 1]) { F.cilindro(X(u), y, Z0 + s * 12.6, 0.12, 6, 0x3a3f44, 6); F.caja(X(u), y + 6, Z0 + s * 12.2, 0.5, 0.3, 1.4, 0xffe0a0, 11); F.caja(X(u + 33), y, Z0 + s * 12.8, 60, 0.9, 0.4, u % 2 ? 0xe0524a : 0xf3ead6); } for (const s of [-1, 1]) F.caja(X(LARGO), y, Z0 + s * 12.4, 0.6, 8, 0.6, 0x23282c); F.caja(X(LARGO), y + 7.4, Z0, 0.6, 1.6, 25, 0x23282c);
    F.caja(X(9), y, Z0, 0.3, 3.6, 0.3, 0x15171a); F.caja(X(9), y + 1.2, Z0, 0.3, 2.6, 1.3, 0x15171a); this.g.add(F.malla(MAT.doble)); this.luz = [0, 1, 2, 3].map(i => { const L = new Forma(); for (const s of [-1, 1]) L.bola(X(8.8), y + 3.4 - i * 0.6, Z0 + s * 0.36, 0.2, i < 3 ? 0xffb02a : 0x39ff6a, 1, 11); const m = L.malla(MAT.doble); m.visible = false; this.g.add(m); return m; }); j.escena.add(this.g); this.ronda = 0; this.fila();
  }
  get meta() { return { x: X0 + LARGO, z: Z0, y: this.y, s: LARGO }; }
  get prog() { return this.yo.s; }
  get s1() { return LARGO; }
  get rev() { return lim(vueltas(this.yo, this.j.f), 0, 1); }
  get marcha() { return this.yo.g + 1; }
  /* qué toca hacer ahora: salir, cambiar o nada */
  get pide() { return this.cuenta <= 0 && !this.yo.sale ? 'd_sal' : this.yo.sale && this.yo.t == null && this.yo.g < 4 && this.rev >= VERDE[0] ? 'd_cambia' : null; }
  fila() {
    const j = this.j, c = j.c, r = this.r, V = deClase('arrancon').filter(v => !v.mio && v.id !== j.v.id), v = V[this.ronda % V.length], col = [0x4f8fb0, 0x5fa06a, 0x23283a][this.ronda]; for (const x of this.R) this.quitaAuto(x); this.yo = nuevo(); this.cuenta = 3.6; this.espera = 0; this.toca = false; this.castigo = 0; this.t = 0; this.fin = false; this.puesto = 1; this.pulso = r.entre(0.14, 0.24);
    const m = crearAuto({ ...v, color: col }, { c1: col, c2: 0xf3ead6, pinta: ['banda', 'cola', 'llamas'][this.ronda] }), k = [0.86, 0.945, 1.0][this.ronda] * [0.94, 1, 1.035][P.aj.dif]; this.g.add(m); this.R = [{ ...nuevo(), m, k, f: { ...j.f, vmax: j.f.vmax * (0.5 + k / 2), ace: j.f.ace * k }, reac: r.entre(0.16, 0.3) - this.ronda * 0.03, punto: r.entre(0.82, 0.95), col, x: X0, z: Z0 - CARRIL }]; Object.assign(c, { x: X0, z: Z0 + CARRIL, y: this.y, h: Math.PI / 2, v: 0, vx: 0, vz: 0, lat: 0, dir: 0, angulo: 0, vy: 0 }); Object.assign(j.previo, { x: c.x, y: c.y, z: c.z, h: c.h }); j.tiza = 1; j.avisa('ronda', this.ronda + 1);
  }
  piloto() { return { dir: 0, freno: 0 }; }
  paso(dt) {
    const j = this.j, c = j.c, y = this.yo, r = this.R[0], toca = this.toca; this.toca = false; if (this.cuenta > 0) { const a = Math.ceil(this.cuenta); this.cuenta -= dt; const b = Math.ceil(this.cuenta); if (toca && this.cuenta < 1.5 && !this.castigo) { this.castigo = 0.45; j.avisa('cambio', 'falso'); } if (a !== b) j.avisa(b <= 0 ? 'ya' : 'cuenta', b); } else this.t += dt;
    if (this.cuenta <= 0) {
      const solo = P.aj.unDedo; if (!y.sale) { if (this.t >= this.castigo && (this.castigo || toca || (solo && this.t >= this.pulso) || this.t > 0.9)) { y.sale = true; y.reac = this.t; if (!this.castigo) j.avisa('cambio', this.t < 0.32 ? 'perfecto' : 'salio'); } } else if (y.t == null && y.g < 4 && (toca || (solo && vueltas(y, j.f) >= 0.74 + this.pulso * 0.7))) j.avisa('cambio', cambiar(y, j.f));
      if (!r.sale && this.t >= r.reac) r.sale = true; if (r.sale && r.t == null && r.g < 4 && vueltas(r, r.f) >= r.punto) cambiar(r, r.f);
    }
    for (const [o, f] of [[y, j.f], [r, r.f]]) { const a = o.s; avanza(o, f, dt); if (o.t == null && o.s >= LARGO) o.t = this.t - dt * (o.s - LARGO) / Math.max(1e-6, o.s - a); }
    this.puesto = y.t != null && r.t != null ? (y.t <= r.t ? 1 : 2) : y.t != null ? 1 : r.t != null ? 2 : y.s >= r.s ? 1 : 2; c.x = X0 + y.s; c.z = Z0 + CARRIL; c.y = this.y; c.v = y.v; c.vx = y.v; c.vz = 0; c.h = Math.PI / 2; c.ay = 0; c.ax = y.sale && y.t == null ? j.f.ace * 0.8 : y.v > 1 ? -12 : 0; c.turbo = y.bono > 0 ? 0.05 : 0; r.x = X0 + r.s;
    if (y.t != null) { this.espera += dt; if (this.espera > 2.4) { if (this.puesto === 1 && this.ronda < 2) { this.mejor = Math.min(this.mejor ?? 99, y.t); this.ronda++; this.fila(); } else this.termina(); } }
  }
  termina() { const k = 'r.' + this.id, puesto = this.puesto === 1 ? 1 : [5, 3, 2][this.ronda], t = Math.min(this.mejor ?? 99, this.yo.t), a = P.mejor[k], premio = Math.round(this.q.premio * { 1: 1, 2: 0.55, 3: 0.3, 5: 0.05 }[puesto] * (a ? 0.6 : 1) / 10) * 10, marca = !a || t < a; if (marca) P.mejor[k] = t; this.fin = true; this.j.avisa('rutafin', { id: this.id, puesto, premio, tiempo: t, marca, saca: 0 }); this.j.deja(); }
  dibuja(dt) { const r = this.R[0]; if (!r) return; r.m.position.set(r.x, this.y, r.z); r.m.rotation.y = Math.PI / 2; animarAuto(r.m, { v: r.v, dir: 0, cabeceo: r.sale && r.t == null ? -0.03 : 0 }, dt); const n = this.cuenta > 0 ? Math.floor((3.6 - this.cuenta) / 0.9) : 9; this.luz.forEach((m, i) => { m.visible = i < 3 ? this.cuenta > 0 && n > i : this.cuenta <= 0 && this.t < 1.6; }); if (this.yo.sale && this.yo.s < 60 && Math.random() < dt * 60) for (const z of [CARRIL, -CARRIL]) this.j.ef.polvo(X0 + (z > 0 ? this.yo.s : r.s) - 1.8, this.y + 0.3, Z0 + z + Math.random() - 0.5, 0xe8e6ea, 0.6, 0.9); }
  quitaAuto(x) { this.g.remove(x.m); x.m.traverse(o => o.geometry && !o.geometry.fija && o.geometry.dispose()); }
  quita() { for (const x of this.R) this.quitaAuto(x); this.j.escena.remove(this.g); this.g.traverse(o => o.geometry && !o.geometry.fija && o.geometry.dispose()); }
}
