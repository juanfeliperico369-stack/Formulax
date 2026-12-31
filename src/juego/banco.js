/* Punto de Fuga · juego/banco.js — el banco de ingeniería. La fórmula de un carro son seis decisiones que se pagan entre ellas, y el tuneo
   son los reglajes y las piezas que cualquiera le pone a lo que ya tiene. Las cuentas son las de verdad:
   P = pme·V·n/1200 (kW, bar, litros y vueltas por minuto), v = ∛(2Pη/ρCdA), a = F/m, v = √(a·r) y d = v²/2b. */
import { crearCuerpo, mover, PASO } from './fisica.js';

import { lim } from '../nucleo/util.js';

/* ── la fórmula: lo de la primera fila cuesta y tiene que sumar cero; el ala se cobra sola en velocidad ── */
export const PAGAN = ['cil', 'rpm', 'tur', 'peso', 'goma'], RECETA = [...PAGAN, 'ala'], PASOX = 4, RECETAS = 12;
export const receta0 = () => Object.fromEntries(RECETA.map(k => [k, 0]));
export const debe = x => PAGAN.reduce((a, k) => a + x[k], 0);
/* litros (o voltios), vueltas por minuto, kilos y CdA de la primera de cada liga */
const REF = { calle: [1.4, 6200, 1120, 0.64], clasico: [2.8, 4800, 1390, 0.8], moto: [0.4, 10500, 245, 0.36], lujo: [4, 8000, 1430, 0.7], stock: [5.8, 8600, 1500, 0.74], formula: [2.4, 14000, 740, 1.15], avion: [5.2, 2700, 890, 0.62], resistencia: [3.4, 9000, 1050, 0.95], rally: [1.6, 7500, 1230, 0.78], turismo: [2, 8200, 1210, 0.74], kart: [0.125, 14500, 165, 0.62], ascenso: [2, 9800, 660, 1.05], electrica: [800, 19000, 850, 0.95], camion: [12.9, 2400, 5400, 4.6], raid: [3, 6000, 1950, 1.5], arrancon: [8.2, 8400, 1060, 0.62], lancha: [6.2, 5600, 1700, 1.6] };
const ETA = 0.88, RHO = 1.2;
const veces = x => { const p = (1 + 0.04 * x.cil) * (1 + 0.03 * x.rpm) * (1 + 0.05 * x.tur), m = 1 + 0.012 * x.cil + 0.01 * x.tur - 0.02 * x.peso, cd = 1 + 0.025 * x.ala + 0.006 * x.goma; return { p, m, cd }; };
/* de la fórmula al carro */
export function conFormula(f, x) {
  if (!x) return f; const { p, m, cd } = veces(x), k = v => lim(v, 0.88, 1.12); f.vmax *= k(Math.cbrt(p / cd)); f.ace *= k(Math.sqrt(p) / m * (1 - 0.004 * x.rpm)); f.fre *= k((1 + 0.01 * x.goma) / (1 + (m - 1) * 0.45)); f.agarre *= k((1 + 0.012 * x.goma) * (1 + 0.009 * x.ala) / (1 + (m - 1) * 0.3)); f.giro *= 1 - 0.005 * x.tur - (m - 1) * 0.3; return f;
}
/* los números que se escriben en la hoja; `f` ya trae la fórmula puesta */
export function hojaDe(clase, f, x = receta0()) { const [V, n, kg, C] = REF[clase], q = veces(x), v = Math.min(f.vmax, 150), cda = C * q.cd, kW = 0.5 * RHO * cda * v ** 3 / ETA / 1000, vol = V * (1 + 0.04 * x.cil), rpm = n * (1 + 0.03 * x.rpm), e = clase === 'electrica'; return { e, V: vol, rpm: Math.round(rpm / 50) * 50, kg: Math.round(kg * q.m), cda, kW, hp: kW * 1.341, pme: e ? 0 : kW * 1200 / (vol * rpm), I: e ? kW * 1000 / vol : 0, v }; }
/* la prueba de pista: el mismo paso de física del juego, en línea recta */
export function prueba(f) { const c = crearCuerpo(f); let t = 0, t100 = null; for (; t < 40 && t100 == null; t += PASO) { mover(c, { dir: 0, gas: 1, freno: 0 }, PASO); if (c.v >= 27.78) t100 = t; } const x = c.z; let n = 0; while (c.v > 0.3 && n++ < 1200) mover(c, { dir: 0, gas: 0, freno: 1 }, PASO); return { t100, frena: t100 == null ? null : c.z - x, curva: Math.sqrt(f.agarre * 40) }; }

