const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.addInitScript(()=>{const RD=Date;const off=(12-new RD().getHours())*3600e3;class D extends RD{constructor(...a){if(a.length)super(...a);else super(RD.now()+off)}static now(){return RD.now()+off}};window.Date=D});
await p.goto('http://localhost:8767/index.html');await p.waitForTimeout(5000);await p.evaluate(()=>{QX_WORLD.closeMenu();document.getElementById('dNew').classList.remove('on')});
await p.waitForTimeout(6000);console.log('chat on',await p.evaluate(()=>document.getElementById('stChat')&&document.getElementById('stChat').classList.contains('on')));
await p.waitForTimeout(3500);await p.screenshot({path:'v83_chat1.png'});
await p.waitForTimeout(16000);await p.screenshot({path:'v83_chat2.png'});console.log('replies',await p.evaluate(()=>document.querySelectorAll('#stRep button').length));
await p.evaluate(()=>document.querySelector('#stRep button').click());
await p.evaluate(()=>{QX44.G.stats.chests=0;QX_WORLD.frog.position.set(40,0,-30)});await p.waitForTimeout(6000);
console.log('wp',JSON.stringify(await p.evaluate(()=>({key:QX_V83.WP.key,pos:QX_V83.WP.pos&&[QX_V83.WP.pos.x|0,QX_V83.WP.pos.z|0],d:QX_V83.WP.dist|0,goal:document.getElementById('goal').textContent}))));await p.screenshot({path:'v83_wp.png'});
await p.evaluate(()=>{const G=QX44.G;G.stats.chests=5;G.stats.bugs=20;G.places.village=1;G.inv.machete=1});await p.waitForTimeout(5000);await p.screenshot({path:'v83_seal.png'});await p.waitForTimeout(12000);await p.screenshot({path:'v83_seal2.png'});
console.log(errs.join('\n')||'no errors');await b.close()})()
