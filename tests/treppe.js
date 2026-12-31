// Bewegung in der Höhe: Treppen hoch- und runterlaufen (alle vier Richtungen), vom Dach springen, über die Kante laufen, Wandkrone, Decke, Fallschaden, Laden auf der Treppe, Rennen, Zerfall. OUT=Ordner für Bilder
process.env.EGO='1';const {chromium,devices}=require('playwright'),srv=require('./srv'),OUT=process.env.OUT||'';(async()=>{const s=srv(8931),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let bad=0;const T=(n,k,x)=>{if(!k)bad++;console.log((k?'ok   ':'BAD  ')+n,x===undefined?'':JSON.stringify(x))};
const auf=async g=>{const c=await b.newContext({...devices[g],deviceScaleFactor:g.includes('land')?2:1,serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>T('Seitenfehler',0,e.stack.slice(0,400)));await p.goto('http://localhost:8931/');await p.waitForFunction(()=>!$('go').disabled);await p.tap('#go');await p.waitForTimeout(1500);
 await p.evaluate(()=>{$('vor').hidden=true;spawner=()=>{};window.feld=()=>{S=newState(1111);S.an={s:9};S.bew=1;S.t=1.4;play();paused=true;E.length=0;const x=80,y=84;for(let b=-12;b<13;b++)for(let a=-12;a<13;a++){const i=idx(x+a,y+b);Z.o[i]=0;Z.g[i]=G.GRASS}REN.reset();P.inv.fill(null);P.x=x*T+8;P.y=y*T+8;window.CX=x;window.CY=y};
  window.lauf=(n,yaw,vor=1,f)=>{if(yaw!=null)EGO.yaw=yaw;paused=false;EGO.sy=-vor;for(let i=0;i<n;i++){P.food=P.water=90;update(1/60);f&&f(i)}EGO.sy=0;paused=true};
  window.steh=()=>{SPR.vx=SPR.vy=0;lauf(20,null,0)};
  // Haus 7x7, Treppe in der Mitte in Richtung d, Boden oben überall
  window.haus=d=>{feld();const st=idx(CX,CY);for(let b=-3;b<4;b++)for(let a=-3;a<4;a++)if(Math.max(Math.abs(a),Math.abs(b))===3)setObj(idx(CX+a,CY+b),'wall1');setObj(st,'stair');Z.tr={[st]:d};landung(0,st);for(let b=-3;b<4;b++)for(let a=-3;a<4;a++)S.ups[0].g[idx(CX+a,CY+b)]=G.WOOD;Z.live=buildLights();return st}});return p};
const p=await auf('iPhone 13');const R=await p.evaluate(()=>{const o=[],t=(n,k,x)=>o.push([n,!!k,x]);
 for(let d=0;d<4;d++){const st=haus(d),[dx,dy]=TRI[d],yaw=Math.atan2(dy,dx);P.x=CX*T+8-dx*26+dy*4;P.y=CY*T+8-dy*26+dx*4;steh();let max=0,vor=EGO.hy;lauf(3,yaw);let sprung=0,la=null;lauf(75,yaw,1,()=>{const A=hoeheP();if(la!=null)sprung=Math.max(sprung,Math.abs(A-la));la=A});t('Treppe Richtung '+d+': ohne Knopf oben',S.fz===1&&Math.abs(SPR.h)<.01&&Z===S.ups[0],[S.fz,+SPR.h.toFixed(2),(P.x/T-CX).toFixed(1),(P.y/T-CY).toFixed(1)]);t('  gleichmäßig hinauf',sprung<.2,+sprung.toFixed(3));
  P.x=CX*T+8+dx*26;P.y=CY*T+8+dy*26;steh();lauf(80,yaw+Math.PI);t('  und wieder hinunter',S.fz===0&&Math.abs(SPR.h)<.01&&P.hp===100,[S.fz,+SPR.h.toFixed(2),P.hp])}
 // Von der Seite und von hinten steht das Geländer im Weg
 haus(0);S.fz=1;Z=S.ups[0];P.x=CX*T+8;P.y=(CY+2)*T;steh();let tief=9;lauf(60,-Math.PI/2,1,()=>tief=Math.min(tief,hoeheP()));t('kein Geländer: am Lochrand fällt man auf die Treppe',tief<EH-.1&&P.hp===100,[S.fz,(P.y/T-CY).toFixed(2)]);
 // Mitten auf der Treppe speichern und laden
 haus(0);P.x=CX*T+8;P.y=CY*T+34;steh();lauf(28,-Math.PI/2);const mh=SPR.h;S=unpackState(SAVE.rec(S));play();paused=true;steh();t('auf der Treppe speichern, danach frei',mh>.2&&!klemmt()&&(lauf(30,Math.PI/2),true),[+mh.toFixed(2),S.fz,(P.x/T-CX).toFixed(1),(P.y/T-CY).toFixed(1)]);
 // Über die Dachkante laufen
 haus(0);S.fz=1;Z=S.ups[0];P.x=(CX+2)*T+8;P.y=CY*T+8;steh();lauf(70,0);t('über die Kante laufen und unten landen',S.fz===0&&Math.abs(SPR.h)<.01&&P.x>(CX+4)*T&&Z===S.over,[S.fz,+SPR.h.toFixed(2),(P.x/T-CX).toFixed(1)]);t('ein Stockwerk tut nicht weh',P.hp===100,P.hp);
 haus(0);S.fz=1;Z=S.ups[0];P.x=(CX+3)*T;P.y=CY*T+8;steh();paused=false;EGO.sy=-1;lauf(6,0);paused=false;hopp();lauf(80,0);t('vom Dach springen',S.fz===0&&Math.abs(SPR.h)<.01&&P.x>(CX+5)*T&&P.hp>85&&!klemmt(),[P.hp,(P.x/T-CX).toFixed(1)]);
 // Zwei Stockwerke
 haus(0);{const s2=idx(CX,CY-2);S.ups[0].o[s2]=0;Z=S.ups[0];setObj(s2,'stair');landung(1,s2);for(let b=-3;b<4;b++)for(let a=-3;a<4;a++)S.ups[1].g[idx(CX+a,CY+b)]=G.WOOD;S.fz=2;Z=S.ups[1];P.x=(CX+2)*T+8;P.y=CY*T+8;P.hp=100;steh();lauf(110,0);t('zwei Stockwerke tun weh',S.fz===0&&P.hp<95&&P.hp>50,[S.fz,P.hp])}
 // Unten hält die Wand, oben auf der Krone nicht
 haus(0);P.x=(CX+1)*T+8;P.y=CY*T+8;steh();lauf(60,0);t('Wand hält',P.x<(CX+3)*T&&S.fz===0);paused=false;hopp();let k=0;lauf(40,null,0,()=>k=Math.max(k,hoeheP()));t('Decke bremst den Sprung',k<=EH-1.73,+k.toFixed(2));
 // Stapel: Ab Kiste
 // Rennen
 feld();const weit=(v,y)=>{P.x=CX*T+8-80;P.y=CY*T+8;SPR.re=0;SPR.vx=SPR.vy=0;lauf(30,0,v);const x=P.x;lauf(60,0,v);return Math.abs(P.x-x)/T};const g=weit(.8),r=weit(1);P.x=CX*T;const zu=weit(-1);t('Rennen schneller als Gehen, rückwärts am langsamsten',r>g*1.3&&zu<r*.8,[g,r,zu].map(v=>+v.toFixed(2)));
 // Bauen: Treppe steigt in Blickrichtung
 for(let q=0;q<4;q++){feld();P.inv[5]={i:'holz',q:90};EGO.yaw=[-Math.PI/2,0,Math.PI/2,Math.PI][q];const[dx,dy]=TRI[q];build={id:'stair',tx:CX+dx*2,ty:CY+dy*2};doBuild();UI.endBuild();let m=0;lauf(80,EGO.yaw,1,()=>m=Math.max(m,hoeheP()));t('gebaute Treppe '+q+' direkt hinauflaufen',m>=EH-.15&&m<EH+.1,+m.toFixed(2))}
 // Alte Spielstände ohne Richtung
 haus(0);delete S.over.tr;setObj(idx(CX,CY+1),'chest');t('alte Treppe sucht freie Seite',trRicht(0,idx(CX,CY))===1,trRicht(0,idx(CX,CY)));
 // Zerfall
 const teile=()=>S.over.o.filter(q=>O[q]&&O[q].id==='wall1').length;haus(0);t('neuer Stand hat Schonfrist',S.vfG>Date.now());S.vfT-=864e5*2;abwesend();t('in der Schonfrist passiert nichts',!Object.keys(S.over.hp).length);
 S.vfG=0;S.vfT=Date.now()-864e5;setObj(idx(CX+1,CY+1),'chest');Z.box[idx(CX+1,CY+1)]=[{i:'schrott',q:9}];abwesend();const h=S.over.hp[idx(CX+3,CY)],m=O[OID.wall1].hp;t('ein Tag weg: ein Drittel ab',Math.abs(h-m*2/3)<m*.03,h);
 S=unpackState(SAVE.rec(S));S.vfT=Date.now()-864e5*3;play();paused=true;t('vier Tage weg: Holzhaus verfallen, Kiste bleibt',teile()===0&&S.over.box[idx(CX+1,CY+1)][0].q===9&&!S.ups[0].g.some(v=>v!==G.VOID),teile());
 haus(0);S.vfG=0;const w=idx(CX+1,CY+1);setObj(w,'wschr');Z.box[w]=[{i:'holz',q:200}];S.vfT=Date.now()-864e5*3.5;const vorher=teile();abwesend();t('gefüllter Schrank schützt auch bei Abwesenheit',teile()===vorher&&!Object.keys(S.over.hp).length&&Z.box[w][0].q<200,Z.box[w][0].q);
 Z.box[w]=[];S.vfT=Date.now()-864e5*2;abwesend();t('leerer Schrank schützt nicht',Object.keys(S.over.hp).length>20);
 S.vfT=Date.now()+1e9;const n1=JSON.stringify(S.over.hp);abwesend();t('verstellte Uhr schadet nicht',JSON.stringify(S.over.hp)===n1);
 return o});for(const r of R)T(...r);
await Promise.all([['iPhone 13','h',p],['iPhone 13 landscape','q']].map(async([g,k,q])=>{q=q||await auf(g);await q.evaluate(()=>{$('dlg').open&&$('dlg').close();haus(1);delete S.over.o[0];P.x=(CX-2)*T+4;P.y=CY*T+10;EGO.yaw=.12;EGO.nick=.12;EGO.neu=1;REN.spar=0;paused=false});await q.waitForTimeout(5000);await q.screenshot({path:OUT+'tr_'+k+'a.png'});await q.evaluate(()=>{$('dlg').open&&$('dlg').close();paused=false;EGO.sy=-1});await q.waitForFunction(()=>hoeheP()>1.1,null,{timeout:20000}).catch(async()=>T('Treppe im Bild',0,await q.evaluate(()=>[paused,P.x/T-CX,P.y/T-CY,hoeheP(),EGO.sy])));await q.evaluate(()=>{EGO.sy=0;SPR.vx=SPR.vy=0});await q.waitForTimeout(700);await q.screenshot({path:OUT+'tr_'+k+'b.png'});await q.evaluate(()=>{S.fz=1;Z=S.ups[0];SPR.h=0;P.x=(CX-2)*T;P.y=(CY+2)*T;EGO.yaw=-.75;EGO.nick=-.45;EGO.neu=1});await q.waitForTimeout(2500);await q.screenshot({path:OUT+'tr_'+k+'c.png'})}));
console.log(bad?bad+' FEHLER':'ALLES OK');await b.close();s.close();process.exit(bad?1:0)})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,600));process.exit(1)})
