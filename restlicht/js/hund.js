// Restlicht: Der Hund wird ein Gefährte. Name, Stufen, Schutzweste, Streicheln, Füttern und „Bleib hier“ als Wachhund.
// S.hund += {n Name, lv Stufe, xp, we Weste, sT zuletzt gestreichelt, wa:{x,y,z,wo} Wachplatz}. Fehlt etwas (alter Stand), gilt der Anfangswert.
'use strict';
const HDN=['Bolle','Funke','Keks','Schatten','Rocko','Mila','Pepper','Balu','Socke','Nuss','Krümel','Akira'],HDMAX=10;
Object.assign(I,{hweste:{n:'Hundeweste',r:1,m:1,k:'mat',d:'Dein Hund bekommt nur noch halb so viel ab. Anlegen kannst du sie im Rucksack beim Hund.'}});
REC.push({o:'hweste',c:{leder:6,metall:4,stoff:4},s:1});
const hdLv=()=>S.hund&&S.hund.lv||1,hdMax=()=>60+12*(hdLv()-1),hdZahn=()=>(7+Math.min(14,S.stufe||0))*(1+.09*(hdLv()-1)),hdNoetig=()=>20+18*hdLv(),hdName=()=>{const h=S.hund;/* Stände von früher: Der Hund behält seinen Namen und hat schon ein Halsband */if(h.n&&h.hb==null)h.hb=1;if(!h.n&&!h.wild&&h.nr==null){h.n=HDN[(S.seed>>>0)%HDN.length];h.hb=1}return h.n||'Dein Hund'};
const HDT={2:'mehr Leben und Biss',3:'findet bessere Sachen',5:'wirft Gegner zu Boden',7:'findet doppelt so oft etwas',9:'spürt Schatzkarten auf'};
function hdXp(n){const h=S.hund;if(!h||h.wild||hdLv()>=HDMAX)return;h.xp=(h.xp||0)+n;while(hdLv()<HDMAX&&h.xp>=hdNoetig()){h.xp-=hdNoetig();h.lv=hdLv()+1;h.hp=hdMax();SND.fx('quest');if(DOG){num(DOG.x,DOG.y-20,'Stufe '+h.lv,'#ffcf5a');for(let k=0;k<14;k++)part(DOG.x,DOG.y-8,['#ffcf5a','#fff0b0'][k%2],40,1)}say(`${hdName()} ist jetzt Stufe ${h.lv}: ${HDT[h.lv]||HDT[2]}`)}if(h.lv>=HDMAX)h.xp=0}
// Biss: manchmal geht der Gegner zu Boden
function hdBiss(z){const tot=z.hp<=0;hdXp(tot?4:.4);if(!tot&&hdLv()>=5&&!z.m.big&&!z.m.hv&&Math.random()<.22){z.cd=Math.max(z.cd||0,1.4);z.wu=0;z.kx=(z.x-DOG.x)*14;z.ky=(z.y-DOG.y)*14;num(z.x,z.y-20,'Umgeworfen','#ffcf5a')}}
function hdFund(){const l=hdLv(),f=[['fleisch',1],['schrott',3],['stoff',2],['kugel',3],['leder',1]];if(l>=3)f.push(['pulver',3],['kugel',8],['metall',2],['schrott',8]);if(l>=7)f.push(['teile',1],['verband',2]);if(l>=9&&!S.wo&&Math.random()<.06)return['skarte',1];return f[Math.floor(Math.random()*f.length)]}
// ---------- Streicheln ----------
const hdDa=()=>DOG&&S.hund&&!S.hund.wild&&!(S.hund.vb>0)&&DOG.z===S.fz&&hyp(DOG.x-P.x,DOG.y-P.y)<30;
const hundStreichel=()=>hdDa()&&!P.mov&&!(S.hund.sT>S.t-.22)&&!E.some(e=>e.hp>0&&!e.m.prey&&hyp(e.x-P.x,e.y-P.y)<130)?{t:'Streicheln',hs:1}:null;
function streicheln(){const h=S.hund;h.sT=+S.t.toFixed(3);h.hp=Math.min(hdMax(),h.hp+25);DOG.fr=1.6;face(DOG.x-P.x,DOG.y-P.y);SND.wuff(1);for(let k=0;k<7;k++)FX.push({x:DOG.x+Math.random()*16-8,y:DOG.y-10-Math.random()*6,vx:Math.random()*8-4,vy:-20,c:k%3?'#ff6a7a':'#ffb0b8',l:1.2,z:3});S.st.kraul=(S.st.kraul||0)+1;hdXp(5);say(hdName()+' wedelt mit dem Schwanz')}
SND.wuff=function(v=1){for(let k=0;k<2;k++){this.tone(330,.09,{v:.13*v,to:150,t:'sawtooth',w:k*.17});this.noise(.07,800,{v:.13*v,to:350,w:k*.17})}};
// ---------- Wachhund ----------
const hdWacht=()=>S.hund&&S.hund.wa,hdHier=()=>{const w=hdWacht();return!w||!S.in&&w.wo===(S.wo||0)&&w.z===S.fz};
function hundTun(v){const h=S.hund;if(!h||h.wild)return;hdName();
  if(v==='name')return hundTaufe();if(h.vb>0)return UI.toast('Er ist schwer verletzt. Geh hin und verbinde ihn');
  if(v==='wa'){if(h.wa){h.wa=null;DOG=null;say(hdName()+' kommt wieder mit')}else{if(S.in||sail())return say('Das geht nur draußen an Land');if(!DOG||hyp(DOG.x-P.x,DOG.y-P.y)>120)return say(hdName()+' ist gerade nicht hier');h.wa={x:Math.round(P.x),y:Math.round(P.y),z:S.fz,wo:S.wo||0};say(hdName()+' bewacht diesen Platz')}SND.wuff(.7)}
  if(v==='we'){if(h.we){if(!P.inv.includes(null))return UI.toast('Rucksack voll');h.we=0;add('hweste',1,1)}else if(cnt('hweste')){take('hweste',1);h.we=1}SND.fx('craft')}
  if(v==='fu'){const f=['fleisch','fisch','braten','bfisch'].find(k=>cnt(k));if(!f)return UI.toast('Du hast kein Fleisch und keinen Fisch');if(h.hp>=hdMax())return UI.toast(hdName()+' ist satt');take(f,1);h.hp=Math.min(hdMax(),h.hp+45);SND.fx('eat');hdXp(3)}
  UI.dirty=1;SAVE.now(S)}
