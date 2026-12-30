// Restlicht: weniger Spektakel. Nur Lebenswichtiges füllt das Bild, alles andere steht klein unter dem Kompass. Plünderer als eigene Gruppe gibt es nicht mehr: Lager und Festungen entstehen nicht mehr neu, vorhandene bleiben stehen.
'use strict';
const PLG={an:0};
const GROSSM=/^(Blutmond|Der Koloss$|Überfall|Sie sind drin|Abgestürzt|Tank leer|Alarm|Dein Server|Werkzeugschrank zerstört|Basis |Raid |Sie sind mit Beute|Ein Hai|Jemand baut)/,GROSST=/^(Weiche|Weich|Halte|Bleib am Pult|Deine|.*Halte durch\.$)/;
{UI.big=function(a,b){const g=GROSSM.test(a)||GROSST.test(b||'')||/ ist (tot|schwer verletzt)$/.test(a);this.melde('big',`<b>${a}</b><span${g?'':' class="leism"'}>${b||''}</span>`)};
 const l0=lagerTakt;lagerTakt=function(dt){if(S.lag||PLG.an||!S.over.kf)return l0(dt)};
 const f0=festTakt;festTakt=function(dt){if(S.fst||PLG.an||!S.over.kf)return f0(dt)};
 // Schmuggler: seltener Fund, nicht jede Nacht
 const n0=nachtTakt;nachtTakt=function(dt){if(S.nl||PLG.an||!S.over.kf||nightNo()%3===0)return n0(dt)};
 // Das Ziel „Festung“ entfällt, seine Aufgabe am Funkmast zählt fremde Basen
 for(const q of GAUF)if(q[1]==='fest'){q[0]='Raide eine fremde Basis';q[1]='fbraid';q[3]='Mit Sprengstoff durch die schwächste Wand'}
 const ist=q=>q[0].startsWith('Raube eine Festung'),ix=Q.findIndex(ist);for(const k of KAP){k.q=k.q.filter(q=>!ist(q));k.z=k.q.map(q=>q[0])}if(ix>=0)Q.splice(ix,1);
 const z0=zielUmzug;zielUmzug=function(){const v=S.qv||0;if(S.zd)S.zd=S.zd.map(n=>ZNEU[n]||n);if(ZNEU[S.zw])S.zw=ZNEU[S.zw];z0();if(v===16&&ix>=0&&S.q>ix)S.q--;if(S.zw&&S.zw.startsWith&&S.zw.startsWith('Raube eine Festung'))delete S.zw;if(v<17)S.qv=17};
 // Friedliche Mitspieler stören den Schlaf nicht
 }
// Verwerter und Technikräume stehen schon beim ersten Bild, nicht erst eine Sekunde danach
{const p0=play;play=function(...a){const r=p0.apply(this,a);try{if(S&&P&&Z===S.over){const n=()=>Object.keys(S.vwo||{}).length+Object.keys(S.tr||{}).length;for(let k=0,v=-1;k<60&&v!==n();k++){v=n();PRS.stell();if(TRR.da())TRR.stell()}}}catch(e){reportError(e)}return r}}
