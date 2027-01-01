// Restlicht: Geländewagen. An der Tankstelle reparieren, tanken, fahren, Beute im Kofferraum heimbringen.
// S.auto={x,y,a Blickrichtung,v Tempo,hp 0-100,t Tank 0-100,f sitzt der Spieler drin} · Kofferraum: Feld 0 der Karte (Ecke im Meer)
'use strict';
const AUTO_C={metall:12,schrott:20,teile:3},AR=7;
function autoBau(){if(S.wo||!S.over)return;const z=S.over,W=z.w,at=(x,y)=>y*W+x;if(S.auto&&z.o[0]!==OID.koffer){z.o[0]=OID.koffer;z.box[0]=z.box[0]||[]}
  if(z.jp)return;const g=z.poi.find(p=>p.k==='gas');z.jp=1;if(!g)return;const r=RNG((S.seed^0x2f77)>>>0),frei=(x,y,w,h)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++){const i=at(x+a,y+b),o=O[z.o[i]];if(!inZ0(z,x+a,y+b)||z.g[i]===G.WATER||z.g[i]===G.WOOD||(o&&!(o.pk||o.tl==='axe'&&!o.st))||(S.fl&&S.fl[i]!=null)||P&&!S.in&&Math.abs(P.x/T-x-a)<2&&Math.abs(P.y/T-y-b)<2)return false}return true};
  const setze=(id,w,h)=>{for(let t=0;t<900;t++){const q=4+t/60,x=Math.round(g.x+(r()*2-1)*q),y=Math.round(g.y+(r()*2-1)*q);if(!frei(x-1,y-1,w+2,h+2)||!zuFussIn(z,at(x,y+h),at(80,84)))continue;for(let b=0;b<h;b++)for(let a=0;a<w;a++){z.o[at(x+a,y+b)]=0;delete z.hp[at(x+a,y+b)]}z.gone=z.gone.filter(e=>!(e[0]%W>=x-1&&e[0]%W<=x+w&&(e[0]/W|0)>=y-1&&(e[0]/W|0)<=y+h));z.o[at(x+(w>>1),y+h-1)]=OID[id];if(w>1)for(const a of[0,w-1])z.o[at(x+a,y+h-1)]=OID.sperr;return true}return false};
  setze('jeep',3,1);setze('zapf',1,1)}
const inZ0=(z,x,y)=>x>1&&y>1&&x<z.w-2&&y<z.h-2;
const faehrt=()=>!!(S&&(S.auto&&S.auto.f||S.heli&&S.heli.f||S.boot&&S.boot.f));
const autoDa=()=>S.auto&&!S.wo&&!S.in&&!S.fz&&hyp(S.auto.x-P.x,S.auto.y-P.y)<27;
function autoKnopf(){if(faehrt())return{t:Math.abs(S.auto.v)>25?'Bremsen':'Aussteigen',au:'raus'};if(!autoDa())return null;const w=S.auto,vor=(P.x-w.x)*Math.cos(w.a)+(P.y-w.y)*Math.sin(w.a);
  if(w.t<8&&cnt('benzin')||vor>9&&w.t<=50&&cnt('benzin'))return{t:'Tanken',au:'tank'};if(w.hp<20||vor>9&&w.hp<90)return{t:'Reparieren',au:'rep'};return vor<-9?{t:'Kofferraum',au:'kof'}:{t:'Einsteigen',au:'rein'}}
function autoTun(k){const w=S.auto;if(k==='raus'){if(Math.abs(w.v)>25){w.brems=1;return}return aussteigen()}
  if(k==='tank'){take('benzin',1);w.t=Math.min(100,w.t+50);SND.fx('drink');say('Tank: '+Math.round(w.t)+' %')}
  if(k==='rep'){if(cnt('schrott')<4){SND.fx('no');return say('Zum Reparieren brauchst du 4 Schrott')}take('schrott',4);w.hp=Math.min(100,w.hp+25);SND.fx('metal');burst(w.x,w.y-8,['#ffe08a','#c2cbd0'],12,50);say('Wagen: '+Math.round(w.hp)+' %')}
  if(k==='kof'){S.over.box[0]=S.over.box[0]||[];SND.fx('open');UI.open('box',0)}
  if(k==='rein'){if(P.bein)return say('Mit dem gebrochenen Bein kannst du nicht fahren');pfRaus();w.f=1;w.v=0;P.x=w.x;P.y=w.y;P.kx=P.ky=0;SND.fx('door');if(!S.auS){S.auS=1;UI.big('Einsteigen und los','Den Motor hört man weit')}if(w.t<=0)say('Der Tank ist leer')}
  UI.dirty=1;SAVE.now(S)}
