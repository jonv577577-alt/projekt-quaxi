const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.addInitScript(()=>{window.QX_NOSTORY=1;const RD=Date;const off=(12-new RD().getHours())*3600e3;class D extends RD{constructor(...a){if(a.length)super(...a);else super(RD.now()+off)}static now(){return RD.now()+off}};window.Date=D});
await p.goto('http://localhost:8767/index.html');await p.waitForTimeout(5000);await p.evaluate(()=>{QX_WORLD.closeMenu();document.getElementById('dNew').classList.remove('on');QX44.G.story=QX44.G.story||{};QX44.G.story.seen={intro:1};QX44.G.stats.chests=0;QX_WORLD.frog.position.set(40,0,-30)});
await p.waitForTimeout(12000);
const r=await p.evaluate(()=>{const WP=QX_V83.WP,TR=QX_V84.TR,f=QX_WORLD.frog;const m=QX_V84.mesh;
 // Pfeilspitze in Weltkoordinaten
 const am=[...document.querySelectorAll('canvas')].length; let tip=null;try{const T=THREE;const arrow=QX_V84.arrow}catch(e){}
 const last=TR.pts[TR.pts.length-1];const first=TR.pts[Math.min(3,TR.pts.length-1)];
 return {key:WP.key,pos:WP.pos&&[WP.pos.x|0,WP.pos.z|0],frog:[f.position.x|0,f.position.z|0],ok:TR.ok,tiles:TR.tiles&&TR.tiles.length,total:TR.total|0,count:m&&m.count,end:last&&[last[0]|0,last[1]|0],first:first&&[first[0]|0,first[1]|0]}});
console.log(JSON.stringify(r));
await p.screenshot({path:'v84_a.png'});
await p.evaluate(()=>{document.getElementById('mmap').classList.add('big')});await p.waitForTimeout(1200);await p.screenshot({path:'v84_map.png'});
await p.evaluate(()=>{document.getElementById('mmap').classList.remove('big');QX_WORLD.frog.position.set(-60,0,10)});await p.waitForTimeout(4000);
console.log(JSON.stringify(await p.evaluate(()=>({pos:QX_V83.WP.pos&&[QX_V83.WP.pos.x|0,QX_V83.WP.pos.z|0],frog:[QX_WORLD.frog.position.x|0,QX_WORLD.frog.position.z|0],ok:QX_V84.TR.ok,total:QX_V84.TR.total|0,count:QX_V84.mesh.count}))));
await p.screenshot({path:'v84_b.png'});
console.log(errs.join('\n')||'no errors');await b.close()})()
