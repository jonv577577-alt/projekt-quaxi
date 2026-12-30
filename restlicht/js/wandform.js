// Restlicht: Wände mit echter Tiefe. Eigene Form je Ausbaustufe:
// Holz = versetzte Bretter mit Strebe, Stein = einzelne Blöcke, Metall = gewelltes Blech im Rahmen, Hochwertig = Platten mit Rippen
{const w0=wandTeil,EIG={wall1:1,wall2:1,wall3:1,wall4:1};
 const bau=(id,st)=>{const d=wandBild(id)[1][0],N=new Netz(),r=RNG(id.charCodeAt(4)*7+st.charCodeAt(0));
  const uv=(x0,x1,y0,y1)=>({v:[x0+.5,y0/EH,x1+.5,y1/EH],h:[.5-x1,y0/EH,.5-x0,y1/EH],r:[.1,y0/EH,.3,y1/EH],l:[.1,y0/EH,.3,y1/EH],o:[x0+.5,.5,x1+.5,.56],u:[x0+.5,.5,x1+.5,.56]});
  const kl=(x0,x1,y0,y1,t,c)=>N.box(x0,y0,-t,x1,y1,t,uv(x0,x1,y0,y1),c),hell=(a,b)=>{const q=a+r()*b;return[q,q,q]};
  if(st==='p'){const q=d+.05;if(id==='wall2')for(let k=0;k<6;k++){const e=(k&1?.018:0),y=k*EH/6;N.box(-q+e,y+.008,-q+e,q-e,y+EH/6-.004,q-e,{a:[.1,y/EH,.42,(y+EH/6)/EH],o:[.1,.4,.3,.5],u:0},hell(.78,.2))}
   else{N.box(-q,0,-q,q,EH+.01,q,{a:[.1,0,.3,1],o:[.1,.4,.3,.5],u:0},id==='wall1'?[.7,.66,.62]:[.72,.74,.76]);if(id!=='wall1')for(const y of[.08,EH-.16])N.box(-q-.014,y,-q-.014,q+.014,y+.09,q+.014,{a:[.1,.1,.4,.14]},[.62,.64,.66])}return N}
  if(st==='k'){const U=.82,OB=1.78,S1=.36,stk=(y0,y1,t,c,lu=0)=>{const T1=(p,q,x0,x1)=>{if(q-p>.01)kl(x0+lu,x1-lu,p,q,t,c)};T1(y0,Math.min(y1,U),-.5,.5);T1(Math.max(y0,OB),y1,-.5,.5);const p=Math.max(y0,U),q=Math.min(y1,OB);T1(p,q,-.5,-S1);T1(p,q,S1,.5)};
   stk(0,EH,d-.04,[.42,.4,.38]);
   if(id==='wall3')for(let k=0;k<20;k++){const x=-.5+k*.05,t=d-.012+(k&1?.014:-.014),c=k&1?[1,1,1]:[.72,.72,.72];if(x+.05<=-S1+.001||x>=S1-.001)kl(x,x+.05,0,EH,t,c);else{kl(x,x+.05,0,U,t,c);kl(x,x+.05,OB,EH,t,c)}}
   else{const n={wall1:9,wall2:7,wall4:3}[id],h=EH/n;for(let k=0;k<n;k++)stk(k*h+.007,(k+1)*h-.007,d-.012+r()*.026,hell(.78,.24),.004)}
   const c=id==='wall1'?[.66,.62,.58]:id==='wall2'?[.6,.58,.55]:[.5,.5,.52],F=d+.045;for(const[x0,x1,y0,y1]of[[-.42,.42,U-.05,U+.03],[-.42,.42,OB-.03,OB+.05],[-.42,-.34,U,OB],[.34,.42,U,OB]])kl(x0,x1,y0,y1,F,c);kl(-.02,.02,U,OB,d*.5,c);kl(-.36,.36,1.29,1.32,d*.5,c);return N}
  const a=st==='o'?0:-.5,b=a+.5,L=st==='o'?.43:-.5; // L: Außenpfosten
  if(id==='wall1'){kl(a,b,0,EH,d-.05,[.34,.31,.28]);const n=9,h=EH/n;for(let k=0;k<n;k++){const t=d-.012+r()*.026;kl(a,b,k*h+.006,(k+1)*h-.006,t,hell(.76,.26))}
   for(const s of[1,-1]){const z0=s*(d+.008),z1=s*(d+.045),x=q=>a+q*.5,A=st==='o'?[0,1]:[1,0],y0=.16,y1=EH-.16,w=.075;const P=[[x(A[0]),y0-w],[x(A[0]),y0+w],[x(A[1]),y1+w],[x(A[1]),y1-w]];const f=(z,q)=>P.map(p=>[p[0],p[1],z]);const v=f(z1);
     const seit=(p,q,no)=>N.quad([p[0],p[1],z0],[q[0],q[1],z0],[q[0],q[1],z1],[p[0],p[1],z1],no,[0,.1,1,.1,1,.13,0,.13],[[.6,.55,.5],[.6,.55,.5],[.6,.55,.5],[.6,.55,.5]]);
     const c=[.8,.74,.68],re=(st==='o')===(s>0);N.quad(...(re?[v[0],v[3],v[2],v[1]]:[v[0],v[1],v[2],v[3]]),[0,0,s],re?[0,.02,1,.02,1,.1,0,.1]:[0,.02,0,.1,1,.1,1,.02],[c,c,c,c]);
     if(re){seit(P[2],P[1],[0,1,0]);seit(P[0],P[3],[0,-1,0])}else{seit(P[1],P[2],[0,1,0]);seit(P[3],P[0],[0,-1,0])}}
   kl(a,b,0,.12,d+.05,[.66,.62,.58]);kl(a,b,EH-.12,EH,d+.05,[.66,.62,.58]);kl(L,L+.07,.12,EH-.12,d+.055,[.72,.67,.62])}
  else if(id==='wall2'){kl(a,b,0,EH,d-.04,[.42,.4,.38]);const n=7,h=EH/n;for(let k=0;k<n;k++){const q=.16+r()*.2,X=[a,a+q,b];for(let j=0;j<2;j++){const t=d-.012+r()*.034;kl(X[j]+(j?.007:.002),X[j+1]-(j?.002:.007),k*h+.007,(k+1)*h-.007,t,hell(.82,.24))}}}
  else if(id==='wall3'){const n=20,am=.02,z=q=>d-.03+am*Math.cos(q/n*TAU*5);for(const s of[1,-1])for(let k=0;k<n;k++){const x0=a+k*.5/n,x1=x0+.5/n,g=z(k),h=z(k+1),nx=(g-h)/(.5/n),l=Math.hypot(nx,1),no=[nx/l,0,s/l],c0=.72+.3*(g-d+.05)/(.04),c1=.72+.3*(h-d+.05)/(.04),C0=[c0,c0,c0],C1=[c1,c1,c1],u0=x0+.5,u1=x1+.5;
     if(s>0)N.quad([x0,0,g],[x1,0,h],[x1,EH,h],[x0,EH,g],no,[u0,0,u1,0,u1,1,u0,1],[C0,C1,C1,C0]);else N.quad([x1,0,-h],[x0,0,-g],[x0,EH,-g],[x1,EH,-h],no,[u1,0,u0,0,u0,1,u1,1],[C1,C0,C0,C1])}
   const c=[.5,.46,.44];kl(a,b,0,.09,d+.02,c);kl(a,b,EH-.09,EH,d+.02,c);kl(a,b,EH/2-.04,EH/2+.04,d+.012,c);kl(L,L+.07,.09,EH-.09,d+.024,c);
   for(const s of[1,-1])for(const y of[.045,EH/2,EH-.045])for(let k=0;k<3;k++){const x=a+.1+k*.15,z0=s*(d+(y===EH/2?.012:.02));N.box(x-.012,y-.012,Math.min(z0,z0+s*.014),x+.012,y+.012,Math.max(z0,z0+s*.014),{a:[.12,.4,.16,.42]},[1.2,1.16,1.1])}}
  else{kl(a,b,0,EH,d-.03,[.4,.42,.45]);const n=3,h=EH/n;for(let k=0;k<n;k++)kl(a+.014,b-.014,k*h+.016,(k+1)*h-.016,d+(k===1?.012:0),hell(.86,.16));const c=[.6,.62,.66];kl(L,L+.07,0,EH,d+.045,c);for(const y of[h,2*h])kl(a,b,y-.045,y+.045,d+.036,c);kl(a,b,0,.08,d+.036,c);kl(a,b,EH-.08,EH,d+.036,c);
   for(const s of[1,-1])for(const y of[h,2*h])for(let k=0;k<3;k++){const x=a+.1+k*.15,z0=s*(d+.036);N.box(x-.018,y-.018,Math.min(z0,z0+s*.018),x+.018,y+.018,Math.max(z0,z0+s*.018),{a:[.12,.4,.16,.42]},[1.15,1.17,1.2])}}
  return N};
 wandTeil=function(id,st){if(!EIG[id])return w0(id,st);const K='wt'+id+st;return M3[K]||(M3[K]={g:bau(id,st).fertig(),s:wandStoff(id)})}}
