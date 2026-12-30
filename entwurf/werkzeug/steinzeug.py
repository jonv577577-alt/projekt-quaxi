# Eigene Steinwerkzeuge: behauener Stein, mit Schnur an einen Ast gebunden, dazu der große Felsbrocken. Texturen: Poly Haven (CC0)
import numpy as np,json,struct,sys
from PIL import Image,ImageFilter
TX='/tmp/claude-0/s/955239040323/scratchpad/roh/tex/';ZI=sys.argv[1]
def tex(n):return np.asarray(Image.open(TX+n+'_d.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS),float)/255
nd=lambda a:np.linalg.norm(a,axis=-1,keepdims=True)
def probe(t,u,v):
    n=t.shape[0];return t[(np.floor(v*n)%n).astype(int),(np.floor(u*n)%n).astype(int)]
def tri(t,P,N,s):
    w=np.abs(N)**4;w/=w.sum(-1,keepdims=True);return probe(t,P[...,2]*s,P[...,1]*s)*w[...,0:1]+probe(t,P[...,0]*s,P[...,2]*s)*w[...,1:2]+probe(t,P[...,0]*s,P[...,1]*s)*w[...,2:3]
def rausch(P,f,seed):
    r=np.random.default_rng(seed);o=0
    for _ in range(7):
        k=r.normal(size=3);k/=np.linalg.norm(k);o=o+np.sin((P@k)*f*r.uniform(.7,1.5)+r.uniform(0,6.3))
    return o/7
def flaeche(fn,nu,nv,zu_u):
    # Fläche über (u,v): Punkte, Normalen aus Differenzen
    u=np.linspace(0,1,nu);v=np.linspace(0,1,nv);U,V=np.meshgrid(u,v);e=1e-3;P=fn(U,V);a=fn(U+e,V)-fn(U-e,V);b=fn(U,np.clip(V+e,0,1))-fn(U,np.clip(V-e,0,1));N=np.cross(b,a);l=nd(N);N=np.where(l>1e-14,N/np.maximum(l,1e-14),0);return U,V,P,N
def stein(planes,mass,seed,rauh=.03,run=26):
    A=np.array([p[:3] for p in planes],float);A/=nd(A);D=np.array([p[3] for p in planes]);M=np.array(mass)
    def f(U,V):
        th=U*2*np.pi;ph=np.clip(V,1e-4,1-1e-4)*np.pi;d=np.stack([np.sin(ph)*np.cos(th),np.cos(ph),np.sin(ph)*np.sin(th)],-1)
        c=np.maximum(d@A.T,1e-3)/D;l=(c**run).sum(-1)**(-1/run);l=l*(1+rauh*rausch(d,7,seed)+rauh*.5*rausch(d,19,seed+1));return d*l[...,None]*M
    return f
class Bau:
    def __init__(s,z=1024):s.z=z;s.B=np.zeros((z,z,4));s.B[...,3]=1;s.P=[];s.N=[];s.U=[];s.T=[];s.n=0
    def dazu(s,fn,nu,nv,feld,farbe,innen=None):
        U,V,P,N=flaeche(fn,nu,nv,1);c=P.reshape(-1,3);m=np.array(innen) if innen is not None else None
        if m is not None and ((c-m)*N.reshape(-1,3)).sum()<0:N=-N;dreh=1
        else:dreh=0
        x,y,w,h=feld;k=s.n;s.P.append(c);s.N.append(N.reshape(-1,3));s.U.append(np.stack([x+.003+U.reshape(-1)*(w-.006),y+.003+V.reshape(-1)*(h-.006)],1));I=np.arange(nu*nv).reshape(nv,nu)+k;q=[I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]];t=np.concatenate([np.stack([q[0],q[1],q[2]],-1).reshape(-1,3),np.stack([q[0],q[2],q[3]],-1).reshape(-1,3)])
        a=np.concatenate(s.P)-0;g=np.cross(a[t[:,1]]-a[t[:,0]],a[t[:,2]]-a[t[:,0]]);nn=np.concatenate(s.N)[t[:,0]];
        if (g*nn).sum()<0:t=t[:,::-1]
        s.T.append(t);s.n+=nu*nv
        z=s.z;X0,Y0,W_,H_=int(x*z),int(y*z),int(w*z),int(h*z);u,v=np.meshgrid((np.arange(W_)+.5)/W_,(np.arange(H_)+.5)/H_);u=(u-.003/w)/(1-.006/w);v=(v-.003/h)/(1-.006/h);u,v=np.clip(u,0,1),np.clip(v,0,1);PP=fn(u,v);e=2/W_;a=fn(u+e,v)-fn(u-e,v);b=fn(u,np.clip(v+2/H_,0,1))-fn(u,np.clip(v-2/H_,0,1));NN=np.cross(b,a);NN/=np.maximum(nd(NN),1e-12);NN*=-1 if (NN.reshape(-1,3)[:]*(PP.reshape(-1,3)-(m if m is not None else 0))).sum()<0 else 1
        s.B[Y0:Y0+H_,X0:X0+W_]=np.clip(farbe(u,v,PP,NN),0,1)
    def fertig(s,n):
        P,N,U,T=[np.concatenate(q) for q in(s.P,s.N,s.U,s.T)];T=T[(np.linalg.norm(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),axis=1)>1e-12)];g=np.abs(P).max()*1.001;ps=[];off=0
        def d(b):
            nonlocal off;b=b.tobytes();o=[off,len(b)];b+=b'\0'*((4-len(b)%4)%4);ps.append(b);off+=len(b);return o
        z=np.zeros((len(P),1));J={'a':dict(n=len(P),g=float(g),v=d(np.round(np.concatenate([P/g*32767,z],1)).astype('<i2')),m=d(np.round(np.concatenate([N*127,z],1)).astype('i1')),w=d(np.round(np.clip(U,0,1)*65535).astype('<u2')),t=d(T.astype('<u2')))}
        k=json.dumps(J,separators=(',',':')).encode();k+=b' '*((4-len(k)%4)%4);open(ZI+n+'.bin','wb').write(struct.pack('<I',len(k))+k+b''.join(ps));Image.fromarray((s.B*255).astype(np.uint8),'RGBA').save(ZI+n+'.webp',quality=88,method=6,exact=True);print(n,len(P),len(T),(off>>10),'KB',P.min(0).round(3),P.max(0).round(3))
