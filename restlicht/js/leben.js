// Restlicht: Körper (Durst, Blutung, Krankheit), Hund, Plünderer, Beet und Regentonne, Fähigkeiten, Wand verstärken
'use strict';
// ---------- Wasser ----------
// Meer oder Süßwasser? Dieselbe Formel wie beim Bau der Insel, damit alte Stände ohne Umbau stimmen.
function salzig(i){if(S.in)return false;if(S.wo)return true;const x=i%S.over.w,y=i/S.over.w|0;return hyp(x-80,y-80)/80+(fbm(x*.035,y*.035,S.seed)-.5)*.42>.87}
let salzT=-9;
function wasserTun(w){
  if(w===3){if(S.play-salzT>5||S.play<salzT){salzT=S.play;SND.fx('no');say('Salzwasser macht noch durstiger. Tippe nochmal, wenn du es trotzdem trinken willst.');return}
    salzT=-9;P.water=Math.max(0,P.water-14);SND.fx('drink');if(Math.random()<.5)krankWerden('Das Salz');else say('Du bist jetzt noch durstiger');UI.dirty=1;return}
  if(w===2){const n=cnt('flasche');take('flasche',n);add('rohw',n);SND.fx('drink');say('Koch es am Lagerfeuer ab, dann ist es sicher');SAVE.now(S);return}
  if(P.water>=98)return say('Kein Durst');P.water=Math.min(100,P.water+22);SND.fx('drink');UI.dirty=1;if(Math.random()<.16)krankWerden('Das ungekochte Wasser')}
function krankWerden(w){if(!(P.krank>0))say(w+' hat dich krank gemacht. Tee oder ein Medkit hilft.');P.krank=Math.min(180,(P.krank||0)+90);UI.dirty=1}
// Was ein Gegenstand außer Essen und Leben noch bewirkt
function wirkung(id){const d=I[id];if(d.k!=='eat')return;mittel(id);if(d.bein||id==='medkit'&&P.bein)schienen();if(d.jod){P.rad=Math.max(0,(P.rad||0)-60);say('Die Strahlung lässt nach')}if((d.stop||d.h>=20)&&P.blut>0){P.blut=0;say('Die Blutung ist gestillt')}if(d.kur&&P.krank>0){P.krank=0;say('Du bist wieder gesund')}if(d.roh&&Math.random()<d.roh)krankWerden(d.f?'Das rohe Essen':'Das ungekochte Wasser')}
const brauchtHilfe=d=>(d.h>0&&P.blut>0)||(d.kur&&P.krank>0)||(d.kur&&P.bein);
function verletzt(d,src){if(/Brecher|Yeti|Koloss|fürst|Brandmeister|Wärter/.test(src||''))beinBruch(.13);if(d>=6&&!(P.blut>0)&&/^ein /.test(src||'')&&Math.random()<.2){P.blut=26;say('Du blutest! Ein Verband stoppt es.');UI.dirty=1}}
let kT=0,wT=0;
function koerper(dt){kT+=dt;if(P.blut>0){P.blut-=dt;P.hp-=.75*dt;if(Math.random()<dt*3)part(P.x+Math.random()*6-3,P.y,'#a8342e',8,1.2);UI.bars=1;if(P.hp<=0){P.blut=0;die('Verblutet');return}if(P.blut<=0)UI.dirty=1}
  if(P.krank>0){P.krank-=dt;P.food=Math.max(0,P.food-.13*dt);P.water=Math.max(0,P.water-.22*dt);if(Math.random()<dt*1.5)part(P.x,P.y-16,'#9ccf5a',10,.8);if(P.krank<=0)say('Dir geht es wieder besser')}
  if(kT>1){kT=0;const t=[P.blut>0?'<i class="r">Blutet</i>':'',P.netzt?'<i class="r">Im Netz: rollen!</i>':'',P.krank>0?'<i class="g">Krank</i>':'',P.cold>25?'<i class="c">Friert</i>':'',P.nass>30?'<i class="c">Nass</i>':'',P.bein?'<i class="r">Bein gebrochen</i>':P.schT>0?'<i>Geschient</i>':'',S.raz&&S.raz.st==='on'?`<i class="r">Überfall: noch ${S.raz.n}</i>`:S.raz?'<i class="y">Überfall um 12 Uhr</i>':'',P.leis?'<i class="g">Schleicht</i>':'',gefS()?`<i class="r">Bedrohung ${gefS()}</i>`:'',gemStufe()?`<i class="g">${GEMN[gemStufe()]}</i>`:'',ausK()?'<i class="g">Ausgeruht</i>':'',mahlChip(),tagChip(),tiefeChip(),pferdChip(),P.adr>0?`<i class="y">Adrenalin ${Math.ceil(P.adr)}</i>`:'',P.ser>0?'<i class="g">Serum wirkt</i>':'',P.rad>8?`<i class="y">Strahlung ${Math.round(P.rad)} %</i>`:'',fliegt()?`<i>Tank ${Math.ceil(S.heli.t)} %</i>`:faehrt()?`<i>Tank ${Math.ceil(S.auto.t)} %</i><i class="${S.auto.hp<30?'r':''}">Wagen ${Math.ceil(S.auto.hp)} %</i>`:'',S.hund&&!S.hund.wild&&S.hund.ko>0?'<i>Hund ruht</i>':''].join('');if(t!==koerper.t){koerper.t=t;$('sta').innerHTML=t}}}

