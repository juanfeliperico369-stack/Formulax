import numpy as np
from scipy.optimize import brentq
from scipy.interpolate import PchipInterpolator as PC
from perfil import saca
_,w=saca('w1.npz',1494.6,1500.4,1,.85,1.35,7,lados=(1,)); _,r0=saca('r2.npz',31.8,38.2,-1,.5,.95,3,lados=(0,))
N=64;R=np.radians;f=np.arange(N)/N;M,Cn=.42,.37
rol=lambda a,k:np.interp((f*32+k)%32,range(33),np.append(a,a[0]))
def ciclico(ks): 
    x,y=map(np.array,zip(*ks));return PC(np.concatenate([x-1,x,x+1]),np.tile(y,3))(f)
def pie_en(h,k,p):  # contacto: talón si la punta está arriba, punta si no
    X=M*np.sin(h)+Cn*np.sin(h-k); o=-.07 if p>1e-6 else .15
    return X+o*np.cos(p)+.065*np.sin(p)
def hip(k,p,apoyo,L,h0,swing):
    h=np.zeros(N);x=None;n=int(round(apoyo*N));h[0]=R(h0)
    for i in range(1,n+1):
        # el punto de contacto en i-1 retrocede L/N
        t=1 if p[i]>1e-6 else -1; o=(-.07 if t>0 else .15); g=lambda q,j:M*np.sin(q)+Cn*np.sin(q-k[j])+o*np.cos(p[j])+.065*np.sin(p[j])
        meta=g(h[i-1],i-1)-L/N; h[i]=brentq(lambda q:g(q,i)-meta,-1.4,1.2)
    ks=[(f[i],h[i]) for i in range(0,n+1,2)]+[(a,R(b)) for a,b in swing]; return ciclico(sorted(ks)),np.degrees(h[n])
kw=rol(w['rod'],25); kw=np.where((f<.05)|(f>.93),np.minimum(kw,12),kw)
kw=R(ciclico([(0,8),(.06,14),(.15,22),(.25,17),(.38,8),(.5,18),(.62,42),(.73,62),(.83,40),(.93,10)]))   # rodilla: picos e instantes medidos (62 en .75, 25 en .19, 6 en .37)
pw=R(ciclico([(0,16),(.05,6),(.1,0),(.2,0),(.38,0),(.5,-20),(.62,-50),(.7,-48),(.8,-12),(.9,12)]))
hw,fw=hip(kw,pw,.62,1.42,27,[(.72,8),(.85,29),(.94,30)]); print('camina cadera al despegar',fw)
kr=R(ciclico([(0,22),(.08,38),(.15,38),(.25,22),(.33,40),(.45,84),(.55,94),(.65,88),(.8,55),(.92,24)]))
pr=R(ciclico([(0,3),(.03,0),(.12,0),(.18,-22),(.25,-55),(.35,-68),(.5,-62),(.65,-44),(.8,-18),(.92,0)]))
hr,fr=hip(kr,pr,.25,3.1,29,[(.32,-22),(.45,-2),(.6,28),(.75,46),(.88,41)]); print('corre cadera al despegar',fr)
C={'camina':dict(cad=hw,rod=kw,pie=pw,hom=R(rol(w['hom']+14,25)),cod=R(rol(w['cod']-6,25))),'corre':dict(cad=hr,rod=kr,pie=pr,hom=R(rol(r0['hom'],4.6)*1.35),cod=R(rol(r0['cod']-20,4.6)))}
x=f*2*np.pi;L=[]
for n,D in C.items():
    s=[]
    for k,v in D.items():
        H=2 if k=='cod' else 3 if k=='hom' else 6; c=[v.mean()]
        for h in range(1,H+1): c+=[2*(v*np.cos(h*x)).mean(),2*(v*np.sin(h*x)).mean()]
        print(n,k,np.degrees(v)[::8].round()); s.append('%s: [%s]'%(k,', '.join('%.4f'%q for q in c)))
    L.append('  %s: { %s },'%(n,', '.join(s)))
open('mov.txt','w').write('\n'.join(L))
