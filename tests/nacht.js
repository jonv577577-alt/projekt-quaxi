// Schmuggler in der Nacht, Nachtsichtgerät und Talente. RL=Fassung
const {chromium}=require('playwright'),srv=require('./srv'),PO=8965,OUT=process.env.OUT||'/tmp/';
(async()=>{const s=srv(PO),b=await chromium.launch();let err=0;
const auf=async(w,h)=>{const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2});p.on('pageerror',e=>{if(err++<3)console.log('BAD FEHLER',e.stack.slice(0,400))});await p.goto('http://localhost:'+PO+'/');await p.waitForFunction(()=>!$('go').disabled);await p.click('#go');await p.evaluate(()=>{window.neu=(sd,tag)=>{S=newState(sd);S.t=tag;S.qv=15;play();paused=true;P.hp=100;window.MEL=[];UI.big=(a,b)=>MEL.push(a+' – '+(b||''));UI.toast=t=>MEL.push(t)};window.lauf=n=>{for(let k=0;k<n*60;k++){P.hp=100;P.food=P.water=90;P.blut=P.krank=P.bein=0;hitstop=0;update(1/60)}}});return p};
const zeig=async(n,p,f)=>{const o=await p.evaluate(f);for(const k in o)console.log(typeof o[k]==='boolean'?(o[k]?'ok  ':'BAD '):'    ',n+':',k,typeof o[k]==='boolean'?'':JSON.stringify(o[k]))};
await Promise.all([(async()=>{const p=await auf(390,844);
await zeig('Schmuggler',p,()=>{const o={};let da=0,n=0;const orte=[];for(let sd=1;sd<=14;sd++){neu(sd,3.9);P.inv0=1e9;if(!nachtGeht(nightNo()))continue;n++;lauf(1);if(S.nl){da++;orte.push(Math.round(hyp(S.nl.i%S.over.w-tx(P.x),(S.nl.i/S.over.w|0)-tx(P.y))))}}o['Nächte mit Platz']=[da,n];o['Entfernung in Feldern']=orte;o['fast immer ein Platz']=n>4&&da>=n-1;
 let sd=1;for(;;sd++){neu(sd,3.86);if(!nachtGeht(nightNo()))continue;lauf(1);if(S.nl)break}window.SD=sd;o['Pfeil dorthin']=REN.goals().some(g=>g.n==='Schmuggler');o['Meldung']=MEL.some(m=>/Feuer an der Küste/.test(m));
 const a=S.nl;P.x=a.i%S.over.w*T+8;P.y=(a.i/S.over.w|0)*T+26;P.inv0=1e9;lauf(1);const w=E.filter(e=>e.nl);o['Wachen']=w.length;o['Wachen da']=w.length===a.n&&a.n>=2;openBox(a.i,O[Z.o[a.i]]);o['Kiste zu, solange Wachen leben']=UI.p!=='box';
 const r=SAVE.rec(S),d=unpackState(r);o['steht im Spielstand']=d.nl&&d.nl.i===a.i&&d.over.o[a.i]===OID.nkiste;
 for(const e of w)hurtMob(e,999,0,0);o['Ware frei']=MEL.some(m=>/Ware gehört dir/.test(m));openBox(a.i,O[Z.o[a.i]]);o['Kiste geht auf']=UI.p==='box'&&S.over.box[a.i].length>=3;o.Beute=S.over.box[a.i].map(e=>e.q+' '+I[e.i].n);UI.close();lauf(1);o['gezählt']=S.st.schm===1;return o});
await p.evaluate(()=>{REN.draw&&REN.draw(1/60)});await p.waitForTimeout(400);await p.screenshot({path:OUT+'n_1.png'});
await p.evaluate(()=>{P.kl=P.kl||{};P.kl.kopf='nglas'});await p.waitForTimeout(400);await p.screenshot({path:OUT+'n_2.png'});
await zeig('Morgen',p,()=>{const o={},a=S.nl;S.t=4.3;lauf(2);o['weg bei Sonnenaufgang']=!S.nl&&!S.over.o[a.i]&&!S.over.o[a.f]&&!S.over.box[a.i];
 S.t=4.85;S.nlD=4;lauf(2);o['nicht zweimal in einer Nacht']=!S.nl;
 neu(SD,3.86);lauf(1);const b=S.nl;S.t=4.3;lauf(2);o['verpasst: Meldung und aufgeräumt']=!S.nl&&!S.over.o[b.i]&&MEL.some(m=>/abgelegt/.test(m));
 S.st.schm=2;let g=0;for(let sd=1;sd<60&&!g;sd++){neu(sd,3.86);S.st.schm=2;lauf(1);if(!S.nl)continue;g=1;S.nl.n=0;const i=S.nl.i;openBox(i,O[Z.o[i]]);UI.close();lauf(1);o['dritte Kiste hat das Nachtsichtgerät']=(S.over.box[i]||[]).some(e=>e.i==='nglas')}return o})})(),
(async()=>{const p=await auf(390,844);
await zeig('Talente',p,()=>{const o={};neu(5,5.4);o['ohne Stufe nichts offen']=talOffen()===0;S.stufe=4;S.xp=xpNoetig()-1;xp(5);o['Meldung bei Stufe 5']=MEL.some(m=>/Talent wartet/.test(m));o['eins offen']=talOffen()===1;S.stufe=25;o['fünf offen']=talOffen()===5;S.stufe=5;
 const v=sichtK();talWahl('5.0');o['Leichtfuß wirkt']=sichtK()<v*.75;talWahl('5.1');o['Wahl bleibt']=S.tal[5]===0;talWahl('10.0');o['zu früh geht nicht']=S.tal[10]==null;S.stufe=25;
 const h0=JSON.stringify(heilK(O[OID.wall2],1));talWahl('10.0');o['Handwerker wirkt']=JSON.stringify(heilK(O[OID.wall2],1))!==h0;o.Reparatur=[h0,heilK(O[OID.wall2],1)];
 talWahl('15.1');o['Raufbold wirkt']=talNah()===1.15&&talFern()===1;talWahl('20.0');talWahl('25.1');
 E.length=0;P.hp=5;P.inv0=0;P.roll=0;hurt(60,P.x+10,P.y,'ein Schlurfer');o['Zweiter Atem rettet']=!dead&&P.hp===25;const D0=die;let tot=0;die=()=>{tot=1};P.inv0=0;P.hp=5;hurt(60,P.x+10,P.y,'ein Schlurfer');o['nur einmal am Tag']=tot===1;die=D0;P.hp=100;
 const d=unpackState(SAVE.rec(S));o['gespeichert']=JSON.stringify(d.tal)===JSON.stringify(S.tal);
 neu(6,5.4);S.stufe=5;S.pkt=1;UI.open('bag');o['Auswahl im Rucksack']=document.querySelectorAll('[data-a^="tal:"]').length===2;const k=[...document.querySelectorAll('[data-a^="tal:"]')].map(e=>e.getBoundingClientRect());o['Knöpfe groß genug']=k.every(r=>r.height>=44&&r.left>=0&&r.right<=innerWidth);return o});
await p.screenshot({path:OUT+'n_3.png'});await p.click('[data-a="tal:5.1"]');console.log(await p.evaluate(()=>S.tal[5]===1)?'ok   Antippen wählt':'BAD  Antippen wählt nicht');
await p.setViewportSize({width:844,height:390});await p.evaluate(()=>{S.stufe=15;UI.open('bag')});await p.waitForTimeout(200);await p.screenshot({path:OUT+'n_4.png'})})()]);
console.log(err?'BAD Fehler':'Fehlerfrei');await b.close();s.close()})()
