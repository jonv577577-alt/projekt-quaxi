// Restlicht: Wildnis. Eine Herde Wildpferde zum Zähmen und Reiten, Bären, die erst warnen, und Wildschweine, die anstürmen.
// S.pf={x,y,v Art,n Name,hp,a Ausdauer,d Blick,r reitet,sat Sattel} · S.pfw=[{v,t Vertrauen}] Rest der Herde · Satteltaschen: Feld 1 der Karte (Meer)
'use strict';
const PFA=[{n:'Fuchs',k:'Zäh. Hält am meisten aus.',sp:112,au:1,hp:130,c:['#6e4632','#4f3022','#8a5f45','#241712','#cbb096']},
 {n:'Rappe',k:'Der Schnellste der Herde.',sp:126,au:.9,hp:90,c:['#35323c','#232129','#565264','#17151c','#6f6a80']},
 {n:'Schimmel',k:'Hält den Galopp am längsten durch.',sp:114,au:1.6,hp:100,c:['#d5d8dc','#a9aeb8','#f5f7f9','#8e95a3','#ffffff']},
 {n:'Falbe',k:'Ruhig und in allem gut.',sp:118,au:1.2,hp:110,c:['#c9a468','#a07c46','#e8cb92','#3a2a22','#f3e2ba']}];
const PFN=['Sturm','Nacht','Wolke','Bernstein','Distel','Komet','Ronja','Hafer','Nebel','Asche','Falke','Linde'],PFF=['weizen','mais','beere'];
let PW=null,PWO=null,PFH=null,PFO=null,huf=0,rufT=0;
const reitet=()=>!!(S&&S.pf&&S.pf.r&&!S.in&&!S.wo&&!S.fz),pfFut=()=>PFF.find(k=>cnt(k));
// Weide der Herde: große Wiese, zu Fuß erreichbar, weg vom Start. Hängt nur von der Karte ab
function weide(){if(PFO===S.over&&PFH)return PFH;PFO=S.over;const z=S.over,W=z.w,r=RNG((S.seed^0x51ed)>>>0);let b=null,bw=-1;for(let t=0;t<500;t++){const x=r.i(18,W-19),y=r.i(18,z.h-19),d=hyp(x-80,y-84);if(d<30||d>66||z.poi.some(p=>hyp(p.x-x,p.y-y)<p.r+9))continue;let w=0;for(let q=-7;q<8;q++)for(let a=-9;a<10;a++){const g=z.g[(y+q)*W+x+a];w+=g===G.GRASS?1:g===G.FOREST?-.5:-1.4}w-=Math.abs(d-42)*1.2;if(w>bw&&zuFussIn(z,y*W+x,84*W+80)){bw=w;b=[x,y]}}return PFH=b||[80,60]}
const pfNeu=(v,x,y,q)=>({k:'pferd',v,x,y,d:2,an:0,mv:0,z:0,wt:Math.random()*3,wx:0,wy:0,fl:0,...q});
function wildTakt(dt){if(S.wo||S.in){PW=null;return}S.pfw=S.pfw||PFA.map((_,v)=>({v,t:0}));const h=weide(),hx=h[0]*T+8,hy=h[1]*T+8,d=hyp(P.x-hx,P.y-hy);if(d>520){PW=null;return}
  if(!PW||PWO!==S.over||PW.length!==S.pfw.length){PWO=S.over;PW=S.pfw.map((w,i)=>{const e=pfNeu(w.v,hx+Math.cos(i*1.7)*42,hy+Math.sin(i*1.7)*30,{w});unstick(e,6);return e})}
  if(d<230&&!S.pfS){S.pfS=1;SND.fx('quest');SND.wiehern();UI.big('Wildpferde','Schleich dich langsam an und füttere eins mit Beeren, Mais oder Weizen')}
  for(const e of PW){e.mv=0;e.kau=Math.max(0,(e.kau||0)-dt);e.scheu=Math.max(0,(e.scheu||0)-dt);if(e.pan>0){e.pan-=dt;e.scheu=Math.max(e.scheu,.3)}const dx=e.x-P.x,dy=e.y-P.y,q=hyp(dx,dy)||1,v=e.w.t;
    const laut=reitet()?0:faehrt()?150:P.sw>0&&P.shot?170:hyp(IN.x,IN.y)>.62?72-v*20:0;if(!e.kau&&(q<laut||E.some(m=>!m.m.prey&&m.hp>0&&m.st==='chase'&&hyp(m.x-e.x,m.y-e.y)<60))){if(!e.scheu&&Math.random()<.4)SND.wiehern(.6);e.scheu=1.3}
    let vx=0,vy=0,sp=0;if(e.scheu>0&&(q<230||e.pan>0&&q<520)){const w=Math.sin(S.play*2+e.v)*.4,bx=(hx-e.x)/260,by=(hy-e.y)/260;vx=dx/q-dy/q*w+bx;vy=dy/q+dx/q*w+by;sp=e.w.hp<PFA[e.v].hp*.4?52:e.w.hp<PFA[e.v].hp*.7?92:132}else if(!e.kau&&q<50){e.d=P.x>e.x?2:3;e.wt=1;e.wx=e.wy=0}else if(!e.kau){if((e.wt-=dt)<=0){e.wt=2+Math.random()*4;if(Math.random()<.6)e.wx=e.wy=0;else{const a=Math.random()*TAU;e.wx=Math.cos(a)+(hx-e.x)/90;e.wy=Math.sin(a)*.7+(hy-e.y)/90}}vx=e.wx;vy=e.wy;sp=hyp(e.x-hx,e.y-hy)>110?60:20}
    pfLauf(e,vx,vy,sp,dt)}}
