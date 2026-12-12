const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('http://localhost:8767/jagd/');await p.waitForTimeout(2500);
await p.click('#mStart');await p.waitForTimeout(1500);
await p.evaluate(()=>{const Q=window.QXJ;Q.G.tut=5;});
await p.waitForTimeout(800);await p.screenshot({path:'j7_game.png'});
const r=await p.evaluate(()=>{const Q=window.QXJ;Q.G.xp=0;Q.G.lvl=4;let n=0;for(let i=0;i<200&&Q.G.lvl<11;i++){Q.eatFly&&0;}
 // force level-ups via addXp exposure? use G directly
 return {hg:!!document.getElementById('hgb'),fov:Q.cam.fov}});
console.log(JSON.stringify(r));
// level up through xp: find addXp via eating flies
const lv=await p.evaluate(()=>{const Q=window.QXJ;Q.G.lvl=9;Q.G.xp=0;for(let i=0;i<50&&Q.G.lvl<11;i++)Q.addXp(5000);return {lvl:Q.G.lvl,items:Object.keys(Q.G.items)}});
console.log(JSON.stringify(lv));
await p.waitForTimeout(1200);await p.screenshot({path:'j7_toast.png'});
await p.evaluate(()=>window.QXJ.openWard());await p.waitForTimeout(900);await p.screenshot({path:'j7_ward.png'});
console.log(errs.join('\n')||'no errors');await b.close()})()
