// Restlicht: Ziele entlang des Kreislaufs: sammeln, sichern, Straße abfahren, verwerten, erforschen, wieder raus. Gemütliches steht im letzten Kapitel und hält niemanden auf.
// Umzug alter Stände geht nach Namen (S.qv 16): Erledigtes bleibt erledigt.
'use strict';
const Q24=Q.slice();
{const wand=()=>['wall1','wall2','wall3','wall4'].reduce((a,k)=>a+B(k),0),tuer=()=>['door','btuer','stuer'].reduce((a,k)=>a+B(k),0);
 const nach=(t,...q)=>{const K=KAP.find(k=>k.q.some(q=>q[0].startsWith(t))),i=K.q.findIndex(q=>q[0].startsWith(t))+1;K.q.splice(i,0,...q);QALLE.push(...q)};
 nach('Überlebe die erste');
 // Aus der Nachbarschaft wird die Straße
 const N=KAP[1];N.n='Die Straße';N.t='An den Straßen liegt, was andere zurückgelassen haben. Hol es dir, bring es heim und schließ ab.';N.l=[['schrott',25],['kugel',15],['verband',2]];
 const H=[['Baue eine Hütte mit Tür',()=>[Math.min(6,wand())+Math.min(1,tuer()),7],'Fundament, drei Wände, ein Türrahmen mit Tür und ein Dach. Danach mit dem Hammer zu Holz ausbauen']],
  S1=[['Stell einen Werkzeugschrank auf',()=>[B('wschr'),1],'Er hält dein Haus instand. Ohne ihn darf hier jeder bauen']],
  F=[['Schlag 5 Fässer auf',()=>[S.st.fass||0,5],'Sie stehen an den Straßen. Darin stecken Schrott und Bauteile']],
  V=[['Mach 3 Bauteile am Verwerter zu Schrott',()=>[S.st.vwt||0,3],'Er steht an Tankstellen, Lagern und beim Handelsposten. Die Maschine ist laut','gas']],
  T1=[['Erforsche etwas im Techtree',()=>[Math.max(S.st.fors||0,Object.keys(S.bp||{}).length),1],'An der Werkbank, bezahlt wird mit Schrott']],
  A=[['Tausch mit einem anderen Überlebenden',()=>[S.st.mst||0,1],'Sprich einen an, der dich in Ruhe lässt. Wer schießt, bekommt Ärger mit der ganzen Gruppe']],
  R=[['Raide eine fremde Basis',()=>[S.st.fbraid||0,1],'Mit Sprengstoff durch die schwächste Wand. Rechne damit, dass sie sich rächen']];
 const TR1=['Öffne einen Technikraum',()=>[S.st.trm||0,1],'Betonhäuschen in den Städten. Du brauchst eine Werkskarte von Tankstelle oder Hof und eine Sicherung'],TR3=['Knack einen Sperrraum',()=>[S.st.trs||0,1],'In den Kasernen. Die rote Karte liegt in Technikräumen der Stufe 2'];
 const hol=t=>{for(const k of KAP){const i=k.q.findIndex(q=>q[0].startsWith(t));if(i>=0)return k.q.splice(i,1)[0]}return null};
 // Nebenbei: alles, was niemand für das Überleben braucht
 const neben=['Baue eine Treppe','Finde 2 Notizen','Entdecke 4 kleine','Mach dein Zuhause','Fang ein Huhn','Zähme ein Wildpferd','Baue 10 Kohle'].map(hol).filter(Boolean);
 const K1=t=>N.q.findIndex(q=>q[0].startsWith(t));const sch=hol('Sichere eine Tür');
 N.q.unshift(...H,sch,...S1,...F);N.q.splice(K1('Stelle Metallwerkzeug'),0,...V,...T1);N.q.push(...A,TR1);
 const J=KAP.find(k=>k.n==='Die große Jagd');J.q.push(TR3,...R);
 const Z3=KAP.find(k=>k.n==='Ein richtiges Zuhause');Z3.t='Aus vier Wänden wird ein Ort, der einem Angriff standhält.';const st=['Verstärke 6 Wände zu Stein',()=>[(()=>{let n=0;const z=S.over,C=z.mw&&MOD.karte(z);/* ein erstes Haus aus großen Teilen hat vier Wände: die reichen */Z3.gr=0;for(const k in z.mw||{})if(!z.mw[k].n)Z3.gr++;for(const k in z.mw||{})if(z.mw[k].s>1&&!z.mw[k].n)n++;for(const i of besL(z)){const o=O[z.o[i]];if(o&&o.wall&&!(C&&(C.m.has(i)||C.e.has(i)))&&!/^(wall1|gerw|rahmen)$/.test(o.id)&&!fbEig(i,z))n++}return Math.min(Z3.gr?4:6,n)})(),Z3.gr?4:6],'Holz brennt und bricht schnell. Halte den Hammer auf eine Wand'];Z3.q.unshift(st);
 QALLE.push(...H,...S1,...F,...V,...T1,...A,...R,st,TR1,TR3);
 KAP.push({n:'Nebenbei',t:'Muss niemand, macht aber Freude.',l:[['saat',6],['leder',8],['gold',4]],z:[],q:neben});
 for(const k of KAP)k.z=k.q.map(q=>q[0]);Q.splice(0,Q.length,...KAP.flatMap(k=>k.q))}
{const z0=zielUmzug;zielUmzug=function(){if((S.qv||0)>=16)return;if((S.qv||0)<15)z0();else if(S.q>6){const z=S.zd=[...new Set([...(S.zd||[]),...Q24.slice(0,S.q).map(q=>q[0])])];S.q=0;while(S.q<Q.length){if(!z.includes(Q[S.q][0])){const[a,b]=Q[S.q][1]();if(a<b)break}S.q++}}S.qv=16};
 const h0=hitObj;hitObj=function(i,o,...r){const z=Z,f=o.id==='barrel';h0.call(this,i,o,...r);if(f&&z===Z&&!Z.o[i]){S.st.fass=(S.st.fass||0)+1;quest()}};
 const f0=PRS.fertig;PRS.fertig=function(m){const t=!!I[m.e[0].i].teil;f0.call(this,m);if(t){S.st.vwt=(S.st.vwt||0)+1;quest()}};
 const t0=techLern;techLern=function(...a){const r=t0(...a);if(r){S.st.fors=(S.st.fors||0)+1;quest()}return r};
 HILF.push(['Baue eine Hütte',()=>({t:'build',k:HAUS.teil()})],['Stell einen Werkzeugschrank',()=>({t:'build',k:'wschr'})])}