function aussteigen(){const w=S.auto;w.f=0;w.v=0;w.brems=0;for(let r=13;r<60;r+=3)for(const q of[1.57,-1.57,2.4,-2.4,.7,-.7,3.14,0]){const x=w.x+Math.cos(w.a+q)*r,y=w.y+Math.sin(w.a+q)*r;if(!boxHit(x,y,4)&&!autoBlock(x,y,3)&&zuFussNah(x,y,w)){P.x=x;P.y=y;SND.fx('door');SAVE.now(S);return}}unstick(P,4);SAVE.now(S)}
const zuFussNah=(x,y,w)=>{const n=Math.ceil(hyp(x-w.x,y-w.y)/5);for(let k=1;k<n;k++)if(solidAt(w.x+(x-w.x)*k/n,w.y+(y-w.y)*k/n))return false;return true};
// Steht der Wagen im Weg? Ein längliches Hindernis
function autoBlock(x,y,r=4){const w=S.auto;if(!w||w.f||S.wo||S.in||S.fz)return false;const dx=x-w.x,dy=y-w.y,c=Math.cos(w.a),s=Math.sin(w.a);return Math.abs(dx*c+dy*s)<14+r&&Math.abs(dy*c-dx*s)<6+r}
function fahren(dt,mx,my){const w=S.auto,ml=Math.min(1,hyp(mx,my)),stra=[G.ROAD,G.CONC,G.WOOD].includes(Z.g[idx(tx(w.x),tx(w.y))]),leer=w.t<=0,kaputt=w.hp<=0;let ziel=0;
  if(ml>.12&&!w.brems&&!leer&&!kaputt){let d=((Math.atan2(my,mx)-w.a+Math.PI*3)%TAU)-Math.PI;w.a+=clamp(d,-1,1)*Math.min(1,dt*(3.1+Math.abs(w.v)*.012))*1.4;w.a=((w.a+Math.PI*3)%TAU)-Math.PI;ziel=ml*(stra?172:128)*clamp(Math.cos(d)*1.15,.22,1)*(w.hp<30?.7:1);w.t=Math.max(0,w.t-dt*.34*(.4+ml*.6));if(w.t<=0){say('Der Tank ist leer');SND.fx('no')}}
  w.v+=(ziel-w.v)*Math.min(1,dt*(w.brems?6:ziel>w.v?1.5:2.6));if(w.brems&&w.v<12){w.v=0;w.brems=0}
  const sx=w.x,sy=w.y,q={x:w.x,y:w.y};const hit=move(q,Math.cos(w.a)*w.v*dt,Math.sin(w.a)*w.v*dt,AR);w.x=q.x;w.y=q.y;const weg=hyp(w.x-sx,w.y-sy);
  if(hit&&w.v>30&&weg<w.v*dt*.45){if(w.v>85){const s=(w.v-70)*.14;w.hp=Math.max(0,w.hp-s);SND.fx('slam');shake=Math.max(shake,6);burst(w.x+Math.cos(w.a)*13,w.y+Math.sin(w.a)*13,['#ffe08a','#8f979f','#55525a'],12,70)}w.v*=.25}
  // Anfahren von Gegnern
  if(w.v>45)for(const e of E){if(e.hp<=0||e.z||e.m.sea)continue;const dx=e.x-w.x,dy=e.y-w.y,c=Math.cos(w.a),s=Math.sin(w.a);if(Math.abs(dx*c+dy*s)>15+e.m.r||Math.abs(dy*c-dx*s)>8+e.m.r||e.ut>S.play)continue;e.ut=S.play+.45;hurtMob(e,w.v*(e.m.prey?.6:.42),c*w.v*1.5,s*w.v*1.5);w.v*=e.m.big?.25:e.m.hv?.55:.86;w.hp=Math.max(0,w.hp-(e.m.big?7:e.m.hv?3:1));SND.fx('hit');shake=Math.max(shake,3);if(e.hp<=0){S.st.ueber=(S.st.ueber||0)+1}}
  if(w.hp<=0&&!w.tot){w.tot=1;w.v=0;UI.big('Der Wagen streikt','Repariere ihn mit Schrott');aussteigen()}if(w.hp>0)w.tot=0;
  P.x=w.x;P.y=w.y;P.ang=w.a;P.mov=false;P.roll=0;S.st.km=(S.st.km||0)+weg/T;const c=Math.cos(w.a),s=Math.sin(w.a);P.dir=Math.abs(c)>.7?(c>0?2:3):s>0?0:1;
  if(w.v>40&&!stra&&Math.random()<dt*w.v*.22)part(w.x-c*13+Math.random()*8-4,w.y-s*13,'#a89a7c',16,.7);if(ml>.12&&!leer&&Math.random()<dt*14)FX.push({x:w.x-c*15,y:w.y-s*15,vx:-c*14,vy:-s*14-8,c:'#6a6a70',l:.6,z:2,sm:1});
  if((autL-=dt)<=0){autL=1;if(ml>.12)for(const e of E)if(e.st==='idle'&&!e.m.prey&&!e.m.mensch&&hyp(e.x-w.x,e.y-w.y)<150)e.st='chase'}}
