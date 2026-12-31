// Restlicht: das Bild der großen Karte. Eine Farbtafel für alles, glatte Küsten, Höhenschatten, Wald als Baumkronen.
// Die Übersicht (mapc) ist einmal gerechnet; über dem sichtbaren Ausschnitt liegt ein scharfes Bild (mapn), das nach jedem Schieben neu entsteht, stückweise.
'use strict';
const KBD={F:{},WT:[38,72,92],WF:[92,146,156],id:0,
 land(t){return this.F[t]||this.F[G.GRASS]},
 // Geländeschatten: Licht von links oben über sanfte Hügel, solange das Gelände noch nicht gerechnet ist
 hoch(x,y){return vnoise(x*.021,y*.021,41)*1.5+vnoise(x*.06,y*.06,42)*.55+vnoise(x*.17,y*.17,43)*.16},
 relief(x,y,t){if(RL.H&&RL.S===S.over){/* die echten Berge und Täler */const g=(RL.h(x+4,y+4)-RL.h(x-4,y-4))/11.3;return clamp(1+g*(t===G.SNOW?1.25:1.7)+(vnoise(x*.17,y*.17,43)-.5)*.05,.48,1.36)}const h=this.hoch(x,y),v=(this.hoch(x-2.2,y-2.2)-h)*(t===G.ROCK?-3.4:t===G.SNOW?-1.7:-2.1);return clamp(1+v,.66,1.3)},
 // Wassertiefe: 0 am Ufer, 1 ab sechs Feldern
 tief(z,x,y){for(let r=1;r<7;r++)for(const[a,b]of[[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]]){const X=x+a|0,Y=y+b|0;if(X>=0&&Y>=0&&X<z.w&&Y<z.h&&z.g[Y*z.w+X]!==G.WATER)return(r-1)/6}return 1},
 // Übersicht: Mittel über F × F Felder, Straßen und Mauern bleiben sichtbar
 gross(z){const w=this.neben(z);while(w.b<w.n)this.zeile(z,w,w.b++);w.c.x.putImageData(w.im,0,0);return w.c},
 // Entsteht schon beim Spielen nebenher, Zeile für Zeile, damit die Karte sofort aufgeht
 neben(z){if(this.ng&&this.ng.z===z)return this.ng;const F=Math.max(1,Math.ceil(z.w/1100)),n=Math.ceil(z.w/F),c=cv(n,n);return this.ng={z,F,n,c,im:c.x.createImageData(n,n),b:0}},
 zeile(z,{F,n,im},b){const d=im.data,FF=F*F;for(let a=0;a<n;a++){let r=0,g=0,l=0,w=0,st=0,ha=0,ba=0,m=0,lt=0;for(let v=0;v<F;v++)for(let u=0;u<F;u++){const x=a*F+u,y=b*F+v;if(x>=z.w||y>=z.h){w++;continue}const i=y*z.w+x,t=z.g[i],o=O[z.o[i]];if(t===G.WATER){w++;continue}if(o&&o.wall)ha++;else if(o&&o.tl==='axe'&&o.so)ba++;if(t===G.ROAD||t===G.WOOD&&!o){st++;continue}const q=this.land(t);r+=q[0];g+=q[1];l+=q[2];m++;lt=t}
   const k=(b*n+a)*4,X=a*F+F/2,Y=b*F+F/2;let q;if(m){const s=this.relief(X,Y,lt)*(1-.3*ba/FF);q=[r/m*s,g/m*s,l/m*s]}else q=null;
   if(w){const t=w===FF?this.tief(z,X,Y):0,W=[0,1,2].map(i=>lerp(this.WF[i],this.WT[i],t)),u=w/FF;q=q?q.map((x,i)=>lerp(x*.82,W[i],u)):W}
   if(st&&w<FF){const u=Math.min(1,.45+st/F*.4);q=(q||[214,199,158]).map((x,i)=>lerp(x,[224,208,166][i],u))}if(ha)q=[70,62,58];
   d[k]=q[0];d[k+1]=q[1];d[k+2]=q[2];d[k+3]=255}},
 // Vorrechnung je Feld für einen Ausschnitt: geglättete Landfarbe, Wasser, Uferabstand, Straße; der Schatten liegt auf einem gröberen Netz
 felder(z,x0,y0,x1,y1){const w=x1-x0,h=y1-y0,N=w*h,c=new Float32Array(N*3),wa=new Uint8Array(N),st=new Uint8Array(N),di=new Float32Array(N),W=z.w,H=z.h,g=(x,y)=>x<0||y<0||x>=W||y>=H?G.WATER:z.g[y*W+x];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x+x0,Y=y+y0,k=y*w+x,t=g(X,Y);if(t===G.WATER){wa[k]=1;di[k]=9}else if(t===G.ROAD||t===G.WOOD&&!z.o[Y*W+X]&&(g(X-2,Y)===G.WATER||g(X+2,Y)===G.WATER||g(X,Y-2)===G.WATER||g(X,Y+2)===G.WATER))st[k]=1;let r=0,q=0,l=0,m=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const e=g(X+a,Y+b);if(e===G.WATER||e===G.ROAD)continue;const f=this.land(e),u=a||b?1:2;r+=f[0]*u;q+=f[1]*u;l+=f[2]*u;m+=u}if(!m){const f=this.land(G.GRASS);r=f[0];q=f[1];l=f[2];m=1}c[k*3]=r/m;c[k*3+1]=q/m;c[k*3+2]=l/m}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=y*w+x;if(!di[k])continue;let d=di[k];if(x)d=Math.min(d,di[k-1]+1);if(y){d=Math.min(d,di[k-w]+1);if(x)d=Math.min(d,di[k-w-1]+1.41);if(x<w-1)d=Math.min(d,di[k-w+1]+1.41)}di[k]=d}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const k=y*w+x;if(!di[k])continue;let d=di[k];if(x<w-1)d=Math.min(d,di[k+1]+1);if(y<h-1){d=Math.min(d,di[k+w]+1);if(x)d=Math.min(d,di[k+w-1]+1.41);if(x<w-1)d=Math.min(d,di[k+w+1]+1.41)}di[k]=d}
  const Q=3,rw=(w/Q|0)+2,rh=(h/Q|0)+2,re=new Float32Array(rw*rh);for(let y=0;y<rh;y++)for(let x=0;x<rw;x++){const X=x0+x*Q,Y=y0+y*Q;re[y*rw+x]=this.relief(X,Y,g(X,Y))}
  return{x0,y0,w,h,c,wa,st,di,Q,rw,re}},
 // Ein Bildpunkt an der Stelle fx,fy (in Feldern); p = Felder je Bildpunkt
 punkt(z,f,fx,fy,p,aus,n){const x=fx-.5-f.x0,y=fy-.5-f.y0,X=x|0,Y=y|0,u=x-X,v=y-Y,k=Y*f.w+X,a=(1-u)*(1-v),b=u*(1-v),c=(1-u)*v,d=u*v,w=f.w,wf=f.wa[k]*a+f.wa[k+1]*b+f.wa[k+w]*c+f.wa[k+w+1]*d;
  if(wf>.5){const t=Math.min(1,Math.max(0,(f.di[k]*a+f.di[k+1]*b+f.di[k+w]*c+f.di[k+w+1]*d-.6)/6)),s=wf<.62?1.16:1;for(let i=0;i<3;i++)aus[n+i]=(this.WF[i]+(this.WT[i]-this.WF[i])*t)*s;return}
  const qx=(x+.5)/f.Q,qy=(y+.5)/f.Q,A=qx|0,B=qy|0,e=qx-A,h=qy-B,m=B*f.rw+A;let s=(f.re[m]*(1-e)+f.re[m+1]*e)*(1-h)+(f.re[m+f.rw]*(1-e)+f.re[m+f.rw+1]*e)*h;if(wf>.18)s*=.82;
  const C=f.c,j=k*3,i=(k+w)*3;let r=(C[j]*a+C[j+3]*b+C[i]*c+C[i+3]*d)*s,g=(C[j+1]*a+C[j+4]*b+C[i+1]*c+C[i+4]*d)*s,l=(C[j+2]*a+C[j+5]*b+C[i+2]*c+C[i+5]*d)*s;
  const st=f.st[k]*a+f.st[k+1]*b+f.st[k+w]*c+f.st[k+w+1]*d;if(st>.5)r=222,g=206,l=166;else if(st>.3)r*=.66,g*=.66,l*=.66;
  // Gegenstände des Feldes selbst
  const tx=Math.floor(fx),ty=Math.floor(fy);if(tx>=0&&ty>=0&&tx<z.w&&ty<z.h){const o=O[z.o[ty*z.w+tx]];if(o){if(o.wall||o.use==='door'||o.st&&!o.tl){if(o.st)r=224,g=158,l=62;else r=62,g=55,l=52}else if(o.tl==='axe'&&o.so&&o.id!=='bush'){const nd=/pine|eis|tanne/.test(o.id);if(p>.4){r=r*.9+(nd?44:72)*.1;g=g*.9+(nd?72:98)*.1;l=l*.9+5}else{const H=hash(tx,ty,7),cx=tx+.5+(H-.5)*.4,cy=ty+.5+(hash(tx,ty,8)-.5)*.4,E=hyp(fx-cx,fy-cy),R=.36+H*.16;if(E<R){const q=1.12-((fx-cx)+(fy-cy))*.75-(E>R-.12?.22:0);r=(nd?44:72)*q;g=(nd?72:98)*q;l=(nd?52:46)*q}else if(hyp(fx-cx-.16,fy-cy-.16)<R)r*=.72,g*=.72,l*=.72}}else if(p<=.4&&o.tl==='pick'&&o.so){if(hyp(fx-tx-.5,fy-ty-.5)<.36){const q=1.15-((fx-tx)+(fy-ty)-1)*.6;r=132*q;g=130*q;l=126*q}}}}
  aus[n]=r;aus[n+1]=g;aus[n+2]=l},
 // Scharfer Ausschnitt; läuft in kleinen Stücken und bricht ab, sobald weitergeschoben wird
 scharf(){const g=document.querySelector('.gk'),n=$('mapn');if(!g||!n)return;const id=++this.id,i=g.firstElementChild,z=S.over,B=i.clientWidth,w=Math.min(g.clientWidth,B),h=Math.min(g.clientHeight,B),q=1.3,x0=(g.scrollLeft-i.clientLeft)/B*z.w,y0=(g.scrollTop-i.clientTop)/B*z.w,bw=w/B*z.w,bh=h/B*z.w,p=bw/(w*q);/* Karte ist schon wieder zu */if(!(w>0&&h>0))return;
  if(p>.9){n.style.opacity=0;return}const N=Math.round(bw/p),M=Math.round(bh/p),im=new ImageData(N,M),d=im.data;let y=0,f=null;
  const los=()=>{if(id!==this.id||UI.p!=='map'||!n.isConnected)return;const t=performance.now();if(!f)f=this.felder(z,Math.floor(x0)-2,Math.floor(y0)-2,Math.ceil(x0+bw)+3,Math.ceil(y0+bh)+3);while(y<M&&performance.now()-t<12){const fy=y0+(y+.5)*p;let k=y*N*4;for(let x=0;x<N;x++,k+=4){this.punkt(z,f,x0+(x+.5)*p,fy,p,d,k);d[k+3]=255}y++}
   if(y<M)return requestAnimationFrame(los);n.width=N;n.height=M;n.getContext('2d').putImageData(im,0,0);Object.assign(n.style,{left:x0/z.w*100+'%',top:y0/z.w*100+'%',width:bw/z.w*100+'%',height:bh/z.w*100+'%',opacity:1})};los()},
 bald(){clearTimeout(this.zt);this.zt=setTimeout(()=>this.scharf(),110)}};
{const f=(t,...c)=>KBD.F[t]=c;f(G.GRASS,124,136,82);f(G.FOREST,92,112,70);f(G.DIRT,142,120,88);f(G.SAND,206,186,138);f(G.SNOW,222,228,230);f(G.ROCK,128,122,116);f(G.MUD,104,90,68);f(G.CONC,150,148,142);f(G.WOOD,150,116,78);f(G.MOOS,96,108,80);f(G.LAVA,196,74,36);f(G.DUNG,92,94,100);f(G.VOID,24,26,30);
 KZ.push(1500);
 NAVI.gross=function(){const z=S.over;if(this.gz===z&&this.gc)return this.gc;this.gz=z;return this.gc=KBD.gross(z)};
 karteMal=function(){const c=$('mapc'),x=c.getContext('2d'),n=$('mapn');if(!n)return x.drawImage(Z.lvl?REN.mapCanvas():NAVI.karte(1),0,0);x.drawImage(NAVI.gross(),0,0);n.style.opacity=0;karteHin();KBD.scharf()};
 const h0=karteHin;karteHin=function(m){h0(m);const g=document.querySelector('.gk');if(!g)return;const s=g.onscroll;g.onscroll=e=>{s&&s(e);KBD.bald()}};
 const z0=karteZoom;karteZoom=function(d){z0(d);const n=$('mapn');if(n)n.style.opacity=0;KBD.bald()}
 let t=0;const u0=update;update=function(dt){u0(dt);if(!S||!S.over.kf||NAVI.gz===S.over&&NAVI.gc||(t+=dt)<.12)return;t=0;const w=KBD.neben(S.over),e=performance.now();while(w.b<w.n&&performance.now()-e<1.5)KBD.zeile(S.over,w,w.b++)}}
