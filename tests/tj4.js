const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const ctx=await b.newContext({viewport:{width:390,height:780}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('http://localhost:8767/jagd/index.html');await p.waitForTimeout(2500);await p.click('#mStart');await p.waitForTimeout(1000);
await p.evaluate(()=>{QXJ.G.coins=1e9;QXJ.G.unl=6;QXJ.hud()});
await p.click('#bShop');await p.waitForTimeout(500);await p.screenshot({path:'j_shop.png'});
for(const id of ['k1','k2','k12','k33','x2','k50','k45','k21','k22','x1'])await p.evaluate(id=>QXJ.buyItem(id,0),id);
await p.evaluate(()=>{QXJ.G.eq.hut='k50';QXJ.G.eq.brille='k21';QXJ.itApplyLook()});
await p.click('#dShop [data-close2]');await p.waitForTimeout(800);
console.log('weap',await p.evaluate(()=>QXJ.weap().n), 'coinBonus',await p.evaluate(()=>QXJ.IS('coin')));
const before=await p.evaluate(()=>QXJ.G.caught);await p.click('#weap');await p.waitForTimeout(1500);console.log('waffe fing',await p.evaluate(()=>QXJ.G.caught)-before);
await p.evaluate(()=>QXJ.cam.position.set(QXJ.frog.position.x,4,QXJ.frog.position.z+6));
await p.screenshot({path:'j_look.png'});
const lvl=await p.evaluate(()=>{QXJ.G.lvl=7;QXJ.G.caught=321;return 7});await p.waitForTimeout(1000);
// 1) Neu laden
await p.reload();await p.waitForTimeout(2500);console.log('reload',JSON.stringify(await p.evaluate(()=>({lvl:QXJ.G.lvl,c:QXJ.G.caught,items:Object.keys(QXJ.G.items).length,eq:QXJ.G.eq.hut}))));
// 2) Hauptspeicher gelöscht -> Backup
await p.evaluate(()=>localStorage.removeItem('quaxijagd1'));await p.reload();await p.waitForTimeout(3000);console.log('nach Löschen Haupt',JSON.stringify(await p.evaluate(()=>({lvl:QXJ.G.lvl,c:QXJ.G.caught}))));
// 3) beides gelöscht -> IndexedDB
await p.waitForTimeout(1200);await p.evaluate(()=>{localStorage.clear()});await p.reload();await p.waitForTimeout(3500);console.log('nach localStorage.clear',JSON.stringify(await p.evaluate(()=>({lvl:QXJ.G.lvl,c:QXJ.G.caught,items:Object.keys(QXJ.G.items).length}))));
// 4) Link auf neuem Gerät
const link=await p.evaluate(()=>location.origin+location.pathname+'#qj='+QXJ.svEnc());
const ctx2=await b.newContext({viewport:{width:390,height:780}});const p2=await ctx2.newPage();p2.on('pageerror',e=>errs.push('ERR2 '+e.message));await p2.goto(link);await p2.waitForTimeout(3500);console.log('link neues Gerät',JSON.stringify(await p2.evaluate(()=>({lvl:QXJ.G.lvl,c:QXJ.G.caught,items:Object.keys(QXJ.G.items).length}))));
console.log(errs.join('\n')||'no errors');await b.close()})()
