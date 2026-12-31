/* Punto de Fuga · mundo/arte.js — cómo se ve el mundo. Todo pasa por un solo material (bandas de luz y trama de cómic) y por una
   hoja final que entinta los bordes y cambia el estilo entero: cómic, píxel, pizarra, tinta y plano. */
import * as T from '../motor/three.module.min.js';
import { hex } from '../nucleo/util.js';
import { GENTE_GLSL, GESTO } from './movimiento.js';
import { RUIDO, CIELO, Luces, crearMotas, momento, TONO } from './luz.js';
T.ColorManagement.enabled = false;

export const ESTILOS = ['comic', 'pixel', 'pizarra', 'tinta', 'plano', 'real'];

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
  nieve: { pelado: 1, a: 0x7fb0d8, b: 0xeaf2f8, bruma: 0xdfe9f2, suelo: 0xeef3f8, suelo2: 0xcfdbe8, via: 0x6a7078, linea: 0xf4c534, sol: [-0.6, 0.5, 0.3], sombra: 0x5a74a8, noche: 0, casas: [0xb5443a, 0x8a5a3a, 0xd8c8a8], alto: [6, 10] },
  desierto: { pelado: 1, a: 0x3f86c4, b: 0xffe0b0, bruma: 0xf2cf9c, suelo: 0xd9a868, suelo2: 0xc08a50, via: 0x5a5254, linea: 0xfff6e0, sol: [0.5, 0.7, -0.4], sombra: 0x6a4a78, noche: 0, casas: [0xe8d0a8, 0xd9b088, 0xc99070], alto: [5, 9] },
  lluvia: { a: 0x4a5a6c, b: 0xb8c0c0, bruma: 0x98a4a8, suelo: 0x5f7a5c, suelo2: 0x46604e, via: 0x3b3f48, linea: 0xf0f4f4, sol: [0.2, 0.9, 0.1], sombra: 0x2c3850, noche: 0.35, casas: [0x8c9098, 0xa06a5a, 0x6f7f8a], alto: [6, 12] },
};

export const U = {
  uSol: { value: new T.Vector3(0.5, 0.8, 0.3).normalize() }, uSombra: { value: new T.Color(0x6b4a8a) }, uBruma: { value: new T.Color(0xffffff) },
  uLejos: { value: 420 }, uNoche: { value: 0 }, uFoco: { value: new T.Vector3() }, uRumbo: { value: new T.Vector2(0, 1) }, uTiempo: { value: 0 }, uTrama: { value: 1 }, uReal: { value: 0 },
  uA: { value: new T.Color() }, uB: { value: new T.Color() }, uLuzC: { value: new T.Color(1, 0.95, 0.85) }, uBano: { value: new T.Color(1, 1, 1) }, uFuerza: { value: 1 }, uHoriz: { value: 0 }, uMojado: { value: 0 }, uHDR: { value: 0 },
  uFarol: { value: null }, uFarolR: { value: new T.Vector4(0, 0, 0, 0) }, uFarolY: { value: new T.Vector2() }, uPBR: { value: null }, uEnv: { value: null }, uNubes: { value: null }, uMapaS: { value: null }, uMS: { value: new T.Matrix4() }, uPaso: { value: 0.06 }, uEspejo: { value: null }, uME: { value: new T.Matrix4() }, uEspQ: { value: 0 }, uEspY: { value: 0 },
};
const VERT = `
attribute vec3 color; attribute float tipo; uniform float uTiempo; varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vT; varying float vD; varying vec3 vO;
void main(){ vec3 q=position; float t=tipo>8.5?tipo-9.:tipo; vec4 p=vec4(q,1.); vec3 n=normal; vC=color; vT=tipo; vO=position;
#ifdef GENTE
${GENTE_GLSL}
#endif
#ifdef USE_INSTANCING
#ifndef GENTE
 if(t>7.5&&t<8.5){ float f=instanceMatrix[3].x*.31+instanceMatrix[3].z*.27; p.xz+=vec2(sin(uTiempo*1.7+f),cos(uTiempo*1.3+f))*q.y*q.y*.0045+vec2(sin(uTiempo*5.1+f+q.x*2.),0.)*.02; }
#endif
 p=instanceMatrix*p; mat3 im=mat3(instanceMatrix); vec3 e=vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])); n=im*(n/e);
#endif
#ifdef USE_INSTANCING_COLOR
#ifdef GENTE
 if(min(color.r,color.b)>.97) vC=instanceColor;
#else
 if(tipo<9.) vC*=instanceColor;
#endif
#endif
 vec4 w=modelMatrix*p; vW=w.xyz; vN=normalize(mat3(modelMatrix)*n); vec4 v=viewMatrix*w; vD=-v.z; gl_Position=projectionMatrix*v; }`;
/* tipo: 0 normal · 1 fachada con ventanas · 2 luz propia · 3 suelo · 4 vía · 5 agua · 6 pintura de carro · 7 vidrio · 8 hojas, piel y tela
   (dejan pasar luz) · 9 a 17: lo mismo, sin teñirse por instancia · 18 sombra de contacto */
