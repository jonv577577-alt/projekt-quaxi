// Ego-Ansicht mit echten Fingern: laufen, umsehen, schlagen, schießen, bauen, Rucksack, alle Orte. EGO=1 nötig.
process.env.EGO='1';const {chromium,devices}=require('playwright'),srv=require('./srv');
(async()=>{const s=srv(8998),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok':'BAD',n)};
const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1,serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('BAD',e.stack.slice(0,500))});
await p.goto('http://localhost:8998/');await p.waitForFunction(()=>!$('go').disabled);await p.click('#go');await p.waitForTimeout(300);await p.waitForFunction(()=>typeof VORH!=='object'||!VORH.an,null,{timeout:30000});
const cdp=await c.newCDPSession(p),F=new Map(),tu=(t)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:[...F].map(([id,[x,y]])=>({x,y,id}))});
const ab=async(i,x,y)=>{F.set(i,[x,y]);await tu('touchStart')},zu=async(i,x,y)=>{F.set(i,[x,y]);await tu('touchMove')},auf=async i=>{F.delete(i);await tu('touchEnd')};
await p.evaluate(()=>{$('vor').hidden=true;S=newState(1111);play();if(typeof VORH==='object')VORH.ende();S.t=1.42;S.an={s:6};spawner=()=>{};E.length=0;window.lauf=(n,f)=>{for(let k=0;k<n;k++){f&&f(k);update(1/60);hitstop=LUPE=0}};
 // freie Wiese ringsum
 window.wiese=()=>{E.length=0;const X=tx(P.x),Y=tx(P.y);for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){Z.o[idx(X+x,Y+y)]=0;Z.g[idx(X+x,Y+y)]=G.GRASS}REN.reset();REN.lv++};wiese();EGO.yaw=0});
ok('3D-Ansicht läuft',await p.evaluate(()=>EGO.on&&EGO.da&&!$('g3').hidden));
// Umsehen
{const a=await p.evaluate(()=>EGO.yaw);await ab(1,300,300);await zu(1,288,300);await p.evaluate(()=>dispatchEvent(new Event('resize')));for(let k=2;k<6;k++)await zu(1,300-k*12,300);await auf(1);const b=await p.evaluate(()=>EGO.yaw);ok('Adressleiste klappt ein: Wischen läuft weiter',Math.abs(((b-a+9.4248)%6.28318)-3.14159)>.3);await p.evaluate(()=>EGO.yaw=0)}
const y0=await p.evaluate(()=>EGO.yaw);await ab(1,300,300);for(let k=1;k<6;k++)await zu(1,300-k*12,300);await auf(1);const y1=await p.evaluate(()=>EGO.yaw);ok('Wischen dreht den Blick',Math.abs(((y1-y0+9.4248)%6.28318)-3.14159)>.2);
// Laufen in Blickrichtung, Umsehen dabei mit zweitem Finger
const l=await p.evaluate(()=>{EGO.yaw=0;return[P.x,P.y]});await ab(1,80,440);await zu(1,80,390);await p.evaluate(()=>{paused=false;lauf(40)});const m=await p.evaluate(()=>[P.x,P.y]);ok('vorwärts geht nach vorn '+Math.round(m[0]-l[0])+'/'+Math.round(m[1]-l[1]),m[0]-l[0]>20&&Math.abs(m[1]-l[1])<6);
await ab(2,320,300);await zu(2,280,300);ok('zwei Finger gleichzeitig',await p.evaluate(()=>EGO.sy<-.9&&Math.abs(EGO.yaw)>.1));await auf(2);await auf(1);ok('Loslassen hält an',await p.evaluate(()=>EGO.sx===0&&EGO.sy===0));
const q=await p.evaluate(async()=>{const o={},rest=()=>{P.hp=100;P.cd=0;P.stam=100;IN.act=false;EGO.sx=EGO.sy=0};wiese();P.inv.fill(null);add('axt',1);add('machete',1);EGO.yaw=0;
 // Seitwärts
 rest();const x=P.x,y=P.y;EGO.sx=1;lauf(30);o['Stick rechts geht nach rechts']=P.y-y>12&&Math.abs(P.x-x)<6;EGO.sx=0;
 // Nahkampf: nur wer vorn steht
 let e=spawn('schlurf',P.x+16,P.y),h=spawn('schlurf',P.x-19,P.y);e.st=h.st='idle';e.m={...e.m,sp:0};h.m={...h.m,sp:0};rest();P.sel=1;act();lauf(20);o['Schlag trifft vorn']=e.hp<e.max;o['Schlag trifft nicht hinten']=h.hp===h.max;
 // Schuss in die Ferne
 wiese();P.inv.fill(null);const g='karab';add(g,1);P.sel=0;add(I[g].am,40);P.inv[0].mag=99;const w=weapon();if(w.k==='gun'){e=spawn('schlurf',P.x+90,P.y);e.m={...e.m,sp:0};let n=0;for(let k=0;k<200&&e.hp===e.max;k++){rest();if(k%30===0)act();lauf(1)}o['Schuss trifft']=e.hp<e.max;E.length=0;const a=SH.length;for(let k=0;k<240&&SH.length<=a;k++){P.cd=0;act();lauf(1)}o['Schuss ohne Ziel']=SH.length>a}else o['Waffe in der Hand']=false;
 // Abbauen
 wiese();P.inv.fill(null);add('axt',1);const X=tx(P.x),Y=tx(P.y);setObj(idx(X+1,Y),'pine');setObj(idx(X-1,Y),'rock');const v=cnt('holz');for(let k=0;k<500&&cnt('holz')===v;k++){P.cd=Math.max(0,P.cd-1/60);IN.act=true;lauf(1)}IN.act=false;o['Baum vor mir fällt']=cnt('holz')>v;o['Fels hinter mir bleibt']=cnt('stein')===0;
 // Bauen
 wiese();add('holz',99);UI.startBuild('wall1');EGO.yaw=0;EGO.nick=-.6;REN.draw(.016);const f=EGO.zielFeld();EGO.setz();o['Wand steht, wo ich hinsehe']=objAt(...f)?.id==='wall1';o['Vorschau da']=(REN.draw(.016),!!REN.g);IN.act=true;EGO.yaw=.7;lauf(14);EGO.yaw=1.4;lauf(14);IN.act=false;{const v=EGO.zielFeld(),r=EGO.zielRoh().map(Math.floor);EGO.yaw=0;const z=EGO.zielFeld();o['rastet neben der Wand ein']=z+''!==f+''&&Math.abs(z[0]-f[0])+Math.abs(z[1]-f[1])===1}o['Halten baut weiter']=ANW()>=3||S.st.built.wall1>=3;build={id:'x'};EGO.yaw=0;REN.draw(.016);EGO.setz();{const q=RING.an&&RING.L.find(q=>q.k==='ab');RING.zu();q&&RING.tun(q)}o['Abreißen']=!objAt(...f);UI.endBuild();
 return o});for(const k in q)ok(k,q[k]);
