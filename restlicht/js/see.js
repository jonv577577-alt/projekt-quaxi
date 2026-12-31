// Restlicht – Floß, Meer und Inseln
// Zwei Welten: 0 = Heimat, 1 = Meer. S.over ist immer die Welt, in der der Spieler steht, S.far die andere.
// Das Floß liegt nie im Boden: Solange es ankert, stehen seine Bauten in Z.o, beim Segeln in S.raft.o.
'use strict';
const RD=new Set();let TG=[],tgT=0,haiT=30,inT=0,FI=null,landT=0;
const deck=i=>Z===S.over&&RD.has(i);
const nass=i=>Z.g[i]===G.WATER&&!deck(i);
const sail=()=>!!(S&&S.raft&&S.raft.sail);
const RK=k=>k.split(',').map(Number);
const KERN=(a,b)=>Math.abs(a)<2&&Math.abs(b)<2;
function decks(){RD.clear();const r=S.raft;if(r&&!r.sail)for(const k in r.t){const[a,b]=RK(k);RD.add((r.y+b)*S.over.w+r.x+a)}}
const anDeck=()=>!!S.raft&&!S.in&&!S.fz&&(S.raft.sail||RD.has(tx(P.y)*S.over.w+tx(P.x)));

// ---------- Welt ----------
function genMeer(seed){const W=160,z=newZone(W,W,G.WATER),r=RNG((seed^0x5ea5ea)>>>0),at=(x,y)=>y*W+x;
  const P={palme:{x:50+r.i(-4,4),y:118+r.i(-3,3),r:17,n:'Palmeninsel'},frost:{x:116+r.i(-3,3),y:96+r.i(-3,3),r:24,n:'Frostkap'},vulkan:{x:42+r.i(-3,3),y:56+r.i(-3,3),r:23,n:'Aschehorn'},turm:{x:106+r.i(-4,4),y:30+r.i(-2,2),r:12,n:'Leuchtturm'}};
  const isl=[];for(let t=0;t<900&&isl.length<8;t++){const p={x:r.i(12,147),y:r.i(12,138),r:r.i(3,5)};if(Object.values(P).every(q=>hyp(q.x-p.x,q.y-p.y)>q.r+p.r+9)&&isl.every(q=>hyp(q.x-p.x,q.y-p.y)>20))isl.push(p)}
  const land=(p,k,s)=>{const R=Math.ceil(p.r*1.35)+1;for(let y=p.y-R;y<=p.y+R;y++)for(let x=p.x-R;x<=p.x+R;x++){if(x<4||y<4||x>W-5||y>W-5)continue;const q=hyp(x-p.x,y-p.y)/p.r+(fbm(x*.09,y*.09,seed+s)-.5)*.75,n=fbm(x*.11,y*.11,seed+s+9);if(q>=1)continue;let g;
    if(k==='palme')g=q>.76?G.SAND:n>.52?G.FOREST:n<.36?G.SAND:G.GRASS;else if(k==='frost')g=n>.64?G.ROCK:G.SNOW;else if(k==='vulkan')g=q>.36&&q<.84&&n>.6?G.LAVA:G.ROCK;else if(k==='turm')g=q>.74?G.SAND:G.GRASS;else g=q>.45?G.SAND:G.GRASS;z.g[at(x,y)]=g}};
  let s=1;for(const k in P)land(P[k],k,s+=40);for(const p of isl)land(p,'',s+=40);
  const put=(x,y,id)=>{const i=at(x,y);if(z.g[i]!==G.WATER&&!z.o[i])z.o[i]=OID[id]};
  const area=(x0,y0,w,h,g)=>{for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){z.g[at(x,y)]=g;z.o[at(x,y)]=0}};
  // Palmeninsel: gestrandetes Schiff
  {const p=P.palme;area(p.x-4,p.y-3,9,6,G.SAND);z.o[at(p.x,p.y-1)]=OID.wrack;for(const a of[-2,-1,1,2])z.o[at(p.x+a,p.y-1)]=OID.sperr;put(p.x-4,p.y+1,'crate');put(p.x+4,p.y+1,'barrel');put(p.x+3,p.y+2,'crate');put(p.x-3,p.y+2,'barrel')}
  // Frostkap: Forschungsstation
  {const p=P.frost,X=p.x-5,Y=p.y-5;area(X-1,Y-1,12,10,G.SNOW);for(let y=0;y<8;y++)for(let x=0;x<10;x++){const i=at(X+x,Y+y),e=x===0||y===0||x===9||y===7;z.g[i]=G.CONC;if(e&&!(y===7&&(x===4||x===5)))z.o[i]=OID[(x===2||x===7)&&(y===0||y===7)?'rwin':'rwall']}
   for(const[a,b,id]of[[4,1,'eiskiste'],[1,1,'server'],[8,1,'server'],[1,3,'locker'],[8,3,'locker'],[1,6,'lampg'],[8,6,'lampg'],[6,1,'table']])z.o[at(X+a,Y+b)]=OID[id]}
  // Aschehorn: Arena im Krater
  {const p=P.vulkan;for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++){const d=hyp(x,y);if(d<6.6)z.g[at(p.x+x,p.y+y)]=G.ROCK;else if(d<7.8&&Math.abs(x)>2&&Math.abs(y)>2)z.g[at(p.x+x,p.y+y)]=G.LAVA}for(const[a,b]of[[-11,3],[12,-4],[2,12]])put(p.x+a,p.y+b,'mil')}
  {const p=P.turm;area(p.x-2,p.y-2,5,4,G.CONC);z.o[at(p.x,p.y-1)]=OID.turm;z.o[at(p.x-1,p.y-1)]=z.o[at(p.x+1,p.y-1)]=OID.sperr;put(p.x-4,p.y+3,'crate');put(p.x+5,p.y+1,'mil')}
  for(const p of isl){put(p.x,p.y,r()<.35?'mil':'crate');put(p.x+1,p.y-1,'palme')}
  const all=Object.entries(P);
  for(let y=3;y<W-3;y++)for(let x=3;x<W-3;x++){const i=at(x,y),g=z.g[i];if(g===G.WATER||g===G.LAVA||g===G.CONC||z.o[i])continue;const n=all.find(([,p])=>hyp(x-p.x,y-p.y)<p.r*1.4),k=n?n[0]:'',p=n&&n[1],q=r();if(p&&hyp(x-p.x,y-p.y)<(k==='vulkan'?7:4.5))continue;let id=0;
    if(k==='frost')id=g===G.ROCK?(q<.16?'titanerz':q<.26?'eisblock':0):q<.05?'eistanne':q<.066?'eisblock':q<.075?'titanerz':q<.095?'twig':0;
    else if(k==='vulkan')id=q<.035?'obsid':q<.06?'ore':q<.08?'rock':q<.1?'dead':q<.12?'pebble':0;
    else if(k==='turm')id=g===G.GRASS?(q<.05?'oak':q<.09?'bush':q<.11?'twig':0):q<.04?'palme':0;
    else id=g===G.FOREST?(q<.17?'palme':q<.21?'bush':q<.24?'twig':q<.26?'rock':0):g===G.GRASS?(q<.05?'palme':q<.08?'bush':q<.1?'pebble':0):q<.03?'palme':q<.05?'pebble':q<.07?'twig':0;
    if(id)z.o[i]=OID[id]}
  z.poi=all.map(([k,p])=>({k,x:p.x,y:p.y,r:p.r,n:p.n}));z.sx=P.palme.x*T+8;z.sy=(P.palme.y+2)*T+8;z.meer=1;return z}

// Alles, was zu einer Welt gehört, tauscht gemeinsam den Platz
const WF=['over','ups','seen','air','fl','graves'];
function weltTausch(){const c={},f=S.far||{over:genMeer(S.seed)};for(const k of WF){if(S[k]!==undefined)c[k]=S[k];if(f[k]!==undefined)S[k]=f[k];else delete S[k]}S.far=c;S.wo=S.wo?0:1;FAHR=null}

// ---------- Floß ----------
// Von wo aus kommt ein Floß aufs offene Meer? Suche vom Kartenrand aus.
let FAHR=null;
function fahrbar(){const z=S.over;if(FAHR&&FAHR.z===z)return FAHR;const W=z.w,H=z.h,m=new Uint8Array(W*H),ok=(x,y)=>{for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(z.g[(y+b)*W+x+a]!==G.WATER)return false;return true},q=[];const go=(x,y)=>{if(x<1||y<1||x>W-2||y>H-2)return;const i=y*W+x;if(m[i]||!ok(x,y))return;m[i]=1;q.push(i)};
  for(let k=1;k<W-1;k++){go(k,1);go(k,H-2);go(1,k);go(W-2,k)}while(q.length){const i=q.pop(),x=i%W,y=i/W|0;go(x+1,y);go(x-1,y);go(x,y+1);go(x,y-1)}m.z=z;return FAHR=m}
