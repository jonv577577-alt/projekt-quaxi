const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:780}});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.addInitScript(()=>{window.QX_NOSTORY=1});
await p.goto('http://localhost:8767/index.html');await p.waitForTimeout(5000);await p.evaluate(()=>{QX_WORLD.closeMenu();document.getElementById('dNew').classList.remove('on');QX44.G.stats.chests=0;QX_WORLD.frog.position.set(40,0,-30)});
for(let k=0;k<3;k++){await p.waitForTimeout(5000);
console.log(JSON.stringify(await p.evaluate(()=>{const T=THREE,cam=QX_V84.cam,f=QX_WORLD.frog,WP=QX_V83.WP,a=QX_V84.arrow,TR=QX_V84.TR;cam.updateMatrixWorld();a.updateMatrixWorld();
 const pr=v=>{const q=v.clone().project(cam);return[Math.round((q.x+1)*195),Math.round((1-q.y)*390)]};
 const m=a.children[0];const tip=m.localToWorld(new T.Vector3(0,1.15,0)),tail=m.localToWorld(new T.Vector3(0,-.55,0));
 const s3=TR.pts.length?(()=>{let L=TR.len,i=1;while(i<L.length-1&&L[i]<4)i++;return new T.Vector3(TR.pts[i][0],0,TR.pts[i][1])})():null;
 const wt=new T.Vector3(tip.x-tail.x,0,tip.z-tail.z).normalize(),wn=s3?new T.Vector3(s3.x-f.position.x,0,s3.z-f.position.z).normalize():null;
 return{frog:pr(f.position),target:WP.pos&&pr(new T.Vector3(WP.pos.x,0,WP.pos.z)),tip:pr(tip),tail:pr(tail),dotTipVsPath:wn&&+wt.dot(wn).toFixed(2),arrowVis:a.visible,count:QX_V84.mesh.count}})));}
await p.screenshot({path:'v84_c.png'});
console.log(errs.join('\n')||'no errors');await b.close()})()
