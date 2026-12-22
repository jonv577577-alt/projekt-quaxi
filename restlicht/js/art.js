// Restlicht – alle Bilder werden hier Pixel für Pixel erzeugt
'use strict';
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;c.x=x;return c};
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const R=(c,x,y,w,h,col)=>{c.x.fillStyle=col;c.x.fillRect(x,y,w,h)};
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const OUT='#1b1a1f';
function line(c,x0,y0,x1,y1,col,w=1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;c.x.fillStyle=col;for(let i=0;i<=n;i++)c.x.fillRect(Math.round(x0+(x1-x0)*i/n-(w-1)/2),Math.round(y0+(y1-y0)*i/n-(w-1)/2),w,w)}
// dunkle Kontur um alles Gezeichnete
function outline(c,col=OUT,bottom=true){const{width:w,height:h}=c,d=c.x.getImageData(0,0,w,h),s=d.data,o=new Uint8ClampedArray(s),[r,g,b]=hex(col);
  const A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&s[(y*w+x)*4+3]>40;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!A(x,y)&&(A(x-1,y)||A(x+1,y)||A(x,y+1)||(bottom&&A(x,y-1)))){const i=(y*w+x)*4;o[i]=r;o[i+1]=g;o[i+2]=b;o[i+3]=255}
  d.data.set(o);c.x.putImageData(d,0,0);return c}
// schattierte Kugelwolken (Baumkronen, Felsen, Büsche)
function blobs(c,list,ramp,seed=1,rough=1){const{width:w,height:h}=c,d=c.x.getImageData(0,0,w,h),s=d.data,cols=ramp.map(hex);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let best=-9,nx=0,ny=0;for(const[cx,cy,r,ry]of list){const a=(x+.5-cx)/r,b=(y+.5-cy)/(ry||r),q=a*a+b*b+(hash(x,y,seed)-.5)*.16*rough;if(q<1){const z=Math.sqrt(Math.max(0,1-q))+(-cy)*.02;if(z>best){best=z;nx=a;ny=b}}}
    if(best>-9){let l=.5-nx*.32-ny*.5+(hash(x>>1,y>>1,seed+3)-.5)*.34*rough+(BAY[(y&3)*4+(x&3)]/16-.5)*.16;const k=cols[clamp(Math.floor(l*cols.length),0,cols.length-1)],i=(y*w+x)*4;s[i]=k[0];s[i+1]=k[1];s[i+2]=k[2];s[i+3]=255}}
  c.x.putImageData(d,0,0);return c}
const flip=c=>{const o=cv(c.width,c.height);o.x.scale(-1,1);o.x.drawImage(c,-c.width,0);return o};
const white=c=>{const o=cv(c.width,c.height);o.x.drawImage(c,0,0);o.x.globalCompositeOperation='source-in';R(o,0,0,c.width,c.height,'#fff4e0');return o};

// ---------- Boden ----------
const GR={};{const m=(k,...a)=>GR[k]=a.map(hex);
 m(G.GRASS,'#465f34','#50703a','#5a7c40','#688b48');m(G.FOREST,'#324a30','#3a5535','#43603a','#4d6b40');m(G.DIRT,'#6a5139','#755b40','#806648','#8c7252');
 m(G.SAND,'#b0935f','#bb9f69','#c5aa74','#d0b782');m(G.WATER,'#22506c','#265876','#2b6180','#347092');m(G.ROAD,'#4a4b52','#515259','#585a61','#61636a');
 m(G.WOOD,'#7a5636','#86603c','#916a43','#9c754b');m(G.CONC,'#6d6e70','#757678','#7c7e80','#868889');m(G.DUNG,'#373b45','#3d424c','#434853','#4a505b');m(G.MUD,'#523d2c','#5c4532','#664e39','#715740');
 m(G.VOID,'#0b0c10','#0b0c10','#0b0c10','#0b0c10');m(G.ROCK,'#555','#5a5a5a','#606060','#666');m(G.SNOW,'#ccd','#dde','#eef','#fff')}
