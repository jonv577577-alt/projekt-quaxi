const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:780},hasTouch:false});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('http://localhost:8767/jagd/index.html');await p.waitForTimeout(2500);await p.click('#mStart');await p.waitForTimeout(1500);
const st=()=>p.evaluate(()=>({x:+QXJ.frog.position.x.toFixed(1),z:+QXJ.frog.position.z.toFixed(1),yaw:+QXJ.camYaw.toFixed(2)}));
const drag=async(x0,y0,dx,dy,ms)=>{await p.mouse.move(x0,y0);await p.mouse.down();await p.mouse.move(x0+dx,y0+dy,{steps:4});await p.waitForTimeout(ms);await p.mouse.up();await p.waitForTimeout(300)};
let a=await st();await drag(90,620,0,-45,3000);let b2=await st();console.log('hoch',a,b2,'dz',(b2.z-a.z).toFixed(1));
a=b2;await drag(90,620,45,0,3000);b2=await st();console.log('rechts dx',(b2.x-a.x).toFixed(1),'dz',(b2.z-a.z).toFixed(1));
await p.screenshot({path:'j_ctrl1.png'});
// Kamera drehen (rechts wischen)
await drag(300,450,-150,0,200);b2=await st();console.log('yaw nach Wisch',b2.yaw);
a=await st();await drag(90,620,0,-45,3000);b2=await st();const dx=b2.x-a.x,dz=b2.z-a.z;console.log('hoch nach Drehung: Richtung',dx.toFixed(1),dz.toFixed(1),'erwartet ~',(-Math.sin(a.yaw)).toFixed(2),(-Math.cos(a.yaw)).toFixed(2));
await p.waitForTimeout(800);await p.screenshot({path:'j_ctrl2.png'});
console.log(errs.join('\n')||'no errors');await b.close()})()
