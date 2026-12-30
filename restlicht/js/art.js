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
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(A(x,y)){const l=!A(x-1,y),t=!A(x,y-1),q=!A(x+1,y),u=!A(x,y+1);if((l&&q)||(t&&u))continue;const m=t||l?(t&&l?1.24:1.13):q||u?(q&&u?.72:.82):1;if(m!==1){const i=(y*w+x)*4;for(let k=0;k<3;k++)o[i+k]=s[i+k]*m+(m>1?6:0)}}
  d.data.set(o);c.x.putImageData(d,0,0);return c}
// Laub aus vielen kleinen Büscheln: jedes hat eigenes Licht, zusammen folgen sie der großen Form
function clumps(c,list,ramp,seed){const{width:w,height:h}=c,d=c.x.getImageData(0,0,w,h),s=d.data,cols=ramp.map(hex),n=cols.length;
  for(const[cx,cy,r,base]of list)for(let y=Math.max(0,cy-r-1|0);y<=Math.min(h-1,cy+r+1);y++)for(let x=Math.max(0,cx-r-1|0);x<=Math.min(w-1,cx+r+1);x++){const a=(x+.5-cx)/r,b=(y+.5-cy)/(r*.86),q=a*a+b*b+(hash(x,y,seed)-.5)*.5;if(q>=1)continue;
    const l=base-a*.13-b*.2+(q<.35?.05:0)+(BAY[(y&3)*4+(x&3)]/16-.5)*.09,k=cols[clamp(Math.floor(l*n),0,n-1)],i=(y*w+x)*4;s[i]=k[0];s[i+1]=k[1];s[i+2]=k[2];s[i+3]=255}
  c.x.putImageData(d,0,0);return c}
// Schattenriss eines Bildes, einmal berechnet
const SILS=new WeakMap();
function sil(c){let o=SILS.get(c);if(o)return o;o=cv(c.width,c.height);const d=c.x.getImageData(0,0,c.width,c.height),s=d.data;for(let i=0;i<s.length;i+=4){const a=s[i+3]>150?255:0;s[i]=8;s[i+1]=10;s[i+2]=24;s[i+3]=a}o.x.putImageData(d,0,0);SILS.set(c,o);return o}
// schattierte Kugelwolken (Baumkronen, Felsen, Büsche)
function blobs(c,list,ramp,seed=1,rough=1){const{width:w,height:h}=c,d=c.x.getImageData(0,0,w,h),s=d.data,cols=ramp.map(hex);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let best=-9,nx=0,ny=0;for(const[cx,cy,r,ry]of list){const a=(x+.5-cx)/r,b=(y+.5-cy)/(ry||r),q=a*a+b*b+(hash(x,y,seed)-.5)*.16*rough;if(q<1){const z=Math.sqrt(Math.max(0,1-q))+(-cy)*.02;if(z>best){best=z;nx=a;ny=b}}}
    if(best>-9){let l=.5-nx*.32-ny*.5+(hash(x>>1,y>>1,seed+3)-.5)*.34*rough+(BAY[(y&3)*4+(x&3)]/16-.5)*.16;const k=cols[clamp(Math.floor(l*cols.length),0,cols.length-1)],i=(y*w+x)*4;s[i]=k[0];s[i+1]=k[1];s[i+2]=k[2];s[i+3]=255}}
  c.x.putImageData(d,0,0);return c}
const flip=c=>{const o=cv(c.width,c.height);o.x.scale(-1,1);o.x.drawImage(c,-c.width,0);return o};
const white=c=>{const o=cv(c.width,c.height);o.x.drawImage(c,0,0);o.x.globalCompositeOperation='source-in';R(o,0,0,c.width,c.height,'#fff4e0');return o};

// ---------- Boden ----------
const GR={};{const m=(k,...a)=>GR[k]=a.map(hex);
 m(G.GRASS,'#45682f','#527838','#5f8640','#71974a');m(G.FOREST,'#2b4630','#345339','#3f6140','#4c7049');m(G.DIRT,'#6a5139','#755b40','#806648','#8c7252');
 m(G.SAND,'#b0935f','#bb9f69','#c5aa74','#d0b782');m(G.WATER,'#17435f','#1c4f6d','#235d79','#2c6d86');m(G.ROAD,'#4a4b52','#515259','#585a61','#61636a');
 m(G.WOOD,'#7a5636','#86603c','#916a43','#9c754b');m(G.CONC,'#6d6e70','#757678','#7c7e80','#868889');m(G.DUNG,'#373b45','#3d424c','#434853','#4a505b');m(G.MUD,'#523d2c','#5c4532','#664e39','#715740');
 m(G.GRUFT,'#2f3448','#363c52','#3e455d','#475069');m(G.MOOS,'#2b382f','#334338','#3c4e41','#475b4a');m(G.GLUT,'#33262a','#3d2d31','#49363a','#554045');m(G.HOEHLE,'#3d3634','#48403c','#544b45','#625850');m(G.VOID,'#0b0c10','#0b0c10','#0b0c10','#0b0c10');m(G.ROCK,'#2f2a30','#39333a','#443d44','#504850');m(G.SNOW,'#b9d0e0','#cfe1ec','#e1edf4','#f2f8fb');m(G.LAVA,'#c8341a','#e8551e','#ff8a2e','#ffc34a')}