function pfLauf(e,vx,vy,sp,dt){const l=hyp(vx,vy);if(l<.1||!sp){e.mv=0;return 0}const x=e.x,y=e.y;move(e,vx/l*sp*dt,vy/l*sp*dt,6);const w=hyp(e.x-x,e.y-y);if(w>sp*dt*.2){e.mv=1;e.an+=w*.075;pfBlick(e,vx,vy);if(sp>90&&Math.random()<dt*9)part(e.x+Math.random()*12-6,e.y+3,'#a89a7c',14,.4)}else{e.mv=0;e.wx=-e.wx;e.wy=-e.wy}return w}
const pfBlick=(e,x,y)=>{if(Math.abs(x)>Math.abs(y)*.75)e.d=x>0?2:3;else e.d=y>0?0:1};
// ---------- Zähmen, Satteln, Aufsteigen ----------
function pferdKnopf(){if(S.in||S.wo||S.fz||sail()||faehrt())return null;if(reitet())return{t:'Absteigen',pf:'ab'};const f=S.pf;const D=f?hyp(f.x-P.x,f.y-P.y):99;if(D<26){const d=D,hint=(P.x-f.x)*(f.d===3?-1:1);if(f.hp<35)return{d,t:'Füttern',pf:'heil'};if(!f.sat&&cnt('sattel'))return{d,t:'Satteln',pf:'sat'};if(f.sat&&hint<-7&&f.d>1)return{d,t:'Satteltaschen',pf:'tasch'};if(f.hp<pfMax(f)*.8&&pfFut()&&hint>8)return{d,t:'Füttern',pf:'heil'};return{d,t:'Aufsteigen',pf:'auf'}}
  let w=null,wd=32;if(PW)for(const e of PW){const q=hyp(e.x-P.x,e.y-P.y);if(q<wd){wd=q;w=e}}return w?{d:hyp(w.x-P.x,w.y-P.y),t:w.kau>0?'Es frisst …':'Füttern',pf:'wild',e:w}:null}
const pfMax=f=>PFA[f.v].hp;
function pferdTun(c){const f=S.pf,k=c.pf;
  if(k==='wild'){const e=c.e;if(e.kau>0)return say('Lass es in Ruhe fressen');const i=pfFut();if(!i){SND.fx('no');return say('Es mag Beeren, Mais oder Weizen')}take(i,1);e.w.t++;e.kau=3.2;e.wx=e.wy=0;e.d=P.x>e.x?2:3;SND.fx('eat');for(let n=0;n<6;n++)part(e.x,e.y-20,'#ff8a9a',22,.9);if(e.w.t<3){num(e.x-6,e.y-34,'Vertrauen '+e.w.t+'/3','#ffcf5a')}else zaehmen(e)}
  if(k==='auf'){if(PFA[f.v]&&f.hp<35)return;f.r=1;P.x=f.x;P.y=f.y;P.roll=0;P.kx=P.ky=0;f.vx=f.vy=0;SND.fx('step');SND.wiehern(.5);if(!S.pfR){S.pfR=1;UI.big('Aufgesessen','Der Rollen-Knopf gibt dem Pferd die Sporen')}}
  if(k==='ab')absteigen();
  if(k==='sat'){take('sattel',1);f.sat=1;SND.fx('craft');UI.big('Gesattelt','Schneller, und hinten sind jetzt Satteltaschen')}
  if(k==='tasch'){S.over.o[1]=OID.stasche;S.over.box[1]=S.over.box[1]||[];SND.fx('open');UI.open('box',1)}
  if(k==='heil'){const i=pfFut();if(!i){SND.fx('no');return say('Es braucht Beeren, Mais oder Weizen')}take(i,1);f.hp=Math.min(pfMax(f),f.hp+35);SND.fx('eat');for(let n=0;n<6;n++)part(f.x,f.y-20,'#8ff0a0',22,.9)}
  UI.dirty=1;SAVE.now(S)}
