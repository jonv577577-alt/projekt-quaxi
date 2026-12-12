const {chromium}=require('playwright');const fs=require('fs');(async()=>{const dir='/tmp/claude-0/s/417579963316/scratchpad/ud9';fs.rmSync(dir,{recursive:true,force:true});
const A=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'];const errs=[];
let c=await chromium.launchPersistentContext(dir,{args:A,viewport:{width:390,height:780}});let p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8767/jagd/');await p.waitForTimeout(2500);await p.click('#mStart');await p.waitForTimeout(1000);
await p.evaluate(()=>{const Q=window.QXJ;Q.addXp(20000);Q.G.coins=777;Q.G.caught=55;});
await p.mouse.click(300,400);await p.waitForTimeout(3000); // ein Tipp = sofort gespeichert
const url=p.url();const before=await p.evaluate(()=>({l:QXJ.G.lvl,c:QXJ.G.coins}));
// Stick-Drift: Joystick halten, dann Fenster verliert Fokus
await p.mouse.move(80,600);await p.mouse.down();await p.mouse.move(80,540);await p.waitForTimeout(300);
const held=await p.evaluate(()=>QXJ.frog.position.z);
await p.evaluate(()=>window.dispatchEvent(new Event('blur')));const z1=await p.evaluate(()=>QXJ.frog.position.z);await p.waitForTimeout(1500);const z2=await p.evaluate(()=>QXJ.frog.position.z);
await p.mouse.up();
console.log('drift moved after blur:',Math.abs(z2-z1).toFixed(2));
// pointerup außerhalb des Canvas (z.B. über Knopf)
await p.mouse.move(80,600);await p.mouse.down();await p.mouse.move(80,540);await p.waitForTimeout(200);
await p.evaluate(()=>window.dispatchEvent(new PointerEvent('pointerup',{pointerId:1})));
const z3=await p.evaluate(()=>QXJ.frog.position.z);await p.waitForTimeout(1500);const z4=await p.evaluate(()=>QXJ.frog.position.z);await p.mouse.up();
console.log('drift after lost pointerup:',Math.abs(z4-z3).toFixed(2));
await c.close();
c=await chromium.launchPersistentContext(dir,{args:A,viewport:{width:390,height:780}});p=await c.newPage();
await p.goto('http://localhost:8767/jagd/');await p.waitForTimeout(3000);
const after=await p.evaluate(()=>({l:QXJ.G.lvl,c:QXJ.G.coins}));await c.close();
console.log('url has save:',/#qj=QJ1\./.test(url));
// neues "App-Fenster" ohne Speicher, aber mit Adresse (wie In Safari öffnen)
const b=await chromium.launch({args:A});const q=await b.newPage({viewport:{width:390,height:780}});q.on('dialog',d=>{console.log('dialog:',d.message().slice(0,60));d.accept()});
await q.goto(url);await q.waitForTimeout(3000);const viaUrl=await q.evaluate(()=>({l:QXJ.G.lvl,c:QXJ.G.coins}));
// Startadresse mit Spielstand leitet weiter und nimmt ihn mit
const q2=await b.newPage();await q2.goto('http://localhost:8767/'+url.slice(url.indexOf('#')));await q2.waitForTimeout(500);
console.log(JSON.stringify({before,after,viaUrl}));console.log(errs.join('\n')||'no errors');await b.close()})()