const hard=g=>g===G.WOOD||g===G.CONC||g===G.DUNG||g===G.VOID;
function chunkCanvas(z,cx,cy){const N=16*T,c=cv(N,N),im=c.x.createImageData(N,N),s=im.data,ox=cx*N,oy=cy*N,W=z.w,H=z.h;
  const tile=(px,py)=>{const x=px>>4,y=py>>4;return x<0||y<0||x>=W||y>=H?(z.lvl?G.VOID:G.WATER):z.g[y*W+x]};
  const wob=new Float32Array(33*33*2);for(let y=0;y<33;y++)for(let x=0;x<33;x++){const X=ox+x*8,Y=oy+y*8;wob[(y*33+x)*2]=(vnoise(X*.045,Y*.045,11)-.5)*20+(vnoise(X*.12,Y*.12,12)-.5)*13;wob[(y*33+x)*2+1]=(vnoise(X*.045,Y*.045,23)-.5)*20+(vnoise(X*.12,Y*.12,24)-.5)*13}
  const wb=(x,y,k)=>{const a=x>>3,b=y>>3,u=(x&7)/8,v=(y&7)/8,i=(b*33+a)*2+k;return lerp(lerp(wob[i],wob[i+2],u),lerp(wob[i+66],wob[i+68],u),v)};
  const soft=(x,y,X,Y)=>{const t0=tile(X,Y);if(hard(t0))return t0;const t=tile(X+Math.round(wb(x,y,0)),Y+Math.round(wb(x,y,1)));return hard(t)?t0:(t0===G.WATER)!==(t===G.WATER)&&0?t0:t};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=ox+x,Y=oy+y,g=soft(x,y,X,Y);let n=vnoise(X*.11,Y*.11,3)*.5+hash(X,Y,1)*.28+vnoise(X*.03,Y*.03,8)*.4-.1;let k=clamp(Math.floor(n*4),0,3),C=GR[g][k],m=1;
    if(g===G.WATER){k=vnoise(X*.05,Y*.12,5)>.6?2:vnoise(X*.05,Y*.12,5)>.35?1:0;C=GR[g][k];const up=soft(x,Math.max(0,y-4),X,Y-4);if(up!==G.WATER&&!hard(up))m=.68;else{const e=[[3,0],[-3,0],[0,3]].some(([a,b])=>soft(clamp(x+a,0,N-1),clamp(y+b,0,N-1),X+a,Y+b)!==G.WATER);if(e)C=GR[g][3]}}
    else if(g===G.WOOD){const p=(Y&15)%8,sh=((Y>>3)*37)%16;if(p===0)m=.7;else if(((X+sh)&31)===0)m=.72;else m=.94+hash(X>>3,Y,2)*.12}
    else if(g===G.CONC){if((X&15)===0||(Y&15)===0)m=.86;if(vnoise(X*.2,Y*.2,31)>.8)m*=.86}
    else if(g===G.DUNG){const a=X&15,b=Y&15;if(a===0||b===0)m=.66;else if(a===1||b===1)m=1.14;const q=hash(X>>4,Y>>4,4);if(q<.12&&a>2&&a<14&&b>2&&b<14&&b%3===0)m=.6;if(vnoise(X*.08,Y*.08,41)>.74)m*=.8}
    else if(g===G.ROAD){if(hash(X,Y,9)>.93)m=1.16;if(vnoise(X*.16,Y*.16,21)>.79)m=.8}
    else if(g===G.MUD){if((Y&7)<2)m=.8;else if((Y&7)===4)m=1.1}
    else if(g===G.GRASS||g===G.FOREST){if(hash(X>>1,Y>>2,6)>.965&&(X&1))m=1.2;if(hash(X,Y,14)>.997)C=g===G.GRASS?(hash(X,Y,15)>.5?[226,205,110]:[214,214,205]):[132,92,58]}
    const i=(y*N+x)*4;s[i]=C[0]*m;s[i+1]=C[1]*m;s[i+2]=C[2]*m;s[i+3]=255}
  c.x.putImageData(im,0,0);return c}

