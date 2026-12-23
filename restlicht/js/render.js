// Restlicht – Darstellung
'use strict';
// Laufbild aus der Schrittzahl, egal wie viele Bilder eine Figur hat
const bild=(set,an)=>{const n=set[0].length;return Math.floor(an*n/4)%n};
const REN={cv:null,x:null,lc:null,ch:new Map(),q:new Set(),cx:0,cy:0,map:null,t:0,lit:new Map(),rn:0,bolt:0,lift:0,ua:1,dr:[],
  init(el){this.cv=el;this.x=el.getContext('2d',{alpha:false});this.lc=cv(4,4);this.sc=cv(4,4);this.fc=cv(256,256);this.resize()},
  resize(){const W=innerWidth,H=innerHeight,d=Math.min(devicePixelRatio||1,3);const s=this.s=Math.max(1,Math.round(Math.min(W,H)*d/195));this.d=d;this.vw=Math.ceil(W*d/s)+2;this.vh=Math.ceil(H*d/s)+2;this.cv.width=this.lc.width=this.sc.width=this.vw;this.cv.height=this.lc.height=this.sc.height=this.vh;this.vig=null;this.cv.style.width=this.vw*s/d+'px';this.cv.style.height=this.vh*s/d+'px';this.x.imageSmoothingEnabled=false},
  reset(){this.ch.clear();this.job=null;this.lit.clear();this.map=null;this.snap=1},
  dirty(i){const x=(i%Z.w)>>4,y=(i/Z.w|0)>>4;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const X=i%Z.w,Y=i/Z.w|0;if((X+a)>>4===x+a||(X+a)>>4===x){const k=((X+a)>>4)+','+((Y+b)>>4),c=this.ch.get(k);if(c)c.old=1;if(this.job&&this.job.k===k)this.job=null}}this.map=null},
  chunk(x,y,must){const k=x+','+y,c=this.ch.get(k);if(c||!must)return c;const n=chunkCanvas(Z,x,y);this.keep(k,n);return n},
  keep(k,c){this.ch.delete(k);this.ch.set(k,c);if(this.ch.size>30)this.ch.delete(this.ch.keys().next().value)},
  // Rechnet fehlende Kartenstücke im Voraus, je Bild nur wenige Millisekunden
  work(c0,c1,r0,r1,ox,oy){const ok=(x,y)=>x>=0&&y>=0&&x*16<Z.w&&y*16<Z.h;let miss=0;const need=(x,y)=>{if(!ok(x,y))return 0;const c=this.ch.get(x+','+y);return!c?2:c.old?1:0};
    for(let y=r0;y<=r1;y++)for(let x=c0;x<=c1;x++)if(need(x,y)===2)miss=1;const end=performance.now()+(miss?11-this.spar*2:3.5-this.spar*.8);
    if(this.job&&this.job.z!==Z)this.job=null;
    while(performance.now()<end){if(!this.job){let b=null,bd=1e9;const X0=Math.floor((ox-130)/256),X1=Math.floor((ox+this.vw+130)/256),Y0=Math.floor((oy-130)/256),Y1=Math.floor((oy+this.vh+130)/256);for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){const n=need(x,y);if(!n)continue;const vis=x>=c0&&x<=c1&&y>=r0&&y<=r1,d=hyp(x*256+128-this.cx,y*256+128-this.cy)-(vis?999:0);if(d<bd){bd=d;b=[x,y]}}if(!b)return;const o=this.ch.get(b+'');if(o)o.old=0;this.job={k:b+'',z:Z,g:chunkGen(Z,b[0],b[1])}}
      const r=this.job.g.next();if(r.done){this.keep(this.job.k,r.value);this.job=null}}},
  toWorld(px,py){const k=this.d/this.s;return[px*k+this.ox,py*k+this.oy]},
  // Sparstufe: 0 volle Pracht, 1 und 2 zeichnen Schatten seltener und Gras dünner. Greift nur, wenn das Gerät wirklich nicht nachkommt.
  spar:0,sm:{d:.016,c:3,t:0,ok:0,auf:0},
  tempo(dt,ms){const m=this.sm;if(dt>.25||paused)return;m.d+=(dt-m.d)*.04;m.c+=(ms-m.c)*.04;const eng=(m.d>.0205&&m.c>7)||m.c>13;if(eng){m.ok=0;if((m.t+=dt)>1.5&&this.spar<2){this.spar++;m.t=0;m.auf=this.t}}else{m.t=0;if(this.spar&&m.d<.0175&&m.c<4){if((m.ok+=dt)>40){this.spar--;m.ok=0}}else m.ok=0}},
  draw(dt){const t0=performance.now();this.bildN=(this.bildN||0)+1;this.t+=dt;const X=this.x,vw=this.vw,vh=this.vh;
    if(!dead){const eb=endNah(),tx=P.x+(P.mov?IN.x*14:0)+(eb?clamp((eb.x-P.x)*.4,-vw*.17,vw*.17):0),ty=P.y-6+(P.mov?IN.y*14:0)+(eb?clamp((eb.y-34-P.y)*.45,-vh*(vw>vh?.14:.19),vh*.12):0);if(this.snap){this.cx=P.x;this.cy=P.y;this.snap=0}const k=1-Math.pow(.002,dt);this.cx+=(tx-this.cx)*k;this.cy+=(ty-this.cy)*k}
    let fx=this.cx-vw/2,fy=this.cy-vh/2;if(shake>0){fx+=(Math.random()-.5)*shake;fy+=(Math.random()-.5)*shake}
    const ox=Math.floor(fx),oy=Math.floor(fy);this.ox=fx;this.oy=fy;this.lift*=Math.pow(.004,dt);if(Math.abs(this.lift)<.5)this.lift=0;const me=S.in?0:S.fz||0,CZ=Z,o1=oy-Math.round(this.lift);this.cv.style.transform=`translate(${-(fx-ox)*this.s/this.d}px,${-(fy-oy)*this.s/this.d}px)`;
    X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.fillStyle=Z.lvl?'#0b0c10':'#22506c';X.fillRect(0,0,vw,vh);
    // Unter dem Spieler liegende Ebenen rücken je Etage 20 Punkte nach unten
    const below=(oy0,cz)=>{const oy=oy0;
    const c0=Math.floor(ox/256),c1=Math.floor((ox+vw)/256),r0=Math.floor(oy/256),r1=Math.floor((oy+vh)/256);
    for(let y=r0;y<=r1;y++)for(let x=c0;x<=c1;x++){if(x<0||y<0||x*16>=Z.w||y*16>=Z.h)continue;const c=this.chunk(x,y,this.first);if(c)X.drawImage(c,x*256-ox,y*256-oy)}
    if(!Z.lvl){const ph=this.t*.7%4,f=ph|0;for(let y=r0;y<=r1;y++)for(let x=c0;x<=c1;x++){const c=this.ch.get(x+','+y);if(!c||!c.foam.length)continue;X.globalAlpha=1-(ph-f)*.8;X.drawImage(c.foam[f],x*256-ox,y*256-oy);X.globalAlpha=(ph-f)*.8;X.drawImage(c.foam[(f+1)%4],x*256-ox,y*256-oy)}X.globalAlpha=1}
    this.first=0;
    this.work(c0,c1,r0,r1,ox,oy);
    // Wasserglitzern
    const x0=Math.max(0,ox>>4),x1=Math.min(Z.w-1,(ox+vw)>>4),y0=Math.max(0,oy>>4),y1=Math.min(Z.h-1,(oy+vh)>>4);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(Z.g[y*Z.w+x]===G.WATER){const h=hash(x,y,3),p=(this.t*.35+h*9)%3;if(p<1){X.fillStyle=`rgba(190,225,235,${(.5-Math.abs(p-.5))*.7})`;X.fillRect(x*16-ox+(h*9|0)+Math.floor(p*3),y*16-oy+(h*131%13|0),4,1);X.fillRect(x*16-ox+(h*9|0)+2+Math.floor(p*3),y*16-oy+(h*131%13|0)+2,3,1)}}
    if(!Z.lvl)spiegel(X,ox,oy,x0,x1,y0,y1);const L=[];malHund(L);if(!Z.lvl&&Z===S.over||S.fz)malLeute(L);if(!Z.lvl&&Z===S.over){malFloss(X,L,ox,oy);malGut(X,ox,oy);if(!S.wo)malAuto(L)}if(!Z.lvl)this.grass(X,L,ox,oy,x0,x1,y0,y1);
    // flache Sachen
    for(let y=y0;y<=Math.min(Z.h-1,y1+6);y++)for(let x=Math.max(0,x0-2);x<=Math.min(Z.w-1,x1+2);x++){const i=y*Z.w+x,o=O[Z.o[i]];if(!o)continue;if(y>y1+1&&!o.big&&o.id!=='bunker')continue;if(o.flat)this.obj(X,o,i,x,y,ox,oy);else L.push([y*16+(o.pk?8:o.wall?15:12),0,o,i,x,y])}
    this.tels(X,ox,oy);
    this.ent(L,ox,oy,0,me);
    if(!S.in&&S.ups)if(me===0)for(let f=1;f<=S.ups.length;f++)this.level(L,f,me,ox,oy,vw,vh);
    if(me===0){for(const f of FALL)L.push([f.y,4,f]);if(!dead)L.push([P.y+3,3,P])}if(!S.in){dachMal(L,ox,oy,me);ruinenMal(L,ox,oy,me)}
    this.shadows(X,L,ox,oy);for(const d of DEAD)if((d.z||0)===0)this.corpse(X,d,ox,oy);
    this.paint(X,L,ox,oy);return[x0,x1,y0,y1]};
    if(!S.in)Z=S.over;const gy=o1-20*me;let v4;try{v4=below(gy)}finally{Z=CZ}const[x0,x1,y0,y1]=v4;
    // Jede Etage bis zur eigenen ist ein eigener Durchgang: erst Boden, dann alles, was darauf steht
    for(let f=1;f<=me;f++){const q=o1-20*(me-f);X.fillStyle=f===me?'rgba(10,14,34,.42)':'rgba(10,14,34,.2)';X.fillRect(0,0,vw,vh);const L=[];this.level(L,f,me,ox,o1,vw,vh);this.ent(L,ox,q,f,me);for(const d of DEAD)if(d.z===f)L.push([-1e5,8,d]);if(f===me){if(me<S.ups.length)this.level(L,me+1,me,ox,o1,vw,vh);if(!dead)L.push([P.y+3.4,3,P])}this.paint(X,L,ox,q)}
    malKampfOben(X,ox,oy,this.t);for(const s of SH){const k=s.dz?20*s.dz*(1-s.l/s.l0):s.z!=null&&s.z<me?20*(me-s.z):0,x=Math.round(s.x-ox),y=Math.round(s.y-oy+k);if(s.b){X.fillStyle='#fff4c0';X.fillRect(x-1,y-1,3,3);X.fillStyle='#ff9a42';X.fillRect(x-Math.sign(s.vx)*3-1,y-Math.sign(s.vy)*2-1,2,2)}else if(!s.me){X.fillStyle='#4f5a1a';X.fillRect(x-3,y-3,6,6);X.fillStyle='#d8f060';X.fillRect(x-2,y-2,4,4)}else{const v=hyp(s.vx,s.vy),n=s.ar?9:6;for(let k=0;k<n;k++){X.fillStyle=s.ar?(k<2?'#d5d8d4':k>6?'#c8452f':'#ad7f52'):(k<2?'#fff4c0':'#ffb545');X.fillRect(Math.round(x-s.vx/v*k),Math.round(y-s.vy/v*k),s.ar?1:2,s.ar?1:2)}}}
    for(const p of FX){X.fillStyle=p.c;X.fillRect(p.x-ox|0,p.y-oy|0,p.z,p.z)}
    this.air(X,ox,oy);weltLuft(X,ox,oy,dt);
    // Lichtstimmung
    this.light(ox,oy);weltHimmel(X,ox,oy,dt);malWarn(X,ox,oy);malStrahl(X,ox,oy);malWetter(X,ox,oy);malNebel(X,ox,oy);malStrom(X,ox,oy);this.after(X,ox,oy,dt);
    if(build&&!S.in){const g=ghost();if(g){const x=g.x*16-ox,y=g.y*16-oy;X.fillStyle=g.ok?'rgba(150,240,150,.35)':'rgba(240,90,70,.4)';X.fillRect(x,y,16,16);if(build.id==='floss'){if(g.ok||S.raft==null&&!g.why){X.globalAlpha=.75;X.drawImage(SP.floss[0],x-17,y-17);X.globalAlpha=1}}else if(build.id!=='x'&&build.id!=='floor'){X.globalAlpha=.75;const s=SP[build.id][0];X.drawImage(s,x+8-(s.width>>1),y+16-s.height+(O[OID[build.id]].wall?0:2));X.globalAlpha=1}X.strokeStyle=g.ok?'#b8ffb0':'#ff8a70';X.lineWidth=1;X.strokeRect(x+.5,y+.5,15,15);this.g=g}}
    // Zahlen
    X.font='11px "Jersey 15",sans-serif';X.textAlign='center';for(const t of TX){const a=clamp(t.l*2,0,1);X.globalAlpha=a;const x=Math.round(t.x-ox),y=Math.round(t.y-oy);X.fillStyle='#15141a';for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])X.fillText(t.t,x+a,y+b);X.fillStyle=t.c;X.fillText(t.t,x,y)}X.globalAlpha=1;
    const lo=P.hp<30&&!dead?.18+.1*Math.sin(this.t*5):0,v=Math.max(flash*.6,lo);if(v>0){X.fillStyle=`rgba(170,24,20,${v})`;const b=9;X.fillRect(0,0,vw,b);X.fillRect(0,vh-b,vw,b);X.fillRect(0,b,b,vh-2*b);X.fillRect(vw-b,b,b,vh-2*b);X.globalAlpha=.4;X.fillRect(b,b,vw-2*b,5);X.fillRect(b,vh-b-5,vw-2*b,5);X.globalAlpha=1}
    this.arrow(X,ox,oy);this.tempo(dt,performance.now()-t0)},
  tels(X,ox,oy){if(!S.fz)malKampfUnten(X,ox,oy,this.t);for(const t of TEL){const a=clamp(1-t.l/t.max,0,1);X.fillStyle=t.l<0?'rgba(255,220,180,.5)':'rgba(224,60,40,.28)';if(t.k==='circ')this.disc(X,t.x-ox,t.y-oy,t.r,t.r*.8);else if(t.k==='ring'){this.ring(X,t.x-ox,t.y-oy,t.r0,t.r);if(t.l>=0){X.fillStyle='rgba(255,90,60,.4)';this.ring(X,t.x-ox,t.y-oy,t.r0,lerp(t.r0,t.r,a))}}else{X.save();X.translate(t.x-ox,t.y-oy);X.rotate(t.a);X.fillRect(0,-t.w/2,t.len,t.w);X.fillStyle='rgba(255,90,60,.4)';X.fillRect(0,-t.w/2,t.len*a,t.w);X.restore()}if(t.k==='circ'){X.fillStyle='rgba(255,90,60,.4)';this.disc(X,t.x-ox,t.y-oy,t.r*a,t.r*.8*a)}}},
  ent(L,ox,oy,f){for(const e of E)if((e.z||0)===f&&e.x>ox-30&&e.x<ox+this.vw+30&&e.y>oy-20&&e.y<oy+this.vh+60)L.push([e.y+3+f*.4,1,e]);for(const d of DR)if((d.z||0)===f)L.push([d.y+f*.4,2,d])},
  // Obere Etage einsortieren. Steht der Spieler darunter oder dahinter, wird sie durchsichtig.
  level(L,f,me,ox,oy,vw,vh){const z=S.ups[f-1],dy=(me-f)*20,W=z.w,q=oy-dy,x0=Math.max(1,ox>>4),x1=Math.min(W-2,(ox+vw)>>4),y0=Math.max(1,q>>4),y1=Math.min(z.h-2,(q+vh+40)>>4);
    if(f>me){let hid=0;const X=tx(P.x);for(let k=0;k<4;k++){const i=(tx(P.y)+k)*W+X;for(const u of[0,P.x%16<5?-1:P.x%16>11?1:0])if(z.g[i+u]!==G.VOID)hid=Math.max(hid,k<2?1:.65)}const w=1-hid*.94;this.ua+=(w-this.ua)*.16;if(this.ua<.05)return}
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(z.g[i]===G.VOID)continue;L.push([f>me?y*16+15.2+f*.1:-1e6+y,6,f>me,f<=me||this.raum(z,f,i)?FT.pl:FT.rf,x*16-ox,y*16-q,z.g[i+W]===G.VOID]);const o=O[z.o[i]];if(o)L.push([y*16+15.3+f*.1,7,f>me,o,i,x,y,z,q])}},
  // Dachziegel nur, wo oben niemand wohnt; sonst sieht man Dielen
  rfc:new Map(),raum(z,f,i){if(this.t-(this.rft||0)>1||this.t<this.rft){this.rft=this.t;this.rfc.clear()}const k=f*1e6+i;let v=this.rfc.get(k);if(v===undefined){v=0;for(let y=-4;y<5&&!v;y++)for(let x=-4;x<5;x++){const o=z.o[i+y*z.w+x];if(o&&o!==OID.stairo){v=1;break}}this.rfc.set(k,v)}return v},
  paint(X,L,ox,oy){L.sort((a,b)=>a[0]-b[0]);for(const l of L)switch(l[1]){
    case 0:this.obj(X,l[2],l[3],l[4],l[5],ox,oy);break;case 1:this.mob(X,l[2],ox,oy);break;case 3:this.player(X,ox,oy);break;case 4:this.falling(X,l[2],ox,oy);break;case 5:X.drawImage(TUFT,l[2],l[3],TW,TH,l[4],l[5],TW,TH);break;
    case 6:if(l[2])X.globalAlpha=this.ua;X.drawImage(l[3],l[4],l[5]);if(l[6])X.drawImage(FT.ed,l[4],l[5]+16);X.globalAlpha=1;break;
    case 12:X.globalAlpha=l[5];X.drawImage(l[2],l[3],l[4]);X.globalAlpha=1;break;
    case 10:this.mob(X,l[2],ox,oy);break;case 11:malWagen(X,l[2],ox,oy);break;
    case 9:malBau(X,l,ox,oy);break;
    case 8:this.corpse(X,l[2],ox,oy);break;
    case 7:this.al=l[2]?this.ua:1;this.obj(X,l[3],l[4],l[5],l[6],ox,l[8],l[7]);this.al=1;break;
    case 2:{const d=l[2],b=Math.abs(Math.sin(this.t*3+d.x))*3;X.fillStyle='rgba(10,12,20,.3)';X.fillRect(d.x-ox-4|0,d.y-oy+3|0,8,2);const im=IC[d.i],r=I[d.i].r||0;if(r>1){X.globalAlpha=.55;X.drawImage(glow(RAR[r]),d.x-ox-16|0,d.y-oy-20|0,32,32);X.fillStyle=RAR[r];X.globalAlpha=.35+.15*Math.sin(this.t*4);X.fillRect(d.x-ox-1|0,d.y-oy-46|0,2,40);X.globalAlpha=1}X.drawImage(im,Math.round(d.x-ox-6),Math.round(d.y-oy-9-b),12,12)}}},
  al:1,
  ring(X,x,y,a,b){const h=b*.8;for(let j=-h|0;j<=h;j++){const w=b*Math.sqrt(Math.max(0,1-(j/h)**2))|0,v=a*Math.sqrt(Math.max(0,1-(j/(a*.8))**2))|0;if(v>0){X.fillRect(x-w|0,y+j|0,w-v,1);X.fillRect(x+v|0,y+j|0,w-v,1)}else X.fillRect(x-w|0,y+j|0,w*2,1)}},
  disc(X,x,y,rx,ry){for(let j=-ry|0;j<=ry;j+=1){const w=rx*Math.sqrt(Math.max(0,1-(j/ry)**2))|0;X.fillRect(x-w|0,y+j|0,w*2,1)}},
  obj(X,o,i,x,y,ox,oy,Q=Z){const v=SP[o.id];if(!v)return;const n=Q.o&&o.tepp?teppMaske(Q,o,i):Q.o&&o.win?fensterArt(Q,i):o.tepp||o.win?0:v.length>1?Math.floor(hash(x,y,5)*v.length):0,s=v[n];let px=x*16+8-(s.width>>1)-ox,py=y*16+16-s.height-oy+(o.wall||o.offen?0:o.big||o.id==='bunker'?4:2);if(px>this.vw||py>this.vh||px+s.width<0||py+s.height<0)return;
    if(!o.wall&&!o.st&&!o.box&&!o.use){px+=(hash(x,y,7)*5|0)-2}
    if(o.npc&&(this.t*1.1+x*.7)%2<1){X.drawImage(s,0,0,s.width,s.height-14,px,py+1,s.width,s.height-14);X.drawImage(s,0,s.height-14,s.width,14,px,py+s.height-14,s.width,14);return}const w=WOB[i];if(w)px+=Math.round(Math.sin(w*60)*1.6);
    let a=1;if(o.big&&o.id!=='mast'&&P.y<y*16+10&&P.y>y*16+20-s.height&&Math.abs(P.x-x*16-8)<20)a=.45;if((o.wall||o.offen)&&P.y<y*16+2&&P.y>y*16-19&&Math.abs(P.x-x*16-8)<21)a=.42;if(Q!==Z||S.fz)a=this.al<1?this.al:(o.wall&&Q===zone(S.fz||0)?a:1);X.globalAlpha=a;
    if(o.id==='oak'||o.id==='pine'||o.id==='bush'){const sw=Math.sin(this.t*1.3+x*.7+y*.3);const cut=o.id==='bush'?14:s.height-16;X.drawImage(s,0,cut,s.width,s.height-cut,px,py+cut,s.width,s.height-cut);const off=sw>.75?1:sw<-.75?-1:0;X.drawImage(s,0,0,s.width,cut,px+off,py,s.width,cut)}else X.drawImage(w&&w>.17?v.w[n]:s,px,py);
    if((o.st||o.erde||o.fw)&&Q.hp[i]!=null&&(o.wall||o.offen||o.id==='stair')){const q=Q.hp[i]/o.hp,k=q<.34?2:q<.67?1:0;if(q<.97)X.drawImage(SP.riss[k],0,36-Math.min(36,s.height),16,Math.min(36,s.height),x*16-ox,y*16+16-Math.min(36,s.height)-oy,16,Math.min(36,s.height))}if(o.use==='door'&&Q.lock&&Q.lock[i])lockMal(X,Q.lock[i],x,y,ox,oy,this.t);if(this.al<.6){X.globalAlpha=1;return}X.globalAlpha=1;
    if(FMAL[o.id]&&Q===Z)malFest(X,o,i,x,y,ox,oy,this.t);if(BKM[o.id]&&S.in&&Q===Z)malBunker(X,o,i,x,y,ox,oy,this.t);if(GEMW[o.id]&&Q===Z)malWohnen(X,o,x,y,ox,oy,this.t);if(o.id==='fire'||o.id==='lagerf'||o.id==='torch'){const fx=x*16+8-ox,fy=y*16+(o.id==='torch'?-1:9)-oy,k=o.id==='torch'?.55:1;for(let q=0;q<5;q++){const h=(3+Math.sin(this.t*9+q*2.1+x)*3+5-Math.abs(q-2)*2)*k;X.fillStyle='#e2562a';X.fillRect(fx-5*k+q*2*k|0,fy-h|0,Math.ceil(2*k),h|0);X.fillStyle='#ffb545';X.fillRect(fx-5*k+q*2*k|0,fy-h*.65|0,Math.ceil(2*k),h*.65|0)}X.fillStyle='#fff0b0';X.fillRect(fx-1,fy-3*k|0,2,3*k|0);if(Math.random()<.05)FX.push({x:x*16+8,y:y*16,vx:Math.random()*8-4,vy:-26,c:'#ffb545',l:.8,z:1})}
    if(o.box&&o.box!=='own'&&o.box!=='grave'&&!Q.bt[i]){const b=Math.sin(this.t*3+x)*1.5;X.fillStyle='#1b1a1f';X.fillRect(x*16+6-ox,py-7+b|0,5,6);X.fillStyle='#ffcf5a';X.fillRect(x*16+7-ox,py-6+b|0,3,2);X.fillRect(x*16+8-ox,py-4+b|0,1,2)}
    if(o.id==='drop'&&Math.random()<.35)FX.push({x:x*16+5+Math.random()*6,y:y*16-4,vx:6+Math.random()*8,vy:-34,c:Math.random()<.5?'#e2562a':'#b8483a',l:1.6,z:3,sm:1});if(o.st&&Q.hp[i]!=null){const q=Q.hp[i]/o.hp;X.fillStyle='#1b1a1f';X.fillRect(x*16+1-ox,py-3,14,3);X.fillStyle=q>.5?'#9fd06a':'#e2562a';X.fillRect(x*16+2-ox,py-2,12*q|0,1)}
    else if(o.dr&&!o.pk&&Q.hp[i]!=null){const q=Q.hp[i]/o.hp;X.fillStyle='#1b1a1f';X.fillRect(x*16+1-ox,y*16+18-oy,14,3);X.fillStyle='#e8dcc0';X.fillRect(x*16+2-ox,y*16+19-oy,12*q|0,1)}},
  mob(X,e,ox,oy){if(e.k==='hai')return malHai(X,e,ox,oy);if(e.k==='spzr')return malPanzer(X,e,ox,oy);const st=CH[e.k][e.dir],f=e.mv?bild(CH[e.k],e.an):0,s=(e.fl>0?CH[e.k].w[e.dir]:st)[f];let x=Math.round(e.x-ox-s.width/2),y=Math.round(e.y-oy-s.height+(e.m.fo||5)-(e.hoch||0));X.fillStyle='rgba(10,12,20,.35)';this.disc(X,e.x-ox,e.y-oy+3,e.m.r+2,3);
    if(e.wu>0){x+=Math.round(Math.random()*2-1);if(!e.m.big)y-=1}if(!e.mv&&Math.sin(this.t*2.4+e.x)>0)y+=1;X.drawImage(s,x,y);if(e.wu>0&&!e.m.big){X.fillStyle='#1b1a1f';X.fillRect(e.x-ox-2|0,y-8,5,8);X.fillStyle='#ff6a4a';X.fillRect(e.x-ox-1|0,y-7,3,4);X.fillRect(e.x-ox-1|0,y-2,3,1)}
    if(e.stun>0)for(let k=0;k<3;k++){X.fillStyle='#ffcf5a';X.fillRect(e.x-ox+Math.cos(this.t*6+k*2.1)*12|0,y+Math.sin(this.t*6+k*2.1)*3|0,2,2)}
    if(e.hp<e.max&&!e.m.big&&!e.m.prey&&e.k!=='brutm'){X.fillStyle='#1b1a1f';X.fillRect(e.x-ox-8|0,y-3,16,3);X.fillStyle='#d8483a';X.fillRect(e.x-ox-7|0,y-2,14*e.hp/e.max|0,1)}if(e.el)malAnf(X,e,y,ox)},
  player(X,ox,oy){if(faehrt())return;const k=figur(),f=P.mov?bild(CH.p0,P.an):0,x=Math.round(P.x-ox),y=Math.round(P.y-oy);X.fillStyle='rgba(10,12,20,.38)';this.disc(X,x,y+3,7,3);if(P.inv0>.1&&Math.floor(this.t*18)%2&&!P.fl)X.globalAlpha=.45;
    const s=(P.fl>0?CH[k].w[P.dir]:CH[k][P.dir])[f];
    if(P.roll>0){X.save();X.translate(x,y-7);X.rotate((1-P.roll/.3)*TAU*(P.rx<0?-1:1));X.drawImage(s,-14,-22);X.restore();X.globalAlpha=1;return}
    const w=weapon(),id=P.sw>0?(P.shot?w.id:P.held):(P.inv[P.sel]&&IC[P.inv[P.sel].i]&&['wep','tool','gun'].includes(I[P.inv[P.sel].i].k)?P.inv[P.sel].i:w.id);
    const back=P.dir===1,h=()=>{if(!id)return;const gun=I[id].k==='gun';let an,r=8;const base=P.ang||0;if(P.sw>0&&!gun){const q=1-P.sw/(P.sw0||.2),d=I[id];if(d.stab){an=base;r=5+Math.sin(q*Math.PI)*13}else{an=base-1.25+q*2.5;r=10}
        if(!d.stab){const c=d.burn?['#ff7a2e','#ffb545','#ffe9b0']:d.leech?['#a8232a','#ff5a4a','#ffd0b0']:['#9fb0c0','#e8eef0','#ffffff'];for(let k=0;k<22;k++){const b=base-1.25+Math.max(0,q-.034*k)*2.5,n=k<3?4:k<9?3:k<16?2:1;X.globalAlpha=(1-k/22)*.85;X.fillStyle=c[k<4?2:k<11?1:0];for(let u=0;u<n;u++)X.fillRect(x+Math.cos(b)*(20-u*1.6)|0,y-6+Math.sin(b)*(18-u*1.6)|0,1,1)}X.globalAlpha=1}}
      else if(gun&&P.shot&&P.sw>0){an=base;r=7}else{an=P.dir===3?Math.PI-.5:P.dir===1?-.9:.35;r=7}
      X.save();X.translate(Math.round(x+Math.cos(an)*r),Math.round(y-8+Math.sin(an)*r*.8));if(gun){if(Math.cos(an)<0){X.scale(-1,1);X.rotate(-(an-Math.PI))}else X.rotate(an)}else X.rotate(an+Math.PI/4);X.drawImage(IC[id],-8,-9,16,16);X.restore()};
    if(back)h();if(!P.mov&&P.sw<=0&&Math.sin(this.t*2.6)>.2){X.drawImage(s,0,27,28,12,x-14,y-7,28,12);X.drawImage(s,0,0,28,27,x-14,y-33,28,27)}else X.drawImage(s,x-14,y-34);if(!back)h();X.globalAlpha=1},
  // ---------- Gras: neigt sich im Wind und weicht Figuren aus ----------
  grass(X,L,ox,oy,x0,x1,y0,y1){const A=[];if(!dead)A.push(P);for(const e of E)if(A.length<12&&e.x>ox-10&&e.x<ox+this.vw+10)A.push(e);const wi=.6+this.rn*.8;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*Z.w+x,g=Z.g[i];if(g>1)continue;const o=O[Z.o[i]];if(o&&(o.st||o.wall||o.box||o.use))continue;const h=hash(x,y,91),n=Math.min(3-this.spar,h<.3?0:h<.62?1:h<.86?2:3);
      for(let k=0;k<n;k++){const a=hash(x,y,92+k),b=hash(x,y,97+k),px=x*16+(a*15|0),py=y*16+3+(b*13|0);let v=g?4+(a*31|0)%3:(b*41|0)%4;if(!g&&hash(x>>1,y>>1,55)>.74&&k===0)v=7+(hash(x>>2,y>>2,56)*3|0);
        let l=Math.sin(this.t*1.6+px*.035+py*.02)*wi+Math.sin(this.t*.55+px*.011)*.9,near=0;for(const e of A){const dx=px-e.x,dy=py-e.y-3;if(dx*dx+dy*dy*2<150){l=dx<0?-2.4:2.4;near=1}}
        const sx=(clamp(Math.round(l),-2,2)+2)*TW,sy=v*TH,X0=px-6-ox,Y0=py-TH+1-oy;if(near)L.push([py,5,sx,sy,X0,Y0]);else X.drawImage(TUFT,sx,sy,TW,TH,X0,Y0,TW,TH)}}},
  // ---------- Schlagschatten der Sonne, alle auf einer Ebene, damit sie sich nicht verdoppeln ----------
  shadows(X,L,ox,oy){if(Z.lvl)return;const f=frac(),day=f>.23&&f<.78,p=day?(f-.23)/.55:.5,k=day?(p-.5)*2.1:.5,ky=.3+Math.abs(p-.5)*.36,a=(day?Math.min(1,p*9,(1-p)*9)*.36:.2*night)*(1-this.rn*.75);if(a<.02)return;
    // Sparstufe: letztes Schattenbild mitverschieben statt neu zu zeichnen
    if(this.spar&&this.sz===Z&&this.bildN%(this.spar+1)&&Math.abs(this.sx-ox)+Math.abs(this.sy-oy)<14){X.globalAlpha=a;X.drawImage(this.sc,this.sx-ox,this.sy-oy);X.globalAlpha=1;return}this.sx=ox;this.sy=oy;this.sz=Z;
    const c=this.sc.x;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.vw,this.vh);c.imageSmoothingEnabled=false;const put=(im,x,y,lift=0,q=1)=>{const H=im.height-lift;c.setTransform(1,0,-k*q,-ky*q,x-im.width/2+H*k*q,y+H*ky*q);c.drawImage(sil(im),0,0)};
    for(const l of L){if(l[1]===0){const o=l[2],x=l[4],y=l[5];if(o.pk||o.id==='sperr')continue;const v=SP[o.id],s=v[v.length>1?Math.floor(hash(x,y,5)*v.length):0],j=!o.wall&&!o.st&&!o.box&&!o.use?(hash(x,y,7)*5|0)-2:0;put(s,x*16+8+j-ox,y*16+(o.wall?14:o.big?15:14)-oy,3,o.wall?.5:o.big&&o.id==='mast'?.8:1)}
      else if(l[1]===1){const e=l[2];if(!e.m.sea)put(CH[e.k][e.dir][e.mv?bild(CH[e.k],e.an):0],e.x-ox,e.y+3-oy,2)}else if(l[1]===3&&P.roll<=0&&!faehrt())put(CH[figur()][P.dir][P.mov?bild(CH.p0,P.an):0],P.x-ox,P.y+3-oy,2)}
    if(PLANE){c.setTransform(1,0,0,1,0,0);c.fillStyle='#080a18';this.plane(c,PLANE.x-ox+46,PLANE.y-oy+70,0)}
    X.globalAlpha=a;X.drawImage(this.sc,0,0);X.globalAlpha=1},
  plane(c,x,y,col){const a=Math.atan2(PLANE.vy,PLANE.vx);c.save();c.translate(x|0,y|0);c.rotate(a);const r=(a,b,w,h,q)=>{if(col)c.fillStyle=q;c.fillRect(a,b,w,h)};r(-34,-5,62,10,'#7d8a78');r(-34,-5,62,3,'#a3b09a');r(26,-4,8,8,'#4a5a66');r(-4,-46,15,92,'#6c7968');r(8,-46,3,92,'#98a58f');r(-34,-17,9,34,'#6c7968');for(const q of[-28,-15,12,25])r(9,q,7,4,'#3b443a');c.restore()},
  corpse(X,d,ox,oy){const s=CH[d.k][d.d>1?d.d:2][0],a=Math.min(1,d.l/2.5);X.globalAlpha=a*.5;X.fillStyle='#3a1216';const q=Math.min(1,(9-d.l)*2);this.disc(X,d.x-ox+2,d.y-oy+3,9*q,4*q);X.globalAlpha=a*.9;X.save();X.translate(Math.round(d.x-ox),Math.round(d.y-oy));if(!MOB[d.k].beast&&d.k!=='hirsch'&&d.k!=='hase')X.rotate((d.d===3?1:-1)*Math.PI/2*Math.min(1,(9-d.l)*5));else X.scale(1,-.7);X.drawImage(s,-s.width/2|0,-s.height*.6|0);X.restore();X.globalAlpha=1},
  falling(X,f,ox,oy){const q=Math.min(1,f.t/.75),a=q*q*1.5*f.d;X.save();X.globalAlpha=f.t>.8?Math.max(0,(1-f.t)*5):1;X.translate(Math.round(f.x-ox),Math.round(f.y-oy-4));X.rotate(a);X.drawImage(f.s,-f.s.width/2|0,-f.s.height+6);X.restore();X.globalAlpha=1},
  // ---------- Luft: Flugzeug, Wolkenschatten, Blätter ----------
  air(X,ox,oy){if(Z.lvl)return;if(PLANE)this.plane(X,PLANE.x-ox,PLANE.y-oy,1);
    if(night<.5){if(!this.clo){const c=this.clo=cv(256,256),im=c.x.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const u=x<128?x:255-x,v=y<128?y:255-y,n=fbm(u*.028,v*.028,404);s4(im.data,(y*256+x)*4,14,22,44,n>.57?62:n>.555?46:n>.54?30:n>.525?15:0)}c.x.putImageData(im,0,0)}
      const S0=512,a=((ox+this.t*9)%S0+S0)%S0,b=((oy+this.t*4)%S0+S0)%S0;X.globalAlpha=(1-night*2)*(1-this.rn)*.75;for(let y=-b;y<this.vh;y+=S0)for(let x=-a;x<this.vw;x+=S0)X.drawImage(this.clo,x|0,y|0,S0,S0);X.globalAlpha=1;
      for(let k=0;k<9;k++){const t=this.t*.13+hash(k,8),q=t%1,sx=hash(k+Math.floor(t)*13,9)*999,x=((sx+q*70+Math.sin(this.t*1.7+k)*8-ox)%this.vw+this.vw)%this.vw,y=((hash(k,10+Math.floor(t))*999+q*120-oy)%this.vh+this.vh)%this.vh,wx=x+ox>>4,wy=y+oy>>4;if(q>.08&&q<.92&&inZ(wx,wy)&&Z.g[idx(wx,wy)]===G.FOREST){X.fillStyle=k%3?'#c98a3c':'#8fae52';X.fillRect(x|0,y|0,Math.sin(this.t*5+k)>0?2:1,1)}}}},
  // ---------- Licht ----------
  // Schein einer festen Lichtquelle mit Wandschatten, wird nur neu gerechnet, wenn sich etwas ändert
  baked(i,r,col){const kk=i;let c=this.lit.get(kk);if(c)return c;c=cv(r*2,r*2);c.x.drawImage(glow(col),0,0,r*2,r*2);this.walls(c.x,(i%Z.w)*16+8,(i/Z.w|0)*16+9,r,(i%Z.w)*16+8,(i/Z.w|0)*16+4);this.lit.set(i,c);if(this.lit.size>60)this.lit.delete(this.lit.keys().next().value);return c},
  // schneidet alles heraus, was hinter Wänden liegt (Lichtpunkt lx/ly, Bildmitte cx/cy)
  walls(c,lx,ly,r,cx,cy){const x0=(lx-r)>>4,x1=(lx+r)>>4,y0=(ly-r)>>4,y1=(ly+r)>>4,q=(x,y)=>{const o=objAt(x,y);return o&&o.wall&&o.so&&o.id!=='rwin'&&!o.win},mx=r-cx,my=r-cy,F=r*3;c.globalCompositeOperation='destination-out';c.fillStyle='rgba(0,0,0,.93)';c.beginPath();
    const edge=(ax,ay,bx,by)=>{const u=ax-lx,v=ay-ly,w=bx-lx,z=by-ly,a=F/(hyp(u,v)||1),b=F/(hyp(w,z)||1);c.moveTo(ax+mx,ay+my);c.lineTo(ax+u*a+mx,ay+v*a+my);c.lineTo(bx+w*b+mx,by+z*b+my);c.lineTo(bx+mx,by+my);c.closePath()};
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(!q(x,y))continue;const a=x*16,b=y*16;if(lx>a+16&&!q(x-1,y))edge(a,b+16,a,b);if(lx<a&&!q(x+1,y))edge(a+16,b,a+16,b+16);if(ly>b+16&&!q(x,y-1))edge(a,b,a+16,b);if(ly<b&&!q(x,y+1))edge(a+16,b+16,a,b+16)}
    c.fill('nonzero');c.globalCompositeOperation='source-over'},
  // Feuer: dazu werfen Figuren und Bäume bewegte Schatten vom Feuer weg
  fireShadow(c,X,Y,r,ox,oy){c.globalCompositeOperation='destination-out';const cast=(im,x,y,lift)=>{const dx=x-X,dy=y-Y,d=hyp(dx,dy);if(d>r||d<5)return;const ux=dx/d,uy=dy/d,l=1+d/r*.9,H=im.height-lift;c.globalAlpha=.72*(1-d/r);c.setTransform(-uy,ux,-ux*l,-uy*l,x-X+r+uy*im.width/2+ux*l*H,y-Y+r-ux*im.width/2+uy*l*H);c.drawImage(sil(im),0,0)};
    if(!dead&&P.roll<=0)cast(CH[figur()][P.dir][P.mov?bild(CH.p0,P.an):0],P.x,P.y+3,3);for(const e of E)if((e.z||0)===(S.fz||0)&&!e.m.sea)cast(CH[e.k][e.dir][e.mv?bild(CH[e.k],e.an):0],e.x,e.y+3,3);
    const n=Math.ceil(r/16),tx0=X>>4,ty0=Y>>4;for(let y=ty0-n;y<=ty0+n;y++)for(let x=tx0-n;x<=tx0+n;x++){const o=objAt(x,y);if(!o||o.wall||o.pk||o.flat||o.lt||!o.so||o.id==='mast'||o.id==='bunker')continue;const v=SP[o.id];cast(v[v.length>1?Math.floor(hash(x,y,5)*v.length):0],x*16+8,y*16+14,4)}
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over'},
  light(ox,oy){const d=Z.lvl?1:night,bl=blood(),f=frac(),rn=this.rn;let am;if(Z.lvl)am=Z.bx&&Z.bx.la?[23,25,42]:[50,54,78];else{const dusk=clamp(1-Math.abs(f-.735)/.065,0,1),dawn=clamp(1-Math.abs(f-.265)/.055,0,1),w=Math.max(dusk,dawn*.85),N=bl?[104,34,48]:[36,46,98];am=[lerp(255,N[0],d),lerp(250,N[1],d),lerp(236,N[2],d)];am=[lerp(am[0],255,w*.45),lerp(am[1],158,w*.42),lerp(am[2],116,w*.42)];if(rn>0)am=[am[0]*lerp(1,.68,rn),am[1]*lerp(1,.76,rn),am[2]*lerp(1,.88,rn)];if(nlA>.02)am=[am[0]+10*nlA,am[1]+46*nlA,am[2]+22*nlA]}
    if(this.bolt>0){const b=this.bolt*3;am=am.map(v=>Math.min(255,v+170*b))}
    const l=this.lc.x;l.setTransform(1,0,0,1,0,0);l.globalCompositeOperation='source-over';l.globalAlpha=1;l.fillStyle=`rgb(${am.map(v=>v|0)})`;l.fillRect(0,0,this.vw,this.vh);l.imageSmoothingEnabled=false;this.blo=[];
    const off=(x,y,r)=>x+r<ox||y+r<oy||x-r>ox+this.vw||y-r>oy+this.vh;
    if(d>0||bl){l.globalCompositeOperation='lighter';
      const put=(x,y,r,c,a=1)=>{if(off(x,y,r))return;l.globalAlpha=clamp(a,0,1);l.drawImage(glow(c),x-r-ox|0,y-r-oy|0,r*2|0,r*2|0)};let fires=0;
      for(const i of Z.live){const o=O[Z.o[i]];if(!o||!o.lt)continue;const X=(i%Z.w)*16+8,Y=(i/Z.w|0)*16+4,r0=o.lt[0];if(off(X,Y,r0+4))continue;const h=hash(i,1);let a=.95+Math.sin(this.t*11+h*9)*.05,r=r0;if(o.flick&&hash(Math.floor(this.t*9),i)>.93)a=.35;if(o.pulse)a=.6+Math.sin(this.t*3+h*6)*.35;const fi=o.id==='fire'||o.id==='torch';if(fi)r+=Math.sin(this.t*8+h*5)*2;
        let im=this.baked(i,r0,o.lt[1]);if(fi&&fires++<3){const c=this.fc.x;c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='copy';c.drawImage(im,0,0);c.globalCompositeOperation='source-over';this.fireShadow(c,X,Y+3,r0,ox,oy);l.globalAlpha=clamp(a*d,0,1);l.drawImage(this.fc,0,0,r0*2,r0*2,X-r-ox|0,Y-r-oy|0,r*2|0,r*2|0)}else{l.globalAlpha=clamp(a*d,0,1);l.drawImage(im,X-r-ox|0,Y-r-oy|0,r*2|0,r*2|0)}
        this.blo.push([X,Y,r0*(fi?.62:.45),o.lt[1],a*d*(fi?.34:.26)])}
      if(S.fz)for(let f=0;f<S.fz;f++)for(const i of zone(f).live||[]){const o=O[zone(f).o[i]];if(o&&o.lt)put((i%Z.w)*16+8,(i/Z.w|0)*16+4+20*(S.fz-f),o.lt[0]*.9,o.lt[1],.55*d)}
      if(!dead){const gl=P.held==='glut'||(P.inv[P.sel]&&P.inv[P.sel].i==='glut'),pr=(Z.lvl?92:54)+(klI('kopf')&&klI('kopf').licht?36:0),c=this.fc.x;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='copy';c.drawImage(glow('#c9b48a'),0,0,pr*2,pr*2);c.globalCompositeOperation='source-over';if(Z.lvl||!lit(P.x,P.y))this.walls(c,P.x,P.y,pr,P.x,P.y-4);l.globalAlpha=d*(Z.lvl?.95:.75);l.drawImage(this.fc,0,0,pr*2,pr*2,P.x-pr-ox|0,P.y-4-pr-oy|0,pr*2,pr*2);if(gl){put(P.x,P.y-6,64,'#ff8a3a',.8*d);this.blo.push([P.x,P.y-6,26,'#ff8a3a',.25*d])}}
      if(!Z.lvl&&Z===S.over){seeLichter(put,this.blo,d,ox,oy);if(!S.wo)autoLicht(put,this.blo,d)}
      for(const e of E)if(e.m.big){put(e.x,e.y-20,64,e.k==='koloss'?'#ff7a2e':'#ff4a3a',.6);this.blo.push([e.x,e.y-26,30,'#ff5a2a',.2])}else if(!e.m.prey&&!e.m.sea)put(e.x,e.y-(e.m.beast?10:16),e.k==='brutm'?46:9,e.k==='renner'||e.k==='brecher'?'#ff7a4a':'#d8e07a',.6*d);
      for(const s of SH){put(s.x,s.y,20,s.me?'#ffd98a':'#c5dd55',.7*d);this.blo.push([s.x,s.y,9,s.me?'#ffd98a':'#c5dd55',.35])}for(const s of DR)put(s.x,s.y,14,'#c9b48a',.4*d)}
    for(const q of LTS){l.globalCompositeOperation='lighter';l.globalAlpha=1;if(!off(q.x,q.y,q.r))l.drawImage(glow(q.c),q.x-q.r-ox|0,q.y-q.r-oy|0,q.r*2,q.r*2);this.blo.push([q.x,q.y,q.r*.35,q.c,.5])}
    const X=this.x;X.globalCompositeOperation='multiply';X.drawImage(this.lc,0,0);
    // Glühen über das Bild
    X.globalCompositeOperation='lighter';for(const[x,y,r,c,a]of this.blo){if(off(x,y,r))continue;X.globalAlpha=clamp(a,0,1);X.drawImage(glow(c),x-r-ox|0,y-r-oy|0,r*2|0,r*2|0)}
    // Sonnenstrahlen am Morgen und Abend
    const ra=Z.lvl?0:Math.max(clamp(1-Math.abs(f-.31)/.06,0,1),clamp(1-Math.abs(f-.68)/.05,0,1))*(1-rn);if(ra>0){const sl=f<.5?.55:-.55;for(let k=0;k<6;k++){const w=14+k*7%19,x=((hash(k,21)*700-ox*.6+this.t*3)%(this.vw+160)+this.vw+160)%(this.vw+160)-80;X.globalAlpha=ra*(.05+.03*Math.sin(this.t*.7+k*2));X.fillStyle='#ffcf8a';X.beginPath();X.moveTo(x,0);X.lineTo(x+w,0);X.lineTo(x+w+sl*this.vh,this.vh);X.lineTo(x+sl*this.vh,this.vh);X.fill()}}
    X.globalAlpha=1;X.globalCompositeOperation='source-over';
    if(!Z.lvl&&d>.4&&!bl&&rn<.3)for(let k=0;k<22;k++){const a=hash(k,3)*9999,b=hash(k,4)*9999,x=((a+Math.sin(this.t*.6+k)*14-ox)%this.vw+this.vw)%this.vw,y=((b+Math.cos(this.t*.5+k*2)*10-oy)%this.vh+this.vh)%this.vh,q=Math.sin(this.t*2+k*1.7);if(q>0&&inZ(x+ox>>4,y+oy>>4)&&Z.g[idx(x+ox>>4,y+oy>>4)]<2){X.globalAlpha=q*.3*d;X.drawImage(glow('#c8ff6a'),x-5|0,y-5|0,11,11);X.globalAlpha=1;X.fillStyle=`rgba(226,250,140,${q*.95*d})`;X.fillRect(x|0,y|0,1,1)}}},
  // ---------- Wetter und Bildrand ----------
  after(X,ox,oy,dt){const vw=this.vw,vh=this.vh,want=rainNow();this.rn+=(want-this.rn)*Math.min(1,dt*.5);if(this.rn<.02&&!want)this.rn=0;if(Z.lvl)this.rn=0;const rn=this.rn;
    if(rn>0){const n=70*rn|0;X.fillStyle='rgba(190,214,236,.5)';for(let k=0;k<n;k++){const v=330+hash(k,2)*90,q=(this.t*v+hash(k,3)*900),y=((q-oy)%(vh+20)+vh+20)%(vh+20)-10,x=((hash(k,4)*900-q*.22-ox)%(vw+20)+vw+20)%(vw+20)-10;for(let u=0;u<4;u++)X.fillRect(x-u*.5|0,y+u*2|0,1,2)}
      X.fillStyle='rgba(214,232,244,.6)';for(let k=0;k<30*rn;k++){const c=this.t*2.6+hash(k,6),q=c%1,z=Math.floor(c),x=((hash(k,z)*999-ox)%vw+vw)%vw|0,y=((hash(k,z+7)*999-oy)%vh+vh)%vh|0;if(q<.35)X.fillRect(x,y,1,1);else if(q<.7){X.fillRect(x-2,y,1,1);X.fillRect(x+2,y,1,1);X.fillRect(x,y-1,1,1)}}
      if(rn>.7&&dt>0&&Math.random()<dt*.06){this.bolt=.34;SND.fx('thunder');if(Math.random()<.4)blitzBaum()}}
    this.bolt=Math.max(0,this.bolt-dt);
    if(!Z.lvl&&blood()){if(!this.fog){const c=this.fog=cv(128,64),im=c.x.createImageData(128,64);for(let y=0;y<64;y++)for(let x=0;x<128;x++){const n=fbm((x<64?x:127-x)*.07,(y<32?y:63-y)*.13,77);s4(im.data,(y*128+x)*4,190,36,30,Math.max(0,Math.floor((n-.42)*9)/9*190))}c.x.putImageData(im,0,0)}X.globalAlpha=.4;const a=((ox*1.1+this.t*14)%256+256)%256,b=((oy*1.1)%128+128)%128;for(let y=-b;y<vh;y+=128)for(let x=-a;x<vw;x+=256)X.drawImage(this.fog,x|0,y|0,256,128);X.globalAlpha=1}
    if(!this.vig){const c=this.vig=cv(vw,vh),im=c.x.createImageData(vw,vh);for(let y=0;y<vh;y++)for(let x=0;x<vw;x++){const u=(x/vw-.5)*2,v=(y/vh-.5)*2,q=clamp((u*u*.8+v*v*.8-.55)*.95,0,1);s4(im.data,(y*vw+x)*4,8,10,26,Math.floor(q*7+BAY[(y&3)*4+(x&3)]/16)/7*150)}c.x.putImageData(im,0,0)}X.drawImage(this.vig,0,0)},
  goal(){const Z=S.in?S.dun:S.over;if(Z.lvl){if(!Z.hoe)return null;const b=(S.graves||[]).find(g=>g[0]===2);return b?{x:(b[1]%Z.w)*16+8,y:(b[1]/Z.w|0)*16+8,c:'#ffd98a',i:'ruck'}:{x:Z.sx,y:Z.sy,c:'#a8d8ff',n:'Ausgang'}}const g=(S.graves||[]).find(g=>!g[0]);if(g)return{x:(g[1]%Z.w)*16+8,y:(g[1]/Z.w|0)*16+8,c:'#ffd98a',i:'ruck'};const k=curQ()[3],p=k&&Z.poi.find(p=>p.k===k);if(p)return{x:p.x*16+8,y:p.y*16,c:'#ff9a42'};if(k&&S.raft&&(S.wo||k!=='town')){const zu=S.wo?0:['see','palme','frost','vulkan','turm'].includes(k);if(S.wo||zu){if(!anDeck())return{x:S.raft.x*16+8,y:S.raft.y*16+8,c:'#ff9a42',n:'Floß'};if(S.wo)return{x:80*16,y:159*16,c:'#ff9a42'}}}if(P.bed!=null&&(P.bedw||0)===(S.wo||0)&&isNight())return{x:(P.bed%Z.w)*16+8,y:(P.bed/Z.w|0)*16+8,c:'#7fc4e8'};return null},
  goals(){const Z=S.in?S.dun:S.over,l=[],g=this.goal();if(g)l.push(g);if(!Z.lvl&&S.air&&!S.air.o)l.push({x:(S.air.i%Z.w)*16+8,y:(S.air.i/Z.w|0)*16+8,c:'#ff5a4a',n:'Abwurf'});weltPfeile(l);if(!Z.lvl&&S.fst&&!S.fst.leer&&!S.wo)l.push({x:S.fst.x*16+8,y:S.fst.y*16+8,c:'#ff7a5a',n:'Festung'});if(!Z.lvl&&S.lag&&!S.wo)l.push({x:(S.lag.i%Z.w)*16+8,y:(S.lag.i/Z.w|0)*16+8,c:'#c58cff',n:'Plünderer'});if(!Z.lvl&&!S.wo&&S.ab&&S.ab.l.some(i=>O[S.over.o[i]]?.box&&(!S.over.box[i]||S.over.box[i].length)))l.push({x:(S.ab.i%Z.w)*16+8,y:(S.ab.i/Z.w|0)*16+8,c:'#9fb8a0',n:'Absturz'});if(!Z.lvl&&!S.wo&&S.not)l.push({x:S.not.x,y:S.not.y,c:'#ffb0c8',n:'Hilferuf'});if(!Z.lvl&&!S.wo&&S.vst)l.push({x:(S.vst.i%Z.w)*16+8,y:(S.vst.i/Z.w|0)*16+8,c:'#ffe08a',n:'Versteck'});if(!Z.lvl&&S.raz){if(S.raz.st==='on')for(const e of E)if(e.raz===1){l.push({x:e.x,y:e.y,c:'#ff5a4a',n:e.hat?'Dieb':'Überfall'});if(!e.hat)break}if(S.raz.st==='warn')l.push({x:S.raz.x*16+8,y:S.raz.y*16+8,c:'#ff5a4a',n:'Basis'})}if(!Z.lvl)l.push(...orteZiel());return l},
  arrow(X,ox,oy){malZiel(X,ox,oy,this.t);if(!dead){const l=this.goals(),h=this.goal();if(h){this.arrow1(X,ox,oy,l[0]);l.shift()}randPfeile(X,ox,oy,l,this.t)}},
  arrow1(X,ox,oy,g){const dx=g.x-P.x,dy=g.y-P.y,d=hyp(dx,dy);if(d<90)return;const a=Math.atan2(dy,dx),r=34+Math.sin(this.t*4)*2,x=P.x-ox+Math.cos(a)*r,y=P.y-8-oy+Math.sin(a)*r;for(let p=0;p<2;p++)for(let k=0;k<7;k++){const w=7-k;X.fillStyle=p?g.c:'#1b1a1f';for(let j=-w;j<=w;j++){const q=.55,X0=x+Math.cos(a)*k-Math.sin(a)*j*q,Y0=y+Math.sin(a)*k+Math.cos(a)*j*q;if(p)X.fillRect(X0|0,Y0|0,1,1);else X.fillRect((X0|0)-1,(Y0|0)-1,3,3)}}},
  // Karte mit erkundeten Gebieten
  see(){if(Z.lvl)return;const s=S.seen=S.seen||{},x=tx(P.x)>>3,y=tx(P.y)>>3;let n=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const k=(y+b)*20+x+a;if(x+a>=0&&x+a<20&&!s[k]){s[k]=1;n=1}}if(n)this.map=null},
  mapCanvas(){const Z=S.in?S.dun:S.over;if(this.map)return this.map;const c=cv(Z.w,Z.h),im=c.x.createImageData(Z.w,Z.h),s=S.seen||{};for(let y=0;y<Z.h;y++)for(let x=0;x<Z.w;x++){const i=y*Z.w+x,k=(y>>3)*20+(x>>3);let q=GR[Z.g[i]][2],o=O[Z.o[i]];if(o){if(o.wall)q=[196,184,170];else if(o.id==='sperr')q=[150,110,80];else if(o.id==='oak'||o.id==='pine')q=[43,76,46];else if(o.st)q=[240,190,90];else if(o.tl==='pick')q=[130,134,140]}const v=Z.lvl||s[k]?1:0;if(!v)q=[(x+y)%4===0?52:44,(x+y)%4===0?48:41,46];s4(im.data,i*4,q[0],q[1],q[2],255)}c.x.putImageData(im,0,0);return this.map=c}
};
// Regen: hängt nur von Spielzeit und Welt ab, ist nach dem Laden also gleich. Nie an Tag 1 und nie beim Blutmond.
function rainNow(){if(!S||S.in||S.t<2.1||blood())return 0;return clamp((vnoise(S.t*3.4,.5,(S.seed&4095)+17)-.66)*7,0,1)}
