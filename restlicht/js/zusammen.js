// Restlicht 3D: Getroffene brechen zusammen, statt steif umzukippen. Erst geben die Knie nach, dann sackt das Becken ab, zuletzt schlägt der Oberkörper
// auf und federt kurz nach. Drei Arten zu fallen (auf den Rücken, nach vorn, auf die Seite) mit je eigenen Endlagen. Richtung und Wucht kommen vom Treffer.
'use strict';
const SACK={W:3,
 // Endlagen: Arme [vor, ab, Ellbogen, Ellbogen seitlich], Beine [vor, ab, Knie, Knie seitlich], Rücken, Kopf [nicken, drehen, neigen].
 // Auf Rücken und Bauch winkeln Arme und Beine seitlich ab, also flach am Boden
 L:[
  {h:.11,ar:[[.06,1.25,-.06,.95],[.08,.55,-.08,-.3]],be:[[.03,.14,.04,0],[.03,.6,.05,.95]],r:-.03,k:[-.05,.75,.1]},
  {h:.11,ar:[[.04,2.25,-.06,.45],[.08,.5,-.06,.25]],be:[[.03,.24,.04,0],[.03,.1,.05,0]],r:-.02,k:[.05,-.6,0]},
  {h:.13,ar:[[-.05,1.45,-.05,1.25],[.02,.4,-.05,-.15]],be:[[.0,.12,.04,0],[.0,.74,.05,1.05]],r:.02,k:[-.15,1.15,0]},
  {h:.13,ar:[[-.05,2.1,-.05,.55],[-.02,.75,-.05,.5]],be:[[.0,.3,.04,.12],[.0,.08,.04,0]],r:.02,k:[-.1,-1.15,0]},
  {h:.18,ar:[[-1.15,-.3,-1.25,0],[-1.35,-.02,-.5,0]],be:[[-.95,-.12,1.35,0],[-.45,0,.85,0]],r:.3,k:[.25,0,.2]},
  {h:.17,ar:[[-1.9,-.42,-.5,0],[-1.1,-.02,-.4,0]],be:[[-.45,-.12,.75,0],[-.1,0,.3,0]],r:.1,k:[.05,0,.25]}],
 w(t){t=clamp(t,0,1);return t*t*(3-2*t)},
 // Welche Art und welche Endlage: fest je Gefallenem, damit beide Spieler dasselbe sehen
 art(d){if(d.sa==null){const q=hash((d.x|0)>>3,(d.y|0)>>3,91),v=hyp(d.vx||0,d.vy||0);const a=v>70?(q<.72?0:q<.86?1:2):q<.4?0:q<.72?1:2;d.sa=a*2+(hash((d.x|0)>>3,(d.y|0)>>3,92)<.5?0:1);d.sl=hash((d.x|0)>>3,(d.y|0)>>3,93)<.5?-1:1;d.sv=.92+.2*hash((d.x|0)>>3,(d.y|0)>>3,94)-(v>70?.16:0)}return d.sa},
 stell(m,o){const y0=m.wu.elements[13],g=m.s.k.g,d=o.sack,a=this.art(d),L=this.L[a],A=a>>1,sl=d.sl,t=o.sackT/d.sv,hy=g[0][1],l1=Math.abs(g[12][1]-g[11][1]),l2=Math.abs(g[13][1]-g[12][1]);
   // kn: Knie geben nach | f: Oberkörper fällt | e: Endlage
   const kn=this.w(t/.34),f0=clamp((t-.16)/.56,0,1),f=f0*f0*(1.6-.6*f0),e=this.w((t-.36)/.56),n=t-.72,fed=n>0&&n<.3?Math.sin(n/.3*Math.PI)*.055*(1-n/.3):0;
   const fuss=hy-l1-l2,knieH=Math.min(hy,l1*.98+.05),H=lerp(lerp(hy,knieH,kn*(A===2?.9:1)),L.h,f)+fed,
    b=Math.acos(clamp((Math.max(H,l2*.6)-fuss)/(l1+l2),.05,1)),pi=Math.PI/2;
   let px=0,rz=0,ry=0;if(A===0){px=-pi*f+.16*kn*(1-f);rz=sl*.1*f}else if(A===1){px=pi*f-.1*kn*(1-f);rz=sl*.12*f}else{rz=sl*1.5*f;px=.2*kn*(1-f);ry=sl*.5*f}
   const vor=(A===1?-.34:A===0?.12:.1)*kn*(1-f)+(A===0?-.3:A===1?.22:0)*f;
   m.wu.multiply(F3.m.makeTranslation(A===2?-sl*.2*f:0,H,vor)).multiply(F3.m.makeRotationFromEuler(F3.e.set(px,ry,rz))).multiply(F3.m.makeTranslation(-g[0][0],-g[0][1],-g[0][2]));
   m.hx=m.hy=m.hz=0;m.dr(0);
   const zus=.34*Math.sin(kn*Math.PI*.5)*(1-f),peit=f>0&&f<1?Math.sin(f*Math.PI)*(A===0?.3:-.25):0;
   m.dr(1,zus+L.r*e+peit*.4,0,0);m.dr(2,zus+L.r*e+peit*.5,0,0);
   const nick=zus*1.5*(1-e)+peit*1.2;m.dr(3,nick*.5+L.k[0]*.4*e,L.k[1]*.4*e*(A===2?1:sl),L.k[2]*.4*e*(A===2?sl:1));m.dr(4,nick*.6+L.k[0]*.6*e,L.k[1]*.6*e*(A===2?1:sl),L.k[2]*.6*e*(A===2?sl:1));
   // Gespiegelte Seite: linke und rechte Endlage tauschen
   const S=(l,v)=>l[(v>0)===(sl>0)?0:1];
   for(const[i,v]of[[11,1],[14,-1]]){const q=S(L.be,v),asy=v===sl?1.12:.9,hu=-b*asy-px*(1-e)*.55,kk=2*b*asy;m.dr(i,lerp(hu,q[0],e),0,v*lerp(.05,q[1],e));m.dr(i+1,lerp(kk,q[2],e),0,-v*q[3]*e);m.dr(i+2,lerp(-b*.6,A===1?.95:.55,e),v*.2*e)}
   const wirf=Math.sin(clamp(t/.7,0,1)*Math.PI);
   for(const[i,v]of[[5,1],[8,-1]]){const q=S(L.ar,v),r0=(A===0?-.5:.35)*kn-(A===1?0:.9)*wirf*(1-e);m.dr(i,lerp(r0,q[0],e),0,v*(lerp(.12+.45*wirf,q[1],e)));m.dr(i+1,lerp(-.35-.4*wirf,q[2],e),0,v*q[3]*e);m.dr(i+2,.15*e,0,0)}
   m.kette();
   // Das tiefste Gelenk liegt immer genau auf: nichts schwebt, nichts verschwindet im Boden
   let u=9;for(let i=0;i<17;i++)u=Math.min(u,m.W[i].elements[13]-y0);const dh=lerp(g[13][1],.06,f)-u;for(let i=0;i<17;i++)m.W[i].elements[13]+=dh}};
if(typeof Mensch3==='function'){const P3=Mensch3.prototype,s0=P3.stell;P3.stell=function(o,t,sd){if(o.sack)try{return SACK.stell(this,o)}catch(e){reportError(e);o.sack=null}return s0.call(this,o,t,sd)};
 const t0=EGO.tot3;EGO.tot3=function(d,q,y){if(!LEUTE3.da||RIESEN[d.k]||BOSS3.da(d.k)||d.k==='kriech')return t0.call(this,d,q,y);
  // Nicht an d.l hängen: Manche Gefallene liegen länger als neun Sekunden
  if(d.t0==null||d.t0>REN.t)d.t0=d.l>8.7&&d.l<=9?REN.t-(9-d.l):REN.t-9;this.mensch(d.k,d.x/T,y+.01,d.y/T,this.fallR(d),{nr:this.l3Nr(d),sack:d,sackT:REN.t-d.t0,c:d.c});return true}}
