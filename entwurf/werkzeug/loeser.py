LAUT=0
# Jedes Glied schließt sich, bis das Hautnetz die Oberfläche berührt (0,3 mm Eindruck erlaubt)
VB={(i,g):np.where(W[:,BI['finger%d-%d.R'%(i,g)]]>.55)[0] for i in range(1,6) for g in(1,2,3)}
_us=np.unique(fv);_mu=np.zeros(NV,bool);_mu[_us]=1;VB={k:v[_mu[v]] for k,v in VB.items()}
BALL=np.array([v for v in _us if viel0[v]<.35])
def fest(rc,dx=0.,dz=0.,yf=(.10,.03,-.05,-.12),dick=.0012,wmax=(95,105,70)):
    kn=np.array([rc+.0205+dx,-.006,-.0125-.42*(rc-.015)+dz]);off=kn-R_@(f.J['finger3-1.R']-w0)*S9
    A=np.zeros((6,4));DA={'yv':.35};A[1,1:]=1.9
    def stell():
        f.rot={}
        for i in range(2,6):
            for g in(1,2,3):
                a=A[i,g];d=np.array([-np.sin(a),yf[i-2]*(1 if g==1 else .5),-np.cos(a)]);dreh_auf('finger%d-%d.R'%(i,g),d/nd(d))
        for g in(1,2,3):
            a=A[1,g];d=np.array([-np.sin(a),DA['yv']*[1,.5,.1][g-1],-np.cos(a)]);dreh_auf('finger1-%d.R'%g,d/nd(d))
        v=f.pose(f.c,W);m=R_@(f.J['finger3-1.R']-w0);return (v-w0)@R_.T*S9-m*S9+kn,-m*S9+kn
    tief=lambda P,ix,zu=0:(rc+dick*zu-np.hypot(P[ix,0],P[ix,2])).max()
    H1=np.radians
    for g in(1,2,3):
        lo=np.array([A[i,g-1] if g>1 else H1(-14) for i in range(2,6)])
        # Handschuh trägt auf den ersten beiden Gliedern auf
        hi=lo+H1(wmax[g-1]);l0,h0=lo.copy(),hi.copy()
        for _ in range(9):
            m=(l0+h0)/2
            for k in range(4):A[k+2,g:]=m[k]
            P,_w=stell()
            for k in range(4):
                t=tief(P,VB[(k+2,g)],g<3)
                if t>.0003:h0[k]=m[k]
                else:l0[k]=m[k]
        for k in range(4):A[k+2,g:]=l0[k]
    # Daumen: läuft auf der Seite zum Betrachter über den Griff und legt sich auf Zeige- und Mittelfinger
    if rc>.027:
        # Dickes: Daumen liegt gespreizt an der Seite an. Alle Winkel durchsehen, nur Lagen außerhalb zählen
        best=None
        for yv in(.4,.7,1.1):
            DA['yv']=yv;ges=0
            for g in(1,2,3):
                W9=np.radians(np.arange(-60,150,7)) if g==1 else A[1,g-1]+np.radians(np.arange(-15,75,6));b9=None
                for a in W9:
                    A[1,g:]=a;P,_w=stell();t=tief(P,VB[(1,g)]);ab=np.hypot(P[VB[(1,g)],0],P[VB[(1,g)],2]).mean()-rc;q=ab+max(0,t-.0004)*60
                    if b9 is None or q<b9[0]:b9=(q,a)
                A[1,g:]=b9[1];ges+=b9[0]
            ges+=.004*abs(yv-.7)
            if best is None or ges<best[0]:best=(ges,yv,A[1].copy(),0)
    else:
        best=None
        for yv in(.15,.3,.45,.6):
            # Grundglied: so weit zum Griff drehen, bis es anliegt (Winkel a: 90 Grad = quer, 0 = nach vorn)
            l,h=H1(150),H1(20);DA['yv']=yv
            for _ in range(8):
                m=(l+h)/2;A[1,1:]=m;P,_w=stell()
                if max(tief(P,VB[(1,1)],1),tief(P,VB[(1,2)],1)-.004)>.0003:h=m
                else:l=m
            A[1,1:]=l
            for g in(2,3):
                l=A[1,g-1]+H1(12);h=l-H1(80)
                for _ in range(8):
                    m=(l+h)/2;A[1,g:]=m;P,_w=stell()
                    if tief(P,VB[(1,g)],g<3)>.0003:h=m
                    else:l=m
                A[1,g:]=l
            P,_w=stell();ab=np.hypot(P[VB[(1,3)],0],P[VB[(1,3)],2]).mean()-rc;w=np.degrees(np.arctan2(P[VB[(1,3)],0].mean(),P[VB[(1,3)],2].mean()))
            q=ab+.004*abs(yv-.3)+.02*max(0,tief(P,VB[(1,2)],1));
            if best is None or q<best[0]:best=(q,yv,A[1].copy(),w)
        DA['yv']=best[1];A[1]=best[2]
    if __name__=='__main__' and LAUT:print('Daumen',best[1],np.degrees(best[2][1:]).round(),'Spitze bei Winkel',round(best[3]),'ab',round(best[0]*1000,1))
    P,wr=stell();return P,wr,tief(P,BALL[P[BALL,2]<.055],1)
def greif(rc,**k):
    # Handballen erst außen ansetzen, dann heranschieben bis er anliegt
    l,h=-.004,.016;b=None
    for _ in range(6):
        m=(l+h)/2;P,wr,t=fest(rc,dx=m,**k)
        if t>.0010:l=m
        else:h=m;b=(P,wr)
    return b if b else (P,wr)
