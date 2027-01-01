// Etagen: Treppe, Boden oben, Wände, Einsturz, Kisteninhalt, Gegner folgen, Bett, Speichern, alter Stand
const {chromium,devices}=require('playwright');const srv=require('./srv');const path=require('path'),OUT=process.env.OUT||require('os').tmpdir();
(async()=>{const s=srv(8821),b=await chromium.launch();const errs=[];
const open=async d=>{const c=await b.newContext({...devices[d],deviceScaleFactor:2});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.stack));await p.goto('http://localhost:8821/');await p.waitForFunction(()=>!$('go').disabled,null,{timeout:15000});await p.click('#go');return p};
const p=await open('iPhone 13');
const r=await p.evaluate(()=>{const o=[],ok=(t,v,x='')=>o.push((v?'ok   ':'FEHL ')+t+' '+x);const step=n=>{for(let k=0;k<n;k++){paused=false;IN.x=IN.y=0;IN.act=false;P.hp=100;P.food=P.water=90;update(1/60)}paused=true};
 S=newState(4);S.q=17;S.t=1.4;play();paused=true;const sp=spawner;spawner=()=>{};const cx=80,cy=84;
 for(let y=-9;y<10;y++)for(let x=-9;x<10;x++){Z.o[idx(cx+x,cy+y)]=0;Z.g[idx(cx+x,cy+y)]=G.GRASS??Z.g[idx(cx+x,cy+y)]}E=[];
 for(let y=-2;y<3;y++)for(let x=-3;x<4;x++)if(Math.abs(x)===3||Math.abs(y)===2)setObj(idx(cx+x,cy+y),x===0&&y===2?'door':'wall2');
 const st=idx(cx+2,cy-1);setObj(st,'stair');landung(0,st);P.x=(cx+1)*16+8;P.y=(cy-1)*16+8;
 etage(1,st);ok('Hinauf',S.fz===1&&Z===S.ups[0]);ok('Treppe oben',Z.o[st]===OID.stairo);
 for(let y=-2;y<3;y++)for(let x=-3;x<4;x++){const i=idx(cx+x,cy+y);if(stuetze(1,i))Z.g[i]=G.WOOD}ok('Boden komplett gestützt',[...Array(35)].every((_,k)=>Z.g[idx(cx-3+k%7,cy-2+(k/7|0))]===G.WOOD));
 ok('Zu weit weg nicht gestützt',!stuetze(1,idx(cx+8,cy)));
 for(let x=-3;x<4;x++)setObj(idx(cx+x,cy-2),'wall1');const k=idx(cx-2,cy);setObj(k,'chest');Z.box[k]=[{i:'schrott',q:7}];
 step(60);ok('60 Takte oben',S.fz===1);
 const a=unpackState(SAVE.rec(S));ok('Speichern Etage',a.fz===1&&a.ups.length===1&&a.ups[0].box[k][0].q===7&&a.ups[0].o[st]===OID.stairo&&a.ups[0].g[0]===G.VOID);
 const old=JSON.parse(JSON.stringify(SAVE.rec(S)));loadRec(SAVE.rec(S));paused=true;ok('Laden Etage',S.fz===1&&Z===S.ups[0]&&Z.box[k][0].q===7);
 E=[];const e=onZ(S.over,()=>spawn('schlurf',(cx-1)*16+8,(cy)*16+8));e.z=0;e.sti=undefined;let n=0;P.x=(cx-2)*16+8;P.y=(cy+1)*16+8;while(e.z===0&&n++<60)step(30);ok('Gegner kommt die Treppe hoch',e.z===1,(n/2|0)+' s');E=[];
 P.x=(cx)*16+8;P.y=(cy+2)*16+4;P.ang=Math.PI/2;const c=context();ok('Springen-Knopf',c&&c.t==='Springen',c&&c.t);interact();ok('Unten gelandet',S.fz===0&&Z===S.over);
 // Einsturz: alle Wände und Treppe weg, Kisteninhalt muss überleben
 for(let y=-2;y<3;y++)for(let x=-3;x<4;x++){const i=idx(cx+x,cy+y);if(Z.o[i]&&i!==st)weg(i)}ok('Treppe trägt noch',S.ups[0].g[st]===G.WOOD);weg(st);
 ok('Oben alles weg',S.ups[0].g.every(v=>v===G.VOID)&&S.ups[0].o.every(v=>!v));const all=[S.over,...S.ups].flatMap(z=>Object.values(z.box)).flat().filter(q=>q&&q.i==='schrott').reduce((t,q)=>t+q.q,0)+DR.filter(d=>d.i==='schrott').reduce((t,d)=>t+d.q,0);ok('Kisteninhalt überlebt',all>=7,all);
 // Bett
 for(let y=-2;y<3;y++)for(let x=-3;x<4;x++)Z.o[idx(cx+x,cy+y)]=0;for(let y=-2;y<3;y++)for(let x=-3;x<4;x++)if(Math.abs(x)===3||Math.abs(y)===2)setObj(idx(cx+x,cy+y),x===0&&y===2?'door':'wall1');
 const bd=idx(cx,cy);setObj(bd,'bed2');P.x=cx*16+8;P.y=(cy+1)*16+8;E=[];P.bed=bd;P.bedz=0;S.t=2.85;nachtschlaf();ok('Bett überspringt Nacht',S.t>3.2&&S.t<3.26,S.t);
 S.t=2.85;weg(idx(cx-3,cy));nachtschlaf();ok('Offenes Haus: Schlafen geht trotzdem',S.t>3.2&&S.t<3.26,S.t);setObj(idx(cx-3,cy),'wall1');S.t=5.85;nachtschlaf();ok('fünfte Nacht: Schlaf wie sonst',S.t>5.85);
 ok('Wiederbelebung am Bett',(respawnState(),hyp(P.x-(cx*16+8),P.y-(cy*16+8))<30));
 // Abreißen über den Baumodus
 S.t=1.4;P.x=(cx-1)*16+8;P.y=cy*16+8;const h0=P.inv.reduce((t,q)=>t+(q&&q.i==='holz'?q.q:0),0);setObj(idx(cx-2,cy),'wall1');build={id:'x'};let g=null;for(const an of[Math.PI,0,1.57,-1.57]){P.ang=an;g=ghost();if(g&&g.ok)break}ok('Abreißen erlaubt',g&&g.ok);build=null;
 spawner=sp;window.__o={cx,cy,st};return o.join('\n')});console.log(r);
