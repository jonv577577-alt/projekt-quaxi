// Restlicht: ein ruhigerer Ablauf. Lange Tage, kaum Einblendungen, und die erste Nacht hält niemanden auf.
'use strict';
const LEISE={still:/^(Tag \d|Kapitel \d+:|Polarlicht$|Ein weißer Hirsch$|Schmuggler|Ein Feuer an der Küste$|Weite Sicht$|Bienen)/,alt:Q.map(q=>q[0]),NACHT:'Überlebe die erste Nacht',NACH:'Erforsche etwas im Techtree'};
{const b0=UI.big;UI.big=function(a,b){if(LEISE.still.test(a))return;if(/kleinen Orten entdeckt$/.test(b||''))return;
  if(a==='Es wird dunkel'&&(S.st.dawn||0)>1)return;if(/^Kapitel \d+ geschafft/.test(a))return UI.toast('Geschafft! '+b.replace('Belohnung: ','Du bekommst '));return b0.call(this,a,b)};
 // Die erste Nacht zählt, sobald sie vorbei ist. Bis dahin gibt es sinnvollere Ziele: Dach, Tür, Schrank, Schrott
 const von=KAP.find(k=>k.q.some(q=>q[0]===LEISE.NACHT)),nach=KAP.find(k=>k.q.some(q=>q[0]===LEISE.NACH));
 if(von&&nach){const q=von.q.splice(von.q.findIndex(q=>q[0]===LEISE.NACHT),1)[0];nach.q.splice(nach.q.findIndex(q=>q[0]===LEISE.NACH)+1,0,q);for(const k of KAP)k.z=k.q.map(q=>q[0]);Q.splice(0,Q.length,...KAP.flatMap(k=>k.q))}
 // Stände der Fassung 18 zählen S.q noch in der alten Reihenfolge; Namen merken und neu einordnen
 const u0=zielUmzug;zielUmzug=function(){const v=S.qv||0,q0=S.q;u0();if(v>=19)return;if(v===18&&q0>0){S.zd=[...new Set([...(S.zd||[]),...LEISE.alt.slice(0,q0)])];S.q=0;while(S.q<Q.length){if(!S.zd.includes(Q[S.q][0])){const[a,b]=Q[S.q][1]();if(a<b)break}S.q++}}S.qv=19}}
