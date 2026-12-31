// Restlicht: Treppenformen. L-Treppe (rechts und links), U-Treppe und Wendeltreppe, jede auf einem einzigen Feld.
// Im Spielstand steht immer die gewöhnliche Treppe 'stair'; z.ts[Feld] merkt sich die Form (fehlt: gerade). Ausbau, Zerfall und Tragwerk gelten dadurch von allein.
'use strict';
// p: Drehpunkt, R: Bahn, W: Weg in Grad, f: Startwinkel, s: gespiegelt, aus: Ausstieg gegenüber der Blickrichtung (Vierteldrehungen). Angaben in Bildpunkten, 16 = 1 Feld.
const TRF={stairl:{k:1,p:[8,-8],R:8,W:90,f:0,s:1,aus:1},stairj:{k:2,p:[8,-8],R:8,W:90,f:0,s:-1,aus:3},stairu:{k:3,p:[0,-8],R:3.6,W:180,f:0,s:1,aus:2},stairw:{k:4,p:[0,0],R:3.6,W:270,f:-90,s:1,aus:1}},TRFK=[null,...Object.values(TRF)],TGR=Math.PI/180;
for(const[k,n,d]of[['stairl','L-Treppe rechts','Unten geradeaus hinein, oben nach rechts hinaus.'],['stairj','L-Treppe links','Unten geradeaus hinein, oben nach links hinaus.'],['stairu','U-Treppe','Dreht sich um: Oben kommst du über dem Eingang heraus.'],['stairw','Wendeltreppe','Dreht sich um einen Pfosten. Oben geht es nach rechts hinaus.']])ob(k,{n,so:1,inn:1,hp:700,bd:{...O[OID.stair].bd},st:1,use:'up',d});
{const N=Object.keys(TRF);BUILDS.splice(BUILDS.indexOf('stair')+1,0,...N);const g=BGRUPPEN.find(g=>g[1].includes('stair'));if(g)g[1].splice(g[1].indexOf('stair')+1,0,...N)}
// Die besonderen Formen tauchen in der Liste erst auf, wenn die erste Treppe steht
const trNeu=k=>!!TRF[k]&&!S.tp&&!(S.st.built.stair>0);
const trForm=(z,i)=>z.ts&&TRFK[z.ts[i]]||null,trBasis=id=>TRF[id]?'stair':id;
// Weltpunkt -> Sicht der Treppe: u nach rechts, v geradeaus
function trUV(F,d,X,Y,px,py){const[a,b]=TRI[d],x=px-X,y=py-Y;return[(-x*b+y*a)*F.s,x*a+y*b]}
// Winkel auf der Bahn, 0 unten bis W oben, knapp darüber hinaus an den Enden
function trWink(F,u,v){let a=Math.atan2(v-F.p[1],F.p[0]-u)/TGR-F.f;const r=(360-F.W)/2;while(a<-r)a+=360;while(a>=360-r)a-=360;return a}
const trOrt=(F,a,R=F.R)=>{const q=(a+F.f)*TGR;return[F.p[0]-R*Math.cos(q),F.p[1]+R*Math.sin(q)]};
// Laufrichtung hinauf, in Grad rechts herum von der Einstiegsrichtung aus
const trLauf=(F,a)=>{a=clamp(a,0,F.W);return F.f?a<45?-a:a>225?360-a:a-90:a};
// Höhe von 0 bis 1. Wer noch daneben steht, zählt mit seinem Standort am Rand, nicht mit den Ecken seines Körpers.
trT=function(d,i,W,px,py,z){const F=z&&trForm(z,i);if(!F)return trTg(d,i,W,px,py);const X=(i%W)*T+8,Y=(i/W|0)*T+8,[u,v]=trUV(F,d,X,Y,clamp(px,X-8,X+8),clamp(py,Y-8,Y+8));return clamp(trWink(F,u,v)/F.W,0,1)};
trAus=function(z,i,d){const F=trForm(z,i),q=TRI[F?(d+F.aus)&3:d];return i+q[0]+q[1]*z.w};
// Steht die Figur vor dem Eingang (oben=0) oder vor dem Ausstieg (oben=1)?
function trTuer(z,i,d,oben){const F=trForm(z,i),q=TRI[oben?(d+F.aus)&3:(d+2)&3],x=P.x-((i%z.w)*T+8),y=P.y-((i/z.w|0)*T+8);return x*q[0]+y*q[1]>7.5&&Math.abs(x*q[1]-y*q[0])<8}
// Beim Betreten an den Anfang der Bahn, das Auge gleitet nach
function trRein(vx,vy){if(S.in||SPR.luft>.1)return;const x=P.x>>4,y=P.y>>4;if(!inZ(x,y))return;const i=idx(x,y),A=hoeheP();for(let f=etagen()-1;f>=0;f--){const z=zone(f),F=O[z.o[i]]?.id==='stair'&&trForm(z,i),h=A-f*EH;if(!F||h<-.3||h>EH+.3)continue;const d=trRicht(f,i);if(d<0)continue;const X=x*T+8,Y=y*T+8,[u0,v0]=trUV(F,d,X,Y,P.x,P.y),soll=clamp(h/EH,0,1)*F.W;if(Math.abs(trWink(F,u0,v0)-soll)<14||h>EH/2&&Math.abs(trWink(F,u0,v0)-soll)>100)return;
  let[u,v]=trOrt(F,soll);u=clamp(u,-7.95,7.95)*F.s;v=clamp(v,-7.95,7.95);const[p,q]=TRI[d],a=P.x,b=P.y;P.x=X+p*v-q*u;P.y=Y+q*v+p*u;SPR.ox=(SPR.ox||0)+(a-P.x)/T;SPR.oy=(SPR.oy||0)+(b-P.y)/T;return}}
