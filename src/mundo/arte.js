/* Fórmula X · mundo/arte.js — cómo se ve el mundo. Todo pasa por un solo material (bandas de luz y trama de cómic) y por una
   hoja final que entinta los bordes y cambia el estilo entero: cómic, píxel, pizarra, tinta y plano. */
import * as T from '../motor/three.module.min.js';
import { hex } from '../nucleo/util.js';
T.ColorManagement.enabled = false;

export const ESTILOS = ['comic', 'pixel', 'pizarra', 'tinta', 'plano'];

/* Las ciudades: cielo alto, cielo bajo, bruma, suelo, asfalto, línea, luz (dirección), sombra (tinte), noche (0..1) */
export const AMBIENTES = {
  sanjuan: { a: 0x2aa7c4, b: 0xffe2b0, bruma: 0xf7d3a4, suelo: 0xe3b778, suelo2: 0x6fae6b, via: 0x4a4658, linea: 0xfff3d6, sol: [0.6, 0.75, 0.3], sombra: 0x6b4a8a, noche: 0, casas: [0xff7f6b, 0xffc94d, 0x4fc3b5, 0xf28fb1, 0x7fb7e8, 0xfff0d9], alto: [6, 14] },
  sanjuan_noche: { a: 0x15163d, b: 0xc0456b, bruma: 0x5a2f66, suelo: 0x5a4a72, suelo2: 0x2f5a61, via: 0x2b2942, linea: 0xffd36b, sol: [-0.5, 0.6, 0.5], sombra: 0x1a1440, noche: 1, casas: [0xb0506a, 0xb9853f, 0x32807f, 0x92517f, 0x4c6da0, 0xa08f9e], alto: [6, 14] },
  nuevayork: { a: 0x1a2340, b: 0xe28a3c, bruma: 0x6b4a4d, suelo: 0x5b5a66, suelo2: 0x3b4450, via: 0x2a2c36, linea: 0xf6d04a, sol: [0.4, 0.6, -0.5], sombra: 0x141a33, noche: 0.9, casas: [0x8c4a3d, 0x6d5a55, 0x4f5b70, 0xa77a52, 0x3e465a, 0x7a3a3a], alto: [18, 74] },
  medellin: { a: 0x7cc0d8, b: 0xe9f2d8, bruma: 0xc4dcc4, suelo: 0x6f9f57, suelo2: 0x3f7a48, via: 0x55555c, linea: 0xf8f4e4, sol: [-0.4, 0.8, 0.35], sombra: 0x3a4f6e, noche: 0, casas: [0xc4653f, 0xd98452, 0xb85436, 0xe8d9bf, 0xcf7a4a, 0x9c4b34], alto: [8, 44] },
  barcelona: { a: 0x3d8fd1, b: 0xffd9a8, bruma: 0xf5cfa2, suelo: 0xd9a86c, suelo2: 0x8a9a55, via: 0x5a5560, linea: 0xfffaf0, sol: [0.7, 0.55, -0.3], sombra: 0x5b4a86, noche: 0, casas: [0xe7c48a, 0xd9945f, 0xf0dcb8, 0xc7a27a, 0xb8c4a8, 0xe0aa90], alto: [18, 27] },
  ovalo: { a: 0x2f6fc0, b: 0xfff0c8, bruma: 0xf3dcb0, suelo: 0xc9a25a, suelo2: 0x7fa04a, via: 0x4d4b52, linea: 0xffffff, sol: [0.3, 0.9, 0.2], sombra: 0x4b4478, noche: 0, casas: [0xd8d4cc, 0xc8463c, 0x3c62a8, 0xf0c040], alto: [8, 16] },
  costa: { a: 0x2b6cb8, b: 0xffc6a0, bruma: 0xf6c3a6, suelo: 0xcfb089, suelo2: 0x5b8f6a, via: 0x57525c, linea: 0xffffff, sol: [0.8, 0.45, 0.2], sombra: 0x54418a, noche: 0, casas: [0xfbe3c0, 0xf4b48c, 0xe98a74, 0xf7d9d0, 0xd9c7a7], alto: [12, 40] },
  bosque: { a: 0x7aa6b8, b: 0xf3e3b0, bruma: 0xcdd0a8, suelo: 0x7f9a4a, suelo2: 0x4a6b3a, via: 0x50505a, linea: 0xffffff, sol: [-0.6, 0.6, 0.2], sombra: 0x37486a, noche: 0, casas: [0xe5ddc8, 0xb5443a, 0xd8b878], alto: [6, 10] },
  neon: { a: 0x0b0a24, b: 0x7a1f7d, bruma: 0x3a1a5a, suelo: 0x2a2550, suelo2: 0x20304f, via: 0x1c1a33, linea: 0x5df2e6, sol: [0.2, 0.7, 0.6], sombra: 0x0a0826, noche: 1, casas: [0x40306f, 0x2f4a7f, 0x6a2f6f, 0x34345a, 0x255a6a], alto: [16, 70] },
  lluvia: { a: 0x4a5a6c, b: 0xb8c0c0, bruma: 0x98a4a8, suelo: 0x5f7a5c, suelo2: 0x46604e, via: 0x3b3f48, linea: 0xf0f4f4, sol: [0.2, 0.9, 0.1], sombra: 0x2c3850, noche: 0.35, casas: [0x8c9098, 0xa06a5a, 0x6f7f8a], alto: [6, 12] },
};

