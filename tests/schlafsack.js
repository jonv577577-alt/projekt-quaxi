// Nach dem Tod in der eigenen Base aufwachen, mehrere Schlafsäcke, Bett weg, alter Spielstand
const {chromium}=require('playwright');const srv=require('./srv');(async()=>{const s=srv(9318),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await(await b.newContext({viewport:{width:390,height:700},hasTouch:true,isMobile:true,serviceWorkers:'block'})).newPage();const F=[];p.on('pageerror',e=>F.push(e.stack.slice(0,300)));
await p.goto('http://localhost:9318/');await p.waitForFunction(()=>!$('go').disabled);await p.click('#go',{timeout:60000});await p.waitForFunction(()=>S&&P);
await p.evaluate(()=>{$('vor').hidden=true;S=newState(4242);play();S.bew=1;spawner=()=>{};E=[];window.leer=(x,y)=>{for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){setObj(idx(x+a,y+b),0);Z.g[idx(x+a,y+b)]=G.GRASS}return idx(x,y)};window.ist=i=>S.in===0&&hyp(P.x/T-.5-i%S.over.w,P.y/T-.5-(i/S.over.w|0))<2.2;
 window.setz=(i,id)=>{setObj(i,id);P.bed=i;P.bedz=S.fz;P.bedw=S.wo||0;SCHLAF.liste()};window.weg=()=>{P.x=100*T;P.y=70*T;E=[]}});
const tod=async k=>{await p.evaluate(()=>{P.bodZ=1e9;die("Test")});await p.waitForFunction(()=>$('dlg').open,null,{timeout:8000});const n=await p.evaluate(()=>[...$('dlg').querySelectorAll('button')].map(b=>b.textContent));await p.evaluate(k=>[...$('dlg').querySelectorAll('button')].at(k).click(),k);await p.waitForFunction(()=>!$('dlg').open&&!dead);return n};
const ok=(n,v,x='')=>console.log(v?'ok ':'BAD',n,x);
let n=await tod(0);ok('ohne Schlafsack: nur Aufwachen',n.length===1&&n[0]==='Aufwachen',n);
await p.evaluate(()=>{window.bA=leer(70,84);window.bB=leer(90,96);setz(bA,'bed');weg()});n=await tod(0);ok('ein Schlafsack: in der Base',await p.evaluate(()=>ist(bA)),n);
await p.evaluate(()=>{setz(bB,'bed2');weg()});n=await tod(0);ok('zwei: zuletzt gesetzter zuerst',n.length===3&&await p.evaluate(()=>ist(bB)),n);
await p.evaluate(()=>weg());await tod(1);ok('zwei: anderer wählbar',await p.evaluate(()=>ist(bA)));
await p.evaluate(()=>{weg();setObj(bA,0)});await tod(0);ok('gemerkter ist weg: anderer zählt',await p.evaluate(()=>ist(bB)));
await p.evaluate(()=>weg());await tod(-1);ok('Strand wählbar',await p.evaluate(()=>hyp(P.x-S.over.sx,P.y-S.over.sy)<60));
await p.evaluate(()=>{delete P.sb;P.bed=null;weg()});await tod(0);ok('alter Stand: Bett wird gefunden',await p.evaluate(()=>ist(bB)));
await p.evaluate(()=>{weg();P.bodZ=1e9,die('Test')});ok('Neuladen im Todesbild: wacht am Bett',await p.evaluate(()=>{const q=unpackState(SAVE.cur);return hyp(q.p.x/T-.5-bB%S.over.w,q.p.y/T-.5-(bB/S.over.w|0))<2.2&&q.p.sb.length>0}));
ok('keine Fehler',!F.length,F);await b.close();s.close();process.exit(0)})()
