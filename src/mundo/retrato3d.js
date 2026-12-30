/* Punto de Fuga · mundo/retrato3d.js — el elenco de cerca. La malla, el color y el relieve salen de taller/esculturas.py; aquí viven
   la piel, los ojos, el pelo hebra por hebra y las luces del estudio. Solo se arma cuando alguien lo mira. */
import { T, U } from './arte.js';
import { ESCULTURAS } from './esculturas.js';
import { abrir } from '../nucleo/util.js';
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
/* los bytes vienen por planos (todos los bajos, luego los altos) y como diferencias */
const planos = (B, en, n, c) => { const t = n * c, r = new Int16Array(t); for (let k = 0; k < c; k++) { let a = 0; for (let i = 0; i < n; i++) { a = (a + (B[en + 2 * k * n + i] | B[en + (2 * k + 1) * n + i] << 8)) << 16 >> 16; r[i * c + k] = a; } } return r; };
const LUZ = `
uniform vec3 uOjo3; varying vec3 vP; varying vec3 vN;
const vec3 L1=vec3(-.42,.46,.78), L2=vec3(.7,.16,.7), L3=vec3(.62,.42,-.66), L4=vec3(-.8,.25,-.55);
const vec3 C1=vec3(1.42,1.37,1.31), C2=vec3(.86,.88,.93), C3=vec3(.72,.84,.98), C4=vec3(.5,.4,.31);
vec3 cielo(vec3 n){ return mix(vec3(.3,.28,.27),vec3(.46,.48,.51),n.y*.5+.5); }
float ggx(vec3 n,vec3 v,vec3 l,float a){ vec3 h=normalize(v+l); float nh=max(dot(n,h),0.),nl=max(dot(n,l),0.),nv=max(dot(n,v),.05),d=nh*nh*(a*a-1.)+1.; return nl*a*a/(3.1416*d*d)*.25/max(mix(nl,1.,a*.5)*mix(nv,1.,a*.5),.08)*(.04+.96*pow(1.-max(dot(v,h),0.),5.)); }
`;
const VER = `attribute float clase; varying vec2 vU; varying float vK; varying vec3 vP; varying vec3 vN; void main(){ vU=uv; vK=clase; vN=normal; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const PIEL = `precision highp float; varying vec2 vU; varying float vK; uniform sampler2D uCol,uRel; uniform float uListo; uniform vec3 uPiel; uniform float uGana;` + LUZ + `
void main(){ vec3 c=texture2D(uCol,vU).rgb; vec3 r=texture2D(uRel,vU).rgb*2.-1.; vec3 b=vec3(-r.x,r.z,r.y); vec3 g=normalize(vN); if(!gl_FrontFacing) g=-g; float bueno=smoothstep(.1,.5,dot(normalize(b+1e-4),g)); vec3 n=normalize(mix(g,b,bueno*uListo)); c=mix(uPiel,c*c,uListo); c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.7);
 vec3 v=normalize(uOjo3-vP); vec3 col; bool piel=vK<.5; if(piel) c*=uGana; float fre=pow(1.-max(dot(n,v),0.),4.);
 vec3 l1=normalize(L1),l2=normalize(L2),l3=normalize(L3),l4=normalize(L4);
 if(piel){ /* la sangre deja pasar el rojo: la sombra entra más tarde en ese canal */
  vec3 w=vec3(.34,.15,.1); vec3 s=normalize(mix(n,g,.55)); vec3 dn=vec3(dot(s,l1),dot(n,l1),dot(n,l1)); vec3 d1=clamp((dn+w)/((1.+w)*(1.+w)),0.,1.); d1*=d1*(1.-.35)+.35;
  float cu=smoothstep(-13.5,-8.,vP.y)*.55+.45; /* la mandíbula tapa el cuello */
  float so=1.-.4*smoothstep(-7.,-10.5,vP.y+max(0.,vP.z-4.)*.35)*smoothstep(-7.,1.,vP.x); col=c*(C1*d1*so+C2*clamp((dot(n,l2)+.3)/1.3,0.,1.)+cielo(n)*cu);
  float ac=mix(.44,.34,smoothstep(3.,8.,vP.z)*smoothstep(2.6,.4,abs(vP.x))); col+=(C1*ggx(n,v,l1,ac)*so+C1*ggx(n,v,l1,ac*.55)*.32*so+C2*ggx(n,v,l2,ac)); float rm=smoothstep(.2,1.,1.-max(dot(n,v),0.)); col+=c*(C3*max(dot(n,l3),0.)+C4*max(dot(n,l4),0.))*rm*.9+C3*ggx(n,v,l3,.45)*.6; col+=cielo(reflect(-v,n))*fre*.3; }
 else { float tela=step(vK,1.5); float ru=tela>.5?.8:vK>2.5?.28:.2; vec3 f=vK>1.5&&vK<2.5?c:vec3(1.); float hil=tela>.5?.93+.07*sin(vP.x*9.+vP.y*3.)*sin(vP.y*11.):1.; c*=hil; c=mix(vec3(dot(c,vec3(.3,.6,.1))),pow(c,vec3(.8)),.72); col=c*(C1*max(dot(n,l1),0.)+C2*max(dot(n,l2)*.7+.3,0.)+cielo(n)+C3*max(dot(n,l3),0.)*.35+C4*max(dot(n,l4),0.)*.3); float k=tela>.5?.35:vK<2.5?9.:1.6; col+=f*k*(C1*ggx(n,v,l1,ru)+C3*ggx(n,v,l3,ru)+C2*ggx(n,v,l2,ru)); col+=tela*c*pow(1.-max(dot(n,v),0.),3.)*.5; }
 gl_FragColor=vec4(col,.9); }`;
const OJOF = `precision highp float; varying vec2 vU; varying float vK; uniform vec3 uIris,uMira; uniform vec3 uC;` + LUZ + `
void main(){ vec3 n=normalize(vP-uC); vec3 v=normalize(uOjo3-vP); vec3 m=normalize(uMira); float a=acos(clamp(dot(n,m),-1.,1.)); vec3 t=normalize(cross(m,vec3(0.,1.,0.))),u=cross(t,m); float g=atan(dot(n,u),dot(n,t));
 float fi=.5+.28*sin(g*29.+sin(g*11.)*2.); float r=a/.5; vec3 ir=uIris*(.3+1.*smoothstep(.95,.45,r))*(.72+.5*fi*smoothstep(.3,.7,r)); ir=mix(ir,uIris*1.4+.02,.3*smoothstep(.62,.4,r)); vec3 bl=vec3(.42,.385,.365)-vec3(.02,.1,.1)*smoothstep(.75,1.25,a)*(.7+.3*sin(g*9.+a*20.));
 vec3 c=mix(ir,bl,smoothstep(.92,1.1,r)); c*=1.-.55*exp(-pow((r-1.)/.09,2.)); c=mix(vec3(.003),c,smoothstep(.36,.42,r));
 float tapa=smoothstep(.62,.05,n.y)*smoothstep(-.75,-.3,n.y); float d=max(dot(n,normalize(L1))*.6+.4,0.); vec3 col=c*(C1*d*.62+C2*.5+cielo(n))*mix(.5,1.,tapa);
 vec3 nc=normalize(mix(n,m,.35*smoothstep(1.1,.6,r))); vec3 rf=reflect(-v,nc); float br=smoothstep(.955,.985,dot(rf,normalize(L1+vec3(.12,.05,0.))))*1.7+smoothstep(.97,.99,dot(rf,normalize(L2)))*.5; col+=vec3(br)*mix(.25,1.,tapa); gl_FragColor=vec4(col,.9); }`;
/* cada guía es una cinta que mira a la cámara y se peina en hebras finas */
const PV = `attribute vec3 tira; attribute vec4 hilo; uniform vec3 uOjo3; varying vec3 vP; varying vec3 vT; varying vec4 vH; varying vec3 vN; void main(){ vec3 t=normalize(tira); vec3 v=normalize(uOjo3-position); vec3 s=normalize(cross(t,v)); vec3 p=position+s*hilo.x*hilo.z; vT=t; vH=hilo; vP=p; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
const PF = `precision highp float; varying vec3 vT; varying vec4 vH; uniform vec3 uPelo,uCana; uniform float uMez,uHeb,uBaja;` + LUZ + `
float h1(float n){ return fract(sin(n*91.7)*4375.5); }
void main(){ float x=(vH.x*.5+.5)*uHeb, i=floor(x), f=abs(fract(x)-.5)*2., z=h1(i+vH.w*57.), l=vH.y; if(uHeb>1.5&&(f>mix(1.,.35,l*l)*(.72+.4*z)||l>.62+.4*z)) discard; if(uHeb<1.5&&abs(vH.x)>1.-l*.7) discard;
 vec3 c=mix(uPelo,mix(uPelo,uCana,uHeb<1.5?.45:.8),step(1.-uMez,h1(i*3.1+vH.w*131.)))*(.7+.5*z)+.006; vec3 t=normalize(vT+vec3(.12*(z-.5))),v=normalize(uOjo3-vP),n=normalize(vN); float hondo=mix(.5,1.,smoothstep(0.,.45,l+uBaja)); vec3 col=c*cielo(n)*hondo;
 for(int k=0;k<4;k++){ vec3 L=normalize(k==0?L1:k==1?L2:k==2?L3:L4),C=k==0?C1:k==1?C2:k==2?C3:C4; float tl=dot(t,L),s=sqrt(max(1.-tl*tl,0.)),so=smoothstep(-.35,.45,dot(n,L)); vec3 h=normalize(L+v); float th=dot(t,h)+.06,e=sqrt(max(1.-th*th,0.)); col+=C*so*hondo*(c*s*.34+vec3(.014)*pow(e,60.)+(c*.34+.012)*pow(sqrt(max(1.-(th-.2)*(th-.2),0.)),26.)*.5); }
 gl_FragColor=vec4(col,.9); }`;
const lin = h => new T.Color(h), lista = {};
const imagen = (s, u, cual, ya) => { const t = new T.Texture(), i = new Image(); t.flipY = false; t.anisotropy = 4; i.onload = () => { t.image = i; t.needsUpdate = true; ya(); }; i.src = 'data:image/webp;base64,' + s; u[cual].value = t; };
/* arma a una persona; devuelve { grupo, mueve(t, cámara) } y se guarda para la próxima */
export function escultura(id) {
  if (lista[id]) return lista[id]; const E = ESCULTURAS[id]; if (!E) return null; const g = new T.Group(), [nv, nt] = E.n, B = abrir(bytes(E.malla)), P = planos(B, 0, nv, 3), Q = planos(B, nv * 6, nv, 2), K = B.subarray(nv * 10, nv * 11), X = planos(B, nv * 11, nt * 3, 1), uOjo3 = { value: new T.Vector3(0, 0, 40) };
  const pos = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), cl = new Float32Array(nv); for (let i = 0; i < nv; i++) { pos[i * 3] = -P[i * 3] / 800; pos[i * 3 + 1] = P[i * 3 + 2] / 800; pos[i * 3 + 2] = P[i * 3 + 1] / 800; uv[i * 2] = Q[i * 2] / 4095; uv[i * 2 + 1] = 1 - Q[i * 2 + 1] / 4095; cl[i] = K[i]; }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('uv', new T.BufferAttribute(uv, 2)); G.setAttribute('clase', new T.BufferAttribute(cl, 1)); G.setIndex(new T.BufferAttribute(new Uint16Array(X), 1)); G.computeVertexNormals(); G.fija = true;
  const u = { uCol: { value: null }, uRel: { value: null }, uListo: { value: 0 }, uPiel: { value: lin(E.piel) }, uGana: { value: 1 }, uOjo3 }; let faltan = 2; const ya = () => { if (!--faltan) u.uListo.value = 1; }; imagen(E.col, u, 'uCol', ya); imagen(E.rel, u, 'uRel', ya);
  { const c = u.uPiel.value, l = c.r * 0.3 + c.g * 0.6 + c.b * 0.1; u.uGana.value = Math.min(4.2, Math.max(1, (0.36 / l) ** 0.86)); } /* la piel oscura recibe la exposición que le toca, como haría un buen fotógrafo */
  const pon = (geo, m) => { const q = new T.Mesh(geo, m); q.layers.set(1); q.frustumCulled = false; g.add(q); return q; }; pon(G, new T.ShaderMaterial({ vertexShader: VER, fragmentShader: PIEL, uniforms: u, side: T.DoubleSide }));
  const miras = [], ojos = [-1, 1].map(s => { const c = new T.Vector3(-s * E.ojo[0], E.ojo[2], E.ojo[1]), e = new T.SphereGeometry(1.22, 28, 20); e.translate(c.x, c.y, c.z); e.setAttribute('clase', new T.BufferAttribute(new Float32Array(e.attributes.position.count), 1)); e.fija = true; const m = new T.Vector3(0, 0, 1); miras.push([c, m]); return pon(e, new T.ShaderMaterial({ vertexShader: VER, fragmentShader: OJOF, uniforms: { uIris: { value: lin(E.iris) }, uMira: { value: m }, uC: { value: c }, uOjo3 } })); });
  /* pelo */
  const D = abrir(bytes(E.hebras)); let o = 0; for (const [nom, n, k, esc] of E.pelo) {
    const R = planos(D, o, n, 3); o += n * 6; const F = D.subarray(o, o + n * (k - 1) * 3), c = (k - 1) * 3; o += n * c; const corto = nom === 'cejas' || nom === 'pestanas' || nom === 'barba', ancho = nom === 'pestanas' ? 0.035 : nom === 'cejas' ? 0.045 : nom === 'barba' ? (k > 3 ? 0.3 : 0.06) : E.ancho || 0.42, V = n * k * 2, a = { position: new Float32Array(V * 3), normal: new Float32Array(V * 3), tira: new Float32Array(V * 3), hilo: new Float32Array(V * 4) }, I = new (V > 65535 ? Uint32Array : Uint16Array)(n * (k - 1) * 6), p = new Float32Array(k * 3); let w = 0;
    for (let i = 0; i < n; i++) {
      let x = R[i * 3] / 800, y = R[i * 3 + 1] / 800, z = R[i * 3 + 2] / 800; for (let j = 0; j < k; j++) { if (j) { x += (F[(j * 3 - 3) * n + i] << 24 >> 24) * esc; y += (F[(j * 3 - 2) * n + i] << 24 >> 24) * esc; z += (F[(j * 3 - 1) * n + i] << 24 >> 24) * esc; } p[j * 3] = -x; p[j * 3 + 1] = z; p[j * 3 + 2] = y; }
      const s = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1; for (let j = 0; j < k; j++) { const q = Math.max(0, j - 1) * 3, r = Math.min(k - 1, j + 1) * 3, N = [p[j * 3], p[j * 3 + 1] * 0.8, p[j * 3 + 2] + 1], l = Math.hypot(...N) || 1, t = j / (k - 1); for (let e = 0; e < 2; e++) { const b = (i * k + j) * 2 + e; for (let d = 0; d < 3; d++) { a.position[b * 3 + d] = p[j * 3 + d]; a.tira[b * 3 + d] = p[r + d] - p[q + d] + 1e-5; a.normal[b * 3 + d] = N[d] / l; } a.hilo.set([e ? 1 : -1, t, ancho * (corto ? 1 : Math.min(1, 0.45 + t * 2)) * (0.8 + 0.4 * s), s], b * 4); } if (j < k - 1) { const b = (i * k + j) * 2; I.set([b, b + 1, b + 2, b + 1, b + 3, b + 2], w); w += 6; } }
    }
    const H = new T.BufferGeometry(); H.setAttribute('position', new T.BufferAttribute(a.position, 3)); H.setAttribute('normal', new T.BufferAttribute(a.normal, 3)); H.setAttribute('tira', new T.BufferAttribute(a.tira, 3)); H.setAttribute('hilo', new T.BufferAttribute(a.hilo, 4)); H.setIndex(new T.BufferAttribute(I, 1)); H.fija = true; const neg = nom === 'pestanas', me = nom === 'mechon';
    pon(H, new T.ShaderMaterial({ vertexShader: PV, fragmentShader: PF, side: T.DoubleSide, uniforms: { uPelo: { value: lin(neg ? '#120e0d' : me ? '#c9c4c8' : E.tinte[0]) }, uCana: { value: lin(E.tinte[1]) }, uMez: { value: neg ? 0 : E.tinte[2] * (nom === 'cejas' ? 0.5 : 1) }, uHeb: { value: corto && !(nom === 'barba' && k > 3) ? 1 : 5 }, uBaja: { value: corto ? 0.4 : 0 }, uOjo3 } }));
  }
  const tmp = new T.Vector3(); let mx = 0, my = 0, sx = 0, sy = 0, prox = 0;
  /* respira, y los ojos siguen a quien mira con saltos pequeños, como los de verdad */
  const mueve = (t, cam) => { g.updateWorldMatrix(true, false); uOjo3.value.copy(cam.position); g.worldToLocal(uOjo3.value); if (t > prox) { prox = t + 700 + Math.random() * 2200; sx = (Math.random() - 0.5) * 0.14; sy = (Math.random() - 0.5) * 0.06; } mx += (sx - mx) * 0.35; my += (sy - my) * 0.35; for (const [c, m] of miras) { tmp.copy(uOjo3.value).sub(c).normalize(); m.set(T.MathUtils.clamp(tmp.x * 0.62, -0.42, 0.42) + mx, T.MathUtils.clamp(tmp.y * 0.5, -0.12, 0.14) + my, 1).normalize(); } };
  const b = new T.Box3().setFromBufferAttribute(G.attributes.position); return lista[id] = { grupo: g, mueve, caja: b };
}
