// Restlicht: Gefecht. Schlagfolge mit Wuchtschlag, Ausweichen im letzten Moment, ruhiges Zielen, Magazine, fairer Nahkampf.
// P.mg={Waffe:Schuss im Magazin}. Kugeln werden erst beim Schuss verbraucht, im Magazin geht also nie eine verloren.
// S.gfT Zahl der gezeigten Tipps (1 Ausweichen, 2 Zielen)
'use strict';
const MAGA={pistole:[8,1.25],karab:[24,1.7],gewehr:[5,1.9],mp:[32,1.6],donner:[4,1.9]};
let KOM={n:0,t:-9},LUPE=0,KRZ=0,KRIT=0,NLAD=null,ZIEL={e:null,q:0,t:0},letzS=-9,gfHieb=0,gfG=null;
// ---------- Nahkampf ----------
function kombo(mw){const n=S.play-KOM.t<mw.cd+.6?KOM.n%3+1:1;KOM={n,t:S.play};const k=KRZ>0;KRZ=0;return n===3?{n,k,dm:1.7,kb:2.1,br:1.35,cd:1.3}:{n,k,dm:.92,kb:.8,br:1,cd:1}}
const zaehM=e=>e.m.big||EG[e.k]||e.k==='spzr'||e.k==='hai'||e.k==='brutm'||e.m.prey;
function betaeube(e,t){if(e.hp<=0||zaehM(e))return;e.stun=Math.max(e.stun||0,e.m.hv?t*.5:t);e.tau=1;e.wu=0;e.bite=0;e.cd=Math.max(e.cd,.35)}
function nahTreffer(e,d,kx,ky,burn,C){KRIT=C.k?2:C.n===3?1:0;hurtMob(e,d*C.dm*(C.k?2:1),kx*C.kb,ky*C.kb,burn);KRIT=0;if(C.k||C.n===3){hitstop=.085;shake=Math.max(shake,4);if(e.hp>0)betaeube(e,C.k?1.3:.8);else letzter(e)}else hitstop=Math.max(hitstop,.035)}
// Der letzte Verfolger fällt durch einen starken Treffer: kurzer Moment in Zeitlupe
function letzter(e){if(!e.m.prey&&!E.some(o=>o!==e&&o.hp>0&&!o.m.prey&&o.st==='chase'&&hyp(o.x-P.x,o.y-P.y)<170))LUPE=Math.max(LUPE,.3)}
// Betäubte taumeln, höchstens zwei Gegner schlagen gleichzeitig zu
function gefechtMob(e,dt){if(e.tau){if(e.hp<=0)return true;e.stun-=dt;e.fl=Math.max(0,e.fl-dt);e.mv=0;if(Math.abs(e.kx)+Math.abs(e.ky)>3){move(e,e.kx*dt,e.ky*dt,Math.min(e.m.r,6),1);e.kx*=Math.pow(.004,dt);e.ky*=Math.pow(.004,dt)}if(e.stun<=0){e.stun=0;e.tau=0}return true}
  if(e.st==='chase'&&!(e.wu>0)&&e.cd<=dt&&!zaehM(e)&&!(e.sti>=0)){const d=hyp(P.x-e.x,P.y-e.y);if(d<e.m.r+17){let n=0;for(const o of E)if(o!==e&&(o.wu>0||o.bite>0)&&o.hp>0&&!o.sh&&hyp(o.x-P.x,o.y-P.y)<46)n++;if(n>=2)e.cd=.12+Math.random()*.15}}
  return false}
// ---------- Ausweichen ----------
function gefahrNah(){for(const e of E){if(e.hp<=0||e.m.prey||(e.z||0)!==S.fz)continue;const d=hyp(e.x-P.x,e.y-P.y);if(d<e.m.r+32&&((e.wu>0&&e.wu<.3&&!e.sh&&!(e.sti>=0))||e.bite>0||e.dash>0))return true}
  for(const s of SH)if(!s.me&&(s.z||0)===S.fz){const a=P.x-s.x,b=P.y-8-s.y,d=hyp(a,b);if(d<48&&a*s.vx+b*s.vy>0)return true}
  for(const t of TEL)if(t.k==='circ'&&t.l>0&&t.l<.35&&hyp(P.x-t.x,P.y-t.y)<t.r)return true;return false}
