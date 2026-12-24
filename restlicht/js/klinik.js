// Restlicht: Krankenhaus mit Notstrom und Apotheke, Adrenalin, Serum
// S.kl={n: Restzeit bis die Tür aufgeht} läuft · {auf: Zeitpunkt} offen
'use strict';
const KL_HX=10,KL_HY=8,KL_ZEIT=45;
function klinikBau(){if(S.wo||!S.over||S.over.kh)return;const z=S.over,W=z.w,r=RNG((S.seed^0x6b1d)>>>0),HX=KL_HX,HY=KL_HY,at=(x,y)=>y*W+x;let ort=null;
  const tabu=new Set((S.graves||[]).filter(g=>!g[0]).map(g=>g[1]));for(const q of[S.air,S.vst])if(q)tabu.add(q.i);if(S.lag){tabu.add(S.lag.i);tabu.add(S.lag.f)}if(S.ab)for(const i of S.ab.l)tabu.add(i);if(P&&P.bed!=null)tabu.add(P.bed);
  for(let t=0;t<16000&&!ort;t++){const eng=t<6000?6:t<11000?2:0,x=r.i(20,140),y=r.i(20,140),d=hyp(x-80,y-84);if(d<24||hyp(x-80,y-80)>65||z.poi.some(p=>hyp(p.x-x,p.y-y)<p.r+9+eng))continue;if(!S.in&&P&&Math.abs(P.x/T-x)<HX+3&&Math.abs(P.y/T-y)<HY+3)continue;let ok=1,nass=0;
    for(let b=-HY;b<=HY&&ok;b++)for(let a=-HX;a<=HX;a++){const i=at(x+a,y+b),g=z.g[i],o=O[z.o[i]];if(g===G.WATER&&++nass>(t<9000?0:14)||g===G.WATER&&Math.abs(a)<10&&b>-8&&b<7||(g===G.ROAD&&t<8000)||g===G.CONC||g===G.WOOD||(o&&(o.st||o.box||o.use||o.wall))||(S.fl&&S.fl[i]!=null)||tabu.has(i)||(S.ups||[]).some(u=>u.g[i]!==G.VOID)){ok=0;break}}
    if(ok&&!zuFussIn(z,at(x,y+HY-1),at(80,84)))ok=0;if(ok)ort=[x,y]}
  z.kh=ort?1:2;if(!ort)return;const[X,Y]=ort,put=(a,b,id)=>{z.o[at(X+a,Y+b)]=id?OID[id]:0};z.gone=z.gone.filter(e=>Math.abs(e[0]%W-X)>HX||Math.abs((e[0]/W|0)-Y)>HY);
  for(let b=-HY;b<=HY;b++)for(let a=-HX;a<=HX;a++){const i=at(X+a,Y+b);if(z.g[i]===G.WATER)continue;const q=Math.max(Math.abs(a)/HX,Math.abs(b)/HY);if(q<.92||r()<.6){z.o[i]=0;delete z.hp[i]}if(b>4&&b<8&&Math.abs(a)<9)z.g[i]=r()<.1?G.DIRT:G.ROAD;if(a>=-8&&a<=8&&b>=-6&&b<=4)z.g[i]=G.CONC}
  // Außenwand mit Fenstern, zwei Eingänge
  for(let b=-6;b<=4;b++)for(let a=-8;a<=8;a++)if(a===-8||a===8||b===-6||b===4)put(a,b,a>2&&b<-1||(a+b)%3||Math.abs(a)===8&&Math.abs(b)>4?'kwand':'rwin');
  for(const[a,b]of[[0,4],[1,4],[-8,-1],[-8,0]])put(a,b,0);
  // Innen: Apotheke rechts oben, Bettensaal, Flur, Halle, Technikraum rechts unten
  for(let a=-7;a<=7;a++)if(a>2||![-5,-4,1].includes(a))put(a,-2,'kwand');for(let b=-5;b<=-3;b++)put(3,b,'kwand');put(5,-2,'kltuer');
  for(let a=-7;a<=7;a++)if(![-6,-5,-1,0,1,2,5,6].includes(a))put(a,1,'kwand');for(const b of[2,3]){put(-3,b,'kwand');put(3,b,'kwand')}
  put(6,-5,'apoth');put(4,-5,'medsch');put(7,-3,'medsch');
  for(const a of[-7,-5,-3,-1])if(r()<.9)put(a,-5,'kbett');put(1,-5,'medsch');put(-7,-3,'kbett');put(-1,-3,'kbett');put(-3,0,'kbett');
  put(-7,3,'medsch');put(-4,3,'cabinet');put(-7,2,'kbett');put(2,2,'table');put(-2,3,'sign');put(6,3,'notstrom');put(7,2,'barrel');put(4,3,'locker');
  for(const[a,b]of[[-3,-4],[-7,0],[4,0],[-2,2],[4,2]])put(a,b,'neon');
  put(-6,6,'krankenw');for(const a of[-7,-5])put(a,6,'sperr');put(7,6,'car');put(-2,6,'sandbag');put(3,6,'sandbag');put(4,6,'sandbag');
  z.poi.push({k:'klinik',x:X,y:Y,r:11,n:'Krankenhaus'})}
