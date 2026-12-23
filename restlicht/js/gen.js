// Restlicht – Welt und Bunker erzeugen
'use strict';
function newZone(w,h,fill){return{w,h,g:new Uint8Array(w*h).fill(fill),o:new Uint8Array(w*h),hp:{},box:{},bt:{},gone:[],poi:[],mobs:[]}}
function genWorld(seed){
  const W=160,H=160,z=newZone(W,H,G.GRASS),r=RNG(seed),at=(x,y)=>y*W+x;
  const P={start:{x:80,y:84,r:9,n:'Lichtung'},town:{x:44+r.i(-3,3),y:50+r.i(-3,3),r:19,n:'Altstadt'},gas:{x:82+r.i(-4,4),y:44+r.i(-3,3),r:8,n:'Tankstelle'},
    camp:{x:120+r.i(-3,3),y:54+r.i(-3,3),r:12,n:'Militärlager'},mast:{x:122+r.i(-3,3),y:112+r.i(-3,3),r:9,n:'Funkmast'},bunker:{x:42+r.i(-3,3),y:112+r.i(-3,3),r:9,n:'Bunker'},farm:{x:82+r.i(-4,4),y:126+r.i(-3,3),r:11,n:'Alter Hof'}};
  z.P=P;
  const near=(x,y,p)=>hyp(x-p.x,y-p.y)<p.r+fbm(x*.2,y*.2,seed+5)*4-1;
  const wet=new Uint8Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=at(x,y),d=hyp(x-80,y-80)/80,e=fbm(x*.035,y*.035,seed),f=fbm(x*.055,y*.055,seed+50);
    const sea=d+ (e-.5)*.42;
    const rx=100+Math.sin(y*.055+seed%7)*13+(fbm(y*.08,3,seed+9)-.5)*20, river=Math.abs(x-rx)<1.7+fbm(x*.1,y*.1,seed+4)*1.5;
    const lake=hyp((x-66)/9,(y-100)/6)+(e-.5)*1.4<.9;
    let g=f>.56?G.FOREST:G.GRASS;
    if(fbm(x*.09,y*.09,seed+77)>.69)g=G.DIRT;
    if(sea>.9){wet[i]=1;g=G.WATER}else if(sea>.85)g=G.SAND;
    else if(river||lake){wet[i]=1;g=G.WATER}
    z.g[i]=g}
  for(const k in P){const p=P[k];for(let y=p.y-p.r-4;y<=p.y+p.r+4;y++)for(let x=p.x-p.r-4;x<=p.x+p.r+4;x++)if(near(x,y,p)&&z.g[at(x,y)]!==G.FOREST)z.g[at(x,y)]=G.GRASS,wet[at(x,y)]=0}
  // Ufer
  const src=z.g.slice();
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=at(x,y);if(src[i]!==G.WATER&&[i-1,i+1,i-W,i+W].some(j=>src[j]===G.WATER)&&fbm(x*.15,y*.15,seed+2)>.42)z.g[i]=G.SAND}
  // Straßen
  const road=(a,b)=>{let x=a.x,y=a.y,n=0;const bend=r()*TAU;while(hyp(x-b.x,y-b.y)>1&&n++<400){const an=Math.atan2(b.y-y,b.x-x)+Math.sin(n*.09+bend)*.55*Math.min(1,hyp(x-b.x,y-b.y)/14);x+=Math.cos(an);y+=Math.sin(an);
    for(let dy=-1;dy<=0;dy++)for(let dx=-1;dx<=0;dx++){const i=at(Math.round(x+dx),Math.round(y+dy));z.g[i]=z.g[i]===G.WATER||z.g[i]===G.WOOD?G.WOOD:G.ROAD}}};
  road(P.start,P.gas);road(P.gas,P.town);road(P.gas,P.camp);road(P.start,P.farm);road(P.farm,P.bunker);road(P.farm,P.mast);road(P.town,P.bunker);
  const put=(x,y,id)=>{const i=at(x,y);if(x<2||y<2||x>W-3||y>H-3||z.g[i]===G.WATER)return;z.o[i]=OID[id]};
  const free=(x,y)=>!z.o[at(x,y)]&&z.g[at(x,y)]!==G.WATER;
  function house(x,y,w,h,fl,boxes){
    for(let yy=-1;yy<=h;yy++)for(let xx=-1;xx<=w;xx++){const i=at(x+xx,y+yy);if(z.g[i]===G.ROAD||z.g[i]===G.WATER||z.o[i])return false}
    for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const i=at(x+xx,y+yy),e=xx===0||yy===0||xx===w-1||yy===h-1;z.g[i]=fl;
      if(e){const c=(xx===0||xx===w-1)&&(yy===0||yy===h-1);if(c||r()>.13)z.o[i]=OID[!c&&r()<.2?'rwin':'rwall']}}
    const dx=x+r.i(2,w-3),dy=r()<.65?y+h-1:y;z.o[at(dx,dy)]=0;z.o[at(dx+(w>5?1:0),dy)]=0;
    let n=boxes,t=0;while(n>0&&t++<60){const xx=x+r.i(1,w-2),yy=y+r.i(1,h-2);if(Math.abs(xx-dx)<2&&Math.abs(yy-dy)<2||!free(xx,yy))continue;
      if(xx>x+1&&xx<x+w-2&&yy>y+1&&yy<y+h-2)continue;z.o[at(xx,yy)]=OID[r()<.7?'cabinet':'crate'];n--}
    if(w>5&&h>5&&free(x+(w>>1),y+(h>>1)))z.o[at(x+(w>>1),y+(h>>1))]=OID.table;
    return true}
  // Altstadt
  {const p=P.town;for(let k=-14;k<=14;k++)for(const s of[-1,0]){z.g[at(p.x+k,p.y+s)]=G.ROAD;if(Math.abs(k)<13)z.g[at(p.x+s,p.y+k)]=G.ROAD}
   let n=0,t=0;while(n<11&&t++<5000){const w=r.i(6,8),h=r.i(5,7),x=p.x+r.i(-16,16-w),y=p.y+r.i(-15,15-h);if(house(x,y,w,h,r()<.6?G.WOOD:G.CONC,r.i(1,3)))n++}
   for(let k=0;k<7;k++){const x=p.x+r.i(-13,12),y=p.y+r.i(-1,0);if(free(x,y)&&free(x+1,y))put(x,y,'car')}
   for(let k=0;k<16;k++){const x=p.x+r.i(-16,16),y=p.y+r.i(-15,15);if(free(x,y))put(x,y,r.p(['barrel','barrel','crate','fence','sign']))}}
  {const p=P.gas;house(p.x-7,p.y-6,8,6,G.CONC,3);for(let yy=0;yy<4;yy++)for(let xx=0;xx<7;xx++){const i=at(p.x+1+xx,p.y-5+yy);if(!z.o[i])z.g[i]=G.CONC}
   put(p.x+3,p.y-4,'barrel');put(p.x+5,p.y-4,'barrel');put(p.x+4,p.y-2,'car');put(p.x-3,p.y+3,'car');put(p.x+2,p.y+3,'sign')}
  {const p=P.camp;for(let k=-9;k<=9;k++)for(const[a,b]of[[k,-8],[k,8],[-9,k*8/9|0],[9,k*8/9|0]])if(z.g[at(p.x+a,p.y+b)]!==G.ROAD&&r()>.2)put(p.x+a,p.y+b,'sandbag');
   for(let yy=-7;yy<8;yy++)for(let xx=-8;xx<9;xx++){const i=at(p.x+xx,p.y+yy);if(z.g[i]!==G.ROAD&&fbm(xx*.3,yy*.3,seed+8)>.4)z.g[i]=G.DIRT}
   house(p.x-6,p.y-6,6,5,G.CONC,1);for(const[a,b]of[[3,-5],[5,-3],[-4,4],[4,4],[6,2]])if(free(p.x+a,p.y+b))put(p.x+a,p.y+b,'mil');for(const[a,b]of[[2,3],[-6,2],[7,-6]])put(p.x+a,p.y+b,'barrel');put(p.x-1,p.y+5,'car')}
  {const p=P.mast;for(let yy=-2;yy<3;yy++)for(let xx=-2;xx<3;xx++)z.g[at(p.x+xx,p.y+yy)]=G.CONC;put(p.x,p.y-1,'mast');put(p.x-2,p.y+1,'crate');put(p.x+2,p.y,'barrel');z.P.mast.o=at(p.x,p.y-1)}
  {const p=P.bunker;for(let yy=-3;yy<3;yy++)for(let xx=-3;xx<4;xx++)z.g[at(p.x+xx,p.y+yy)]=G.CONC;put(p.x,p.y-1,'bunker');for(const[a,b]of[[-3,1],[3,1],[-2,-3],[2,-3]])put(p.x+a,p.y+b,'sandbag');put(p.x-3,p.y-2,'mil');z.P.bunker.o=at(p.x,p.y-1)}
  {const p=P.farm;house(p.x-8,p.y-8,8,7,G.WOOD,3);house(p.x+3,p.y-7,6,5,G.WOOD,1);for(let yy=2;yy<8;yy++)for(let xx=-8;xx<8;xx++){const i=at(p.x+xx,p.y+yy);if(z.g[i]===G.ROAD||z.g[i]===G.WATER)continue;z.g[i]=G.MUD;if(yy%2===0&&r()<.3)put(p.x+xx,p.y+yy,r()<.6?'bush':'shroom')}}
  // Natur
  for(let y=3;y<H-3;y++)for(let x=3;x<W-3;x++){const i=at(x,y),g=z.g[i];if(z.o[i])continue;const q=r(),st=hyp(x-80,y-84);
    if(st<3.5)continue;
    let inP=0;for(const k in P)if(k!=='start'&&hyp(x-P[k].x,y-P[k].y)<P[k].r)inP=1;
    if(g===G.FOREST){if(q<.17)z.o[i]=OID[fbm(x*.07,y*.07,seed+31)>.5?'pine':'oak'];else if(q<.185)z.o[i]=OID.dead;else if(q<.2)z.o[i]=OID.rock;else if(q<.225)z.o[i]=OID.shroom;else if(q<.25)z.o[i]=OID.twig;else if(q<.263)z.o[i]=OID.bush}
    else if(g===G.GRASS){const k=inP?.4:1;if(q<.026*k)z.o[i]=OID[r()<.75?'oak':'pine'];else if(q<.036*k)z.o[i]=OID.rock;else if(q<.05*k)z.o[i]=OID.bush;else if(q<.066)z.o[i]=OID.twig;else if(q<.082)z.o[i]=OID.pebble}
    else if(g===G.DIRT){if(q<.05)z.o[i]=OID.rock;else if(q<.075)z.o[i]=OID.ore;else if(q<.12)z.o[i]=OID.pebble;else if(q<.13)z.o[i]=OID.dead}
    else if(g===G.SAND){if(q<.03)z.o[i]=OID.pebble;else if(q<.045)z.o[i]=OID.twig}}
  // Startausstattung in Sichtweite
  for(const[a,b,id]of[[-3,-3,'twig'],[2,-4,'twig'],[4,1,'twig'],[-4,2,'pebble'],[3,3,'pebble'],[-2,4,'pebble'],[5,-2,'bush'],[-6,-1,'oak'],[6,4,'rock'],[0,5,'car']])put(80+a,84+b,id);
  z.poi=Object.keys(P).map(k=>({k,x:P[k].x,y:P[k].y,r:P[k].r,n:P[k].n}));delete z.P;
  z.sx=80*T+8;z.sy=84*T+8;return z}

