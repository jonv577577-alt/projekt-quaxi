# Schnelle Vorschau: Strahlen gegen das Feld. python3 vorschau.py art ziel.png
import sys,numpy as np,importlib;from PIL import Image;import formen as F
def bild(T,ga,mitte,br,W=300,H=246,ni=.08):
    c,s=np.cos(ga),np.sin(ga);vor=np.array([-s,-ni,-c]);vor/=np.linalg.norm(vor);re=np.array([c,0,-s]);ob=np.cross(re,vor)*1.0
    u,v=np.meshgrid((np.arange(W)-W/2)/W*br,(H/2-np.arange(H))/W*br);o=np.array(mitte)+u.reshape(-1,1)*re+v.reshape(-1,1)*ob-vor*3;t=np.full(len(o),3-br*.75);an=np.ones(len(o),bool);tr=np.zeros(len(o),bool)
    for _ in range(46):
        i=np.nonzero(an)[0]
        if not len(i):break
        d=F.feld(T,(o[i]+vor*t[i,None]).astype('f4'));t[i]+=d*.85;tr[i[d<br*.0012]]=1;an[i[(d<br*.0012)|(t[i]>3+br*.75)]]=0
    im=np.full((len(o),3),.72);i=np.nonzero(tr)[0];p=o[i]+vor*t[i,None];n=F.grad(T,p);L=np.array([.45,.8,.4]);L/=np.linalg.norm(L);dif=np.clip(n@L,0,1);ao=np.clip(F.feld(T,p+n*.08)/.08,0,1)*.6+.4;im[i]=(np.array([.42,.26,.16])*(.35+.95*dif[:,None])*ao[:,None])
    return(np.clip(im,0,1).reshape(H,W,3)**.8*255).astype('uint8')
if __name__=='__main__':
    T=F.ALLE[sys.argv[1]]();h,b=T.mass;Image.fromarray(np.concatenate([bild(T,np.pi/2,(0,h*.93,.18*b/2),b*1.35),bild(T,-.75,(0,h*.93,.1),b*1.35)],1)).save(sys.argv[2])
