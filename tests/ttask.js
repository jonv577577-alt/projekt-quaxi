const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const land=process.argv[2]==='land';const p=await b.newPage({viewport:land?{width:844,height:390}:{width:390,height:780},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));
await p.goto('file:///home/user/quaxi/welt/index.html');await p.waitForTimeout(5000);await p.evaluate(()=>{const G=QX44.G;G.story=G.story||{seen:{},fund:0,fin:0};G.story.seen.intro=1;window.QX_NOSTORY=1});await p.evaluate(()=>{QX_WORLD.closeMenu();document.getElementById('dNew').classList.remove('on');QX44.G.cur=1;QX44.G.money=500});
await p.click('#bPhone');await p.waitForTimeout(600);await p.screenshot({path:'task_home.png'});
await p.click('.phApp[data-a="0"]');await p.waitForTimeout(500);await p.screenshot({path:'task_cats.png'});
console.log('cats',await p.evaluate(()=>[...document.querySelectorAll('#phBody [data-c]')].map(e=>e.textContent).join(' | ')));
await p.click('#phBody [data-c="0"]');await p.waitForTimeout(400);await p.screenshot({path:'task_geld.png'});
await p.click('#phBack');await p.waitForTimeout(300);console.log('back->',await p.evaluate(()=>document.getElementById('phTitle').textContent));
await p.click('#phBody [data-c="4"]');await p.waitForTimeout(300);console.log('reisen',await p.evaluate(()=>document.querySelectorAll('#phBody [data-t]').length));
await p.click('#phBack');await p.click('#phBody [data-c="9"]');await p.waitForTimeout(300);console.log('alle',await p.evaluate(()=>document.querySelectorAll('#phBody [data-t]').length));
await p.click('#phBack');await p.click('#phBody [data-c="0"]');await p.waitForTimeout(300);await p.click('#phBody [data-t="1"]');await p.waitForTimeout(3000);
console.log('after tap',await p.evaluate(()=>({open:document.getElementById('phone').classList.contains('on'),log:[...document.querySelectorAll('#log > div')].slice(-2).map(e=>e.textContent).join(' / ')})));
await p.screenshot({path:'task_after.png'});console.log(errs.join('\n')||'no errors');await b.close()})()