// ---------- Fähigkeiten ----------
const FAE={kraft:['Kraft','8 % mehr Schaden'],zaeh:['Zäh','5 % weniger Schaden'],lauf:['Ausdauer','4 % schneller'],samm:['Sammler','15 % mehr Rohstoffe'],magen:['Genügsam','10 % weniger Hunger und Durst']};
const fae=k=>(S.sk&&S.sk[k])||0,xpNoetig=()=>30+(S.stufe||0)*30;
function xp(n){if(S.tp)return;n=Math.max(1,Math.round(n*weltMod().xp));if(ausK())n=Math.ceil(n*1.25);if(anh('xp'))n=Math.ceil(n*1.2);if(mahl('xp'))n=Math.ceil(n*(1+.25*mahl('xp')));S.xp=(S.xp||0)+n;while(S.xp>=xpNoetig()&&(S.stufe||0)<25){S.xp-=xpNoetig();S.stufe=(S.stufe||0)+1;S.pkt=(S.pkt||0)+1;SND.fx('quest');UI.big('Stufe '+S.stufe,TALENT[S.stufe]?'Ein Talent wartet im Rucksack':'Im Rucksack wartet ein Fähigkeitspunkt');UI.dirty=1}}
function lerne(k){if(!(S.pkt>0)||!FAE[k]||fae(k)>=5)return;S.pkt--;(S.sk=S.sk||{})[k]=fae(k)+1;SND.fx('quest');SAVE.now(S)}
function faeHTML(){const m=xpNoetig();return`${talOffen()?talHTML():''}<h3>Stufe ${S.stufe||0}${S.pkt>0?` · ${S.pkt} ${S.pkt>1?'Punkte':'Punkt'} frei`:''}</h3><div class="bar x"><u style="width:${Math.min(100,(S.xp||0)/m*100)}%"></u></div><div class="fae">${Object.entries(FAE).map(([k,[n,t]])=>`<button data-a="fae:${k}" ${S.pkt>0&&fae(k)<5?'':'disabled'}><b>${n}</b><span class="pkt5" aria-label="${fae(k)} von 5">${[1,2,3,4,5].map(q=>`<i${q<=fae(k)?' class="an"':''}></i>`).join('')}</span><small>${t}</small></button>`).join('')}</div>${talOffen()?'':talHTML()}`}

