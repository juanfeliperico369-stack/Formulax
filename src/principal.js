/* Punto de Fuga · principal.js — el director: abre pantallas, corre la partida a paso fijo de 60 Hz, reparte sonidos y premios. */
import { cobrarCita } from './juego/citas.js';
import { Vista, soltar, MAT, U, T, ESTILOS, AMBIENTES } from './mundo/arte.js';
import { crearAuto, animarAuto, busto } from './mundo/autos.js';
import { escultura } from './mundo/retrato3d.js';
import { crearSonido } from './sonido.js';
import { P, cargar, guardar, abierto, ganarPor, REGALO_AUTO, gradoDe, hasta } from './nucleo/guardado.js';
import { Entrada } from './nucleo/entrada.js';
import { el, lim, mez, tiempo } from './nucleo/util.js';
import { Carrera } from './juego/carrera.js';
import { Calle } from './juego/calle.js';
import { Vuelo } from './juego/vuelo.js';
import { VISTAS, pielPropia } from './juego/comun.js';
import { EN_CIUDAD, TEMPORADAS } from './juego/niveles.js';
import { COSA, DE, COSAS } from './juego/catalogo.js';
import { cerrar } from './juego/manager.js';
import { PASO } from './juego/fisica.js';
import { Cinta, Repeticion } from './juego/repeticion.js';
import { Tablero } from './juego/tablero.js';
import { Pantallas } from './juego/pantallas.js';
import { NOMBRE } from './config.js';
import { anuncio } from './juego/negocio.js';
import { I, hablar, deAqui, tr, cosa } from './idiomas/indice.js';

const $ = s => document.querySelector(s), capa = $('#capa'), mando = $('#mando'), lienzo = $('#lienzo');
cargar(); let vista, j = null, q = null, tab = null, parado = false, acu = 0, ult = 0, son, ent, pan, muestra = null, piz = 0, rapido = 0, golpe = 0, vivo = null, dioFin = false, cinta = null, rep = null, giro = 2.4, sus = null, luego = null;

