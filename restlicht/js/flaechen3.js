// Restlicht: Oberseiten großer Dinge (Schiffe, Fahrzeuge, Container, Bunker). Aus dem gezeichneten Modell wird ein Höhenraster,
// darauf kann man stehen und mit dem Hubschrauber landen. Nichts davon wird gespeichert.
'use strict';
const OBF={da:new Map(),form:new Map(),W:.2};
// Höhenraster einer Form: höchste Fläche je Zelle, dünne Masten und Seile fallen heraus
function obForm(id,v){const k=id+v+(id==='kutter'?'|'+(S.sch&&S.sch.f?7:schN()):''),da=OBF.form.get(k);if(da)return da;const L=EGO.teile(id,v,0);if(!L||!L.length)return null;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of L){q.g.computeBoundingBox();const b=q.g.boundingBox,o=q.zb||0;x0=Math.min(x0,b.min.x);x1=Math.max(x1,b.max.x);z0=Math.min(z0,b.min.z+o);z1=Math.max(z1,b.max.z+o)}
  const W=OBF.W,n=clamp(Math.ceil((x1-x0)/W),1,220),m=clamp(Math.ceil((z1-z0)/W),1,220),H=new Float32Array(n*m);
  for(const q of L){const p=q.g.attributes.position.array,ix=q.g.index&&q.g.index.array,N=ix?ix.length:p.length/3,o=q.zb||0;for(let t=0;t+2<N;t+=3){const a=(ix?ix[t]:t)*3,b=(ix?ix[t+1]:t+1)*3,c=(ix?ix[t+2]:t+2)*3,ax=(p[a]-x0)/W-.5,az=(p[a+2]+o-z0)/W-.5,bx=(p[b]-x0)/W-.5,bz=(p[b+2]+o-z0)/W-.5,cx=(p[c]-x0)/W-.5,cz=(p[c+2]+o-z0)/W-.5,det=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(det)<1e-7)continue;
    for(let y=Math.max(0,Math.ceil(Math.min(az,bz,cz))),Y=Math.min(m-1,Math.floor(Math.max(az,bz,cz)));y<=Y;y++)for(let x=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),X=Math.min(n-1,Math.floor(Math.max(ax,bx,cx)));x<=X;x++){const u=((bz-cz)*(x-cx)+(cx-bx)*(y-cz))/det,w=((cz-az)*(x-cx)+(ax-cx)*(y-cz))/det;if(u<0||w<0||u+w>1)continue;const h=u*p[a+1]+w*p[b+1]+(1-u-w)*p[c+1];if(h>H[y*n+x])H[y*n+x]=h}}}
  // Einzelne Zellen, die weit über alle Nachbarn ragen, sind Stangen: auf Nachbarhöhe kappen
  const K=H.slice();for(let y=0;y<m;y++)for(let x=0;x<n;x++){const l=[];for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if((a||b)&&x+a>=0&&y+b>=0&&x+a<n&&y+b<m)l.push(H[(y+b)*n+x+a]);l.sort((a,b)=>b-a);const g=l[Math.min(3,l.length-1)]||0;if(H[y*n+x]>g+.5)K[y*n+x]=g}
  const f={x0,z0,n,m,H:K,R:Math.max(hyp(x0,z0),hyp(x1,z1),hyp(x0,z1),hyp(x1,z0)),max:K.reduce((a,b)=>Math.max(a,b),0)};if(OBF.form.size>90)OBF.form.clear();OBF.form.set(k,f);return f}