// ---------- Wand vor mir verstärken ----------
const HOEHER={wall1:'wall2',wall2:'wall3'};
function vorWand(){if(S.in||faehrt()||sail()||P.roll>0)return null;let b=null,bd=26;const X=tx(P.x),Y=tx(P.y),a=P.ang||0;for(let y=Y-2;y<=Y+2;y++)for(let x=X-2;x<=X+2;x++){if(!inZ(x,y))continue;const i=idx(x,y),o=O[Z.o[i]];if(!o||!(HOEHER[o.id]||o.use==='door'))continue;const dx=x*T+8-P.x,dy=y*T+8-P.y,d=hyp(dx,dy),w=d-(dx*Math.cos(a)+dy*Math.sin(a))/(d||1)*7-(o.use==='door'?6:0);if(d<27&&w<bd){bd=w;b=o.use==='door'?{i,o,tuer:1}:{i,o,z:O[OID[HOEHER[o.id]]]}}}
  if(b&&E.some(e=>e.hp>0&&!e.m.prey&&hyp(e.x-P.x,e.y-P.y)<90))return null;return b}
function staerker(){const w=vorWand();if(!w)return;if(w.tuer){tuerCode=null;UI.open('tuer',w.i);return}if(!can(w.z.bd)){SND.fx('no');say('Dafür fehlt '+fehltT(w.z.bd));return}
  pay(w.z.bd);delete Z.hp[w.i];setObj(w.i,w.z.id);S.st.built[w.z.id]=(S.st.built[w.z.id]||0)+1;WOB[w.i]=.2;SND.fx('build');burst((w.i%Z.w)*T+8,(w.i/Z.w|0)*T+4,['#c9b796','#848a92'],14,45);xp(2);UI.dirty=1;quest();SAVE.now(S)}

// ---------- Beet und Regentonne: wachsen und füllen sich mit der Spielzeit, auch im Schlaf ----------
function beetTun(i,o){
  if(o.id==='beet'&&cnt('saat')){take('saat',1);setObj(i,'beetx');SND.fx('pick');say('Weizen gesät. Bis zur Ernte dauert es etwa einen Tag.')}
  else if(o.id==='beetxr'){setObj(i,'beet');add('weizen',4+Math.floor(Math.random()*3));add('saat',1+Math.floor(Math.random()*2));SND.fx('pick');xp(3);S.st.ernte=(S.st.ernte||0)+1}
  else if(o.id==='beet'){const s=cnt('beere')>=2?'beere':null;if(!s){SND.fx('no');return say('Zum Säen brauchst du Weizensaat oder 2 Beeren')}take(s,2);setObj(i,'beetw');SND.fx('pick');say('Gesät. Bis zur Ernte dauert es etwa einen Tag.')}
  else if(o.id==='beetr'){setObj(i,'beet');add('beere',5+Math.floor(Math.random()*4));add('mais',2+Math.floor(Math.random()*2));SND.fx('pick');xp(3);S.st.ernte=(S.st.ernte||0)+1}
  else return say('Es wächst noch');SAVE.now(S)}
function tonneTun(i,o){if(o.id==='tonne')return say('Noch leer. Bei Regen füllt sie sich schnell.');const n=Math.min(4,cnt('flasche'));if(!n&&P.water>=98)return say('Bring leere Flaschen mit');if(n){take('flasche',n);add('wasser',n)}else P.water=Math.min(100,P.water+60);setObj(i,'tonne');SND.fx('drink');UI.dirty=1;SAVE.now(S)}
let wachsS=null;
function wachsen(){const d=wachsS==null?0:S.t-wachsS;wachsS=S.t;if(!(d>0)||d>3)return;stallTakt(d);const rn=rainNow()>.15,a=OID.beetw,b=OID.tonne;for(const z of[S.over,...(S.ups||[])])onZ(z,()=>{for(const i of besL(z)){const o=z.o[i];if(o===a){if(Math.random()<d*(rn?1.6:1.1))setObj(i,'beetr')}else if(o===OID.beetx){if(Math.random()<d*(rn?1.6:1.1))setObj(i,'beetxr')}else if(o===b&&Math.random()<d*(rn?14:1.3))setObj(i,'tonnev')}})}

