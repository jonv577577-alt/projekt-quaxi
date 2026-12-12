const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:780},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.stack.slice(0,500)));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,300))});
await p.goto('http://localhost:8767/index.html');await p.waitForTimeout(5000);
await p.evaluate(()=>{QX_WORLD.closeMenu();document.getElementById('dNew').classList.remove('on');const n=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Berlin'}));const tgt=new Date(n);tgt.setMinutes(11,10,0);if(tgt<n)tgt.setHours(tgt.getHours()+1);window.QX_BAOFF=tgt-n;const G=QX_WORLD.G||window.G;});
await p.evaluate(()=>{try{QX_WORLD.G.money=Math.max(QX_WORLD.G.money||0,200);QX_WORLD.G.cur=true}catch(e){}});
console.log('enter',await p.evaluate(()=>QX_BAAPI.baEnter()));await p.waitForTimeout(9000);
console.log('on',await p.evaluate(()=>QX_BA.on+' ok '+QX_BA.ok+' railY '+QX_BA.railY+' trains '+QX_BA.trains.length+' M '+Object.keys(QX_BA.M).join(',')));
await p.screenshot({path:'bahn1.png'});
console.log('ticket',await p.evaluate(()=>QX_BAAPI.baTicket('rb')));await p.waitForTimeout(8000);
console.log('st',await p.evaluate(()=>QX_BA.st+' trains '+QX_BA.trains.map(t=>Math.round(t.x)).join(',')));
await p.screenshot({path:'bahn2.png'});
await p.waitForTimeout(30000);console.log('st2',await p.evaluate(()=>QX_BA.st+' '+(QX_BA.ride?Math.round(QX_BA.ride.x):'')));
await p.waitForTimeout(12000);await p.screenshot({path:'bahn3.png'});console.log('st3',await p.evaluate(()=>QX_BA.st+' '+(QX_BA.ride?Math.round(QX_BA.ride.x)+' v'+QX_BA.ride.v.toFixed(1):'')));
console.log(errs.join('\n')||'no errors');await b.close()})()