const hard=g=>g>=G.GRUFT||g===G.WOOD||g===G.CONC||g===G.DUNG||g===G.VOID;
const SHAL=['#2f7a8c','#3f93a0','#5cb0b2','#86cdc6'].map(hex),BANK=['#4b3826','#5f4830','#75593b'].map(hex),IBANK=['#5b8fae','#7fb4cd','#a6d3e3'].map(hex),SBANK=['#8f7446','#a58853','#b99c64'].map(hex);
const natur=g=>g===G.GRASS||g===G.FOREST;
function chunkCanvas(z,cx,cy){const g=chunkGen(z,cx,cy);for(;;){const r=g.next();if(r.done)return r.value}}
function*chunkGen(z,cx,cy){const N=16*T,M=16,N2=N+2*M,c=cv(N,N),im=c.x.createImageData(N,N),s=im.data,ox=cx*N,oy=cy*N,W=z.w,H=z.h;
  const tile=(px,py)=>{const x=px>>4,y=py>>4;return x<0||y<0||x>=W||y>=H?(z.lvl?G.VOID:G.WATER):z.g[y*W+x]};
  const wn=N2/8+1,wob=new Float32Array(wn*wn*2);for(let y=0;y<wn;y++)for(let x=0;x<wn;x++){const X=ox-M+x*8,Y=oy-M+y*8;wob[(y*wn+x)*2]=(vnoise(X*.045,Y*.045,11)-.5)*20+(vnoise(X*.12,Y*.12,12)-.5)*13;wob[(y*wn+x)*2+1]=(vnoise(X*.045,Y*.045,23)-.5)*20+(vnoise(X*.12,Y*.12,24)-.5)*13}
  const wb=(x,y,k)=>{const a=x>>3,b=y>>3,u=(x&7)/8,v=(y&7)/8,i=(b*wn+a)*2+k;return lerp(lerp(wob[i],wob[i+2],u),lerp(wob[i+wn*2],wob[i+wn*2+2],u),v)};
  // Bodenart je Bildpunkt, mit Rand, damit Ufer über Kartenstücke hinweg passen
  const ty=new Uint8Array(N2*N2),di=new Float32Array(N2*N2);let wet=0;
  for(let y=0;y<N2;y++){if(y%24===23)yield;for(let x=0;x<N2;x++){const X=ox+x-M,Y=oy+y-M,t0=tile(X,Y);let t=t0;if(!hard(t0)){t=tile(X+Math.round(wb(x,y,0)),Y+Math.round(wb(x,y,1)));if(hard(t))t=t0}const i=y*N2+x;ty[i]=t;di[i]=t===G.WATER?99:0;if(t===G.WATER)wet=1}}
  yield;
  if(wet){for(let y=1;y<N2;y++)for(let x=1;x<N2-1;x++){const i=y*N2+x;if(di[i])di[i]=Math.min(di[i],di[i-1]+1,di[i-N2]+1,di[i-N2-1]+1.41,di[i-N2+1]+1.41)}for(let y=N2-2;y>=0;y--)for(let x=N2-2;x>0;x--){const i=y*N2+x;if(di[i])di[i]=Math.min(di[i],di[i+1]+1,di[i+N2]+1,di[i+N2+1]+1.41,di[i+N2-1]+1.41)}}
  const foam=[];let shore=0;yield;
  for(let y=0;y<N;y++){if(y%16===15)yield;for(let x=0;x<N;x++){const X=ox+x,Y=oy+y,j=(y+M)*N2+x+M,g=ty[j];let n=vnoise(X*.11,Y*.11,3)*.5+hash(X,Y,1)*.2+vnoise(X*.03,Y*.03,8)*.48-.1;let k=clamp(Math.floor(n*4),0,3),C=GR[g][k],m=1;const by=BAY[(Y&3)*4+(X&3)]/16;
    if(g===G.WATER){const d=di[j];let up=0;for(let q=1;q<=5;q++){const t=ty[j-q*N2];if(t!==G.WATER){up=q;m=t;break}}
      if(up&&!hard(m)){const B=m===G.SAND?SBANK:m===G.SNOW?IBANK:BANK;C=up<5?B[up===1?2:up<4?(hash(X>>1,Y,5)>.6?2:1):0]:GR[g][0];m=up===5?.6:1}
      else{m=1;const q=d+(vnoise(X*.09,Y*.13,5)-.5)*7+(by-.5)*3;if(d<1.6)C=SHAL[3];else if(q<5)C=SHAL[2];else if(q<9)C=SHAL[1];else if(q<14)C=SHAL[0];else{const v=vnoise(X*.045,Y*.11,5)+(by-.5)*.16;C=GR[g][v>.66?3:v>.48?2:v>.28?1:0]}shore=shore||d<14}}
    else if(g===G.WOOD){const p=(Y&15)%8,sh=((Y>>3)*37)%16;if(p===0)m=.66;else if(((X+sh)&31)===0)m=.7;else{m=.9+hash((X+sh)>>5,Y>>3,2)*.18+(p===1?.08:0);if(hash(X>>3,Y,2)>.8)m-=.09}}
    else if(g===G.CONC){if((X&15)===0||(Y&15)===0)m=.82;else if((X&15)===1||(Y&15)===1)m=1.07;if(vnoise(X*.2,Y*.2,31)>.8)m*=.86;if(vnoise(X*.05,Y*.05,33)>.72&&hash(X,Y,34)>.45)C=GR[G.GRASS][1]}
    else if(g===G.DUNG||g>=G.GRUFT){const a=X&15,b=Y&15;if(a===0||b===0)m=.6;else if(a===1||b===1)m=1.17;const q=hash(X>>4,Y>>4,4);if(q<.12&&a>2&&a<14&&b>2&&b<14&&b%3===0)m=.55;else m*=.93+hash(X>>4,Y>>4,17)*.14;if(vnoise(X*.08,Y*.08,41)>.74)m*=.78;if(g===G.MOOS&&vnoise(X*.13,Y*.13,71)+hash(X,Y,72)*.18>.72){C=hash(X,Y,73)>.6?[96,140,70]:[70,108,58];m=1}if(g===G.GLUT){const v=Math.abs(vnoise(X*.07,Y*.07,74)-.5);if(v<.012){C=[255,196,90];m=1}else if(v<.026){C=[214,84,34];m=1}}}
    else if(g===G.ROAD){if(hash(X,Y,9)>.93)m=1.16;const v=vnoise(X*.16,Y*.16,21);if(v>.79)m=.8;if(Math.abs(vnoise(X*.06,Y*.06,61)-.5)<.012)m=.62}
    else if(g===G.MUD){const p=Y&7;m=p<2?.72:p===2?.86:p===4?1.14:1}
    else if(g===G.SAND){const v=(Y+Math.sin(X*.12)*2.5+vnoise(X*.04,Y*.04,4)*14)%9;if(v>=0&&v<1)m=.93;else if(v>=1&&v<2)m=1.05;if(hash(X,Y,14)>.997)C=[235,222,190]}
    else if(g===G.SNOW){const v=vnoise(X*.05,Y*.09,51);if(v>.6&&v<.64)m=.88;else if(v>=.64&&v<.67)m=1.05;if(hash(X,Y,52)>.994)C=[255,255,255]}
    else if(g===G.ROCK){const v=Math.abs(vnoise(X*.07,Y*.07,53)-.5);if(v<.016)m=.6;else if(v<.03)m=1.18;if(hash(X>>1,Y>>1,54)>.97)m=1.28}
    else if(g===G.LAVA){const v=vnoise(X*.09,Y*.09,55)*.7+vnoise(X*.2,Y*.2,56)*.3,q=Math.abs(v-.5);C=q<.035?[255,226,120]:q<.08?GR[g][3]:q<.15?GR[g][2]:q<.24?GR[g][1]:GR[g][0];let e=0;for(const u of[3,-3,3*N2,-3*N2])if(ty[j+u]!==G.LAVA)e=1;if(e)C=[74,26,24]}
    else if(natur(g)){const a=hash(X>>2,Y/3|0,6);if(a>.8&&(X&3)===(a*97&3)&&Y%3!==2)m=1.17;else if(a<.15&&(X&3)===(a*97&3))m=.87;if(g===G.FOREST&&hash(X>>1,Y,14)>.985)C=hash(X,Y>>2,15)>.5?[142,92,48]:[110,78,46]}
    else if(g===G.DIRT){if(hash(X>>1,Y>>1,44)>.975)C=(Y&1)?[96,86,76]:[150,138,122]}
    // Graskante: heller Rand oben, Schattenkante darunter
    if(g!==G.WATER&&!hard(g)){if(natur(g)){const u=ty[j+(1+(hash(X>>1,0,Y>>4)*3|0))*N2];if(u!==G.WATER&&!natur(u)&&!hard(u))m*=1.2;else if(g===G.GRASS&&ty[j+N2]===G.FOREST)m*=1.08}else if(natur(ty[j-N2])||natur(ty[j-2*N2]))m*=.7;else if(ty[j-3*N2]!==g&&natur(ty[j-3*N2]))m*=.85}
    else if(hard(g)&&g!==G.VOID&&g!==G.DUNG&&g<G.GRUFT&&natur(ty[j-N2]))m*=.75;
    const i=(y*N+x)*4;s[i]=C[0]*m;s[i+1]=C[1]*m;s[i+2]=C[2]*m;s[i+3]=255}}
  c.x.putImageData(im,0,0);yield;
  // Brandung: vier Bilder, die nacheinander ans Ufer laufen
  if(shore)for(let f=0;f<4;f++){yield;const o=cv(N,N),fi=o.x.createImageData(N,N),q=fi.data;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const j=(y+M)*N2+x+M,d=di[j];if(!d||d>15||ty[j-4*N2]!==G.WATER)continue;const v=d+(vnoise((ox+x)*.07,(oy+y)*.07,71)-.5)*6,r=11.5-f*2.6;const e=Math.abs(v-r);if(e<.8||(e<1.7&&hash(ox+x,oy+y,f)>.6)){const i=(y*N+x)*4;q[i]=214;q[i+1]=240;q[i+2]=236;q[i+3]=[50,95,140,110][f]}}o.x.putImageData(fi,0,0);foam.push(o)}
  c.foam=foam;return c}

