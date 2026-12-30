/* Punto de Fuga · juego/p-taller.js — tres hojas de la mesa de diseño: el plano que se dibuja con el dedo, la fórmula de ingeniería y el
   tuneo. El tuneo también sirve para los carros de fábrica, desde el garaje. */
import { P, guardar } from '../nucleo/guardado.js';
import { ficha } from './catalogo.js';
import { carroDe, codigo, fichaDiseno, limpiaNombre } from './diseno.js';
import { pielPropia } from './comun.js';
import { RECETA, PASOX, RECETAS, PAGAN, receta0, debe, hojaDe, prueba, conTuneo, REGLAJES, PASOR, PIEZAS, piezasDe, reglajesDe, tuneo0, muestraDe, plano0, PASOP } from './banco.js';
import { siluetaDe } from '../mundo/autos.js';
import { levanta, lineas, traza, cota, cotasDe, papel, lamina } from '../mundo/plano.js';
import { mandaVideo } from './negocio.js';
import { NOMBRE, CONFIG } from '../config.js';
import { el, lim, css } from '../nucleo/util.js';
import { tr } from '../idiomas/indice.js';

const n1 = v => v.toLocaleString('es', { maximumFractionDigits: 1 }), n2 = v => v.toLocaleString('es', { maximumFractionDigits: 2 }), n0 = v => Math.round(v).toLocaleString('es');
/* un renglón de más y menos */
export function paso(p, t, leer, pone, a, b, veta, dice = String) { const n = el('output', {}, dice(leer())), va = s => { const x = leer() + s; if (x < a || x > b || (s > 0 && veta?.())) return p.J.son.efecto('temprano'); pone(x); n.textContent = dice(x); }; return el('div.paso', {}, el('span', {}, t), p.boton('−', () => va(-1), '.redondo', { 'aria-label': t + ' −' }), n, p.boton('+', () => va(1), '.redondo', { 'aria-label': t + ' +' })); }
const signo = x => (x > 0 ? '+' : '') + x;

