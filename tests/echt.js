// Keine Fabelwesen mehr in der Welt; alte Aufträge zählen weiter
process.env.EGO='1';process.env.QUER='1';const{chromium,devices}=require('playwright'),srv=require('./srv');(async()=>{const s=srv(8978),b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13 landscape'],serviceWorkers:'block'}),p=await c.newPage();let F=0;const ok=(n,k,x)=>{console.log((k?'ok   ':'BAD  ')+n,x===undefined?'':JSON.stringify(x));if(!k)F++};p.on('pageerror',e=>ok('Fehler '+e.message,0));
await p.goto('http://localhost:8978/',{timeout:90000});await p.waitForFunction(()=>!$('go').disabled,null,{timeout:90000});
const r=await p.evaluate(()=>{REN.draw=()=>{};S=newState(1111);S.an={s:9};play();paused=true;const o={},da={},zahl=e=>da[e.k]=(da[e.k]||0)+1;const s0=spawn;let n=0;
 for(const ort of Z.poi.filter(q=>['palme','frost','vulkan','turm','camp','kraft','klinik','town'].includes(q.k)).slice(0,14))for(let k=0;k<45;k++){P.x=ort.x*T;P.y=(ort.y+(ort.r||8)*.6|0)*T;S.t=6+(k%2?.95:.5);E.length=0;spT=0;monT=0;P.hp=100;dead=false;spawner(3);for(const e of E){zahl(e);n++}}
 o.da=da;o.n=n;o.fabel=Object.keys(da).filter(k=>ECHT[k]);o.arten=Object.values(ECHT).every(k=>MOB[k]&&CH[k]);
 S.hd=S.hd||{j:[]};S.hd.j=[{t:'k',m:'speier',q:2,h:0,v:5}];handelTot({k:'renner',m:MOB.renner});o.auftrag=S.hd.j[0].h;return o});
ok('es kommen Gegner',r.n>20,r.da);ok('keine Fabelwesen',!r.fabel.length,r.fabel);ok('Ersatz gibt es wirklich',r.arten);ok('alter Auftrag zählt',r.auftrag===1,r.auftrag);
console.log(F?F+' FEHLER':'ALLES OK');await b.close();s.close();process.exit(F?1:0)})()
