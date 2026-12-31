// Restlicht: Kapitel. Ordnet die Ziele so, dass eins zum nächsten führt, und belohnt jedes geschaffte Kapitel.
// S.kap = Zahl der belohnten Kapitel
'use strict';
const Q21=Q.slice();
Q.splice(Q.findIndex(q=>q[0].startsWith('Zerstöre den Spähpanzer'))+1,0,['Raube eine Festung aus',()=>[S.st.fest||0,1],'Ab Tag 5 bauen Plünderer eine. Knack das Tor oder nimm Sprengsätze mit','fest']);
const Q23N='Zähme ein Wildpferd';
Q.splice(Q.findIndex(q=>q[0].startsWith('Fang ein Huhn'))+1,0,[Q23N,()=>[S.st.zahm||0,1],'Schleich dich an und füttere es dreimal mit Beeren, Mais oder Weizen','herde']);
const QALLE=Q.slice(),Q23=[];
const Q22=[];
const KAP=[
 {n:'Ankommen',t:'Dein Boot ist gesunken, mitten im Wald bist du zu dir gekommen. Erst einmal die Nacht überstehen.',l:[['verband',3],['dose',2],['wasser',2]],z:['Sammle 8 Holz','Stelle eine Steinaxt','Baue ein Lagerfeuer','Baue eine Werkbank','Baue Schlafsack','Überlebe die erste']},
 {n:'Die Nachbarschaft',t:'Du bist nicht der Erste hier. Sieh nach, was die anderen zurückgelassen haben.',l:[['schrott',25],['kugel',15],['stoff',6]],z:['Durchsuche 3','Finde 2 Notizen','Stelle Metallwerkzeug','Sichere eine Tür','Trage eine Rüstung','Finde den Handelsposten','Kauf oder verkauf','Entdecke 4 kleine']},
 {n:'Ein richtiges Zuhause',t:'Aus vier Wänden wird ein Ort, an den man zurückkommen will.',l:[['metall',10],['leder',5],['saat',4]],z:['Baue eine Treppe','Mach dein Zuhause','Fang ein Huhn','Zähme ein Wildpferd','Rette einen','Erledige einen Auftrag','Baue einen Ofen','Trag etwas an Kopf']},
 {n:'Unter der Erde',t:'In der Mine liegt Kohle, im Bunker der Funkkern. Beides wird bewacht.',l:[['medkit',2],['teile',3],['kugel',20]],z:['Betritt die alte Mine','Baue 10 Kohle','Schmelze 10 Metall','Finde den Bunker','Besiege den Wärter','Repariere den Funkmast']},
 {n:'Metall und Motoren',t:'Mit Metall wird aus Überleben ein Vorsprung.',l:[['granate',4],['benzin',2],['pulver',8]],z:['Baue die Werkbank Stufe 2','Bau einen Aufsatz','Baue einen Geschützturm','Öffne die Apotheke','Repariere den Geländewagen','Grab einen Schatz','Plündere einen Abwurf','Plündere eine Absturz']},
 {n:'Die große Jagd',t:'Jetzt drehst du den Spieß um.',l:[['adren',2],['kugel',40],['titan',4]],z:['Bring Strom','Besiege die alte Bärin','Zerstöre den Spähpanzer','Raube eine Festung','Stelle einen Schutzanzug','Finde das Kraftwerk','Sprenge den Stahltresor','Baue ein Spulengeschütz','Baue 6 Stahlwände','Wehre einen Überfall']},
 {n:'Hinaus aufs Meer',t:'Am Horizont sind andere Inseln zu sehen.',l:[['stoff',15],['metall',15],['jod',3]],z:['Baue ein Floß','Segle aufs','Erreiche die Palmeninsel','Durchsuche das Schiffswrack','Vergrößere dein Floß']},
 {n:'Eis und Feuer',t:'Kühlmittel und Brennerdüse fehlen noch, dann kann der Leuchtturm brennen.',l:[['titan',8],['medkit',3],['gold',6]],z:['Erreiche das Frostkap','Stelle einen Pelzmantel','Hole das Kühlmittel','Stelle eine Titanhacke','Erreiche das Aschehorn','Besiege den Brandmeister','Entzünde den Leuchtturm']},
 {n:'Herr der Insel',t:'Wer hier noch steht, holt sich, was alle wollen.',l:[['karab',1],['granate',5],['gold',10]],z:['Überlebe zehn Tage','Knack eine gesicherte Kiste']}];
{const l=[];for(const k of KAP)k.q=k.z.map(a=>{const q=QALLE.find(q=>q[0].startsWith(a));if(q)l.push(q);return q}).filter(Boolean);for(const q of QALLE)if(!l.includes(q)){l.push(q);KAP[KAP.length-1].q.push(q)}Q22.push(...l.filter(q=>Q21.includes(q)));Q23.push(...l.filter(q=>q[0]!==Q23N));Q.splice(0,Q.length,...l)}
// Neue Kapitel nur hinten anhängen: Dann bleibt jede gespeicherte Zielnummer gültig.
{const q=[['Finde den alten Kutter',()=>[S.sch&&S.sch.g?1:0,1],'Er liegt am Strand. Die Karte zeigt ihn','kutter'],
  ['Flicke den Rumpf der „Heimkehr“',()=>[Math.min(1,schN()),1],'Bring Holz, Metall und Stoff nach und nach zum Kutter','kutter'],
  ['Bring den Kutter auf Stufe 3',()=>[Math.min(3,schN()),3],'Maschine, dann Strom und Funk. Der Lärm lockt Plünderer an','kutter'],
  ['Mach die „Heimkehr“ seeklar',()=>[Math.min(6,schN()),6],'Segel, Proviant und drei Überlebende, die ein Bett bei dir haben','kutter'],
  ['Schick den Kutter auf Fahrt',()=>[Math.min(1,S.st.fahrt||0),1],'Er kommt nach ein paar Tagen mit Fracht zurück','kutter']];
 KAP.push({n:'Heimkehr',t:'Am Strand liegt seit Jahren ein Schiff. Mach es wieder flott.',l:[['hqm',12],['gold',12],['medkit',4]],z:q.map(e=>e[0]),q});Q.push(...q);QALLE.push(...q)}
