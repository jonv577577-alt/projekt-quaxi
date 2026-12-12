const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('http://localhost:8767/index.html');await p.waitForTimeout(5000);await p.evaluate(()=>{QX_WORLD.closeMenu();document.getElementById('dNew').classList.remove('on')});
await p.waitForTimeout(9000);const on=await p.evaluate(()=>{const d=document.getElementById('dStory');return d&&d.classList.contains('on')?d.querySelector('h2').textContent:'none'});console.log('intro:',on);await p.screenshot({path:'st_intro.png'});
await p.evaluate(()=>document.querySelector('#stB button').click());
const G=()=>p.evaluate(()=>{const G=QX44.G;return {chap:G.chap,money:G.money,fund:G.story&&G.story.fund,fin:G.story&&G.story.fin,goal:document.getElementById('goal').textContent}});
await p.evaluate(()=>{const G=QX44.G;G.cur=true;G.money=1000;G.stats.chests=5;G.stats.bugs=20;G.places.village=1;G.inv.machete=1});
await p.waitForTimeout(8000);console.log('after ch1',JSON.stringify(await G()),await p.evaluate(()=>{const d=document.getElementById('dStory');return d.classList.contains('on')?d.querySelector('h2').textContent:'none'}));await p.screenshot({path:'st_seal.png'});
await p.evaluate(()=>{document.getElementById('dStory').classList.remove('on');QX_QB2.handle('was ist meine mission')});await p.waitForTimeout(1500);await p.screenshot({path:'st_open.png'});
await p.evaluate(()=>QX_STORY.stDonate(300));const m1=await G();console.log('donate',JSON.stringify(m1));
await p.evaluate(()=>{const G=QX44.G;G.chap=7;G.money=6000;});await p.waitForTimeout(2500);await p.evaluate(()=>{document.getElementById('dStory').classList.remove('on');QX_STORY.stDonate(5000)});await p.waitForTimeout(4000);console.log('fin',JSON.stringify(await G()),await p.evaluate(()=>document.getElementById('dStory').querySelector('h2').textContent));await p.screenshot({path:'st_fin.png'});
console.log(errs.join('\n')||'no errors');await b.close()})()
