// Verwerter: läuft mit der Zeit, Ausbeute, nichts geht verloren, Lärm lockt an, steht an den Orten. BILD=1 für ein Bild
process.env.EGO='1';process.env.QUER='1';const {chromium,devices}=require('playwright'),srv=require('./srv'),PO=+process.env.PO||9596;(async()=>{const s=srv(PO),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let bad=0;const T=(n,k,x)=>{if(!k)bad++;console.log((k?'ok   ':'BAD  ')+n,x===undefined?'':JSON.stringify(x))};
const c=await b.newContext({...devices['iPhone 13 landscape'],deviceScaleFactor:2,serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>T('Seitenfehler',0,e.stack.slice(0,500)));await p.goto('http://localhost:'+PO+'/');await p.waitForFunction(()=>!$('go').disabled);await p.evaluate(()=>$('go').click());await p.waitForTimeout(1500);
const R=await p.evaluate(()=>{const o=[],t=(n,k,x)=>o.push([n,!!k,x]);$('vor').hidden=true;const sp0=spawner;spawner=()=>{};UI.death=()=>{};
 S=newState(1111);S.an={s:9};S.bew=1;S.t=4.4;play();paused=true;E.length=0;if(typeof VORH==='object')VORH.ende();
 const lauf=(s,f)=>{for(let n=0;n<s*30;n++){hitstop=LUPE=0;P.stam=P.hp=100;P.food=P.water=90;P.cold=0;paused=false;update(1/30);if(f&&f())break}paused=true};
 // Orte
 const Ps=S.over.poi.filter(q=>!PRS.nicht.has(q.k));let da=0,n=0;const fehlt=[];for(const q of Ps.slice(0,26)){P.x=q.x*T+500;P.y=q.y*T;for(let k=0;k<4;k++){PRS.stell()}n++;let f=0;const r=(q.r||6)+4;for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(inZ(q.x+x,q.y+y)&&O[Z.o[idx(q.x+x,q.y+y)]]?.id==='verwerter')f=1;da+=f;if(!f)fehlt.push(q.k)}t('Maschine an fast allen Orten',da>=n*.8,[da,n,fehlt]);
 const S1=unpackState(SAVE.rec(S)),z1=S1.over.o.filter(v=>v===OID.verwerter).length;t('bleibt im Spielstand',z1===S.over.o.filter(v=>v===OID.verwerter).length,z1);
 // Lauf
 const i=S.over.o.findIndex((v,k)=>v===OID.verwerter&&PRS.ausb(k)===1);P.x=(i%Z.w)*T+8;P.y=(i/Z.w|0)*T+24;P.bT=0;PRS.bT=1e9;P.inv.fill(null);add('zahnr',5,1);add('verschl',2,1);UI.open('verw',i);t('Fenster kennt die Maschine',UI.arg===i);
 UI.act('verw:'+P.inv.findIndex(e=>e&&e.i==='zahnr'));t('Stapel eingelegt',cnt('zahnr')===0&&PRS.m(i).e[0].q===5);t('noch nichts fertig',cnt('schrott')===0);UI.close();
 lauf(4);const S2=unpackState(SAVE.rec(S));t('Laufende Maschine wird gespeichert',S2.vw[i]&&S2.vw[i].e.length===1);const h=E.length;const e=spawn('schlurf',P.x+150,P.y);e.st='idle';lauf(2);t('Lärm lockt Infizierte an',e.st==='chase');e.gone=1;E.length=0;
 lauf(6);t('fertig nach der Laufzeit',PRS.m(i).e.length===0&&PRS.m(i).a.find(q=>q.i==='schrott').q===30,PRS.m(i));PRS.raus(i);t('genommen',cnt('schrott')===30&&cnt('metall')===10&&!S.vw[i],[cnt('schrott'),cnt('metall')]);
 // Anhalten gibt alles zurück
 PRS.rein(i,P.inv.findIndex(e=>e&&e.i==='verschl'),1);lauf(.5);PRS.halt(i);t('Anhalten: nichts verloren',cnt('verschl')===2);
 // Voller Rucksack
 PRS.rein(i,P.inv.findIndex(e=>e&&e.i==='verschl'),1);lauf(4);const v0=PRS.m(i).a.reduce((a,q)=>a+q.q,0),s0=cnt('schrott')+cnt('metall');for(let k=0;k<P.inv.length;k++)P.inv[k]={i:'keule',q:1};PRS.raus(i);t('voller Rucksack: Rest bleibt drin',PRS.m(i)&&PRS.m(i).a.reduce((a,q)=>a+q.q,0)===v0,v0);
 P.inv[8]={i:'schrott',q:cap('schrott')-5};{const m=PRS.m(i),g=l=>l.filter(q=>q&&(q.i==='schrott'||q.i==='metall')).reduce((a,q)=>a+q.q,0),a=g(m.a)+g(P.inv);PRS.raus(i);t('fast voll: nichts geht verloren',g(PRS.m(i).a)+g(P.inv)===a&&cnt('schrott')===cap('schrott'),a)}
 for(let k=0;k<P.inv.length;k++)P.inv[k]=null;setObj(i,0);t('zerstört: Inhalt liegt da',!S.vw[i]&&DR.filter(d=>d.i==='schrott').length>0);setObj(i,'verwerter');DR.length=0;
 // Posten gibt weniger
 const q=posten();if(q){const k=(q.y+3)*Z.w+q.x+3;t('Handelsposten behält einen Teil',PRS.ausb(k)<1)}
 // Besuch
 MS.takt(1);const g=S.ms&&PRS.gast((i%Z.w)*T+8,(i/Z.w|0)*T+8);if(S.ms.l.some(m=>hyp(m.x-i%Z.w,m.y-(i/Z.w|0))<500)){t('Neugieriger kommt',g,[MS.e.size,BEG.frei().length,BEG.platz((i%Z.w)*T+8,(i/Z.w|0)*T+8,400,520),BEG.frei().map(m=>Math.round(hyp(m.x-i%Z.w,m.y-(i/Z.w|0)))).sort((a,b)=>a-b).slice(0,4)]);if(g){let w0=0;const h0=hurt;hurt=(...a)=>{w0++;return h0(...a)};lauf(50,()=>!g.neu);t('und bleibt friedlich',!w0&&g.st!=='chase'&&g.hp>0,Math.round(hyp(g.x-P.x,g.y-P.y)));hurt=h0}}
 add('zahnr',4,1);add('verschl',1,1);add('blechp',3,1);add('eaxt',1,1);PRS.rein(i,P.inv.findIndex(e=>e&&e.i==='zahnr'),1);lauf(2.5);window.PI=i;UI.open('verw',i);return o});for(const r of R)T(...r);
if(process.env.BILD){await p.waitForTimeout(1500);await p.screenshot({path:process.env.OUT+'presse1.png'});await p.evaluate(()=>{UI.close();P.y=(PI/Z.w|0)*T+46;EGO.yaw=-Math.PI/2;EGO.nick=-.08;E.length=0;paused=false});await p.waitForTimeout(5000);await p.screenshot({path:process.env.OUT+'presse2.png'})}
console.log(bad?bad+' FEHLER':'ALLES OK');await b.close();s.close();process.exit(bad?1:0)})()