const begeh=(x,y)=>{if(!inZ(x,y))return false;const i=idx(x,y),g=Z.g[i],o=O[Z.o[i]];return g!==G.WATER&&g!==G.LAVA&&g!==G.VOID&&!(o&&o.so)};
function platzFloss(){const m=fahrbar(),X=tx(P.x),Y=tx(P.y);let b=null,bd=99;const da=new Set([idx(X,Y)]),q=[...da];while(q.length){const i=q.pop();for(const d of[1,-1,Z.w,-Z.w]){const j=i+d,x=j%Z.w,y=j/Z.w|0;if(da.has(j)||Math.abs(x-X)>7||Math.abs(y-Y)>7||!begeh(x,y))continue;da.add(j);q.push(j)}}const zuF=(x,y)=>inZ(x,y)&&da.has(idx(x,y));for(let y=Y-4;y<=Y+4;y++)for(let x=X-4;x<=X+4;x++){if(!inZ(x,y)||!m[idx(x,y)])continue;const d=hyp(x-X,y-Y);if(d>=bd||d>4.3)continue;let n=0;for(let k=-1;k<2;k++)if(zuF(x+k,y-2)||zuF(x+k,y+2)||zuF(x-2,y+k)||zuF(x+2,y+k))n=1;if(n){bd=d;b=[x,y]}}return b}
function bauFloss(x,y){S.raft={x,y,t:{},o:{},w:S.wo||0};for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)S.raft.t[a+','+b]=1;decks();Z.o[idx(x,y)]=OID.ruder;Z.live=buildLights();FLOW.t=0;SND.fx('build');SND.fx('splash');for(let k=0;k<24;k++)part(x*T+8,y*T+8,k%3?'#cfeef2':'#5cb0b2',80);UI.big('Dein Floß','Steig auf und nimm das Ruder')}
const relK=(x,y)=>(x-S.raft.x)+','+(y-S.raft.y);
const amFloss=(x,y)=>S.raft&&!S.raft.sail&&!S.fz&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>S.raft.t[(x-S.raft.x+a)+','+(y-S.raft.y+b)]);
// Fällt das Floß ohne dieses Feld auseinander?
function haelt(k){const t={...S.raft.t};delete t[k];const q=['0,0'],s=new Set(q);while(q.length){const[a,b]=RK(q.pop());for(const j of[(a+1)+','+b,(a-1)+','+b,a+','+(b+1),a+','+(b-1)])if(t[j]&&!s.has(j)){s.add(j);q.push(j)}}return s.size===Object.keys(t).length}
function abFeld(k){delete S.raft.t[k];decks();FLOW.t=0;if(!S.raft.sail&&!S.fz&&!S.in&&!dead)onZ(S.over,()=>unstick(P,4))}
// Felder, die der Hai abbeißen kann: außen, leer, nicht der Rumpf
function rand(){const r=S.raft,l=[];for(const k in r.t){const[a,b]=RK(k);if(KERN(a,b))continue;if(r.sail?r.o[k]:S.over.o[(r.y+b)*S.over.w+r.x+a])continue;if(!r.sail&&tx(P.x)===r.x+a&&tx(P.y)===r.y+b)continue;if([[1,0],[-1,0],[0,1],[0,-1]].every(([u,v])=>r.t[(a+u)+','+(b+v)]))continue;if(haelt(k))l.push(k)}return l}
const flossX=()=>S.raft.sail?S.raft.px:S.raft.x*T,flossY=()=>S.raft.sail?S.raft.py:S.raft.y*T;

function ablegen(){const r=S.raft,z=S.over;if(S.fz||!r)return;build=null;r.o={};delete r.bed;for(const k in r.t){const[a,b]=RK(k),i=(r.y+b)*z.w+r.x+a,o=O[z.o[i]];if(!o)continue;const e=r.o[k]={id:o.id};if(z.hp[i]!=null)e.hp=z.hp[i];if(z.box[i])e.box=z.box[i];if(z.bt[i])e.bt=z.bt[i];if(z.lock&&z.lock[i]){e.lock=z.lock[i];delete z.lock[i]}if(P.bed===i&&(P.bedw||0)===(S.wo||0)&&!P.bedz)r.bed=k;if(o.id==='bag')S.graves=(S.graves||[]).filter(g=>g[1]!==i||g[0]);z.o[i]=0;delete z.hp[i];delete z.box[i];delete z.bt[i]}
  r.sail=1;r.px=r.x*T;r.py=r.y*T;r.vx=r.vy=0;decks();z.live=buildLights();REN.lit.clear();FLOW.t=0;landT=2;FI=null;SND.fx('splash');S.st.seg=1;quest();if(!S.st.segT){S.st.segT=1;say('Steuere mit dem Daumen. Treibgut sammelst du im Vorbeifahren.')}SAVE.now(S)}
const frei9=(x,y)=>{const r=S.raft,z=S.over;for(const k in r.t){const[a,b]=RK(k),X=x+a,Y=y+b;if(X<0||Y<0||X>=z.w||Y>=z.h||z.g[Y*z.w+X]!==G.WATER)return false}return true};
const anLand=(x,y)=>{for(const k in S.raft.t){const[a,b]=RK(k);for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]])if(begeh(x+a+u,y+b+v))return true}return false};
function ankern(still){const r=S.raft,z=S.over;if(!r||!r.sail)return;const fx=r.px/T,fy=r.py/T;let b=null,bd=1e9;
  for(let y=Math.floor(fy)-3;y<=Math.ceil(fy)+3;y++)for(let x=Math.floor(fx)-3;x<=Math.ceil(fx)+3;x++){if(!frei9(x,y))continue;const d=hyp(x-fx,y-fy),w=d<2.6&&anLand(x,y)?d-9:d;if(w<bd){bd=w;b=[x,y]}}
  if(!b){for(let R=1;R<80&&!b;R++)for(let y=-R;y<=R&&!b;y++)for(let x=-R;x<=R;x++)if(frei9(Math.round(fx)+x,Math.round(fy)+y)){b=[Math.round(fx)+x,Math.round(fy)+y];break}if(!b)return}
  const mx=b[0]*T-r.px,my=b[1]*T-r.py;P.x+=mx;P.y+=my;r.x=b[0];r.y=b[1];r.sail=0;for(const k in r.o){const[a,c]=RK(k),i=(r.y+c)*z.w+r.x+a,e=r.o[k];if(!OID[e.id])continue;z.o[i]=OID[e.id];if(e.hp!=null)z.hp[i]=e.hp;if(e.box)z.box[i]=e.box;if(e.bt)z.bt[i]=e.bt;if(e.lock)(z.lock=z.lock||{})[i]=e.lock;if(e.id==='bag')(S.graves=S.graves||[]).push([0,i,0]);if(r.bed===k){P.bed=i;P.bedw=S.wo||0;P.bedz=0}}
  r.o={};decks();Z=S.over;z.live=buildLights();REN.lit.clear();REN.cx+=mx;REN.cy+=my;FLOW.t=0;if(!dead)unstick(P,4);if(!still){SND.fx('splash');SND.fx('chain');for(let k=0;k<14;k++)part(r.x*T+8+(k%3-1)*24,r.y*T+34,'#cfeef2',50);SAVE.now(S)}}
function rumpfFrei(x,y){const z=S.over;for(const k in S.raft.t){const[a,b]=RK(k),x0=(x+a*T+1)>>4,x1=(x+a*T+14)>>4,y0=(y+b*T+1)>>4,y1=(y+b*T+14)>>4;for(let Y=y0;Y<=y1;Y++)for(let X=x0;X<=x1;X++)if(X>=0&&Y>=0&&X<z.w&&Y<z.h&&z.g[Y*z.w+X]!==G.WATER)return false}return true}
const hatAuf=id=>{const r=S.raft;if(r.sail)return Object.values(r.o).some(e=>e.id===id);for(const i of RD)if(S.over.o[i]===OID[id])return true;return false};
let wakeT=0,segel=0;
function segeln(dt,mx,my){const r=S.raft,n=Object.keys(r.t).length;segel=hatAuf('segel');const v=(segel?90:56)*schSegel()*(1-Math.min(.25,Math.max(0,n-9)*.008)),k=1-Math.pow(.18,dt);r.vx+=(mx*v-r.vx)*k;r.vy+=(my*v-r.vy)*k;let hit=0;
  const X=r.px+r.vx*dt,Y=r.py+r.vy*dt;if(rumpfFrei(X,r.py))r.px=X;else{r.vx=0;hit=1}if(rumpfFrei(r.px,Y))r.py=Y;else{r.vy=0;hit=1}
  landT-=dt;if(hit&&landT<=0&&hyp(mx,my)>.3){landT=9;SND.fx('stone');shake=3;say('Land! Tippe auf „Anker werfen“')}
  P.x=r.px+8;P.y=r.py+23;P.mov=false;P.kx=P.ky=0;P.roll=0;if(hyp(mx,my)>.12&&P.sw<=0)face(mx,my);
  const s=hyp(r.vx,r.vy);wakeT-=dt*s;if(s>12&&wakeT<0){wakeT=9;for(let j=0;j<2;j++)part(r.px+8-r.vx/s*26+(Math.random()-.5)*34,r.py+8-r.vy/s*26+(Math.random()-.5)*34,'#cfeef2',14,.9)}
  // Kartenrand: hinüber in die andere Welt
  const w=S.over.w*T,h=S.over.h*T,rand=26;if(r.px<rand||r.py<rand||r.px>w-rand-T||r.py>h-rand-T){if(!S.wo)ueberfahrt(1);else if(r.py>h-rand-T)ueberfahrt(0);else{r.px=clamp(r.px,rand+3,w-rand-T-3);r.py=Math.max(r.py,rand+3);r.vx*=-.5;r.vy*=-.5;if(!(r.st>S.play)){r.st=S.play+6;say('Der Sturm drängt dich zurück')}}}}