const vibra = n => { if (P.aj.vibrar) navigator.vibrate?.(n); };
const mundoDe = t => t === 'vuelo' ? Vuelo : EN_CIUDAD.includes(t) ? Calle : Carrera, motorDe = () => { const f = (j || rep.lec.j).v?.forma; son.arrancar((j || rep.lec.j).v?.mudo || (j || rep.lec.j).v?.clase === 'electrica' ? 'electrico' : f === 'camion' ? 'camion' : q.t === 'vuelo' || f === 'avion' ? 'avion' : f === 'lancha' ? 'moto' : f === 'moto' || f === 'kart' ? 'moto' : q.c === 'stock' || q.c === 'turismo' ? 'ovalo' : ['formula', 'resistencia', 'ascenso'].includes(q.c) ? 'pista' : 'calle'); };
/* en el estilo realista, el garaje es un estudio a oscuras con piso pulido */
const estudio = gente => { const g = new T.Group(), c = document.createElement('canvas'); c.width = gente ? 1024 : 4; c.height = gente ? 256 : 128; const x = c.getContext('2d'), d = x.createLinearGradient(0, 0, 0, c.height); if (gente) { /* la pared de la foto oficial: clara, con las dos franjas de la casa */ d.addColorStop(0, '#6f7c84'); d.addColorStop(0.42, '#aab5ba'); d.addColorStop(0.6, '#98a4aa'); d.addColorStop(1, '#4c575e'); } else { d.addColorStop(0, '#1a2126'); d.addColorStop(0.5, '#48555e'); d.addColorStop(0.62, '#a7b6bf'); d.addColorStop(0.66, '#3a444b'); d.addColorStop(1, '#20272b'); } x.fillStyle = d; x.fillRect(0, 0, c.width, c.height); if (gente) for (let i = 0; i < 8; i++) for (const [o, w, k] of [[0, 9, '#c8352a'], [13, 3, '#f1f2ee']]) { const u = i * 128 + o; x.fillStyle = k; x.globalAlpha = 0.6; x.beginPath(); x.moveTo(u, 256); x.lineTo(u + w, 256); x.lineTo(u + w + 70, 0); x.lineTo(u + 70, 0); x.fill(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; g.add(new T.Mesh(new T.CylinderGeometry(24, 24, 40, 32, 1, true), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false }))); if (gente) return g; const p = new T.Mesh(new T.CircleGeometry(24, 40), new T.MeshBasicMaterial({ color: 0x3a444b, fog: false })); p.rotation.x = -Math.PI / 2; p.position.y = -0.02; g.add(p); return g; };
const modelo = v => { if (!v.gente) return crearAuto(v, pielPropia(v, 'e')); if (P.puesto.estilo === 'estilo.real') { const e = escultura(v.gente), B = e.caja, k = 1 / (B.max.y - B.min.y), q = new T.Group(); e.grupo.scale.setScalar(k); e.grupo.position.set(0, -B.min.y * k, 0); q.add(e.grupo); q.userData.mueve = e.mueve; return q; } const g = new T.Group(), m = new T.Mesh(busto(v.gente, true), MAT.doble); m.geometry.computeBoundingBox(); const B = m.geometry.boundingBox, k = 1 / (B.max.y - B.min.y); m.scale.setScalar(k); m.position.set(-(B.max.x + B.min.x) / 2 * k, -B.min.y * k, -(B.max.z + B.min.z) / 2 * k); m.layers.set(1); g.add(m); return g; };
const J = {
  get reto() { return q; }, get son() { return son; }, get ent() { return ent; },
  ajustar() { const a = P.aj; hablar(a.idioma || deAqui()); const r = document.documentElement; r.style.setProperty('--letra', a.letra); r.classList.toggle('contraste', a.contraste); r.classList.toggle('quieto', !a.movimiento); r.dataset.arte = P.puesto.estilo === 'estilo.real' ? 'real' : 'dibujo'; son.volumen(a.efectos, a.musica); if (vista) { vista.auto = a.calidad === 'auto'; vista.maxPx = a.calidad === 'alta' ? 2 : a.calidad === 'baja' ? 0.8 : 1.5; if (!vista.auto) vista.escala = 1; vista.borron = a.movimiento; vista.grafica(a.calidad === 'alta' ? 2 : a.calidad === 'baja' ? 0 : a.grafica < 3 ? a.grafica : matchMedia('(pointer: coarse)').matches ? 1 : 2); vista.estilo = COSA[P.puesto.estilo]?.dato || 0; vista.f.uniforms.uDalto.value = a.dalto; vista.f.uniforms.uContraste.value = a.contraste ? 1 : 0; vista.medir(); } tab?.medir(); },
  /* el vehículo del garaje, o alguien del elenco, en vivo */
  muestra(v, alto = false) { if (j) return; if (muestra) muestra.alto = alto; if (v && muestra && vista?.escena === muestra.e) { const n = modelo(v); muestra.e.remove(muestra.m); soltar(muestra.m); muestra.e.add(n); muestra.m = n; muestra.v = v; return; } if (muestra) { giro = muestra.a; soltar(muestra.e); muestra = null; } document.body.classList.toggle('en-garaje', !!v); if (vista) { const f = v?.gente ? 1.5 : 1; if (vista.fino !== f) { vista.fino = f; vista.medir(); } } if (!v || !vista) { if (vista && !j) { vista.escena = null; vista.r.clear(); } return; } const e = new T.Scene(), m = modelo(v); e.add(m); if (P.puesto.estilo === 'estilo.real') e.add(estudio(v.gente)); vista.ambiente('sanjuan'); vista.motas.visible = P.puesto.estilo !== 'estilo.real'; muestra = { e, m, a: giro, v, alto }; vista.escena = e; },
  /* el mundo: uno solo, vivo. Al entrar a un lugar queda en pausa y al salir se retoma donde iba */
  mundo(m, al) {
    if (!vista) return pan.inicio(); luego = al || null; const M = P.mundo; if (m && m !== M.m) Object.assign(M, { m, x: 0, z: 0, h: 0 }); if (j && !m) return J.pausa(false); if (sus && sus.q.m === M.m && sus.estilo === P.puesto.estilo) { pan.limpia(); capa.replaceChildren(); const hr = sus.hora; q = sus.q; j = sus.j; sus = null; cinta = null; vista.ambiente(q.a, q); vista.agua = j.ciu.d.mar ? -0.3 : null; vista.escena = j.escena; if (hr != null) vista.hora = hr; q.c = M.c; q.q = P.vistos.dariel ? 'd' : 'e'; j.renueva(); arranca(); return; }
    const T0 = { sanjuan: 0, nuevayork: 2, medellin: 3, barcelona: 4 }[M.m], n = Math.min(100, P.nivel); J.jugar({ t: 'libre', m: M.m, a: M.m === 'sanjuan' && Math.floor((n - 1) / 10) === 1 ? 'sanjuan_noche' : M.m, c: M.c, q: P.vistos.dariel ? 'd' : 'e', n: Math.min(100, [1, 0, 21, 31, 41][T0] + 20), semilla: 7 + T0, tema: TEMPORADAS[T0].tema });
  },
  sale() { terminar(true); },
  /* una carrera del mapa, zarpar o despegar: pasa al volver al mundo */
  hace(al) { if (j?.libre) { al(j); J.pausa(false); } else J.mundo(undefined, al); },
  ir(k) { if (j?.libre) { j.fija(k); J.pausa(false); } },
  jugar(n) {
    const calle = n.t !== 'libre' && EN_CIUDAD.includes(n.t); terminar(calle);
    /* si la ciudad ya está abierta, el encargo empieza ahí mismo, sin cargar nada */
    if (calle && sus && sus.q.m === n.m && sus.estilo === P.puesto.estilo) { const w = sus; sus = null; J.muestra(null); dioFin = false; pan.limpia(); capa.replaceChildren(); j = w.j; const a = w.q.a, d = n.desde || { ...j.puntoDe(), a, hora: w.hora }; q = { ...n, desde: d }; if (n.a === a || (a === 'sanjuan' && n.a === 'sanjuan_noche' && (w.hora > 19 || w.hora < 5))) Object.assign(q, { a, hora: d.hora }); vista.ambiente(q.a, q); vista.agua = j.ciu.d.mar ? -0.3 : null; vista.escena = j.escena; j.horaM = w.hora; cinta = new Cinta(); son.prender(); j.tarea(q); arranca(); tab.di(tr('m_' + q.t, q.x || q.p || q.s || q.aros), 'larga', 4.2); return; }
    olvida(); q = n; dioFin = false; pan.limpia(); capa.append(el('div.cargando', {}, tr('carga'))); son.prender(); requestAnimationFrame(() => setTimeout(() => { try { cinta = q.t === 'libre' ? null : new Cinta(); j = new (mundoDe(q.t))(vista, q, avisa); } catch (e) { console.error(e); capa.replaceChildren(); return pan.inicio(); } capa.replaceChildren(); arranca(); tab.di(tr('m_' + q.t, q.x || q.p || q.s || q.aros), 'larga', 4.2); }, 30)); },
  pausa(si) { if (!j || dioFin) return; parado = si; ent.on = !si; ent.soltar(); son.bajar(si); mando.hidden = si; if (si) { son.apagar?.(); pan.pausa(j, () => J.pausa(false), () => J.jugar(q), () => { const q = J.reto; terminar(true); q.evento ? pan.eventos() : q.liga ? pan.liga(q.liga.clase) : q.cita != null ? pan.viajar() : q.t === 'libre' ? pan.inicio() : J.mundo(); }); } else { pan.limpia(); cinta?.ajustes(); motorDe(); } },
  /* devuelve la repetición en marcha; quien la pide la quita */
  repetir(n, c) { J.callar(); q = n; vista.medir(); rep = new Repeticion(lienzo, vista, son, q, c, f => new (mundoDe(q.t))(vista, q, f), NOMBRE.toUpperCase()); motorDe(); return rep; },
  /* la carrera del muro en vivo: quien la pide manda y la quita con null */
  get vista() { return vista; },
  enVivo(o) { J.muestra(null); vivo = o; document.body.classList.toggle('en-muro', !!o); if (o) { olvida(); son.arrancar(o.motor); } else son.apagar(); },
  callar() { if (!rep) return; rep.quitar(); rep = null; vista.escena = null; vista.r.clear(); const u = vista.f.uniforms; u.uPiz.value = u.uGolpe.value = 0; },
};
function arranca() { document.body.classList.add('jugando'); tab = new Tablero(mando, k => ent.aviso(k)); ent.on = true; ent.soltar(); parado = false; acu = 0; motorDe(); son.prender(); son.sintonizar(q.tema || 'plena'); son.tension(!!(q.jefe || q.t === 'fuga')); luego?.(j); luego = null; }
function olvida() { if (sus) { soltar(sus.j.escena); sus = null; } }
function terminar(guarda) { if (!j) return; if (j.base) { const igual = q.a === j.base.a; q = j.base; j.vuelve(); if (!igual) vista.hora = j.horaM; guarda = true; } if (q.t === 'libre') { const y = j.donde(); U.uLejos.value = 420; vista.cam.near = 0.5; vista.cam.far = 900; vista.cam.updateProjectionMatrix(); Object.assign(P.mundo, { m: q.m, x: y.x, z: y.z, h: y.h % (Math.PI * 2) }); } if (guarda && q.t === 'libre') { olvida(); sus = { j, q, estilo: P.puesto.estilo, hora: vista.hora }; } else soltar(j.escena); j = null; vista.escena = null; vista.r.setRenderTarget(null); vista.r.clear(); tab?.quitar(); tab = null; ent.on = false; ent.acomodar({}); ent.punt.clear(); mando.hidden = false; document.body.classList.remove('jugando'); son.apagar(); son.bajar(false); son.tension(false); piz = golpe = rapido = 0; vista.f.uniforms.uPiz.value = 0; vista.f.uniforms.uVel.value = 0; guardar(); }

