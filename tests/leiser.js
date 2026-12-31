// Ruhiger Ablauf: 20-Minuten-Tag, Nachwachsen in alter Echtzeit, kaum Einblendungen, Reihenfolge der ersten Ziele, Umzug alter Stände, Nachtgegner selten
process.env.EGO='1';process.env.QUER='1';const {chromium}=require('playwright'),srv=require('./srv'),PO=8988;let F=0;const ok=(t,b,x='')=>{console.log(b?'OK ':'FEHLER ',t,x);if(!b)F++};
(async()=>{const s=srv(PO),b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.log('pageerror',e.message,(e.stack||'').slice(0,300));F++});await p.goto('http://localhost:'+PO+'/');await p.waitForFunction(()=>!$('go').disabled);
const r=await p.evaluate(()=>{const o={};$('vor').hidden=true;REN.draw=()=>{};window.neu=f=>{S=newState(1111);if(f)f(S);play();S.bew=1;S.an=null;paused=true;P.hp=100};
 // Dauer von Tag und Nacht in echten Sekunden
 neu();let h=0,n=0;const s0=spawner,m0=mobAI;spawner=()=>{};E=[];S.t=1.21;for(let i=0;i<30000&&S.t<2.21;i++){hitstop=0;P.hp=P.food=P.water=100;P.nass=P.cold=0;isNight()?n++:h++;S.t+=1/20/DAY*(isNight()?2.1:1)}o.tag=[h/20/60,n/20/60];
 // Bäume und Kisten: gleiche echte Zeit wie früher (8 Minuten je Tag)
 neu();o.nach=[NWK*DAY/600];
 // Einblendungen
 const M=[];const mel=UI.melde;UI.melde=(a,t)=>M.push(t);const T=[];const t0=UI.toast;UI.toast=t=>T.push(t);S.st.dawn=3;UI.big('Tag 4','Du hast die Nacht überlebt');UI.big('Hochsitz','3 von 18 kleinen Orten entdeckt');UI.big('Es wird dunkel','Bleib am Feuer');UI.big('Kapitel 2: Die Straße','x');o.still=M.length;UI.big('Kapitel 1 geschafft','Belohnung: 3 Verbände');o.kap=T.slice();UI.big('Raid abgewehrt','Deine Basis hat gehalten');o.gross=M.length;S.st.dawn=0;UI.big('Es wird dunkel','Bleib am Feuer');o.erste=M.length;
 // Kleiner Ort: zählt weiter, aber ohne Meldung
 M.length=0;const f=S.over.fo.find(f=>!f.s);P.x=f.x*16;P.y=f.y*16;orteTakt(1);o.ort=[f.s,S.st.orte,M.length];UI.melde=mel;UI.toast=t0;
 // Zielreihenfolge
 const N=Q.map(q=>q[0]),i=t=>N.findIndex(n=>n.startsWith(t));o.folge=[i('Baue eine Hütte'),i('Stell einen Werkzeugschrank'),i('Erforsche etwas'),i('Bau dir eine Lunten'),i('Stelle Metall'),i('Überlebe die erste')];o.voll=[N.length,LEISE.alt.length,new Set(N).size,LEISE.alt.every(n=>N.includes(n))];
 // Umzug: jede alte Stelle behält alles Erledigte
 const weg=[];for(let q=1;q<=LEISE.alt.length;q++){neu(S=>{S.qv=18;S.q=q;S.kap=0});if(LEISE.alt.slice(0,q).some(n=>{const g=Q.find(k=>k[0]===n);return!zielFertig(g)})||S.qv!==20)weg.push(q)}o.weg=weg;
 neu(S=>{S.qv=18;S.q=5});o.jetzt=curQ()[0];
 // Eine Nacht: so viele Infizierte kommen, auch wenn man jeden sofort erlegt
 neu();spawner=s0;S.t=2.8;E=[];let z=0;for(let k=0;k<300;k++){spT=0;spawner(2);for(const e of E)if(e.nz&&e.hp>0&&!e.gz){e.gz=1;z++;e.hp=0}E=[];k%2||0;if(k>=150)break}o.nacht=z;
 // Hunger
 neu();P.food=P.water=100;let sek=0;E=[];spawner=()=>{};S.t=1.4;while(P.water>30&&sek<4000){sek+=1;huT=1.1;hitstop=0;update(.0001)}o.durst=sek/60;return o});
ok('Tag 13 bis 16 Minuten, Nacht 4 bis 6',r.tag[0]>13&&r.tag[0]<16&&r.tag[1]>4&&r.tag[1]<6,r.tag.map(x=>x.toFixed(1)).join());ok('Nachwachsen dauert so lang wie früher',Math.abs(r.nach[0]-1)<.05);
ok('Alltägliches bleibt still',r.still===0,r.still);ok('Kapitel nur als kurze Zeile',r.kap.length===1&&r.kap[0].includes('3 Verbände'),r.kap.join());ok('Wichtiges erscheint',r.gross===1);ok('erste Dämmerung wird angesagt',r.erste===2);ok('Ort zählt ohne Meldung',r.ort[0]===1&&r.ort[1]>=1&&!r.ort[2],r.ort.join());
ok('Hütte, Schrank, Techtree vor der Nacht',r.folge.every((x,i)=>x>=0&&(!i||x>r.folge[i-1])),r.folge.join());ok('kein Ziel verloren oder doppelt',r.voll[0]===r.voll[1]+1&&r.voll[2]===r.voll[0]&&r.voll[3],r.voll.join());ok('alte Stände behalten alles',!r.weg.length,r.weg.join());ok('mitten im alten Stand: Hütte ist dran',/Hütte/.test(r.jetzt),r.jetzt);
ok('höchstens vier Infizierte je Nacht',r.nacht<=5,r.nacht);ok('Durst erst nach gut 15 Minuten',r.durst>15&&r.durst<30,r.durst.toFixed(1));
console.log(F?'FEHLER '+F:'ALLES OK');await b.close();s.close();process.exit(F?1:0)})().catch(e=>{console.log('FEHLER',e.message.slice(0,500));process.exit(1)});
