// Restlicht: Kleidung (P.kl={kopf,beine,fuss}), Wärme, Nässe (P.nass), Knochenbruch (P.bein, P.schT), Absturzstelle (S.ab)
'use strict';
const SLOTS={kopf:'Kopf',beine:'Beine',fuss:'Füße'};
const klI=s=>P.kl&&P.kl[s]&&I[P.kl[s]];
const getragen=()=>[P.arm,P.kl&&P.kl.kopf,P.kl&&P.kl.beine,P.kl&&P.kl.fuss].map(k=>k&&I[k]&&!ABN.kleidKaputt(k)&&verArm(k)).filter(Boolean);
// Schutz multipliziert sich: jedes Teil fängt etwas vom Rest ab
const schutzK=()=>1-getragen().reduce((a,d)=>a*(1-(d.df||0)),1),waermeK=()=>Math.min(1,getragen().reduce((a,d)=>a+(d.warm||0),0)),trockenK=()=>Math.min(.95,getragen().reduce((a,d)=>a+(d.nass||0),0));
const tempoK=()=>getragen().reduce((a,d)=>a*(d.fast||1),1)*(P.bod?(P.bod.st?0:.2):P.bein?.58:P.schT>0?.86:1)*(P.netzt?.32:1)*(tal(25,0)&&isNight()?1.1:1)*haltK();
function anziehen(s){const e=P.inv[s],d=I[e.i],o=(P.kl=P.kl||{})[d.sl];P.kl[d.sl]=e.i;P.inv[s]=o?{i:o,q:1}:null;SND.fx('craft');S.st.kleid=Math.max(S.st.kleid||0,Object.values(P.kl).filter(Boolean).length);quest()}
function ausziehen(k){const id=k==='koerper'?P.arm:P.kl&&P.kl[k];if(!id)return UI.toast({koerper:'Keine Rüstung an',kopf:'Nichts auf dem Kopf',beine:'Keine Hose an',fuss:'Keine Schuhe an',hals:'Kein Anhänger um'}[k]);if(!P.inv.includes(null))return UI.toast('Rucksack voll');P.inv[P.inv.lastIndexOf(null)]={i:id,q:1};if(k==='koerper')P.arm=null;else P.kl[k]=null;SND.fx('craft');UI.dirty=1;SAVE.now(S)}
function klHTML(){const z=(k,n,id)=>`<button data-a="aus:${k}" style="--r:${id?RAR[I[id].r||0]:'#5a4b55'}">${id?pic(id):''}<span>${n}</span></button>`;return`<div class="kl">${z('kopf','Kopf',P.kl&&P.kl.kopf)}${z('koerper','Körper',P.arm)}${z('beine','Beine',P.kl&&P.kl.beine)}${z('fuss','Füße',P.kl&&P.kl.fuss)}${P.kl&&P.kl.hals?z('hals','Hals',P.kl.hals):''}</div><p class="dim klz">Schutz ${Math.round(schutzK()*100)} % · Wärme ${Math.round(waermeK()*100)} % · Regenschutz ${Math.round(trockenK()*100)} %</p>`}
// Figur passend zur Kleidung, einmal gemalt und gemerkt
const LOOKP={};let figN=0;
function figur(){const b='p'+(P.arm?I[P.arm].look:0),l=P.kl;if((!l||!(l.kopf||l.beine||l.fuss))&&!S.farb)return b;const k=b+'_'+(l&&l.kopf||'')+'_'+(l&&l.beine||'')+'_'+(l&&l.fuss||'')+'_'+(S.farb||0);if(!CH[k]){if(++figN>14){for(const q in CH)if(/^p\d+_/.test(q))delete CH[q];figN=1}const p=farbPal(Object.assign({},LOOKP[b]),b);if(l){if(l.kopf)Object.assign(p,{cap:0,helm:0,visor:0,fur:0,beanie:0},I[l.kopf].pal);if(l.beine)Object.assign(p,I[l.beine].pal);if(l.fuss)Object.assign(p,I[l.fuss].pal)}makeSet(k,p)}return k}

