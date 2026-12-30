/* Punto de Fuga · mundo/rotulo.js — lo impreso, lo pintado y lo electrónico. Cada uno con la técnica que le toca:
   · señal de tienda y de carretera: vector (curvas convertidas en malla una sola vez, nítidas a cualquier distancia);
   · mural: pintura a mano sobre la pared;
   · pantalla y aviso de la vía: píxel de verdad, con sus focos a la vista de cerca y su promedio de lejos. */
import { T, Forma, MAT, nivelDe } from './arte.js';
import { AIRE, delAire, VELO } from './dibujo.js';
import { TRAZOS } from '../juego/caras.js';
import { azar } from '../nucleo/util.js';

/* ── vector ── */
const traza = (S, d) => { let x = 0, y = 0; for (const [, k, v] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) { const n = v.trim() ? v.trim().split(/[ ,]+/).map(Number) : []; if (k === 'M') S.moveTo(x = n[0], y = n[1]); else if (k === 'L') for (let i = 0; i < n.length; i += 2) S.lineTo(x = n[i], y = n[i + 1]); else if (k === 'Q') S.quadraticCurveTo(...n); else if (k === 'C') S.bezierCurveTo(...n); } return S; };
/* cada dibujo cabe en un cuadro de 2 × 2 con el centro en 0; lo que va después de «|» es un hueco */
const FIGURAS = {
  taza: ['M-.62 .3L.4 .3L.34 -.36Q.3 -.6 .06 -.6L-.28 -.6Q-.52 -.6 -.56 -.36Z', 'M.38 .2Q.8 .22 .74 -.1Q.68 -.36 .33 -.34L.35 -.2Q.56 -.2 .59 -.06Q.62 .08 .39 .07Z', 'M-.34 .44Q-.2 .6 -.32 .78L-.22 .78Q-.08 .6 -.22 .44Z', 'M.02 .44Q.16 .6 .04 .78L.14 .78Q.28 .6 .14 .44Z'],
  llave: ['M-.7 -.52L-.5 -.72L.22 .02Q.52 -.08 .7 .16Q.82 .36 .74 .56L.5 .34L.32 .4L.28 .58L.5 .8Q.2 .84 .06 .64Q-.08 .44 0 .24Z'],
  pan: ['M-.74 -.2Q-.8 .16 -.4 .32Q0 .46 .4 .32Q.8 .16 .74 -.2Q.7 -.4 .4 -.4L-.4 -.4Q-.7 -.4 -.74 -.2Z|M-.36 .16L-.22 .22L-.12 -.16L-.26 -.2Z|M.02 .24L.16 .22L.22 -.18L.08 -.18Z'],
  pez: ['M-.78 .34L-.42 .06Q-.06 .5 .4 .3Q.7 .16 .8 -.04Q.62 -.34 .3 -.42Q-.1 -.48 -.42 -.14L-.78 -.42L-.64 -.04Z|M.44 .1L.54 .1L.54 0L.44 0Z'],
  nota: ['M-.2 .72L.56 .56L.56 -.3Q.5 -.6 .2 -.56Q-.04 -.48 .04 -.26Q.14 -.06 .4 -.14L.4 .26L-.06 .36L-.06 -.48Q-.12 -.78 -.42 -.74Q-.66 -.66 -.58 -.44Q-.48 -.24 -.2 -.32Z'],
  libro: ['M-.78 .46Q-.4 .6 -.05 .42L-.05 -.5Q-.4 -.34 -.78 -.46Z', 'M.78 .46Q.4 .6 .05 .42L.05 -.5Q.4 -.34 .78 -.46Z'],
  rueda: ['M0 .74Q.74 .74 .74 0Q.74 -.74 0 -.74Q-.74 -.74 -.74 0Q-.74 .74 0 .74Z|M0 .44Q-.44 .44 -.44 0Q-.44 -.44 0 -.44Q.44 -.44 .44 0Q.44 .44 0 .44Z', 'M-.07 .5L.07 .5L.07 -.5L-.07 -.5Z', 'M-.5 .07L.5 .07L.5 -.07L-.5 -.07Z'],
  hoja: ['M-.6 -.66Q-.74 .3 .1 .56Q.44 .66 .7 .62Q.72 .1 .42 -.24Q.08 -.6 -.42 -.44L-.52 -.72Z|M-.4 -.34Q-.1 .1 .4 .36Q0 -.02 -.32 -.4Z'],
  flecha: ['M-.72 .16L.1 .16L.1 .5L.78 0L.1 -.5L.1 -.16L-.72 -.16Z'], sube: ['M-.16 -.72L-.16 .1L-.5 .1L0 .78L.5 .1L.16 .1L.16 -.72Z'],
};
const mallas = {};
function figura(k) { if (mallas[k]) return mallas[k]; const l = []; for (const f of FIGURAS[k]) { const [a, ...h] = f.split('|'), S = traza(new T.Shape(), a); S.holes = h.map(q => traza(new T.Path(), q)); const g = new T.ShapeGeometry(S, 5), p = g.attributes.position, ix = g.index; for (let i = 0; i < ix.count; i += 3) l.push([0, 1, 2].map(j => { const v = ix.getX(i + j); return [p.getX(v), p.getY(v)]; })); g.dispose(); } return mallas[k] = l; }
/* pinta la figura en un plano: `P(u, v)` dice dónde cae cada punto; se ve por las dos caras si se pide */
export function vector(F, k, P, col, tipo = 9, dos = false) { for (const [a, b, c] of figura(k)) { F.tri(P(...a), P(...b), P(...c), col, tipo); if (dos) F.tri(P(...a, 1), P(...c, 1), P(...b, 1), col, tipo); } }
const TIENDAS = [['taza', 0x5a3a2a, 0xf1e6d0], ['pan', 0xb0542c, 0xf6ead2], ['pez', 0x2c5f74, 0xeef2ee], ['llave', 0x2b3036, 0xe6a93a], ['nota', 0x6a2f48, 0xf0dcc8], ['libro', 0x33503f, 0xefe6cf], ['rueda', 0x24282c, 0xe9e4da], ['hoja', 0x3f5a34, 0xeae6c8]];
/* la banderola de una tienda: la saca la fachada, se lee desde la calle y viene por los dos lados */
export function tienda(F, x, y, z, g, r, lado, toldo = true) {
  const [k, fondo, tinta] = TIENDAS[Math.floor(r() * TIENDAS.length)], s = Math.sin(g), c = Math.cos(g), cx = x + s * 0.95, cz = z + c * 0.95, R = 0.62, P = (e, o) => (u, v, atras) => { const l = u * e, d = atras ? -o : o; return [cx + s * l + c * d, y + v * e, cz + c * l - s * d]; }, D = P(R, 0.05), B = P(R * 0.9, 0.056); F.caja(x + s * 0.5, y + R + 0.07, z + c * 0.5, 0.06, 0.06, 1.1, 0x24262a, 0, g);
  for (let i = 0; i < 14; i++) { const q = t => [Math.cos(t / 14 * 6.2832), Math.sin(t / 14 * 6.2832)], a = q(i), b = q(i + 1); F.tri(D(0, 0), D(...b), D(...a), fondo, 9); F.tri(D(0, 0, 1), D(...a, 1), D(...b, 1), fondo, 9); const e = 0.86, m = v => [v[0] * e, v[1] * e], n = v => [v[0] * 0.8, v[1] * 0.8]; F.quad(B(...n(a)), B(...n(b)), B(...m(b)), B(...m(a)), tinta, 9); F.quad(B(...m(a), 1), B(...m(b), 1), B(...n(b), 1), B(...n(a), 1), tinta, 9); }
  vector(F, k, P(R * 0.62, 0.058), tinta, 9, true); /* el toldo */ if (!toldo) return; const an = r.entre(1.5, 2.3), dx = -lado * (an + 0.75), to = r() < 0.6 ? fondo : tinta, V = (u, v, w) => [x + c * (u + dx) + s * w, y + v, z - s * (u + dx) + c * w], y0 = 0.05; for (let i = 0; i < 6; i++) { const a = (i / 6 - 0.5) * an * 2, b = ((i + 1) / 6 - 0.5) * an * 2, q = i % 2 ? 0xefe8d8 : to; F.quad(V(a, y0 - 0.45, 1.25), V(b, y0 - 0.45, 1.25), V(b, y0, 0.05), V(a, y0, 0.05), q, 9); F.quad(V(a, y0 - 0.45, 1.25), V(a, y0, 0.05), V(b, y0, 0.05), V(b, y0 - 0.45, 1.25), q, 9); F.quad(V(a, y0 - 0.66, 1.25), V(b, y0 - 0.66, 1.25), V(b, y0 - 0.45, 1.25), V(a, y0 - 0.45, 1.25), q, 9); }
}