/* ── el tuneo: seis reglajes que dan por un lado y quitan por el otro, y las piezas que se ven ── */
export const REGLAJES = ['caja', 'sus', 'dur', 'pre', 'rep', 'dif'], PASOR = 3;
/* cuántas versiones hay de cada pieza; cero es la de fábrica */
export const PIEZAS = { al: 4, lab: 2, fal: 2, anc: 3, cap: 3, esc: 3, vid: 3, fa: 2, neo: 6, cai: 3, rin: 2, ca: 8, aca: 2, pon: 2, cub: 2 };
export const piezasDe = f => ({ formula: ['al', 'pon', 'cub', 'cai', 'rin', 'ca', 'aca'], moto: ['rin', 'ca', 'aca', 'vid'], kart: ['rin', 'ca', 'aca'], camion: ['al', 'rin', 'ca', 'aca', 'vid'], dragster: ['ca', 'aca'], lancha: ['aca', 'vid'], avion: ['aca', 'vid'], prototipo: ['al', 'neo', 'cai', 'rin', 'ca', 'aca', 'vid', 'fa'], descapotado: ['al', 'lab', 'fal', 'anc', 'cap', 'esc', 'fa', 'neo', 'cai', 'rin', 'ca', 'aca'], rali: ['lab', 'fal', 'anc', 'cap', 'esc', 'vid', 'fa', 'neo', 'cai', 'rin', 'ca', 'aca'] })[f] || ['al', 'lab', 'fal', 'anc', 'cap', 'esc', 'vid', 'fa', 'neo', 'cai', 'rin', 'ca', 'aca'];
export const reglajesDe = f => f === 'avion' || f === 'lancha' ? ['caja', 'dur', 'rep'] : REGLAJES;
export const tuneo0 = () => Object.fromEntries([...REGLAJES, ...Object.keys(PIEZAS)].map(k => [k, 0]));
export const ROSCAS = [null, 0x1b1c20, 0xe9ebee, 0xc9a44a, 0x8a5a34, 0xc23a34, 0x3f6fc0, 0x5fa06a, 0xe98a3c], NEONES = [null, 0x5df2e6, 0xff4fa0, 0x9dff7a, 0xffd34a, 0x8a7aff, 0xff5a3a];
export function conTuneo(f, v, k) {
  if (!k) return f; const a = k.al ? k.al - 1 - (v.alero || 0) : 0; f.vmax *= (1 - 0.013 * k.caja) * (1 + 0.005 * k.pre) * (1 - 0.003 * k.sus) * (1 - 0.011 * a) * (1 - 0.004 * k.anc); f.ace *= (1 + 0.02 * k.caja) * (1 + 0.006 * k.dif) * (1 - 0.005 * k.rin); f.fre *= (1 + 0.014 * k.rep) * (1 + 0.006 * k.sus) * (1 - 0.006 * k.cai);
  f.agarre *= (1 - 0.007 * k.sus) * (1 - 0.006 * k.dur) * (1 - 0.007 * k.pre) * (1 + 0.011 * a) * (1 + 0.005 * k.cai) * (1 + 0.004 * k.anc); f.giro *= (1 + 0.018 * k.dur) * (1 - 0.014 * k.rep) * (1 - 0.01 * k.dif) * (1 + 0.006 * k.rin); f.der = lim(f.der + 0.06 * k.dif, 0.05, 1); return f;
}
const ent = (v, a, b) => typeof v === 'number' && isFinite(v) ? Math.round(lim(v, a, b)) : 0;
export function leerTuneo(q) { if (!q || typeof q !== 'object') return null; const k = tuneo0(); for (const r of REGLAJES) k[r] = ent(q[r], -PASOR, PASOR); for (const p in PIEZAS) k[p] = ent(q[p], 0, PIEZAS[p]); return Object.values(k).some(Boolean) ? k : null; }
export function leerReceta(q) { if (!q || typeof q !== 'object') return null; const x = receta0(); for (const r of RECETA) x[r] = ent(q[r], -PASOX, PASOX); while (debe(x) > 0) { const k = PAGAN.reduce((a, b) => x[b] > x[a] ? b : a); x[k]--; } return Object.values(x).some(Boolean) ? x : null; }

/* ── el plano: cuánto se corre cada punto del dibujo. h: alturas de la lata de cola a trompa; w: medias anchuras; t: el lugar de los
   cuatro puntos del vidrio; a: las dos alturas del techo ── */
export const PLANO = { h: 7, w: 7, t: 4, a: 2 }, PASOP = 4;
export const plano0 = () => Object.fromEntries(Object.entries(PLANO).map(([k, n]) => [k, Array(n).fill(0)]));
export function leerPlano(q) { if (!q || typeof q !== 'object') return null; const p = plano0(); let hay = 0; for (const k in PLANO) for (let i = 0; i < PLANO[k]; i++) hay |= p[k][i] = ent(q[k]?.[i], -PASOP, PASOP); return hay ? p : null; }
const media = l => l.reduce((a, b) => a + b, 0) / l.length;
/* más frente es más aire que empujar; más ancho abajo es más apoyo */
export function conPlano(f, p) { if (!p) return f; const h = media(p.h) + media(p.a) * 0.5, w = media(p.w); f.vmax *= 1 - 0.005 * h - 0.004 * w; f.agarre *= 1 + 0.005 * w - 0.004 * h; return f; }
/* las muestras de color para el tuneo */
export const muestraDe = (k, n) => k === 'ca' ? ROSCAS[n] : k === 'neo' ? NEONES[n] : null;