// ---------- Objekte ----------
const SP={}; // id -> [canvas,...], Anker: unten Mitte der Kachel
function shade(c,x,y,rx,ry){c.x.fillStyle='rgba(10,12,20,.3)';for(let j=-ry;j<=ry;j++){const w=Math.floor(rx*Math.sqrt(1-(j/ry)**2));c.x.fillRect(x-w,y+j,w*2,1)}}
function withShadow(c,rx,ry,dy=0){const o=cv(c.width,c.height);shade(o,c.width/2,c.height-ry-1+dy,rx,ry);o.x.drawImage(c,0,0);return o}
function trunk(c,x,y,h,w=4){R(c,x-w/2,y-h,w,h,'#5b4030');R(c,x-w/2,y-h,1,h,'#7a583f');R(c,x+w/2-1,y-h,1,h,'#412c22');R(c,x-w/2-1,y-2,w+2,2,'#4d3528')}
function makeObjects(){
  const LE=['#23381f','#2f4c28','#3d6031','#50773a','#6b9148'],LP=['#17301f','#1f3f28','#285031','#35633c','#4b7c49'];
  const LO=[['#1b3320','#264526','#33592d','#447036','#5b8a40','#7aa650','#9cc065'],['#22361d','#304a24','#43602b','#587835','#728f40','#92a94f','#b5c366'],['#1d3520','#29492a','#386033','#4b783c','#638f47','#80a856','#a2c06a']];
  const LK=['#10271d','#173527','#1f4531','#2a583b','#3a6d47','#528557','#76a36b'];
  SP.oak=[0,1,2].map(k=>{const c=cv(50,58),r=RNG(k*7+3);trunk(c,25,54,18,6);line(c,25,40,17,32,'#5b4030',2);line(c,25,40,33,31,'#4d3528',2);const L=[],cx=25,cy=22,rx=16+k%2*1.5,ry=14;for(let i=0;i<86;i++){const a=r()*TAU,q=Math.sqrt(r()),x=cx+Math.cos(a)*q*rx,y=cy+Math.sin(a)*q*ry;L.push([x,y,3.6+r()*2.2,.5-(x-cx)/rx*.2-(y-cy)/ry*.3+(r()-.5)*.1])}L.sort((a,b)=>a[1]-b[1]);blobs(c,[[cx,cy+1,rx-1,ry-1]],LO[k].slice(1,3),k+20,1.6);clumps(c,L,LO[k],k+50);if(k===2)for(let i=0;i<9;i++){const x=r.i(12,37),y=r.i(12,33);R(c,x,y,2,2,'#c4402f');R(c,x,y,1,1,'#ff9d7a')}return withShadow(outline(c,'#13201a'),14,4)});
  SP.pine=[0,1,2].map(k=>{const c=cv(40,66),r=RNG(k*5+2),t=k===1?5:6;trunk(c,20,62,11,5);const L=[];for(let i=0;i<t;i++){const w=3.5+i*(k===2?2.5:2.9),y=8+i*8.4+(t===5?5:0);for(let q=-1;q<=1.01;q+=1/(1+i*.75)){L.push([20+q*w+(r()-.5),y+Math.abs(q)*3.6+(r()-.5)*1.4-3,3+r()*1.1,.36-q*.2-i*.015]);L.push([20+q*w*1.05,y+Math.abs(q)*4.4+1.6,2.5+r()*.8,.17-q*.12])}L.push([20,y-5,2.6,.62])}blobs(c,[...Array(t)].map((_,i)=>[20,8+i*8.4+(t===5?5:0),3+i*2.7,5.5]),LK.slice(0,2),k*9);clumps(c,L.sort((a,b)=>a[1]-b[1]),LK,k+90);return withShadow(outline(c,'#0d1a17'),12,4)});
  SP.dead=[0,1].map(k=>{const c=cv(34,40);trunk(c,17,37,20,4);line(c,17,20,10-k,9,'#5b4030',2);line(c,17,22,25,12+k*2,'#5b4030',2);line(c,17,18,18,6,'#6b4c39',2);line(c,11,12,7,11,'#5b4030');line(c,23,14,28,13,'#5b4030');return withShadow(outline(c),8,3)});
  const SR=['#343743','#464b59','#5d6472','#7a828d','#99a1a7','#bcc2c0'];
  SP.rock=[0,1,2].map(k=>{const c=cv(24,22),r=RNG(k+9);blobs(c,[[12,13,9,7],[8+r()*3,11,6,5],[16,14-r()*2,6,5]],SR,k+40,.7);line(c,9,10,12,14,'#4a4e58');line(c,12,14,11,17,'#4a4e58');if(k===1)R(c,6,15,5,2,'#5d7a45');return withShadow(outline(c),10,3)});
  SP.ore=[0,1].map(k=>{const c=cv(24,22);blobs(c,[[12,13,9,7],[9,10,6,5]],['#38343c','#4a4550','#5d5763','#746d78','#8e8790'],k+60,.7);for(const[a,b]of[[7,9],[13,8],[15,14],[9,15],[17,11]]){R(c,a,b,3,2,'#c98443');R(c,a,b,1,1,'#f3c787')}return withShadow(outline(c),10,3)});
  SP.bush=[0,1].map(k=>{const c=cv(22,20),r=RNG(k+2);{blobs(c,[[11,12,8,5.5]],LO[0].slice(1,3),k);const L=[];for(let i=0;i<26;i++){const a=r()*TAU,q=Math.sqrt(r()),x=11+Math.cos(a)*q*7,y=11+Math.sin(a)*q*5;L.push([x,y,2.6+r()*1.2,.5-(x-11)/7*.18-(y-11)/5*.28])}clumps(c,L.sort((a,b)=>a[1]-b[1]),LO[0],k+80)}for(let i=0;i<8;i++){const x=r.i(5,16),y=r.i(6,15);R(c,x,y,2,2,'#b5304a');R(c,x,y,1,1,'#f07a86')}return withShadow(outline(c,'#161f17'),9,3)});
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
  SP.wall3=[(()=>{const c=wall('#5c6a78','#8496a5','#4a5764','#6f8190','#2f3943','conc');for(const x of[1,14])for(const y of[2,8,18,23])R(c,x,y,1,1,'#c4d0d8');R(c,0,16,16,2,'#93a6b4');line(c,2,24,13,19,'#3c4853');R(c,3,3,10,1,'#93a6b4');R(c,3,12,10,1,'#3c4853');return c})()];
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
  // 2,5D: Wände bekommen Höhe, unten einen Schattenverlauf und oben eine Lichtkante
  tuerBilder();const tall=(w,door)=>{const c=cv(16,36),d=(sy,h,y)=>c.x.drawImage(w,0,sy,16,h,0,y,16,h);if(door){d(0,14,0);d(6,8,14);d(12,14,22)}else{d(0,26,0);d(17,9,26);d(25,1,35)}for(let i=0;i<4;i++)R(c,0,35-i,16,1,`rgba(10,10,24,${.42-i*.1})`);if(!door)R(c,0,16,16,1,'rgba(255,240,210,.22)');return c};
  klinikBilder(wall,tall,boxs);autoBilder();SP.stasche=[cv(4,4)];kuecheBilder();naturBilder();tiefeBilder(wall,tall);orteBilder(boxs);wohnBilder(wall,boxs);gartenBilder();panzerBilder();bunkerBilder(boxs);festBilder(boxs,tall);weltBilder();
  for(const k of['rwall','wall1','wall2','wall3','dwall'])SP[k]=SP[k].map(w=>tall(w));for(const k of['rwin','fenster','door','dooro','btuer','btuero','gtor','gtoro','stuer','stuero','ddoor','wktor'])SP[k]=SP[k].map(w=>tall(w,1));
  SP.stair=[(()=>{const c=cv(20,40);for(let i=0;i<8;i++){const y=34-i*3.6|0;R(c,2,y,16,4,i%2?'#a77a50':'#b98a5c');R(c,2,y,16,1,'#d9ab78');R(c,2,y+3,16,1,'#5b3d26')}R(c,1,6,2,31,'#7d5535');R(c,17,6,2,31,'#6b4424');R(c,1,5,2,2,'#c99a6a');R(c,17,5,2,2,'#c99a6a');return withShadow(outline(c),9,2)})()];
  SP.stairo=[(()=>{const c=cv(18,24);R(c,1,7,16,15,'#1a1418');for(let i=0;i<4;i++){R(c,3,9+i*3,12,2,['#94693f','#74502e','#553821','#38241a'][i])}R(c,1,3,2,8,'#8a6038');R(c,15,3,2,8,'#7d5535');R(c,1,3,16,2,'#b98a5c');return outline(c)})()];
  SP.bed2=[(()=>{const c=cv(20,30);R(c,2,3,16,6,'#7d5535');R(c,2,3,16,2,'#a77a50');R(c,3,8,14,18,'#a8352b');R(c,3,8,14,5,'#efe6d0');R(c,4,9,12,3,'#fff8e8');R(c,3,14,14,2,'#d8604a');R(c,3,19,14,1,'#8a2620');R(c,3,24,14,1,'#8a2620');R(c,2,25,16,3,'#6b4424');return withShadow(outline(c),9,2)})()];
  SP.riss=[7,13,22].map((n,k)=>{const c=cv(16,36);for(let i=0;i<n;i++){let x=hash(i,k,31)*15|0,y=2+(hash(i,k,32)*31|0);for(let j=0;j<3+k*2;j++){R(c,x,y,1,1,'rgba(12,10,16,.82)');R(c,x+1,y+1,1,1,'rgba(255,240,215,.16)');x+=(hash(i,j,33+k)*3|0)-1;y+=hash(i,j,36+k)<.7?1:0}}if(k===2)for(const[x,y,w,h]of[[2,16,4,3],[9,24,5,4],[10,3,4,3]]){R(c,x,y,w,h,'rgba(10,8,14,.85)');R(c,x,y+h,w,1,'rgba(255,240,215,.2)')}return c});
  SP.turret=[(()=>{const c=cv(22,28);line(c,11,16,5,25,'#5d6570',2);line(c,11,16,17,25,'#454c55',2);line(c,11,16,11,26,'#7d8793',2);R(c,6,8,10,8,'#5f7044');R(c,6,8,10,2,'#8b9c60');R(c,8,11,3,2,'#ff5a4a');R(c,14,10,7,2,'#8b9198');R(c,14,13,6,1,'#5d6570');R(c,5,14,4,4,'#c98438');return withShadow(outline(c),7,2)})()];
  SP.drop=[(()=>{const c=cv(26,26);R(c,4,10,18,12,'#b0562c');R(c,4,10,18,2,'#e07f45');R(c,4,20,18,2,'#77361c');for(const x of[8,17]){R(c,x,10,2,12,'#e8dcc0');}R(c,4,15,18,1,'#77361c');R(c,11,13,4,5,'#2b2f38');R(c,12,14,2,2,'#7af0b0');blobs(c,[[7,8,6,4],[15,7,7,4],[20,9,4,3]],['#a7a192','#c9c2b0','#e6dfcd','#fbf6e8'],9,.8);return withShadow(outline(c),11,3)})()];
  seeBilder();lebenBilder();technikBilder();stromBilder();raubBilder();nachtBilder();schiffBilder();handelBilder();kleidBilder();hoehleBilder();leuteBilder();for(const k in SP)SP[k].w=SP[k].map(white);makeTufts();makeFloors()
}
// Bodenplatte und Dach für obere Etagen
let FT;
function makeFloors(){const pl=cv(16,16),rf=cv(16,16),ed=cv(16,7);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const p=y%8,C=GR[G.WOOD][(hash(x>>3,y>>3,3)*4|0)],m=p===0?.66:p===1?1.12:.95+hash(x>>2,y,4)*.1;pl.x.fillStyle=`rgb(${C.map(v=>Math.min(255,v*m)|0)})`;pl.x.fillRect(x,y,1,1);const r=y>>2,q=(x+(r%2)*4)%8,k=y&3,b=hash((x+(r%2)*4)>>3,r,8);const D=[142,72,50],n=(k===3?.55:q===0?.62:k===0?1.25:1)*(.85+b*.3);rf.x.fillStyle=`rgb(${D.map(v=>Math.min(255,v*n)|0)})`;rf.x.fillRect(x,y,1,1)}R(ed,0,0,16,1,'#c99a6a');R(ed,0,1,16,4,'#7d5535');R(ed,0,5,16,1,'#3b261a');R(ed,0,6,16,1,'rgba(8,10,24,.45)');R(ed,3,1,1,4,'#5b3d26');R(ed,11,1,1,4,'#5b3d26');FT={pl,rf,ed}}
// Grasbüschel in fünf Neigungen, alles auf einem Bild (schnell zu zeichnen)
let TUFT;const TW=12,TH=13,TV=10;
function makeTufts(){const c=TUFT=cv(TW*5,TH*TV);for(let v=0;v<TV;v++){const r=RNG(v*13+5),fo=v>=4&&v<7,B=fo?['#25422c','#3b6040','#5a8052']:['#3c6129','#5f8a3c','#8db557'],n=v>=7?3:5+v%2,bl=[...Array(n)].map((_,i)=>[2.5+i*(7/n)+r(),4+r()*(v===3||v===6?6:4),r()*2-1,r()]).sort((a,b)=>a[3]-b[3]);
    for(let l=-2;l<=2;l++){const X=(l+2)*TW,Y=v*TH+TH-1;for(const[bx,h,cu,q]of bl){for(let y=0;y<h;y++){const u=y/h,x=bx+(cu*1.2+l*1.5)*u*u;c.x.fillStyle=B[u<.35?0:u<.75||q<.4?1:2];c.x.fillRect(clamp(X+x|0,X,X+TW-1),Y-y|0,1,1)}if(v>=7&&q>.3){const F=[['#f4efe2','#e8b53c'],['#e8c53c','#a86f1c'],['#b48ae0','#f0d8ff']][v-7],x=clamp(X+bx+(cu*1.2+l*1.5)|0,X+1,X+TW-2),y=Y-h|0;R(c,x-1,y,3,1,F[0]);R(c,x,y-1,1,3,F[0]);R(c,x,y,1,1,F[1])}}}}}
