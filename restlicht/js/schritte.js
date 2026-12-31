// Restlicht: Die Zielzeile sagt immer den nächsten kleinen Schritt und was dafür noch fehlt. Keine Pfeile in der Welt, nur Text.
'use strict';
const SRT={
 // Was fehlt von einer Kostenliste? [['Holz',34,68],…]
 fehlt(c){return Object.entries(c).filter(([k,n])=>cnt(k)<n).map(([k,n])=>[I[k].n,cnt(k),n])},
 satz(c){const f=this.fehlt(c);return f.length?'Sammle '+f.map(([n,h,z])=>n+' '+h+'/'+z).join(', '):''},
 huette(){const w=Math.min(6,['wall1','wall2','wall3','wall4'].reduce((a,k)=>a+B(k),0)),t=['door','btuer','stuer'].reduce((a,k)=>a+B(k),0);
  const W=O[OID.wall1].bd,D=O[OID.door].bd,c={};if(w<6)for(const k in W)c[k]=W[k]*(6-w);if(!t)for(const k in D)c[k]=(c[k]||0)+D[k];
  // Erst das ganze Holz, dann in einem Zug bauen. Wer schon angefangen hat, baut mit dem, was da ist, weiter
  if(w<6){const s=this.satz(c);if(s&&!(w&&can(W)))return'Schritt 1 von 3: '+s+'. Gefällte Bäume geben am meisten';return'Schritt 2 von 3: Setz im Baumenü noch '+(6-w)+(w===5?' Wand':' Wände')+' um dich herum'}
  if(!t)return'Schritt 3 von 3: '+(can(D)?'Setz eine Holztür in die Lücke':this.satz(D));return''},
 // Alles da: herstellen, aber manches geht nur an der Werkbank oder am Feuer. Dann steht hier, wohin man gehen muss
 werk(k){const s=(REC.find(r=>r.o===k)||{}).s||0;if(station(s))return'Du hast alles. Tippe auf „Herstellen“';return'Du hast alles. '+(s===2?'Stell dich ans Feuer':'Geh zu deiner Werkbank'+(s===3?' Stufe 2':s===4?' Stufe 3':''))+', nur dort lässt es sich herstellen'},
 // Bauziele: erst der Bauplan, dann der Rohstoff, dann das Setzen
 BAU:{'Baue einen Ofen':'ofen','Baue die Werkbank Stufe 2':'bench2','Baue einen Geschützturm':'turret'},
 // Bauplan noch nicht gelernt: günstigster Weg dorthin im Techtree
 plan(k){const n=TECH.find(n=>n.k===k);if(!n||techDa(n))return'';let m=n,v;while((v=techVor(m))&&!techDa(v))m=v;const p=techPreis(m),h=cnt('schrott');return'Erforsche zuerst „'+techName(m)+'“ im Techtree'+(h<p?': Schrott '+h+'/'+p:', du hast genug Schrott')},
 weiter(t){for(const a in this.BAU)if(t.startsWith(a)){const k=this.BAU[a],r=this.plan(k);if(r)return r;const f=this.satz(O[OID[k]].bd);return f||'Du hast alles. Setz es im Baumenü'}
  if(t.startsWith('Erforsche etwas')){const f=TECH.filter(n=>!techDa(n)&&(!techVor(n)||techDa(techVor(n)))&&n.t===1);if(!f.length)return'';const p=Math.min(...f.map(n=>techPreis(n))),h=cnt('schrott');return h<p?'Sammle Schrott '+h+'/'+p+'. Forschen kannst du dann an der Werkbank':'Du hast genug Schrott. Öffne den Techtree an deiner Werkbank'}
  if(t.startsWith('Schmelze 10')){if(!cnt('erz')&&!cnt('metall'))return'Bau mit der Hacke Metallerz ab, meist auf braunem Boden';return''}
  return''},
 text(q){if(!S||S.wo||S.in)return'';if(q[0].startsWith('Baue eine Hütte'))return this.huette();
  // Schloss: Erst der Schrott, dann die Tür. Ohne Tür sagt die Hilfe unten, was sie kostet
  if(q[0].startsWith('Sichere eine Tür')&&['door','btuer','stuer'].some(k=>B(k))){const t=this.satz(SCHLOSS.key.bd);return t?t+'. Fässer an den Straßen geben Schrott':'Du hast alles. Stell dich an deine Tür und tippe auf „Schloss“'}
  // Liegt schon eine Rüstung im Rucksack, muss man sie nur noch anziehen
  if(q[0].startsWith('Trage eine R')){const e=P.inv.filter(e=>e&&I[e.i].k==='arm').sort((a,b)=>I[b.i].df-I[a.i].df)[0];if(e)return'Du hast: '+I[e.i].n+'. Tippe im Rucksack darauf und wähle „Anziehen“'}
  const w=this.weiter(q[0]);if(w)return w;
  const h=hilfe();if(!h||!h.t)return'';if(!h.ok)return this.satz(h.c);return h.t==='craft'?this.werk(h.k):'Du hast alles. Öffne das Baumenü'}};
{const a0=anZiel;anZiel=function(q){const r=a0(q);if(r!==q&&r[0]!==q[0])return r;const t=SRT.text(q);if(!t)return r;const n=r.slice();n[2]=t;return n}}
// Ereignisse kommen einzeln: Nach jedem bleibt Zeit, hinzugehen. Was noch warten muss, kommt später am selben Tag
const EVG={ruf:0,t:-999,g:null,pause:150,
 frei(){if(this.g!==S.gid||S.play<this.t){this.g=S.gid;this.t=-999}return S.play-this.t>=this.pause},
 war(){this.g=S.gid;this.t=S.play}};
{const a0=absturz;absturz=function(d){if(!EVG.frei()){S.abD=0;return}a0(d);if(S.ab)EVG.war()};
 const w0=abwurf;abwurf=function(...a){if(!EVG.ruf&&S.airD===dayNo()&&!EVG.frei()){S.airD=0;return}const v=S.air;w0.apply(this,a);if(S.air!==v)EVG.war()};
 const n0=notruf;notruf=function(...a){const v=S.not;if(!v&&!EVG.helf&&(dayNo()<3||!EVG.frei()))return;n0.apply(this,a);if(!v&&S.not)EVG.war()};
 const h0=horde;horde=function(d){if(!EVG.frei()){WE().hD=0;return}h0(d);if(WE().ho)EVG.war()}}
