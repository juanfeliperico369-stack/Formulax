/* Punto de Fuga · juego/fisica.js — cómo se maneja. Paso fijo de 60 Hz: el juego va igual de rápido en cualquier pantalla.
   La regla que sostiene todo es la de la clase del Profe: en una curva de radio r, con agarre a, la velocidad máxima es v = √(a·r);
   y para bajar de v a u frenando a b metros por segundo cada segundo hacen falta (v² − u²) / 2b metros. */
import { lim, mez, dif, amort } from '../nucleo/util.js';
export const PASO = 1 / 60;
export const vCurva = (a, r) => Math.sqrt(a * r);
export const metrosFreno = (v, u, b) => Math.max(0, (v * v - u * u) / (2 * b));
/* ficha: vmax m/s, ace m/s², fre m/s², agarre m/s², giro rad/s, der (0..1, qué tanto se deja llevar de lado) */
export function crearCuerpo(f, x = 0, z = 0, h = 0) { return { f, x, z, y: 0, h, vx: 0, vz: 0, v: 0, lat: 0, dir: 0, derrape: 0, angulo: 0, turbo: 0, pega: 0, desgaste: 0, golpe: 0, ax: 0, ay: 0 }; }
export function mover(c, m, dt, e = {}) {
  const f = c.f, sh = Math.sin(c.h), ch = Math.cos(c.h); let vf = c.vx * sh + c.vz * ch, vl = c.vx * ch - c.vz * sh;
  const gomas = 1 - 0.32 * c.desgaste, piso = e.piso ?? 1, a = f.agarre * gomas * piso * (1 + (c.pega > 0 ? 0.16 : 0)) * (e.carga ? 1 + 0.35 * (vf / f.vmax) ** 2 : 1), vm = f.vmax * (c.turbo > 0 ? 1.16 : 1) * (e.rebufo ? 1.08 : 1) * (e.fuera ? 0.62 : 1), gas = m.gas, fr = m.freno;
  c.dir = amort(c.dir, m.dir, Math.abs(m.dir) > Math.abs(c.dir) ? 9 : 14, dt);
  let ac = 0; if (gas > 0) ac += f.ace * gas * (c.turbo > 0 ? 1.7 : 1) * Math.max(-0.5, 1 - (Math.max(0, vf) / vm) ** 2.2); if (vf > vm) ac -= (vf - vm) * 1.4; if (fr > 0) ac -= vf > 1 ? f.fre * fr * gomas * piso * (1 - 0.72 * c.derrape) : vf > -8 ? 7 * fr : 0; if (!gas && !fr) ac -= Math.sign(vf) * Math.min(Math.abs(vf) * 0.35 + 0.6, Math.abs(vf) / dt); if (e.cuesta) ac -= 9.8 * e.cuesta * 0.7;
  /* de lado: freno de mano, o frenar girando fuerte y rápido */
  const quiere = m.mano || (fr > 0.5 && Math.abs(c.dir) > 0.55 && vf > 13 && f.der > 0.25), sigue = c.derrape > 0.35 && Math.abs(vl) > 2.4 && gas > 0; c.derrape = lim(c.derrape + (quiere && vf > 8 ? 5.5 : sigue ? -0.55 * (1.2 - f.der) : -3.2) * dt, 0, 1);
  const k = c.derrape * (0.6 + 0.4 * f.der), tope = a * (1 + k * 1.3) / Math.max(4, Math.abs(vf)), gi = f.giro * lim(Math.abs(vf) / 7, 0, 1) * (1 + k * 0.35), yaw = lim(c.dir * gi, -tope, tope) * (vf < -0.5 ? -1 : 1); c.h += yaw * dt;
  vf += ac * dt - Math.abs(yaw) * Math.abs(vf) * (0.05 + k * 0.1) * dt; const suelta = mez(9.5, 0.75, k) * gomas * piso * (e.resbala ?? 1); vl *= Math.exp(-suelta * dt);
  const s2 = Math.sin(c.h), c2 = Math.cos(c.h); /* la velocidad conserva su rumbo: el carro gira y la inercia lo sigue */
  const wx = sh * vf + ch * vl, wz = ch * vf - sh * vl; let nf = wx * s2 + wz * c2, nl = wx * c2 - wz * s2; nl *= Math.exp(-suelta * dt); const nv = Math.hypot(vf, vl), cor = Math.hypot(nf, nl); if (cor > 0.1 && k < 0.5) { const q = mez(1, nv / cor, 0.9); nf *= q; }
  c.vx = s2 * nf + c2 * nl; c.vz = c2 * nf - s2 * nl; c.x += c.vx * dt; c.z += c.vz * dt; c.v = nf; c.lat = nl; c.angulo = Math.atan2(nl, Math.max(1, Math.abs(nf))); c.ax = yaw * nf; c.ay = ac; c.turbo = Math.max(0, c.turbo - dt); c.pega = Math.max(0, c.pega - dt); c.golpe = Math.max(0, c.golpe - dt * 3); return c;
}
/* rebote contra algo quieto con normal (nx,nz): conserva lo que va a lo largo */
export function rebota(c, nx, nz, dureza = 0.35) { const q = c.vx * nx + c.vz * nz; if (q >= 0) return 0; c.vx -= (1 + dureza) * q * nx; c.vz -= (1 + dureza) * q * nz; const k = lim(-q / 26, 0, 1); c.vx *= 1 - 0.1 * k - 0.02; c.vz *= 1 - 0.1 * k - 0.02; if (Math.hypot(c.vx, c.vz) > 4) { const h = Math.atan2(c.vx, c.vz), d = dif(h, c.h); if (Math.abs(d) < 1.6) c.h += d * 0.22; } c.golpe = Math.max(c.golpe, k); return -q; }
/* un perseguidor sencillo: apunta y acelera */
export function apunta(c, x, z) { const d = dif(Math.atan2(x - c.x, z - c.z), c.h); return { dir: lim(d * 2.2, -1, 1), dif: d }; }
