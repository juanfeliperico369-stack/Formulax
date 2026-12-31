/* Punto de Fuga · mundo/luz.js — de dónde sale la luz: texturas PBR hechas por código, nubes, reflejos, sombras, aire y resplandor.
   Regla de la casa: aquí la luz se calcula en serio, pero al papel llega por escalones, con trama, achurado y tinta.
   Niveles: 0 ligero (un celular viejo) · 1 medio · 2 completo. */
import * as T from '../motor/three.module.min.js';
const suave = t => t * t * (3 - 2 * t), lim = (v, a, b) => v < a ? a : v > b ? b : v, mez = (a, b, t) => a + (b - a) * t;
const dado = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ── ruido y texturas ── */
/* seis superficies que se repiten sin costura. Cada una guarda normal (rg), rugosidad (b) y relieve (a) */
export const CAPAS = { asfalto: 0, tierra: 1, ladrillo: 2, repello: 3, agua: 4, tela: 5 };
export function crearPBR(N = 128) {
  const r = dado(7), G = Array.from({ length: 4096 }, r), D = new Uint8Array(N * N * 6 * 4), H = new Float32Array(N * N);
  const vn = (x, y, p, k) => { const i = Math.floor(x), j = Math.floor(y), u = suave(x - i), v = suave(y - j), g = (a, b) => G[(((a % p + p) % p) * 57 + ((b % p + p) % p) * 131 + k * 977) & 4095]; return mez(mez(g(i, j), g(i + 1, j), u), mez(g(i, j + 1), g(i + 1, j + 1), u), v); };
  const fb = (x, y, p, k, n = 4) => { let s = 0, a = 0.5; for (let i = 0; i < n; i++) { s += a * vn(x * p, y * p, p, k + i); p *= 2; a *= 0.5; } return s / (1 - a * 2 + 1e-9) ; };
  /* devuelve [relieve, rugosidad] */
  const S = [
    (x, y) => { const g = vn(x * 64, y * 64, 64, 1), m = fb(x, y, 6, 2), c = Math.abs(fb(x, y, 3, 9) - 0.5) < 0.004 ? -0.3 : 0; return [0.6 * g * g + 0.12 * m + c + 0.2, 0.62 + 0.3 * g]; },
    (x, y) => { const m = fb(x, y, 5, 3), b = vn(x * 40, y * 12, 4, 4); return [0.75 * m + 0.25 * b, 0.95]; },
    (x, y) => { const f = Math.floor(y * 8), u = (x * 4 + (f % 2) * 0.5) % 1, v = (y * 8) % 1, j = Math.min(u, 1 - u) * 2.0, k = Math.min(v, 1 - v), m = suave(lim(Math.min(j, k) / 0.12, 0, 1)), t = G[(f * 37 + (Math.floor(x * 4 + (f % 2) * 0.5) % 4) * 11) & 4095]; return [m * (0.55 + 0.35 * t) + 0.1 * fb(x, y, 16, 5), 0.95 - 0.2 * m]; },
    (x, y) => { const m = fb(x, y, 8, 6), g = fb(x, y, 3, 7); return [0.5 * m + 0.5 * suave(g), 0.8 + 0.15 * m]; },
    (x, y) => { const a = fb(x, y, 4, 8), b = 1 - Math.abs(2 * fb(x, y, 5, 12) - 1); return [0.5 * a + 0.5 * b, 0.12]; },
    (x, y) => { const a = 0.5 + 0.5 * Math.sin((x + y) * 6.28319 * 10), b = fb(x, y, 7, 14); return [0.35 * a + 0.65 * b, 0.75]; },
  ], F = [2.4, 5, 5, 4, 7, 3.5];
  S.forEach((f, c) => { const R = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [h, g] = f(i / N, j / N); H[j * N + i] = h; R[j * N + i] = g; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const h = (a, b) => H[((b + N) % N) * N + (a + N) % N], x = (h(i - 1, j) - h(i + 1, j)) * F[c], y = (h(i, j - 1) - h(i, j + 1)) * F[c], l = Math.hypot(x, y, 1), o = (c * N * N + j * N + i) * 4; D[o] = (x / l * 0.5 + 0.5) * 255; D[o + 1] = (y / l * 0.5 + 0.5) * 255; D[o + 2] = lim(R[j * N + i], 0, 1) * 255; D[o + 3] = lim(h(i, j), 0, 1) * 255; } });
  const t = new T.DataArrayTexture(D, N, N, 6); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
