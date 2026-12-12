const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('http://localhost:8767/jagd/index.html');await p.waitForTimeout(3500);await p.screenshot({path:'j_start.png'});
await p.click('#mMore');await p.waitForTimeout(300);await p.screenshot({path:'j_start_more.png'});
await p.evaluate(()=>{QXJ.G.coins=1e6;QXJ.G.unl=4;for(const id of['k2','k12','k33','k8','k23','x5'])QXJ.buyItem(id,0)});
await p.click('#mWard');await p.waitForTimeout(2000);await p.screenshot({path:'j_ward.png'});
await p.click('[data-w="k12"]');await p.waitForTimeout(1200);await p.screenshot({path:'j_ward2.png'});
await p.click('[data-closew]');await p.waitForTimeout(500);console.log('menu',await p.evaluate(()=>getComputedStyle(document.getElementById('menu')).display));
await p.click('#mStart');await p.waitForTimeout(1500);await p.click('#bMenu');await p.waitForTimeout(400);await p.screenshot({path:'j_ingamemenu.png'});
console.log(errs.join('\n')||'no errors');await b.close()})()
