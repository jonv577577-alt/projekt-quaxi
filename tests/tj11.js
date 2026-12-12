const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));p.on('dialog',d=>d.accept());
await p.goto('http://localhost:8767/jagd/');await p.waitForTimeout(2500);await p.click('#mStart');await p.waitForTimeout(1200);await p.evaluate(()=>{QXJ.G.tut=5});
const s0=await p.evaluate(()=>({n:QXJ.G.hp.n,tr:QXJ.G.hp.tr.length,tot:QXJ.G.hp.total}));
await p.evaluate(()=>{QXJ.G.coins=5e6;QXJ.buyItem('k30',0);QXJ.G.up.luck=4});
let got=0;for(let i=0;i<300;i++){const r=await p.evaluate(i=>{const G=QXJ.G;const a=i*.7,d=(i%20)*1.2;QXJ.frog.position.set(Math.cos(a)*d,0,Math.sin(a)*d);QXJ.digOnce(true);return {left:G.hp.left,got:G.hp.tr.filter(t=>t[4]).length,ms:G.hp.ms,done:G.hp.done}},i);got=r;if(r.done)break}
await p.waitForTimeout(500);await p.screenshot({path:'j11_mid.png'});
await p.waitForTimeout(1800);await p.screenshot({path:'j11_done.png'});
const s1=await p.evaluate(()=>({mbest:QXJ.G.mbest,mdone:QXJ.G.mdone,unl:QXJ.G.unl,dlg:document.getElementById('dWorld').classList.contains('on')}));
await p.click('#wList [data-m="1"]');await p.waitForTimeout(1500);
const s2=await p.evaluate(()=>({n:QXJ.G.hp.n,name:QXJ.mtInfo(QXJ.G.hp.n).name,tot:QXJ.G.hp.total}));
await p.evaluate(()=>QXJ.frog.position.set(0,0,28));await p.waitForTimeout(800);await p.screenshot({path:'j11_berg2.png'});
for(const n of [2,3,4,5]){await p.evaluate(n=>{QXJ.G.mbest=6;QXJ.hpNew(n);QXJ.frog.position.set(0,0,29)},n);await p.waitForTimeout(700);await p.screenshot({path:'j11_b'+n+'.png'})}
await p.reload();await p.waitForTimeout(2500);const s3=await p.evaluate(()=>({n:QXJ.G.hp.n,mbest:QXJ.G.mbest}));
console.log(JSON.stringify({s0,got,s1,s2,s3}));console.log(errs.join('\n')||'no errors');await b.close()})()
