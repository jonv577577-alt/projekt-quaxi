// Restlicht – Darstellung
'use strict';
const REN={cv:null,x:null,lc:null,ch:new Map(),q:new Set(),cx:0,cy:0,map:null,t:0,
  init(el){this.cv=el;this.x=el.getContext('2d',{alpha:false});this.lc=cv(4,4);this.resize()},
  resize(){const W=innerWidth,H=innerHeight,d=Math.min(devicePixelRatio||1,3);const s=this.s=Math.max(1,Math.round(Math.min(W,H)*d/195));this.d=d;this.vw=Math.ceil(W*d/s)+2;this.vh=Math.ceil(H*d/s)+2;this.cv.width=this.lc.width=this.vw;this.cv.height=this.lc.height=this.vh;this.cv.style.width=this.vw*s/d+'px';this.cv.style.height=this.vh*s/d+'px';this.x.imageSmoothingEnabled=false},
  reset(){this.ch.clear();this.map=null;this.snap=1},
  dirty(i){const x=(i%Z.w)>>4,y=(i/Z.w|0)>>4;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const X=i%Z.w,Y=i/Z.w|0;if((X+a)>>4===x+a||(X+a)>>4===x)this.ch.delete(((X+a)>>4)+','+((Y+b)>>4))}this.map=null},
  chunk(x,y,must){const k=x+','+y;let c=this.ch.get(k);if(!c&&(must||this.bud>0)){this.bud--;c=chunkCanvas(Z,x,y);this.ch.set(k,c);if(this.ch.size>42)this.ch.delete(this.ch.keys().next().value)}return c},
  toWorld(px,py){const k=this.d/this.s;return[px*k+this.ox,py*k+this.oy]},
  draw(dt){this.t+=dt;const X=this.x,vw=this.vw,vh=this.vh;this.bud=1;
    if(!dead){const tx=P.x+(P.mov?IN.x*14:0),ty=P.y-6+(P.mov?IN.y*14:0);if(this.snap){this.cx=P.x;this.cy=P.y;this.snap=0}const k=1-Math.pow(.002,dt);this.cx+=(tx-this.cx)*k;this.cy+=(ty-this.cy)*k}
    let fx=this.cx-vw/2,fy=this.cy-vh/2;if(shake>0){fx+=(Math.random()-.5)*shake;fy+=(Math.random()-.5)*shake}
    const ox=Math.floor(fx),oy=Math.floor(fy);this.ox=fx;this.oy=fy;this.cv.style.transform=`translate(${-(fx-ox)*this.s/this.d}px,${-(fy-oy)*this.s/this.d}px)`;
    X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.fillStyle=Z.lvl?'#0b0c10':'#22506c';X.fillRect(0,0,vw,vh);
    const c0=Math.floor(ox/256),c1=Math.floor((ox+vw)/256),r0=Math.floor(oy/256),r1=Math.floor((oy+vh)/256);
    for(let y=r0;y<=r1;y++)for(let x=c0;x<=c1;x++){if(x<0||y<0||x*16>=Z.w||y*16>=Z.h)continue;const c=this.chunk(x,y,this.first);if(c)X.drawImage(c,x*256-ox,y*256-oy)}
    this.first=0;
    const bx=Math.round((this.cx)/256)-1,by=Math.round(this.cy/256)-1;for(let y=by;y<=by+1&&this.bud>0;y++)for(let x=bx;x<=bx+1;x++)if(x>=0&&y>=0&&x*16<Z.w&&y*16<Z.h)this.chunk(x,y);
    // Wasserglitzern
    const x0=Math.max(0,ox>>4),x1=Math.min(Z.w-1,(ox+vw)>>4),y0=Math.max(0,oy>>4),y1=Math.min(Z.h-1,(oy+vh)>>4);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(Z.g[y*Z.w+x]===G.WATER){const h=hash(x,y,3),p=(this.t*.35+h*9)%3;if(p<1){X.fillStyle=`rgba(190,225,235,${(.5-Math.abs(p-.5))*.7})`;X.fillRect(x*16-ox+(h*9|0)+Math.floor(p*3),y*16-oy+(h*131%13|0),4,1);X.fillRect(x*16-ox+(h*9|0)+2+Math.floor(p*3),y*16-oy+(h*131%13|0)+2,3,1)}}
    // flache Sachen
    const L=[];
    for(let y=y0;y<=Math.min(Z.h-1,y1+6);y++)for(let x=Math.max(0,x0-2);x<=Math.min(Z.w-1,x1+2);x++){const i=y*Z.w+x,o=O[Z.o[i]];if(!o)continue;if(y>y1+1&&!o.big&&o.id!=='bunker')continue;if(o.flat)this.obj(X,o,i,x,y,ox,oy);else L.push([y*16+(o.pk?8:o.wall?15:12),0,o,i,x,y])}
    for(const t of TEL){const a=clamp(1-t.l/t.max,0,1);X.fillStyle=t.l<0?'rgba(255,220,180,.5)':'rgba(224,60,40,.28)';if(t.k==='circ')this.disc(X,t.x-ox,t.y-oy,t.r,t.r*.8);else{X.save();X.translate(t.x-ox,t.y-oy);X.rotate(t.a);X.fillRect(0,-t.w/2,t.len,t.w);X.fillStyle='rgba(255,90,60,.4)';X.fillRect(0,-t.w/2,t.len*a,t.w);X.restore()}if(t.k==='circ'){X.fillStyle='rgba(255,90,60,.4)';this.disc(X,t.x-ox,t.y-oy,t.r*a,t.r*.8*a)}}
    for(const e of E)if(e.x>ox-30&&e.x<ox+vw+30&&e.y>oy-20&&e.y<oy+vh+50)L.push([e.y+3,1,e]);
    for(const d of DR)L.push([d.y,2,d]);if(!dead)L.push([P.y+3,3,P]);
    L.sort((a,b)=>a[0]-b[0]);
    for(const l of L){if(l[1]===0)this.obj(X,l[2],l[3],l[4],l[5],ox,oy);else if(l[1]===1)this.mob(X,l[2],ox,oy);else if(l[1]===2){const d=l[2],b=Math.abs(Math.sin(this.t*3+d.x))*3;X.fillStyle='rgba(10,12,20,.3)';X.fillRect(d.x-ox-4|0,d.y-oy+3|0,8,2);X.drawImage(IC[d.i],Math.round(d.x-ox-6),Math.round(d.y-oy-9-b),12,12)}else this.player(X,ox,oy)}
    for(const s of SH){const x=Math.round(s.x-ox),y=Math.round(s.y-oy);if(!s.me){X.fillStyle='#4f5a1a';X.fillRect(x-3,y-3,6,6);X.fillStyle='#d8f060';X.fillRect(x-2,y-2,4,4)}else{const v=hyp(s.vx,s.vy),n=s.ar?9:6;X.strokeStyle='#000';for(let k=0;k<n;k++){X.fillStyle=s.ar?(k<2?'#d5d8d4':k>6?'#c8452f':'#ad7f52'):(k<2?'#fff4c0':'#ffb545');X.fillRect(Math.round(x-s.vx/v*k),Math.round(y-s.vy/v*k),s.ar?1:2,s.ar?1:2)}}}
    for(const p of FX){X.fillStyle=p.c;X.fillRect(p.x-ox|0,p.y-oy|0,p.z,p.z)}
    // Lichtstimmung
    this.light(ox,oy,x0,x1,y0,y1);
    if(build&&!S.in){const g=ghost();if(g){const x=g.x*16-ox,y=g.y*16-oy;X.fillStyle=g.ok?'rgba(150,240,150,.35)':'rgba(240,90,70,.4)';X.fillRect(x,y,16,16);if(build.id!=='x'&&build.id!=='floor'){X.globalAlpha=.75;const s=SP[build.id][0];X.drawImage(s,x+8-(s.width>>1),y+16-s.height+(O[OID[build.id]].wall?0:2));X.globalAlpha=1}X.strokeStyle=g.ok?'#b8ffb0':'#ff8a70';X.lineWidth=1;X.strokeRect(x+.5,y+.5,15,15);this.g=g}}
    // Zahlen
    X.font='11px "Jersey 15",sans-serif';X.textAlign='center';for(const t of TX){const a=clamp(t.l*2,0,1);X.globalAlpha=a;const x=Math.round(t.x-ox),y=Math.round(t.y-oy);X.fillStyle='#15141a';for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])X.fillText(t.t,x+a,y+b);X.fillStyle=t.c;X.fillText(t.t,x,y)}X.globalAlpha=1;
    const lo=P.hp<30&&!dead?.18+.1*Math.sin(this.t*5):0,v=Math.max(flash*.6,lo);if(v>0){X.fillStyle=`rgba(170,24,20,${v})`;const b=9;X.fillRect(0,0,vw,b);X.fillRect(0,vh-b,vw,b);X.fillRect(0,b,b,vh-2*b);X.fillRect(vw-b,b,b,vh-2*b);X.globalAlpha=.4;X.fillRect(b,b,vw-2*b,5);X.fillRect(b,vh-b-5,vw-2*b,5);X.globalAlpha=1}
    this.arrow(X,ox,oy)},
  disc(X,x,y,rx,ry){for(let j=-ry|0;j<=ry;j+=1){const w=rx*Math.sqrt(Math.max(0,1-(j/ry)**2))|0;X.fillRect(x-w|0,y+j|0,w*2,1)}},
  obj(X,o,i,x,y,ox,oy){const v=SP[o.id];if(!v)return;const n=v.length>1?Math.floor(hash(x,y,5)*v.length):0,s=v[n];let px=x*16+8-(s.width>>1)-ox,py=y*16+16-s.height-oy+(o.wall||o.id==='dooro'?0:o.big||o.id==='bunker'?4:2);if(px>this.vw||py>this.vh||px+s.width<0||py+s.height<0)return;
    if(!o.wall&&!o.st&&!o.box&&!o.use){px+=(hash(x,y,7)*5|0)-2}
    const w=WOB[i];if(w)px+=Math.round(Math.sin(w*60)*1.6);
    let a=1;if(o.big&&o.id!=='mast'&&P.y<y*16+10&&P.y>y*16-38&&Math.abs(P.x-x*16-8)<20)a=.45;X.globalAlpha=a;
    if(o.id==='oak'||o.id==='pine'||o.id==='bush'){const sw=Math.sin(this.t*1.3+x*.7+y*.3);const cut=o.id==='bush'?14:s.height-14;X.drawImage(s,0,cut,s.width,s.height-cut,px,py+cut,s.width,s.height-cut);const off=sw>.75?1:sw<-.75?-1:0;X.drawImage(s,0,0,s.width,cut,px+off,py,s.width,cut)}else X.drawImage(w&&w>.17?v.w[n]:s,px,py);
    X.globalAlpha=1;
    if(o.id==='fire'||o.id==='torch'){const fx=x*16+8-ox,fy=y*16+(o.id==='fire'?9:-1)-oy,k=o.id==='fire'?1:.55;for(let q=0;q<5;q++){const h=(3+Math.sin(this.t*9+q*2.1+x)*3+5-Math.abs(q-2)*2)*k;X.fillStyle='#e2562a';X.fillRect(fx-5*k+q*2*k|0,fy-h|0,Math.ceil(2*k),h|0);X.fillStyle='#ffb545';X.fillRect(fx-5*k+q*2*k|0,fy-h*.65|0,Math.ceil(2*k),h*.65|0)}X.fillStyle='#fff0b0';X.fillRect(fx-1,fy-3*k|0,2,3*k|0);if(Math.random()<.05)FX.push({x:x*16+8,y:y*16,vx:Math.random()*8-4,vy:-26,c:'#ffb545',l:.8,z:1})}
    if(o.box&&o.box!=='own'&&o.box!=='grave'&&!Z.bt[i]){const b=Math.sin(this.t*3+x)*1.5;X.fillStyle='#1b1a1f';X.fillRect(x*16+6-ox,py-7+b|0,5,6);X.fillStyle='#ffcf5a';X.fillRect(x*16+7-ox,py-6+b|0,3,2);X.fillRect(x*16+8-ox,py-4+b|0,1,2)}
    if(o.st&&Z.hp[i]!=null){const q=Z.hp[i]/o.hp;X.fillStyle='#1b1a1f';X.fillRect(x*16+1-ox,py-3,14,3);X.fillStyle=q>.5?'#9fd06a':'#e2562a';X.fillRect(x*16+2-ox,py-2,12*q|0,1)}
    else if(o.dr&&!o.pk&&Z.hp[i]!=null){const q=Z.hp[i]/o.hp;X.fillStyle='#1b1a1f';X.fillRect(x*16+1-ox,y*16+18-oy,14,3);X.fillStyle='#e8dcc0';X.fillRect(x*16+2-ox,y*16+19-oy,12*q|0,1)}},
  mob(X,e,ox,oy){const st=CH[e.k][e.dir],f=e.mv?Math.floor(e.an)%4:0,s=(e.fl>0?CH[e.k].w[e.dir]:st)[f];let x=Math.round(e.x-ox-s.width/2),y=Math.round(e.y-oy-s.height+(e.k==='boss'?6:e.k==='hase'?3:5));X.fillStyle='rgba(10,12,20,.35)';this.disc(X,e.x-ox,e.y-oy+3,e.m.r+2,3);
    if(e.wu>0){x+=Math.round(Math.random()*2-1);if(e.k!=='boss')y-=1}X.drawImage(s,x,y);if(e.wu>0&&e.k!=='boss'){X.fillStyle='#1b1a1f';X.fillRect(e.x-ox-2|0,y-8,5,8);X.fillStyle='#ff6a4a';X.fillRect(e.x-ox-1|0,y-7,3,4);X.fillRect(e.x-ox-1|0,y-2,3,1)}
    if(e.stun>0)for(let k=0;k<3;k++){X.fillStyle='#ffcf5a';X.fillRect(e.x-ox+Math.cos(this.t*6+k*2.1)*12|0,y+Math.sin(this.t*6+k*2.1)*3|0,2,2)}
    if(e.hp<e.max&&e.k!=='boss'&&e.k!=='hase'){X.fillStyle='#1b1a1f';X.fillRect(e.x-ox-8|0,y-3,16,3);X.fillStyle='#d8483a';X.fillRect(e.x-ox-7|0,y-2,14*e.hp/e.max|0,1)}},
  player(X,ox,oy){const a=P.arm?I[P.arm].look:0,k='p'+a,f=P.mov?Math.floor(P.an)%4:0,x=Math.round(P.x-ox),y=Math.round(P.y-oy);X.fillStyle='rgba(10,12,20,.38)';this.disc(X,x,y+3,7,3);if(P.inv0>.1&&Math.floor(this.t*18)%2&&!P.fl)X.globalAlpha=.45;
    const s=(P.fl>0?CH[k].w[P.dir]:CH[k][P.dir])[f];
    if(P.roll>0){X.save();X.translate(x,y-7);X.rotate((1-P.roll/.3)*TAU*(P.rx<0?-1:1));X.drawImage(s,-11,-14);X.restore();X.globalAlpha=1;return}
    const w=weapon(),id=P.sw>0?(P.shot?w.id:P.held):(P.inv[P.sel]&&IC[P.inv[P.sel].i]&&['wep','tool','gun'].includes(I[P.inv[P.sel].i].k)?P.inv[P.sel].i:w.id);
    const back=P.dir===1,h=()=>{if(!id)return;const gun=I[id].k==='gun';let an,r=8;const base=P.ang||0;if(P.sw>0&&!gun){const q=1-P.sw/(P.sw0||.2),d=I[id];if(d.stab){an=base;r=5+Math.sin(q*Math.PI)*13}else{an=base-1.25+q*2.5;r=10}
        X.fillStyle='rgba(255,244,224,.55)';if(!d.stab)for(let k=0;k<7;k++){const b=base-1.25+Math.max(0,q-.06*k)*2.5;X.fillRect(x+Math.cos(b)*19|0,y-6+Math.sin(b)*17|0,2,2)}}
      else if(gun&&P.shot&&P.sw>0){an=base;r=7}else{an=P.dir===3?Math.PI-.5:P.dir===1?-.9:.35;r=7}
      X.save();X.translate(Math.round(x+Math.cos(an)*r),Math.round(y-5+Math.sin(an)*r*.8));if(gun){if(Math.cos(an)<0){X.scale(-1,1);X.rotate(-(an-Math.PI))}else X.rotate(an)}else X.rotate(an+Math.PI/4);X.drawImage(IC[id],-7,-8,14,14);X.restore()};
    if(back)h();X.drawImage(s,x-11,y-21);if(!back)h();X.globalAlpha=1},
  light(ox,oy,x0,x1,y0,y1){const d=Z.lvl?1:night;let am;if(Z.lvl)am=[62,66,88];else{const f=frac(),dusk=clamp(1-Math.abs(f-.745)/.055,0,1),dawn=clamp(1-Math.abs(f-.26)/.05,0,1),w=Math.max(dusk,dawn*.8);am=[lerp(255,46,d),lerp(255,54,d),lerp(255,98,d)];am=[lerp(am[0],250,w*.35),lerp(am[1],170,w*.35),lerp(am[2],130,w*.35)];if(d<=0&&w<=0)return}
    const l=this.lc.x;l.globalCompositeOperation='source-over';l.globalAlpha=1;l.fillStyle=`rgb(${am.map(v=>v|0)})`;l.fillRect(0,0,this.vw,this.vh);l.globalCompositeOperation='lighter';l.imageSmoothingEnabled=false;
    const put=(x,y,r,c,a=1)=>{if(x+r<ox||y+r<oy||x-r>ox+this.vw||y-r>oy+this.vh)return;l.globalAlpha=clamp(a,0,1);l.drawImage(glow(c),x-r-ox|0,y-r-oy|0,r*2|0,r*2|0)};
    for(const i of Z.live){const o=O[Z.o[i]];if(!o||!o.lt)continue;const X=(i%Z.w)*16+8,Y=(i/Z.w|0)*16+4,h=hash(i,1);let a=.95+Math.sin(this.t*11+h*9)*.05,r=o.lt[0];if(o.flick&&hash(Math.floor(this.t*9),i)>.93)a=.35;if(o.pulse)a=.6+Math.sin(this.t*3+h*6)*.35;if(o.id==='fire'||o.id==='torch')r+=Math.sin(this.t*8+h*5)*2;put(X,Y,r,o.lt[1],a*Math.max(.25,d))}
    if(!dead){put(P.x,P.y-6,Z.lvl?74:46,'#c9b48a',d*.75);if(P.held==='glut'||(P.inv[P.sel]&&P.inv[P.sel].i==='glut'))put(P.x,P.y-6,60,'#ff8a3a',.8*d)}
    for(const e of E)if(e.k==='boss')put(e.x,e.y-20,50,'#ff4a3a',.5);else if(e.k!=='hase')put(e.x,e.y-16,9,e.k==='renner'?'#ff7a4a':'#d8e07a',.55*d);for(const s of SH)put(s.x,s.y,18,s.me?'#ffd98a':'#c5dd55',.7);for(const s of DR)put(s.x,s.y,14,'#c9b48a',.4*d);
    const X=this.x;X.globalCompositeOperation='multiply';X.drawImage(this.lc,0,0);X.globalCompositeOperation='source-over';
    if(!Z.lvl&&d>.4)for(let k=0;k<14;k++){const a=hash(k,3)*9999,b=hash(k,4)*9999,x=((a+Math.sin(this.t*.6+k)*14-ox)%this.vw+this.vw)%this.vw,y=((b+Math.cos(this.t*.5+k*2)*10-oy)%this.vh+this.vh)%this.vh,q=Math.sin(this.t*2+k*1.7);const t=objAt(x+ox>>4,y+oy>>4);if(q>0&&inZ(x+ox>>4,y+oy>>4)&&Z.g[idx(x+ox>>4,y+oy>>4)]<2){X.fillStyle=`rgba(214,240,120,${q*.8*d})`;X.fillRect(x|0,y|0,1,1)}}},
  goal(){if(Z.lvl)return null;const g=(S.graves||[]).find(g=>!g[0]);if(g)return{x:(g[1]%Z.w)*16+8,y:(g[1]/Z.w|0)*16+8,c:'#ffd98a',i:'ruck'};const k=curQ()[3],p=k&&Z.poi.find(p=>p.k===k);if(p)return{x:p.x*16+8,y:p.y*16,c:'#ff9a42'};if(P.bed!=null&&isNight())return{x:(P.bed%Z.w)*16+8,y:(P.bed/Z.w|0)*16+8,c:'#7fc4e8'};return null},
  arrow(X,ox,oy){const g=this.goal();if(!g||dead)return;const dx=g.x-P.x,dy=g.y-P.y,d=hyp(dx,dy);if(d<90)return;const a=Math.atan2(dy,dx),r=34+Math.sin(this.t*4)*2,x=P.x-ox+Math.cos(a)*r,y=P.y-8-oy+Math.sin(a)*r;for(let p=0;p<2;p++)for(let k=0;k<7;k++){const w=7-k;X.fillStyle=p?g.c:'#1b1a1f';for(let j=-w;j<=w;j++){const q=.55,X0=x+Math.cos(a)*k-Math.sin(a)*j*q,Y0=y+Math.sin(a)*k+Math.cos(a)*j*q;if(p)X.fillRect(X0|0,Y0|0,1,1);else X.fillRect((X0|0)-1,(Y0|0)-1,3,3)}}},
  // Karte mit erkundeten Gebieten
  see(){if(Z.lvl)return;const s=S.seen=S.seen||{},x=tx(P.x)>>3,y=tx(P.y)>>3;let n=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const k=(y+b)*20+x+a;if(x+a>=0&&x+a<20&&!s[k]){s[k]=1;n=1}}if(n)this.map=null},
  mapCanvas(){if(this.map)return this.map;const c=cv(Z.w,Z.h),im=c.x.createImageData(Z.w,Z.h),s=S.seen||{};for(let y=0;y<Z.h;y++)for(let x=0;x<Z.w;x++){const i=y*Z.w+x,k=(y>>3)*20+(x>>3);let q=GR[Z.g[i]][2],o=O[Z.o[i]];if(o){if(o.wall)q=[196,184,170];else if(o.id==='oak'||o.id==='pine')q=[43,76,46];else if(o.st)q=[240,190,90];else if(o.tl==='pick')q=[130,134,140]}const v=Z.lvl||s[k]?1:0;if(!v)q=[(x+y)%4===0?52:44,(x+y)%4===0?48:41,46];s4(im.data,i*4,q[0],q[1],q[2],255)}c.x.putImageData(im,0,0);return this.map=c}
};
