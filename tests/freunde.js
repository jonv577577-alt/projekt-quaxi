// Zwei bis drei Geräte (eigene Speicher) spielen auf einer Insel. Statt Internet dient der Testprozess als Leitung.
const {chromium,devices}=require('playwright'),srv=require('./srv');const MODI=process.argv[2]?[process.argv[2]]:['mit','gegen'],PO=MODI[0]==='gegen'?8972:8971;(async()=>{let bad=0;const ok=(n,v,z='')=>{if(!v)bad++;console.log(v?'ok':'BAD',n,z)};
const s=srv(PO),b=await chromium.launch(process.env.EGO?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{}),alle=[],er=[];
const neu=async n=>{const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1,serviceWorkers:'block'});await c.exposeFunction('_post',(k,m,ich)=>{for(const q of alle)q.evaluate(([k,m,ich])=>window._bc&&_bc(k,m,ich),[k,m,ich]).catch(()=>{})});
 await c.addInitScript(()=>{window.NETZTEST=1;const L=new Set();window._bc=(k,m,ich)=>{for(const q of L)if(q.k===k&&q.onmessage)q.onmessage({data:JSON.parse(m)})};window.BroadcastChannel=class{constructor(k){this.k=k;L.add(this)}postMessage(m){_post(this.k,JSON.stringify(m),'')}close(){L.delete(this)}}});
 const p=await c.newPage();p.on('pageerror',e=>er.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|404/.test(m.text()))er.push(n+': '+m.text().slice(0,300))});await p.goto('http://localhost:'+PO+'/');await p.waitForFunction(()=>!$('go').disabled,null,{timeout:20000});alle.push(p);return p};