function ueberfahrt(w){const r=S.raft;weltTausch();r.w=S.wo;Z=S.over;const m=fahrbar(),X=80,Y=w?151:8;let b=null;for(let R=0;R<78&&!b;R++)for(let y=Y-R;y<=Y+R&&!b;y++)for(let x=X-R;x<=X+R;x++){if(Math.max(Math.abs(x-X),Math.abs(y-Y))!==R||x<5||y<5||x>154||y>154||!m[y*S.over.w+x]||!frei9(x,y))continue;b=[x,y];break}b=b||[X,Y];
  r.px=b[0]*T;r.py=b[1]*T;r.vx=0;r.vy=w?-50:50;P.x=r.px+8;P.y=r.py+23;P.inv0=2;enter(1);REN.first=1;TG=[];haiT=9;UI.fade();SND.fx('dawn');
  if(w){S.st.meer=1;UI.big('Das offene Meer',S.st.meerN?'Die Heimat liegt im Süden':'Vier Inseln warten im Nebel');S.st.meerN=1}else UI.big('Heimat','Die Küste ist in Sicht');quest();SAVE.now(S)}

// ---------- Takt ----------
const TGL={planke:[['holz',2,4]],fass:[['schrott',2,4],['dose',0,1]],kiste:[['stoff',2,4],['schrott',1,3],['pulver',0,2],['wasser',0,1]],blatt:[['stoff',1,2],['kokos',0,1]]};
function meerTakt(dt){const r=S.raft,p=S.p;
  inT-=dt;if(inT<=0){inT=.5;if(S.wo){const q=S.over.poi.find(q=>hyp(q.x-p.x/T,q.y-p.y/T)<q.r+1);if(q&&!sail()){const l=S.st.insel=S.st.insel||{};if(!l[q.k]){l[q.k]=1;UI.big(q.n,{palme:'Hier liegt ein gestrandetes Schiff',frost:'Es ist bitterkalt. Bleib am Feuer oder trag Pelz.',vulkan:'Tritt nicht in die Lava',turm:'Er wartet auf Licht'}[q.k]);SND.fx('dawn');quest();SAVE.now(S)}}}}
  // Kälte
  const kalt=S.wo&&!dead&&!sail()&&S.over.poi[1]&&hyp(S.over.poi[1].x-p.x/T,S.over.poi[1].y-p.y/T)<S.over.poi[1].r*1.25&&!anDeck()||!S.wo&&!S.in&&!dead&&!!S.over.kf&&!faehrt()&&!fliegt()&&S.over.g[tx(p.y)*S.over.w+tx(p.x)]===G.SNOW,wa=waermeK()+.8*mahl('warm'),c0=P.cold||0;
  if(kalt&&!lit(P.x,P.y)&&wa<1)P.cold=Math.min(100,c0+dt*(isNight()?2.6:1.7)*(1-wa));else if(c0&&(S.wo||S.in))P.cold=Math.max(0,c0-dt*(kalt?14:9));
  if(c0<45&&P.cold>=45)say('Dir wird kalt! Mach Feuer oder zieh dich warm an.');if(P.cold>=100&&!dead){p.ct=(p.ct||0)+dt;if(p.ct>1){p.ct=0;const kd=S.wo?4:2;/* Nässe und Nacht schwächen nur, tödlich ist Kälte im Schnee und auf den anderen Inseln */if(S.wo||kalt||p.hp>26){p.hp-=kd;UI.bars=1;num(p.x,p.y-22,'-'+kd,'#a5dcf7');if(p.hp<=0)return die('Kälte')}}}
  // Lava
  if(S.wo&&!dead&&P.roll<=0&&S.fz===0&&Z===S.over&&bodenArt(P.x,P.y+3)===G.LAVA&&Z.g[idx(tx(P.x),tx(P.y))]!==G.WOOD){if(!(P.lt>S.play)){P.lt=S.play+.5;hurt(11,P.x-(P.kx||1),P.y+4,'Lava');for(let k=0;k<8;k++)part(P.x,P.y,'#ff7a2e',60)}}
  angelTakt(dt);
  if(S.wo){const f=S.over.poi[2],d=hyp(f.x*T+8-P.x,f.y*T+8-P.y);if(!dead&&d<92&&!sail()&&!S.st.fuerst){S.st.fuerst=1;S.fuT=S.t;add('glutherz',1);for(const[i,q]of[['asche',1],['obsidian',10],['titan',8]])drop(i,q,P.x,P.y);SND.fx('quest');UI.big('Brennerdüse gefunden','Sie lag bei der alten Löschausrüstung');xp(60);quest();SAVE.now(S)}}
  if(!r)return;const X=flossX()+8,Y=flossY()+8;
  // Treibgut
  tgT-=dt*(r.sail&&hyp(r.vx,r.vy)>20?1:.35);if(tgT<=0&&TG.length<9&&anDeck()){tgT=1.7+Math.random()*1.8;const a=r.sail&&hyp(r.vx,r.vy)>20?Math.atan2(r.vy,r.vx)+(Math.random()-.5)*1.5:Math.random()*TAU,d=190+Math.random()*50,x=X+Math.cos(a)*d,y=Y+Math.sin(a)*d;if(inZ(tx(x),tx(y))&&S.over.g[tx(y)*S.over.w+tx(x)]===G.WATER){const q=Math.random();TG.push({x,y,k:q<.4?'planke':q<.62?'fass':q<.76?'kiste':'blatt',a:Math.random()*TAU,h:Math.random()*9})}}
  const net=hatAuf('netz')?30:0;for(const t of TG){t.x+=Math.cos(t.a)*5*dt;t.y+=Math.sin(t.a)*5*dt;if(hyp(t.x-X,t.y-Y)>420||S.over.g[tx(t.y)*S.over.w+tx(t.x)]!==G.WATER){t.weg=1;continue}let d=hyp(P.x-t.x,P.y-t.y)-8;for(const k in r.t){const[a,b]=RK(k);d=Math.min(d,hyp(flossX()+a*T+8-t.x,flossY()+b*T+8-t.y))}
    if(d<20+net&&d>13){t.x+=(X-t.x)*dt*2.5;t.y+=(Y-t.y)*dt*2.5}if(d<=17){t.weg=1;for(const[i,a,b]of TGL[t.k]){const q=a+Math.floor(Math.random()*(b-a+1));if(q)add(i,q)}S.st.gut=(S.st.gut||0)+1;SND.fx('splash');SND.fx('pick');for(let k=0;k<8;k++)part(t.x,t.y,'#cfeef2',45)}}TG=TG.filter(t=>!t.weg);
  // Hai
  if(anDeck()&&!E.some(e=>e.k==='hai')&&!dead){haiT-=dt;if(haiT<=0){haiT=34+Math.random()*30;let a=0,x=0,y=0;for(let k=0;k<60;k++){a=Math.random()*TAU;const q=k<12?190:k<30?130:95;x=X+Math.cos(a)*q;y=Y+Math.sin(a)*q;if(nassBei(x,y))break}if(nassBei(x,y)){const e=spawn('hai',x,y);e.at=a;e.ph=6;e.mo='kreis';SND.fx('hai');if(!S.st.haiT){S.st.haiT=1;UI.big('Ein Hai!','Schlag zu, wenn er am Floß beißt')}else say('Ein Hai umkreist dein Floß')}else haiT=6}}}