const zielFertig=q=>(S.zd||[]).includes(q[0])||Q.indexOf(q)<S.q;
const kapFertig=k=>k.q.every(zielFertig);
const kapJetzt=()=>KAP.find(k=>!kapFertig(k));
function kapPruefen(){if(S.kap==null){S.kap=0;KAP.forEach((k,i)=>{if(kapFertig(k))S.kap=i+1});return}
  while(S.kap<KAP.length&&kapFertig(KAP[S.kap])){const k=KAP[S.kap++];for(const[i,n]of k.l)add(i,n);SND.fx('quest');UI.big('Kapitel '+S.kap+' geschafft','Belohnung: '+k.l.map(([i,n])=>mzahl(n,I[i].n)).join(', '));const w=KAP[S.kap];if(w)UI.big('Kapitel '+(S.kap+1)+': '+w.n,w.t);xp(30+S.kap*10);UI.dirty=1}}
function zielHTML(){const c=curQ(),k=kapJetzt(),nr=k?KAP.indexOf(k):KAP.length,kn=q=>{const[a,b]=q[1]();return`<button class="rec" data-a="ziel:${Q.indexOf(q)}"${q===c?' style="--r:#ff9a42"':''}><span><b>${q[0]}${b>1?' '+Math.min(a,b)+'/'+b:''}</b><small>${q===c?'Dein jetziges Ziel. ':''}${q[2]}</small></span></button>`};
  if(!k)return UI.head('Ziele')+'<p class="dim">Alle Kapitel geschafft! Jetzt gehört die Insel dir, solange du sie halten kannst.</p>'+(c?`<div class="kapi"><p>${c[0]}</p><p class="dim">${c[2]}</p></div>`:'');
  const da=k.q.filter(zielFertig).length,off=k.q.filter(q=>!zielFertig(q)),w=KAP.slice(nr+1).flatMap(k=>k.q).filter(q=>!zielFertig(q));if(c&&!off.includes(c)&&Q.includes(c)&&!w.slice(0,4).includes(c))w.unshift(c);
  return UI.head('Kapitel '+(nr+1)+': '+k.n)+`<div class="kapi"><p>${k.t}</p><div class="bar x"><u style="width:${da/k.q.length*100}%"></u></div><p class="dim">${da} von ${k.q.length} geschafft · Belohnung:</p><div class="cost">${k.l.map(([i,n])=>`<span>${pic(i,'s')}${n}</span>`).join('')}</div></div><div class="list">${off.map(kn).join('')}</div>`+(w.length?`<h3>Schon mal vormerken</h3><div class="list">${[...new Set(w)].slice(0,4).map(kn).join('')}</div>`:'')}