// ---------- Nässe und Kälte ----------
// Unter Dach: auf der Etage darunter oder in einem Raum mit Holzboden und Wänden ringsum
function dach(){if(S.in)return true;const i=idx(tx(P.x),tx(P.y)),u=(S.ups||[])[S.fz];if(u&&u.g[i]!==G.VOID&&!(u.sf&&u.sf[i]===5))return true;if(imRaum())return true;if(Z.g[i]!==G.WOOD||RD.has(i)||S.fz||S.fl&&S.fl[i]!=null)return false;for(const d of[1,-1,Z.w,-Z.w]){let ok=0;for(let k=1;k<9;k++){const o=O[Z.o[i+d*k]];if(o&&(o.wall||o.use==='door')){ok=1;break}}if(!ok)return false}return true}
const amFeuer=()=>{for(const i of Z.live||[]){const o=O[Z.o[i]];if(o&&(o.id==='fire'||o.id==='lagerf'||o.id==='kamin'||o.id==='herd'||o.id==='ofena')&&hyp((i%Z.w)*T+8-P.x,(i/Z.w|0)*T+8-P.y)<62)return true}return false};
let nT=0,feu=false,dch=false,rauT=0;
function kleidTakt(dt){if((nT-=dt)<=0){nT=.4;feu=amFeuer();dch=dach()}
  const rn=dch?0:rainNow(),n0=P.nass||0;if(rn>.1&&!feu)P.nass=Math.min(100,n0+dt*rn*2.6*(1-trockenK()));else P.nass=Math.max(0,n0-dt*(feu?9:dch?1.6:night>.5?.5:1.1));
  if(n0<50&&P.nass>=50)say('Du bist klatschnass. Such ein Dach oder ein Feuer.');
  // Zu Hause wird es nur nachts oder nass kalt. Trocken friert man nur ein wenig, nass kann es gefährlich werden.
  if(!S.wo&&!S.in){const w=waermeK()+.8*mahl('warm'),z=(S.t>2?night*.9:0)+P.nass/100*(.5+night*.9)-w*1.3,max=P.nass>45?100:42;if(z>.12&&!feu)P.cold=(P.cold||0)<max?Math.min(max,(P.cold||0)+dt*z*.42):Math.max(max,P.cold-dt*2);else if(P.cold)P.cold=Math.max(0,P.cold-dt*(feu?14:3))}
  // Wer friert, erholt sich langsamer
  if(P.cold>25)P.stam=Math.max(0,P.stam-dt*9);
  if(P.schT>0){P.schT-=dt;if(P.schT<=0)say('Dein Bein ist verheilt')}
  if(P.bein&&P.mov&&(P.beT=(P.beT||0)-dt)<=0){P.beT=1.3;num(P.x,P.y-20,'Autsch','#ff9a8a')}
  absturzTakt(dt)}
function beinBruch(q){if(P.bein||P.schT>0||Math.random()>q*(klI('fuss')&&klI('fuss').halt?.35:1))return;P.bein=1;shake=Math.max(shake,6);SND.fx('bone');say('Dein Bein ist gebrochen! Stell eine Schiene her.');UI.dirty=1}
function schienen(){P.bein=0;P.schT=50;say('Geschient. Bald läufst du wieder normal.');for(let i=0;i<8;i++)part(P.x,P.y-6,'#e8d9b8',22)}

// ---------- Absturzstelle: alle vier Tage ein Hubschrauber mit Militärbeute ----------
let abT=0;
function absturzTakt(dt){const a=S.ab;if(a&&!S.wo&&!S.in&&!S.fz){const X=(a.i%S.over.w)*T+8,Y=(a.i/S.over.w|0)*T;if(hyp(X-P.x,Y-P.y)<420&&(rauT-=dt)<=0){rauT=.09;FX.push({x:X+18+Math.random()*6,y:Y-14,vx:7+Math.random()*7,vy:-26-Math.random()*12,g:0,c:['#3a383e','#55525a','#77737a'][Math.random()*3|0],l:2.2,z:3+(Math.random()*3|0)})}}
  if((abT-=dt)>0||S.wo||S.in)return;abT=.8;const d=dayNo(),f=frac();
  if(!a){if(d>=2&&d%4===2&&f>.36&&f<.66&&S.abD!==d&&!S.fz){S.abD=d;absturz(d)}return}
  const X=(a.i%S.over.w)*T+8,Y=(a.i/S.over.w|0)*T+8,q=hyp(X-P.x,Y-P.y);if(S.t>a.t+1.7&&q>330&&!UI.p){onZ(S.over,()=>{for(const i of a.l){delete Z.box[i];delete Z.bt[i];setObj(i,0)}});S.ab=null;return}
  if(!a.g&&q<270){a.g=1;onZ(S.over,()=>{const n=d>8?2:1;for(let k=0;k<n;k++){const w=k*2.4,e=spawn(wachArt(k),X+Math.cos(w)*(44+k*3),Y+Math.sin(w)*(36+k*2));unstick(e,5);e.sold=1}});UI.big('Absturzstelle','Militärbeute, aber du bist nicht allein')}}