let autL=0,motT=0;
function hupen(){SND.tone(330,.35,{v:.16,t:'square'});SND.tone(415,.35,{v:.12,t:'square'});for(const e of E)if(!e.m.prey&&!e.m.mensch&&hyp(e.x-P.x,e.y-P.y)<260)e.st='chase'}
function autoTakt(dt){const w=S.auto;if(!w||S.wo||S.in)return;if(!w.f){if(autoBlock(P.x,P.y,3)&&!S.fz&&!sail()){const dx=P.x-w.x,dy=P.y-w.y,l=hyp(dx,dy)||1;move(P,dx/l*60*dt,dy/l*60*dt,4)}}
  else if((motT-=dt)<=0){motT=.09;SND.motor(w.t>0&&w.hp>0?46+w.v*.42:0,.03+w.v*.00022)}
  if(w.hp<30&&Math.random()<dt*(w.hp<=0?9:4))FX.push({x:w.x+Math.cos(w.a)*10,y:w.y+Math.sin(w.a)*8-8,vx:Math.random()*10-3,vy:-24,c:['#3a383e','#77737a'][Math.random()*2|0],l:1.1,z:3,sm:1})}
SND.motor=function(f,v){const c=this.ctx;if(!c||c.state!=='running')return;if(!this.mo){const g=this.mo=c.createGain(),b=c.createBiquadFilter();g.gain.value=0;b.type='lowpass';b.frequency.value=420;this.mof=[0,.503].map(k=>{const o=c.createOscillator();o.type='sawtooth';o.connect(b);o.start();return[o,k]});b.connect(g);g.connect(this.out)}const t=c.currentTime,g=this.mo.gain;for(const[o,k]of this.mof)o.frequency.setTargetAtTime(Math.max(20,k?f*k:f),t,.08);g.cancelScheduledValues(t);g.setTargetAtTime(f?v*2.4:0,t,.05);g.setTargetAtTime(0,t+.28,.12)};
// Wrack an der Tankstelle und Zapfsäule
function jeepTun(i){const fehlt=Object.keys(AUTO_C).filter(k=>hab(k)<AUTO_C[k]);if(fehlt.length){SND.fx('no');return say('Zum Reparieren fehlt: '+fehlt.map(k=>AUTO_C[k]-hab(k)+' '+I[k].n).join(', '))}
  for(const k in AUTO_C)zahle(k,AUTO_C[k]);const x=i%Z.w,y=i/Z.w|0;for(const a of[-1,0,1])if(Z.o[i+a]===OID.sperr||!a)setObj(i+a,0);S.auto={x:x*T+8,y:y*T+8,a:0,v:0,hp:100,t:35,f:0};autoBau();S.st.auto=1;SND.fx('craft');SND.fx('metal');burst(x*T+8,y*T,['#ffe08a','#c2cbd0'],26,70);UI.big('Der Wagen läuft','Geh an die Tür und steig ein');xp(40);quest();SAVE.now(S)}
function zapfTun(){if(S.zapf!=null&&S.t-S.zapf<1){SND.fx('no');return say('Leer. Morgen ist wieder etwas nachgelaufen.')}if(addOnly('benzin',2)<1)return say('Rucksack voll');S.zapf=+S.t.toFixed(3);SND.fx('drink');say('2 Kanister Benzin');UI.dirty=1;SAVE.now(S)}
// ---------- Bild: 14 Schichten übereinander, in jede Richtung drehbar ----------
const WAG={l:32,b:17,h:15,c:new Map()};
function wagPix(z,x,y,sitzt){// x 0..31 nach vorn, y 0..16 quer
  const rand=y<1||y>15,m=Math.abs(y-8),rad=(x>=4&&x<=9)||(x>=22&&x<=27);
  if(z<5&&rad&&m>=6){const r=hyp(x-(x<16?6.5:24.5),z-2.5);if(r<3.1)return r<1.2?'#a9aeb2':z===4?'#33363d':'#1b1a1f'}
  if(z<2)return null;if(z===2)return m<7&&x>1&&x<30?'#25282d':null;
  if(z<=6){if(rand||x<1||x>30)return x===0||x===31?z===3?'#59646c':null:null;if(x===30||x===1)return z===4&&m>4&&m<7?x===30?'#fff0b0':'#d8483a':z===3?'#59646c':'#4d5a38';if(x>=20||z<=4)return z===6?(x>27||m>6?'#93a468':m<1?'#6b7b4b':'#7f9059'):m>6?z===5?'#7f9059':'#64733f':'#5a683c';if(m>6)return z===6?'#93a468':z===5?'#7f9059':'#64733f';return x<9?'#6b5a3c':'#33302c'}
  // Ladefläche, Sitze, Lenkrad
  if(z<=9&&x>=2&&x<=8&&m<=5)return x<=4&&m<3?z===9?'#4d7f3a':'#3d6031':z===9&&m>3?null:z===9?'#a47a48':'#8a6236';
  if(z<=9&&x>=10&&x<=12&&m>1&&m<6)return z===9?'#59493a':'#463a2f';if(z===8&&x===18&&y>9&&y<14)return'#22242a';
  if(x===20&&m<8&&z<=11)return z===11||m===7?'#3b4430':(y+z)%5?'rgba(170,214,226,.55)':'rgba(232,248,252,.8)';
  if(x===11||x===12){if(m===7)return z<=13?'#3b4430':null;if(z===13&&m<7)return x===11?'#59643f':'#7f8f5a'}
  if(sitzt&&x>=12&&x<=16&&y>=9&&y<=13){const a=x-14,b=y-11;if(z<=10&&a*a+b*b<6)return z===10?'#e0553f':'#b83c2e';if(z>10&&z<=13&&a*a+b*b<5)return z===13?'#d98a35':z===12?'#e79a43':a>0?'#eebf95':'#d98a35'}
  return null}
