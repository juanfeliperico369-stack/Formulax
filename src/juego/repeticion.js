/* Punto de Fuga · juego/repeticion.js — la mejor parte de la carrera, para verla y mandarla en video. No se guarda ninguna imagen: se
   guardan los mandos, y como la simulación siempre da lo mismo, se vuelve a correr hasta ese momento. */
import { P } from '../nucleo/guardado.js';
import { soltar } from '../mundo/arte.js';
import { PASO } from './fisica.js';
import { lim } from '../nucleo/util.js';
import { tr } from '../idiomas/indice.js';

const COSAS_DE_P = ['aj', 'estiloD', 'mejoras', 'puesto', 'tesoros', 'tuneo'];
/* corre f con la partida como estaba en ese momento y la deja como la encontró */
function como(foto, f) { const hoy = {}; for (const k in foto) { hoy[k] = P[k]; P[k] = foto[k]; } try { return f(); } finally { Object.assign(P, hoy); } }
const VALE = { xperfecta: d => 5 + Math.min(5, d.combo * 0.6), xbuena: () => 1.5, derrape: d => Math.min(9, d / 160), choque: d => d * 1.2, eliminado: () => 3, entrega: () => 4, aro: () => 1.2, pizarra: () => 1.5, fin: d => d.nota ? 3 : 0 };

export class Cinta {
  constructor() { this.foto = {}; for (const k of COSAS_DE_P) this.foto[k] = structuredClone(P[k]); this.l = []; this.n = 0; this.aj = [[0, this.foto.aj]]; this.hechos = []; this.u = ''; }
  graba(m, j) { const p = m.palanca || [0, 0], q = [m.dir, m.gas, m.freno, m.mano ? 1 : 0, m.poder ? 1 : 0, m.accion ? 1 : 0, p[0], p[1], j.pie ? j.vistaH : 0], u = q.join(); if (u !== this.u) { this.l.push([this.n, q]); this.u = u; } this.n++; }
  ajustes() { this.aj.push([this.n, { ...P.aj }]); }
  anota(k, d) { const v = VALE[k]?.(d) || 0; if (v) this.hechos.push([this.n, v, k]); }
  /* el momento con más cosas buenas alrededor; si hay empate, el último */
  mejor() { let m = null, mv = 0; for (const [n, , k] of this.hechos) { let v = 0; for (const [a, w] of this.hechos) if (a > n - 300 && a < n + 180) v += w * (a === n ? 1.5 : 1); if (v > mv || (v === mv && n !== m[0])) { mv = v; m = [n, k]; } } return m || [Math.max(0, this.n - 300), 'fin']; }
}
/* vuelve a correr una cinta, paso a paso */
export class Lector {
  constructor(c, crear) { this.c = c; this.i = this.a = this.n = 0; this.j = como(c.foto, crear); }
  paso() { const c = this.c; if (this.n >= c.n) return false; while (c.l[this.i + 1]?.[0] <= this.n) this.i++; while (c.aj[this.a + 1]?.[0] <= this.n) this.a++; const q = c.l[this.i][1]; if (this.j.pie) this.j.vistaH = q[8]; como({ aj: c.aj[this.a][1] }, () => this.j.paso(PASO, { dir: q[0], gas: q[1], freno: q[2], mano: !!q[3], poder: !!q[4], accion: !!q[5], palanca: [q[6], q[7]] })); this.n++; return true; }
}

