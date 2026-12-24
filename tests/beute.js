// Mittlere Spielphase: Was bringt eine volle Runde durch alle Orte, was kosten Ziele, Rezepte und Baupläne?
const {chromium,devices}=require('playwright'),srv=require('./srv'),PO=8893;
(async()=>{const s=srv(PO),b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>console.log('BAD',e.stack.slice(0,400)));await p.goto('http://localhost:'+PO+'/');await p.waitForFunction(()=>!$('go').disabled);await p.click('#go');
console.log(await p.evaluate(()=>{paused=true;const out=[],N=12,sum={},ort={};
for(let k=1;k<=N;k++){S=newState(k*991,1);play();paused=true;for(let i=0;i<Z.o.length;i++){const o=O[Z.o[i]];if(!o||!o.box||['own','grave','boss'].includes(o.box))continue;let q='Wildnis',d=26;for(const e of Z.poi){const h=hyp(i%Z.w-e.x,(i/Z.w|0)-e.y);if(h<d){d=h;q=e.k}}ort[q]=ort[q]||{n:0};ort[q].n++;for(const e of rollLoot(o.box,RNG(k*7+i*31),0)){sum[e.i]=(sum[e.i]||0)+e.q;ort[q][e.i]=(ort[q][e.i]||0)+e.q}}}
out.push('Beute einer vollen Runde (Schnitt aus '+N+' Welten): '+Object.entries(sum).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(v/N).toFixed(1)).join(', '));
for(const k in ort)out.push('  '+k+': Behälter '+(ort[k].n/N).toFixed(1)+' | '+Object.entries(ort[k]).filter(e=>e[0]!=='n').sort((a,b)=>b[1]-a[1]).slice(0,9).map(([a,v])=>a+' '+(v/N).toFixed(1)).join(', '));
out.push('Baupläne zusammen: '+REC.reduce((a,r)=>a+(r.bp||0),0)+' Schrott: '+REC.filter(r=>r.bp).map(r=>r.o+' '+r.bp).join(', '));
const ko={};for(const r of REC)for(const k in r.c)ko[k]=(ko[k]||0)+r.c[k];out.push('Alles einmal herstellen: '+JSON.stringify(ko));
const S0=S;out.push('Ziele:');Q.forEach((q,i)=>{let z='';try{z=JSON.stringify(q[1]())}catch(e){z='?'}out.push(i+' '+q[0]+' '+z+' | '+q[2])});return out.join('\n')}));await b.close();s.close()})()