const obBaum=o=>!!o&&(o.tl==='axe'&&!!o.big||o.id==='palme'||o.id==='dead');
// Treppen, Leitern und Luken haben ihre eigene Höhe, sie sind kein Hindernis
const obGilt=o=>!!o&&o.so&&!/^(stairo?|[wr]leiter|okiste|lukeo?)$/.test(o.id)&&!o.wall&&!o.win&&o.use!=='door'&&!obBaum(o)&&o.tl!=='axe'&&!o.flat&&!niedrig(o);
// Höchste Oberseite an einem Punkt, die nicht über lim liegt
function obTop(px,py,lim=1e3){if(S.in||S.wo||!EGO.on)return 0;let h=0;const X=px/T,Y=py/T;for(const[k,r]of OBF.da){const dx=X-r.x,dz=Y-r.z;if(dx>14||dx<-14||dz>14||dz<-14)continue;const z=r.f?S.ups&&S.ups[r.f-1]:S.over;if(!z||O[z.o[r.i]]?.id!==r.id){OBF.da.delete(k);continue}const f=obForm(r.id,r.v);if(!f||hyp(dx,dz)>f.R*r.s+.2)continue;const x=((r.c*dx-r.q*dz)/r.s-f.x0)/OBF.W|0,y=((r.q*dx+r.c*dz)/r.s-f.z0)/OBF.W|0;if(x<0||y<0||x>=f.n||y>=f.m)continue;const t=f.H[y*f.n+x]*r.s;if(t>.12&&r.y+t<=lim&&r.y+t>h)h=r.y+t}return h}
// Beim Zeichnen merken, wo ein großes Ding wirklich steht
{const d0=EGO.ding;EGO.ding=function(o,z,i,x,y,y0,d,neu,f){if(S.in||S.wo||!obGilt(o))return d0.apply(this,arguments);const e=this.dreh;let m=null;this.dreh=function(...a){m=m||a;return e.apply(this,a)};try{return d0.apply(this,arguments)}finally{this.dreh=e;if(m){const c=Math.cos(m[0]),q=Math.sin(m[0]);if(OBF.s!==S){OBF.s=S;OBF.da.clear()}if(OBF.da.size>900)for(const[k,r]of OBF.da)if(hyp(r.x-P.x/T,r.z-P.y/T)>45)OBF.da.delete(k);OBF.da.set(f*1e8+i,{id:o.id,v:dingV(o,x,y),i,f,x:m[1],y:y0,z:m[3],c,q,s:m[4]||1})}}};
 // Stehen: wer von oben kommt, bleibt auf dem Ding
 const f0=flaecheAn;flaecheAn=function(px,py,A,mitte){const h=f0(px,py,A,mitte);return A>.6&&!S.in&&!S.wo?Math.max(h,obTop(px,py,A+.45)):h};
 const s0=solidAt;solidAt=function(px,py,mob){if(!mob&&EGO.on&&SPR.wer===P&&!S.in&&!S.wo){const A=hoeheP();if(A>.6){const x=px>>4,y=py>>4;if(inZ(x,y)){const i=idx(x,y),o=O[S.over.o[i]],u=S.ups&&S.ups[Math.min(S.ups.length,Math.floor((A+.6)/EH))-1];if(o&&o.so&&!(u&&u.g[i]!==G.VOID)){if(obBaum(o)){if(A>6)return false}else if(!o.wall&&!o.win&&o.use!=='door'&&!niedrig(o)&&(obGilt(o)||o.id==='sperr'))return obTop(px,py)>A+.45||!OBF.da.size&&s0(px,py,mob)}}}}return s0(px,py,mob)}}

// ---------- Stellfläche für den Hubschrauber ----------
// h Höhe der Fläche, auf der er steht · ok tragfähig · m so hoch muss er mindestens fliegen · un wie uneben
const HPKT=[];for(const u of[-1.2,-.6,0,.6,1.1])for(const v of[-.8,0,.8])HPKT.push([u,v]);
function heliStand(x,y,a=S.heli?S.heli.a:0){const z=S.over,W=z.w,c=Math.cos(a),s=Math.sin(a);let h=0,lo=1e9,nass=0,baum=0;const X=x>>4,Y=y>>4;
  if(!EGO.on){const m=heliBoden(x,y);return{h:0,ok:m<.1,m,un:0,nass:0,baum:0}}
  for(let b=-2;b<3&&!baum;b++)for(let q=-2;q<3;q++){if(X+q<0||Y+b<0||X+q>=W||Y+b>=z.h)continue;const o=O[z.o[(Y+b)*W+X+q]];if(obBaum(o)&&hyp((X+q+.5)-x/T,(Y+b+.5)-y/T)<1.9){baum=1;break}}
  const Z0=Z,F=S.fz;Z=z;S.fz=0;try{for(const[u,v]of HPKT){const px=x+(c*u-s*v)*T,py=y+(s*u+c*v)*T,qx=px>>4,qy=py>>4;if(qx<0||qy<0||qx>=W||qy>=z.h)continue;const i=qy*W+qx,o=O[z.o[i]];let q=flaecheAn(px,py,1e3);
      if(o&&o.hoch)q=Math.max(q,3.4);else if(o&&o.so&&q<.05&&!obBaum(o)&&obGilt(o)&&!OBF.da.has(i)&&!OBF.da.size)q=o.big?3.4:1.4;
      if(q<.05&&(z.g[i]===G.WATER&&!RD.has(i)||z.g[i]===G.LAVA)){nass++;continue}h=Math.max(h,q);lo=Math.min(lo,q)}}finally{Z=Z0;S.fz=F}
  const ok=!baum&&nass<=5;return{h,ok,m:baum?Math.max(h,5.6):nass>5?Math.max(h,.7):h,un:lo>1e8?0:h-lo,nass,baum}}
// Bester Landeplatz in der Nähe: nah und möglichst eben
function heliPlatz(w,R=26){let b=null,bk=1e9;const u=heliStand(w.x,w.y).h;for(let r=0;r<=R&&r<bk;r++){const n=r?Math.max(8,r*4):1;for(let k=0;k<n;k++){const a=k/n*TAU,x=w.x+Math.cos(a)*r*T,y=w.y+Math.sin(a)*r*T;if(x<64||y<64||x>(S.over.w-4)*T||y>(S.over.h-4)*T)continue;const s=heliStand(x,y);if(!s.ok||s.h>w.h+.4)continue;const q=r+s.un*7+(s.un>.6?6:0)+Math.max(0,u-s.h)*.4+s.nass*.6;if(q<bk){bk=q;b={x,y,h:s.h}}}}return b}
