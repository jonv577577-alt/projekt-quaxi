// Tagsüber keine Infizierten draußen, nachts wenige, Wachen nur an großen Orten, morgens verschwinden die Nachtgestalten
process.env.EGO='1';process.env.QUER='1';const PO=+process.argv[2]||8986;const{chromium,devices}=require('playwright'),srv=require('./srv');(async()=>{const s=srv(PO),b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13 landscape'],serviceWorkers:'block'}),p=await c.newPage();let F=0;const ok=(n,k,x)=>{console.log((k?'ok   ':'BAD  ')+n,x===undefined?'':JSON.stringify(x));if(!k)F++};p.on('pageerror',e=>ok('Fehler '+e.message,0));
await p.goto('http://localhost:'+PO+'/',{timeout:90000});await p.waitForFunction(()=>!$('go').disabled,null,{timeout:90000});
const r=await p.evaluate(()=>{REN.draw=()=>{};S=newState(77);S.an={s:9};play();paused=true;const o={};const leer=()=>{E.length=0;spT=0;monT=0;P.hp=100;dead=false;S.ro={};S.rl={}};
 const zaehl=(tag,f,x,y,n=60)=>{let mx=0,arten={},wa=0;S.t=tag+f;leer();P.x=x*T+8;P.y=y*T+8;for(let k=0;k<n;k++){monT=0;spT=0;spawner(2);const i=E.filter(e=>INFK(e.k)&&!e.gone).length;mx=Math.max(mx,i);wa=Math.max(wa,E.filter(e=>e.wache).length)}for(const e of E)arten[e.k]=(arten[e.k]||0)+1;return[mx,wa,arten]};
 const orte={};for(const q of Z.poi)orte[q.k]=orte[q.k]||q;const gross=orte.camp||orte.kraft,klein=orte.town,wald=[S.p0?.[0]??140,150];
 o.tag={};for(const d of[1,3,6,12])o.tag[d]=[zaehl(d,.5,...wald),...Object.values(orte).map(q=>zaehl(d,.5,q.x,q.y+(q.r||6)*.5|0,16))].map(q=>q[0]);
 o.camp=zaehl(3,.5,gross.x,gross.y);o.stadt=zaehl(3,.5,klein.x,klein.y);o.nacht={};for(const d of[1,2,4,9,14]){S.st.dawn=1;o.nacht[d]=[zaehl(d,.95,...wald)[0],blood()]}
 // Wachen kommen nach einem Sieg nicht sofort wieder
 leer();S.t=2.5;P.x=gross.x*T;P.y=gross.y*T;for(let k=0;k<40;k++){spT=0;spawner(2)}const n0=E.filter(e=>e.wache).length;for(const e of[...E])if(e.wache){ortTot(e);e.gone=1}E.length=0;for(let k=0;k<40;k++){spT=0;spawner(2)}o.ruhig=[n0,E.filter(e=>e.wache).length];
 // Morgens
 leer();S.t=2.95;P.x=wald[0]*T;P.y=wald[1]*T;const e=spawn('schlurf',P.x+60,P.y),t=spawn('schlurf',P.x-60,P.y);e.nz=1;S.t=3.4;for(let k=0;k<14;k++){friT=0;friedTakt(.5)}o.morgen=[e.gone||e.hp<=0?1:0,t.hp>0?1:0];
 // Warnen, dann erst angreifen; wer geht, wird in Ruhe gelassen; wer schießt, bekommt Antwort
 {const lauf=(weg,schuss)=>{leer();S.t=3.5;const f=freiPlatz();P.x=f[0];P.y=f[1];const e=spawn('schuetze',P.x+150,P.y);e.wache=1;let z=0;if(schuss)e.hp-=5;for(let i=0;i<30*12;i++){P.kx=P.ky=0;P.x=f[0]+(weg==='nah'?Math.min(90,i*.8):weg==='weg'?-Math.min(200,i*1.4):40);P.y=f[1];P.hp=100;update(1/30);if(e.zo&&!z)z=i/30}return z};
 function freiPlatz(){const Z=S.over;for(let y=100;y<Z.h-100;y+=5)for(let x=100;x<Z.w-100;x+=5){let k=1;for(let b=-3;b<4&&k;b++)for(let a=-14;a<14;a++){const i=(y+b)*Z.w+x+a;if(Z.o[i]||![G.GRASS,G.DIRT].includes(Z.g[i])){k=0;break}}if(k)return[x*T+8,y*T+8]}return[0,0]}
 o.warn={nah:lauf('nah'),weg:lauf('weg'),bleib:lauf('bleib'),schuss:lauf('weg',1)}}
 // Orte liefern genug Stoff ohne Zombies
 o.wolf=[];return o});
ok('tagsüber keine Infizierten, nirgends',Object.values(r.tag).flat().every(n=>n===0),r.tag);ok('Wachen am großen Ort',r.camp[1]>=1&&r.camp[1]<=3,r.camp);ok('Altstadt ohne Wachen',r.stadt[1]===0,r.stadt);
ok('nachts wenige',Object.values(r.nacht).every(([n,bl])=>n>=1&&n<=(bl?7:3)),r.nacht);ok('nach dem Sieg ruhig',r.ruhig[0]>=1&&r.ruhig[1]===0,r.ruhig);ok('morgens weg, andere bleiben',r.morgen[0]&&r.morgen[1],r.morgen);
{const w=r.warn;ok('Wache warnt erst',w.nah>1.3&&w.nah<6,w);ok('wer geht, wird in Ruhe gelassen',w.weg===0);ok('wer bleibt, bekommt Ärger',w.bleib>5);ok('wer schießt, sofort',w.schuss>0&&w.schuss<.3||w.schuss===0&&false,w.schuss)}
console.log(F?F+' FEHLER':'ALLES OK');await b.close();s.close();process.exit(F?1:0)})()