const w=ms=>new Promise(r=>setTimeout(r,ms));
for(const modus of MODI){alle.length=0;const A=await neu('A'),B=await neu('B');
 await A.evaluate(()=>{startNew()});await B.evaluate(()=>{startNew()});await w(400);
 for(const p of[A,B])await p.evaluate(()=>{$('vor').hidden=true;S.bew=1;spawner=()=>{};S.t=1.4;S.an={s:9};SAVE.now(S)});
 const heim=await B.evaluate(()=>({gid:S.gid,x:P.x}));
 await A.evaluate(()=>{const i=idx(tx(P.x)+3,tx(P.y));setObj(i,'chest');Z.box[i]=[{i:'gold',q:7}];window.K=i;setObj(idx(tx(P.x)+3,tx(P.y)+2),'door');S.ups=[];for(let y=-9;y<10;y++)for(let x=-14;x<8;x++){const j=idx(tx(P.x)+x,tx(P.y)+y);if(!Z.o[j]||!O[Z.o[j]].st)Z.o[j]=0;Z.g[j]=G.GRASS}Z.live=buildLights();setInterval(()=>{for(const e of E)if(e.m.prey&&!e.sp)e.gone=1},50)});
 const code=await A.evaluate(async m=>{NET.name='Anna';await NET.host(m);return NET.code},modus);ok(modus+' Code',/^[A-Z2-9]{5}$/.test(code),code);
 const f=await B.evaluate(async()=>{NET.name='Ben';try{await NET.bei('ZZZZZ')}catch(e){return e.message}}).catch(e=>e.message);ok(modus+' falscher Code meldet sich',/antwortet nicht/.test(f),f);
 await B.evaluate(async c=>{NET.name='Ben';await NET.bei(c)},code);await w(1500);
 const g=()=>Promise.all([A,B].map(p=>p.evaluate(()=>({n:NET.n,sp:[...NET.sp.values()].map(s=>[s.name,Math.round(s.e.x),Math.round(s.e.y),s.e.weg]),x:P.x,y:P.y,sum:[S.over,...(S.ups||[])].map(nSumme),t:S.t,E:E.map(e=>[e.k,e.gh||0,e.nid,Math.round(e.hp)]),DR:DR.map(d=>[d.i,d.q]),hp:P.hp}))));
 let[a,c]=await g();ok(modus+' sehen sich',a.sp[0]?.[0]==='Ben'&&c.sp[0]?.[0]==='Anna'&&!a.sp[0][3],JSON.stringify([a.sp,c.sp]));ok(modus+' Welt gleich',a.sum.join()===c.sum.join());ok(modus+' Uhr gleich',Math.abs(a.t-c.t)<.02);
 await B.evaluate(()=>{P.x+=20;P.y+=6});await w(900);[a,c]=await g();ok(modus+' Bewegung kommt an',Math.hypot(a.sp[0][1]-c.x,a.sp[0][2]-c.y)<4,JSON.stringify([a.sp[0],c.x,c.y]));
 // Bauen, Kiste, Beute
 const bau=await B.evaluate(()=>{const i=idx(tx(S.over.sx)-3,tx(S.over.sy)-2);NET.bau=1;setObj(i,'wall2');NET.bau=0;Z.hp[i]=50;const l=Z.box[Object.keys(Z.box).find(k=>Z.box[k].some?.(e=>e.i==='gold'&&e.q===7))];l[0].q=3;drop('holz',5,P.x+60,P.y+60);return i});await w(1200);
 const r=await A.evaluate(i=>[O[Z.o[i]]?.id,Z.hp[i],Z.box[K]?.[0]?.q,DR.filter(d=>d.i==='holz').length,(Z.ow||{})[i]],bau);ok(modus+' Bau und Kiste kommen an',r[0]==='wall2'&&r[1]===50&&r[2]===3&&r[3]===1,JSON.stringify(r));
 await A.evaluate(()=>{const d=DR.find(d=>d.i==='holz');P.x=d.x;P.y=d.y});await w(1500);const h=await Promise.all([A,B].map(p=>p.evaluate(()=>[cnt('holz'),DR.filter(d=>d.i==='holz').length])));ok(modus+' Beute nur einmal',h[0][0]===5&&!h[0][1]&&!h[1][1],JSON.stringify(h));
 // Gegner von A: B trifft ihn, er stirbt bei beiden
 await A.evaluate(()=>{const e=spawn('schlurf',P.x-70,P.y-50);e.m={...e.m,sp:0,dmg:0}});await w(600);await A.evaluate(()=>{for(const e of E)e.schl=0});const gh=await B.evaluate(()=>{const e=E.find(e=>e.gh&&e.k==='schlurf');if(!e)return 0;const v=S.st.kill;hurtMob(e,12,0,0);return[e.k,e.hp,v]});ok(modus+' Gegner als Geist',gh&&gh[0]==='schlurf',JSON.stringify(gh));await w(400);const l=await A.evaluate(()=>E.filter(e=>!e.gh&&!e.m.prey).map(e=>[e.hp,e.max]));ok(modus+' Treffer kommt an',l[0]&&l[0][0]<l[0][1],JSON.stringify(l));
 await B.evaluate(()=>{const e=E.find(e=>e.gh&&e.k==='schlurf');hurtMob(e,400,0,0)});await w(700);const tot=await Promise.all([A,B].map(p=>p.evaluate(()=>[E.filter(e=>!e.m.prey).length,DEAD.length,S.st.kill])));ok(modus+' Tod bei beiden',!tot[0][0]&&!tot[1][0]&&tot[0][1]===1&&tot[1][1]===1&&tot[1][2]===1,JSON.stringify(tot));
 // Gegner von A greift B an
 await B.evaluate(()=>{/* weg von der Testkiste, die sonst den Weg versperrt */P.x=S.over.sx;P.y=S.over.sy});await w(900);await A.evaluate(()=>{spawn('schlurf',NET.sp.values().next().value.v.x-30,NET.sp.values().next().value.v.y);P.x=S.over.sx-200;P.y=S.over.sy;E.forEach(e=>{e.st='chase';e.schl=0})});await B.evaluate(()=>{P.hp=100;P.arm=null});let min=100;for(let k=0;k<24&&min>99;k++){await w(500);min=await B.evaluate(()=>P.hp)}ok(modus+' Gegner greift den Gast an',min<100,min);await A.evaluate(()=>{for(const e of E)if(!e.sp)e.gone=1});
 // Spieler treffen
 await A.evaluate(()=>{P.hp=100;P.inv0=0});await B.evaluate(()=>{const e=NET.sp.values().next().value.e;hurtMob(e,40,0,0)});await w(500);const pv=await A.evaluate(()=>P.hp);ok(modus+' Schaden unter Spielern',pv<95,pv);
 if(modus==='gegen'){const q=await A.evaluate(i=>{const v=[fremd(i),fremd(K)];return v},bau);ok('fremdes Eigentum erkannt',q[0]&&!q[1],q.join())}
 // Gast speichert nie in a/b, Rückkehr nach Hause
 const sp=await B.evaluate(()=>{SAVE.now(S);SAVE.push(true);return[SAVE.local().gid,!!localStorage.getItem(LK+'gast:'+S.gast.gid)]});ok(modus+' eigener Stand unberührt',sp[0]===heim.gid&&sp[1],sp.join());
 [a,c]=await g();ok(modus+' Welt am Ende gleich',a.sum.join()===c.sum.join());if(process.env.EGO)for(const[n,p]of[['A',A],['B',B]])await p.screenshot({path:(process.env.OUT||'')+'fr_'+modus+n+'.png'});
 await B.evaluate(()=>NET.ende(''));await w(500);const z=await B.evaluate(()=>[S.gid,!!S.gast,NET.n,reT]);ok(modus+' wieder daheim',z[0]===heim.gid&&!z[1]&&!z[2],JSON.stringify(z));const n=await A.evaluate(()=>[NET.sp.size,NET.n]);ok(modus+' Gastgeber merkt es',n[0]===0&&n[1]===1,n.join());
 // Zweiter Besuch: Figur ist noch da
 await B.evaluate(async c=>{NET.name='Ben';await NET.bei(c)},code);await w(400);const zw=await B.evaluate(()=>[S.st.kill,cnt('verband')]);ok(modus+' Figur beim zweiten Besuch',zw[0]>=1&&zw[1]===3,zw.join());
 await A.evaluate(()=>NET.ende('zu'));await w(700);const e=await B.evaluate(()=>[S.gid,NET.n,$('dlg').open]);ok(modus+' Insel zu, Gast daheim',e[0]===heim.gid&&!e[1]&&e[2],e.join());for(const p of[A,B])await p.context().close()}
ok('ohne Fehler',!er.length,[...new Set(er)].join(' | ').slice(0,900));await b.close();s.close();console.log(bad?'FEHLER '+bad:'ALLES OK');process.exit(0)})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,600));process.exit(1)})
