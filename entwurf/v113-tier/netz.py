# Vom Feld zum fertigen Tiernetz: Oberfläche, zwei Feinheiten, Knochengewichte, Farbmasken, Haarsträhnen. python3 netz.py art
import sys,json,numpy as np,formen as F,fast_simplification as fs
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
import scipy.sparse as sp
art=sys.argv[1];T=F.ALLE[art]();H,Lg=T.mass;R=np.random.default_rng(len(art)*7+3);B=F.BONES;S=Lg/2 # Maßstab
TRI={'pferd':(9000,1700),'hirsch':(7600,1500),'hase':(3600,700)}.get(art,(7000,1400))
P=np.concatenate([np.array([K[0]-K[2]*max(1,K[4]),K[0]+K[2]*max(1,K[4]),K[1]-K[3]*max(1,K[4]),K[1]+K[3]*max(1,K[4])])for K in T.K if not K[7]]);lo=P.min(0)-.02*S;hi=P.max(0)+.02*S;lo[1]=-.006*S
h=Lg/(300 if art=='hirsch' else 250);G=8;n=[int(np.ceil((hi[i]-lo[i])/h/G))*G+1 for i in range(3)]
def feld(p,m=60000):return np.concatenate([F.feld(T,p[i:i+m])for i in range(0,len(p),m)])
ax=[lo[i]+np.arange(n[i])*h for i in range(3)];cg=np.stack(np.meshgrid(*[a[::G]for a in ax],indexing='ij'),-1).reshape(-1,3);cd=feld(cg).reshape([len(a[::G])for a in ax])
V=np.empty(n,'f4')
from scipy.ndimage import zoom
V[:]=np.repeat(np.repeat(np.repeat(cd,G,0),G,1),G,2)[:n[0],:n[1],:n[2]]
nah=np.zeros([s-1 for s in cd.shape],bool);c0=np.stack([cd[i:cd.shape[0]-1+i,j:cd.shape[1]-1+j,k:cd.shape[2]-1+k]for i in(0,1)for j in(0,1)for k in(0,1)]);nah=np.abs(c0).min(0)<h*G*1.25
for i,j,k in np.argwhere(nah):
    s=(slice(i*G,i*G+G+1),slice(j*G,j*G+G+1),slice(k*G,k*G+G+1));g=np.stack(np.meshgrid(ax[0][s[0]],ax[1][s[1]],ax[2][s[2]],indexing='ij'),-1).reshape(-1,3);V[s]=F.feld(T,g).reshape(G+1,G+1,G+1)
for i,j,k in np.argwhere(~nah):V[i*G+1:i*G+G,j*G+1:j*G+G,k*G+1:k*G+G]=cd[i,j,k]
v,f,_,_=marching_cubes(V,0,spacing=(h,h,h));v=v+lo;f=f[:,::-1]
# größtes Stück behalten
from scipy.sparse.csgraph import connected_components
def zus(v,f):
    A=sp.coo_matrix((np.ones(len(f)*3),(f.ravel(),np.roll(f,1,1).ravel())),shape=(len(v),)*2);nc,l=connected_components(A,False);k=np.argmax(np.bincount(l));m=l==k;um=np.cumsum(m)-1;return v[m],um[f[m[f].all(1)]]
v,f=zus(v,f)
nor=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);cen=v[f].mean(1);
if(nor*(cen-v.mean(0))).sum()<0:f=f[:,::-1]
# Gewichte auf dem dichten Netz
def gew(p,m=60000):return np.concatenate([F.feld(T,p[i:i+m],1)[1]for i in range(0,len(p),m)])
W=gew(v);so=.028*S;W=np.exp(-(W-W.min(1,keepdims=True))/so)
# Über Kreuz (links/rechts) nichts mischen
for i,b in enumerate(B):
    if b[-1]in'lr'and len(b)==3:W[(v[:,0]*(1 if b[-1]=='l'else-1))<-.004*S,i]=0
