// Restlicht: zerstörte Stadthäuser. Über dem Erdgeschoss steht der Rest des oberen Stockwerks: zackige Mauerkronen,
// Fensterhöhlen mit Sturz und Bank, geborstene Decke, Balken, Schornstein und Efeu. Nur Aussehen, nichts davon wird gespeichert.
'use strict';
const STADTH={
 ist:r=>!!r.ruin&&r.art<2&&!r.f&&!!S.over&&((r.x1-r.x0+1)*(r.y1-r.y0+1)>30||S.over.g[(r.y0+1)*S.over.w+r.x0+1]!==G.WOOD)&&hash(r.x0,r.y0,41)<.8,
 // Höhe der Mauerreste über der Decke, an den Ecken am höchsten
 kante(r,s,t,L){const c=Math.min(t,L-t),n=vnoise(t*.42+s*31+r.s%97,r.s%53,5);return clamp(.35+(n-.27)*4.8+(c<1.6?1.5*(1-c/1.6):0)+(hash(t*2|0,s,r.s&255)-.5)*.34,.1,2.72)},
 // Fehlt hier ein Stück Decke?
 loch:(r,x,y)=>x>r.x0&&y>r.y0&&x<r.x1&&y<r.y1&&vnoise(x*.55+r.s%31,y*.55,9)>.63,
 bau(r){const Q=RNG(r.s+5),X0=r.x0,Z0=r.y0,X1=r.x1+1,Z1=r.y1+1,W=S.over.w,Y=EH,D=.36,M=new Netz(),B=new Netz(),H=new Netz(),E=new Netz(),hell=.86+hash(r.x0,r.y0,3)*.2,zg=[hell,hell*.97,hell*.93],
   bx=(N,x0,y0,z0,x1,y1,z1,c=[1,1,1])=>N.box(x0,y0,z0,x1,y1,z1,{v:[x0,y0/EH,x1,y1/EH],h:[x0,y0/EH,x1,y1/EH],r:[z0,y0/EH,z1,y1/EH],l:[z0,y0/EH,z1,y1/EH],o:[x0,z0/EH,x1,z1/EH],u:[x0,z0/EH,x1,z1/EH]},c),
   // Seite s, von t0 bis t1 entlang der Mauer, a nach außen, b nach innen
   an=(N,s,t0,t1,y0,y1,a,b,c)=>s===0?bx(N,X0+t0,y0,Z0-a,X0+t1,y1,Z0+b,c):s===1?bx(N,X0+t0,y0,Z1-b,X0+t1,y1,Z1+a,c):s===2?bx(N,X0-a,y0,Z0+t0,X0+b,y1,Z0+t1,c):bx(N,X1-b,y0,Z0+t0,X1+a,y1,Z0+t1,c);
  const spitzen=[];
  for(let s=0;s<4;s++){const L=s<2?X1-X0:Z1-Z0,a=s<2?0:D,e=s<2?L:L-D;
   an(B,s,-.07,L+.07,Y-.16,Y+.1,.07,.2,[.86,.84,.8]);
   for(let k=0;k<L;k++){const h0=this.kante(r,s,k+.25,L),h1=this.kante(r,s,k+.75,L),fe=k>0&&k<L-1&&(k+r.s)%2===0&&Math.min(h0,h1)>1.15;
    for(let j=0;j<2;j++){const t0=Math.max(a,k+j*.5),t1=Math.min(e,k+j*.5+.5),h=j?h1:h0;if(t1<=t0)continue;const c=zg.map(v=>v*(.92+hash(k*2+j,s,r.s&127)*.14));
     if(fe){an(M,s,t0,t1,Y+.05,Y+.82,0,D,c);if(h>2.12)an(M,s,t0,t1,Y+2.05,Y+h,0,D,c)}else an(M,s,t0,t1,Y+.05,Y+h,0,D,c);
     // lose Ziegel auf der Krone
     if(!fe&&Q()<.5){const u=t0+Q()*.2;an(M,s,u,u+.24,Y+h,Y+h+.09,-.05-Q()*.1,D-.08,c.map(v=>v*.9))}
     if(!fe&&h>1.5)spitzen.push([s,(t0+t1)/2,h])}
    if(fe){an(B,s,k-.06,k+1.06,Y+.8,Y+.9,.07,D);if(Math.min(h0,h1)>2.12)an(B,s,k-.08,k+1.08,Y+1.96,Y+2.12,.04,D)}}}
  // Decke mit Löchern, an den Rändern ragt der Stahl heraus
  const li=r.li=OBEN.leiter(r),lo=(x,y)=>this.loch(r,x,y)||li===y*W+x;
  for(let y=Z0;y<Z1;y++)for(let x=X0;x<X1;x++){if(lo(x,y))continue;bx(B,x,Y-.1,y,x+1,Y+.08,y+1,[.8,.78,.74]);
   for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(lo(x+a,y+b))for(let k=0;k<2;k++){const u=.25+k*.4+Q()*.15,px=a?x+(a>0?1:0):x+u,pz=b?y+(b>0?1:0):y+u,l=.2+Q()*.4;B.rohr([px,Y,pz],[px+a*l,Y-.05-Q()*.25,pz+b*l],.013,.011,4,[.36,.2,.12])}}
  // Balken lehnen an den höchsten Mauerstücken
  for(let k=0;k<4&&spitzen.length;k++){const[s,t,h]=spitzen.splice(Q()*spitzen.length|0,1)[0],l=1.5+Q()*1.6,v=(Q()-.5)*1.6,p=s===0?[X0+t,Z0+.2]:s===1?[X0+t,Z1-.2]:s===2?[X0+.2,Z0+t]:[X1-.2,Z0+t],q=s===0?[p[0]+v,p[1]+l]:s===1?[p[0]+v,p[1]-l]:s===2?[p[0]+l,p[1]+v]:[p[0]-l,p[1]+v];
   q[0]=clamp(q[0],X0+.5,X1-.5);q[1]=clamp(q[1],Z0+.5,Z1-.5);H.rohr([q[0],Y+.12,q[1]],[p[0]+(p[0]-q[0])*.12,Y+h+(h*.12),p[1]+(p[1]-q[1])*.12],.1,.09,4,[.62,.54,.46],[0,0,1,2])}
  // Schornstein, oben ausgebrochen
  if(hash(r.x0,r.y0,43)<.6){const s=Q()*4|0,L=s<2?X1-X0:Z1-Z0,t=1.2+Q()*(L-2.8),o=2.9+Q()*1.3;an(M,s,t,t+.8,Y+.05,Y+o,.1,.55,zg.map(v=>v*.86));an(B,s,t-.07,t+.87,Y+o,Y+o+.12,.17,.62,[.8,.78,.74]);an(M,s,t+.12,t+.4,Y+o+.12,Y+o+.4,.02,.4,zg.map(v=>v*.7))}
  // Efeu klettert an ein bis drei Stellen hoch
  if(FOTO.da)for(let g=0,n=1+(Q()*3|0);g<n;g++){const s=Q()*4|0,L=s<2?X1-X0:Z1-Z0,ho=2.2+Q()*2.8,sg=s===0||s===3?-1:1;let t0=.8+Q()*(L-1.6);
   for(let y=.15;y<ho;y+=.27){t0=clamp(t0+(Q()-.5)*.5,.4,L-.4);const br=(1-y/ho*.55)*(.5+Q()*.7);for(let k=0;k<3;k++){if(Q()<.3)continue;const w=.2+Q()*.2,t=clamp(t0+(Q()*2-1)*br,.15,L-.15),o=.02+Q()*.09,ne=(Q()-.5)*2.4,c=Math.cos(ne)*w,q=Math.sin(ne)*w,ab=(.25+Q()*.5)*w,f=.55+Q()*.5,Y2=y+(Q()-.5)*.2,
     p=s===0?[X0+t,Y2,Z0-o]:s===1?[X0+t,Y2,Z1+o]:s===2?[X0-o,Y2,Z0+t]:[X1+o,Y2,Z0+t],nn=s===0?[0,.45,-.89]:s===1?[0,.45,.89]:s===2?[-.89,.45,0]:[.89,.45,0],a=s<2?0:1,u=a?[0,q,sg*c]:[sg*c,q,0],v=a?[-nn[0]*ab,c,-sg*q]:[-sg*q,c,-nn[2]*ab];
     FOTO.karte(E,k%2?'laubc':'laubb',p,u,v,nn,[.16*f,.2*f,.13*f],[.4*f,.5*f,.29*f])}}}
  const N=new Netz(),T=[],st=[];for(const[q,s]of[[M,wandStoff('rwall')],[B,STADTH.beton()],[H,STADTH.holz()],[E,FOTO.da?FOTO.gruen({wind:.05,at:.35}):null]]){if(!q.i.length||!s)continue;const k=N.p.length/3,i0=N.i.length;for(const key of['p','n','u','c'])for(const v of q[key])N[key].push(v);for(const v of q.i)N.i.push(v+k);T.push([i0,q.i.length]);st.push(s)}
  const g=N.fertig();T.forEach((t,k)=>g.addGroup(t[0],t[1],k));const m=new THREE.Mesh(g,st);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;return m},
 /* solange die Fotos noch laden, gibt es für Beton nur das gemalte Bild */beton:()=>FOTO.da?wandStoff('dwall'):wandStoff('wall2'),holz:()=>wandStoff('wall1'),
 // Ziegeldächer der übrigen Ruinen: verwittert statt leuchtend
 matt(m){const c=m.geometry.attributes.color;for(let k=0;k<c.count;k++)c.setXYZ(k,c.getX(k)*.6,c.getY(k)*.62,c.getZ(k)*.66);return m}};
{const d0=EGO.dachM;EGO.dachM=function(r){if(STADTH.ist(r))return STADTH.bau(r);const m=d0.call(this,r);return r.ruin&&r.art===0?STADTH.matt(m):m};
 const h0=dachH;dachH=function(r,px,py){return STADTH.ist(r)?OBEN.hoehe(r,px,py):h0(r,px,py)}}
// Die Oberflächen schon im Ladebild übersetzen, damit das erste Haus nicht stockt
{const p0=VORRAT.pr;VORRAT.pr=function(w){if(w!=='stadthaus')return p0.call(this,w);for(const s of[wandStoff('rwall'),STADTH.beton(),STADTH.holz(),FOTO.da?FOTO.gruen({wind:.05,at:.35}):null])if(s){const m=new THREE.Mesh(new Netz().box(-.01,-90,-.01,.01,-89.9,.01).fertig(),s);m.castShadow=m.receiveShadow=true;this.merk(m)}};VORRAT.probe.push('stadthaus')}
