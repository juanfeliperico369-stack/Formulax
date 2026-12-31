/* Punto de Fuga · juego/paseo.js — andar por ahí también es jugar: la cadena de habilidad, los radares, el barrio en que uno entra y los
   retos de quien espera junto al andén. Todo ocurre manejando, sin menús y sin salir del mundo. */
import { Forma, MAT, instancias } from '../mundo/arte.js';
import { crearAuto, animarAuto } from '../mundo/autos.js';
import { en } from '../mundo/isla.js';
import { crearCuerpo, mover, rebota } from './fisica.js';
import { deClase, ficha } from './catalogo.js';
import { colorTiza } from './comun.js';
import { P } from '../nucleo/guardado.js';
import { I } from '../idiomas/indice.js';
import { azar, lim, dif } from '../nucleo/util.js';

/* nombres inventados: el centro y las cuatro esquinas de cada ciudad, en el orden noroeste, noreste, suroeste, sureste */
export const BARRIOS = {
  sanjuan: ['La Garita', 'Monte Brisa', 'Los Almendros', 'Playa Coquí', 'Puerto Cal'],
  nuevayork: ['Dos Puentes', 'North Yard', 'Hudson Steps', 'Copper Row', 'Lantern Hill'],
  medellin: ['La Aguja', 'Loma Verde', 'San Telmo Alto', 'Guayacanes', 'El Tranvía'],
  barcelona: ['Les Torres', 'Sant Marçal', 'Horta Nova', 'La Drassana', 'Port Garbí'],
};
const ESTRELLAS = { ciudad: [22, 28, 34], via: [30, 40, 50] }, TOPE = 5, QUIENES = ['K', 'R', 'B', 'V', 'T', 'L'];
export const estrellasDe = (r, v) => ESTRELLAS[r.via ? 'via' : 'ciudad'].filter(q => v >= q).length;
/* dónde mide cada radar: a mitad de cuadra en la ciudad y al borde de la carretera en la isla */
export function radares(m, C, isl) {
  const r = azar('radar' + m), L = [], u = new Set(); while (L.length < 5) { const i = r.ent(1, C.n - 1), j = r.ent(0, C.n - 1), eje = r() < 0.5, q = [i, j, eje].join(); if (u.has(q)) continue; u.add(q); const a = C.d.calle / 2 + 0.7; L.push(eje ? { x: (j + 0.5) * C.px, z: i * C.pz, px: (j + 0.5) * C.px, pz: i * C.pz + a, h: Math.PI / 2 } : { x: i * C.px, z: (j + 0.5) * C.pz, px: i * C.px + a, pz: (j + 0.5) * C.pz, h: 0 }); }
  if (isl) for (const f of [0.12, 0.31, 0.62, 0.87]) { const o = en(isl.via, isl.via.largo * f); L.push({ x: o.x, z: o.z, y: o.y, px: o.x + o.tz * 8.6, pz: o.z - o.tx * 8.6, h: Math.atan2(o.tx, o.tz), via: true }); }
  return L.map((o, i) => ({ ...o, id: `v.${m}.${i}` }));
}