function genBunker(seed,lvl){
  const W=68,H=52,z=newZone(W,H,G.VOID),r=RNG(seed),at=(x,y)=>y*W+x,CW=17,CH=17;z.lvl=lvl;
  const cells=[];for(let cy=0;cy<3;cy++)for(let cx=0;cx<4;cx++)cells.push({cx,cy,i:cells.length});
  const adj=c=>cells.filter(d=>Math.abs(d.cx-c.cx)+Math.abs(d.cy-c.cy)===1);
  const boss=cells[r.p([3,7,11])],start=cells[r.p([0,4,8])];
  const seen=new Set([start.i]),st=[start],E=[];start.d=0;
  while(st.length){const c=st[st.length-1],n=adj(c).filter(d=>!seen.has(d.i)&&d!==boss);if(!n.length){st.pop();continue}const d=r.p(n);seen.add(d.i);d.d=c.d+1;E.push([c,d]);st.push(d)}
  const gate=adj(boss).sort((a,b)=>b.d-a.d)[0];E.push([gate,boss]);
  const rest=cells.filter(c=>c!==boss&&c!==start&&c!==gate),key=rest.sort((a,b)=>b.d-a.d)[0];
  for(const c of cells){const w=c===boss?13:r.i(7,11),h=c===boss?12:r.i(6,10);c.w=w;c.h=h;c.x=c.cx*CW+((CW-w)>>1);c.y=c.cy*CH+((CH-h)>>1);c.mx=c.cx*CW+8;c.my=c.cy*CH+8;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)z.g[at(c.x+x,c.y+y)]=G.DUNG}
  for(const[a,b]of E){let x=a.mx,y=a.my;const dx=Math.sign(b.mx-x),dy=Math.sign(b.my-y);while(x!==b.mx||y!==b.my){for(const[ox,oy]of dx?[[0,0],[0,1]]:[[0,0],[1,0]]){z.g[at(x+ox,y+oy)]=G.DUNG}x+=dx;y+=dy}}
  // Panzertür direkt vor dem Wachraum
  {const dx=Math.sign(boss.mx-gate.mx),dy=Math.sign(boss.my-gate.my);let x=dx?(dx>0?boss.x-1:boss.x+boss.w):boss.mx,y=dy?(dy>0?boss.y-1:boss.y+boss.h):boss.my;z.o[at(x,y)]=OID.ddoor;z.o[at(x+(dy?1:0),y+(dx?1:0))]=OID.ddoor}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(z.g[at(x,y)]!==G.VOID)continue;let n=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<W&&Y<H&&z.g[at(X,Y)]===G.DUNG)n=1}if(n)z.o[at(x,y)]=OID.dwall}
  const lane=(c,x,y)=>Math.abs(x-c.mx)<3&&true&&Math.abs(y-c.my)<3||(x-c.mx===0||x-c.mx===1)||(y-c.my===0||y-c.my===1);
  const place=(c,id,n)=>{let t=0;while(n>0&&t++<80){const x=c.x+r.i(0,c.w-1),y=c.y+r.i(0,c.h-1),i=at(x,y);if(z.o[i]||lane(c,x,y))continue;z.o[i]=OID[id];n--}};
  const mob=(k,c)=>{let t=0;while(t++<40){const x=c.x+r.i(0,c.w-1),y=c.y+r.i(0,c.h-1);if(!z.o[at(x,y)]){z.mobs.push({k,x:x*T+8,y:y*T+8});return}}};
  for(const c of cells){
    if(c===boss){z.o[at(c.mx,gate.cy<boss.cy?c.y+c.h-1:c.y)]=OID.bchest;for(const[a,b]of[[1,1],[c.w-2,1],[1,c.h-2],[c.w-2,c.h-2]])z.o[at(c.x+a,c.y+b)]=OID.lampr;z.mobs.push({k:'boss',x:c.mx*T+8,y:(c.y+4)*T});z.bossRoom=[c.x,c.y,c.w,c.h];continue}
    if(c===start){z.o[at(c.mx-2,c.my-2)]=OID.ladder;z.sx=(c.mx-2)*T+8;z.sy=(c.my-1)*T+10;place(c,'dcrate',1);place(c,'lampg',1);continue}
    if(c===key){z.o[at(c.x+1,c.y)]=OID.kcrate;place(c,'lampr',2);mob('speier',c);mob('schlurf',c);mob('renner',c);continue}
    const th=r.i(0,2);place(c,r()<.6?'lampg':'lampr',r.i(1,2));
    if(th===0){place(c,'dcrate',r.i(1,2));place(c,'barrel',2)}else if(th===1){place(c,'server',r.i(2,4));if(r()<.5)place(c,'dcrate',1)}else{place(c,'locker',r.i(1,3));place(c,'table',1)}
    const n=2+Math.min(3,lvl-1)+(r()<.5?1:0);for(let k=0;k<n;k++)mob(r()<.55?'schlurf':r()<.6?'renner':'speier',c);if(r()<.3)mob(['heuler','blaeh','schild'][Math.floor(r()*3)],c)}
  return bunkerMehr(z,{cells,E,boss,start,key,gate,lvl,seed,lane})}
