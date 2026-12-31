// Restlicht: Ton. Hall je nach Ort, Schüsse je Waffe, Treffer aus mehreren Schichten, Geräusche aus der Ferne. Alles erzeugt, keine Dateien.
'use strict';
let KNW='',HS=0; // wie viel des nächsten Klangs in den Hall geht
const HALL={offen:[1.5,2.6,.30,.22],haus:[.4,2.2,.34,.5],bunker:[1.7,2,.42,.4],hoehle:[2.6,1.7,.5,.24]},IRS={};
// Raumantwort: abklingendes Rauschen, erst dunkler gefiltert, mit einzelnen frühen Rückwürfen
function raumHall(c,k){if(IRS[k])return IRS[k];const[T0,p,,hell]=HALL[k],n=Math.floor(c.sampleRate*T0),b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let l=0;for(let i=0;i<n;i++){const q=i/n;l+=((Math.random()*2-1)-l)*hell*(1-q*.6);d[i]=l*Math.pow(1-q,p*2)}for(let j=0;j<5;j++){const i=Math.floor(c.sampleRate*((k==='offen'?.07:.012)*(j+1)*(1+ch*.13)));if(i<n)d[i]+=.5*(j%2?-1:1)/(j+1)}}return IRS[k]=b}
Object.assign(SND,{hl:null,ho:'',
  hallTakt(){const c=this.ctx;if(!c||c.state!=='running'||!c.createConvolver||!S)return;const k=S.in===2||S.in===3?'hoehle':S.in?'bunker':dach()?'haus':'offen';if(!this.hl){this.hl=c.createConvolver();this.hg=c.createGain();this.hl.connect(this.hg);this.hg.connect(this.out)}if(k!==this.ho){this.ho=k;this.hl.buffer=raumHall(c,k);this.hg.gain.setTargetAtTime(HALL[k][2]*3,c.currentTime,.1)}}});
{const z0=SND.ziel;SND.ziel=function(){const z=z0.call(this),c=this.ctx;if(!HS||!this.hl||!this.ho)return z;const g=c.createGain(),h=c.createGain();h.gain.value=HS*(ORT?.6:1);g.connect(z);g.connect(h);h.connect(this.hl);return g};
const t0=SND.tick;SND.tick=function(m){this.hallTakt();return t0.call(this,m)};
const f0=SND.fx;SND.fx=function(n){const f=TON[n];if(!f)return f0.call(this,n);const a=HS;try{f.call(this,.93+Math.random()*.14)}finally{HS=a}}}
// Klang je Waffe: Lautstärke, Klangfarbe, Dauer, Tiefe, Hallanteil
const KNALL={pistole:[.62,2300,.16,130,.5],karab:[.7,2700,.17,115,.7],gewehr:[.95,1900,.34,84,1],mp:[.46,3000,.1,150,.4],donner:[.95,1300,.38,70,.9]};
const klinge=()=>['machete','glut','blutaxt','asche','obsk','tklinge','steinaxt','axt'].includes(P&&P.held);
const TON={
  shot(r){const[v,f,d,s,h]=KNALL[!ORT&&P?weapon().id:KNW||'karab']||KNALL.karab;HS=h;this.noise(.014,5600,{t:'highpass',v:v*.75});this.noise(d,f*r,{t:'lowpass',to:170,v});this.tone(s*r,.17,{to:36,v:v*.62,t:'sine'});HS=h*.5;this.noise(d*2.6,700*r,{t:'lowpass',to:90,v:v*.2,w:.03});HS=0;if(!ORT){this.noise(.02,3400*r,{v:.11,q:5,w:.075});this.tone(1900*r,.03,{v:.025,t:'square',w:.08})}},
  leise(r){HS=.15;this.noise(.07,1500*r,{t:'lowpass',to:300,v:.24});this.tone(170*r,.06,{to:70,v:.16,t:'sine'});this.noise(.02,3600,{v:.12,q:5,w:.05})},
  bow(r){this.tone(196*r,.2,{v:.16,to:148,t:'triangle'});this.tone(392*r,.09,{v:.06,to:290});this.noise(.18,1500*r,{v:.13,to:4200,q:1.4});this.noise(.03,900,{v:.18,t:'lowpass'})},
  tur(r){HS=.3;this.noise(.01,5200,{t:'highpass',v:.26});this.noise(.11,2200*r,{t:'lowpass',to:300,v:.34});this.tone(150*r,.08,{to:52,v:.2,t:'sine'})},
  hit(r){const k=klinge()&&!ORT;if(KRIT)return TON.wucht.call(this,r);this.noise(.075,430*r,{v:.5,t:'lowpass'});this.tone(138*r,.1,{v:.32,to:54,t:'sine'});this.noise(.05,1050*r,{v:.2,q:1.4,w:.012});if(k)this.noise(.045,4600*r,{v:.16,q:2.2,to:2400})},
  wucht(r){HS=.22;this.tone(104*r,.26,{v:.62,to:32,t:'sine'});this.noise(.13,360*r,{v:.62,t:'lowpass',to:120});this.noise(.05,1700*r,{v:.3,q:1.2,w:.008});this.noise(.02,5200,{v:.18,t:'highpass'})},
  kopf(r){this.tone(1180*r,.07,{v:.12,to:560,t:'triangle'});this.noise(.05,2600*r,{v:.26,q:2.4});this.tone(1760,.16,{v:.045,t:'sine',w:.03,e:1})},
  swing(r){const n=KOM.n;if(n===3){this.noise(.24,520*r,{v:.6,to:1900,q:.8});this.noise(.12,1500,{v:.3,to:380,q:.8,w:.12})}else this.noise(.13,(n===2?950:1250)*r,{v:.42,to:n===2?1900:480,q:.9})},
  weich(){this.noise(.34,260,{v:.24,to:2100,q:1.6});this.tone(880,.5,{v:.05,t:'sine',e:1,w:.05});this.tone(1320,.6,{v:.04,t:'sine',e:1,w:.12});this.tone(70,.4,{v:.2,to:38,t:'sine'})},
  ziel(){this.tone(1560,.045,{v:.05,t:'sine'});this.tone(2090,.06,{v:.045,t:'sine',w:.045})},
  lade1(r){this.noise(.025,2900*r,{v:.26,q:5});this.tone(410*r,.03,{v:.07,t:'square'});this.noise(.05,1100*r,{v:.2,q:2,w:.17});this.tone(240*r,.04,{v:.08,w:.17})},
  lade2(r){this.noise(.03,2300*r,{v:.3,q:4});this.tone(300*r,.04,{v:.1,t:'square'});this.noise(.03,3300*r,{v:.32,q:5,w:.11});this.tone(520*r,.03,{v:.08,t:'square',w:.11})},
  wood(r){HS=.14;this.noise(.02,3100*r,{v:.3,q:1.2});this.tone(196*r,.12,{v:.3,to:104,t:'triangle'});this.tone(415*r,.05,{v:.1,to:300});this.noise(.09,820*r,{v:.3,q:2.2});if(Math.random()<.5)this.noise(.03,2100*r,{v:.07,q:4,w:.09})},
  stone(r){HS=.2;this.noise(.018,5200*r,{v:.24,t:'highpass'});this.tone(610*r,.06,{v:.12,to:420,t:'square'});this.tone(1480*r,.09,{v:.035,t:'sine'});this.noise(.07,2300*r,{v:.34,q:2.4});for(let k=0;k<2;k++)this.noise(.025,1600+Math.random()*1800,{v:.07,q:4,w:.1+Math.random()*.16})},
  metal(r){HS=.26;for(const[a,v,d]of[[1,.1,.34],[1.51,.07,.28],[2.37,.05,.2],[3.6,.03,.13]])this.tone(560*r*a,d,{v,t:'sine'});this.noise(.03,4200,{v:.24,q:1.4})},
  fall(r){HS=.3;for(let k=0;k<4;k++)this.noise(.03,1500+k*300,{v:.14,q:3,w:k*.07});this.noise(.7,520*r,{v:.5,to:90,t:'lowpass',w:.2});this.tone(66*r,.45,{v:.42,to:30,t:'sine',w:.28});this.noise(.6,2600,{v:.07,to:900,q:.8,w:.3})},
  build(r){HS=.16;for(let k=0;k<2;k++){this.noise(.02,2700*r,{v:.24,q:1.5,w:k*.1});this.tone((208+k*32)*r,.09,{v:.26,to:130,w:k*.1});this.noise(.05,950*r,{v:.24,q:2,w:k*.1})}this.noise(.3,700,{v:.1,to:240,t:'lowpass',w:.14})},
  hurt(r){this.tone(96*r,.2,{v:.5,to:40,t:'sine'});this.noise(.1,620*r,{v:.4,t:'lowpass'});this.tone(228*r,.2,{v:.1,to:118,t:'sawtooth'})}};
