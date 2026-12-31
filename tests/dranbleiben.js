// Auf dem Server bleiben: Stocken, Abreißen, von selbst neu verbinden, kein Doppelgänger
process.env.EGO='1';process.env.QUER='1';const {chromium}=require('playwright'),srv=require('./srv');(async()=>{const s=srv(8991),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),alle=[];
const neu=async(W,H)=>{const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,serviceWorkers:'block'});await c.exposeFunction('_post',(k,m)=>{for(const q of alle)q.evaluate(([k,m])=>window._bc&&_bc(k,m),[k,m]).catch(()=>{})});
 await c.addInitScript(()=>{window.NETZTEST=1;const L=new Set();window._bc=(k,m)=>{if(window.STUMM)return;for(const q of L)if(q.k===k&&q.onmessage)q.onmessage({data:JSON.parse(m)})};window.BroadcastChannel=class{constructor(k){this.k=k;L.add(this)}postMessage(m){_post(this.k,JSON.stringify(m))}close(){L.delete(this)}}});
 const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8991/');await p.waitForFunction(()=>!$('go').disabled,null,{timeout:30000});alle.push(p);await p.evaluate(()=>{$('vor').hidden=true;startNew();S.bew=1;spawner=()=>{};S.t=1.45;S.an={s:9}});return p};
const w0=0,w=ms=>new Promise(r=>setTimeout(r,ms)),A=await neu(200,110),B=await neu(...(process.env.BILD?[844,390]:[844,390]));await A.evaluate(()=>{EGO.r.render=()=>{}});if(!process.env.BILD)await B.evaluate(()=>{EGO.r.render=()=>{}});let bad=0;const ok=(n,c,i)=>{console.log((c?'ok ':'BAD ')+n+' '+(i??''));if(!c)bad++},bild=n=>process.env.BILD&&w(2500).then(()=>B.screenshot({path:process.env.BILD+n+'.png'}));const code=await A.evaluate(async()=>{NET.name='Anna';await NET.host();return NET.code});await B.evaluate(async c=>{NET.name='Ben';await NET.bei(c)},code);await w(2500);


 const warte=(p,f,t=15000,...a)=>p.waitForFunction(f,...(a.length?a:[null]),{timeout:t}).then(()=>1,()=>0);
 ok('verbunden',await B.evaluate(()=>NET.n&&NET.rolle==='gast'));await B.evaluate(()=>{add('stoff',7);window.st0=cnt('stoff');DRAN.W=1500;DRAN.TOT=5000;DRAN.LANG=60000});
 // Der Gastgeber wechselt kurz die App: Warten, dann geht es ohne Zutun weiter
 await A.evaluate(()=>{window.ta=NET.takt;NET.takt=()=>{}});ok('Stocken: Hinweis und Pause',await warte(B,()=>$('dlg').open&&/Anna/.test($('dbt')?.textContent||'')&&paused));
 await B.evaluate(()=>WACHT&&(P.x+=0));await A.evaluate(()=>{NET.takt=ta});ok('geht von selbst weiter',await warte(B,()=>!$('dlg').open&&!paused&&NET.n));
 // Leitung tot, Gastgeber erst weg, dann wieder da
 await B.evaluate(()=>{window.STUMM=1});ok('neu verbinden beginnt',await warte(B,()=>DRAN.lauf&&/verbinde dich neu/.test($('dbt')?.textContent||''),20000));
 if(process.env.OUT)await B.screenshot({path:process.env.OUT+'dran.png'});await B.evaluate(()=>{window.STUMM=0});
 ok('von selbst wieder da',await warte(B,()=>NET.n&&NET.rolle==='gast'&&!$('dlg').open&&!paused,45000));await w(900);
 let r=await A.evaluate(()=>[NET.sp.size,[...NET.V.values()].filter(v=>v.da).length,E.filter(e=>e.sp&&e.gh&&!e.gone).length]);ok('kein Doppelgänger beim Gastgeber',r.join()==='1,1,1',r.join());
 r=await B.evaluate(()=>[cnt('stoff'),st0,NET.sp.size]);ok('Rucksack noch da',r[0]===r[1]&&r[2]===1,r.join());
 // Abbrechen lässt in Ruhe
 await B.evaluate(()=>{window.STUMM=1});await warte(B,()=>DRAN.lauf&&$('dbt')&&$('dlg').open,20000);await B.evaluate(()=>{$('dlg').querySelector('.btns button').click();window.STUMM=0});await w(5500);
 r=await B.evaluate(()=>[NET.n?1:0,$('dlg').open?1:0,S.gast?1:0,paused?1:0]);ok('Auf meine Insel',r.join()==='0,0,0,0',r.join());

 // Seite beim Gastgeber ganz beendet: Server geht unter demselben Code von selbst auf, der Gast kommt wieder
 await B.evaluate(async c=>{await NET.bei(c);DRAN.W=1500;DRAN.TOT=5000;DRAN.LANG=100000},code);ok('wieder beigetreten',await B.evaluate(()=>NET.n===1||NET.n===true||!!NET.n));await w(6000);
 const start=async p=>{await p.reload();await p.waitForFunction(()=>!$('go').disabled,null,{timeout:60000});await p.evaluate(()=>{EGO.r&&(EGO.r.render=()=>{});$('go').click()});await p.waitForFunction(()=>S&&$('title').hidden,null,{timeout:60000});await p.evaluate(()=>{EGO.r.render=()=>{};$('vor').hidden=true;spawner=()=>{}})};
 await A.evaluate(()=>SAVE.now(S));await start(A);ok('Server geht von selbst wieder auf',await warte(A,()=>!!NET.n&&NET.rolle==='host',40000));r=await A.evaluate(()=>NET.code);ok('gleicher Code',r===code,r+' '+code);
 ok('Gast kommt von selbst zurück',await warte(B,()=>!!NET.n&&!$('dlg').open&&!DRAN.lauf,60000));
 await w(6000);await start(B);ok('auch der Gast kehrt nach Neustart zurück',await warte(B,()=>!!NET.n&&NET.rolle==='gast'&&!$('dlg').open,60000));await w(900);
 r=await A.evaluate(()=>[NET.sp.size,E.filter(e=>e.sp&&e.gh&&!e.gone).length]);ok('immer noch einmal da',r.join()==='1,1',r.join());
 // Wer selbst geht, wird nicht zurückgeholt
 await B.evaluate(()=>NET.ende(''));await w(6000);ok('selbst gegangen bleibt gegangen',await B.evaluate(()=>!NET.n&&!DRANM.les()));
 await A.evaluate(()=>NET.ende('Dein Server ist geschlossen'));await w(1500);ok('selbst geschlossen bleibt zu',await A.evaluate(()=>!NET.n&&!DRANM.les()));
 console.log(bad?'FEHLER '+bad:'ALLES OK');await b.close();s.close();process.exit(bad?1:0)})().catch(e=>{console.log('BAD',e.message.slice(0,400));process.exit(1)});