// Hinauf und hinunter: Der Stick bestimmt nur vor oder zurück, die Treppe führt herum und dreht den Blick mit
function trSchiene(t,dx,dy,r,m0){const z=zone(t.f),F=trForm(z,t.i),l=hyp(dx,dy);if(l<1e-4)return 0;const W=z.w,X=(t.i%W)*T+8,Y=(t.i/W|0)*T+8,b0=Math.atan2(TRI[t.d][1],TRI[t.d][0]);let[u,v]=trUV(F,t.d,X,Y,P.x,P.y),a=clamp(trWink(F,u,v),0,F.W),R=hyp(u-F.p[0],v-F.p[1]);
  const h=trLauf(F,a),c=Math.cos(Math.atan2(dy,dx)-b0-h*F.s*TGR);if(Math.abs(c)<.2)return 0;const s=l*Math.min(1,Math.abs(c)*1.5)*Math.sign(c),n=a+s/F.R/TGR,raus=q=>m0(P,Math.cos(b0+q*TGR)*Math.abs(s),Math.sin(b0+q*TGR)*Math.abs(s),r);
  if(s>0&&a>=F.W-1.5)return raus(trLauf(F,F.W)*F.s);if(s<0&&a<=1.5)return raus(180);
  a=clamp(n,0,F.W);R+=(F.R-R)*Math.min(1,Math.abs(s)*.3);[u,v]=trOrt(F,a,R);u=clamp(u,-7.95,7.95)*F.s;v=clamp(v,-7.95,7.95);const[p,q]=TRI[t.d];P.x=X+p*v-q*u;P.y=Y+q*v+p*u;EGO.yaw+=(trLauf(F,a)-h)*F.s*TGR;return 0}
{const g0=ghost;ghost=function(){if(!build||build.id!=='stair'&&!TRF[build.id])return g0();const id=build.id;build.id='stair';try{const r=g0();if(r&&!S.in&&O[Z.o[r.i]]?.id==='stair'&&(Z.ts&&Z.ts[r.i]||0)!==(TRF[id]?TRF[id].k:0)&&!/Gebiet/.test(r.why||'')){const da=r.i===idx(tx(P.x),tx(P.y));r.rep=0;r.t='Umbauen';r.ok=!da&&can({holz:4});r.why=r.ok?'':da?'Du stehst im Weg':'Umbauen kostet 4 Holz';r.um=1}return r}finally{if(build)build.id=id}};
 const d0=doBuild;doBuild=function(){if(!build||build.id!=='stair'&&!TRF[build.id])return d0();const id=build.id,g=ghost(),z=Z,k=TRF[id]?TRF[id].k:0;if(g&&g.um){if(!g.ok){SND.fx('no');return say(g.why)}pay({holz:4});if(k)(z.ts=z.ts||{})[g.i]=k;else delete z.ts[g.i];(z.tr=z.tr||{})[g.i]=blickR();build.tx=null;EGO.neu=1;SND.fx('build');UI.dirty=1;SAVE.now(S);return}
   if(g&&g.ok&&!g.rep){if(k)(z.ts=z.ts||{})[g.i]=k;else if(z.ts)delete z.ts[g.i]}build.id='stair';try{d0()}finally{if(build)build.id=id}};
 const w0=weg;weg=function(i){if(Z.ts)delete Z.ts[i];const f=S.in||Z===S.over?0:S.ups.indexOf(Z)+1;if(f&&O[Z.o[i]]?.id==='stairo'){const u=zone(f-1);if(u.ts)delete u.ts[i]}return w0(i)}}