// ---------- Figuren ----------
// Große Gegner, in echter Pixelgröße gezeichnet statt hochskaliert
const mul=(h,m)=>'#'+hex(h).map(v=>clamp(Math.round(v*m),0,255).toString(16).padStart(2,'0')).join('');
const ramp5=(d,m,l)=>[mul(d,.72),d,m,l,mul(l,1.2)];
function brute(p,dir,f,k){const W=Math.round(48*k),H=Math.round(48*k),c=cv(W,H),q=v=>Math.round(v*k),sd=dir===2,s=[0,1,0,-1][f],y=f%2?-1:0;
  const B=(x,y,w,h,col)=>{const X=q(x),Y=q(y);R(c,X,Y,Math.max(1,q(x+w)-X),Math.max(1,q(y+h)-Y),col)};
  // jeder Körperteil ist eine schattierte Rundung mit eigener dunkler Kante
  const part=(l,r,seed=1)=>{const o=cv(W,H);blobs(o,l.map(e=>e.map(v=>v*k)),r,seed,.55);outline(o,mul(r[0],.55));c.x.drawImage(o,0,0)};
  const C=ramp5(p.coat2,p.coat,p.coat3),K=ramp5(p.skin2,p.skin,mul(p.skin,1.18)),A=ramp5(p.pants2,p.pants,mul(p.pants,1.25)),BO=ramp5(p.boot,mul(p.boot,1.3),mul(p.boot,1.7)),SK=p.sack?ramp5(p.sack2,p.sack,p.sack3):0,PL=p.plate?ramp5(mul(p.plate,.62),p.plate,p.plate3):0;
  const leg=(x,u)=>{part([[x,36-u,4.6,6.5]],A,3);part([[x+(sd?1.2:0),43.6-u,5.4,2.8]],BO,4)};
  const arm=(x,u)=>{part([[x,22+y,5,6.5],[x,28+y+u,4.2,6]],C,5);part([[x,34.5+y+u,5,4.4]],K,6)};
  const spk=(x,y0,a)=>{for(let i=0;i<6;i++){const w=(6-i)*.5;R(c,q(x+Math.cos(a)*i*1.1-w/2),q(y0+Math.sin(a)*i*1.1-w/2),Math.max(1,q(w)),Math.max(1,q(w)),i>3?'#fff6e0':i?p.spk:mul(p.spk,.6))}};
  if(sd){arm(26-s*4,0);leg(22-s*4,s<0?1:0);leg(24+s*4,s>0?1:0);if(p.spk)for(let i=0;i<4;i++)spk(13.5+i*.6,14+i*5+y,Math.PI+.5-i*.25);part([[23,21+y,9.5,9],[23,28+y,8,6]],C,7)}
  else{leg(18,s>0?2:0);leg(30,s<0?2:0);part([[24,20+y,14,8.5],[24,27+y,11,7]],C,7);if(p.spk&&dir===1)for(let i=0;i<3;i++){spk(17+i*7,17+y,-Math.PI/2);spk(18+i*6,25+y,-Math.PI/2)}}
  // Muskeln, Narben, Gürtel
  if(!sd&&dir===0&&!p.plate){for(let i=0;i<4;i++)B(23.6,17+i*3+y,1,2,p.coat2);B(15,23+y,6,1,p.coat2);B(27,23+y,6,1,p.coat2)}
  B(sd?16:14.5,31+y,sd?14:19,2.6,p.belt);B(sd?16:14.5,31+y,sd?14:19,.8,mul(p.belt,1.4));
  if(p.plate&&dir!==1){part([[sd?25:24,22+y,sd?6.5:10,6.5]],PL,8);B(sd?25:22.5,22+y,sd?3:3,3,p.scarf||p.belt)}
  if(p.vein&&dir!==1)for(const l of sd?[[22,16,25,20,23,24],[27,20,29,24]]:[[17,15,19,20,16,25],[19,20,23,23],[31,15,29,21,32,26],[29,21,25,24,26,28]])for(let i=0;i+3<l.length;i+=2){line(c,q(l[i]),q(l[i+1]+y),q(l[i+2]),q(l[i+3]+y),p.vein,Math.max(1,q(1.2)));line(c,q(l[i]),q(l[i+1]+y),q(l[i+2]),q(l[i+3]+y),'#ffd27a',1)}
  if(!sd){arm(9,s>0?2:0);arm(39,s<0?2:0);if(p.vein&&dir===0){line(c,q(8),q(20+y),q(10),q(27+y),p.vein,q(1));line(c,q(40),q(20+y),q(38),q(27+y),p.vein,q(1))}}else arm(21+s*3,0);
  if(p.pad)for(const x of sd?[20]:[9.5,38.5])part([[x,16.5+y,6.4,4.6]],PL||ramp5(mul(p.pad,.6),p.pad,mul(p.pad,1.3)),9);
  // Kopf
  const hx=sd?27:24,hy=9.5+y;if(p.sack){part([[hx,hy,7,7.4],[hx,hy+4,6.4,4]],SK,10);B(hx-5.5,hy+5,11,1.4,p.rope);for(let i=0;i<4;i++)B(hx-.5,hy-5+i*2.2,1,1.2,p.sack2)}
  else{part([[hx,hy,6.8,7],[hx+(sd?1.5:0),hy+3,5.6,4.4]],K,10);if(p.helm)part([[hx,hy-2,7.6,5.8]],ramp5(p.helm2,p.helm,p.helm3),11)}
  if(dir!==1){const ex=sd?[hx+3]:[hx-3.6,hx+1.6];if(p.visor){B(sd?hx:hx-5,hy-1,sd?7:10,3.6,'#0f1015');for(const e of ex)B(e,hy+.2,2,1.5,p.visor)}else for(const e of ex){B(e-.4,hy-1.4,3,3,'#120e12');B(e+.5,hy-.5,1.4,1.4,p.eye)}
    if(p.jaw){B(sd?hx+1:hx-4,hy+3.4,sd?6:8,3,'#2b0d10');for(let i=0;i<(sd?2:3);i++){B((sd?hx+1.6:hx-3.4)+i*2.7,hy+3.4,1,1.8,'#f6ecd6')}}}
  return outline(c)}