// ---------- Objekte ----------
const SP={}; // id -> [canvas,...], Anker: unten Mitte der Kachel
function shade(c,x,y,rx,ry){c.x.fillStyle='rgba(10,12,20,.3)';for(let j=-ry;j<=ry;j++){const w=Math.floor(rx*Math.sqrt(1-(j/ry)**2));c.x.fillRect(x-w,y+j,w*2,1)}}
function withShadow(c,rx,ry,dy=0){const o=cv(c.width,c.height);shade(o,c.width/2,c.height-ry-1+dy,rx,ry);o.x.drawImage(c,0,0);return o}
function trunk(c,x,y,h,w=4){R(c,x-w/2,y-h,w,h,'#5b4030');R(c,x-w/2,y-h,1,h,'#7a583f');R(c,x+w/2-1,y-h,1,h,'#412c22');R(c,x-w/2-1,y-2,w+2,2,'#4d3528')}
function makeObjects(){
  const LE=['#23381f','#2f4c28','#3d6031','#50773a','#6b9148'],LP=['#17301f','#1f3f28','#285031','#35633c','#4b7c49'];
  SP.oak=[0,1,2].map(k=>{const c=cv(40,46),r=RNG(k+3);trunk(c,20,43,14,5);const L=[[20,16,11],[12,21,8],[28,21,8],[20,25,9],[15,12,7],[26,12,7]].map(([a,b,q])=>[a+r()*3-1.5,b+r()*3-1.5,q+r()*1.6]);blobs(c,L,LE,k+20);if(k===2)for(let i=0;i<7;i++)R(c,r.i(12,28),r.i(10,28),2,2,'#c4502f');return withShadow(outline(c,'#161f17'),13,4)});
  SP.pine=[0,1,2].map(k=>{const c=cv(34,52);trunk(c,17,49,9,4);const h=[4,3,5][k];for(let i=4;i>=0;i--)blobs(c,[[17,12+i*7,3.5+i*2.4,h+2.4]],LP,k*9+i);for(let i=0;i<4;i++)R(c,9+((k*5+i*7)%16),17+i*7,3,1,'#5b8c55');return withShadow(outline(c,'#101a15'),11,4)});
  SP.dead=[0,1].map(k=>{const c=cv(34,40);trunk(c,17,37,20,4);line(c,17,20,10-k,9,'#5b4030',2);line(c,17,22,25,12+k*2,'#5b4030',2);line(c,17,18,18,6,'#6b4c39',2);line(c,11,12,7,11,'#5b4030');line(c,23,14,28,13,'#5b4030');return withShadow(outline(c),8,3)});
  const SR=['#3f434c','#535862','#6a707a','#848a92','#a3a8ab'];
  SP.rock=[0,1,2].map(k=>{const c=cv(24,22),r=RNG(k+9);blobs(c,[[12,13,9,7],[8+r()*3,11,6,5],[16,14-r()*2,6,5]],SR,k+40,.7);line(c,9,10,12,14,'#4a4e58');line(c,12,14,11,17,'#4a4e58');if(k===1)R(c,6,15,5,2,'#5d7a45');return withShadow(outline(c),10,3)});
  SP.ore=[0,1].map(k=>{const c=cv(24,22);blobs(c,[[12,13,9,7],[9,10,6,5]],['#38343c','#4a4550','#5d5763','#746d78','#8e8790'],k+60,.7);for(const[a,b]of[[7,9],[13,8],[15,14],[9,15],[17,11]]){R(c,a,b,3,2,'#c98443');R(c,a,b,1,1,'#f3c787')}return withShadow(outline(c),10,3)});
  SP.bush=[0,1].map(k=>{const c=cv(22,20),r=RNG(k+2);blobs(c,[[11,11,8,7],[6,13,5],[16,13,5]],LE,k+80);for(let i=0;i<8;i++){const x=r.i(5,16),y=r.i(6,15);R(c,x,y,2,2,'#b5304a');R(c,x,y,1,1,'#f07a86')}return withShadow(outline(c,'#161f17'),9,3)});
  SP.shroom=[0,1].map(k=>{const c=cv(18,16);for(const[x,y,s]of[[5,12,2],[11,10,3],[14,13,1]].slice(k)){R(c,x-1,y-2,2,4,'#e2d3b4');R(c,x-s,y-4,s*2,2,'#b0472f');R(c,x-s+1,y-5,s*2-2,1,'#cf6040');R(c,x-1,y-4,1,1,'#f5e3c8')}return outline(c)});
  SP.twig=[0,1].map(k=>{const c=cv(18,16);line(c,3,12,14,8+k,'#80603f',2);line(c,5,8,13,13,'#6b4d33',2);line(c,9,10,11,6,'#80603f');return outline(c)});
  SP.pebble=[0,1].map(k=>{const c=cv(18,16);blobs(c,[[6,11,3.4,2.6],[12,12,3,2.4],[10,8+k,2.6,2]],SR,k+90,.4);return outline(c)});
  SP.car=[0,1].map(k=>{const c=cv(40,28),b=k?['#7c4a35','#9c6245','#5b3427']:['#4b6872','#648690','#354b54'];R(c,3,11,34,11,b[0]);R(c,3,11,34,2,b[1]);R(c,3,19,34,3,b[2]);R(c,10,4,19,8,b[0]);R(c,11,4,17,1,b[1]);R(c,12,6,7,5,'#1f2a30');R(c,20,6,7,5,'#28363d');line(c,13,10,17,6,'#51666d');R(c,6,20,6,5,'#201f22');R(c,28,20,6,5,'#201f22');R(c,8,22,2,2,'#6d6a68');R(c,30,22,2,2,'#6d6a68');R(c,35,14,2,3,'#e6cf87');for(const[x,y,w]of[[5,14,4],[17,15,5],[26,13,4],[22,18,3]])R(c,x,y,w,2,'#8f4f2c');return withShadow(outline(c),17,3)});
  SP.barrel=[0,1].map(k=>{const c=cv(18,22),b=k?['#a9492e','#c96a40','#7c321f']:['#4f6a55','#6d8a70','#37493b'];R(c,4,4,10,15,b[0]);R(c,5,4,2,15,b[1]);R(c,12,4,2,15,b[2]);R(c,4,8,10,1,b[2]);R(c,4,14,10,1,b[2]);R(c,4,3,10,3,b[1]);R(c,6,4,5,1,b[2]);if(k)R(c,7,10,4,3,'#e8c45a');return withShadow(outline(c),7,2)});
  const wall=(top,top2,fr,fr2,line2,mode)=>{const c=cv(16,26);R(c,0,0,16,16,top);R(c,0,0,16,1,top2);R(c,0,16,16,10,fr);R(c,0,16,16,1,top2);
    if(mode==='brick'){for(let y=0;y<3;y++){R(c,0,17+y*3+2,16,1,line2);for(let x=0;x<3;x++)R(c,(x*7+(y%2)*3)%16,17+y*3,1,2,line2)}for(let i=0;i<9;i++)R(c,(i*7)%15,2+(i*5)%12,2,1,i%2?top2:line2)}
    if(mode==='wood'){for(let x=0;x<16;x+=4){R(c,x,0,1,26,line2);R(c,x+1,0,1,16,top2);R(c,x+1,17,1,9,fr2)}R(c,0,19,16,1,line2);R(c,1,18,1,1,'#c9b796');R(c,9,18,1,1,'#c9b796')}
    if(mode==='stone'){for(const[x,y,w,h]of[[1,1,7,5],[9,1,6,4],[1,7,5,4],[7,6,8,5],[1,12,8,3],[10,12,5,3]]){R(c,x,y,w,h,top2);R(c,x,y+h-1,w,1,top)}for(const[x,y,w,h]of[[0,17,7,4],[8,17,8,4],[1,22,4,3],[6,22,6,3],[13,22,3,3]]){R(c,x,y,w,h,fr2);R(c,x,y+h-1,w,1,line2)}}
    if(mode==='conc'){R(c,0,25,16,1,line2);R(c,0,20,16,1,line2);R(c,3,18,1,1,line2);R(c,12,18,1,1,line2);R(c,3,3,9,1,line2);R(c,2,10,5,1,line2)}
    return c};
  SP.rwall=[wall('#8a7e74','#a1958a','#7d5a4a','#8d6a58','#5d4236','brick'),wall('#827a76','#99908b','#6f675f','#7f766d','#514a45','brick')];
  SP.rwin=SP.rwall.map(w=>{const c=cv(16,26);c.x.drawImage(w,0,0);c.x.clearRect(2,2,12,18);R(c,2,17,12,3,'#51463f');R(c,2,0,1,18,'#51463f');R(c,13,0,1,18,'#51463f');R(c,3,2,4,15,'rgba(150,190,205,.28)');line(c,4,12,8,4,'rgba(230,245,250,.55)');return c});
  SP.wall1=[wall('#7b5838','#936c47','#6a4a2f','#7d5a3a','#4a3220','wood')];SP.wall2=[wall('#575d66','#7d848d','#4c525b','#6b727c','#393e46','stone')];SP.dwall=[wall('#23262e','#323743','#4a505c','#5a616e','#33373f','conc')];
  {const c=cv(16,26);c.x.drawImage(SP.wall1[0],0,0);R(c,2,2,12,24,'#9a6b3d');R(c,2,2,12,1,'#c08c55');for(const x of[5,8,11])R(c,x,3,1,23,'#74502e');R(c,2,7,12,2,'#5c6068');R(c,2,19,12,2,'#5c6068');R(c,11,13,2,3,'#d9b45c');R(c,1,1,1,25,'#4a3220');R(c,14,1,1,25,'#4a3220');SP.door=[c];
   const d=cv(16,26);R(d,0,0,3,26,'#7b5838');R(d,0,0,1,26,'#936c47');R(d,13,0,3,26,'#6a4a2f');R(d,3,4,3,22,'#9a6b3d');R(d,3,8,3,2,'#5c6068');R(d,3,19,3,2,'#5c6068');SP.dooro=[d]}
  {const c=cv(16,26);R(c,0,0,16,26,'#3b414c');R(c,1,1,14,24,'#6a7078');R(c,1,1,14,1,'#8f959c');R(c,1,12,14,3,'#e0b23c');for(let i=0;i<5;i++)R(c,1+i*3,12,1,3,'#22242a');R(c,6,16,4,4,'#22242a');R(c,7,17,2,2,'#ff5a4a');SP.ddoor=[c]}
  const boxs=(w,h,a,b,d,f)=>{const c=cv(20,24),x=(20-w)>>1,y=21-h;R(c,x,y,w,h,a);R(c,x,y,w,3,b);R(c,x,y+h-2,w,2,d);f&&f(c,x,y,w,h);return withShadow(outline(c),9,2)};
  SP.cabinet=[boxs(14,17,'#7d5535','#9b6f48','#563823',(c,x,y)=>{R(c,x+7,y+4,1,11,'#563823');R(c,x+5,y+9,1,2,'#e2c27a');R(c,x+9,y+9,1,2,'#e2c27a')})];
  SP.crate=[boxs(14,13,'#a47a48','#bf965e','#76552f',(c,x,y,w,h)=>{R(c,x+1,y+3,1,h-4,'#76552f');R(c,x+w-2,y+3,1,h-4,'#76552f');line(c,x+2,y+4,x+w-3,y+h-3,'#76552f')})];
  SP.mil=[boxs(16,12,'#566241','#6e7c54','#3b442c',(c,x,y,w)=>{R(c,x+2,y+3,2,8,'#3b442c');R(c,x+w-4,y+3,2,8,'#3b442c');R(c,x+7,y+5,3,3,'#d8c46a')})];
  SP.locker=[boxs(12,18,'#56707c','#7491a0','#3b4f59',(c,x,y)=>{for(let i=0;i<3;i++)R(c,x+3,y+4+i*2,6,1,'#3b4f59');R(c,x+9,y+11,1,3,'#d8d8c8')})];
  SP.dcrate=[boxs(16,12,'#6d5a78','#8d78a0','#493c52',(c,x,y,w)=>{R(c,x,y+5,w,1,'#493c52');R(c,x+6,y+4,4,4,'#7af0b0')})];
  SP.kcrate=[boxs(16,13,'#8a3f36','#b35a4a','#5c2a24',(c,x,y,w)=>{R(c,x,y+5,w,1,'#5c2a24');R(c,x+5,y+3,6,5,'#f0d16a');R(c,x+7,y+4,2,3,'#5c2a24')})];
  SP.bchest=[boxs(18,15,'#5a5f69','#848b96','#3a3e46',(c,x,y,w)=>{R(c,x+6,y+4,6,6,'#d9a83f');R(c,x+8,y+6,2,2,'#5c3d12');R(c,x+1,y+1,w-2,1,'#d9a83f')})];
  SP.chest=[boxs(16,12,'#99683a','#ba8650','#6b4424',(c,x,y,w)=>{R(c,x,y+5,w,1,'#6b4424');R(c,x+2,y,1,12,'#6a7078');R(c,x+w-3,y,1,12,'#6a7078');R(c,x+7,y+4,3,3,'#e2c27a')})];
  SP.bag=[(()=>{const c=cv(20,22);blobs(c,[[10,14,7,6],[10,10,5,5]],['#6b3a26','#8a4c30','#a96440','#c98056'],4,.3);R(c,8,4,4,3,'#6b3a26');R(c,6,14,8,4,'#7c4329');R(c,9,15,2,1,'#e2c27a');return withShadow(outline(c),8,2)})()];
  SP.table=[boxs(16,11,'#7d5535','#a77a50','#563823',(c,x,y,w)=>{c.x.clearRect(x+3,y+6,w-6,5);R(c,x+3,y-1,4,2,'#d5cbb2')})];
  SP.server=[boxs(14,18,'#2f3640','#4a5461','#1d2128',(c,x,y)=>{for(let i=0;i<4;i++){R(c,x+2,y+4+i*3,10,2,'#1a1e25');R(c,x+3,y+4+i*3,1,1,'#58e0ff');R(c,x+5,y+4+i*3,1,1,i%2?'#7af0b0':'#ffcf5a')}})];
  SP.sandbag=[(()=>{const c=cv(20,18);for(const[x,y]of[[2,11],[10,11],[6,6]]){R(c,x,y,8,5,'#a08e65');R(c,x+1,y,6,1,'#bcaa7d');R(c,x,y+4,8,1,'#77694a')}return withShadow(outline(c),9,2)})()];
  SP.fence=[(()=>{const c=cv(18,20);for(const x of[2,8,14])R(c,x,5,2,13,'#7d5f42');R(c,1,8,16,2,'#93714f');R(c,1,13,16,2,'#7d5f42');return outline(c)})()];
  SP.sign=[(()=>{const c=cv(20,24);R(c,9,10,2,12,'#6a7078');R(c,3,4,14,8,'#3f7a5a');R(c,3,4,14,1,'#5c9b78');R(c,5,7,8,1,'#e8ead8');R(c,5,9,5,1,'#e8ead8');return withShadow(outline(c),4,1)})()];
  SP.bunker=[(()=>{const c=cv(52,44);R(c,4,12,44,28,'#676b70');R(c,4,12,44,3,'#8a8e92');R(c,4,36,44,4,'#4a4d52');R(c,8,6,36,7,'#575b60');R(c,8,6,36,2,'#767a7f');R(c,16,18,20,22,'#22242a');R(c,18,20,16,20,'#4b5058');R(c,18,20,16,1,'#6f757d');R(c,25,20,1,20,'#22242a');for(let i=0;i<8;i++)R(c,4+i*6,15,3,2,i%2?'#22242a':'#e0b23c');R(c,24,28,4,4,'#a8352b');R(c,40,22,5,7,'#e0b23c');R(c,42,23,1,3,'#22242a');R(c,42,27,1,1,'#22242a');blobs(c,[[8,38,5,3],[45,38,6,3]],['#2f4c28','#3d6031','#50773a'],3);return withShadow(outline(c),23,3)})()];
  SP.mast=[(()=>{const c=cv(44,96);line(c,8,92,20,6,'#8b9097',2);line(c,36,92,24,6,'#6d7279',2);for(let i=0;i<8;i++){const y=88-i*10,a=8+i*1.45,b=36-i*1.45;line(c,a,y,b,y-9,'#7b8087');line(c,b,y,a+1,y-9,'#5d6269');line(c,a,y,b,y,'#8b9097')}R(c,20,1,4,8,'#a8352b');R(c,12,26,6,8,'#d5d8d4');R(c,27,34,6,7,'#c0c4c0');R(c,14,84,16,9,'#4f555e');R(c,14,84,16,2,'#6f757d');R(c,17,87,4,3,'#ff5a4a');return withShadow(outline(c),18,3)})()];
  SP.ladder=[(()=>{const c=cv(20,40);R(c,3,20,14,17,'#15171c');R(c,5,2,2,34,'#a0a6ad');R(c,13,2,2,34,'#777d85');for(let y=5;y<36;y+=5)R(c,6,y,8,2,'#8b9198');return outline(c)})()];
  const lamp=(a,b)=>{const c=cv(18,28);R(c,8,10,2,15,'#5a616e');R(c,6,23,6,2,'#3b414c');R(c,5,4,8,7,a);R(c,6,5,3,4,b);R(c,5,3,8,1,'#3b414c');return withShadow(outline(c),5,1)};
  SP.lampg=[lamp('#3fbf7a','#c5ffdf')];SP.lampr=[lamp('#c23a30','#ffc0ae')];
  SP.torch=[(()=>{const c=cv(18,26);R(c,8,11,2,13,'#7d5535');R(c,7,9,4,3,'#c9b796');return withShadow(outline(c),4,1)})()];
  SP.fire=[(()=>{const c=cv(22,18);for(const[x,y]of[[3,10],[6,14],[12,14],[16,10],[14,7],[5,7]]){R(c,x,y,4,3,'#767b83');R(c,x,y,3,1,'#9a9fa6')}line(c,6,12,16,9,'#5b4030',2);line(c,7,9,15,13,'#74513a',2);return outline(c)})()];
  SP.bench=[(()=>{const c=cv(22,24);R(c,2,9,18,5,'#a77a50');R(c,2,9,18,1,'#c99a6a');R(c,3,14,3,8,'#6b4424');R(c,16,14,3,8,'#6b4424');R(c,6,17,10,2,'#7d5535');R(c,4,5,5,4,'#8b9198');R(c,4,5,5,1,'#b9bec4');line(c,12,8,18,5,'#80603f',2);R(c,16,3,4,4,'#6d7279');return withShadow(outline(c),10,2)})()];
  SP.spike=[(()=>{const c=cv(18,18);R(c,1,8,16,3,'#6b4424');for(let i=0;i<4;i++){line(c,2+i*4,12,4+i*4,4,'#b48a5c',1);R(c,4+i*4,3,1,2,'#e8dcc0');line(c,3+i*4,16,5+i*4,9,'#93704a',1);R(c,5+i*4,8,1,2,'#e8dcc0')}return outline(c)})()];
  SP.bed=[(()=>{const c=cv(18,20);R(c,3,3,12,15,'#3f6a7e');R(c,3,3,12,1,'#5a8ba1');R(c,4,3,10,5,'#ddd3ba');R(c,4,7,10,1,'#b3a98f');R(c,3,12,12,1,'#2e5060');R(c,8,9,1,9,'#5a8ba1');return outline(c)})()];
  for(const k in SP)SP[k].w=SP[k].map(white);
}
// ---------- Figuren ----------
// dir: 0 unten, 1 oben, 2 rechts (links wird gespiegelt), f: 0..3 Schritt
function human(p,dir,f,arms){const c=cv(22,26),s=[0,1,0,-1][f],bob=f%2?-1:0,y=bob;
  const leg=(x,o)=>{R(c,x,18+Math.min(0,o),3,5-Math.max(0,-o)+Math.min(0,-o)*0,p.pants);R(c,x,22+Math.min(0,o),3,2,p.boot)};
  if(dir===2){R(c,9+s*2,18,3,4,p.pants2);R(c,9+s*2,22,4,2,p.boot);R(c,9-s*2,18,3,4,p.pants);R(c,9-s*2,22,4,2,p.boot)}else{leg(7,s>0?-2:0);leg(12,s<0?-2:0)}
  // Rumpf
  if(dir===2){if(p.pack)R(c,5,11+y,3,7,p.pack);R(c,7,11+y,7,8,p.coat);R(c,7,11+y,1,8,p.coat2);R(c,7,17+y,7,1,p.belt);R(c,7,11+y,7,2,p.scarf)}
  else{R(c,6,11+y,10,8,p.coat);R(c,6,11+y,1,8,p.coat3);R(c,15,11+y,1,8,p.coat2);R(c,6,17+y,10,1,p.belt);R(c,7,11+y,8,2,p.scarf);if(dir===0)R(c,11,13+y,1,4,p.coat2);if(dir===1&&p.pack){R(c,7,12+y,8,6,p.pack);R(c,7,12+y,8,1,p.pack3);R(c,8,15+y,6,2,p.pack2)}}
  // Arme
  if(arms){if(dir===2){R(c,12,12+y,7,2,p.coat2);R(c,18,12+y,2,2,p.skin)}else if(dir===0){R(c,4,12+y,2,6,p.coat);R(c,16,12+y,2,6,p.coat2);R(c,4,17+y,2,3,p.skin);R(c,16,17+y,2,3,p.skin)}else{R(c,4,10+y,2,5,p.coat);R(c,16,10+y,2,5,p.coat2);R(c,4,8+y,2,2,p.skin);R(c,16,8+y,2,2,p.skin)}}
  else if(dir===2){R(c,9+s,12+y,3,5,p.coat2);R(c,9+s,17+y,3,2,p.skin)}
  else{R(c,4,12+y+(s>0?1:0),2,5,p.coat);R(c,16,12+y+(s<0?1:0),2,5,p.coat2);R(c,4,17+y+(s>0?1:0),2,2,p.skin);R(c,16,17+y+(s<0?1:0),2,2,p.skin)}
  // Kopf
  const h=y+(arms&&f%2?1:0);R(c,6,3+h,10,9,p.skin);R(c,6,11+h,10,1,p.skin2);
  if(dir===0){R(c,6,2+h,10,3,p.hair);R(c,6,4+h,1,4,p.hair);R(c,15,4+h,1,4,p.hair);R(c,8,7+h,2,2,p.eye);R(c,12,7+h,2,2,p.eye);if(p.wht){R(c,8,7+h,1,1,p.wht);R(c,12,7+h,1,1,p.wht)}if(p.mouth)R(c,9,10+h,4,1,p.mouth)}
  else if(dir===1){R(c,6,2+h,10,8,p.hair);R(c,7,2+h,6,1,p.hair3)}
  else{R(c,6,2+h,9,3,p.hair);R(c,6,4+h,4,5,p.hair);R(c,12,7+h,2,2,p.eye);if(p.wht)R(c,12,7+h,1,1,p.wht);if(p.mouth)R(c,13,10+h,2,1,p.mouth)}
  if(p.helm){R(c,5,1+h,12,4,p.helm);R(c,6,0+h,10,1,p.helm3);R(c,5,4+h,12,1,p.helm2);if(p.visor&&dir!==1){R(c,dir===2?10:7,6+h,dir===2?6:8,3,'#1a1c22');R(c,dir===2?12:8,7+h,2,1,p.visor);if(dir===0)R(c,12,7+h,2,1,p.visor)}}
  if(p.cap){R(c,6,1+h,10,3,p.cap);R(c,7,1+h,6,1,p.cap3);R(c,dir===2?13:6,4+h,dir===2?5:10,dir===1?0:1,p.cap2)}
  if(p.plate&&dir!==1){R(c,dir===2?8:7,13+y,dir===2?5:8,4,p.plate);R(c,dir===2?8:7,13+y,dir===2?5:8,1,p.plate3)}
  return outline(c)}