const klPoi=()=>S.over.poi.find(p=>p.k==='klinik'),khI=(p,a,b)=>(p.y+b)*S.over.w+p.x+a;
function klSchalte(an){const p=klPoi();if(!p)return;onZ(S.over,()=>{const g=khI(p,6,3);if(['notstrom','notstroma'].includes(O[Z.o[g]]?.id))setObj(g,an?'notstroma':'notstrom');for(const[a,b]of[[-3,-4],[-7,0],[4,0],[-2,2],[4,2]]){const i=khI(p,a,b);if(['neon','neona'].includes(O[Z.o[i]]?.id))setObj(i,an?'neona':'neon')}})}
function notstromTun(){if(S.kl)return say(S.kl.auf!=null?'Der Strom läuft. Die Apotheke ist offen.':'Er läuft. Halte durch!');if(!S.klT&&cnt('teile')<2){SND.fx('no');return say('Kaputt. Dafür brauchst du 2 Elektroteile.')}
  if(!S.klT){take('teile',2);S.klT=1}S.kl={n:KL_ZEIT};khT=1.5;khA=0;klSchalte(1);SND.fx('chain');shake=4;UI.big('Notstrom läuft','Der Lärm lockt sie an. Halte 45 Sekunden durch!');SAVE.now(S)}
let khT=0,khA=0,khP=0,khG=0;
function klinikTakt(dt){koerperMittel(dt);const k=S.kl;if(S.wo||S.in)return;const p=klPoi();if(!p)return;const d=hyp(p.x*T+8-P.x,p.y*T+8-P.y);
  if(!S.klS&&d<140){S.klS=1;UI.big('Krankenhaus','Die Apotheke öffnet nur mit Strom');quest();SAVE.now(S)}
  if(!k)return;
  if(k.auf!=null){if(S.t-k.auf>4&&!UI.p&&d>420){onZ(S.over,()=>{setObj(khI(p,5,-2),'kltuer');for(const[a,b]of[[6,-5],[4,-5],[7,-3]]){const i=khI(p,a,b);delete Z.box[i];delete Z.bt[i]}});S.kl=null;S.klT=0;klSchalte(0)}return}
  if(d>16*T){S.kl=null;klSchalte(0);say('Der Notstrom ist ausgegangen. Starte ihn noch einmal.');SAVE.now(S);return}
  const vor=Math.ceil(k.n);k.n-=dt;if((khP-=dt)<=0){khP=2.4;SND.fx('piep')}if((khG-=dt)<=0){khG=.12;const i=khI(p,6,3);FX.push({x:(i%S.over.w)*T+4,y:(i/S.over.w|0)*T-8,vx:-6+Math.random()*6,vy:-22,c:['#55525a','#77737a'][Math.random()*2|0],l:1.1,z:3,sm:1})}
  if((khT-=dt)<=0){khT=3.1;if(E.filter(e=>e.hp>0&&!e.m.prey&&!e.m.sea).length<9)klKommt(Math.random()<.35&&dayNo()>1?'renner':'schlurf',1)}
  if(!khA&&k.n<18){khA=1;const e=klKommt('arzt');if(e){UI.big('Der Oberarzt','Weich seinen Spritzen aus');SND.fx('roar')}else khA=0}
  if(vor!==Math.ceil(k.n)&&vor%15===0&&vor<KL_ZEIT)say('Noch '+vor+' Sekunden');
  if(k.n<=0){S.kl={auf:+S.t.toFixed(3)};S.st.klinik=(S.st.klinik||0)+1;onZ(S.over,()=>{const i=khI(p,5,-2);if(Z.o[i]===OID.kltuer)setObj(i,0)});SND.fx('metal');SND.fx('quest');UI.big('Apotheke offen','Hol dir die Medizin');xp(35);quest();SAVE.now(S)}}