const nassBei=(x,y)=>{const z=S.over,a=tx(x),b=tx(y);return a>=0&&b>=0&&a<z.w&&b<z.h&&z.g[b*z.w+a]===G.WATER};
function haiAI(e,dt){e.fl=Math.max(0,e.fl-dt);const r=S.raft,z=S.over;if(!r||dead||S.fz){e.gone=1;return}const X=flossX()+8,Y=flossY()+8,d=hyp(e.x-X,e.y-Y);if(d>380||(!anDeck()&&(e.frei=(e.frei||0)+dt)>5)){e.gone=1;return}if(anDeck())e.frei=0;
  let R=52;for(const k in r.t){const[a,b]=RK(k);R=Math.max(R,hyp(a,b)*T+34)}let gx,gy,v=76;e.ph-=dt;if(e.lh==null)e.lh=e.hp;if(e.mo!=='flucht'&&e.lh-e.hp>e.max*.3){e.lh=e.hp;e.mo='flucht';e.ph=5}
  if(e.mo==='flucht'){gx=e.x+(e.x-X);gy=e.y+(e.y-Y);v=120;if(d>170)v=0;if(e.ph<=0){e.mo='kreis';e.ph=5}}
  else if(e.mo==='kreis'){const a=Math.atan2(e.y-Y,e.x-X)+.5;gx=X+Math.cos(a)*(R+10);gy=Y+Math.sin(a)*(R+10);v=92+hyp(r.vx||0,r.vy||0)*(r.sail?1:0);if(e.ph<=0){const l=rand();let b=null,bd=1e9;for(const k of l){const[a,c]=RK(k),q=hyp(X+a*T-e.x,Y+c*T-e.y);if(q<bd){bd=q;b=k}}e.mo=b?'biss':'sprung';e.zi=b;e.n=0;e.ph=9;SND.fx('hai')}}
  else if(e.mo==='biss'){if(!r.t[e.zi]||e.ph<=0){e.mo='kreis';e.ph=6;return}const[a,b]=RK(e.zi);{let u=0,v=0,m=1e9;for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1]])if(!r.t[(a+p)+','+(b+q)]&&nassBei(X+(a+p)*T,Y+(b+q)*T)){const h=hyp(X+(a+p)*T-e.x,Y+(b+q)*T-e.y);if(h<m){m=h;u=p;v=q}}gx=X+a*T+u*21;gy=Y+b*T+v*19}const q=hyp(gx-e.x,gy-e.y);v=q<17?0:115+(r.sail?hyp(r.vx,r.vy):0);if(q<19){e.wu=(e.wu||.9)-dt;e.auf=1;if(e.wu<=0){e.wu=.95;e.n++;SND.fx('wood');SND.fx('bite');shake=Math.max(shake,3);r.wob=.25;burst(gx,gy,['#ad7f52','#cfeef2','#7d5535'],9,60);if(e.n>=4){abFeld(e.zi);SND.fx('fall');say('Der Hai hat ein Stück Floß abgebissen');e.mo='kreis';e.ph=9;e.auf=0;UI.dirty=1}}}else e.auf=0}
  else{gx=P.x;gy=P.y;const q=hyp(gx-e.x,gy-e.y);v=130;if(q<30){hurt(e.dmg,e.x,e.y,'ein Hai');SND.fx('bite');burst(e.x,e.y,['#cfeef2'],14,80);e.mo='flucht';e.ph=2.5}else if(e.ph<=0||q<44&&e.st2){e.mo='kreis';e.ph=5}}
  const dx=gx-e.x,dy=gy-e.y,l=hyp(dx,dy)||1;e.vx=lerp(e.vx||0,dx/l*v,Math.min(1,dt*4));e.vy=lerp(e.vy||0,dy/l*v,Math.min(1,dt*4));const w=(x,y)=>{const a=tx(x),b=tx(y);return a>=0&&b>=0&&a<z.w&&b<z.h&&z.g[b*z.w+a]===G.WATER};
  const nx=e.x+e.vx*dt,ny=e.y+e.vy*dt;let bl=0;if(w(nx,e.y))e.x=nx;else bl=1;if(w(e.x,ny))e.y=ny;else bl=1;if(bl&&e.mo!=='kreis'&&!e.auf&&(e.bl=(e.bl||0)+dt)>1.2){e.bl=0;e.mo='kreis';e.ph=4}
  // Festgefahren an der Küste: abtauchen und an einer freien Stelle wieder auftauchen
  if(e.mo!=='biss')e.auf=0;if(v&&!e.auf){if(e.lx==null||hyp(e.x-e.lx,e.y-e.ly)>12){e.lx=e.x;e.ly=e.y;e.fest=0}else if((e.fest+=dt)>1.6){e.fest=0;for(let k=0;k<40;k++){const a=Math.random()*TAU,q=R+12+Math.random()*46;let ok=1;for(let s=R-14;s<=q+8&&ok;s+=7)if(!w(X+Math.cos(a)*s,Y+Math.sin(a)*s))ok=0;if(!ok)continue;burst(e.x,e.y,['#cfeef2'],10,50);e.x=X+Math.cos(a)*q;e.y=Y+Math.sin(a)*q;e.vx=e.vy=0;e.lx=null;e.mo='kreis';e.ph=Math.min(Math.max(e.ph,1),2.5);burst(e.x,e.y,['#cfeef2'],10,50);break}}}
  if(Math.abs(e.vx)>4)e.dir=e.vx>0?2:3;e.an+=dt*(v?6:2);if(v&&Math.random()<dt*14)part(e.x-e.vx*.12,e.y,'#cfeef2',8,.6)}
// Brandmeister: kämpft wie der Koloss, dazu regnet es Glut
function fuerstAI(e,dt,dx,dy,d){const f=S.over.poi[2];if(dead||d>330){e.gone=1;return}e.fr=(e.fr??3)-dt;const rage=e.hp<e.max*.45;if(e.fr<=0){e.fr=rage?2.6:4;for(let k=0;k<(rage?5:3);k++){const a=Math.random()*TAU,q=k?20+Math.random()*52:0,x=P.x+Math.cos(a)*q,y=P.y+Math.sin(a)*q,l=.9+k*.13;TEL.push({k:'circ',x,y,r:22,l,max:l,f(){SND.fx('fall');shake=Math.max(shake,4);LTS.push({x,y,r:70,l:.25,c:'#ff7a2e'});for(let i=0;i<14;i++)part(x,y,['#ff7a2e','#ffd24a','#4a2a26'][i%3],90,.8);if(hyp(P.x-x,P.y-y)<24)hurt(17,x,y,'der Brandmeister')}})}}
  if(Math.random()<dt*20)part(e.x+Math.random()*30-15,e.y-14-Math.random()*26,'#ff9a42',14,.8);kolossAI(e,dt,dx,dy,d)}
function fuerstTot(e){const n=S.st.fuerst=(S.st.fuerst||0)+1;S.fuT=S.t+3;shake=14;SND.fx('quest');UI.big('Der Brandmeister ist gefallen',n===1?'Nimm seine Brennerdüse':'In drei Tagen rückt ein neuer nach');for(let k=0;k<50;k++)part(e.x,e.y-14,['#ff7a2e','#ffd24a','#3a2a2e'][k%3],120,1);if(n===1)add('glutherz',1);drop(n===1||Math.random()<.35?'asche':Math.random()<.5?'donner':'gewehr',1,e.x,e.y);drop('obsidian',8+Math.floor(Math.random()*6),e.x,e.y);drop('titan',8,e.x,e.y);drop('kugel',24,e.x,e.y);SAVE.now(S)}
// Gegner auf den Inseln
let msT=0;
function meerSpawner(dt){msT-=dt;if(msT>0)return;const ni=isNight(),bl=blood();msT=bl?2.5:ni?9:3;const X=P.x/T,Y=P.y/T;for(const e of E)if(!e.sp&&!e.m.sea&&e.k!=='fuerst'&&hyp(e.x-P.x,e.y-P.y)>330)e.gone=1;if(sail())return;const q=S.over.poi.find(q=>hyp(q.x-X,q.y-Y)<q.r*1.4);if(!q)return;
  const mon=E.filter(e=>!e.m.prey&&!e.m.sea).length,ha=E.filter(e=>e.m.prey).length,max=E.some(e=>e.k==='fuerst')?2:bl?7:Math.max(ortRest(q),ni?2:0);
  const pos=()=>{for(let t=0;t<16;t++){const a=Math.random()*TAU,r=165+Math.random()*75,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(inZ(tx(x),tx(y))&&!boxHit(x,y,6,1)&&!lit(x,y)&&!RD.has(idx(tx(x),tx(y))))return[x,y]}};
  if(mon<max){const p=pos();if(p){const r=Math.random(),k={palme:ni?(r<.5?'schlurf':r<.75?'renner':'krabbe'):'krabbe',frost:r<.45?'frostling':'eiswolf',vulkan:r<.6?'glutling':'speier',turm:r<.6?'schlurf':'renner'}[q.k],ek0=echtArt(k);let ek=ek0;if((k==='yeti'||k==='brecher')&&E.some(e=>e.k===ek))return;const inf=INFK(ek);if(inf&&!ni&&!bl)ek=wachArt(mon);const n=1;for(let j=0;j<n;j++)if(!boxHit(p[0]+j*10,p[1],5,1)){const e=spawn(ek,p[0]+j*10,p[1]);if(bl)e.st='chase';else{e.lo=1;e.ort=ortK(q);e.os=ortSoll(q)||1}if(INFK(ek))e.nz=1}}}
  if(ha<4&&q.k==='frost'&&Math.random()<.5){const p=pos();if(p)spawn('robbe',...p)}else if(ha<2&&q.k==='turm'&&Math.random()<.3){const p=pos();if(p)spawn('hase',...p)}}

// ---------- Angeln ----------
const angelH=()=>{const e=P.inv[P.sel];return!!e&&(e.i==='angel'||e.i==='gangel')};
function angeln(){if(!FI){const a=P.ang||0;let b=null,bd=1e9;for(let y=tx(P.y)-3;y<=tx(P.y)+3;y++)for(let x=tx(P.x)-3;x<=tx(P.x)+3;x++){if(!inZ(x,y)||!nass(idx(x,y)))continue;const dx=x*T+8-P.x,dy=y*T+8-P.y,d=hyp(dx,dy),w=Math.abs(d-34)-(dx*Math.cos(a)+dy*Math.sin(a))/(d||1)*24;if(w<bd){bd=w;b=[x*T+8,y*T+8]}}if(!b)return;face(b[0]-P.x,b[1]-P.y);FI={x:b[0],y:b[1],t:(2+Math.random()*4)*(P.inv[P.sel].i==='gangel'?.5:1),b:0,px:P.x,py:P.y};SND.fx('swing');SND.fx('splash');return}
  if(FI.k)return drillZug();if(FI.b)return anbiss();say('Zu früh');for(let k=0;k<10;k++)part(FI.x,FI.y,'#cfeef2',55);SND.fx('splash');FI=null}
function angelTakt(dt){if(!FI)return;if(P.mov||!angelH()||dead||sail()||hyp(P.x-FI.px,P.y-FI.py)>9){FI=null;return}if(FI.k)return drill(dt);FI.t-=dt;if(FI.t<=0){if(FI.b){FI=null;say('Der Fisch ist weg');return}FI.b=1;FI.t=1.15;SND.fx('splash');num(FI.x-4,FI.y-12,'!','#ffcf5a');for(let k=0;k<6;k++)part(FI.x,FI.y,'#cfeef2',35)}}