function absturz(d){onZ(S.over,()=>{for(let t=0;t<900;t++){const a=Math.random()*TAU,r=26+Math.random()*26,x=Math.round(tx(P.x)+Math.cos(a)*r),y=Math.round(tx(P.y)+Math.sin(a)*r);if(!inZ(x,y)||abseits(x,y,60)||Z.poi.some(p=>hyp(p.x-x,p.y-y)<p.r+3))continue;let ok=1;for(let b=-3;b<4&&ok;b++)for(let c=-4;c<5;c++){const i=idx(x+c,y+b),o=O[Z.o[i]];if((o&&(o.st||o.box||o.use||o.wall))||![G.GRASS,G.DIRT,G.FOREST].includes(Z.g[i])||(S.fl&&S.fl[i]!=null)){ok=0;break}}if(!ok)continue;
      for(let b=-3;b<4;b++)for(let c=-4;c<5;c++){const i=idx(x+c,y+b);delete Z.hp[i];if(Z.o[i])setObj(i,0)}const l=[];const p=(c,b,id)=>{const i=idx(x+c,y+b);setObj(i,id);l.push(i);return i};const i=p(0,0,'heli');p(-2,0,'sperr');p(-1,0,'sperr');p(1,0,'sperr');p(2,0,'sperr');p(-3,1,'heliki');p(2,2,'heliki');S.ab={i,l,t:S.t};SND.fx('thunder');shake=5;UI.big('Hubschrauber abgestürzt','Folge dem Rauch');SAVE.now(S);return}})}

// ---------- Bilder ----------
function kleidBilder(){SP.heli=[(()=>{const c=cv(92,54);const m='#5a6a4a',h='#8a9c70',d='#39452e';
    // Heckausleger, abgeknickt
    for(let k=0;k<34;k++){const y=24-k*.32|0;R(c,52+k,y,1,7-(k/9|0),m);R(c,52+k,y,1,1,h);R(c,52+k,y+6-(k/9|0),1,1,d)}R(c,83,5,5,13,m);R(c,83,5,5,1,h);R(c,86,6,2,12,d);R(c,80,9,10,2,'#2b2d33');
    blobs(c,[[28,30,24,12],[44,29,14,9]],[d,m,h],8,.2);R(c,10,38,44,4,d);for(let x=0;x<44;x+=3)R(c,10+x,39,2,1,'#2b3322');
    R(c,8,24,12,9,'#1b2830');R(c,9,25,5,3,'#6fa3b8');R(c,15,25,4,7,'#35505c');line(c,9,31,17,25,'#cfe8f0');R(c,24,24,13,13,'#1b1a1f');R(c,25,25,11,3,'#33303a');R(c,40,26,6,5,'#1b2830');R(c,41,27,3,1,'#6fa3b8');R(c,38,33,9,2,'#d8d2c0');R(c,41,31,3,6,'#d8d2c0');
    // Rotor, ein Blatt gebrochen
    R(c,27,12,5,7,'#33353c');line(c,30,12,4,4,'#4a4d55',3);line(c,30,11,4,3,'#8b9198');line(c,30,12,58,7,'#4a4d55',3);line(c,30,11,58,6,'#8b9198');line(c,58,7,66,15,'#33353c',2);
    for(const[x,y]of[[18,36],[33,33],[48,24],[60,21],[70,18]]){R(c,x,y,4,2,'#2b2420');R(c,x+1,y+1,2,2,'#1b1613')}for(const[x,y]of[[50,31],[54,29]]){R(c,x,y,4,4,'#e2562a');R(c,x+1,y-2,2,5,'#ffb545')}
    for(const x of[14,40]){line(c,x,42,x-4,48,'#33353c',2)}R(c,6,48,48,2,'#4a4d55');return withShadow(outline(c),40,3)})()];
  SP.heliki=[(()=>{const c=cv(22,18);R(c,1,5,20,11,'#4a5a3c');R(c,1,5,20,2,'#7f9068');R(c,1,10,20,1,'#2f3b26');R(c,3,5,2,11,'#39452e');R(c,17,5,2,11,'#39452e');R(c,9,9,4,4,'#d8d2c0');R(c,10,10,2,2,'#c8452f');R(c,4,2,14,4,'#5a6a4a');R(c,4,2,14,1,'#8a9c70');return withShadow(outline(c),8,2)})()]}
