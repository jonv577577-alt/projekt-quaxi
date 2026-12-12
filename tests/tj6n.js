const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('http://localhost:8767/jagd/');await p.waitForTimeout(2500);await p.screenshot({path:'j6n_menu.png'});
await p.click('#mWard');await p.waitForTimeout(800);await p.evaluate(()=>QXJ.closeWard());await p.waitForTimeout(300);
await p.click('#mStart');await p.waitForTimeout(1000);await p.evaluate(()=>{QXJ.G.coins=5000;QXJ.G.tut=5;QXJ.hud()});
await p.click('#bShop');await p.waitForTimeout(600);await p.screenshot({path:'j6n_shop.png'});await p.click('#dShop [data-close2]');
await p.click('#bUp');await p.waitForTimeout(500);await p.screenshot({path:'j6n_up.png'});
console.log(errs.join('\n')||'no errors');await b.close()})()