/* ── lo que pasa en la pista se oye, se ve y se siente ── */
function avisa(k, d) {
  cinta?.anota(k, d);
  const f = s => son.efecto(s); switch (k) {
    case 'cuenta': f('cuenta'); if (vista.estilo !== 5) tab?.grita(String(d)); break; case 'ya': f('ya'); tab?.grita(tr('ya')); break;
    case 'xperfecta': f('perfecto'); golpe = 0.35; vibra(18); tab?.di(tr('perfecta') + (d.combo > 1 ? ` ×${d.combo}` : ''), 'oro'); if (d.combo >= 10) marca('equis'); break; case 'xbuena': f('casi'); tab?.di(tr('buena') + (d.combo > 1 ? ` ×${d.combo}` : '')); if (d.combo >= 10) marca('equis'); break; case 'xtemprano': f('temprano'); tab?.di(tr('temprano'), 'suave', 0.8); break; case 'xtarde': f('temprano'); tab?.di(tr('tarde'), 'mal', 0.8); break;
    case 'pizarra': f('nitro'); golpe = 0.6; tab?.grita(tr('pizarra')); vibra(30); break; case 'pizarrafin': break; case 'vuelta': f('vuelta'); tab?.di(d === 1 ? tr('ultima') : tr('vuelta') + ' ' + (j.vueltas - d + 1)); break; case 'llantas': f('premio'); tab?.di(tr('nuevas'), 'oro'); break;
    case 'choque': f('choque'); golpe = Math.max(golpe, d * 0.6); vibra(30 + d * 60); break; case 'toque': f('toque'); vibra(20); break; case 'derrape': f('combo'); tab?.di(tr('derrape', d), 'oro'); P.cuenta.derrape += d; break; case 'cadenarota': tab?.di(tr('perdida'), 'mal'); break; case 'eliminado': f('eliminado'); tab?.di(tr('eliminado', d)); break;
    case 'oido': son.guia(d.lado, d.f, 0.25); break; case 'susto': break; case 'regado': f('choque'); tab?.di(tr('regado')); break; case 'patrulla': f('radio'); tab?.di(tr('patrulla'), 'mal'); break; case 'entrega': f('premio'); tab?.di(tr('entregado'), 'oro'); break; case 'afuera': f('radio'); tab?.di(tr('afuera'), 'mal', 3); break; case 'calma': tab?.di(tr('calma')); break; case 'multa': f('pierde'); P.chavos = Math.max(0, P.chavos - 50); guardar(); tab?.di(tr('multa'), 'mal', 2.4); break;
    case 'tesoro': { f('estrella'); P.tesoros[d.id] = true; const n = Object.keys(P.tesoros).filter(x => x.startsWith(q.m + '.')).length; P.chavos += 40; if (Object.keys(P.tesoros).length >= 20) marca('tesoros'); guardar(); tab?.di(d.i >= 6 ? I.hue[Math.max(0, ['sanjuan', 'nuevayork', 'medellin', 'barcelona'].indexOf(q.m)) * 4 + d.i - 6] : tr('tesoro', n), 'oro larga', d.i >= 6 ? 5 : 2); break; }
    case 'zona': son.sintonizar(d === 'festival' ? 'salina' : q.tema || 'plena'); if (d) { tab?.di(tr('bienvenida'), 'oro larga', 4); if (!P.vistos.festival) { P.vistos.festival = true; guardar(); } } break;
    case 'rutafin': { f(d.puesto < 4 ? 'gana' : 'pierde'); vibra([30, 40, 60]); P.chavos += d.premio; P.exp += 20 + (d.puesto === 1 ? 40 : 0); if (d.puesto === 1) P.cuenta.ganadas++; guardar(); tab?.grita(d.puesto + '/5'); tab?.di(`${tr('r_' + d.id)} · ${tiempo(d.tiempo)}${d.marca ? ' ★' : ''} · +¢ ${d.premio}`, 'oro larga', 5); break; }
    case 'habla': f('letra'); break; case 'decidido': f(d.length ? 'premio' : 'letra'); vibra(16); ent.soltar(); break; case 'nopuede': f('temprano'); tab?.di(tr('falta', d.toLocaleString('es')), 'mal'); break;
    case 'lugar': f('letra'); vibra(14); terminar(true); pan.entra(d); break;
    case 'puerta': f('toque'); break; case 'ronda': motorDe(); tab?.grita(tr('ron' + d)); break; case 'cambio': if (!d) break; f({ perfecto: 'perfecto', salio: 'ya' }[d] || 'temprano'); vibra(d === 'perfecto' ? 22 : 8); if (d !== 'salio') tab?.di(tr('d_' + d), d === 'perfecto' ? 'oro' : ''); break; case 'prestado': tab?.di(tr('prestado')); break; case 'aro': f('aro'); vibra(12); P.cuenta.aros++; break; case 'dron': f('radio'); break; case 'combo': f('combo'); break; case 'fin': f(d.nota ? 'gana' : 'pierde'); son.tension(false); tab?.grita(d.nota ? tr('gano') : tr('perdio')); vibra(d.nota ? [30, 40, 60] : 80); break;
  }
}
J.marca = k => { if (P.marcas[k]) return null; marca(k); nuevas.length = 0; guardar(); return I.mar[k][0]; };
const nuevas = []; function marca(k) { if (P.marcas[k]) return; P.marcas[k] = true; nuevas.push(k); const c = COSAS.find(x => x.gana === 'm:' + k); if (c && !P.cosas.includes(c.id)) P.cosas.push(c.id); }
/* premios: chavos y experiencia por jugar bien; la primera vez en un nivel trae además lo que regala la historia */
function premiar(r) {
  const s = q.semillaSinfin || (q.liga || q.evento || q.cita != null ? 'liga' : 0), n = Math.min(100, q.n), C = P.cuenta, g0 = gradoDe(P.exp), pr = { cosas: [], chavos: 0, primera: false }; const antes = s ? 0 : P.notas[q.n] || 0; C.x += r.xs; C.xb += r.xp; C.choques += r.choques; C.tiempo += r.tiempo;
  if (r.nota) { pr.primera = !s && !antes; pr.chavos = Math.round((120 + n * 5 + r.nota * 60) * (s || pr.primera ? 1 : 0.4) + (r.xp || 0) * 6); C.ganadas++; if (q.semana) { const k = 's' + s, x = r.t === 'derrape' ? r.puntos : r.tiempo, a = P.mejor[k]; if (!a) pr.chavos += 500; if (!a || (r.t === 'derrape' ? x > a : x < a)) P.mejor[k] = x; } if (r.t === 'fuga') C.fugas++; if (q.cita != null) { const k = cobrarCita(q.cita, r.nota); pr.chavos = k.chavos + (r.xp || 0) * 6; if (k.todas) marca('mundial'); } else if (q.liga || q.evento) pr.chavos = Math.round(pr.chavos / 2); else if (s) C.sinfin++; else { if (r.nota > antes) P.notas[q.n] = r.nota; const k = 'm' + q.n; if (!P.mejor[k] || r.tiempo < P.mejor[k]) P.mejor[k] = r.tiempo; while (P.notas[P.nivel]) P.nivel++; }
    if (pr.primera) { for (const c of ganarPor(q.n)) pr.cosas.push(`${tr('k_' + c.tipo)}: ${cosa(c.id)}`); const v = REGALO_AUTO[q.n]; if (v && !P.vehiculos.includes(v)) { P.vehiculos.push(v); pr.cosas.push(DE[v].nombre); } } if (r.t === 'carrera' && !r.choques) marca('limpio'); if (q.final) { P.final = q.q; P.vistos['fin.' + q.q] = true; if (!P.vehiculos.includes('equis')) { P.vehiculos.push('equis'); pr.cosas.push(DE.equis.nombre); } marca('final'); if (P.vistos['fin.e'] && P.vistos['fin.d']) marca('otro'); } } else pr.chavos = 40;
  P.chavos += pr.chavos; P.exp += r.nota ? 40 + r.nota * 25 + r.xs * 2 : 15; const g1 = gradoDe(P.exp); if (g1 > g0) pr.cosas.push(tr('subio', g1));
  if (C.x >= 1) marca('primerax'); if (C.x >= 100) marca('diezx'); if (C.xb >= 100) marca('cienx'); if (C.x >= 1000) marca('milx'); if (C.ganadas >= 25) marca('podio'); if (C.derrape >= 50000) marca('derrape'); if (C.fugas >= 10) marca('fuga'); if (C.aros >= 100) marca('aire'); if (Object.values(P.notas).filter(x => x === 4).length >= 50) marca('notas'); if (P.nivel > 90) marca('mundo'); if (C.sinfin >= 25) marca('infinito'); for (const k of nuevas.splice(0)) pr.cosas.push(I.mar[k][0]);
  /* Dariel aprende de cómo se maneja */
  const D = P.estiloD, t = 0.16; if (r.xs) D.precision = mez(D.precision, lim(r.xp / r.xs * 1.15, 0, 1), t); D.limpio = mez(D.limpio, lim(1 - r.choques / 7, 0, 1), t); D.riesgo = mez(D.riesgo, lim(0.25 + (r.choques || 0) * 0.08 + (r.t === 'derrape' ? 0.4 : 0) + (r.puesto === 1 ? 0.2 : 0), 0, 1), t); D.n++; guardar(); return pr;
}
async function cierra(r) { dioFin = true; const n = q, pr = premiar(r); if (n.liga) { pr.fecha = cerrar(P.ligas[n.liga.clase], r.orden); P.prestigio += pr.fecha.fama; guardar(); } terminar(); const c = cinta; cinta = null; if (pr.primera) await anuncio(capa); pan.resultado(n, r, pr, c); son.sintonizar('pizarra'); }

