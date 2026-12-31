// Restlicht: Herstellen braucht Zeit. Aufträge laufen der Reihe nach weiter, während man unterwegs ist. An besseren Werkbänken geht es schneller.
// S.wq=[{o Gegenstand, n Menge je Stück, c Kosten je Stück, k Stückzahl, t Sekunden bis fertig, d Dauer}]
'use strict';
const WERK={MAX:8,
 // Sekunden je Stück: nach Art und Aufwand
 DAUER:{fackel:2,verband:3,keule:3,axt:4,hacke:4,speer:4,schiene:3,pfeil:3,kugel:4,pulver:3,sprmun:6,c4:18,spreng:10,rakete:12,sprengm:6,granate:6,molo:4,krach:3,seil:2,brennst:2,medkit:8,karab:22,gewehr:24,mp:20,donner:16,werfer:24,raketw:26,pistole:9,bogen:7},
 dauer(r){const e=I[r.o];return this.DAUER[r.o]||(r.s===2?4:{gun:18,arm:10,kl:7,tool:7,wep:7,aufs:10,eat:4,wurf:6}[e.k]||4)},
 // Eine Werkbank über der nötigen Stufe halbiert die Zeit, zwei Stufen darüber vierteln sie
 tempo(r){const st=k=>k===1?1:k===3?2:k===4?3:0,a=st(r.s);if(r.s===2)return 1;let b=0;for(const k of[1,3,4])if(station(k))b=Math.max(b,st(k));return b-a>=2?4:b-a===1&&b>0?(a?2:1.5):1},
 l:()=>S.wq||(S.wq=[]),
 los(r){if(!gelernt(r)||!station(r.s)||!can(r.c)){SND.fx('no');return 0}const l=this.l(),e=l[l.length-1],d=this.dauer(r)/this.tempo(r);if(e&&e.o===r.o&&e.k<20)e.k++;else{if(l.length>=this.MAX){SND.fx('no');return -1}l.push({o:r.o,n:r.q||1,c:{...r.c},k:1,t:d,d})}pay(r.c);SND.fx('ui');UI.dirty=1;SAVE.now(S);return 1},
 fertig(e){add(e.o,e.n);S.st.made[e.o]=(S.st.made[e.o]||0)+1;SND.fx('craft');quest();UI.dirty=1;SAVE.now(S);if(UI.p==='craft'||UI.p==='bag')UI.render()},
 weg(n){const e=this.l()[n];if(!e)return;for(let q=0;q<e.k;q++)for(const i in e.c)add(i,e.c[i],1);S.wq.splice(n,1);SND.fx('pick');UI.dirty=1;SAVE.now(S)},
 alles(){while(S.wq&&S.wq.length)this.weg(0)},
 takt(dt){const l=S.wq;if(!l||!l.length||dead||P.bod)return;const e=l[0];if((e.t-=dt)<=0){e.k--;if(e.k>0)e.t=e.d;else l.shift();this.fertig(e)}},
 rest(){let s=0;for(const e of S.wq||[])s+=e.t+(e.k-1)*e.d;return Math.ceil(s)},
 html(){const l=S.wq||[];return l.length?`<div class="wq"><b>In Arbeit</b>${l.map((e,n)=>`<button class="slot" data-a="wq:${n}" aria-label="${I[e.o].n} abbrechen">${pic(e.o,'l')}<i>${e.k*e.n>1?e.k*e.n:''}</i><u></u><em>${Math.ceil(e.t+(e.k-1)*e.d)} s</em></button>`).join('')}<small>Antippen bricht ab und gibt alles zurück</small></div>`:''},
 bild(){const k=$('wqs'),l=S&&S.wq||[],an=l.length>0&&!dead&&!UI.p;if(k.hidden===an)k.hidden=!an;const e=l[0];if(!e)return;
  if(an){const x=e.o+l.length+e.k;if(x!==this.x){this.x=x;$('wqi').innerHTML=pic(e.o,'s')}const r=this.rest()+' s'+(l.length>1?' · noch '+(l.length-1):'');if(r!==this.r){this.r=r;$('wqt').textContent=r}$('wqu').style.transform=`scaleX(${clamp(1-e.t/e.d,0,1).toFixed(3)})`}
  else if(UI.p==='craft'){const b=document.querySelector('.wq .slot');if(b){b.querySelector('u').style.transform=`scaleX(${clamp(1-e.t/e.d,0,1).toFixed(3)})`;document.querySelectorAll('.wq .slot em').forEach((m,n)=>{const q=l[n];if(q){const t=Math.ceil(q.t+(q.k-1)*q.d)+' s';if(m.textContent!==t)m.textContent=t}})}}}};
{const a0=UI.act;UI.act=function(a){if(!a.startsWith('wq:'))return a0.call(this,a);WERK.weg(+a.slice(3));this.render()};
 }
{const d=document.createElement('div');d.id='wqs';d.hidden=true;d.innerHTML='<span id="wqi"></span><div><b id="wqt"></b><i><u id="wqu"></u></i></div>';$('hud').append(d);d.addEventListener('click',()=>{if(!paused&&!dead)UI.open('craft')});
 const u0=update;update=function(dt){u0(dt);if(S&&P&&P===S.p)WERK.takt(dt)};
 // Wer stirbt, verliert die Aufträge, aber nicht das Material: Es liegt bei den anderen Sachen
 const t0=die;die=function(w){if(S.wq&&S.wq.length&&!(typeof BOD==='object'&&BOD.darf(w)))WERK.alles();return t0(w)};
 const e0=EGO.oben;EGO.oben=function(dt){e0.call(this,dt);WERK.bild()}}
