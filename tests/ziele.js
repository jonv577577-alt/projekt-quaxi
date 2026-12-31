// Ziele: Reihenfolge, Umzug alter Stände ohne Verlust, neue Zähler, Hilfe
process.env.EGO='1';process.env.QUER='1';const {chromium,devices}=require('playwright'),srv=require('./srv'),PO=+process.env.PO||9603;(async()=>{const s=srv(PO),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let bad=0;const T=(n,k,x)=>{if(!k)bad++;console.log((k?'ok   ':'BAD  ')+n,x===undefined?'':JSON.stringify(x))};
const p=await(await b.newContext({...devices['iPhone 13 landscape'],serviceWorkers:'block'})).newPage();p.on('pageerror',e=>T('Seitenfehler',0,e.stack.slice(0,500)));await p.goto('http://localhost:'+PO+'/');await p.waitForFunction(()=>!$('go').disabled);await p.evaluate(()=>$('go').click());await p.waitForTimeout(1200);
const R=await p.evaluate(()=>{const o=[],t=(n,k,x)=>o.push([n,!!k,x]);$('vor').hidden=true;spawner=()=>{};UI.death=()=>{};const auf=()=>{play();paused=true;if(typeof VORH==='object')VORH.ende();E.length=0};
 const nm=Q.map(q=>q[0]);t('jeder Name einmal',new Set(nm).size===nm.length,nm.length);t('kein altes Ziel fehlt außer der Festung',Q24.filter(q=>!Q.includes(q)).map(q=>q[0]).join()==='Raube eine Festung aus');t('jedes Ziel in einem Kapitel',KAP.flatMap(k=>k.q).length===Q.length);t('Kapitelnamen passen',KAP.every(k=>k.q.length>=1&&k.q.every(q=>zielFertig!==0&&typeof q[1]==='function')));
 // Jeder alte Fortschritt bleibt
 let weg=[],zur=[];for(const n of [3,6,7,12,20,31,45,60,Q24.length]){S=newState(5);S.qv=15;S.q=n;S.kap=3;auf();zielUmzug();for(let k=0;k<n;k++)if(!zielFertig(Q24[k]))weg.push([n,Q24[k][0]]);if(S.kap<3)zur.push(n);const c=curQ();if(!c)zur.push('leer'+n)}t('alte Stände behalten Erledigtes',!weg.length,weg.slice(0,4));t('Kapitel nie zurück',!zur.length,zur);
 {S=newState(5);S.qv=15;S.q=10;auf();zielUmzug();const a=S.q,z=(S.zd||[]).length;zielUmzug();t('Umzug nur einmal',S.q===a&&(S.zd||[]).length===z&&S.qv===19);const S2=unpackState(SAVE.rec(S));t('gespeichert',S2.qv===19&&S2.zd.length===z)}
 // Zähler
 S=newState(1111);S.bew=1;auf();const X=tx(P.x)+2,Y=tx(P.y);setObj(idx(X,Y),'barrel');for(let k=0;k<30&&Z.o[idx(X,Y)]===OID.barrel;k++)hitObj(idx(X,Y),O[OID.barrel],50,0);t('Fass zählt einmal',S.st.fass===1,S.st.fass);
 const i=idx(X,Y);if(!Z.o[i])setObj(i,'verwerter');P.inv.fill(null);add('zahnr',3,1);PRS.rein(i,P.inv.findIndex(Boolean),1);paused=false;for(let k=0;k<200;k++){hitstop=0;update(1/30)}paused=true;t('Bauteile zählen',S.st.vwt===3,S.st.vwt);
 // Hilfe kennt die neuen Ziele
 for(const n of['Baue eine Hütte','Stell einen Werkzeugschrank']){S.zw=Q.find(q=>q[0].startsWith(n))[0];const h=hilfe();t('Hilfe: '+n,h&&h.k&&h.c,h&&h.k)}
 const v=Q.find(q=>q[0].startsWith('Verstärke 6'));S.st.built={};let n=0;for(let k=0;k<7;k++){const j=idx(X+4+k,Y+6);if(inZ(X+4+k,Y+6)){setObj(j,'wall2');n++}}t('Steinwände zählen',v[1]()[0]===6,[v[1](),n]);return o});for(const r of R)T(...r);
console.log(bad?bad+' FEHLER':'ALLES OK');await b.close();s.close();process.exit(bad?1:0)})()