W/=W.sum(1,keepdims=True);A=sp.coo_matrix((np.ones(len(f)*3),(f.ravel(),np.roll(f,1,1).ravel())),shape=(len(v),)*2);A=((A+A.T)>0).astype('f4').tocsr();D1=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1));M=D1@A
for _ in range(14):W=.4*W+.6*(M@W)
baum=cKDTree(v)
zon=np.array([K[8]for K in T.K]);ZT={'':0,'huf':1,'kralle':1,'nase':2,'horn':3,'ohr':0}
def zone(p):
    D=np.stack([F.dist(K,p)if not K[7]else np.full(len(p),9.)for K in T.K],1);i=D.argmin(1);return np.array([ZT[z]for z in zon])[i]
def sm(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
bi={b:i for i,b in enumerate(B)}
def merk(p,n,w,z):
    y,x,zz=p[:,1],p[:,0],p[:,2];bein=sum(w[:,bi[t+s]]for t in('vu','vm','vf','hu','hm','hf')for s in'lr');fu=sum(w[:,bi[t+s]]for t in('vm','vf','hm','hf')for s in'lr');kopf=w[:,bi['kopf']];hals=w[:,bi['hals']]+w[:,bi['hals2']];sw=w[:,bi['schw1']]+w[:,bi['schw2']]
    unten=np.clip(-n[:,1],0,1);J=T.J;nz=T.aug[0][2];zmax=p[z!=3][:,2].max();du=np.zeros(len(p));he=np.zeros(len(p));ws=np.zeros(len(p));mz=kopf*sm(nz+(zmax-nz)*.62,nz+(zmax-nz)*.95,zz)
    if art=='pferd':
        du=np.maximum(sm(.70,.42,y)*(bein>.5),mz*.85);du=np.maximum(du,kopf*sm(1.86,1.93,y));he=np.clip(unten*(1-bein)*.45*(1-kopf),0,1);ws=np.maximum(kopf*np.exp(-(x/.030)**2)*sm(.2,.7,n[:,1]*.6+n[:,2]*.6)*sm(1.42,1.50,y),((p[:,2]<0)&(x>0))*sm(.40,.34,y+.02*np.sin(zz*70)))
    elif art=='hirsch':
        he=np.maximum.reduce([unten*(1-kopf)*sm(.1,.6,unten),bein*.25*(np.abs(x)<.09),sw*.6*(n[:,2]<0),kopf*sm(.0,.5,unten)*.8]);he=np.maximum(he,np.exp(-((zz+.47)/.06)**2-((y-.88)/.09)**2)*.9);du=np.maximum(mz*.75,sm(.40,.10,y)*.35);du=np.maximum(du,hals*sm(.3,-.2,n[:,1])*0)
    elif art in('wolf',):
        he=np.maximum.reduce([bein*.7,unten*(1-kopf)*.9,kopf*sm(.35,-.3,n[:,1])*.95,hals*sm(.0,-.5,n[:,1])*.8]);du=np.maximum.reduce([sm(.35,.9,n[:,1])*(1-bein)*(1-kopf)*.75,sm(.35,.33,y)*(zz<-.45)*.9,kopf*sm(.55,.95,n[:,1])*.35,kopf*sm(.83,.90,y)*.8])
    elif art=='hund':
        he=np.maximum.reduce([fu*.95*sm(.20,.12,y),unten*(1-kopf)*.6,mz,sw*sm(.65,.7,y)]);du=np.maximum.reduce([(np.array([k[8]=='ohr'for k in T.K])[np.stack([F.dist(K,p)if not K[7]else np.full(len(p),9.)for K in T.K],1).argmin(1)])*.8,sm(.3,.9,n[:,1])*(1-bein)*(1-kopf)*(np.abs(zz+.03)<.2)*.35]);ws=np.maximum(kopf*np.exp(-(x/.012)**2)*(n[:,1]>.2),np.exp(-(x/.05)**2)*(zz>.16)*(kopf<.5)*sm(.2,.8,n[:,2]))
    elif art=='keiler':he=np.maximum(kopf*.35*sm(.6,.9,zz),(1-kopf)*sm(.2,.8,n[:,1])*.35);du=np.maximum.reduce([bein*.8*sm(.30,.16,y),kopf*sm(.60,.64,y)*.6])
    elif art=='baer':he=np.maximum(kopf*sm(.95,1.12,zz)*.9,hals*.25);du=np.maximum(bein*.55*sm(.55,.2,y),unten*.3)
    elif art=='hase':he=np.maximum.reduce([unten*.95,sw*(n[:,1]<.5),kopf*unten]);du=np.maximum(kopf*sm(.34,.37,y),sw*(n[:,1]>.5)*.9)
    ao=np.clip(np.stack([F.feld(T,p+n*d)/d for d in(.02*S,.05*S,.11*S)]).mean(0),0,1)
    return np.stack([du,he,ao,ws],1).clip(0,1)
def flussr(p,n,w):
    bein=sum(w[:,bi[t+s]]for t in('vu','vm','vf','hu','hm','hf')for s in'lr')[:,None];sw=(w[:,bi['schw1']]+w[:,bi['schw2']])[:,None];d=np.array([[0,-.35,-1.]])*(1-bein)*(1-sw)+np.array([[0,-1.,-.1]])*bein+np.array([[0,-.9,-.5]])*sw;d=d-n*(d*n).sum(1,keepdims=True);return d/np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6)
