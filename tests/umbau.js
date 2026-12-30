// Bestehende Welt bekommt die neue Landschaft: Gebautes, Kisten, Figur und alte Insel bleiben, Rest ist neu, Sicherung liegt bereit
process.env.EGO='1';process.env.QUER='1';const{chromium,devices}=require('playwright'),srv=require('./srv');(async()=>{const s=srv(8980),b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13 landscape'],serviceWorkers:'block'}),p=await c.newPage();let F=0;const ok=(n,k,x)=>{console.log((k?'ok   ':'BAD  ')+n,x===undefined?'':JSON.stringify(x));if(!k)F++};p.on('pageerror',e=>ok('Fehler '+e.message,0));
await p.goto('http://localhost:8980/',{timeout:90000});await p.waitForFunction(()=>!$('go').disabled,null,{timeout:90000});
for(const[n,k,x]of await p.evaluate(()=>{const o=[],t=(n,k,x)=>o.push([n,!!k,x]);REN.draw=()=>{};spawner=()=>{};const sa=1111;S=newState(sa);S.an={s:9};S.over=grosseWelt(sa,KF1);S.ups=[];Z=S.over;play();paused=true;E.length=0;const W=Z.w,A=kBasis(sa,W,KF1),B=kBasis(sa,W,KF2);
 // Drei Häuser: eines, wo künftig Meer ist, eines im Land, eines auf der alten Insel
 const frei=(f)=>{for(let y=300;y<W-300;y+=37)for(let x=300;x<W-300;x+=41){let g=1;for(let b=-24;b<25&&g;b+=4)for(let a=-24;a<25;a+=4)if(!f(idx(x+a,y+b))){g=0;break}if(g)return[x,y]}};
 const land=i=>A.g[i]!==G.WATER,h1=frei(i=>land(i)&&B.g[i]===G.WATER),h2=frei(i=>land(i)&&B.g[i]!==G.WATER&&A.g[i]!==B.g[i])||[1500,1500];
 const bau=([x,y])=>{for(let b=-3;b<4;b++)for(let a=-3;a<4;a++){const i=idx(x+a,y+b);setObj(i,0);Z.g[i]=G.WOOD;if(Math.max(Math.abs(a),Math.abs(b))===3)setObj(i,'wall3');else (Z.da=Z.da||{})[i]=1}setObj(idx(x,y),'chest');Z.box[idx(x,y)]=[{i:'gold',q:7}];const u=oben(1);u.g[idx(x+1,y)]=G.WOOD};
 const hs=[h1,h2,[90,90]].filter(Boolean);hs.forEach(bau);P.x=h2[0]*T+8;P.y=(h2[1]+1)*T+8;S.gid=S.gid||'t';
 const soll=hs.map(([x,y])=>{const q=[];for(let b=-9;b<10;b++)for(let a=-9;a<10;a++){const i=idx(x+a,y+b);q.push(Z.g[i],Z.o[i])}return q.join()}),insel=[];for(let y=0;y<KA;y++)for(let x=0;x<KA;x++)insel.push(Z.g[y*W+x],Z.o[y*W+x]);const px=P.x,py=P.y;
 const rec=SAVE.rec(S),t0=performance.now(),n=unpackState(rec),ms=Math.round(performance.now()-t0),z=n.over;
 t('neue Fassung',z.kf===2&&z.w===W,ms+' ms');t('Haus im künftigen Meer gefunden',!!h1,[h1,h2]);
 hs.forEach(([x,y],k)=>{const q=[];for(let b=-9;b<10;b++)for(let a=-9;a<10;a++){const i=y*W+a+x+b*W;q.push(z.g[i],z.o[i])}t('Haus '+(k+1)+' Feld für Feld gleich',q.join()===soll[k]);const i=y*W+x;t('Kiste '+(k+1)+' mit Inhalt',z.box[i]&&z.box[i][0].i==='gold'&&z.box[i][0].q===7);t('Dach und Obergeschoss '+(k+1),z.da[i+1]&&n.ups[0].g[i+1]===G.WOOD)});
 const i2=[];for(let y=0;y<KA;y++)for(let x=0;x<KA;x++)i2.push(z.g[y*W+x],z.o[y*W+x]);t('alte Insel unverändert',i2.join()===insel.join());t('Figur steht am selben Platz',n.p.x===px&&n.p.y===py);
 let gl=0,zahl=0;for(let i=0;i<z.g.length;i+=97){zahl++;if(z.g[i]===B.g[i]&&z.o[i]===B.o[i])gl++}t('sonst überall die neue Landschaft',gl/zahl>.985,gl/zahl);
 // Vom Haus im Meer trockenen Fußes zum Festland
 if(h1){const q=[h1[1]*W+h1[0]],d=new Uint8Array(W*W);d[q[0]]=1;for(let k=0;k<q.length&&q.length<90000;k++)for(const e of[1,-1,W,-W]){const j=q[k]+e;if(!d[j]&&z.g[j]!==G.WATER){d[j]=1;q.push(j)}}t('Damm verbindet das Haus mit dem Festland',q.length>=90000,q.length)}
 const r2=SAVE.rec(n),m=unpackState(r2);let gleich=1;for(let i=0;i<z.g.length;i++)if(m.over.g[i]!==z.g[i]||m.over.o[i]!==z.o[i]){gleich=0;break}t('danach gespeichert und geladen: gleich',gleich&&m.over.kf===2,Math.round(JSON.stringify(r2).length/1024)+' KB, vorher '+Math.round(JSON.stringify(rec).length/1024));
 t('alter Stand als Sicherung',!!SAVE.get('vorland:'+rec.gid),rec.gid);t('Orte auf Land',z.poi.every(q=>z.g[q.y*W+q.x]!==G.WATER||q.x<KA&&q.y<KA),z.poi.length);
 return o}))ok(n,k,x);
console.log(F?F+' FEHLER':'ALLES OK');await b.close();s.close();process.exit(F?1:0)})()
