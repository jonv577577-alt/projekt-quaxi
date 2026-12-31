// Restlicht: ruhiges Bild. Dauerhaft steht nur da, was man jeden Augenblick braucht; alles andere kommt, wenn es wichtig wird, und geht wieder.
// Wer lieber alles sieht, stellt im Menü auf „Anzeige: alles“. Gilt auf diesem Gerät für alle Welten.
'use strict';
const RUHI={an:1,ka:1,q:'',qT:0,uT:6,uh:-1,lT:0,li:0,yaw:0,kT:4,f:0,w:0,fT:0,wT:0,p:null,
 rand(){const e=$('tl').getBoundingClientRect();this.li=Math.max(0,e.left-10)},
 setz(an){this.an=an?1:0;try{localStorage.setItem(LK+'anzeige',this.an?'ruhig':'alles')}catch(e){}this.zeig()},
 zeig(){const c=document.body.classList;c.toggle('ruhig',!!this.an)},
 takt(dt){if(!S||!P)return;const c=document.body.classList;if(!this.an){this.ka=1;return}
  // Aufgabe: Erklärung nur, solange sie neu ist; bei den ersten beiden Zielen bleibt sie stehen
  const t=$('ql').firstElementChild&&$('ql').firstElementChild.firstChild?$('ql').firstElementChild.firstChild.textContent:'';if(t!==this.q){this.q=t;this.qT=10}else if(!UI.p)this.qT-=dt;c.toggle('r-q',this.qT>0||S.q<2);
  // Uhr: kurz bei Dämmerung, Nacht und Morgen und nach jedem Fenster; Karte und Rucksack zeigen sie immer
  const h=Math.floor(frac()*24),k=h>=6&&h<18?0:h<20&&h>=18?1:2;if(!this.li||k!==this.uh)this.rand();if(k!==this.uh){this.uh=k;this.uT=7}if(this.p&&!UI.p)this.uT=Math.max(this.uT,4);this.uT-=dt;c.toggle('r-u',this.uT>0||!!S.tp);
  // Hunger und Durst: erst, wenn sie zählen, und kurz nach dem Essen oder Trinken
  if(P.food>this.f+1)this.fT=5;if(P.water>this.w+1)this.wT=5;this.f=P.food;this.w=P.water;this.fT-=dt;this.wT-=dt;const n=this.p&&!UI.p;if(n)this.fT=this.wT=4;c.toggle('r-f',P.food<50||this.fT>0);c.toggle('r-w',P.water<50||this.wT>0);c.toggle('r-s',P.stam<97);
  // Rolle: nur in Bewegung oder im Netz
  if(Math.hypot(IN.x||0,IN.y||0)>.3||P.netzt)this.lT=1.4;else this.lT-=dt;c.toggle('r-l',this.lT>0);
  // Kompass: beim Umsehen, sonst blass; mit Wegpunkt immer
  const d=Math.abs(((EGO.yaw-this.yaw+Math.PI*3)%TAU)-Math.PI);this.yaw=EGO.yaw;if(d>.012)this.kT=2.2;else this.kT-=dt;const z=this.kT>0?.85:.28;this.ka+=(z-this.ka)*Math.min(1,dt*5);this.p=UI.p}};
try{RUHI.an=localStorage.getItem(LK+'anzeige')==='alles'?0:1}catch(e){}RUHI.zeig();
{const h0=UI.hud;let t=0;UI.hud=function(...a){const r=h0.apply(this,a),n=performance.now(),dt=t?Math.min(.1,(n-t)/1e3):0;t=n;RUHI.takt(dt);return r};
 // Uhrzeit in den Fenstern, in denen man in Ruhe nachsieht
 const r0=UI.render;UI.render=function(...a){const r=r0.apply(this,a),s=$('sheet');if(this.p==='map'&&!Z.lvl&&!Z.tf&&!Z.hoe&&!s.querySelector('.uhr')){const h=s.querySelector('nav h2');if(h)h.insertAdjacentHTML('beforeend',` <small class="uhr">${$('clk').textContent}</small>`)}
  const m=this.p==='menu'&&EGO.on&&s.querySelector('[data-a="knoepfe"]');if(m&&!s.querySelector('[data-a="blickfrei"]'))m.insertAdjacentHTML('afterend',`<button data-a="blickfrei">Anzeige: ${RUHI.an?'ruhig':'alles'}</button>`);return r};
 const a0=UI.act;UI.act=function(a,...r){if(a==='blickfrei'){RUHI.setz(!RUHI.an);SND.fx('ui');this.render();return}return a0.call(this,a,...r)}}