// ---------- Leuchtturm ----------
const TEILE=[['linse','die Linse aus dem Schiffswrack'],['frostk','das Kühlmittel vom Frostkap'],['glutherz','die Brennerdüse aus dem Krater']];
function turmNutzen(){const t=S.turm=S.turm||{};if(t.an){say('Das Licht brennt. Es weist allen den Weg.');return}let n=0;for(const[k]of TEILE)if(!t[k]&&cnt(k)){take(k,1);t[k]=1;n++;SND.fx('craft')}const f=TEILE.filter(([k])=>!t[k]);if(f.length){say((n?'Eingesetzt. ':'')+'Es fehlt noch '+f.map(q=>q[1]).join(', '));if(!n)SND.fx('no');SAVE.now(S);return}
  t.an=1;S.st.licht=1;shake=10;SND.fx('quest');add('leucht',1);UI.dialog('Das Restlicht brennt',`<p>Der Strahl schneidet durch die Nacht, weit über das Meer. Zum ersten Mal antworten andere Lichter.</p><p>Tag ${dayNo()}, ${dur(S.play)} gespielt, ${S.st.kill} Gegner besiegt.</p><p>Du bekommst die <b>schwere Schutzweste</b>. Der Bunker wird mit jeder Stufe tiefer.</p>`,[['Weiter']]);quest();SAVE.now(S)}

// ---------- Darstellung ----------
// Bodenart am Bildpunkt, mit derselben Verzerrung wie auf dem gezeichneten Boden
function bodenArt(X,Y){X=Math.round(X);Y=Math.round(Y);const w=k=>Math.round((vnoise(X*.045,Y*.045,k)-.5)*20+(vnoise(X*.12,Y*.12,k+1)-.5)*13),q=(a,b)=>inZ(a>>4,b>>4)?Z.g[idx(a>>4,b>>4)]:G.WATER;const g=q(X,Y);if(hard(g))return g;const t=q(X+w(11),Y+w(23));return hard(t)?g:t}
function malFloss(X,L,ox,oy){const r=S.raft;if(!r)return;const t=REN.t,bo=r.sail?Math.round(Math.sin(t*2.1)*.9):0;r.wob=Math.max(0,(r.wob||0)-.016);const x0=Math.round(flossX()-ox+(r.wob>0?Math.sin(t*50)*1.5:0)),y0=Math.round(flossY()-oy)+bo;if(x0<-200||y0<-200||x0>REN.vw+200||y0>REN.vh+200)return;
  const l=Object.keys(r.t).map(RK).sort((a,b)=>a[1]-b[1]);X.fillStyle='rgba(8,30,46,.42)';for(const[a,b]of l)X.fillRect(x0+a*16-2,y0+b*16+4,20,20);
  X.fillStyle='rgba(207,238,242,.55)';for(const[a,b]of l){const h=Math.sin(t*2.4+a*1.7+b)>0?1:0;if(!r.t[a+','+(b+1)])X.fillRect(x0+a*16-1,y0+b*16+21+h,18,1);if(!r.t[(a-1)+','+b])X.fillRect(x0+a*16-3-h,y0+b*16+2,1,17);if(!r.t[(a+1)+','+b])X.fillRect(x0+a*16+18+h,y0+b*16+2,1,17)}
  for(const[a,b]of l){X.drawImage(SP.deck[(hash(a,b,3)*3)|0],x0+a*16,y0+b*16);if(!r.t[a+','+(b+1)])X.drawImage(SP.deckv[0],x0+a*16,y0+b*16+16)}
  if(r.sail)for(const k in r.o){const[a,b]=RK(k),o=O[OID[r.o[k].id]];if(o)L.push([r.py+b*16+(o.wall?15:o.flat?1:12),9,o,a,b,r])}}
const LEER={hp:{},bt:{}};
function malBau(X,l,ox,oy){REN.obj(X,l[2],-1,l[3],l[4],ox-Math.round(l[5].px),oy-Math.round(l[5].py)-Math.round(Math.sin(REN.t*2.1)*.9),LEER)}
function malGut(X,ox,oy){for(const t of TG){const s=SP.gut[['planke','fass','kiste','blatt'].indexOf(t.k)],x=Math.round(t.x-ox),y=Math.round(t.y-oy+Math.sin(REN.t*2+t.h)*1.5);if(x<-20||y<-20||x>REN.vw+20||y>REN.vh+20)continue;X.fillStyle='rgba(207,238,242,.5)';REN.disc(X,x,y+5,10,3);X.drawImage(s,x-10,y-9)}
  if(FI){const x=Math.round(FI.x+(FI.fx||0)-ox),y=Math.round(FI.y+(FI.fy||0)-oy+(FI.b?3+Math.sin(REN.t*30):Math.sin(REN.t*3))),a=Math.round(P.x-ox+Math.cos(P.ang)*13),b=Math.round(P.y-oy-15);for(let k=0;k<=18;k++){const q=k/18;X.fillStyle='rgba(240,240,230,.7)';X.fillRect(a+(x-a)*q|0,b+(y-b)*q+Math.sin(q*Math.PI)*6|0,1,1)}X.fillStyle='rgba(207,238,242,.5)';REN.disc(X,x,y+2,FI.b?8:4,2);X.fillStyle='#c8452f';X.fillRect(x-1,y-3,3,3);X.fillStyle='#fff4e0';X.fillRect(x-1,y,3,2)}}
function malHai(X,e,ox,oy){const x=Math.round(e.x-ox),y=Math.round(e.y-oy);if(e.auf&&e.mo==='biss'){const s=SP.hai[(Math.sin(REN.t*12)>0?1:0)];X.save();X.translate(x,y);if(e.x>flossX()+8)X.scale(-1,1);X.drawImage(e.fl>0?SP.hai.w[0]:s,-20,-15);X.restore();X.fillStyle='rgba(207,238,242,.7)';REN.disc(X,x,y+6,16,3)}
  else{X.fillStyle='rgba(8,26,40,.4)';const l=hyp(e.vx||1,e.vy||0)||1;for(let k=-2;k<3;k++)REN.disc(X,x-(e.vx||1)/l*k*5,y+3-(e.vy||0)/l*k*4,5-Math.abs(k),3-Math.abs(k)*.6);const s=SP.flosse[0];X.save();X.translate(x,y);if((e.vx||0)<0)X.scale(-1,1);X.drawImage(e.fl>0?SP.flosse.w[0]:s,-8,-11);X.restore();X.fillStyle='rgba(207,238,242,.75)';X.fillRect(x-8,y+3,16,1);X.fillRect(x-5-(e.vx>0?6:-6),y+5,10,1)}
  if(e.hp<e.max){X.fillStyle='#1b1a1f';X.fillRect(x-10,y-20,20,3);X.fillStyle='#d8483a';X.fillRect(x-9,y-19,18*e.hp/e.max|0,1)}}
// Lichter, die nicht im festen Raster stehen: Floß beim Segeln, Lava, Leuchtturm
function seeLichter(put,glu,d,ox,oy){const r=S.raft;if(r&&r.sail)for(const k in r.o){const o=O[OID[r.o[k].id]];if(!o||!o.lt)continue;const[a,b]=RK(k),x=r.px+a*16+8,y=r.py+b*16+4;put(x,y,o.lt[0],o.lt[1],d);glu.push([x,y,o.lt[0]*.5,o.lt[1],.3*d])}
  if(r&&anDeck())put(flossX()+8,flossY(),58,'#ffb055',.7*d);
  if(!Z.meer)return;const x0=Math.max(0,ox>>4),x1=Math.min(Z.w-1,ox+REN.vw>>4),y0=Math.max(0,oy>>4),y1=Math.min(Z.h-1,oy+REN.vh>>4);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(Z.g[y*Z.w+x]===G.LAVA&&(x+y*2)%3===0){const q=.75+Math.sin(REN.t*2+x*3+y)*.2;put(x*16+8,y*16+8,34,'#ff7a2e',q*d);glu.push([x*16+8,y*16+8,24,'#ff5a1e',.26*q])}
  if(S.turm&&S.turm.an){const p=Z.poi[3],X=p.x*16+8,Y=p.y*16-86;put(X,Y,120,'#ffe9b0',d);glu.push([X,Y,46,'#ffe9b0',.7])}}