TE=[] # Teile: Punkte, Normalen, Gewichte, Maske, Art, Fluss, uv, Dreiecke
def flaeche(ziel):
    q,g=fs.simplify((v*.1/S).astype('f4'),f.astype('i4'),target_count=ziel,agg=5);q=q*10*S;d=F.feld(T,q.astype(float));n=F.grad(T,q.astype(float),.003*S);q=q-n*np.clip(d,-.006*S,.006*S)[:,None];fn=np.cross(q[g[:,1]]-q[g[:,0]],q[g[:,2]]-q[g[:,0]]);
    if((fn*n[g].mean(1)).sum()<0):g=g[:,::-1]
    w=W[baum.query(q)[1]];z=zone(q);return dict(p=q,n=n,w=w,m=merk(q,n,w,z),z=z,fl=flussr(q,n,w),uv=np.zeros((len(q),2)),f=g)
def augen(sg):
    c,r=T.aug;o=[]
    for s in(1,-1):
        aus=np.array([s*.86,.14,.5]);aus/=np.linalg.norm(aus);a=np.cross([0,1,0],aus);a/=np.linalg.norm(a);b=np.cross(aus,a);p=[];uv=[];ff=[];RI=6 if sg else 3;SE=12 if sg else 7
        for i in range(RI+1):
            th=i/RI*1.75
            for j in range(SE):
                ph=j/SE*2*np.pi;d=aus*np.cos(th)+(a*np.cos(ph)+b*np.sin(ph))*np.sin(th);p.append(np.array([s*c[0],c[1],c[2]])-aus*r*.12+d*r);uv.append([.5+np.cos(ph)*np.sin(min(th,1.57))*.5,.5+np.sin(ph)*np.sin(min(th,1.57))*.5])
                if i<RI:k=i*SE+j;l=i*SE+(j+1)%SE;ff+=[[k,k+SE,l],[l,k+SE,l+SE]]
        p=np.array(p);n=p-(np.array([s*c[0],c[1],c[2]])-aus*r*.12);n/=np.linalg.norm(n,axis=1,keepdims=True);ff=np.array(ff);fn=np.cross(p[ff[:,1]]-p[ff[:,0]],p[ff[:,2]]-p[ff[:,0]])
        if(fn*n[ff].mean(1)).sum()<0:ff=ff[:,::-1]
        w=np.zeros((len(p),len(B)));w[:,bi['kopf']]=1;m=np.zeros((len(p),4));m[:,2]=1;o.append(dict(p=p,n=n,w=w,m=m,z=np.full(len(p),4),fl=np.tile([0,-1.,0],(len(p),1)),uv=np.array(uv),f=ff))
    return o