function klKommt(kind,mix){for(let t=0;t<40;t++){const a=Math.random()*TAU,r=120+Math.random()*80,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r,i=idx(tx(x),tx(y));if(!inZ(tx(x),tx(y))||Z.g[i]===G.WATER||boxHit(x,y,7)||!zuFussIn(Z,i,idx(tx(P.x),tx(P.y))))continue;const e=spawn(mix?ortArt(artWahl(kind),{k:'klinik'},x,y):kind,x,y);e.on=1;e.st='chase';return e}}
// ---------- Adrenalin und Serum ----------
const adrK=()=>P.adr>0?1.25:1;
function mittel(id){if(id==='adren'){P.adr=25;P.stam=100;SND.fx('quest');say('Dein Herz rast! 25 Sekunden schneller und stärker')}else if(id==='serum'){P.ser=180;P.blut=0;P.krank=0;SND.fx('heal');say('Drei Minuten lang heilst du von selbst')}UI.dirty=1}
function koerperMittel(dt){if(P.adr>0){P.adr-=dt;P.stam=Math.min(100,P.stam+dt*22);if(Math.random()<dt*9)part(P.x+Math.random()*8-4,P.y-6,'#ff7a5a',18,.5);if(P.adr<=0){P.food=Math.max(5,P.food-8);P.water=Math.max(5,P.water-8);say('Das Adrenalin lässt nach. Du bist erschöpft.')}}
  if(P.ser>0){P.ser-=dt;P.blut=0;P.krank=0;if(P.hp<100){P.hp=Math.min(100,P.hp+.9*dt);UI.bars=1}if(Math.random()<dt*3)part(P.x+Math.random()*8-4,P.y-8,'#8ff0e0',12,.7)}}
// ---------- Bilder ----------
function klinikFiguren(){makeSet('arzt',{z:1,skin:'#a7b58c',skin2:'#7f8d66',hair:'#5a5f63',hair3:'#83898d',eye:'#ff5a4a',mouth:'#4b1f1f',coat:'#d9ddd8',coat2:'#a9b1b0',coat3:'#f6f8f4',scarf:'#5f9fa0',belt:'#a8342e',pants:'#4f7f84',pants2:'#3a6065',boot:'#25282d'},1)}
function klinikSymbole(mk){
  mk('adren',c=>{line(c,3,13,6,10,'#c2cbd0');R(c,5,7,6,4,'#ff7a5a');R(c,5,7,6,1,'#ffc0a8');R(c,10,5,3,4,'#dfe6ea');R(c,12,3,2,4,'#8f979f');R(c,7,8,1,2,'#fff4e0');R(c,9,8,1,2,'#fff4e0')});
  mk('serum',c=>{R(c,6,2,4,2,'#8f979f');R(c,5,4,6,2,'#dfe6ea');R(c,4,6,8,8,'#2f8f88');R(c,4,6,2,8,'#8ff0e0');R(c,5,9,6,3,'#f4efe2');R(c,7,9,2,3,'#d8483a');R(c,6,10,4,1,'#d8483a')})}
