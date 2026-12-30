// Restlicht: Fundamente im Wasser. Nahe am Ufer stehen sie auf Pfählen, weiter draußen schwimmen sie auf Fässern. Beginnen darf man überall.
'use strict';
const STEGW=14;
// Was liegt unter dem Fundament? Ein Steg zählt für Boden und Tiefe weiter als Wasser
function grundG(z,i){const g=z.g[i];return g===G.WOOD&&S&&z===S.over&&S.fl&&S.fl[i]===G.WATER?G.WATER:g}
const stegG=(z,i)=>{const g=z.g[i];return g===G.WOOD&&grundG(z,i)===G.WATER?G.WATER:g};
const stegNeu=()=>{FAHR=null;FLOW.t=0;REN.map=null};
// Weiter als STEGW Felder vom Land: zu tief für Pfähle, dort tragen Fässer
let tiefM=new Map(),tiefZ=null;
function stegTief(z,i){if(tiefZ!==z){tiefZ=z;tiefM=new Map()}let q=tiefM.get(i);if(q!=null)return q;const x=i%z.w,y=i/z.w|0;q=true;for(let b=-STEGW;b<=STEGW&&q;b++)for(let a=-STEGW;a<=STEGW;a++){const X=x+a,Y=y+b;if(a*a+b*b<=STEGW*STEGW&&X>=0&&Y>=0&&X<z.w&&Y<z.h&&grundG(z,Y*z.w+X)!==G.WATER){q=false;break}}if(tiefM.size>4000)tiefM.clear();tiefM.set(i,q);return q}
// Prüft ein Wasserfeld. true, wenn hier ein Fundament gemeint ist (und kein Floßfeld)
function stegPruef(x,y,r){if(S.in||S.fz||Z!==S.over)return false;
  r.t=stegTief(Z,r.i)?'Schwimmendes Fundament':'Fundament auf Pfählen';if(Z.o[r.i]){r.why='Hier ist kein Platz';return true}
  if(S.raft&&S.raft.sail){const X=x*T+8,Y=y*T+8;if(hyp(X-P.x,Y-P.y)<40){r.why='Lege erst an';return true}}
  r.ok=can(FLOSSB);if(r.ok)r.steg=1;else r.why='Ein Feld auf dem Wasser kostet 5 Holz';return true}
function stegBau(i){pay(FLOSSB);(S.fl=S.fl||{})[i]=G.WATER;setGround(i,G.WOOD);stegNeu();bKlang();SND.fx('splash')}
// Bohlen quer zum Steg, Balken darunter, Pfähle bis in den Grund
EGO.stegBild=function(z,i,x,y,dreh){const tf=stegTief(z,i)?1:0,st=j=>z.g[j]===G.WOOD,quer=(st(i+z.w)?1:0)+(st(i-z.w)?1:0)>(st(i+1)?1:0)+(st(i-1)?1:0)?0:1,v=(x*7+y*13)%3;
  this.rein(this.topf('steg'+v+(tf?'f':''),()=>{const N=new Netz();for(let k=0;k<4;k++){const a=-.5+k*.25,q=.94+hash(k,v,7)*.1,h=hash(k,v,3)*.012;N.box(-.5-hash(k,v,5)*.03,.005+h,a+.006,.5+hash(k,v,6)*.03,.058+h,a+.244,{a:[0,k*.25,1,k*.25+.06],o:[0,k*.25,1,k*.25+.24],u:0},[q,q,q])}
    for(const s of[-.36,.36])N.box(s-.05,-.13,-.5,s+.05,.004,.5,{a:[0,0,.12,1]},[.62,.6,.58]);if(tf)for(const a of[-.24,.24]){const F=[.24,.4,.54],R=[.15,.27,.37];N.rohr([a,-.3,-.45],[a,-.3,.45],.17,.17,14,F,[0,0,.2,.2]);for(const e of[-1,1])N.rohr([a,-.3,e*.45],[a,-.3,e*.462],e>0?.17:.001,e>0?.001:.17,14,R,[0,0,.1,.1]);for(const b of[-.44,-.15,.15,.44])N.rohr([a,-.3,b-.014],[a,-.3,b+.014],.18,.18,14,R,[0,0,.1,.1])}else for(const[a,b]of[[-.36,-.3],[.36,.3]])N.rohr([a,-1.6,b],[a,-.02,b],.075,.07,8,[.55,.52,.5],[0,0,.4,1.2]);return N.fertig()},
    ()=>FOTO.da?FOTO.stoff('diele'):M3['diele1']||stoff(glattT(bretter(128,128,5,[122,84,52],[190,144,96],{s:9}))),{st:1,max:96}),dreh(quer?Math.PI/2:0,x+.5,0,y+.5))};
// Zielt man über Wasser oder Leere hinaus, rastet das Fundament am letzten Stück ein
{const z0=EGO.zielFeld;EGO.zielFeld=function(){const f=z0.call(this);if(!build||build.id!=='floor'||S.in||!inZ(f[0],f[1]))return f;const g=Z.g[idx(f[0],f[1])];if(g!==G.WATER&&g!==G.VOID)return f;const v=f[0]+','+f[1]+','+S.fz+','+(P.x>>2)+','+(P.y>>2)+','+cnt('holz');if(this.fv===v&&this.fvz>REN.t)return this.ff;let e=f;const q=pruef(f[0],f[1]);
  const am=(a,b)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([c,d])=>inZ(a+c,b+d)&&Z.g[idx(a+c,b+d)]===G.WOOD),frei=q&&q.ok&&q.steg&&!am(f[0],f[1]);/* Frei auf dem Wasser: Liegt ein Anschluss auf der Blicklinie, gewinnt er */if(!q||!q.ok||frei){const x0=P.x/T,y0=P.y/T,dx=f[0]+.5-x0,dy=f[1]+.5-y0,l=hyp(dx,dy);for(let s=.2;s<l;s+=.2){const a=Math.floor(x0+dx/l*s),b=Math.floor(y0+dy/l*s);if(!inZ(a,b))break;const k=Z.g[idx(a,b)];if(k!==G.WATER&&k!==G.VOID)continue;const r=pruef(a,b);if(r&&r.ok&&(!frei||am(a,b))){e=[a,b];break}}}
  this.fv=v;this.fvz=REN.t+.3;return this.ff=e}}