const scene=(p,f,q)=>p.evaluate(([f,quer])=>{S=newState(4);S.q=17;S.t=f===3?1.86:1.45;play();paused=true;spawner=()=>{};const cx=80,cy=84;for(let y=-9;y<10;y++)for(let x=-9;x<10;x++)Z.o[idx(cx+x,cy+y)]=0;E=[];
 for(let y=-2;y<3;y++)for(let x=-3;x<4;x++){const i=idx(cx+x,cy+y);Z.g[i]=G.WOOD;if(Math.abs(x)===3||Math.abs(y)===2)setObj(i,x===0&&y===2?'door':'wall2')}
 const st=idx(cx+2,cy-1);setObj(st,'stair');landung(0,st);setObj(idx(cx-1,cy),'fire');setObj(idx(cx-2,cy-1),'chest');
 onZ(S.ups[0],()=>{for(let y=-2;y<3;y++)for(let x=-3;x<4;x++){const i=idx(cx+x,cy+y);Z.g[i]=G.WOOD;if((Math.abs(x)===3||Math.abs(y)===2)&&!(y===2&&Math.abs(x)<2))setObj(i,'wall1')}setObj(idx(cx-1,cy-1),'bed2');setObj(idx(cx+1,cy+1),'torch')});
 if(f===1)etage(1,st);P.x=cx*16+8;P.y=(f===0?cy+4:cy+1)*16+8;const e=onZ(S.over,()=>spawn('schlurf',(cx+5)*16,(cy+3)*16));e.z=0;REN.snap=1;REN.ch.clear();REN.lit.clear();REN.first=1},[f]);
const nm=['aussen','oben','innen','nacht'];for(let f=0;f<4;f++){await scene(p,f);await p.waitForTimeout(900);await p.screenshot({path:path.join(OUT,'et_'+nm[f]+'.png')})}
console.log(errs.length?[...new Set(errs)].slice(0,4).join('\n'):'keine Fehler');await b.close();s.close()})().catch(e=>{console.log(e.message);process.exit(1)})
