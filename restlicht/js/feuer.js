// Restlicht: Schießen. Schnelle Kugeln, die auf weite Strecken fallen, enger Kegel beim Zielen, weiter aus der Hüfte,
// Dauerfeuer streut auf, und wo eine Kugel in den Boden geht, staubt es.
'use strict';
const KUG={bl:0,t:9,B:[],folge:0,
  // Wie weit man den Schuss hört. Große Waffen rufen mehr herbei
  LAUT:{pistole:230,mp:250,donner:320,karab:360,gewehr:460},
  ruft(w){const r=this.LAUT[w.id];if(!r||w.leise)return;for(const e of E)if(e.st==='idle'&&e.hp>0&&e.ms==null&&!e.m.prey){const d=hyp(e.x-P.x,e.y-P.y);if(d>=230&&d<r&&Math.random()<.5)e.st='chase'}},
  // sp Tempo, rg Reichweite in Bildpunkten (16 = ein Meter), h Kegel aus der Hüfte, z beim Zielen, b Aufstreuen je Schuss
  W:{pistole:{sp:3400,rg:560,h:.03,z:.0035,b:.2},mp:{sp:3400,rg:560,h:.042,z:.007,b:.09},karab:{sp:5200,rg:960,h:.036,z:.0035,b:.1,cd:.15,dmg:24},gewehr:{sp:7200,rg:1500,h:.05,z:.0006,b:0},donner:{sp:2900,rg:300,h:.075,z:.055,b:0}},
  kegel(w){const q=this.W[w.id];if(!q)return null;const zi=ZIELN.on?ZIELN.q:0,/* Ausweichen kostet beim ersten Schuss nichts, erst im Dauerfeuer */mov=P.mov&&!P.du?clamp((this.folge-1)/3,0,1):0,ruh=1-.35*(P.du?1:0),auf=clamp((w.spr||.05)/(I[w.id].spr||.05),.3,1);return lerp(q.h*(1+mov*.55+(SPR.luft>.05?1:0)),q.z*(1+mov*1.6+(SPR.luft>.05?5:0)),zi)*ruh*auf*(1+this.bl*(q.z<.001?0:1.3))},
  takt(dt){this.t+=dt;if(this.t>.45)this.folge=0;if(this.t>.12)this.bl=Math.max(0,this.bl-dt*3.2);for(const b of this.B)if((b.t-=dt)<=0){b.weg=1;if(hyp(b.s.x-b.x,b.s.y-b.y)<b.v/50+14&&b.Z===Z){const w=inZ(b.x>>4,(b.y+6)>>4)&&Z.g[idx(b.x>>4,(b.y+6)>>4)]===G.WATER;if(w){for(let k=0;k<4;k++)part(b.x,b.y+2,'#cfeef2',45,.35)}else{wolke(b.x,b.y+4,'#a8967a',{vy:-14,g:.4,l:.4,a:.7});for(let k=0;k<4;k++)part(b.x,b.y+4,k%2?'#8a7250':'#6d5a40',48,.35)}}}if(this.B.length)this.B=this.B.filter(b=>!b.weg)}};
for(const k in KUG.W){const q=KUG.W[k],w=I[k];if(!w){delete KUG.W[k];continue}w.sp=q.sp;w.rg=q.rg;if(q.cd)w.cd=q.cd;if(q.dmg)w.dmg=q.dmg}
{const a0=act;act=function(){const n=SH.length,r=a0();if(!EGO.on||SH.length<=n)return r;const w=weapon(),q=KUG.W[w.id];if(!q)return r;let k=KUG.kegel(w);KUG.t=0;KUG.folge++;KUG.ruft(w);KUG.bl=Math.min(1,KUG.bl+q.b);
   for(let i=n;i<SH.length;i++){const s=SH[i];if(!s.me||s.sp)continue;const v=hyp(s.vx,s.vy)||1;
     // Auf den Hubschrauber fliegt die Kugel gemächlicher, sonst springt sie durch ihn hindurch
     if(s.luft){const m=Math.min(1,900/v);s.vx*=m;s.vy*=m;s.l/=m;if(s.l0)s.l0/=m;if(s.lz)s.lz/=m;continue}if(s.tn==null)continue;
     const a=Math.random()*TAU,d=(w.pel?Math.sqrt(Math.random()):Math.random())*k,b=EGO.yaw+Math.cos(a)*d;s.ya=b;s.tn=Math.tan(clamp(EGO.nick+Math.sin(a)*d,-1.5,1.5));s.vx=Math.cos(b)*v;s.vy=Math.sin(b)*v;s.fv=v/T;
     if((s.tn<0||RL.da())&&!s.hi){const D=RL.da()&&!S.fz?RL.strecke(P.x/T,P.y/T,b,Math.atan(s.tn),s.ey,.3,w.rg/T+9)*T:s.tn<0?(s.ey-(S.fz||0)*EH)/-s.tn*T:1e9;if(D<w.rg){const x=s.px+Math.cos(b)*D,y=s.py-6+Math.sin(b)*D;s.l=Math.min(s.l,(D+7)/v);KUG.B.push({s,x,y,v,t:D/v+.02,Z})}}}return r};
 // Die Kugel fällt: auf 60 Meter eine Handbreit
 const v0=ZON.von;ZON.von=function(e,s){if(!s.fv)return v0.call(this,e,s);const d=hyp(e.x-s.px,e.y-s.py)/T,ey=s.ey;s.ey=ey-4.9*(d/s.fv)**2;try{return v0.call(this,e,s)}finally{s.ey=ey}};
 const u0=update;update=function(dt){u0(dt);if(S&&P)KUG.takt(dt)};const e0=enter;enter=function(...a){KUG.B=[];KUG.bl=0;KUG.folge=0;return e0.apply(this,a)}}
