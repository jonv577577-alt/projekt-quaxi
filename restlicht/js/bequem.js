// Restlicht: Komfort. Material aus nahen Kisten nutzen, Sortieren, Einsortieren, Filter, Halten zum Weiterbasteln.
'use strict';
const LAGERW=9,LAGERK={chest:1,regal:1};
// Alle eigenen Kisten im Umkreis, auch auf den anderen Stockwerken
function nahLager(){if(!S||S.in||!P)return[];const x=tx(P.x),y=tx(P.y),l=[];for(const z of[S.over,...(S.ups||[])])for(const k in z.box){const i=+k,o=O[z.o[i]];if(o&&LAGERK[o.id]&&Array.isArray(z.box[k])){const d=hyp(i%z.w-x,(i/z.w|0)-y);if(d<=LAGERW)l.push([d,z.box[k]])}}return l.sort((a,b)=>a[0]-b[0]).map(e=>e[1])}
const lagerN=k=>KEY(k)?0:nahLager().reduce((s,l)=>s+l.reduce((a,e)=>a+(e.i===k?e.q:0),0),0);
const hab=k=>cnt(k)+lagerN(k);
// Bezahlt wird erst aus dem Rucksack, der Rest aus den Kisten
function zahle(k,n){const a=Math.min(n,cnt(k));if(a)take(k,a);n-=a;if(n>0)for(const l of nahLager()){for(let i=l.length-1;i>=0&&n>0;i--){const e=l[i];if(e.i!==k)continue;const q=Math.min(n,e.q);e.q-=q;n-=q;if(!e.q)l.splice(i,1)}if(!n)break}}
const fehltT=c=>Object.keys(c).filter(k=>hab(k)<c[k]).map(k=>I[k].n).join(' und ');
// ---------- Ordnen ----------
const ORDN=['wep','gun','tool','wurf','rod','aufs','flasche','eat','arm','kl','bag','les','mat'];
function ordne(l){const m=new Map,zs=new Map;/* Gebrauchtes behält seinen Zustand */for(const e of l)if(e){if(e.zh!=null||e.zm!=null){const z=zs.get(e.i)||[];z.push(e);zs.set(e.i,z);if(!m.has(e.i))m.set(e.i,0)}else m.set(e.i,(m.get(e.i)||0)+e.q)}const r=[],w=i=>{const k=ORDN.indexOf(I[i].k);return k<0?99:k};for(const i of[...m.keys()].sort((a,b)=>w(a)-w(b)||(I[b].r||0)-(I[a].r||0)||I[a].n.localeCompare(I[b].n))){for(const z of zs.get(i)||[])r.push(z);let q=m.get(i);while(q>0){const n=Math.min(q,cap(i));r.push({i,q:n});q-=n}}return r}
function ordneRucksack(){const l=ordne(P.inv.slice(5));for(let i=5;i<P.inv.length;i++)P.inv[i]=l[i-5]||null}
function legRein(l,e){const m=cap(e.i);for(const o of l)if(o.i===e.i&&o.q<m){const a=Math.min(e.q,m-o.q);o.q+=a;e.q-=a;if(!e.q)return}while(e.q>0&&l.length<24){const a=Math.min(e.q,m);l.push({i:e.i,q:a,...ABN.paar(e)});e.q-=a}}
// Legt ab, wovon in einer nahen Kiste schon etwas liegt. Gürtel, passende Munition und Heilmittel bleiben beim Spieler.
function einsortieren(){const L=nahLager(),mun=new Set(P.inv.filter(e=>e&&I[e.i].k==='gun').map(e=>I[e.i].am));let n=0;for(let s=5;s<P.inv.length;s++){const e=P.inv[s];if(!e||KEY(e.i)||mun.has(e.i)||(I[e.i].k==='eat'&&I[e.i].h>0))continue;const v=e.q;for(const l of L)if(e.q&&l.some(o=>o.i===e.i))legRein(l,e);n+=v-e.q;if(!e.q)P.inv[s]=null}return n}
// ---------- Filter ----------
const CFI=[['','Bekannt'],['ja','Machbar'],['w','Waffen'],['k','Kleidung'],['e','Versorgung'],['m','Material'],['b','Aufstellen'],['all','Alle']],CFK={wep:'w',gun:'w',tool:'w',wurf:'w',aufs:'w',arm:'k',kl:'k',bag:'k',eat:'e',flasche:'e',rod:'e',auf:'b'};
const BFI=[['','Bekannt'],['ja','Machbar'],['b','Basis'],['h','Haus'],['o','Möbel'],['a','Abwehr'],['s','Strom'],['f','Floß'],['all','Alle']],BFG=['b','b','h','o','o','h','a','s','f'];
const filt={craft:'',build:''};
const chips=p=>`<div class="chips">${(p==='craft'?CFI:BFI).filter(([k])=>!k||k==='ja'||k==='all'||filt[p]===k||(p==='craft'?REC.filter(kenntR):BUILDS.filter(b=>b==='floor'||OID[b]).filter(kenntB)).length>17).map(([k,n])=>`<button data-a="fil:${k}" class="${filt[p]===k?'on':''}">${n}</button>`).join('')}</div>`;
const cGut=(r,nah)=>{const f=filt.craft;if(f==='all')return true;/* Möbel und Geräte haben ihre eigene Gruppe */if(r.auf&&f!=='b')return zielK('craft')===r.o;return kenntR(r)&&(!f||(f==='ja'?nah&&(gelernt(r)?can(r.c):hab('schrott')>=r.bp):(CFK[I[r.o].k]||'m')===f))};
const bGut=(k,g)=>{const f=filt.build;if(f==='all')return true;return kenntB(k)&&(!f||(f==='ja'?can((k==='floor'?FLOOR:O[OID[k]]).bd):BFG[g]===f))};
const lagerText=()=>nahLager().length?'<p class="dim lagt">Blau: liegt in deinen Kisten in der Nähe und wird von dort genommen.</p>':'';
const leerText=p=>filt[p]==='ja'?'<p class="dim">Dafür reicht dein Material gerade nicht. Tippe auf „Bekannt“, um zu sehen, was fehlt.</p>':'<p class="dim">Hier gibt es noch nichts.</p>';
function bequemTun(k,v){if(k==='fil')filt[UI.p]=v;
  if(k==='ord'){if(UI.p==='box'){const l=Z.box[UI.arg];l.splice(0,l.length,...ordne(l))}else{ordneRucksack();UI.sel=null}SND.fx('pick')}
  if(k==='eins'){const n=einsortieren();UI.sel=null;SND.fx(n?'pick':'no');UI.toast(n?n+' Teile in deine Kisten sortiert':'Nichts davon liegt schon in einer Kiste')}}
// ---------- Halten stellt immer weiter her ----------
function haltenBinden(){const s=$('sheet');let t=0,an=0,x=0,y=0;const aus=()=>{clearTimeout(t);clearInterval(t);t=0};
  s.addEventListener('pointerdown',e=>{aus();an=0;const b=e.target.closest('[data-a^="craft:"]');if(!b)return;const a=b.dataset.a,r=REC[+a.slice(6)],id=e.pointerId;x=e.clientX;y=e.clientY;t=setTimeout(()=>{an=1;try{s.setPointerCapture(id)}catch{}t=setInterval(()=>{if(UI.p!=='craft'||!station(r.s)||!can(r.c)||!platzFuer(r)){aus();return}UI.act(a)},190)},430)});
  s.addEventListener('pointermove',e=>{if(!an&&hyp(e.clientX-x,e.clientY-y)>10)aus()});
  for(const k of['pointerup','pointercancel'])s.addEventListener(k,aus);
  s.addEventListener('click',e=>{if(an){an=0;e.stopImmediatePropagation();e.preventDefault()}},true)}
const platzFuer=r=>KEY(r.o)||P.inv.some(e=>!e||(e.i===r.o&&e.q+(r.q||1)<=cap(r.o)));