function zaehmen(e){const alt=S.pf,neu={x:e.x,y:e.y,v:e.v,n:PFN[(S.seed+e.v*5+(S.st.zahm||0)*3)%PFN.length],hp:PFA[e.v].hp,a:100,d:e.d,r:0,sat:alt&&alt.sat||0};S.pfw=S.pfw.filter(w=>w!==e.w);if(alt)S.pfw.push({v:alt.v,t:2});S.pf=neu;PW=null;S.st.zahm=(S.st.zahm||0)+1;SND.fx('quest');SND.wiehern();xp(40);UI.big(neu.n+' vertraut dir',PFA[e.v].n+': '+PFA[e.v].k+(alt?' Dein altes Pferd ist wieder bei der Herde.':''));quest()}
function absteigen(){const f=S.pf;if(!f||!f.r)return;f.r=0;f.x=P.x;f.y=P.y;f.vx=f.vy=0;f.gal=0;for(const[a,b]of[[0,12],[14,4],[-14,4],[0,-12]])if(!boxHit(P.x+a,P.y+b,4)){P.x+=a;P.y+=b;break}P.kx=P.ky=0;SND.fx('step')}
// Vor jedem Ortswechsel (Tür in die Tiefe, Leiter, Floß) bleibt das Pferd draußen
const pfRaus=()=>{const f=S&&S.pf;if(f&&f.r){f.r=0;f.vx=f.vy=0}};
function reiten(dt,mx,my){const f=S.pf,A=PFA[f.v],ml=Math.min(1,hyp(mx,my));f.gal=Math.max(0,(f.gal||0)-dt);const g=Z.g[idx(tx(P.x),tx(P.y))],sp=A.sp*(f.sat?1.14:1)*(f.gal>0?1.5:1)*(g===G.WOOD?.5:1)*(f.hp<35?.6:1);
  f.vx=lerp(f.vx||0,mx*sp,Math.min(1,dt*(ml>.12?4.5:6)));f.vy=lerp(f.vy||0,my*sp,Math.min(1,dt*(ml>.12?4.5:6)));const x=P.x,y=P.y,hit=move(P,f.vx*dt,f.vy*dt,6),w=hyp(P.x-x,P.y-y),v=w/dt;if(hit&&w<hyp(f.vx,f.vy)*dt*.4){f.vx*=.6;f.vy*=.6}
  f.x=P.x;f.y=P.y;f.mv=v>8?1:0;P.mov=false;S.st.ritt=(S.st.ritt||0)+w/T;if(ml>.12){pfBlick(f,mx,my);if(P.sw<=0){face(mx,my);P.dir=f.d}}f.an=(f.an||0)+w*.075;
  if(f.mv&&(huf-=w)<=0){huf=f.gal>0?15:12;SND.huf(g===G.ROAD||g===G.CONC,f.gal>0);part(P.x+Math.random()*10-5,P.y+4,'#a89a7c',12,.35)}
  if(f.gal>0){for(const e of E){if(e.hp<=0||e.z||e.m.sea||e.m.big||e.ut>S.play||hyp(e.x-P.x,e.y-P.y)>13+e.m.r)continue;e.ut=S.play+.7;hurtMob(e,e.m.hv?10:20,f.vx*.9,f.vy*.9);SND.fx('hit');shake=Math.max(shake,2)}}else f.a=Math.min(100,f.a+dt*9)}
