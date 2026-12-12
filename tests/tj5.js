const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('http://localhost:8767/jagd/index.html');await p.waitForTimeout(2500);await p.click('#mStart');await p.waitForTimeout(800);
await p.evaluate(()=>{QXJ.G.tut=9;QXJ.G.coins=1e9;QXJ.G.unl=6;for(const id of['k22','k50','k21','k45'])QXJ.buyItem(id,0);QXJ.G.eq.hut='k50';QXJ.G.eq.brille='k21';QXJ.G.eq.ruecken='k45';QXJ.itApplyLook();QXJ.frog.position.set(0,0,30);QXJ.frog.rotation.y=0;QXJ.frog.userData.face=0;QXJ.camYaw=0.4});
await p.waitForTimeout(2500);await p.screenshot({path:'j_look2.png'});
const n=await p.evaluate(()=>{for(let i=0;i<5;i++){const f=QXJ.makeFly(0);f.home.set(QXJ.frog.position.x+2,0,QXJ.frog.position.z+1);f.g.position.set(QXJ.frog.position.x+2,1.5,QXJ.frog.position.z+1)}return QXJ.G.caught});
await p.waitForTimeout(200);await p.click('#weap');await p.waitForTimeout(1500);console.log('waffe fing',await p.evaluate(()=>QXJ.G.caught)-n);await p.screenshot({path:'j_weap.png'});
console.log(errs.join('\n')||'no errors');await b.close()})()
