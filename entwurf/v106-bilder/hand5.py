# Hand v2 (MakeHuman CC0): feines Netz, Finger und Daumen legen sich an den Griff, Handschuhmaske, eingerechnete Schatten, Ärmel mit Falten
src=open('/tmp/claude-0/s/955239040323/scratchpad/bau/hand2.py').read()
exec(src[:src.index("o={'posen':{}}")].replace("A.save(OUT+'hand.webp',quality=84,method=6);A.save(OUT+'hand.png')","A.save(OUT+'hand4.png')"))
rng=np.random.default_rng(5);nd=np.linalg.norm
# ---- Finger an einen runden Griff (Achse y, Halbmesser rc) legen
def kn_lage(a,kn):
    return R_@(f.J['finger3-1.R']-w0)*S9
def seg(p,d,l,t=.55):q=p+d*l*t;return np.hypot(q[0],q[2])
def griff(rc,kn,yf,dau_y,dau1,kurz=(0,0,0,0),rt=.0118,endw=None):
    f.rot={};off=np.array(kn)-R_@(f.J['finger3-1.R']-w0)*S9
    H=lambda b,e=0:(R_@(f.ort(b,e)-w0))*S9+off
    RF=[.0100,.0088,.0078]
    for i in range(4):
        w=np.radians(8)
        for g in(1,2,3):
            b='finger%d-%d.R'%(i+2,g);p=H(b);l=nd(H(b,1)-p);best=None;lo=w+np.radians(4 if g>1 else -6);r=rc+RF[g-1]*[1,1.03,1,.86][i]
            for a in np.arange(lo,lo+np.radians([80,108,75][g-1]),.012):
                y=yf[i]*(1 if g==1 else .5);d=np.array([-np.sin(a),y,-np.cos(a)]);d/=nd(d);e=abs(seg(p,d,l)-r)+.35*abs(seg(p,d,l,1.)-r)+(.0002*(a-lo))
                if best is None or e<best[0]:best=(e,a,d)
            w=best[1]+kurz[i]*.0;dreh_auf(b,best[2])
    if dau1=='such':
        p=H('finger1-1.R');l=nd(H('finger1-1.R',1)-p);best=None
        for u in np.linspace(-.9,.35,40):
            for yv in(.25,.4,.55):
                d=np.array([u,yv,-np.sqrt(max(.05,1-u*u))]);d/=nd(d);e=abs(seg(p,d,l,1.)-(rc+rt+.0035))+.6*max(0,rc+rt+.002-seg(p,d,l,.6))+.0025*abs(yv-.35)
                if best is None or e<best[0]:best=(e,d)
        dau1=best[1];sp=p+dau1*l;t0=np.degrees(np.arctan2(-dau1[0],-dau1[2]))
    else:t0=100
    dreh_auf('finger1-1.R',dau1)
    t=np.radians(t0+55 if t0!=100 else 100)
    for g in(2,3):
        b='finger1-%d.R'%g;p=H(b);l=nd(H(b,1)-p);best=None
        for a in np.arange(t-np.radians(75),t,.012):
            d=np.array([-np.sin(a),dau_y[g-2],-np.cos(a)]);d/=nd(d);e=abs(seg(p,d,l)-(rc+rt*(1 if g==2 else .82)))+.3*abs(seg(p,d,l,1.)-(rc+rt*.8))
            if best is None or e<best[0]:best=(e,a,d)
        t=best[1];dreh_auf(b,best[2])
    v=f.pose(f.c,W);m=R_@(f.J['finger3-1.R']-w0);P=((v-w0)@R_.T-m)*S9+np.array(kn);return P,-m*S9+np.array(kn)
def dick(rc):
    z=-.0125-.5*(rc-.015);x=rc+.0195;return griff(rc,[x,-.006,z],[.10,.03,-.05,-.12],[-.18,-.3] if rc<.03 else [.1,.0],'such')
RCS={'griff':.0150,'g22':.022,'g32':.032,'g45':.045,'g60':.060,'g85':.085,'zug':.0085}
GR={'griff':lambda:griff(.0150,[.0350,-.006,-.0125],[.10,.03,-.05,-.12],[-.18,-.3],'such'),**{k:(lambda c=c:dick(c)) for k,c in RCS.items() if k[1:].isdigit()},
 'zug':lambda:griff(.0085,[.030,-.008,-.009],[.10,.03,-.05,-.12],[-.25,-.35],(-.52,.28,-.80)),
 'faust':lambda:griff(.0062,[.029,-.010,-.006],[.05,.01,-.03,-.07],[-.55,-.7],(-.50,.16,-.85),rt=.0215),
 'flach':lambda:pose(*POSEN['flach']),'offen':lambda:pose(*POSEN['offen'])}