function sporen(){const f=S.pf;if(f.gal>0)return;const k=34/PFA[f.v].au;if(f.a<k)return say(f.n+' braucht eine Pause');f.a-=k;f.gal=1.9;SND.wiehern(.35);burst(P.x,P.y+3,['#c9b796','#8b7a5c'],10,40)}
// Treffer teilen sich Reiter und Pferd
function pferdTreffer(d){const f=S.pf;f.hp=Math.max(0,f.hp-d*.7);if(f.hp<=0){f.hp=1;absteigen();P.kx=70;SND.wiehern();UI.big(f.n+' ist verletzt','Es kann dich erst wieder tragen, wenn du es fütterst oder es sich erholt hat')}return d*.6}
function pferdRuf(){const f=S.pf;if(!f)return;UI.close();if(S.in||S.wo||S.fz)return say('Hier kann es nicht hinkommen');if(f.r)return;SND.tone(1500,.16,{v:.12,to:2100});SND.tone(2100,.3,{v:.12,to:1500,w:.17});f.ruf=9;rufT=0;if(hyp(f.x-P.x,f.y-P.y)>300){let b=null;for(let t=0;t<60;t++){const a=Math.random()*TAU,x=P.x+Math.cos(a)*210,y=P.y+Math.sin(a)*210;if(inZ(tx(x),tx(y))&&!boxHit(x,y,6)&&flowDir({x,y,z:0})){b=[x,y];break}}if(!b)b=[P.x+18,P.y];f.x=b[0];f.y=b[1];unstick(f,6)}say(f.n+' kommt')}
function pferdTakt(dt){onZ(S.over,()=>wildTakt(dt));const f=S.pf;if(!f)return;f.hp=Math.min(pfMax(f),f.hp+dt*.12);if(f.r){if(!reitet())f.r=0;return}if(f.pan>0&&!S.in&&!S.wo&&!S.fz){f.pan-=dt;f.mv=0;onZ(S.over,()=>pfLauf(f,Math.cos(f.pa||0),Math.sin(f.pa||0),f.hp<35?70:125,dt));return}f.a=Math.min(100,f.a+dt*14);f.mv=0;if(S.in||S.wo)return;
  if(f.ruf>0){f.ruf-=dt;const d=hyp(P.x-f.x,P.y-f.y);if(d<24||S.fz){f.ruf=0;return}onZ(S.over,()=>{f.z=0;const q=d>40&&flowDir(f),w=pfLauf(f,q?q.x:P.x-f.x,q?q.y:P.y-f.y,d>60?165:80,dt);if(w<30*dt)rufT+=dt;if(rufT>1.2||f.ruf<=0){f.x=P.x+14;f.y=P.y+4;unstick(f,6);f.ruf=0}});delete f.z}}
const pferdHTML=()=>{const f=S.pf;if(!f)return'';return`<button class="rec" data-a="pfruf">${pic('sattel','l')}<span><b>${f.n} rufen</b><small>${PFA[f.v].n}, Leben ${Math.round(f.hp/pfMax(f)*100)} %${f.sat?', gesattelt':''}. ${f.r?'Du sitzt gerade im Sattel.':'Kommt auf deinen Pfiff.'}</small></span></button>`};
const pferdChip=()=>reitet()?`<i class="${S.pf.a<34?'r':'y'}">${S.pf.n} ${Math.round(S.pf.a)} %</i>`:'';
function pferdPfeile(l){if(Z.lvl||S.wo)return;const f=S.pf;if(f&&!f.r&&hyp(f.x-P.x,f.y-P.y)>120)l.push({x:f.x,y:f.y,c:'#d9a35c',n:f.n})}
// ---------- Bär und Wildschwein ----------
function baerAI(e,dt,dx,dy,d){if(e.wut>0){e.wut-=dt;if(d>230||e.wut<=0){e.wut=0;e.st='idle';e.ruh=6}return false}e.ruh=Math.max(0,(e.ruh||0)-dt);
  if(e.hp<e.max&&!e.ruh||d<44&&!e.ruh){e.wut=11;e.st='chase';e.auf=0;SND.fx('roar');shake=Math.max(shake,4);return false}
  if(d<112&&!e.ruh&&los(e.x,e.y-4,P.x,P.y-4)){if(!e.auf){SND.fx('growl');if(!EGO.on)num(e.x-10,e.y-44,'!','#ff8a5a');if(!S.st.baerS){S.st.baerS=1;UI.big('Ein Bär','Geh langsam zurück, dann lässt er dich in Ruhe')}}e.auf=(e.auf||0)+dt;e.dir=dx>0?2:3;e.mv=0;if(e.auf>3.4){e.wut=9;e.st='chase';SND.fx('roar');e.auf=0;return false}return true}
  e.auf=0;e.st='idle';wander(e,dt);const l=hyp(e.wx,e.wy);e.mv=l>.1;if(l>.1){move(e,e.wx/l*20*dt,e.wy/l*20*dt,5,1);e.an+=dt*2.4;if(Math.abs(e.wx)>.15)e.dir=e.wx>0?2:3}return true}
