import numpy as np,sys
def ang2(p,dirx):
    x=p[:,:,0]*dirx;y=-p[:,:,1];d=lambda a,b:np.stack([x[:,b]-x[:,a],y[:,b]-y[:,a]],1);A=lambda v:np.degrees(np.unwrap(np.arctan2(v[:,0],-v[:,1])));O={}
    S=np.stack([(x[:,11]+x[:,12])/2-(x[:,23]+x[:,24])/2,(y[:,11]+y[:,12])/2-(y[:,23]+y[:,24])/2],1);O['tr']=np.degrees(np.arctan2(S[:,0],S[:,1]))
    for s in (0,1):
        m=A(d(23+s,25+s));t=A(d(25+s,27+s));f=d(29+s,31+s);O['cad%d'%s]=m;O['rod%d'%s]=m-t;O['pie%d'%s]=np.degrees(np.unwrap(np.arctan2(f[:,1],f[:,0])));b=A(d(11+s,13+s));a=A(d(13+s,15+s));O['hom%d'%s]=b;O['cod%d'%s]=(a-b)
    O['alto']=-( -(y[:,23]+y[:,24])/2+0); O['L']=np.hypot(*(d(23,25).T))+np.hypot(*(d(25,27).T)); return O
def suave(x,k):
    k=np.hanning(k+2)[1:-1];k/=k.sum();return np.convolve(np.pad(x,len(k)//2,mode='edge'),k,'valid')
def saca(n,lo,hi,dirx,f0,f1,k,lados=(0,1),fuera=0.5):
    z=np.load(n);O=ang2(z['p'],dirx);t=z['t'];m=(t>=lo)&(t<=hi);u=np.arange(t[m][0],t[m][-1],1/60);O={a:suave(np.interp(u,t[m],b[m]),k) for a,b in O.items()};ix=np.arange(len(u));R={};dur=[]
    for s in lados:
        c=O['cad%d'%s];c=c-suave(c,61);w=int(f0*60*.7);p=[i for i in range(2,len(c)-2) if c[i]==c[max(0,i-w):i+w+1].max() and c[i]>5]
        for a,b in zip(p,p[1:]):
            d=(b-a)/60
            if not f0<=d<=f1: continue
            dur.append(round(d,2));q=np.linspace(a,b,33)[:-1]
            for K in('cad','rod','pie','hom','cod'): R.setdefault(K,[]).append(np.interp(q,ix,O[K+str(s)]))
            R.setdefault('homop',[]).append(np.interp(q,ix,O['hom%d'%(1-s)]));R.setdefault('codop',[]).append(np.interp(q,ix,O['cod%d'%(1-s)]));R.setdefault('tr',[]).append(np.interp(q,ix,O['tr']));h=np.interp(q,ix,O['alto']);R.setdefault('alto',[]).append((h-np.linspace(h[0],h[-1],32)-0)/np.median(O['L'])*100)
    return dur,{k:np.median(np.array(v),0) for k,v in R.items()}
if __name__=='__main__':
    for nom,arg in(('camina',('w1.npz',1494.6,1500.4,1,.85,1.35,7)),('corre',('r2.npz',31.8,38.2,1,.5,.95,5))):
        for D in(1,-1):
            for l in((0,),(1,),(0,1)):
                try:d,R=saca(*arg[:3],D,*arg[4:],lados=l)
                except Exception as e: print(nom,D,l,'x',e);continue
                if not d: print(nom,D,l,'sin ciclos');continue
                print('==',nom,'dir',D,'lados',l,d)
                for k,v in R.items(): print('%6s'%k,' '.join('%4d'%q for q in v[::2]))