function kleidFiguren(){makeSet('p10',Object.assign({},PAL.p0,{coat:'#d9a92e',coat2:'#a67c1f',coat3:'#f5cf62',cap:0,helm:'#d9a92e',helm2:'#a67c1f',helm3:'#f5cf62',scarf:'#8a641c',pack:'#4f5a34',pack2:'#3a4426',pack3:'#7f8d58'}))}
function kleidSymbole(mk){
  mk('regen',c=>{R(c,4,3,8,11,'#d9a92e');R(c,2,4,3,7,'#d9a92e');R(c,11,4,3,7,'#a67c1f');R(c,4,3,2,11,'#f5cf62');R(c,5,1,6,4,'#f5cf62');R(c,6,3,4,2,'#22252b');R(c,8,6,1,8,'#a67c1f');for(const y of[7,10])R(c,7,y,1,1,'#fff6d0')});
  const mu=(a,b,d,f)=>c=>{R(c,3,5,10,6,a);R(c,4,3,8,3,a);R(c,4,3,4,1,d);R(c,3,5,2,5,d);R(c,2,10,12,3,b);R(c,2,10,12,1,d);if(f){R(c,7,1,3,3,'#f4f8fc')}else for(const x of[4,7,10])R(c,x,11,1,2,a)};mk('muetze',mu('#a8352b','#7a2620','#d8604f',1));mk('fellm',mu('#a06c40','#e8ecf0','#c98f5c',0));
  const he=(a,b,d,n)=>c=>{R(c,3,5,10,6,a);R(c,5,3,7,2,a);R(c,5,3,4,1,d);R(c,3,5,3,3,d);R(c,2,10,12,2,b);if(n)R(c,2,11,12,1,b);else{R(c,3,12,2,2,b);R(c,11,12,2,2,b)}};mk('bauh',he('#e0b23c','#a67c1f','#ffe08a',1));mk('mhelm',he('#5a6a42','#3a4530','#8a9c6a',0));
  const ho=(a,b,d)=>c=>{R(c,4,2,8,4,a);R(c,4,2,8,1,'#4a2f24');R(c,4,5,3,9,a);R(c,9,5,3,9,b);R(c,4,3,1,11,d);R(c,9,5,1,9,a);R(c,7,3,1,1,'#e0b23c')};mk('jeans',ho('#4a6a94','#34507a','#7a9cc8'));mk('lederh',ho('#7a4a2c','#5a3420','#b0774c'));mk('kampfh',c=>{ho('#5a6a42','#42502f','#8a9c6a')(c);for(const[x,y]of[[5,8],[10,10],[6,12],[9,6]])R(c,x,y,2,1,'#33402a')});
  const sc=(a,b,d,h)=>c=>{R(c,3,13-h,5,h-3,a);R(c,3,13-h,1,h-3,d);R(c,3,9,10,4,a);R(c,8,9,5,1,d);R(c,2,12,12,2,b)};mk('turnsch',c=>{sc('#c8452f','#f4f0e4','#ef7a62',6)(c);R(c,8,10,2,1,'#fff')});mk('stiefel',sc('#6b4424','#33251f','#a77a50',10));mk('kampfst',c=>{sc('#33373e','#15141a','#5d6570',11)(c);for(const y of[4,6,8])R(c,5,y,3,1,'#8b9198')});
  mk('schiene',c=>{R(c,3,2,3,12,'#b98a5c');R(c,3,2,1,12,'#d9b483');R(c,10,2,3,12,'#8a5f3b');for(const y of[4,8,11]){R(c,2,y,12,2,'#efe9da');R(c,2,y+1,12,1,'#c9c0aa')}})}