function klinikBilder(wall,tall,boxs){
  SP.kwand=[wall('#b9c4c2','#dfe7e4','#cfd8d4','#e4ebe6','#93a3a2','brick'),wall('#b3bebc','#d5deda','#c3cdc8','#dae2dc','#879896','brick')].map((c,k)=>{R(c,0,21,16,2,'#4f9a96');if(k){R(c,3,18,4,3,'#8d9a92');R(c,9,23,3,2,'#7d4a42')}return tall(c)});
  const t=cv(16,26);R(t,0,0,16,26,'#3a4048');R(t,1,1,14,24,'#e3e8e4');R(t,1,1,14,1,'#ffffff');R(t,7,1,2,24,'#8f979f');R(t,1,11,14,4,'#d8483a');R(t,3,6,3,1,'#d8483a');R(t,4,5,1,3,'#d8483a');R(t,10,17,3,3,'#22242a');R(t,11,18,1,1,'#ff5a4a');SP.kltuer=[tall(t,1)];
  SP.medsch=[boxs(14,18,'#dfe5e2','#ffffff','#98a5a5',(c,x,y)=>{R(c,x+7,y+4,1,12,'#98a5a5');R(c,x+2,y+7,4,1,'#d8483a');R(c,x+3,y+6,2,3,'#d8483a');R(c,x+9,y+5,3,6,'#8fc8d0');R(c,x+9,y+8,3,1,'#dfe5e2');R(c,x+6,y+12,1,2,'#59646c')})];
  SP.apoth=[boxs(18,19,'#2f7f7c','#5fb8b0','#1d5250',(c,x,y)=>{R(c,x+2,y+5,14,5,'#163c3b');for(let k=0;k<5;k++)R(c,x+3+k*3,y+6,2,4,['#8ff0e0','#ff7a5a','#f0d16a','#f4efe2','#8ff0e0'][k]);R(c,x+2,y+12,14,4,'#163c3b');for(let k=0;k<4;k++)R(c,x+3+k*3,y+13,2,3,['#f4efe2','#ff7a5a','#58c8ff','#f0d16a'][k])})];
  SP.kbett=[0,1].map(v=>{const c=cv(20,30);R(c,3,4,14,22,'#8f9aa0');R(c,4,5,12,20,'#dfe6e4');R(c,5,6,10,5,'#ffffff');R(c,5,10,10,1,'#b9c6c6');R(c,4,13,12,11,v?'#a9c9c6':'#7fb0ae');R(c,4,13,12,1,'#cfe6e2');R(c,3,2,14,3,'#6d7880');R(c,3,2,14,1,'#c2cbd0');R(c,3,25,14,2,'#59646c');if(v){R(c,8,16,5,4,'#8f3a34');R(c,10,19,2,3,'#6d2a28')}return withShadow(outline(c),9,2)});
  const g=an=>{const c=cv(26,26);R(c,3,8,20,14,'#c98a2e');R(c,3,8,20,2,'#f0bb5a');R(c,3,20,20,2,'#855518');R(c,5,11,8,7,'#2b2f36');for(let k=0;k<3;k++)R(c,6,12+k*2,6,1,'#59646c');R(c,15,11,6,5,'#1b1a1f');R(c,16,12,4,2,an?'#8ff0a0':'#5a2a26');R(c,16,17,2,2,an?'#8ff0a0':'#ff5a4a');R(c,19,17,2,2,'#f4efe2');R(c,4,3,3,6,'#59646c');R(c,4,3,3,1,'#c2cbd0');R(c,4,22,4,2,'#22242a');R(c,18,22,4,2,'#22242a');return withShadow(outline(c),12,2)};SP.notstrom=[g(0)];SP.notstroma=[g(1)];
  const n=an=>{const c=cv(12,28);R(c,5,8,2,17,'#6d7880');R(c,3,24,6,2,'#454c55');R(c,1,4,10,4,'#59646c');R(c,2,5,8,2,an?'#eaffff':'#39434a');return withShadow(outline(c),5,2)};SP.neon=[n(0)];SP.neona=[n(1)];
  SP.krankenw=[(()=>{const c=cv(56,38);R(c,4,6,34,24,'#dfe5e2');R(c,4,6,34,3,'#ffffff');R(c,38,13,13,17,'#cfd8d4');R(c,38,13,13,2,'#f4f8f4');R(c,40,16,9,6,'#33505c');R(c,41,16,3,5,'#6fa0b0');R(c,4,19,47,3,'#d8483a');R(c,16,9,3,9,'#d8483a');R(c,13,12,9,3,'#d8483a');R(c,28,10,7,6,'#33505c');R(c,29,10,2,5,'#6fa0b0');R(c,31,3,5,3,'#3f7fd0');R(c,31,3,5,1,'#9fd0ff');R(c,49,24,3,3,'#f0d16a');R(c,4,28,47,2,'#8d9a98');for(const x of[13,42]){blobs(c,[[x,30,4.5,4.5]],['#15141a','#22242a','#33363d'],2,.1);R(c,x-1,29,2,2,'#8f979f')}R(c,7,24,5,3,'#a08a72');R(c,24,25,7,2,'#a08a72');return withShadow(outline(c),24,3)})()]}