# Haarstreifen: Weg aus Punkten, Breite, Richtung quer. raus drückt sie aus dem Körper
def streifen(weg,br,quer,nor,wk,farbe=(1,0,1,0),spalte=None,v0=0.,v1=1.,druck=.004):
    weg=np.array(weg,float);k=len(weg)
    if druck is not None:
        for _ in range(4):
            d=F.feld(T,weg);g=F.grad(T,weg,.006*S);m=d<druck*S;weg[m]+=g[m]*(druck*S-d[m])[:,None]
    q=np.array(quer,float);q/=np.linalg.norm(q);b=np.linspace(1,.75,k)[:,None]*br/2;p=np.concatenate([weg-q*b,weg+q*b]);c=spalte if spalte is not None else R.integers(4);t=np.linspace(v0,v1,k);uv=np.concatenate([np.stack([np.full(k,c/4+.01),t],1),np.stack([np.full(k,c/4+.24),t],1)]);ff=[]
    for i in range(k-1):ff+=[[i,i+k,i+1],[i+1,i+k,i+k+1]]
    n=np.tile(np.array(nor,float)/np.linalg.norm(nor),(2*k,1));w=wk(np.concatenate([weg,weg]))if callable(wk)else np.tile(wk,(2*k,1));m=np.tile(farbe,(2*k,1)).astype(float);fl=np.gradient(weg,axis=0);fl/=np.maximum(np.linalg.norm(fl,axis=1,keepdims=True),1e-9)
    return dict(p=p,n=n,w=w,m=m,z=np.full(2*k,5),fl=np.concatenate([fl,fl]),uv=uv,f=np.array(ff))
def wn(p):return W[baum.query(p)[1]]
def einw(b):
    w=np.zeros(len(B));w[bi[b]]=1;return w
def zusam(L):
    o=0;r={k:np.concatenate([l[k]for l in L])for k in('p','n','w','m','z','fl','uv')};ff=[]
    for l in L:ff.append(l['f']+o);o+=len(l['p'])
    r['f']=np.concatenate(ff);return r