function crear3D(N = 32) { const r = dado(11), t = new T.Data3DTexture(Uint8Array.from({ length: N ** 3 }, () => r() * 256), N, N, N); t.format = T.RedFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; }

export const RUIDO = `float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
vec2 aPano(vec3 d){ return vec2(atan(d.z,d.x)*.1591549+.5,asin(clamp(d.y,-1.,1.))*.3183099+.5); }
vec3 dePano(vec2 u){ float a=(u.x-.5)*6.2831853,b=(u.y-.5)*3.1415927; return vec3(cos(a)*cos(b),sin(b),sin(a)*cos(b)); }`;
/* el cielo panorámico: degradado, dispersión alrededor del sol y las siluetas que cierran el horizonte */
export const CIELO = `uniform vec3 uA,uB,uBruma,uSol,uLuzC,uSombra; uniform float uNoche,uHoriz;
vec3 cieloBase(vec3 d,float k){ vec3 c=mix(uBruma,mix(uB,uA,clamp(k*1.35-.15,0.,1.)),smoothstep(-.02,.1,d.y)); float m=max(dot(d,uSol),0.); return c+uLuzC*(pow(m,6.)*.13+pow(m,48.)*.22)*(1.-.55*uNoche); }
vec3 panorama(vec3 d,vec3 c){ if(d.y<-.03||d.y>.42||uHoriz>2.5) return c; vec2 q=normalize(d.xz+1e-5); float az=atan(q.y,q.x);
 if(uHoriz<.5){ float a=.035+.17*vn(q*2.6+7.)*vn(q*6.+3.)+.012*vn(q*26.); float b=.012+.09*vn(q*3.7+19.)*vn(q*9.)+.006*vn(q*40.); if(d.y<a) c=mix(uBruma,mix(uA,uSombra,.45),.42); if(d.y<b) c=mix(uBruma,uSombra,.5); if(d.y<b&&uNoche>.5){ vec2 g=vec2(az*150.,d.y*260.); c+=vec3(1.,.75,.35)*step(.93,h2(floor(g)))*step(length(fract(g)-.5),.3)*.8; } }
 else if(uHoriz<1.5){ for(int i=0;i<2;i++){ float f=i==0?46.:30.; float x=az*f/3.14159; float n=floor(x); float h=(i==0?.045:.02)+(i==0?.17:.1)*pow(h2(vec2(n,float(i)+2.)),2.2); if(d.y<h&&fract(x)>.06){ c=mix(uBruma,uSombra,i==0?.38:.58); vec2 g=vec2(fract(x)*7.,d.y*150.); c+=uNoche*vec3(1.,.8,.4)*step(.66,h2(floor(g)+n*7.))*step(.25,fract(g.x))*step(.35,fract(g.y))*.7; } } }
 else { float a=.004+.05*smoothstep(.55,.8,vn(q*2.+4.)); if(d.y<a) c=mix(uBruma,uSombra,.35); } return c; }`;

const HOJA = 'varying vec2 uv_; void main(){ uv_=uv; gl_Position=vec4(position.xy,0.,1.); }';
const hoja = (frag, uniforms, mas = {}) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: HOJA, fragmentShader: 'precision highp float; varying vec2 uv_;\n' + frag, uniforms, ...mas });

