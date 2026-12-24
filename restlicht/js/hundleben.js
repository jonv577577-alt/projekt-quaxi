// Restlicht: Der Hund ist verwundbar. Er kann verletzt zu Boden gehen, verbunden werden oder sterben. Dazu das Halsband mit seinem Namen.
// S.hund += {vb Sekunden bis er verblutet, lx,ly,lz,lwo,lin Ort dabei, hb Halsband, nr der wievielte Hund}. S.hundT = Tag, ab dem wieder einer am Hof ist, S.hundZ = gestorbene Hunde.
'use strict';
const HDVB=90,HDWEG=3;
Object.assign(I,{halsband:{n:'Halsband',r:1,m:1,k:'mat',d:'Leg es deinem Hund im Rucksack an und gib ihm einen eigenen Namen.'}});
REC.push({o:'halsband',c:{leder:2,schrott:1},s:0});
const hundMatt=()=>{const h=S.hund;if(!h||h.wild)return false;const q=h.hp/hdMax();if(q<.25)h.matt=1;else if(q>.5)h.matt=0;return!!h.matt};
SND.jaul=function(v=1){this.tone(760,.16,{v:.13*v,to:1050,t:'triangle'});this.tone(980,.3,{v:.12*v,to:430,t:'triangle',w:.15})};
// Treffer: von = Gegner oder 'ich'
function hundWeh(d,von,kx=0,ky=0){const h=S.hund,D=DOG;if(!h||!D||d<=0)return;d=Math.max(1,Math.round(d*(h.we?.5:1)));
  if(h.vb>0)return von==='ich'||von==='knall'?hundTot(von):undefined;
  const matt=hundMatt();h.hp-=d;D.fl=.14;D.ruhe=0;SND.jaul(.8);blutSpritz(D,kx,ky,d);num(D.x,D.y-18,'-'+d,'#ff9a8a');UI.dirty=1;
  if(von==='ich')D.angst=5;
  if(h.hp>0){if(!matt&&hundMatt())say(hdName()+' ist verletzt und zieht sich zurück');return}
  if(h.wild)return hundTot(von);
  h.hp=0;h.vb=HDVB;h.lx=D.x;h.ly=D.y;h.lz=D.z;h.lwo=S.wo||0;h.lin=S.in?1:0;h.wa=null;D.angst=0;SND.fx('hurt');UI.big(hdName()+' ist schwer verletzt','Geh hin und verbinde ihn, sonst stirbt er');SAVE.now(S)}
// Am Boden: Er blutet, bis ihm jemand hilft
function hundLiegt(dt){const h=S.hund;h.vb-=dt;const da=h.lwo===(S.wo||0)&&h.lin===(S.in?1:0);
  if(!da)DOG=null;else{if(!DOG||DOG.h!==h)DOG={k:'hund',m:MOB.hund,h,wo:S.wo||0,in:S.in,x:h.lx,y:h.ly,z:h.lz,max:hdMax(),dir:2,an:0,fl:0,cd:0,wu:0,st:0,wt:0,sr:60,lieg:1};const D=DOG;D.x=h.lx;D.y=h.ly;D.z=h.lz;D.hp=0;D.mv=0;D.fl=Math.max(0,D.fl-dt);D.lieg=Math.min(1,(D.lieg||0)+dt*2.5);if((D.wt-=dt)<=0){D.wt=5+Math.random()*3;if(hyp(P.x-D.x,P.y-D.y)<260)SND.jaul(.45)}}
  if(h.vb<=0)hundTot()}
const hundHilfe=()=>{const h=S.hund;return h&&h.vb>0&&DOG&&DOG.z===S.fz&&hyp(DOG.x-P.x,DOG.y-P.y)<34?{t:'Verbinden',hv:1}:null};
function hundVerbinden(){const h=S.hund,m=['verband','medkit'].find(k=>cnt(k));if(!m){SND.fx('no');return say('Du brauchst einen Verband')}take(m,1);bewStart('buck',.55,{});h.vb=0;h.hp=Math.round(hdMax()*(m==='medkit'?.8:.35));h.matt=m==='medkit'?0:1;DOG.fr=1.4;DOG.st=0;DOG.ruhe=0;SND.fx('craft');SND.wuff(.6);xp(8);hdXp(5);say(hdName()+' steht wieder auf');UI.dirty=1;SAVE.now(S)}
function hundTot(von){const h=S.hund,D=DOG,n=h.wild?'Der Hund':hdName(),x=D?D.x:h.lx,y=D?D.y:h.ly,z=D?D.z:h.lz,da=!!D;
  if(da){DEAD.push({z,k:h.we?'hundw':'hund',d:D.dir||2,x,y,l:9,fo:4,vx:0,vy:0,band:h.hb?1:0});if(DEAD.length>24)DEAD.shift();burst(x,y-6,['#7c2a2a','#6b665c'],10,50);SND.jaul();const D0=DZ;DZ=z;try{if(h.we)drop('hweste',1,x,y);if(h.hb)drop('halsband',1,x,y);if(h.wild){drop('leder',1,x,y);drop('fleisch',1,x,y)}}finally{DZ=D0}}
  S.hund=null;DOG=null;S.hundT=S.t+HDWEG;S.hundZ=(S.hundZ||0)+1;UI.dirty=1;
  UI.big(n+' ist tot',von==='ich'?'Du hast ihn getötet':'In ein paar Tagen streunt am Hof wieder ein Hund');SAVE.now(S)}