function malStrahl(X,ox,oy){if(!Z.meer||!S.turm||!S.turm.an||night<.2)return;const p=Z.poi[3],x=p.x*16+8-ox,y=p.y*16-86-oy;if(hyp(x-REN.vw/2,y-REN.vh/2)>1000)return;X.save();X.globalCompositeOperation='lighter';for(const o of[0,Math.PI]){const a=REN.t*.5+o;for(const[w,q]of[[.11,.1],[.05,.12]]){X.globalAlpha=q*night;X.fillStyle='#ffe9b0';X.beginPath();X.moveTo(x,y);X.lineTo(x+Math.cos(a-w)*900,y+Math.sin(a-w)*900);X.lineTo(x+Math.cos(a+w)*900,y+Math.sin(a+w)*900);X.fill()}}X.restore()}
function malWetter(X,ox,oy){if(!Z.meer||S.in)return;const vw=REN.vw,vh=REN.vh,t=REN.t,p=Z.poi[1],v=Z.poi[2],n=clamp(1.9-hyp(p.x*16-P.x,p.y*16-P.y)/(p.r*16),0,1),a=clamp(1.7-hyp(v.x*16-P.x,v.y*16-P.y)/(v.r*16),0,1);
  if(n>0){X.fillStyle='#f4faff';for(let k=0;k<80*n;k++){const s=22+hash(k,2)*34,x=((hash(k,4)*900-t*s*.5+Math.sin(t+k)*7-ox)%(vw+8)+vw+8)%(vw+8)-4,y=((hash(k,3)*900+t*s-oy)%(vh+8)+vh+8)%(vh+8)-4,z=k%5?1:2;X.globalAlpha=.55+hash(k,5)*.4;X.fillRect(x|0,y|0,z,z)}X.globalAlpha=1}
  if(a>0){for(let k=0;k<46*a;k++){const s=10+hash(k,2)*20,x=((hash(k,4)*900+Math.sin(t*.8+k)*9+t*5-ox)%vw+vw)%vw,y=((hash(k,3)*900+(k%3?t*s:-t*s*1.6)-oy)%vh+vh)%vh;X.fillStyle=k%3?'rgba(120,112,116,.7)':'#ff9a42';X.fillRect(x|0,y|0,1,1)}X.fillStyle=`rgba(96,30,18,${.1*a})`;X.fillRect(0,0,vw,vh)}
  const c=(P.cold||0)/100;if(c>.05){if(!REN.fro||REN.fro.width!==vw||REN.fro.height!==vh){const f=REN.fro=cv(vw,vh),im=f.x.createImageData(vw,vh);for(let y=0;y<vh;y++)for(let x=0;x<vw;x++){const u=Math.min(x,vw-x,y,vh-y),q=clamp((44-u+(fbm(x*.09,y*.09,61)-.5)*60)/44,0,1);s4(im.data,(y*vw+x)*4,214,238,250,Math.floor(q*6+BAY[(y&3)*4+(x&3)]/16)/6*235)}f.x.putImageData(im,0,0)}X.globalAlpha=c;X.drawImage(REN.fro,0,0);X.globalAlpha=1}}