export const U = {
  uSol: { value: new T.Vector3(0.5, 0.8, 0.3).normalize() }, uSombra: { value: new T.Color(0x6b4a8a) }, uBruma: { value: new T.Color(0xffffff) },
  uLejos: { value: 420 }, uNoche: { value: 0 }, uFoco: { value: new T.Vector3() }, uRumbo: { value: new T.Vector2(0, 1) }, uTiempo: { value: 0 }, uTrama: { value: 1 },
};
const VERT = `
attribute vec3 color; attribute float tipo; varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vT; varying float vD; varying vec3 vO;
void main(){ vec4 p=vec4(position,1.); vec3 n=normal; vC=color; vT=tipo;
#ifdef USE_INSTANCING
 p=instanceMatrix*p; mat3 im=mat3(instanceMatrix); vec3 e=vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])); n=im*(n/e);
#endif
#ifdef USE_INSTANCING_COLOR
 if(tipo<9.) vC*=instanceColor;
#endif
 vec4 w=modelMatrix*p; vW=w.xyz; vO=p.xyz; vN=normalize(mat3(modelMatrix)*n); vec4 v=viewMatrix*w; vD=-v.z; gl_Position=projectionMatrix*v; }`;
/* tipo: 0 normal · 1 fachada con ventanas · 2 luz propia · 3 suelo · 4 vía · 5 agua · 9+ igual pero sin teñirse por instancia */
const FRAG = `
precision highp float; varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vT; varying float vD; varying vec3 vO;
uniform vec3 uSol,uSombra,uBruma,uFoco; uniform vec2 uRumbo; uniform float uLejos,uNoche,uTiempo,uTrama; uniform vec3 uTinte;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
void main(){ vec3 c=vC*uTinte; vec3 n=normalize(vN);
#ifdef DOUBLE_SIDED
 if(!gl_FrontFacing) n=-n;
#endif
 float t=vT>8.5?vT-9.:vT; float id=0.15+0.5*fract(dot(floor(n*2.2+.5),vec3(.31,.47,.73))+dot(vC,vec3(.4,.7,.2))); float luz=dot(n,uSol); float brilla=0.;
 float cerca=1.-smoothstep(uLejos*.25,uLejos*.7,vD);
 if(t>.5&&t<1.5&&abs(n.y)<.5){ vec2 q=vec2(dot(vW.xz,vec2(-n.z,n.x)),vW.y); vec2 g=vec2(3.4,3.1); vec2 k=floor(q/g),f=fract(q/g); float m=step(.24,f.x)*step(f.x,.76)*step(.26,f.y)*step(f.y,.8);
   if(vW.y<3.1){ m=step(.1,f.x)*step(f.x,.9)*step(.08,f.y)*step(f.y,.74); }
   float r=h2(k+floor(vC.xy*31.)); vec3 vid=mix(uSombra*.7+.08,mix(uBruma,vec3(1.),.3),step(.62,r)*.55); float pr=step(1.-uNoche*.55,r); vid=mix(vid,mix(vec3(1.,.82,.42),vec3(.6,.95,1.),step(.93,fract(r*7.))),pr); brilla=m*pr*uNoche; c=mix(c,vid,m*cerca); id=mix(id,.92,m*cerca*.8);
   c*=1.-.12*step(.94,f.y)*cerca; }
 if(t>1.5&&t<2.5) brilla=1.;
 if(t>2.5&&t<3.5){ float r=vn(vW.xz*.09)+.5*vn(vW.xz*.45); c*=.9+.16*step(.8,r)-.1*step(r,.45)*cerca; id=.2; }
 if(t>3.5&&t<4.5){ c*=.96+.08*step(.62,vn(vW.xz*vec2(.7,.7)))*cerca; id=.3; }
 if(t>4.5){ float o=sin(vW.x*.18+uTiempo*.9+3.*vn(vW.xz*.05+uTiempo*.1))*sin(vW.z*.22-uTiempo*.6); c=mix(c,vec3(1.),step(.78,o)*.6); c*=1.-.14*step(o,-.35); id=.25; }
 float som=1.-smoothstep(-.02,.06,luz-.12); float media=1.-smoothstep(.0,.05,luz-.5);
 vec2 s=gl_FragCoord.xy; float a=.6; mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a)); vec2 g=fract(R*s/6.)-.5; float punto=smoothstep(.36,.28,length(g));
 vec3 osc=c*mix(uSombra*1.25+.12,vec3(1.),.22);
 float peso=som+(1.-som)*media*punto*.55*uTrama; vec3 col=mix(c*1.03,osc,clamp(peso,0.,1.)*(1.-brilla)*(t>2.5?.55:.92));
 vec3 pf=vW-uFoco; float fr=dot(pf.xz,uRumbo), la=abs(dot(pf.xz,vec2(-uRumbo.y,uRumbo.x))); float faro=uNoche*smoothstep(46.,4.,fr)*step(1.,fr)*smoothstep(fr*.36+1.6,fr*.3+.8,la)*step(pf.y,5.);
 col=mix(col*(1.-.34*uNoche*(1.-brilla)),c*vec3(1.25,1.15,.85)+.06,faro*.75*(1.-brilla)); if(brilla>0.) col=mix(col,c*1.1,brilla);
 float br=smoothstep(uLejos*.3,uLejos,vD); br=floor(br*7.+punto*.8*uTrama)/7.; col=mix(col,uBruma,clamp(br,0.,1.));
 gl_FragColor=vec4(col,mix(id,.05,step(.72,br))); }`;
