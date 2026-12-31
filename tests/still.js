// Ruhige Insel: kein Patrouillenhubschrauber, keine Bosse, und wer auf einen schießt, hat nicht alle am Hals. node still.js [port]
process.env.EGO='1';process.env.QUER='1';const {chromium}=require('playwright'),PO=+(process.argv[2]||9931),s=require('./srv')(PO);let bad=0;
const ok=(n,v,z='')=>{if(!v)bad++;console.log((v?'ok   ':'BAD  ')+n+' '+z)};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:844,height:390}});p.on('pageerror',e=>{bad++;console.log('FEHL',e.message)});
 await p.goto('http://localhost:'+PO+'/');await p.waitForFunction(()=>!$('go').disabled);
 await p.evaluate(()=>{S=newState(7);S.an=null;play();paused=true;UI.close&&UI.close();P.inv0=1e9;S.mod=S.mod||{s:1}});
 const r=await p.evaluate(()=>{const o={};const lauf=(t,dt=.1)=>{for(let k=0;k<t/dt;k++)update(dt)};
  // Hubschrauber: Tag 12 mittags, Gewehr in der Hand, zwei Minuten
  S.t=12.35;lauf(120,.2);o.hub=!PHB;
  // Alle Bosse aus allen Räumen
  const arten=z=>(z.mobs||[]).map(m=>m.k),B=['boss','brutm','hueter','steiger','koloss','fuerst','arzt','yeti','spzr'];o.tief=[];for(const n of[1,2,3,5,6,10,15]){const z=genTiefe(n,77+n);if(arten(z).some(k=>B.includes(k))||!['runen','halt'].includes(z.za))o.tief.push(n+':'+z.za);if(n%5===0&&!z.o.some(x=>x===OID.tschatz))o.tief.push(n+' ohne Schatz')}
  const zahl=q=>E.filter(q).length;
  // Vier Wachen dicht beieinander: Schuss auf eine
  const leer=()=>{E=[]};leer();const wa=[];S.t=12.4;let X=P.x+140,Y=P.y;for(let a=0;a<60;a++){const w=a*.1;X=P.x+Math.cos(w)*140;Y=P.y+Math.sin(w)*140;let f=1;for(let u=-3;u<4&&f;u++)for(let v=-3;v<4&&f;v++)if(boxHit(X+u*12,Y+v*12,6))f=0;if(f)break}
  for(let k=0;k<4;k++){const e=spawn('schuetze',X+(k%2)*34,Y+(k>>1)*34);e.wache=1;e.lo=1;wa.push(e)}hurtMob(wa[0],8,0,0);let mx=0;for(let k=0;k<50;k++){update(.1);mx=Math.max(mx,wa.filter(e=>e.zo).length)}o.wachen=mx;o.wach0=!!wa[0].zo||wa[0].st==='chase';
  // Überlebende: Dreiergruppe
  leer();MS.e.clear();const g=S.ms.l.find(m=>MS.bande(m).length>=2),B2=MS.bande(g);const es=B2.map((m,k)=>MS.koerper(m,X+k*160,Y));hurtMob(es[0],8,0,0);o.ms=es.filter(e=>e.bo>S.play).length;o.ms0=es[0].bo>S.play;
  leer();MS.e.clear();
  const n6=[];for(let k=0;k<6;k++){const e=spawn('schuetze',X+k*14,Y);n6.push(e)}laerm(X,Y);o.laerm=n6.filter(e=>e.st==='chase').length;leer();
  o.ziele=Q.map(q=>q[0]).filter(n=>/Wärter|Brandmeister|Bärin|Spähpanzer|Hubschrauber/.test(n));o.gauf=GAUF.map(q=>q[0]).filter(n=>/Wärter|Bärin|panzer/.test(n));o.erf=ERF.map(e=>e[2]+e[3]).filter(n=>/hubschrauber|panzer |Bärin/i.test(n));
  o.nameneinmal=Q.length===new Set(Q.map(q=>q[0])).size;return o});
 ok('kein Patrouillenhubschrauber',r.hub);ok('Schlund ohne Bosse, Schatz alle fünf Ebenen',!r.tief.length,r.tief.join(' '));
 ok('Wache getroffen: sie wehrt sich',r.wach0);ok('höchstens zwei von vier Wachen',r.wachen>=1&&r.wachen<=2,r.wachen);
 ok('Überlebender wehrt sich allein',r.ms0&&r.ms===1,r.ms);ok('Lärm lockt höchstens zwei',r.laerm<=2,r.laerm);
 ok('Ziele, Aufträge und Abzeichen ohne Bosse',!r.ziele.length&&!r.gauf.length&&!r.erf.length,JSON.stringify([r.ziele,r.gauf,r.erf]));ok('Zielnamen eindeutig',r.nameneinmal);
 // Alter Stand: erledigte Bosse bleiben erledigt, Ziele wandern mit
 const a=await p.evaluate(()=>{S.zd=['Besiege den Wärter im Bunker'];S.zw='Zerstöre den Spähpanzer';S.qv=17;S.st.panz=1;zielUmzug();return[S.zd.includes('Öffne den Tresor im Bunker'),!/Spähpanzer/.test(S.zw||''),S.q<=Q.length]});ok('alte Stände ziehen um',a.every(Boolean),a.join());
 // Bunker und Mine: Räume betreten, Kiste öffnet ohne Boss
 const c=await p.evaluate(()=>{E=[];const v=S.st.brut||0;mineHinein();const i=Z.o.indexOf(OID.hnest);openBox(i,O[OID.hnest]);return[!E.some(e=>e.k==='brutm'),UI.p==='box',(S.st.brut||0)===v+1]});ok('Mine: Rucksack frei zugänglich und gezählt',c.every(Boolean),c.join());
 // Bunker: kein Boss, Tresor zählt beim Öffnen
 const d=await p.evaluate(()=>{S.in=0;const z=genBunker(4242,1);S.in=1;S.bun=z;const v=S.st.boss||0;z.lvl=z.lvl||1;Z=z;z.live=buildLights();E=z.mobs.map(m=>spawn(m.k,m.x,m.y,m));STL.raum();const i=z.o.indexOf(OID.bchest);if(UI.p)UI.close();openBox(i,O[OID.bchest]);return[!E.some(e=>e.k==='boss'),!z.mobs.some(m=>m.k==='boss'),UI.p==='box',(S.st.boss||0)===v+1]}).catch(e=>[String(e).slice(0,200)]);ok('Bunker: Tresor ohne Boss',d.length===4&&d.every(Boolean),d.join());
 // Wie viele Bewaffnete und Leute sieht man in 20 Spielminuten beim Umherlaufen?
 await b.close();s.close();console.log(bad?'FEHLER '+bad:'ALLES OK');process.exit(bad?1:0)})();