/* ── lo que va pegado en algo: murales y letras. Recibe el sol, la noche, los faros y la bruma como la pared que tiene detrás ── */
export function impreso(lienzo, geo, mas = {}) {
  const t = new T.CanvasTexture(lienzo); t.colorSpace = T.NoColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 8;
  const m = new T.ShaderMaterial({ ...VELO, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: { ...delAire(), uL: { value: t } },
    vertexShader: 'varying vec2 u; varying vec3 vW,vN; varying float d; void main(){ u=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vec4 v=viewMatrix*w; d=-v.z; gl_Position=projectionMatrix*v; }',
    fragmentShader: `precision highp float; uniform sampler2D uL; varying vec2 u; varying vec3 vW,vN; varying float d; ${AIRE} void main(){ vec4 t=texture2D(uL,u); if(t.a<.02) discard; float l=clamp(dot(normalize(vN),uSol),0.,1.); vec3 am=mix(mix(uBruma,uSombra,.5),vec3(1.),.1)*mix(.66,.2,uNoche); vec3 c=t.rgb*(am+uLuzC*uFuerza*l*.62+vec3(1.,.7,.4)*uNoche*.16*exp(-max(0.,vW.y-4.)*.2)+vec3(1.,.95,.8)*faro(vW)*.8)*uBano; gl_FragColor=vec4(bruma(c,vW,d),t.a); }`, ...mas });
  const q = new T.Mesh(geo, m); q.layers.set(1); q.renderOrder = 2; q.userData.suelta = () => { t.dispose(); m.dispose(); }; return q;
}
/* cuadros con su pedazo de lámina: [centro x, y, z, ancho, alto, giro, u0, v0, u1, v1] */
export function cuadros(L) { const p = [], n = [], uv = [], ix = []; L.forEach(([x, y, z, w, h, g, a, b, c, d], i) => { const s = Math.sin(g), k = Math.cos(g); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(x + k * u * w / 2, y + v * h / 2, z - s * u * w / 2); n.push(s, 0, k); uv.push(u < 0 ? a : c, v < 0 ? b : d); } ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }); const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(ix); G.computeBoundingSphere(); return G; }
/* los murales: gente que la ciudad conoce por la radio y por las carreras */
const PAREDES = { sanjuan: [['K', '#1f6f78', '#e9a23b', '#d8573c', '#f2e3c4'], ['T', '#7a2f3a', '#e8b65a', '#2c6a6a', '#f3dfc0']], nuevayork: [['V', '#28324a', '#d9483a', '#e7b14c', '#ece3d2'], ['K', '#4a2a4a', '#e07a3c', '#3c8a8a', '#f0e0c6']], medellin: [['T', '#23594a', '#e2b13c', '#c8503a', '#f1e6c8'], ['V', '#5a3040', '#e88a4a', '#3a7a90', '#f2e0ca']], barcelona: [['V', '#1f4f78', '#eab04a', '#cf4a3a', '#f3e6cc'], ['K', '#3f4a2a', '#e58a3a', '#357a86', '#f0e4c4']] };
export function murales(ciudad, L) {
  if (!L.length || !globalThis.document) return null; const A = nivelDe() ? 512 : 320, c = document.createElement('canvas'), x = c.getContext('2d'), r = azar('mural' + ciudad), Q = PAREDES[ciudad] || PAREDES.sanjuan; c.width = A * 2; c.height = A;
  Q.forEach(([quien, a, b, d, claro], i) => { x.save(); x.beginPath(); x.rect(i * A, 0, A, A); x.clip(); x.translate(i * A, 0); x.scale(A / 100, A / 100); x.fillStyle = a; x.fillRect(0, 0, 100, 100);
    /* el sol, las franjas y las hojas de atrás */ x.fillStyle = b; x.beginPath(); x.arc(i ? 38 : 60, 44, 33, 0, 7); x.fill(); x.fillStyle = d; for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(-5, 74 + k * 7); x.bezierCurveTo(30, 60 + k * 8, 60, 92 + k * 5, 106, 68 + k * 8); x.lineTo(106, 71.5 + k * 8); x.bezierCurveTo(60, 95.5 + k * 5, 30, 64 + k * 8, -5, 78 + k * 7); x.fill(); }
    for (let k = 0; k < 15; k++) { const X = r.entre(0, 100), Y = r.entre(4, 96), g = r() * 6.28, s = r.entre(7, 15); if (Math.abs(X - 50) < 25) continue; x.save(); x.translate(X, Y); x.rotate(g); x.fillStyle = k % 3 ? d : claro; x.beginPath(); x.moveTo(0, -s); x.quadraticCurveTo(s * 0.55, 0, 0, s); x.quadraticCurveTo(-s * 0.55, 0, 0, -s); x.fill(); x.strokeStyle = a; x.lineWidth = 0.7; x.beginPath(); x.moveTo(0, -s * 0.8); x.lineTo(0, s); x.stroke(); x.restore(); }
    /* la cara, con una sombra de color corrida como cuando se calca */ const cara = (dx, dy, tinta) => { x.save(); x.translate(12 + dx, 9 + dy); x.scale(0.635, 0.635); for (const [, f, p] of TRAZOS[quien].matchAll(/fill="([^"]+)" d="([^"]+)"/g)) { x.fillStyle = tinta || f; x.fill(new Path2D(p)); } x.restore(); }; cara(2.2, 1.4, d); cara(0, 0);
    /* la brocha y el tiempo: vetas a lo largo y pintura que se cayó */ for (let k = 0; k < 900; k++) { x.globalAlpha = r.entre(0.03, 0.13); x.strokeStyle = r() < 0.5 ? '#fff6e4' : '#1a1420'; x.lineWidth = r.entre(0.12, 0.5); const X = r.entre(-4, 100), Y = r.entre(0, 100); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + r.entre(3, 14), Y + r.entre(-0.8, 0.8)); x.stroke(); } x.globalAlpha = 1; x.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 320; k++) { const X = r() < 0.35 ? (r() < 0.5 ? r() * 3 : 100 - r() * 3) : r() * 100, Y = r() < 0.4 ? 100 - r() ** 2 * 26 : r() * 100; x.beginPath(); x.ellipse(X, Y, r.entre(0.15, 1), r.entre(0.12, 0.6), r() * 3, 0, 7); x.fill(); } x.restore(); });
  return impreso(c, cuadros(L.map(([px, y, z, w, h, g], i) => { const k = i % 2; return [px, y, z, w, h, g, k / 2 + 0.002, 0.004, k / 2 + 0.498, 0.996]; })));
}