// ---------- Bilder ----------
function seeBilder(){
  SP.deck=[0,1,2].map(k=>{const c=cv(16,16);for(let x=0;x<4;x++){const m=['#9a7048','#8d6540','#a47a50','#936a44'][(x+k)%4];R(c,x*4,0,4,16,m);R(c,x*4,0,1,16,mul(m,1.24));R(c,x*4+3,0,1,16,mul(m,.62));if(hash(x,k,2)>.5)R(c,x*4+1,3+hash(x,k,4)*9|0,2,1,mul(m,.74))}for(const y of[3,12]){R(c,0,y,16,2,'#c9b083');R(c,0,y+1,16,1,'#94794f')}return c});
  SP.deckv=[(()=>{const c=cv(16,6);for(let x=0;x<4;x++){R(c,x*4,0,4,5,'#6b4a2e');R(c,x*4+1,0,2,3,'#b58c5c');R(c,x*4+1,1,1,1,'#7d5a38');R(c,x*4+3,0,1,5,'#3a2718')}R(c,0,5,16,1,'#241a14');return c})()];
  SP.floss=[(()=>{const c=cv(50,56);for(let y=0;y<3;y++)for(let x=0;x<3;x++)c.x.drawImage(SP.deck[(x+y)%3],1+x*16,x&0||y*16);for(let x=0;x<3;x++)c.x.drawImage(SP.deckv[0],1+x*16,48);return outline(c)})()];
  SP.ruder=[(()=>{const c=cv(22,28);R(c,9,13,4,12,'#6b4424');R(c,9,13,1,12,'#93704a');for(let a=0;a<8;a++){const q=a*Math.PI/4;line(c,11+Math.cos(q)*4|0,9+Math.sin(q)*4|0,11+Math.cos(q)*8|0,9+Math.sin(q)*8|0,a%2?'#8a5f3b':'#b98a5c',2)}for(let a=0;a<40;a++){const q=a/40*TAU;R(c,11+Math.cos(q)*6|0,9+Math.sin(q)*6|0,1,1,a<20?'#7d5535':'#d9ab78')}R(c,10,8,3,3,'#e0b23c');return withShadow(outline(c),7,2)})()];
  SP.segel=[(()=>{const c=cv(46,70);R(c,21,3,4,63,'#6b4424');R(c,21,3,1,63,'#a77a50');for(let y=0;y<38;y++){const b=Math.sin(y/38*Math.PI)*5,w=15+y*.12;for(let x=-w;x<=w;x++){const s=Math.floor((x+w)/(w*2)*5),l=.9+Math.sin(y/38*Math.PI)*.12-(x/w)*.12;R(c,23+x|0,8+y+b*(1-(x/w)**2)|0,1,2,mul(s%2?'#c8452f':'#efe6d0',l))}}R(c,5,6,36,3,'#8a5f3b');R(c,5,6,36,1,'#c99a6a');line(c,7,49,21,60,'#c9b796');line(c,39,49,25,60,'#c9b796');return withShadow(outline(c),7,2)})()];
  SP.netz=[(()=>{const c=cv(20,18);R(c,1,4,2,12,'#8a5f3b');R(c,17,4,2,12,'#6b4424');R(c,1,4,18,2,'#b98a5c');for(let i=0;i<7;i++){line(c,3+i*2,6,3+((i*2+5)%14),15,'#d5c9a8');line(c,16-i*2,6,16-((i*2+5)%14),15,'#ab9e7c')}return outline(c)})()];
  SP.destille=[(()=>{const c=cv(22,26);R(c,4,14,8,9,'#6d7279');R(c,4,14,2,9,'#a9aeb2');R(c,5,20,6,3,'#2b2024');R(c,6,21,4,2,'#ff9a42');blobs(c,[[8,10,5,5]],['#8a4f2c','#b5703c','#dd9a5a'],3,.3);line(c,11,7,17,9,'#dd9a5a',2);line(c,17,9,17,15,'#b5703c',2);R(c,14,16,6,7,'#4aa3d8');R(c,14,16,1,7,'#a5dcf7');R(c,14,16,6,1,'#cfe3ea');return withShadow(outline(c),9,2)})()];
  SP.sperr=[cv(4,8)];
  const pal=k=>{const c=cv(56,66),bx=28,by=62,tx0=28+(k-1)*7,ty=20;for(let i=0;i<42;i++){const q=i/42,x=bx+(tx0-bx)*q*q,y=by-i,w=i<4?5:4;R(c,x-2|0,y,w,1,i%4===0?'#6b4a30':'#94704a');R(c,x-2|0,y,1,1,'#bd9464');R(c,x+w-3|0,y,1,1,'#5b3d28')}
    const L=['#1e4a2c','#2f6b38','#4a8c44','#74b053','#a6d36a'];for(let a=0;a<9;a++){const q=a/9*TAU+k*.4,len=21+hash(a,k,5)*5;for(let i=0;i<len;i++){const u=i/len,x=tx0+Math.cos(q)*i,y=ty+Math.sin(q)*i*.55+u*u*13-Math.sin(u*Math.PI)*5,w=Math.sin(Math.min(1,u*1.15)*Math.PI)*4.2+1;for(let j=-w;j<=w;j++){if((i+(j>0?1:0))%4===0&&Math.abs(j)>1.4)continue;const s=clamp((j<0?3:1.4)-Math.sin(q)*.9+(i%4===1?.6:0),0,4)|0;R(c,x-Math.sin(q)*j*.5|0,y+Math.cos(q)*j*.35+Math.abs(j)*.7|0,1,1,L[Math.abs(j)<.6?4:s])}}}
    for(const[a,b]of[[-3,1],[2,2],[0,4]]){R(c,tx0+a,ty+b,4,4,'#6b4024');R(c,tx0+a,ty+b,2,1,'#a8703f')}return withShadow(outline(c,'#132016'),11,4)};SP.palme=[0,1,2].map(pal);
  SP.eistanne=SP.pine.map((p,k)=>{const c=cv(p.width,p.height);c.x.drawImage(p,0,0);const d=c.x.getImageData(0,0,c.width,c.height),s=d.data,W=c.width;for(let y=1;y<c.height-14;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(s[i+3]<255)continue;const l=s[i]+s[i+1]+s[i+2],n=hash(x>>1,y>>1,k+5);if(l>225||(l>150&&n>.55)){const v=l>300?1:.88;s[i]=232*v;s[i+1]=243*v;s[i+2]=252*v}else if(l>70){s[i]=s[i]*.7+20;s[i+1]=s[i+1]*.8+22;s[i+2]=s[i+2]*.9+44}}c.x.putImageData(d,0,0);return c});
  const erz=(r,k,p)=>{const c=cv(26,28);blobs(c,[[13,20,10,6],[9,16,6,6],[17,17,6,5]],r,k,.6);for(const[x,y,h]of p){for(let i=0;i<h;i++){const w=i<2?1:i>h-2?3:2;R(c,x-w,y-h+i,w,1,k>200?['#4a3a66','#8f78c4'][i%3?0:1]:'#e2fbff');R(c,x,y-h+i,w,1,k>200?'#1e1730':'#5fb4cf')}}return withShadow(outline(c),11,3)};
  SP.titanerz=[erz(['#37414e','#4c5a69','#66788a','#8799a8','#aebecb'],120,[[8,18,9],[14,16,12],[19,20,8]]),erz(['#37414e','#4c5a69','#66788a','#8799a8','#aebecb'],121,[[10,17,11],[17,19,10]])];
  SP.obsid=[erz(['#17131f','#221c2e','#312942','#453a5c','#5f5180'],220,[[8,18,10],[14,17,14],[19,20,9]]),erz(['#17131f','#221c2e','#312942','#453a5c','#5f5180'],221,[[11,18,13],[18,19,10]])];
  SP.eisblock=[0,1].map(k=>{const c=cv(26,26);blobs(c,[[13,17,10,6],[9+k*5,11,6,7],[17-k*4,14,5,6]],['#5b8fae','#7fb4cd','#a6d3e3','#cdebf4','#f3fcff'],k+70,.35);line(c,9,10,12,17,'#f7feff');line(c,16,11,14,19,'#6fa6c2');return withShadow(outline(c,'#28485c'),11,3)});
  SP.eiskiste=[(()=>{const c=cv(22,24);R(c,3,8,16,13,'#4c7f9c');R(c,3,8,16,3,'#a5dcf7');R(c,3,19,16,2,'#2f546b');R(c,3,14,16,1,'#2f546b');R(c,8,11,6,6,'#dffaff');R(c,10,12,2,4,'#58e0ff');for(const x of[3,17])R(c,x,8,2,13,'#d5e8f0');return withShadow(outline(c),10,2)})()];
  SP.wrack=[(()=>{const c=cv(108,78);for(let x=0;x<98;x++){const u=x/97,top=42-Math.sin(u*Math.PI)*-5-(u>.82?(u-.82)*70:0)-(u<.12?(.12-u)*60:0),bot=70-(u<.1?(.1-u)*90:0)-(u>.86?(u-.86)*70:0);for(let y=top|0;y<bot;y++){const p=(y-top|0)%6,l=1.12-(y-top)/(bot-top)*.5;let m=['#7a5236','#86603f','#6f4a31'][((y-top)/6|0)%3];R(c,5+x,y,1,1,mul(m,p===5?l*.62:p===0?l*1.18:((x+((y-top)/6|0)*13)%24===0?l*.7:l)))}R(c,5+x,top|0,1,2,'#c99a6a')}
    for(const[x,y,w,h]of[[34,52,17,14],[37,48,9,6],[68,54,9,8]])R(c,x,y,w,h,'#17120f');line(c,33,57,43,53,'#93704a',2);line(c,50,62,44,55,'#6b4a2e',2);for(const x of[20,60,86]){R(c,x,51,5,5,'#2a1c14');R(c,x+1,52,3,3,'#e0b23c')}
    line(c,48,44,57,3,'#6b4a2e',4);line(c,47,44,56,3,'#a77a50',1);line(c,36,20,70,14,'#7d5a38',3);for(let y=0;y<18;y++)for(let x=0;x<24;x++)if(hash(x>>2,y>>2,8)>.3||y<6)R(c,39+x+(y>>3),19+y-(x>>2),1,1,x%8<4?'#d8cdb2':'#b9ad92');line(c,57,4,92,38,'#94794f');line(c,55,6,14,40,'#94794f');R(c,57,1,9,5,'#c8452f');for(const[x,w]of[[14,14],[70,18]])blobs(c,[[x,71,w,4]],['#a58853','#c5aa74','#d8c08c'],x,.5);return withShadow(outline(c),46,4)})()];
  SP.turm=[(()=>{const c=cv(60,122);for(let y=30;y<114;y++){const u=(y-30)/84,w=11+u*7,s=Math.floor(u*6)%2;for(let x=-w;x<=w;x++){const q=x/w,l=1.05-Math.max(0,q)*.5-Math.max(0,-q-.7)*.3;R(c,30+x|0,y,1,1,mul(s?'#c8452f':'#ece6d8',l*((y-30)%7===0?.88:1)))}}R(c,15,26,30,5,'#4f555e');R(c,15,26,30,1,'#8b9198');for(let x=16;x<45;x+=4)R(c,x,20,1,7,'#7b8087');R(c,15,20,30,1,'#a9aeb2');R(c,21,9,18,18,'#28363d');R(c,23,10,6,16,'#5b8396');R(c,31,10,5,16,'#3f6272');R(c,27,13,6,9,'#8f979f');for(let i=0;i<8;i++)R(c,20+i*1.3|0,8-i,20-i*2.6|0,1,i%3?'#a8352b':'#d8604a');R(c,29,0,2,2,'#e0b23c');R(c,25,98,10,16,'#3a2a22');R(c,26,99,8,15,'#7d5535');R(c,32,106,1,2,'#e0b23c');for(const[x,y]of[[27,48],[31,72]]){R(c,x,y,4,6,'#1f2a30');R(c,x,y,1,6,'#7fa6b5')}blobs(c,[[14,114,8,4],[46,114,9,4],[30,117,16,3]],['#4a4e58','#6a707a','#8f959c'],5,.6);return withShadow(outline(c),25,4)})()];
  SP.gut=[(()=>{const c=cv(20,16);for(const[x,y,w]of[[2,4,15],[4,9,13]]){R(c,x,y,w,4,'#94704a');R(c,x,y,w,1,'#c99a6a');R(c,x+w-2,y+1,2,2,'#e2c08f')}return outline(c)})(),(()=>{const c=cv(20,16);R(c,3,3,14,9,'#a9492e');R(c,3,3,14,2,'#d8704a');R(c,6,3,1,9,'#6d2c1c');R(c,13,3,1,9,'#6d2c1c');return outline(c)})(),(()=>{const c=cv(20,16);R(c,4,2,12,11,'#a47a48');R(c,4,2,12,3,'#d0a468');line(c,5,6,14,12,'#76552f');line(c,14,6,5,12,'#76552f');return outline(c)})(),(()=>{const c=cv(20,16);line(c,2,11,17,4,'#94704a');for(let i=0;i<6;i++){line(c,4+i*2,10-i,3+i*2,4-i*.3|0,'#4a8c44',2);line(c,5+i*2,10-i,8+i*2,13-i*.6|0,'#2f6b38',2)}return outline(c)})()];
  SP.flosse=[(()=>{const c=cv(17,16);for(let y=0;y<11;y++)R(c,10-y*.75|0,2+y,2+y*.62|0,1,y<4?'#8296a6':'#5e7384');R(c,10,2,1,9,'#a9bcc8');return outline(c,'#16222c')})()];
  SP.hai=[0,1].map(f=>{const c=cv(42,30);blobs(c,[[17,16,15,7],[27,14,9,7]],['#3f5261','#546b7c','#6d8697','#92a8b6'],8,.25);R(c,10,19,21,3,'#d5e0e4');for(let y=0;y<8;y++)R(c,17-y*.7|0,2+y,2+y*.7|0,1,'#5e7384');R(c,26,18-f*2,12,4+f*4,'#5a1a1e');R(c,27,18-f*2,11,1,'#fff');for(let i=0;i<4;i++){R(c,27+i*3,18-f*2,1,2,'#fff');R(c,28+i*3,21+f,1,2,'#fff')}R(c,29,10,2,2,'#0c0c10');R(c,29,10,1,1,'#ffd24a');for(let i=0;i<3;i++)R(c,20+i*2,14,1,4,'#32424f');line(c,3,16,0,8+f*3,'#546b7c',3);return outline(c,'#16222c')});
}
function seeSymbole(mk){
  mk('kokos',c=>{blobs(c,[[8,8,5.5,5.5]],['#4a2c1a','#6b4024','#8f5c36','#b07d4e'],3,.5);R(c,6,6,1,2,'#2a1810');R(c,9,6,1,2,'#2a1810');R(c,8,9,1,1,'#2a1810')});
  const fi=(a,b,d)=>c=>{blobs(c,[[8,8,5.5,3.2]],[a,b,d],3,.2);for(let i=0;i<4;i++)R(c,13-i,8-i,1,i*2+1,a);R(c,4,7,1,1,'#14141a');R(c,7,5,3,1,a);R(c,6,8,1,2,a)};mk('fisch',fi('#3f6f8c','#5f9ab8','#a9d6e6'));mk('bfisch',fi('#5f331f','#a5602f','#e0a05a'));
  mk('fell',c=>{blobs(c,[[8,8,6,5]],['#8b8f9a','#b9bec8','#e2e6ec','#ffffff'],6,1.2);for(const[x,y]of[[2,3],[12,3],[2,12],[12,12]])R(c,x,y,3,2,'#b9bec8')});
  mk('titan',c=>{for(const[x,y]of[[2,9],[8,9],[5,5]]){R(c,x,y,7,4,'#6d93a8');R(c,x,y,7,1,'#d5f2fb');R(c,x,y+3,7,1,'#40606f')}});
  mk('obsidian',c=>{for(let i=0;i<11;i++){R(c,8-i*.45|0,2+i,Math.ceil(i*.5),1,'#7a68a8');R(c,8,2+i,Math.ceil(i*.6),1,'#241c36')}R(c,6,8,1,3,'#cfc2f2')});
  mk('linse',c=>{R(c,3,4,10,9,'#d9a83f');blobs(c,[[8,8,4.5,4.5]],['#3f8fae','#6cc6e2','#c5f2ff'],3,.1);R(c,6,5,2,2,'#fff');R(c,3,13,10,1,'#8a641c')});
  mk('frostk',c=>{for(const[x,y,h]of[[8,13,11],[4,13,7],[12,13,8]])for(let i=0;i<h;i++){const w=i<3?1:2;R(c,x-w,y-h+i,w,1,'#e2fbff');R(c,x,y-h+i,w,1,'#58c8ff')}});
  mk('glutherz',c=>{blobs(c,[[5.5,6,3.4,3.4],[10.5,6,3.4,3.4],[8,9,4.4,4]],['#4a1a1a','#a8302a','#ff7a2e','#ffd24a'],3,.6);line(c,8,4,7,11,'#ffe9b0')});
  mk('angel',c=>{line(c,2,14,11,2,'#8a5f3b',2);line(c,12,2,13,9,'#e8e2d0');R(c,12,10,2,2,'#c8452f');R(c,12,12,2,1,'#fff');R(c,4,10,3,3,'#8b9198')});
  mk('harpune',c=>{line(c,1,14,11,4,'#7d5535',2);line(c,9,6,13,2,'#d5f2fb',2);R(c,8,3,2,2,'#a9aeb2');R(c,12,7,2,2,'#a9aeb2');line(c,3,13,7,14,'#c9b796')});
  const hnd=c=>{line(c,3,13,11,5,'#4a3a4a',2);line(c,3,12,10,4,'#7d6a7d')};
  mk('taxt',c=>{hnd(c);R(c,7,2,6,6,'#6d93a8');R(c,5,3,3,5,'#a9dbe8');R(c,5,3,1,5,'#fff');R(c,7,2,5,1,'#d5f2fb')});
  mk('thacke',c=>{hnd(c);line(c,3,4,9,2,'#a9dbe8',2);line(c,9,2,13,6,'#6d93a8',2);line(c,13,6,13,12,'#6d93a8',2);line(c,3,3,9,1,'#fff')});
  mk('obsk',c=>{line(c,2,13,5,10,'#5b4030',3);R(c,4,8,4,3,'#6d93a8');line(c,7,8,13,2,'#2b2142',4);line(c,7,7,12,2,'#9a86d0');R(c,13,1,1,2,'#e2d8ff')});
  mk('asche',c=>{line(c,2,14,5,11,'#3a2a2e',3);R(c,3,8,6,3,'#d9a83f');line(c,7,9,13,2,'#4a1a1a',4);line(c,7,8,13,2,'#ff7a2e',2);line(c,8,6,13,1,'#ffe9b0')});
  const arm=(a,b,d,e)=>c=>{R(c,4,3,8,10,a);R(c,2,3,3,6,a);R(c,11,3,3,6,b);R(c,4,3,2,10,d);R(c,6,3,4,2,'#22252b');R(c,5,9,6,1,b);R(c,6,6,4,2,e)};
  mk('mantel',c=>{arm('#a06c40','#7a5232','#c98f5c','#e8ecf0')(c);R(c,4,2,8,2,'#f4f8fc');R(c,2,8,3,2,'#f4f8fc');R(c,11,8,3,2,'#f4f8fc');R(c,4,12,8,2,'#f4f8fc')});
  mk('titanp',arm('#6d93a8','#40606f','#d5f2fb','#58c8ff'));mk('leucht',arm('#d9a83f','#8a641c','#fff0b0','#ffffff'))}
