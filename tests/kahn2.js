// Frachtkahn zu zweit: Der Gast sieht ihn, die Wachen gibt es nur einmal, und beim Ablegen verschwindet er bei beiden
process.env.EGO='1';process.env.QUER='1';const {chromium,devices}=require('playwright'),srv=require('./srv');const PO=9799;(async()=>{let bad=0;const ok=(n,v,z='')=>{if(!v)bad++;console.log(v?'ok':'BAD',n,z)};
const s=srv(PO),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),alle=[],er=[];
const neu=async n=>{const c=await b.newContext({...devices['iPhone 13 landscape'],deviceScaleFactor:1,serviceWorkers:'block'});await c.exposeFunction('_post',(k,m)=>{for(const q of alle)q.evaluate(([k,m])=>window._bc&&_bc(k,m),[k,m]).catch(()=>{})});
 await c.addInitScript(()=>{window.NETZTEST=1;const L=new Set();window._bc=(k,m)=>{for(const q of L)if(q.k===k&&q.onmessage)q.onmessage({data:JSON.parse(m)})};window.BroadcastChannel=class{constructor(k){this.k=k;L.add(this)}postMessage(m){_post(this.k,JSON.stringify(m))}close(){L.delete(this)}}});
 const p=await c.newPage();p.on('pageerror',e=>er.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|404/.test(m.text()))er.push(n+': '+m.text().slice(0,300))});await p.goto('http://localhost:'+PO+'/');await p.waitForFunction(()=>!$('go').disabled,null,{timeout:20000});alle.push(p);return p};
const w=ms=>new Promise(r=>setTimeout(r,ms)),OUT=process.env.OUT||'/tmp/';
const A=await neu('A'),B=await neu('B');for(const p of[A,B])await p.evaluate(()=>{startNew();$('vor').hidden=true;S.bew=1;spawner=()=>{};S.t=1.4;S.an={s:9};S.gel=1;try{localStorage.setItem(LK+'umsehen','1')}catch{}EGO.gel=1;SAVE.now(S)});await w(400);
await A.evaluate(()=>{window.H=(n,d=.05)=>{for(let i=0;i<n;i++)update(d)}});await B.evaluate(()=>{window.H=(n,d=.05)=>{for(let i=0;i<n;i++)update(d)}});
const code=await A.evaluate(async()=>{S.t=2.5;window.H=n=>{for(let i=0;i<n;i++)update(.05)};NET.name='Anna';await NET.host();return NET.code});await B.evaluate(async c=>{NET.name='Ben';await NET.bei(c);window.H=n=>{for(let i=0;i<n;i++)update(.05)}},code);await w(1500);
for(const p of[A,B])await p.evaluate(()=>{spawner=()=>{};MS.takt&&0;UI.toast=()=>{}});
const a=await A.evaluate(()=>{EVG.t=-999;S.kaN=2.45;KAHN.t=0;for(let i=0;i<200&&!S.kahn;i++)KAHN.takt(.1);return S.kahn&&[S.kahn.x,S.kahn.y,S.kahn.q]});await w(2500);
const b1=await B.evaluate(()=>S.kahn&&[S.kahn.x,S.kahn.y,S.kahn.q,S.kahn.w.length]);ok('Gast kennt den Kahn',a&&b1&&a[0]===b1[0]&&a[1]===b1[1]&&a[2]===b1[2]&&b1[3]===4,a+' / '+b1);
const b2=await B.evaluate(()=>{const k=S.kahn;let n=0,fest=0;for(let u=-10;u<11;u++)for(let v=-3;v<4;v++)if(KAHN.da(u,v)){const i=idx(...KAHN.feld(k,u,v));n+=Z.g[i]===G.WOOD?1:0;fest+=O[Z.o[i]]?.id==='sperr'?1:0}return[n,fest]});ok('Deck ist beim Gast angekommen',b2[0]===141&&b2[1]===30,b2+'');
// Beide gehen an Bord: Wachen nur einmal
for(const[p,u]of[[B,-10],[A,9]])await p.evaluate(u=>{const[x,y]=KAHN.feld(S.kahn,u,0);P.x=x*T+8;P.y=y*T+8;P.hp=1e6;setInterval(()=>{if(!dead)P.hp=1e6},50)},u);await w(6000);
const z=[];for(const p of[A,B])z.push(await p.evaluate(()=>[E.filter(e=>e.kh&&e.hp>0).length,E.filter(e=>e.gh&&!e.sp&&KAHN.auf(e.x>>4,e.y>>4)).length]));ok('Vier Wachen, jeder sieht dieselben',z[0][0]+z[1][0]===4&&z[0][0]+z[0][1]===4&&z[1][0]+z[1][1]===4,JSON.stringify(z));
const wer=z[0][0]?A:B;await wer.evaluate(()=>{const e=E.find(e=>e.kh);hurtMob(e,9999,0,0);for(let i=0;i<400&&E.includes(e)&&!e.gone;i++){update(.05);if(e.hp>0)hurtMob(e,9999,0,0)}});await w(1500);const r=[];for(const p of[A,B])r.push(await p.evaluate(()=>S.kahn.w.length));ok('Besiegte Wache zählt bei beiden',r[0]===3&&r[1]===3,r+'');
await B.evaluate(()=>{P.x=S.over.sx;P.y=S.over.sy});await A.evaluate(()=>{P.x=S.over.sx;P.y=S.over.sy});await w(1500);await A.evaluate(()=>{KAHN.weg()});await w(2500);
const e=[];for(const p of[A,B])e.push(await p.evaluate(a=>[!S.kahn,Z.g[idx(a[0],a[1])]===G.WATER,E.filter(e=>e.kh&&!e.gone).length],a));ok('Bei beiden wieder Wasser',e.every(q=>q[0]&&q[1]&&!q[2]),JSON.stringify(e));
ok('Keine Fehler',!er.length,er.join(' | ').slice(0,400));console.log(bad?bad+' FEHLER':'ALLES OK');await b.close();s.close();process.exit(bad?1:0)})()
