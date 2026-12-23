// Restlicht 3D: Körpergefühl. Laufen mit Schwung, Springen auf Kisten und über Hindernisse, Landen, Neigen, federnde Gegner und Beute.
// Die Spielwelt bleibt ein Feldraster: Die Sprunghöhe lebt nur hier (SPR.h in Metern über dem Boden) und wird nie gespeichert.
'use strict';
const SPR={h:0,v:0,g:0,vx:0,vy:0,ne:0,vo:0,land:0,vl:0,bx:0,by:0,fl:0,luft:0,drang:0},HOEHE=new Map();
// Wie hoch ist ein Hindernis wirklich? Bis Hüfthöhe kann man hinauf, was höher ist oder brennt und sticht, bleibt Hindernis.
function niedrig(o){let h=HOEHE.get(o.id);if(h!==undefined)return h;h=0;if(!o.wall&&!o.win&&!o.dmg&&o.use!=='door'&&!/spike|zaun|fire|lagerf|kweg|torch|strahlf|haendler|wache|mine/.test(o.id)&&!o.npc&&EGO.da)try{let y=0;for(const t of EGO.teile(o.id,0,0)||[]){t.g.computeBoundingBox();y=Math.max(y,t.g.boundingBox.max.y)}if(y>.12&&y<=.98)h=y}catch{}HOEHE.set(o.id,h);return h}
{const s0=solidAt;solidAt=function(px,py,mob){const r=s0(px,py,mob);if(!r||mob||!EGO.on||SPR.wer!==P)return r;const x=px>>4,y=py>>4;if(!inZ(x,y))return r;const i=idx(x,y),g=Z.g[i],o=O[Z.o[i]];if(!o||g===G.VOID||g===G.WATER&&!deck(i))return r;const h=niedrig(o);return h&&SPR.h>=h-.14?false:r}}
// Nur für die eigene Figur gilt die Sprunghöhe
{const m0=move;move=function(e,dx,dy,r,m){if(e!==P||SPR.h<=0)return m0(e,dx,dy,r,m);SPR.wer=P;try{return m0(e,dx,dy,r,m)}finally{SPR.wer=null}}}
function trittH(){let h=0;for(const[a,b]of[[0,0],[-4,-4],[4,-4],[-4,4],[4,4]]){const x=(P.x+a)>>4,y=(P.y+b)>>4;if(!inZ(x,y))continue;const o=O[Z.o[idx(x,y)]];if(o&&o.so){const n=o.inn||0,u=(P.x+a)&15,v=(P.y+b)&15;if(n&&!(u>=n&&u<16-n&&v>=n&&v<16-n))continue;const q=niedrig(o);if(q&&SPR.h>=q-.2)h=Math.max(h,q)}}return h}
const hopp=()=>{if(!EGO.on||dead||paused||UI.p||faehrt()||reitet()||sail()||P.roll>0)return false;if(P.bein){say('Mit dem gebrochenen Bein geht das nicht');return false}if(SPR.luft>.12||SPR.v>0)return false;if(P.stam<8){say('Du bist außer Atem');return false}P.stam-=8;SPR.v=5.5;SPR.luft=1;SPR.h=Math.max(SPR.h,.01);SPR.vl-=.5;SND.noise(.09,900,{v:.07,to:1700});schrittStaub();return true};
function sprungTakt(dt){if(dead||faehrt()||reitet()||sail()||!EGO.on){SPR.h=SPR.v=SPR.luft=0;return}const b=trittH();if(SPR.v>0||SPR.h>b+.001){SPR.luft+=dt;SPR.v-=15*dt;SPR.h+=SPR.v*dt;if(SPR.v<=0&&SPR.h<=b){const w=-SPR.v;SPR.h=b;SPR.v=0;SPR.luft=0;SPR.vl-=Math.min(2.6,w*.42);if(w>1.6){SND.schritt();for(let k=0;k<(w>3?5:2);k++)schrittStaub()}}}else{SPR.h=b;SPR.v=0;SPR.luft=0}}
// Laufen: rasch, aber nicht sofort auf Tempo, in der Luft kaum lenkbar
EGO.schwung=function(dt,x,y){if(faehrt()||reitet()||sail()){SPR.vx=x;SPR.vy=y;IN.x=x;IN.y=y;return}const l=hyp(x,y),q=1-Math.exp(-dt*(SPR.luft>.05?2.2:l>.05?11:13));SPR.vx+=(x-SPR.vx)*q;SPR.vy+=(y-SPR.vy)*q;if(l<.05&&hyp(SPR.vx,SPR.vy)<.13)SPR.vx=SPR.vy=0;IN.x=SPR.vx;IN.y=SPR.vy};
{const u0=update;update=function(dt){u0(dt);sprungTakt(dt)};const e0=enter;enter=function(...a){SPR.h=SPR.v=SPR.luft=SPR.vx=SPR.vy=0;return e0.apply(this,a)}}
// ---------- Blick und Hände ----------
{const h0=EGO.hand;EGO.hand=function(dt){h0.call(this,dt);const q=Math.min(dt,.05),k=this.k,h=this.ha,c=Math.cos(this.yaw),s=Math.sin(this.yaw),vor=P.mov?SPR.vx*c+SPR.vy*s:0,seit=P.mov?-SPR.vx*s+SPR.vy*c:0,zu=!faehrt()&&!reitet()&&!dead&&!sail(),e=1-Math.exp(-q*8);
  SPR.ne+=((zu?seit:0)-SPR.ne)*e;SPR.vo+=((zu?vor:0)-SPR.vo)*(1-Math.exp(-q*6));for(let i=0;i<3;i++){const t=q/3;SPR.vl+=(-150*SPR.land-15*SPR.vl)*t;SPR.land+=SPR.vl*t}
  // Treffer reißen den Kopf zur Seite
  if((P.fl||0)>SPR.fl+.05){const a=Math.atan2(P.ky||0,P.kx||0)-this.yaw;SPR.kz=(SPR.kz||0)-Math.sin(a)*.09;SPR.kn=(SPR.kn||0)-Math.cos(a)*.06}SPR.fl=P.fl||0;const ab=Math.exp(-q*7);SPR.kz=(SPR.kz||0)*ab;SPR.kn=(SPR.kn||0)*ab;
  if(!zu)return;const g=P.mov&&SPR.luft<.05&&P.roll<=0?hyp(SPR.vx,SPR.vy):0;SPR.g+=(Math.min(1,g)-SPR.g)*e;const A=(P.an||0)*.8,w=Math.sin(A)*SPR.g,atem=Math.sin(REN.t*1.5)*(1-SPR.g);
  k.position.y+=SPR.h+Math.max(-.32,SPR.land);k.position.x+=-s*w*.022;k.position.z+=c*w*.022;k.rotation.z+=-SPR.ne*.02+w*.0045+SPR.kz;k.rotation.x+=-SPR.vo*.008+SPR.land*.22+SPR.kn+Math.cos(A*2)*.0035*SPR.g+atem*.0022;
  const a=SCH.a;h.position.x+=(-SPR.ne*.018+w*.016)*(1-a);h.position.y+=(-Math.abs(SPR.vo)*.016-SPR.land*.22-clamp(SPR.v,-5,5)*.011*(SPR.luft>.05?1:0)+atem*.004)*(1-a*.8);h.rotation.z+=(-SPR.ne*.055+w*.02)*(1-a*.8);h.rotation.x+=SPR.land*.35-(SPR.luft>.05?clamp(SPR.v,-4,4)*.018:0)}}