// Vor dir weglaufen, wenn du ihn geschlagen hast
function hundAngst(dt){const D=DOG;if(!(D.angst>0))return false;D.angst-=dt;const dx=D.x-P.x,dy=D.y-P.y,d=hyp(dx,dy)||1;if(d<150){const v=112*dt,ox=D.x,oy=D.y;move(D,dx/d*v,dy/d*v,3,1);if(hyp(D.x-ox,D.y-oy)<v*.3)move(D,-dy/d*v,dx/d*v,3,1);D.mv=1;D.an+=v*.14;D.dir=dx>0?2:3;if(S.hund.wild){S.hund.x=D.x;S.hund.y=D.y}}return true}
// ---------- Woher Schaden kommt ----------
// Im Getümmel treffen deine Kugeln und Hiebe den Gegner, nicht den Hund daneben
const hundFrei=()=>!E.some(e=>e.hp>0&&e.z===DOG.z&&hyp(e.x-DOG.x,e.y-DOG.y)<60);
function hundSchuss(s){const h=S.hund;if(!h||s.luft||s.nur||s.hd||(s.z||0)!==DOG.z||hyp(DOG.x-s.x,DOG.y-5-s.y)>MOB.hund.r+5)return false;if(s.me){if(!hundFrei()||s.tn!=null&&!ZON.von(DOG,s))return false;s.hd=1;hundWeh(s.d,'ich',s.vx*.2,s.vy*.2);return!s.pi}if(h.vb>0||h.wild)return false;s.hd=1;hundWeh(s.d*.7,s);return true}
function hundKnall(x,y,r,d){if(DOG&&hyp(DOG.x-x,DOG.y-y)<r)hundWeh(d*.6,'knall',(DOG.x-x)*3,(DOG.y-y)*3)}
{const a0=act;act=function(){const vor=P.cd,r=a0();if(!DOG||!S.hund||vor>0||!(P.cd>0)||P.shot||dead||faehrt()||DOG.z!==S.fz)return r;const w=weapon(),mw=w.k==='gun'?FIST:w;if(!(mw.dmg>0))return r;const dx=DOG.x-P.x,dy=DOG.y-P.y,d=hyp(dx,dy);if(d>(mw.rg||16)+10||nearestMob((mw.rg||16)+16)||harvestTarget()>=0||!hundFrei())return r;const a=EGO.on?EGO.yaw:P.ang||0,q=Math.abs(((Math.atan2(dy,dx)-a+Math.PI*3)%TAU)-Math.PI);if(q<.45)hundWeh(mw.dmg,'ich',dx/(d||1)*60,dy/(d||1)*60);return r}}
// ---------- Halsband und Name ----------
function hundTaufe(){const h=S.hund;if(!h||h.wild)return;if(!h.hb&&!cnt('halsband'))return UI.toast('Dafür brauchst du ein Halsband');UI.close();
  return UI.dialog(h.hb?'Neuer Name':'Halsband anlegen',`<label class="nf">Wie soll dein Hund heißen?<input id="hn" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" value="${ESC(h.n||'')}" placeholder="${HDN[(h.nr||0)%HDN.length]}"></label>`,[['Speichern',()=>{hundNenne($('hn').value)}],['Abbrechen']])}
function hundNenne(v){const h=S.hund;if(!h||h.wild)return;const n=nSauber(v).replace(/\s+/g,' ').trim()||h.n||HDN[(h.nr||0)%HDN.length];if(!h.hb){if(!cnt('halsband'))return;take('halsband',1);h.hb=1;SND.fx('craft')}h.n=n;SND.wuff(.8);say('Er hört jetzt auf '+n);UI.dirty=1;SAVE.now(S)}
// Name über dem Hund, wenn er in der Nähe ist; am Boden mit der Zeit, die noch bleibt
{const o0=EGO.oben;EGO.oben=function(dt){o0.call(this,dt);const h=S.hund,D=DOG;if(!D||!h||h.wild||UI.p||dead||build||D.z!==S.fz)return;const d=hyp(D.x-P.x,D.y-P.y)/T,vb=h.vb>0;if(d>(vb?40:5)||!vb&&!h.hb)return;const p=this.punkt(D.x,D.y,D.z*EH+(vb?.7:.95));if(!p||p[0]<0||p[0]>innerWidth)return;const X=this.x2,t=vb?`${hdName()} ${Math.ceil(h.vb)} s`:hdName();X.save();X.globalAlpha=vb?1:clamp((5-d)/1.5,0,.9);X.font='17px "Kopf",sans-serif';X.textAlign='center';X.lineWidth=4;X.strokeStyle='#15141a';X.strokeText(t,p[0],p[1]);X.fillStyle=vb?'#ff7a6a':'#ffe9b8';X.fillText(t,p[0],p[1]);X.restore()}}