/* nubes volumétricas: se recorren por dentro, con luz propia, sobre un panorama que se va refrescando por franjas */
const NUBES = `uniform highp sampler3D u3D; uniform vec3 uSol; uniform float uNube,uTiempoN;
float den(vec3 p){ p.xz+=uTiempoN; float n=texture(u3D,p*vec3(.017,.03,.017)).r*.66+texture(u3D,p*.045+.3).r*.24+texture(u3D,p*.12+.7).r*.1; float h=(p.y-10.)/7.; return clamp((n-uNube)*5.,0.,1.)*smoothstep(0.,.18,h)*smoothstep(1.,.45,h); }
void main(){ float a=(uv_.x-.5)*6.2831853,b=(uv_.y-.5)*3.1415927; vec3 d=vec3(cos(a)*cos(b),sin(b),sin(a)*cos(b)); if(d.y<.035){ gl_FragColor=vec4(0.,.5,0.,1.); return; }
 float t0=10./(d.y+.06),t1=17./(d.y+.06),dt=(t1-t0)/14.; float T=1.,L=0.; for(int i=0;i<14;i++){ vec3 p=d*(t0+dt*(float(i)+.5)); p.y=10.+7.*(float(i)+.5)/14.; float r=den(p); if(r>.01){ float s=den(p+uSol*1.2)+den(p+uSol*2.8); float e=exp(-s*1.5); float a=1.-exp(-r*min(dt,3.)*.9); L+=T*a*e; T*=1.-a; if(T<.04) break; } }
 float o=(1.-T)*smoothstep(.035,.16,d.y); gl_FragColor=vec4(o,L/max(1.-T,.02),0.,1.); }`;
/* panorama HDR: el cielo ya con sus nubes, para los reflejos y la luz de relleno */
const PANO = `${RUIDO}\n${CIELO} uniform sampler2D uNubes; void main(){ vec3 d=dePano(uv_); vec3 c=panorama(d,cieloBase(d,clamp(d.y*1.7,0.,1.))); if(d.y<0.) c=mix(uBruma,uSombra,smoothstep(0.,-.4,d.y)*.75); vec4 n=texture2D(uNubes,uv_); c=mix(c,mix(mix(uB,uA,.4),vec3(1.05)*mix(vec3(1.),uLuzC,.35),n.g)*(1.-.72*uNoche),n.r*.9); c+=uLuzC*6.*smoothstep(.985,.992,dot(d,uSol))*(1.-n.r); gl_FragColor=vec4(c,1.); }`;
/* el aire: oclusión ambiental (r) y luz volumétrica con niebla baja (g) y faros (b), a media resolución */
const AIRE = `uniform sampler2D tD; uniform highp sampler2DShadow uMapaS; uniform highp sampler3D u3D; uniform mat4 uIVP,uMS; uniform vec3 uCam,uFoco,uSol; uniform vec2 uR,uRumbo; uniform float uCerca,uLejosC,uFuerza,uNiebla,uNoche,uTiempoN;
float z(vec2 u){ float d=texture2D(tD,u).x; return uCerca*uLejosC/(uLejosC-d*(uLejosC-uCerca)); }
void main(){ float c=z(uv_); float ao=0.; if(c<170.){ float k=.42/c; vec2 as=vec2(uR.y/uR.x,1.); for(int i=0;i<4;i++){ float a=.4+float(i)*.785398; vec2 o=vec2(cos(a),sin(a))*as*k*(i%2==0?1.:1.9); float w=.55*(i%2==0?1.:1.9); float s=2.*c-z(uv_+o)-z(uv_-o); ao+=smoothstep(.14,.85,s/w)*smoothstep(4.,1.6,s/w); } ao*=.25*smoothstep(170.,60.,c); }
 vec4 p=uIVP*vec4(uv_*2.-1.,texture2D(tD,uv_).x*2.-1.,1.); vec3 w=p.xyz/p.w; vec3 r=w-uCam; float l=length(r); r/=l; float m=min(l,95.); float dt=m/float(PASOS); float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); float v=0.,f=0.;
 for(int i=0;i<PASOS;i++){ vec3 q=uCam+r*dt*(float(i)+j); float h=q.y-uFoco.y; float n=texture(u3D,vec3(q.x,q.y*1.6,q.z)*.011+vec3(uTiempoN*.03,0.,0.)).r; float de=uNiebla*exp(-max(h,0.)*.11)*(.45+1.1*n)+.10; vec3 s=(uMS*vec4(q,1.)).xyz; float sh=(s.x<0.||s.y<0.||s.x>1.||s.y>1.||s.z>1.)?1.:texture(uMapaS,vec3(s.xy,s.z-.002)); v+=de*sh*dt; vec2 e=q.xz-uFoco.xz; float fr=dot(e,uRumbo),la=abs(dot(e,vec2(-uRumbo.y,uRumbo.x))); f+=dt*de*smoothstep(38.,3.,fr)*step(1.5,fr)*smoothstep(fr*.3+1.1,fr*.1,la)*smoothstep(fr*.12+1.6,.2,abs(h-.7)); }
 float g=.35+1.5*pow(max(dot(r,uSol),0.),5.); gl_FragColor=vec4(ao,1.-exp(-v*.03*g*uFuerza),1.-exp(-f*.16*uNoche),1.); }`;