const FRAG = `
precision highp float; varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vT; varying float vD; varying vec3 vO;
uniform vec3 uSol,uSombra,uBruma,uFoco,uLuzC,uBano; uniform vec2 uRumbo; uniform float uReal,uLejos,uNoche,uTiempo,uTrama,uFuerza,uMojado,uHDR,uEspQ,uEspY,uPaso; uniform vec3 uTinte; uniform highp sampler2DArray uPBR; uniform sampler2D uEnv,uEspejo,uFarol; uniform vec4 uFarolR; uniform vec2 uFarolY; uniform mat4 uMS,uME;
#if NIVEL>0
uniform highp sampler2DShadow uMapaS;
#endif
${RUIDO}
/* tres tonos y no un degradado: el reflejo también se parte en escalones */
vec3 escal(vec3 c,float p){ if(uReal>.5) return c; float l=max(max(c.r,c.g),max(c.b,.001)); return c*(floor(l*5.+p)/5.+.06)/l; }
float sombraSol(vec3 n){
#if NIVEL>0
 vec3 p=vW+n*(uPaso*1.6+.03)+uSol*.04; vec3 s=(uMS*vec4(p,1.)).xyz; vec2 b=min(s.xy,1.-s.xy); float m=min(b.x,b.y); if(m<.004||s.z>1.) return 1.; float r=(NIVEL>1?1.7:1.2)/float(textureSize(uMapaS,0).x); float a=texture(uMapaS,vec3(s.xy,s.z-.0012))*2.; for(int i=0;i<TOMAS;i++){ float g=float(i)*2.39996; a+=texture(uMapaS,vec3(s.xy+vec2(cos(g),sin(g))*r*sqrt(float(i)+.6),s.z-.0012)); } return mix(1.,a/float(TOMAS+2),smoothstep(.004,.06,m));
#else
 return 1.;
#endif
}
/* cáusticas: donde se cruzan dos olas */
/* luz difusa del cielo. En el cenit el rumbo no existe y una nada de relieve lo hacía saltar de un lado a otro: el piso en sombra salía manchado como agua */
vec3 cieloD(vec3 v,float l){ v=normalize(v); float k=smoothstep(.86,.97,v.y); vec3 c=k<1.?textureLod(uEnv,aPano(v),l).rgb:vec3(0.); if(k>0.) c=mix(c,.5*(textureLod(uEnv,aPano(vec3(.3,.954,.001)),l).rgb+textureLod(uEnv,aPano(vec3(-.3,.954,.001)),l).rgb),k); return c; }
float causticas(vec2 p){ float a=texture(uPBR,vec3(p*.13+uTiempo*.021,4.)).a,b=texture(uPBR,vec3(p*.17-uTiempo*.017+.4,4.)).a; return smoothstep(.055,.012,abs(a-b)); }
void main(){ vec3 c=vC*uTinte; vec3 n=normalize(vN);
#ifdef DOUBLE_SIDED
 if(!gl_FrontFacing) n=-n;
#endif
 float t=vT>8.5?vT-9.:vT; float id=0.15+0.5*fract(dot(floor(n*(t>5.5&&t<7.5?.8:2.2)+.5),vec3(.31,.47,.73))+dot(vC,vec3(.4,.7,.2))); float brilla=0.; bool marca=vT>8.5&&t<.5; bool suelo=t>2.5&&t<3.5,via=t>3.5&&t<4.5,agua=t>4.5&&t<5.5,pintura=t>5.5&&t<6.5,vidrio=t>6.5&&t<7.5,viva=t>7.5&&t<8.5;
 float cerca=1.-smoothstep(uLejos*.25,uLejos*.7,vD); vec3 V=normalize(cameraPosition-vW);
 vec2 s=gl_FragCoord.xy; float a=.6; mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a)); vec2 g=fract(R*s/6.)-.5; float lp=length(g); float punto=mix(smoothstep(.36,.28,lp),.5,uReal);
 if(t>8.5){ if(NIVEL>0&&uTrama>.5&&lp>.47-.12*uNoche) discard; if(uReal>.5){ gl_FragColor=vec4(vec3(.01,.01,.015),smoothstep(0.,.55,vC.r)*(NIVEL>0?.62:.8)); return; } gl_FragColor=vec4(mix(uSombra*.42,vec3(.02,.01,.06),.35+.5*uNoche),1.); return; } /* sombra de contacto */
 /* textura: normal, rugosidad y relieve */
 bool arriba=abs(n.y)>.6; vec3 tx=arriba?vec3(1.,0.,0.):normalize(vec3(-n.z,0.,n.x)+1e-5),ty=arriba?vec3(0.,0.,1.):vec3(0.,1.,0.); vec2 q=arriba?vW.xz:vec2(dot(vW.xz,vec2(-n.z,n.x)),vW.y); float capa=3.,esc=.22,fz=.5; if(suelo){ capa=1.; esc=.16; fz=.75; } else if(via||marca){ capa=0.; esc=uReal>.5?1.1:.21; fz=uReal>.5?.12*(1.-smoothstep(6.,30.,vD)):.55; } else if(agua){ capa=4.; esc=.045; fz=.5; } else if(viva){ capa=5.; esc=.35; fz=.8; q=vO.xz+vO.y*vec2(.71,.62); } else if(pintura||vidrio) fz=0.; else if(uReal>.5&&t<1.5) fz=.2; if(t<1.5&&!marca&&fz>.0&&vC.r>vC.b*1.55&&vC.r<.86) { capa=2.; esc=.36; }
 vec4 d=texture(uPBR,vec3(q*esc+(agua?vec2(uTiempo*.017,uTiempo*.011):vec2(0.)),capa)); if(agua) d=mix(d,texture(uPBR,vec3(q*esc*1.7-uTiempo*.013,capa)),.5);
 float dc=1.-smoothstep(18.,95.,vD); fz*=agua?1.-smoothstep(60.,300.,vD):dc; vec3 nd=normalize(n+(tx*(d.x*2.-1.)+ty*(d.y*2.-1.))*fz); float rug=pintura?.2:vidrio?.06:d.z;
 if(!pintura&&!vidrio&&!agua) c*=1.+(mix(floor(d.w*3.99)/3.,d.w,uReal)-.55)*(via||marca?mix(.1,.03,uReal):suelo?.17:mix(.13,.05,uReal))*dc;
 if(uReal>.5&&pintura){ float g=dot(c,vec3(.3,.6,.1)); c=mix(vec3(g),c,.86)*.84; c*=1.+(h2(floor(vO.xy*420.)+floor(vO.z*420.))-.5)*.16*(1.-smoothstep(3.,11.,vD)); }
 if(uReal>.5&&!pintura&&!vidrio&&!(t>1.5&&t<2.5)){ float g=dot(c,vec3(.3,.6,.1)); c=mix(vec3(g),c,via?.12:marca?.75:t>.5&&t<1.5?.5:.62)*(via?1.12:.96); if(via) c*=.86+.22*vn(vW.xz*.7)*vn(vW.xz*vec2(.09,.13))+.05*vn(vW.xz*31.); }
 float luz=dot(n,uSol);
 if(t>.5&&t<1.5&&abs(n.y)<.5){ vec2 g=uReal>.5?vec2(2.5,3.1):vec2(3.4,3.1); vec2 k=floor(q/g),f=fract(q/g); float m=step(.24,f.x)*step(f.x,.76)*step(.26,f.y)*step(f.y,.8);
   if(vW.y<3.1){ m=step(.1,f.x)*step(f.x,.9)*step(.08,f.y)*step(f.y,.74); }
   float r=h2(k+floor(vC.xy*31.)); vec3 vid=mix(uSombra*.7+.08,mix(uBruma,vec3(1.),.3),step(.62,r)*.55); float pr=step(1.-uNoche*.55,r); vid=mix(vid,mix(vec3(1.,.82,.42),vec3(.6,.95,1.),step(.93,fract(r*7.))),pr); brilla=m*pr*uNoche; c=mix(c,vid,m*cerca); id=mix(id,.92,m*cerca*.8); if(m*cerca>.5&&brilla<.1){ vidrio=true; rug=.08; nd=normalize(n+vec3(r-.5,.0,fract(r*9.)-.5)*.05); }
   c*=1.-.12*step(.94,f.y)*cerca; if(uReal>.5&&vW.y>3.1){ float mx=step(.2,f.x)*step(f.x,.8); c*=1.+(.3*step(.2,f.y)*step(f.y,.26)*mx-.35*step(.12,f.y)*step(f.y,.2)*mx-.55*smoothstep(.66,.8,f.y)*m-.4*m*(step(f.x,.275)+step(.725,f.x)+step(abs(f.x-.5),.012)))*cerca; } }
 if(t>1.5&&t<2.5) brilla=1.;
 if(suelo){ float r=vn(vW.xz*.09)+.5*vn(vW.xz*.45); c*=.9+mix(.16*step(.8,r)-.1*step(r,.45),.14*(r-.7),uReal)*cerca; id=.2; }
 if(via){ { float r=vn(vW.xz*.7); c*=.96+mix(.08,.045,uReal)*mix(step(.62,r),smoothstep(.2,.95,r),uReal)*cerca; } id=.3; }
 if(agua){ float o=sin(vW.x*.18+uTiempo*.9+3.*vn(vW.xz*.05+uTiempo*.1))*sin(vW.z*.22-uTiempo*.6); c=mix(c,vec3(1.),step(.78,o)*.5); c*=1.-.14*step(o,-.35); id=.25; }
 /* sombra: la penumbra se imprime con puntos que crecen, no se difumina */
 float sol=sombraSol(n); float pen=1.-sol; pen=mix(pen,smoothstep(pen*.78+.05,pen*.78-.05,lp),uTrama*step(.02,pen)*step(pen,.98)*dc);
 float ln=mix(luz,dot(nd,uSol),viva?.5:.62); if(viva) ln=(ln+.4)/1.25; float som=1.-smoothstep(-.02,.06,ln-.12); float media=1.-smoothstep(.0,.05,ln-.5); som=max(som,pen*(.35+.65*uFuerza)); vec3 fria=uSombra*1.25+.12;
 vec3 rell=cieloD(nd+vec3(0.,.25,0.),5.); rell/=max(max(rell.r,max(rell.g,rell.b)),.05); vec3 osc=c*mix(fria*mix(vec3(1.),rell*1.12,.45),vec3(1.),.22); float suave_=t>2.5&&t<5.5?mix(.55,.8,pen):.92;
 float peso=som+(1.-som)*media*punto*.55*uTrama; vec3 col=mix(c*mix(vec3(1.03),uLuzC*1.06,.3*uFuerza),osc,clamp(peso,0.,1.)*(1.-brilla)*suave_); float claro=1.-som;
 if(uReal>.5){ /* luz continua: sol, cielo por arriba, rebote del suelo por abajo */
  float pozo=0.; if(uNoche>.2&&uFarolR.z>0.){ vec4 f=texture2D(uFarol,(vW.xz-uFarolR.xy)*uFarolR.zw); pozo=uNoche*(.2+1.1*f.r*exp(-max(0.,abs(vW.y-uFarolY.x-f.g*uFarolY.y)-3.)*.3)); } else if(uNoche>.2){ vec2 z=abs(fract(vW.xz/26.)-.5)*2.; pozo=uNoche*exp(-max(0.,vW.y-3.)*.22)*(.35+.65*exp(-dot(z,z)*2.2)); }
  float dif=clamp(viva?ln:dot(nd,uSol),0.,1.)*(1.-pen); vec3 ci=cieloD(nd+vec3(0.,.35,0.),6.); vec3 reb=mix(uBruma,uSombra,.5)*.34; vec3 am=mix(reb,ci,.5+.5*nd.y)*(.86+.1*uNoche)+uSombra*.12; if(uReal>.5) am=mix(vec3(dot(am,vec3(.3,.6,.1))),am,via||marca?.3:.6); col=c*(am+mix(vec3(1.),uLuzC,.55)*dif*(.86*uFuerza+.06)); col+=c*(vec3(1.,.7,.4)*pozo*(.55+.45*abs(n.y))+vec3(.1,.13,.2)*uNoche); col=mix(col,c,brilla); claro=smoothstep(0.,.35,dif); som=1.-claro; }
 /* dispersión subsuperficial: la luz atraviesa hojas, piel y tela cuando el sol está detrás */
 if(viva){ float tr=pow(max(dot(-V,uSol),0.),2.)*(1.-pen)*uFuerza; tr=mix(floor(tr*3.+punto*.6*uTrama+.25)/3.,tr*.7,uReal); col=mix(col,c*c*vec3(1.9,1.7,1.)+c*.42,clamp(tr,0.,1.)*.8*(1.-.6*uNoche)); }
 /* brillo del sol según la rugosidad, y reflejos del cielo panorámico */
 float fre=pow(1.-max(dot(nd,V),0.),4.); float bl=pow(max(dot(nd,normalize(uSol+V)),0.),mix(420.,14.,sqrt(rug)));
 float charco=0.; if(uMojado>.01&&(via||marca||suelo)&&n.y>.7){ charco=smoothstep(.5,.6,vn(vW.xz*.13+3.)*.7+vn(vW.xz*.5)*.3)*uMojado; float hum=uMojado*(suelo?.15:.45); rug=mix(rug,.05,max(charco,hum)); c*=1.-.22*uMojado; col*=1.-.25*max(charco,hum*.6); nd=normalize(mix(nd,n,charco)); }
 float esp=pintura||vidrio?.5+.5*fre:agua?.42+.58*fre:max(charco*.62,uMojado*.2*(via||marca?1.:0.))*(.45+.55*sqrt(fre)); if(t>.5&&t<1.5&&!vidrio) esp=0.; if(brilla>.5) esp=0.;
 if(esp>.01){ vec3 r=reflect(-V,nd); if(!agua&&!pintura) r.y=abs(r.y); vec3 e=textureLod(uEnv,aPano(r),rug*5.+.6).rgb; if(vidrio) e=mix(e,vec3(dot(e,vec3(.3,.6,.1))),.45*uReal); if(pintura) e*=.35+.65*smoothstep(-.25,.15,r.y);
  if(uEspQ>.5&&(agua==(uEspQ>4.5))&&(agua||via||marca||suelo)&&abs(vW.y-uEspY)<1.2){ vec4 m=uME*vec4(vW.x,uEspY,vW.z,1.); vec2 u=m.xy/m.w+(d.xy-.5)*(agua?.06:.035*(1.-charco*.8)); vec3 z=texture2D(uEspejo,clamp(u,.002,.998)).rgb; e=mix(e,z,1.-smoothstep(.5,1.2,abs(vW.y-uEspY))); }
  float k=pintura?mix(.1+.55*fre,.07+.6*fre,uReal):vidrio?mix(.34,.2,uReal)+.5*fre:esp; col=mix(col,escal(min(e,vec3(3.)),.5+punto*.5*uTrama),clamp(k,0.,.92)*(pintura?cerca:1.)); }
 if(!marca||uMojado>.1) col+=uLuzC*mix(step(.5,bl),bl*1.5,uReal)*(1.-pen)*(1.-som)*uFuerza*(1.-rug)*(pintura||vidrio?.85:agua?1.1:.2+charco)*(1.+uHDR*.5)*(1.-brilla);
 /* cáusticas en el agua, en la orilla y en los charcos */
 if(agua||(uMojado>.3&&charco>.3)||(suelo&&uEspQ>4.5&&vW.y<uEspY+1.6)){ float k=causticas(vW.xz*(agua?1.:2.4))*(1.-smoothstep(25.,130.,vD))*claro*uFuerza; col+=uLuzC*k*(agua?.3:.16*(1.-uReal)); }
 /* luz de borde (fresnel): recorta lo que está de pie contra el fondo */
 if(!suelo&&!via&&!agua&&!marca&&brilla<.5){ float b=mix(step(.62,pow(1.-max(dot(n,V),0.),1.6)),pow(1.-max(dot(n,V),0.),4.)*.6,uReal)*smoothstep(-.35,.25,dot(n,uSol)+.25)*(1.-smoothstep(30.,110.,vD)); col=mix(col,col+mix(uLuzC,rell,.4)*.3,b*(viva||pintura?1.:.55)); }
 vec3 pf=vW-uFoco; float fr=dot(pf.xz,uRumbo), la=abs(dot(pf.xz,vec2(-uRumbo.y,uRumbo.x))); float faro=uNoche*smoothstep(46.,4.,fr)*smoothstep(.5,7.,fr+punto*2.5)*smoothstep(fr*.36+1.6,fr*.3+.8,la)*step(pf.y,5.);
 col*=mix(uBano,vec3(1.),brilla); col=mix(col*(1.-(via||suelo?-.25:.2)*uNoche*(1.-brilla)),c*vec3(2.1,1.9,1.35)*(.8+.4*max(dot(nd,normalize(vec3(-uRumbo.x,.6,-uRumbo.y))),0.))+.06,faro*.75*(1.-brilla)); if(brilla>0.) col=mix(col,c*(1.1+uHDR*(t>1.5?.25+1.1*uNoche:.75)),brilla);
 /* dispersión atmosférica: la bruma se calienta hacia el sol, se enfría al otro lado y se asienta en lo bajo */
 float mie=pow(max(dot(-V,uSol),0.),5.); vec3 bru=mix(uBruma,uBruma*.72+uLuzC*.34,mie*.8*uFuerza); bru=mix(bru,mix(bru,uA_,.16),1.-mie); float br=smoothstep(uLejos*.3,uLejos,vD+max(0.,uFoco.y-vW.y)*4.); br=mix(floor(br*7.+punto*.8*uTrama)/7.,br,uReal); col=mix(col,bru,clamp(br,0.,1.));
 gl_FragColor=vec4(col,mix(id,.05,step(.72,br))); }`.replace('uA_', 'uA').replace('uBano; uniform vec2', 'uBano,uA; uniform vec2');