function keilerAI(e,dt,dx,dy,d){if(e.stun>0){e.stun-=dt;e.mv=0;return true}
  if(e.dash>0){e.dash-=dt;const h=move(e,e.dx*235*dt,e.dy*235*dt,4,1);e.mv=1;e.an+=dt*16;e.dir=e.dx>0?2:3;part(e.x,e.y+3,'#8b7a5c',22,.4);if(d<15&&!e.trf){e.trf=1;hurt(e.dmg,e.x,e.y,'ein Wildschwein');P.kx=e.dx*150;P.ky=e.dy*150}if(h){e.dash=0;e.stun=1.7;shake=Math.max(shake,4);SND.fx('slam')}return true}
  if(e.wu>0){e.wu-=dt;e.mv=0;e.an+=dt*5;if(Math.random()<dt*34)part(e.x-e.dx*8,e.y+3,'#8b7a5c',30,.45);if(Math.random()<dt*7)wolke(e.x-e.dx*9,e.y+2,'#a08c68',{vx:-e.dx*22,vy:-e.dy*22-3,g:.45,l:.6});return true}
  if(e.hp<e.max||d<46&&!P.leis)e.zorn=8;e.zorn=Math.max(0,(e.zorn||0)-dt);
  if(e.zorn>0&&d<170){e.next=(e.next||0)-dt;if(e.next<=0&&d<130&&los(e.x,e.y-4,P.x,P.y-4)){const a=Math.atan2(dy,dx);e.dx=Math.cos(a);e.dy=Math.sin(a);e.dir=dx>0?2:3;e.wu=.65;e.trf=0;e.next=2.3;SND.fx('growl');TEL.push({e,k:'line',x:e.x,y:e.y,a,len:135,w:13,l:.65,max:.65,f(){if(e.hp>0)e.dash=.58}});return true}// Zu weit weg kommt es näher, zu nah nimmt es Anlauf, dazwischen umkreist es dich
const l=d||1,nah=clamp((d-72)/22,-.6,1),um=(1-Math.abs(nah))*(e.seite||(e.seite=Math.random()<.5?-1:1)),zx=dx/l*nah-dy/l*um*.7,zy=dy/l*nah+dx/l*um*.7,q=1-Math.exp(-dt*8);e.gx=(e.gx||0)+(zx-(e.gx||0))*q;e.gy=(e.gy||0)+(zy-(e.gy||0))*q;if(move(e,e.gx*58*dt,e.gy*58*dt,4,1)&&(e.klemm=(e.klemm||0)+dt)>.3){e.klemm=0;e.seite*=-1}e.mv=1;e.an+=dt*7;if(Math.abs(e.gx)>.15)e.dir=e.gx>0?2:3;return true}
  wander(e,dt);const l=hyp(e.wx,e.wy);e.mv=l>.1;if(l>.1){move(e,e.wx/l*20*dt,e.wy/l*20*dt,4,1);e.an+=dt*3;if(Math.abs(e.wx)>.15)e.dir=e.wx>0?2:3}return true}
let wiT=8;
function wildSpawn(pos,X,Y){if((wiT-=1)>0||blood())return;wiT=5;const g=Z.g[idx(X,Y)],h=hyp(X-80,Y-84);if(h<20||E.some(e=>e.raz))return;const r=Math.random();
  if(g===G.FOREST&&dayNo()>=2&&r<.3&&!E.some(e=>e.k==='baer')){const p=pos()||pos();if(p&&Z.g[idx(tx(p[0]),tx(p[1]))]===G.FOREST)spawn('baer',...p)}
  else if((g===G.FOREST||g===G.GRASS)&&r>.7&&!E.some(e=>e.k==='keiler')){const p=pos();if(p)for(let k=0,n=1+(Math.random()<.45);k<n;k++)if(!boxHit(p[0]+k*14,p[1]+k*8,5))spawn('keiler',p[0]+k*14,p[1]+k*8)}}
Object.assign(MOB,{baer:{n:'Bär',hp:300,dmg:25,sp:82,r:8,atk:1.15,see:0,beast:1,hv:1,fo:4,dr:[['fleisch',1,5,8],['bfell',1,1,1],['leder',1,3,5]]},
 keiler:{n:'Wildschwein',hp:58,dmg:15,sp:58,r:6,atk:1.4,see:0,beast:1,fo:4,dr:[['fleisch',1,3,5],['leder',1,1,3]]}});
