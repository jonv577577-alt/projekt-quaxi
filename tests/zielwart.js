// Ziele, die auf Kiste oder Abwurf warten: Vertretung, sofort geschafft, kein Doppelzählen, eigene Wahl geht vor, Speichern.
const{chromium}=require('playwright'),srv=require('./srv');(async()=>{const s=srv(9988),b=await chromium.launch(),p=await(await b.newContext({serviceWorkers:'block'})).newPage();let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log((v?'ok   ':'BAD  ')+n,x)};p.on('pageerror',e=>{bad++;console.log('BAD Fehler '+e.message)});
await p.goto('http://localhost:9988/');await p.waitForFunction(()=>!$('go').disabled);const r=await p.evaluate(()=>{$('go').click();S=newState(77);play();paused=true;const o={},L=[];UI.done=t=>L.push(t);const wo=t=>Q.findIndex(q=>q[0].startsWith(t)),k=wo('Knack eine');S.q=k;S.zk=null;S.zd=[];quest();o.i=S.q===k;const v=curQ();o.statt=v[0];o.offen=(([a,b])=>a<b)(v[1]());o.zeile=anZiel(curQ())[0];
 S.zk={i:idx(80,80),s:0};o.kiste=curQ()[0];S.zk=null;
 // eigene Wahl geht vor
 S.zw='Überlebe zehn Tage';o.wahl=curQ()[0];S.zw=null;
 // Vertretung schaffen: zählt genau einmal, S.q bleibt stehen
 quest();const q=curQ(),f=q[1];q[1]=()=>[1,1];L.length=0;quest();quest();o.fertig=[L.join('|'),q[0],S.zd.filter(n=>n===q[0]).length,S.q===k];o.weiter=curQ()[0];S=unpackState({v:1,d:packState(S)});play();paused=true;o.geladen=[S.q===k,S.zd.includes(q[0]),curQ()[0]];
 // Kiste geknackt: es geht hinter dem Geschafften weiter
 S.st.zk=1;L.length=0;quest();o.nach=[S.q>k+1||Q[S.q][0]!==q[0],curQ()[0],L.filter(t=>t===q[0]).length];q[1]=f;
 const a=wo('Plündere einen');S.q=a;S.zd=[];S.air=null;o.abw=curQ()[0];S.air={i:9};o.abw2=curQ()[0];S.air=null;S.q=wo('Wehre einen');S.raz=null;o.ueb=curQ()[0];S.raz={st:'on',n:2};o.ueb2=curQ()[0];S.raz=null;
 let t0=performance.now();for(let n=0;n<200;n++)curQ();o.ms=(performance.now()-t0)/200;return o});
console.log(JSON.stringify(r));ok('Vertretung statt Warten',r.i&&!r.statt.startsWith('Knack')&&r.offen&&r.zeile.length>3);ok('Kiste da: wieder dran',r.kiste.startsWith('Knack'));ok('eigene Wahl geht vor',r.wahl==='Überlebe zehn Tage');ok('geschafft, genau einmal',r.fertig[0]===r.fertig[1]&&r.fertig[2]===1&&r.fertig[3]);ok('danach das nächste',r.weiter!==r.fertig[1]);ok('nach dem Laden gleich',r.geladen[0]&&r.geladen[1]&&r.geladen[2]===r.weiter);ok('Kiste geknackt: weiter ohne Doppel',r.nach[0]&&!r.nach[1].startsWith('Knack')&&r.nach[2]===0);ok('Abwurf genauso',!r.abw.startsWith('Plündere')&&r.abw2.startsWith('Plündere einen'));ok('Überfall genauso',!r.ueb.startsWith('Wehre')&&r.ueb2.startsWith('Wehre'));ok('billig',r.ms<.2,r.ms.toFixed(3)+' ms');
console.log(bad?bad+' Probleme':'ALLES OK');await b.close();s.close();process.exit(bad?1:0)})()
