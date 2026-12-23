// Restlicht: Soforthilfe. Ein Knopf neben dem Angriff heilt, stillt Blutungen und hilft bei Hunger und Durst, auch im Laufen und Kämpfen.
'use strict';
let hiCd=0,hiKey='';
// Welches Mittel hilft jetzt am besten? Kleine Wunde: kleines Mittel. Lebensgefahr: das stärkste.
function hilfeWahl(){if(!P||dead||UI.p||build)return null;const l=P.inv.map((e,s)=>e&&I[e.i].k==='eat'?{s,e,d:I[e.i]}:null).filter(Boolean),fehlt=100-P.hp;
  const heil=l.filter(x=>x.d.h>0&&!x.d.f&&!x.d.w),krank=P.blut>0||P.krank>0||P.bein;
  if(P.hp<80||krank){let q=heil;if(krank){const b=heil.filter(x=>brauchtHilfe(x.d));if(b.length)q=b}q=q.filter(x=>P.hp<80||brauchtHilfe(x.d));if(q.length){q.sort((a,b)=>a.d.h-b.d.h);return{...(P.hp<35?q[q.length-1]:q.find(x=>x.d.h>=fehlt)||q[q.length-1]),a:'h',not:P.hp<35||P.blut>0}}}
  const gut=x=>!(x.d.h<0)&&!x.d.roh;
  for(const[k,v]of[['w',P.water],['f',P.food]])if(v<25){const q=l.filter(x=>x.d[k]>0&&gut(x)).sort((a,b)=>b.d[k]-a.d[k]);if(q.length)return{...(q.find(x=>x.d[k]<=100-v)||q[0]),a:k,not:v<8}}
  return null}
function hilfeTun(){if(performance.now()<hiCd)return;const w=hilfeWahl();if(!w)return;hiCd=performance.now()+700;const v=P.hp;useItem(w.s);if(w.a==='h'&&P.hp>v)num(P.x,P.y-26,'+'+Math.round(P.hp-v),'#8ff0a0');hiKey=''}
function hilfeKnopf(){const w=hilfeWahl(),k=w?w.e.i+cnt(w.e.i)+w.a+(w.not?1:0):'';if(k===hiKey)return;hiKey=k;const b=$('heil');b.hidden=!w;if(!w)return;b.className=w.a+(w.not?' not':'');b.innerHTML=`${pic(w.e.i,'l')}<b>${cnt(w.e.i)}</b>`;b.setAttribute('aria-label',(w.a==='h'?'Heilen: ':w.a==='w'?'Trinken: ':'Essen: ')+w.d.n)}
function hilfeInit(){const b=$('heil');b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();SND.start();hilfeTun()});addEventListener('keydown',e=>{if(e.key==='h'&&S&&!paused&&!UI.p)hilfeTun()})}
