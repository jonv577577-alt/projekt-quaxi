// Restlicht: Körperhaltung (ausholen, vorschnellen, taumeln, blinzeln, umsehen) und Geräusche aus der Richtung, aus der sie kommen.
'use strict';
// ---------- Haltung: Kopf, Rumpf und Beine werden um ganze Pixel gegeneinander verschoben ----------
const KOPF=16,RUMPF=27,HALT=new WeakMap();
function malKoerper(X,s,x,y,h,ks){if(s.height!==39||s.width!==28){X.drawImage(s,x+Math.round(h.x/2),y+(h.y>0?1:0));return}
  const r=Math.trunc(h.x/2),ry=h.y>1?1:0;X.drawImage(s,0,RUMPF,28,12,x,y+RUMPF,28,12);const v=h.y<0?-h.y:0;X.drawImage(s,0,KOPF-v,28,RUMPF-KOPF+v,x+r,y+KOPF-v+ry,28,RUMPF-KOPF+v);malKopf(X,ks||s,x+h.x,y+h.y,ks&&ks.nurKopf)}
// Der Kopf aus einer anderen Blickrichtung kommt ohne Rucksack (Spalten 8 bis 21, gespiegelt 6 bis 19)
function malKopf(X,k,x,y,n){const a=n===2?8:n===3?5:0,b=n?15:28;X.drawImage(k,a,0,b,KOPF,x+a,y,b,KOPF)}
const seite=d=>d===2?1:d===3?-1:0;
function haltMob(e,t){let m=HALT.get(e);if(!m)HALT.set(e,m={w:0,s:-9,v:Math.random()*9});if(m.w>0&&!(e.wu>0)&&e.hp>0&&!(e.stun>0))m.s=t;m.w=e.wu||0;
  const h={x:0,y:0},sx=seite(e.dir),q=t-m.s;
  if(e.fl>0){h.x=Math.abs(e.kx)>12?Math.sign(e.kx)*2:-sx*2;h.y=1;return h}
  if(e.stun>0){h.x=Math.round(Math.sin(t*7)*2);h.y=1;return h}
  if(e.wu>0){h.x=-2*sx;h.y=e.dir===0?-1:0;return h}
  if(q>=0&&q<.2){h.x=3*sx;h.y=sx?1:2;return h}
  if(e.m.beast||e.m.big||e.m.prey||e.m.mensch)return h;
  // Infizierte wanken beim Gehen und zucken im Stehen
  if(e.schl){h.y=e.k==='kriech'?0:Math.sin(t*1.3+m.v)>.2?3:2;h.x=e.k==='kriech'?0:Math.round(Math.sin(t*.8+m.v)*1.3);return h}if(e.duk>0){h.y=4;h.x=-2*sx;return h}
  if(e.mv){h.x=Math.round(Math.sin(e.an*1.57+m.v)*(e.k==='renner'?.6:1.2))+(e.k==='renner'?sx:0);h.y=Math.sin(e.an*3.14)>.6?1:0}
  else{const z=(t*.5+m.v)%4;if(z<.07||z>.14&&z<.2)h.x=m.v>4.5?1:-1;h.y=z>2.6?1:0}
  return h}
// ---------- Spieler ----------
const PH={r:0,b:2,u:0};
function haltSpieler(t){const h={x:0,y:0},sx=seite(P.dir),c=Math.cos(P.ang||0),s=Math.sin(P.ang||0);
  if(P.fl>0){h.x=Math.abs(P.kx)>12?Math.sign(P.kx)*2:0;h.y=1}
  else if(bewHalt(h));
  else if(P.sw>0&&P.shot){if(P.sw/(P.sw0||.2)>.5){h.x=-Math.round(c*1.4);h.y=s<-.6?1:0}}
  else if(P.sw>0){const q=1-P.sw/(P.sw0||.2);h.x=Math.round(c*(q<.25?-1:q<.8?2.4:1));h.y=q>=.25&&s>.4?2:q>=.25?1:0}
  else if(P.mov&&P.tm>.75)h.x=sx;
  if(P.mov||P.sw>0||P.fl>0||P.roll>0||build||BEW||NLAD)PH.r=t;return h}
// Augen zu: Weiß und Pupillen werden Haut, darunter bleibt ein dunkler Lidstrich. Verdeckt eine Maske die Augen, passiert nichts.
const LIDER=new WeakMap(),AUGEN={0:[[11,12],[15,16]],2:[[17,18]],3:[[9,10]]};
function lider(s,d){let c=LIDER.get(s);if(c!==undefined)return c;c=null;const A=AUGEN[d];if(A&&s.width===28&&s.height===39){const lies=q=>q.getContext('2d').getImageData(0,0,28,16).data,a=lies(s),b=lies(CH.p0[d][0]);
    if(A.every(([l,r])=>[l,r].every(x=>[12,13].every(y=>{const i=(y*28+x)*4;return a[i]===b[i]&&a[i+1]===b[i+1]})))){c=cv(28,39);c.x.drawImage(s,0,0);for(const[l]of A){R(c,l,12,2,2,'#e9b48c');R(c,l,14,2,1,'#513122')}}}
  LIDER.set(s,c);return c}
