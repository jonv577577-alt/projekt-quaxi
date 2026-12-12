const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.addInitScript(()=>{window.QX_NOSTORY=1;const RD=Date;const off=(12-new RD().getHours())*3600e3;class D extends RD{constructor(...a){if(a.length)super(...a);else super(RD.now()+off)}static now(){return RD.now()+off}};window.Date=D});
await p.goto('http://localhost:8767/index.html');await p.waitForTimeout(5000);await p.evaluate(()=>{QX_WORLD.closeMenu();document.getElementById('dNew').classList.remove('on');QX44.G.stats.chests=0});
const spots=[[60,40],[-40,-60],[20,-70],[-70,-20]];
for(let i=0;i<spots.length;i++){await p.evaluate(s=>QX_WORLD.frog.position.set(s[0],0,s[1]),spots[i]);await p.waitForTimeout(3500);
 console.log(JSON.stringify(await p.evaluate(()=>{const T=THREE,m=QX_V84.mesh,TR=QX_V84.TR,WP=QX_V83.WP;const M=new T.Matrix4(),v=new T.Vector3();let bad=0;const N=96,S=2,H=N*S/2;
  // tile + passability via path tiles
  for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);v.setFromMatrixPosition(M);const tx=Math.floor((v.x+H)/S),tz=Math.floor((v.z+H)/S);if(!QX_V84.free(tx,tz))bad++}
  return{frog:[QX_WORLD.frog.position.x|0,QX_WORLD.frog.position.z|0],pos:WP.pos&&[WP.pos.x|0,WP.pos.z|0],ok:TR.ok,count:m.count,bad,depth:m.material.depthTest}})));
 await p.screenshot({path:'v84g_'+i+'.png'})}
console.log(errs.join('\n')||'no errors');await b.close()})()