FELS,HOLZ=tex('gray_rocks'),tex('bark_willow')
def kante(P,N): # abgeschlagene Kanten heller: Normalenänderung in der Nachbarschaft
    k=np.zeros(P.shape[:2])
    for d in(3,7):
        for ax in(0,1):k+=1-(np.roll(N,d,ax)*np.roll(N,-d,ax)).sum(-1)
    return np.clip(k*1.2,0,1)
def steinfarbe(ton,s,dunkel=.62):
    def f(u,v,P,N):
        t=tri(FELS,P,N,s);g=t.mean(-1,keepdims=True);t=t*.45+g*.55;t=(t-t.mean())*1.25+t.mean();k=kante(P,N)[...,None];gr=rausch(P,60,4)[...,None]*.10;c=(t/ t.mean()*.36+gr*.5)*np.array(ton)*(dunkel+.5)+k*np.array([.30,.28,.25])*.9;return np.concatenate([c,np.full(c.shape[:2]+(1,),.93)],-1)
    return f
def rohr(bahn,r,runde=0):
    def f(U,V):
        e=1e-3;p=bahn(V);t=bahn(np.clip(V+e,0,1))-bahn(np.clip(V-e,0,1));t/=np.maximum(nd(t),1e-12);h=np.where(np.abs(t[...,0:1])>.9,np.array([0,1.,0]),np.array([1.,0,0]));a=np.cross(t,h);a/=nd(a);b=np.cross(t,a);th=U*2*np.pi;R=r(V,U) if callable(r) else r;R=np.asarray(R)[...,None] if np.ndim(R) else R;return p+(a*np.cos(th)[...,None]+b*np.sin(th)[...,None])*R
    return f
def schnur(ton,dreh=60,laeng=1):
    def f(u,v,P,N):
        s=.5+.5*np.sin((u*2+v*dreh)*2*np.pi);fa=.5+.5*rausch(np.stack([u*9,v*900,u*0],-1),1,3);c=(.42+.5*s[...,None])*(.8+.3*fa[...,None])*np.array(ton);return np.concatenate([c,np.full(c.shape[:2]+(1,),.99)],-1)
    return f
def holz(u,v,P,N):
    t=probe(HOLZ,u*1.0,v*2.2);t=(t-t.mean())*1.1+t.mean();t=t/t.mean()*np.array([.40,.285,.185]);return np.concatenate([t*(.8+.25*rausch(P,40,8)[...,None]),np.full(t.shape[:2]+(1,),.98)],-1)