// Welcher Kopf wird gezeichnet? Nach ein paar Sekunden Stillstand sieht sich die Figur um, ab und zu blinzelt sie.
function kopfBild(k,s,t){let d=P.dir,b=s;const still=t-PH.r;if(PH.r>t)PH.r=t;if(still>3.5&&d!==1){const z=(still-3.5)%7;if(z<1.3)d=P.dir===0?3:0;else if(z>2.2&&z<3.5)d=P.dir===0?2:0;if(d!==P.dir){b=CH[k][d][0];b.nurKopf=d}}
  if(!(P.fl>0)&&(t%3.7<.13||t%9.1<.12)){const l=lider(b,d);if(l){l.nurKopf=d!==P.dir?d:0;b=l}}return b===s?null:b}
// ---------- Ton: woher kommt es? ----------
let ORT=null;
// Aus Blickrichtung gehört: [rechts -1..1, vorn -1..1, Abstand]
function ohr(x,y){const dx=x-P.x,dy=y-P.y,d=hyp(dx,dy);if(typeof EGO!=='object'||!EGO.on)return[clamp(dx/170,-1,1),0,d];const c=Math.cos(EGO.yaw),s=Math.sin(EGO.yaw),n=Math.min(1,d/22)/(d||1);return[(-dx*s+dy*c)*n,(dx*c+dy*s)*n,d]}
SND.ziel=function(){const c=this.ctx;if(!ORT||!P||!c)return this.out;const[re,vo,d]=ohr(ORT.x,ORT.y);if(d<7)return this.out;const g=c.createGain();g.gain.value=clamp(1.15-d/300,.1,1)*((ORT.z||0)!==(S.fz||0)?.6:1);let z=g;/* hinten und fern klingt es dumpfer */const hell=15000*Math.exp(-d/330)*(vo<0?1+vo*.72:1);if(hell<11000){const b=c.createBiquadFilter();b.type='lowpass';b.Q.value=.3;b.frequency.value=Math.max(700,hell);g.connect(b);z=b}if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=clamp(re*.88,-.88,.88);z.connect(p);z=p}z.connect(this.out);return g};
SND.bei=function(o,n){const a=ORT;ORT=o;try{this.fx(n)}finally{ORT=a}};
function mobAI(e,dt){ORT=e;try{if(!gefechtMob(e,dt))mobKI(e,dt)}finally{ORT=null}}
// Stimmen der Infizierten: ein Kehllaut, dessen Klangfarbe wandert. f Tonhöhe, d Dauer, a und b Klangfarbe
const STIMME={schlurf:[82,1.1,620,330],renner:[138,.55,1100,700],speier:[96,.8,480,900],heuler:[176,.9,900,520],blaeh:[58,1.3,360,240],schild:[70,1,520,300],brecher:[48,1.2,380,220]};
SND.stimme=function(e,wut){const c=this.ctx,v=STIMME[e.k];if(!v||!c||c.state!=='running')return;const a=ORT;ORT=e;try{const t=c.currentTime,r=.86+Math.random()*.3,d=v[1]*(wut?.6:.9+Math.random()*.4),o=c.createOscillator(),lf=c.createOscillator(),lg=c.createGain(),f=c.createBiquadFilter(),g=c.createGain();
    o.type='sawtooth';const h=v[0]*r*(wut?1.35:1);o.frequency.setValueAtTime(h*.9,t);o.frequency.linearRampToValueAtTime(h*1.12,t+d*.35);o.frequency.exponentialRampToValueAtTime(h*.68,t+d);lf.frequency.value=wut?31:19;lg.gain.value=h*.09;lf.connect(lg);lg.connect(o.frequency);
    f.type='bandpass';f.Q.value=3.2;f.frequency.setValueAtTime(v[2]*r,t);f.frequency.exponentialRampToValueAtTime(v[3]*r,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(wut?.34:.22,t+d*.18);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(f);f.connect(g);g.connect(this.ziel());o.start(t);lf.start(t);o.stop(t+d+.05);lf.stop(t+d+.05);this.noise(d*.7,v[2]*1.6,{v:.035,q:2,to:v[3]})}finally{ORT=a}};
let stiT=3,heT=0,atT=0;
function lebendigTakt(dt){if(dead)return;
  if((stiT-=dt)<=0){const l=E.filter(e=>e.hp>0&&STIMME[e.k]&&hyp(e.x-P.x,e.y-P.y)<270),j=l.filter(e=>e.st==='chase');const e=l.length?(j.length&&Math.random()<.75?j:l)[Math.random()*(j.length&&1?j.length:l.length)|0]:null;if(e)SND.stimme(e,e.st==='chase'&&Math.random()<.5);stiT=(j.length?1.4:3.2)+Math.random()*(j.length?1.8:4)}
  if(P.hp<30){if((heT-=dt)<=0){heT=.62+P.hp/80;SND.tone(62,.13,{v:.34,to:42,t:'sine'});SND.tone(54,.15,{v:.24,to:38,t:'sine',w:.19})}}else heT=0;
  if(P.stam<18&&!S.raft?.sail){if((atT-=dt)<=0){atT=1.05;SND.noise(.3,1300,{v:.055,q:1.2,to:800});SND.noise(.34,800,{v:.04,q:1.2,to:500,w:.45})}}else atT=0}
