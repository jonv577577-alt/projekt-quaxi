const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const ctx=await b.newContext({viewport:{width:390,height:780},geolocation:{latitude:47.79,longitude:9.1},permissions:['geolocation']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
const days=[...Array(7)].map((_,i)=>{const d=new Date(Date.now()+i*864e5);return d.toISOString().slice(0,10)});
const hours=[...Array(168)].map((_,i)=>{const d=new Date(new Date().setMinutes(0,0,0)+i*36e5-36e5);return d.toISOString().slice(0,13)+':00'});
const fc={current:{temperature_2m:3.4,apparent_temperature:0.8,weather_code:2,wind_speed_10m:12,relative_humidity_2m:81,is_day:1},hourly:{time:hours,temperature_2m:hours.map((_,i)=>3+Math.sin(i/4)*3),weather_code:hours.map((_,i)=>[0,2,3,61,71][i%5]),precipitation_probability:hours.map((_,i)=>i%5*15)},daily:{time:days,weather_code:[2,61,3,0,71,95,45],temperature_2m_max:[5,7,4,6,2,8,3],temperature_2m_min:[-1,2,0,-2,-4,1,-1],sunrise:days.map(d=>d+'T08:01'),sunset:days.map(d=>d+'T16:37'),precipitation_probability_max:[10,80,30,0,60,90,20]}};
await p.route('https://api.open-meteo.com/**',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(fc)}));
await p.route('https://api.bigdatacloud.net/**',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({city:'Überlingen'})}));
await p.route('https://geocoding-api.open-meteo.com/**',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({results:[{name:'Paris',latitude:48.85,longitude:2.35,country:'Frankreich',admin1:'Île-de-France'}]})}));
await p.goto('http://localhost:8767/index.html');await p.waitForTimeout(8000);
await p.evaluate(()=>{QX_WORLD.closeMenu();document.getElementById('dNew').classList.remove('on');QX_WORLD.G.cur=1;QX_WORLD.G.money=200});
console.log('worldWX',await p.evaluate(()=>JSON.stringify(QX_WORLD.G.wxloc)), await p.evaluate(()=>document.getElementById('wwxT')&&document.getElementById('wwxT').textContent));
await p.evaluate(()=>{document.getElementById('phone').classList.add('on');QX_V80.phWetter()});await p.waitForTimeout(1500);await p.screenshot({path:'wx1.png'});
await p.fill('#wxQ','Par');await p.waitForTimeout(1200);await p.click('.wxR');await p.waitForTimeout(1500);await p.screenshot({path:'wx2.png'});
console.log('places',await p.evaluate(()=>JSON.stringify(QX_WORLD.G.wxplaces)));
await p.evaluate(()=>document.getElementById('phone').classList.remove('on'));
// talk loop guard
console.log('guard',await p.evaluate(()=>{const W=QX_WORLD;const n=W.NPCS.find(x=>!x.shop&&x.mesh.visible);const tl=QX_V80.TALKLOG;tl[n.id]=[Date.now()-5000,Date.now()-2000];return JSON.stringify({too:QX_V80.talkTooOften(n)})}));
// away mode
const r=await p.evaluate(async()=>{const G=QX_WORLD.G;delete G.order;await QX_QB2.handle("geh angeln");const a=!!G.order;await QX_QB2.handle("wenn ich weg bin geh angeln");const b2=G.order&&G.order.lbl;const m=G.awayMode;await QX_QB2.handle("geh in die mine");const c=G.order&&G.order.lbl;await QX_QB2.handle("wenn ich weg bin mach was du willst");return JSON.stringify({normalCmdStored:a,awayOrder:b2,mode:m,afterMine:c,afterFree:[G.awayMode,!!G.order]})});console.log(r);
console.log('freeSim',await p.evaluate(()=>{const r=QX_OFF.offSim(120);return JSON.stringify(r.acts)}));
console.log(errs.join('\n')||'no errors');await b.close()})()
