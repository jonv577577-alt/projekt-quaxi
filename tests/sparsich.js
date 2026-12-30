// Rasches Speichern: gleicher Inhalt wie der vollständige Vergleich, auch bei Änderungen weit weg, und schnell genug
const {chromium,devices}=require('playwright'),PO=8972,srv=require('./srv');(async()=>{const s=srv(PO),b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13 landscape'],serviceWorkers:'block'}),p=await c.newPage(),F=[];p.on('pageerror',e=>F.push(e.message));await p.goto('http://localhost:'+PO+'/',{timeout:90000});await p.waitForFunction(()=>!$('go').disabled,null,{timeout:90000});
const r=await p.evaluate(()=>{const R={};S=newState(1111);P=S.p;Z=S.over;oben(1);oben(2);const W=S.over.w;clearInterval(0);
 const rasch=()=>{KSP.rasch=1;try{return packState(S)}finally{KSP.rasch=0}},voll=()=>packState(S),mess=f=>{const L=[];for(let j=0;j<9;j++){const t=performance.now();f();L.push(performance.now()-t)}return L.sort((a,b)=>a-b)[4]};
 rasch();R['Neue Welt gleich']=rasch()===voll();const z=RNG(5),rs=()=>z()*W*W|0;
 for(let k=0;k<400;k++){const x=(P.x>>4)+(z()*80-40|0),y=(P.y>>4)+(z()*80-40|0),i=Math.max(0,y)*W+Math.max(0,x);(z()<.5?S.over:S.ups[0]).o[i]=z()<.3?0:1+(z()*200|0);if(z()<.3)S.ups[1].g[i]=G.WOOD}
 R['Haus in der Nähe gleich']=rasch()===voll();
 for(let k=0;k<200;k++){const i=rs();setObj(i,z()<.5?'wall2':0);setGround(rs(),G.WOOD)}R['Weit weg über setObj gleich']=rasch()===voll();
 // Zusammenhängende Flächen über die Streifengrenze hinweg
 const i0=(16*100-1)*W+W-40;for(let k=0;k<200;k++)setObj(i0+k,'wall3');R['Über die Streifengrenze gleich']=rasch()===voll();
 for(let k=0;k<200;k++)S.over.o[i0+k]=kBasis(S.over.saat,W,S.over.kf).o[i0+k];R['Zurückgebaut gleich']=(()=>{const a=unpackState({v:1,d:rasch()}),v=unpackState({v:1,d:voll()});return a.over.o.every((q,i)=>q===v.over.o[i])})();
 // Heimlich weit weg geändert: spätestens nach einer Runde dabei
 const w=rs();S.over.o[w]=OID.wall3;for(let k=0;k<70;k++)kWander();R['Wandernder Rest findet alles']=rasch()===voll();
 const u=unpackState({v:1,d:rasch()});R['Laden bringt dieselbe Karte']=[u.over,...u.ups].every((q,j)=>{const m=[S.over,...S.ups][j];return q.o.every((v,i)=>v===m.o[i])&&q.g.every((v,i)=>v===m.g[i])});
 S=newState(1112);P=S.p;Z=S.over;oben(1);oben(2);for(let y=-10;y<10;y++)for(let x=-10;x<10;x++){const i=((P.y>>4)+y)*W+(P.x>>4)+x;S.over.o[i]=OID.wall2;S.ups[0].g[i]=G.WOOD;S.ups[1].g[i]=G.WOOD}rasch();const a=mess(rasch),d=mess(voll);R['Deutlich schneller ('+a.toFixed(1)+' statt '+d.toFixed(1)+' ms)']=a<d*.4;return R});let ok=1;for(const k in r){console.log((r[k]?'ok  ':'BAD ')+k);ok&=r[k]}if(F.length){console.log('FEHLER',F);ok=0}console.log(ok?'ALLES OK':'NICHT OK');await b.close();s.close();process.exit(ok?0:1)})()
