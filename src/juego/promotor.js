/* Punto de Fuga · juego/promotor.js — organizar carreras: se escoge clase, pista, hora, premio, seguridad y boleto, y la gente decide si va.
   Solo números, como el mánager. Un evento cabe en un código corto que otra persona puede correr igual. */
import { LIGAS, PISTAS, LUGAR, NOMBRES, EQUIPOS } from './manager.js';
import { vestir, SITIO, SECAS } from './niveles.js';
import { azar, lim } from '../nucleo/util.js';
export const PISTAS_E = [...Object.keys(PISTAS).slice(0, 14), 'sierra', ...Object.keys(PISTAS).slice(14)]; /* el orden manda en los códigos: lo nuevo va al final */
export const OPC = { c: LIGAS, m: PISTAS_E, f: ['carrera', 'elimina', 'duelo'], cielo: ['seco', 'variable', 'lluvia'], hora: ['dia', 'ocaso', 'noche'], v: [2, 3, 4, 5, 6, 8], n: [4, 6, 8, 10, 12], gradas: [0, 1, 2, 3, 4], seguro: [0, 1, 2, 3, 4], bolsa: [0, 1, 2, 3, 4], anuncio: [0, 1, 2, 3, 4], boleto: [5, 10, 15, 20, 25, 30, 40, 50, 60, 80] };
export const AFORO = [600, 1500, 4000, 9000, 20000], NIVELES = ['gradas', 'seguro', 'bolsa', 'anuncio'];
const GRADA = [30, 120, 380, 1000, 2700], SEG = [0, 45, 120, 260, 480], BOLSA = [0, 60, 180, 480, 1200], ANU = [0, 40, 110, 280, 640], GUSTO = { calle: 0.9, moto: 1, clasico: 0.95, stock: 1.15, lujo: 1.2, formula: 1.4, kart: 0.8, rally: 1.1, turismo: 1.1, resistencia: 1.3, ascenso: 1.1, electrica: 1.15, camion: 1.05, raid: 1.1 }, CUPO = { calle: 5, moto: 8, clasico: 10, stock: 18, lujo: 30, formula: 60, kart: 3, rally: 12, turismo: 16, resistencia: 45, ascenso: 26, electrica: 34, camion: 15, raid: 14 }, PELIGRO = { calle: 0.1, moto: 0.15, clasico: 0.07, stock: 0.13, lujo: 0.12, formula: 0.16, kart: 0.05, rally: 0.16, turismo: 0.1, resistencia: 0.12, ascenso: 0.13, electrica: 0.09, camion: 0.1, raid: 0.15 };
export const plan0 = () => ({ c: 'calle', m: 'garita', f: 'carrera', cielo: 'seco', hora: 'dia', v: 3, n: 8, gradas: 0, seguro: 2, bolsa: 0, anuncio: 1, boleto: 15, s: 1 + Math.floor(Math.random() * 9999) });
export const costos = p => ({ pista: 90 + (p.hora === 'noche' ? 70 : 0) + p.v * 6, gente: GRADA[p.gradas] + p.n * CUPO[p.c], seguro: SEG[p.seguro], bolsa: BOLSA[p.bolsa], anuncio: ANU[p.anuncio] });
export const total = o => Object.values(o).reduce((a, b) => a + b, 0);
export const riesgo = p => lim(PELIGRO[p.c] * (p.cielo === 'lluvia' ? 1.7 : p.cielo === 'variable' ? 1.25 : 1) * (p.hora === 'noche' ? 1.2 : 1) * (0.5 + p.n / 16) * (0.6 + p.v / 8) * [1.9, 1.1, 0.68, 0.42, 0.26][p.seguro], 0.01, 0.7);
export const interes = (p, fama) => (700 + fama * 34) * GUSTO[p.c] * (1 + 0.15 * p.bolsa) * (1 + 0.19 * p.anuncio) * ({ dia: 1, ocaso: 1.08, noche: 1.16 })[p.hora] * ({ seco: 1, variable: 0.9, lluvia: 0.72 })[p.cielo] * ({ carrera: 1, elimina: 1.1, duelo: 0.85 })[p.f] * (0.75 + p.n / 32) * 1.75 * Math.exp(-p.boleto / (20 + fama * 0.12));
const entra = (p, asis, fama) => ({ taquilla: Math.round(asis * p.boleto * 0.034), venta: Math.round(asis * 0.16), tele: fama >= 20 ? Math.round(fama * 3 * GUSTO[p.c]) : 0, marcas: 30 * p.anuncio + fama * 2 });
export function pronostico(p, fama) { const i = interes(p, fama), t = k => Math.round(Math.min(AFORO[p.gradas], i * k)), g = total(costos(p)); return { de: t(0.85), a: t(1.15), gasto: g, riesgo: riesgo(p), deja: [total(entra(p, t(0.85), fama)) - g, total(entra(p, t(1.15), fama)) - g] }; }
/* quiénes corren: salen de la semilla, así el código trae siempre la misma parrilla */
export function parrilla(p) { const r = azar('ev' + p.s + p.c), l = [...NOMBRES].sort(() => r() - 0.5).slice(0, p.f === 'duelo' ? 1 : p.n - 1); return l.map((nombre, i) => ({ nombre, col: EQUIPOS[(i + 1) % 6].c, fuerza: +(0.94 + r() * 0.13).toFixed(3), auto: null })).sort((a, b) => b.fuerza - a.fuerza); }
export const ambiente = p => SITIO[p.m] && (p.cielo !== 'lluvia' || SECAS.includes(p.m)) ? LUGAR[p.m] : p.cielo === 'lluvia' ? 'lluvia' : p.hora === 'noche' ? (p.c === 'formula' || p.c === 'lujo' ? 'neon' : 'sanjuan_noche') : p.hora === 'ocaso' ? 'costa' : LUGAR[p.m] || 'medellin';
/* para correrla uno mismo */
export function retoEvento(p, quien = 'e') { const G = parrilla(p), a = ambiente(p), q = vestir({ t: p.f, m: p.m, a, c: p.c, q: quien, r: G.length, v: p.v, semilla: p.s, tema: 'autopista', ...(p.cielo === 'lluvia' ? { piso: 0.84 } : p.cielo === 'variable' ? { piso: 0.93 } : {}) }, 55); q.v = p.f === 'elimina' ? undefined : p.v; if (SITIO[p.m] && p.c !== 'resistencia') q.hora = { dia: 10, ocaso: 17.4, noche: 22 }[p.hora]; q.tramo = p.c === 'rally' && p.f === 'carrera'; q.evento = { ...p }; q.parrilla = G; q.sale = G.length >> 1; return q; }
/* para verla desde la torre: el orden sale de la fuerza, la suerte y lo que pase */
export function celebrar(p, fama, n = 0, corrio = null) {
  const r = azar('fe' + p.s + '.' + n + p.c + p.m), asis = Math.round(Math.min(AFORO[p.gradas], interes(p, fama) * r.entre(0.85, 1.15))), orden = corrio || parrilla(p).map(o => [o.nombre, o.fuerza + r.entre(-0.05, 0.05)]).sort((a, b) => b[1] - a[1]).map(o => o[0]); let mal = 0; if (r() < riesgo(p)) { const x = r(); mal = x < 0.62 ? 1 : x < (p.seguro ? 0.96 : 0.84) ? 2 : 3; }
  const G = costos(p), I = entra(p, asis, fama), dano = Math.round([0, 60, 340, 950][mal] * (1 + fama / 45)), lleno = asis / AFORO[p.gradas], gusto = lim(Math.round(2 + (lleno > 0.75) + (p.bolsa > 1) + (p.n >= 10) - (p.boleto > 25 + fama * 0.5) - (lleno < 0.3) - [0, 0, 2, 4][mal] + r.entre(-0.4, 0.9)), 1, 5), fam = Math.round(lim([-3, -1, 1, 2, 4][gusto - 1] - [0, 0, 4, 12][mal], -15, 6));
  return { asis, lleno, orden, mal, G, I, dano, gusto, fama: fam, deja: total(I) - total(G) - dano };
}
export function anotar(E, p, R) { E.n++; E.caja += R.deja; E.fama = lim(E.fama + R.fama, 0, 100); E.hist.unshift({ c: p.c, m: p.m, asis: R.asis, deja: R.deja, gusto: R.gusto, mal: R.mal, cod: codigo(p) }); E.hist.length = Math.min(12, E.hist.length); }
/* el banco no deja a nadie sin la próxima carrera, pero no regala */
export const alcanza = (E, p) => E.caja + 500 >= total(costos(p));
/* ── el código ── */
const ORD = Object.keys(OPC); /* EX es el código de cuando había seis ligas y quince pistas; EY, el de ahora. Los dos se leen siempre */
const VIEJO = { ...OPC, c: OPC.c.slice(0, 6), m: OPC.m.slice(0, 15) }, MEDIO = { ...OPC, c: OPC.c.slice(0, 10) }; /* y EZ, el de las catorce ligas */
export function codigo(p) { const v = VIEJO.c.includes(p.c) && VIEJO.m.includes(p.m), w = MEDIO.c.includes(p.c), O = v ? VIEJO : w ? MEDIO : OPC; let n = BigInt(p.s); for (const k of ORD) n = n * BigInt(O[k].length) + BigInt(Math.max(0, O[k].indexOf(p[k]))); return (v ? 'EX' : w ? 'EY' : 'EZ') + n.toString(36).toUpperCase(); }
export function leerCodigo(t) { const m = /^\s*E([XYZ])([0-9A-Z]{4,16})\s*$/i.exec(String(t)); if (!m) return null; const O = { X: VIEJO, Y: MEDIO, Z: OPC }[m[1].toUpperCase()]; let n = 0n; for (const c of m[2].toLowerCase()) n = n * 36n + BigInt(parseInt(c, 36)); const p = {}; for (const k of [...ORD].reverse()) { const l = BigInt(O[k].length); p[k] = O[k][Number(n % l)]; n /= l; } p.s = Number(n); return p.s >= 1 && p.s <= 9999 ? p : null; }
/* del guardado solo entra lo que tiene la forma esperada */
export const eventos0 = () => ({ n: 0, caja: 1200, fama: 4, hist: [], plan: null });
export function leerEventos(q) {
  const E = eventos0(), n = (v, d, a, b) => typeof v === 'number' && isFinite(v) ? Math.round(lim(v, a, b)) : d; if (!q || typeof q !== 'object') return E; E.n = n(q.n, 0, 0, 1e6); E.caja = n(q.caja, 1200, -1e6, 1e8); E.fama = n(q.fama, 4, 0, 100); if (q.plan) { const p = { ...plan0(), s: n(q.plan.s, 1, 1, 9999) }; for (const k of ORD) if (OPC[k].includes(q.plan[k])) p[k] = q.plan[k]; E.plan = p; }
  if (Array.isArray(q.hist)) for (const h of q.hist.slice(0, 12)) if (h && LIGAS.includes(h.c) && PISTAS_E.includes(h.m)) E.hist.push({ c: h.c, m: h.m, asis: n(h.asis, 0, 0, 1e6), deja: n(h.deja, 0, -1e6, 1e6), gusto: n(h.gusto, 1, 1, 5), mal: n(h.mal, 0, 0, 3), cod: leerCodigo(h.cod) ? h.cod : null }); return E;
}
