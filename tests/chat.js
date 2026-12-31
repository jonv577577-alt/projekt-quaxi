// Chat: drei Spieler, an alle, nur Team, Zeichen sauber, Bremse, Spiel läuft weiter
process.env.EGO='1';process.env.QUER='1';const {chromium}=require('playwright'),srv=require('./srv'),PO=8986;let F=0;const ok=(t,b,x='')=>{console.log(b?'OK ':'FEHLER ',t,x);if(!b)F++};
(async()=>{const s=srv(PO),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),alle=[];
const neu=async(W,H)=>{const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:W>400?1.5:1,hasTouch:true,isMobile:true,serviceWorkers:'block'});await c.exposeFunction('_post',(k,m)=>{for(const q of alle)q.evaluate(([k,m])=>window._bc&&_bc(k,m),[k,m]).catch(()=>{})});
 await c.addInitScript(()=>{window.NETZTEST=1;const L=new Set();window._bc=(k,m)=>{for(const q of L)if(q.k===k&&q.onmessage)q.onmessage({data:JSON.parse(m)})};window.BroadcastChannel=class{constructor(k){this.k=k;L.add(this)}postMessage(m){_post(this.k,JSON.stringify(m))}close(){L.delete(this)}}});
 const p=await c.newPage();p.on('pageerror',e=>{console.log('pageerror',e.message,(e.stack||'').slice(0,200));F++});await p.goto('http://localhost:'+PO+'/');await p.waitForFunction(()=>!$('go').disabled,null,{timeout:60000});alle.push(p);await p.evaluate(()=>{$('vor').hidden=true;startNew();S.bew=1;spawner=()=>{};S.t=1.45;S.an={s:9}});return p};
const w=ms=>new Promise(r=>setTimeout(r,ms)),A=await neu(300,160),B=await neu(844,390),C=await neu(300,160);for(const q of[A,C])await q.evaluate(()=>{EGO.r.render=()=>{}});
ok('allein kein Chatknopf',await B.evaluate(()=>getComputedStyle($('chb')).display==='none'));
const code=await A.evaluate(async()=>{NET.name='Anna';await NET.host();return NET.code});for(const[q,n]of[[B,'Ben'],[C,'Cem']])await q.evaluate(async([c,n])=>{NET.name=n;await NET.bei(c);if($('dlg').open)$('dlg').close();paused=false},[code,n]);
const bis=(q,f,a)=>q.waitForFunction(f,a,{timeout:15000,polling:200}).then(()=>1).catch(()=>0),hat=(q,t)=>bis(q,t=>CHAT.z.some(z=>z.t===t),t);await bis(A,()=>NET.sp.size===2);
await A.evaluate(()=>{if($('dlg').open)$('dlg').close();paused=false});
// Ben tippt wie am Handy
await B.evaluate(()=>{UI.close&&UI.p&&UI.close()});await B.tap('#chb',{timeout:20000});await w(300);if(process.env.OUT)await B.screenshot({path:process.env.OUT+'chat1.png'});ok('läuft weiter beim Schreiben',await B.evaluate(()=>!paused));
const x0=await B.evaluate(()=>P.x+P.y);await B.fill('#cht','<b>Hallo & w wie "Weg"</b>');await B.focus('#cht');await B.keyboard.press('w');await B.tap('#chs');ok('Gastgeber liest es',await hat(A,'bHallo w wie Weg/bw'),JSON.stringify(await A.evaluate(()=>CHAT.z.map(z=>z.n+': '+z.t))));
ok('zweiter Gast liest es',await hat(C,'bHallo w wie Weg/bw'));ok('Fenster geht zu',await B.evaluate(()=>$('chf').hidden));ok('Tippen bewegt nicht',Math.abs(await B.evaluate(()=>P.x+P.y)-x0)<2);
ok('Gastgeber schreibt',await A.evaluate(()=>CHAT.sende('Komm zu mir'))&&await hat(B,'Komm zu mir')&&await hat(C,'Komm zu mir'));ok('Name stimmt',await C.evaluate(()=>CHAT.z.some(z=>z.n==='Ben')&&CHAT.z.some(z=>z.n==='Anna')));
// Team aus Ben und Cem: Anna gehört nicht dazu
await B.evaluate(()=>TEAM.einladen([...NET.sp.values()].find(s=>s.name==='Cem').id));await bis(C,()=>!!TEAM.fr);await C.evaluate(()=>TEAM.antwort(1));await bis(B,()=>!!TEAM.ich());await bis(C,()=>!!TEAM.ich());
await B.evaluate(()=>{CHAT.team=1;CHAT.sende('geheim')});ok('Team liest',await hat(C,'geheim'));await w(700);ok('Fremder liest nicht',!await A.evaluate(()=>CHAT.z.some(z=>z.t==='geheim')));if(process.env.OUT)await B.screenshot({path:process.env.OUT+'chat2.png'});
await A.evaluate(()=>{CHAT.team=1;CHAT.sende('ohne Team')});ok('ohne Team geht es an alle',await hat(C,'ohne Team'));
ok('Bremse',await C.evaluate(()=>{let n=0;for(let i=0;i<12;i++)n+=CHAT.sende('x'+i)?1:0;return n})<=5);
// Auch ein verändertes Spiel kommt nicht an der Bremse des Gastgebers vorbei
await w(6500);await C.evaluate(()=>{for(let i=0;i<30;i++)NET.an({a:'ct',x:'flut'+i})});await w(1500);const fl=await B.evaluate(()=>CHAT.z.filter(z=>z.t.startsWith('flut')).length);ok('Gastgeber bremst Flut',fl>0&&fl<=6,fl);
await B.evaluate(()=>NET.ende('x'));ok('danach weg',await B.evaluate(()=>getComputedStyle($('chb')).display==='none'&&!$('chl').childElementCount));
console.log(F?'FEHLER '+F:'ALLES OK');await b.close();s.close();process.exit(F?1:0)})().catch(e=>{console.log('FEHLER',e.message.slice(0,500));process.exit(1)});