// ---------- Hund ----------
let DOG=null;
function hundTakt(dt){
  if(!S.hund){if(S.wo||S.in||S.t<(S.hundT||0))return;const p=S.over.poi.find(p=>p.k==='farm');if(!p)return;let x=p.x*T+8,y=(p.y+2)*T;onZ(S.over,()=>{const q={x,y};unstick(q,4);x=q.x;y=q.y});S.hund={wild:1,x,y,hp:60,nr:S.hundZ||0}}
  const h=S.hund;if(h.vb>0)return hundLiegt(dt);if(h.wild&&(S.wo||S.in||S.fz)||!hdHier()){DOG=null;return}const wa=h.wa;
  if(!DOG||DOG.h!==h||DOG.wo!==(S.wo||0)||DOG.in!==S.in){DOG={k:'hund',m:MOB.hund,h,wo:S.wo||0,in:S.in,x:h.wild?h.x:wa?wa.x:P.x+8,y:h.wild?h.y:wa?wa.y:P.y+4,z:S.fz,max:60,dir:2,an:0,fl:0,cd:0,wu:0,st:0,wt:0,sr:60};if(!h.wild)unstick(DOG,3)}
  const D=DOG;D.fl=Math.max(0,D.fl-dt);D.cd-=dt;D.hp=h.hp;D.mv=0;D.lieg=Math.max(0,(D.lieg||0)-dt*1.6);D.ruhe=(D.ruhe||0)+dt;if(hundAngst(dt))return;
  if(h.wild){const d=hyp(P.x-D.x,P.y-D.y);D.dir=P.x>D.x?2:3;if(d<120&&!h.hi){h.hi=1;UI.big('Ein Hund','Gib ihm Fleisch, dann kommt er mit');SND.fx('quest')}return}
  if(h.ko>0){h.ko=0;h.hp=Math.max(20,h.hp)}if(D.ruhe>6)h.hp=Math.min(hdMax(),h.hp+dt*.3);D.max=hdMax();D.fr=Math.max(0,(D.fr||0)-dt);
  if(!wa&&sail()){D.x=P.x+13;D.y=P.y+3;D.z=S.fz;D.dir=3;return}
  const dp=hyp(P.x-D.x,P.y-D.y);if(!wa&&(dp>190||D.z!==S.fz||D.st>2.2)){D.x=P.x-Math.cos(P.ang||0)*9;D.y=P.y-Math.sin(P.ang||0)*9;D.z=S.fz;D.st=0;unstick(D,3);return}
  if(D.fr>0)return;if(wa&&D.st>3){D.x=wa.x;D.y=wa.y;D.st=0;unstick(D,3)}
  let z=null,b=95;for(const e of E){if(e.hp<=0||e.m.prey||e.m.sea||e.z!==D.z||(e.st==='idle'&&!e.on&&(!wa||e.hz)))continue;const q=wa?hyp(e.x-wa.x,e.y-wa.y):hyp(e.x-P.x,e.y-P.y);if(q<b){b=q;z=e}}
  if(hundMatt()&&!wa)z=null;let gx=wa?wa.x:P.x,gy=wa?wa.y:P.y,halt=wa?5:24;if(z){gx=z.x;gy=z.y;halt=z.m.r+9}const dx=gx-D.x,dy=gy-D.y,d=hyp(dx,dy)||1;
  if(z&&d<=halt+3){D.dir=dx>0?2:3;if(D.cd<=0){D.cd=.9;hurtMob(z,hdZahn(),dx/d*40,dy/d*40);SND.fx('bite');hdBiss(z);if(Math.random()<.45)hundWeh(z.dmg*.5,z)}}
  else if(d>halt){const v=Math.min(z?98:d>70?96:68,d*4)*dt,ox=D.x,oy=D.y;move(D,dx/d*v,dy/d*v,3,1);const w=hyp(D.x-ox,D.y-oy);D.mv=w>v*.2?1:0;D.an+=w*.14;if(w<v*.3)D.st+=dt;else D.st=0;D.dir=Math.abs(dx)<4?D.dir:dx>0?2:3}
  // Warnen und schnüffeln
  if((D.wt-=dt)<=0){D.wt=9;if(!z&&!wa&&!S.in&&E.some(e=>e.hp>0&&!e.m.prey&&!e.m.sea&&hyp(e.x-P.x,e.y-P.y)<210)){SND.fx('growl');SND.wuff(.6);num(D.x,D.y-16,'Wuff!','#ffcf5a')}}
  if(!S.in&&!wa&&P.mov&&(D.sr-=dt)<=0){D.sr=(110+Math.random()*80)*(hdLv()>6?.5:1);const q=hdFund();hdXp(3);drop(q[0],q[1],D.x,D.y);num(D.x,D.y-16,'Fund!','#8ff0a0')}}
