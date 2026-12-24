// Restlicht: Natur. Heilkräuter, Mondblumen, Farne, Schilf, umgestürzte Stämme, Muscheln und Treibholz, dazu Frösche, Krebse und Eichhörnchen.
// Kommt auch in alte Spielstände (Karte.nat=1). Gesetzt wird nur auf leere Felder mit freien Nachbarn, nie neben Gebautem.
'use strict';
Object.assign(I,{
 kamille:{n:'Kamille',m:30,k:'mat',d:'Heilkraut von der Wiese. Für Salbe und Tee.'},
 minze:{n:'Wilde Minze',m:30,k:'eat',f:2,w:6,d:'Wächst an Bächen und im Wald. Erfrischt ein wenig, gut im Kochtopf.'},
 mondb:{n:'Mondblume',m:20,r:2,k:'mat',d:'Leuchtet nachts im Wald. Für den Mondsud.'},
 muschel:{n:'Muschel',m:20,k:'eat',f:5,w:0,roh:.35,d:'Vom Strand. Roh kann sie krank machen, brate sie lieber.'},
 bmuschel:{n:'Gebratene Muschel',m:20,k:'eat',f:17,w:2,h:4,d:'Schmeckt nach Meer.'},
 perle:{n:'Perle',m:20,r:2,k:'mat',d:'Steckt selten in Muscheln. Der Händler zahlt viel dafür.'},
 salbe:{n:'Heilsalbe',m:10,r:1,k:'eat',f:0,w:0,h:60,stop:1,d:'Heilt 60 Leben und stillt Blutungen.'},
 msud:{n:'Mondsud',m:5,r:2,k:'eat',f:0,w:25,h:10,mahl:'heil',back:'flasche',d:'Heilt dich fünf Minuten lang laufend.'}});
REC.push({o:'salbe',c:{kamille:3,honig:1},s:1},{o:'bmuschel',c:{muschel:1},s:2},{o:'msud',c:{mondb:2,rohw:1},s:2});
Object.assign(ROHW,{kamille:.8,minze:.8,mondb:7,muschel:1,perle:40});
ob('kamp',{n:'Kamille',hp:1,pk:1,dr:[['kamille',1,3]],re:1.5});
ob('minzp',{n:'Wilde Minze',hp:1,pk:1,dr:[['minze',1,3]],re:1.5});
ob('mondp',{n:'Mondblume',hp:1,pk:1,dr:[['mondb',1,1]],re:3,lt:[40,'#8fb4ff']});
ob('farn',{n:'Farn',hp:1,pk:1,dr:[['stoff',0,1]],re:1.5});
ob('schilf',{n:'Schilf',hp:1,pk:1,dr:[['stoff',1,2]],re:1.5});
ob('stamm',{n:'Umgestürzter Stamm',so:1,hp:10,tl:'axe',inn:2,dr:[['holz',6,9],['pilz',0,2]],re:3});
ob('muschp',{n:'Muscheln',hp:1,pk:1,dr:[['muschel',1,2],['perle',0,0]],re:1});
ob('treibh',{n:'Treibholz',hp:1,pk:1,dr:[['holz',2,4]],re:1});
function naturBau(){const z=S.over;if(!z||z.nat)return;z.nat=1;const W=z.w,H=z.h,rx=Math.min(W,KA),ry=Math.min(H,KA),r=RNG((S.seed^0x6e61)>>>0),weg=new Set((z.gone||[]).map(e=>e[0])),px=tx(S.p.x),py=tx(S.p.y);
  const leer=(x,y,q)=>{for(let b=-q;b<=q;b++)for(let a=-q;a<=q;a++)if(z.o[(y+b)*W+x+a])return false;return true};
  const gebaut=(x,y)=>{for(let b=-5;b<6;b++)for(let a=-5;a<6;a++){const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=H)continue;const i=Y*W+X,o=O[z.o[i]];if(o&&(o.st||o.wall)||z.fl&&z.fl[i]!=null||S.fl&&S.fl[i]!=null)return true}return false};
  for(let y=4;y<ry-4;y++)for(let x=4;x<rx-4;x++){const i=y*W+x,g=z.g[i],q=r(),v=r();if(z.o[i]||weg.has(i)||![G.GRASS,G.FOREST,G.SAND].includes(g)||hyp(x-px,y-py)<3)continue;
    const nah=[i-1,i+1,i-W,i+W].some(j=>z.g[j]===G.WATER);let k='';
    if(g===G.GRASS)k=nah&&q<.4?'schilf':nah&&q<.5?'minzp':fbm(x*.13,y*.13,S.seed+61)>.56&&q<.1?'kamp':q<.006?'kamp':q<.011?'stamm':'';
    else if(g===G.FOREST)k=nah&&q<.25?'schilf':q<.1?'farn':q<.112?'minzp':q<.128?'mondp':q<.19?'stamm':'';
    else k=nah?(q<.13?'muschp':q<.2?'treibh':''):q<.02?'muschp':q<.03?'treibh':'';
    if(!k||k==='stamm'&&!leer(x,y,1)||gebaut(x,y))continue;z.o[i]=OID[k];}}
