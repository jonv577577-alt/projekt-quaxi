// Restlicht: Trefferzonen. In der Ego-Ansicht zählt, wohin das Fadenkreuz zeigt: Kopf, Körper, Beine oder vorbei.
// Eigene Schüsse tragen Augenhöhe (ey) und Steigung (tn). ZON.von liefert 0 vorbei, 1 Beine, 2 Körper, 3 Kopf.
'use strict';
const ZON={
  // Fuß, Kopfmitte, halbe Kopfhöhe und Scheitel in Metern; k=0: ohne eigenen Kopf
  mass(e){const k=e.k,r=RIESEN[k];let b=(e.z||0)*EH+(e.hoch||0)/16;if(!Z.lvl&&!e.z)b+=EGO.bh(e.x/T,e.y/T);b+=RL.d(e.x/T,e.y/T);if(e===PHBZ())return{b,k:0,o:99,q:0,t:1};
    if(r&&typeof BOSS3!=='undefined'&&BOSS3.da(k))return{b,k:2.03*r[2],q:.19*r[2],o:2.25*r[2],b0:.24*r[2],t:0};if(r)return{b,k:1.9*r[2],q:.24*r[2],o:2.15*r[2],b0:.3*r[2],t:0};
    if(VIEH.da(k)){const v=VIER[VK(k)],c=KRAB[VK(k)];if(v&&v.ha)return{b,k:v.H+v.ha[0],q:Math.max(.09,v.k.a*1.25),o:v.H+v.ha[0]+.12,b0:Math.max(.07,v.k.a),t:1};return{b,k:0,o:c?c.h*c.s*1.9:.8,t:1}}
    if(k==='spzr')return{b,k:0,o:2.4,t:1};if(e.schl)return{b,k:.95,q:.17,o:1.2,b0:.15,t:0};if(k==='kriech'||e.duk)return{b,k:.62,q:.2,o:.95,b0:.17,t:0};
    return{b,k:1.58,q:.19,o:1.8,b0:.15,t:0}},
  // h Höhe des Schusses beim Gegner, d Abstand in Metern, l seitlicher Abstand in Metern
  bei(e,h,d,l){const m=this.mass(e),y=h-m.b;if(m.k&&Math.abs(y-m.k)<=m.q+.012*d&&l<=m.b0+.012*d)return 3;const s=.2+.16*d;if(y>m.o+s||y<-s)return 0;return!m.t&&y<.62?1:2},
  auge(){return EGO.k?EGO.k.position.y:(S.fz||0)*EH+EGO.augen},
  gilt(w){return EGO.on&&!w.gr},
  trifft(e){if(!this.gilt(weapon()))return true;const d=hyp(e.x-P.x,e.y-P.y)/T;return this.bei(e,this.auge()+Math.tan(EGO.nick)*d,d,9)>0},
  von(e,s){const dx=e.x-s.px,dy=e.y-s.py,d=hyp(dx,dy)/T,l=Math.abs(dx*Math.sin(s.ya)-dy*Math.cos(s.ya))/T;return s.zo=this.bei(e,s.ey+s.tn*d,d,l)}};
const PHBZ=()=>typeof PHB!=='undefined'?PHB:null;
{const a0=act;act=function(){const n=SH.length,w=weapon(),v=S.play,r=a0();if(SH.length>n&&w.k==='gun'&&ZON.gilt(w)){const ey=ZON.auge(),tn=Math.tan(EGO.nick);for(let i=n;i<SH.length;i++){const s=SH[i];if(!s.me||s.luft)continue;s.ey=ey;s.px=P.x;s.py=P.y;
      // seitlich zählt der eigene Blick, dazu die Streuung dieses Schusses
      const ab=((Math.atan2(s.vy,s.vx)-P.ang+Math.PI*3)%TAU)-Math.PI;s.ya=EGO.yaw+ab;s.tn=tn+(Math.random()-.5)*(w.pel?.16:(w.spr||.05)*(P.mov?1.4:s.kr?.2:1)*(P.du?.6:1));s.kr=0}}return r};
 const t0=schussTreffer;schussTreffer=function(e,s,v){if(s.tn==null)return t0(e,s,v);const d=s.d;s.kr=s.zo===3?1:0;s.d=d*(s.zo===3?(e.m.big?1:1.25):s.zo===1?.75:1);t0(e,s,v);s.d=d;if(s.zo===3&&!e.m.prey)S.st.kopf=(S.st.kopf||0)+1}}