const hundNah=()=>DOG&&S.hund&&S.hund.wild&&!S.in&&!S.fz&&hyp(DOG.x-P.x,DOG.y-P.y)<32;
function hundFuettern(){const f=['fleisch','braten','bfisch','fisch'].find(k=>cnt(k));if(!f){SND.fx('no');return say('Er hat Hunger. Bring ihm Fleisch von einem Hasen oder Hirsch.')}take(f,1);S.hund.wild=0;S.hund.hp=60;S.hund.sT=S.t;hdName();for(let i=0;i<14;i++)part(DOG.x,DOG.y-10,'#ff8a9a',26,1);SND.fx('quest');UI.big('Der Hund kommt mit','Mit einem Halsband kannst du ihm einen Namen geben');xp(20);SAVE.now(S)}
function malHund(L){if(!DOG||!S.hund||DOG.z!==S.fz||DOG.wo!==(S.wo||0)||DOG.in!==S.in)return;DOG.k=S.hund.we?'hundw':'hund';DOG.band=S.hund.hb?1:0;L.push([DOG.y+3,10,DOG])}

// ---------- Plünderer: jeden dritten Tag ein Lager mit guter Beute ----------
let lagT=0;
function lagerTakt(dt){if((lagT-=dt)>0||S.wo||S.in)return;lagT=.7;const d=dayNo(),f=frac(),a=S.lag;
  if(!a){if(d>=3&&d%3===0&&f>.3&&f<.62&&S.lagD!==d){S.lagD=d;lagerBau(d)}return}
  if(S.t>a.t+1.6||(a.n<=0&&S.over.o[a.i]===OID.lagerk&&S.over.box[a.i]&&!S.over.box[a.i].length&&!UI.p)){onZ(S.over,()=>{if(Z.o[a.i]===OID.lagerk){delete Z.box[a.i];delete Z.bt[a.i];setObj(a.i,0)}if(Z.o[a.f]===OID.lagerf)setObj(a.f,0)});for(const e of E)if(e.lag)e.gone=1;S.lag=null;return}
  const X=(a.i%S.over.w)*T+8,Y=(a.i/S.over.w|0)*T+8,q=hyp(X-P.x,Y-P.y);for(const e of E)if(e.lag&&e.st==='idle'){const l=hyp(X-e.x,Y-e.y);if(l>46){e.wx=(X-e.x)/l;e.wy=(Y-e.y)/l;e.wt=.8}}if(a.n>0&&q<250&&!E.some(e=>e.lag)){if(!a.g){a.g=1;UI.big('Lager der Plünderer',a.n+' Bewaffnete bewachen ihre Beute')}onZ(S.over,()=>{for(let k=0;k<a.n;k++){const w=k*2.3+.6,e=spawn(k%3===1?'schuetze':'pluend',X+Math.cos(w)*30,Y+Math.sin(w)*26);unstick(e,5);e.lag=1}})}}