/* ── el plano ── */
export async function mandaPlano(p, v, piel, cod) { const m = levanta(v, piel), M = cotasDe(m), f = v.mio ? null : ficha(v, P.mejoras[v.id]), q = f || v, h = hojaDe(v.clase, conTuneo({ ...q }, v, piel.kit), v.receta), c = lamina(m, { titulo: v.nombre, sub: `${tr('c_' + v.clase)}${v.numero != null ? ' · N.º ' + v.numero : ''}${cod ? ' · ' + cod : ''}`, casa: `${NOMBRE} · ${CONFIG.casa}`, vistas: ['lado', 'arriba', 'frente', 'atras'].map(k => tr('pl_' + k)), filas: [[tr('z_largo'), n0(M.largo) + ' mm'], [tr('z_ancho'), n0(M.ancho) + ' mm'], [tr('z_alto'), n0(M.alto) + ' mm'], [tr('x_peso2'), n0(h.kg) + ' kg'], [tr('x_pot'), `${n0(h.kW)} kW · ${n0(h.hp)} hp`], [tr('vel'), n0(h.v * 3.6) + ' km/h'], ['CdA', n2(h.cda) + ' m²']] }), b = await new Promise(ok => c.toBlob(ok, 'image/png')); const r = b && await mandaVideo(b); if (r) p.dice(tr(r === 'guardado' ? 'pl_si' : 'pl_no')); }
export function hojaPlano(p, d, mide) {
  const lienzo = el('canvas', { role: 'img', 'aria-label': tr('d_plano') }), capa = el('div.puntos'), marco = el('div.plano', {}, lienzo, capa), pie = el('p.suave'); let tarea = 0, esp = 0;
  const conPuntos = () => !!siluetaDe(carroDe(d)); let G = null, T = [];
  const calcula = () => { const v = carroDe(d), m = levanta(v, pielPropia(v, 'e')); G = { m, L: { lado: lineas(m, 'lado'), arriba: lineas(m, 'arriba'), frente: lineas(m, 'frente', 320), atras: lineas(m, 'atras', 320) } }; pinta(); };
  const pinta = () => {
    const W = marco.clientWidth; if (!W || !G) return; const { m, L } = G, [bx, by, bz] = m.caja, la = bz[1] - bz[0], an = bx[1] - bx[0], al = by[1], e = Math.min((W - 74) / Math.max(la, 4), 190 / an, (W - 40) / 2 / an, 210 / al), cx = W / 2 + 12, mz = (bz[0] + bz[1]) / 2, y1 = 34 + al * e, y2 = y1 + 74 + an * e / 2, y3 = y2 + an * e / 2 + 58 + al * e, H = y3 + 28, r = Math.min(2, devicePixelRatio || 1); lienzo.width = W * r; lienzo.height = H * r; marco.style.height = H + 'px'; const x = lienzo.getContext('2d'); x.scale(r, r); papel(x, W, H, 12); const M = cotasDe(m), l0 = cx - la * e / 2, l1 = cx + la * e / 2;
    traza(x, L.lado, cx - mz * e, y1, e); traza(x, L.arriba, cx - mz * e, y2, e); traza(x, L.frente, W * 0.27, y3, e); traza(x, L.atras, W * 0.73, y3, e); cota(x, l0, y1 + 20, l1, y1 + 20, n0(M.largo)); cota(x, l0 - 17, y1, l0 - 17, y1 - al * e, n0(M.alto)); cota(x, l0 - 17, y2 + an * e / 2, l0 - 17, y2 - an * e / 2, n0(M.ancho));
    x.fillStyle = '#9ec3cf'; x.font = '600 11px "Sofia Sans Condensed",sans-serif'; x.textAlign = 'center'; x.fillText(tr('pl_frente'), W * 0.27, y3 + 16); x.fillText(tr('pl_atras'), W * 0.73, y3 + 16); G.pos = { e, x: cx - mz * e, y1, y2 }; coloca();
  };
  /* los puntos: siete en la lata y cuatro en el vidrio, arriba; siete medias anchuras, en planta */
  const lugares = () => { const q = siluetaDe(carroDe(d)), { e, x, y1, y2 } = G.pos, s = 0.022 * (d.k?.sus || 0); return { h: q.c.map(c => [x + c[0] * q.L * e, y1 - (c[5] + s) * e]), t: q.v.map(c => [x + c[0] * q.L * e, y1 - (c[5] + s) * e]), w: q.c.map(c => [x + c[0] * q.L * e, y2 - c[1] * e]) }; };
  const coloca = () => { if (!conPuntos()) return capa.replaceChildren(); const Q = lugares(); if (!T.length) { for (const k of ['h', 't', 'w']) Q[k].forEach((_, i) => T.push(tira(k, i))); capa.replaceChildren(...T.map(t => t.b)); } for (const t of T) { const [a, b] = Q[t.k][t.i]; t.b.style.transform = `translate(${a.toFixed(1)}px,${b.toFixed(1)}px)`; const n = val(t.k, t.i); t.b.setAttribute('aria-valuenow', n); t.b.setAttribute('aria-valuetext', signo(n) + (t.k === 't' && t.a >= 0 ? ' · ' + signo(val('a', t.a)) : '')); } };
  const val = (k, i) => d.pl?.[k][i] || 0, pon = (k, i, n) => { n = lim(n, -PASOP, PASOP); if (n === val(k, i)) return false; d.pl ||= plano0(); d.pl[k][i] = n; if (!Object.values(d.pl).some(l => l.some(Boolean))) d.pl = null; return true; };
  const luego = () => { coloca(); clearTimeout(tarea); tarea = setTimeout(() => { if (!marco.isConnected) return; mide(); calcula(); }, 130); };
  const tira = (k, i) => {
    const a = k === 't' && (i === 1 || i === 2) ? i - 1 : -1, b = el('button.tira.' + k, { type: 'button', role: 'slider', 'aria-valuemin': -PASOP, 'aria-valuemax': PASOP, 'aria-label': `${tr(k === 't' ? 'z_cabina' : k === 'h' ? 'z_alto' : 'z_ancho')} ${i + 1}` }), mueve = (x, y) => { let c = false; if (k === 'h') c = pon('h', i, y); else if (k === 'w') c = pon('w', i, y); else { c = pon('t', i, x); if (a >= 0) c = pon('a', a, y) || c; } if (c) { p.J.son.efecto('toca'); luego(); } };
    let o = null; b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); o = { x: e.clientX, y: e.clientY, vx: val(k === 't' ? 't' : k, i), vy: a >= 0 ? val('a', a) : val(k === 't' ? 't' : k, i) }; }); b.addEventListener('pointermove', e => { if (o) mueve(o.vx + Math.round((e.clientX - o.x) / 8), o.vy + Math.round((o.y - e.clientY) / 8)); }); for (const f of ['pointerup', 'pointercancel']) b.addEventListener(f, () => { o = null; });
    b.addEventListener('keydown', e => { const s = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (!s) return; e.preventDefault(); e.stopPropagation(); if (k === 't') mueve(val('t', i) + s[0], a >= 0 ? val('a', a) + s[1] : 0); else mueve(0, val(k, i) + (s[1] || s[0])); }); return { k, i, a, b };
  };
  pie.textContent = tr(conPuntos() ? 'planotxt' : 'planotxt2'); const ob = globalThis.ResizeObserver && new ResizeObserver(() => { const w = marco.clientWidth; if (w && w !== esp) { esp = w; G ? pinta() : calcula(); } }); ob?.observe(marco); if (!ob) setTimeout(calcula, 30);
  return [marco, el('div.fila', {}, p.boton(tr('plano_manda'), () => { const v = carroDe(d); mandaPlano(p, { ...v, receta: d.x }, pielPropia(v, 'e'), codigo(d)); }, '.fuerte'), conPuntos() ? p.boton(tr('plano_cero'), () => { if (!d.pl) return; d.pl = null; mide(); calcula(); }) : null), pie].filter(Boolean);
}