# ---- Abstand zum Handschuhrand (positiv = Handschuh)
f.rot={};C=f.c;SD=np.full(NV,.02);dom=np.zeros(NV);fw=np.zeros((NV,5))
for i in range(5):
    bs=['finger%d-%d.R'%(i+1,g) for g in(1,2,3)];fw[:,i]=sum(W[:,BI[b]] for b in(bs if i else bs[1:]))
wer=fw.argmax(1);viel=fw.max(1)
for i in range(5):
    g=1 if i else 2;b='finger%d-%d.R'%(i+1,g);j,e=f.J[b],f.E[b];d=(e-j);l=nd(d);d/=l;t=(C-j)@d*S9;rand=l*S9*(.80 if i else .52);m=(wer==i)&(viel>.35);SD[m]=np.clip(rand-t[m],-.024,.02)
# Relief des Handschuhs in Ruhelage: Knöchel, Rillen zwischen den Sehnen, Falten am Daumenballen und Handgelenk
RQ=(C-w0)@R_.T*S9;KN=[R_@(f.J['finger%d-1.R'%k]-w0)*S9 for k in(2,3,4,5)];RE=np.zeros(NV);DU=np.ones(NV);rN=normalen(RQ,B['fvert'][(B['group']==0)]);ruck=np.clip(rN[:,0]*1.6-.1,0,1)
for k in KN:q=RQ-k;RE+=ruck*.0030*np.exp(-((q[:,1]/.0068)**2+(q[:,2]/.0095)**2))
for a,b in zip(KN,KN[1:]):
    m=(a+b)/2;e=m*.42;d=e-m;t=np.clip(((RQ-m)@d)/(d@d),-.12,1);x=RQ-m-t[:,None]*d;x[:,0]*=.15;w=np.exp(-(nd(x,axis=1)/.0024)**2)*ruck*(1-t*.6);RE-=.0016*w;DU-=.38*w
j=R_@(f.J['finger1-2.R']-w0)*S9;q=RQ-j;RE+=.0018*np.exp(-(nd(q,axis=1)/.010)**2)
z=RQ[:,2];fal=np.abs(np.sin(z*330+RQ[:,1]*60))*np.exp(-((z+.002)/.016)**2);RE-=.0013*fal;DU-=.3*fal**3
# ---- Verfeinern (Catmull-Clark), Werte je Punkt laufen mit
class Netz:
    def __init__(s,F):
        s.F=F;E=np.concatenate([F[:,[a,(a+1)%4]] for a in range(4)]);Es=np.sort(E,1);s.E,s.inv,s.cnt=np.unique(Es,axis=0,return_inverse=True,return_counts=True);s.inv=s.inv.reshape(-1);s.n=len(F)
    def glatt(s,V,scharf=False):
        F,E,n=s.F,s.E,len(V);fp=V[F].mean(1);nE=len(E);fs=np.zeros((nE,V.shape[1]));np.add.at(fs,s.inv,np.tile(fp,(4,1)));mid=V[E].mean(1);rand=s.cnt==1
        ep=np.where(rand[:,None],mid,(mid*2+fs)/4)
        if scharf:return np.concatenate([V,mid,fp])
        val=np.zeros(n);Q=np.zeros_like(V);Rm=np.zeros_like(V);cf=np.zeros(n)
        for a in range(4):np.add.at(Q,F[:,a],fp);np.add.at(cf,F[:,a],1)
        for a in(0,1):np.add.at(Rm,E[:,a],mid);np.add.at(val,E[:,a],1)
        c=np.maximum(cf,1)[:,None];k=np.maximum(val,1)[:,None];vp=(Q/c+2*Rm/k+(k-3)*V)/k
        rb=np.zeros(n);S=np.zeros_like(V)
        for a in(0,1):np.add.at(rb,E[rand,a],1);np.add.at(S,E[rand,a],mid[rand])
        ir=rb>0;vp[ir]=(S[ir]/rb[ir,None]+V[ir])/2;return np.concatenate([vp,ep,fp])
    def flaechen(s,n):
        F=s.F;m=s.n;e=lambda a:n+s.inv[a*m:(a+1)*m];c=n+len(s.E)+np.arange(m);return np.concatenate([np.stack([F[:,a],e(a),c,e((a+3)%4)],1) for a in range(4)])