// Muscheln enthalten selten eine Perle
function perleSuchen(id){if(id==='muschp'&&Math.random()<.12){add('perle',1);SND.fx('quest');say('In einer Muschel steckt eine Perle!')}}

// ---------- Kleine Tiere: nur zum Ansehen, sie fliehen ----------
let KT=[],ktT=1,ktZ=null;
const ktFrei=(x,y)=>inZ(tx(x),tx(y))&&!nass(idx(tx(x),tx(y)))&&!objAt(tx(x),tx(y));
function kleintier(dt){if(ktZ!==Z){ktZ=Z;KT=[]}if((ktT-=dt)<=0){ktT=1.1;const m=night>.35;if(KT.length<7&&!S.fz&&REN.rn<.8)for(let n=0;n<14;n++){const a=Math.random()*TAU,d=100+Math.random()*90,x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d;if(!ktFrei(x,y))continue;const X=tx(x),Y=tx(y),g=Z.g[idx(X,Y)];
      let ufer=null;for(let b=-1;b<2;b++)for(let c=-1;c<2;c++)if(inZ(X+c,Y+b)&&Z.g[idx(X+c,Y+b)]===G.WATER)ufer=[c,b];
      if(g===G.SAND&&!m){KT.push({k:1,x,y,s:1,p:Math.random()*9,w:0,vx:0});break}
      if(ufer&&(g===G.GRASS||g===G.FOREST)){KT.push({k:0,x,y,s:ufer[0]<0?-1:1,p:Math.random()*9,u:ufer});break}
      if(g===G.FOREST&&!m){let b=null;for(let q=-3;q<4;q++)for(let c=-3;c<4;c++){const o=objAt(X+c,Y+q);if(o&&['oak','pine'].includes(o.id))b=[(X+c)*T+8,(Y+q)*T+13]}if(b){KT.push({k:2,x,y,s:1,p:Math.random()*9,b});break}}}
    const f=KT.find(e=>e.k===0&&!e.f&&hyp(e.x-P.x,e.y-P.y)<170);if(f&&Math.random()<(night>.35?.5:.16))SND.quak(1-hyp(f.x-P.x,f.y-P.y)/190)}
  for(let k=KT.length-1;k>=0;k--){const e=KT[k],d=hyp(e.x-P.x,e.y-P.y);if(d>270||e.weg){KT.splice(k,1);continue}const nah=d<(P.leis?20:44)||E.some(m=>!m.m.prey&&Math.abs(m.x-e.x)<30&&Math.abs(m.y-e.y)<30);
    if(e.k===0){if(!e.f&&nah){e.f=.001;e.x0=e.x;e.y0=e.y}if(e.f){e.f+=dt*2.2;e.x=e.x0+e.u[0]*18*e.f;e.y=e.y0+e.u[1]*18*e.f;if(e.f>=1){e.weg=1;for(let q=0;q<8;q++)part(e.x,e.y,'#bfe4ef',28);SND.noise(.12,900,{v:.05,to:400})}}}
    else if(e.k===1){if(nah)e.vx=(e.x<P.x?-1:1)*62;else if((e.w-=dt)<=0){e.w=.6+Math.random()*2;e.vx=Math.random()<.5?0:(Math.random()<.5?-1:1)*16}const x=e.x+e.vx*dt;if(ktFrei(x,e.y))e.x=x;else{e.vx*=-1;if(nah)e.weg=d>90?1:0}e.an=(e.an||0)+Math.abs(e.vx)*dt}
    else{if(nah&&!e.f)e.f=1;if(e.f){const dx=e.b[0]-e.x,dy=e.b[1]-e.y,l=hyp(dx,dy);if(l>3&&!e.h){e.x+=dx/l*78*dt;e.y+=dy/l*78*dt;e.s=dx<0?-1:1;e.an=(e.an||0)+dt*14}else{e.h=(e.h||0)+dt*46;if(e.h>26)e.weg=1}}}}}