const PAL={
  p0:{skin:'#e9b48c',skin2:'#c98d68',hair:'#5a3626',hair3:'#7d4f36',eye:'#2a1e1c',wht:'#fff',coat:'#c8452f',coat2:'#9b3022',coat3:'#e4694a',scarf:'#f0c25a',belt:'#4a2f24',pants:'#3d4f63',pants2:'#2f3d4d',boot:'#33251f',pack:'#8a6a3c',pack2:'#6b502b',pack3:'#ad8850',cap:'#e08a34',cap2:'#a85f1f',cap3:'#f5ab58'},
  schlurf:{skin:'#8fa36f',skin2:'#6c7f52',hair:'#3d3b34',hair3:'#524f45',eye:'#f3e27a',mouth:'#4b1f1f',coat:'#5d5a66',coat2:'#454350',coat3:'#74707e',scarf:'#4b3a3a',belt:'#38353f',pants:'#4a4238',pants2:'#3a342c',boot:'#2a2622'},
  renner:{skin:'#b58d86',skin2:'#8f6964',hair:'#2a2226',hair3:'#40333a',eye:'#ff7a4a',mouth:'#5a1616',coat:'#7a3b34',coat2:'#5b2a26',coat3:'#96504a',scarf:'#5b2a26',belt:'#3a1f1d',pants:'#383f4c',pants2:'#2b303a',boot:'#8f6964'},
  speier:{skin:'#a9b84f',skin2:'#808e34',hair:'#5f6d2c',hair3:'#808e34',eye:'#fff2a0',mouth:'#d8f060',coat:'#6d5f3a',coat2:'#51462a',coat3:'#88784c',scarf:'#c5dd55',belt:'#c5dd55',pants:'#4a4530',pants2:'#393524',boot:'#2a2622'},
  boss:{skin:'#7f8f86',skin2:'#5e6d65',hair:'#2a2d33',hair3:'#444',eye:'#ff4a3a',coat:'#3c4350',coat2:'#2a303a',coat3:'#59626f',scarf:'#a8352b',belt:'#e0b23c',pants:'#2f343e',pants2:'#242830',boot:'#17191d',helm:'#59626f',helm2:'#2a303a',helm3:'#7c8693',visor:'#ff4a3a',plate:'#6a7480',plate3:'#96a0ab'}};