export function material(mas = {}) {
  const m = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...U, uTinte: { value: new T.Color(1, 1, 1) } }, side: mas.doble ? T.DoubleSide : T.FrontSide });
  if (mas.desfase) { m.polygonOffset = true; m.polygonOffsetFactor = mas.desfase; m.polygonOffsetUnits = mas.desfase * 2; }
  if (mas.tinte) m.uniforms.uTinte.value.setHex(mas.tinte); return m;
}
export const MAT = { todo: material(), doble: material({ doble: true }), calco: material({ desfase: -2, doble: true }), calco2: material({ desfase: -4, doble: true }) };

/* ── geometría por acumulación: cajas, prismas y tiras, con color y tipo por vértice ── */
export class Forma {
  constructor() { this.p = []; this.n = []; this.c = []; this.t = []; }
  tri(a, b, c, col, tipo = 0) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const k = typeof col === 'number' ? hex(col) : col; for (const q of [a, b, c]) { this.p.push(q[0], q[1], q[2]); this.n.push(x, y, z); this.c.push(k[0], k[1], k[2]); this.t.push(tipo); } return this;
  }
  quad(a, b, c, d, col, tipo) { this.tri(a, b, c, col, tipo); return this.tri(a, c, d, col, tipo); }
  /* perfil: puntos [z,y] de atrás a adelante, con el ancho en cada uno → carrocerías */
  caja(x, y, z, w, h, d, col, tipo = 0, giro = 0) { return this.tronco(x, y, z, w, d, w, d, h, col, tipo, giro); }
  tronco(x, y, z, w, d, w2, d2, h, col, tipo = 0, giro = 0, dx = 0, dz = 0) {
    const cs = Math.cos(giro), sn = Math.sin(giro), P = (a, b, c) => [x + a * cs + c * sn, y + b, z - a * sn + c * cs];
    const A = [P(-w / 2, 0, -d / 2), P(w / 2, 0, -d / 2), P(w / 2, 0, d / 2), P(-w / 2, 0, d / 2)], B = [P(-w2 / 2 + dx, h, -d2 / 2 + dz), P(w2 / 2 + dx, h, -d2 / 2 + dz), P(w2 / 2 + dx, h, d2 / 2 + dz), P(-w2 / 2 + dx, h, d2 / 2 + dz)];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(A[j], A[i], B[i], B[j], col, tipo); } this.quad(B[3], B[2], B[1], B[0], col, tipo === 1 ? 0 : tipo); return this.quad(A[0], A[1], A[2], A[3], col, tipo === 1 ? 0 : tipo);
  }
  cilindro(x, y, z, r, h, col, lados = 8, r2 = r, tipo = 0, eje = 'y') {
    const P = (a, b, rr) => { const u = Math.cos(a) * rr, v = Math.sin(a) * rr; return eje === 'y' ? [x + u, y + b, z + v] : eje === 'x' ? [x + b, y + v, z + u] : [x + v, y + u, z + b]; };
    for (let i = 0; i < lados; i++) { const a = i / lados * 6.28319, b = (i + 1) / lados * 6.28319; this.quad(P(b, 0, r), P(a, 0, r), P(a, h, r2), P(b, h, r2), col, tipo); if (r2 > 0.01) this.tri(P(b, h, r2), P(a, h, r2), P(0, h, 0), col, tipo); this.tri(P(a, 0, r), P(b, 0, r), P(0, 0, 0), col, tipo); } return this;
  }
  bola(x, y, z, r, col, ach = 1) { const N = 7, M = 4, P = (i, j) => { const a = i / N * 6.28319, b = j / M * Math.PI - Math.PI / 2; return [x + Math.cos(a) * Math.cos(b) * r, y + Math.sin(b) * r * ach, z + Math.sin(a) * Math.cos(b) * r]; }; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) this.quad(P(i + 1, j), P(i, j), P(i, j + 1), P(i + 1, j + 1), col); return this; }
  geo() { const g = new T.BufferGeometry(), f = (a, k) => new T.BufferAttribute(new Float32Array(a), k); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('tipo', f(this.t, 1)); g.computeBoundingSphere(); return g; }
  malla(m = MAT.todo) { return new T.Mesh(this.geo(), m); }
}
export function instancias(geo, lista, m = MAT.todo) {
  const I = new T.InstancedMesh(geo, m, Math.max(1, lista.length)), o = new T.Object3D(), c = new T.Color(); I.count = lista.length;
  lista.forEach((q, i) => { o.position.set(q.x, q.y || 0, q.z); o.rotation.set(0, q.g || 0, 0); o.scale.set(q.sx ?? q.s ?? 1, q.sy ?? q.s ?? 1, q.sz ?? q.s ?? 1); o.updateMatrix(); I.setMatrixAt(i, o.matrix); const k = hex(q.c ?? 0xffffff); I.setColorAt(i, c.setRGB(k[0], k[1], k[2])); });
  I.frustumCulled = false; return I;
}