// neue Figuren
PAL.frostling={z:1,skin:'#9cc4d8',skin2:'#6f9ab2',hair:'#e2f2fa',hair3:'#ffffff',eye:'#58e0ff',mouth:'#2b4a5e',coat:'#4a6478',coat2:'#364b5c',coat3:'#7a98ac',scarf:'#d5e8f0',belt:'#2b3a46',pants:'#3a4a58',pants2:'#2b3844',boot:'#22303a'};
PAL.glutling={z:1,skin:'#5a3a3a',skin2:'#3a2426',hair:'#ff7a2e',hair3:'#ffd24a',eye:'#ffd24a',mouth:'#ff5a1e',coat:'#3a2a2e',coat2:'#281c20',coat3:'#ff7a2e',scarf:'#ff5a1e',belt:'#ff9a42',pants:'#2b2024',pants2:'#1e161a',boot:'#ff5a1e',gut:'#ff7a2e'};
PAL.yeti={skin:'#8fb0c2',skin2:'#66889c',coat:'#dbe8f0',coat2:'#a4bccb',coat3:'#ffffff',belt:'#a4bccb',pants:'#c4d6e2',pants2:'#93adbd',boot:'#5b7688',eye:'#58e0ff',jaw:1};
PAL.fuerst={skin:'#4a3034',skin2:'#2f1e22',coat:'#3a2a32',coat2:'#241920',coat3:'#5c444e',belt:'#ff7a2e',pants:'#2b2028',pants2:'#1c151b',boot:'#120d12',spk:'#ff9a42',vein:'#ff5a1e',eye:'#ffe9b0',jaw:1,plate:'#4a3f5a',plate3:'#8f78c4',pad:'#4a3f5a',scarf:'#ff5a1e'};
function seeFiguren(tier){const L=[{coat:'#a06c40',coat2:'#7a5232',coat3:'#c98f5c',fur:1,cap:0,helm:'#e2e9ef',helm2:'#aebccb',helm3:'#ffffff',scarf:'#f4f8fc',plate:'#8a5a36',plate3:'#d9a06a'},{coat:'#40606f',coat2:'#2c4450',coat3:'#6d93a8',cap:0,helm:'#6d93a8',helm2:'#40606f',helm3:'#d5f2fb',visor:'#58e0ff',plate:'#7fa8bc',plate3:'#e2fbff'},{coat:'#5a4632',coat2:'#3d2f22',coat3:'#8a6c48',cap:0,helm:'#d9a83f',helm2:'#94701f',helm3:'#fff0b0',visor:'#fff6d0',plate:'#e0b23c',plate3:'#fff6d0',scarf:'#fff0b0'}];
  L.forEach((q,i)=>makeSet('p'+(5+i),Object.assign({},PAL.p0,q)));for(const k of['frostling','glutling'])makeSet(k,PAL[k],1);for(const[k,q]of[['yeti',.98],['fuerst',1.58]])faul(CH,k,()=>{const s=[0,1,2].map(d=>[0,1,2,3].map(f=>brute(PAL[k],d,f,q)));s[3]=s[2].map(flip);return faulW(s)});
  tier('krabbe',f=>{const c=cv(30,22),y=f%2;for(const s of[-1,1])for(let i=0;i<3;i++)line(c,15+s*6,13,15+s*(10+i),15+i*2-(((f+i)%2)*2),'#8f2f22',1);blobs(c,[[15,12+y,8,5]],['#8f2f22','#c8452f','#e8704a','#ffa57a'],4,.4);for(const s of[-1,1]){line(c,15+s*7,11+y,15+s*11,6+y,'#b03a28',2);blobs(c,[[15+s*11.5,5+y,2.8,2.8]],['#c8452f','#ff9a72'],5,.2);R(c,15+s*11+(s>0?0:-1),2+y,1,3,'#2a1412');R(c,15+s*3-(s<0?1:0),5+y,2,3,'#e8704a');R(c,15+s*3-(s<0?1:0),4+y,2,2,'#14141a')}return outline(c)});
  tier('robbe',f=>{const c=cv(30,20),y=f%2;blobs(c,[[12,13,10,4.5],[21,9+y,5,5]],['#6d7a88','#98a6b4','#c9d4de','#eef4f8'],4,.3);line(c,3,14,0,11+y*2,'#6d7a88',2);line(c,15,16,13+y*2,18,'#6d7a88',2);R(c,23,7+y,1,2,'#14141a');R(c,25,10+y,2,1,'#2b2f38');return outline(c)});
  faul(CH,'eiswolf',()=>{const w=CH.wolf.map(a=>a.map(s=>{const c=cv(s.width,s.height);c.x.drawImage(s,0,0);const d=c.x.getImageData(0,0,c.width,c.height),p=d.data;for(let i=0;i<p.length;i+=4)if(p[i+3]&&p[i]+p[i+1]+p[i+2]>120&&p[i+2]>70){p[i]=Math.min(255,p[i]*1.35+36);p[i+1]=Math.min(255,p[i+1]*1.45+44);p[i+2]=Math.min(255,p[i+2]*1.45+52)}c.x.putImageData(d,0,0);return c}));return faulW(w)});CH.hai=CH.robbe}

// Vier Felswege vom Krater zur Küste, damit man von jeder Anlegestelle ohne Lava hinkommt. Gilt auch für alte Stände.
function lavaWege(){const z=S.over;if(!S.wo||z.lw)return;z.lw=1;const p=z.poi.find(p=>p.k==='vulkan');if(!p)return;const n=Math.ceil(p.r*1.6),W=z.w;
  for(let y=-n;y<=n;y++)for(let x=-n;x<=n;x++){const X=p.x+x,Y=p.y+y;if(X<1||Y<1||X>=W-1||Y>=z.h-1)continue;const i=Y*W+X;if(z.g[i]!==G.LAVA)continue;const d=hyp(x,y);if(Math.abs(x)<2||Math.abs(y)<2||d>p.r*.78)z.g[i]=G.ROCK}}