Object.assign(I,{sattel:{n:'Sattel',r:1,m:1,k:'mat',d:'Geh damit zu deinem Pferd. Es wird schneller und bekommt Satteltaschen.'},bfell:{n:'Bärenfell',r:2,m:5,k:'mat',d:'Dicht und schwer. Daraus wird ein Bärenpelz.'},
 baerm:{n:'Bärenpelz',r:2,k:'arm',df:.42,look:14,warm:1,nass:.4,d:'42 % weniger Schaden und so warm, dass dir keine Nacht etwas anhat.'}});
REC.push({o:'sattel',c:{leder:8,stoff:6,schrott:8},s:1},{o:'baerm',c:{bfell:1,leder:10,stoff:8},s:1});
ob('stasche',{n:'Satteltaschen',box:'own'});
// ---------- Töne ----------
SND.wiehern=function(v=1){const f=520+Math.random()*90;for(let k=0;k<7;k++)this.tone(f*(1.5-k*.11)*(k%2?1.09:1),.12,{v:.055*v*(1-k*.08),t:'sawtooth',w:k*.085,to:f*(1.4-k*.12)});this.noise(.25,1500,{v:.05*v,to:600,w:.6})};
SND.huf=function(hart,g){const r=.9+Math.random()*.2,v=g?.13:.085;for(const w of g?[0,.07]:[0]){this.tone((hart?210:105)*r,.055,{v,to:(hart?120:55),w});this.noise(.04,(hart?2400:700)*r,{v:v*.7,to:300,w})}};
// ---------- Bilder ----------
const pferdBild=(f,d,sat)=>{const s=CH[(sat?'pfs':'pfe')+f.v][d];return s[f.mv?Math.abs(f.an|0)%s.length:0]};
function malPferd(X,f,ox,oy){const x=Math.round(f.x-ox),y=Math.round(f.y-oy),s=pferdBild(f,f.d,f.sat),hop=f.mv?Math.round(Math.abs(Math.sin(f.an*Math.PI/2))*(f.gal>0?3:1)):0,gr=!f.r&&!f.mv&&(f.kau>0||Math.sin(REN.t*.5+f.v*2)>.3)&&f.d>1,bild=gr?CH[(f.sat?'pfs':'pfe')+f.v].g[f.d-2]:s;X.fillStyle='rgba(10,12,20,.36)';REN.disc(X,x,y+3,f.d>1?14:8,4);
  const pf=()=>X.drawImage(bild,x-(bild.width>>1),y+5-bild.height-hop),rei=()=>{const m=P.mov;P.mov=false;REN.ri=1;REN.player(X,ox+(f.d===2?3:f.d===3?-3:0),oy+(f.d>1?13:f.d?12:17)+hop);REN.ri=0;P.mov=m};if(!f.r)return pf();if(f.d>1){pf();rei()}else{rei();pf()}}
