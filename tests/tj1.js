const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text())});
await p.goto('http://localhost:8767/jagd/index.html');await p.waitForTimeout(3000);await p.screenshot({path:'j_menu.png'});
await p.click('#mStart');await p.waitForTimeout(4000);await p.screenshot({path:'j_1.png'});
// laufen per Joystick
await p.mouse.move(90,600);await p.mouse.down();await p.mouse.move(90,540,{steps:5});await p.waitForTimeout(2500);await p.mouse.up();
for(let i=0;i<8;i++){await p.click('#tongue');await p.waitForTimeout(900)}
await p.screenshot({path:'j_2.png'});
console.log(JSON.stringify(await p.evaluate(()=>({coins:QXJ.G.coins,caught:QXJ.G.caught,fl:QXJ.FL.length,pos:[QXJ.frog.position.x|0,QXJ.frog.position.z|0],tut:QXJ.G.tut}))));
// Boss + Portal
await p.evaluate(()=>{QXJ.G.wprog[0]=25;QXJ.G.coins=5000});await p.waitForTimeout(3000);await p.screenshot({path:'j_boss.png'});
await p.evaluate(()=>{const f=QXJ.FL.find(x=>x.boss);if(f){f.hp=1;f.g.position.copy(QXJ.frog.position).add(new THREE.Vector3(0,1.5,2))}});await p.waitForTimeout(300);await p.evaluate(()=>{const f=QXJ.FL.find(x=>x.boss);QXJ.shoot(f)});await p.waitForTimeout(3000);
console.log(JSON.stringify(await p.evaluate(()=>({boss:QXJ.G.boss,unl:QXJ.G.unl}))));
await p.click('#bUp');await p.waitForTimeout(600);await p.screenshot({path:'j_up.png'});await p.click('.buy');await p.waitForTimeout(300);await p.click('#dUp .x');
await p.evaluate(()=>QXJ.travel(3));await p.waitForTimeout(4000);await p.screenshot({path:'j_w4.png'});
await p.evaluate(()=>QXJ.travel(4));await p.waitForTimeout(4000);await p.screenshot({path:'j_w5.png'});
await p.click('#bWorld');await p.waitForTimeout(600);await p.screenshot({path:'j_worlds.png'});
console.log(errs.join('\n')||'no errors');await b.close()})()