viel0=viel
exec(open('/tmp/claude-0/s/955239040323/scratchpad/bau/loeser.py').read())
us=np.unique(fv);rm=-np.ones(NV,int);rm[us]=np.arange(len(us));F0=rm[fv];uu=np.unique(fu);ru=-np.ones(len(uv),int);ru[uu]=np.arange(len(uu));U0=ru[fu];UV0=uv[uu]
NZ=Netz(F0);NU=Netz(U0);F1=NZ.flaechen(len(us));U1=NU.flaechen(len(uu));UV1=NU.glatt(UV0,True);SD1=NZ.glatt(SD[us][:,None])[:,0];RE1=NZ.glatt(RE[us][:,None])[:,0];DU1=NZ.glatt(DU[us][:,None])[:,0]
def schatten(P,N,F,rc): # Anteil freier Himmel je Punkt, der Griff verdeckt mit
    T=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]);A,Bb,Cc=P[T[:,0]],P[T[:,1]],P[T[:,2]];e1,e2=Bb-A,Cc-A;k=40;o=np.zeros(len(P))
    g=np.arange(k)+.5;ph=np.arccos(1-2*g/k);th=np.pi*(1+5**.5)*g;D=np.stack([np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)],1)
    for d in D:
        c=N@d;an=np.where(c>.05)[0]
        if not len(an):continue
        O=P[an]+N[an]*.0012;q=np.cross(d,e2);det=(e1*q).sum(1);ok=np.abs(det)>1e-12;inv=1/np.where(ok,det,1)
        for s0 in range(0,len(an),500):
            Oo=O[s0:s0+500];tv=Oo[:,None]-A[None];u=(tv*q).sum(2)*inv;r=np.cross(tv,e1[None]);v=(r@d)*inv;t=(r*e2).sum(2)*inv;h=((u>=0)&(v>=0)&(u+v<=1)&(t>1e-4)&(t<.05)&ok).any(1)
            if rc:
                b=(Oo[:,[0,2]]@d[[0,2]]);aa=(d[[0,2]]**2).sum();cc=(Oo[:,[0,2]]**2).sum(1)-rc*rc;di=b*b-aa*cc;h|=(di>0)&(-b>0)&(cc>-1e-5)
            o[an[s0:s0+500]]+=c[an[s0:s0+500]]*~h
    ges=np.maximum((np.maximum(N@D.T,0)*((N@D.T)>.05)).sum(1),1e-6);return o/ges
o={'posen':{}};roh=b'';AUS={}
def eine(n):
    P,wr=greif(RCS[n]) if n in RCS else GR[n]();Q=P[us];N=normalen(Q,F0);ao=schatten(Q,N,F0,RCS.get(n,0)*.97);Q1=NZ.glatt(Q);ao1=NZ.glatt(ao[:,None])[:,0]
    N1=normalen(Q1,F1);h=np.clip((SD1+.0004)/.0016,0,1);h=h*h*(3-2*h)*0;Q1=Q1+N1*(h*(.0013+RE1))[:,None];ao1=ao1*(1-h+h*np.clip(DU1,.3,1));N1=normalen(Q1,F1)
    if n in RCS:
        rc=RCS[n];rr_=np.hypot(Q1[:,0],Q1[:,2]);tief=rc-rr_;innen=(tief>0)&(tief<.0022);print('   tiefste Stelle mm',round(tief.max()*1000,1),'Anteil drin',round(innen.mean(),3))
        # Haut gibt nach: was drin steckt, legt sich auf die Oberfläche
        f_=np.where(innen,rc/np.maximum(rr_,1e-4),1);Q1[:,0]*=f_;Q1[:,2]*=f_;N1=normalen(Q1,F1)
    p=np.stack([F1.reshape(-1),U1.reshape(-1)],1);u,inv=np.unique(p,axis=0,return_inverse=True);inv=inv.reshape(-1,4);t=np.concatenate([inv[:,[0,1,2]],inv[:,[0,2,3]]]);a=u[:,0]
    erg=(Q1[a],N1[a],ao1[a],wr),t,UV1[u[:,1]],0*SD1[a]-.02
    r=np.hypot(Q1[:,0],Q1[:,2]);print(n,'Griffabstand',r[np.abs(Q1[:,1])<.04].min().round(4),'Punkte',len(a),'Dreiecke',len(t),'Schatten',ao.min().round(2),ao.mean().round(2),'Handgelenk',np.round(wr,3))
    return n,erg
import multiprocessing as mp
with mp.get_context('fork').Pool(3) as po:
    for n,(a_,T_,UV_,S_) in po.imap(eine,['g85','g60','g45','g32','g22','griff','zug','faust','flach','offen'],1):AUS[n]=a_
