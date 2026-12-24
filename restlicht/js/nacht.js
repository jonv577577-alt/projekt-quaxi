// Restlicht: Schmuggler. In ruhigen Nächten legen sie an der Küste an. Wer ihr Feuer findet, holt sich seltene Ware, bei Sonnenaufgang sind sie fort.
// S.nl={i Kiste,f Feuer,n Wachen,d Nacht,g gesehen,o offen} · S.nlD letzte Nacht mit Schmugglern
'use strict';
ob('nkiste',{n:'Schmugglerware',so:1,inn:1,box:'nacht',lt:[34,'#ffd070']});
Object.assign(I,{nglas:{n:'Nachtsichtgerät',r:3,k:'kl',sl:'kopf',df:.04,pal:{beanie:'#3a4038',beanie2:'#22261f',beanie3:'#7af08a'},d:'Kopf. Macht die Nacht hell. Nur bei Schmugglern zu finden.'}});
LOOT.nacht=[4,5,[['gold',3,6,5],['teile',3,6,5],['leg',1,1,2.5],['titan',3,6,3],['kugel',10,20,4],['medkit',1,2,3],['adren',1,2,3],['spreng',1,1,1.6],['granate',2,3,2],['pulver',6,10,3],['daempf',1,1,1],['visier',1,1,1],['skarte',1,1,1.2],['nglas',1,1,.7]]];
const nachtsicht=()=>!!(P&&P.kl&&P.kl.kopf==='nglas');
let naT=0;
function nachtPlatz(){const Z=S.over;for(let t=0;t<1400;t++){const a=Math.random()*TAU,r=22+Math.random()*(t>700?55:32),x=Math.round(tx(P.x)+Math.cos(a)*r),y=Math.round(tx(P.y)+Math.sin(a)*r);if(x<4||y<4||x>Z.w-5||y>Z.h-5||Z.poi.some(p=>hyp(p.x-x,p.y-y)<p.r+(p.k==='post'?14:3)))continue;let ok=1,sand=0;for(let b=-1;b<3&&ok;b++)for(let c=-1;c<3;c++){const i=idx(x+c,y+b);if(Z.o[i]||![G.SAND,G.GRASS,G.DIRT].includes(Z.g[i])||S.fl&&S.fl[i]!=null){ok=0;break}if(Z.g[i]===G.SAND)sand++}if(!ok)continue;
    let see=0;for(let q=0;q<8;q++){const i=idx(clamp(Math.round(x+Math.cos(q*.785)*7),0,Z.w-1),clamp(Math.round(y+Math.sin(q*.785)*7),0,Z.h-1));if(Z.g[i]===G.WATER)see=1}if((!see&&!(sand>8))||!zuFussIn(Z,idx(x,y),idx(tx(P.x),tx(P.y))))continue;return[x,y]}return null}
const nachtGeht=n=>n>=2&&S.nlD!==n&&!blood()&&!S.raz&&hash(n,(S.seed&2047)+9)<.62;
function nachtTakt(dt){if((naT-=dt)>0||S.tp||S.wo||S.in)return;naT=.8;const a=S.nl,n=nightNo();
  if(!a){if(isNight()&&night>.6&&frac()>.7&&nachtGeht(n)){S.nlD=n;onZ(S.over,()=>{const q=nachtPlatz();if(!q)return;const i=idx(q[0],q[1]),f=idx(q[0]+1,q[1]+1);setObj(i,'nkiste');setObj(f,'lagerf');S.nl={i,f,n:2+Math.min(2,dayNo()/6|0),d:n};UI.big('Ein Feuer an der Küste','Schmuggler! Bei Sonnenaufgang sind sie fort');SND.fx('howl');SAVE.now(S)})}return}
  const leer=a.o&&S.over.box[a.i]&&!S.over.box[a.i].length&&!UI.p;if(!isNight()||leer||S.over.o[a.i]!==OID.nkiste){nachtEnde(!isNight()&&!a.o);return}
  if(!a.o&&S.over.box[a.i]){a.o=1;S.st.schm=(S.st.schm||0)+1;const l=S.over.box[a.i];if(S.st.schm===3&&!(S.fund||{}).nglas&&!l.some(e=>e.i==='nglas'))l.push({i:'nglas',q:1});xp(18);UI.dirty=1}
  const X=(a.i%S.over.w)*T+8,Y=(a.i/S.over.w|0)*T+8;for(const e of E)if(e.nl&&e.st==='idle'){const l=hyp(X-e.x,Y-e.y);if(l>40){e.wx=(X-e.x)/l;e.wy=(Y-e.y)/l;e.wt=.8}}
  if(a.n>0&&hyp(X-P.x,Y-P.y)<240&&!E.some(e=>e.nl))onZ(S.over,()=>{for(let k=0;k<a.n;k++){const w=k*2.2+.5,e=spawn(k%3===1?'schuetze':'pluend',X+Math.cos(w)*28,Y+Math.sin(w)*24);unstick(e,5);e.nl=1}})}
function nachtEnde(weg0){const a=S.nl;if(!a)return;S.nl=null;onZ(S.over,()=>{if(Z.o[a.i]===OID.nkiste){delete Z.box[a.i];delete Z.bt[a.i];setObj(a.i,0)}if(Z.o[a.f]===OID.lagerf)setObj(a.f,0)});for(const e of E)if(e.nl)e.gone=1;if(weg0)say('Die Schmuggler haben abgelegt')}
function nachtTot(e){if(!e.nl||!S.nl)return;S.nl.n--;if(S.nl.n<=0){UI.big('Die Ware gehört dir','Beeil dich, bevor es hell wird');SND.fx('quest');xp(12)}}
function nachtSymbole(mk){mk('nglas',c=>{R(c,1,6,14,2,'#2a2e28');R(c,2,5,5,7,'#4a5248');R(c,9,5,5,7,'#4a5248');R(c,2,5,5,1,'#76806f');R(c,9,5,5,1,'#76806f');R(c,3,7,3,4,'#1a3a22');R(c,10,7,3,4,'#1a3a22');R(c,3,7,2,2,'#7af08a');R(c,10,7,2,2,'#7af08a');R(c,7,7,2,3,'#22261f')})}
function nachtBilder(){SP.nkiste=[(()=>{const c=cv(24,22);R(c,3,7,18,13,'#1b1a1f');R(c,4,8,16,11,'#6b4a2c');R(c,4,8,16,4,'#8a6238');R(c,4,8,16,1,'#b98a54');for(const x of[6,16]){R(c,x,8,2,11,'#3a4650');R(c,x,8,2,1,'#7d8b96')}R(c,10,11,4,4,'#c9a24a');R(c,11,12,2,2,'#3a2a14');R(c,5,3,8,5,'#1b1a1f');R(c,6,4,6,4,'#3f6b6a');R(c,6,4,6,1,'#68a09c');R(c,8,4,1,4,'#c9a24a');return withShadow(outline(c),10,2)})()]}
