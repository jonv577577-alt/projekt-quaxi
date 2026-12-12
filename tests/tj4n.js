const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const ctx=await b.newContext({viewport:{width:390,height:780}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));p.on('dialog',d=>d.accept());
await p.goto('http://localhost:8767/jagd/index.html');await p.waitForTimeout(2500);await p.click('#mStart');await p.waitForTimeout(1000);
await p.evaluate(()=>{QXJ.G.coins=1e6;for(const id of ['k1','k5','k12'])QXJ.buyItem(id,0);QXJ.frog.position.set(0,0,6);for(let i=0;i<20;i++)QXJ.digOnce(true);QXJ.G.lvl=7});
await p.mouse.click(300,300);await p.waitForTimeout(3000);
const want=await p.evaluate(()=>({lvl:QXJ.G.lvl,items:Object.keys(QXJ.G.items).length,left:QXJ.G.hp.left,h:+QXJ.heapAt(0,6).toFixed(2)}));console.log('soll',JSON.stringify(want));
const get=pp=>pp.evaluate(()=>({lvl:QXJ.G.lvl,items:Object.keys(QXJ.G.items).length,left:QXJ.G.hp.left,h:+QXJ.heapAt(0,6).toFixed(2)}));
await p.reload();await p.waitForTimeout(2500);console.log('reload',JSON.stringify(await get(p)));
await p.evaluate(()=>localStorage.removeItem('quaxijagd1'));await p.reload();await p.waitForTimeout(3000);console.log('haupt weg',JSON.stringify(await get(p)));
await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(3500);console.log('alles weg',JSON.stringify(await get(p)));
const link=await p.evaluate(()=>location.origin+location.pathname+'#qj='+QXJ.svEnc());
const ctx2=await b.newContext({viewport:{width:390,height:780}});const p2=await ctx2.newPage();p2.on('dialog',d=>d.accept());p2.on('pageerror',e=>errs.push('ERR2 '+e.message));await p2.goto(link);await p2.waitForTimeout(3500);console.log('link neu',JSON.stringify(await get(p2)));
console.log(errs.join('\n')||'no errors');await b.close()})()
