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
function hilfeInit(){$('wwx').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();SND.start();waffeWechsel()});const b=$('heil');b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();SND.start();hilfeTun()});addEventListener('keydown',e=>{if(!S||paused||UI.p||e.repeat)return;if(e.key==='h')hilfeTun();if(e.key==='q')waffeWechsel()})}

// ---------- Waffe wechseln: ein Knopf am Angriff zeigt die nächste Waffe, ein Tipp nimmt sie ----------
let wwKey='';
const wwGut=e=>{const d=e&&I[e.i];return!!d&&(d.k==='wep'&&e.i!=='fackel'||d.k==='wurf'||d.k==='gun'&&cnt(d.am)>0)};
function waffenReihe(){const g=[];for(let s=0;s<P.inv.length;s++)if(wwGut(P.inv[s])&&!g.some(q=>P.inv[q].i===P.inv[s].i))g.push(s);const h=g.filter(s=>s<5);let r=h;
  if(h.length<2){const art=s=>I[P.inv[s].i].k,b=g.filter(s=>s>4&&!h.some(q=>art(q)===art(s))).sort((x,y)=>(I[P.inv[y].i].dmg||0)-(I[P.inv[x].i].dmg||0));r=[...h,...b.filter((s,n)=>b.findIndex(q=>art(q)===art(s))===n)]}
  if(!r.some(s=>I[P.inv[s].i].k==='wep')){let t=-1;for(let s=0;s<5;s++)if(P.inv[s]&&I[P.inv[s].i].k==='tool'&&(t<0||I[P.inv[s].i].dmg>I[P.inv[t].i].dmg))t=s;if(t>=0)r=[...r,t].sort((a,b)=>a-b)}return r}
function waffeNext(){if(!P||dead||UI.p||build||faehrt())return-1;const r=waffenReihe();if(!r.length)return-1;const k=r.indexOf(P.sel);return k<0?r[0]:r.length>1?r[(k+1)%r.length]:-1}
function waffeWechsel(){const s=waffeNext();if(s<0)return;const i=P.inv[s].i;useItem(s);P.cd=Math.max(P.cd,.12);SND.fx('ui');num(P.x,P.y-28,I[i].n,'#ffe9b8');wwKey='';UI.dirty=1}
// Magazin leer: sofort zur nächsten Schusswaffe, sonst zur Nahkampfwaffe
function waffeLeer(am){if(cnt(am)>0)return;const r=waffenReihe(),g=r.find(s=>I[P.inv[s].i].k==='gun')??r.find(s=>I[P.inv[s].i].k!=='wurf');num(P.x,P.y-28,am==='pfeil'?'Keine Pfeile!':am==='granate'?'Keine Granaten!':'Keine Kugeln!','#ff9a7a');SND.fx('no');if(g!=null&&g!==P.sel)useItem(g);wwKey='';UI.dirty=1}
function waffeKnopf(){const s=waffeNext(),e=P.inv[P.sel],wf=e&&I[e.i].k==='wurf',w=wf?null:weapon(),jetzt=wf?e.i:w.id&&I[w.id]?w.id:'',n=s<0?'':P.inv[s].i,k=jetzt+'|'+n;if(k===wwKey)return;wwKey=k;const b=$('wwx');b.hidden=!n;if(n){b.innerHTML=pic(n,'l');b.setAttribute('aria-label','Wechseln zu '+I[n].n)}const a=$('aw');a.hidden=!jetzt;$('act').classList.toggle('mw',!!jetzt);if(jetzt){const t=document.createElement('p');t.innerHTML=pic(jetzt);const n=t.firstChild;a.className=n.className;a.style.cssText=n.style.cssText}}

// Ruhigere Welt, also weniger Kugeln in den Kisten: jeder Schuss soll zählen. Festungen und Panzer bleiben, wie sie sind.
for(const k of['mil','lager','bunker','air','heli','fund','labor','waffk'])for(const e of LOOT[k][2])if(e[0]==='kugel'){e[1]=Math.ceil(e[1]*.45);e[2]=Math.ceil(e[2]*.5);e[3]*=.8}
