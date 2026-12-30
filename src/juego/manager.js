/* Fórmula X · juego/manager.js — llevar un equipo. Solo números: aquí no hay pantallas ni 3D, y con la misma semilla sale lo mismo.
   Diez ligas, ocho fechas, seis equipos de dos pilotos. Entre fechas se trabaja; en la fecha se corre o se dirige desde el muro.
   La X también está aquí: es la vuelta justa para parar. Quien para sobre la X pierde menos tiempo. */
import { DE, PRIMERO, ficha } from "./catalogo.js";
import { TOPE, EJES } from './diseno.js';
import { vestir, SITIO, SECAS } from './niveles.js';
import { azar, lim } from '../nucleo/util.js';
/* las pistas llevan nombre propio, que no se traduce */
export const PISTAS = { garita: 'La Garita', muelle: 'Muelle 9', terraza: 'Las Terrazas', caleta: 'Cala Llarga', salon: 'El Salón', corniche: 'La Cornisa', avenida: 'Gran Avenida', puente: 'Los Puentes', ribera: 'La Ribera', parque: 'Parque Viejo', herradura: 'La Herradura', ovalo: 'El Óvalo', triovalo: 'El Trióvalo', ultima: 'La Última Curva', vigilia: 'La Vigilia', duna: 'Duna Larga', faro: 'Punta Faro', talleres: 'Los Talleres', cerro: 'Cerro Alto', cafetal: 'El Cafetal', nevada: 'La Nevada', canon: 'Cañón Seco', pinar: 'El Pinar', cantera: 'La Cantera', trompo: 'El Trompo', yoyo: 'El Yoyó', canicas: 'Las Canicas', rayuela: 'La Rayuela' };
export const LIGAS = ['calle', 'moto', 'clasico', 'stock', 'lujo', 'formula', 'kart', 'rally', 'turismo', 'resistencia'], FECHAS = 8, PUNTOS = [15, 12, 10, 8, 6, 5, 4, 3, 2, 1, 0, 0], JORNADAS = 3, VUELTAS = 14, X_GOMA = 0.62, DEV = ['motor', 'frenos', 'llantas'], SEDE = ['tunel', 'boxes', 'simula', 'escuela', 'prensa'], PIDE = { calle: 0, moto: 0, clasico: 4, stock: 10, lujo: 18, formula: 28, kart: 0, rally: 6, turismo: 12, resistencia: 24 };
export const EQUIPOS = [{ n: 'X', c: 0xffd84a }, { n: 'Ceiba', c: 0x5fa06a }, { n: 'Cangrejo Azul', c: 0x3f8fb0 }, { n: 'Guacamaya', c: 0xe0524a }, { n: 'Brújula', c: 0xe98a3c }, { n: 'Octavia', c: 0x8a5fa0 }];
export const NOMBRES = ['Maite', 'Wanda', 'Iker', 'Nuria', 'Tito', 'Salomé', 'Bram', 'Yuki', 'Anouk', 'Rashid', 'Ingrid', 'Paco', 'Lena', 'Omar', 'Chelo', 'Nilo', 'Abril', 'Koji', 'Zoe', 'Bastián', 'Amaru', 'Irina'], CASAS = ['Loma', 'Nube', 'Ocho', 'Marea', 'Pregón', 'Farol'];
const CAL = {
  calle: ['garita', 'muelle', 'terraza', 'caleta', 'salon', 'corniche', 'avenida', 'puente'], moto: ['terraza', 'salon', 'caleta', 'corniche', 'garita', 'ribera', 'avenida', 'muelle'], clasico: ['corniche', 'ribera', 'caleta', 'parque', 'terraza', 'salon', 'herradura', 'garita'],
  stock: ['ovalo', 'triovalo', 'parque', 'ovalo', 'herradura', 'triovalo', 'parque', 'triovalo'], lujo: ['caleta', 'puente', 'corniche', 'avenida', 'ribera', 'terraza', 'parque', 'ultima'], formula: ['parque', 'ribera', 'herradura', 'puente', 'avenida', 'corniche', 'muelle', 'ultima'],
  kart: ['trompo', 'yoyo', 'canicas', 'rayuela', 'trompo', 'yoyo', 'canicas', 'rayuela'], rally: ['cafetal', 'pinar', 'nevada', 'canon', 'cantera', 'pinar', 'cafetal', 'nevada'], turismo: ['talleres', 'garita', 'cerro', 'avenida', 'herradura', 'muelle', 'parque', 'cerro'], resistencia: ['vigilia', 'parque', 'duna', 'ultima', 'faro', 'herradura', 'puente', 'vigilia'],
}; export const LUGAR = { garita: 'sanjuan', muelle: 'nuevayork', terraza: 'medellin', caleta: 'costa', salon: 'sanjuan_noche', corniche: 'barcelona', avenida: 'neon', puente: 'nuevayork', ribera: 'barcelona', parque: 'bosque', herradura: 'ovalo', ovalo: 'ovalo', triovalo: 'ovalo', ultima: 'sanjuan', ...Object.fromEntries(Object.entries(SITIO).map(([k, s]) => [k, s.a])) }, VUELTASDE = { stock: 5, kart: 4, rally: 1, resistencia: 4 };
const piloto = (r, base, n) => { const v = () => Math.round(lim(base + r.entre(-9, 9), 35, 97)); const p = { n, ritmo: v(), frenada: v(), cabeza: v(), animo: 70 }; p.sueldo = sueldo(p); return p; };
const sueldo = p => Math.round((p.ritmo * 1.3 + p.frenada + p.cabeza * 0.8 - 110) * 0.95 / 5) * 5;
const casa = (n, ritmo, frenada, cabeza) => { const p = { n, ritmo, frenada, cabeza, animo: 75 }; p.sueldo = Math.round(sueldo(p) * 0.7 / 5) * 5; return p; };
/* una temporada nueva. De la anterior quedan la caja, los pilotos y la mitad del trabajo: el reglamento cambia cada año */
export function empezar(clase, s, antes = null) {
  const temp = antes ? antes.temp + 1 : 1, r = azar('liga' + clase + s + '.' + temp), nom = [...NOMBRES].sort(() => r() - 0.5).filter(n => !antes?.mios.some(p => p.n === n)), L = { v: 1, clase, semilla: s, temp, fecha: 0, fase: 'firma', caja: antes?.caja ?? 1100, dev: antes ? Object.fromEntries(DEV.map(k => [k, Math.floor(antes.dev[k] / 2)])) : { motor: 0, frenos: 0, llantas: 0 }, sede: antes?.sede ? { ...antes.sede } : Object.fromEntries(SEDE.map(k => [k, 0])), reg: { ala: 2, dur: 2, vio: null }, asu: null, honra: antes ? Math.round((antes.honra || 0) / 2) : 0, mios: antes?.mios.map(p => ({ ...p, sueldo: Math.max(p.sueldo, Math.round(sueldo(p) * (1 + 0.06 * Math.min(8, temp - 1)) / 5) * 5) })) ?? [casa('Elías', 62, 74, 78), casa('Dariel', 72, 58, 52)], otros: [], fuerza: [], pat: null, jor: JORNADAS, ptsE: Array(6).fill(0), ptsP: Array(12).fill(0), copas: antes?.copas ?? 0, auto: antes?.auto ?? PRIMERO[clase], ult: null };
  for (let e = 0; e < 5; e++) { const f = 0.13 + e * 0.085 + Math.min(4, temp - 1) * 0.11; L.fuerza.push(+f.toFixed(3)); for (let k = 0; k < 2; k++) L.otros.push(piloto(r, 52 + e * 5 + Math.min(4, temp - 1) * 5, nom.pop())); } return L;
}
export const patrocinios = L => { const r = azar('pat' + L.clase + L.semilla + '.' + L.temp), c = [...CASAS].sort(() => r() - 0.5), k = (1 + 0.12 * Math.min(8, L.temp - 1)) * (1 + 0.07 * L.sede.prensa) * (L.honra >= 4 ? 1.1 : 1); return [[250, 8, 90], [190, 5, 260], [110, 3, 560]].map(([p, m, b], i) => ({ n: c[i], pago: Math.round(p * k / 10) * 10, meta: m, bono: Math.round(b * k / 10) * 10 })); };
export const firmar = (L, i) => { L.pat = patrocinios(L)[i]; L.fase = 'fecha'; };
export const mercado = L => { const r = azar('mer' + L.clase + L.semilla + '.' + L.temp + '.' + (L.fecha >> 1)), ya = new Set([...L.mios, ...L.otros].map(p => p.n)), l = NOMBRES.filter(n => !ya.has(n)).sort(() => r() - 0.5), s = [54, 66, 77].map((b, i) => piloto(r, b + Math.min(6, L.temp - 1) * 2, l[i] || 'Sol')); if (L.temp > 1 && !ya.has('Vera')) s[2] = { n: 'Vera', ritmo: 86, frenada: 84, cabeza: 80, animo: 70, sueldo: 200 }; if (L.sede.escuela && s[0]) { const b = 52 + L.sede.escuela * 4; s[0] = { ...s[0], ritmo: b + r.ent(0, 6), frenada: b + r.ent(-3, 4), cabeza: b - r.ent(2, 9), joven: 1 }; s[0].sueldo = Math.max(10, Math.round(sueldo(s[0]) * 0.5 / 5) * 5); } return s; };
export const precioFicha = (L, p) => Math.round(p.sueldo * 3 * (1 - 0.08 * L.sede.escuela) / 5) * 5;
export function fichar(L, i, k) { const p = mercado(L)[i]; if (!p || L.caja < precioFicha(L, p)) return false; L.caja -= precioFicha(L, p); L.mios[k] = { ...p, quim: 0 }; L.ptsP[k] = 0; return true; }
/* ── entre fechas ── */
export const costoDev = (n, temp = 1) => Math.round((130 + n * 95) * (1 + 0.16 * Math.min(8, temp - 1)) / 10) * 10;
export const costo = (L, k) => DEV.includes(k) ? Math.round(costoDev(L.dev[k], L.temp) * (1 - 0.06 * L.sede.tunel) / 5) * 5 : k === 'entrena' ? 60 : 0;
export function trabajar(L, k) {
  if (L.jor < 1 || L.fase !== 'fecha' || L.caja < costo(L, k) || (DEV.includes(k) && L.dev[k] >= 5)) return false; L.caja -= costo(L, k); L.jor--; const animo = d => { for (const p of L.mios) p.animo = lim(p.animo + d, 10, 100); };
  if (DEV.includes(k)) L.dev[k]++; else if (k === 'entrena') { for (const p of L.mios) { const m = ['ritmo', 'frenada', 'cabeza'].sort((a, b) => p[a] - p[b])[0]; p[m] = Math.min(97, p[m] + 2 + (L.sede.simula > 1) + (L.sede.simula > 3)); } animo(-4); } else if (k === 'descanso') animo(12); else { L.caja += 130; animo(-3); } return true;
}
/* ── la sede: cinco edificios que se quedan de una temporada a otra ── */
export const costoSede = (L, k) => Math.round((220 + L.sede[k] * 170) * (1 + 0.1 * Math.min(8, L.temp - 1)) / 10) * 10;
export function construir(L, k) { const c = costoSede(L, k); if (!SEDE.includes(k) || L.sede[k] >= 5 || L.caja < c) return false; L.caja -= c; L.sede[k]++; return true; }
/* ── la puesta a punto: cada pista pide un ala y una suspensión. Una jornada de pruebas dice hacia dónde falta ── */
const ALA = { garita: 2, muelle: 2, terraza: 4, caleta: 3, salon: 4, corniche: 1, avenida: 0, puente: 1, ribera: 3, parque: 2, herradura: 1, ovalo: 0, triovalo: 0, ultima: 2, vigilia: 0, duna: 1, faro: 3, talleres: 3, cerro: 3, cafetal: 3, nevada: 4, canon: 1, pinar: 2, cantera: 2, trompo: 2, yoyo: 3, canicas: 1, rayuela: 4 };
export function ideal(L) { const F = fechaDe(L), r = azar('reg' + L.clase + F.m + L.temp); return { ala: lim(ALA[F.m] + (F.lluvia >= 40 ? 1 : 0), 0, 4), dur: r.ent(0, 4) }; }
export const ajuste = L => { const i = ideal(L); return 0.006 * (1 - (Math.abs(L.reg.ala - i.ala) + Math.abs(L.reg.dur - i.dur)) / 4); };
export function probar(L) { if (L.jor < 1 || L.fase !== 'fecha') return false; const i = ideal(L); L.jor--; L.reg.vio = [Math.sign(i.ala - L.reg.ala), Math.sign(i.dur - L.reg.dur)]; return true; }
export function regular(L, k, d) { const v = lim(L.reg[k] + d, 0, 4); if (v === L.reg[k]) return false; L.reg[k] = v; L.reg.vio = null; return true; }
/* ── los asuntos: lo que no se arregla en el taller. Dos salidas y ninguna gratis. `honra` se acumula y alguien lleva la cuenta ── */
export const ASUNTOS = [
  [{ caja: 420, honra: -2 }, { animo: 6, honra: 1 }], [{ caja: -180, animo: 10, honra: 1 }, { animo: -14, honra: -1 }], [{ dev: 1, honra: -3 }, { honra: 2 }], [{ dev: 1, honra: -2 }, { caja: -140, honra: 1 }], [{ animo: 4, cabeza: -3, honra: -1 }, { caja: -90, animo: -4, honra: 1 }], [{ caja: -100, rival: -0.03 }, { caja: 120, rival: 0.02 }],
  [{ caja: -160, honra: -1 }, { caja: -60, animo: -5, honra: 2 }], [{ caja: -80, animo: 16 }, { animo: -18 }], [{ caja: -220, honra: 1 }, { caja: 200, honra: -2 }], [{ caja: 260, animo: -15 }, { caja: -120, animo: 10 }], [{ caja: 120, animo: -8 }, { animo: 5 }], [{ caja: -60, animo: 6, honra: 2 }, { caja: 90, honra: -2 }],
];
export const pendientes = L => L.asu == null || L.fase !== 'fecha' ? 0 : 1;
export function resolver(L, n) { const e = ASUNTOS[L.asu]?.[n]; if (!e) return false; L.caja += e.caja || 0; L.honra = lim(L.honra + (e.honra || 0), -10, 10); for (const p of L.mios) { p.animo = lim(p.animo + (e.animo || 0), 10, 100); if (e.cabeza) p.cabeza = lim(p.cabeza + e.cabeza, 30, 97); } if (e.rival) L.fuerza = L.fuerza.map(f => +lim(f + e.rival, 0, 1.05).toFixed(3)); if (e.dev) { const k = [...DEV].sort((a, b) => L.dev[a] - L.dev[b])[0]; L.dev[k] = Math.min(5, L.dev[k] + 1); } L.asu = null; return true; }
/* ── qué tan rápido es cada quien ── */
const carro = id => DE[id] || null;
export const autoDe = L => carro(L.auto)?.clase === L.clase ? DE[L.auto] : DE[PRIMERO[L.clase]];
/* el reglamento de la liga empareja: el carro que se escoge pesa un tercio y el trabajo del equipo, lo demás */
export function nivelAuto(L) { const f = ficha(autoDe(L)), b = DE[PRIMERO[L.clase]], t = TOPE[L.clase], raw = EJES.reduce((a, k) => a + lim((f[k] - b[k]) / (t[k] - b[k] || 1), 0, 1.1), 0) / 4; return 0.35 * raw + 0.65 * DEV.reduce((a, k) => a + L.dev[k], 0) / 15; }
export const quien = (L, i) => i < 2 ? L.mios[i] : L.otros[i - 2]; export const equipoDe = i => i >> 1;
export const autoNivel = (L, i) => i < 2 ? nivelAuto(L) : L.fuerza[(i >> 1) - 1];
const mano = p => (p.ritmo * 0.6 + p.frenada * 0.4) / 100, valor = (L, i) => autoNivel(L, i) * 0.03 + mano(quien(L, i)) * 0.034 + (quien(L, i).animo - 60) * 0.00008 + (i < 2 ? ajuste(L) + (L.mios[i].quim || 0) * 0.0003 : 0);
/* ── la fecha ── */
export function fechaDe(L, n = L.fecha) { const r = azar('fec' + L.clase + L.semilla + '.' + L.temp + '.' + n), m = CAL[L.clase][n % FECHAS], lluvia = SECAS.includes(m) ? 0 : [0, 10, 20, 40, 60, 80][r.ent(0, 5)], llueve = r() * 100 < lluvia, desde = llueve ? r.ent(-3, 8) : 99, dura = r.ent(4, 9); return { m, a: LUGAR[m], reves: ((n + L.temp) % 2 === 0 && L.temp > 1) !== (!!SITIO[m] && CAL[L.clase].indexOf(m) < n % FECHAS), /* una pista propia que se repite en el calendario va al revés */ espejo: L.temp % 3 === 0, lluvia, desde, hasta: desde + dura }; }
export const hayAgua = (F, vuelta) => vuelta >= F.desde && vuelta < F.hasta;
/* el reto para correrla uno mismo: `k` dice a cuál de los dos pilotos se le pide el puesto */
export function retoDe(L, k = 0) {
  const F = fechaDe(L), agua = hayAgua(F, 0), q = vestir({ t: 'carrera', m: F.m, a: agua ? 'lluvia' : F.a, c: L.clase, q: L.mios[k].n === 'Dariel' ? 'd' : 'e', r: 11, v: 3, semilla: L.semilla + L.temp * 100 + L.fecha * 7, reves: F.reves, espejo: F.espejo, tema: 'autopista', ...(agua ? { piso: 0.84 } : {}) }, Math.min(100, 30 + L.temp * 10)), ids = [1 - k, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => [i, valor(L, i)]).sort((a, b) => b[1] - a[1]), A = autoDe(L);
  q.v = VUELTASDE[L.clase] || 3; q.tramo = L.clase === 'rally'; q.pits = L.clase === 'resistencia' ? 1 : q.pits; q.vh = A.id; q.mejoras = { ...L.dev }; q.liga = { clase: L.clase, k, ids: ids.map(x => x[0]) }; q.sale = ids.filter(x => x[1] > valor(L, k)).length; q.parrilla = ids.map(([i, v]) => ({ nombre: quien(L, i).n, col: EQUIPOS[equipoDe(i)].c, fuerza: lim((L.clase === 'stock' ? 0.965 : 1.01) + (v - 0.018) * 2.4, 0.9, 1.16), auto: i < 2 ? A.id : null })); return q;
}
/* la carrera vista desde el muro. Cada paso son segundos de carrera; una vuelta dura cerca de noventa */
export class Muro {
  constructor(L) {
    this.L = L; this.F = fechaDe(L); this.r = azar('muro' + L.clase + L.semilla + '.' + L.temp + '.' + L.fecha); this.t = 0; this.dichos = []; this.fin = false; this.auto = false; this.sc = 0; const sale = Array.from({ length: 12 }, (_, i) => [i, valor(L, i) + this.r.entre(-0.004, 0.004)]).sort((a, b) => b[1] - a[1]), agua = hayAgua(this.F, 0);
    this.C = sale.map(([i], n) => ({ i, av: -0.0025 * n, w: 0, goma: agua ? 'm' : 's', ritmo: 1, pit: 0, fuera: false, llego: 0, piz: 0, tizas: 1, paradas: 0, pide: null, umbral: X_GOMA + this.r.entre(-0.2, 0.16), alma: valor(L, i) + this.r.entre(-0.0025, 0.0025), pasa: 0, dano: 0 })); this.agua = agua;
  }
  get vuelta() { return lim(Math.floor(Math.max(...this.C.map(c => c.av))) + 1, 1, VUELTAS); }
  mio(k) { return this.C.find(c => c.i === k); }
  di(k, c, n) { this.dichos.push({ k, i: c?.i, n, t: this.t }); }
  gasto(c) { return (c.goma === 'm' ? (this.agua ? 0.085 : 0.21) : 0.082) * [0.62, 1, 1.5][c.ritmo] * (1.14 - quien(this.L, c.i).cabeza / 700); }
  /* en cuántas vueltas llega la goma a la X */
  faltaX(c) { return (X_GOMA - c.w) / this.gasto(c); }
  parar(k, goma) { const c = this.mio(k); if (c && !c.fuera && !c.llego && !c.pit) c.pide = c.pide === goma ? null : goma; }
  pizarra(k) { const c = this.mio(k); if (c && c.tizas && !c.pit && !c.llego && !c.fuera) { c.tizas--; c.piz = 1; this.di('pizarra', c); return true; } return false; }
  orden() { return [...this.C].sort((a, b) => (a.fuera - b.fuera) || (a.llego && b.llego ? a.llego - b.llego : a.llego ? -1 : b.llego ? 1 : b.av - a.av)); }
  paso(dt = 0.5) {
    if (this.fin) return; this.t += dt; const r = this.r, O = this.orden(), lead = O[0].av, ag = hayAgua(this.F, Math.max(0, lead)); if (ag !== this.agua) { this.agua = ag; this.di(ag ? 'llueve' : 'escampa'); } if (this.sc > 0 && (this.sc -= dt) <= 0) { this.sc = 0; this.di('verde'); }
    for (let n = 0; n < O.length; n++) {
      const c = O[n]; if (c.fuera || c.llego) continue; if (c.pit > 0) { c.pit -= dt; continue; } const p = quien(this.L, c.i), mia = c.i < 2 && !this.auto, lento = this.sc > 0, mal = this.agua !== (c.goma === 'm');
      let k = 1 + c.alma + [-0.009, 0, 0.0085][c.ritmo] - 0.028 * c.w * c.w - Math.max(0, c.w - 0.8) * 0.16 - (mal ? this.agua ? 0.085 : 0.035 : 0) - (this.agua ? 0.12 + 0.02 * (1 - p.cabeza / 100) : 0) - c.dano; if (c.piz > 0) { k += 0.03; c.piz -= dt / 90; } if (lento) k = !n || c.av > lead - n * 0.0036 - 0.001 ? 0.6 : 1.12; const d = k * dt / 90, v0 = Math.floor(c.av); let av = c.av + d;
      /* pasar cuesta: se puede si se frena mejor o se viene mucho más rápido */
      const e = O[n - 1]; if (e && !e.fuera && !e.llego && !e.pit && e.av > c.av && av > e.av - 0.0035 && c.pasa <= 0 && !lento) { const o = quien(this.L, e.i), q = 0.035 + (p.frenada - o.frenada) * 0.0011 + (c.ritmo - e.ritmo) * 0.025 + (c.piz > 0 ? 0.12 : 0) + (e.w - c.w) * 0.09 + (e.i < 2 && c.i < 2 ? 0.2 : 0); if (r() < q * dt) { c.pasa = 12; if (c.i < 2 || e.i < 2) this.di('pasa', c, e.i); } else av = Math.min(av, Math.max(c.av, e.av - 0.0035)); } c.pasa = Math.max(0, c.pasa - dt); if (lento && e && !e.pit && !e.fuera && !e.llego && e.av > c.av) av = Math.min(av, Math.max(c.av, e.av - 0.0035));
      c.w = Math.min(1.2, c.w + this.gasto(c) * d * (lento ? 0.4 : 1)); c.av = av; if (!lento && r() < (1.04 - p.cabeza / 100) * 0.00052 * [0.5, 1, 2][c.ritmo] * (c.w > 0.75 ? 2.4 : 1) * (this.agua ? 1.7 : 1) * dt * (av > 0.15 ? 1 : 0)) { if (r() < 0.11) { c.fuera = true; this.di('fuera', c); if (!this.sc && lead < VUELTAS - 2.5 && r() < 0.65) { this.sc = 170; this.di('auto'); } continue; } c.av -= r.entre(0.03, 0.07); this.di('error', c); }
      if (Math.floor(c.av) > v0 && c.av > 0.5) { const quedan = VUELTAS - c.av; if (c.av >= VUELTAS) { c.llego = this.t - (c.av - VUELTAS) * 90 / k; continue; } if (!mia && quedan > 1.2) { const malo = mal && (this.agua ? this.F.hasta : VUELTAS) - c.av > 1.6; if (malo || ((c.w > c.umbral || (lento && c.w > 0.34)) && quedan > 2.5)) c.pide = this.agua ? 'm' : 's'; } if (!mia) c.ritmo = quedan < 3 && c.w < 0.6 ? 2 : c.w > 0.7 ? 0 : 1; if (c.pide) { const j = Math.abs(c.w - X_GOMA) < 0.055; c.pit = r.entre(21, 24) - (j ? 8 : 0) - (c.i < 2 ? this.L.sede.boxes * 0.5 + (p.quim || 0) * 0.12 : 0); c.goma = c.pide; c.pide = null; c.w = 0; c.paradas++; if (c.i < 2) this.di(j ? 'justa' : 'entra', c); } }
    }
    if (this.C.every(c => c.fuera || c.llego) || this.t > 4000) this.fin = true;
  }
  termina() { this.auto = true; let n = 0; while (!this.fin && n++ < 9000) this.paso(); return this.orden().map(c => c.i); }
}
/* ── lo que deja la fecha ── */
export function cerrar(L, orden, fuera = []) {
  const g = [0, 0], F = { orden, fuera, pts: orden.map((i, n) => fuera.includes(i) ? 0 : PUNTOS[n]) }; orden.forEach((i, n) => { L.ptsP[i] += F.pts[n]; L.ptsE[equipoDe(i)] += F.pts[n]; if (i < 2) g[i] = n + 1; }); const mejor = Math.min(...g), mis = F.pts.reduce((a, p, n) => a + (orden[n] < 2 ? p : 0), 0); F.premio = 40 + mis * 22; F.pat = L.pat.pago; F.bono = mejor <= L.pat.meta ? L.pat.bono : 0; F.sueldos = L.mios[0].sueldo + L.mios[1].sueldo; F.multa = 0; const rz = azar('asu' + L.clase + L.semilla + '.' + L.temp + '.' + L.fecha); if (L.honra <= -4 && rz() < 0.16 - L.honra * 0.03) { F.multa = 220; L.ptsE[0] = Math.max(0, L.ptsE[0] - 8); L.honra += 3; } F.total = F.premio + F.pat + F.bono - F.sueldos - F.multa; L.caja += F.total;
  L.mios.forEach((p, k) => { p.animo = lim(Math.round(p.animo - 8 + (g[k] <= 3 ? 14 : g[k] <= 6 ? 7 : 0) - (L.caja < 0 ? 5 : 0)), 10, 100); if (g[k] <= 6) { const m = ['ritmo', 'frenada', 'cabeza'][(L.fecha + k) % 3]; p[m] = Math.min(97, p[m] + 1 + (p.joven || 0)); } p.quim = Math.min(8, (p.quim || 0) + 1); }); F.fama = mejor <= 3 ? 2 : mejor <= 6 ? 1 : 0; L.reg.vio = null; L.asu = rz() < 0.72 ? rz.ent(0, ASUNTOS.length - 1) : null; L.fuerza = L.fuerza.map((f, i) => +Math.min(1.05, f + 0.012 + i * 0.002).toFixed(3)); L.fecha++; L.jor = JORNADAS; L.ult = F; if (L.fecha >= FECHAS) { L.fase = 'fin'; L.asu = null; L.puesto = tablaE(L).findIndex(e => e.i === 0) + 1; L.gana = [2500, 1500, 1000, 600, 400, 250][L.puesto - 1]; if (L.puesto === 1) { L.copas++; F.fama += 10; } } return F;
}
export const tablaE = L => L.ptsE.map((p, i) => ({ i, p })).sort((a, b) => b.p - a.p || a.i - b.i); export const tablaP = L => L.ptsP.map((p, i) => ({ i, p })).sort((a, b) => b.p - a.p || a.i - b.i);
/* de un archivo ajeno solo entra lo que tiene la forma esperada */
export function leerLiga(q, clase) {
  try { const n = (v, a, b) => { if (typeof v !== 'number' || !isFinite(v)) throw 0; return lim(v, a, b); }, e = (v, a, b) => Math.round(n(v, a, b)), P = p => ({ n: String(p.n).replace(/[^\p{L} ]/gu, '').slice(0, 14) || 'Sol', ritmo: e(p.ritmo, 1, 99), frenada: e(p.frenada, 1, 99), cabeza: e(p.cabeza, 1, 99), animo: e(p.animo, 0, 100), sueldo: e(p.sueldo, 0, 999), quim: e(p.quim ?? 0, 0, 8), ...(p.joven ? { joven: 1 } : {}) }), l = (a, k, f) => { if (!Array.isArray(a) || a.length !== k) throw 0; return a.map(f); }; if (q.v !== 1 || !LIGAS.includes(clase) || !['firma', 'fecha', 'fin'].includes(q.fase)) return null;
    const L = { v: 1, clase, semilla: e(q.semilla, 1, 1e9), temp: e(q.temp, 1, 9999), fecha: e(q.fecha, 0, FECHAS), fase: q.fase, caja: e(q.caja, -1e6, 1e8), dev: Object.fromEntries(DEV.map(k => [k, e(q.dev[k], 0, 5)])), mios: l(q.mios, 2, P), otros: l(q.otros, 10, P), fuerza: l(q.fuerza, 5, v => n(v, 0, 1.05)), pat: null, sede: Object.fromEntries(SEDE.map(k => [k, e(q.sede?.[k] ?? 0, 0, 5)])), reg: { ala: e(q.reg?.ala ?? 2, 0, 4), dur: e(q.reg?.dur ?? 2, 0, 4), vio: Array.isArray(q.reg?.vio) ? [e(q.reg.vio[0], -1, 1), e(q.reg.vio[1], -1, 1)] : null }, asu: q.asu == null ? null : e(q.asu, 0, ASUNTOS.length - 1), honra: e(q.honra ?? 0, -10, 10), jor: e(q.jor, 0, JORNADAS), ptsE: l(q.ptsE, 6, v => e(v, 0, 999)), ptsP: l(q.ptsP, 12, v => e(v, 0, 999)), copas: e(q.copas, 0, 9999), auto: /^\w{1,20}$/.test(q.auto) ? q.auto : PRIMERO[clase], ult: null }; if (q.pat) L.pat = { n: CASAS.includes(q.pat.n) ? q.pat.n : CASAS[0], pago: e(q.pat.pago, 0, 9999), meta: e(q.pat.meta, 1, 12), bono: e(q.pat.bono, 0, 9999) };
    if (L.fase !== 'firma' && !L.pat) return null; if ((L.fase === 'fin') !== (L.fecha >= FECHAS)) return null; if (L.fase === 'fin') { L.puesto = e(q.puesto, 1, 6); L.gana = e(q.gana, 0, 9999); } return L;
  } catch { return null; }
}
