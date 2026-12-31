// Schlafsäcke im Team: aufwachen beim Freund
process.env.EGO='1';process.env.QUER='1';const {chromium,devices}=require('playwright'),srv=require('./srv');const PO=9790;(async()=>{let bad=0;const ok=(n,v,z='')=>{if(!v)bad++;console.log(v?'ok':'BAD',n,z)};
const s=srv(PO),b=await chromium.launch(process.env.EGO?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{}),alle=[],er=[];
const neu=async n=>{const c=await b.newContext({...devices['iPhone 13'+(process.env.EGO?' landscape':'')],deviceScaleFactor:1,serviceWorkers:'block'});await c.exposeFunction('_post',(k,m,ich)=>{for(const q of alle)q.evaluate(([k,m,ich])=>window._bc&&_bc(k,m,ich),[k,m,ich]).catch(()=>{})});
 await c.addInitScript(()=>{window.NETZTEST=1;const L=new Set();window._bc=(k,m,ich)=>{for(const q of L)if(q.k===k&&q.onmessage)q.onmessage({data:JSON.parse(m)})};window.BroadcastChannel=class{constructor(k){this.k=k;L.add(this)}postMessage(m){_post(this.k,JSON.stringify(m),'')}close(){L.delete(this)}}});
 const p=await c.newPage();p.on('pageerror',e=>er.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|404/.test(m.text()))er.push(n+': '+m.text().slice(0,300))});await p.goto('http://localhost:'+PO+'/');await p.waitForFunction(()=>!$('go').disabled,null,{timeout:20000});alle.push(p);return p};
