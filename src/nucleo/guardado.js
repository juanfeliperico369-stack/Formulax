/* Punto de Fuga · nucleo/guardado.js — la partida es de quien juega: vive en su aparato y se puede sacar y traer como texto. */
import { COSAS, COSA, CLASES, DE, PRIMERO } from '../juego/catalogo.js';
import { leerDisenos, inscribir, limpiaNombre, PASOS } from '../juego/diseno.js';
import { leerTuneo, leerReceta, RECETAS } from '../juego/banco.js';
import { leerLiga, LIGAS } from '../juego/manager.js';
import { eventos0, leerEventos } from '../juego/promotor.js';
import { TOTAL } from '../juego/niveles.js';
import { lim } from './util.js';
const CLAVE = 'formulax.v1';
const base = () => ({ v: 1, nivel: 1, notas: {}, chavos: 300, exp: 0, vehiculos: Object.values(PRIMERO).filter(id => id === 'coqui'), mejoras: {}, cosas: COSAS.filter(c => c.gana === 'libre').map(c => c.id), puesto: { clase: { calle: 'coqui' }, segundo: 'segundo.crema', aro: 'aro.liso', tiza: 'tiza.blanca', ropa: 'ropa.camisa', pito: 'pito.corto', estilo: 'estilo.real', tablero: 'tablero.tiza', color: null, pinta: null }, marcas: {}, cuenta: { x: 0, xb: 0, choques: 0, derrape: 0, km: 0, ganadas: 0, fugas: 0, aros: 0, anuncios: 0, sinfin: 0, tiempo: 0 }, estiloD: { precision: 0.5, riesgo: 0.4, limpio: 0.6, n: 0 }, mejor: {}, vistos: {}, tesoros: {}, todo: false, final: null, apodo: '', arte: 2, disenos: [], tuneo: {}, recetas: [], cupo: {}, ligas: {}, prestigio: 0, eventos: eventos0(), mundo: { m: 'sanjuan', c: 'calle', x: 0, z: 0, h: 0 },
  aj: { idioma: null, dif: 1, control: 'volante', vista: 'tercera', musica: 0.55, efectos: 0.8, calidad: 'auto', vibrar: true, zurdo: false, ayudaDir: 0.35, ayudaFreno: false, unDedo: false, oido: false, dalto: 0, contraste: false, letra: 1, movimiento: true, ritmo: 1, botones: 1, linea: true, kmh: true, grafica: 3, nombres: true } });