export class Paseo {
  constructor(j, letrero) {
    this.j = j; this.letrero = letrero; this.m = j.q.m; this.r = azar('paseo' + this.m); this.pts = 0; this.mult = 1; this.n = 0; this.vence = 0; this.golpes = j.choques; this.regados = j.regados; this.derr = 0; this.espera = 1; this.barrio = null; this.caza = null; this.rival = null; this.reto = null; this.destello = 0;
    this.R = radares(this.m, j.ciu, j.isl); const F = new Forma(), c = colorTiza(); F.cilindro(0, 0, 0, 0.09, 3.3, 0x59626a, 8); F.caja(0, 3.1, 0, 0.62, 0.8, 0.46, 0x23292e); F.caja(0, 3.16, 0.24, 0.34, 0.34, 0.06, 0x0c0f12); F.caja(0, 3.62, 0.24, 0.42, 0.14, 0.05, c, 11); F.caja(0, 1.9, 0.05, 0.7, 0.7, 0.05, 0xf1efe6); F.caja(0, 1.98, 0.08, 0.5, 0.12, 0.03, 0xc23a34); F.caja(0, 2.2, 0.08, 0.5, 0.12, 0.03, 0xc23a34);
    j.escena.add(instancias(F.geo(), this.R.map(q => ({ x: q.px, y: q.y || 0, z: q.pz, g: q.h + Math.PI })), MAT.doble));
  }
  /* ── la cadena: cada cosa bien hecha suma y sube el multiplicador; si uno para, se cobra; si choca, se pierde ── */
  suma(p, hecho) { this.pts += p; this.vence = 3; if (hecho) { this.n++; this.mult = Math.min(TOPE, 1 + Math.floor(this.n / 3)); } }
  cobra() { const t = Math.round(this.pts) * this.mult, k = 'p.cadena', $ = Math.min(80, Math.floor(t / 60)), marca = t > (P.mejor[k] || 0); this.corta(); if (t < 300) return; if (marca) P.mejor[k] = t; this.j.avisa('cobra', { t, $, marca }); }
  corta() { this.pts = 0; this.mult = 1; this.n = 0; this.derr = 0; }
  cadena(dt, c) {
    const j = this.j, v = Math.abs(c.v); if (j.choques !== this.golpes) { this.golpes = j.choques; if (this.pts * this.mult >= 300) j.avisa('cadenarota'); this.corta(); return; }
    if (j.regados > this.regados) { this.suma(200, 1); } this.regados = j.regados;
    if (Math.abs(c.lat) > 3 && v > 9) { const p = dt * 26 * Math.min(9, Math.abs(c.lat)); this.derr += p; this.suma(p, false); if (this.derr > 140) { this.derr = 0; this.suma(0, true); } }
    if (v > j.f.vmax * 0.84 && v > 24) this.suma(dt * 45, false); if (j.isl && !j.isl.enCiudad(c.x, c.z) && c.y - j.alto(c.x, c.z) > 0.7) this.suma(dt * 160, false);
    if (v > 13) for (const L of [j.ciu.trafico, j.isl?.tran]) for (const k of L || []) { const dx = k.x - c.x, dz = k.z - c.z, d = Math.hypot(dx, dz); if (d > 9) { k.roce = 0; continue; } if (k.roce || d > 3.9 || d < 2.75) continue; if (Math.hypot(c.vx - Math.sin(k.h) * k.v, c.vz - Math.cos(k.h) * k.v) > 11) { k.roce = 1; this.suma(100, true); j.avisa('roce'); } }
    if (this.pts > 0 && (this.vence -= dt) <= 0) this.cobra();
  }
  mide(c) {
    const a = this.j.previo; for (const r of this.R) { const s = Math.sin(r.h), k = Math.cos(r.h), al = (c.x - r.x) * s + (c.z - r.z) * k, an = (a.x - r.x) * s + (a.z - r.z) * k; if (al * an > 0 || Math.abs((c.x - r.x) * k - (c.z - r.z) * s) > 9 || Math.abs(al) > 6) continue; const v = Math.abs(c.v); if (v < 14) continue; const x = P.mejor[r.id] || 0, e = estrellasDe(r, v), y = estrellasDe(r, x), $ = Math.max(0, e - y) * 60; if (v > x) P.mejor[r.id] = v; this.destello = 0.25; this.j.avisa('radar', { v, e, $, marca: v > x + 0.01 }); }
  }
  lugar(c) {
    const j = this.j, C = j.ciu; let n = null; if (j.isl && !j.isl.enCiudad(c.x, c.z)) { let m = 420; for (const l of j.lugares) { const d = Math.hypot(l.x - c.x, l.z - c.z); if (['peaje', 'muelle', 'aeropuerto', 'laguna', 'festival'].includes(l.k) && d < m) { m = d; n = '#' + l.k; } } if (!n) return; } else { const u = c.x / C.ancho - 0.5, w = c.z / C.fondo - 0.5; n = BARRIOS[this.m][Math.max(Math.abs(u), Math.abs(w)) < 0.17 ? 0 : 1 + (u > 0 ? 0 : 1) + (w > 0 ? 0 : 2)]; }
    if (n === this.barrio) { this.nuevo = null; return; } if (n !== this.nuevo) { this.nuevo = n; this.desde = j.reloj; return; } if (j.reloj - this.desde > 0.8 && j.reloj - (this.dicho ?? -99) > 9) { this.dicho = j.reloj; this.barrio = n; this.nuevo = null; j.avisa('barrio', n); }
  }
  /* la persecución se cronometra: cuánto se aguantó y a cuántos se regó */
  persigue(dt) { const j = this.j; if (j.pol.length) { this.caza ||= { t: 0, r: j.regados }; this.caza.t += dt; } }
  saldo() { const q = this.caza; this.caza = null; if (!q) return null; const x = P.mejor['p.fuga'] || 0, marca = q.t > x; if (marca) P.mejor['p.fuga'] = q.t; const n = this.j.regados - q.r; return { t: q.t, n, marca, $: Math.min(90, Math.round(q.t / 2) + n * 10) }; }
  /* ── quien reta: espera junto al andén; se acuerda una esquina y gana quien llegue primero ── */
  aparece() {
    const j = this.j, C = j.ciu, y = j.c; let o = null; for (let k = 0; k < 30; k++) { const i = this.r.ent(1, C.n - 1), w = this.r.ent(1, C.n - 2), x = i * C.px - (C.d.calle / 2 - 1.9), z = (w + 0.5) * C.pz, d = Math.hypot(x - y.x, z - y.z); if (d > 90 && (!o || Math.abs(d - 170) < Math.abs(o.d - 170))) o = { x, z, d }; }
    const moto = j.v.clase === 'moto', V = deClase(moto ? 'moto' : 'calle').filter(v => !v.mio && v.id !== j.v.id), v = V[this.r.ent(0, V.length - 1)], quien = QUIENES[this.r.ent(0, QUIENES.length - 1)], m = crearAuto({ ...v, color: [0xc23a34, 0x3f6f9a, 0xe0a63a, 0x7a5aa0][this.r.ent(0, 3)] }), f = ficha(v), L = globalThis.document && this.letrero(I.g[quien], '', '#ffd84a');
    if (L) m.add(L); m.position.set(o.x, 0, o.z); j.escena.add(m); this.rival = { m, L, quien, f, c: crearCuerpo({ ...f }, o.x, o.z, 0), pegado: 0, atras: 0 };
  }
  seVa() { const r = this.rival; if (r) { this.j.escena.remove(r.m); r.L?.material.map.dispose(); r.m.traverse(o => o.geometry?.dispose()); } this.rival = null; this.cerca = false; this.espera = 14; }
  reta() {
    const j = this.j, r = this.rival, C = j.ciu; if (!r || this.reto) return; const o = C.alAzar(this.r, r.c, 380, 640), f = j.f, k = [0.8, 0.89, 0.98][P.aj.dif]; Object.assign(r.c.f, { vmax: f.vmax * k, ace: f.ace * k, fre: f.fre, agarre: f.agarre, giro: f.giro }); r.c.h = j.c.h; const s = Math.sin(j.c.h), q = Math.cos(j.c.h); j.c.vx = j.c.vz = 0; j.c.v = 0;
    /* parten a la par */ const l = (r.c.x - j.c.x) * q - (r.c.z - j.c.z) * s > 0 ? 1 : -1; r.c.x = j.c.x + q * 3.1 * l; r.c.z = j.c.z - s * 3.1 * l; r.c.vx = r.c.vz = r.c.v = 0; C.chocar(r.c, 1.1); this.reto = { cuenta: 3, t: 0, x: o.x, z: o.z, antes: j.rumbo }; j.rumbo = 'reto'; j.meta = { x: o.x, z: o.z }; j.marca.visible = true; j.marca.position.set(o.x, 0, o.z); j.avisa('reta', I.g[r.quien]);
  }
  acaba(gana) { const j = this.j, r = this.rival, q = this.reto; if (!q) return; this.reto = null; j.marca.visible = false; if (j.rumbo === 'reto') j.fija(j.lugares.some(l => l.k === q.antes) ? q.antes : 'garaje'); if (gana != null) { const k = 'p.retos'; if (gana) P.mejor[k] = (P.mejor[k] || 0) + 1; j.avisa('retofin', { gana, n: I.g[r.quien], $: gana ? 150 + [0, 40, 90][P.aj.dif] : 0 }); } this.seVa(); }
  compite(dt) {
    const j = this.j, r = this.rival, q = this.reto, c = j.c; if (!r) { if (!j.pie && (this.espera -= dt) <= 0 && (!j.isl || j.isl.enCiudad(c.x, c.z))) this.aparece(); return; }
    const k = r.c, dx = c.x - k.x, dz = c.z - k.z, d = Math.hypot(dx, dz) || 1; this.cerca = !q && !j.pie && !j.pol.length && d < 10 && Math.abs(c.v) < 9; if (d < 2.3 && !j.pie) { const h = 2.3 - d, u = (k.vx - c.vx) * dx / d + (k.vz - c.vz) * dz / d; c.x += dx / d * h * 0.5; c.z += dz / d * h * 0.5; k.x -= dx / d * h * 0.5; k.z -= dz / d * h * 0.5; if (u > 0) { c.vx += dx / d * u * 0.5; c.vz += dz / d * u * 0.5; k.vx -= dx / d * u * 0.5; k.vz -= dz / d * u * 0.5; if (u > 3) j.avisa('toque', lim(u / 16, 0.1, 1)); } }
    if (!q) { k.vx *= 0.9; k.vz *= 0.9; k.v *= 0.9; if (d > 520) this.seVa(); return; } if (j.pie) return this.acaba(null);
    if (q.cuenta > 0) { const a = Math.ceil(q.cuenta); q.cuenta -= dt; const b = Math.ceil(q.cuenta); if (a !== b) j.avisa(b <= 0 ? 'ya' : 'cuenta', b); return; }
    q.t += dt; const e = j.piloto(k, q.x, q.z, false); let { dir, freno } = e, gas = freno ? 0 : 1; r.pegado = Math.abs(k.v) < 1.6 ? r.pegado + dt : 0; if (r.pegado > 0.8) { r.atras = 1; r.pegado = 0; } if (r.atras > 0) { r.atras -= dt; dir = -(Math.sign(dir) || 1); freno = 1; gas = 0; } mover(k, { dir, gas, freno }, dt, {}); const n = j.ciu.chocar(k, 1.1); if (n) rebota(k, n[0], n[1], 0.25);
    const yo = Math.hypot(c.x - q.x, c.z - q.z), su = Math.hypot(k.x - q.x, k.z - q.z); this.puesto = yo < su ? 1 : 2; if (yo < 9) return this.acaba(true); if (su < 9) return this.acaba(false); if (q.t > 150 || yo > 1400) this.acaba(null);
  }
  paso(dt) { const j = this.j, c = j.c; this.persigue(dt); this.compite(dt); if (j.pie) { if (this.pts) this.cobra(); return; } if (!this.reto || this.reto.cuenta <= 0) this.cadena(dt, c); this.mide(c); this.lugar(c); }
  /* al irse a una carrera, a un encargo o al agua */
  recoge() { this.acaba(null); if (this.rival) this.seVa(); this.corta(); this.caza = null; this.espera = 3; this.golpes = 0; this.regados = 0; }
  dibuja(dt) { const r = this.rival; if (!r) return; const c = r.c, o = this.j.c, d = Math.hypot(c.x - o.x, c.z - o.z), e = lim(d / 26, 0.45, 3), i = r.L.material.map.image; r.m.position.set(c.x, 0, c.z); r.m.rotation.y = c.h; r.L.scale.set(i.width / 74 * e, i.height / 74 * e, 1); r.L.position.y = 2.6 + e; r.L.visible = d < 260 && !(this.reto && d < 14); if (r.L.parent && r.m.scale.x) animarAuto(r.m, { v: c.v, dir: c.dir }, dt); }
  ver() { const q = this.reto; return { cadena: this.pts * this.mult >= 60 ? Math.round(this.pts) * this.mult : 0, mult: this.mult, reto: q ? this.puesto || 1 : 0, cuentaR: q ? q.cuenta : 0 }; }
}
/* quién viene detrás, para marcarlo en el borde de la pantalla: ángulo respecto a la cámara y qué tan cerca está */
export const acecho = (pol, y, h) => pol.map(p => ({ a: dif(Math.atan2(p.c.x - y.x, p.c.z - y.z), h), d: Math.hypot(p.c.x - y.x, p.c.z - y.z) })).filter(q => q.d < 90 && Math.abs(q.a) > 0.6).sort((a, b) => a.d - b.d).slice(0, 4);