// ---------- Andere ----------
// Zurückzucken bei Treffern, weich anlaufen und stehen bleiben
EGO.koerper=function(e,o,dt){const r=this.richt.get(e);if(!r)return;const q=Math.min(dt,.05);r.g=(r.g??o.geh)+(o.geh-(r.g??o.geh))*(1-Math.exp(-q*9));o.geh=r.g<.02?0:r.g;if((e.fl||0)>(r.f||0)+.03){r.hv=(r.hv||0)+7;r.hs=Math.random()<.5?-1:1}r.f=e.fl||0;r.hv=(r.hv||0)+(-170*(r.h||0)-15*(r.hv||0))*q;r.h=(r.h||0)+r.hv*q;if(Math.abs(r.h)>.003){o.neig=(o.neig||0)-r.h*1.1;o.kr=(o.kr||0)+r.h*r.hs*.8;o.kn=(o.kn||0)-r.h*.5}}
EGO.fallR=d=>{if(d.g0==null){const v=hyp(d.vx||0,d.vy||0);d.g0=v>6?Math.atan2(-d.vx,-d.vy):(d.d*1.7+(d.x|0))%TAU}return d.g0};
// Fallen: erst kippen, dann aufschlagen und kurz nachfedern
EGO.fallQ=l=>{const t=9-l;if(t<.42)return Math.pow(t/.42,2);const u=t-.42;return u<.22?1-Math.sin(u/.22*Math.PI)*.07:u<.36?1-Math.sin((u-.22)/.14*Math.PI)*.02:1};
// Beute springt heraus und hüpft aus
EGO.huepf=d=>{if(d.t9==null)d.t9=REN.t;const t=REN.t-d.t9;if(t>1.05||t<0)return 0;return t<.5?Math.sin(t/.5*Math.PI)*.62:t<.82?Math.sin((t-.5)/.32*Math.PI)*.2:Math.sin((t-.82)/.23*Math.PI)*.06};
{const b=$('jmp');b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();SND.start();hopp()});addEventListener('keydown',e=>{if(e.key==='Shift'&&!e.repeat&&S&&!UI.p)hopp()})}