export let P = base();
const num = (v, d, a = -1e12, b = 1e12) => typeof v === 'number' && isFinite(v) ? lim(v, a, b) : d;
/* se lee con cuidado: de un archivo ajeno solo entra lo que tiene la forma esperada */
export function sanear(q) {
  const b = base(); if (!q || typeof q !== 'object' || q.v !== 1) return null; b.nivel = Math.round(num(q.nivel, 1, 1, TOTAL + 1)); b.chavos = Math.round(num(q.chavos, 0, 0, 1e9)); b.exp = Math.round(num(q.exp, 0, 0, 1e9));
  b.disenos = leerDisenos(q.disenos); const hay = id => (Object.hasOwn(DE, id) && !DE[id].mio && DE[id]) || b.disenos.find(d => d.id === id); for (const c of CLASES) if (q.cupo?.[c]) b.cupo[c] = Math.round(num(q.cupo[c], 0, 0, PASOS)); for (const c of LIGAS) { const L = q.ligas?.[c] && leerLiga(q.ligas[c], c); if (L) b.ligas[c] = L; } b.prestigio = Math.round(num(q.prestigio, 0, 0, 1e6)); b.eventos = leerEventos(q.eventos); const M = q.mundo; if (M && ['sanjuan', 'nuevayork', 'medellin', 'barcelona'].includes(M.m)) b.mundo = { m: M.m, c: ['calle', 'clasico', 'moto', 'lujo'].includes(M.c) ? M.c : 'calle', x: num(M.x, 0, -690, 4720), z: num(M.z, 0, -2690, 1200), h: num(M.h, 0, -400, 400) };
  if (q.notas && typeof q.notas === 'object') for (let i = 1; i <= TOTAL; i++) if (q.notas[i]) b.notas[i] = Math.round(num(q.notas[i], 1, 1, 4)); if (Array.isArray(q.vehiculos)) b.vehiculos = [...new Set(['coqui', ...q.vehiculos.filter(i => DE[i] && !DE[i].mio)])]; if (Array.isArray(q.cosas)) b.cosas = [...new Set([...b.cosas, ...q.cosas.filter(i => COSA[i])])];
  for (const id in q.tuneo || {}) if (Object.hasOwn(DE, id) && !DE[id].mio) { const k = leerTuneo(q.tuneo[id]); if (k) b.tuneo[id] = k; } if (Array.isArray(q.recetas)) for (const r of q.recetas.slice(0, RECETAS)) { const x = leerReceta(r?.x), n = limpiaNombre(r?.n); if (x && n) b.recetas.push({ n, x }); }
  for (const id in q.mejoras || {}) if (hay(id)) b.mejoras[id] = Object.fromEntries(['motor', 'frenos', 'llantas'].map(k => [k, Math.round(num(q.mejoras[id]?.[k], 0, 0, 5))])); for (const k of Object.keys(b.cuenta)) b.cuenta[k] = num(q.cuenta?.[k], 0, 0); for (const k of Object.keys(b.estiloD)) b.estiloD[k] = num(q.estiloD?.[k], b.estiloD[k], 0, 1e6);
  for (const k of ['marcas', 'mejor', 'vistos', 'tesoros']) if (q[k] && typeof q[k] === 'object') for (const [i, v] of Object.entries(q[k]).slice(0, 900)) if (/^[\w.:-]{1,40}$/.test(i)) b[k][i] = k === 'mejor' ? num(v, 0) : true; b.todo = q.todo === true; b.final = ['e', 'd'].includes(q.final) ? q.final : null; b.apodo = String(q.apodo || '').slice(0, 14);
  for (const [k, v] of Object.entries(b.aj)) { const w = q.aj?.[k]; if (k === 'idioma') b.aj[k] = typeof w === 'string' && /^[a-z]{2}$/.test(w) ? w : null; else if (typeof w === typeof v) b.aj[k] = typeof w === 'number' ? num(w, v, 0, 3) : w; } /* los botones de antes se volvieron el volante */ if (!['volante', 'flechas', 'palanca', 'inclinar'].includes(b.aj.control)) b.aj.control = 'volante';
  for (const [k, v] of Object.entries(q.puesto || {})) if (k === 'clase') { for (const [c, id] of Object.entries(v || {})) if (hay(id)?.clase === c) b.puesto.clase[c] = id; } else if (k in b.puesto && (v === null || COSA[v]?.tipo === k)) b.puesto[k] = v ?? b.puesto[k]; if (q.arte !== 2 && b.puesto.estilo === 'estilo.comic') b.puesto.estilo = 'estilo.real'; return b;
}
let malo = false;
export function cargar() { try { const t = localStorage.getItem(CLAVE); if (t) { const q = sanear(JSON.parse(t)); if (q) P = q; else localStorage.setItem(CLAVE + '.dañada', t); } } catch { malo = true; } inscribir(P.disenos); return P; }
export function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(P)); malo = false; } catch { malo = true; } return !malo; }
export const sinMemoria = () => malo;
export function reemplazar(q) { const b = sanear(q); if (!b) return false; P = b; inscribir(P.disenos); guardar(); return true; }
export function borrar() { const aj = P.aj; P = base(); P.aj = aj; inscribir([]); guardar(); }
/* ── lo que se tiene ── */
export const abierto = () => P.todo || globalThis.FX_EDICION !== 'movil'; /* solo la de tienda se abre poco a poco; las demás traen todo */
export const tieneAuto = id => !!DE[id]?.mio || P.vehiculos.includes(id) || (abierto() && (id !== 'equis' || !!P.final));
export const tieneCosa = id => P.cosas.includes(id) || abierto();
export const hasta = () => abierto() ? TOTAL : Math.min(TOTAL, P.nivel);
/* el grado sube con la experiencia: 1, 2, 3… cada uno pide un poco más */
export const gradoDe = e => Math.floor((1 + Math.sqrt(1 + e / 62)) / 2); export const expDe = g => 62 * ((2 * g - 1) ** 2 - 1);
export function ganarPor(n) { /* lo que regala la historia al pasar el nivel n */ const r = []; const T = n % 10 === 0 ? n / 10 : 0; for (const c of COSAS) if ((c.gana === 'n' + n || (T && c.gana === 't' + T)) && !P.cosas.includes(c.id)) { P.cosas.push(c.id); r.push(c); } return r; }
export const REGALO_AUTO = { 20: 'vejigante', 30: 'gaviota', 40: 'chicharra', 50: 'abuelo', 60: 'toro', 70: 'garbi', 80: 'teorema', 90: 'axioma' };