export const nivelDe = () => Math.max(0, NIVEL);
const TODOS = []; let NIVEL = 0; const REALISTA = { cielo: new T.Color(0.2, 0.42, 0.72), bajo: new T.Color(0.74, 0.8, 0.86), frio: new T.Color(0.2, 0.24, 0.34), alta: new T.Color(0.012, 0.02, 0.045), ciudad: new T.Color(0.13, 0.1, 0.095), luna: new T.Color(0.5, 0.58, 0.72) };
export function material(mas = {}) {
  const m = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...U, uTinte: { value: new T.Color(1, 1, 1) } }, side: mas.doble ? T.DoubleSide : T.FrontSide });
  if (mas.sombra) { m.transparent = true; m.depthWrite = false; m.blending = T.CustomBlending; m.blendSrc = T.SrcAlphaFactor; m.blendDst = T.OneMinusSrcAlphaFactor; m.blendSrcAlpha = T.ZeroFactor; m.blendDstAlpha = T.OneFactor; }
  if (mas.desfase) { m.polygonOffset = true; m.polygonOffsetFactor = mas.desfase; m.polygonOffsetUnits = mas.desfase * 2; }
  m.defines = { NIVEL, TOMAS: 4, ...(mas.gente ? { GENTE: 1 } : {}) }; TODOS.push(m); if (mas.tinte) m.uniforms.uTinte.value.setHex(mas.tinte); return m;
}
/* capas: 0 el mundo (da sombra y se refleja) · 1 calcos y partículas · 2 el cielo */
export const MAT = { todo: material(), gente: material({ gente: true }), doble: material({ doble: true }), calco: material({ desfase: -2, doble: true }), calco2: material({ desfase: -4, doble: true }), sombra: material({ desfase: -3, doble: true, sombra: true }) };