/* ── la señal de la carretera: tabla y flecha en vector, el nombre en letra impresa. `L`: [x, y, z, giro, flecha, nombre, distancia] ── */
export function senales(L) {
  const g = new T.Group(), F = new Forma(), W = 5.6, H = 1.7, claro = 0xf4f1e6;
  for (const [x, y, z, a, f] of L) {
    const s = Math.sin(a), c = Math.cos(a), P = (u, v, w) => [x + c * u + s * w, y + 3.6 + v, z - s * u + c * w]; for (const l of [-1, 1]) { const q = P(l * W * 0.36, 0, -0.12); F.caja(q[0], y - 1.5, q[2], 0.16, 6.6, 0.16, 0x7c8286, 0, a); } const m = P(0, -H / 2, -0.04); F.caja(m[0], m[1], m[2], W, H, 0.08, 0x8b9194, 0, a);
    const R = (b, w, col) => F.quad(P(-W / 2 + b, -H / 2 + b, w), P(W / 2 - b, -H / 2 + b, w), P(W / 2 - b, H / 2 - b, w), P(-W / 2 + b, H / 2 - b, w), col, 9); R(0.05, 0.012, claro); R(0.12, 0.026, 0x1f5a48); if (f) vector(F, 'flecha', (u, v) => P(f * (W / 2 - 0.85 + u * 0.6), f * v * 0.75, 0.04), claro); else vector(F, 'sube', (u, v) => P(-W / 2 + 0.85 + u * 0.7, v * 0.7, 0.04), claro);
  }
  g.add(F.malla(MAT.doble)); if (!globalThis.document) return g; const n = L.length, c = document.createElement('canvas'), x = c.getContext('2d'), h = 160; c.width = 512; c.height = h * n; x.textBaseline = 'middle'; x.fillStyle = '#f4f1e6'; L.forEach(([, , , , , t, d], i) => { x.font = "700 76px 'Sofia Sans Condensed','Noto Sans',sans-serif"; x.fillText(t, 8, i * h + 50, 496); x.font = "400 54px 'Sofia Sans Condensed','Noto Sans',sans-serif"; x.fillText(d, 8, i * h + 120, 496); });
  g.add(impreso(c, cuadros(L.map(([X, y, z, a, f], i) => { const u = f > 0 ? -0.6 : 0.62; return [X + Math.cos(a) * u + Math.sin(a) * 0.05, y + 3.6, z - Math.sin(a) * u + Math.cos(a) * 0.05, 3.9, 1.22, a, 0, 1 - (i + 1) / n, 1, 1 - i / n]; })))); return g;
}