function malKleintier(X,ox,oy,dt){if(Z.lvl)return;if(!paused)kleintier(dt);for(const e of KT){const x=Math.round(e.x-ox),y=Math.round(e.y-oy),B=SP.klein;if(!B)return;let s,h=0;
    if(e.k===0){s=B[e.f?1:0];h=e.f?Math.sin(e.f*Math.PI)*11:0}else if(e.k===1)s=B[2+(Math.floor((e.an||0)/3)%2)];else{s=B[e.h?6:e.f?4+(Math.floor(e.an||0)%2):Math.sin(REN.t*1.4+e.p)>.7?7:4];h=e.h||0}
    if(!e.h){X.fillStyle='rgba(10,12,20,.28)';X.fillRect(x-4,y,8,1)}X.save();X.translate(x,y-Math.round(h));X.scale(e.s||1,1);X.drawImage(s,-(s.width>>1),1-s.height);X.restore()}}
SND.quak=function(v=1){v=Math.max(.15,v);for(let k=0;k<2;k++){this.tone(210,.13,{v:.05*v,t:'square',to:165,w:k*.19});this.tone(430,.1,{v:.022*v,t:'sawtooth',to:300,w:k*.19})}};

// ---------- Bilder ----------
function naturBilder(){const gr=['#23421f','#36602b','#4f843a','#7cae52'];
  const blatt=(c,x,y,x2,y2,a,b)=>{line(c,x,y,x2,y2,a,2);line(c,x,y,x2,y2,b)};
  SP.kamp=[0,1,2].map(k=>{const c=cv(20,20),r=RNG(k+71);for(let i=0;i<9;i++){const x=10+(r()-.5)*4;line(c,x,18,x+(r()-.5)*12,11+r()*4,gr[1+(i%3)])}for(const[x,y]of[[5,8],[10,5],[15,9],[8,12],[13,13]].slice(0,4+k%2)){line(c,10,18,x,y,gr[2]);R(c,x-1,y-2,3,1,'#f4f2e6');R(c,x-2,y-1,5,2,'#fffdf4');R(c,x-1,y+1,3,1,'#cfd2c6');R(c,x,y-1,1,2,'#ffc93c');R(c,x+1,y,1,1,'#d9962a')}return withShadow(outline(c,'#1a2a18'),6,2)});
  SP.minzp=[0,1].map(k=>{const c=cv(20,20);for(const[x,h]of[[5,7],[10,11],[15,8]]){line(c,10,18,x,18-h,'#2f6a45');for(let j=0;j<h;j+=3){const X=x+(10-x)*(j/h)*.8|0,Y=18-h+j;R(c,X-3,Y,3,2,'#3f9a62');R(c,X+1,Y,3,2,'#58b878');R(c,X-3,Y,2,1,'#8fe0a0')}R(c,x-1,16-h,2,2,k?'#d5b4f0':'#c79ae8')}return withShadow(outline(c,'#12281c'),6,2)});
  SP.mondp=[0,1].map(k=>{const c=cv(20,24);line(c,10,22,10,9,'#35604a',2);blatt(c,10,19,4,15,'#264a3c','#4b8a68');blatt(c,10,17,16,13,'#264a3c','#4b8a68');for(const[a,b]of[[0,-4],[4,-1],[3,3],[-3,3],[-4,-1]]){R(c,9+a,7+b,3,3,'#86a8f5');R(c,9+a,7+b,2,1,'#dbe6ff')}R(c,8,6,5,4,'#b9ceff');R(c,9,7,3,2,'#fff6c8');if(k){R(c,3,11,3,3,'#86a8f5');R(c,4,11,1,1,'#fff')}return withShadow(outline(c,'#18233f'),5,2)});
  SP.farn=[0,1,2].map(k=>{const c=cv(26,20),L=[[2,9],[6,3],[13,1+k%2],[20,3],[24,9]];for(const[x,y]of L){for(let t=0;t<=1;t+=.12){const X=13+(x-13)*t,Y=18+(y-18)*(t*(1.55-t*.55)),w=(1-t)*3+1;R(c,X-w,Y+1,w*2,1,gr[1]);R(c,X-w,Y,w*2,1,t>.45?gr[3]:gr[2])}}return withShadow(outline(c,'#13241a'),8,2)});
  SP.schilf=[0,1,2].map(k=>{const c=cv(22,30),r=RNG(k+83);for(let i=0;i<11;i++){const x=4+r()*14,h=12+r()*11;line(c,x,28,x+(r()-.5)*6,28-h,['#3f6a35','#5f8f45','#8db45c'][i%3])}for(const[x,h]of[[7,22],[12,25],[16,19]].slice(k===1?1:0)){line(c,x,28,x,28-h,'#7a8f4a');R(c,x-1,28-h,3,7,'#7a4a2a');R(c,x-1,28-h,1,6,'#a86f42');R(c,x,26-h,1,2,'#d9c58a')}return withShadow(outline(c,'#17261a'),7,2)});
  SP.stamm=[0,1].map(k=>{const c=cv(34,20);R(c,4,7,25,8,'#5b4030');R(c,4,7,25,2,'#8a6644');R(c,4,13,25,2,'#3f2b20');for(const x of[9,16,23])R(c,x,9+(x%3),4,1,'#3f2b20');for(const[x,w]of k?[[6,6],[17,9]]:[[11,8],[23,4]]){R(c,x,6,w,2,'#5c8a3c');R(c,x,6,w-2,1,'#8cb852');R(c,x+1,8,w-3,1,'#3f6a2f')}blobs(c,[[29,11,3,4.4]],['#a87c50','#d9b483'],3,.1);R(c,28,10,2,3,'#8a5f3b');line(c,12,7,9,2,'#5b4030',2);R(c,20,4,4,2,'#d8a24a');R(c,21,3,2,1,'#f3cf7a');R(c,21,6,1,1,'#efe0c0');return withShadow(outline(c),14,3)});
  SP.muschp=[0,1,2].map(k=>{const c=cv(18,14),f=[['#f0c6b8','#d9907e','#fff0e8'],['#e8dcc4','#b89a78','#fffaf0'],['#c9b8e0','#8f78b0','#f0e8ff']],m=(x,y,q)=>{const[a,b,h]=f[q%3];R(c,x+1,y,4,1,h);R(c,x,y+1,6,3,a);R(c,x+1,y+4,4,1,b);for(const d of[1,3,5])R(c,x+d,y+1,1,3,b);R(c,x+2,y+5,2,1,b)};m(2,5,k);m(10,3,k+1);if(k<2){R(c,9,10,3,1,'#e89a5a');R(c,10,9,1,3,'#e89a5a')}return outline(c,'#5a4632')});
  SP.treibh=[0,1].map(k=>{const c=cv(26,16);line(c,2,11,22,7+k,'#8f8272',3);line(c,2,10,22,6+k,'#c4b8a2');line(c,13,9,17,3,'#8f8272',2);line(c,8,10,5,5,'#a89b86');R(c,2,10,2,3,'#d9cdb4');R(c,16,11,5,1,'#4f7a4a');R(c,18,12,2,2,'#6b9a55');return withShadow(outline(c,'#40372c'),10,2)});
  // Frosch sitzt, springt · Krebs 2 · Eichhörnchen läuft 2, klettert, knabbert
  const k=(w,h,f)=>{const c=cv(w,h);f(c);return outline(c,'#1a1a1e')},ei=(b)=>k(18,14,c=>{blobs(c,[[4,6,2.6,4.4]],['#8a4420','#b8622e','#e08a48'],2,.4);R(c,6,7,7,4,'#a8552a');R(c,6,7,7,1,'#d07a42');R(c,12,4,4,4,'#a8552a');R(c,12,4,4,1,'#d07a42');R(c,12,2,1,2,'#8a4420');R(c,14,5,1,1,'#101014');R(c,8,10,4,1,'#f0dcc0');if(b){R(c,5,11,2,1,'#8a4420');R(c,13,10,2,2,'#8a4420')}else{R(c,7,11,2,1,'#8a4420');R(c,11,11,2,1,'#8a4420')}});
  SP.klein=[k(12,10,c=>{R(c,2,4,8,4,'#5a9a3c');R(c,3,4,6,1,'#8fcf5a');R(c,7,2,2,2,'#8fcf5a');R(c,8,2,1,1,'#101014');R(c,1,6,3,2,'#3f7a2c');R(c,8,7,2,1,'#3f7a2c');R(c,7,6,3,1,'#e4e8b0')}),k(16,9,c=>{R(c,5,3,8,3,'#5a9a3c');R(c,5,3,8,1,'#8fcf5a');line(c,5,5,1,7,'#3f7a2c');R(c,11,1,2,2,'#8fcf5a');R(c,12,1,1,1,'#101014');line(c,11,6,14,7,'#3f7a2c')}),
    ...[0,1].map(f=>k(16,11,c=>{R(c,4,4,8,4,'#d8583a');R(c,5,4,6,1,'#ff9468');R(c,5,2,1,2,'#d8583a');R(c,10,2,1,2,'#d8583a');R(c,5,1,1,1,'#101014');R(c,10,1,1,1,'#101014');R(c,1,2,2,3,'#d8583a');R(c,13,2,2,3,'#d8583a');for(const x of[3,6,10,12])R(c,x+(f?x<8?-1:1:0),8,1,2,'#a83a26')})),
    ei(0),ei(1),k(10,16,c=>{blobs(c,[[5,11,3,4]],['#8a4420','#b8622e','#e08a48'],2,.4);R(c,3,4,4,6,'#a8552a');R(c,3,1,4,4,'#b8622e');R(c,2,5,1,2,'#8a4420');R(c,7,5,1,2,'#8a4420')}),
    k(15,15,c=>{blobs(c,[[4,6,3,5]],['#8a4420','#b8622e','#e08a48'],2,.4);R(c,7,6,4,7,'#a8552a');R(c,9,7,2,5,'#f0dcc0');R(c,7,3,5,4,'#a8552a');R(c,7,3,5,1,'#d07a42');R(c,8,1,1,2,'#8a4420');R(c,10,4,1,1,'#101014');R(c,11,7,2,2,'#6b4a2c')})]}
