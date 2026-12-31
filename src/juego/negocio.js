/* Punto de Fuga · juego/negocio.js — un anuncio por nivel superado por primera vez y ninguno más. Sin red, o sin proveedor, sale un
   aviso de la casa que se cierra enseguida. Las compras solo existen si el aparato trae el puente de su tienda (`FXNativo`): el
   juego nunca pide ni ve datos de pago. */
import { P, guardar } from '../nucleo/guardado.js';
import { CONFIG } from '../config.js';
import { el } from '../nucleo/util.js';
import { tr } from '../idiomas/indice.js';
export const edicion = () => globalThis.FX_EDICION || 'web';
export const conAnuncios = () => !P.todo && ['web', 'movil'].includes(edicion());
export const conCompra = () => edicion() === 'movil' && !P.todo;
const puente = () => globalThis.FXNativo;
/* el puente contesta con fxRespuesta(número, texto) */
let serie = 0; const espera = new Map(); globalThis.fxRespuesta = (n, r) => { espera.get(n)?.(r); espera.delete(n); };
const pedir = (que, ms) => new Promise(ok => { const p = puente(); if (!p?.pedir) return ok('no'); const n = ++serie, s = r => { clearTimeout(t); ok(r); }, t = setTimeout(() => { espera.delete(n); ok('no'); }, ms); espera.set(n, s); try { p.pedir(que, n); } catch { s('no'); espera.delete(n); } });
const CASA = [['Like Book', '#c8513a', 'M20 24h28c8 0 12 6 12 12v44c0-6-6-10-12-10H20ZM100 24H72c-8 0-12 6-12 12v44c0-6 6-10 12-10h28Z'], ['Like Music', '#3fb8b0', 'M44 78V26l44-8v50M44 78a12 9 0 1 1-1-1M88 68a12 9 0 1 1-1-1'], ['Turno Cero', '#f4c534', 'M60 14a38 38 0 1 0 .1 0M60 30v24l16 10'], ['El Metro', '#5fa06a', 'M30 20h60v50H30ZM40 30h40v18H40ZM36 82l8-12M84 82l-8-12'], ['Industry Art', '#c75fc0', 'M18 82V44l22 14V44l22 14V22h14l4 60Z']];
export async function anuncio(capa) {
  if (!conAnuncios()) return; P.cuenta.anuncios++; guardar(); if (await pedir('anuncio', 45000) === 'si') return;
  const [n, col, d] = CASA[P.cuenta.anuncios % CASA.length]; await new Promise(ok => { let s = 3; const b = el('button.boton.fuerte', { type: 'button', disabled: true, al: () => { clearInterval(t); v.remove(); ok(); } }, String(s)), v = el('div.velo.pantalla', {}, el('div.aviso', { estilo: `--col:${col}`, role: 'dialog', 'aria-label': tr('anuncio') }, el('small', {}, tr('anuncio')), el('div.dibujo', { svg: `<svg viewBox="0 0 120 100" aria-hidden="true"><path d="${d}" fill="none" stroke="#fffdf2" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/></svg>` }), el('h3', {}, n), el('p', {}, CONFIG.casa), el('p.suave', {}, tr('anunciotxt')), b)); const t = setInterval(() => { if (--s > 0) b.textContent = s; else { clearInterval(t); b.disabled = false; b.textContent = tr('cerrar'); b.focus(); } }, 1000); capa.append(v); });
}
export async function comprarTodo() { const r = await pedir('todo', 600000); if (r === 'si') { P.todo = true; guardar(); } return r === 'si'; }
export async function restaurar() { const r = await pedir('restaurar', 30000); if (r === 'si') { P.todo = true; guardar(); } return r === 'si'; }
export const hayTienda = () => !!puente()?.pedir;
export const abre = u => { if (/^https:\/\//.test(u)) { if (puente()?.abrir) puente().abrir(u); else window.open(u, '_blank', 'noopener'); } };
/* el video de la repetición: menú de compartir del aparato, puente de Android o descarga. Nada pasa por un servidor */
export const puedeVideo = () => edicion() !== 'movil' || !!puente()?.video || !!navigator.canShare;
export async function mandaVideo(v) {
  const n = 'punto-de-fuga.' + (v.type === 'image/png' ? 'png' : v.type.includes('mp4') ? 'mp4' : 'webm'), p = puente(); if (p?.video) { const d = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => ok(''); r.readAsDataURL(v); }); return d && p.video(d.slice(d.indexOf(',') + 1), v.type) ? null : 'novideo'; }
  const f = new File([v], n, { type: v.type }); if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return null; } catch (e) { if (e.name === 'AbortError') return null; } }
  const u = URL.createObjectURL(v), a = el('a', { href: u, download: n }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return 'guardado';
}