/* ── la fórmula ── */
export function hojaFormula(p, d, mide, rehace) {
  const pone = (k, x) => { d.x ||= receta0(); d.x[k] = x; if (!Object.values(d.x).some(Boolean)) d.x = null; mide(); cuentas(); }, x = () => d.x || receta0(), margen = el('p.suma'), num = el('dl.cuentas'), ec = el('p.ecuacion');
  const cuentas = () => { const f = fichaDiseno(d), h = hojaDe(d.clase, f, x()), q = prueba(f), aire = d.clase === 'avion' || d.clase === 'lancha'; margen.textContent = `${tr('xmargen')}: ${-debe(x())}`; ec.textContent = h.e ? `P = U · I = ${n0(h.V)} V × ${n0(h.I)} A = ${n0(h.kW)} kW` : `P = pme · V · n / 1200 = ${n1(h.pme)} bar × ${n2(h.V)} L × ${n0(h.rpm)} / 1200 = ${n0(h.kW)} kW`; const filas = [[tr('x_pot'), `${n0(h.hp)} hp`], [tr('x_peso2'), `${n0(h.kg)} kg`], [tr('x_kgh'), `${n1(h.kg / h.hp)} kg/hp`], ['CdA', `${n2(h.cda)} m²`], ['v = ∛(2Pη/ρCdA)', `${n0(h.v * 3.6)} km/h`], ...(aire ? [] : [[tr('x_100'), q.t100 == null ? '—' : `${n1(q.t100)} s`], [tr('x_fre'), q.frena == null ? '—' : `${n0(q.frena)} m`], [tr('x_cur'), `${n0(q.curva * 3.6)} km/h`]])]; num.replaceChildren(...filas.flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)])); };
  const nom = k => tr(k === 'cil' && d.clase === 'electrica' ? 'x_volt' : k === 'tur' && d.clase === 'electrica' ? 'x_amp' : 'x_' + k), mias = el('div.pasos.recetas'), lista = () => mias.replaceChildren(...(P.recetas.length ? [el('b', {}, tr('x_mias'))] : []), ...P.recetas.map((r, i) => p.boton(r.n, () => p.pregunta(`${r.n}: ${RECETA.map(k => nom(k) + ' ' + signo(r.x[k])).join(' · ')}`, () => { d.x = { ...r.x }; mide(); rehace(); }, tr('usar'), [tr('borrarx'), () => { P.recetas.splice(i, 1); guardar(); lista(); }]))));
  const n = el('input', { type: 'text', maxlength: 14, autocomplete: 'off', placeholder: tr('x_nombre'), 'aria-label': tr('x_nombre') }); lista(); cuentas();
  return [margen, ...RECETA.map(k => paso(p, nom(k), () => x()[k], v => pone(k, v), -PASOX, PASOX, PAGAN.includes(k) ? () => debe(x()) >= 0 : null, signo)), ec, num, el('p.suave', {}, tr('xtxt')), el('div.fila', {}, n, p.boton(tr('x_guardar'), () => { const t = limpiaNombre(n.value); if (!t || !d.x) return p.dice(tr(d.x ? 'x_nombre' : 'x_vacia')); const i = P.recetas.findIndex(r => r.n === t); if (i < 0 && P.recetas.length >= RECETAS) return p.dice(tr('x_lleno')); const r = { n: t, x: { ...d.x } }; if (i < 0) P.recetas.push(r); else P.recetas[i] = r; guardar(); p.J.son.efecto('premio'); n.value = ''; lista(); }, '.fuerte')), mias].filter(Boolean);
}

/* ── el tuneo: `leer` da el tuneo puesto o null; `pone` recibe el nuevo ── */
export function hojaTuneo(p, v, leer, pone, no = false) {
  const val = k => leer()?.[k] || 0, cambia = (k, n) => { const q = { ...tuneo0(), ...leer(), [k]: n }; pone(Object.values(q).some(Boolean) ? q : null); }, G = piezasDe(v.forma), ops = k => { const c = el('div', { role: 'group', 'aria-label': tr('y_' + k) }), pinta = () => c.replaceChildren(...Array.from({ length: PIEZAS[k] + 1 }, (_, n) => { const m = muestraDe(k, n), t = n === 0 ? tr('serie') : k === 'al' ? String(n - 1) : k === 'aca' ? tr('y_aca' + n) : String(n); return el('button.' + (m != null ? 'mancha' : 'boton') + (val(k) === n ? '.va' : ''), { type: 'button', disabled: no, 'aria-pressed': String(val(k) === n), 'aria-label': `${tr('y_' + k)}: ${t}`, estilo: m != null ? `background:${css(m)}` : null, al: () => { cambia(k, n); p.J.son.efecto('toca'); pinta(); c.children[n]?.focus({ preventScroll: true }); } }, m != null ? null : t); })); pinta(); return el('div.gama', {}, el('b', {}, tr('y_' + k)), c); };
  return [el('h3', {}, tr('j_titulo')), ...reglajesDe(v.forma).map(k => no ? el('div.paso', {}, el('span', {}, tr('j_' + k)), el('output', {}, signo(val(k)))) : paso(p, tr('j_' + k), () => val(k), n => cambia(k, n), -PASOR, PASOR, null, signo)), el('p.suave', {}, tr('jtxt')), el('h3', {}, tr('y_titulo')), ...G.map(ops)];
}

