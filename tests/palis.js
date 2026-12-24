// Außenmauern: bauen, Ecken, Tor mit Schloss, Blick und Schuss, kein Dach, Stachelbarrikade, Verstärken, speichern. OUT=Ordner für Bilder
process.env.EGO='1';const {chromium,devices}=require('playwright'),srv=require('./srv'),OUT=process.env.OUT||'',PO=9203;(async()=>{const s=srv(PO),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let bad=0;const T=(n,k,x)=>{if(!k)bad++;console.log((k?'ok   ':'BAD  ')+n,x===undefined?'':JSON.stringify(x))};
const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:2,serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>T('Seitenfehler',0,e.stack.slice(0,400)));await p.goto('http://localhost:'+PO+'/');await p.waitForFunction(()=>!$('go').disabled);await p.tap('#go');await p.waitForTimeout(1500);
const R=await p.evaluate(()=>{const o=[],t=(n,k,x)=>o.push([n,!!k,x]);$('vor').hidden=true;spawner=()=>{};
 window.feld=()=>{S=newState(1111);S.an={s:9};S.bew=1;S.t=1.4;play();paused=true;E.length=0;const x=80,y=84;for(let b=-14;b<15;b++)for(let a=-14;a<20;a++){const i=idx(x+a,y+b);Z.o[i]=0;Z.g[i]=G.GRASS}REN.reset();P.inv.fill(null);P.x=x*T+8;P.y=y*T+8;P.hp=100;window.CX=x;window.CY=y;for(const[k,n]of[['holz',990],['stein',900],['metall',90],['schrott',90]])addOnly(k,n);SPR.h=SPR.v=0};
 window.setz=(id,x,y)=>{P.x=(x-2)*T+8;P.y=y*T+8;build={id,tx:x,ty:y};const g=ghost();doBuild();build=null;return{ok:g.ok,why:g.why,da:O[Z.o[idx(x,y)]]?.id===id}};
 window.lauf=n=>{paused=false;for(let i=0;i<n;i++){P.food=P.water=90;P.hp=100;update(1/60)}paused=true};
 // Hof 7x7 mit Tor
 window.hof=(id='palis')=>{feld();const F=[];for(let b=-3;b<4;b++)for(let a=-3;a<4;a++)if(Math.max(Math.abs(a),Math.abs(b))===3)F.push([a,b]);let n=0;for(const[a,b]of F){const k=a===0&&b===3?'paltor':id;Z.o[idx(CX+a,CY+b)]=OID[k];n++}REN.reset();EGO.neu=1;P.x=CX*T+8;P.y=CY*T+8;return n};
 feld();for(const id of['palis','palist','paltor','stachb']){const r=setz(id,CX+2,CY);t(O[OID[id]].n+' lässt sich bauen',r.da,r);Z.o[idx(CX+2,CY)]=0}
 t('im Baumenü',['palis','palist','paltor','stachb'].every(k=>BGRUPPEN.some(g=>g[1].includes(k))));
 setz('palis',CX+4,CY);t('versperrt die Sicht',!los(CX*T,CY*T+8,(CX+8)*T,CY*T+8));t('zu hoch zum Springen',!niedrig(O[OID.palis]));Z.o[idx(CX+4,CY)]=OID.stachb;t('über die Barrikade schießen',los(CX*T,CY*T+8,(CX+8)*T,CY*T+8));
 hof();dachRaeume();t('Hof bekommt kein Dach',!DR_.some(r=>r.reg.has(idx(CX,CY))),DR_.length);
 // Infizierter kommt nicht hindurch
 let e=spawn('schlurf',(CX+6)*T+8,CY*T+8);e.st='chase';lauf(200);t('Infizierter bleibt draußen',e.x>(CX+3)*T,e.x/T-CX);E.length=0;
 const i=idx(CX,CY+3);t('Tor zu ist dicht',solidAt((CX)*T+8,(CY+3)*T+8));zuTun(O[Z.o[i]],i);t('Tor offen ist frei',O[Z.o[i]].id==='paltoro'&&!solidAt(CX*T+8,(CY+3)*T+8));EGO.yaw=Math.PI/2;EGO.sy=-1;lauf(150);EGO.sy=0;t('hindurchgehen',P.y>(CY+4)*T,P.y/T-CY);zuTun(O[Z.o[i]],i);t('und wieder zu',O[Z.o[i]].id==='paltor');
 UI.arg=i;tuerTun('code');for(const d of'4719')zifferTun(d);t('Codeschloss im Tor',Z.lock&&Z.lock[i]&&Z.lock[i].k==='code');const h=tuerHTML(i);t('Türmenü ohne Haustüren',h.includes('Hohes Tor')&&!h.includes('Garagentor'));
 // Stachelbarrikade wehrt sich
 feld();Z.o[idx(CX+3,CY)]=OID.stachb;e=spawn('schlurf',(CX+4)*T+8,CY*T+8);const h0=e.hp;e.sti=idx(CX+3,CY);hitStruct(e);t('Barrikade verletzt',e.hp<h0,[h0,e.hp]);t('und nimmt Schaden',Z.hp[idx(CX+3,CY)]<240);E.length=0;
 // Verstärken, Unterhalt, Abreißen
 hof();const j=idx(CX+3,CY);P.x=(CX+1)*T+8;t('Hammer: alle Mauern hängen zusammen',hamGleich(j).length===23,hamGleich(j).length);hamHeb(j,9);t('zur Steinmauer verstärkt',O[Z.o[j]].id==='palist');t('braucht Unterhalt',vfTeil(O[OID.palis])&&vfTeil(O[OID.palist]));build={id:'x',tx:CX+3,ty:CY};doBuild();build=null;t('abreißen',!Z.o[j]);
 const d=unpackState(SAVE.rec(S));t('gespeichert',d.over.o.filter(q=>q===OID.palis).length===22);
 return o});for(const r of R)T(...r);
const bild9=async(n,f)=>{await p.evaluate(f);await p.waitForTimeout(2600);if(OUT)await p.screenshot({path:OUT+n+'.png'})};
await bild9('pa0',()=>{hof();P.x=(CX-5)*T;P.y=(CY+8)*T;EGO.yaw=-.85;EGO.nick=.05;paused=false});await bild9('pa1',()=>{const i=idx(CX,CY+3);zuTun(O[Z.o[i]],i);P.x=(CX+.9)*T;P.y=(CY+5.6)*T;EGO.yaw=-1.75;EGO.neu=1});await bild9('pa2',()=>{hof('palist');Z.hp[idx(CX-1,CY+3)]=900;for(let a=-4;a<5;a++)if(a)Z.o[idx(CX+a,CY+6)]=OID.stachb;P.x=(CX-3)*T;P.y=(CY+9)*T;EGO.yaw=-1.2;EGO.nick=-.05;EGO.neu=1;paused=false});await bild9('pa3',()=>{feld();for(let b=-3;b<1;b++)Z.o[idx(CX+3,CY+b)]=OID.palis;P.x=CX*T;P.y=CY*T;EGO.yaw=.25;EGO.nick=0;EGO.neu=1;build={id:'paltor',tx:CX+3,ty:CY+1};paused=false});
console.log(bad?bad+' FEHLER':'ALLES OK');await b.close();s.close();process.exit(bad?1:0)})();
