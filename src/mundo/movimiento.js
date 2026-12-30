/* Punto de Fuga · mundo/movimiento.js — cómo se mueve la gente. Los ángulos se midieron en películas de dominio público con un detector de poses
   (docs/MOVIMIENTO.md): aquí no hay imagen ni grabación de nadie, solo curvas. Cada una es una serie de Fourier en radianes: [media, cos1, sen1, cos2, sen2…].
   El ciclo empieza cuando el talón toca el suelo. cad cadera · rod rodilla · pie inclinación del pie · hom hombro · cod codo */
import { lim } from '../nucleo/util.js';
const CICLO = {
  camina: { cad: [0.1193, 0.4339, -0.0484, -0.0479, -0.0595, -0.0429, 0.0163, 0.0165, 0.0088, -0.0044, -0.0150, -0.0054, 0.0041], rod: [0.4355, -0.0671, -0.3059, -0.2212, 0.1377, -0.0200, 0.0659, 0.0164, 0.0042, -0.0028, -0.0048, 0.0002, -0.0017], pie: [-0.1781, 0.3295, 0.2690, 0.1079, -0.2568, -0.0420, -0.0113, 0.0086, -0.0037, 0.0178, 0.0053, 0.0161, -0.0017], hom: [-0.0793, -0.1799, -0.0120, 0.0038, -0.0241, -0.0275, -0.0119], cod: [0.5366, -0.2514, -0.0896, 0.0336, 0.0708] },
  corre: { cad: [0.2811, 0.1934, -0.5381, 0.0507, 0.0674, -0.0094, 0.0307, -0.0044, -0.0044, -0.0036, -0.0051, -0.0027, 0.0011], rod: [0.9339, -0.5308, -0.2759, 0.0999, 0.1698, -0.0623, 0.1123, -0.0319, -0.0106, 0.0015, -0.0048, 0.0026, -0.0037], pie: [-0.5768, 0.6076, -0.1708, 0.0851, 0.0919, -0.0510, 0.0448, -0.0418, -0.0211, -0.0056, -0.0257, 0.0085, -0.0138], hom: [-0.0015, -0.4322, 0.1700, 0.0134, -0.0036, 0.0021, -0.0022], cod: [1.7544, 0.0089, 0.0369, 0.0699, -0.0385] },
};
const TAU = Math.PI * 2, val = (c, f) => { let s = c[0]; for (let h = 1; 2 * h < c.length; h++) s += c[2 * h - 1] * Math.cos(h * f) + c[2 * h] * Math.sin(h * f); return s; };
export const GESTO = { doce: false };
const MUSLO = 0.42, CANILLA = 0.37, liso = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
/* dónde queda la planta: lo más bajo entre talón y punta, contado desde la cadera */
const planta = (h, k, p) => { const y = -MUSLO * Math.cos(h) - CANILLA * Math.cos(h - k), s = Math.sin(p), c = Math.cos(p); return y - 0.065 * c + Math.min(-0.07 * s, 0.15 * s); };
/* lo que se avanza en un ciclo para que el pie apoyado no resbale: con estas medidas se limpiaron las curvas */
const ZANCADA = { camina: 1.42, corre: 3.1 };

/* poses de estar parado, también medidas: hombro (adelante, hacia afuera, giro) y codo, en radianes, para cada brazo */
const POSES = {
  suelta: [[0.05, 0.09, 0, 0.32], [0.05, 0.09, 0, 0.32]],
  cintura: [[-0.17, 0.82, -1.3, 1.42], [-0.12, 0.8, -1.3, 1.42]],
  cruzados: [[0.5, 0.02, -1.12, 1.75], [0.66, 0.02, -1.2, 1.6]],
  habla: [[0.32, 0.2, -0.35, 1.3], [0.2, 0.16, -0.3, 1.12]],
  saluda: [[1.5, 0.95, 0, 1.95], [0.05, 0.09, 0, 0.32]],
};
const RONDA = { E: ['suelta', 'cintura'], D: ['cruzados', 'suelta'], M: ['cintura', 'cruzados'], L: ['cruzados', 'habla'], O: ['suelta', 'cruzados'], B: ['suelta', 'cintura'], V: ['cintura', 'suelta'], T: ['cruzados', 'cintura'], R: ['suelta', 'cintura'], K: ['habla', 'cintura'] };
export const brazo = (b, e, [f, a, g, c], s) => { b.rotation.set(-f, -s * -g, s * a, 'XZY'); e.rotation.x = -c; };

