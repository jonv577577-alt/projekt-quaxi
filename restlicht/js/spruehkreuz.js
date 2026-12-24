// Restlicht: Gesprühtes Kreuz am Baum wie in Rust. Es schmiegt sich an die Rinde, wird in zwei Zügen aufgesprüht und wandert nach jedem guten Schlag.
'use strict';
const SKR={B:[],L:[],T0:[null],
  // Zwei Sprühzüge mit Nebel, Tropfen und ausgefransten Rändern; f = wie weit gesprüht ist (0..1)
  bild(f,v){const n=160,c=cv(n,n),X=c.x,r=RNG(v*71+5),zug=(ax,ay,bx,by,q)=>{if(q<=0)return;const m=Math.round(64*q);for(let k=0;k<m;k++){const t=k/63,x=ax+(bx-ax)*t+Math.sin(t*5+v)*2.2,y=ay+(by-ay)*t+Math.cos(t*4+v)*1.8,R9=11.5+Math.sin(t*9+v)*1.3-(t<.06||t>.94?2:0),g=X.createRadialGradient(x,y,0,x,y,R9);g.addColorStop(0,'rgba(214,34,24,.62)');g.addColorStop(.55,'rgba(205,28,20,.42)');g.addColorStop(1,'rgba(190,22,16,0)');X.fillStyle=g;X.fillRect(x-R9,y-R9,R9*2,R9*2);
        for(let j=0;j<5;j++){const a=r()*TAU,d=R9*(.8+r()*r()*1.5),s=.5+r()*1.1;X.fillStyle='rgba(200,28,20,'+(.25+r()*.45)+')';X.fillRect(x+Math.cos(a)*d,y+Math.sin(a)*d,s,s)}}};
    zug(30,28,130,128,clamp(f*2,0,1));zug(131,27,29,130,clamp(f*2-1,0,1));
    // Farbe läuft
    if(f>=1)for(const[x,y,l]of[[72+v*3,92,26],[103,106,19+v*4],[45,120,15]]){const g=X.createLinearGradient(0,y,0,y+l);g.addColorStop(0,'rgba(196,26,18,.85)');g.addColorStop(1,'rgba(176,20,14,.6)');X.fillStyle=g;X.fillRect(x-1.4,y,2.8,l);X.beginPath();X.arc(x,y+l,2.3,0,TAU);X.fill()}
    // Rinde schimmert in den Furchen durch
    X.globalCompositeOperation='destination-out';for(let k=0;k<70;k++){X.fillStyle='rgba(0,0,0,'+(.15+r()*.4)+')';X.fillRect(r()*n,r()*n,.7+r()*1.3,4+r()*15)}X.globalCompositeOperation='source-over';return c},
  stufe(k,v){const K=v*10+k;return this.B[K]||(this.B[K]=(()=>{const t=texAus(this.bild((k+1)/7,v));t.magFilter=THREE.LinearFilter;t.anisotropy=4;return t})())},
  // Abstand der Rinde von der Stammmitte: Strahl von außen gegen das echte Baummodell
  strahl(g,ox,oy,oz,dx,dy,dz){const p=g.attributes.position.array,ix=g.index.array;let b=1e9;for(let q=0;q<ix.length;q+=3){const a=ix[q]*3,c=ix[q+1]*3,e=ix[q+2]*3,y0=p[a+1],y1=p[c+1],y2=p[e+1];if(y0<oy-.01&&y1<oy-.01&&y2<oy-.01||y0>oy+.01&&y1>oy+.01&&y2>oy+.01)continue;const ax=p[a],az=p[a+2],e1x=p[c]-ax,e1y=y1-y0,e1z=p[c+2]-az,e2x=p[e]-ax,e2y=y2-y0,e2z=p[e+2]-az,hx=dy*e2z-dz*e2y,hy=dz*e2x-dx*e2z,hz=dx*e2y-dy*e2x,de=e1x*hx+e1y*hy+e1z*hz;if(Math.abs(de)<1e-9)continue;const f=1/de,sx=ox-ax,sy=oy-y0,sz=oz-az,u=f*(sx*hx+sy*hy+sz*hz);if(u<0||u>1)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,w=f*(dx*qx+dy*qy+dz*qz);if(w<0||u+w>1)continue;const t=f*(e2x*qx+e2y*qy+e2z*qz);if(t>1e-4&&t<b)b=t}return b},
  // Stück Oberfläche (7x7 Punkte) rund um den Treffpunkt
  form(i,o){const x=i%Z.w,y=i/Z.w|0,v=dingV(o,x,y),t=EGO.teile(o.id,v,0);if(!t)return null;const g=t.reduce((a,q)=>{q.g.boundingBox||q.g.computeBoundingBox();const b=q.g.boundingBox;return b.min.y<.4&&(!a||b.min.y<a.g.boundingBox.min.y-.01)?q:a},null);if(!g||!g.g.index)return null;
    const s=.86+hash(x,y,33)*.34,a=hash(x,y,31)*TAU,px=x+.5+(hash(x,y,7)*5-2)/16,pz=y+.5,y0=S.fz*EH+(!S.fz&&!Z.lvl?EGO.bh(px,pz):0),w0=TREFF.a,cw=Math.cos(w0),sw=Math.sin(w0),ca=Math.cos(a),sa=Math.sin(a),n=6,H=.2,F=2;
    // Strahl aus Blickrichtung des Kreuzes, u Meter neben der Stammmitte in Höhe h; liefert den Abstand der Rinde von der Mitte
    const ruf=(u,h)=>{const mx=(X9,Z9)=>[X9*ca-Z9*sa,X9*sa+Z9*ca],[ox,oz]=mx((cw*F-sw*u)/s,(sw*F+cw*u)/s),[dx,dz]=mx(-cw,-sw),d=SKR.strahl(g.g,ox,h/s,oz,dx,0,dz);return d>1e8?null:F-d*s};
    // Umriss des Stamms in dieser Höhe: längstes Stück ohne Lücke
    const rand=h=>{let b=null,l=null;for(let u=-1.08;u<=1.081;u+=.06){const r=ruf(u,h);if(r!=null&&r>-1.1){if(l&&Math.abs(r-l.r)<.2){l.b=u;l.r=r}else l={a:u,b:u,r};if(!b||l.b-l.a>b.b-b.a)b=l}else l=null}return b&&b.b-b.a>.1?b:null};
    const r1=rand(TREFF.h-H),r2=rand(TREFF.h+H),rm=rand(TREFF.h);if(!rm)return null;const mi=q=>(q.a+q.b)/2,m0=mi(rm),lo=r1&&Math.abs(mi(r1)-m0)<.3?mi(r1):m0,ho=r2&&Math.abs(mi(r2)-m0)<.3?mi(r2):m0,W=clamp((rm.b-rm.a)/2*.86,.08,.2),P0=[];
    for(let k=0;k<=n;k++)for(let j=0;j<=n;j++){const h=TREFF.h+(k/n*2-1)*H,u=lo+(ho-lo)*k/n+(1-j/n*2)*W,r=ruf(u,h);P0.push(r==null?null:[px+cw*(r+.012)-sw*u,y0+h,pz+sw*(r+.012)+cw*u,r])}
    const N=new THREE.BufferGeometry(),A=[],U=[],I0=[],ok=(...q)=>q.every(i=>P0[i])&&Math.max(...q.map(i=>P0[i][3]))-Math.min(...q.map(i=>P0[i][3]))<.15;for(let k=0;k<=n;k++)for(let j=0;j<=n;j++){const q=k*(n+1)+j;A.push(...(P0[q]||[px,y0,pz]).slice(0,3));U.push(j/n,k/n);if(k<n&&j<n&&ok(q,q+1,q+n+1,q+n+2))I0.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}if(!I0.length)return null;N.setAttribute('position',new THREE.Float32BufferAttribute(A,3));N.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));N.setIndex(I0);N.computeVertexNormals();const mr=ruf(m0,TREFF.h)??rm.r;return{g:N,m:[px+cw*mr-sw*m0,y0+TREFF.h,pz+sw*mr+cw*m0]}},
  neu(z){let f=this.form(z.i,z.o);if(!f)for(const h of[1.25,1.05,.85,.6,.35,.2]){const h0=TREFF.h;TREFF.h=h;if(f=this.form(z.i,z.o)){this.id=z.i+'|'+TREFF.a+'|'+h;break}TREFF.h=h0}for(const l of this.L)if(l.an){l.an=0;l.aus=REN.t}if(!f){/* Modell entsteht vielleicht gerade erst: gleich noch einmal */this.id='';this.wt=REN.t+.5;return this.ist=null}const v=TREFF.n%3,m=new THREE.Mesh(f.g,new THREE.MeshLambertMaterial({map:this.stufe(0,v),transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,emissive:'#3a0805'}));m.renderOrder=3;EGO.sz.add(m);const l={i:z.i,a:TREFF.a,h:TREFF.h,m,v,t:REN.t,k:0,an:1,p:f.m,Z,S};this.L.push(l);this.ist=l;SND.noise(.2,5200,{v:.05,q:.8,to:3600});return l},
  // Ort des sichtbaren Kreuzes: genau darauf muss man schlagen
  ort(i){const l=this.ist;return l&&l.an&&l.i===i&&l.a===TREFF.a&&l.h===TREFF.h&&l.Z===Z?[l.p[0]*T,l.p[2]*T,l.p[1]]:null},
  weg(l){EGO.sz.remove(l.m);l.m.geometry.dispose();l.m.material.dispose()},
  takt(z){const baum=z&&z.o.tl==='axe',id=baum?z.i+'|'+TREFF.a+'|'+TREFF.h:'';if(id!==this.id&&!(REN.t<this.wt&&baum)){this.id=id;if(baum)this.neu(z);else{this.ist=null;for(const l of this.L)if(l.an){l.an=0;l.aus=REN.t}}}
    this.L=this.L.filter(l=>{if(l.Z!==Z||l.S!==S||!l.an&&REN.t-l.aus>.7){this.weg(l);return false}const k=clamp(Math.floor((REN.t-l.t)/.32*7),0,6);if(k!==l.k){l.k=k;l.m.material.map=this.stufe(k,l.v)}l.m.material.opacity=l.an?1:1-(REN.t-l.aus)/.7;
      // Sprühnebel folgt dem Zug
      if(l.an&&k<6&&Math.random()<.7){const q=(REN.t-l.t)/.32,s=q<.5?q*4-1:1-(q-.5)*4;part(l.p[0]*T+Math.random()*3-1.5,l.p[2]*T-4+Math.random()*2+s*2,'#c42018',9,.22)}return true})}};
{const g0=EGO.geist;EGO.geist=function(...a){const r=g0.apply(this,a);try{SKR.takt(treffZiel())}catch(e){reportError(e)}return r}}
// Vorrat: die sieben Stufen eines Kreuzes nacheinander malen, damit das erste ohne Ruckeln erscheint
{let k=0;const n=()=>{if(k>=21)return;if(typeof THREE!=='undefined'&&EGO.da)try{SKR.stufe(k%7,k/7|0);k++}catch{k=99}setTimeout(n,160)};setTimeout(n,2500)}
{const t0=treffOrt;treffOrt=function(i,o){return SKR.ort(i)||t0(i,o)}}