def haare(fein):
    L=[]
    if art=='pferd':
        N=150 if fein else 30;kamm=np.array([[0,1.485,.40],[0,1.60,.58],[0,1.745,.77],[0,1.875,.93],[0,1.905,.985]]);sl=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(kamm,axis=0),axis=1))]);sl/=sl[-1];t=np.interp(np.linspace(0,1,N),sl,np.linspace(0,1,5))
        for i,q in enumerate(t):
            c=np.array([np.interp(q*4,range(5),kamm[:,a])for a in range(3)]);c[1]-=.018;l=(.32-.10*q)*(.75+.5*R.random());s=1 if i%5<3 else-1;z=c[2]+(R.random()-.5)*.03;vz=-.10+.10*R.random();weg=[c,c+[s*.045,.012,vz*.2],c+[s*.085,-l*.30,vz*l*1.2],c+[s*.115,-l*.68,vz*l*2.2],c+[s*.125,-l,vz*l*3]];
            ww=wn(np.array([[s*.05,c[1]-.05,c[2]]]))[0];L.append(streifen(weg,.085 if fein else .19,[0,.35,1],[s*.9,.45,0],ww,druck=.008+.018*R.random()))
        for i in range(12 if fein else 4):
            x=(R.random()-.5)*.05;l=.17+.09*R.random();L.append(streifen([[x*.5,1.895,.985],[x,1.88,1.04],[x*1.4,1.80,1.09],[x*1.6,1.88-l,1.14]],.045 if fein else .07,[1,0,.1],[0,.5,.9],einw('kopf'),druck=.014))
        for i in range(56 if fein else 12):
            a=R.random()*2*np.pi;q=R.random()*.55;c=np.array([0,1.37-.17*q/.55*1.0,-.73-.13*q/.55]);l=(.80-.35*q)*(.8+.3*R.random());d=np.array([np.cos(a),0,np.sin(a)]);o=d*(.018+.03*R.random());y0=c[1]
            weg=[c+o*.4,c+o+[0,-.06,-.07],c+o*1.8+[0,-.22,-.12],c+o*2.2+[0,-.22-(l-.22)*.5,-.12],c+o*1.8+[0,-l,-.10]]
            def wt(p,y0=y0):
                r=np.zeros((len(p),len(B)));k=np.clip((1.22-p[:,1])/.35,0,1);r[:,bi['schw1']]=1-k;r[:,bi['schw2']]=k;return r
            L.append(streifen(weg,.075 if fein else .16,[-np.sin(a),0,np.cos(a)],d*[1,0,1]+[0,.35,-.4],wt,druck=None))
        for b in('vf','hf'):
            for s in'lr':
                j=np.array(T.J[b+s])
                for i in range(7 if fein else 0):
                    a=np.pi+ (i/6-.5)*2.4;d=np.array([np.sin(a),0,np.cos(a)]);L.append(streifen([j+d*.034+[0,-.01,0],j+d*.050+[0,-.05,.005],j+d*.055+[0,-.10,.02]],.04,[d[2],0,-d[0]],d+[0,.2,0],einw(b+s),druck=None))
        return L
    # Fellbüschel: [Länge, Breite, Zahl]
    l,b,N={'wolf':(.058,.040,1150),'baer':(.090,.066,1300),'keiler':(.050,.034,1150),'hund':(.022,.020,560),'hirsch':(.022,.020,560),'hase':(.0135,.0110,420)}[art]
    q=TE[0]if fein else TE[1];tr=q['f'][(q['z'][q['f']]==0).all(1)];ar=np.linalg.norm(np.cross(q['p'][tr[:,1]]-q['p'][tr[:,0]],q['p'][tr[:,2]]-q['p'][tr[:,0]]),axis=1);ce=q['p'][tr].mean(1);w=q['w'][tr].mean(1);m=q['m'][tr].mean(1);n=q['n'][tr].mean(1);n/=np.linalg.norm(n,axis=1,keepdims=True);fl=q['fl'][tr].mean(1);fl/=np.maximum(np.linalg.norm(fl,axis=1,keepdims=True),1e-6)
    bein=sum(w[:,bi[t+s]]for t in('vu','vm','vf','hu','hm','hf')for s in'lr');ko=w[:,bi['kopf']];ha=w[:,bi['hals']]+w[:,bi['hals2']];sw=w[:,bi['schw1']]+w[:,bi['schw2']]
    la=1-.72*bein-.72*ko+.35*ha+.45*sw
    if art=='keiler':la=la+1.0*sm(.75,1,n[:,1])*(1-ko)*(1-bein)
    if art=='hirsch':la=la*(1+1.4*ha*sm(.4,-.4,n[:,1]))
    vorn=ko*(ce[:,2]>T.aug[0][2]-.02*S);pr=ar*(1-vorn)*(1-.8*bein)*(1+ha+2*sw)
    if not fein:N=N//7;l*=1.3;b*=2.1
    for i in R.choice(len(tr),N,p=pr/pr.sum(),replace=True):
        r=R.random(3);r/=r.sum();c=(q['p'][tr[i]]*r[:,None]).sum(0);N0=n[i];d=fl[i]+(R.random(3)-.5)*.35;d-=N0*(d@N0);d/=np.linalg.norm(d);quer=np.cross(d,N0);le=l*la[i]*(.7+.6*R.random());hb=.16+.20*R.random();L.append(streifen([c-N0*.004*S-d*le*.25,c+d*le*.35+N0*le*hb*.55,c+d*le+N0*le*hb],b*(.75+.5*R.random())*max(.55,min(1.2,la[i])),quer+N0*(R.random()-.5)*.8,N0+d*.15,w[i],m[i],druck=None))
    return L
TE.append(flaeche(TRI[0]));TE.append(flaeche(TRI[1]));kn=TE[0];kf=TE[1]
nahe=zusam([kn]+augen(1));nh=zusam(haare(1));fern=zusam([kf]+augen(0));fh=zusam(haare(0))
# Zubehör sitzt genau auf dem Körper: Bänder und Decken als dünne Schale über dem Feld
def schale(fn,bb,h,art9,ziel,knoch=None):
    bb=np.array(bb,float);ax=[np.arange(bb[0][i],bb[1][i]+h,h)for i in range(3)];g=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3);d=np.concatenate([fn(g[i:i+60000])for i in range(0,len(g),60000)]).reshape([len(a)for a in ax]);d[[0,-1]]=1;d[:,[0,-1]]=1;d[:,:,[0,-1]]=1
    p,q,_,_=marching_cubes(d,0,spacing=(h,)*3);p=p+bb[0];q=q[:,::-1];fn2=np.cross(p[q[:,1]]-p[q[:,0]],p[q[:,2]]-p[q[:,0]]);e=.6*h;gr=np.stack([fn(p+np.eye(3)[i]*e)-fn(p-np.eye(3)[i]*e)for i in range(3)],1);gr/=np.maximum(np.linalg.norm(gr,axis=1,keepdims=True),1e-9)
    if(fn2*gr[q].mean(1)).sum()<0:q=q[:,::-1]
    bs=cKDTree(p);p2,q2=fs.simplify((p*.1/S).astype('f4'),q.astype('i4'),target_count=ziel,agg=5);p2=p2*10*S;n=gr[bs.query(p2)[1]];fnn=np.cross(p2[q2[:,1]]-p2[q2[:,0]],p2[q2[:,2]]-p2[q2[:,0]])
    if(fnn*n[q2].mean(1)).sum()<0:q2=q2[:,::-1]
    w=np.tile(einw(knoch),(len(p2),1))if knoch else wn(p2);m=np.zeros((len(p2),4));m[:,2]=1;return dict(p=p2,n=n,w=w,m=m,z=np.full(len(p2),art9),fl=np.tile([0,-1.,0],(len(p2),1)),uv=np.zeros((len(p2),2)),f=q2)
