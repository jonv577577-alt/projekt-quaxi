// Blut: Treffer, Lache, Fährte Verletzter, Wandspritzer, Grenze, Aufräumen, Tempo
process.env.EGO='1';process.env.QUER='1';const{chromium,devices}=require('playwright'),srv=require('./srv'),PO=+process.argv[2]||9791;
(async()=>{const s=srv(PO),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await(await b.newContext({...devices['iPhone 13 landscape'],deviceScaleFactor:1,serviceWorkers:'block'})).newPage();let F=0;const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(/^Blut/.test(m.text()))err.push(m.text())});
await p.goto('http://localhost:'+PO+'/');await p.waitForFunction(()=>!$('go').disabled);await p.evaluate(()=>$('go').click());await p.waitForTimeout(600);await p.waitForFunction(()=>!VORH.an,null,{timeout:60000});
const R=await p.evaluate(()=>{const A=[],t=(n,o,x)=>A.push([!!o,n,x]);$('vor').hidden=true;S=newState(1111);S.an={s:9};S.ank=null;play();VORH.ende();paused=true;spawner=()=>{};E.length=0;S.t=1.42;EGO.gel=1;EGO.q=.4;EGO.groesse();
 const X=80,Y=84,W=S.over.w;for(let b=-12;b<13;b++)for(let a=-12;a<13;a++){const j=idx(X+a,Y+b);setObj(j,0);Z.g[j]=G.DIRT}P.x=X*T;P.y=Y*T;BLUT.an();t('Flecken bereit',BLUT.m&&BLUT.m.length===4);
 const neu=(k,x,y)=>{E.length=0;const e=spawn(k,x,y);return e};BLUT.L=[];
 let e=neu('hirsch',P.x+4*T,P.y);e.hp=e.max=300;hurtMob(e,40,60,0);t('Treffer spritzt hinter dem Ziel auf den Boden',BLUT.L.length>=2&&BLUT.L.some(l=>l.x>e.x/T),BLUT.L.length);
 const n0=BLUT.L.length;for(let k=0;k<10;k++){e.x+=40;BLUT.t=0;BLUT.takt(.3);if(k===4)e.x=P.x}t('Leicht Verletzte tropfen nicht',BLUT.L.length===n0,BLUT.L.length-n0);
 e.hp=e.max*.3;e.x=P.x-60;BLUT.t=0;BLUT.takt(.3);for(let k=0;k<4;k++){e.x+=40;BLUT.t=0;BLUT.takt(.3)}t('Schwer Verletzte hinterlassen eine Fährte',BLUT.L.length-n0===4,BLUT.L.length-n0);
 e.hp=5;BOD.q=0;hurtMob(e,900,60,0);t('Lache unter dem Gefallenen',BLUT.L.some(l=>l.art===2));
 const n1=BLUT.L.length;e.x=P.x;E.length=0;Z.g[idx(X+2,Y)]=G.WATER;t('Kein Fleck auf Wasser',!BLUT.boden((X+2)*T+8,Y*T+8,[1,0,0],0,.3));t('Kein Fleck unter Wänden',(setObj(idx(X+3,Y),'wall2'),!BLUT.boden((X+3)*T+8,Y*T+8,[1,0,0],0,.3)));
 const w=BLUT.dazu({art:3,M:new THREE.Matrix4(),f:[1,0,0],i:idx(X+3,Y),id:Z.o[idx(X+3,Y)]});BLUT.t=0;BLUT.takt(.3);const da=BLUT.L.includes(w);setObj(idx(X+3,Y),0);BLUT.t=0;BLUT.takt(.3);t('Wandspritzer geht mit der Wand',da&&!BLUT.L.includes(w));
 for(let k=0;k<300;k++)BLUT.boden(P.x+Math.random()*60,P.y+Math.random()*60-90,[.1,0,0],k%3,.4);t('Nie mehr als die Grenze',BLUT.L.length===BLUT.MAX,BLUT.L.length);
 const a=performance.now();for(let k=0;k<40;k++){BLUT.neu=1;BLUT.takt(.001)}const ms=(performance.now()-a)/40;t('Neu ordnen kostet unter 2 ms',ms<2,ms.toFixed(2));
 S.play+=BLUT.DAU+5;BLUT.t=0;BLUT.takt(.3);t('Flecken trocknen weg',!BLUT.L.length,BLUT.L.length);BLUT.takt(.3);t('dann wird nichts mehr gezeichnet',BLUT.m.every(m=>!m.count));
 const z=neu('hai'in MOB?'hai':Object.keys(MOB).find(k=>MOB[k].sea),P.x+50,P.y);if(z){z.hp=50;hurtMob(z,5,9,0);t('Nichts im Meer',!BLUT.L.length)}
 const d=JSON.stringify(packState(S));t('Speicherstand bleibt frei davon',!/\"art\":/.test(d));return A});
for(const[o,n,x]of R){if(!o)F++;console.log(o?'ok  ':'BAD ',n,x===undefined?'':JSON.stringify(x))}if(err.length){F++;console.log('BAD  Fehler',err.slice(0,3).join(' | ').slice(0,400))}console.log(F?F+' FEHLER':'ALLES OK');await b.close();s.close();process.exit(F?1:0)})()
