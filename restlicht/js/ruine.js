// Restlicht: Dächer für Ruinen (Altstadt, Tankstelle, Krankenhaus, Kraftwerk, Hütten) und ruhigere Wegweiser am Bildrand.
// Beides wird nur gezeichnet und nie gespeichert.
'use strict';
let RUI=[],ruiF=null,ruiT=0,ruiX=0,ruiY=0;
const RW=o=>!!o&&(o.id==='rwall'||o.id==='rwin'||o.id==='kwand');
function ruinenSuche(){RUI=[];const z=S.over,W=z.w,k=[],at=(x,y)=>y*W+x;/* nur die Umgebung, die Karte ist riesig */const mx=P?P.x>>4:80,my=P?P.y>>4:80,gr=W>KA,X0=gr?Math.max(0,mx-110):0,X1=gr?Math.min(W,mx+110):W,Y0=gr?Math.max(0,my-110):0,Y1=gr?Math.min(z.h,my+110):z.h;ruiX=mx;ruiY=my;
  for(let y=Y0;y<Y1;y++)for(let x=X0;x<X1;x++){const i=y*W+x;if(!z.o[i]||!RW(O[z.o[i]]))continue;const g=z.g[i];
    for(const h of[5,6,7,8,11])for(let w=6;w<=17;w++){if(w>9&&w<17||(w===17)!==(h===11)||x+w>=W||y+h>=z.h)continue;if(!RW(O[z.o[at(x+w-1,y)]])||!RW(O[z.o[at(x,y+h-1)]])||!RW(O[z.o[at(x+w-1,y+h-1)]]))continue;
      let ok=1,n=0,q=0;for(let b=0;b<h&&ok;b++)for(let a=0;a<w;a++){const j=at(x+a,y+b),e=!a||!b||a===w-1||b===h-1;if(z.g[j]!==g&&!(w===9&&h===8&&[G.CONC,G.DIRT].includes(z.g[j]))||S.fl&&S.fl[j]!=null||(S.ups||[]).some(u=>u.g[j]!==G.VOID)){ok=0;break}if(e){q++;if(RW(O[z.o[j]]))n++}}
      if(ok&&n/q>.6)k.push([w*h,x,y,w,h,O[z.o[i]].id==='kwand'])}}
  k.sort((a,b)=>b[0]-a[0]);for(const[,x,y,w,h,kl]of k){if(RUI.some(r=>x<=r.x1&&x+w>r.x0&&y<=r.y1&&y+h>r.y0))continue;const T_=new Set();for(let b=0;b<h;b++)for(let a=0;a<w;a++)T_.add(at(x+a,y+b));
    RUI.push({f:0,x0:x,y0:y,x1:x+w-1,y1:y+h-1,all:T_,reg:T_,T:T_,feu:null,a:1,ruin:1,art:kl?3:w===9?2:hash(x,y,3)<.6?0:1,key:'r'+S.seed+'|'+(S.wo||0)+'|'+x+'|'+y+'|'+w+'|'+h,s:hash(x,y,7)*1e6|0})}}
function ruinenTakt(dt){if(S.in||!S.over)return;const k=S.over;if(ruiF!==k||hyp((P.x>>4)-ruiX,(P.y>>4)-ruiY)>55){ruiF=k;ruiT=15;ruinenSuche()}else if((ruiT-=dt)<=0){ruiT=15;const alt=new Map(RUI.map(r=>[r.key,r.a]));ruinenSuche();for(const r of RUI)r.a=alt.get(r.key)??1}
  for(const r of RUI){const dx=Math.max(r.x0*T-P.x,0,P.x-(r.x1+1)*T),dy=Math.max(r.y0*T-P.y,0,P.y-(r.y1+1)*T),d=Math.max(dx,dy);if(d>400)continue;let z=1;
    if(S.fz>0)z=0;else if(!dx&&!dy)z=0;else if(build)z=.15;else if(d<18||!dx&&P.y<r.y0*T&&dy<62)z=.35;else for(const e of E)if(e.hp>0&&!e.m.prey&&e.st==='chase'&&r.reg.has(idx(tx(e.x),tx(e.y)))){z=.2;break}
    r.a+=(z-r.a)*Math.min(1,dt*7);if(Math.abs(z-r.a)<.02)r.a=z}}