// Wer auf einer Treppe gespeichert hat, steht nach dem Laden wieder auf derselben Stufe statt darunter
{const p0=play;play=function(...a){let t=null;if(S&&S.p&&!S.in&&!S.wo&&S.over){const x=S.p.x,y=S.p.y,f=S.fz||0,z=zone(f),i=(y>>4)*S.over.w+(x>>4);if(z&&f<(S.ups||[]).length&&O[z.o[i]]?.id==='stair')t={x,y,f,z,i}}const r=p0.apply(this,a);if(t&&EGO.on){const d=trRicht(t.f,t.i);if(d>=0){P.x=t.x;P.y=t.y;SPR.h=trT(d,t.i,t.z.w,t.x,t.y,t.z)*EH;SPR.v=SPR.luft=0}}return r}}
// ---------- Aussehen ----------
{const E2=.485,rand=(F,a)=>{const q=(a+F.f)*TGR,c=-Math.cos(q),s=Math.sin(q),x=F.p[0]/16,y=F.p[1]/16;let k=9;if(Math.abs(c)>1e-6)k=Math.min(k,Math.max((E2-x)/c,(-E2-x)/c));if(Math.abs(s)>1e-6)k=Math.min(k,Math.max((E2-y)/s,(-E2-y)/s));return[x+c*k,y+s*k]};
 const ST0=[null,['#a97a4a','#9c6d41','#7a5231'],...[2,3,4].map(t=>STF[t])];
 const form=(o,F,t)=>{const N=t===1?o.A:o.C,[c1,c2,c3]=ST0[t],n=F.W>200?13:F.W>100?11:9,w=F.W/n,P3=(q,y)=>[q[0]*F.s,y,-q[1]],mitte=[F.p[0]/16,F.p[1]/16];
   const fl=(L,nn,c)=>{const A=L[0],B=L[1],C=L[2],e=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],f=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],k=(e[1]*f[2]-e[2]*f[1])*nn[0]+(e[2]*f[0]-e[0]*f[2])*nn[1]+(e[0]*f[1]-e[1]*f[0])*nn[2],M=k<0?[...L].reverse():L,ob=Math.abs(nn[1])>.5,uv=M.flatMap(p=>ob?[p[0]+.5,p[2]+.5]:[p[0]+p[2],p[1]]);N.quad(...M,nn,uv,farb(c))};
   for(let k=0;k<n;k++){const a0=k*w,a1=(k+1)*w,y=(k+1)*EH/n,d=t===1?.07:t===2?.3:.05,u=Math.max(0,y-d),r=t===1||t===2?0:.02;const E=[rand(F,a0+r),rand(F,a1-r)],pts=[mitte,E[0]];for(const ck of[[-E2,-E2],[-E2,E2],[E2,E2],[E2,-E2]]){const an=trWink(F,ck[0]*16,ck[1]*16);if(an>a0+.5&&an<a1-.5)pts.push(ck)}pts.push(E[1]);const c=k%2?c1:c2;
     for(let j=1;j+1<pts.length;j++){const T3=[pts[0],pts[j],pts[j+1],pts[0]];fl(T3.map(p=>P3(p,y)),[0,1,0],c);fl(T3.map(p=>P3(p,u)),[0,-1,0],c3)}
     for(let j=0;j<pts.length;j++){const A=pts[j],B=pts[(j+1)%pts.length],ex=B[0]-A[0],ey=B[1]-A[1],l=Math.hypot(ex,ey);if(l<.01)continue;const cx=pts.reduce((s,p)=>s+p[0],0)/pts.length,cy=pts.reduce((s,p)=>s+p[1],0)/pts.length;let nx=ey/l,ny=-ex/l;if(nx*(A[0]-cx)+ny*(A[1]-cy)<0){nx=-nx;ny=-ny}fl([P3(A,u),P3(B,u),P3(B,y),P3(A,y)],[nx*F.s,0,-ny],j?c3:c2)}
     // Wange am äußeren Rand und Stütze unter jeder dritten Stufe
     if(t!==2&&k%3===2&&y>.6){const q=rand(F,(a0+a1)/2),x=q[0]*.96*F.s,zz=-q[1]*.96;t===1?o.w(x-.03,0,zz-.03,x+.03,u,zz+.03,'#6b452a',1):o.r([x,0,zz],[x,u,zz],.022,.022,c3,7)}}
   // Mittelpfosten
   if(F.k>2){const x=mitte[0]*F.s,zz=-mitte[1]+(F.k===3?-.03:0),h=F.k===4?EH+.9:EH;t===1?o.w(x-.05,0,zz-.05,x+.05,h,zz+.05,'#6b452a',1):o.r([x,0,zz],[x,h,zz],.05,.05,c3,10)}else t===1?o.w(mitte[0]*F.s-(F.s>0?.09:0),0,-mitte[1]-.09,mitte[0]*F.s+(F.s>0?0:.09),EH,-mitte[1],'#6b452a',1):o.r([mitte[0]*F.s*.92,0,-mitte[1]*.92],[mitte[0]*F.s*.92,EH,-mitte[1]*.92],.045,.045,c3,10)};
 for(const id in TRF){const F=TRF[id];for(let t=1;t<5;t++)MOEBB['trf'+F.k+t]=o=>form(o,F,t);}
 const t0=EGO.teile;EGO.teile=function(id,...r){const F=TRF[id];return F?M3['trf'+F.k+1]||(M3['trf'+F.k+1]=moebelM('trf'+F.k+1)):t0.call(this,id,...r)};
 const d0=EGO.ding;EGO.ding=function(o,z,i,x,y,y0,d,neu,f){if(o.id==='stairo'&&!S.in)return;const F=!S.in&&o.id==='stair'&&trForm(z,i);if(!F)return d0.call(this,o,z,i,x,y,y0,d,neu,f);const pq=this.pops&&this.pops.get(f*1e8+i);if(pq!=null)y0+=(1-pq)*(1-pq)*.5;
   const n='trf'+F.k+(z.bs&&z.bs[i]||1),L=M3[n]||(M3[n]=moebelM(n)),a=Math.max(0,trRicht(f,i))*Math.PI/2;L.forEach((q,k)=>this.rein(this.topf(n+'_'+k,q.g,q.s,{st:1,max:16}),this.dreh(a,x+.5,y0,y+.5)))};
 const g0=EGO.geist;EGO.geist=function(...r){g0.apply(this,r);if(build&&TRF[build.id]&&this.gm)for(const k in this.gm)if(k.startsWith('g'+build.id))this.gm[k].rotation.y=-blickR()*Math.PI/2};
 const b0=gartenBilder;gartenBilder=function(){b0();const c=cv(16,18);for(let k=0;k<6;k++)R(c,1,15-k*3,14,3,k%2?'#a97a4a':'#7a5231');for(const id in TRF)SP[id]=[c]}}