// Mensch und Infizierte: 28x37, sechs Laufbilder. Bild 0 ist zugleich das Stehen.
const HF=6;
function human(p,dir,f,arms){const c=cv(28,39),X=c.x,A=f/HF*Math.PI*2,sn=Math.sin(A),cs=Math.cos(A),y=Math.round(-Math.abs(sn)*1.3),q=(x,yy,w,h,k)=>R(c,x,yy,w,h,k);
  const ch=p.coat3,cm=p.coat,cd=p.coat2,cx=mul(cd,.76),sl=mul(p.skin,1.12),sm=p.skin,sd=p.skin2,z=p.z;X.translate(0,4);
  // Glied aus Licht-, Mittel- und Schattenton
  const limb=(P,w,r)=>{for(const[d,k,ww]of[[0,1,w],[-(w>>1),0,1],[(w-1)>>1,2,1]])for(let i=0;i+3<P.length;i+=2)line(c,P[i]+d,P[i+1],P[i+2]+d,P[i+3],r[k],ww)};
  const pn=[mul(p.pants,1.28),p.pants,p.pants2],pf=[p.pants2,mul(p.pants2,.86),mul(p.pants2,.74)],bo=[mul(p.boot,1.7),p.boot,mul(p.boot,.7)];
  // ---- Beine
  if(dir===2){const leg=(ph,r,k)=>{const s=f?Math.sin(ph):k?.35:-.35,l=f?Math.max(0,Math.cos(ph))*3:0,hx=14,fx=Math.round(13.6+s*4.6),fy=Math.round(30-l),kx=Math.round((hx+fx)/2+.8+l*.6);limb([hx,22+y,kx,26+(y>>1),fx,fy],4,r);q(fx-2,fy,5,3,k?bo[1]:bo[2]);q(fx+3,fy+1,1,2,k?bo[1]:bo[2]);if(k)q(fx-2,fy,4,1,bo[0]);q(fx-2,fy+2,6,1,bo[2])};leg(A+Math.PI,pf,0);leg(A,pn,1)}
  else for(const sd2 of[-1,1]){const l=Math.round(Math.max(0,sd2*sn)*3.2),x=sd2<0?9:15,r=sd2<0?pn:[p.pants,p.pants,p.pants2];q(x,22+y,4,8-l-y,r[1]);q(x,22+y,1,8-l-y,r[0]);q(x+3,22+y,1,8-l-y,r[2]);q(x+(sd2<0?1:0),26-(l>>1),2,1,r[2]);q(x,30-l,4,3,bo[1]);q(x,30-l,4,1,bo[0]);if(dir===0)q(sd2<0?x-1:x+1,32-l,4,1,bo[2]);else q(x,32-l,4,1,bo[2])}
  if(dir!==2)q(13,23+y,2,2,mul(p.pants2,.7));
  // ---- Arme
  const hand=(x,yy,w=3)=>{q(x,yy,w,3,sm);q(x,yy,w-1,1,sl);q(x+w-1,yy+1,1,2,sd)};
  const armF=(L)=>{const g=L?-1:1,sw=Math.round(sn*g*1.6);if(arms){const w=[0,1,1,0,-1,-1][f]*g,x=L?6:19,up=dir===1?-3:0;q(x,14+y,3,5+up,L?cm:cd);q(x,14+y,1,5+up,L?ch:cm);hand(x,(dir===1?9:18)+w+y);if(dir===0){q(x,21+w+y,1,1,sd);q(x+2,21+w+y,1,1,sd)}}
    else{const x=L?6:19;q(x,14+y,3,7+sw,L?cm:cd);q(x+(L?0:2),14+y,1,7+sw,L?ch:cx);q(x,18+y,3,1,L?cd:cx);hand(x,20+y+sw)}};
  const armS=(far)=>{if(arms){const w=[0,1,1,0,-1,-1][f]*(far?-1:1),r=far?[cd,cx,cx]:[ch,cm,cd];const v=14+y+w+(far?-2:1);limb([13,15+y,17,v+1],3,r);q(18,v,4,3,far?sd:sm);if(!far)q(18,v,4,1,sl);q(18,v+(w&1),1,2,r[1]);q(22,v-1,3,3,far?sd:sm);q(22,v-1,2,1,sl);q(25,v,1,1,sd);q(24,v+2,2,1,sd);return}
    const s=far?sn:-sn,hx=Math.round(13+s*4.4),ex=Math.round(12.6+s*1.4);limb([13,14+y,ex,18+y,hx,21+y],3,far?[cd,cx,cx]:[ch,cm,cd]);hand(hx-1,21+y+(Math.abs(s)>.6?-1:0))};
  if(dir===2)armS(1);if(dir===1){armF(1);armF(0)}
  // ---- Rumpf
  if(dir===2){if(p.pack){q(5,13+y,5,9,p.pack);q(5,13+y,5,1,p.pack3);q(5,13+y,1,9,p.pack3);q(5,18+y,4,3,p.pack2);q(5,18+y,4,1,p.pack3);q(5,10+y,5,3,'#7c8a5a');q(5,10+y,5,1,'#a0ad78');q(6,11+y,2,1,'#59653e')}
    q(9,13+y,9,10,cm);q(9,13+y,2,10,cd);q(16,13+y,2,9,ch);q(9,21+y,9,2,p.belt);q(16,21+y,2,2,mul(p.belt,1.9));q(9,20+y,9,1,cd);if(!z){q(9,12+y,9,3,p.scarf);q(9,14+y,8,1,mul(p.scarf,.74));q(7,14+y,3,2,mul(p.scarf,.86));if(p.pack)q(12,15+y,1,5,p.pack2)}else{q(14,17+y,2,2,sd);q(11,19+y,2,1,cx)}}
  else{q(8,13+y,12,3,cm);q(9,13+y,10,10,cm);q(8,13+y,5,1,ch);q(9,14+y,1,8,ch);q(17,14+y,2,8,cd);q(19,14+y,1,2,cx);q(9,20+y,10,1,cd);q(9,21+y,10,2,p.belt);q(9,21+y,10,1,mul(p.belt,1.45));
    if(dir===0){q(14,15+y,1,6,cx);q(13,15+y,1,6,ch);if(!z){q(10,17+y,3,1,cd);q(10,18+y,3,2,mul(cm,.93));q(15,17+y,3,1,cx);q(13,21+y,2,2,'#e0b23c');q(9,12+y,10,3,p.scarf);q(9,14+y,10,1,mul(p.scarf,.74));q(10,15+y,3,3,p.scarf);q(12,15+y,1,3,mul(p.scarf,.74));if(p.pack){q(9,15+y,1,5,p.pack2);q(18,15+y,1,5,p.pack2)}}
      else{q(10,16+y,3,3,sd);q(10,17+y,2,1,sm);q(10,18+y,3,1,'#6b1d1d');q(15,18+y,3,2,'#5a1a1a');q(16,18+y,1,3,'#7d2323')}}
    else if(p.pack){q(8,14+y,12,8,p.pack);q(8,14+y,1,8,p.pack3);q(19,14+y,1,8,p.pack2);q(8,14+y,12,1,p.pack3);q(10,17+y,8,5,mul(p.pack,.88));q(10,17+y,8,1,p.pack3);q(10,21+y,8,1,p.pack2);q(13,18+y,2,2,'#e0b23c');q(7,11+y,14,3,'#7c8a5a');q(7,11+y,14,1,'#a0ad78');q(9,11+y,1,3,p.pack2);q(18,11+y,1,3,p.pack2);q(7,13+y,14,1,'#59653e')}
    else if(z){q(11,16+y,4,2,sd);q(12,16+y,1,2,sm);q(15,19+y,3,1,cx);q(9,18+y,3,1,'#5a1a1a')}}
  if(z)for(const[x,h]of dir===2?[[9,1],[12,2],[16,1]]:[[9,2],[12,1],[15,2],[18,1]])q(x,23+y,2,h,cd);
  if(p.gut&&dir!==1){const gx=dir===2?13:11;q(gx,16+y,6,5,p.gut);q(gx,16+y,5,1,'#e4f58a');q(gx+1,18+y,2,2,'#e4f58a');q(gx+4,17+y,1,3,mul(p.gut,.7))}
  if(p.plate){const l=p.plate3,m=p.plate,d=mul(m,.66);if(dir!==1){const x=dir===2?12:10,w=dir===2?6:8;q(x,14+y,w,6,m);q(x,14+y,w,1,l);q(x,15+y,1,4,l);q(x,19+y,w,1,d);q(x+w-1,15+y,1,5,d);q(x+(w>>1),15+y,1,4,d);q(x+1,16+y,1,1,l)}}
  // ---- Kopf
  const h=y+(arms&&f%3===1?1:0),hx=dir===2?10:9;q(12,12+h,4,2,sd);q(hx+1,3+h,8,10,sm);q(hx,4+h,10,8,sm);q(hx+(dir===2?0:9),5+h,1,7,sd);q(hx+1,12+h,8,1,sd);
  const eye=(x)=>{if(z){q(x-1,7+h,4,4,mul(sd,.62));q(x,8+h,2,2,p.eye);q(x,8+h,1,1,'#fffbd8')}else{q(x,8+h,2,3,p.eye);q(x,8+h,1,1,p.wht);q(x,7+h,2,1,mul(p.hair,.9))}};
  if(dir===0){eye(11);eye(15);q(13,10+h,2,1,sd);if(z){q(11,11+h,6,2,p.mouth);q(12,11+h,1,1,'#d9d0a8');q(15,11+h,1,1,'#d9d0a8');q(12,13+h,1,1,'#7d2323')}else{q(10,10+h,1,1,mul('#e88a70',1));q(17,10+h,1,1,'#d97a62');q(12,12+h,4,1,mul(sd,.8))}
    q(10,1+h,8,2,p.hair);q(9,2+h,10,3,p.hair);q(9,5+h,1,z?2:4,p.hair);q(18,5+h,1,4,p.hair);if(!z){q(11,5+h,2,1,p.hair);q(15,5+h,3,1,p.hair)}else q(14,2+h,3,2,sm);q(11,2+h,4,1,p.hair3)}
  else if(dir===1){q(10,1+h,8,2,p.hair);q(9,2+h,10,8,p.hair);q(10,10+h,8,1,p.hair);q(10,2+h,5,1,p.hair3);for(const x of[11,14,16])q(x,5+h,1,5,mul(p.hair,.78));if(z){q(12,5+h,4,3,sm);q(13,6+h,2,1,'#7d2323')}}
  else{q(20,9+h,1,2,sm);q(11,1+h,8,2,p.hair);q(10,2+h,9,3,p.hair);q(9,3+h,4,7,p.hair);q(13,5+h,2,1,p.hair);q(12,2+h,4,1,p.hair3);q(13,8+h,2,3,sd);q(13,8+h,1,2,sm);eye(16);if(z){q(16,11+h,4,2,p.mouth);q(17,11+h,1,1,'#d9d0a8')}else q(17,12+h,2,1,mul(sd,.8))}
  if(p.helm){const x=dir===2?9:8,w=dir===2?11:12;q(x+1,0+h,w-2,1,p.helm3);q(x,1+h,w,5,p.helm);q(x,1+h,3,3,p.helm3);q(x+w-2,2+h,2,4,p.helm2);q(x,5+h,w,1,p.helm2);if(dir===1)q(x,6+h,w,4,p.helm2);else if(dir===0){q(8,6+h,1,5,p.helm2);q(19,6+h,1,5,p.helm2)}else q(9,6+h,3,5,p.helm2);
    if(p.fur){for(const e of dir===2?[11]:[8,17]){q(e,-2+h,3,3,p.helm);q(e+1,-1+h,1,2,'#c98f86')}q(x,6+h,dir===2?2:1,6,'#d5d8d4');if(dir!==2)q(19,6+h,1,6,'#d5d8d4')}
    if(p.visor&&dir!==1){const v=dir===2?13:10,vw=dir===2?7:8;q(v,7+h,vw,4,'#14161c');q(v,7+h,vw,1,'#333946');q(v+1,8+h,2,2,p.visor);if(dir===0)q(15,8+h,2,2,p.visor)}}
  if(p.beanie){const x=dir===2?9:8,w=dir===2?11:12;q(x+2,-1+h,w-4,1,p.beanie3);q(x+1,0+h,w-2,1,p.beanie);q(x,1+h,w,3,p.beanie);q(x,1+h,3,2,p.beanie3);q(x+w-2,1+h,2,3,mul(p.beanie,.75));q(x,4+h,w,2,p.beanie2);q(x,4+h,w,1,mul(p.beanie2,1.25));if(dir===1)q(x,6+h,w,2,p.beanie2);q(13,-3+h,3,2,mul(p.beanie2,1.5))}
  if(p.cap){if(dir===2){q(10,0+h,8,1,p.cap3);q(9,1+h,10,4,p.cap);q(9,1+h,4,1,p.cap3);q(9,4+h,10,1,p.cap2);q(17,4+h,6,1,p.cap2);q(17,3+h,5,1,p.cap)}else{q(10,0+h,8,1,p.cap3);q(9,1+h,10,4,p.cap);q(9,1+h,5,1,p.cap3);q(17,2+h,2,3,p.cap2);if(dir===0){q(9,4+h,10,1,p.cap2);q(10,5+h,8,1,mul(p.cap2,.7))}else{q(9,4+h,10,1,p.cap2);q(12,5+h,4,1,p.cap2)}}}
  if(dir===0){armF(1);armF(0)}else if(dir===2)armS(0);
  if(p.plate){const l=p.plate3,m=p.plate,d=mul(m,.66);for(const x of dir===2?[11]:[5,19]){q(x,13+y,4,3,m);q(x,13+y,4,1,l);q(x,15+y,4,1,d)}}
  X.setTransform(1,0,0,1,0,0);return outline(c)}