const look=n=>Object.assign({},PAL.p0,n===1?{coat:'#6f7f4a',coat2:'#54623a',coat3:'#8b9c60',plate:'#7f9058',plate3:'#a1b374'}:n===2?{coat:'#5d6570',coat2:'#454c55',coat3:'#7f8893',cap:0,helm:'#7d8793',helm2:'#4b525b',helm3:'#a8b1bb',plate:'#8f979f',plate3:'#c0c7cd'}:n===3?{coat:'#2f3541',coat2:'#222731',coat3:'#4a5363',cap:0,helm:'#3f4857',helm2:'#22262f',helm3:'#5f6b7d',visor:'#ffb545',plate:'#4d5869',plate3:'#ffb545',scarf:'#a8352b'}:{});
const CH={};
function makeSet(key,pal,arms){const s=CH[key]=[];for(let d=0;d<3;d++){s[d]=[];for(let f=0;f<4;f++)s[d][f]=human(pal,d,f,arms)}s[3]=s[2].map(flip);s.w=s.map(a=>a.map(white));return s}
function makeChars(){for(let i=0;i<4;i++)makeSet('p'+i,look(i));for(const k of['schlurf','renner','speier'])makeSet(k,PAL[k],k!=='speier');
  const b=makeSet('boss0',PAL.boss,0);CH.boss=b.map(a=>a.map(c=>{const o=cv(44,52);o.x.drawImage(c,0,0,44,52);return o}));CH.boss.w=CH.boss.map(a=>a.map(white));
  const h=[0,1].map(f=>{const c=cv(16,14);R(c,4,6,8,5,'#a98d6b');R(c,4,6,8,1,'#c6ab88');R(c,10,4,4,4,'#a98d6b');R(c,11,1,1,3,'#c6ab88');R(c,13,1,1,3,'#a98d6b');R(c,13,5,1,1,'#221a16');R(c,3,7,2,2,'#efe6d6');R(c,f?4:5,11,2,1,'#8a7053');R(c,f?11:9,11,2,1,'#8a7053');return outline(c)});
  const hl=h.map(flip);CH.hase=[h,h,h,hl].map(a=>[a[0],a[1],a[0],a[1]]);CH.hase.w=CH.hase.map(a=>a.map(white))}