function ausweichen(){if(!gefahrNah())return;LUPE=.42;KRZ=2.4;P.stam=Math.min(100,P.stam+24);S.st.ausw=(S.st.ausw||0)+1;num(P.x,P.y-30,'Ausgewichen!','#ffe08a');SND.fx('weich');ring(P.x,P.y,30,.35,'#ffe08a');if(S.st.ausw===1)UI.toast('Perfekt! Dein nächster Treffer macht doppelten Schaden')}
// Zeitlupe in echter Zeit gemessen
function lupe(dt){if(LUPE<=0)return dt;LUPE-=dt;return dt*.32}
// ---------- Schusswaffen ----------
const magK=w=>MAGA[w.id]?Math.round(MAGA[w.id][0]*(aufHat(w.id,'magazin')?1.5:1)):0,magDa=w=>{const k=magK(w);return k?Math.min(k,(P.mg||{})[w.id]??k,cnt(w.am)):0};
function nachladen(w){const k=magK(w);if(!k||NLAD||magDa(w)>=Math.min(k,cnt(w.am)))return;const T=MAGA[w.id][1]*((S.aufs||{})[w.id]||[]).reduce((a,x)=>x==='schnell'?a*.8:a,1);NLAD={id:w.id,t:0,T};SND.fx('lade1')}
// Beim Laden schlägt man in der Nähe mit der Nahkampfwaffe zu
function laedt(w){if(!magK(w))return false;if(NLAD&&NLAD.id===w.id)return true;if(magDa(w)<=0){nachladen(w);return !!NLAD}return false}
function schussAb(w){letzS=S.play;if(!magK(w))return;const n=magDa(w);(P.mg=P.mg||{})[w.id]=Math.max(0,n-1);UI.dirty=1}
function magNach(w){if(magK(w)&&(P.mg||{})[w.id]===0&&cnt(w.am)>0)nachladen(w)}
// Ruhig gezielt? Der Schuss trifft dann viel härter, danach zielt man neu
function zielSchuss(e){const g=ZIEL.e===e&&ZIEL.q>=1;ZIEL.q=0;return g}
function schussTreffer(e,s,v){KRIT=s.kr?2:0;hurtMob(e,s.d*(s.kr?1.6:1),s.vx/v*70*(s.kr?1.8:1),s.vy/v*70*(s.kr?1.8:1));KRIT=0;if(s.kr){SND.bei(e,'kopf');if(e.hp>0)betaeube(e,.45);else letzter(e)}}
// Wer ruhig zielt, schaut zum Gegner und hält die Waffe auf ihn
const zielt=()=>ZIEL.e&&ZIEL.q>.12&&!P.mov&&!NLAD&&P.roll<=0&&!UI.p&&!build;
const magText=w=>{const n=cnt(w.am);return magK(w)?magDa(w)+'/'+n:n};
function nalKnopf(){const b=$('nal'),w=weapon(),k=w&&w.k==='gun'?magK(w):0,da=k&&!dead&&!build&&!(faehrt()||S.raft&&sail())&&(EGO.on||NLAD||magDa(w)<k&&cnt(w.am)>magDa(w));if(b.hidden===!!da)b.hidden=!da;if(!da)return;const t=NLAD?'':magDa(w)+'',c=b.querySelector('b'),r=NLAD?NLAD.t/NLAD.T:0;if(c.textContent!==t)c.textContent=t;b.classList.toggle('an',!!NLAD);b.classList.toggle('voll',!NLAD&&magDa(w)>=k);b.classList.toggle('not',!NLAD&&magDa(w)<=k*.25);b.querySelector('circle').style.strokeDashoffset=107*(1-r)}
function nalTipp(){const w=weapon();if(!S||dead||NLAD||!w||w.k!=='gun'||!magK(w))return;if(cnt(w.am)<=magDa(w)&&magDa(w)<magK(w)){SND.fx('no');return say('Keine Munition mehr im Rucksack')}nachladen(w)}
$('nal').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();SND.start();nalTipp()});addEventListener('keydown',e=>{if(e.key.toLowerCase()==='r'&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName))nalTipp()});
function gefechtTakt(dt){nalKnopf();if(gfG!==S.gid){gfG=S.gid;KOM={n:0,t:-9};KRZ=LUPE=0;NLAD=null;ZIEL={e:null,q:0,t:0};letzS=-9;gfHieb=0}
  KRZ=Math.max(0,KRZ-dt);const w=weapon(),gun=w.k==='gun';
  if(NLAD){if(w.id!==NLAD.id||cnt(w.am)<=0)NLAD=null;else if((NLAD.t+=dt)>=NLAD.T){(P.mg=P.mg||{})[w.id]=Math.min(magK(w),cnt(w.am));NLAD=null;SND.fx('lade2');UI.dirty=1}}
  else if(gun&&magK(w)&&S.play-letzS>5&&magDa(w)<Math.min(magK(w),cnt(w.am))&&!E.some(e=>e.st==='chase'&&e.hp>0&&!e.m.prey&&hyp(e.x-P.x,e.y-P.y)<170))nachladen(w);
  if(gun&&!w.gr&&!dead){ZIEL.t-=dt;if(ZIEL.t<=0){ZIEL.t=.1;const e=nearestMob(w.rg,1);if(e!==ZIEL.e){ZIEL.e=e;ZIEL.q=0}}if(ZIEL.e&&ZIEL.e.hp<=0){ZIEL.e=null;ZIEL.q=0}
    const v=ZIEL.q;if(P.mov||NLAD||P.roll>0)ZIEL.q=Math.max(0,ZIEL.q-dt*2.5);else if(ZIEL.e)ZIEL.q=Math.min(1,ZIEL.q+dt*(ZIELN.on?1.7:1)/(w.spr&&w.spr<.04?.5:.7));
    if(ZIEL.e&&!ZIEL.e.m.prey&&!(S.gfT&2)&&S.st.kill>2){S.gfT=(S.gfT||0)|2;UI.toast('Ziele auf den Kopf: Das trifft doppelt so hart. Bleib kurz stehen, dann streut der Schuss kaum.')}if(v<1&&ZIEL.q>=1)SND.fx('ziel');if(zielt())face(ZIEL.e.x-P.x,ZIEL.e.y-P.y)}
  else{ZIEL.e=null;ZIEL.q=0}
  for(const d of DEAD)if(d.vx&&Math.abs(d.vx)+Math.abs(d.vy)>8&&(d.z||0)===S.fz){const x=d.x+d.vx*dt,y=d.y+d.vy*dt;if(boxHit(x,y,4)){d.vx=d.vy=0;continue}d.x=x;d.y=y;const k=Math.pow(.012,dt);d.vx*=k;d.vy*=k}}
