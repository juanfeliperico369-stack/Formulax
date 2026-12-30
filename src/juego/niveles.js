/* Fórmula X · juego/niveles.js — los cien niveles: diez temporadas de diez. Los textos van en idiomas/ en el mismo orden.
   tipo: carrera · duelo · reloj · derrape · elimina · leccion (en pista) — entrega · fuga · caza (en ciudad) — vuelo (en el aire)
   q: quién maneja (e Elías, d Dariel) · m: trazado o ciudad · a: ambiente · c: clase de vehículo */
import { azar, lim } from '../nucleo/util.js';
export const TEMPORADAS = [
  { a: 'sanjuan', c: 'calle', color: 0xff7f6b, tema: 'plena' }, { a: 'sanjuan_noche', c: 'calle', color: 0xc0456b, tema: 'montuno' }, { a: 'nuevayork', c: 'calle', color: 0xe28a3c, tema: 'noche' }, { a: 'medellin', c: 'moto', color: 0x5fa06a, tema: 'plena' }, { a: 'barcelona', c: 'clasico', color: 0xd9a86c, tema: 'montuno' },
  { a: 'ovalo', c: 'stock', color: 0xd8433c, tema: 'autopista' }, { a: 'costa', c: 'lujo', color: 0x3f8fb0, tema: 'noche' }, { a: 'bosque', c: 'formula', color: 0x8a9a45, tema: 'maquina' }, { a: 'neon', c: 'formula', color: 0x8a4fd0, tema: 'maquina' }, { a: 'sanjuan', c: 'formula', color: 0xf4c534, tema: 'duelo' },
];
const L = (t, m, o = {}) => ({ t, m, ...o });
const D = { q: 'd' }, N = { a: 'sanjuan_noche' };
const TABLA = [
  /* 1 · San Juan: el robo */
  L('leccion', 'garita', { ...N, x: 3, hito: 'garita', facil: 1 }), L('fuga', 'sanjuan', { ...N, s: 45, pol: 2 }), L('entrega', 'sanjuan', { p: 2 }), L('reloj', 'salon', { v: 2 }), L('duelo', 'caleta', { v: 2, mar: 1 }), L('leccion', 'salon', { ...D, x: 6, reves: 1 }), L('carrera', 'caleta', { r: 5, v: 2, mar: 1 }), L('derrape', 'garita', { a: 'lluvia', piso: 0.8 }), L('entrega', 'sanjuan', { ...D, p: 3, vh: 'coqui' }), L('carrera', 'garita', { r: 5, v: 3, hito: 'garita', jefe: 1 }),
  /* 2 · San Juan de noche: la deuda */
  L('carrera', 'muelle', { r: 6, v: 2 }), L('leccion', 'terraza', { ...D, x: 8 }), L('fuga', 'sanjuan', { s: 60, pol: 3 }), L('elimina', 'salon', { r: 6, espejo: 1 }), L('entrega', 'sanjuan', { p: 4 }), L('duelo', 'garita', { ...D, v: 2, espejo: 1, rv: 'elias' }), L('caza', 'sanjuan', { g: 5 }), L('derrape', 'corniche', { mar: 1 }), L('reloj', 'muelle', { ...D, v: 2, reves: 1 }), L('carrera', 'puente', { r: 7, v: 2, jefe: 1, hito: 'puente' }),
  /* 3 · Nueva York: el Concesionario */
  L('entrega', 'nuevayork', { p: 3 }), L('carrera', 'avenida', { r: 6, v: 2 }), L('fuga', 'nuevayork', { ...D, s: 65, pol: 4 }), L('duelo', 'puente', { v: 2, hito: 'puente', espejo: 1 }), L('leccion', 'muelle', { ...D, x: 10, espejo: 1 }), L('caza', 'nuevayork', { g: 6 }), L('elimina', 'avenida', { r: 7, espejo: 1 }), L('vuelo', 'nuevayork', { ...D, aros: 14 }), L('carrera', 'muelle', { ...D, r: 7, v: 3, reves: 1 }), L('duelo', 'avenida', { v: 3, reves: 1, jefe: 1 }),
  /* 4 · Medellín: la montaña */
  L('carrera', 'sierra', { ...D, r: 5, semilla: 41 }), L('entrega', 'medellin', { p: 4 }), L('derrape', 'sierra', { semilla: 7, c: 'calle' }), L('duelo', 'sierra', { ...D, semilla: 23, rv: 'vera' }), L('fuga', 'medellin', { s: 70, pol: 4 }), L('leccion', 'terraza', { x: 12, reves: 1, c: 'calle' }), L('carrera', 'terraza', { ...D, r: 7, v: 3 }), L('caza', 'medellin', { g: 6 }), L('reloj', 'sierra', { semilla: 77, c: 'calle' }), L('duelo', 'sierra', { semilla: 101, rv: 'vera', jefe: 1, n: 12 }),
  /* 5 · Barcelona: los clásicos */
  L('carrera', 'corniche', { r: 6, v: 2, mar: 1 }), L('entrega', 'barcelona', { p: 4, vh: 'abuelo' }), L('leccion', 'ribera', { ...D, x: 12 }), L('elimina', 'corniche', { r: 7, espejo: 1, mar: 1 }), L('fuga', 'barcelona', { ...D, s: 75, pol: 5 }), L('duelo', 'terraza', { espejo: 1, v: 3, hito: 'torres' }), L('derrape', 'caleta', { ...D, espejo: 1, mar: 1 }), L('reloj', 'ribera', { v: 2, reves: 1 }), L('caza', 'barcelona', { ...D, g: 7 }), L('carrera', 'ribera', { r: 9, v: 3, jefe: 1, hito: 'torres' }),
  /* 6 · El óvalo */
  L('carrera', 'ovalo', { r: 9, v: 4 }), L('elimina', 'triovalo', { ...D, r: 9 }), L('leccion', 'herradura', { x: 14 }), L('carrera', 'triovalo', { r: 11, v: 4, reves: 1 }), L('duelo', 'ovalo', { ...D, v: 5, rv: 'elias' }), L('caza', 'nuevayork', { g: 7, c: 'calle' }), L('reloj', 'triovalo', { v: 3 }), L('carrera', 'parque', { ...D, r: 9, v: 3 }), L('elimina', 'ovalo', { r: 11, reves: 1 }), L('carrera', 'triovalo', { r: 11, v: 6, jefe: 1, pits: 1 }),
  /* 7 · La costa: el lujo */
  L('carrera', 'corniche', { r: 7, v: 3, mar: 1, reves: 1 }), L('entrega', 'barcelona', { p: 5, a: 'costa' }), L('vuelo', 'costa', { aros: 18 }), L('duelo', 'caleta', { ...D, v: 3, mar: 1, reves: 1 }), L('fuga', 'barcelona', { s: 80, pol: 6, a: 'neon' }), L('derrape', 'corniche', { a: 'neon' }), L('leccion', 'caleta', { ...D, x: 16, mar: 1, espejo: 1 }), L('elimina', 'terraza', { r: 9, reves: 1 }), L('caza', 'barcelona', { g: 8, a: 'costa' }), L('duelo', 'corniche', { v: 4, mar: 1, espejo: 1, rv: 'bruno', jefe: 1 }),
  /* 8 · El bosque: los monoplazas */
  L('leccion', 'parque', { x: 12 }), L('reloj', 'parque', { ...D, v: 3, espejo: 1 }), L('carrera', 'parque', { r: 9, v: 4 }), L('carrera', 'herradura', { ...D, r: 9, v: 4 }), L('duelo', 'ribera', { v: 3, espejo: 1, rv: 'vera' }), L('leccion', 'ribera', { x: 18, a: 'lluvia', piso: 0.82 }), L('vuelo', 'bosque', { ...D, aros: 20 }), L('elimina', 'herradura', { r: 11, espejo: 1 }), L('carrera', 'parque', { ...D, r: 11, v: 5, reves: 1, pits: 1 }), L('duelo', 'parque', { v: 4, rv: 'dariel', jefe: 1 }),
  /* 9 · La vuelta al mundo */
  L('carrera', 'avenida', { r: 11, v: 5 }), L('carrera', 'herradura', { ...D, r: 11, v: 5, a: 'lluvia', piso: 0.82 }), L('reloj', 'ultima', { v: 2, a: 'medellin' }), L('duelo', 'puente', { v: 4, rv: 'vera' }), L('fuga', 'nuevayork', { ...D, s: 90, pol: 6, c: 'lujo' }), L('elimina', 'avenida', { r: 11, reves: 1 }), L('carrera', 'triovalo', { r: 11, v: 7, a: 'ovalo', pits: 1 }), L('carrera', 'corniche', { ...D, r: 11, v: 5, a: 'costa', mar: 1, pits: 1 }), L('caza', 'nuevayork', { g: 9, c: 'lujo' }), L('carrera', 'puente', { r: 11, v: 6, pits: 1, jefe: 1 }),
  /* 10 · San Juan: la última carrera */
  L('entrega', 'sanjuan', { p: 5, vh: 'coqui' }), L('leccion', 'caleta', { ...D, x: 20, mar: 1 }), L('derrape', 'garita', { c: 'calle', reves: 1 }), L('vuelo', 'sanjuan', { aros: 24 }), L('duelo', 'terraza', { v: 3, rv: 'vera' }), L('fuga', 'sanjuan', { ...N, s: 100, pol: 7, c: 'calle' }), L('reloj', 'ultima', { ...D, v: 3 }), L('elimina', 'muelle', { r: 11, reves: 1 }), L('carrera', 'ultima', { r: 11, v: 5, pits: 1, reves: 1 }), L('carrera', 'ultima', { r: 11, v: 7, pits: 1, final: 1, jefe: 1, rv: 'otro', hito: 'garita' }),
];
const BARRIO = { sanjuan: 'casa', sanjuan_noche: 'casa', nuevayork: 'rascacielos', medellin: 'ladrillo', barcelona: 'ensanche', costa: 'ensanche', neon: 'rascacielos', ovalo: 'casa', bosque: 'casa', lluvia: 'casa' }, FLORA = { sanjuan: 'tropico', sanjuan_noche: 'tropico', barcelona: 'medi', costa: 'medi', bosque: 'bosque', lluvia: 'bosque', ovalo: 'bosque' };
export const EN_CIUDAD = ['entrega', 'fuga', 'caza', 'libre'];
/* el mundo es uno solo: cada capítulo empieza en una esquina de alguna de las cuatro ciudades */
export const CIUDADES4 = [['sanjuan', 1, 0], ['nuevayork', 21, 2], ['medellin', 31, 3], ['barcelona', 41, 4]];
const CASA = ['sanjuan', 'sanjuan', 'nuevayork', 'medellin', 'barcelona', 'nuevayork', 'barcelona', 'medellin', 'nuevayork', 'sanjuan'];
export const ciudadDe = n => CASA[lim(Math.floor((n - 1) / 10), 0, 9)];
/* un nivel listo para jugarse; n va de 1 a 100 */
export function vestir(q, n) { const T = Math.floor((n - 1) / 10), t = TEMPORADAS[lim(T, 0, 9)], a = q.a || t.a, formal = ['stock', 'formula'].includes(q.c || t.c); return { q: 'e', c: t.c, tema: t.tema, semilla: n * 13, ...q, v: q.final ? 5 : q.v ? Math.max(1, Math.min(4, Math.round(q.v * 0.68))) : undefined, a, n, temp: T, trazado: q.m, barrio: BARRIO[a], flora: FLORA[a] || 'copa', pista: formal, urbano: formal ? (a === 'bosque' || a === 'ovalo' || a === 'lluvia' ? 0.12 : 0.55) : a === 'nuevayork' || a === 'neon' ? 0.95 : q.m === 'sierra' ? 0.35 : 0.72, cerros: { medellin: 90, costa: 45, bosque: 24, sanjuan: 16, sanjuan_noche: 16 }[a] ?? 8, alto: q.m === 'ovalo' || q.m === 'triovalo' ? 0.5 : { medellin: 12, costa: 11, barcelona: 8, bosque: 7, nuevayork: 2 }[a] ?? 5, baja: 70, angosta: q.m === 'sierra', ancho: q.ancho ?? (q.m === 'sierra' ? 5.2 : formal ? undefined : 6.6) }; }
export const nivel = n => vestir(TABLA[n - 1], n);
export const TOTAL = TABLA.length;
/* dificultad de los rivales: sube con el nivel y con el ajuste (0 paseo, 1 normal, 2 fiera) */
export const destreza = (n, dif) => lim(0.74 + 0.0021 * Math.min(n, 100) + (n > 100 ? 0.02 : 0) + [-0.1, 0, 0.055][dif], 0.55, 1.03);
/* el encargo de la semana: cambia el lunes, con el calendario de cada quien, y no necesita servidor */
export function semana(d = new Date()) { const dia = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + 3, n = Math.floor(dia / 7); return { s: 1 + (n * 7919) % 999983, quedan: 7 - dia % 7 }; }
/* lo que sigue para siempre: con la misma semilla sale el mismo encargo */
export function sinfin(s) {
  const r = azar('sinfin' + s), clases = ['calle', 'calle', 'moto', 'clasico', 'lujo', 'stock', 'formula'], t = r.de(['carrera', 'carrera', 'duelo', 'reloj', 'derrape', 'elimina', 'leccion', 'entrega', 'fuga', 'caza', 'vuelo']), amb = r.de(['sanjuan', 'sanjuan_noche', 'nuevayork', 'medellin', 'barcelona', 'costa', 'bosque', 'neon', 'lluvia', 'ovalo']), ciu = r.de(['sanjuan', 'nuevayork', 'medellin', 'barcelona']); let c = r.de(clases);
  const q = { t, a: EN_CIUDAD.includes(t) ? (ciu === 'sanjuan' && r() < 0.5 ? 'sanjuan_noche' : ciu) : amb, c, semilla: s, q: r() < 0.5 ? 'e' : 'd', reves: r() < 0.5, espejo: r() < 0.5 };
  if (EN_CIUDAD.includes(t)) { q.m = ciu; if (['stock', 'formula'].includes(c)) q.c = 'lujo'; q.p = r.ent(3, 6); q.s = r.ent(50, 110); q.pol = r.ent(3, 7); q.g = r.ent(5, 9); } else if (t === 'vuelo') { q.m = amb; q.aros = r.ent(14, 26); } else { q.m = c === 'stock' ? r.de(['ovalo', 'triovalo', 'parque']) : r() < 0.45 ? 'azar' : c === 'formula' ? r.de(['parque', 'ribera', 'herradura', 'ultima', 'puente']) : r.de(['garita', 'caleta', 'muelle', 'terraza', 'corniche', 'avenida', 'salon', 'sierra']); if (c === 'formula' && t === 'derrape') q.c = 'calle'; q.r = r.ent(5, 11); q.v = r.ent(2, 4); q.x = r.ent(8, 18); if (amb === 'lluvia') q.piso = 0.82; if (['costa', 'sanjuan'].includes(amb) && q.m !== 'sierra') q.mar = 1; if (q.m === 'sierra') q.v = 1; }
  return { ...vestir(q, 101 + Math.floor(r() * 40)), temp: r.ent(0, 9), libreto: [r.ent(0, 9), r.ent(0, 9), r.ent(0, 9)], semillaSinfin: s };
}
