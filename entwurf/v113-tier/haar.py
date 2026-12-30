# Fellkachel (Grau: Strähnen, zweite Lage) und Haarsträhnen mit Durchsicht
import numpy as np;from PIL import Image,ImageDraw,ImageFilter
r=np.random.default_rng(5);n=512;im=np.full((n,n,3),.5);
def strich(n,anz,l,breit,kr):
    a=np.zeros((n,n));S=2;I=Image.new('L',(n*S,n*S),110);d=ImageDraw.Draw(I)
    for _ in range(anz):
        x=r.random()*n;y=r.random()*n;L=l*(.6+.8*r.random());k=(r.random()-.5)*kr;h=int(np.clip(118+r.normal()*52,10,250));p=[(x+k*L*t*t+np.sin(t*3+x)*1.2,y+L*t)for t in np.linspace(0,1,6)]
        for ox in(-n,0,n):
            for oy in(-n,0):d.line([((a+ox)*S,(b+oy)*S)for a,b in p],fill=h,width=max(1,int(breit*S*(.6+.8*r.random()))))
    return np.asarray(I.resize((n,n),Image.LANCZOS),float)/255
A=strich(n,15000,46,1.1,.35);B=strich(n,3800,120,2.6,.5)
from scipy.ndimage import gaussian_filter
N=np.zeros((n,n))
for s,w in((60,1),(24,.6),(9,.35)):q=gaussian_filter(r.normal(size=(n,n)),s,mode='wrap');N+=w*q/q.std()
N=np.clip(.5+N/N.std()*.18,0,1);Image.fromarray((np.stack([A,B,N],-1)*255).astype('u1')).save('fell.webp',quality=82,method=6)
W=512;H=512;S=3;al=Image.new('L',(W*S,H*S),0);co=Image.new('L',(W*S,H*S),128);da=ImageDraw.Draw(al);dc=ImageDraw.Draw(co)
for c in range(4):
    x0=c*128;
    for i in range(96):
        x=x0+64+r.normal()*21;x=np.clip(x,x0+13,x0+115);L=H*(.30+.66*r.random()**.75);k=(r.random()-.5)*22;w=r.random()*6;g=int(np.clip(128+r.normal()*40,30,240));p=[(np.clip(x+k*t*t+np.sin(t*5+w)*3*t,x0+6,x0+122),L*t)for t in np.linspace(0,1,14)]
        for a in range(13):
            b=max(1,int(S*(3.0*(1-a/13)**.6+.5)));q=[(p[a][0]*S,p[a][1]*S),(p[a+1][0]*S,p[a+1][1]*S)];da.line(q,fill=255,width=b);dc.line(q,fill=g,width=b)
al=al.resize((W,H),Image.LANCZOS);co=co.resize((W,H),Image.LANCZOS);c=np.asarray(co);Image.merge('RGBA',(co,co,co,al)).save('haar.webp',quality=80,method=6,exact=True)
