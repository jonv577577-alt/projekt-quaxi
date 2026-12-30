// Pferde und Bewohner: Schuss, Hieb, Knall und Bisse treffen, sie sterben, lassen sich zerlegen, die Herde wächst nach
process.env.EGO='1';process.env.QUER='1';const PO=+process.argv[2]||8984;const{chromium,devices}=require('playwright'),srv=require('./srv');(async()=>{const s=srv(PO),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),c=await b.newContext({...devices['iPhone 13 landscape'],serviceWorkers:'block'}),p=await c.newPage();let F=0;const ok=(n,k,x)=>{console.log((k?'ok   ':'BAD  ')+n,x===undefined?'':JSON.stringify(x));if(!k)F++};p.on('pageerror',e=>ok('Fehler '+e.message,0));
await p.goto('http://localhost:'+PO+'/',{timeout:60000});await p.waitForFunction(()=>!$('go').disabled,null,{timeout:45000});
const r=await p.evaluate(()=>{const d0=REN.draw;REN.draw=()=>{};S=newState(77);S.an={s:9};S.qv=16;play();paused=true;$('vor').hidden=true;S.t=3.45;S.over.mobs=[];const o={};EGO.nick=0;
 const lauf=n=>{for(let k=0;k<n;k++){P.hp=100;P.food=P.water=90;dead=false;paused=false;hitstop=0;E.length=0;update(1/30)}};
 const h=weide(),hx=h[0]*T,hy=h[1]*T;P.x=hx;P.y=hy;lauf(20);o.herde=PW.length;
 // Schuss: Kugel fliegt auf das Tier zu
 const schiess=(q,d)=>{E.length=0;SH.length=0;const a=0;SH.push({z:0,me:1,x:q.x-40,y:q.y-5,vx:400,vy:0,d,l:1});for(let k=0;k<12;k++){SH.length&&(q.wx=q.wy=0);paused=false;update(1/60)}};
 let q=PW[0];q.pan=0;const v0=PFA[q.w.v].hp;schiess(q,30);o.wund=q.w.hp!=null&&q.w.hp<v0;o.flieht=q.pan>0;lauf(30);
 let n=0;PW.forEach(e=>{if(e!==q){e.x=hx+260;e.y=hy+200}});while(PW&&PW.includes(q)&&n++<20)schiess(q,60);o.dbg=[S.pfw.length,PW&&PW.length,n];o.wildTot=S.pfw.length===3&&PW.length===3;const kd=(S.kad||[]).find(d=>/^pf/.test(d.k));o.kad=!!kd&&kd.n===8;
 // Zerlegen
 if(kd){PW.forEach(e=>{e.x=hx+900});P.x=kd.x-12;P.y=kd.y;P.ang=0;EGO.yaw=0;P.inv.fill(null);add('axt',1);P.sel=P.inv.findIndex(e=>e&&e.i==='axt');for(let k=0;k<8&&kd.n>0;k++)zerlegen(kd);o.fleisch=cnt('fleisch');o.leder=cnt('leder')}
 // Eigenes Pferd: Hieb, Biss, Knall, unter dem Reiter
 const neu=()=>{S.pf={x:P.x+16,y:P.y,v:3,n:'Test',hp:110,a:100,d:2,r:0,sat:1};S.kad=[]};neu();E.length=0;P.ang=0;EGO.yaw=0;P.cd=0;P.sw=0;o.vor=[weapon().id,weapon().rg,harvestTarget(),!!nearestMob(28),P.cd,LEIB.liste().length];act();o.nachCd=P.cd;o.hieb=S.pf.hp<110;
 neu();const w=spawn('wolf',S.pf.x+8,S.pf.y);w.st='chase';P.x-=60;LEIB.t=0;LEIB.takt(1);o.biss=S.pf.hp<110;E.length=0;
 neu();S.over.o[1]=OID.stasche;S.over.box[1]=[{i:'holz',q:7}];DR.length=0;knall(S.pf.x,S.pf.y,60,0,400,'Test');P.hp=100;dead=false;o.knallTot=!S.pf;o.taschen=DR.some(e=>e.i==='holz'&&e.q===7)&&DR.some(e=>e.i==='sattel');
 neu();S.pf.x=P.x;S.pf.y=P.y;S.pf.r=1;S.pf.hp=5;P.inv0=0;P.roll=0;hurt(30,P.x+5,P.y,'Test');o.reitTot=!S.pf&&!reitet();P.hp=100;dead=false;
 // Bewohner
 S.le=[{n:'Mara',c:1,r:'sammler',b:'0:5',satt:2,v:[],a:0,h:0,t:S.t}];const e={s:S.le[0],b:'0:5',k:'le1',m:{r:4,fo:5},x:P.x+30,y:P.y,z:0,hp:1,max:1,fl:0,dir:0};LEUT=[e];PW=null;LEIB.lp=-1;SH.length=0;SH.push({z:0,me:1,x:P.x+12,y:P.y-5,vx:300,vy:0,d:40,l:1});const s1=SH[0];s1.x=e.x;o.mTreffer=LEIB.schuss(s1);o.mHp=e.s.hp;LEIB.lp=-1;for(let k=0;k<4;k++){LEIB.lp=-1;LEUT.length&&LEIB.schuss({z:0,me:1,x:e.x,y:e.y-5,vx:300,vy:0,d:40,l:1})}o.mTot=!S.le.length;
 // Nachwuchs
 PW=null;P.x=hx+3000;S.pfN=[S.t-.1];const z=S.pfw.length;LEIB.t=0;LEIB.takt(1);o.nach=S.pfw.length===z+1;
 // Speichern
 const j=JSON.stringify(S.pfw)+JSON.stringify(S.pfN);o.json=j.length<400;
 // Bild: totes Pferd neben lebendem
 P.x=hx;P.y=hy;PW=null;paused=false;wildTakt(.01);PW.forEach((e,i)=>{e.x=hx+(i-1)*34;e.y=hy-70;e.wt=99;e.wx=e.wy=0;e.kau=99;e.d=i%2?2:3});LEIB.fallen('pfe0',hx+4,hy-40,2,0,0);UI.close();DR.length=0;EGO.yaw=-Math.PI/2;S.t=3.45;REN.draw=d0;return o});
ok('Herde da',r.herde===4,r);ok('Schuss verwundet',r.wund);ok('Herde flieht',r.flieht);ok('Wildpferd stirbt',r.wildTot);ok('bleibt liegen',r.kad);ok('gibt Fleisch und Leder',r.fleisch>=5&&r.leder>=3,[r.fleisch,r.leder]);ok('Hieb trifft eigenes Pferd',r.hieb);ok('Wolf beißt Pferd',r.biss);ok('Knall tötet Pferd',r.knallTot);ok('Sattel und Taschen liegen da',r.taschen);ok('bricht unter dem Reiter zusammen',r.reitTot);ok('Bewohner verwundbar',r.mTreffer&&r.mHp<100,r.mHp);ok('Bewohner stirbt',r.mTot);ok('Herde wächst nach',r.nach);ok('Stand klein',r.json);
if(process.env.BILD){await p.waitForTimeout(4000);await p.screenshot({path:process.env.OUT+'leib.png'})}
console.log(F?F+' FEHLER':'ALLES OK');await b.close();s.close();process.exit(F?1:0)})()