const w=ms=>new Promise(r=>setTimeout(r,ms));
{alle.length=0;const A=await neu('A'),B=await neu('B');for(const p of[A,B])await p.evaluate(()=>{startNew();$('vor').hidden=true;S.bew=1;spawner=()=>{};S.t=1.4;S.an={s:9};SAVE.now(S)});await w(400);
 await A.evaluate(()=>{S.ups=[];const a=tx(P.x),b=tx(P.y);for(let y=-14;y<15;y++)for(let x=-20;x<21;x++){const j=idx(a+x,b+y);Z.o[j]=0;Z.g[j]=G.GRASS}S.over.poi=S.over.poi.filter(o=>hyp(o.x-a,o.y-b)>40);Z.live=buildLights();setInterval(()=>{for(const e of E)if(!e.sp)e.gone=1},50)});
 const code=await A.evaluate(async()=>{NET.name='Anna';await NET.host();return NET.code});await B.evaluate(async c=>{NET.name='Ben';await NET.bei(c)},code);await w(1500);
 ok('Verbunden',await B.evaluate(()=>NET.n===1&&S.over.w>0));
 const ort=await A.evaluate(()=>{const a=tx(P.x)+5,b=tx(P.y)+3,i=idx(a,b);setObj(i,'bed');P.bed=i;P.bedz=0;P.bedw=0;SCHLAF.merk(i,0,0);return{i,a,b}});await w(4500);
 const tot=()=>B.evaluate(async()=>{P.bodZ=1e9;P.x-=600;P.hp=0;die('Test');const da=()=>$('dlg').open&&dead&&/gestorben/.test($('dlg').textContent);for(let k=0;k<200&&!da();k++)await new Promise(r=>setTimeout(r,100));if(!da())return['kein Fenster',dead,P.hp,paused,$('dlg').open].map(String);return[...$('dlg').querySelectorAll('.btns button')].map(b=>b.textContent)});
 const auf=t=>B.evaluate(async t=>{const b=[...$('dlg').querySelectorAll('.btns button')].find(b=>b.textContent.includes(t));if(!b)return null;b.click();await new Promise(r=>setTimeout(r,600));return[dead,P.hp>0,tx(P.x),tx(P.y),P.bed,(P.sb||[]).length]},t);
 let k=await tot();ok('Ohne Team nur der Strand',k.length===1&&!k.join().includes('Anna'),k.join('|'));ok('Aufgewacht',(await auf(k[0])||[1])[0]===false);
 await A.evaluate(()=>TEAM.einladen([...NET.sp.keys()][0]));await w(900);await B.evaluate(()=>TEAM.antwort(1));await w(1500);ok('Beide im Team',(await A.evaluate(()=>TEAM.ich()))>0&&(await B.evaluate(()=>TEAM.ich()))>0);
 // Wegpunkte teilen sich im Team: Karte, Kompass, Löschen
 await A.evaluate(()=>{S.wp=[];UI.open('map');wpSetz(tx(P.x)+30,tx(P.y)-12)});await w(1200);
 const wp=await B.evaluate(()=>{const n=REN.kompass().length;UI.open('map');const e=document.querySelector('.wp.te');const r=[TWP.da().length,n,e&&e.textContent,e&&e.getBoundingClientRect().width>0];return r});await B.waitForTimeout(500);await B.screenshot({path:(process.env.OUT||'/tmp/')+'teamkarte.png'});ok('Annas Wegpunkt steht auf Bens Karte und im Kompass',wp[0]===1&&wp[1]===1&&wp[2]==='Anna'&&wp[3],JSON.stringify(wp));
 await A.evaluate(()=>{wpWeg(0);UI.close()});await w(1000);ok('Gelöscht ist er auch bei Ben weg',await B.evaluate(()=>{UI.close();return TWP.da().length===0&&REN.kompass().length===wpL().length}));
 k=await tot();ok('Im Team steht Annas Schlafsack zur Wahl',k.some(t=>t.startsWith('Bei Anna'))&&k.some(t=>/Strand/.test(t)),k.join('|'));
 const g=await B.evaluate(()=>{const r=[...$('dlg').querySelectorAll('.btns button')].map(b=>b.getBoundingClientRect());return r.every(q=>q.top>=0&&q.bottom<=innerHeight&&q.height>=36)});ok('Alle Knöpfe im Bild',g);await B.screenshot({path:(process.env.OUT||'/tmp/')+'teambett.png'});
 let q=await auf('Bei Anna');ok('Am Schlafsack des Freundes aufgewacht',!!q&&!q[0]&&q[1]&&Math.abs(q[2]-ort.a)<3&&Math.abs(q[3]-ort.b)<3,JSON.stringify([q,ort]));ok('Der Platz bleibt seiner',!!q&&q[4]==null&&q[5]===0,JSON.stringify(q));
 // Schlafsack weg: er steht nicht mehr zur Wahl
 await A.evaluate(o=>{setObj(o.i,0)},ort);await B.waitForFunction(()=>TBETT.da().length===0,null,{timeout:20000}).catch(()=>{});k=await tot();ok('Abgebauter Schlafsack fehlt',!k.join().includes('Anna'),k.join('|'));await auf(k[0]);
 // Andersherum: Der Gast legt einen aus, der Gastgeber sieht ihn. Nach dem Verlassen nicht mehr
 const bo=await B.evaluate(()=>{const i=idx(tx(P.x)+4,tx(P.y)+2);NET.bau=1;setObj(i,'bed');NET.bau=0;P.bed=i;P.bedz=0;P.bedw=0;SCHLAF.merk(i,0,0);return i});await A.waitForFunction(()=>TBETT.da().length>0,null,{timeout:20000}).catch(()=>{});
 ok('Gastgeber sieht den Schlafsack des Gasts',await A.evaluate(i=>TBETT.da().some(([n,b])=>n==='Ben'&&b[0]===i),bo));await B.evaluate(()=>TEAM.verlassen());await w(1200);ok('Ohne Team wieder zu',await A.evaluate(()=>TBETT.da().length===0));
}
ok('Keine Fehler',!er.length,er.join(' | ').slice(0,500));console.log(bad?'FEHLER '+bad:'ALLES OK');await b.close();s.close&&s.close();process.exit(bad?1:0)})();
