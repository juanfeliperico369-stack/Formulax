/* Punto de Fuga · juego/diseno.js — los carros que inventa quien juega. Un diseño es forma, ingeniería y pintura; de ahí sale un vehículo
   igual a los del catálogo. La ingeniería reparte un cupo de puntos entre lo peor y lo mejor de su liga, así ninguno rompe el juego. */
import { DE, VEHICULOS, PRIMERO, CLASES, COSA } from './catalogo.js';
import { lim, mez } from '../nucleo/util.js';
export const FORMAS = { calle: ['compacto', 'sedan', 'cupe', 'musculo', 'camioneta', 'familiar', 'todoterreno'], clasico: ['clasico', 'descapotado', 'musculo', 'cuna'], moto: ['moto'], lujo: ['super', 'cupe', 'cuna'], stock: ['stock', 'musculo'], formula: ['formula'], avion: ['avion'], resistencia: ['prototipo', 'gt'], rally: ['rali', 'camioneta'], turismo: ['turismo', 'cupe'], kart: ['kart'], ascenso: ['formula'], electrica: ['formula'], camion: ['camion'], raid: ['raid', 'todoterreno'], arrancon: ['musculo', 'dragster'], lancha: ['lancha'] };
export const MEDIDAS = ['largo', 'ancho', 'alto', 'trompa', 'cabina', 'rueda'], EJES = ['vmax', 'ace', 'fre', 'agarre'], POR_LIGA = 3, PASOS = 6;
/* las medidas que se notan en cada silueta */
export const medidasDe = f => f === 'lancha' || f === 'dragster' ? ['largo', 'ancho'] : f === 'camion' ? ['largo', 'ancho', 'alto', 'rueda'] : f === 'moto' || f === 'avion' ? ['largo', 'ancho', 'alto', 'rueda'].slice(0, f === 'avion' ? 3 : 4) : f === 'formula' || f === 'kart' ? ['largo', 'ancho', 'trompa', 'rueda'] : MEDIDAS;
export const cupo = n => 12 + 3 * n, precioCupo = n => 600 + n * 700;
export const TOPE = Object.fromEntries(CLASES.map(c => [c, Object.fromEntries(EJES.map(k => [k, Math.max(...VEHICULOS.filter(v => v.clase === c && !v.marca).map(v => v[k]))]))]));
const SUGERIDOS = ['Guayacán', 'Turpial', 'Cucubano', 'Yagrumo', 'Barranquero', 'Chubasco', 'Bejuco', 'Zumbador', 'Ventarrón', 'Lucero'];
export const gastado = d => EJES.reduce((a, k) => a + d.p[k], 0);
export function nuevo(clase, n = 0) { return { id: '', clase, nombre: SUGERIDOS[(CLASES.indexOf(clase) * 3 + n) % 10], forma: FORMAS[clase][0], m: Object.fromEntries(MEDIDAS.map(k => [k, 0])), alero: ['formula', 'resistencia', 'turismo', 'ascenso', 'electrica'].includes(clase) ? 1 : 0, p: { vmax: 3, ace: 3, fre: 3, agarre: 3 }, c1: 'color.turquesa', c2: 'segundo.crema', pinta: 'pinta.banda', aro: 'aro.estrella', num: 7 }; }
/* la forma también corre: afilado y largo da punta; bajo y ancho, agarre; el alerón cambia una cosa por la otra */
export function fichaDiseno(d) {
  const b = DE[PRIMERO[d.clase]], t = TOPE[d.clase], f = { giro: b.giro, der: b.der }, m = d.m, a = d.alero; for (const k of EJES) f[k] = mez(b[k] * 0.97, t[k] * 1.02, d.p[k] / 10);
  f.vmax *= 1 - 0.005 * m.trompa + 0.003 * m.largo - 0.004 * m.ancho - 0.003 * m.alto + 0.004 * m.rueda - 0.011 * a; f.agarre *= 1 + 0.005 * m.ancho - 0.005 * m.alto + 0.011 * a; f.ace *= 1 - 0.006 * m.rueda - 0.004 * m.largo + 0.003 * m.trompa; f.fre *= 1 + 0.003 * m.ancho - 0.003 * m.largo; f.giro *= 1 - 0.012 * m.largo - 0.004 * m.cabina; f.der = lim(f.der - 0.025 * m.cabina, 0.05, 1); return f;
}
export function carroDe(d) { const c = COSA[d.c1]?.dato ?? 0x3fb8b0; return { ...fichaDiseno(d), id: d.id || 'mio0', clase: d.clase, forma: d.forma, color: c, nombre: d.nombre, precio: 0, mio: true, molde: d.m, alero: d.alero, numero: d.num, piel: { c1: c, c2: COSA[d.c2]?.dato, c3: 0xf4c534, pinta: d.pinta.slice(6), aro: d.aro.slice(4) } }; }
/* los diseños entran al mismo directorio que los demás carros, pero no a la lista de rivales */
export function inscribir(l) { for (const k in DE) if (DE[k].mio) delete DE[k]; for (const d of l) DE[d.id] = carroDe(d); }
export const libreId = l => { let n = 1; while (l.some(d => d.id === 'mio' + n)) n++; return 'mio' + n; };
/* el código para compartir: 20 letras y cifras, sin texto libre */
const B = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', CAMPOS = [['c1', 'color'], ['c2', 'segundo'], ['pinta', 'pinta'], ['aro', 'aro']], op = Object.fromEntries(CAMPOS.map(([, t]) => [t, Object.keys(COSA).filter(i => COSA[i].tipo === t)])), suma = s => B[[...s].reduce((a, c, i) => (a + B.indexOf(c) * (i + 3)) % 31, 7)];
export function codigo(d) { const s = [CLASES.indexOf(d.clase), FORMAS[d.clase].indexOf(d.forma), ...MEDIDAS.map(k => d.m[k] + 4), d.alero, ...EJES.map(k => d.p[k]), ...CAMPOS.map(([k, t]) => op[t].indexOf(d[k])), d.num >> 4, d.num & 15].map(n => B[n]).join(''); return 'X' + s + suma(s); }
export function deCodigo(t) {
  const s = String(t).toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'); if (s.length !== 21 || s[0] !== 'X' || suma(s.slice(1, 20)) !== s[20]) return null; const n = [...s.slice(1, 20)].map(c => B.indexOf(c)), clase = CLASES[n[0]], d = clase && nuevo(clase, n.reduce((a, b) => a + b, 0) % 10); if (!d || !FORMAS[clase][n[1]]) return null; d.forma = FORMAS[clase][n[1]]; MEDIDAS.forEach((k, i) => { d.m[k] = n[2 + i] - 4; }); d.alero = n[8]; EJES.forEach((k, i) => { d.p[k] = n[9 + i]; }); CAMPOS.forEach(([k, t], i) => { d[k] = op[t][n[13 + i]]; }); d.num = n[17] * 16 + n[18]; if (d.num > 99 || d.alero > 3 || CAMPOS.some(([k]) => !d[k]) || MEDIDAS.some(k => Math.abs(d.m[k]) > 4) || EJES.some(k => d.p[k] > 10)) return null; return d;
}
export const ajusta = (d, max) => { while (gastado(d) > max) d.p[EJES.reduce((a, k) => d.p[k] > d.p[a] ? k : a, 'vmax')]--; return d; };
export const limpiaNombre = t => String(t ?? '').replace(/[^\p{L}\p{N}\p{M} .'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);
const ent = (v, a, b, d = 0) => typeof v === 'number' && isFinite(v) ? Math.round(lim(v, a, b)) : d;
/* de un archivo ajeno solo entra lo que tiene la forma esperada */
export function leerDisenos(l) {
  const s = []; if (!Array.isArray(l)) return s; for (const q of l.slice(0, 60)) { if (!q || !CLASES.includes(q.clase) || !/^mio\d{1,3}$/.test(q.id) || s.some(d => d.id === q.id) || s.filter(d => d.clase === q.clase).length >= POR_LIGA) continue; const d = nuevo(q.clase); d.id = q.id; d.nombre = limpiaNombre(q.nombre) || d.nombre; if (FORMAS[q.clase].includes(q.forma)) d.forma = q.forma; for (const k of MEDIDAS) d.m[k] = ent(q.m?.[k], -4, 4); d.alero = ent(q.alero, 0, 3); d.num = ent(q.num, 0, 99, 7); for (const k of EJES) d.p[k] = ent(q.p?.[k], 0, 10); ajusta(d, cupo(PASOS)); for (const [k, t] of [['c1', 'color'], ['c2', 'segundo'], ['pinta', 'pinta'], ['aro', 'aro']]) if (COSA[q[k]]?.tipo === t) d[k] = q[k]; s.push(d); } return s;
}