function malPferde(L){const f=S.pf;if(!S.fz||f){if(f&&!S.wo&&!S.in)L.push([f.y+3.1,21,f])}if(PW)for(const e of PW)if(Math.abs(e.x-P.x)<330&&Math.abs(e.y-P.y)<330)L.push([e.y+3,21,e])}
const pferdSchatten=(e,put,ox,oy)=>put(pferdBild(e,e.d,e.sat),e.x-ox,e.y+3-oy,2);
function pferdFiguren(tier,bein){PFA.forEach((A,v)=>{const[a,b,c,m,l]=A.c;for(const sat of[0,1]){
  const seite=(f,gr)=>{const k=cv(46,40),y=f%2?1:0,s=[[0,0,0,0],[4,-3,3,-4],[1,-1,-1,1],[-4,3,-3,4]][gr?0:f];
    for(const[i,x]of[[0,12],[1,17],[2,27],[3,31]]){const hi=i%2,fx=x+s[i],kn=x+s[i]*.35;line(k,x,24+y,kn,30,hi?b:a,3);line(k,kn,30,fx,36,hi?b:a,2);R(k,fx-1,36,3,2,'#1b1719')}
    blobs(k,[[14,20+y,7,6.5],[22,20+y,9,6],[30,19+y,6,6.5]],[b,a,a,c],v+3,.25);R(k,10,15+y,22,1,c);R(k,12,25+y,20,1,b);
    // Schweif
    line(k,8,17+y,4+(f===1?-1:0),22+y,m,3);line(k,4,21+y,3+(f%2),30+y,m,3);
    if(gr){line(k,33,17+y,39,26,a,6);line(k,34,14+y,39,23,m,2);blobs(k,[[40,30,3.4,4.4]],[b,a,c],2,.2);R(k,39,33,4,3,b);R(k,41,28,1,1,'#101014')}
    else{line(k,32,17+y,37,8+y,a,7);line(k,31,15+y,35,5+y,m,3);R(k,36,4+y,6,6,a);R(k,36,4+y,6,1,c);line(k,40,7+y,43,11+y,a,4);R(k,42,11+y,3,3,b);R(k,40,6+y,1,2,'#101014');R(k,36,1+y,2,4,a);R(k,39,2+y,1,3,b);R(k,42,8+y,1,3,l);R(k,37,3+y,3,2,m)}
    if(sat){R(k,18,14+y,10,3,'#7a4a26');R(k,18,14+y,10,1,'#b97a42');R(k,17,12+y,2,4,'#5a3318');R(k,26,12+y,2,3,'#5a3318');R(k,16,17+y,13,3,'#a8352b');R(k,16,17+y,13,1,'#d8604f');R(k,22,20+y,1,6,'#3a2418');R(k,11,16+y,6,7,'#8a5a32');R(k,11,16+y,6,2,'#b98450');R(k,13,18+y,2,2,'#e0b23c');if(!gr){R(k,38,8+y,5,1,'#5a3318');line(k,38,9+y,28,14+y,'#3a2418')}}
    return outline(k)};
  const vorn=(f,zu)=>{const k=cv(30,40),y=f%2?1:0,p=[0,3,0,-3][f];for(const[x,q]of[[8,p],[18,-p]]){const h=Math.max(7,12-Math.max(0,q));R(k,x,24,4,h,b);R(k,x,24,2,h,a);R(k,x,24+h-1,4,2,'#1b1719')}
    if(zu){blobs(k,[[15,13+y,4.5,6]],[b,a,c],3,.2);R(k,13,6+y,4,9,m);R(k,10,6+y,2,3,a);R(k,18,6+y,2,3,a)}
    blobs(k,[[15,20+y,9.5,8.5]],[b,a,a,c],v+5,.2);
    if(zu){line(k,15,17+y,15,31+y,m,4);line(k,14,18+y,14,30+y,c,1);if(sat){R(k,7,14+y,16,3,'#a8352b');R(k,7,14+y,16,1,'#d8604f');R(k,3,17+y,5,8,'#8a5a32');R(k,22,17+y,5,8,'#8a5a32');R(k,3,17+y,5,2,'#b98450');R(k,22,17+y,5,2,'#b98450')}}
    else{if(sat){R(k,4,15+y,3,9,'#a8352b');R(k,23,15+y,3,9,'#7a2620')}blobs(k,[[15,17+y,6,7]],[b,a,c],4,.2);R(k,11,9+y,8,9,a);R(k,11,9+y,2,9,c);R(k,17,9+y,2,9,b);R(k,12,18+y,6,6,b);R(k,12,18+y,6,2,a);R(k,12,21+y,2,1,'#101014');R(k,16,21+y,2,1,'#101014');R(k,10,12+y,2,2,'#101014');R(k,18,12+y,2,2,'#101014');R(k,10,12+y,1,1,'#fff');R(k,14,11+y,2,7,l);R(k,10,6+y,2,4,a);R(k,18,6+y,2,4,a);R(k,12,7+y,6,3,m);R(k,14,10+y,2,2,m);if(sat){R(k,11,16+y,8,1,'#5a3318');R(k,10,17+y,1,3,'#5a3318');R(k,19,17+y,1,3,'#5a3318')}}return outline(k)};
  const q=[0,1,2,3],s=q.map(f=>seite(f)),n=(sat?'pfs':'pfe')+v;CH[n]=[q.map(f=>vorn(f,0)),q.map(f=>vorn(f,1)),s,s.map(flip)];const g=seite(0,1);CH[n].g=[g,flip(g)]}});
 const baer=(f,auf)=>{const c=cv(46,auf?50:36),y=f%2;if(auf){for(const x of[16,26])R(c,x,38,6,9,'#4a3020');blobs(c,[[23,30,11,12],[23,20,9,8]],['#3a2418','#5a3a26','#7a5236','#96694a'],4,.7);for(const x of[10,32]){blobs(c,[[x+2,22,4,8]],['#4a3020','#6a4630'],2,.4);R(c,x,29,5,3,'#2a1a12');R(c,x,31,1,3,'#e8dcc0');R(c,x+2,31,1,3,'#e8dcc0');R(c,x+4,31,1,3,'#e8dcc0')}blobs(c,[[24,9,7,6]],['#5a3a26','#7a5236','#96694a'],3,.4);R(c,17,2,4,4,'#5a3a26');R(c,27,2,4,4,'#5a3a26');R(c,25,10,7,5,'#c9a078');R(c,30,10,2,2,'#15141a');R(c,22,8,1,2,'#15141a');R(c,28,8,1,2,'#15141a');R(c,25,13,6,3,'#7a2620');R(c,25,13,1,2,'#fff');R(c,30,13,1,2,'#fff')}
  else{bein(c,f,[10,15,27,31],24,8,'#4a3020','#36221a');for(const x of[9,14,26,30])R(c,x,31,5,2,'#2a1a12');blobs(c,[[15,18+y,10,9],[26,18+y,10,9],[27,12+y,6,5]],['#3a2418','#5a3a26','#7a5236','#96694a'],6,.8);blobs(c,[[36,18+y,6,6]],['#5a3a26','#7a5236','#96694a'],3,.4);R(c,32,10+y,3,4,'#5a3a26');R(c,37,11+y,3,3,'#5a3a26');R(c,39,19+y,5,4,'#c9a078');R(c,43,19+y,2,2,'#15141a');R(c,38,16+y,1,2,'#15141a');R(c,5,15+y,2,3,'#7a5236')}return outline(c)};
 tier('baer',f=>baer(f,0));const st=baer(0,1);CH.baer.st=[st,flip(st)];
 tier('keiler',f=>{const c=cv(32,25),y=f%2;bein(c,f,[7,11,19,22],16,6,'#3a2c26','#2a201c');blobs(c,[[12,12+y,8,6.5],[20,12+y,7,6.5]],['#3a2c26','#54413a','#6e574c'],5,.8);for(let x=6;x<24;x+=2)R(c,x,4+y+(x%4?0:1),1,4,'#2a201c');blobs(c,[[25,14+y,4.5,4.5]],['#54413a','#6e574c'],2,.3);R(c,28,14+y,3,4,'#a87c70');R(c,30,15+y,1,1,'#2a1614');R(c,27,17+y,1,3,'#f4ecd8');R(c,28,16+y,1,2,'#fff');R(c,25,12+y,1,1,'#ff9a42');R(c,21,7+y,3,3,'#3a2c26');line(c,4,11+y,2,8+y,'#54413a');return outline(c)});
 makeSet('p14',Object.assign({},PAL.p0,{coat:'#5a3a26',coat2:'#3a2418',coat3:'#8a5f42',cap:'#6a4630',cap2:'#3a2418',cap3:'#96694a',scarf:'#c9a078',pack:'#4a3a2a',pack2:'#33281e',pack3:'#6e5a44',plate:0}))}
