// Bogen: Halten spannt, Loslassen schießt, voller Zug trifft härter, Pfeile fallen und bleiben liegen
process.env.EGO=1;const {chromium}=require('playwright'),srv=require('./srv');(async()=>{const s=srv(9237),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await(await b.newContext({viewport:{width:240,height:360},serviceWorkers:'block'})).newPage();const err=[];p.on('pageerror',e=>err.push(e.stack.slice(0,300)));
await p.goto('http://localhost:9237/');await p.waitForFunction(()=>!$('go').disabled);await p.click('#go',{timeout:60000});
const R=await p.evaluate(async()=>{const o=[],t=(n,g,x)=>o.push([n,!!g,x??'']);$('vor').hidden=true;S=newState(1111);play();S.t=1.45;S.bew=1;EGO.gz=EGO.gel=1;paused=true;spawner=()=>{};for(let b=-12;b<13;b++)for(let a=-12;a<26;a++){const i=idx(80+a,84+b);Z.o[i]=0;Z.g[i]=G.GRASS}
 const neu=()=>{E.length=0;SH.length=0;WSP.L=[];DR.length=0;BOG.weg();IN.act=false;P.x=80*T+8;P.y=84*T+8;P.kx=P.ky=0;P.cd=P.sw=0;P.hp=P.stam=100;P.inv.fill(null);add('bogen',1);add('pfeil',30);P.sel=0;EGO.yaw=0;EGO.nick=0;NLAD=null};
 const lauf=(n,f)=>{for(let i=0;i<n;i++){paused=false;update(1/60);paused=true;f&&f(i)}};
 const puppe=x=>{const e=spawn('brecher',P.x+x,P.y);e.st='idle';e.hp=e.max=9999;return e};
 const mal=(halten,x)=>{let g=0;for(let k=0;k<6;k++){neu();const e=puppe(x);const x0=e.x;IN.act=true;lauf(halten,()=>{e.x=x0;e.y=P.y;e.st='idle'});const vor=SH.length;IN.act=false;lauf(70,()=>{e.x=x0;e.y=P.y;e.st='idle'});g+=9999-e.hp;if(k===0)t('schießt erst beim Loslassen ('+halten+')',vor===0,vor)}return g/6};
 const kurz=mal(3,60),voll=mal(55,60);t('Tippen schießt auch',kurz>0,kurz);t('voller Zug trifft härter',voll>kurz*1.25,[kurz|0,voll|0].join(' < '));
 neu();IN.act=true;lauf(300);t('wird schwer zu halten',SH.length+cnt('pfeil')<=30&&!BOG.an||cnt('pfeil')<30,cnt('pfeil'));
 neu();EGO.nick=.03;IN.act=true;lauf(50);IN.act=false;lauf(1);const q=WSP.L[0];t('Pfeil fliegt',!!q);const h=[];lauf(80,()=>{if(q.l>0)h.push(WSP.hoehe(q))});t('steigt und fällt',Math.max(...h)>h[0]+.005&&h.at(-1)<h[0],h.length);
 let lag=0;for(let k=0;k<20;k++){neu();EGO.nick=-.12;IN.act=true;lauf(50);IN.act=false;lauf(90);lag+=DR.some(d=>d.i==='pfeil')||cnt('pfeil')>29?1:0}t('die meisten Pfeile liegen noch da',lag>8&&lag<20,lag);
 neu();P.inv.forEach((e,i)=>{if(e&&e.i==='pfeil')P.inv[i]=null});IN.act=true;lauf(60);t('ohne Pfeile kein Spannen',!BOG.an&&!SH.length);
 neu();IN.act=true;lauf(20);add('axt',1);P.sel=P.inv.findIndex(e=>e&&e.i==='axt');lauf(2);t('Waffenwechsel bricht ab',!BOG.an);
 neu();Z.o[idx(81,84)]=OID.pine;IN.act=true;lauf(4);t('auch vor dem Baum wird gespannt, nicht gehackt',!!BOG.an);IN.act=false;Z.o[idx(81,84)]=0;
 neu();puppe(80);IN.act=true;lauf(55);for(let i=0;i<8;i++)REN.draw(.05);t('Sehne ist gezogen',SCH.zug>.3,SCH.zug);return o});
let bad=0;for(const[n,g,x]of R){console.log((g?'ok   ':'BAD  ')+n+' '+x);if(!g)bad++}if(process.env.OUT)await p.screenshot({path:process.env.OUT+'bogen2.png'});
await p.evaluate(()=>{IN.act=false;EGO.nick=.05;for(let i=0;i<14;i++){paused=false;update(1/60);paused=true}for(let i=0;i<3;i++)REN.draw(.02)});if(process.env.OUT)await p.screenshot({path:process.env.OUT+'bogen3.png'});
if(err.length){console.log('BAD  Fehler',err[0]);bad++}console.log(bad?bad+' Probleme':'ALLES OK');await b.close();s.close();process.exit(bad?1:0)})()