# ---- Ärmel: Bündchen mit Naht, darüber gestauchte Falten; y zeigt zum Ellbogen
nt,ny=60,92;th=np.linspace(0,2*np.pi,nt+1);yy=np.concatenate([[.016,.004,-.002,-.004,-.002],np.linspace(.004,.040,9),[.0425,.0445,.047],.047+(.74-.047)*np.linspace(.01,1,ny-17)**1.25]);ny=len(yy)
TH,Y=np.meshgrid(th,yy);c1,s1=np.cos(TH),np.sin(TH);bund=np.array([1 if i<14 else 0 for i in range(ny)])[:,None]
base=np.interp(yy,[0,.045,.12,.3,.74],[.0345,.0350,.0415,.050,.066])[:,None]*np.ones_like(TH)
def ridge(x):return 1-np.abs(np.sin(x))
fa=ridge(Y*46+1.5*np.sin(TH+Y*13)+.9*np.sin(2*TH+1.7+Y*21))**2.2*(.6+.4*np.sin(TH*1+2.2+Y*9))+.55*ridge(Y*31-1.9*np.sin(TH+2.4+Y*7)+.8*np.sin(3*TH+Y*15))**2.6*(.5+.5*np.sin(TH-1+Y*16))+.35*np.sin(TH*2+Y*24+1)*np.sin(Y*37+TH)
am=np.interp(yy,[.047,.06,.10,.2,.74],[0,.0095,.0118,.0105,.0130])[:,None];rr=base+am*(fa-.35)
rr[:14]=.0368+.0003*np.sin(TH[:14]*2);rr[0]=.0285;rr[1]=.0300;rr[2]=.0322;rr[3]=.0345;rr[4]=.0364;rr[5]=.0372;rr[6]=.0366;rr[12]=.0366;rr[13]=.0372;rr[14]=.0362;rr[15]=.0349;rr[16]=.0362
rr[:16]+=(.0011*np.exp(-((TH[:16]-2.2)/.05)**2)+.0011*np.clip((2.2-TH[:16])/.02,0,1)*np.clip((TH[:16]-1.45)/.02,0,1)) # Lasche des Bündchens
V=np.stack([rr*c1*1.04,Y,rr*s1*.94],2).reshape(-1,3);V[:,0]+=.010*np.sin(V[:,1]*5)*0
n1=nt+1;G=np.array([[k*n1+i,k*n1+i+1,(k+1)*n1+i+1,(k+1)*n1+i] for k in range(ny-1) for i in range(nt)]);G=G[:,::-1]
NA=normalen(V,G);na=NA.reshape(ny,n1,3);m=na[:,0]+na[:,-1];m/=np.maximum(nd(m,axis=1,keepdims=True),1e-9);na[:,0]=na[:,-1]=m;NA=na.reshape(-1,3)
if (NA*V*[1,0,1]).sum(1)[40*n1:].mean()<0:G=G[:,::-1];NA=-NA
lap=np.clip(.60+(fa-.35)*.95,.2,1);lap[:16]=np.array([.25,.35,.55,.8,1,1,.95,1,1,1,1,1,.95,1,.75,.5])[:,None];AA=lap.reshape(-1);TA=np.concatenate([G[:,[0,1,2]],G[:,[0,2,3]]])
UA=np.stack([TH.reshape(-1)/(2*np.pi),V[:,1]],1);BU=np.where(np.repeat(np.arange(ny)<15,n1),1,0)
# ---- Packen
ps=[];off=0;K={}
def dazu(b):
    global off
    b=b.tobytes();o0=off;l=len(b);b+=b'\0'*((4-l%4)%4);ps.append(b);off+=len(b);return[o0,l]
def pk(v,ao,s,nn):
    p=np.concatenate([np.round(v*32767/.8),np.round(np.clip(ao,0,1)*32767)[:,None]],1).astype('<i2');q=np.concatenate([np.round(nn*127),np.round(np.clip(s/.0254,-1,1)*127)[:,None]],1).astype('i1');return dict(v=dazu(p),n=dazu(q))
K['hand']=dict(n=len(S_),t=dazu(T_.astype('<u2')),uv=dazu(np.round(np.clip(UV_,0,1)*65535).astype('<u2')),p={k:{**pk(v,ao,S_,nn),'wr':np.round(wr,4).tolist()} for k,(v,nn,ao,wr) in AUS.items()})
K['aerm']=dict(n=len(V),t=dazu(TA.astype('<u2')),uv=dazu(np.round(np.clip(UA,0,1)*65535).astype('<u2')),p={'a':pk(V,AA,BU*.0254,NA)})
k=json.dumps(K,separators=(',',':')).encode();k+=b' '*((4-len(k)%4)%4);import struct;open(OUT+'hand5.bin','wb').write(struct.pack('<I',len(k))+k+b''.join(ps));print(len(V),'Ärmelpunkte',(off+len(k))>>10,'KB')