def band(p,c,ri,b,d):ri=np.array(ri,float);ri/=np.linalg.norm(ri);return np.maximum(F.feld(T,p)-d,np.abs((p-np.array(c))@ri)-b)
def zubehoer():
    r={}
    if art=='pferd':
        Q=F.Tier();Q.boden=0
        Q.k((0,1.475,.20),(0,1.465,-.16),.075,.085,'brust',1.5,k=.03).k((0,1.50,-.20),(0,1.56,-.27),.10,.055,'brust',1.7,k=.05).k((0,1.50,.22),(0,1.585,.245),.075,.045,'brust',1.2,k=.04).e((0,1.60,.25),.035,'brust',1.1,k=.02)
        def koerp(p):return F.feld(T,p)
        def sitz(p):return np.maximum(F.feld(Q,p),-(koerp(p)-.006))
        def blatt(p):
            y,z=p[:,1],p[:,2];return np.maximum.reduce([koerp(p)-.034,-(koerp(p)-.008),np.abs(z-.02-(1.4-y)*.10)-(.17+.0*y),.93-y,y-1.50])
        def decke(p):y,z=p[:,1],p[:,2];return np.maximum.reduce([koerp(p)-.016,np.abs(z+.02)-.31,1.02-y])
        def gurt(p):return band(p,(0,1.1,.16),(0,.12,1),.035,.012)
        def zaum(p):
            k=F.feld(T,p);ko=np.array([0,1.765,1.01]);ri=np.array([0,-.72,.69]);t=(p-ko)@ri;b=np.minimum.reduce([np.abs(t-.30)-.012,np.abs(t-.045)-.012,np.maximum(np.abs(np.abs(p[:,0])*.0+(p-ko)@np.array([0,.69,.72])+.030)-.011,np.abs(t-.20)-.235)]);return np.maximum.reduce([k-.007,b,1.38-p[:,1],.93-p[:,2]])
        def zuegel(p):
            o=np.full(len(p),9.)
            for s in(1,-1):
                w=np.array([[s*.062,1.455,1.30],[s*.105,1.44,1.05],[s*.135,1.52,.72],[s*.10,1.57,.44],[s*.02,1.605,.28]])
                for a,b in zip(w[:-1],w[1:]):ab=b-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);o=np.minimum(o,np.linalg.norm(p-a-t[:,None]*ab,axis=1)-.0085)
            return o
        def buegel(p):
            o=np.full(len(p),9.)
            for s in(1,-1):
                x=s*.375;a=np.array([s*.335,1.36,.06]);b=np.array([x,.86,.10]);ab=b-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);q=np.abs(p-a-t[:,None]*ab);o=np.minimum(o,np.maximum(q[:,0]-.006,np.hypot(q[:,1],q[:,2])*1.-.016))
            return o
        def eisen(p):
            o=np.full(len(p),9.)
            for s in(1,-1):
                c=np.array([s*.378,.79,.10]);q=p-c;o=np.minimum(o,np.hypot(np.hypot(q[:,0],np.maximum(q[:,1],-.055)*1.0)-.062,q[:,2])-.0085);o=np.minimum(o,np.maximum.reduce([np.abs(q[:,1]+.058)-.008,np.abs(q[:,0])-.060,np.abs(q[:,2])-.022]))
            return o
        L=[schale(sitz,[[-.25,1.38,-.40],[.25,1.68,.36]],.0085,6,1100,'brust'),schale(blatt,[[-.42,.88,-.26],[.42,1.55,.32]],.0085,6,1500),schale(decke,[[-.42,.95,-.40],[.42,1.52,.36]],.0085,7,800),schale(gurt,[[-.36,.70,-.02],[.36,1.52,.86]],.0085,6,700),schale(buegel,[[-.42,.80,.0],[.42,1.42,.17]],.006,6,160,'brust'),schale(eisen,[[-.47,.68,.05],[.47,.88,.15]],.006,8,360,'brust')]
        r['sattel']=zusam(L);r['zaum']=zusam([schale(zaum,[[-.14,1.36,.88],[.14,1.94,1.46]],.0055,6,900),schale(zuegel,[[-.16,1.40,.32],[.16,1.68,1.34]],.007,6,420)])
    if art=='hund':
        q=.84;c=np.array(T.J['hals2'])+np.array([0,.0,.012]);ri=(0,.55,.83);r['band']=zusam([schale(lambda p:band(p,c,ri,.011,.0065),[[-.12,.44,.20],[.12,.72,.46]],.0032,9,420),schale(lambda p:np.maximum(np.hypot(p[:,0],p[:,1]-(c[1]-.088))-.013,np.abs(p[:,2]-(c[2]+.052))-.003),[[-.03,c[1]-.11,c[2]+.03],[.03,c[1]-.06,c[2]+.07]],.0022,8,90,'hals2')])
        def weste(p):
            y,z=p[:,1],p[:,2];k=F.feld(T,p);return np.maximum.reduce([k-.013,np.abs(z-.045)-.125,.355-y+(.0)*z])
        def riem(p):return np.maximum(F.feld(T,p)-.017,np.minimum(np.abs(p[:,2]-.125)-.010,np.abs(p[:,2]+.035)-.010))
        r['weste']=zusam([schale(weste,[[-.17,.33,-.10],[.17,.62,.20]],.0048,7,700),schale(riem,[[-.17,.33,-.10],[.17,.62,.20]],.0048,6,500)])
    return r
