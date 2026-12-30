/* Punto de Fuga · juego/pareja.js — derrape en pareja: dos carros, dos vueltas y un solo muro. En la primera se persigue y vale quedarse
   pegado mientras se va de lado; en la segunda se va adelante y vale el ángulo. Tocarse cuesta. */
import { Ruta, marcaDe } from './rutas.js';
import { en } from '../mundo/isla.js';
import { ancho } from './circuito.js';
import { P } from '../nucleo/guardado.js';
import { lim, dif, amort } from '../nucleo/util.js';

export class Pareja extends Ruta {
  constructor(j, id) { super(j, id); const r = this.R[0]; r.s = this.s0 + 12; r.l = r.l0 = 2.2; r.ang = 0; r.v = 0; this.pts = 0; this.el = 0; this.fase = 0; this.dicha = -1; this.roce = 0; /* para esta carrera el carro sale con el diferencial cerrado y llantas de deslizar */ this.f0 = j.c.f; j.c.f = { ...j.c.f, der: 1, giro: j.c.f.giro * 1.12 }; this.coloca(0); }
  quita() { this.j.c.f = this.f0; super.quita(); }
  giroEn(s, d = 11) { const a = en(this.p, s), b = en(this.p, s + d); return dif(Math.atan2(b.tx, b.tz), Math.atan2(a.tx, a.tz)); }
  /* quien acompaña: adelante espera sin dejarse alcanzar; atrás se pega a la puerta */
  coloca(dt) {
    const r = this.R[0]; if (r.ang == null) return super.coloca(dt); const f = this.j.f, o = en(this.p, r.s), a = en(this.p, r.s + 6 + r.v * 0.5), k = Math.max(Math.abs(o.k), Math.abs(a.k), 1e-5), g = r.s - this.prog, W = l => ancho(this.p, r.s, l) - 1.4, sk = [0.72, 0.96, 1.15][P.aj.dif];
    if (this.cuenta <= 0 && dt) {
      const curva = Math.sqrt(f.agarre * 0.8 / k), libre = Math.min(f.vmax * 0.86, curva); let v; if (!this.fase) v = libre * lim(1.12 - (g - 9) * 0.028, 0.45, 1.12); else if (this.cede) { v = Math.min(libre, Math.max(3, Math.abs(this.j.c.v) - 7)); if (g < -7) this.cede = false; } else v = Math.min(curva * 1.18, Math.max(0, Math.abs(this.j.c.v) + (-8.5 - g) * 0.9));
      r.v += lim(v - r.v, -f.fre * 0.7 * dt, f.ace * 0.9 * dt); r.s += Math.max(0, r.v) * dt; const giro = this.giroEn(r.s), q = lim(giro * 1.05, -0.72, 0.72) * lim(r.v / 9, 0, 1); r.ang = amort(r.ang, q, 5, dt); this.el += dt * 47 * sk * lim(Math.abs(r.ang) / 0.5, 0, 1.2) * (Math.abs(r.ang) > 0.16 ? 1 : 0);
      const lado = this.cede ? 1 : this.fase ? Math.sign(-(this.lado || 0) || 1) * 0.55 : 0, meta = giro ? Math.sign(giro) * Math.min(1.4, W(Math.sign(giro))) : lado * 2.6; r.l += lim(lim(Math.abs(giro) > 0.15 && !this.cede ? meta : lado * 2.6 || r.l0 * 0.6, -W(-1), W(1)) - r.l, -3 * dt, 3 * dt); r.l = lim(r.l, -W(-1), W(1));
    }
    r.x = o.x + o.tz * r.l; r.z = o.z - o.tx * r.l; r.y = o.y; r.h = Math.atan2(o.tx, o.tz); r.dir = lim(-r.ang * 1.5, -1, 1); r.lejos = false;
  }
  paso(dt) {
    if (this.fin) return; const j = this.j, c = j.c; if (this.dicha !== this.fase) { this.dicha = this.fase; j.avisa('pareja', this.fase); } super.paso(dt); if (this.fin) return; const r = this.R[0]; if (!this.fase && this.prog >= this.s0 + this.p.largo) { this.fase = 1; this.cede = true; }
    if (this.cuenta <= 0) { const d = Math.hypot(c.x - r.x, c.z - r.z), cerca = lim(1 - (d - 6) / 17, 0.12, 1), lado = Math.abs(c.lat) > 1.3 && c.v > 5 ? lim(Math.abs(c.angulo) / 0.42, 0.25, 1.2) : 0; this.cerca = cerca; this.pts += dt * (this.fase ? 118 * lado : 150 * lado * cerca + (Math.abs(this.giroEn(this.prog)) > 0.2 && c.v > 6 ? 26 * cerca : 0)); this.roce = Math.max(0, this.roce - dt); if (d < 2.45 && !this.roce && !this.fase) { this.roce = 1.4; this.pts = Math.max(0, this.pts - 60); j.avisa('pareja', 2); } }
    this.puesto = this.pts >= this.el ? 1 : 2;
  }
  get duo() { return [Math.round(this.pts), Math.round(this.el)]; }
  /* con un dedo también se va de lado: jala el freno de mano al entrar en la curva */
  piloto(c) { const e = super.piloto(c), g = this.giroEn(this.prog + 4 + Math.abs(c.v) * 0.3, 9); const en = Math.abs(g) > 0.3 && c.v > 8; return { ...e, freno: en && c.v < 17 ? 0 : e.freno, mano: en && c.derrape < 0.8 }; }
  termina() { const k = marcaDe(this.id, this.j.q.m), [yo, el] = this.duo, puesto = yo >= el ? 1 : 2, a = P.mejor[k], premio = Math.round(this.q.premio * (puesto > 1 ? 0.3 : a ? 0.6 : 1) / 10) * 10, marca = !a || yo > a; if (marca && yo > 0) P.mejor[k] = yo; this.puesto = puesto; this.fin = true; this.j.avisa('rutafin', { id: this.id, puesto, de: 2, premio, puntos: [yo, el], tiempo: this.t, marca, saca: 0 }); this.j.deja(); }
  dibuja(dt) { super.dibuja(dt); const r = this.R[0]; r.m.rotation.y = r.h + r.ang; if (Math.abs(r.ang) > 0.2 && r.v > 6) for (const l of [-0.8, 0.8]) if (Math.random() < dt * 34) this.j.ef.polvo(r.x - Math.sin(r.h + r.ang) * 1.6 + Math.cos(r.h) * l, r.y + 0.15, r.z - Math.cos(r.h + r.ang) * 1.6 - Math.sin(r.h) * l, 0xe6e4e0, 1.1, 1.3); }
}
