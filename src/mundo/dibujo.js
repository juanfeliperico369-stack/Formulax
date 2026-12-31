/* Punto de Fuga · mundo/dibujo.js — lo que hace el aire se dibuja a mano: humo, agua, golpes y hojas, cuadro por cuadro y a doce por
   segundo, sobre tarjetas que viven en el mundo 3D. La simulación y las posiciones siguen a sesenta: solo el dibujo va por pasos. */
import * as T from '../motor/three.module.min.js';
import { azar, hex } from '../nucleo/util.js';
import { U, nivelDe } from './arte.js';

/* la misma bruma, la misma noche y el mismo baño de color para todo lo que no usa el material grande */
export const AIRE = `uniform vec3 uSol,uSombra,uBruma,uLuzC,uBano,uA,uFoco; uniform vec2 uRumbo; uniform float uLejos,uNoche,uFuerza,uReal;
 vec3 bruma(vec3 c,vec3 w,float d){ vec3 V=normalize(cameraPosition-w); float mie=pow(max(dot(-V,uSol),0.),5.); vec3 b=mix(uBruma,uBruma*.72+uLuzC*.34,mie*.8*uFuerza); b=mix(b,mix(b,uA,.16),1.-mie); return mix(c,b,smoothstep(uLejos*.3,uLejos,d)); }
 float faro(vec3 w){ vec3 p=w-uFoco; float f=dot(p.xz,uRumbo),l=abs(dot(p.xz,vec2(-uRumbo.y,uRumbo.x))); return uNoche*smoothstep(46.,4.,f)*smoothstep(.5,7.,f)*smoothstep(f*.36+1.6,f*.3+.8,l)*step(p.y,5.); }`;
export const delAire = () => Object.fromEntries(['uSol', 'uSombra', 'uBruma', 'uLuzC', 'uBano', 'uA', 'uFoco', 'uRumbo', 'uLejos', 'uNoche', 'uFuerza', 'uReal'].map(k => [k, U[k]]));
/* transparente sin tocar el canal donde la hoja final guarda la tinta */
export const VELO = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor };

