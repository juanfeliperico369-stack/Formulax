/* Punto de Fuga · juego/p-promotor.js — las pantallas del promotor: la agenda, la mesa donde se arma el evento y las cuentas de la noche. */
import { P, guardar } from '../nucleo/guardado.js';
import { PISTAS } from './manager.js';
import { OPC, NIVELES, AFORO, plan0, costos, pronostico, retoEvento, celebrar, anotar, alcanza, total, codigo, leerCodigo } from './promotor.js';
import { croquis, plano, plata } from './p-equipo.js';
import { lugar } from './comic.js';
import { el } from '../nucleo/util.js';
import { I, tr, lengua } from '../idiomas/indice.js';
const nomP = m => m === 'sierra' ? tr('p_propia') : PISTAS[m], estrellas = n => '★'.repeat(n) + '☆'.repeat(5 - n);
export function listaEventos(p) {
  p.J.muestra(null); const E = P.eventos, B = (...a) => p.boton(...a), ent = el('input', { type: 'text', maxlength: 20, placeholder: 'EX…', 'aria-label': tr('p_codigo'), autocapitalize: 'characters' });
  const trae = () => { const q = leerCodigo(ent.value); if (!q) return p.dice(tr('p_malcod')); E.plan = q; guardar(); mesaEvento(p); };
  p.pone('equipo.eventos', tr('eventos'), () => p.casa(), el('div.estado', {}, el('span', {}, tr('caja') + ' ', el('b', {}, plata(E.caja))), el('span', {}, tr('p_fama') + ' ', el('b', {}, E.fama + '/100'))), el('p.suave', {}, tr('p_txt')),
    el('div.fila', {}, B(E.plan ? tr('p_seguir') : tr('p_nuevo'), () => { E.plan ||= plan0(); guardar(); mesaEvento(p); }, '.fuerte.grande', { autofocus: true })), el('div.fila', {}, el('label', {}, tr('p_codigo') + ' ', ent), B(tr('p_traer'), trae)),
    E.hist.length ? el('section', {}, el('h2', {}, tr('hechos')), el('ol.agenda', {}, ...E.hist.map(h => el('li', {}, el('div', {}, el('b', {}, nomP(h.m)), el('small', {}, `${tr('c_' + h.c)} · ${h.asis.toLocaleString(lengua())} ${tr('p_personas')}`)), el('span', { 'aria-label': h.gusto + '/5' }, estrellas(h.gusto)), el('b' + (h.deja < 0 ? '.rojo' : ''), {}, plata(h.deja)), h.cod ? B(tr('repetir'), () => { E.plan = leerCodigo(h.cod); guardar(); mesaEvento(p); }) : null)))) : null).querySelector('.bolsa')?.remove();
}
export function mesaEvento(p, hoja = 'pista') {
  const E = P.eventos, q = E.plan ||= plan0(), B = (...a) => p.boton(...a), pinta = h => { guardar(); const y = p.caja.querySelector('main')?.scrollTop || 0; mesaEvento(p, h || hoja); if (!h) p.caja.querySelector('main').scrollTop = y; }, X = pronostico(q, E.fama), C = costos(q);
  const cinta = (k, nom) => el('div.eleg', { role: 'group', 'aria-label': tr('p_' + k) }, el('h3', {}, tr('p_' + k)), el('div.pasos', {}, ...OPC[k].map(v => B(nom(v), () => { q[k] = v; pinta(); }, v === q[k] ? '.va' : '')))), hojas = { pista: () => [el('section.ficha.cita', {}, plano(croquis({ m: q.m, semilla: q.s })), el('div', {}, el('h2', {}, nomP(q.m)), q.m === 'sierra' ? el('div.fila', {}, el('p', {}, tr('p_propiatxt')), B(`${tr('p_otra')} · ${q.s}`, () => { q.s = 1 + Math.floor(Math.random() * 9999); pinta(); })) : el('p', {}, `${q.v} ${tr('p_v')} · ${tr('t_' + q.f)}`))), cinta('m', nomP), cinta('c', v => tr('c_' + v)), cinta('f', v => tr('t_' + v)), cinta('v', String)],
    noche: () => [cinta('hora', v => tr('p_' + v)), cinta('cielo', v => tr('p_' + v)), cinta('n', String), cinta('bolsa', v => tr('p_b' + v))], publico: () => [cinta('gradas', v => AFORO[v].toLocaleString(lengua())), cinta('boleto', v => '¢ ' + v), cinta('anuncio', v => tr('p_a' + v)), cinta('seguro', v => tr('p_s' + v)), el('p.suave', {}, tr('p_segurotxt'))] };
  const va = modo => { if (!alcanza(E, q)) return p.dice(tr('nohay')); E.plan = q; guardar(); if (modo) return p.J.jugar(retoEvento(q, modo)); cierraEvento(p, q); }, r = Math.round(X.riesgo * 100);
  const pant = p.pone('equipo.eventos', tr('p_mesa'), () => listaEventos(p), el('div.pasos', {}, ...Object.keys(hojas).map(h => B(tr('p_h' + h), () => pinta(h), h === hoja ? '.va' : ''))), ...hojas[hoja](),
    el('section.ficha.cuenta', {}, el('dl', {}, el('dt', {}, tr('p_vendran')), el('dd', {}, `${X.de.toLocaleString(lengua())} – ${X.a.toLocaleString(lengua())}`), el('dt', {}, tr('p_gasto')), el('dd', {}, plata(-X.gasto)), el('dt', {}, tr('p_dejaria')), el('dd', {}, `${plata(X.deja[0])} · ${plata(X.deja[1])}`), el('dt', {}, tr('p_riesgo')), el('dd' + (r > 15 ? '.rojo' : ''), {}, r + ' %')), el('p.suave', {}, `${tr('caja')}: ${plata(E.caja)}`)),
    el('div.fila', {}, B(tr('p_torre'), () => va(''), '.fuerte'), B(tr('con_e'), () => va('e')), B(tr('con_d'), () => va('d')), B(tr('p_copiar'), async () => { const t = codigo(q); try { await navigator.clipboard.writeText(t); p.dice(`${tr('copiado')}: ${t}`); } catch { p.dice(t); } }, '.fino'))); pant.querySelector('.bolsa')?.remove();
}
/* se corra o se mire, las cuentas son las mismas */
export function cierraEvento(p, q, x = null) {
  const E = P.eventos, R = celebrar(q, E.fama, E.n, x?.r.nombres || null), sigue = () => listaEventos(p); anotar(E, q, R); if (R.gusto >= 4) P.prestigio += 1; E.plan = { ...q }; guardar(); p.J.son.sintonizar('pizarra'); p.J.son.efecto(R.deja > 0 && R.mal < 2 ? 'gana' : 'vuelta');
  const N = [...Object.entries(R.I).filter(([, v]) => v).map(([k, v]) => [tr('p_i' + k), v]), ...Object.entries(R.G).filter(([, v]) => v).map(([k, v]) => [tr('p_g' + k), -v]), ...(R.dano ? [[tr('p_dano'), -R.dano]] : [])];
  p.pone('equipo.resultado.noche', null, sigue, el('div.cartelera', { estilo: `--img:${lugar(R.mal > 1 ? 'hospital' : q.hora === 'noche' ? 'parrilla' : 'ovalo')}` }, el('small', {}, nomP(q.m)), el('h1', {}, estrellas(R.gusto)), el('p', {}, `${R.asis.toLocaleString(lengua())} ${tr('p_personas')} · ${Math.round(R.lleno * 100)} %`)), el('p.cronica' + (R.mal > 1 ? '.grave' : ''), {}, R.mal ? I.noche[R.mal] : I.noche[0]),
    el('div.tablas', {}, el('section', {}, el('h3', {}, tr('puesto')), el('ol', {}, ...R.orden.slice(0, 6).map((n, i) => el('li' + (n === '•' ? '.yo' : ''), {}, el('b', {}, String(i + 1)), el('span', {}, n === '•' ? I.g[x?.q.q === 'd' ? 'D' : 'E'] : n))))), el('section', {}, el('dl', {}, ...N.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, plata(v))]), el('dt', {}, el('b', {}, tr('p_queda'))), el('dd', {}, el('b', {}, plata(R.deja))), el('dt', {}, tr('p_fama')), el('dd', {}, `${R.fama >= 0 ? '+' : '−'}${Math.abs(R.fama)} → ${E.fama}`)))), el('div.fila', {}, x?.ver ? p.boton(tr('repeticion'), x.ver) : null, p.boton(tr('sigue'), sigue, '.fuerte', { autofocus: true })));
}
