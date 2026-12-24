// Restlicht: Rückstoß wie in Rust. Jede Waffe hat ihr festes Muster: Der Blick wandert beim Dauerfeuer wirklich weg, Gegenziehen hält ihn.
// h hoch je Schuss, m Muster zur Seite (Bogenmaß mal 100), z wie viel danach von selbst zurückkommt
'use strict';
const RSTM={karab:{h:.0165,m:[0,.4,.7,.6,-.3,-1,-1.4,-1.2,-.5,.6,1.3,1.5,1.1,.2,-.8,-1.3,-.9,0,.7,1],z:.45},mp:{h:.0085,m:[.2,-.4,.6,.7,-.2,-.8,-.6,.3,.8,.5,-.5,-.7],z:.5},pistole:{h:.026,m:[.3,-.5,.6,-.2],z:.8},gewehr:{h:.055,m:[.6,-.6],z:.85},donner:{h:.07,m:[1,-1.2],z:.85},werfer:{h:.05,m:[.4,-.4],z:.85},bogen:{h:.004,m:[0],z:1}};
const RUE={n:0,y:0,zn:0,zy:0,i:0,t:9,id:''};
{const s0=schussAb;schussAb=function(w){s0(w);const r=RSTM[w.id];if(!r||!EGO.on)return;if(RUE.t>w.cd*1.2+.28||RUE.id!==w.id)RUE.i=0;RUE.id=w.id;RUE.t=0;
  const k=(aufHat(w.id,'bremse')?.55:1)*(ZIELN.on?.82:1)*(P.du?.72:1)*(P.mov?1.15:1),h=r.h*k*(RUE.i>7?.55:1)*(.94+Math.random()*.12),y=(r.m[RUE.i%r.m.length]*.01+(Math.random()-.5)*.002)*k;RUE.i++;RUE.n+=h;RUE.y+=y;RUE.zn+=h*r.z;RUE.zy+=y*r.z};
 const d0=EGO.dreh2;EGO.dreh2=function(...a){const n=this.nick,y=this.yaw;d0.apply(this,a);/* wer selbst gegenzieht, dem wird nichts doppelt zurückgegeben */const dn=n-this.nick;if(dn>0)RUE.zn=Math.max(0,RUE.zn-dn);const dy=((this.yaw-y+Math.PI*3)%TAU)-Math.PI;if(dy*RUE.zy<0)RUE.zy=Math.sign(RUE.zy)*Math.max(0,Math.abs(RUE.zy)-Math.abs(dy))};
 const u0=update;update=function(dt){u0(dt);if(!EGO.on||dead||paused&&!RUE.n){RUE.n=RUE.y=RUE.zn=RUE.zy=0;return}RUE.t+=dt;const q=1-Math.exp(-dt*32),a=RUE.n*q,b=RUE.y*q;RUE.n-=a;RUE.y-=b;let dn=a,dy=b;
  if(RUE.t>Math.max(.16,(I[RUE.id]?.cd||0)*(RUE.i>1?1.15:0))){const z=1-Math.exp(-dt*7),c=RUE.zn*z,e=RUE.zy*z;RUE.zn-=c;RUE.zy-=e;dn-=c;dy-=e}
  if(dn)EGO.nick=clamp(EGO.nick+dn,-1.35,1.25);if(dy)EGO.yaw=(EGO.yaw+dy+TAU)%TAU}}