const BAJA = 'uniform sampler2D tI; uniform vec2 uP; uniform float uUmbral; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++) c+=max(texture2D(tI,uv_+uP*(vec2(i%2,i/2)*2.-1.)).rgb-uUmbral,0.); gl_FragColor=vec4(min(c*.25,vec3(8.)),1.); }';

/* ── partículas del aire: lluvia, polen, brasas o cocuyos. Viven en una caja que acompaña a la cámara ── */
export function crearMotas() {
  const n = 420, r = dado(3), g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('semi', new T.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, r), 4)); g.instanceCount = n; g.fija = true;
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { uT: { value: 0 }, uTipo: { value: 0 }, uCol: { value: new T.Color(1, 1, 1) }, uCentro: { value: new T.Vector3() } },
    vertexShader: `attribute vec4 semi; uniform float uT,uTipo; uniform vec3 uCentro; varying vec2 q; varying float a; void main(){ q=position.xy; vec3 caja=uTipo>.5&&uTipo<1.5?vec3(34.,16.,34.):vec3(46.,12.,46.); vec3 vel=uTipo>.5&&uTipo<1.5?vec3(1.6,-21.,.8):uTipo>1.5?vec3(.5,.55,.3)*(.4+semi.w):vec3(.8,-.12,.5)*(.4+semi.w);
     vec3 p=semi.xyz*caja+vel*uT; if(uTipo<.5||uTipo>1.5) p+=vec3(sin(uT*1.3+semi.w*40.),sin(uT*.9+semi.x*50.),cos(uT*1.1+semi.y*40.))*.7; p=mod(p-uCentro,caja)-caja*.5+uCentro; vec4 v=viewMatrix*vec4(p,1.); float d=-v.z; float s=uTipo>.5&&uTipo<1.5?.012:.03+.035*semi.w;
     if(uTipo>.5&&uTipo<1.5){ vec3 e=normalize((viewMatrix*vec4(vel,0.)).xyz); vec2 e2=normalize(e.xy+1e-4); v.xy+=e2*position.y*.42*length(e.xy)+vec2(-e2.y,e2.x)*position.x*s; } else v.xy+=position.xy*s;
     a=smoothstep(1.2,3.5,d)*smoothstep(26.,14.,d)*(uTipo>1.5?.35+.65*step(.3,fract(uT*.35+semi.w)):1.); gl_Position=projectionMatrix*v; }`,
    fragmentShader: 'precision highp float; uniform vec3 uCol; uniform float uTipo; varying vec2 q; varying float a; void main(){ float f=uTipo>.5&&uTipo<1.5?.5:step(length(q),.9)*.85; if(f*a<.02) discard; gl_FragColor=vec4(uCol,f*a); }' });
  const e = new T.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 20; e.layers.set(1); return e;
}

