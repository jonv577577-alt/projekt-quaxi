// Möbel, Geräte und Türen mit dem Hammer mitnehmen: alles kommt zurück und folgt gleich als Vorschau
process.env.EGO='1';process.env.QUER='1';
const {chromium,devices}=require('playwright'),srv=require('./srv');let bad=0;const ok=(n,v,x)=>{console.log((v?'ok   ':'BAD  ')+n+(x!==undefined?' '+JSON.stringify(x):''));if(!v)bad++};
(async()=>{const s=srv(9977),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await(await b.newContext({...devices['iPhone 13 landscape'],deviceScaleFactor:1,serviceWorkers:'block'})).newPage();p.on('pageerror',e=>{bad++;console.log('FEHLER',e.stack.slice(0,400))});
await p.goto('http://localhost:9977/');await p.waitForFunction(()=>!$('go').disabled);
const r=await p.evaluate(()=>{const o=[],t=(n,v,x)=>o.push([n,!!v,x]);startNew();S=newState(1111);play();$('vor').hidden=true;S.t=1.4;S.q=20;spawner=()=>{};E.length=0;DR.length=0;const X=tx(P.x),Y=tx(P.y);for(let y=-8;y<9;y++)for(let x=-8;x<9;x++){const i=idx(X+x,Y+y);if(Z.o[i])setObj(i,0);Z.g[i]=G.GRASS}P.x=X*16+8;P.y=Y*16+8;EGO.yaw=0;EGO.nick=-.6;
 const i=idx(X+2,Y),blick=()=>{EGO.yaw=0;EGO.nick=-.6;UI.startBuild('x');EGO.neu=1;REN.draw(.016);const f=EGO.zielFeld();build.tx=f[0];build.ty=f[1];const g=hamZiel();window.BF=[f[0]-X,f[1]-Y,g&&g.o.id,Z.o[i]];return g&&g.i===i};
 for(const id of['chest','ofen','bench','tisch','door']){const bd=O[OID[id]].bd;P.inv.fill(null);setObj(i,id);O[OID[id]].box&&(Z.box[i]=[]);delete Z.hp[i];if(!blick()){t(id+': Hammer sieht es',0,BF);setObj(i,0);continue}
  const h=hamListe(),q=h.L.find(q=>q.k==='mit');t(id+': Mitnehmen steht im Ring',q&&q.geht);mitnehmen();t(id+': weg und alles zurück',!Z.o[i]&&(cnt('a_'+id)===1||Object.keys(bd).every(k=>cnt(k)===bd[k])),P.inv.filter(e=>e).map(e=>[e.i,e.q]));t(id+': Vorschau folgt',build&&build.id===id,build&&build.id);
  REN.draw(.016);const g=ghost();if(g&&g.ok){EGO.setz();t(id+': wieder aufgestellt',!cnt('a_'+id)&&Object.keys(bd).every(k=>k==='schrott'||!cnt(k)),P.inv.filter(e=>e).map(e=>[e.i,e.q]));setObj(g.i,0);delete Z.box[g.i]}else if(id!=='door')t(id+': Platz frei',0,g&&g.why);UI.endBuild()}
 setObj(i,'chest');Z.box[i]=[{i:'holz',q:3}];blick();let q=hamListe().L.find(q=>q.k==='mit');t('volle Kiste geht nicht',q&&!q.geht,q&&q.why);
 Z.box[i]=[];Z.hp[i]=O[OID.chest].hp*.5;blick();q=hamListe().L.find(q=>q.k==='mit');t('beschädigt geht nicht',q&&!q.geht,q&&q.why);
 delete Z.hp[i];delete Z.box[i];setObj(i,'wall1');blick();t('Wände nicht',!hamListe().L.some(q=>q.k==='mit'));
 // große Teile bleiben beim Abreißen
 setObj(i,'chest');Z.box[i]=[];blick();hamRing();t('Ring offen',RING.an);return o});
for(const q of r)ok(...q);await p.waitForTimeout(300);await p.screenshot({path:(process.env.OUT||'')+'mitnehmen.png'});console.log(bad?bad+' FEHLER':'ALLES OK');await b.close();s.close();process.exit(bad?1:0)})();