// Geräusche aus der Ferne: Böen, Brandung, Krähen, knarrendes Blech, nachts Rufe und einzelne Schüsse
let kueT=0,kueste=0,kueX=null,kueY=0;
{const u0=SND.umgebung;SND.umgebung=function(mode){u0.call(this,mode);if(!S||S.in||!P||dead)return;const R=Math.random,X=tx(P.x),Y=tx(P.y);if((kueT-=1)<=0){kueT=5;kueste=0;let sx=0,sy=0;for(let a=0;a<12;a++)for(const q of[4,8,12]){const x=Math.round(X+Math.cos(a*.524)*q),y=Math.round(Y+Math.sin(a*.524)*q);if(inZ(x,y)&&Z.g[idx(x,y)]===G.WATER){kueste=Math.max(kueste,1-q/16);sx+=Math.cos(a*.524)/q;sy+=Math.sin(a*.524)/q}}const l=hyp(sx,sy);kueX=l>.02?sx/l*90:null;kueY=l>.02?sy/l*90:0}
  const wald=inZ(X,Y)&&Z.g[idx(X,Y)]===G.FOREST;if(R()<.09){this.noise(2.4+R()*1.6,wald?1500:480,{v:wald?.03:.045,to:wald?3200:900,q:.7})}
  const a=HS;HS=.8;if(mode==='tag'&&R()<.022)for(let k=0;k<2+R()*2;k++)this.tone(590+R()*60,.2,{v:.014,to:470,t:'sawtooth',w:k*.32,a:.03});
  if((mode==='nacht'||mode==='blut')&&R()<.012)this.tone(150+R()*40,1.6,{v:.022,to:96,t:'sawtooth',a:.4});
  if((mode==='nacht'||mode==='tag')&&R()<.004)for(let k=0;k<1+R()*3;k++)this.noise(.5,260,{v:.14,to:70,t:'lowpass',w:k*(.3+R()*.3)});
  const s=S.wo?null:S.over.poi.find(p=>(p.k==='town'||p.k==='gas')&&hyp(p.x-X,p.y-Y)<p.r+4);if(s&&R()<.035)this.tone(300+R()*160,.7,{v:.02,to:240+R()*200,t:'triangle',a:.2});HS=a}}