const TIPOS = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'];
const SUENA = { xperfecta: 'perfecto', xbuena: 'casi', pizarra: 'nitro', choque: 'choque', derrape: 'combo', aro: 'aro', entrega: 'premio', eliminado: 'eliminado', fin: 'gana' };
export class Repeticion {
  constructor(lienzo, vista, son, q, cinta, crear, nombre) {
    Object.assign(this, { vista, son, q, nombre, lienzo }); const [n, k] = cinta.mejor(); this.k = k; this.en = n; this.desde = Math.max(0, n - 390); this.hasta = Math.min(cinta.n, n + 210); this.vivo = false;
    this.lec = new Lector(cinta, () => crear((e, d) => { if (this.vivo && SUENA[e]) son.efecto(SUENA[e]); if (this.vivo && e === 'xperfecta') this.golpe = 0.35; })); const V = vista.vertical; this.W = V ? 720 : 1280; this.H = V ? 1280 : 720; this.tela = document.createElement('canvas'); this.tela.width = this.W; this.tela.height = this.H; this.x = this.tela.getContext('2d', { alpha: false }); this.x.fillStyle = '#17121f'; this.x.fillRect(0, 0, this.W, this.H); this.acu = 0; this.golpe = 0; this.fin = false; this.video = null;
  }
  /* un cuadro: primero adelanta sin dibujar, de a pedazos para no congelar el aparato; después se ve */
  cuadro(dt) {
    if (this.fin) return; const L = this.lec; if (!this.vivo) { const t = performance.now(); while (L.n < this.desde && performance.now() - t < 12) if (!L.paso()) break; if (L.n < this.desde && L.n < L.c.n) return; this.vivo = true; this.arranca?.(); this.graba(); }
    const u = (L.n - this.en) / 60, lento = u > -0.45 && u < 0.5 ? 0.4 : 1; this.acu += dt * lento; let k = 0; while (this.acu >= PASO && k++ < 6) { this.acu -= PASO; if (L.n >= this.hasta || !L.paso()) return this.termina(); } if (k > 6) this.acu = 0;
    const j = L.j, calle = !!j.ciu, c = j.pie || j.c, modo = u < -1.7 ? 'tercera' : u < 1.4 ? (calle ? 'cenital' : 'costado') : calle ? 'tercera' : 'panoramica'; j.dibuja(lim(this.acu / PASO, 0, 1), dt * lento, modo); const f = this.vista.f.uniforms; this.golpe = Math.max(0, this.golpe - dt * 2); f.uGolpe.value = P.aj.movimiento ? this.golpe : 0; f.uPiz.value = j.pizarra > 0 ? 1 : 0; f.uVel.value = 0; this.vista.pinta(dt);
    this.son.rodar({ v: Math.abs(c.v || 0), vmax: j.f?.vmax || 40, gas: j.pie ? 0 : 1, derrapa: Math.abs(c.lat || 0) > 2.6 ? 1 : 0, nitro: j.pizarra > 0, tierra: 0 }); this.vineta(c, u);
  }
  /* la imagen queda dentro de una viñeta de cómic, con su letrero */
  vineta(c, u) {
    const { x, W, H, lienzo: l } = this, k = Math.max(W / l.width, H / l.height), w = l.width * k, h = l.height * k; x.imageSmoothingEnabled = k < 1; x.drawImage(l, (W - w) / 2, (H - h) / 2, w, h);
    x.strokeStyle = '#17121f'; x.lineWidth = 44; x.strokeRect(0, 0, W, H); x.strokeStyle = '#fffdf2'; x.lineWidth = 5; x.strokeRect(22, 22, W - 44, H - 44);
    const caja = (t, f, a, b, fondo, der, pie) => { x.font = f; const an = Math.min(W - 80, x.measureText(t).width + 36), al = 62, X = der ? W - a - an : a, Y = pie ? H - b - al : b; x.fillStyle = fondo; x.fillRect(X, Y, an, al); x.strokeStyle = '#17121f'; x.lineWidth = 5; x.strokeRect(X, Y, an, al); x.fillStyle = '#17121f'; x.textBaseline = 'middle'; x.fillText(t, X + 18, Y + al / 2 + 3, an - 36); };
    const km = P.aj.kmh ? 3.6 : 2.237; caja(this.k === 'xperfecta' && u > -0.05 ? tr('perfecta') : tr('t_' + this.q.t), '700 34px "Balsamiq Sans",sans-serif', 40, 40, '#ffd84a'); caja(`${Math.round(Math.abs(c.v || 0) * km)} ${P.aj.kmh ? 'km/h' : 'mph'}`, '400 46px "Jersey 10",monospace', 40, 40, '#fffdf2', false, true); caja(this.nombre, '900 40px "Londrina Solid",sans-serif', 40, 40, '#ff5a4a', true, true);
  }
  graba() {
    const MR = globalThis.MediaRecorder; if (!MR || !this.tela.captureStream) return; const tipo = TIPOS.find(t => MR.isTypeSupported(t)); if (!tipo) return; try { const s = this.tela.captureStream(30), a = this.son.salida(); if (a) for (const t of a.getAudioTracks()) s.addTrack(t.clone()); const g = this.mr = new MR(s, { mimeType: tipo, videoBitsPerSecond: 6e6 }), p = []; g.ondataavailable = e => e.data.size && p.push(e.data); g.onstop = () => { s.getTracks().forEach(t => t.stop()); if (this.fin && !this.roto && p.length) { this.video = new Blob(p, { type: tipo.split(';')[0] }); this.listo?.(this.video); } }; g.onerror = () => { this.roto = true; }; g.start(1000); } catch (e) { console.warn(e); this.mr = null; }
  }
  termina() { this.fin = true; this.son.apagar(); if (this.mr?.state === 'recording') this.mr.stop(); else this.listo?.(null); }
  quitar() { if (!this.fin) { this.roto = true; this.termina(); } this.listo = this.arranca = null; soltar(this.lec.j.escena); }
}
