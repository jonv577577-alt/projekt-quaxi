// Restlicht: Spannungsbogen nach der ersten Viertelstunde. Erst bewaffnen, dann um Beute kämpfen, danach ausbauen und handeln.
// Alte Stände ziehen nach Namen um (S.qv 18): Erledigtes bleibt erledigt, S.st.wach zählt selbst besiegte Bewaffnete.
'use strict';
const BOGZ={alt:Q.map(q=>q[0]),
 waffe:()=>P.inv.some(e=>e&&I[e.i].k==='gun'&&e.i!=='bogen')||['pistole','mp','karab','gewehr'].some(k=>S.st.made[k])?1:0,
 // Nächster Ort mit Wachen, verstrahlte nur im Schutzanzug
 wachen(){if(S.in||S.wo)return null;let b=null,bd=1e9;for(const q of S.over.poi){if(!q.n||ortSoll(q)<1||q.k==='kraft'&&!STRL.dicht())continue;const r=ortRest(q);if(r<1)continue;const d=hyp(q.x*T-P.x,q.y*T-P.y);if(d<bd){bd=d;b=q}}return b},
 // Der Hubschrauber bringt die Kiste an jedem ungeraden Tag ab dem dritten
 kiste(){if(S.zk){const o=ZKI.ort();return S.zk.s===1?'Das Schloss läuft. Bleib in Deckung, der Lärm lockt andere an':'Sie liegt '+WEGE.wo(o.x,o.y)}
  return''}};
{const Z1=['Besorg dir eine Schusswaffe',()=>[BOGZ.waffe(),1],'Bau eine an der Werkbank oder nimm sie jemandem ab'],
  Z2=['Besiege einen Bewaffneten an einem bewachten Ort',()=>[Math.min(1,S.st.wach||0),1],'Geh in Deckung und schieß erst, wenn du nah genug bist','gas'];
 const S2=KAP.find(k=>k.n==='Die Straße'),S3=KAP.find(k=>k.n==='Ein richtiges Zuhause'),hol=t=>{for(const k of KAP){const i=k.q.findIndex(q=>q[0].startsWith(t));if(i>=0)return k.q.splice(i,1)[0]}return null};
 const spaeter=['Finde den Handelsposten','Kauf oder verkauf','Tausch mit einem','Öffne einen Technikraum'].map(hol).filter(Boolean),kiste=hol('Knack eine gesicherte');
 ZNEU['Besiege 3 Bewaffnete an einem bewachten Ort']=Z2[0];
 S2.q.splice(S2.q.findIndex(q=>q[0].startsWith('Trage eine Rüstung')),0,Z1);S2.q.push(Z2);if(kiste)S2.q.push(kiste);
 S2.t='An den Straßen liegt, was andere zurückgelassen haben. Hol es dir, schließ ab und bewaffne dich.';
 S3.q.splice(1,0,...spaeter);QALLE.push(Z1,Z2);
 for(const k of KAP)k.z=k.q.map(q=>q[0]);Q.splice(0,Q.length,...KAP.flatMap(k=>k.q));
 HILF.push(['Besorg dir eine',()=>({t:'craft',k:'pistole'})]);
 const w0=SRT.weiter;SRT.weiter=function(t){if(t.startsWith('Besorg dir eine')){const p=this.plan('pistole');if(p)return p}if(t.startsWith('Besiege einen Bew')||t.startsWith('Räume einen bew')){const q=BOGZ.wachen();if(q)return'Nächster bewachter Ort: '+q.n+', '+WEGE.wo(q.x*T+8,q.y*T+8)+'. Schieß aus der Deckung, einen nach dem anderen'}if(t.startsWith('Knack eine')){const k=BOGZ.kiste();if(k)return k}return w0.call(this,t)};
 const u0=zielUmzug;zielUmzug=function(){const v=S.qv||0,q0=S.q;u0();if(v>=18)return;const q=S.q;
  // Bis hierher zählt S.q in der alten Reihenfolge. Ganz frühe Stände (höchstens 6 Ziele) hat noch kein Umzug nach Namen gemerkt
  if((v>=16||q0<=6)&&q>0)S.zd=[...new Set([...(S.zd||[]),...BOGZ.alt.slice(0,q)])];
  if(q>0){S.q=0;while(S.q<Q.length){if(!(S.zd||[]).includes(Q[S.q][0])){const[a,b]=Q[S.q][1]();if(a<b)break}S.q++}}S.qv=18};
 // Nur eigene Siege zählen, keine der anderen Überlebenden
 const h0=hurtMob;hurtMob=function(e,...r){const v=e.hp;h0.call(this,e,...r);if(v>0&&e.hp<=0&&!MS.bot&&(e.k==='pluend'||e.k==='schuetze')){S.st.wach=(S.st.wach||0)+1;quest()}}}