// Verfall: Löcher mit Balken, fehlende Ziegel, Moos
function verfall(c,r,w,h){const q=RNG(r.s+11),x=c.x,fl=r.art===3,n=Math.max(1,Math.round(w*h/(fl?9000:4200)));
  x.globalCompositeOperation='source-atop';for(let k=0;k<w*h/260;k++){const X=q()*w,Y=q()*h;x.fillStyle=q()<.55?'rgba(30,20,24,.22)':fl?'rgba(255,255,255,.06)':'rgba(255,220,180,.09)';x.fillRect(X|0,Y|0,2+q()*7|0,2+q()*3|0)}
  for(let k=0;k<w/22;k++){const X=q()*w,Y=q()<.5?h*(.15+q()*.2):h*(.6+q()*.35),R_=5+q()*8;for(let m=0;m<R_*7;m++){const a=q()*TAU,d=q()*R_;x.fillStyle=['#5f7f3a','#4b6a32','#7b9a48'][q()*3|0];x.fillRect(X+Math.cos(a)*d*1.5|0,Y+Math.sin(a)*d*.7|0,2,1)}}
  for(let k=0;k<n;k++){const X=w*(.2+q()*.6),Y=h*(.34+q()*.4),A=9+q()*9,B=6+q()*6,p=q()*9;const rand=(X0,Y0)=>{const dx=(X0-X)/A,dy=(Y0-Y)/B;return hyp(dx,dy)+Math.sin(Math.atan2(dy,dx)*5+p)*.16+(hash(X0>>1,Y0>>1,k)-.5)*.2};
    for(let y=Y-B*1.4|0;y<Y+B*1.4;y++)for(let X0=X-A*1.4|0;X0<X+A*1.4;X0++){const d=rand(X0,y);if(d<1.22&&d>=1){x.globalCompositeOperation='source-atop';x.fillStyle='#2a1d1c';x.fillRect(X0,y,1,1)}else if(d<1){x.globalCompositeOperation='destination-out';x.fillStyle='rgba(0,0,0,.93)';x.fillRect(X0,y,1,1)}}
    x.globalCompositeOperation='destination-over';for(let m=-1;m<2;m++){const bx=X+m*8|0;for(let y=Y-B|0;y<Y+B;y++)if(rand(bx,y)<1){x.fillStyle='#6d4a30';x.fillRect(bx,y,2,1)}}for(let X0=X-A|0;X0<X+A;X0++)if(rand(X0,Y|0)<1){x.fillStyle='#8a6040';x.fillRect(X0,Y|0,1,2)}}
  x.globalCompositeOperation='source-over'}
// Flachdach mit Brüstung, Lüftern und Kreuz
function flachDach(r,w,h){const c=cv(w,h),q=RNG(r.s+5),y0=8,y1=h-10,R_=(x,y,a,b,f)=>R(c,x|0,y|0,a|0,b|0,f);const im=c.x.createImageData(w,h);for(let y=y0;y<y1;y++)for(let x=0;x<w;x++){const n=hash(x,y,4),m=vnoise((x>>2)*.24,(y>>2)*.24,r.s%99),v=112+m*22+(n>.93?16:n<.07?-16:0),k=(y*w+x)*4;im.data[k]=v*.97;im.data[k+1]=v;im.data[k+2]=v*.99;im.data[k+3]=255}c.x.putImageData(im,0,0);
  for(let x=0;x<w;x+=48)R_(x,y0,1,y1-y0,'rgba(40,46,54,.35)');for(let y=y0+40;y<y1;y+=44)R_(0,y,w,1,'rgba(40,46,54,.35)');
  R_(0,y0,w,4,'#c9d4d0');R_(0,y0+4,w,2,'#5d6b6a');R_(0,y0,4,y1-y0,'#b7c4c0');R_(4,y0+4,2,y1-y0-4,'rgba(30,36,44,.4)');R_(w-4,y0,4,y1-y0,'#9fadaa');R_(0,y1-6,w,4,'#d9e4e0');R_(0,y1-2,w,4,'#8b9a97');R_(0,y1+2,w,1,'#46908a');R_(0,y1+3,w,2,'rgba(8,10,24,.4)');
  const X=w*.36|0,Y=h*.5|0;for(let y=-26;y<27;y++)for(let x=-26;x<27;x++){const d=hyp(x,y);if(d<26&&d>22.5||Math.abs(x)<6&&Math.abs(y)<17||Math.abs(y)<6&&Math.abs(x)<17){if(hash(x+X,y+Y,6)<.12)continue;R_(X+x,Y+y,1,1,d>21?'#e6ece8':'#c24a3e')}}
  for(const[a,b]of[[.68,.24],[.84,.24],[.72,.7]]){const x=w*a|0,y=h*b|0;R_(x+3,y+4,24,16,'rgba(10,14,26,.35)');R_(x,y-6,22,20,'#6d7a7c');R_(x,y-6,22,3,'#a9b7b6');R_(x+1,y-3,20,10,'#8a9898');for(let k=0;k<4;k++)R_(x+3+k*5,y-1,3,6,'#3a4448');R_(x,y+12,22,2,'#444f52')}return c}