/* ── píxel ── */
const PAL = { '#': [255, 176, 60], w: [250, 246, 232], r: [255, 66, 48], v: [96, 226, 110], a: [70, 170, 255], o: [255, 120, 40], g: [120, 128, 140], m: [214, 96, 255], c: [90, 226, 232], n: [150, 84, 40], k: [30, 34, 48], y: [255, 224, 96] };
/* íconos de 12 × 12 */
const DIB = {
  garaje: ['............', '.ww......ww.', 'www......www', 'www.wwww.www', '.wwwwwwwwww.', '..wwwwwwww..', '..wwwwwwww..', '.wwwwwwwwww.', 'www.wwww.www', 'www......www', '.ww......ww.', '............'],
  escuderia: ['............', '...cccccc...', '..cccccccc..', '.cccccccccc.', '.cccckkkkkk.', '.ccckkwwkkk.', '.ccckkkkkkk.', '.cccckkkkkk.', '.cccccccccc.', '..ccccccccc.', '...cccccc...', '............'],
  eventos: ['.g..........', '.gwwkkwwkk..', '.gwwkkwwkk..', '.gkkwwkkww..', '.gkkwwkkww..', '.gwwkkwwkk..', '.gwwkkwwkk..', '.g..........', '.g..........', '.g..........', '.g..........', '............'],
  viajar: ['.....ww.....', '.....ww.....', '.....ww.....', '....wwww....', '..wwwwwwww..', '.wwwwwwwwww.', 'www.wwww.www', '.....ww.....', '.....ww.....', '....wwww....', '...ww..ww...', '............'],
  encargo: ['....vvvv....', '...vvvvvv...', '..vvvvvvvv..', '..vvvkkvvv..', '..vvkkkkvv..', '..vvvkkvvv..', '..vvvvvvvv..', '...vvvvvv...', '....vvvv....', '.....vv.....', '.....vv.....', '............'],
  semana: ['............', '.mm..mm..mm.', '.mmmmmmmmmm.', '.mmmmmmmmmm.', '.w.w.w.w.w..', '.wwwwwwwwww.', '.w.w.w.w.w..', '.wwwwwwwwww.', '.w.w.w.oo...', '.wwwwwwoow..', '............', '............'],
  historia: ['............', '.yyyy..yyyy.', 'yywwwyywwwyy', 'yywwwyywwwyy', 'yywwwyywwwyy', 'yywwwyywwwyy', 'yywwwyywwwyy', 'yywwwyywwwyy', 'yyyyyyyyyyyy', '.....yy.....', '............', '............'],
  peaje: ['............', '...r....w...', '..ggrrwwrrww', '..gg........', '..gg........', '.gggg.......', '.gyyg.......', '.gyyg.......', '.gggg.......', '.gggg.......', 'gggggg......', '............'],
  muelle: ['......w.....', '......ww....', '......www...', '......wwww..', '......wwwww.', '......w.....', 'rrrrrrrrrrrr', '.rrrrrrrrrr.', '..rrrrrrrr..', 'aa.aa.aa.aa.', '..aa.aa.aa.a', '............'],
  festival: ['............', '....mmmmmmm.', '....mmmmmmm.', '....m.....m.', '....m.....m.', '....m.....m.', '....m.....m.', '..mmm...mmm.', '.mmmm..mmmm.', '.mmmm..mmmm.', '..mm....mm..', '............'],
  arriba: ['.....##.....', '....####....', '...######...', '..########..', '.##########.', '....####....', '....####....', '....####....', '....####....', '....####....', '....####....', '............'],
  vuelta: ['............', '...######...', '..########..', '..###..###..', '..###..###..', '..###..###..', '..###.######', '..###..####.', '..###...##..', '..###.......', '..###.......', '............'],
  policia: ['............', '.rrrr..aaaa.', '.rrrr..aaaa.', '.rrrr..aaaa.', '.wwwwwwwwww.', '...g....g...', '............', 'y.y.y.y.y.y.', '.y.y.y.y.y.y', '............', '............', '............'],
  luna: ['............', '....yyy.....', '..yyy.......', '..yy........', '.yyy....w...', '.yyy........', '.yyy........', '..yyy....y..', '..yyyyyyyy..', '....yyyyy...', '............', '............'],
  sol: ['.....y......', '.y...y...y..', '..y.....y...', '....ooo.....', '...ooooo....', 'yy.ooooo.yy.', '...ooooo....', '....ooo.....', '..y.....y...', '.y...y...y..', '.....y......', '............'],
  gota: ['.....a......', '.....a......', '....aaa.....', '....aaa.....', '...aaaaa....', '..aaaaaaa...', '..aawaaaa...', '..awaaaaa...', '..aaaaaaa...', '...aaaaa....', '............', '............'],
  tesoro: ['............', '.ww......ww.', '.www....www.', '..www..www..', '...wwwwww...', '....wwww....', '....wwww....', '...wwwwww...', '..www..www..', '.www....www.', '.ww......ww.', '............'],
  luces: ['............', '.rr......rr.', 'rrrr....rrrr', 'rrrr....rrrr', '.rr......rr.', '............', '............', '.rr......rr.', 'rrrr....rrrr', 'rrrr....rrrr', '.rr......rr.', '............'], de: ['..........w.', '.........ww.', '.........w..', '........ww..', '.......ww...', '......ww....', '.....ww.....', '....ww......', '...ww.......', '...w........', '..ww........', '..w.........'],
};
DIB.circuito = ['............', '..oooooooo..', '.oowwwwwwoo.', '.ow......wo.', '.ow..ooooo..', '.ow..owwww..', '.ow..ow.....', '.ow..ooooo..', '.ow......wo.', '.oowwwwwwoo.', '..oooooooo..', '............']; DIB.reto = DIB.semana.map((_, y) => y < 9 && y > 1 ? '.' + [...'wwkkwwkkww'].map((_, x) => ((x >> 1) + (y >> 1)) % 2 ? 'w' : 'g').join('') + '.' : '............'); DIB.aeropuerto = DIB.viajar; DIB.laguna = DIB.gota; DIB.izquierda = DIB.arriba.map((_, i) => DIB.arriba.map(q => q[i]).join('')); DIB.derecha = DIB.izquierda.map(q => [...q].reverse().join(''));
const CIFRA = ['7555557', '2622227', '7117447', '7113117', '5557111', '7447117', '7447557', '7112222', '7557557', '7557117'];
CIFRA.forEach((f, n) => { DIB['n' + n] = Array.from({ length: 12 }, (_, y) => { const b = +f[Math.min(6, Math.floor(y / 1.7))]; return '..' + [4, 2, 1].map(m => b & m ? 'www' : '...').join('') + '.'; }); });
const ORDEN = ['', ...Object.keys(DIB)]; export const celdaDe = k => Math.max(0, ORDEN.indexOf(k));
let placas = null, funcion = null; const tex = (d, w, h) => { const t = new T.DataTexture(d, w, h); t.magFilter = T.NearestFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };
/* 8 íconos por fila, cada uno con dos focos apagados de margen: así el promedio de lejos no mezcla vecinos */
function placa() { if (placas) return placas; const F = Math.ceil(ORDEN.length / 8), W = 128, H = F * 16, d = new Uint8Array(W * H * 4); ORDEN.forEach((k, i) => (DIB[k] || []).forEach((f, y) => [...f].forEach((c, x) => { const q = PAL[c]; if (q) d.set([...q, 255], (((F - 1 - (i >> 3)) * 16 + 13 - y) * W + (i & 7) * 16 + 2 + x) * 4); }))); placas = tex(d, W, H); placas.filas = F; return placas; }
/* la función del festival: cinco escenas de ocho cuadros, de 64 × 24. Dibujadas foco por foco */
export const CUADROS = 8, ESCENAS = 5;
function pelicula() {
  if (funcion) return funcion; const W = 64 * CUADROS, H = 24 * ESCENAS, d = new Uint8Array(W * H * 4); let e = 0, f = 0; const px = (x, y, c, k = 1) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x > 63 || y > 23) return; const q = PAL[c]; d.set([q[0] * k, q[1] * k, q[2] * k, 255], (((ESCENAS - 1 - e) * 24 + 23 - y) * W + f * 64 + x) * 4); }, caja = (x, y, w, h, c, k) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) px(x + i, y + j, c, k); }, r = azar('pelicula');
  const V = Array.from({ length: 16 }, () => [r() * 6, r.entre(0.5, 1)]), ES = Array.from({ length: 26 }, () => [r.ent(0, 63), r.ent(0, 12), r.ent(0, 7)]);
  for (f = 0; f < CUADROS; f++) { const t = f / CUADROS * 6.2832;
    /* 0 · las barras del sonido, con su tope que cae despacio */ e = 0; V.forEach(([a, k], i) => { const h = Math.round(3 + 17 * k * Math.abs(Math.sin(t / 2 + a))); for (let j = 0; j < h; j++) if (j % 2 === 0) caja(i * 4, 22 - j, 3, 1, j > 14 ? 'r' : j > 9 ? '#' : j > 4 ? 'y' : 'v', 0.9); caja(i * 4, 22 - Math.min(21, h + 2), 3, 1, 'w', 0.8); });
    /* 1 · el sol se mete detrás de la sierra; las palmas se mecen */ e = 1; for (let y = 0; y < 24; y++) for (let x = 0; x < 64; x++) px(x, y, y < 7 ? 'm' : y < 13 ? 'o' : 'r', 0.16 + y * 0.012); for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) if (x * x + y * y < 84 && !(y > 0 && (y + f) % 4 === 0)) px(32 + x, 12 + y, y < -2 ? 'y' : y < 4 ? '#' : 'o'); for (let x = 0; x < 64; x++) { const h = 4 + 3 * Math.sin(x * 0.17) + 2 * Math.sin(x * 0.41 + 1); for (let y = 0; y < h; y++) px(x, 23 - y, 'k', 1); } for (const [X, s] of [[9, 1], [54, -1]]) { const q = Math.sin(t) * 1.2; for (let y = 0; y < 14; y++) px(X + s * y * 0.12 + q * y / 14, 21 - y, 'n', 0.8); for (const a of [-2.7, -2.1, -1.2, -0.4, 0.2]) for (let k = 1; k < 7; k++) px(X + s * 1.7 + q + Math.cos(a) * k, 7 + Math.sin(a) * k * 0.6 + k * k * 0.1, 'v', 0.62); }
    /* 2 · la carretera viene hacia quien mira y el carro va adelante */ e = 2; for (const [a, b, c] of ES) px(a, b * 0.7, 'w', c === f ? 1 : 0.35); for (let y = 10; y < 24; y++) { const k = (y - 9) / 14, w = 3 + k * 27, fr = Math.floor(6 / k + f * 0.75) % 2; for (let x = -w; x <= w; x++) px(32 + x, y, 'g', 0.22); for (const s of [-1, 1]) for (let j = 0; j < 1 + k * 2; j++) px(32 + s * (w - j), y, fr ? 'r' : 'w', 0.9); if (fr) caja(32 - k, y, 1 + k * 1.5, 1, 'y', 0.9); } const bx = 26 + Math.round(Math.sin(t) * 2); caja(bx, 16, 13, 4, 'c'); caja(bx + 2, 13, 9, 3, 'c', 0.7); caja(bx + 3, 14, 7, 2, 'k'); caja(bx + 1, 17, 2, 1, 'r'); caja(bx + 10, 17, 2, 1, 'r'); caja(bx + 1, 20, 3, 2, 'k', 0.8); caja(bx + 9, 20, 3, 2, 'k', 0.8);
    /* 3 · tres que bailan, en cuatro posturas */ e = 3; for (let x = 0; x < 64; x++) for (let y = 0; y < 24; y++) if (((x >> 3) + (y >> 3) + f) % 4 === 0) px(x, y, 'a', 0.22); [[14, 'm'], [32, 'y'], [50, 'c']].forEach(([X, c], i) => { const p = (f + i) % 4, s = p < 2 ? 1 : -1, b = p % 2; X += s; caja(X - 1, 3 + b, 3, 3, 'w'); caja(X - 2, 7 + b, 5, 6, c); for (let k = 0; k < 5; k++) { px(X - 3 - k * 0.7, 8 + b + (s > 0 ? -k : k * 0.6), c); px(X + 3 + k * 0.7, 8 + b + (s > 0 ? k * 0.6 : -k), c); } for (let k = 0; k < 8 - b; k++) { px(X - 1 - (s > 0 ? k * 0.4 : 0), 13 + b + k, c, 0.75); px(X + 1 + (s < 0 ? k * 0.4 : 0), 13 + b + k, c, 0.75); } }); caja(0, 22, 64, 1, 'w', 0.4);
    /* 4 · el mar de noche */ e = 4; for (let y = 0; y < 24; y++) for (let x = 0; x < 64; x++) { const h = 9 + 2.4 * Math.sin(x / 64 * 12.566 + t) + 1.4 * Math.sin(x / 64 * 25.13 - t); if (y > h) px(x, y, y - h < 1.2 ? 'w' : y - h < 5 ? 'c' : 'a', y - h < 1.2 ? 0.9 : 0.75 - (y - h) * 0.03); else if ((x * 7 + y * 13) % 41 === 0) px(x, y, 'w', (x + f) % 4 ? 0.35 : 0.9); } caja(28, 5 + Math.round(Math.sin(t)), 9, 2, 'r'); caja(31, 1 + Math.round(Math.sin(t)), 1, 4, 'w'); caja(32, 2 + Math.round(Math.sin(t)), 3, 2, 'w'); }
  return funcion = tex(d, W, H);
}
/* `n` casillas por pantalla; `iC` dice qué dibujo va en cada una */
function focos(t, col, fil, w, h, n) {
  return new T.ShaderMaterial({ uniforms: { ...delAire(), uL: { value: t }, uR: { value: new T.Vector4(col, fil, w, h) }, uN: { value: n }, uV: { value: 1 } },
    vertexShader: 'attribute vec4 iC; varying vec2 u; varying vec3 vW; varying vec4 c; varying float d; void main(){ u=uv; c=iC; vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\n p=instanceMatrix*p;\n#endif\n vec4 w=modelMatrix*p; vW=w.xyz; vec4 v=viewMatrix*w; d=-v.z; gl_Position=projectionMatrix*v; }',
    fragmentShader: `precision highp float; uniform sampler2D uL; uniform vec4 uR; uniform float uN,uV; varying vec2 u; varying vec3 vW; varying vec4 c; varying float d; ${AIRE}
     void main(){ if(!gl_FrontFacing){ gl_FragColor=vec4(bruma(vec3(.05,.055,.06),vW,d),.3); return; } float k=min(floor(u.x*uN),uN-1.), id=k<.5?c.x:k<1.5?c.y:k<2.5?c.z:c.w; vec2 f=vec2(u.x*uN-k,u.y), p=f*uR.zw, an=fwidth(vec2(u.x*uN,u.y)*uR.zw); float lejos=clamp(max(an.x,an.y)*1.6-.35,0.,1.);
      vec2 q=clamp(f,.5/uR.zw,1.-.5/uR.zw), o=vec2(mod(id,uR.x),uR.y-1.-floor(id/uR.x)); vec2 b=(o+q)/uR.xy; vec3 t=textureLod(uL,b,clamp(log2(max(max(an.x,an.y),.001)),0.,3.)).rgb;
      /* de cerca, focos redondos; de lejos, el promedio: nunca un tablero que titila */ float r=length(fract(p)-.5); float foco=mix(smoothstep(.5,.3,r)*1.35,.72,lejos); vec3 col=vec3(.012,.013,.016)*(1.+2.*uFuerza)+t*foco*mix(1.05,1.5,uNoche)*uV; gl_FragColor=vec4(bruma(col,vW,d),.62); }` });
}
export class Panel {
  /* sitios: [x, y, z, giro]; w × h en metros */
  constructor(g, sitios, w, h, n = 3, cine = false) { this.n = sitios.length; const G = new T.PlaneGeometry(w, h), c = this.c = new T.InstancedBufferAttribute(new Float32Array(this.n * 4), 4); G.setAttribute('iC', c); const t = cine ? pelicula() : placa(), m = this.mat = cine ? focos(t, CUADROS, ESCENAS, 64, 24, 1) : focos(t, 8, t.filas, 16, 16, n); m.side = T.DoubleSide; const I = this.m = new T.InstancedMesh(G, m, this.n), o = new T.Object3D(); sitios.forEach(([x, y, z, a], i) => { o.position.set(x, y, z); o.rotation.set(0, a, 0); o.updateMatrix(); I.setMatrixAt(i, o.matrix); }); I.layers.set(1); I.computeBoundingSphere(); I.userData.suelta = () => m.dispose(); g.add(I); }
  /* solo se sube a la tarjeta cuando algo cambió */
  pon(i, ...v) { const a = this.c.array; let k = false; v.forEach((q, j) => { const e = typeof q === 'number' ? q : celdaDe(q); if (a[i * 4 + j] !== e) { a[i * 4 + j] = e; k = true; } }); if (k) this.c.needsUpdate = true; return k; }
}