def ast(y0,y1,r):
    bahn=lambda V:np.stack([.004*np.sin(V*7+1),y0+(y1-y0)*V,.006*np.sin(V*5)],-1)
    def R(V,U):
        kn=.0035*np.exp(-((V-.62)/.035)**2)+.0025*np.exp(-((V-.2)/.03)**2);return (r*(1.08-.12*V)+kn+.0012*np.sin(U*12.566+V*20))*np.where((V<=.004)|(V>=.996),.03,1)
    return rohr(bahn,R),bahn
def werkzeug(name,kopf,ks,ton,hy,dicke,hoch):
    b=Bau();f,bahn=ast(-.135,.262,.0185);b.dazu(lambda U,V:f(U,V),18,46,(0,.5,.3,.5),holz)
    b.dazu(lambda U,V:kopf(U,V)+np.array([0,hy,ks]),52,40,(0,0,1,.5),steinfarbe(ton,2.0),(0,hy,ks))
    N0=.3
    # Kreuzbindung um Stein und Stiel
    j=0
    for q in(1,-1):
        for o in(-.0105,-.0035,.0035,.0105):
            def loop(V,q=q,o=o):
                th=V*2*np.pi;c,s=np.cos(th),np.sin(th);x=np.sign(c)*np.abs(c)**.55*(dicke+.0045);w=np.sign(s)*np.abs(s)**.8;y=w*(hoch+.012);z=w*q*.030+o*1.0+.004*np.sin(th*2)*.3;return np.stack([x,hy+y,z],-1)
            b.dazu(rohr(loop,.0038),7,40,(N0+j*.05,.5,.05,.5),schnur([.62,.50,.33],36));j+=1
    # Wicklung unter dem Kopf und am Griff
    def wick(y0,y1,n,r):
        return lambda V:np.stack([.004*np.sin((( y0+(y1-y0)*V)+.135)/.397*7+1)+np.cos(V*n*2*np.pi)*r,y0+(y1-y0)*V,.006*np.sin(((y0+(y1-y0)*V)+.135)/.397*5)+np.sin(V*n*2*np.pi)*r],-1)
    b.dazu(rohr(wick(hy-hoch-.062,hy-hoch-.006,9,.0205),.0040),6,170,(.7,.5,.1,.5),schnur([.62,.50,.33],150))
    b.dazu(rohr(wick(-.09,.02,8,.0200),lambda V,U:.0075*(1-.55*np.abs(np.cos(U*2*np.pi)))),7,150,(.8,.5,.1,.5),schnur([.34,.25,.17],20))
    b.fertig(name)
# Axtkopf: vorn (-z) breite Schneide, hinten stumpf
A=[(1,0,-.30,.20),(-1,0,-.30,.20),(1,.1,.12,.23),(-1,-.1,.12,.235),(0,1,.10,.42),(0,-1,.16,.42),(.1,.25,1,.62),(-.2,-.3,1,.66),(0,.1,-1,.86),(.05,.75,-.8,.72),(-.05,-.7,-.85,.74),(.8,.1,-.75,.30),(-.8,-.15,-.75,.30),(.5,.8,.2,.40),(-.5,.8,-.1,.41),(.5,-.8,.1,.40),(-.45,-.85,.2,.41),(.9,.5,.5,.32),(-.9,-.4,.5,.33)]
werkzeug('steinaxt',stein(A,[.115,.105,.125],5,.022),-.012,[1.,.99,.95],.196,.027,.046)
B=[(1,0,.16,.17),(-1,0,.16,.17),(1,0,-.16,.17),(-1,0,-.16,.17),(0,1,.20,.30),(0,1,-.20,.30),(0,-1,.30,.24),(0,-1,-.30,.24),(0,.2,1,1.05),(0,.2,-1,1.1),(.7,.7,.1,.23),(-.7,.7,-.1,.235),(.7,-.7,-.1,.22),(-.7,-.7,.1,.22)]
werkzeug('steinhacke',stein(B,[.150,.130,.165],9,.022),0,[.93,.95,1.],.196,.026,.038)
r=np.random.default_rng(3);C=[]
for i in range(26):
    y=1-2*(i+.5)/26;a=i*2.39996;s=np.sqrt(1-y*y);C.append((s*np.cos(a)+r.normal()*.12,y+r.normal()*.12,s*np.sin(a)+r.normal()*.12,r.uniform(.80,1.0)))
b=Bau();b.dazu(stein(C,[.088,.080,.095],12,.03,60),72,54,(0,0,1,1),steinfarbe([1.06,1.0,.9],1.5),(0,0,0));b.fertig('felsbrocken')
