/* Punto de Fuga · juego/transmision.js — la carrera del muro, vista como por televisión: la misma cuenta de `Muro`, puesta en la pista
   de verdad con sus doce carros. Aquí no se decide nada: solo se mira. Cuatro cámaras y los nombres flotando sobre quien importa. */
import { T, U, Forma, MAT, soltar } from '../mundo/arte.js';
import { trazar, levantar, punto } from '../mundo/pista.js';
import { crearAuto, animarAuto, crearPersona, andar } from '../mundo/autos.js';
import { Efectos, Camara, pielPropia } from './comun.js';
import { VEHICULOS, DE, PRIMERO, ficha } from './catalogo.js';
import { EQUIPOS, equipoDe, autoDe, retoDe } from './manager.js';
import { azar, lim, mez, dif, amort } from '../nucleo/util.js';

export const CAMARAS = ['aerea', 'heli', 'tele', 'abordo'];
export class Transmision {
  constructor(vista, L, M) {
    this.v = vista; this.L = L; this.M = M; const q = this.q = retoDe(L, 0), g = this.escena = new T.Scene(), amb = vista.ambiente(q.a, { ...q, t: 'carrera' }), p = this.p = trazar(q), mu = this.mundo = levantar(p, amb, { ...q, densidad: Math.min(q.densidad ?? 1, 0.8) }); g.add(mu.grupo); vista.agua = mu.agua; vista.escena = g; this.ef = new Efectos(g); this.cam = new Camara(vista);
    /* el tiempo de una vuelta, metro a metro: lento en las curvas y a fondo en las rectas */
    const f = ficha(DE[PRIMERO[L.clase]]), n = p.M, a = f.agarre * (q.piso ?? 1), V = new Float32Array(n); for (let i = 0; i < n; i++) V[i] = Math.min(f.vmax * 0.96, Math.sqrt(a / Math.max(1e-4, Math.abs(p.K[i]) * 0.86))); for (let j = 0; j < 2; j++) { for (let i = n - 1; i >= 0; i--) V[i] = Math.min(V[i], Math.sqrt(V[(i + 1) % n] ** 2 + 1.5 * f.fre * p.paso)); for (let i = 0; i < n; i++) V[i] = Math.min(V[i], Math.sqrt(V[(i - 1 + n) % n] ** 2 + 1.3 * f.ace * p.paso)); }
    const ac = this.ac = new Float32Array(n + 1); for (let i = 0; i < n; i++) ac[i + 1] = ac[i] + p.paso / V[i]; this.vuelta = ac[n]; this.vmax = f.vmax;
    /* cuántos segundos de la cuenta pasan por cada segundo que se ve: la vuelta de la cuenta dura noventa */
    this.k = 90 / this.vuelta; const r = azar('tele' + L.clase + L.fecha), de = VEHICULOS.filter(v => v.clase === L.clase && v.id !== 'equis'), por = EQUIPOS.map((_, e) => e ? de[r.ent(0, de.length - 1)] : autoDe(L)), pin = ['banda', 'trompa', 'cola', 'dostonos', 'rayo', 'lisa'], seg = [0xf3ead6, 0x15131c, 0xf4c534];
    this.A = M.C.map(c => { const e = equipoDe(c.i), v = por[e], m = crearAuto({ ...v, molde: v.molde }, e ? { c1: EQUIPOS[e].c, c2: c.i % 2 ? 0xffffff : 0x15131c, c3: seg[e % 3], pinta: pin[e], ropa: EQUIPOS[e].c } : { ...pielPropia(v, 'e'), ropa: c.i ? 0xe98a3c : 0x2f8f6a }); g.add(m); return { c, m, av: c.av, ve: c.av, lat: (M.C.indexOf(c) % 2 ? 1 : -1) * 2.2, x: 0, y: 0, z: 0, h: 0, v: 0, vuelve: 0 }; });
    let [x0, x1, z0, z1] = mu.limites; this.centro = [(x0 + x1) / 2, (z0 + z1) / 2]; this.tam = Math.max(x1 - x0, z1 - z0); this.modo = 'aerea'; this.sigo = 0; this.giro = 0.6; this.alza = 0.95; this.sube = 0.2; this.lejos = 1; this.t = 0; this.puesta = null; this.lejosU = U.uLejos.value; this.puestos = [];
    /* las cámaras de la orilla: una cada tanto, mirando la recta que viene */
    this.torres = []; const N = Math.max(5, Math.round(p.largo / 230)); for (let i = 0; i < N; i++) { const s = (i + 0.5) / N * p.largo, o = punto(p, s, (i % 2 ? 1 : -1) * (p.borde + 5)); this.torres.push([s, o.x, Math.max(o.y, mu.altura(o.x, o.z)) + 4.5, o.z]); }
    /* la calle de boxes: la gente del equipo espera junto a su marca */
    const F = new Forma(); for (let e = 0; e < 6; e++) { const s = p.largo - 88 + e * 12, l = -(p.mitad + 1.5), P = [[s, l - 1.3], [s + 6, l - 1.3], [s + 6, l + 1.3], [s, l + 1.3]].map(([u, w]) => { const o = punto(p, u, w); return [o.x, o.y + 0.07, o.z]; }); F.quad(...P, EQUIPOS[e].c, 11); } g.add(F.malla(MAT.calco));
    this.gente = [0, 1, 2, 3].map(k => { const m = crearPersona({ ropa: EQUIPOS[0].c, estilo: k % 4, pant: 0x15131c, fase: k * 1.3 }), o = punto(p, p.largo - 90 + k * 2.6, -(p.borde - 0.3)); m.position.set(o.x, o.y, o.z); m.rotation.y = Math.atan2(o.tz, -o.tx); g.add(m); return m; });
    this.ubica(0); U.uFoco.value.set(this.centro[0], 0, this.centro[1]);
  }
  /* de vueltas a metros */
  metros(av) { const f = ((av % 1) + 1) % 1 * this.vuelta, A = this.ac; let a = 0, b = A.length - 1; while (b - a > 1) { const m = (a + b) >> 1; A[m] <= f ? a = m : b = m; } return (a + (f - A[a]) / (A[b] - A[a] || 1)) * this.p.paso; }
  ubica(dt, rel = 1) {
    const p = this.p, O = [...this.A].sort((x, y) => y.ve - x.ve), D = p.largo; for (const a of this.A) {
      const c = a.c, meta = c.av, u = rel / this.vuelta; let d = meta - a.ve; /* quien se sale o para no retrocede: se queda esperando a que la cuenta lo alcance */
      const paso = d < 0 ? 0 : Math.min(d, Math.max(u * dt * 1.7, d * Math.min(1, dt * 6))); a.ve += c.llego ? u * dt * 0.8 : paso; const quieto = !c.llego && d < -0.002; if (quieto && dt) a.vuelve = 0.5; else a.vuelve = Math.max(0, a.vuelve - dt); }
    O.forEach((a, n) => {
      const c = a.c, s = this.metros(a.ve), en = c.pit > 0 || (c.fuera && a.ve > 0), o = punto(p, s), W = p.mitad; let l = o.ideal * 0.85; for (let k = 1; k < 4 && n - k >= 0; k++) { const b = O[n - k]; let e = (b.ve - a.ve) * D; if (e < 13 && !b.c.fuera) { l = lim(b.lat + (b.lat > 0 ? -2.5 : 2.5), -W + 1.2, W - 1.2); break; } } if (a.ve < 0.004 && this.M.t < 2) l = (this.A.indexOf(a) % 2 ? 1 : -1) * 2.3; if (a.vuelve > 0) l = (o.ideal > 0 ? 1 : -1) * (W + 1); if (en) l = c.fuera ? W + 1.9 : -(W + 1.5); if (c.pide && c.i < 2 && s > D - 90) l = -(W + 1.4);
      a.lat = dt ? amort(a.lat, l, en ? 4 : 2.2, dt * Math.min(3, rel)) : l; let u = s; if (c.pit > 0) u = D - 85 + equipoDe(c.i) * 12; a.s = dt && Math.abs(u - (a.s ?? u)) < D / 2 && c.pit > 0 ? amort(a.s, u, 3, dt) : u; const q = punto(p, a.s, a.lat), x = a.x, z = a.z; a.x = q.x; a.y = q.y; a.z = q.z; const v = dt ? Math.hypot(a.x - x, a.z - z) / dt / Math.max(1, rel) : 0; a.v = v > 130 ? a.v : amort(a.v, v, 6, dt || 1); const h = Math.atan2(q.tx, q.tz); a.k = q.k; a.h = h; a.m.position.set(a.x, a.y, a.z); a.m.rotation.set(0, h, 0); animarAuto(a.m, { v: a.v, dir: lim(q.k * 26, -1, 1), ladeo: lim(-q.k * a.v * 0.03, -0.06, 0.06) }, dt); a.m.visible = !(c.fuera && this.M.t - (a.tf ??= this.M.t) > 60);
      if (dt && (a.vuelve > 0 || (c.fuera && a.m.visible)) && Math.random() < dt * 22) this.ef.polvo(a.x, a.y + 0.6, a.z, c.fuera ? 0x6a6670 : 0xcbb48c, 1.5, 2);
    });
  }
  rearma() { this.A.forEach(a => { a.ve = a.c.av; }); this.A.sort((x, y) => this.M.C.indexOf(x.c) - this.M.C.indexOf(y.c)); this.ubica(0); }
  suyo() { return this.A.find(a => a.c.i === this.sigo) || this.A[0]; }
  dibuja(dt, rel) {
    this.t += dt; this.v.escena = this.escena; this.ubica(dt, rel); const v = this.v, c = v.cam, a = this.suyo(), V = v.vertical, cal = this.modo; for (const m of this.gente) andar(m, 0, dt); let P, M, fov = 46, near = 0.5, far = 900, brilla = 420, salta = this.modoA !== cal; this.modoA = cal;
    if (cal === 'aerea') { if (!this.toca) this.giro += dt * 0.035; const d = this.tam * (V ? 1.5 : 1.02) * this.lejos + 60, e = this.alza; P = [this.centro[0] + Math.sin(this.giro) * d * Math.cos(e), d * Math.sin(e), this.centro[1] + Math.cos(this.giro) * d * Math.cos(e)]; M = [this.centro[0], 0, this.centro[1]]; fov = 48; near = 8; far = 4200; brilla = 5200; }
    else if (cal === 'heli') { const d = 46 * this.lejos * (V ? 1.35 : 1), h = this.giro; P = [a.x + Math.sin(h) * d, a.y + d * Math.sin(this.alza) * 1.15, a.z + Math.cos(h) * d]; M = [a.x, a.y, a.z]; fov = 44; near = 1; far = 1600; brilla = 1100; }
    else if (cal === 'tele') { let b = null, bd = 1e9; for (const t of this.torres) { let e = t[0] - a.s; if (e < -this.p.largo / 2) e += this.p.largo; if (e > this.p.largo / 2) e -= this.p.largo; const w = Math.abs(e - 45); if (w < bd) { bd = w; b = t; } } if (b !== this.torre) { this.torre = b; salta = true; } P = [b[1], b[2], b[3]]; M = [a.x, a.y + 0.7, a.z]; const d = Math.hypot(a.x - b[1], a.z - b[3]); fov = lim(Math.atan(9 / Math.max(9, d)) * 114.6, 9, 52) * (V ? 1.6 : 1); far = 1300; brilla = 700; }
    else { this.cam.mira({ x: a.x, y: a.y, z: a.z, h: a.h, v: a.v, vmax: this.vmax, alto: 1.2 }, 'tercera', dt, { salta }); }
    if (P) { const q = this.puesta, k = salta || !q ? 1 : 1 - Math.exp(-dt * (cal === 'aerea' ? 3 : 9)), z = q || { p: P, m: M, f: fov }; this.puesta = { p: P.map((x, i) => mez(z.p[i], x, k)), m: M.map((x, i) => mez(z.m[i], x, cal === 'tele' ? Math.max(k, 0.35) : k)), f: mez(z.f, fov, k) }; const s = this.puesta; c.up.set(0, 1, 0); c.position.set(...s.p); if (cal !== 'aerea') c.position.y = Math.max(c.position.y, this.mundo.altura(s.p[0], s.p[2]) + 2); c.lookAt(...s.m); c.fov = s.f; } else this.puesta = null;
    const g = cal === 'aerea' ? lim(this.tam * this.lejos / 330, 1.6, 4) : 1; for (const k of this.A) k.m.scale.setScalar(g); if (salta) v.corte = 2; U.uFoco.value.set(a.x, a.y, a.z); U.uRumbo.value.set(Math.sin(a.h), Math.cos(a.h)); U.uLejos.value = brilla; c.near = near; c.far = far; if (this.sube) c.setViewOffset(innerWidth, innerHeight, 0, this.sube * innerHeight, innerWidth, innerHeight); else c.clearViewOffset(); c.updateProjectionMatrix(); this.ef.paso(dt, this.v.cam.position); v.f.uniforms.uVel.value = 0; v.pinta(dt); v.regular(dt);
  }
  /* dónde cae cada carro en la pantalla, para poner su nombre */
  enPantalla(i, W, H) { const a = this.A.find(q => q.c.i === i), u = (this._u ||= new T.Vector3()); if (!a || !a.m.visible) return null; u.set(a.x, a.y + 1.6, a.z).project(this.v.cam); return u.z > 1 || Math.abs(u.x) > 1 || Math.abs(u.y) > 1 ? null : [(u.x + 1) / 2 * W, (1 - u.y) / 2 * H]; }
  quitar() { const v = this.v; U.uLejos.value = this.lejosU; v.cam.near = 0.5; v.cam.far = 900; v.cam.clearViewOffset(); v.cam.updateProjectionMatrix(); soltar(this.escena); if (v.escena === this.escena) { v.escena = null; v.agua = null; v.r.setRenderTarget(null); v.r.clear(); } }
}
