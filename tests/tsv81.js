const {chromium}=require('playwright');(async()=>{const url='http://localhost:8767/index.html';const A=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'];const errs=[];
const mk=async()=>chromium.launchPersistentContext('/tmp/claude-0/s/417579963316/scratchpad/pp'+Date.now()+Math.random(),{args:A,viewport:{width:390,height:780}});
const gG=p=>p.evaluate(()=>{const G=(()=>{for(const k of Object.keys(window))if(/^QX/.test(k)){try{const d=Object.getOwnPropertyDescriptor(window[k],'G');if(d)return window[k].G}catch(e){}}})();return {xp:G.xp,money:G.money,cur:G.cur,trip:!!G.trip,mk:G.mk?Object.values(G.mk.h).reduce((a,b)=>a+b,0):0}});
let c1=await mk();let p=await c1.newPage();p.on('pageerror',e=>errs.push('ERR '+e.message));await p.goto(url);await p.waitForTimeout(6000);
await p.evaluate(()=>{const G=(()=>{for(const k of Object.keys(window))if(/^QX/.test(k)){try{const d=Object.getOwnPropertyDescriptor(window[k],'G');if(d)return window[k].G}catch(e){}}})();G.xp=1500;G.money=777;G.cur=true;G.trip={d:3,dep:Date.now()+600000,arr:Date.now()+1200000,stay:1,ret:0,no:"QX121"};G.mk={p:{frsl:10},h:{frsl:5},cost:{frsl:50},t:Date.now(),seed:1};window.QX44&&0});
await p.evaluate(()=>{QX_WORLD.closeMenu&&QX_WORLD.closeMenu();document.getElementById('dNew').classList.remove('on')});
await p.evaluate(()=>QX_SAVE.svOpen());await p.waitForTimeout(500);await p.screenshot({path:'sv_dlg.png'});
const code=await p.evaluate(()=>QX_SAVE.svEncode());console.log('code len',code.length,code.slice(0,8));
await p.waitForTimeout(6000);
// IDB test: clear localStorage then reload
await p.evaluate(()=>{window.onbeforeunload=null});await p.evaluate(()=>new Promise(r=>setTimeout(r,21000)));await p.evaluate(()=>{localStorage.clear()});
await p.goto('about:blank');await p.goto(url);await p.waitForTimeout(9000);console.log('after IDB restore',JSON.stringify(await gG(p)));
await c1.close();
let c2=await mk();p=await c2.newPage();p.on('pageerror',e=>errs.push('ERR2 '+e.message));await p.goto(url+'#qx='+code);await p.waitForTimeout(11000);
console.log('new device via link',JSON.stringify(await gG(p)),'hash',await p.evaluate(()=>location.hash));await p.screenshot({path:'sv_after.png'});
// paste flow on third device
await c2.close();let c3=await mk();p=await c3.newPage();await p.goto(url);await p.waitForTimeout(6000);await p.evaluate(()=>{QX_WORLD.closeMenu&&QX_WORLD.closeMenu();document.getElementById('dNew').classList.remove('on')});
await p.evaluate(()=>QX_SAVE.svOpen());await p.click('#svLoad');await p.fill('#svTxt','Hier mein Spielstand: '+url+'#qx='+code);await p.click('#svGo');await p.waitForTimeout(10000);
console.log('paste',JSON.stringify(await gG(p)));await c3.close();
console.log(errs.slice(0,6).join('\n')||'no errors')})()