function wagBild(a,sitzt){const n=((Math.round(a/TAU*48)%48)+48)%48,k=n*2+(sitzt?1:0);let c=WAG.c.get(k);if(c)return c;c=cv(44,48);const w=n/48*TAU,co=Math.cos(w),si=Math.sin(w);for(let z=0;z<WAG.h;z++)for(let Y=0;Y<34;Y++)for(let X=0;X<44;X++){const dx=X-21.5,dy=(Y-16.5)/.8,x=Math.floor(dx*co+dy*si+16),y=Math.floor(dy*co-dx*si+8.5);if(x<0||y<0||x>31||y>16)continue;const f=wagPix(z,x,y,sitzt);if(!f)continue;R(c,X,Y+14-z,1,1,f)}c=outline(c);WAG.c.set(k,c);return c}
function malAuto(L){const w=S.auto;if(w)L.push([w.y+5,11,w])}
function malWagen(X,w,ox,oy){const c=wagBild(w.a,!!w.f),x=Math.round(w.x-ox),y=Math.round(w.y-oy+(w.f&&w.v>60?Math.sin(REN.t*34)*.6:0)),n=9;X.fillStyle='rgba(10,12,20,.36)';for(let k=-2;k<=2;k++)REN.disc(X,x+Math.cos(w.a)*k*6,y+3+Math.sin(w.a)*k*4.8,n,6);X.drawImage(c,x-(c.width>>1),y-30-((c.height-48)>>1))}
function autoLicht(put,glu,d){const w=S.auto;if(!w||!w.f||w.t<=0)return;const c=Math.cos(w.a),s=Math.sin(w.a);for(const[q,r,a]of[[24,34,1],[52,48,1],[54,40,.8],[98,72,1],[104,54,.7],[150,88,.8]])put(w.x+c*q,w.y+s*q*.9-4,r,'#ffe9b0',a*d);for(const m of[-5,5])glu.push([w.x+c*15-s*m,w.y+s*13+c*m*.8-5,11,'#ffe9b0',.55*d])}
function autoBilder(){SP.koffer=[cv(4,4)];const j=(()=>{const c=cv(48,48);c.x.drawImage(wagBild(0,false),0,0);for(const[x,y,w]of[[9,27,5],[20,30,7],[30,26,4],[14,33,6],[33,32,5]])R(c,x,y,w,2,'#8f4f2c');R(c,27,20,3,1,'#c9b796');return c})();SP.jeep=[j];
  SP.zapf=[(()=>{const c=cv(18,30);R(c,3,6,10,20,'#b8442f');R(c,3,6,10,2,'#e4694a');R(c,11,6,2,20,'#7d2c20');R(c,4,9,7,5,'#e8e4d4');R(c,5,10,5,1,'#33363d');R(c,5,12,3,1,'#d8483a');R(c,4,17,7,4,'#8f3626');R(c,2,25,12,3,'#59646c');R(c,3,3,10,3,'#e8e4d4');R(c,5,4,6,1,'#d8483a');line(c,14,10,15,20,'#1b1a1f');R(c,13,8,3,3,'#33363d');return withShadow(outline(c),8,2)})()]}
function autoSymbole(mk){mk('benzin',c=>{R(c,3,4,10,10,'#b8442f');R(c,3,4,10,1,'#e4694a');R(c,11,4,2,10,'#7d2c20');R(c,5,2,4,2,'#7d2c20');R(c,10,1,3,3,'#e0b23c');line(c,5,6,10,12,'#e4694a',1);line(c,10,6,5,12,'#7d2c20',1)})}