function hundHTML(){const h=S.hund;if(!h||h.wild)return'';const l=hdLv(),n=Object.keys(HDT).map(Number).find(k=>k>l);
  return`<div class="hd"><h3>${pic(h.we?'hundw':'hund')}${ESC(hdName())} <small>Stufe ${l}</small></h3><div class="bar h"><u style="width:${clamp(h.hp/hdMax()*100,0,100)}%;background:#e8665a"></u></div><div class="bar x"><u style="width:${l>=HDMAX?100:Math.min(100,(h.xp||0)/hdNoetig()*100)}%;background:#8fe08a"></u></div><p class="dim">${h.vb>0?`Schwer verletzt. Verbinde ihn, sonst stirbt er in ${Math.ceil(h.vb)} Sekunden.`:hundMatt()?'Verletzt. Er kämpft nicht, bis es ihm besser geht. Futter hilft.':l>=HDMAX?'Mehr kann er nicht lernen.':n?`Ab Stufe ${n}: ${HDT[n]}.`:'Lernt beim Kämpfen, Finden und Streicheln.'}</p><div class="row"><button data-a="hund:wa">${h.wa?'Komm mit':'Bleib hier'}</button><button data-a="hund:fu">Füttern</button>${h.we||cnt('hweste')?`<button data-a="hund:we">${h.we?'Weste ausziehen':'Weste anlegen'}</button>`:''}${h.hb||cnt('halsband')?`<button data-a="hund:name">${h.hb?'Neuer Name':'Halsband anlegen'}</button>`:''}</div></div>`}
// ---------- Bilder ----------
function hundFiguren(tier){const alt=CH.hund;const an=(c,f)=>{const o=cv(c.width,c.height),y=f%2;o.x.drawImage(c,0,0);R(o,7,8+y,11,6,'#4f6a55');R(o,7,8+y,11,1,'#7f9f84');R(o,7,13+y,11,1,'#33473a');R(o,11,8+y,1,6,'#22252b');R(o,13,10+y,3,2,'#e8a03c');return o};tier('hundw',f=>an(alt[0][f%alt[0].length],f))}
function hundSymbole(mk){mk('halsband',c=>{R(c,3,4,10,2,'#a8321f');R(c,2,6,2,4,'#a8321f');R(c,12,6,2,4,'#a8321f');R(c,4,10,8,2,'#c23a26');R(c,7,11,2,3,'#d9a63c')});mk('hweste',c=>{R(c,2,5,12,7,'#4f6a55');R(c,2,5,12,1,'#7f9f84');R(c,2,11,12,1,'#33473a');R(c,5,5,2,7,'#22252b');R(c,10,5,2,7,'#22252b');R(c,7,7,3,2,'#e8a03c');R(c,3,12,2,2,'#7d5535');R(c,11,12,2,2,'#7d5535')})}
