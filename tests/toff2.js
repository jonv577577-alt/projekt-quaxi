const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const ctx=await b.newContext({viewport:{width:390,height:780}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('http://localhost:8767/index.html');await p.waitForTimeout(5000);
await p.evaluate(()=>{QX_WORLD.closeMenu();document.getElementById('dNew').classList.remove('on');const G=QX_WORLD.G;G.cur=1;G.money=100;});
await p.evaluate(async()=>{await QX_QB2.handle("wenn ich weg bin geh pakete ausliefern")});await p.waitForTimeout(1500);
console.log('order',await p.evaluate(()=>JSON.stringify(QX_WORLD.G.order)));
const lv0=await p.evaluate(()=>{const G=QX_WORLD.G;return G.xp});
// close app: write save with old timestamps
await p.close();const p2=await ctx.newPage();p2.on('pageerror',e=>errs.push('ERR2 '+e.message));
await p2.goto('http://localhost:8767/blank404');await p2.evaluate(()=>{const s=JSON.parse(localStorage.getItem('quaxiwelt2'));s.hideAt=Date.now()-90*6e4;s.last=Date.now()-90*6e4;localStorage.setItem('quaxiwelt2',JSON.stringify(s))});
await p2.goto('http://localhost:8767/index.html');await p2.waitForTimeout(7000);
console.log(await p2.evaluate(()=>JSON.stringify({dlg:document.getElementById('dAway').classList.contains('on'),txt:document.getElementById('awayTxt').innerText.slice(0,300),order:QX_WORLD.G.order&&QX_WORLD.G.order.lbl,money:QX_WORLD.G.money})));
await p2.screenshot({path:'off2.png'});
console.log(errs.join('\n')||'no errors');await b.close()})()
