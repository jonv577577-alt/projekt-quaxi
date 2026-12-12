const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text())});
await p.goto('http://localhost:8767/jagd/');await p.waitForTimeout(2500);await p.screenshot({path:'j10_menu.png'});
await p.click('#mStart');await p.waitForTimeout(1500);await p.evaluate(()=>{QXJ.G.tut=5});
const s0=await p.evaluate(()=>({tot:QXJ.G.hp.total,left:QXJ.G.hp.left,c:QXJ.G.coins,fy:QXJ.frog.position.y}));
await p.screenshot({path:'j10_start.png'});
// auf den Haufen laufen
await p.evaluate(()=>{QXJ.frog.position.set(0,0,10)});await p.waitForTimeout(400);
for(let i=0;i<12;i++){await p.evaluate(()=>QXJ.digOnce(true));}
const s1=await p.evaluate(()=>({left:QXJ.G.hp.left,c:QXJ.G.coins,lvl:QXJ.G.lvl,tool:QXJ.toolNow()}));
await p.screenshot({path:'j10_dig.png'});
// Werkzeug kaufen
await p.evaluate(()=>{QXJ.G.coins=1e6;QXJ.buyItem('k10',QXJ.IT.k10.p);QXJ.buyItem('k20',QXJ.IT.k20.p)});
for(let i=0;i<10;i++){await p.evaluate(()=>QXJ.digOnce(true));}
const s2=await p.evaluate(()=>({left:QXJ.G.hp.left,tool:QXJ.toolNow()}));
await p.waitForTimeout(600);await p.screenshot({path:'j10_tool.png'});
// Nadel freilegen
await p.evaluate(()=>{const G=QXJ.G;QXJ.frog.position.set(G.hp.nx+3,0,G.hp.nz)});
for(let i=0;i<40;i++){const r=await p.evaluate(()=>{const G=QXJ.G;QXJ.frog.position.x=G.hp.nx+(Math.random()-.5)*2;QXJ.frog.position.z=G.hp.nz+3+(Math.random()-.5)*2;QXJ.frog.rotation.y=Math.PI;QXJ.digOnce(true);return G.hp.rev});if(r)break}
await p.evaluate(()=>{const G=QXJ.G;QXJ.frog.position.set(G.hp.nx,0,G.hp.nz+4)});await p.waitForTimeout(700);await p.screenshot({path:'j10_needle.png'});
const rev=await p.evaluate(()=>QXJ.G.hp.rev);
await p.evaluate(()=>{const G=QXJ.G;QXJ.frog.position.set(G.hp.nx,0,G.hp.nz)});await p.waitForTimeout(1800);
const s3=await p.evaluate(()=>({needles:QXJ.G.needles,tot:QXJ.G.hp.total,left:QXJ.G.hp.left,unl:QXJ.G.unl}));
// Reload: Haufen-Zustand bleibt
for(let i=0;i<8;i++){await p.evaluate(()=>{QXJ.frog.position.set(0,0,5);QXJ.digOnce(true)})}
const pre=await p.evaluate(()=>{QXJ.G.last=Date.now();return {left:QXJ.G.hp.left,h:QXJ.heapAt(0,6)}});
await p.evaluate(()=>dispatchEvent(new Event('pagehide')));
await p.reload();await p.waitForTimeout(2500);
const post=await p.evaluate(()=>({left:QXJ.G.hp.left,h:QXJ.heapAt(0,6),needles:QXJ.G.needles}));
console.log(JSON.stringify({s0,s1,s2,rev,s3,pre,post}));
console.log(errs.join('\n')||'no errors');await b.close()})()