/* ── todas las pasadas, en orden ── */
export class Luces {
  constructor(r, U, vert) {
    this.r = r; this.U = U; this.co = new T.Camera(); this.eq = new T.Scene(); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.eq.add(this.q); this.flota = r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float'); this.t3 = crear3D(); U.uPBR.value = crearPBR(); this.nT = { value: 0 }; this.nube = { value: 0.52 }; this.franja = 0; this.cuenta = 0; this.vacia = new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); this.vacia.needsUpdate = true; U.uEspejo.value = this.vacia; U.uAire = { value: null };
    const tex = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, ...o }); this.tex = tex; const HF = this.HF = this.flota ? T.HalfFloatType : T.UnsignedByteType;
    this.nubes = tex(768, 384); this.nubes.texture.wrapS = T.RepeatWrapping; U.uNubes.value = this.nubes.texture; this.pano = tex(256, 128, { type: HF, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); this.pano.texture.wrapS = T.RepeatWrapping; U.uEnv.value = this.pano.texture;
    this.mNubes = hoja(NUBES, { u3D: { value: this.t3 }, uSol: U.uSol, uNube: this.nube, uTiempoN: this.nT }); this.mPano = hoja(PANO, { ...U });
    this.mSombra = new T.ShaderMaterial({ vertexShader: '#define SOLO_SOMBRA\n' + vert, fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }', uniforms: { uTiempo: { value: 0 } }, side: T.DoubleSide, colorWrite: false }); this.cs = new T.OrthographicCamera(-60, 60, 60, -60, 1, 420); this.ce = new T.PerspectiveCamera(); this.ce.layers.enable(2); this.v = Array.from({ length: 6 }, () => new T.Vector3()); this.baja = hoja(BAJA, { tI: { value: null }, uP: { value: new T.Vector2() }, uUmbral: { value: 0 } }); this.sube = hoja(BAJA, { tI: { value: null }, uP: { value: new T.Vector2() }, uUmbral: { value: 0 } }, { blending: T.AdditiveBlending, transparent: true }); this.W = this.H = 4; this.nivel = -1;
  }
  hoja(m, rt) { this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.eq, this.co); }
  ajusta(n, uIVP, tD) {
    if (this.nivel === n) return; this.nivel = n; this.olvida(); for (const k of ['sombra', 'quieta', 'aire', 'espejo']) { this[k]?.depthTexture?.dispose(); this[k]?.dispose(); this[k] = null; } this.brillos?.forEach(b => b.dispose()); this.brillos = null; this.U.uEspejo.value = this.vacia; this.U.uMapaS.value = null; this.U.uAire.value = null; if (n < 1) return;
    const S = n > 1 ? 2048 : 1024, mapa = () => { const d = new T.DepthTexture(S, S, T.UnsignedIntType); d.compareFunction = T.LessEqualCompare; d.minFilter = d.magFilter = T.LinearFilter; const t = this.tex(S, S, { depthBuffer: true, depthTexture: d, format: T.RedFormat }); this.r.initRenderTarget(t); return t; }; this.sombra = mapa(); this.quieta = mapa(); const d = this.sombra.depthTexture; this.U.uMapaS.value = d; this.aire = this.tex(4, 4); this.U.uAire.value = this.aire.texture; this.brillos = [4, 8, 16].map(() => this.tex(4, 4, { type: this.HF })); if (n > 1) this.espejo = this.tex(4, 4, { depthBuffer: true, type: this.HF });
    this.mAire = hoja(AIRE, { tD, u3D: { value: this.t3 }, uMapaS: this.U.uMapaS, uMS: this.U.uMS, uIVP, uCam: { value: new T.Vector3() }, uFoco: this.U.uFoco, uSol: this.U.uSol, uRumbo: this.U.uRumbo, uR: { value: new T.Vector2() }, uCerca: { value: 0.5 }, uLejosC: { value: 900 }, uFuerza: this.U.uFuerza, uNiebla: { value: 0.3 }, uNoche: this.U.uNoche, uTiempoN: this.U.uTiempo }, { defines: { PASOS: n > 1 ? 14 : 7 } }); this.medir(this.W, this.H);
  }
  medir(W, H) { this.W = W; this.H = H; const m = k => [Math.max(2, W / k | 0), Math.max(2, H / k | 0)]; this.aire?.setSize(...m(2)); this.brillos?.forEach((b, i) => b.setSize(...m(4 << i))); this.espejo?.setSize(...m(2.5)); }
  /* cielo nuevo: se hace entero de una vez */
  estrena(cobertura) { this.nube.value = cobertura; const R = this.nubes; R.scissorTest = false; this.hoja(this.mNubes, R); this.hoja(this.mPano, this.pano); this.franja = 0; this.r.setRenderTarget(null); }
  cielo(dt) { this.nT.value += dt * 0.05; const R = this.nubes, n = 48, w = R.width / n; R.scissorTest = true; R.scissor.set(this.franja * w, 0, w, R.height); const a = this.r.autoClear; this.r.autoClear = false; this.hoja(this.mNubes, R); this.r.autoClear = a; this.franja = (this.franja + 1) % n; if (this.cuenta++ % 24 === 0) this.hoja(this.mPano, this.pano); }
  /* sombras direccionales suaves, con memoria: las de lo quieto se dibujan una vez y se guardan; en cada cuadro solo se suman las de lo que se mueve.
     El mapa cubre un poco más de lo que hace falta y no se rehace hasta que quien juega se acerca al borde o el sol camina */
  olvida() { this.zona = null; this.fijas = 0; }
  centra(cam) {
    const U = this.U, f = this.v[0].copy(U.uFoco.value), d = cam.position.distanceTo(f), k = lim(34 + d * 1.15, 46, 105); f.x += U.uRumbo.value.x * k * 0.55; f.z += U.uRumbo.value.y * k * 0.55; const Z = this.zona, s = U.uSol.value; this.nueva = false;
    if (Z && k <= Z.k && k > Z.k * 0.7 && Math.max(Math.hypot(f.x - Z.x, f.z - Z.z), Math.abs(f.y - Z.y) * 0.5) < Z.r * 0.13 && Z.s.dot(s) > 0.999988) return; this.zona = { x: f.x, y: f.y, z: f.z, k: k * 1.12, r: k * 1.12 * 1.42, s: s.clone(), n: (Z?.n || 0) + 1 }; this.nueva = true; const c = this.cs, q = k * 1.12; c.left = c.bottom = -q; c.right = c.top = q; c.updateProjectionMatrix();
    c.up.set(0, 1, 0); c.position.copy(f).addScaledVector(s, 200); c.lookAt(f); c.updateMatrixWorld(); const p = 2 * q / this.sombra.width, o = this.v[2].set(0, 0, 0).applyMatrix4(c.matrixWorldInverse); /* cuadrada al punto del mapa, para que los bordes no tiemblen */
    c.translateX((o.x / p - Math.floor(o.x / p)) * p); c.translateY((o.y / p - Math.floor(o.y / p)) * p); c.updateMatrixWorld(); U.uMS.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); U.uPaso.value = p;
  }
  /* quién está quieto se sabe mirando: treinta cuadros sin moverse y pasa a la memoria; si arranca, la memoria se rehace */
  mira(o) {
    if (o.isMesh && o.layers.mask & 1) {
const e = o.matrixWorld.elements, v = o.isInstancedMesh && !o.userData.fijo ? o.instanceMatrix.version : 0, q = o.sombra_ ||= { m: new Float32Array(16).fill(NaN), v: -1, n: 0, en: 0, ya: 0 }, m = q.m; let igual = q.v === v; for (let i = 0; i < 16; i++) { const x = Math.fround(e[i]); if (m[i] !== x) { m[i] = x; igual = false; } }
      if (igual) q.n++; else { if (q.en === this.vez) this.nueva = true; q.n = q.ya ? 0 : 31; q.ya = 1; } q.v = v; if (q.en === this.vez) this.vistas++; else if (q.n > 30) this.listas++; this.gente.push(o);
    }
    for (const h of o.children) if (h.visible) this.mira(h);
  }
  sombrea(esc) {
    const R = this.r, c = this.cs, G = this.gente ||= []; G.length = 0; this.vistas = this.listas = 0; this.vez ||= 1; this.mira(esc); this.edad = (this.edad || 0) + 1; if (this.edad > 40 && (this.listas || this.vistas < this.fijas)) this.nueva = true; if (!this.fijas && !this.edadCero) this.nueva = this.edadCero = true; if (this.guarda === false) this.nueva = true;
    if (this.nueva) { this.vez++; this.edad = 0; this.fijas = 0; } let mov = 0; for (const o of G) { const q = o.sombra_; if (this.nueva && q.n > 30) { q.en = this.vez; this.fijas++; } if (q.en === this.vez) { o.layers.enable(3); o.layers.disable(4); } else { o.layers.enable(4); o.layers.disable(3); mov++; } }
    if (!this.nueva && !mov && !this.habia) return; this.habia = mov; esc.overrideMaterial = this.mSombra; if (this.nueva) { c.layers.set(3); R.setRenderTarget(this.quieta); R.render(esc, c); }
    R.setRenderTarget(this.sombra); const g = R.getContext(), S = this.sombra.width, fb = t => R.properties.get(t).__webglFramebuffer; g.bindFramebuffer(g.READ_FRAMEBUFFER, fb(this.quieta)); g.blitFramebuffer(0, 0, S, S, 0, 0, S, S, g.DEPTH_BUFFER_BIT, g.NEAREST); g.bindFramebuffer(g.READ_FRAMEBUFFER, fb(this.sombra));
    if (mov) { const a = R.autoClear; R.autoClear = false; c.layers.set(4); R.render(esc, c); R.autoClear = a; } esc.overrideMaterial = null;
  }
  /* reflejo planar: la escena otra vez, vista desde debajo del plano */
  refleja(esc, cam, y, quien) {
    const U = this.U, c = this.ce, [p, d, u, t] = this.v; p.setFromMatrixPosition(cam.matrixWorld); if (p.y < y + 0.05) { U.uEspQ.value = 0; return; } cam.getWorldDirection(d); t.copy(p).add(d); u.set(0, 1, 0).applyQuaternion(cam.quaternion); p.y = 2 * y - p.y; t.y = 2 * y - t.y; u.y = -u.y; c.position.copy(p); c.up.copy(u).negate().negate(); c.lookAt(t); c.projectionMatrix.copy(cam.projectionMatrix); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
    U.uME.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    /* recorte oblicuo: nada de lo que está bajo el plano se mete en el reflejo */
    const P = this.pl ||= new T.Plane(), v = this.v4 ||= new T.Vector4(), q = this.q4 ||= new T.Vector4(); P.setFromNormalAndCoplanarPoint(this.v[4].set(0, 1, 0), this.v[5].set(0, y - 0.05, 0)).applyMatrix4(c.matrixWorldInverse); v.set(P.normal.x, P.normal.y, P.normal.z, P.constant); const e = c.projectionMatrix.elements; q.set((Math.sign(v.x) + e[8]) / e[0], (Math.sign(v.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); v.multiplyScalar(2 / v.dot(q)); e[2] = v.x; e[6] = v.y; e[10] = v.z + 1; e[14] = v.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    U.uEspejo.value = this.vacia; U.uEspQ.value = 0; this.r.setRenderTarget(this.espejo); this.r.render(esc, c); U.uEspejo.value = this.espejo.texture; U.uEspQ.value = quien; U.uEspY.value = y;
  }
  /* aire y resplandor, después de dibujar la escena */
  despues(rt, cam, niebla) {
    const u = this.mAire.uniforms; u.uCam.value.setFromMatrixPosition(cam.matrixWorld); u.uR.value.set(this.W, this.H); u.uCerca.value = cam.near; u.uLejosC.value = cam.far; u.uNiebla.value = niebla; this.hoja(this.mAire, this.aire); const B = this.brillos, pon = (m, a, b, um, k) => { m.uniforms.tI.value = a.texture; m.uniforms.uP.value.set(k / a.width, k / a.height); m.uniforms.uUmbral.value = um; this.hoja(m, b); };
    pon(this.baja, rt, B[0], this.flota ? 1.02 : 0.97, 1); pon(this.baja, B[0], B[1], 0, 1); pon(this.baja, B[1], B[2], 0, 1); const a = this.r.autoClear; this.r.autoClear = false; pon(this.sube, B[2], B[1], 0, 1); pon(this.sube, B[1], B[0], 0, 1); this.r.autoClear = a;
  }
}

/* ── el día: de una paleta de día y otra de noche sale la de cualquier hora ── */
const rgb = h => typeof h === 'number' ? [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255] : h, mx = (a, b, t) => { a = rgb(a); b = rgb(b); return a.map((v, i) => mez(v, b[i], t)); }, por = (a, k) => rgb(a).map(v => v * k);
const CLARO = { nuevayork: { a: 0x5c9ccc, b: 0xf6dcb0, bruma: 0xe2cfba, sombra: 0x4a4a80 }, neon: { a: 0x5a7fd0, b: 0xf2c0e0, bruma: 0xd8b8dc, sombra: 0x4a3f8a }, sanjuan_noche: { a: 0x2aa7c4, b: 0xffe2b0, bruma: 0xf7d3a4, sombra: 0x6b4a8a } };
const OSCURO = { sanjuan: { a: 0x15163d, b: 0xc0456b, bruma: 0x5a2f66, sombra: 0x1a1440 } };
export function momento(id, amb, h) {
  const esNoche = amb.noche > 0.6, h0 = esNoche ? 22 : 10, D = esNoche ? { ...CLARO[id] || { a: 0x6aa8d8, b: 0xf6e0c0, bruma: 0xe0d4c8, sombra: 0x4a4a80 }, noche: 0 } : amb, N = esNoche ? amb : { ...(OSCURO[id] || { a: mx(por(amb.a, 0.2), 0x12143a, 0.6), b: mx(por(amb.b, 0.35), 0x7a3f6a, 0.5), bruma: mx(por(amb.bruma, 0.3), 0x3a2f5a, 0.6), sombra: mx(por(amb.sombra, 0.35), 0x141438, 0.5) }), noche: 1 };
  const e = Math.sin((h - 6) / 12 * Math.PI), n = lim((0.1 - e) / 0.24, 0, 1), o = Math.exp(-(((e - 0.06) / 0.2) ** 2)), M = k => mx(D[k], N[k], n); const l = Math.hypot(...amb.sol), s = amb.sol.map(v => v / l), e0 = Math.abs(Math.sin((h0 - 6) / 12 * Math.PI)); let az = Math.atan2(s[2], s[0]) + (h - h0) * 0.13; if (n > 0.5 !== esNoche) az += Math.PI; const y = lim(s[1] * Math.abs(e) / e0, 0.3, 0.97), k = Math.sqrt(1 - y * y), v = (1 - n) + n * 0.62;
  return { a: mx(M('a'), 0x5a4a9a, 0.35 * o), b: mx(M('b'), 0xff8a4a, 0.6 * o), bruma: mx(M('bruma'), 0xf09a70, 0.4 * o * (1 - n * 0.6)), sombra: mx(M('sombra'), 0x5a2f7a, 0.4 * o), noche: mez(D.noche, N.noche, n), sol: [Math.cos(az) * k, y, Math.sin(az) * k], luz: mx(mx(0xfff4dc, 0xffa45c, o), 0x93a8ff, n).map(q => q * v), fuerza: lim(Math.abs(e + 0.02) / 0.14, 0, 1), bano: esNoche ? mx([1.55, 1.5, 1.4], [1, 1, 1], n) : mx([1, 1, 1], [0.56, 0.55, 0.74], n), ocaso: o };
}
/* etalonaje de cada lugar: [saturación, contraste, tinte de sombras, tinte de luces] */
export const TONO = { sanjuan: [1.08, 1.03, [-0.012, 0, 0.03], [0.025, 0.012, -0.02]], sanjuan_noche: [1.1, 1.05, [-0.01, 0, 0.035], [0.03, 0, 0.005]], nuevayork: [1, 1.08, [-0.01, 0.005, 0.03], [0.035, 0.015, -0.025]], medellin: [1.05, 1.02, [-0.01, 0.012, 0.012], [0.015, 0.015, -0.01]], barcelona: [1.06, 1.04, [0, 0, 0.03], [0.03, 0.012, -0.02]], ovalo: [1.02, 1.06, [-0.005, 0, 0.02], [0.02, 0.012, -0.015]], costa: [1.06, 1.03, [0, 0, 0.03], [0.03, 0.005, -0.01]], bosque: [1.02, 1.03, [-0.012, 0.01, 0.008], [0.02, 0.018, -0.012]], neon: [1.16, 1.08, [0.005, -0.005, 0.045], [0.01, 0, 0.02]], nieve: [0.96, 1.03, [-0.005, 0.004, 0.03], [0.01, 0.008, 0]], desierto: [1.05, 1.05, [0, 0, 0.02], [0.03, 0.014, -0.02]], lluvia: [0.86, 1.05, [-0.01, 0.005, 0.025], [-0.008, 0.004, 0.012]] };