const PAL={
  p0:{skin:'#e9b48c',skin2:'#c98d68',hair:'#5a3626',hair3:'#7d4f36',eye:'#2a1e1c',wht:'#fff',coat:'#c8452f',coat2:'#9b3022',coat3:'#e4694a',scarf:'#f0c25a',belt:'#4a2f24',pants:'#3d4f63',pants2:'#2f3d4d',boot:'#33251f',pack:'#8a6a3c',pack2:'#6b502b',pack3:'#ad8850',cap:'#e08a34',cap2:'#a85f1f',cap3:'#f5ab58'},
  schlurf:{z:1,skin:'#8fa36f',skin2:'#6c7f52',hair:'#3d3b34',hair3:'#524f45',eye:'#f3e27a',mouth:'#4b1f1f',coat:'#5d5a66',coat2:'#454350',coat3:'#74707e',scarf:'#4b3a3a',belt:'#38353f',pants:'#4a4238',pants2:'#3a342c',boot:'#2a2622'},
  renner:{z:1,skin:'#b58d86',skin2:'#8f6964',hair:'#2a2226',hair3:'#40333a',eye:'#ff7a4a',mouth:'#5a1616',coat:'#7a3b34',coat2:'#5b2a26',coat3:'#96504a',scarf:'#5b2a26',belt:'#3a1f1d',pants:'#383f4c',pants2:'#2b303a',boot:'#8f6964'},
  speier:{z:1,gut:'#b9cf4a',skin:'#a9b84f',skin2:'#808e34',hair:'#5f6d2c',hair3:'#808e34',eye:'#fff2a0',mouth:'#d8f060',coat:'#6d5f3a',coat2:'#51462a',coat3:'#88784c',scarf:'#c5dd55',belt:'#c5dd55',pants:'#4a4530',pants2:'#393524',boot:'#2a2622'},
  brecher:{skin:'#94876a',skin2:'#6f6550',coat:'#6d4a3a',coat2:'#4f3429',coat3:'#8d6450',belt:'#2e2420',pants:'#474239',pants2:'#37332c',boot:'#211d1b',sack:'#b39a68',sack2:'#8a744a',sack3:'#d3bd88',rope:'#6b5330',eye:'#ff7a3a'},
  koloss:{skin:'#8a4a44',skin2:'#652f2e',hair:'#4a2020',coat:'#7a3a38',coat2:'#552526',coat3:'#a35a50',belt:'#2b1a1c',pants:'#3a2a2e',pants2:'#2b1f24',boot:'#1b1418',spk:'#e8dcc0',vein:'#ff7a2e',eye:'#ffd24a',jaw:1},
  boss:{pad:'#6a7480',skin:'#7f8f86',skin2:'#5e6d65',hair:'#2a2d33',hair3:'#444',eye:'#ff4a3a',coat:'#3c4350',coat2:'#2a303a',coat3:'#59626f',scarf:'#a8352b',belt:'#e0b23c',pants:'#2f343e',pants2:'#242830',boot:'#17191d',helm:'#59626f',helm2:'#2a303a',helm3:'#7c8693',visor:'#ff4a3a',plate:'#6a7480',plate3:'#96a0ab'}};