await p.evaluate(()=>{UI.open('bag')});ok('Namen im Rucksack',await p.evaluate(()=>{P.inv.fill(null);for(const k of Object.keys(I).slice(0,20))add(k,1);UI.render();const l=[...document.querySelectorAll('#sheet .slot[style]')];return l.length>10&&l.every(e=>e.querySelector('small').textContent.length>1)}));
ok('jeder Gegenstand ist erklärt',await p.evaluate(()=>{const f=Object.keys(I).filter(k=>!(I[k].d||'').length||(I[k].d.length<25&&!dingHilfe(k)));if(f.length)console.log(f.join());return!f.length}));
// Alle Modelle bauen, jede Figur zeichnen
ok('alle Modelle',await p.evaluate(()=>{UI.close();const f=[];for(const o of O)if(o)try{EGO.teile(o.id,0,0);EGO.teile(o.id,0,1)}catch(e){f.push(o.id+' '+e.message)}EGO.neu=1;for(const k in MOB){if(!CH[k])continue;try{wiese();const e=spawn(k,P.x+50,P.y);if(e){e.wu=.2;REN.draw(.016);e.wu=0;e.fl=.1;REN.draw(.016);e.hp=0;DEAD.push({k,x:e.x,y:e.y,d:1,l:8,z:0});REN.draw(.016)}}catch(e){f.push(k+' '+e.message)}}if(f.length)console.log(f.join('|'));return!f.length}));
// Tod: Der Blick bleibt am Ort, das Bild läuft weiter, danach steht die Figur wieder richtig
ok('Blick nach dem Tod',await p.evaluate(()=>{const f=[];for(const w of['Wiese','Bunker','Mine','Schlund']){try{E.length=0;S.t=1.42;if(w==='Mine')mineHinein();else if(w==='Schlund'){if(S.in!==2)mineHinein();ebene(1)}else if(w==='Bunker'){newBunker();S.back=[P.x,P.y+4];S.in=1;S.fz=0;P.x=S.dun.sx;P.y=S.dun.sy;enter();unstick(P,4)}else wiese();delete S.over.live;P.x+=2;const x=P.x,y=P.y,z=Z;P.bodZ=1e9,die('Test');const n=[P.x,P.y,S.in,S.fz];for(let k=0;k<5;k++)REN.draw(.016);if(Math.abs(EGO.k.position.x-x/16)>.1||Math.abs(EGO.k.position.z-y/16)>.1)f.push(w+' Blick springt');if([P.x,P.y,S.in,S.fz]+''!==n+''||Z!==z)f.push(w+' Zustand verändert');UI.close();respawn();REN.draw(.016);if(S.in||Z!==zone(S.fz)||dead)f.push(w+' Aufwachen')}catch(e){f.push(w+' '+e.message)}}if(f.length)console.log(f.join(' | '));return!f.length}));
await b.close();s.close();console.log(bad?'FEHLER '+bad:'ALLES OK')})()
