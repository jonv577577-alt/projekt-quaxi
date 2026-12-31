// Restlicht: Einschlagkerben. Jeder Schlag hinterlässt genau dort, wo die Klinge ankommt, eine Kerbe mit echter Tiefe:
// die Axt einen Keil mit hellem Holz, die Spitzhacke ein Loch, am Fels platzt ein Stück ab. Wer dieselbe Stelle trifft, macht sie tiefer.
'use strict';
const KERB={L:new Map(),MAX:12,
  // Lage des Modells in der Welt, genau so, wie es auch gemalt wird
  lage(i,o){if(!EGO.dreh)return null;const x=i%Z.w,y=i/Z.w|0,v=dingV(o,x,y);/* auch wenn dieses Bild schon viel gebaut hat: ein Schlag braucht das Modell sofort */const bz=EGO.bauZ;EGO.bauZ=0;let t;try{t=EGO.teile(o.id,v,0)}finally{EGO.bauZ=bz}if(!t)return null;const g=o.big?FAEL.stamm(t):t[0];if(!g)return null;const gg=this.mitIndex(g.g);const px=x+.5+(hash(x,y,7)*5-2)/16,pz=y+.5,s=(.86+hash(x,y,33)*.34)*ernteGr(o,Z.hp[i]),y0=S.fz*EH+(!S.fz&&!Z.lvl?EGO.bh(px,pz):0);
    return{g:gg,M:new THREE.Matrix4().copy(EGO.dreh(-hash(x,y,31)*TAU,px,y0,pz,s)),s,px,pz,y0}},
  mitIndex(g){if(g.index)return g;if(!g.kix){const n=g.attributes.position.count,a=new Uint32Array(n);for(let k=0;k<n;k++)a[k]=k;g.kix={attributes:g.attributes,index:{array:a}}}return g.kix},
  // Schnitt eines beliebigen Strahls mit den Dreiecken, Abstand oder 1e9
  ray(g,ox,oy,oz,dx,dy,dz){const p=g.attributes.position.array,ix=g.index.array;let b=1e9;for(let q=0;q<ix.length;q+=3){const a=ix[q]*3,c=ix[q+1]*3,e=ix[q+2]*3,ax=p[a],ay=p[a+1],az=p[a+2],e1x=p[c]-ax,e1y=p[c+1]-ay,e1z=p[c+2]-az,e2x=p[e]-ax,e2y=p[e+1]-ay,e2z=p[e+2]-az,hx=dy*e2z-dz*e2y,hy=dz*e2x-dx*e2z,hz=dx*e2y-dy*e2x,de=e1x*hx+e1y*hy+e1z*hz;if(Math.abs(de)<1e-9)continue;const f=1/de,sx=ox-ax,sy=oy-ay,sz=oz-az,u=f*(sx*hx+sy*hy+sz*hz);if(u<-1e-4||u>1.0001)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,w=f*(dx*qx+dy*qy+dz*qz);if(w<-1e-4||u+w>1.0001)continue;const t=f*(e2x*qx+e2y*qy+e2z*qz);if(t>1e-4&&t<b)b=t}return b},
  // Strahl gegen das Modell, in dessen eigenen Maßen
  strahl(g,p,d,w=4){const y1=p[1]+d[1]*w,b=SKR.band(g,Math.min(p[1],y1)-.02,Math.max(p[1],y1)+.02),t=this.ray(b,p[0],p[1],p[2],d[0],d[1],d[2]);return t<w?t:null},
  art(o){const w=weapon();if(o.tl!=='axe')return 2;return w&&/saege/.test(P.inv[P.sel]?.i||'')?3:w&&w.tool==='pick'||/hacke|bohr|brocken/.test(P.inv[P.sel]?.i||'')?1:0},
  // Kleine oder schiefe Dinge: die Fläche des Modells, die dem Blick am nächsten liegt
  nah(E,A,B,lauf){const a=E.g.attributes.position.array,ix=E.g.index.array,V=new THREE.Vector3(),D=EGO.k.getWorldDirection(new THREE.Vector3()),L=[];const st=Math.max(1,ix.length/3/900|0)*3;for(let q=0;q<ix.length;q+=st){const i=ix[q]*3,j=ix[q+1]*3,k=ix[q+2]*3;V.set((a[i]+a[j]+a[k])/3,(a[i+1]+a[j+1]+a[k+1])/3,(a[i+2]+a[j+2]+a[k+2])/3).applyMatrix4(E.M);if(V.y<E.y0||V.y>E.y0+2)continue;const d=V.distanceTo(A);if(d>3.6)continue;L.push([V.clone().sub(A).normalize().dot(D),V.clone()])}
    L.sort((x,y)=>y[0]-x[0]);for(let q=0;q<Math.min(8,L.length);q++){B.copy(L[q][1]).sub(A).normalize();const p=lauf();if(p)return p}return null},
  farbe(o){return farb(o.tl==='axe'?(o.id==='dead'?'#b9a182':'#dcb67c'):{ore:'#cdc3a4',schwefel:'#d8c878',titanerz:'#b9cbd8',obsid:'#6a5a86',eisblock:'#e6f6fb'}[o.id]||'#c3beb3')},
  schlag(i,o,gut){const E=this.lage(i,o);if(!E)return;const inv=new THREE.Matrix4().copy(E.M).invert(),c=EGO.k.position,A=new THREE.Vector3(c.x,c.y-(S.fz?0:RL.d(E.px,E.pz)),c.z),B=new THREE.Vector3();
    const q=gut&&treffOrt(i,o);if(q)B.set(q[0]/T,q[2],q[1]/T).sub(A);else EGO.k.getWorldDirection(B);B.normalize();
    const lauf=()=>{const a=A.clone().applyMatrix4(inv),b=B.clone().transformDirection(inv),t=this.strahl(E.g,[a.x,a.y,a.z],[b.x,b.y,b.z]);return t==null?null:a.addScaledVector(b,t)};
    let p=lauf();if(!p){/* knapp vorbeigezielt: dann in Blickhöhe auf die Mitte */const e=hyp(E.px-A.x,E.pz-A.z)||1,h=clamp(A.y+B.y/Math.max(.3,hyp(B.x,B.z))*e,E.y0+(o.big?.45:.15),E.y0+(o.big?1.75:.5));B.set(E.px-A.x,h-A.y,E.pz-A.z).normalize();p=lauf();if(!p)p=this.nah(E,A,B,lauf);if(!p)return}
    const k=E.M.elements,wp=p.clone().applyMatrix4(E.M),art=this.art(o);let e=this.L.get(i);if(!e||e.Z!==Z||e.S!==S||e.id!==o.id){this.weg(e);this.L.set(i,e={i,Z,S,id:o.id,L:[],n:0,m:null,fa:this.farbe(o)})}e.M=E.M;e.n++;e.t=REN.t;
    // Dieselbe Stelle noch einmal: die Kerbe wird größer und tiefer
    let b=null,bd=(art===2?.13:.1);for(const l of e.L){const d=Math.hypot(l.p.x-p.x,l.p.y-p.y,l.p.z-p.z);if(d<bd){bd=d;b=l}}
    const G=[[.085,.034,.07],[.046,.05,.09],[.1,.085,.045],[.11,.014,.09]][art];
    if(b&&b.art===art){b.w=Math.min(G[0]*1.9,b.w*1.13);b.h=Math.min(G[1]*2.5,b.h*1.2);b.d=Math.min(G[2]*2.4,b.d*1.22);this.fleck(E.g,b)}
    else{const r=RNG(i*31+e.n*7+3),l={art,p,w:G[0]*(.85+r()*.35)*(gut?1.18:1),h:G[1]*(.85+r()*.35)*(gut?1.25:1),d:G[2]*(.85+r()*.3)*(gut?1.3:1),k:art===3?0:art===2?r()*TAU:(e.n&1?1:-1)*(.22+r()*.3),s:r()};let da=this.fleck(E.g,l);/* dünner Ast: kleinere Kerbe */for(let q=0;q<3&&!da;q++){l.w*=.6;l.h*=.75;l.d*=.65;da=this.fleck(E.g,l)}
      /* Kante oder Unterseite getroffen: die nächste Stelle weiter zur Mitte nehmen */for(const h of o.big?[]:[.35,.5,.2]){if(da)break;B.set(E.px-A.x,E.y0+h-A.y,E.pz-A.z).normalize();const q=lauf();if(!q)continue;l.p=q;l.n=l.b=null;for(let k=0;k<2&&!da;k++){da=this.fleck(E.g,l);if(!da){l.w*=.75;l.h*=.8;l.d*=.8}}}
      if(!da)return;e.L.push(l);if(e.L.length>this.MAX)e.L.shift()}
    this.netz(e);this.span(wp,o,art,gut);if(this.L.size>24){let a=null;for(const x of this.L.values())if(!a||x.t<a.t)a=x;this.weg(a);this.L.delete(a.i)}},
  // Stück Oberfläche rund um den Einschlag, der Rinde oder dem Fels angeschmiegt
  fleck(g,l){const p=l.p,R=Math.max(l.w,l.h)*1.15+.03,vom=(ax,n)=>{const o=[p.x+ax[0]+n.x*.3,p.y+ax[1]+n.y*.3,p.z+ax[2]+n.z*.3],t=KERB.ray(l.b,...o,-n.x,-n.y,-n.z);return t>.62?null:new THREE.Vector3(o[0]-n.x*t,o[1]-n.y*t,o[2]-n.z*t)};
    if(!l.b)l.b=SKR.band(g,p.y-.34,p.y+.34);
    if(!l.n){let n=new THREE.Vector3(p.x,l.art===2?p.y-.3:0,p.z);if(n.lengthSq()<1e-6)n.set(1,0,0);n.normalize();/* Neigung der Oberfläche aus vier Nachbarstrahlen */for(let q=0;q<2;q++){const u=new THREE.Vector3(0,1,0).cross(n).normalize(),v=n.clone().cross(u),W=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>vom([(u.x*a+v.x*b)*.05,(u.y*a+v.y*b)*.05,(u.z*a+v.z*b)*.05],n));if(W.some(w=>!w))break;const m=W[0].sub(W[1]).cross(W[2].sub(W[3])).normalize();if(m.dot(n)<.25)break;n=m}l.n=n}
    const n=l.n,u0=new THREE.Vector3(0,1,0).cross(n);if(u0.lengthSq()<.01)u0.set(1,0,0);u0.normalize();const v0=n.clone().cross(u0),c=Math.cos(l.k),s=Math.sin(l.k);l.u=u0.clone().multiplyScalar(c).addScaledVector(v0,s);l.v=n.clone().cross(l.u);
    const K=8,P0=[],w=l.w*1.12+.012,h=l.h*1.12+.012;let da=0;for(let j=0;j<=K;j++)for(let i=0;i<=K;i++){const a=(i/K*2-1)*w,b=(j/K*2-1)*h,t=vom([l.u.x*a+l.v.x*b,l.u.y*a+l.v.y*b,l.u.z*a+l.v.z*b],n);if(t)da++;P0.push(t?[t.x+n.x*.007,t.y+n.y*.007,t.z+n.z*.007,a,b]:null)}
    if(da<K*K*.5)return false;l.P=P0;l.K=K;return true},
  netz(e){const A=[],Q=[],U=[],N=[],G=[],I0=[];for(const l of e.L){const b=A.length/3,K=l.K;for(const q of l.P){const r=q||[l.p.x,l.p.y,l.p.z,0,9];A.push(r[0],r[1],r[2]);Q.push(r[3],r[4]);U.push(l.u.x,l.u.y,l.u.z);N.push(l.n.x,l.n.y,l.n.z);G.push(l.w,l.h,l.d,l.art+l.s*.9)}
      for(let j=0;j<K;j++)for(let i=0;i<K;i++){const q=[j*(K+1)+i,j*(K+1)+i+1,(j+1)*(K+1)+i,(j+1)*(K+1)+i+1];if(q.every(k=>l.P[k]))I0.push(b+q[0],b+q[1],b+q[2],b+q[1],b+q[3],b+q[2])}}
    const g=new THREE.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));f('position',A,3);f('normal',N,3);f('kq',Q,2);f('ku',U,3);f('kg',G,4);g.setIndex(I0);
    if(!e.m){const m=this.stoff().clone();m.onBeforeCompile=this.stoff().onBeforeCompile;m.customProgramCacheKey=()=>'kerbe';m.color.setRGB(...e.fa);e.m=new THREE.Mesh(g,m);e.m.matrixAutoUpdate=false;e.m.receiveShadow=true;e.m.renderOrder=2;e.m.frustumCulled=false;EGO.sz.add(e.m)}else{e.m.geometry.dispose();e.m.geometry=g}e.m.matrix.copy(e.M);e.m.matrixWorldNeedsUpdate=true},
  stoff(){if(this.st)return this.st;const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-40});
    m.onBeforeCompile=s=>{s.vertexShader='attribute vec2 kq;attribute vec3 ku;attribute vec4 kg;varying vec2 vq;varying vec3 vA,vU,vV,vN9;varying vec4 vg;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vec3 kv=cross(normal,ku),au=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz,bl=position-au;vq=kq;vg=kg;vA=vec3(dot(bl,ku),dot(bl,kv),dot(bl,normal));vU=normalMatrix*ku;vV=normalMatrix*kv;vN9=normalMatrix*normal;`);
     s.fragmentShader=`varying vec2 vq;varying vec3 vA,vU,vV,vN9;varying vec4 vg;vec3 kn;
float kh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float kr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kh(i),kh(i+vec2(1,0)),f.x),mix(kh(i+vec2(0,1)),kh(i+vec2(1,1)),f.x),f.y);}
// Tiefe der Kerbe an der Stelle p (Meter)
float kt(vec2 p){float ar=floor(vg.w),sd=fract(vg.w)*50.;vec2 q=p/vg.xy;
 if(ar<.5){float r=(kr(vec2(p.x*46.+sd,sd))*.6+kr(vec2(p.x*150.+sd,sd+7.))*.4)*.3,H=sqrt(max(0.,1.-q.x*q.x)),y=q.y,c=-.42*H;if(abs(q.x)>=1.||y>=H*(1.-r)||y<=-H*(1.-r*.5))return -.0005;return .011+vg.z*max(0.,y>c?(H-y)/(H-c):(y+H)/(c+H))*sqrt(H);}
 if(ar<1.5){float r=length(q)*(1.+(kr(vec2(atan(q.y,q.x)*2.2+sd,sd))-.5)*.4);return r>=1.?-.001:.009+vg.z*pow(1.-r,.55);}
 if(ar<2.5){float a=atan(q.y,q.x),r=length(q)*(1.+(kr(vec2(a*1.6+sd,sd+3.))-.5)*.75);if(r>=1.)return -.001;float f=max(dot(q,vec2(.8,.6)),max(dot(q,vec2(-.9,.35)),dot(q,vec2(.1,-1.))));return vg.z*max(.02,(1.-r)*.45+(1.-max(f,0.))*.55)*smoothstep(1.,.8,r);}
 return max(abs(q.x),abs(q.y))>=1.?-.001:vg.z;}
`+s.fragmentShader.replace('#include <map_fragment>',`
 vec2 kp=vq;if(kt(kp)<=0.)discard;vec3 kd=normalize(vA);kd.z=min(kd.z,-.12);float st=vg.z/-kd.z/14.,tt=0.;for(int n=0;n<16;n++){tt+=st;if(-kd.z*tt>=kt(vq+kd.xy*tt))break;}for(int n=0;n<4;n++){st*=.5;tt+=(-kd.z*tt>=kt(vq+kd.xy*tt))?-st:st;}
 kp=vq+kd.xy*tt;float ka=floor(vg.w),de=max(0.,-kd.z*tt),dn=clamp(de/vg.z,0.,1.),e9=.0016;kn=normalize(vec3((kt(kp+vec2(e9,0.))-kt(kp-vec2(e9,0.)))/(2.*e9),(kt(kp+vec2(0.,e9))-kt(kp-vec2(0.,e9)))/(2.*e9),1.));
 vec3 kc=diffuseColor.rgb;bool rand=kt(kp)<=0.||kt(kp+vec2(0.,.002))<=0.||kt(kp-vec2(0.,.002))<=0.;if(rand)kn=normalize(vec3(kn.xy*.2,1.));if(ka<1.5||ka>2.5){float fa=kr(vec2(kp.x*330.,kp.y*26.+de*30.)),f2=kr(vec2(kp.x*900.,kp.y*60.));kc*=.74+.34*fa+.14*f2;kc*=vec3(1.05,.98,.88);kc*=mix(1.0,ka<.5?.3:.16,pow(dn,ka<.5?2.6:1.3));if(ka<.5&&kn.y<0.)kc*=vec3(.72,.66,.6);if(rand&&ka<2.5)kc=diffuseColor.rgb*vec3(.3,.2,.14)*(.7+.5*fa);if(ka>2.5)kc*=mix(1.,.35,dn);}
 else{float g=kr(kp*190.),h=kr(kp*620.);kc*=.76+.3*g+.16*h;kc*=mix(1.12,.62,dn);}
 diffuseColor.rgb=kc;`).replace('#include <normal_fragment_begin>',`vec3 normal=normalize(vU*kn.x+vV*kn.y+vN9*kn.z);vec3 nonPerturbedNormal=normal;`)};
    m.customProgramCacheKey=()=>'kerbe';return this.st=m},
  // Späne: helle Splitter und dunkle Rinde fliegen dem Schlagenden entgegen
  span(p,o,art,gut){const holz=o.tl==='axe',X=p.x*T,Y=p.z*T,a=Math.atan2(P.y-Y,P.x-X),n=(gut?12:8)>>(REN.spar?1:0),cs=holz?['#e6c48c','#d3a86c','#f0d8a8','#5f4430']:['#cfcac0','#a5a29a','#e8e4da'];for(let k=0;k<n&&BR.length<150;k++){const w=a+(Math.random()-.5)*2.1,v=16+Math.random()*44;BR.push({x:X+Math.cos(a)*2,y:Y+Math.sin(a)*2,h:(p.y-S.fz*EH-(S.fz?0:EGO.bh(p.x,p.z)))*T,vx:Math.cos(w)*v,vy:Math.sin(w)*v,vh:18+Math.random()*52,c:cs[k%cs.length],b:1+(k%5===0?1:0),t:1,l:.8+Math.random()*.9,fl:0})}},
  weg(e){if(e&&e.m){EGO.sz.remove(e.m);e.m.geometry.dispose();e.m.material.dispose();e.m=null}},
  takt(){for(const[i,e]of this.L){if(!e.m){this.L.delete(i);continue}const f=FAEL.L.find(q=>q.i===i&&q.Z===e.Z);if(e.S!==S||e.Z!==Z||!Z.o[i]&&!f||Z.o[i]&&O[Z.o[i]].id!==e.id){this.weg(e);this.L.delete(i);continue}
      if(f&&f.M9)e.m.matrix.copy(f.M9);else if(Z.o[i]&&!f){const o=O[Z.o[i]],gr=ernteGr(o,Z.hp[i]);if(e.gr!=null&&gr!==e.gr){const E=this.lage(i,o);if(E){e.M=E.M;e.m.matrix.copy(E.M)}}e.gr=gr}e.m.matrixWorldNeedsUpdate=true}}};
{const h0=hitObj;hitObj=function(i,o,pw,X,Y){if(EGO.on&&hatTreff(o)&&(o.big||o.tl==='pick')&&!(o.min&&pw<o.min))try{KERB.schlag(i,o,TREFF.vor===i+1||treffSitzt(i,o))}catch(e){reportError(e)}return h0.apply(this,arguments)};
 const g0=EGO.geist;EGO.geist=function(...a){const r=g0.apply(this,a);try{KERB.takt()}catch(e){reportError(e);KERB.L.clear()}return r}}