/* ── el cielo ── */
function cielo() {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { ...U, uA: { value: new T.Color() }, uB: { value: new T.Color() } },
    vertexShader: 'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position.z=gl_Position.w*.9999; }',
    fragmentShader: `precision highp float; varying vec3 v; uniform vec3 uA,uB,uBruma,uSol; uniform float uNoche,uTiempo,uTrama; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
    void main(){ vec3 d=normalize(v); float y=clamp(d.y*1.7,0.,1.); vec2 g=fract(mat2(.825,-.565,.565,.825)*gl_FragCoord.xy/7.)-.5; float r=length(g); float k=floor(y*6.+smoothstep(.5,.1,r)*uTrama)/6.; vec3 c=mix(uBruma,mix(uB,uA,clamp(k*1.35-.15,0.,1.)),smoothstep(-.02,.1,d.y));
    float s=dot(d,uSol); c=mix(c,mix(vec3(1.,.95,.8),vec3(.95,.97,1.),uNoche),step(.985,s)); c=mix(c,mix(uB,vec3(1.),.5),step(.965,s)*step(s,.985)*step(.0,sin(s*2400.))*.6);
    if(d.y>.02){ vec2 q=d.xz/(d.y+.18)*1.3+uTiempo*.006; float n=vn(q)+.5*vn(q*2.3)+.25*vn(q*5.); float m=step(1.08,n)*smoothstep(.03,.16,d.y); vec3 nu=mix(vec3(1.),uA*1.5+.12,uNoche); c=mix(c,mix(nu,mix(uB,uA,.35),step(n,1.17)*.5),m*.85); if(uNoche>.5) c+=step(.9975,h2(floor(d.xz/(d.y+.3)*90.)))*(1.-m); }
    gl_FragColor=vec4(c,.05); }` });
  const e = new T.Mesh(new T.SphereGeometry(50, 20, 12), m); e.frustumCulled = false; e.renderOrder = -10; return e;
}