const CALCOS = [MAT.calco, MAT.calco2, MAT.sombra];

/* de triángulos sueltos a vértices compartidos: el dibujo es el mismo, la tarjeta calcula menos esquinas y guarda 28 bytes por cada una en vez de 40 */
function compacta({ p, n, c, t }) {
  const N = t.length, g = new T.BufferGeometry(), P = new Float32Array(N * 3), B = new Uint32Array(P.buffer), Q = new Int16Array(N * 4), C = new Uint8Array(N * 4), D = new Uint32Array(C.buffer), K = new Float32Array(N), I = new Uint32Array(N); let vivo = false; for (let i = 0; i < c.length; i++) if (c[i] > 1) { vivo = true; break; }
  let tam = 16; while (tam < N * 2) tam *= 2; const H = new Int32Array(tam).fill(-1), q = v => Math.round(Math.max(-1, Math.min(1, v)) * 32767); let m = 0;
  for (let i = 0; i < N; i++) {
    const a = i * 3, x = m * 3, y = m * 4; P[x] = p[a] + 0; P[x + 1] = p[a + 1] + 0; P[x + 2] = p[a + 2] + 0; Q[y] = q(n[a]); Q[y + 1] = q(n[a + 1]); Q[y + 2] = q(n[a + 2]); C[y] = c[a] * 255 + 0.5; C[y + 1] = c[a + 1] * 255 + 0.5; C[y + 2] = c[a + 2] * 255 + 0.5; K[m] = t[i];
    let h = Math.imul(B[x], 73856093) ^ Math.imul(B[x + 1], 19349663) ^ Math.imul(B[x + 2], 83492791) ^ Math.imul(Q[y] * 31 + Q[y + 1] * 17 + Q[y + 2], 40503) ^ D[m]; h = (Math.imul(h ^ h >>> 15, 0x2c1b3c6d) >>> 7) & tam - 1; let k;
    while ((k = H[h]) >= 0) { const u = k * 3, w = k * 4; if (!vivo && B[u] === B[x] && B[u + 1] === B[x + 1] && B[u + 2] === B[x + 2] && Q[w] === Q[y] && Q[w + 1] === Q[y + 1] && Q[w + 2] === Q[y + 2] && D[k] === D[m] && K[k] === K[m]) break; h = h + 1 & tam - 1; }
    if (k >= 0) I[i] = k; else { H[h] = m; I[i] = m++; }
  }
  g.setAttribute('position', new T.BufferAttribute(P.slice(0, m * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(Q.slice(0, m * 4), 4, true)); g.setAttribute('color', vivo ? new T.BufferAttribute(new Float32Array(c), 3) : new T.BufferAttribute(C.slice(0, m * 4), 4, true)); g.setAttribute('tipo', new T.BufferAttribute(K.slice(0, m), 1)); g.setIndex(new T.BufferAttribute(m > 65535 ? I : new Uint16Array(I), 1)); g.computeBoundingSphere(); return g;
}
/* ── geometría por acumulación: cajas, prismas y tiras, con color y tipo por vértice ── */
export class Forma {
  constructor() { this.p = []; this.n = []; this.c = []; this.t = []; }
  tri(a, b, c, col, tipo = 0) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const k = typeof col === 'number' ? hex(col) : col; for (const q of [a, b, c]) { this.p.push(q[0], q[1], q[2]); this.n.push(x, y, z); this.c.push(k[0], k[1], k[2]); this.t.push(tipo); } return this;
  }
  /* un paño con la normal de cada esquina: para superficies redondas */
  pano(a, b, c, d, col, tipo, N) { const k = typeof col === 'number' ? hex(col) : col; /* la cara mira hacia donde apunta su normal: si no, el dibujo a dos caras la voltea y la luz entra por dentro */
    const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [d[0] - b[0], d[1] - b[1], d[2] - b[2]], m = [0, 1, 2].map(j => N[0][j] + N[1][j] + N[2][j] + N[3][j]), rev = (u[1] * v[2] - u[2] * v[1]) * m[0] + (u[2] * v[0] - u[0] * v[2]) * m[1] + (u[0] * v[1] - u[1] * v[0]) * m[2] < 0;
    for (const i of rev ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { const q = [a, b, c, d][i], n = N[i]; this.p.push(q[0], q[1], q[2]); this.n.push(n[0], n[1], n[2]); this.c.push(k[0], k[1], k[2]); this.t.push(tipo); } return this; }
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
  bola(x, y, z, r, col, ach = 1, tipo = 0, N = 14, M = 9) { const D = (i, j) => { const a = i / N * 6.28319, b = j / M * Math.PI - Math.PI / 2; return [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; }, P = n => [x + n[0] * r, y + n[1] * r * ach, z + n[2] * r]; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const Q = [D(i + 1, j), D(i, j), D(i, j + 1), D(i + 1, j + 1)]; this.pano(...Q.map(P), col, tipo, Q); } return this; }
  geo() { return compacta(this); }
  malla(m = MAT.todo) { const q = new T.Mesh(this.geo(), m); if (CALCOS.includes(m)) q.layers.set(1); return q; }
}
/* lo repetido y quieto: cada vez que la cámara avanza seis metros o gira ocho grados se dejan solo las copias que se ven o que dan sombra */
export function plantadas(geo, lista, m = MAT.todo) {
  const I = instancias(geo, lista, m), M = I.instanceMatrix.array.slice(), C = I.instanceColor.array.slice(), n = lista.length; if (!n) return I; geo.boundingSphere || geo.computeBoundingSphere(); const b = geo.boundingSphere, rad = b.center.length() + b.radius, E = lista.map(q => rad * Math.max(q.sx ?? q.s ?? 1, q.sy ?? q.s ?? 1, q.sz ?? q.s ?? 1)); I.userData.fijo = true;
  I.userData.reparte = (o, nivel, ve) => { let k = 0; for (let i = 0; i < n; i++) { if (!ve(M[i * 16 + 12] + o[12], M[i * 16 + 13] + o[13], M[i * 16 + 14] + o[14], E[i])) continue; copia(I, k++, M, C, i); } sube(I, k); };
  I.userData.reparte.de = I; REPARTOS.add(I.userData.reparte); return I;
}
const copia = (I, k, M, C, i) => { const a = I.instanceMatrix.array, c = I.instanceColor.array; for (let j = 0; j < 16; j++) a[k * 16 + j] = M[i * 16 + j]; for (let j = 0; j < 3; j++) c[k * 3 + j] = C[i * 3 + j]; };
const sube = (I, k) => { I.count = k; for (const [b, t] of [[I.instanceMatrix, 16], [I.instanceColor, 3]]) { b.clearUpdateRanges(); if (k) { b.addUpdateRange(0, k * t); b.needsUpdate = true; } } };
export function instancias(geo, lista, m = MAT.todo) {
  const I = new T.InstancedMesh(geo, m, Math.max(1, lista.length)), o = new T.Object3D(), c = new T.Color(); I.count = lista.length;
  lista.forEach((q, i) => { o.position.set(q.x, q.y || 0, q.z); o.rotation.set(0, q.g || 0, 0); o.scale.set(q.sx ?? q.s ?? 1, q.sy ?? q.s ?? 1, q.sz ?? q.s ?? 1); o.updateMatrix(); I.setMatrixAt(i, o.matrix); const k = hex(q.c ?? 0xffffff); I.setColorAt(i, c.setRGB(k[0], k[1], k[2])); });
  I.frustumCulled = false; if (CALCOS.includes(m)) I.layers.set(1); return I;
}
/* el mismo árbol en dos mallas: completo cerca y sencillo lejos. Se vuelve a repartir cada seis metros, nunca en cada cuadro */
export const SE_VE = { f: () => true }; /* ¿se ve o da sombra?: lo pregunta lo que se mueve antes de pedir dibujo */
const REPARTOS = new Set(), LEJOS = [30, 48, 75];
export function instanciasDos(cerca, lejos, lista, m) {
  const A = instancias(cerca, lista, m), B = instancias(lejos, lista, m), M = A.instanceMatrix.array.slice(), C = A.instanceColor.array.slice(), rad = Math.max(...[cerca, lejos].map(g => (g.boundingSphere || g.computeBoundingSphere(), g.boundingSphere.center.length() + g.boundingSphere.radius))), E = lista.map(q => rad * Math.max(q.sx ?? q.s ?? 1, q.sy ?? q.s ?? 1, q.sz ?? q.s ?? 1)), S = new Uint8Array(lista.length); A.userData.fijo = B.userData.fijo = true;
  A.userData.reparte = (o, nivel, ve, ex, ez) => {
    const d = LEJOS[nivel] ** 2; let a = 0, b = 0;
    for (let i = 0; i < lista.length; i++) { const x = M[i * 16 + 12] + o[12], z = M[i * 16 + 14] + o[14]; if (!ve(x, M[i * 16 + 13] + o[13], z, E[i])) continue; /* para volver al sencillo hay que alejarse un doce por ciento más: así no parpadea en el borde */ if ((S[i] = (x - ex) ** 2 + (z - ez) ** 2 < d * (S[i] ? 1.25 : 1) ? 1 : 0)) copia(A, a++, M, C, i); else copia(B, b++, M, C, i); }
    sube(A, a); sube(B, b); A.visible = a > 0; B.visible = b > 0;
  };
  A.userData.reparte.de = A; REPARTOS.add(A.userData.reparte); return [A, B];
}

/* ── el cielo ── */
function cielo() {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { ...U },
    vertexShader: 'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position.z=gl_Position.w*.9999; }',
    fragmentShader: `precision highp float; varying vec3 v; uniform float uReal,uTiempo,uTrama,uHDR,uFuerza; uniform sampler2D uNubes; ${RUIDO}
    ${CIELO}
    void main(){ vec3 d=normalize(v); float y=clamp(d.y*1.7,0.,1.); vec2 g=fract(mat2(.825,-.565,.565,.825)*gl_FragCoord.xy/7.)-.5; float r=length(g); float p=smoothstep(.5,.1,r)*uTrama; float k=mix(floor(y*6.+p)/6.,y,uReal); vec3 c=cieloBase(d,k);
    float s=dot(d,uSol); vec3 disco=mix(vec3(1.,.95,.8),vec3(.95,.97,1.),uNoche)*(1.+uHDR*1.6*(1.-.5*uNoche)*uFuerza); c=mix(c,disco,mix(step(.985,s),smoothstep(.9975,.9988,s),uReal)*uFuerza); c+=uLuzC*uReal*(pow(max(s,0.),220.)*.5+pow(max(s,0.),24.)*.12)*uFuerza; c=mix(c,mix(uB,vec3(1.),.5),step(.965,s)*step(s,.985)*step(.0,sin(s*2400.))*.6*uFuerza*(1.-uReal));
    if(uNoche>.4&&d.y>.02){ vec2 q=d.xz/(d.y+.3)*90.; float e=step(.9972,h2(floor(q)))*step(length(fract(q)-.5),.42); c+=e*(.7+.5*sin(uTiempo*3.+h2(floor(q)+3.)*40.))*smoothstep(.4,.8,uNoche)*(1.+uHDR*.6); }
    /* la nube se calculó por dentro; el borde y sus tres tonos se cortan aquí, nítidos */
    vec4 n=texture2D(uNubes,aPano(d)); float m=mix(smoothstep(.36,.42,n.r),smoothstep(.12,.78,n.r)*.94,uReal); if(m>0.){ float l=mix(floor(n.g*3.2+p*.9)/3.,n.g*1.05,uReal); vec3 cl=mix(vec3(1.),uLuzC,.3)*1.02; vec3 so=mix(mix(uB,uA,.4),uSombra,.18); vec3 nu=mix(so,cl,clamp(l,0.,1.)); nu=mix(nu,uA*1.5+.12,uNoche*.85)*mix(1.,.62+.5*l,uNoche); float canto=(1.-smoothstep(.42,.62,n.r))*pow(max(s,0.),4.); c=mix(c,nu+uLuzC*canto*.9,m*.92); }
    c=panorama(d,c); gl_FragColor=vec4(c,.05); }` });
  const e = new T.Mesh(new T.SphereGeometry(50, 20, 12), m); e.geometry.fija = true; e.layers.set(2); e.frustumCulled = false; e.renderOrder = -10; return e;
}