const look=n=>Object.assign({},PAL.p0,n===1?{coat:'#6f7f4a',coat2:'#54623a',coat3:'#8b9c60',plate:'#7f9058',plate3:'#a1b374'}:n===2?{coat:'#5d6570',coat2:'#454c55',coat3:'#7f8893',cap:0,helm:'#7d8793',helm2:'#4b525b',helm3:'#a8b1bb',plate:'#8f979f',plate3:'#c0c7cd'}:n===3?{coat:'#2f3541',coat2:'#222731',coat3:'#4a5363',cap:0,helm:'#3f4857',helm2:'#22262f',helm3:'#5f6b7d',visor:'#ffb545',plate:'#4d5869',plate3:'#ffb545',scarf:'#a8352b'}:n===4?{fur:1,coat:'#6a6f7c',coat2:'#4c505c',coat3:'#959cab',cap:0,helm:'#7c8392',helm2:'#4c505c',helm3:'#a9aeb6',scarf:'#d5d8d4',plate:'#8b93a2',plate3:'#c4c9d0'}:{});
const CH={};
const FPAL={};
// Bilder erst zeichnen, wenn sie jemand braucht. In der Ego-Ansicht sind das die wenigsten.
const faul=(o,k,f)=>Object.defineProperty(o,k,{configurable:true,enumerable:true,get(){const v=f();Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:true});return v},set(v){Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:true})}});
const faulW=s=>{faul(s,'w',()=>s.map(a=>a.map(white)));return s};
function makeSet(key,pal,arms){FPAL[key]=pal;if(/^p\d+$/.test(key))LOOKP[key]=pal;faul(CH,key,()=>{const s=[];for(let d=0;d<3;d++){s[d]=[];for(let f=0;f<HF;f++)s[d][f]=human(pal,d,f,arms)}s[3]=s[2].map(flip);return faulW(s)})}
function makeChars(){for(let i=0;i<5;i++)makeSet('p'+i,look(i));for(const k of['schlurf','renner','speier'])makeSet(k,PAL[k],k!=='speier');
  for(const[k,q]of[['brecher',.86],['boss',1.12],['koloss',1.5]])faul(CH,k,()=>{const s=[0,1,2].map(d=>[0,1,2,3].map(f=>brute(PAL[k],d,f,q)));s[3]=s[2].map(flip);return faulW(s)});
  const tier=(k,f)=>faul(CH,k,()=>{const a=[0,1,2,3].map(f),l=a.map(flip);return faulW([a,l,a,l])});
  const bein=(c,f,xs,y,h,a,b)=>xs.forEach((x,i)=>{const s=[0,2,0,-2][(f+(i%2)*2)%4]*(i<2?1:-1);line(c,x,y,x+s,y+h,i%2?b:a,2)});
  tier('wolf',f=>{const c=cv(34,24),y=f%2;bein(c,f,[9,11,21,23],14,7,'#4c505c','#373a45');R(c,8,8+y,17,7,'#646a78');R(c,8,8+y,17,2,'#8b93a2');R(c,10,13+y,13,2,'#a9aeb6');R(c,20,6+y,6,7,'#727988');line(c,8,9+y,2,12-y,'#5a5f6d',3);R(c,2,12-y,2,1,'#a9aeb6');R(c,24,4+y,7,6,'#727988');R(c,29,7+y,4,3,'#a9aeb6');R(c,32,7+y,1,1,'#15141a');R(c,24,2+y,2,3,'#4c505c');R(c,28,2+y,2,3,'#646a78');R(c,28,6+y,1,1,'#ffd24a');R(c,30,10+y,2,1,'#f4efe2');return outline(c)});
  tier('hirsch',f=>{const c=cv(36,38),y=f%2;bein(c,f,[9,11,22,24],25,10,'#7a5232','#5d3d26');R(c,8,16+y,18,9,'#a06c40');R(c,8,16+y,18,2,'#c98f5c');R(c,9,23+y,15,2,'#e0c49a');R(c,7,17+y,3,4,'#f0e6d0');for(const[a,b]of[[12,18],[16,20],[20,18],[14,21]])R(c,a,b+y,1,1,'#f0dcb8');line(c,24,18+y,28,11+y,'#a06c40',5);R(c,26,8+y,7,5,'#a87446');R(c,32,10+y,2,3,'#3a2a22');R(c,29,9+y,1,1,'#15141a');R(c,24,8+y,3,2,'#c98f5c');for(const[a,b,d,e]of[[28,8,26,1],[26,4,22,2],[29,8,32,1],[31,4,34,3]])line(c,a,b+y,d,e+y,'#d9c49a');return outline(c)});
  seeFiguren(tier);lebenFiguren(tier,bein);technikFiguren();kleidFiguren();hoehleFiguren(tier);leuteFiguren();kampfFiguren();klinikFiguren();weltFigur(tier,bein);dachFigur();tiefeFiguren(tier);pferdFiguren(tier,bein);hundFiguren(tier);infFiguren(tier);bandeFiguren();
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
  const axe=(a,b)=>c=>{hnd(c);R(c,7,2,5,5,a);R(c,6,3,2,4,a);R(c,6,3,1,4,b);R(c,7,2,4,1,b)};mk('brocken',c=>{blobs(c,[[8,9,6,5]],['#4c4a47','#7b7770','#a5a097'],6,.3)});mk('fackel',c=>{hnd(c);R(c,8,2,5,5,'#c9b796');R(c,8,1,4,3,'#ff9a42');R(c,9,1,2,2,'#ffe08a')});mk('axt',axe('#7b818a','#a9aeb2'));mk('eaxt',axe('#5d8a9c','#a9dbe8'));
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
  mk('wolfm',c=>{arm('#6a6f7c','#4c505c','#959cab')(c);for(const x of[3,6,9,12])R(c,x,2+(x%2),2,2,'#d5d8d4')});
  mk('gewehr',c=>{line(c,1,12,5,9,'#7d4a2c',3);line(c,5,9,14,3,'#6d7279',2);line(c,5,8,14,2,'#b0b6bc');R(c,7,4,4,2,'#2b2f38');R(c,7,4,1,1,'#7fc4e8');R(c,6,10,2,2,'#4b525b')});
  mk('mp',c=>{R(c,2,5,9,4,'#5d6570');R(c,2,5,9,1,'#a8b1bb');R(c,11,6,4,2,'#8b9198');R(c,3,9,3,4,'#7d5535');R(c,7,9,2,6,'#3b414c');R(c,1,6,2,2,'#3b414c');R(c,5,3,3,2,'#c8452f')});
  mk('blutaxt',c=>{line(c,3,14,9,6,'#4a2f24',2);blobs(c,[[8,5,5,3.6],[11,7,3.4,4]],['#5a1a1e','#8f2a2a','#c8452f','#ff8a5a'],8,.3);R(c,8,4,2,2,'#ffd24a');line(c,4,2,7,1,'#ffb59a')});
  mk('ruck',c=>{R(c,3,5,10,9,'#8a6a3c');R(c,3,5,2,9,'#ad8850');R(c,5,2,6,3,'#6b502b');R(c,5,9,6,4,'#6b502b');R(c,7,10,2,1,'#e2c27a')});
  mk('karte',c=>{R(c,2,5,12,7,'#c8452f');R(c,2,5,12,1,'#e4694a');R(c,2,7,12,2,'#22252b');R(c,4,10,4,1,'#f0d16a')});
  mk('kern',c=>{R(c,4,3,8,10,'#3b414c');R(c,5,5,6,6,'#58e0ff');R(c,6,6,3,3,'#dffaff');R(c,2,5,2,6,'#d9a83f');R(c,12,5,2,6,'#d9a83f')});
  seeSymbole(mk);kuecheSymbole(mk);naturSymbole(mk);anhSymbole(mk);fischSymbole(mk);hundSymbole(mk);nachtSymbole(mk);tiefeSymbole(mk);lebenSymbole(mk);technikSymbole(mk);stromSymbole(mk);handelSymbole(mk);gefSymbol(mk);weltSymbol(mk);dachSymbol(mk);kleidSymbole(mk);hoehleSymbole(mk);kampfSymbole(mk);klinikSymbole(mk);autoSymbole(mk);pferdSymbole(mk);orteSymbole(mk);panzerSymbole(mk);
  for(const k of['key','code'])mk('schloss_'+k,c=>{c.x.save();c.x.translate(2,3);c.x.scale(2.4,1.4);c.x.translate(1,4);c.x.imageSmoothingEnabled=false;lockMal(c.x,{k},0,0,10,2,0);c.x.restore()});mk('schloss_zu',c=>{R(c,2,3,9,4,'#7a858d');R(c,2,3,9,1,'#c2cbd0');R(c,10,5,2,7,'#59646c');R(c,5,11,7,2,'#77838a');R(c,3,10,3,4,'#e0b23c')});
  for(const k of[...BUILDS]){let c=cv(16,16);if(k==='floor'){R(c,1,1,14,14,'#916a43');for(const y of[1,5,9,13])R(c,1,y,14,1,'#6b4a2c')}else{const s=SP[k][0],q=Math.min(1,16/Math.max(s.width,s.height));c.x.drawImage(s,(16-s.width*q)/2,(16-s.height*q)/2,s.width*q,s.height*q);if(k==='fire'){R(c,6,3,4,6,'#ff9a42');R(c,7,5,2,4,'#ffe08a')}if(k==='torch'){R(c,6,1,4,5,'#ff9a42');R(c,7,3,2,3,'#ffe08a')}}ICU['b_'+k]=c.toDataURL()}
}
const GLOW={};
function glow(col){if(GLOW[col])return GLOW[col];const c=cv(64,64),im=c.x.createImageData(64,64),[r,g,b]=hex(col);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const d=hyp(x-31.5,y-31.5)/32;let a=d<1?(1-d)**1.35:0;a=Math.floor(a*9+BAY[(y&3)*4+(x&3)]/20)/9;const i=(y*64+x)*4;s4(im.data,i,r,g,b,a*255)}c.x.putImageData(im,0,0);return GLOW[col]=c}
const s4=(d,i,r,g,b,a)=>{d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=a};