/* ── la lámina: ocho dibujos por fila. Rojo, cuánta luz le da; verde, la raya de lápiz; azul, si alumbra por sí mismo ── */
export const FILAS = { humo: 0, humo2: 1, agua: 2, golpe: 3, hoja: 4 }; const N = 8, NF = 5; let lamina = null;
function dibujarLamina() {
  if (lamina) return lamina; const L = matchMedia('(pointer: coarse)').matches ? 96 : 128, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = L * N; c.height = L * NF; x.lineCap = x.lineJoin = 'round';
  /* una mancha de contorno irregular, como sale del pincel */
  const mancha = (cx, cy, r, s, col, borde = 0.72) => { const q = x.createRadialGradient(cx, cy, 0, cx, cy, r * 1.08); q.addColorStop(0, `rgba(${col},1)`); q.addColorStop(borde, `rgba(${col},1)`); q.addColorStop(1, `rgba(${col},0)`); x.fillStyle = q; x.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * 6.2832, k = r * (1 + 0.07 * Math.sin(a * 3 + s) + 0.05 * Math.sin(a * 5 - s * 2)); x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * k, cy + Math.sin(a) * k); } x.fill(); };
  const celda = (f, k, pinta) => { x.save(); x.beginPath(); x.rect(k * L, f * L, L, L); x.clip(); x.translate((k + 0.5) * L, (f + 0.5) * L); x.scale(L / 100, L / 100); pinta(k / (N - 1), k); x.restore(); };
  for (let v = 0; v < 2; v++) for (let k = 0; k < N; k++) celda(v, k, t => {
    const r = azar('humo' + v), B = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283 + r() * 0.8, d = i < 3 ? r() * 0.3 : 0.55 + r() * 0.45; return { a, d, r: r.entre(0.7, 1.15) * (i < 3 ? 1.35 : 1), s: r() * 9, cae: r.entre(0.45, 1) }; });
    const abre = 9 + 21 * (1 - (1 - t) ** 2), gr = q => (9 + 9 * t) * q.r * (t > q.cae ? Math.max(0.2, 1 - (t - q.cae) * 1.7) : 1), en = q => [Math.cos(q.a + t * 0.5) * abre * q.d, Math.sin(q.a + t * 0.5) * abre * q.d * 0.86 - t * 5];
    for (const q of B) mancha(...en(q), gr(q), q.s + t * 2, '60,0,0', 0.55 - t * 0.25); x.globalCompositeOperation = 'source-atop';
    for (const q of B) { const [a, b] = en(q), g = gr(q); mancha(a - g * 0.16, b - g * 0.24, g * 0.84, q.s + t * 3, '148,0,0', 0.8); } for (const q of B) { const [a, b] = en(q), g = gr(q); mancha(a - g * 0.3, b - g * 0.42, g * 0.55, q.s + t * 4, '236,0,0', 0.74); }
    x.lineWidth = 1.2; for (const q of B.slice(2)) { if (q.cae < 0.62) continue; const [a, b] = en(q), g = gr(q); x.strokeStyle = `rgba(168,${210 - 90 * t | 0},0,${0.8 - 0.5 * t})`; x.beginPath(); x.arc(a, b, g * 0.93, 0.15 + Math.sin(q.s) * 0.3, 1.75 + Math.cos(q.s + t * 3) * 0.3); x.stroke(); }
    /* al final se abre en jirones */
    x.globalCompositeOperation = 'destination-out'; if (t > 0.35) for (let i = 0; i < 7; i++) { const a = r() * 6.283, d = r() * 26; mancha(Math.cos(a) * d, Math.sin(a) * d, (t - 0.35) * r.entre(8, 21), i, '0,0,0', 0.4); }
  });
  for (let k = 0; k < N; k++) celda(FILAS.agua, k, t => { const r = azar('agua'); for (let i = 0; i < 26; i++) { const a = -Math.PI * r.entre(0.08, 0.92), v = r.entre(22, 58), X = Math.cos(a) * v * t * 0.8, Y = 26 + Math.sin(a) * v * t * 1.5 + 62 * t * t, g = r.entre(1.4, 4.4) * (1 - t * 0.55), an = Math.atan2(Math.sin(a) * v * 1.5 + 124 * t, Math.cos(a) * v * 0.8), l = g * (2.6 - t); x.strokeStyle = 'rgba(120,0,0,.9)'; x.lineWidth = g * 1.5; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - Math.cos(an) * l, Y - Math.sin(an) * l); x.stroke(); x.strokeStyle = 'rgba(255,0,0,1)'; x.lineWidth = g * 0.75; x.beginPath(); x.moveTo(X - 0.4, Y - 0.6); x.lineTo(X - Math.cos(an) * l * 0.6, Y - Math.sin(an) * l * 0.6); x.stroke(); } if (t < 0.75) for (let i = 0; i < 6; i++) mancha((i - 2.5) * (7 + 8 * t), 26 - Math.sin(i * 1.3) * 5, (9 - 10 * t) * r.entre(0.7, 1.2), i, i % 2 ? '235,0,0' : '170,0,0', 0.5); });
  for (let k = 0; k < N; k++) celda(FILAS.golpe, k, t => { const r = azar('golpe'); for (let i = 0; i < 17; i++) { const a = i / 17 * 6.283 + r() * 0.3, R = r.entre(24, 47), de = R * (t < 0.2 ? 0 : (t - 0.2) * 1.1), hasta = Math.min(R, R * (0.45 + t * 2.4)), w = r.entre(2.6, 6.5) * (1 - t); if (hasta <= de) continue; const P = (d, o) => [Math.cos(a) * d - Math.sin(a) * o, Math.sin(a) * d + Math.cos(a) * o]; x.fillStyle = `rgba(255,0,${255 - 150 * t | 0},1)`; x.beginPath(); x.moveTo(...P(de, w * 0.5)); x.lineTo(...P(hasta, 0)); x.lineTo(...P(de, -w * 0.5)); x.fill(); } });
  for (let k = 0; k < N; k++) celda(FILAS.hoja, k, (t, n) => { const an = Math.max(0.16, Math.abs(Math.cos(n / N * Math.PI))), tor = Math.sin(n / N * 6.283) * 0.5; x.rotate(tor); x.scale(an, 1); x.fillStyle = 'rgb(150,0,0)'; x.beginPath(); x.moveTo(0, -40); x.bezierCurveTo(27, -22, 25, 16, 0, 34); x.bezierCurveTo(-25, 16, -27, -22, 0, -40); x.fill(); x.fillStyle = 'rgb(238,0,0)'; x.beginPath(); x.moveTo(0, -40); x.bezierCurveTo(-27, -22, -25, 16, 0, 34); x.fill(); x.strokeStyle = 'rgba(110,190,0,.9)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -34); x.lineTo(0, 45); for (let i = -2; i < 3; i++) { x.moveTo(0, i * 11 + 8); x.lineTo(15, i * 11 - 3); x.moveTo(0, i * 11 + 8); x.lineTo(-15, i * 11 - 3); } x.stroke(); });
  lamina = new T.CanvasTexture(c); lamina.colorSpace = T.NoColorSpace; lamina.flipY = false; lamina.minFilter = T.LinearMipmapLinearFilter; lamina.anisotropy = 2; return lamina;
}
/* qué hojas sueltan los árboles de cada tierra; donde no hay hoja, no vuela ninguna */
export const HOJAS = { tropico: [0x6f8f3a, 0x8a9a48, 0xc8452e], ciudad: [0xb8862e, 0x8a6a2c, 0x7a8a40], copa: [0x7a8f3e, 0xa88a3a], medi: [0x7f8a4c, 0xb09a58], bosque: [0x8a6a38, 0x6a7a3a] };
const TOPE = [34, 64, 110], MAX = 110;
let material = null;
const mat = () => material ||= new T.ShaderMaterial({ ...VELO, side: T.DoubleSide, uniforms: { ...delAire(), uL: { value: dibujarLamina() } },
  /* A: sitio y tamaño · B: dibujo, fila, giro y opacidad · C: color y altura del piso · D: hacia dónde se estira */
  vertexShader: `attribute vec4 iA,iB,iC,iD; varying vec2 u; varying vec3 vW,vC; varying vec4 vF; void main(){ vec4 v=viewMatrix*vec4(iA.xyz,1.); float g=iB.z; vec2 e=vec2(1.); if(iD.w>0.){ vec2 d=(viewMatrix*vec4(iD.xyz,0.)).xy; if(length(d)>.02){ g=atan(d.y,d.x); e=vec2(1.+iD.w*min(1.,length(d)),.8); } } vec2 p=position.xy*e*iA.w; p=vec2(p.x*cos(g)-p.y*sin(g),p.x*sin(g)+p.y*cos(g)); v.xy+=p; vF=vec4(iB.w*smoothstep(.9,2.4,-v.z),-v.z,iC.w,iA.w); vW=(inverse(viewMatrix)*v).xyz; vC=iC.rgb; vec2 q=position.xy*.98+.5; u=vec2((iB.x+q.x)/${N}.,(iB.y+1.-q.y)/${NF}.); gl_Position=projectionMatrix*v; }`,
  fragmentShader: `precision highp float; uniform sampler2D uL; varying vec2 u; varying vec3 vW,vC; varying vec4 vF; ${AIRE}
   void main(){ vec4 t=texture2D(uL,u); float a=t.a*vF.x*smoothstep(0.,.32*vF.w,vW.y-vF.z); if(a<.012) discard; t.rgb/=max(t.a,.001); t.rgb=min(t.rgb*t.a,1.);
    vec3 V=normalize(cameraPosition-vW), am=mix(mix(uBruma,uSombra,.45),vec3(1.),.12)*mix(.72,.2,uNoche), luz=uLuzC*uFuerza*mix(.62,.3,uNoche); float r=smoothstep(.1,.95,t.r);
    vec3 c=vC*(am+luz*r+uLuzC*uFuerza*.3*pow(max(dot(-V,uSol),0.),3.)*(1.-r)+vec3(1.,.72,.42)*uNoche*.1+vec3(1.,.95,.8)*faro(vW)*.5)*uBano; c=mix(c,vec3(.09,.06,.12),t.g*mix(.85,.3,uReal)); c=mix(c,vC*1.5,smoothstep(.2,.6,t.b)); c=bruma(c,vW,vF.y); gl_FragColor=vec4(c,a); }` });

/* todos los dibujos del aire de una escena: una sola malla, una sola llamada */
export class Dibujos {
  constructor(g) {
    this.l = []; this.d = [4, 4, 4, 4].map(n => new T.InstancedBufferAttribute(new Float32Array(MAX * n), n).setUsage(T.DynamicDrawUsage)); const G = this.g = new T.InstancedBufferGeometry(); G.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3)); G.setIndex([0, 1, 2, 0, 2, 3]); ['iA', 'iB', 'iC', 'iD'].forEach((k, i) => G.setAttribute(k, this.d[i])); G.instanceCount = 0;
    if (!globalThis.document) return; this.m = new T.Mesh(G, mat()); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 12; this.m.layers.set(1); g.add(this.m); this.c = new T.Vector3();
  }
  /* q: x y z · vx vy vz · s tamaño · d vida · f fila · col · a opacidad · estira · cae (gravedad) · suelo */
  pon(q) { if (this.l.length >= TOPE[nivelDe()]) { if (q.f !== FILAS.golpe) return; this.l.shift(); } this.l.push({ t: 0, vx: 0, vy: 0, vz: 0, a: 1, cae: 0, estira: 0, suelo: q.y - 0.3, giro: q.f === FILAS.agua ? 0 : Math.random() * 6.283, gira: (Math.random() - 0.5) * 0.7, crece: 1.7, freno: 1.6, ...q, c: hex(q.col) }); }
  paso(dt, ojo) {
    let l = this.l = this.l.filter(q => (q.t += dt) < q.d); if (!this.m) return; this.m.visible = l.length > 0; if (!l.length) return;
    for (const q of l) { const f = Math.exp(-q.freno * dt); q.vx *= f; q.vz *= f; q.vy = q.cae ? q.vy - q.cae * dt : q.vy * f; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.cae && q.y < q.suelo + 0.12) { q.y = q.suelo + 0.12; q.vy = 0; q.vx *= 0.8; q.vz *= 0.8; q.posada = true; } q.giro += q.gira * dt * (q.posada ? 0 : 1); if (ojo) q.lejos = (q.x - ojo.x) ** 2 + (q.y - ojo.y) ** 2 + (q.z - ojo.z) ** 2; }
    if (ojo) l.sort((a, b) => b.lejos - a.lejos); const [A, B, C, D] = this.d.map(d => d.array); let n = 0;
    for (const q of l) { const k = q.t / q.d, i = n++ * 4, hoja = q.f === FILAS.hoja, doce = Math.floor(q.t * 12) / 12; A[i] = q.x; A[i + 1] = q.y; A[i + 2] = q.z; A[i + 3] = q.s * (hoja ? 1 : 0.7 + q.crece * (1 - (1 - k) ** 2)); B[i] = hoja ? (q.posada ? 1 : Math.floor(q.t * 12) % N) : Math.min(N - 1, Math.floor(doce / q.d * N)); B[i + 1] = q.f; B[i + 2] = q.giro; B[i + 3] = q.a * Math.min(1, q.t * 14) * (hoja ? Math.min(1, (1 - k) * 4) : 1 - k * k); C[i] = q.c[0]; C[i + 1] = q.c[1]; C[i + 2] = q.c[2]; C[i + 3] = q.suelo; D[i] = q.dx || 0; D[i + 1] = 0; D[i + 2] = q.dz || 0; D[i + 3] = q.estira; }
    this.g.instanceCount = n; for (const d of this.d) { d.clearUpdateRanges(); d.addUpdateRange(0, n * 4); d.needsUpdate = true; }
  }
}