// Wer oft getroffen wird, bekommt einmal den Tipp zum Ausweichen
function gefechtWeh(){if(S.gfT&1)return;if(++gfHieb<3)return;S.gfT=(S.gfT||0)|1;UI.toast('Tipp: Roll kurz vor dem Schlag weg, wenn das rote Zeichen erscheint')}
// ---------- Bilder ----------
function malGefecht(X,ox,oy,t){
  if(KRZ>0&&!dead){X.strokeStyle='#ffcf5a';X.globalAlpha=Math.min(1,KRZ)*(.55+.35*Math.sin(t*14));X.lineWidth=1.5;X.beginPath();X.ellipse(P.x-ox,P.y-oy+3,11,5,0,0,TAU);X.stroke();X.globalAlpha=1}
  const e=ZIEL.e;if(e&&(e.z||0)===S.fz&&!dead&&!NLAD&&(ZIEL.q>.02||P.shot&&S.play-letzS<2)){const q=ZIEL.q,g=q>=1,r=Math.round(lerp(17,9,q)+(e.m.r>7?5:0)),x=Math.round(e.x-ox),y=Math.round(e.y-oy-12-(e.m.r>7?6:0)),l=4;for(let p=0;p<2;p++){X.fillStyle=p?(g?'#ffcf5a':'#f4efe2'):'#15141a';const o=p?0:1;for(const a of[-1,1])for(const b of[-1,1]){const X0=x+a*r,Y0=y+b*r;X.fillRect((a<0?X0:X0-l+1)-o,Y0-o,l+2*o,1+2*o);X.fillRect(X0-o,(b<0?Y0:Y0-l+1)-o,1+2*o,l+2*o)}}if(g){X.fillStyle='#ffcf5a';X.fillRect(x,y,1,1)}}
  if(NLAD&&!dead){const x=Math.round(P.x-ox),y=Math.round(P.y-oy-44),q=NLAD.t/NLAD.T;X.fillStyle='#15141a';X.fillRect(x-12,y,24,5);X.fillStyle='#5d6570';X.fillRect(x-11,y+1,22,3);X.fillStyle='#ffcf5a';X.fillRect(x-11,y+1,Math.round(22*q),3)}}