let ruiB=0;
function ruinenMal(L,ox,oy,me){ruiB=0;if(me>0)return;for(const r of RUI){if(r.a<=.01)continue;const x=r.x0*16-2-ox,y=r.y0*16-44-oy,w=(r.x1-r.x0+1)*16+4,h=(r.y1-r.y0+1)*16+32;if(x>REN.vw||y>REN.vh||x+w<0||y+h<0)continue;let c=DACHB.get(r.key);
    if(!c){if(ruiB++)continue;if(r.art===3){c=flachDach(r,w,h);DACHB.set(r.key,c)}else c=dachBild(r);verfall(c,r,w,h-6)}
    L.push([r.y1*16+15.6,12,c,x,y,r.a])}}
// ---------- Wegweiser: Das Hauptziel zeigt bei der Figur, alles andere klein am Bildrand mit Namen ----------
// Höchstens drei Pfeile: Gefahr und Neues zuerst, dann das Nächste. Der Name steht nur kurz da, wenn etwas neu ist oder du nah dran bist.
const PFZ=new Map();let pfG=null;
function pfeilWahl(l,t){if(pfG!==S.gid){pfG=S.gid;PFZ.clear()}const da=new Set();for(const g of l){const k=g.n||g.c;da.add(k);const f=PFZ.get(k);if(f===undefined||f>t)PFZ.set(k,t);const d=hyp(g.x-P.x,g.y-P.y),neu=t-PFZ.get(k)<7,not=g.c==='#ff5a4a';g.na=neu||not||d<330;g.pr=(not?0:neu?1000:2000)+d/10}
  for(const k of PFZ.keys())if(!da.has(k))PFZ.delete(k);return l.sort((a,b)=>a.pr-b.pr).slice(0,3)}
function randPfeile(X,ox,oy,l,t){const vw=REN.vw,vh=REN.vh,q=vw>vh,px=P.x-ox,py=P.y-12-oy,K=q?[.375,.17,.83,.57]:[.11,.31,.89,.565],x0=vw*K[0],y0=vh*K[1],x1=vw*K[2],y1=vh*K[3],B=[];if(px<x0||px>x1||py<y0||py>y1)return;X.font='11px "Kopf",sans-serif';X.textAlign='center';
  const ort=a=>{const c=Math.cos(a),s=Math.sin(a),k=Math.min(c>0?(x1-px)/c:c<0?(x0-px)/c:1e9,s>0?(y1-py)/s:s<0?(y0-py)/s:1e9);return[px+c*k,py+s*k]};
  l=pfeilWahl(l,t);for(const g of l){const dx=g.x-P.x,dy=g.y-P.y+8,d=hyp(dx,dy),gx=g.x-ox,gy=g.y-oy;if(gx>x0&&gx<x1&&gy>y0&&gy<y1)continue;const a=Math.atan2(dy,dx);let x,y;for(let n=0;n<17;n++){[x,y]=ort(a+(n&1?1:-1)*Math.ceil(n/2)*.16);if(!B.some(b=>Math.abs(b[0]-x)<46&&Math.abs(b[1]-y)<23))break}B.push([x,y]);
    x|=0;y|=0;X.globalAlpha=g.na?1:.7;const s=Math.sin(t*3+d*.01)>.4?1:0,ca=Math.cos(a),sa=Math.sin(a);for(let p=0;p<2;p++)for(let m=0;m<5;m++){const w=(5-m)*.6;X.fillStyle=p?g.c:'#1b1a1f';for(let j=-w;j<=w;j+=.5){const X0=x+ca*(m+s)-sa*j|0,Y0=y+sa*(m+s)+ca*j|0;if(p)X.fillRect(X0,Y0,1,1);else X.fillRect(X0-1,Y0-1,3,3)}}
    if(!g.na)continue;const ty=y+14;X.fillStyle='#15141a';for(const[e,f]of[[1,0],[-1,0],[0,1],[0,-1]])X.fillText(g.n||'',x+e,ty+f);X.fillStyle=g.c;X.fillText(g.n||'',x,ty)}X.globalAlpha=1}
