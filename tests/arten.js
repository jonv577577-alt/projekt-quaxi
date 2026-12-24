// Speicherformat: Karten mit ALLEN Objektarten müssen heil bleiben, Stände mit dem alten Zeichenfehler (bis 22) müssen gerettet werden
const {chromium,devices}=require('playwright'),srv=require('./srv');(async()=>{const s=srv(8895),b=await chromium.launch(),p=await(await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'})).newPage();let err=0;p.on('pageerror',e=>{err++;console.log('BAD',e.stack.slice(0,300))});await p.goto('http://localhost:8895/');await p.waitForFunction(()=>!$('go').disabled);
const r=await p.evaluate(async()=>{const o={},voll=()=>{S=newState(77);play();paused=true;const z=S.over;let i=150*S.over.w+5;for(let k=1;k<O.length;k++,i++)z.o[i]=k;return z.o.slice()},gl=(a,b)=>a.every((v,i)=>v===b[i]);
 o['Zeichen reichen für 255 Arten']=new Set(ABC).size===ABC.length&&ABC.length>=256&&!/[0-9]/.test(ABC);
 let v=voll();const R0=SAVE.rec(S);let d=unpackState(R0);o['alle '+(O.length-1)+' Arten auf einer Karte']=gl(v,d.over.o);
 SAVE.put('a',R0);o['aus dem Gerätespeicher']=gl(v,unpackState(SAVE.get('a')).over.o);const c=await SAVE.code(R0);o['über den Sicherungs-Code']=gl(v,unpackState(await SAVE.decode(c)).over.o);
 // alter Schreibfehler nachgestellt
 const alt=r=>{const q=JSON.parse(r.d);q.over.o.s=[...q.over.o.s].map(x=>ABC.indexOf(x)>=80?'undefined':x).join('');return{...r,d:JSON.stringify(q)}};
 const kf0=S.over.kf;delete S.over.kf;/* alte Stände schrieben die ganze Karte aus */const RA=SAVE.rec(S);S.over.kf=kf0;let kaputt=0;try{unpackState(alt(RA));}catch(e){kaputt=1}o['alter Stand öffnet wieder']=!kaputt;o['und ist vollständig']=!kaputt&&gl(v,unpackState(alt(RA)).over.o);
 // dieselbe überzählige Art mehrfach: Karte muss trotzdem aufgehen
 S.over.o[153*S.over.w+30]=S.over.o[153*S.over.w+33]=OID[O[O.length-1].id];v=S.over.o.slice();delete S.over.kf;try{d=unpackState(alt(SAVE.rec(S)));let n=0;v.forEach((x,i)=>{if(x!==d.over.o[i])n++});o['mehrfach: öffnet, verlorene Felder']=n}catch(e){o['mehrfach: öffnet']=false}return o});
for(const k in r)console.log(r[k]===true?'ok  ':r[k]===false?'BAD ':'    ',k,typeof r[k]==='boolean'?'':r[k]);console.log(err?'BAD Fehler':'keine Fehler');await b.close();s.close()})()
