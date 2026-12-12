const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('http://localhost:8767/index.html');await p.waitForTimeout(5000);await p.screenshot({path:'j_root.png'});await p.click('#mJagd');await p.waitForTimeout(2500);console.log(p.url());
await p.click('#mStart');await p.waitForTimeout(2000);
// Offline: 2 Std. zurück
await p.evaluate(()=>{QXJ.G.up.auto=3;QXJ.G.last=Date.now()-2*3600e3;QXJ.offline()});await p.waitForTimeout(1500);console.log(await p.textContent('#toast'));
await p.evaluate(()=>{localStorage.setItem('x','1')});await p.reload();await p.waitForTimeout(2500);console.log(JSON.stringify(await p.evaluate(()=>({c:QXJ.G.coins,a:QXJ.G.up.auto}))));
await p.click('#mStart');await p.waitForTimeout(1000);await p.click('#bMenu');await p.waitForTimeout(400);await p.click('#mFree');await p.waitForTimeout(3500);console.log(p.url());
console.log(errs.join('\n')||'no errors');await b.close()})()