/* `mira`: { rumbo, cerca } si hay alguien a quien atender: voltea, saluda una vez y luego conversa */
export function andar(g, v, dt, mira) {
  const u = g.userData, s = u.v = (u.v || 0) + (Math.abs(v) - (u.v || 0)) * Math.min(1, dt * 9), and = liso(0.05, 0.5, s), co = liso(2.1, 3.5, s), W = CICLO.camina, R = CICLO.corre, mz = (k, f) => { const a = val(W[k], f); return co > 0 ? a + (val(R[k], f) - a) * co : a; };
const paso = 0.62 + 0.38 * lim(s / 1.35, 0, 1.2), tr = lim(0.6 + 0.4 * (s - 2.8) / 2.8, 0.55, 1.08), lw = ZANCADA.camina * paso, lr = ZANCADA.corre * tr, zan = lw + (lr - lw) * co, corto = paso + (1 - paso) * co, ab = 1 + (tr - 1) * co; u.f = (u.f + s * dt / zan * TAU) % (TAU * 64); u.r = (u.r || 0) + dt; let alto = -9;
  const br = Math.sin(u.r * 1.55 + u.k), pe = Math.sin(u.r * 0.37 + u.k * 2) * (1 - and);
  for (const i of [0, 1]) {
    const f = u.f + i * Math.PI, h = (mz('cad', f) * ab + 0.16 * (1 - ab)) * corto * and + (i ? 1 : -1) * 0.03 * pe * (1 - and), k = Math.max(0, mz('rod', f) * and * corto + (1 - and) * (0.05 + 0.13 * Math.max(0, i ? pe : -pe))), p = mz('pie', f) * and * corto; u.p[i].rotation.x = -h; u.r_[i].rotation.x = k; u.q[i].rotation.x = -p + h - k; alto = Math.max(alto, -planta(h, k, p));
  }
  const fa = (u.f / TAU % 0.5 + 0.5) % 0.5, vuelo = co * (fa > 0.25 ? Math.sin((fa - 0.25) / 0.25 * Math.PI) * 0.06 : 0); u.c.position.y = alto - 0.86 + vuelo; u.c.position.x = 0.014 * Math.cos(u.f) * and * (1 - co) + 0.016 * pe;
  /* en los estilos dibujados el gesto va a doce poses por segundo, como en papel; piernas y paso siguen a la velocidad de la pantalla para que el pie no patine */
  if (GESTO.doce) { u.da = (u.da ?? 1) + dt; if (u.da < 1 / 12) return; dt = Math.min(u.da, 0.1); u.da = 0; }
  /* el tronco: gira contra la pelvis, se inclina al correr y respira al estar quieto */
  const gi = Math.cos(u.f); u.t.rotation.set((0.03 + 0.05 * and + 0.12 * co) * and + 0.006 * br, gi * (0.06 + 0.07 * co) * and, -0.02 * pe - 0.014 * gi * and);
  if (u.cab) { let r = 0; if (mira) { r = (mira.rumbo - g.rotation.y) % TAU; if (r > Math.PI) r -= TAU; if (r < -Math.PI) r += TAU; r = Math.abs(r) > 2.1 ? 0 : lim(r, -1.05, 1.05); } else r = 0.22 * Math.sin(u.r * 0.23 + u.k) * (1 - and); u.gc = (u.gc || 0) + (r - (u.gc || 0)) * Math.min(1, dt * 4); u.t.rotation.y += u.gc * 0.3; u.cab.rotation.set(-u.t.rotation.x * 0.8 + 0.02 * br * (1 - and), u.gc * 0.7 - (and ? gi * 0.05 * and : 0), 0.03 * pe); }
  /* los brazos: al andar, la curva medida; parado, una pose que cambia sin prisa */
  if (mira?.cerca) { if (u.sal === undefined) u.sal = 1.9; u.sal = Math.max(0, u.sal - dt); } else if (mira) u.sal = undefined;
  const lis = RONDA[u.id] || ['suelta', 'cintura'], n = and > 0.5 ? 'suelta' : u.sal > 0 ? 'saluda' : mira?.cerca ? 'habla' : lis[Math.floor(u.r / 9 + u.k) % lis.length], P = POSES[n], B = u.pose ||= P.map(q => q.slice()), ve = 1 - Math.exp(-dt * 5);
  for (const i of [0, 1]) {
    const l = i ? 1 : -1, b = B[i]; for (let j = 0; j < 4; j++) b[j] += (P[i][j] - b[j]) * ve; let [f, a, gr, c] = b; f += 0.012 * br;
    if (n === 'habla') { const w = u.r * 2.1 + i * 1.9 + u.k, m = 0.5 + 0.5 * Math.sin(u.r * 0.7 + i * 2); f += 0.13 * Math.sin(w) * m; c += 0.24 * Math.sin(w * 1.37 + 0.6) * m; gr += 0.3 * Math.sin(w * 0.8) * m; } else if (n === 'saluda' && !i) c += 0.24 * Math.sin(u.r * 9);
    if (and > 0) { const F = u.f + i * Math.PI, x = [mz('hom', F) * (0.7 + 0.3 * corto), 0.09 + 0.08 * co, -0.12 - 0.3 * co, mz('cod', F)]; f += (x[0] - f) * and; a += (x[1] - a) * and; gr += (x[2] - gr) * and; c += (x[3] - c) * and; }
    brazo(u.b[i], u.e[i], [f, a, gr, c], l);
  }
}
/* las mismas curvas, con dos armónicos, para la multitud que se dibuja de una sola vez en la tarjeta */
const g4 = c => c.slice(0, 5).map(x => x.toFixed(3)), glsl = c => { const [a, b, d, e, f] = g4(c); return `(${a}+${b}*cos(f)+(${d})*sin(f)+(${e})*cos(2.*f)+(${f})*sin(2.*f))`.replace(/\+-/g, '-'); };
export const GENTE_GLSL = ` { float m=tipo-8.; if(m>.05){ float l=sign(q.x); vec2 d=normalize(instanceMatrix[2].xz+1e-5); float f=dot(instanceMatrix[3].xz,d)*${(TAU / ZANCADA.camina).toFixed(3)}+(l>0.?3.14159:0.); bool pierna=m<.24,baila=pierna?m>.14:m>.34; float h,k,b=pierna?.86:1.36,c=pierna?.44:1.08;
  if(baila){ float w=uTiempo*6.6+instanceMatrix[3].x*3.; h=pierna?.18*abs(sin(w)):.3*sin(w+l); k=pierna?.36*abs(sin(w)):0.; } else if(pierna){ h=${glsl(CICLO.camina.cad)}; k=max(0.,${glsl(CICLO.camina.rod)}); } else { h=${glsl(CICLO.camina.hom)}; k=-${glsl(CICLO.camina.cod)}; }
  if(p.y<c){ vec2 v=vec2(p.y-c,p.z); p.y=c+v.x*cos(k)-v.y*sin(k); p.z=v.x*sin(k)+v.y*cos(k); } vec2 v=vec2(p.y-b,p.z); p.y=b+v.x*cos(h)+v.y*sin(h); p.z=-v.x*sin(h)+v.y*cos(h); } }`;