function cuadro(t) {
  requestAnimationFrame(cuadro); let dt = Math.min(0.1, (t - ult) / 1000 || 0); ult = t; if (document.hidden) return; if (rep) { rep.cuadro(dt); return; } if (vivo) { vivo.cuadro(dt); return; }
  if (j && !parado) {
    acu += dt * P.aj.ritmo; let n = 0; const libre = !!j.libre && q.t === 'libre'; while (acu >= PASO && n < 6 && j) { const m = ent.leer(libre && !j.ruta); cinta?.graba(m, j); j.paso(PASO, m); ent.soltar(); acu -= PASO; n++; } if (n === 6) acu = 0; if (!j) return; const v = P.aj.vista; j.dibuja(lim(acu / PASO, 0, 1), dt, v); const h = tab.h || {}, c = j.pie || j.c; P.cuenta.km += Math.abs(c.v || 0) * dt / 1000;
    const u = vista.f.uniforms, mv = P.aj.movimiento ? 1 : 0; piz += ((j.pizarra > 0 ? 1 : 0) - piz) * Math.min(1, dt * 7); rapido += ((v === 'tercera' || v === 'cabina' ? lim((Math.abs(c.v || 0) / (j.f?.vmax || 40) - 0.86) * 5, 0, 1) * 0.6 + (c.turbo > 0 ? 0.5 : 0) : 0) - rapido) * Math.min(1, dt * 5); golpe = Math.max(0, golpe - dt * 2.2); u.uPiz.value = piz; u.uVel.value = rapido * mv; u.uGolpe.value = golpe * mv; vista.pinta(dt); vista.regular(dt);
    tab.pinta(j, dt); son.rodar({ v: Math.abs(c.v || 0), vmax: j.f?.vmax || 40, gas: j.pie ? 0 : 1, derrapa: Math.abs(c.lat || 0) > 2.6 ? 1 : 0, nitro: j.pizarra > 0 || c.turbo > 0, tierra: j.tierra ? 1 : 0, rpm: h.rev != null ? 0.35 + h.rev * 0.75 : null }); ent.acomodar({ pie: h.pie, libre: libre && !j.ruta, accion: h.accion, txt: { entrar: h.lugar ? pan.rotulo(h.lugar) : '', subir: tr('subir'), bajar: tr(h.baja || 'bajar') }[h.accion] }); if (j.fin && (j.espera -= dt) <= 0) cierra(j.fin);
  } else { ent.menu(); if (muestra && vista) { const m = muestra; m.a += dt * 0.45; const V = vista.vertical, c = vista.cam, g = m.v.forma === 'avion' ? 1.5 : m.v.forma === 'moto' ? 0.7 : m.v.forma === 'kart' ? 0.55 : ['camion', 'dragster', 'lancha'].includes(m.v.forma) ? 1.35 : 1, p = m.v.gente, d = p ? V ? 3.4 : 2.35 : (V ? 14.5 : 11) * g; c.fov = 38; c.up.set(0, 1, 0); c.position.set(Math.sin(p ? Math.sin(m.a) * 0.9 : m.a) * d, p ? 0.72 : 2.6 * g, Math.cos(p ? Math.sin(m.a) * 0.9 : m.a) * d); c.lookAt(0, p ? 0.54 : 0.65 * g, 0); const W = innerWidth, H = innerHeight; if (V) c.setViewOffset(W, H, 0, (m.alto ? 0.185 : 0.09) * H, W, H); else c.setViewOffset(W, H, 0.25 * W, -0.07 * H, W, H); c.updateProjectionMatrix(); p ? m.m.userData.mueve?.(t, c) : animarAuto(m.m, { v: 2, dir: Math.sin(t / 1400) * 0.5 }, dt); vista.pinta(dt); c.clearViewOffset(); } }
}