// ---------- Gegenstands-Symbole 16x16 ----------
const IC={},ICU={};
function makeIcons(){
  const mk=(k,f)=>{const c=cv(16,16);f(c);outline(c);IC[k]=c;ICU[k]=c.toDataURL()};
  const hnd=(c,x0=3,y0=13,x1=11,y1=5)=>{line(c,x0,y0,x1,y1,'#7d5535',2);line(c,x0,y0-1,x1-1,y1-1,'#a77a50',1)};
  mk('holz',c=>{for(const[x,y]of[[2,9],[4,5]]){R(c,x,y,10,4,'#8a5f3b');R(c,x,y,10,1,'#ad7f52');R(c,x+8,y,3,4,'#d9b483');R(c,x+9,y+1,1,2,'#8a5f3b')}});
  mk('stein',c=>blobs(c,[[7,9,5.5,4.5],[10,7,3.6,3.4]],['#535862','#6a707a','#848a92','#a9aeb2'],5,.4));
  mk('schrott',c=>{R(c,3,7,9,5,'#8b9198');R(c,3,7,9,1,'#c0c5ca');R(c,6,4,3,4,'#6d7279');R(c,10,5,3,4,'#b0683a');R(c,5,9,2,2,'#3b414c');R(c,9,10,4,2,'#6d7279')});
  mk('stoff',c=>{R(c,3,4,10,8,'#d5c9a8');R(c,3,4,10,2,'#efe5c8');R(c,4,8,8,1,'#ab9e7c');R(c,11,6,2,6,'#ab9e7c');R(c,3,11,3,2,'#ab9e7c')});
  mk('leder',c=>{blobs(c,[[8,8,5,5]],['#7a4a2c','#95603a','#b0774c'],6,.5);R(c,2,4,3,2,'#95603a');R(c,11,4,3,2,'#95603a');R(c,2,11,3,2,'#7a4a2c');R(c,11,11,3,2,'#7a4a2c')});
  mk('pulver',c=>{R(c,4,6,8,7,'#4d4a50');R(c,4,6,2,7,'#6d6970');R(c,5,3,6,3,'#c9b796');R(c,6,8,4,3,'#e07a3a');R(c,7,9,1,1,'#ffd98a')});
  mk('beere',c=>{for(const[x,y]of[[4,7],[8,9],[9,5]]){R(c,x,y,4,4,'#b5304a');R(c,x,y,2,1,'#f07a86')}R(c,7,3,3,2,'#5a8a3c')});
  mk('pilz',c=>{R(c,7,8,3,5,'#e8dabd');R(c,3,5,11,3,'#b0472f');R(c,5,3,7,2,'#cf6040');R(c,6,5,2,1,'#f5e3c8');R(c,10,4,2,1,'#f5e3c8')});
  const meat=(a,b,d)=>c=>{blobs(c,[[7,8,5,4],[9,7,4,3.6]],[a,b,d],7,.3);line(c,11,10,13,12,'#efe6d6',2)};mk('fleisch',meat('#97343a','#c0484a','#dd7a70'));mk('braten',meat('#5f331f','#83492a','#ae6b3c'));
  mk('suppe',c=>{R(c,2,7,12,3,'#8b6a4a');R(c,3,10,10,2,'#6e5138');R(c,5,12,6,1,'#6e5138');R(c,3,6,10,2,'#d99a4a');R(c,5,6,2,1,'#f2cf8a');R(c,6,2,1,3,'#e8e8e0');R(c,9,3,1,2,'#e8e8e0')});
  mk('dose',c=>{R(c,4,3,8,10,'#b9bec4');R(c,4,5,8,5,'#c8452f');R(c,5,3,2,10,'#dfe3e6');R(c,5,5,2,5,'#e4694a');R(c,7,7,3,2,'#f0c25a')});
  const bot=w=>c=>{R(c,6,2,4,2,'#4d7fb8');R(c,6,4,4,1,'#cfe3ea');R(c,4,5,8,9,w?'#4aa3d8':'#a9c4cc');R(c,5,6,1,7,w?'#a5dcf7':'#e4f1f4');if(w)R(c,4,5,8,2,'#cfe3ea')};mk('wasser',bot(1));mk('flasche',bot(0));
  mk('verband',c=>{R(c,3,5,10,7,'#efe9da');R(c,3,10,10,2,'#c9c0aa');R(c,7,6,2,5,'#c8452f');R(c,5,8,6,1,'#c8452f')});
  mk('medkit',c=>{R(c,2,5,12,8,'#d8dcd8');R(c,2,5,12,1,'#fff');R(c,6,3,4,2,'#8b9198');R(c,7,7,2,5,'#c8342c');R(c,5,8,6,3,'#c8342c');R(c,2,12,12,1,'#a8aca8')});
  const axe=(a,b)=>c=>{hnd(c);R(c,7,2,5,5,a);R(c,6,3,2,4,a);R(c,6,3,1,4,b);R(c,7,2,4,1,b)};mk('axt',axe('#7b818a','#a9aeb2'));mk('eaxt',axe('#5d8a9c','#a9dbe8'));
  const pick=(a,b)=>c=>{hnd(c,4,13,10,6);line(c,4,4,9,3,a,2);line(c,9,3,12,6,a,2);line(c,12,6,12,11,a,2);line(c,4,3,9,2,b)};mk('hacke',pick('#7b818a','#a9aeb2'));mk('ehacke',pick('#5d8a9c','#a9dbe8'));
  mk('keule',c=>{line(c,3,13,8,8,'#7d5535',2);line(c,8,8,11,5,'#8a5f3b',4);R(c,9,2,1,2,'#d5d8d4');R(c,13,6,2,1,'#d5d8d4');R(c,7,5,1,1,'#d5d8d4');R(c,11,9,1,1,'#d5d8d4')});
  mk('speer',c=>{line(c,2,14,11,5,'#8a5f3b',2);R(c,11,2,3,3,'#a9aeb2');R(c,10,4,3,2,'#7b818a');R(c,9,6,2,2,'#c9b796')});
  mk('machete',c=>{line(c,2,13,5,10,'#5b4030',3);line(c,6,9,12,3,'#c0c5ca',3);line(c,6,8,12,2,'#eef1f3');R(c,5,9,3,1,'#3b414c')});
  mk('glut',c=>{line(c,2,13,5,10,'#3b414c',3);R(c,4,8,4,3,'#d9a83f');line(c,7,8,12,3,'#ff7a2e',3);line(c,7,7,13,1,'#ffe08a');R(c,12,5,1,2,'#ffb545')});
  mk('bogen',c=>{line(c,4,2,10,4,'#8a5f3b',2);line(c,10,4,12,8,'#8a5f3b',2);line(c,12,8,11,13,'#ad7f52',2);line(c,4,2,11,14,'#e8e2d0')});
  mk('pistole',c=>{R(c,2,5,11,3,'#7b818a');R(c,2,5,11,1,'#b0b6bc');R(c,8,8,3,5,'#7d5535');R(c,5,8,2,2,'#4b525b');R(c,11,3,2,2,'#4b525b')});
  mk('donner',c=>{R(c,1,5,3,5,'#d9a83f');R(c,3,6,7,3,'#8b9198');R(c,3,6,7,1,'#c0c5ca');R(c,9,6,5,3,'#7d3a26');R(c,11,8,3,4,'#7d3a26');R(c,7,9,2,2,'#d9a83f')});
  mk('pfeil',c=>{for(const o of[0,4]){line(c,2+o,12,8+o,4,'#ad7f52');R(c,8+o,2,2,3,'#a9aeb2');R(c,1+o,11,2,3,'#c8452f')}});
  mk('kugel',c=>{for(const x of[3,7,11]){R(c,x,7,3,6,'#d9a83f');R(c,x,7,1,6,'#f3d27a');R(c,x,4,3,3,'#b0683a')}});
  const arm=(a,b,d,e)=>c=>{R(c,4,3,8,10,a);R(c,2,3,3,5,a);R(c,11,3,3,5,b);R(c,4,3,2,10,d);R(c,6,3,4,2,'#22252b');R(c,5,9,6,1,b);if(e)R(c,6,6,4,2,e)};mk('weste',arm('#6f7f4a','#54623a','#8b9c60'));mk('panzer',arm('#8f979f','#5d6570','#c0c7cd','#b0683a'));mk('waechter',arm('#4d5869','#2f3541','#6d7a8e','#ffb545'));
  mk('ruck',c=>{R(c,3,5,10,9,'#8a6a3c');R(c,3,5,2,9,'#ad8850');R(c,5,2,6,3,'#6b502b');R(c,5,9,6,4,'#6b502b');R(c,7,10,2,1,'#e2c27a')});
  mk('karte',c=>{R(c,2,5,12,7,'#c8452f');R(c,2,5,12,1,'#e4694a');R(c,2,7,12,2,'#22252b');R(c,4,10,4,1,'#f0d16a')});
  mk('kern',c=>{R(c,4,3,8,10,'#3b414c');R(c,5,5,6,6,'#58e0ff');R(c,6,6,3,3,'#dffaff');R(c,2,5,2,6,'#d9a83f');R(c,12,5,2,6,'#d9a83f')});
  for(const k of[...BUILDS]){let c=cv(16,16);if(k==='floor'){R(c,1,1,14,14,'#916a43');for(const y of[1,5,9,13])R(c,1,y,14,1,'#6b4a2c')}else{const s=SP[k][0],q=Math.min(1,16/Math.max(s.width,s.height));c.x.drawImage(s,(16-s.width*q)/2,(16-s.height*q)/2,s.width*q,s.height*q);if(k==='fire'){R(c,6,3,4,6,'#ff9a42');R(c,7,5,2,4,'#ffe08a')}if(k==='torch'){R(c,6,1,4,5,'#ff9a42');R(c,7,3,2,3,'#ffe08a')}}ICU['b_'+k]=c.toDataURL()}
}
const GLOW={};
function glow(col){if(GLOW[col])return GLOW[col];const c=cv(64,64),im=c.x.createImageData(64,64),[r,g,b]=hex(col);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const d=hyp(x-31.5,y-31.5)/32;let a=d<1?(1-d)**1.35:0;a=Math.floor(a*9+BAY[(y&3)*4+(x&3)]/20)/9;const i=(y*64+x)*4;s4(im.data,i,r,g,b,a*255)}c.x.putImageData(im,0,0);return GLOW[col]=c}
const s4=(d,i,r,g,b,a)=>{d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=a};