function naturSymbole(mk){const glas=(c,a,b)=>{R(c,6,2,4,2,'#b98a5c');R(c,5,4,6,1,'#dfeaf0');R(c,4,5,8,9,a);R(c,5,6,2,6,b);R(c,10,6,1,7,'rgba(0,0,0,.25)')},teller=(c,f)=>{R(c,2,9,12,3,'#d8dde2');R(c,3,12,10,1,'#9aa3ad');f(c)},mus=(c,x,y,a,b,h)=>{R(c,x+2,y,6,1,h);R(c,x+1,y+1,8,2,a);R(c,x,y+3,10,3,a);R(c,x+2,y+6,6,1,b);R(c,x+4,y+7,2,1,b);for(const d of[2,5,8])R(c,x+d-(d<5?1:0),y+1,1,5,b)};
 mk('kamille',c=>{for(const[x,y]of[[4,5],[10,4],[8,9]]){line(c,8,14,x,y,'#4f843a');R(c,x-1,y-2,3,5,'#fffdf4');R(c,x-2,y-1,5,3,'#fffdf4');R(c,x,y,1,1,'#ffc93c');R(c,x,y-1,1,1,'#ffc93c')}});
 mk('minze',c=>{line(c,8,14,8,3,'#2f6a45');for(const y of[3,6,9]){blobs(c,[[5,y+1,2.8,1.8],[11,y+1,2.8,1.8]],['#2f7a4a','#4cae6c','#8fe0a0'],y,.2)}});
 mk('mondb',c=>{line(c,8,14,8,8,'#4b8a68',2);for(const[a,b]of[[0,-4],[4,-1],[3,3],[-3,3],[-4,-1]]){R(c,6+a,5+b,4,3,'#86a8f5');R(c,6+a,5+b,2,1,'#e4ecff')}R(c,6,5,4,3,'#c9d8ff');R(c,7,6,2,1,'#fff6c8')});
 mk('muschel',c=>mus(c,3,4,'#f0c6b8','#c9806e','#fff0e8'));mk('bmuschel',c=>teller(c,()=>{mus(c,3,2,'#e0a060','#a0602e','#ffd9a0')}));
 mk('perle',c=>{blobs(c,[[8,8,4.6,4.6]],['#a9a4c0','#d5d0e6','#f4f0fa'],1,0);R(c,6,5,2,2,'#fff');R(c,9,10,2,1,'#f0c8d8')});
 mk('salbe',c=>{R(c,3,6,10,7,'#e8dcc4');R(c,3,6,10,1,'#fffaf0');R(c,3,11,10,2,'#b89a78');R(c,2,3,12,3,'#4f843a');R(c,2,3,12,1,'#7cae52');R(c,7,7,2,4,'#c8452f');R(c,6,8,4,2,'#c8452f')});
 mk('msud',c=>{glas(c,'#5f86e8','#b9ceff');R(c,7,9,2,2,'#fff6c8')});
 mk('muscht',c=>{R(c,2,7,12,6,'#4a4f5c');R(c,2,7,12,1,'#8d95a5');R(c,3,6,10,2,'#e8b45a');R(c,4,4,4,3,'#f0c6b8');R(c,9,4,3,3,'#c9b8e0');R(c,7,6,2,1,'#58b878');R(c,1,8,1,2,'#8d95a5');R(c,14,8,1,2,'#8d95a5')});
 mk('kraeutp',c=>{R(c,1,8,10,4,'#33363f');R(c,1,8,10,1,'#6d7279');line(c,11,9,15,7,'#7d5535',2);R(c,3,6,6,3,'#ffe08a');R(c,4,6,2,2,'#ffb02e');R(c,7,6,2,2,'#b0472f');R(c,3,5,2,1,'#58b878');R(c,8,5,1,1,'#58b878')})}