function lagerBau(d){onZ(S.over,()=>{for(let t=0;t<900;t++){const a=Math.random()*TAU,r=24+Math.random()*24,x=Math.round(tx(P.x)+Math.cos(a)*r),y=Math.round(tx(P.y)+Math.sin(a)*r);if(!inZ(x,y)||abseits(x,y,60)||Z.poi.some(p=>hyp(p.x-x,p.y-y)<p.r+(p.k==='post'?16:4)))continue;let ok=1;for(let b=-2;b<3&&ok;b++)for(let c=-2;c<3;c++){const i=idx(x+c,y+b);if(Z.o[i]||![G.GRASS,G.DIRT,G.FOREST].includes(Z.g[i])||(S.fl&&S.fl[i]!=null)){ok=0;break}}if(!ok||!zuFussIn(Z,idx(x,y),idx(tx(P.x),tx(P.y))))continue;
    const i=idx(x,y),f=idx(x+1,y+1);setObj(i,'lagerk');setObj(f,'lagerf');S.lag={i,f,n:3+Math.min(3,Math.floor(d/4)),t:S.t};UI.big('Rauch am Horizont','Plünderer sind auf der Insel');SND.fx('howl');SAVE.now(S);return}})}
function lagerTot(e){if(!e.lag||!S.lag)return;S.lag.n--;if(S.lag.n<=0){UI.big('Lager geräumt','Ihre Beute gehört dir');SND.fx('quest');xp(20);S.st.lager=(S.st.lager||0)+1;SAVE.now(S)}}
const lagerOffen=i=>!(S.lag&&S.lag.i===i&&S.lag.n>0);

function lebenTakt(dt){koerper(dt);if(dead)return;onZ(S.in?S.dun:zone(S.fz),()=>hundTakt(dt));lagerTakt(dt);nachtTakt(dt);if((wT+=dt)>4){wT=0;if(!S.in)wachsen()}}

// ---------- Bilder ----------
PAL.pluend=Object.assign({},PAL.p0,{coat:'#4a4038',coat2:'#352d28',coat3:'#6b5d50',scarf:'#a8352b',cap:0,hair:'#2a2226',hair3:'#40333a',pants:'#3a3c33',pants2:'#2b2d26',pack:'#5b4a34',pack2:'#443726',pack3:'#7a6648'});
PAL.schuetze=Object.assign({},PAL.pluend,{coat:'#54623a',coat2:'#3f4a2c',coat3:'#75864f',cap:'#3f4a2c',cap2:'#2c351f',cap3:'#5d6b42',scarf:'#2b2d26'});
function lebenBilder(){
  const beet=f=>{const c=cv(18,20);R(c,1,6,16,13,'#6b4a2c');R(c,1,6,16,1,'#a77a50');R(c,2,7,14,11,'#3f2c1f');for(const y of[9,13,17])R(c,2,y,14,1,'#5a4130');if(f)for(const x of[4,8,12])for(const y of[9,14]){if(f===1){R(c,x+1,y-1,1,3,'#5f8c3f');R(c,x,y-2,1,1,'#8fbf5a');R(c,x+2,y-2,1,1,'#8fbf5a')}else{R(c,x+1,y-5,1,7,'#4f7a35');R(c,x-1,y-3,2,1,'#7fb04c');R(c,x+2,y-4,2,1,'#7fb04c');R(c,x,y-7,3,4,'#e8b83c');R(c,x,y-7,1,3,'#ffe08a')}}return outline(c)};
  SP.beet=[beet(0)];SP.beetw=[beet(1)];SP.beetr=[beet(2)];
  const to=v=>{const c=cv(20,26);R(c,3,6,14,17,'#8a5f3b');for(const x of[3,7,11,15])R(c,x,6,1,17,'#6b4424');R(c,4,6,1,17,'#b98a5c');R(c,3,9,14,2,'#6d7279');R(c,3,18,14,2,'#6d7279');R(c,3,9,14,1,'#a9aeb2');R(c,2,3,16,5,'#6b4424');R(c,4,4,12,3,v?'#4aa3d8':'#2b2024');if(v)R(c,5,4,5,1,'#a5dcf7');return withShadow(outline(c),7,2)};
  SP.tonne=[to(0)];SP.tonnev=[to(1)];
  SP.lagerk=[(()=>{const c=cv(22,20);R(c,1,6,20,12,'#4f5a34');R(c,1,6,20,2,'#7f8d58');R(c,1,11,20,1,'#343c22');R(c,9,10,4,4,'#e0b23c');R(c,3,14,4,2,'#a8352b');R(c,15,14,4,2,'#a8352b');R(c,4,2,8,5,'#8a7a5c');R(c,4,2,8,1,'#b8a680');return withShadow(outline(c),8,2)})()];
  SP.lagerf=[SP.fire[0]]}