function pferdSymbole(mk){mk('sattel',c=>{R(c,3,6,10,4,'#7a4a26');R(c,3,6,10,1,'#b97a42');R(c,2,3,3,5,'#7a4a26');R(c,2,3,1,5,'#b97a42');R(c,11,4,3,4,'#5a3318');R(c,4,10,8,2,'#a8352b');R(c,7,10,1,3,'#3a2418');R(c,6,12,3,2,'#c2cbd0')});
 mk('bfell',c=>{blobs(c,[[8,8,5.5,5]],['#3a2418','#5a3a26','#7a5236'],4,.6);for(const[x,y]of[[2,3],[11,3],[2,11],[11,11]])R(c,x,y,3,3,'#5a3a26');R(c,6,1,4,3,'#7a5236');R(c,6,3,1,1,'#15141a');R(c,9,3,1,1,'#15141a')});
 mk('baerm',c=>{R(c,4,3,8,11,'#5a3a26');R(c,2,4,3,8,'#6a4630');R(c,11,4,3,8,'#4a3020');R(c,4,2,8,3,'#96694a');R(c,7,5,2,9,'#3a2418');R(c,5,6,1,6,'#7a5236');R(c,10,6,1,6,'#7a5236');R(c,2,11,3,2,'#c9a078');R(c,11,11,3,2,'#c9a078')})}