# In eine Datei: alle Punkte hintereinander, vier Bereiche
teile=dict(nah=nahe,nahH=nh,fern=fern,fernH=fh);teile.update(zubehoer());A=zusam(list(teile.values()));k0=0;t={}
for k,q in teile.items():t[k]=[k0,q['f'].size];k0+=q['f'].size
w=A['w'];o=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,o,1);ww/=ww.sum(1,keepdims=True);wq=np.floor(ww*255).astype(int);wq[:,0]+=255-wq.sum(1);nn=len(w);assert nn<65536
s=np.abs(A['p']).max(0)
def i8(a):return np.clip(np.round(a*127),-127,127).astype('i1')
nq=np.zeros((nn,4),'i1');nq[:,:3]=i8(A['n']);fq=np.zeros((nn,4),'i1');fq[:,:3]=i8(A['fl']);fq[:,3]=A['z']
pq=np.zeros((nn,4),'<i2');pq[:,:3]=np.round(A['p']/s*32767)
hd=dict(n=nn,i=int(A['f'].size),s=[float(x)for x in s],t=t,g=[[round(float(x),4)for x in T.J[b]]for b in B],e=[-1 if F.ELT[b]is None else B.index(F.ELT[b])for b in B],b=B,H=T.H,au=[*T.aug[0],T.aug[1]]);j=json.dumps(hd,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
with open(f'out_{art}.bin','wb')as fo:
    fo.write(len(j).to_bytes(4,'little')+j+pq.tobytes()+nq.tobytes()+(A['uv'].clip(0,1)*65535).astype('<u2').tobytes()+o.astype('u1').tobytes()+wq.astype('u1').tobytes()+np.round(A['m']*255).astype('u1').tobytes()+fq.tobytes()+A['f'].astype('<u2').tobytes())
print(art,nn,{k:q[1]//3 for k,q in t.items()},len(v),'groesse',np.round(A['p'].min(0),2),np.round(A['p'].max(0),2))
