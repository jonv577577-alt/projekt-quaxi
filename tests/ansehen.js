// Man öffnet und sammelt, was man ansieht, und nie durch eine Wand
process.env.EGO='1';process.env.QUER='1';const {chromium}=require('playwright'),srv=require('./srv'),PO=8990;let F=0;const ok=(t,b,x='')=>{console.log(b?'OK ':'FEHLER ',t,JSON.stringify(x));if(!b)F++};
(async()=>{const s=srv(PO),b=await chromium.launch(),p=await(await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:'block'})).newPage();p.on('pageerror',e=>{console.log('pageerror',e.message,(e.stack||'').slice(0,300));F++});await p.goto('http://localhost:'+PO+'/');await p.waitForFunction(()=>!$('go').disabled);
const r=await p.evaluate(()=>{$('vor').hidden=true;S=newState(1111);play();S.bew=1;S.an={s:9};spawner=()=>{};E=[];paused=true;REN.draw=()=>{};const X=tx(P.x),Y=tx(P.y),leer=()=>{for(let y=Y-5;y<=Y+5;y++)for(let x=X-5;x<=X+5;x++){setObj(idx(x,y),0);Z.g[idx(x,y)]=G.GRASS}},steh=(a,x=X,y=Y)=>{P.x=x*T+8;P.y=y*T+8;EGO.yaw=a;EGO.nick=0},c=()=>{const c=context();return c&&c.i!=null?c.i-idx(X,Y):null},o={};
 leer();setObj(idx(X+2,Y),'chest');steh(0);o.vorn=c();steh(Math.PI);o.hinten=c();
 setObj(idx(X+1,Y),'wall2');steh(0);o.wand=c();leer();setObj(idx(X+1,Y-1),'chest');setObj(idx(X+1,Y+1),'chest');steh(-Math.PI/4);o.links=c();steh(Math.PI/4);o.rechts=c();o.zl=idx(X+1,Y-1)-idx(X,Y);o.zr=idx(X+1,Y+1)-idx(X,Y);
 // Kiste in der Ecke neben Wänden bleibt erreichbar, Tür auch
 leer();for(let q=-2;q<=2;q++){setObj(idx(X+2,Y+q),'wall2');setObj(idx(X+q,Y-2),'wall2')}setObj(idx(X+1,Y-1),'chest');steh(-Math.PI/4);o.ecke=c();setObj(idx(X+2,Y),'door');steh(0);o.tuer=c();
 leer();setObj(idx(X+2,Y),'twig');steh(0);o.ast=harvestTarget()===idx(X+2,Y);setObj(idx(X+1,Y),'wall2');o.astw=harvestTarget()===idx(X+2,Y);
 // Unter den Füßen geht immer
 leer();setObj(idx(X,Y),'chest');steh(2);o.fuss=c();o.st=Object.keys(OID).filter(k=>/ast|stick/.test(k));return o});
ok('Kiste vor mir',r.vorn===2,r);ok('Kiste im Rücken nicht',r.hinten===null);ok('nicht durch die Wand',r.wand===null);ok('zwei Kisten: die angesehene',r.links===r.zl&&r.rechts===r.zr);ok('Kiste in der Ecke',r.ecke===r.zl);ok('Tür geht',r.tuer===2);ok('Äste nur ohne Wand davor',r.ast&&!r.astw);ok('unter den Füßen',r.fuss===0);
console.log(F?'FEHLER '+F:'ALLES OK');await b.close();s.close();process.exit(F?1:0)})().catch(e=>{console.log('FEHLER',e.message.slice(0,500));process.exit(1)});
