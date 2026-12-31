// Restlicht: Rezepte und Bauteile erscheinen erst, wenn man ihre Stoffe kennt. S.fund sammelt Gefundenes schon lange, alte Stände sehen also sofort alles Bekannte.
// S.id = Zahl der bekannten Rezepte und Bauteile (für die Meldung „Neue Idee“)
'use strict';
const IDB={holz:1,stein:1,stoff:1};
const kenntS=c=>Object.keys(c).every(k=>IDB[k]||S.fund&&S.fund[k]||cnt(k)>0);
const zielK=t=>{const h=S.tp?null:hilfe();return h&&h.t===t?h.k:null};
const kenntR=r=>r.auf?kenntB(r.auf):!!S.tp||!(r.o==='seil'&&!(S.fund&&(S.fund.seil||S.fund.schrott)))&&kenntR0(r),kenntR0=r=>S.fund&&!!S.fund[r.o]||zielK('craft')===r.o||(r.bp&&!gelernt(r)?r.frei?kenntS(r.c):!!(station(3)||S.st.built.bench2||S.fund&&S.fund.teile):kenntS(r.c));
// Schönes und Seefahrt kommen erst nach dem ersten eigenen Bett oder der ersten Tür
let IDSP=null;
const spaetB=k=>{IDSP=IDSP||new Set(BGRUPPEN.filter(g=>['Möbel und Deko','Draußen','Floß und Meer'].includes(g[0])).flatMap(g=>g[1]).concat('palis','palist','paltor','stachb','luke','halbw','halbs'));return IDSP.has(k)&&!(S.st.built.bed||S.st.built.bed2||S.st.built.door)&&S.q<6};
const kenntB=k=>!!S.tp||S.st.built[k]>0||zielK('build')===k||!trNeu(k)&&!spaetB(k)&&kenntS((k==='floor'?FLOOR:O[OID[k]]).bd);
const ideenListe=()=>[...REC.filter(r=>!r.auf&&kenntR(r)).map(r=>I[r.o].n),...BUILDS.filter(k=>(k==='floor'||OID[k])&&!(EGO.on&&MAUFW.has(k))).filter(kenntB).map(k=>k==='floor'?FLOOR.n:O[OID[k]].n)];
function ideenRest(p){if(filt[p]==='all'||filt[p]==='ja')return'';const n=p==='craft'?REC.filter(r=>!r.auf&&!kenntR(r)).length:BUILDS.filter(k=>(k==='floor'||OID[k])&&!kenntB(k)).length;return n?`<p class="dim ide">Noch ${n} ${p==='craft'?'Rezepte':'Bauteile'} verborgen. Neue Stoffe bringen neue Ideen.</p>`:''}
let idT=0,idAlt=null;
function ideenTakt(dt){if((idT-=dt)>0||S.tp)return;idT=1.2;const l=ideenListe();if(!idAlt||idAlt.g!==S.gid||S.id==null){idAlt={g:S.gid,l:new Set(l)};S.id=l.length;return}
  const neu=[...new Set(l.filter(n=>!idAlt.l.has(n)))];if(!neu.length)return;idAlt.l=new Set(l);S.id=l.length;for(const p of['bcra','bbui'])$(p).classList.add('neu');SND.fx('pick');say(neu.length>2?`Neue Ideen: ${neu.slice(0,2).join(', ')} und ${neu.length-2} mehr`:`Neue Idee: ${neu.join(', ')}`)}
