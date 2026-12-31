process.env.EGO='1';process.env.QUER='1';
// Gemeinsam bauen: Teile, Ausbau, Einsturz und Abriss kommen beim anderen genauso an.
// Zwei Geräte (eigene Speicher) spielen auf einer Insel. Statt Internet dient der Testprozess als Leitung.
const {chromium,devices}=require('playwright'),srv=require('./srv');const MODI=['mit'],PO=8872;(async()=>{let bad=0;const ok=(n,v,z='')=>{if(!v)bad++;console.log(v?'ok':'BAD',n,z)};
const s=srv(PO),b=await chromium.launch(1?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{}),alle=[],er=[];
const neu=async n=>{const c=await b.newContext({...devices['iPhone 13'+(1?' landscape':'')],deviceScaleFactor:1,serviceWorkers:'block'});await c.exposeFunction('_post',(k,m,ich)=>{for(const q of alle)q.evaluate(([k,m,ich])=>window._bc&&_bc(k,m,ich),[k,m,ich]).catch(()=>{})});
 await c.addInitScript(()=>{window.NETZTEST=1;const L=new Set();window._bc=(k,m,ich)=>{for(const q of L)if(q.k===k&&q.onmessage)q.onmessage({data:JSON.parse(m)})};window.BroadcastChannel=class{constructor(k){this.k=k;L.add(this)}postMessage(m){_post(this.k,JSON.stringify(m),'')}close(){L.delete(this)}}});
 const p=await c.newPage();p.on('pageerror',e=>er.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|404/.test(m.text()))er.push(n+': '+m.text().slice(0,300))});await p.goto('http://localhost:'+PO+'/');await p.waitForFunction(()=>!$('go').disabled,null,{timeout:20000});alle.push(p);return p};
const w=ms=>new Promise(r=>setTimeout(r,ms));
for(const modus of MODI){alle.length=0;const A=await neu('A'),B=await neu('B');
 await A.evaluate(()=>{startNew()});await B.evaluate(()=>{startNew()});await w(400);
 for(const p of[A,B])await p.evaluate(()=>{$('vor').hidden=true;S.bew=1;spawner=()=>{};S.t=1.4;S.an={s:9};SAVE.now(S)});
 const heim=await B.evaluate(()=>({gid:S.gid,x:P.x}));
 await A.evaluate(()=>{const i=idx(tx(P.x)+3,tx(P.y));setObj(i,'chest');Z.box[i]=[{i:'gold',q:7}];window.K=i;setObj(idx(tx(P.x)+3,tx(P.y)+2),'door');S.ups=[];for(let y=-9;y<10;y++)for(let x=-14;x<8;x++){const j=idx(tx(P.x)+x,tx(P.y)+y);if(!Z.o[j]||!O[Z.o[j]].st)Z.o[j]=0;Z.g[j]=G.GRASS}Z.live=buildLights();setInterval(()=>{for(const e of E)if(e.m.prey&&!e.sp)e.gone=1},50)});
 const code=await A.evaluate(async m=>{NET.name='Anna';await NET.host();return NET.code});ok(modus+' Code',/^[A-Z2-9]{5}$/.test(code),code);
 await B.evaluate(async c=>{NET.name='Ben';await NET.bei(c)},code);await w(1500);
 for(const p of[A,B])await p.evaluate(()=>{window.lage=()=>JSON.stringify([S.over,...(S.ups||[])].map(z=>['mb','mw','mr','mx'].map(k=>Object.entries(z[k]||{}).map(([i,e])=>[+i,e.s,e.k||0,e.q||0,e.d||0]).sort((a,b)=>a[0]-b[0]))));window.feld=()=>{let a=0;for(const z of[S.over,...(S.ups||[])])for(const k in S.over.mb||{})for(const j of MOD.fl(z,+k,3))a=(a*31+z.o[j]*7+z.g[j])|0;return a};
  window.G1=(id,x,y,a,n,f=0)=>{P.x=x;P.y=y;S.fz=f;Z=zone(f);SPR.h=SPR.v=SPR.luft=0;EGO.yaw=a;EGO.nick=n;UI.startBuild(id);MOD.zt=0;const g=MOD.ziel();return MOD.setz()?g.i:g.why}});
 const vergleich=async n=>{let a,c,k=0;for(;k<16;k++){await w(300);[a,c]=await Promise.all([A,B].map(p=>p.evaluate(()=>[lage(),feld()])));if(a[0]===c[0]&&a[1]===c[1]&&k>1)break}ok(n,a[0]===c[0]&&a[1]===c[1],k*300+' ms '+(a[0]===c[0]?a[0].length:a[0].slice(0,300)+' | '+c[0].slice(0,300)))};
 const r=await B.evaluate(()=>{P.inv.fill(null);['holz','stein','metall','hqm'].forEach((k,n)=>{P.inv[n+6]={i:k,q:999}});const X=P.x-20,Y=P.y+20;for(let y=-9;y<10;y++)for(let x=-9;x<10;x++){const j=idx(tx(X)+x,tx(Y)+y);if(Z.o[j])setObj(j,0)}P.x=X;P.y=Y;const f=G1('m_fund',X,Y,0,-.5);if(typeof f==='string')return[f];const W=S.over.w,cx=(f%W+.5)*16,cy=((f/W|0)+.5)*16;window.F0=f;window.CX=cx;window.CY=cy;return[f,G1('m_wand',cx,cy,Math.PI/2,-.1),G1('m_wand',cx,cy,-Math.PI/2,-.1),G1('m_tuer',cx,cy,Math.PI,-.1),G1('m_deck',cx,cy,0,.5)]});ok('Gast baut',r.length===5&&r.every(q=>typeof q==='number'),JSON.stringify(r));
 await vergleich('Bau vom Gast kommt genauso an');
 await A.evaluate(()=>{MOD.ausbau;P.inv.fill(null);['holz','stein','metall','hqm'].forEach((k,n)=>{P.inv[n+6]={i:k,q:999}});const k=Object.keys(S.over.mw).filter(k=>!S.over.mw[k].n)[0];MOD.ausbau({f:0,a:'w',i:+k},2)});await vergleich('Ausbau vom Gastgeber kommt an');
 await B.evaluate(()=>{const k=Object.keys(S.over.mw).filter(k=>!S.over.mw[k].n)[1];MOD.ausbau({f:0,a:'w',i:+k},3)});await vergleich('Ausbau vom Gast kommt an');
 await B.evaluate(()=>{for(const k of Object.keys(S.over.mw).filter(k=>!S.over.mw[k].n).slice(0,2))MOD.weg(0,'w',+k);MOD.pruefe()});await vergleich('Abriss vom Gast kommt an');
 await A.evaluate(()=>{const k=+Object.keys(S.over.mw).find(k=>!S.over.mw[k].n);onZ(S.over,()=>weg(k+(S.over.mw[k].q?S.over.w:1)));MOD.pflege();MOD.pruefe()});await vergleich('Einsturz beim Gastgeber kommt an');const l=await A.evaluate(()=>[Object.values(S.over.mw||{}).filter(w=>!w.n).length,Object.keys((S.ups[0]||{}).mb||{}).length]);ok('Ohne Wände keine Decke',!l[0]&&!l[1],JSON.stringify(l));
}
ok('keine Fehler',!er.length,er.join(' | ').slice(0,900));console.log(bad?bad+' BAD':'ALLES OK');await b.close();s.close();process.exit(bad?1:0)})()
