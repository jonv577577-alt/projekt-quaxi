// Passt alles zusammen? Quelle und Nutzen jedes Gegenstands, Reihenfolge von Waffen, Rüstung und Zielen
const {chromium}=require('playwright');const srv=require('./srv');(async()=>{const s=srv(8878),b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('BAD',e.stack));await p.goto('http://localhost:8878/');await p.waitForFunction(()=>!$('go').disabled);await p.click('#go');
console.log(await p.evaluate(()=>{paused=true;const o=[],q={},n={},Qu=(i,t)=>(q[i]=q[i]||new Set).add(t),N=(i,t)=>(n[i]=n[i]||new Set).add(t);
 for(const r of REC){Qu(r.o,'bauen'+r.s);for(const k in r.c)N(k,'→'+r.o)}for(const x of O)if(x){for(const d of x.dr||[])Qu(d[0],x.id);for(const k in x.bd||{})N(k,'▣'+x.id)}for(const k in MOB)for(const d of MOB[k].dr||[])Qu(d[0],k);
 const L=typeof LOOT!=='undefined'?LOOT:null;if(L)for(const k in L)for(const e of L[k][2])Qu(e[0],'['+k+']');
 for(const k in I){if(I[k].am)N(I[k].am,'Munition')}
 o.push('LOOT gefunden: '+!!L);
 for(const k in I){const e=I[k];if(!q[k])o.push('ohne Quelle: '+k+' ('+e.n+')');if(!n[k]&&e.k==='mat')o.push('ohne Nutzen: '+k+' ('+e.n+')')}
 const z=(k,f)=>o.push(k+': '+Object.keys(I).filter(i=>I[i].k===k).sort((a,b)=>f(I[a])-f(I[b])).map(i=>I[i].n+' '+Math.round(f(I[i]))+'/r'+(I[i].r||0)+' ('+[...(q[i]||[])].join(',')+')').join(' | '));
 z('wep',e=>e.dmg/(e.cd||.4));z('gun',e=>e.dmg/(e.cd||.5)*(e.n2||e.pel||1));z('arm',e=>e.df*100);z('tool',e=>(e.pw||e.dmg||0));
 o.push('Ziele: '+Q.map((x,i)=>i+' '+x[0]).join(' | '));o.push('Bauen: '+BUILDS.filter(k=>OID[k]).map(k=>k+' '+JSON.stringify(O[OID[k]].bd)+' hp'+(O[OID[k]].hp||'-')).join(' | '));return o.join('\n')}));await b.close();s.close()})()
