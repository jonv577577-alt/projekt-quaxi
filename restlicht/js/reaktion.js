// Restlicht 3D: Gegner zucken bei Treffern in die Richtung des Schlags, der Kopf ruckt bei Kopftreffern, die Arme fliegen kurz hoch.
'use strict';
const REAK={m:new WeakMap(),
  merk(e,d,kx,ky){const l=Math.hypot(kx||0,ky||0);if(l<1)return;const h=clamp(d/((e.max||e.m.hp||60)*.35),.35,1)*(e.m.big?.4:1);this.m.set(e,{t:REN.t,a:Math.atan2(ky,kx),h,k:KRIT>1?1:0,s:Math.random()<.5?-1:1})},
  // Schnell hinein, weich zurück mit kleinem Nachschwingen
  kurve(t){return t<0||t>.6?0:t<.05?t/.05:Math.exp(-(t-.05)*8.5)*Math.cos((t-.05)*9)}};
{const h0=hurtMob;hurtMob=function(e,d,kx,ky,...r){const vor=e.hp,z=h0.call(this,e,d,kx,ky,...r);if(vor>0&&(e.hp<vor||e.gh))REAK.merk(e,Math.max(1,vor-e.hp),kx,ky);return z};
 const m0=EGO.mensch;EGO.mensch=function(k,x,y,z,ga,o){if(o&&o.e)o.ga=ga;return m0.call(this,k,x,y,z,ga,o)};
 const P3=Mensch3.prototype,s0=P3.stell,d0=P3.dr;P3.stell=function(o,t,sd){const q=o.e&&!o.tot&&o.ga!=null?REAK.m.get(o.e):null,w=q?REAK.kurve(REN.t-q.t)*q.h:0;if(!q||Math.abs(w)<.01)return s0.call(this,o,t,sd);
  const rel=q.a-(Math.PI/2-o.ga),v=Math.cos(rel)*w,s=Math.sin(rel)*w,dy=q.s*w,ko=q.k?1.9:1;
  this.dr=function(i,x,y,z){if(i===1){x+=v*.2;z+=s*.14;y+=dy*.12}else if(i===2){x+=v*.3;z+=s*.22;y+=dy*.26}else if(i===3){x+=v*.2*ko;z+=s*.2*ko}else if(i===4){x+=v*.3*ko;z+=s*.25*ko;y+=dy*.25*ko}else if(i===5||i===8){const u=(i===5)===(q.s>0)?1:.45;x-=Math.abs(w)*.35*u;z+=(i===5?1:-1)*Math.abs(w)*.3*u}else if(i===12||i===15)x+=Math.abs(w)*.16;return d0.call(this,i,x,y,z)};
  try{return s0.call(this,o,t,sd)}finally{delete this.dr}}}
