// Raiden: C4, Sprengsatz, Raketen, Sprengmunition; Trefferzahlen wie in Rust. OUT=Ordner für Bilder, BILD=1 nur Bilder
process.env.EGO='1';process.env.QUER='1';const {chromium,devices}=require('playwright'),srv=require('./srv'),PO=+(process.env.PO||9373),OUT=process.env.OUT||'';(async()=>{const s=srv(PO),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let bad=0;const T=(n,k,x)=>{if(!k)bad++;console.log((k?'ok   ':'BAD  ')+n,x===undefined?'':JSON.stringify(x))};
const c=await b.newContext({...devices['iPhone 13 landscape'],deviceScaleFactor:1,serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>T('Seitenfehler',0,e.stack.slice(0,400)));await p.goto('http://localhost:'+PO+'/');await p.waitForFunction(()=>!$('go').disabled);await p.tap('#go');await p.waitForTimeout(1200);
const R=await p.evaluate(BILD=>{const o=[],t=(n,k,x)=>o.push([n,!!k,x]);$('vor').hidden=true;spawner=()=>{};UI.death=()=>{};
 window.feld=(inv,mg)=>{dead=false;S=newState(1111);S.an={s:9};S.bew=1;S.t=1.45;S.lagD=S.airD=S.razN=99;S.fsN=99;S.st.gelegt=1;play();paused=true;E.length=0;SH=[];SPG.R=[];SPG.D=[];TEL=[];NLAD=null;for(let y=-14;y<15;y++)for(let x=-14;x<40;x++){const i=idx(80+x,84+y);Z.o[i]=0;Z.g[i]=G.GRASS}REN.reset();P.x=80*T+8;P.y=84*T+8;P.hp=100;P.cd=P.roll=P.sw=0;P.inv.fill(null);inv.forEach((e,i)=>{if(e)P.inv[i]={i:e[0],q:e[1]||1}});P.sel=0;P.mg=mg||{};EGO.yaw=0;EGO.nick=0;SPR.h=SPR.v=SPR.vx=SPR.vy=0;IN.act=false};
 window.lauf=(n,f)=>{paused=false;for(let k=0;k<n;k++){P.food=P.water=90;P.hp=100;hitstop=0;f&&f(k);update(1/60)}paused=true};
 if(BILD)return o;
 const W=idx(82,84),druck=()=>{P.cd=0;act();lauf(2)};
 // Trefferzahl je Stufe, direkt am Bauteil
 for(const[id,l]of[['wall1',[1,2,3,48]],['wall2',[2,4,10,185]],['wall3',[4,8,23,400]],['wall4',[8,15,46,799]],['door',[1,1,2,18]],['btuer',[1,2,4,63]],['gtor',[2,3,9,150]],['stuer',[3,5,15,250]]]){const m=['c4','rakete','spreng','sprmun'].map(k=>{feld([]);setObj(W,id);let n=0;while(O[Z.o[W]]?.id===id&&n<900){SPG.schaden(Z,W,k);n++}return n});t(O[OID[id]].n+' hält wie in Rust',JSON.stringify(m)===JSON.stringify(l),m)}
 {feld([]);setObj(W,'fenster');Z.bs={[W]:3};let n=0;while(Z.o[W]===OID.fenster&&n<99){SPG.schaden(Z,W,'c4');n++}t('Fenster in Metall: vier C4',n===4,n)}
 // C4 legen, zehn Sekunden warten
 P.sel=0;feld([['c4',3]]);setObj(W,'wall1');P.x=81*T+2;druck();t('C4 klebt an der Wand',S.spl&&S.spl.length===1&&S.spl[0].i===W&&cnt('c4')===2,S.spl);const H=Z.hp[W];lauf(500);t('  nach 8 s noch nicht explodiert',Z.o[W]===OID.wall1&&S.spl);const d=JSON.parse(JSON.stringify(packState(S)));t('  Ladung steht im Spielstand',JSON.stringify(d).includes('spl'));P.x=60*T;lauf(130);t('  nach 10 s ist die Holzwand weg',!Z.o[W]&&!S.spl,[O[Z.o[W]]?.id,S.spl]);t('  Trümmer fliegen und bleiben am Boden',SPG.D.length>5&&SPG.D.every(q=>q.h>-.2),SPG.D.length);
 feld([['c4',1]]);EGO.nick=.1;druck();lauf(120);t('C4 ohne Wand fliegt nach vorn und liegt am Boden',cnt('c4')===0&&S.spl&&S.spl[0].i===-1&&S.spl[0].x>P.x+5*T&&Math.abs(S.spl[0].y-P.y)<2,S.spl);feld([['c4',1]]);setObj(idx(87,84),'wall2');EGO.nick=.12;druck();lauf(120);t('C4 aus sieben Metern haftet an der Wand',S.spl&&S.spl[0].i===idx(87,84)&&S.spl[0].h>.2,S.spl);P.x=60*T;lauf(620);t('  und zählt als Volltreffer',Z.hp[idx(87,84)]===650,Z.hp[idx(87,84)]);
 feld([['c4',1]]);Z.o[W]=OID.oak;P.x=81*T+2;druck();lauf(60);t('C4 haftet auch am Baum',cnt('c4')===0&&S.spl&&S.spl[0].i===-1&&S.spl[0].h>.5,S.spl);
 feld([['spreng',2]]);setObj(W,'door');P.x=81*T+2;druck();lauf(30);druck();lauf(60*9);t('zwei Sprengsätze öffnen die Holztür',!Z.o[W]&&cnt('spreng')===0);
 feld([['c4',1]]);setObj(W,'chest');Z.box[W]=[{i:'gold',q:5}];P.x=81*T+2;EGO.nick=-.75;druck();P.x=60*T;lauf(620);t('Kiste gesprengt: Inhalt liegt am Boden',!Z.o[W]&&DR.some(q=>q.i==='gold'&&q.q===5),DR.map(q=>q.i));
 // Raketen
 feld([['raketw'],null,null,null,null,['rakete',5]],{raketw:1});for(const y of[83,84,85])setObj(idx(90,y),'wall1');lauf(1);druck();t('Rakete fliegt',SPG.R.length===1&&cnt('rakete')===4&&P.shot===1,[SPG.R.length,cnt('rakete')]);lauf(90);t('  trifft die Holzwand, sie steht noch',Z.o[idx(90,84)]===OID.wall1&&Z.hp[idx(90,84)]<=230,Z.hp[idx(90,84)]);t('  die Nachbarn sind auch beschädigt',Z.hp[idx(90,83)]<450&&Z.hp[idx(90,85)]<450,[Z.hp[idx(90,83)],Z.hp[idx(90,85)]]);lauf(160);t('  lädt nach',magDa(weapon())===1);druck();lauf(90);t('  zweite Rakete: Wand ist weg',!Z.o[idx(90,84)]);
 feld([['raketw'],null,null,null,null,['rakete',5]],{raketw:1});const e=spawn('schlurf',P.x+130,P.y);e.stun=99;const e1=spawn('schlurf',P.x-26,P.y);e1.hp=e1.max=500;druck();const back=e1.hp<500;lauf(90);t('Rakete trifft Gegner',e.hp<=0||!E.includes(e));t('Rückstrahl verbrennt, wer dahinter steht',back);
 feld([['raketw']]);druck();t('ohne Raketen kein Schuss',SPG.R.length===0&&weapon().id==='raketw');
 feld([['raketw'],null,null,null,null,['rakete',2]],{raketw:1});EGO.nick=1;druck();lauf(400);t('Schuss in den Himmel endet',SPG.R.length===0,SPG.R.length);
 // Sprengmunition
 feld([['karab'],null,null,null,null,['kugel',50],['sprmun',30]],{karab:20});setObj(W,'wall1');P.x=81*T+2;druck();lauf(10);t('normale Kugeln schaden der Wand nicht',Z.hp[W]===undefined);SPG.wechsel();lauf(200);t('Munition gewechselt und geladen',weapon().xpl===1&&weapon().am==='sprmun'&&magDa(weapon())>0,magText(weapon()));const k0=cnt('kugel');for(let n=0;n<8;n++){druck();lauf(12)}t('acht Schuss: Wand angeschlagen',Math.abs(Z.hp[W]-450*(1-8/48))<1&&cnt('kugel')===k0&&cnt('sprmun')===22,[Z.hp[W],cnt('sprmun')]);take('sprmun',22);t('leer: zurück zu normalen Kugeln',weapon().am==='kugel'&&!weapon().xpl);
 feld([['mp'],null,null,null,null,['kugel',50],['sprmun',30]]);t('Ratterbüchse verschießt keine Sprengmunition',!SPG.wechsel()&&weapon().am==='kugel');
 // Festung
 feld([['c4',1]]);setObj(W,'fwand');P.x=81*T+2;druck();P.x=60*T;lauf(620);t('Festungswand: ein C4 reicht',!Z.o[W]);
 // eigene Gesundheit
 feld([['spreng',1]]);setObj(W,'wall1');P.x=81*T+2;druck();let mi=100;paused=false;for(let k=0;k<500;k++){P.food=P.water=90;hitstop=0;update(1/60);mi=Math.min(mi,P.hp)}paused=true;t('wer daneben stehen bleibt, wird schwer verletzt',mi<50,mi);
 feld([]);add('granate',2);add('c4',1);add('spreng',1);t('Granaten und Sprengstoff landen nicht von selbst in der Leiste',P.inv.slice(0,5).every(e=>!e)&&cnt('granate')===2&&cnt('c4')===1&&cnt('spreng')===1);{const s=P.inv.findIndex(e=>e&&e.i==='c4');useItem(s);t('  ausgewählt: in der Leiste und in der Hand',P.sel<5&&P.inv[P.sel].i==='c4'&&wurfDa()?.i==='c4')}
 t('Bauplan nötig',REC.filter(r=>['c4','rakete','raketw','sprmun'].includes(r.o)).every(r=>r.bp>0));
 return o},!!process.env.BILD);for(const r of R)T(...r);
if(OUT){const W=()=>p.waitForTimeout(+process.env.WART||6000);const st=async(n,f)=>{await p.evaluate(f);await W();await p.screenshot({path:OUT+n+'.png'})};
 const haus=`for(let y=-2;y<3;y++)setObj(idx(84,84+y),y===0?'stuer':'wall2');setObj(idx(85,82),'wall2');`;
 await st('ra1',`feld([['c4',3],['spreng',3],['raketw'],null,null,['rakete',4]],{raketw:1});${haus}P.x=82*T+10;paused=false`);
 await st('ra2',`P.cd=0;GRA.wirf();P.x=81*T+4;EGO.yaw=.12;S.spl&&(S.spl[0].t=99)`);
 await st('ra3',`P.x=78*T;P.sel=2;EGO.yaw=0;delete S.spl`);
 await p.evaluate(()=>{P.cd=0;act()});await p.waitForTimeout(180);await p.screenshot({path:OUT+'ra4.png'});for(let k=0;k<5;k++){await p.waitForTimeout(120);await p.screenshot({path:OUT+'ra5'+k+'.png'})}}
console.log(bad?bad+' FEHLER':'ALLES OK');await b.close();s.close();process.exit(bad?1:0)})()