/* ── la hoja final: tinta y estilo ── */
const FINAL = `precision highp float; varying vec2 uv_; uniform sampler2D tC,tD; uniform vec2 uR; uniform float uEstilo,uPiz,uCerca,uLejosC,uT,uVel,uGolpe,uGrosor,uDalto,uContraste; uniform vec3 uTintaC;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float z(vec2 u){ float d=texture2D(tD,u).x; return uCerca*uLejosC/(uLejosC-d*(uLejosC-uCerca)); }
float borde(vec2 u,vec2 p,out float fuerte){ float c=z(u),a=z(u+vec2(p.x,0.)),b=z(u-vec2(p.x,0.)),d=z(u+vec2(0.,p.y)),e=z(u-vec2(0.,p.y)); float l=abs(a+b-2.*c)+abs(d+e-2.*c); fuerte=smoothstep(.02,.05,l/c); float i=texture2D(tC,u).a; float k=abs(texture2D(tC,u+vec2(p.x,0.)).a-i)+abs(texture2D(tC,u+vec2(0.,p.y)).a-i); float m=step(.045,k)*smoothstep(190.,40.,c); return max(fuerte*smoothstep(700.,240.,c),m*.8); }
float bayer(vec2 p){ p=mod(p,4.); float x=p.x,y=p.y; float a=mod(x+2.*mod(y+x,2.),4.); return (mod(x*2.+3.*y,4.)*4.+a)/16.; }
void main(){ vec2 u=uv_; vec2 px=1./uR; float es=uEstilo; vec3 col; float f;
 vec2 cen=u-.5; float ra=length(cen*vec2(uR.x/uR.y,1.));
 if(es>.5&&es<1.5&&uPiz<.5){ float al=clamp(uR.y>uR.x?uR.x/200.:uR.y/200.,2.,9.); vec2 cel=floor(u*uR/al); u=(cel+.5)*al/uR; col=texture2D(tC,u).rgb; float b=borde(u,px*al*.6,f); float g=dot(col,vec3(.3,.6,.1)); col=mix(vec3(g),col,1.25); col=floor(col*7.+bayer(cel)*.9)/7.; col=mix(col,uTintaC*.8,b*.75*step(.5,b)); gl_FragColor=vec4(col,1.); }
 else { vec2 tem=(vec2(vn(u*uR/90.),vn(u*uR/90.+31.))-.5)*px*2.2; float b=borde(u+tem,px*uGrosor,f); vec3 t=texture2D(tC,u).rgb; col=t;
  if(uVel>.01){ col=mix(col,texture2D(tC,u-cen*.016*uVel*ra).rgb,.45*smoothstep(.25,.7,ra)); }
  float pap=vn(u*uR/2.3)*.5+vn(u*uR/7.)*.5;
  if(es<.5||(es>.5&&es<1.5)){ float g=dot(col,vec3(.3,.6,.1)); col=mix(vec3(g),col,1.14); col=mix(col,uTintaC,b*.92); col*=.965+.05*pap; }
  else if(es>2.5&&es<3.5){ float g=dot(col,vec3(.3,.6,.1)); float rojo=smoothstep(.16,.3,col.r-max(col.g,col.b)); vec2 q=fract(mat2(.707,-.707,.707,.707)*u*uR/5.)-.5; float tr=smoothstep(.5,.0,abs(q.x))*.42; float k=smoothstep(.0,.05,g-.26-tr*.5); col=mix(vec3(.07,.06,.09),vec3(.96,.94,.88),k); col=mix(col,vec3(.86,.12,.14)*(g*.8+.55),rojo); col=mix(col,vec3(.05),b*step(.3,g)); col=mix(col,vec3(.9),b*step(g,.22)*.7); col*=.96+.06*pap; }
  else if(es>3.5){ vec3 az=vec3(.06,.2,.44); float g=dot(col,vec3(.3,.6,.1)); vec2 q=fract(u*uR/36.); float cu=step(.97,max(q.x,q.y)); col=mix(az*(.75+.5*g),vec3(.85,.94,1.),max(b*.95,cu*.13)); col*=.95+.08*pap; }
  if(uPiz>.01||(es>1.5&&es<2.5)){ float p=es>1.5&&es<2.5?1.:uPiz; float g=dot(t,vec3(.3,.6,.1)); float tiza=vn(u*uR/1.6)*.6+vn(u*uR/vec2(9.,3.))*.4; vec3 ta=mix(vec3(.075,.16,.14),vec3(.11,.215,.185),vn(u*uR/160.)); vec3 k=ta+g*g*vec3(.12,.17,.15)*step(.45,tiza)+t*.10; float s=max(t.r,max(t.g,t.b))-min(t.r,min(t.g,t.b)); k=mix(k,t*1.05+.1,smoothstep(.55,.75,s)*step(.36,tiza)*.75); k=mix(k,vec3(.95,.95,.9),b*smoothstep(.2,.55,tiza)); float cor=smoothstep(0.,.08,p*1.35-ra-.05*vn(u*uR/30.)); col=mix(col,k,es>1.5&&es<2.5?1.:cor); }
  if(uVel>.25){ float an=atan(cen.y,cen.x); float ln=step(.86,h2(vec2(floor(an*46.),floor(uT*14.)))); col=mix(col,mix(vec3(1.),uTintaC,step(.5,h2(vec2(floor(an*46.),3.)))),ln*smoothstep(.5,.78,ra)*(uVel-.25)*.85); }
  col*=1.-.28*smoothstep(.55,1.15,ra); col=mix(col,vec3(1.),uGolpe*.5);
  if(uContraste>.5){ col=mix(col,(col-.5)*1.35+.52,1.); }
  gl_FragColor=vec4(col,1.); }
 if(uDalto>.5){ vec3 c=gl_FragColor.rgb; vec3 s; if(uDalto<1.5) s=vec3(.567*c.r+.433*c.g,.558*c.r+.442*c.g,.242*c.g+.758*c.b); else if(uDalto<2.5) s=vec3(.625*c.r+.375*c.g,.7*c.r+.3*c.g,.3*c.g+.7*c.b); else s=vec3(.95*c.r+.05*c.g,.433*c.g+.567*c.b,.475*c.g+.525*c.b); vec3 e=c-s; vec3 cor=uDalto<2.5?vec3(0.,.7*e.r+e.g,.7*e.r+e.b):vec3(e.r+.7*e.b,e.g+.7*e.b,0.); gl_FragColor.rgb=clamp(c+cor,0.,1.); }
}`;
export class Vista {
  constructor(lienzo) {
    this.r = new T.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); this.r.outputColorSpace = T.LinearSRGBColorSpace; T.ColorManagement.enabled = false; this.r.autoClear = true;
    this.cam = new T.PerspectiveCamera(60, 1, 0.5, 900); this.escena = null; this.cielo = cielo(); this.escala = 1; this.maxPx = 1.5; this.auto = true; this.estilo = 0; this.acum = 0; this.n = 0;
    this.rt = new T.WebGLRenderTarget(4, 4, { depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType), minFilter: T.LinearFilter, magFilter: T.LinearFilter });
    this.f = new T.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 uv_; void main(){ uv_=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: FINAL,
      uniforms: { tC: { value: this.rt.texture }, tD: { value: this.rt.depthTexture }, uR: { value: new T.Vector2() }, uEstilo: { value: 0 }, uPiz: { value: 0 }, uCerca: { value: 0.5 }, uLejosC: { value: 900 }, uT: { value: 0 }, uVel: { value: 0 }, uGolpe: { value: 0 }, uGrosor: { value: 1.2 }, uDalto: { value: 0 }, uContraste: { value: 0 }, uTintaC: { value: new T.Color(0x1a1226) } } });
    this.q = new T.Mesh(new T.PlaneGeometry(2, 2), this.f); this.q.frustumCulled = false; this.eq = new T.Scene(); this.eq.add(this.q); this.co = new T.Camera(); this.medir();
  }
  medir() { const c = this.r.domElement, w = Math.max(2, c.clientWidth || innerWidth), h = Math.max(2, c.clientHeight || innerHeight), k = Math.min(devicePixelRatio || 1, this.maxPx) * this.escala; this.r.setPixelRatio(1); const W = Math.round(w * k), H = Math.round(h * k); this.r.setSize(W, H, false); this.rt.setSize(W, H); this.f.uniforms.uR.value.set(W, H); this.f.uniforms.uGrosor.value = Math.max(0.8, k * 0.95); this.cam.aspect = w / h; this.vertical = h > w; this.cam.updateProjectionMatrix(); }
  ambiente(id) { const a = AMBIENTES[id] || AMBIENTES.sanjuan; this.amb = a; const m = this.cielo.material.uniforms, p = (c, h) => c.setRGB(...hex(h)); p(m.uA.value, a.a); p(m.uB.value, a.b); p(U.uBruma.value, a.bruma); p(U.uSombra.value, a.sombra); U.uSol.value.set(...a.sol).normalize(); U.uNoche.value = a.noche; return a; }
  pinta(dt) {
    if (!this.escena) return; const u = this.f.uniforms; u.uT.value += dt; U.uTiempo.value += dt; u.uEstilo.value = this.estilo; u.uCerca.value = this.cam.near; u.uLejosC.value = this.cam.far; U.uTrama.value = this.estilo === 0 ? 1 : 0; if (this.cielo.parent !== this.escena) this.escena.add(this.cielo);
    this.r.setRenderTarget(this.rt); this.r.render(this.escena, this.cam); this.r.setRenderTarget(null); this.r.render(this.eq, this.co);
  }
  /* la nitidez baja sola si el aparato no alcanza; la velocidad del juego nunca depende de esto */
  regular(dt) { if (!this.auto || document.hidden) return; this.acum += dt; this.n++; if (this.acum < 1.6) return; const m = this.acum / this.n; this.acum = this.n = 0; const e = this.escala; if (m > 1 / 38 && e > 0.45) this.escala = Math.max(0.45, e * 0.84); else if (m < 1 / 57 && e < 1) this.escala = Math.min(1, e * 1.06); if (Math.abs(e - this.escala) > 0.01) this.medir(); this.fps = Math.round(1 / m); }
}
export function soltar(o) { o?.traverse(q => { if (q.geometry && !q.geometry.fija) q.geometry.dispose(); if (q.isInstancedMesh) q.dispose(); }); }
export { T };