function lebenSymbole(mk){
  mk('rohw',c=>{R(c,6,2,4,2,'#4d7fb8');R(c,6,4,4,1,'#cfe3ea');R(c,4,5,8,9,'#6f9a6a');R(c,5,6,1,7,'#a9cf9a');R(c,4,5,8,2,'#cfe3ea');R(c,8,9,1,1,'#3f5a3a');R(c,10,11,1,1,'#3f5a3a')});
  mk('tee',c=>{R(c,3,6,8,7,'#d5d8d4');R(c,3,6,2,7,'#fff');R(c,11,7,2,1,'#d5d8d4');R(c,12,8,1,3,'#d5d8d4');R(c,11,11,2,1,'#a9aeb2');R(c,4,6,6,2,'#7fa03c');R(c,5,2,1,3,'#cfd8dc');R(c,8,1,1,4,'#cfd8dc')});
  const ko=(a,b,d)=>c=>{for(let k=0;k<9;k++)R(c,4+k,11-k,3,3,k%2?a:b);R(c,3,10,3,3,d);R(c,2,12,3,2,'#5f8c3f');R(c,5,13,3,1,'#8fbf5a')};mk('mais',ko('#e8b83c','#ffe08a','#7fb04c'));mk('gmais',ko('#c98434','#ffcf5a','#8a5f3b'))}
function lebenFiguren(tier,bein){raubFiguren();for(const k of['pluend','schuetze'])makeSet(k,PAL[k],1);
  // Hund: kurze Beine, Schlappohr, Ringelrute, rotes Halsband
  tier('hund',f=>{const c=cv(28,21),y=f%2;bein(c,f,[7,9,16,18],14,5,'#8a5a30','#6b4424');R(c,6,9+y,14,6,'#b9793f');R(c,6,9+y,14,2,'#d99c5c');R(c,8,14+y,10,1,'#f0dcb8');R(c,10,9+y,5,3,'#6b4424');R(c,4,6-y,2,5+y,'#b9793f');R(c,3,4-y+(f===2?1:0),2,3,'#f0dcb8');R(c,17,5+y,7,7,'#b9793f');R(c,17,5+y,7,2,'#d99c5c');R(c,22,8+y,4,3,'#f0dcb8');R(c,25,8+y,1,1,'#15141a');R(c,21,7+y,1,1,'#15141a');R(c,17,5+y,3,6,'#6b4424');R(c,17,5+y,1,5,'#8a5a30');R(c,17,12+y,5,1,'#d8483a');R(c,20,13+y,1,1,'#ffcf5a');if(f>1)R(c,23,11+y,1,2,'#ff8a9a');return outline(c)})}
