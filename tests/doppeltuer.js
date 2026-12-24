// Doppeltüren: gehen zusammen auf und zu, Schleusen und fremd abgeschlossene Flügel bleiben für sich
process.env.EGO=1;const {chromium}=require('playwright'),srv=require('./srv');(async()=>{const s=srv(9238),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await(await b.newContext({viewport:{width:360,height:240},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const err=[];p.on('pageerror',e=>err.push(e.stack.slice(0,300)));
await p.goto('http://localhost:9238/');await p.waitForFunction(()=>!$('go').disabled);await p.click('#go',{timeout:60000});
const R=await p.evaluate(async()=>{const o=[],t=(n,g,x)=>o.push([n,!!g,x??'']);$('vor').hidden=true;S=newState(1111);play();S.t=1.45;S.bew=1;EGO.gz=EGO.gel=1;paused=true;spawner=()=>{};E.length=0;const I0=(x,y)=>idx(80+x,84+y),auf=(x,y)=>!!O[Z.o[I0(x,y)]].offen,tun=(x,y)=>zuTun(O[Z.o[I0(x,y)]],I0(x,y));
 const neu=()=>{Z.lock={};E.length=0;for(let y=-9;y<10;y++)for(let x=-9;x<10;x++){Z.o[I0(x,y)]=0;Z.g[I0(x,y)]=G.GRASS}P.x=80*T+8;P.y=90*T;P.hp=100};
 const reihe=(l,y=0,q)=>l.forEach((k,x)=>k&&setObj(q?I0(y,x):I0(x,y),k));
 for(const q of[0,1]){neu();reihe(['wall1','door','door','wall1'],0,q);const A=q?[0,1]:[1,0],B=q?[0,2]:[2,0];tun(...A);t('auf '+q,auf(...A)&&auf(...B));tun(...B);t('zu '+q,!auf(...A)&&!auf(...B))}
 neu();reihe(['wall1','door','wall1'],0);reihe(['wall1','door','wall1'],1);tun(1,0);t('Schleuse bleibt getrennt',auf(1,0)&&!auf(1,1));
 neu();reihe(['wall1','door','wall1'],0);tun(1,0);t('einzelne Tür',auf(1,0));
 neu();reihe(['wall1','door','btuer','wall1'],0);tun(1,0);t('verschiedene Türen getrennt',auf(1,0)&&!auf(2,0));
 neu();reihe(['wall1','door','door','wall1'],0);Z.lock[I0(2,0)]={k:'code',c:'7391'};tun(1,0);t('fremdes Schloss hält',auf(1,0)&&!auf(2,0));
 neu();reihe(['wall1','door','door','wall1'],0);Z.lock[I0(1,0)]={k:'code',c:'7391'};Z.lock[I0(2,0)]={k:'code',c:'7391'};tun(1,0);t('gleicher Code öffnet beide',auf(1,0)&&auf(2,0));
 P.x=(82)*T+8;P.y=84*T+8;tun(1,0);t('klemmt niemanden ein',!auf(1,0)&&auf(2,0));
 neu();reihe(['wall1','door','door','door','door','wall1'],0);tun(1,0);t('vier Türen: zwei Paare',auf(1,0)&&auf(2,0)&&!auf(3,0)&&!auf(4,0));
 neu();reihe(['wall1','door','door','wall1'],0);const n=E.length;for(const k of['btuer'])setObj(I0(1,0),k);t('Verstärken ändert nur eine',tuerZu(O[Z.o[I0(2,0)]])==='door'&&!auf(2,0));
 neu();reihe(['wall1','door','door','wall1','','wall2','btuer','btuer','wall2'],0);tun(6,0);P.x=84*T+8;P.y=88*T;EGO.yaw=-Math.PI/2;EGO.nick=0;REN.reset();return o});
let bad=0;for(const[n,g,x]of R){console.log((g?'ok   ':'BAD  ')+n+' '+x);if(!g)bad++}await p.waitForTimeout(800);await p.evaluate(()=>{for(let i=0;i<8;i++)REN.draw(.05)});if(process.env.OUT)await p.screenshot({path:process.env.OUT+'doppel.png'});
if(err.length){console.log('BAD  Fehler',err[0]);bad++}console.log(bad?bad+' Probleme':'ALLES OK');await b.close();s.close();process.exit(bad?1:0)})()