son = crearSonido();
try { vista = new Vista(lienzo); } catch (e) { console.error(e); capa.append(el('main.pantalla.falla', {}, el('p', {}, 'Punto de Fuga'), el('p', {}, tr('falla')))); }
if (vista) {
  vista.baja = n => { P.aj.grafica = n; guardar(); }; /* lo que este aparato aguanta se recuerda */
  ent = new Entrada(mando, k => { if (k === 'pausa' || k === 'atras') { if (j) J.pausa(!parado); else pan.atras(); } else if (k === 'vista' && j) { const i = VISTAS.indexOf(P.aj.vista); P.aj.vista = VISTAS[(i + 1) % 4]; guardar(); tab?.di(tr('v_' + P.aj.vista), 'suave', 0.9); } else if (k === 'op1' || k === 'op2') { if (!parado) j?.responde?.(k === 'op2' ? 1 : 0); } else if (k === 'pito') son.pito(COSA[P.puesto.pito]?.dato || 1); });
  pan = new Pantallas(capa, J); J.ajustar(); const h = /^#(n|x)=(\d{1,6})$/.exec(location.hash); /* #x=1234 abre ese encargo sin fin; #n=34, un nivel */ if (h && h[1] === 'x' && +h[2]) pan.sinfin(+h[2]); else if (h && +h[2] >= 1 && +h[2] <= hasta()) { P.vistos['p' + Math.floor((h[2] - 1) / 10)] = true; pan.abreNivel(+h[2]); } else pan.inicio(); requestAnimationFrame(cuadro);
  let hTam; addEventListener('resize', () => { clearTimeout(hTam); hTam = setTimeout(() => vista.medir(), 80); }); lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); if (j) J.pausa(true); }); lienzo.addEventListener('webglcontextrestored', () => { vista.medir(); vista.previa = null; if (vista.amb) vista.luces.estrena(vista.luces.nube.value); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (j && !parado) J.pausa(true); if (rep && !rep.fin) pan.atras(); guardar(); } }); addEventListener('pagehide', guardar); const uno = () => { son.prender(); if (!j) son.sintonizar('pizarra'); }; addEventListener('pointerdown', uno, { once: true }); addEventListener('keydown', uno, { once: true });
  /* el botón de atrás del celular */
  globalThis.fxAtras = () => { if (j) { J.pausa(!parado); return true; } if (pan.hoy && pan.hoy !== 'inicio') { pan.atras(); return true; } return false; };
}
/* solo lectura, para las pruebas y para quien audite */
globalThis.FORMULA_X = { version: globalThis.FX_VERSION || 'fuente', estado: () => ({ pantalla: pan?.hoy, jugando: !!j, parado, nivel: P.nivel, tipo: q?.t, fps: vista?.fps, escala: vista?.escala, dibujos: vista?.r.info.render.calls, triangulos: vista?.r.info.render.triangles, hud: j?.ver(), fin: j?.fin }) };