/* ── la hoja final: tinta y estilo ── */
const FINAL = `precision highp float; varying vec2 uv_; uniform sampler2D tC,tD; uniform vec2 uR; uniform float uEstilo,uPiz,uCerca,uLejosC,uT,uVel,uGolpe,uGrosor,uDalto,uContraste,uBarrido,uNoche; uniform vec3 uTintaC,uLuzC,uFoco,uTonoS,uTonoL; uniform vec2 uTono; uniform mat4 uIVP,uVPa; uniform sampler2D tAire,tBrillo;
${RUIDO}
/* mapeo de tonos ACES (ajuste de Narkowicz), con el blanco del papel puesto en su sitio, y el etalonaje del lugar */
vec3 aces(vec3 x){ return x*(2.51*x+.03)/(x*(2.43*x+.59)+.14); }
vec3 gradua(vec3 c){ c=pow(max(c,0.),vec3(2.2))*.82; c=pow(clamp(aces(c)/aces(vec3(1.05)).r,0.,1.),vec3(.4545)); float g=dot(c,vec3(.3,.6,.1)); c=mix(vec3(g),c,uTono.x); c=(c-.45)*uTono.y+.45; c+=uTonoS*(1.-smoothstep(0.,.5,g))+uTonoL*smoothstep(.45,1.,g); return clamp(c,0.,1.); }
/* bordes limpios sin tinta: mezcla a lo largo del filo (variante corta de FXAA) */
vec3 limpia(vec2 u){ vec2 p=1./uR; vec3 k=vec3(.3,.6,.1); vec3 m=texture2D(tC,u).rgb; float M=min(dot(m,k),1.5),a=min(dot(texture2D(tC,u+vec2(-p.x,-p.y)).rgb,k),1.5),b=min(dot(texture2D(tC,u+vec2(p.x,-p.y)).rgb,k),1.5),c=min(dot(texture2D(tC,u+vec2(-p.x,p.y)).rgb,k),1.5),d=min(dot(texture2D(tC,u+p).rgb,k),1.5); float lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d))); if(hi-lo<max(.04,hi*.09)) return m; vec2 v=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); float q=1./(min(abs(v.x),abs(v.y))+max((a+b+c+d)*.03,.008)); v=clamp(v*q,-6.,6.)*p; vec3 A=.5*(texture2D(tC,u-v*.167).rgb+texture2D(tC,u+v*.167).rgb),B=A*.5+.25*(texture2D(tC,u-v*.5).rgb+texture2D(tC,u+v*.5).rgb); float l=dot(B,k); return l<lo||l>hi?A:B; }
vec3 toma(vec2 u){ bool re=uEstilo>4.5; vec3 c=re?limpia(u):texture2D(tC,u).rgb;
#if NIVEL>0
 /* desenfoque de movimiento: solo barre lo que pasa; quien juega queda quieto y nítido */
 if(uBarrido>.01){ vec4 p=uIVP*vec4(u*2.-1.,texture2D(tD,u).x*2.-1.,1.); p/=p.w; float ajeno=smoothstep(3.4,7.,length(p.xyz-uFoco)); vec4 a=uVPa*vec4(p.xyz,1.); vec2 v=(u-(a.xy/a.w*.5+.5))*uBarrido*ajeno; float l=length(v); if(l>.0009&&a.w>0.){ v*=min(1.,.022/l); float w=1.; for(int i=1;i<TOMAS+1;i++){ c+=min(texture2D(tC,u-v*float(i)/float(TOMAS)).rgb,vec3(2.)); w+=1.; } c/=w; } }
 vec4 ai=(texture2D(tAire,u+vec2(1.2,.6)/uR)+texture2D(tAire,u-vec2(1.2,.6)/uR)+texture2D(tAire,u+vec2(-.6,1.2)/uR)+texture2D(tAire,u+vec2(.6,-1.2)/uR))*.25; vec2 q=u*uR;
 /* oclusión ambiental: achurado de plumilla en los rincones */
 float ra=abs(fract((q.x+q.y)/5.2)-.5)*2.; float ac=smoothstep(.16,.6,ai.r); if(re) c*=1.-.55*smoothstep(.08,.75,ai.r); else c=mix(c,c*(uTintaC*.9+.22),ac*(.22+.42*step(1.-ac*.7,ra)));
 /* luz volumétrica, por escalones y con trama */
 vec2 g=fract(mat2(.825,-.565,.565,.825)*q/6.)-.5; float tr=smoothstep(.5,.12,length(g)); if(re) tr=.5; float vo=re?ai.g*.8:mix(ai.g,floor(ai.g*7.+tr*.9)/7.,.4); c=mix(c,max(c,uLuzC*.95),clamp(vo*.55,0.,.6)); c+=vec3(1.,.86,.55)*(re?ai.b:floor(ai.b*6.+tr*.9)/6.)*.32;
 /* resplandor de lo que tiene luz propia */
 vec3 br=texture2D(tBrillo,u).rgb; c+=br*(.5+.35*tr);
#endif
 return gradua(c); }
float z(vec2 u){ float d=texture2D(tD,u).x; return uCerca*uLejosC/(uLejosC-d*(uLejosC-uCerca)); }
float borde(vec2 u,vec2 p,out float fuerte){ float c=z(u),a=z(u+vec2(p.x,0.)),b=z(u-vec2(p.x,0.)),d=z(u+vec2(0.,p.y)),e=z(u-vec2(0.,p.y)); float l=abs(a+b-2.*c)+abs(d+e-2.*c); fuerte=smoothstep(.02,.05,l/c); float i=texture2D(tC,u).a; float k=abs(texture2D(tC,u+vec2(p.x,0.)).a-i)+abs(texture2D(tC,u+vec2(0.,p.y)).a-i); float m=step(.045,k)*smoothstep(190.,40.,c); return max(fuerte*smoothstep(700.,240.,c),m*.8); }
float bayer(vec2 p){ p=mod(p,4.); float x=p.x,y=p.y; float a=mod(x+2.*mod(y+x,2.),4.); return (mod(x*2.+3.*y,4.)*4.+a)/16.; }
void main(){ vec2 u=uv_; vec2 px=1./uR; float es=uEstilo; vec3 col; float f;
 vec2 cen=u-.5; float ra=length(cen*vec2(uR.x/uR.y,1.));
 if(es>.5&&es<1.5&&uPiz<.5){ float al=clamp(uR.y>uR.x?uR.x/200.:uR.y/200.,2.,9.); vec2 cel=floor(u*uR/al); u=(cel+.5)*al/uR; col=toma(u); float b=borde(u,px*al*.6,f); float g=dot(col,vec3(.3,.6,.1)); col=mix(vec3(g),col,1.25); col=floor(col*7.+bayer(cel)*.9)/7.; col=mix(col,uTintaC*.8,b*.75*step(.5,b)); gl_FragColor=vec4(col,1.); }
 else { vec2 tem=(vec2(vn(u*uR/90.),vn(u*uR/90.+31.))-.5)*px*2.2; float b=es>4.5&&uPiz<.01?0.:borde(u+tem,px*uGrosor,f); vec3 t=toma(u); col=t;
  if(uVel>.01){ col=mix(col,gradua(texture2D(tC,u-cen*.016*uVel*ra).rgb),.45*smoothstep(.25,.7,ra)); }
  float pap=vn(u*uR/2.3)*.5+vn(u*uR/7.)*.5;
  if(es<.5||(es>.5&&es<1.5)){ float g=dot(col,vec3(.3,.6,.1)); col=mix(vec3(g),col,1.14); col=mix(col,uTintaC,b*.92); col*=.965+.05*pap; }
  else if(es>2.5&&es<3.5){ float g=dot(col,vec3(.3,.6,.1)); float rojo=smoothstep(.16,.3,col.r-max(col.g,col.b)); vec2 q=fract(mat2(.707,-.707,.707,.707)*u*uR/5.)-.5; float tr=smoothstep(.5,.0,abs(q.x))*.42; float k=smoothstep(.0,.05,g-.26-tr*.5); col=mix(vec3(.07,.06,.09),vec3(.96,.94,.88),k); col=mix(col,vec3(.86,.12,.14)*(g*.8+.55),rojo); col=mix(col,vec3(.05),b*step(.3,g)); col=mix(col,vec3(.9),b*step(g,.22)*.7); col*=.96+.06*pap; }
  else if(es>3.5&&es<4.5){ vec3 az=vec3(.06,.2,.44); float g=dot(col,vec3(.3,.6,.1)); vec2 q=fract(u*uR/36.); float cu=step(.97,max(q.x,q.y)); col=mix(az*(.75+.5*g),vec3(.85,.94,1.),max(b*.95,cu*.13)); col*=.95+.08*pap; }
  if(uPiz>.01||(es>1.5&&es<2.5)){ float p=es>1.5&&es<2.5?1.:uPiz; float g=dot(t,vec3(.3,.6,.1)); float tiza=vn(u*uR/1.6)*.6+vn(u*uR/vec2(9.,3.))*.4; vec3 ta=mix(vec3(.075,.16,.14),vec3(.11,.215,.185),vn(u*uR/160.)); vec3 k=ta+g*g*vec3(.12,.17,.15)*step(.45,tiza)+t*.10; float s=max(t.r,max(t.g,t.b))-min(t.r,min(t.g,t.b)); k=mix(k,t*1.05+.1,smoothstep(.55,.75,s)*step(.36,tiza)*.75); k=mix(k,vec3(.95,.95,.9),b*smoothstep(.2,.55,tiza)); float cor=smoothstep(0.,.08,p*1.35-ra-.05*vn(u*uR/30.)); col=mix(col,k,es>1.5&&es<2.5?1.:cor); }
  if(uVel>.25&&es<4.5){ float an=atan(cen.y,cen.x); float ln=step(.86,h2(vec2(floor(an*46.),floor(uT*14.)))); col=mix(col,mix(vec3(1.),uTintaC,step(.5,h2(vec2(floor(an*46.),3.)))),ln*smoothstep(.5,.78,ra)*(uVel-.25)*.85); }
  col*=1.-.28*smoothstep(.55,1.15,ra); col=mix(col,vec3(1.),uGolpe*.5);
  if(uContraste>.5){ col=mix(col,(col-.5)*1.35+.52,1.); }
  gl_FragColor=vec4(col,1.); }
 if(uDalto>.5){ vec3 c=gl_FragColor.rgb; vec3 s; if(uDalto<1.5) s=vec3(.567*c.r+.433*c.g,.558*c.r+.442*c.g,.242*c.g+.758*c.b); else if(uDalto<2.5) s=vec3(.625*c.r+.375*c.g,.7*c.r+.3*c.g,.3*c.g+.7*c.b); else s=vec3(.95*c.r+.05*c.g,.433*c.g+.567*c.b,.475*c.g+.525*c.b); vec3 e=c-s; vec3 cor=uDalto<2.5?vec3(0.,.7*e.r+e.g,.7*e.r+e.b):vec3(e.r+.7*e.b,e.g+.7*e.b,0.); gl_FragColor.rgb=clamp(c+cor,0.,1.); }
}`;
export class Vista {
  constructor(lienzo) {
    this.r = new T.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); this.r.outputColorSpace = T.LinearSRGBColorSpace; T.ColorManagement.enabled = false; this.r.autoClear = true;
    this.cam = new T.PerspectiveCamera(60, 1, 0.5, 900); this.escena = null; this.cielo = cielo(); this.escala = 1; this.maxPx = 1.5; this.auto = true; this.estilo = 0; this.acum = 0; this.n = 0;
    this.luces = new Luces(this.r, U, VERT); this.motas = crearMotas(); this.nivel = -1; this.hora = 10; this.ritmo = 0; this.suelo = true; this.agua = null; this.borron = true; this.cam.layers.enable(1); this.cam.layers.enable(2); this.vpa = new T.Matrix4(); this.vp = new T.Matrix4();
    this.rt = new T.WebGLRenderTarget(4, 4, { type: this.luces.HF, depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType), minFilter: T.LinearFilter, magFilter: T.LinearFilter });
    this.f = new T.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 uv_; void main(){ uv_=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: FINAL,
      uniforms: { tC: { value: this.rt.texture }, tD: { value: this.rt.depthTexture }, uR: { value: new T.Vector2() }, uEstilo: { value: 0 }, uPiz: { value: 0 }, uCerca: { value: 0.5 }, uLejosC: { value: 900 }, uT: { value: 0 }, uVel: { value: 0 }, uGolpe: { value: 0 }, uGrosor: { value: 1.2 }, uDalto: { value: 0 }, uContraste: { value: 0 }, uTintaC: { value: new T.Color(0x1a1226) }, uBarrido: { value: 0 }, uNoche: U.uNoche, uLuzC: U.uLuzC, uFoco: U.uFoco, uTono: { value: new T.Vector2(1, 1) }, uTonoS: { value: new T.Vector3() }, uTonoL: { value: new T.Vector3() }, uIVP: { value: new T.Matrix4() }, uVPa: { value: this.vpa }, tAire: { value: null }, tBrillo: { value: null } } });
    this.q = new T.Mesh(new T.PlaneGeometry(2, 2), this.f); this.q.frustumCulled = false; this.eq = new T.Scene(); this.eq.add(this.q); this.co = new T.Camera(); this.medir(); this.grafica(1);
  }
  medir() { const c = this.r.domElement, w = Math.max(2, c.clientWidth || innerWidth), h = Math.max(2, c.clientHeight || innerHeight), k = Math.min(devicePixelRatio || 1, this.maxPx) * this.escala * (this.fino || 1); this.r.setPixelRatio(1); const W = Math.round(w * k), H = Math.round(h * k); this.r.setSize(W, H, false); this.rt.setSize(W, H); this.luces.medir(W, H); this.f.uniforms.uR.value.set(W, H); this.f.uniforms.uGrosor.value = Math.max(0.8, k * 0.95); this.cam.aspect = w / h; this.vertical = h > w; this.cam.updateProjectionMatrix(); }
  /* 0 ligero · 1 medio · 2 completo */
  grafica(n) { if (n === this.nivel) return; this.nivel = NIVEL = n; const f = this.f; for (const m of [...TODOS, f]) { m.defines = { NIVEL: n, TOMAS: n > 1 ? 7 : 4, ...(m.defines.GENTE ? { GENTE: 1 } : {}) }; m.needsUpdate = true; } this.luces.ajusta(n, f.uniforms.uIVP, f.uniforms.tD); f.uniforms.tAire.value = this.luces.aire?.texture || null; f.uniforms.tBrillo.value = this.luces.brillos?.[0].texture || null; U.uHDR.value = n > 0 && this.luces.flota ? 1 : 0; if (n < 2) U.uEspQ.value = 0; this.corte = 2; }
  /* `q` es el reto: en la ciudad libre pasa un día entero en ocho minutos; en los encargos sin fin la hora sale del número; en la
     historia manda la hora de cada temporada y solo se corre un poco */
  ambiente(id, q) { this.motas.visible = true;
    const a = AMBIENTES[id] || AMBIENTES.sanjuan; this.amb = a; this.lugar = AMBIENTES[id] ? id : 'sanjuan'; const base = q?.hora ?? (a.noche > 0.6 ? 22 : 10), s = q?.semillaSinfin; this.ritmo = q?.t === 'libre' ? 24 / 480 : q ? q.ritmo ?? 1 / 150 : 0; this.hora = s && !q.desde ? (s * 7.31) % 24 : base; this.suelo = true; this.agua = null;
    const t = TONO[this.lugar], u = this.f.uniforms; u.uTono.value.set(t[0], t[1]); u.uTonoS.value.set(...t[2]); u.uTonoL.value.set(...t[3]); U.uHoriz.value = { nuevayork: 1, neon: 1, barcelona: 1, sanjuan: 2, sanjuan_noche: 2, costa: 2, ovalo: 0 }[this.lugar] ?? 0; this.reloj(0); this.luces.estrena({ lluvia: 0.42, bosque: 0.53, medellin: 0.55, neon: 0.58, ovalo: 0.62 }[this.lugar] ?? 0.6); this.corte = 2; return a;
  }
  reloj(dt) {
    this.hora = (this.hora + dt * this.ritmo) % 24; const m = momento(this.lugar, this.amb, this.hora), p = (c, h) => c.value.setRGB(...h); p(U.uA, m.a); p(U.uB, m.b); p(U.uBruma, m.bruma); p(U.uSombra, m.sombra); p(U.uLuzC, m.luz); p(U.uBano, m.bano); U.uSol.value.set(...m.sol).normalize(); U.uNoche.value = m.noche; if (this.estilo === 5) { const k = (1 - m.noche) * (1 - 0.6 * (m.ocaso || 0)); U.uA.value.lerp(REALISTA.cielo, 0.7 * k); U.uB.value.lerp(REALISTA.bajo, 0.62 * k); U.uBruma.value.lerp(REALISTA.bajo, 0.62 * k); U.uSombra.value.lerp(REALISTA.frio, 0.7); const w = m.noche * (this.lugar === 'neon' ? 0.45 : 0.86); U.uA.value.lerp(REALISTA.alta, w); U.uB.value.lerp(REALISTA.ciudad, w); U.uBruma.value.lerp(REALISTA.ciudad, w * 0.9); U.uLuzC.value.lerp(REALISTA.luna, w * 0.7); } const ll = this.lugar === 'lluvia'; U.uFuerza.value = m.fuerza * (ll ? 0.45 : 1); U.uMojado.value = ll ? 1 : this.lugar === 'neon' ? 0.55 + 0.3 * m.noche : ['nuevayork', 'sanjuan_noche', 'sanjuan', 'costa'].includes(this.lugar) ? 0.5 * m.noche : 0; this.niebla = (ll ? 0.9 : this.lugar === 'bosque' || this.lugar === 'medellin' ? 0.55 : 0.28) + 0.35 * m.ocaso + 0.2 * m.noche;
    const g = this.motas.material.uniforms; g.uTipo.value = ll ? 1 : m.noche > 0.5 ? 2 : 0; const k = 1 + U.uHDR.value; ll ? g.uCol.value.setRGB(0.86, 0.92, 0.96) : m.noche > 0.5 ? this.lugar === 'neon' ? g.uCol.value.setRGB(0.4 * k, 1 * k, 0.95 * k) : g.uCol.value.setRGB(1 * k, 0.86 * k, 0.4 * k) : g.uCol.value.setRGB(1, 0.97, 0.86); this.motas.geometry.instanceCount = ll ? (this.nivel ? 420 : 200) : this.nivel ? 130 : 60;
  }
  pinta(dt) {
    if (!this.escena) { SE_VE.f = () => true; return; } const u = this.f.uniforms, E = this.escena, C = this.cam, L = this.luces; u.uT.value += dt; U.uTiempo.value += dt; u.uEstilo.value = this.estilo; u.uCerca.value = C.near; u.uLejosC.value = C.far; U.uTrama.value = this.estilo === 0 ? 1 : 0; U.uReal.value = this.estilo === 5 ? 1 : 0; GESTO.doce = this.estilo !== 5; if (this.cielo.parent !== E) E.add(this.cielo, this.motas);
    this.reloj(dt); L.cielo(dt); C.updateMatrixWorld(); E.matrixWorldAutoUpdate = false; E.updateMatrixWorld(); /* una sola vez por cuadro, no una por pasada */ if (E !== this.previa) { this.previa = E; this.alumbra(E); this.rec = null; L.olvida(); } if (this.nivel > 0) L.centra(C); this.recorta(E, C); const m = this.motas.material.uniforms; m.uT.value += dt; m.uCentro.value.set(0, 0, -11).applyMatrix4(C.matrixWorld);
    if (this.nivel > 0) L.sombrea(E); if (this.nivel > 1) { const via = this.suelo && U.uMojado.value > 0.2, y = via ? U.uFoco.value.y : this.agua; if (y != null) L.refleja(E, C, y, via ? 4 : 5); else U.uEspQ.value = 0; }
    this.vp.multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse); u.uIVP.value.copy(this.vp).invert(); if (this.corte > 0) { this.vpa.copy(this.vp); this.corte--; } u.uBarrido.value = this.borron && dt > 0 ? Math.min(1, 0.0085 / dt) : 0;
    this.r.setRenderTarget(this.rt); this.r.render(E, C); if (this.nivel > 0) L.despues(this.rt, C, this.niebla); this.r.setRenderTarget(null); this.r.render(this.eq, this.co); this.vpa.copy(this.vp);
  }
  /* qué copias se quedan: las del cuadro (con margen para lo que falta por girar y avanzar) y las que alcanzan el mapa de sombras */
  recorta(E, C) {
    const e = C.matrixWorld.elements, R = this.rec, L = this.luces, S = this.nivel > 0 ? L.zona : null, d = [-e[8], -e[9], -e[10]]; if (R && R.n === this.nivel && R.s === (S?.n ?? 0) && R.k === REPARTOS.size && Math.abs(R.f - C.fov) < 2 && R.a === C.aspect && (e[12] - R.x) ** 2 + (e[13] - R.y) ** 2 + (e[14] - R.z) ** 2 < 36 && d[0] * R.d[0] + d[1] * R.d[1] + d[2] * R.d[2] > 0.9903) return;
    this.rec = { n: this.nivel, s: S?.n ?? 0, k: REPARTOS.size, f: C.fov, a: C.aspect, x: e[12], y: e[13], z: e[14], d }; const F = (this.fr ||= new T.Frustum()).setFromProjectionMatrix((this.mr ||= new T.Matrix4()).multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse)), P = F.planes.slice(0, 4), sx = S?.x, sz = S?.z, sr = S?.r;
    const ve = (x, y, z, r) => { if (this.todo) return true; if (S && (x - sx) ** 2 + (z - sz) ** 2 < (sr + r) ** 2) return true; const m = r + 7 + 0.17 * Math.hypot(x - e[12], y - e[13], z - e[14]); for (const p of P) { const n = p.normal; if (n.x * x + n.y * y + n.z * z + p.constant < -m) return false; } return true; };
    SE_VE.f = ve; for (const f of REPARTOS) f(f.de.matrixWorld.elements, this.nivel, ve, e[12], e[14]);
  }
  /* la luz de los postes se calcula una vez por mundo y queda en un mapa visto desde arriba: cada punto lee la suya y no le pregunta a cada farol */
  alumbra(E) {
    const l = [], v = new T.Vector3(); E.traverse(o => { for (const q of o.userData.luces || []) { v.set(q.x + Math.sin(q.g || 0) * 1.55, q.y || 0, q.z + Math.cos(q.g || 0) * 1.55).applyMatrix4(o.matrixWorld); l.push([v.x, v.y, v.z]); } }); U.uFarol.value?.dispose(); U.uFarol.value = null; U.uFarolR.value.set(0, 0, 0, 0); if (!l.length) return;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y, z] of l) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, z); d = Math.max(d, z); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } a -= 32; b -= 32; c += 32; d += 32; y1 = Math.max(y1, y0 + 1);
    const W = Math.min(1024, Math.ceil((c - a) / 1.5)), H = Math.min(1024, Math.ceil((d - b) / 1.5)), px = (c - a) / W, pz = (d - b) / H, R = new Float32Array(W * H), M = new Float32Array(W * H), D = new Uint8Array(W * H * 4);
    for (const [x, y, z] of l) { const r = 26, i0 = Math.max(0, (x - r - a) / px | 0), i1 = Math.min(W - 1, (x + r - a) / px | 0), j0 = Math.max(0, (z - r - b) / pz | 0), j1 = Math.min(H - 1, (z + r - b) / pz | 0); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = ((a + (i + 0.5) * px - x) ** 2 + (b + (j + 0.5) * pz - z) ** 2) / 81, w = Math.exp(-q) * Math.max(0, 1 - q / 8.35), k = j * W + i; R[k] += w; if (w > M[k]) { M[k] = w; D[k * 4 + 1] = (y - y0) / (y1 - y0) * 255; } } }
    for (let k = 0; k < W * H; k++) { D[k * 4] = 255 * (1 - Math.exp(-R[k] * 1.4)); D[k * 4 + 3] = 255; } const t = new T.DataTexture(D, W, H); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; U.uFarol.value = t; U.uFarolR.value.set(a, b, 1 / (c - a), 1 / (d - b)); U.uFarolY.value.set(y0, y1 - y0);
  }
  /* la nitidez baja sola si el aparato no alcanza; la velocidad del juego nunca depende de esto */
  regular(dt) { if (!this.auto || document.hidden) return; this.acum += dt; this.n++; if (this.acum < 1.6) return; const m = this.acum / this.n; this.acum = this.n = 0; const e = this.escala; if (m > 1 / 38 && e < 0.8 && this.nivel > 0) { this.grafica(this.nivel - 1); this.escala = 1; this.baja?.(this.nivel); } else if (m > 1 / 38 && e > 0.45) this.escala = Math.max(0.45, e * 0.84); else if (m < 1 / 57 && e < 1) this.escala = Math.min(1, e * 1.06); if (Math.abs(e - this.escala) > 0.01) this.medir(); this.fps = Math.round(1 / m); }
}
export function soltar(o) { o?.traverse(q => { if (q.geometry && !q.geometry.fija) q.geometry.dispose(); if (q.isInstancedMesh) q.dispose(); q.userData.suelta?.(); if (q.userData.reparte) REPARTOS.delete(q.userData.reparte); }); }
export { T };
