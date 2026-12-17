/* Quaxi – begehbare Orte & neue Inhalte
   Brummers Laden, Hämmerles Schmiede, Auftragsbrett, Glücksbrunnen, Pilz-Schrein,
   Wegweiser, Mini-Karte, Tagesaufträge, Tagesbelohnung (7-Tage-Serie), Quaxis Pfad (Belohnungsweg)
   und das Ereignis „Goldener Schwarm“. Nutzt die globalen Werte des Hauptspiels. */
(function(){
const TAU=Math.PI*2,V3=(x,y,z)=>new T.Vector3(x,y,z);
const A=()=>window.QXA&&QXA.ready&&G.snd?QXA.FX:null;
const dayKey=(o)=>{const d=new Date(Date.now()+(o||0)*864e5);return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
const bagVal=()=>Math.max(20,Math.round(cpf()*bagCap()/((G.rush||0)>Date.now()?2:1)));
const pick=(r,a)=>a[(r()*a.length)|0];
// ---------------- Texturen (Pinsel-Look) ----------------
function cv(w,h,f){const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);sRGB(t);t.anisotropy=4;return t}
function woodTex(base,dark,planks){return cv(256,256,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);const n=planks||5,ph=h/n;
 for(let i=0;i<n;i++){const y=i*ph;x.fillStyle=`rgba(0,0,0,${.04+Math.random()*.1})`;x.fillRect(0,y,w,ph);
  for(let k=0;k<14;k++){x.strokeStyle=`rgba(${Math.random()<.5?"60,30,10":"255,230,190"},${.08+Math.random()*.12})`;x.lineWidth=1+Math.random()*1.5;x.beginPath();const yy=y+Math.random()*ph;x.moveTo(0,yy);for(let xx=0;xx<=w;xx+=16)x.lineTo(xx,yy+Math.sin(xx*.03+k)*2.5);x.stroke()}
  if(Math.random()<.7){const kx=Math.random()*w,ky=y+ph*.5;x.fillStyle=dark;x.beginPath();x.ellipse(kx,ky,6,3,0,0,TAU);x.fill();x.strokeStyle="rgba(40,20,5,.35)";x.beginPath();x.ellipse(kx,ky,10,5,0,0,TAU);x.stroke()}
  x.fillStyle="rgba(30,15,5,.55)";x.fillRect(0,y,w,2);for(const nx of[10,w-14]){x.fillStyle="#3a3a3a";x.beginPath();x.arc(nx,y+ph/2,2.4,0,TAU);x.fill()}}})}
function barkTex(){return cv(256,256,(x,w,h)=>{x.fillStyle="#6b4a30";x.fillRect(0,0,w,h);for(let i=0;i<90;i++){const xx=Math.random()*w;x.strokeStyle=`rgba(${Math.random()<.5?"35,20,10":"150,110,75"},${.25+Math.random()*.35})`;x.lineWidth=2+Math.random()*4;x.beginPath();x.moveTo(xx,0);for(let y=0;y<=h;y+=12)x.lineTo(xx+Math.sin(y*.05+i)*4,y);x.stroke()}
 for(let i=0;i<30;i++){x.fillStyle=`rgba(90,140,60,${Math.random()*.35})`;x.beginPath();x.arc(Math.random()*w,h*.7+Math.random()*h*.3,6+Math.random()*10,0,TAU);x.fill()}})}
function stoneTex(){return cv(256,256,(x,w,h)=>{x.fillStyle="#8d877c";x.fillRect(0,0,w,h);const rows=6,rh=h/rows;for(let r=0;r<rows;r++){let xx=(r%2)*-20;while(xx<w){const bw=34+Math.random()*30,l=60+Math.random()*30;x.fillStyle=`hsl(${30+Math.random()*15},${8+Math.random()*8}%,${l*.62}%)`;x.beginPath();x.roundRect?x.roundRect(xx+2,r*rh+2,bw-4,rh-4,7):x.rect(xx+2,r*rh+2,bw-4,rh-4);x.fill();x.fillStyle="rgba(255,255,255,.12)";x.fillRect(xx+5,r*rh+4,bw-12,3);if(Math.random()<.35){x.fillStyle="rgba(80,130,50,.5)";x.beginPath();x.arc(xx+Math.random()*bw,r*rh+rh-6,5+Math.random()*6,0,TAU);x.fill()}xx+=bw}}x.fillStyle="rgba(40,35,30,.3)";for(let r=0;r<=rows;r++)x.fillRect(0,r*rh-1,w,2)})}
function stripeTex(a,b){return cv(256,64,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?b:a;x.fillRect(i*w/8,0,w/8,h)}x.fillStyle="rgba(255,255,255,.12)";x.fillRect(0,0,w,6);for(let i=0;i<500;i++){x.fillStyle=`rgba(0,0,0,${Math.random()*.06})`;x.fillRect(Math.random()*w,Math.random()*h,2,2)}})}
function shingleTex(c1,c2){return cv(256,256,(x,w,h)=>{x.fillStyle=c2;x.fillRect(0,0,w,h);const rh=22;for(let r=0;r*rh<h+rh;r++)for(let i=-1;i<12;i++){const xx=i*26+(r%2)*13,y=r*rh;x.fillStyle=c1;x.globalAlpha=.75+Math.random()*.25;x.beginPath();x.moveTo(xx,y);x.lineTo(xx+24,y);x.lineTo(xx+24,y+rh);x.quadraticCurveTo(xx+12,y+rh+8,xx,y+rh);x.closePath();x.fill();x.globalAlpha=1;x.strokeStyle="rgba(30,10,0,.35)";x.lineWidth=2;x.stroke()}})}
function signTex(lines,o){o=o||{};return cv(512,o.h||160,(x,w,h)=>{x.fillStyle=o.bg||"#d9a35e";x.fillRect(0,0,w,h);for(let k=0;k<20;k++){x.strokeStyle=`rgba(90,50,15,${.08+Math.random()*.1})`;x.lineWidth=2;x.beginPath();const y=Math.random()*h;x.moveTo(0,y);x.bezierCurveTo(w*.3,y+6,w*.6,y-6,w,y+3);x.stroke()}
 x.strokeStyle="#4a2a10";x.lineWidth=10;x.strokeRect(5,5,w-10,h-10);x.textAlign="center";x.textBaseline="middle";const L=lines.length;
 lines.forEach((s,i)=>{const fs=(o.fs||70)*(i?.62:1);x.font=`700 ${fs}px Fredoka, "Trebuchet MS", sans-serif`;const y=h/2+(i-(L-1)/2)*(h/(L+.4));x.lineWidth=fs*.16;x.strokeStyle="#2a1a0e";x.strokeText(s,w/2,y+3);x.fillStyle=i?(o.c2||"#fff2d2"):(o.c||"#fff2d2");x.fillText(s,w/2,y)})})}
const MC={};const M=(c,o)=>{const simple=!o||Object.values(o).every(v=>v===null||typeof v!=="object");const k=simple?c+"|"+JSON.stringify(o||{}):null;if(k&&MC[k])return MC[k];const m=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.75,metalness:0},o||{}));if(k)MC[k]=m;return m};
// unbewegliche Teile eines Ortes pro Material zu einem Mesh zusammenfassen (weniger Zeichenaufrufe)
function mergeStatic(root){root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),by=new Map(),kill=[];
 root.traverse(o=>{if(!o.isMesh||o.userData.keep)return;for(let p=o;p&&p!==root;p=p.parent)if(p.userData.dyn)return;const g=o.geometry;if(!g.attributes.uv||!g.attributes.normal)return;
  const m=o.material;if(!by.has(m))by.set(m,[]);by.get(m).push(o)});
 for(const[m,list]of by){if(list.length<2)continue;const pos=[],nor=[],uv=[];let sh=false;const nm=new T.Matrix3(),v=new T.Vector3();
  for(const o of list){const mt=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(mt);const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;
   for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(mt);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();nor.push(v.x,v.y,v.z);uv.push(U.getX(i),U.getY(i))}
   sh=sh||o.castShadow;kill.push(o);if(g!==o.geometry)g.dispose()}
  const bg=new T.BufferGeometry();bg.setAttribute("position",new T.Float32BufferAttribute(pos,3));bg.setAttribute("normal",new T.Float32BufferAttribute(nor,3));bg.setAttribute("uv",new T.Float32BufferAttribute(uv,2));bg.computeBoundingSphere();
  const mm=new T.Mesh(bg,m);mm.castShadow=sh;mm.receiveShadow=true;root.add(mm)}
 for(const o of kill){o.parent.remove(o)}}
const WOOD=woodTex("#a8743f","#5a3517"),WOOD2=woodTex("#c8925a","#6e4422",3),DWOOD=woodTex("#6e4a2b","#3a2412",6),BARK=barkTex(),STONE=stoneTex();
const mWood=M(0xffffff,{map:WOOD}),mWood2=M(0xffffff,{map:WOOD2}),mDWood=M(0xffffff,{map:DWOOD}),mBark=M(0xffffff,{map:BARK,roughness:.95}),mStone=M(0xffffff,{map:STONE,roughness:.9});
const mGold=M(0xffc93c,{metalness:.85,roughness:.25,envMapIntensity:1.2}),mIron=M(0x3a3d44,{metalness:.8,roughness:.42}),mGlass=new T.MeshPhysicalMaterial({color:0xd8f3ff,roughness:.06,metalness:0,transparent:true,opacity:.32,clearcoat:1,depthWrite:false});
const mGlow=c=>new T.MeshBasicMaterial({color:c});
function mesh(g,m,x,y,z,par,sh){const o=new T.Mesh(g,m);o.position.set(x||0,y||0,z||0);o.castShadow=sh!==false;o.receiveShadow=true;if(par)par.add(o);return o}
function glow(par,x,y,z,s,c,op){const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c||0xffd27a,transparent:true,opacity:op||.8,depthWrite:false,blending:T.AdditiveBlending}));sp.position.set(x,y,z);sp.scale.setScalar(s);par.add(sp);return sp}
function lantern(par,x,y,z){const g=new T.Group();g.userData.dyn=1;g.position.set(x,y,z);par.add(g);mesh(new T.CylinderGeometry(.16,.2,.08,8),mIron,0,.24,0,g);mesh(new T.CylinderGeometry(.13,.13,.34,8,1,true),mGlass,0,.04,0,g,false);mesh(new T.SphereGeometry(.08,10,8),mGlow(0xffd27a),0,.04,0,g,false);mesh(new T.ConeGeometry(.2,.16,8),mIron,0,.34,0,g);mesh(new T.TorusGeometry(.06,.015,6,12),mIron,0,.46,0,g);g.userData.glow=glow(g,0,.04,0,1.4,0xffc46a,.75);return g}
function crate(par,x,y,z,s,ry){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry||0;par.add(g);mesh(new T.BoxGeometry(s,s*.8,s),mWood2,0,s*.4,0,g);for(const sx of[-1,1])mesh(new T.BoxGeometry(.06,s*.8,s*1.02),mDWood,sx*s*.47,s*.4,0,g);mesh(new T.BoxGeometry(s*1.02,.06,s*1.02),mDWood,0,s*.8,0,g);return g}
function barrel(par,x,y,z,s){const pts=[];for(let i=0;i<=10;i++){const t=i/10;pts.push(new T.Vector2(.42+Math.sin(t*Math.PI)*.1,t*1.1))}const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(s||1);par.add(g);mesh(new T.LatheGeometry(pts,18),mWood2,0,0,0,g);for(const h of[.15,.55,.95])mesh(new T.TorusGeometry(.47+(h===.55?.05:0),.025,6,24).rotateX(Math.PI/2),mIron,0,h,0,g);mesh(new T.CircleGeometry(.42,18).rotateX(-Math.PI/2),mDWood,0,1.1,0,g);return g}
function textPlane(tex,w,h){return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,roughness:.8}))}
function groundY(x,z){return _ghW(x,z)}
// ---------------- Orte bauen ----------------
const PG=new T.Group();scene.add(PG);const PL={};
function base(q){const g=new T.Group();g.position.set(q.x,groundY(q.x,q.z)-.05,q.z);g.rotation.y=q.a+Math.PI;PG.add(g);PL[q.id]={q,g,anim:[]};return g}
// Brummers Laden: Marktstand mit Markise, Regalen voller Gläser, Kisten, Laterne und Schnecki
function buildLaden(q){const g=base(q),P=PL.laden;
 mesh(new T.BoxGeometry(5.4,.25,3.6),mDWood,0,.12,0,g);
 mesh(new T.BoxGeometry(5,3,.18),mWood,0,1.75,-1.55,g);
 for(const[x,z]of[[-2.45,-1.55],[2.45,-1.55],[-2.45,1.4],[2.45,1.4]])mesh(new T.CylinderGeometry(.12,.14,3.6,8),mDWood,x,1.9,z,g);
 mesh(new T.BoxGeometry(4.6,1.05,.6),mWood2,0,.78,1.15,g);mesh(new T.BoxGeometry(4.9,.12,.85),mWood,0,1.36,1.15,g);
 for(const x of[-1.5,0,1.5])mesh(new T.BoxGeometry(.08,.9,.03),mDWood,x,.75,1.46,g,false);
 // Markise: gestreift, gewölbt, mit Zackenrand
 const aw=stripeTex("#e2463c","#fff0d0");aw.wrapS=T.RepeatWrapping;aw.repeat.set(2.5,1);const ag=new T.PlaneGeometry(5.6,2.4,10,6),ap=ag.attributes.position;for(let i=0;i<ap.count;i++){const y=ap.getY(i);ap.setZ(i,Math.sin((y/2.4+.5)*Math.PI)*.16)}ag.computeVertexNormals();
 const awm=new T.MeshStandardMaterial({map:aw,roughness:.85,side:T.DoubleSide});const am=mesh(ag,awm,0,3.62,-.05,g);am.rotation.x=-Math.PI/2+.42;
 for(let i=0;i<14;i++){const s=mesh(new T.CircleGeometry(.2,10,Math.PI,Math.PI),new T.MeshStandardMaterial({color:i%2?0xfff0d0:0xe2463c,side:T.DoubleSide,roughness:.85}),-2.6+i*.4,3.13,1.25,g,false);s.rotation.x=.42}
 // Schild
 const sg=textPlane(signTex(["Brummers Laden","Alles für Frösche"]),2.9,.9);sg.position.set(0,4.55,-1.45);sg.castShadow=true;g.add(sg);mesh(new T.BoxGeometry(3.05,1,.08),mDWood,0,4.55,-1.5,g);
 // Regale mit Gläsern voller Fliegen
 const jarCols=[0xff6a5a,0x6ab8ff,0xffc93c,0x8be06a,0xc08aff];const fl=new T.SphereGeometry(.035,5,4),flm=M(0x1c1c1c);
 for(const sy of[1.55,2.35]){mesh(new T.BoxGeometry(4.4,.08,.42),mWood,0,sy,-1.25,g);for(let i=0;i<7;i++){const x=-1.95+i*.65,h=.32+Math.random()*.14,j=new T.Group();j.position.set(x,sy+.04,-1.25);g.add(j);mesh(new T.CylinderGeometry(.15,.15,h,12,1,true),mGlass,0,h/2,0,j,false);mesh(new T.CylinderGeometry(.16,.16,.06,12),M(jarCols[(i+(sy>2?2:0))%5]),0,h+.03,0,j);for(let k=0;k<5;k++)mesh(fl,flm,(Math.random()-.5)*.16,.06+Math.random()*(h-.1),(Math.random()-.5)*.16,j,false)}}
 // Ware auf der Theke
 for(let i=0;i<4;i++)mesh(new T.CylinderGeometry(.13,.13,.05,14),mGold,-1.6+(i%2)*.06,1.45+i*.05,1.1,g);
 const scl=new T.Group();scl.position.set(1.4,1.42,1.05);g.add(scl);mesh(new T.CylinderGeometry(.03,.03,.5,6),mGold,0,.25,0,scl);mesh(new T.BoxGeometry(.6,.03,.03),mGold,0,.5,0,scl);for(const s of[-1,1])mesh(new T.CylinderGeometry(.12,.08,.04,12),mGold,s*.3,.35,0,scl);
 crate(g,-3.2,0,.6,.8,.3);crate(g,-3.1,.64,.55,.55,-.2);barrel(g,3.25,0,.5,1);barrel(g,3.05,0,-.6,.8);
 P.lan=lantern(g,2.3,2.75,1.45);P.lan2=lantern(g,-2.3,2.75,1.45);
 // Schnecki, der Händler
 const sn=new T.Group();sn.position.set(-.3,.25,-.35);g.add(sn);P.sn=sn;sn.userData.dyn=1;const skin=new T.MeshPhysicalMaterial({color:0xf0c48a,roughness:.45,clearcoat:.6});
 const bodyG=T.CapsuleGeometry?new T.CapsuleGeometry(.32,1,6,12):new T.CylinderGeometry(.32,.38,1.4,12);const body=mesh(bodyG,skin,0,.95,.15,sn);body.rotation.x=.18;
 const head=new T.Group();head.position.set(0,1.75,.3);sn.add(head);P.snH=head;mesh(new T.SphereGeometry(.36,18,14),skin,0,0,0,head);
 const eyeW=M(0xffffff,{roughness:.2}),pup=M(0x111111,{roughness:.2});P.stalks=[];
 for(const s of[-1,1]){const st=new T.Group();st.position.set(s*.14,.22,0);head.add(st);mesh(new T.CylinderGeometry(.04,.06,.55,8),skin,0,.27,0,st);const e=mesh(new T.SphereGeometry(.11,12,10),eyeW,0,.58,.02,st);mesh(new T.SphereGeometry(.055,10,8),pup,0,.59,.1,st,false);st.rotation.z=-s*.25;P.stalks.push(st)}
 const sm=mesh(new T.TorusGeometry(.13,.025,6,16,Math.PI),M(0x7a3a1a),0,-.08,.33,head,false);sm.rotation.z=Math.PI;
 for(const s of[-1,1])mesh(new T.SphereGeometry(.07,8,6),M(0xff8f8f,{transparent:true,opacity:.5}),s*.22,-.02,.28,head,false);
 // Schneckenhaus als echte Spirale
 const sp=[];for(let i=0;i<=80;i++){const t=i/80,a=t*TAU*2.6,r=.62*(1-t*.82);sp.push(V3(Math.cos(a)*r,Math.sin(a)*r,t*.18))}
 const sh=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(sp),120,.26,12,false),new T.MeshPhysicalMaterial({color:0xff9a3c,roughness:.35,clearcoat:.8}));
 const tg=sh.geometry,tp=tg.attributes.position;for(let i=0;i<tp.count;i++){}tg.scale(1,1,1);const shG=new T.Group();shG.position.set(0,1.05,-.45);shG.rotation.y=Math.PI/2;sn.add(shG);sh.castShadow=true;shG.add(sh);
 // Stoffmütze
 mesh(new T.ConeGeometry(.24,.34,14),M(0x3a7bd5),0,.38,-.02,head).rotation.x=-.15;mesh(new T.SphereGeometry(.07,8,6),M(0xffffff),0,.56,-.06,head);
 P.anim.push((dt,t,near)=>{for(const[i,st]of P.stalks.entries()){st.rotation.z=(i?-1:1)*-.25+Math.sin(t*2.1+i)*.12;st.rotation.x=Math.sin(t*1.6+i*2)*.1}head.rotation.y=near?Math.sin(t*.8)*.2:Math.sin(t*.4)*.5;head.position.y=1.75+Math.sin(t*1.8)*.04;sn.position.x=-.3+Math.sin(t*.25)*.7;
  P.lan.userData.glow.material.opacity=.6+Math.sin(t*7)*.06+Math.sin(t*13)*.04;P.lan2.userData.glow.material.opacity=.6+Math.sin(t*6+1)*.06;P.lan.rotation.z=Math.sin(t*1.3)*.05;P.lan2.rotation.z=Math.sin(t*1.1+1)*.05});
 P.coll=[[q.x,q.z,2.2],[q.x+Math.cos(q.a)*3.3,q.z-Math.sin(q.a)*3.3,.8],[q.x-Math.cos(q.a)*3.3,q.z+Math.sin(q.a)*3.3,.8]]}
// Hämmerles Schmiede: hohler Baumstumpf mit Schornstein, Amboss, Schleifstein, Zahnrad – Schmied ist Käfer Hämmerle
function buildWerk(q){const g=base(q),P=PL.werk;
 const st=new T.CylinderGeometry(2.4,2.9,3.4,32,6,false),sp=st.attributes.position;for(let i=0;i<sp.count;i++){const x=sp.getX(i),z=sp.getZ(i),y=sp.getY(i),a=Math.atan2(z,x),k=1+Math.sin(a*9)*.04+Math.sin(a*23+y)*.02+(y<-1?Math.max(0,-1-y)*.12*Math.max(0,Math.sin(a*5)):0);sp.setX(i,x*k);sp.setZ(i,z*k)}st.computeVertexNormals();
 BARK.wrapS=BARK.wrapT=T.RepeatWrapping;const stump=mesh(st,mBark,0,1.7,0,g);
 const ringT=cv(256,256,(x,w,h)=>{x.fillStyle="#d8b07a";x.fillRect(0,0,w,h);for(let r=8;r<128;r+=6+Math.random()*5){x.strokeStyle=`rgba(120,75,35,${.3+Math.random()*.3})`;x.lineWidth=2;x.beginPath();x.ellipse(128,128,r,r*.97,0,0,TAU);x.stroke()}x.strokeStyle="#5a3a1a";x.lineWidth=14;x.beginPath();x.arc(128,128,121,0,TAU);x.stroke()});
 mesh(new T.CircleGeometry(2.42,32).rotateX(-Math.PI/2),M(0xffffff,{map:ringT}),0,3.41,0,g);
 // Moos-Kappe und Pilzchen
 for(let i=0;i<7;i++){const a=i/7*TAU+.3;mesh(blob(.5,8,6,.3,i+4),M(0x4f8a35,{roughness:1}),Math.cos(a)*2.3,3.35,Math.sin(a)*2.3,g).scale.set(1,.35,1)}
 for(let i=0;i<5;i++){const a=-1.2+i*.25,x=Math.cos(a)*2.75,z=Math.sin(a)*2.75;mesh(new T.CylinderGeometry(.04,.05,.18,6),M(0xf3e6c8),x,.6+i*.35,z,g);mesh(new T.SphereGeometry(.14,10,6,0,TAU,0,Math.PI/2),M(0xe85a3c),x,.68+i*.35,z,g).scale.y=.6}
 // Wurzeln
 for(let i=0;i<8;i++){const a=i/8*TAU+.2,c=new T.CatmullRomCurve3([V3(Math.cos(a)*2.4,1.1,Math.sin(a)*2.4),V3(Math.cos(a)*3.2,.4,Math.sin(a)*3.2),V3(Math.cos(a)*3.9,0,Math.sin(a)*3.9)]);mesh(new T.TubeGeometry(c,10,.22,7,false),mBark,0,0,0,g)}
 // Tür (Rundbogen) und Fenster
 const door=new T.Shape();door.moveTo(-.65,0);door.lineTo(-.65,1.3);door.absarc(0,1.3,.65,Math.PI,0,true);door.lineTo(.65,0);door.lineTo(-.65,0);
 const dm=mesh(new T.ShapeGeometry(door,16),M(0x2a1a10,{roughness:1}),0,.05,2.93,g,false);
 const dw=mesh(new T.ShapeGeometry(door,16),mWood2,0,.05,2.95,g,false);dw.scale.set(.86,.92,1);dw.position.x=-.08;dw.rotation.y=-.6;P.door=dw;dw.userData.dyn=1;
 mesh(new T.TorusGeometry(.66,.07,6,20,Math.PI),mDWood,0,1.35,2.94,g);
 mesh(new T.CircleGeometry(.34,20),mGlow(0xffb95a),1.25,2.05,2.72,g,false).rotation.y=.42;mesh(new T.TorusGeometry(.36,.06,6,20),mDWood,1.25,2.05,2.73,g).rotation.y=.42;glow(g,1.3,2.05,2.9,1.6,0xffa040,.5);
 glow(g,0,.8,3.05,2.4,0xff9a3c,.35);
 // Schornstein mit Rauch
 const ch=new T.Group();ch.position.set(-1.1,3.4,-.6);g.add(ch);mesh(new T.CylinderGeometry(.34,.4,1.5,10),mStone,0,.75,0,ch);mesh(new T.CylinderGeometry(.44,.44,.18,10),mStone,0,1.55,0,ch);
 const smoke=[];const smT=cv(64,64,(x)=>{const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,"rgba(240,240,240,.9)");gr.addColorStop(1,"rgba(240,240,240,0)");x.fillStyle=gr;x.fillRect(0,0,64,64)});
 for(let i=0;i<8;i++){const s=new T.Sprite(new T.SpriteMaterial({map:smT,transparent:true,opacity:0,depthWrite:false,color:0xd8d4cc}));ch.add(s);smoke.push({s,t:i/8})}
 // Schild
 const sg=textPlane(signTex(["Hämmerles","Schmiede"],{bg:"#b57a44",fs:66}),2,.8);sg.position.set(0,2.75,2.86);g.add(sg);
 // Amboss
 const anv=new T.Group();anv.position.set(1.9,0,3.3);g.add(anv);mesh(new T.CylinderGeometry(.35,.45,.55,8),mDWood,0,.27,0,anv);mesh(new T.BoxGeometry(.32,.28,.5),mIron,0,.68,0,anv);mesh(new T.BoxGeometry(.5,.22,1),mIron,0,.92,0,anv);const horn=mesh(new T.ConeGeometry(.12,.5,8),mIron,0,.92,.72,anv);horn.rotation.x=Math.PI/2;
 const hotBar=mesh(new T.BoxGeometry(.08,.05,.5),new T.MeshStandardMaterial({color:0xff6a1a,emissive:0xff5a10,emissiveIntensity:1.4}),0,1.05,-.05,anv,false);
 // Schleifstein
 const gw=new T.Group();gw.position.set(-2.2,0,3.1);g.add(gw);for(const s of[-1,1])mesh(new T.BoxGeometry(.08,.9,.08),mDWood,s*.28,.45,0,gw);const wheel=mesh(new T.CylinderGeometry(.42,.42,.16,20),mStone,0,.95,0,gw);wheel.userData.dyn=1;wheel.rotation.z=Math.PI/2;
 // großes Zahnrad an der Wand
 const gear=new T.Group();gear.userData.dyn=1;gear.position.set(-1.45,1.9,2.55);gear.rotation.y=-.5;g.add(gear);mesh(new T.CylinderGeometry(.5,.5,.12,20).rotateX(Math.PI/2),M(0xb07a3a,{metalness:.7,roughness:.35}),0,0,0,gear);for(let i=0;i<10;i++){const tth=mesh(new T.BoxGeometry(.18,.2,.12),M(0xb07a3a,{metalness:.7,roughness:.35}),Math.cos(i/10*TAU)*.56,Math.sin(i/10*TAU)*.56,0,gear);tth.rotation.z=i/10*TAU}mesh(new T.CylinderGeometry(.12,.12,.16,10).rotateX(Math.PI/2),mIron,0,0,0,gear);
 // Werkbank mit Werkzeug
 const wb=new T.Group();wb.position.set(2.8,0,1.2);wb.rotation.y=-1.1;g.add(wb);mesh(new T.BoxGeometry(1.6,.12,.7),mWood,0,.9,0,wb);for(const[x,z]of[[-.7,-.28],[.7,-.28],[-.7,.28],[.7,.28]])mesh(new T.BoxGeometry(.1,.9,.1),mDWood,x,.45,z,wb);
 mesh(new T.BoxGeometry(.5,.05,.08),mIron,-.3,1,0,wb);mesh(new T.CylinderGeometry(.03,.03,.45,6),mDWood,.3,.98,.1,wb).rotation.z=Math.PI/2;mesh(new T.BoxGeometry(.12,.12,.22),mIron,.52,.98,.1,wb);barrel(wb,.2,.96,-.15,.25);
 // Hämmerle, der Käfer-Schmied
 const bt=new T.Group();bt.userData.dyn=1;bt.position.set(1.15,0,3.3);bt.rotation.y=-Math.PI/2;g.add(bt);P.bt=bt;const shell=new T.MeshPhysicalMaterial({color:0x2f63c9,metalness:.35,roughness:.25,clearcoat:1});
 const bd=mesh(new T.SphereGeometry(.5,20,16),shell,0,.85,.15,bt);bd.scale.set(1,1.25,.9);mesh(new T.BoxGeometry(.02,.95,.02),M(0x10204a),0,.92,.6,bt,false);
 const hd=new T.Group();hd.position.set(0,1.55,-.1);bt.add(hd);mesh(new T.SphereGeometry(.3,16,12),M(0x1a1a22,{roughness:.4}),0,0,0,hd);
 for(const s of[-1,1]){mesh(new T.SphereGeometry(.1,10,8),M(0xffffff,{roughness:.2}),s*.13,.06,-.24,hd,false);mesh(new T.SphereGeometry(.05,8,6),M(0x111111),s*.13,.07,-.32,hd,false);const hornC=new T.CatmullRomCurve3([V3(s*.1,.2,-.15),V3(s*.25,.45,-.3),V3(s*.15,.62,-.45)]);mesh(new T.TubeGeometry(hornC,8,.035,6,false),M(0x5a3a1a),0,0,0,hd)}
 mesh(new T.TorusGeometry(.09,.02,6,12,Math.PI),M(0xffffff),0,-.1,-.27,hd,false).rotation.z=Math.PI;
 mesh(new T.BoxGeometry(.7,.5,.05),M(0x7a4a22,{roughness:.9}),0,.9,-.36,bt);// Schürze
 for(const s of[-1,1])for(let k=0;k<3;k++){const l=mesh(new T.CylinderGeometry(.035,.03,.55,6),M(0x111118),s*.42,.32+k*.12,-.1+k*.25,bt);l.rotation.z=s*.7}
 const arm=new T.Group();arm.position.set(.42,1.15,-.1);bt.add(arm);P.arm=arm;mesh(new T.CylinderGeometry(.045,.04,.5,6),M(0x111118),0,.0,-.22,arm).rotation.x=Math.PI/2;
 const ham=new T.Group();ham.position.set(0,0,-.48);arm.add(ham);mesh(new T.CylinderGeometry(.03,.03,.5,6),mDWood,0,.2,0,ham);mesh(new T.BoxGeometry(.28,.15,.15),mIron,0,.45,0,ham);
 const sparkM=new T.SpriteMaterial({map:glowTex,color:0xffb040,transparent:true,blending:T.AdditiveBlending,depthWrite:false});const SPK=[];for(let i=0;i<10;i++){const s=new T.Sprite(sparkM.clone());s.scale.setScalar(.15);s.visible=false;anv.add(s);SPK.push({s,v:V3(0,0,0),t:0})}
 let hamT=0,heat=1;
 P.anim.push((dt,t,near,dist)=>{gear.rotation.z+=dt*.6;wheel.rotation.x+=dt*3;
  for(const o of smoke){o.t+=dt*.18;if(o.t>1)o.t-=1;o.s.position.set(Math.sin(o.t*5+t*.3)*.25+o.t*.6,1.7+o.t*3.2,Math.cos(o.t*4)*.2);o.s.scale.setScalar(.5+o.t*1.8);o.s.material.opacity=Math.sin(o.t*Math.PI)*.45}
  hamT+=dt;const cyc=hamT%1.4;arm.rotation.x=cyc<.9?-.9*Math.sin(cyc/.9*Math.PI*.5):-.9+(.9)*Math.min(1,(cyc-.9)/.1)*1.25;if(cyc>=1&&cyc-dt<1){heat=1;for(const sp of SPK){sp.s.visible=true;sp.t=.4+Math.random()*.3;sp.s.position.set(0,1.06,0);sp.v.set((Math.random()-.5)*2.5,1.5+Math.random()*2,(Math.random()-.5)*2.5)}
   if(dist<14&&A())A().tone(1700+Math.random()*300,.05,"triangle",.05*(1-dist/14))}
  for(const sp of SPK){if(sp.t<=0){sp.s.visible=false;continue}sp.t-=dt;sp.v.y-=8*dt;sp.s.position.addScaledVector(sp.v,dt);sp.s.material.opacity=Math.min(1,sp.t*3)}
  heat=Math.max(.4,heat-dt*.5);hotBar.material.emissiveIntensity=heat*1.6;hd.rotation.y=near?.0:Math.sin(t*.5)*.3;P.door.rotation.y=-.6+Math.sin(t*.7)*.05});
 P.coll=[[q.x,q.z,3.1]];P.r=6.2}
// Auftragsbrett mit Dach, Zetteln und schwebendem Ausrufezeichen
function buildBrett(q){const g=base(q),P=PL.brett;
 for(const s of[-1,1])mesh(new T.CylinderGeometry(.11,.13,3,8),mDWood,s*1.3,1.5,0,g);
 mesh(new T.BoxGeometry(2.8,1.7,.12),mWood,0,1.75,0,g);mesh(new T.BoxGeometry(2.95,.12,.2),mDWood,0,2.65,0,g);mesh(new T.BoxGeometry(2.95,.12,.2),mDWood,0,.88,0,g);
 const sh=shingleTex("#7a4a2a","#4a2a14");const rg=new T.Group();rg.position.y=2.95;g.add(rg);const rm=new T.MeshStandardMaterial({map:sh,side:T.DoubleSide,roughness:.9});for(const s of[-1,1]){const r=mesh(new T.PlaneGeometry(3.4,1.1),rm,0,0,s*.42,rg);r.rotation.x=-s*.98}
 const ttl=textPlane(signTex(["Aufträge"],{bg:"#e9c07a",fs:96,h:150}),1.3,.38);ttl.position.set(0,2.38,.08);g.add(ttl);
 P.notes=[];for(let i=0;i<3;i++){const n=textPlane(cv(8,8,()=>{}),.74,.92);n.position.set(-.88+i*.88,1.6,.075);n.rotation.z=(i-1)*.06;g.add(n);P.notes.push(n);n.userData.keep=1;mesh(new T.SphereGeometry(.04,8,6),M(0xe2463c),-.88+i*.88,2.0,.1,g,false)}
 const ex=new T.Sprite(new T.SpriteMaterial({map:cv(128,128,(x)=>{x.font="900 110px Fredoka, sans-serif";x.textAlign="center";x.textBaseline="middle";x.lineWidth=16;x.strokeStyle="#2a1a0e";x.strokeText("!",64,68);x.fillStyle="#ffc93c";x.fillText("!",64,68)}),transparent:true,depthWrite:false}));ex.scale.setScalar(1);ex.position.y=4;g.add(ex);P.ex=ex;
 lantern(g,1.45,2.55,.3);
 P.anim.push((dt,t)=>{ex.position.y=4+Math.sin(t*3)*.15;ex.visible=qClaimable()>0});
 P.coll=[[q.x,q.z,1.2]];P.r=4.6}
function drawNotes(){const P=PL.brett;if(!P||!G.qs)return;G.qs.list.forEach((qq,i)=>{const d=QDEF[qq.t];const tex=cv(256,320,(x,w,h)=>{x.fillStyle=qq.c?"#d8f0c0":"#fbf0d6";x.fillRect(0,0,w,h);for(let k=0;k<6;k++){x.fillStyle=`rgba(150,110,60,${Math.random()*.08})`;x.beginPath();x.arc(Math.random()*w,Math.random()*h,30+Math.random()*40,0,TAU);x.fill()}
  x.strokeStyle="rgba(80,50,20,.35)";x.lineWidth=3;x.strokeRect(6,6,w-12,h-12);x.fillStyle="#3a2412";x.textAlign="center";x.font="700 46px Fredoka, sans-serif";x.fillText(d.short,w/2,74);x.font="700 70px Fredoka, sans-serif";x.fillText(fmt(Math.min(qq.n,qq.g))+"/"+fmt(qq.g),w/2,175);
  x.fillStyle="rgba(60,40,20,.2)";x.fillRect(30,210,w-60,22);x.fillStyle=qq.n>=qq.g?"#58b347":"#e2a03c";x.fillRect(30,210,(w-60)*Math.min(1,qq.n/qq.g),22);if(qq.c){x.save();x.translate(w/2,270);x.rotate(-.2);x.strokeStyle="#3f8f2e";x.lineWidth=6;x.strokeRect(-80,-28,160,56);x.fillStyle="#3f8f2e";x.font="700 40px Fredoka, sans-serif";x.fillText("ERLEDIGT",0,14);x.restore()}});
  const n=P.notes[i];if(n.material.map)n.material.map.dispose();n.material.map=tex;n.material.needsUpdate=true})}
// Glücksbrunnen: Steinmauer, Schindeldach, Kurbel, Eimer, glitzerndes Wasser
function buildBrunnen(q){const g=base(q),P=PL.brunnen;STONE.wrapS=T.RepeatWrapping;
 const wall=new T.CylinderGeometry(1.5,1.6,1.1,28,1,true);const wm=M(0xffffff,{map:STONE,roughness:.9,side:T.DoubleSide});const tex=STONE.clone();tex.needsUpdate=true;tex.wrapS=T.RepeatWrapping;tex.repeat.set(3,1);wm.map=tex;mesh(wall,wm,0,.55,0,g);
 mesh(new T.TorusGeometry(1.55,.16,8,32).rotateX(Math.PI/2),mStone,0,1.1,0,g);
 const water=mesh(new T.CircleGeometry(1.4,28).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x2a8fa8,roughness:.05,metalness:.2,emissive:0x0a3a48,emissiveIntensity:.5,envMapIntensity:1.3}),0,.7,0,g,false);
 P.sparkles=[];for(let i=0;i<6;i++){const s=glow(g,(Math.random()-.5)*1.8,.75,(Math.random()-.5)*1.8,.35,0xbff6ff,.0);P.sparkles.push(s)}
 for(let i=0;i<9;i++){const a=Math.random()*TAU,r=Math.random()*1.1;mesh(new T.CylinderGeometry(.09,.09,.02,12),mGold,Math.cos(a)*r,.66,Math.sin(a)*r,g,false).rotation.set(Math.random()*.4,0,Math.random()*.4)}
 for(const s of[-1,1])mesh(new T.BoxGeometry(.18,2.4,.18),mDWood,s*1.35,2.1,0,g);
 const roofG=new T.ConeGeometry(2.3,1.3,4,1);roofG.rotateY(Math.PI/4);const sh=shingleTex("#c4463a","#6a1a14");mesh(roofG,new T.MeshStandardMaterial({map:sh,roughness:.85}),0,3.9,0,g);mesh(new T.SphereGeometry(.14,10,8),mGold,0,4.6,0,g);
 const ax=new T.Group();ax.position.set(0,2.6,0);g.add(ax);P.ax=ax;mesh(new T.CylinderGeometry(.09,.09,2.8,8).rotateZ(Math.PI/2),mDWood,0,0,0,ax);for(let i=0;i<5;i++)mesh(new T.TorusGeometry(.12,.03,6,10).rotateY(Math.PI/2),M(0xc9b48a),-.3+i*.09,0,0,ax);
 const cr=new T.Group();cr.position.set(1.5,2.6,0);g.add(cr);P.crank=cr;mesh(new T.BoxGeometry(.06,.5,.06),mIron,0,-.25,0,cr);mesh(new T.CylinderGeometry(.04,.04,.25,6).rotateZ(Math.PI/2),mDWood,.12,-.5,0,cr);
 P.rope=mesh(new T.CylinderGeometry(.02,.02,1,5),M(0xc9b48a),0,2.1,0,g,false);P.rope.userData.dyn=1;
 const bk=new T.Group();bk.userData.dyn=1;g.add(bk);P.bucket=bk;mesh(new T.CylinderGeometry(.22,.17,.32,12,1,true),M(0x9a6a3a,{side:T.DoubleSide}),0,0,0,bk);mesh(new T.TorusGeometry(.22,.02,6,14).rotateX(Math.PI/2),mIron,0,.15,0,bk);
 const sg=textPlane(signTex(["Glücksbrunnen"],{bg:"#e9c07a",fs:76,h:120}),1.6,.38);sg.position.set(0,1.3,1.72);sg.rotation.x=-.15;g.add(sg);
 for(let i=0;i<10;i++){const a=i/10*TAU;mesh(new T.SphereGeometry(.18+Math.random()*.1,8,6),M(0x4f8a35,{roughness:1}),Math.cos(a)*1.85,.08,Math.sin(a)*1.85,g).scale.y=.6}
 P.bucketY=1.6;
 P.anim.push((dt,t)=>{for(const[i,s]of P.sparkles.entries()){const k=(t*.6+i*.37)%1;s.material.opacity=Math.sin(k*Math.PI)*.9;if(k<.02)s.position.set((Math.random()-.5)*1.8,.75,(Math.random()-.5)*1.8)}
  water.material.emissiveIntensity=.45+Math.sin(t*2)*.1;const by=P.bucketY;P.bucket.position.set(0,by,0);P.rope.scale.y=Math.max(.05,2.6-by-.15);P.rope.position.y=(2.6+by+.15)/2;P.bucket.rotation.y=Math.sin(t)*.3});
 P.coll=[[q.x,q.z,1.8]];P.r=4.5}
// Pilz-Schrein: Pilzhaus mit Tagestruhe und Glühwürmchen
function buildSchrein(q){const g=base(q),P=PL.schrein;
 const pts=[];for(let i=0;i<=12;i++){const t=i/12;pts.push(new T.Vector2(1.1+Math.sin(t*Math.PI)*.15-t*.2,t*2.6))}mesh(new T.LatheGeometry(pts,28),M(0xf3e6c8,{roughness:.8}),0,0,0,g);
 const capT=cv(512,256,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#ff5a46");gr.addColorStop(1,"#b52a22");x.fillStyle=gr;x.fillRect(0,0,w,h);for(let i=0;i<26;i++){const cx=Math.random()*w,cy=Math.random()*h*.85,r=8+Math.random()*16;x.fillStyle="#fff6e6";x.beginPath();x.ellipse(cx,cy,r*1.4,r,0,0,TAU);x.fill();x.fillStyle="rgba(0,0,0,.08)";x.beginPath();x.ellipse(cx+2,cy+3,r*1.4,r,0,0,TAU);x.fill()}});
 const cap=mesh(new T.SphereGeometry(2.4,32,18,0,TAU,0,Math.PI/2),new T.MeshPhysicalMaterial({map:capT,roughness:.4,clearcoat:.5}),0,2.35,0,g);cap.scale.y=.72;
 mesh(new T.CylinderGeometry(2.4,1.3,.3,32,1,true),M(0xe8d6b0,{side:T.DoubleSide}),0,2.2,0,g);
 const door=new T.Shape();door.moveTo(-.4,0);door.lineTo(-.4,.9);door.absarc(0,.9,.4,Math.PI,0,true);door.lineTo(.4,0);mesh(new T.ShapeGeometry(door,12),mWood2,0,.02,1.3,g,false);mesh(new T.TorusGeometry(.41,.05,6,16,Math.PI),mDWood,0,.92,1.3,g);mesh(new T.SphereGeometry(.05,8,6),mGold,.25,.6,1.33,g,false);mesh(new T.BoxGeometry(1,.06,.5),mStone,0,.03,1.5,g);
 for(const s of[-1,1]){mesh(new T.CircleGeometry(.22,16),mGlow(0xffd27a),s*.72,1.55,1.06,g,false).rotation.y=s*.6;glow(g,s*.75,1.55,1.2,1,0xffc46a,.45)}
 // Zaun
 for(const side of[-1,1]){const as=[];for(let i=0;i<6;i++)as.push(side*(.42+i*.2));as.forEach((a,i)=>{const r=3.1;mesh(new T.BoxGeometry(.13,.75,.07),mWood2,Math.sin(a)*r,.37,Math.cos(a)*r,g).rotation.y=a;mesh(new T.ConeGeometry(.09,.12,4),mWood2,Math.sin(a)*r,.8,Math.cos(a)*r,g).rotation.y=a+Math.PI/4;if(i){const b=as[i-1],m=(a+b)/2,len=Math.abs(a-b)*r+.05;for(const h of[.25,.55]){mesh(new T.BoxGeometry(len,.07,.04),mDWood,Math.sin(m)*(r-.05),h,Math.cos(m)*(r-.05),g).rotation.y=m}}})}
 // Truhe
 const ch=new T.Group();ch.userData.dyn=1;ch.position.set(0,0,2.1);g.add(ch);P.chest=ch;
 if(window.QXC){const cb=QXC.build("w");cb.g.traverse(o=>{if(o.isMesh)o.castShadow=true});ch.add(cb.g);P.lid=cb.lid}else{mesh(new T.BoxGeometry(1,.55,.65),mWood,0,.3,0,ch);for(const s of[-1,1])mesh(new T.BoxGeometry(.08,.57,.67),mGold,s*.35,.3,0,ch);
 const lid=new T.Group();lid.position.set(0,.57,-.32);ch.add(lid);P.lid=lid;const lg=new T.CylinderGeometry(.33,.33,1,16,1,false,0,Math.PI);lg.rotateZ(Math.PI/2);lg.rotateX(Math.PI/2);mesh(lg,mWood,0,0,.32,lid).rotation.x=-Math.PI/2;
 mesh(new T.BoxGeometry(.18,.2,.06),mGold,0,.18,.34,ch)}P.cglow=glow(ch,0,.7,0,2.5,0xffd84a,.0);
 // Glühwürmchen
 P.ff=[];for(let i=0;i<10;i++){const s=glow(g,0,0,0,.25,0xdfff6a,.9);P.ff.push({s,a:Math.random()*TAU,r:1.5+Math.random()*2.5,h:.6+Math.random()*2.6,sp:.2+Math.random()*.5})}
 P.lidA=0;
 P.anim.push((dt,t)=>{for(const f of P.ff){f.a+=dt*f.sp;f.s.position.set(Math.cos(f.a)*f.r,f.h+Math.sin(t*1.3+f.a*3)*.3,Math.sin(f.a)*f.r);f.s.material.opacity=.4+Math.sin(t*4+f.a*7)*.4}
  const av=dailyAvail();P.cglow.material.opacity=av?.45+Math.sin(t*3)*.2:0;const want=P.open>0?-1.6:(av?-.12-Math.max(0,Math.sin(t*5))*.12:0);P.open=Math.max(0,(P.open||0)-dt);P.lidA+=(want-P.lidA)*Math.min(1,dt*6);P.lid.rotation.x=P.lidA;ch.position.y=av?Math.max(0,Math.sin(t*5))*.04:0});
 P.coll=[[q.x,q.z,1.6],[q.x-Math.sin(q.a)*2.1,q.z-Math.cos(q.a)*2.1,.6]];P.r=4.8}
// Wegweiser am Bergrand
function buildWegweiser(){const a=.18,d=HR+5.2,x=Math.sin(a)*d,z=Math.cos(a)*d;const g=new T.Group();g.position.set(x,groundY(x,z),z);PG.add(g);
 // Steinsockel mit Kieseln, dicker Pfosten, kleines Dach und Laterne obendrauf
 mesh(new T.CylinderGeometry(.48,.6,.34,10),mStone,0,.17,0,g);for(let k=0;k<5;k++){const an=k*1.26+.3,r=.62+(k%2)*.12;const st=mesh(new T.DodecahedronGeometry(.11+(k%3)*.04,0),mStone,Math.cos(an)*r,.06,Math.sin(an)*r,g);st.rotation.set(k,k*2,0)}
 mesh(new T.CylinderGeometry(.13,.16,4.1,10),mBark,0,2.2,0,g);mesh(new T.CylinderGeometry(.2,.2,.12,10),mDWood,0,4.24,0,g);
 const roof=mesh(new T.ConeGeometry(.42,.42,4),mDWood,0,4.5,0,g);roof.rotation.y=Math.PI/4;mesh(new T.SphereGeometry(.07,8,6),mGold,0,4.75,0,g);
 const L=[["laden","Laden"],["brett","Aufträge"],["werk","Schmiede"],["brunnen","Brunnen"],["schrein","Schrein"],["steg","Angelsteg"],["garten","Garten"],["museum","Museum"]].filter(([id])=>PLC.some(p=>p.id===id));
 const sp=Math.min(.44,3.2/Math.max(1,L.length));
 L.forEach(([id,n],i)=>{const q=PLC.find(p=>p.id===id);const ang=Math.atan2(q.x-x,q.z-z);const arm=new T.Group();arm.position.y=3.85-i*sp;arm.rotation.y=ang-Math.PI/2;g.add(arm);
  const tex=signTex([n],{bg:["#f0cf8a","#e2b26e","#d6a066"][i%3],fs:96,h:120});
  mesh(new T.BoxGeometry(1.45,.34,.07),mWood2,.86,0,0,arm);const tip=mesh(new T.CylinderGeometry(.24,.24,.07,3),mWood2,1.6,0,0,arm);tip.rotation.x=Math.PI/2;
  for(const sd of[1,-1]){const p=textPlane(tex,1.36,.28);p.position.set(.86,0,sd*.037);if(sd<0)p.rotation.y=Math.PI;arm.add(p)}
  for(const nx of[.22,1.5])for(const sd of[1,-1])mesh(new T.SphereGeometry(.025,6,4),mIron,nx,0,sd*.04,arm,false)});
 COLLX.push([x,z,.6])}
const COLLX=[];
function addColl(){for(const k in PL)for(const c of PL[k].coll||[])COLL.push(c);for(const c of COLLX)COLL.push(c)}
function finish(id){const P=PL[id];mergeStatic(P.g);P.det=[];P.g.traverse(o=>{if(o===P.g)return;if(o.isSprite||(o.userData.dyn&&o.parent&&!(function u(x){for(let p=x.parent;p&&p!==P.g;p=p.parent)if(p.userData.dyn)return 1})(o)))P.det.push(o);if(o.isMesh&&o.castShadow){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const sc=o.getWorldScale(new T.Vector3());if(o.geometry.boundingSphere.radius*Math.max(sc.x,sc.y,sc.z)<.2)o.castShadow=false}})}
const BLD={laden:buildLaden,brett:buildBrett,werk:buildWerk,brunnen:buildBrunnen,schrein:buildSchrein};
function buildAll(){for(const q of PLC){if(!BLD[q.id])continue;try{BLD[q.id](q);finish(q.id)}catch(e){console.warn("Ort",q.id,e)}}try{buildWegweiser()}catch(e){console.warn(e)}
 PG.traverse(o=>{if(o.isMesh&&o.material&&!o.material.isMeshBasicMaterial)o.material.envMapIntensity=o.material.envMapIntensity||.6});addColl()}
{const _bw=buildWorld;buildWorld=function(i){_bw(i);addColl()}}
// ---------------- Daten: Aufträge, Serie, Pfad ----------------
const QDEF={
 fang:{short:"Fliegen",txt:g=>"Friss "+fmt(g)+" Fliegen",goal:()=>Math.round(bagCap()*3/10)*10||100,ic:"🪰"},
 sack:{short:"Säcke",txt:g=>"Bring "+g+" volle Säcke zur Spinnen-Waage",goal:r=>3+(r()*3|0),ic:"🎒"},
 muenz:{short:"Münzen",txt:g=>"Verdiene "+fmt(g)+" Münzen",goal:()=>Math.round(bagVal()*4),ic:"🪙"},
 schatz:{short:"Schätze",txt:g=>"Finde "+g+" Schatz"+(g>1?"e":"")+" im Berg",goal:r=>1+(r()<.4?1:0),ic:"💎"},
 teich:{short:"Teich",txt:()=>"Besuche den Teich und quake am Ufer",goal:()=>1,ic:"🌊"},
 brunnen:{short:"Brunnen",txt:()=>"Wirf eine Münze in den Glücksbrunnen",goal:()=>1,ic:"⛲"},
 wandern:{short:"Hüpfen",txt:g=>"Hüpfe "+g+" Meter weit",goal:r=>200+(r()*4|0)*50,ic:"🥾"},
 gold:{short:"Goldfliegen",txt:g=>"Fange "+g+" goldene Fliegen",goal:r=>4+(r()*4|0),ic:"🌟"}};
function seedOf(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function qRoll(salt){const day=dayKey(),r=rnd(seedOf(day+(salt||""))),keys=Object.keys(QDEF);const out=[];while(out.length<3){const k=pick(r,keys);if(out.some(o=>o.t===k))continue;if(k==="schatz"&&!(G.hp&&G.hp.tr&&G.hp.tr.some(t=>!t[4])))continue;out.push({t:k,g:QDEF[k].goal(r),n:0,c:0})}
 return{d:day,list:out,b:0,rr:0}}
// Spielstand-Aufträge prüfen: unbekannte Arten oder kaputte Einträge (alte Versionen) führen zu neuen Aufträgen statt zu Fehlern
function qValid(qs){return !!qs&&typeof qs==="object"&&Array.isArray(qs.list)&&qs.list.length>0&&qs.list.every(q=>q&&typeof q==="object"&&QDEF[q.t]&&isFinite(q.n)&&isFinite(q.g)&&q.g>0)}
function qEnsure(){if(G.qs&&!qValid(G.qs)){plErr(new Error("Aufträge im Spielstand ungültig – neu gewürfelt"));G.qs=null}if(!G.qs||G.qs.d!==dayKey()){const rr=G.qs&&G.qs.d===dayKey()?G.qs.rr:0;G.qs=qRoll();G.qs.rr=rr;drawNotes();save()}}
function qClaimable(){if(!G.qs)return 0;return G.qs.list.filter(q=>!q.c&&q.n>=q.g).length+(G.qs.list.every(q=>q.c)&&!G.qs.b?1:0)}
function qAdd(t,n){if(!started||started.no||!G.qs)return;let ch=false;for(const q of G.qs.list){if(q.t!==t||q.c||q.n>=q.g)continue;q.n=Math.min(q.g,q.n+n);ch=true;if(q.n>=q.g){toast("📜 Auftrag erfüllt: "+QDEF[q.t].txt(q.g)+" – Belohnung am Auftragsbrett!");if(A())A().treasure()}}if(ch){qDirty=true;trkT=0}}
let qDirty=false;
function qReward(i){const v=bagVal();return{c:Math.round(v*(2.5+i)),x:Math.round(need(G.lvl)*.18),s:1}}
// Tagesbelohnung (7-Tage-Serie)
const DREW=[{ic:"🪙",n:"Münzen",f:()=>{const c=bagVal()*3;G.coins+=c;return"+"+fmt(c)+" 🪙"}},{ic:"🔷",n:"XP",f:()=>{const x=Math.round(need(G.lvl)*.5);addXp(x);return"+"+fmt(x)+" XP"}},{ic:"💰",n:"Sack",f:()=>{const c=bagVal()*6;G.coins+=c;return"+"+fmt(c)+" 🪙"}},{ic:"⚡",n:"Rausch",f:()=>{G.rush=Math.max(Date.now(),G.rush||0)+120000;return"2 Min. doppelte Münzen!"}},{ic:"🗝️",n:"Geheim",f:()=>{const c=bagVal()*8;G.coins+=c;if(Math.random()<.5){secGive("Tages-Schrein");return"Geheim-Fund + "+fmt(c)+" 🪙"}return"+"+fmt(c)+" 🪙"}},{ic:"⭐",n:"XP ×2",f:()=>{const x=need(G.lvl);addXp(x);return"+"+fmt(x)+" XP"}},{ic:"🎁",n:"Truhe",f:()=>{const free=EXCL.filter(x=>!G.items[x[0]]);if(free.length){const e=pick(Math.random,free);G.items[e[0]]=1;try{itApplyLook()}catch(er){}return e[1]+" "+e[2]+" – exklusiv!"}const c=bagVal()*20;G.coins+=c;return"+"+fmt(c)+" 🪙"}}];
function dailyAvail(){return !G.dly||G.dly.d!==dayKey()}
function dailyStreak(){if(!G.dly)return 0;if(G.dly.d===dayKey()||G.dly.d===dayKey(-1))return G.dly.s;return 0}
// Quaxis Pfad: Sterne aus Aufträgen und Tagesbelohnung schalten Stationen frei
const PATHN=100;
// Pfad 2.0: Stationen 41–100 kosten 3 ⭐; Meilensteine schenken Maschinen
const pathNeed=k=>k<40?(k+1)*2:80+(k-39)*3;
const PMACH={11:"feuer",24:"flamme",39:"band",59:"tnt",79:"zap"};
const MNAME={feuer:"🕯️ Feuerzeug-Pfahl",flamme:"🔥 Flammenwerfer-Arm",band:"⚙️ Förderband",tnt:"🧨 TNT-Kiste",zap:"⚡ Blitz-Pfahl"};
function turboAdd(ms){G.mtrb=Math.max(Date.now(),G.mtrb||0)+ms}
{if(typeof machStep==="function"){const _ms=machStep;machStep=function(dt){_ms((G.mtrb||0)>Date.now()?dt*2:dt)}}}
function pathRew(k){const v=bagVal(),m=(k+1)%5===0,big=(k+1)%10===0;
 if(PMACH[k]){const id=PMACH[k];return{ic:"⚙️",n:"Maschine",f:()=>{G.mach=G.mach||{};if(!G.mach[id]){G.mach[id]=1;try{machBuild(id)}catch(e){}return "Gratis-Maschine: "+MNAME[id]+"!"}turboAdd(15*60000);return"15 Min. Maschinen-Turbo"}}}
 if(k===99)return{ic:"👑",n:"Finale",f:()=>{turboAdd(60*60000);G.coins+=v*60;secGive("Pfad-Finale");return"+"+fmt(v*60)+" 🪙 · 1 Std. Maschinen-Turbo"}};if(big)return{ic:"🎁",n:"Exklusiv",f:()=>{const free=EXCL.filter(x=>!G.items[x[0]]);if(free.length){const e=free[0];G.items[e[0]]=1;try{itApplyLook()}catch(er){}return e[1]+" "+e[2]}const c=v*25;G.coins+=c;return"+"+fmt(c)+" 🪙"}};
 if(m)return{ic:"🗝️",n:"Geheim",f:()=>{secGive("Quaxis Pfad");return"Geheim-Fund!"}};
 if(k>=40&&!m)return[{ic:"🪙",n:fmt(v*3),f:()=>{G.coins+=v*3;return"+"+fmt(v*3)+" 🪙"}},{ic:"⚙️",n:"Turbo",f:()=>{turboAdd(5*60000);return"5 Min. Maschinen-Turbo (doppelt so schnell)"}},{ic:"🔷",n:"XP",f:()=>{const x=Math.round(need(G.lvl)*.45);addXp(x);return"+"+fmt(x)+" XP"}},
  {ic:"⭐",n:"Begleiter",f:()=>{const pk=G.petSel;if(pk&&G.pets&&G.pets[pk]){if((G.pets[pk]|0)<5){G.pets[pk]=(G.pets[pk]|0)+1;return"Begleiter-Stern für dein Tier! (★"+G.pets[pk]+")"}}const c=v*5;G.coins+=c;return"+"+fmt(c)+" 🪙"}},
  {ic:"⚡",n:"Rausch",f:()=>{G.rush=Math.max(Date.now(),G.rush||0)+120000;return"2 Min. doppelte Münzen"}},{ic:"💰",n:fmt(v*6),f:()=>{G.coins+=v*6;return"+"+fmt(v*6)+" 🪙"}}][k%6];
 return[{ic:"🪙",n:fmt(v*2),f:()=>{G.coins+=v*2;return"+"+fmt(v*2)+" 🪙"}},{ic:"🔷",n:"XP",f:()=>{const x=Math.round(need(G.lvl)*.3);addXp(x);return"+"+fmt(x)+" XP"}},{ic:"⚡",n:"Rausch",f:()=>{G.rush=Math.max(Date.now(),G.rush||0)+60000;return"1 Min. doppelte Münzen"}},{ic:"💰",n:fmt(v*4),f:()=>{G.coins+=v*4;return"+"+fmt(v*4)+" 🪙"}}][k%4]}
{if(typeof addXp==="function"){const _ax=addXp;addXp=function(x){const l0=G.lvl;_ax(x);if(G.lvl>l0)setTimeout(()=>{try{starAdd(G.lvl-l0)}catch(e){}},900)}}}
function starAdd(n){G.pf=G.pf||{s:0,k:0};G.pf.s+=n;let got=[];while(G.pf.k<PATHN&&G.pf.s>=pathNeed(G.pf.k)){const r=pathRew(G.pf.k);got.push(r.f());G.pf.k++}if(got.length){toast("🐸 Quaxis Pfad: "+got.join(" · "));if(A())A().level()}}
// ---------------- Dialoge ----------------
const css=document.createElement("style");css.textContent=`
#plBtn{position:fixed;z-index:9;transform:translate(-50%,0);touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;display:none;align-items:center;gap:6px;padding:8px 14px 8px 10px;border-radius:999px;border:2.5px solid var(--ink,#2a1a0e);background:linear-gradient(180deg,#fff6dc,#f2d9a0);color:#2a1a0e;font:600 15px Fredoka,sans-serif;box-shadow:0 4px 0 #2a1a0e,0 8px 18px rgba(0,0,0,.3);white-space:nowrap;animation:plB 1.6s ease-in-out infinite}
#plBtn *{pointer-events:none}#plBtn:active{filter:brightness(.92)}
#plBtn .qi{width:26px;height:26px}#plBtn small{display:block;font-size:11px;opacity:.7;font-weight:500}
@keyframes plB{50%{box-shadow:0 4px 0 #2a1a0e,0 0 0 6px rgba(255,215,90,.45),0 8px 22px rgba(0,0,0,.3)}}
#mmap{position:fixed;z-index:5;left:calc(env(safe-area-inset-left,0px) + 10px);width:92px;height:92px;border-radius:50%;border:3px solid #2a1a0e;box-shadow:0 3px 0 #2a1a0e,0 6px 14px rgba(0,0,0,.3);background:#5c9a38;pointer-events:auto}
#qTrk{position:fixed;z-index:5;left:calc(env(safe-area-inset-left,0px) + 108px);font:600 12px Fredoka,sans-serif;color:#fff2d2;text-shadow:0 1px 0 #2a1a0e,0 0 4px rgba(0,0,0,.6);pointer-events:none;line-height:1.35}
#qTrk div{display:flex;align-items:center;gap:4px}#qTrk .qi{width:15px;height:15px}#qTrk b{color:#ffd75a}
body.inmenu #mmap,body.inmenu #qTrk,body.inmenu #plBtn{display:none!important}
.qrow{display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;background:rgba(255,241,207,.07);border:1.5px solid rgba(255,241,207,.12);margin-bottom:8px}
.qrow .qic{font-size:26px;width:38px;text-align:center}.qrow .qic .qi{width:34px;height:34px}
.qrow .qb{flex:1;min-width:0}.qrow .qt{font-weight:800;font-size:14px}.qrow .qp{height:9px;border-radius:9px;background:rgba(0,0,0,.35);margin-top:6px;overflow:hidden;border:1.5px solid rgba(0,0,0,.4)}
.qrow .qp i{display:block;height:100%;background:linear-gradient(90deg,#8be06a,#4fae38)}.qrow .qr{font-size:12px;opacity:.85;margin-top:4px}
.qrow.done{opacity:.55}.buy.dis{filter:grayscale(1);opacity:.5}
.days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:10px 0 14px}
.day{border-radius:12px;padding:6px 1px;text-align:center;background:rgba(255,241,207,.07);border:2px solid rgba(255,241,207,.12);font-size:10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.day .ic{font-size:22px;display:block;margin:2px 0}.day .ic .qi{width:26px;height:26px}.day.got{background:rgba(120,220,100,.18);border-color:#8be06a}.day.now{border-color:#ffd75a;box-shadow:0 0 0 2px rgba(255,215,90,.35);animation:plB2 1.2s ease-in-out infinite}
@keyframes plB2{50%{transform:translateY(-3px)}}
.ppath{display:flex;gap:0;overflow-x:auto;padding:10px 4px 16px;scroll-snap-type:x proximity}
.pn{flex:none;width:62px;text-align:center;position:relative;scroll-snap-align:center}
.pn:before{content:"";position:absolute;top:27px;left:-50%;width:100%;height:6px;background:rgba(255,241,207,.15);z-index:0}.pn:first-child:before{display:none}
.pn.got:before{background:#8be06a}
.pn .c{position:relative;z-index:1;width:48px;height:48px;margin:0 auto;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#24513f;border:3px solid rgba(255,241,207,.25);font-size:22px}
.pn .c .qi{width:28px;height:28px}.pn.got .c{background:#3f8f2e;border-color:#8be06a}.pn.nx .c{border-color:#ffd75a;box-shadow:0 0 12px rgba(255,215,90,.6)}.pn.big .c{width:56px;height:56px;margin-top:-4px;border-color:#b088ff}
.pn small{display:block;font-size:10px;opacity:.8;margin-top:4px;line-height:1.1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 2px}
.tabs{display:flex;gap:6px;margin:6px 0 10px}.tabs button{flex:1;border-radius:12px;padding:8px;font:600 14px Fredoka,sans-serif;border:2px solid rgba(255,241,207,.2);background:rgba(255,241,207,.06);color:#fff2d2}.tabs button.on{background:#ffd75a;color:#2a1a0e;border-color:#2a1a0e}
.wellres{min-height:44px;text-align:center;font:600 17px Fredoka,sans-serif;margin:8px 0}
`;document.head.appendChild(css);
function dlg(id,title){const d=document.createElement("div");d.className="dlg";d.id=id;d.innerHTML=`<div class="sheet"><button class="x" data-c>✕</button><h2>${title}</h2><div class="bd"></div></div>`;document.body.appendChild(d);
 const close=()=>{d.classList.remove("on");paused=false};d.querySelector("[data-c]").onclick=close;d.addEventListener("pointerdown",e=>{if(e.target===d)close()});return d}
const dQ=dlg("dQuest","📜 Auftragsbrett"),dW=dlg("dWell","⛲ Glücksbrunnen"),dD=dlg("dDaily","🍄 Pilz-Schrein");
let qTab=0;
function drawQuest(){qEnsure();const b=dQ.querySelector(".bd");const qs=G.qs;const sec=Math.max(0,Math.round((new Date(new Date().setHours(24,0,0,0))-Date.now())/1000));
 let h=`<div class="tabs"><button data-t="0" class="${qTab?"":"on"}">📜 Heute</button><button data-t="1" class="${qTab?"on":""}">🐸 Quaxis Pfad</button></div>`;
 if(!qTab){h+=`<div class="sub">Jeden Tag drei neue Aufträge von den Teichbewohnern. Jeder bringt Münzen, Erfahrung und einen ⭐ für Quaxis Pfad. Neue Aufträge in ${fmtT(sec)}</div>`;
  qs.list.forEach((q,i)=>{const d=QDEF[q.t],r=qReward(i),ok=q.n>=q.g;h+=`<div class="qrow ${q.c?"done":""}"><div class="qic">${d.ic}</div><div class="qb"><div class="qt">${d.txt(q.g)}</div><div class="qp"><i style="width:${Math.min(100,q.n/q.g*100)}%"></i></div><div class="qr">${fmt(Math.min(q.n,q.g))} / ${fmt(q.g)} · Belohnung: ${fmt(r.c)} 🪙 · ${fmt(r.x)} XP · ⭐</div></div>${q.c?'<span style="font-size:24px">✅</span>':`<button class="buy ${ok?"":"dis"}" data-q="${i}">${ok?"Holen":"…"}</button>`}</div>`});
  const all=qs.list.every(q=>q.c);h+=`<div class="qrow" style="border-color:${all&&!qs.b?"#ffd75a":"rgba(255,241,207,.12)"}"><div class="qic">🧰</div><div class="qb"><div class="qt">Auftrags-Truhe</div><div class="qr">Alle drei erledigt: Geheim-Fund, Exklusiv-Stück oder Münzberg · ⭐⭐</div></div>${qs.b?'<span style="font-size:24px">✅</span>':`<button class="buy ${all?"":"dis"}" data-qb>Öffnen</button>`}</div>`;
  if(!qs.rr&&qs.list.some(q=>!q.c&&q.n<q.g))h+=`<button class="mb s" data-rr style="width:100%;margin-top:4px">🎲 Offene Aufträge neu würfeln (1× pro Tag)</button>`}
 else{const pf=G.pf||{s:0,k:0};h+=`<div class="sub">Sammle ⭐ aus Aufträgen, dem Pilz-Schrein und mit jedem Level-Aufstieg. Station 1–40 kostet 2 ⭐, ab Station 41 je 3 ⭐. Jede 10. hat ein Exklusiv-Stück, bei ⚙️ gibt es eine Gratis-Maschine! Du hast <b>${pf.s} ⭐</b>${pf.k<PATHN?" · nächste Station bei "+pathNeed(pf.k)+" ⭐":" · Pfad geschafft! 👑"}.${(G.mtrb||0)>Date.now()?" <b>⚙️ Turbo aktiv: "+Math.ceil((G.mtrb-Date.now())/60000)+" Min.</b>":""}</div><div class="ppath">`;
  for(let k=0;k<PATHN;k++){const r=pathRew(k),got=k<pf.k;h+=`<div class="pn ${got?"got":""} ${k===pf.k?"nx":""} ${(k+1)%10===0||PMACH[k]||k===99?"big":""}"><div class="c">${got?"✔":r.ic}</div><small>${k+1}<br>${r.n}</small></div>`}h+="</div>"}
 b.innerHTML=h;b.querySelectorAll("[data-t]").forEach(x=>x.onclick=()=>{qTab=+x.dataset.t;drawQuest();if(qTab){const n=b.querySelector(".pn.nx");n&&n.scrollIntoView({inline:"center",block:"nearest"})}});
 b.querySelectorAll("[data-q]").forEach(x=>x.onclick=()=>{const i=+x.dataset.q,q=qs.list[i];if(!q||q.c||q.n<q.g)return;q.c=1;const r=qReward(i);G.coins+=r.c;addXp(r.x);if(A()){A().coins(5)}burst(frog.position.clone().setY(frog.position.y+2),0xffd54a,30);toast("📜 +"+fmt(r.c)+" 🪙 · +"+fmt(r.x)+" XP · +1 ⭐");starAdd(1);save();hud();drawNotes();drawQuest()});
 const qb=b.querySelector("[data-qb]");if(qb)qb.onclick=()=>{if(qs.b||!qs.list.every(q=>q.c))return;qs.b=1;const roll=Math.random();let m;if(roll<.3){secGive("Auftrags-Truhe");m="Geheim-Fund!"}else if(roll<.55){const free=EXCL.filter(x=>!G.items[x[0]]);if(free.length){const e=pick(Math.random,free);G.items[e[0]]=1;try{itApplyLook()}catch(er){}m=e[1]+" "+e[2]+" – exklusiv!"}}if(!m){const c=bagVal()*10;G.coins+=c;m="+"+fmt(c)+" 🪙"}toast("🧰 Auftrags-Truhe: "+m);if(A())A().level();starAdd(2);save();hud();drawQuest()};
 const rr=b.querySelector("[data-rr]");if(rr)rr.onclick=()=>{const n=qRoll("x"+Date.now());qs.list=qs.list.map((q,i)=>q.c||q.n>=q.g?q:n.list.find(x=>!qs.list.some(o=>o.t===x.t))||q);qs.rr=1;drawNotes();save();drawQuest()};
 deco(b)}
function deco(el){try{QXI.deco(el)}catch(e){}}
function wellCost(){return Math.max(25,Math.round(bagVal()*1.5))}
function drawWell(msg){const b=dW.querySelector(".bd");const free=!G.wf||G.wf!==dayKey();const c=wellCost();
 b.innerHTML=`<div class="sub">Wirf eine Münze hinein und wünsch dir was! Mal plätschert nur, mal gibt es einen Münzregen, Erfahrung, einen Fliegenrausch – und ganz selten etwas Geheimes oder Exklusives.</div>
 <div class="wellres" id="wRes">${msg||"…"}</div>
 <div style="display:flex;gap:8px"><button class="buy" data-w="1" style="flex:1">${free?"🎁 Gratis-Wurf":"Werfen · "+fmt(c)+" 🪙"}</button><button class="buy" data-w="5" style="flex:1">5 Würfe · ${fmt(c*5)} 🪙</button></div>
 <div class="sub" style="margin-top:10px">Jeden Tag ein Gratis-Wurf. Geworfen: ${fmt(G.wn|0)}×</div>`;
 b.querySelectorAll("[data-w]").forEach(x=>x.onclick=()=>wellThrow(+x.dataset.w));deco(b)}
function wellOne(){const r=Math.random(),c=wellCost();let m;
 if(r<.42){const k=.3+Math.random()*.5;const v=Math.round(c*k);G.coins+=v;m="Plätscher … +"+fmt(v)+" 🪙"}
 else if(r<.64){const v=Math.round(c*1.6);G.coins+=v;m="Münzregen! +"+fmt(v)+" 🪙"}
 else if(r<.70){const v=c*5;G.coins+=v;m="🎉 Jackpot! +"+fmt(v)+" 🪙"}
 else if(r<.83){const x=Math.round(need(G.lvl)*.22);addXp(x);m="Ein Wunsch-Funke: +"+fmt(x)+" XP"}
 else if(r<.96){G.rush=Math.max(Date.now(),G.rush||0)+40000;m="⚡ 40 s Fliegenrausch!"}
 else if(r<.993){secGive("Glücksbrunnen");m="🗝️ Etwas Geheimes glitzert im Eimer!"}
 else{const free=EXCL.filter(x=>!G.items[x[0]]);if(free.length){const e=pick(Math.random,free);G.items[e[0]]=1;try{itApplyLook()}catch(er){}m="🌟 "+e[1]+" "+e[2]+" – exklusiv!"}else{const v=c*10;G.coins+=v;m="🎉 +"+fmt(v)+" 🪙"}}
 return m}
let wellBusy=0;
function wellThrow(n){if(wellBusy)return;const free=!G.wf||G.wf!==dayKey();const c=wellCost();if(n===1&&free){G.wf=dayKey()}else{if(G.coins<c*n){toast("Nicht genug Münzen");return}G.coins-=c*n}
 G.wn=(G.wn|0)+n;qAdd("brunnen",1);hud();wellBusy=1;const P=PL.brunnen;let i=0,res=[];$("wRes").textContent="🪙 … platsch!";
 const one=()=>{if(A())A().tone(1400,.08,"triangle",.07);setTimeout(()=>{if(A())A().tone(500,.12,"sine",.08)},250);coinFly(P);const m=wellOne();res.push(m);i++;if(i<n)setTimeout(one,420);else setTimeout(()=>{wellBusy=0;if(A())A().treasure();save();hud();drawWell(res.length>1?res.map(r=>"<div style='font-size:13px'>"+r+"</div>").join(""):res[0])},700)};one()}
function coinFly(P){const g=P.g;const c=new T.Mesh(new T.CylinderGeometry(.12,.12,.03,14),mGold);const s=frog.position.clone().setY(frog.position.y+1.2);const e=g.localToWorld(V3(0,.7,0));scene.add(c);let t=0;const tick=()=>{t+=.03;const p=s.clone().lerp(e,t);p.y+=Math.sin(t*Math.PI)*2;c.position.copy(p);c.rotation.x+=.3;if(t<1)requestAnimationFrame(tick);else{scene.remove(c);c.geometry.dispose();P.bucketY=.8;setTimeout(()=>P.bucketY=1.6,600);burst(e,0x9ff0ff,10)}};tick()}
function drawDaily(){const b=dD.querySelector(".bd");const av=dailyAvail(),s=dailyStreak(),idx=av?s%7:(s-1+7)%7;
 let h=`<div class="sub">Komm jeden Tag vorbei! Je länger deine Serie, desto besser die Truhe. Am 7. Tag wartet ein Exklusiv-Stück. Jede Tagesbelohnung bringt auch einen ⭐.</div><div class="days">`;
 DREW.forEach((d,i)=>{const got=i<idx||(!av&&i===idx);h+=`<div class="day ${got?"got":""} ${av&&i===idx?"now":""}">Tag ${i+1}<span class="ic">${got?"✅":d.ic}</span>${d.n}</div>`});
 h+=`</div><div style="text-align:center;font:600 15px Fredoka,sans-serif;margin-bottom:10px">🔥 Serie: ${av?s:s} Tag${(av?s:s)===1?"":"e"}</div>`;
 h+=av?`<button class="buy" data-dc style="width:100%;padding:14px;font-size:17px">🎁 Truhe öffnen</button>`:`<div class="sub" style="text-align:center">Heute schon abgeholt – morgen wartet Tag ${(idx+1)%7+1}!</div>`;
 b.innerHTML=h;const x=b.querySelector("[data-dc]");if(x)x.onclick=()=>{if(!dailyAvail())return;const s0=dailyStreak();const d=DREW[s0%7];const m=d.f();G.dly={d:dayKey(),s:s0+1};PL.schrein.open=4;if(A())A().treasure();burst(PL.schrein.chest.getWorldPosition(V3()).setY(frog.position.y+1.2),0xffd54a,40);toast("🍄 Tag "+(s0%7+1)+": "+m);starAdd(1);save();hud();drawDaily()};deco(b)}
// ---------------- Orte betreten ----------------
const PINFO={laden:{ic:"🏪",n:"Brummers Laden",s:"Ausrüstung & Werkzeug",go:()=>{$("bShop").click()}},werk:{ic:"⚒️",n:"Hämmerles Schmiede",s:"Fähigkeiten verbessern",go:()=>{$("bUp").click()}},brett:{ic:"📜",n:"Auftragsbrett",s:"Tagesaufträge & Pfad",go:()=>{qTab=0;drawQuest();openDlg("dQuest")}},brunnen:{ic:"⛲",n:"Glücksbrunnen",s:"Wünsch dir was",go:()=>{drawWell();openDlg("dWell")}},schrein:{ic:"🍄",n:"Pilz-Schrein",s:"Tagesbelohnung",go:()=>{drawDaily();openDlg("dDaily")}}};
const btn=document.createElement("button");btn.id="plBtn";document.body.appendChild(btn);let btnFor=null;
let plGoT=0;function plGo(id){id=id||btnFor;if(!id)return;const n=performance.now();if(n-plGoT<300)return;plGoT=n;const pi=PINFO[id];if(!pi)return;try{if(A())A().whoosh()}catch(e){}pi.go();G.pv=G.pv||{};if(!G.pv[id]){G.pv[id]=1;save()}}
let plDn=0;btn.addEventListener("pointerdown",e=>{e.stopPropagation();plDn=btnFor?1:0});btn.addEventListener("pointerup",e=>{e.stopPropagation();if(plDn){plDn=0;plGo()}});btn.addEventListener("pointercancel",()=>{plDn=0});btn.onclick=e=>{e.stopPropagation();plGo()};
// Ort direkt in der Welt antippen (Gebäude selbst), wenn Quaxi nah genug ist
{let tp=null;addEventListener("pointerdown",e=>{tp=(e.target&&e.target.id==="cv")?{x:e.clientX,y:e.clientY,t:e.timeStamp}:null},{capture:true,passive:true});addEventListener("pointerup",e=>{const s0=tp;tp=null;if(!s0||e.target&&e.target.id!=="cv"&&e.target!==document.getElementById("cv"))return;if(Math.hypot(e.clientX-s0.x,e.clientY-s0.y)>14||e.timeStamp-s0.t>600)return;if(!btnFor||paused)return;const P=PL[btnFor];if(!P)return;const v=new T.Vector3(P.q.x,(P.q.y||0)+1.6,P.q.z).project(cam);if(v.z>1)return;const sx=(v.x+1)/2*innerWidth,sy=(1-v.y)/2*innerHeight;if(Math.hypot(sx-e.clientX,sy-e.clientY)<Math.max(110,innerHeight*.22))plGo(btnFor)},{capture:true,passive:true})}
function setBtn(id){if(btnFor===id)return;btnFor=id;if(!id){btn.style.display="none";return}const pi=PINFO[id];btn.innerHTML=QXI.ic(QXI.M[pi.ic]||pi.ic)+`<span>${pi.n}<small>${pi.s}</small></span>`;btn.style.display="flex"}
// Mini-Karte
const mm=document.createElement("canvas");mm.id="mmap";mm.width=mm.height=184;document.body.appendChild(mm);const mx=mm.getContext("2d");
const trk=document.createElement("div");trk.id="qTrk";document.body.appendChild(trk);
function layout(){const st=document.getElementById("stats");if(!st)return;const r=st.getBoundingClientRect();let top=r.bottom+8;const mid=document.getElementById("mid");if(mid){const m=mid.getBoundingClientRect();if(m.height&&m.left<r.left+104&&m.top<top+92)top=Math.max(top,m.bottom+8)}mm.style.top=top+"px";mm.style.left=r.left+"px";const land=innerWidth>innerHeight;trk.style.top=(land?top+4:top+98)+"px";trk.style.left=(land?r.left+102:r.left+2)+"px"}
addEventListener("resize",()=>setTimeout(layout,60));setTimeout(layout,300);setInterval(layout,2000);
const MMI={laden:"#e2463c",werk:"#3f6fd8",brett:"#e9c07a",brunnen:"#4fd8c4",schrein:"#ff86a8",steg:"#c8925a",garten:"#8be06a",museum:"#f3e6c8"};
function drawMap(){const W=184,S=W/2/(RAD+4);mx.save();mx.clearRect(0,0,W,W);mx.beginPath();mx.arc(W/2,W/2,W/2,0,TAU);mx.clip();
 mx.fillStyle="#5c9a38";mx.fillRect(0,0,W,W);mx.translate(W/2,W/2);mx.rotate(camYaw);
 const P=(x,z)=>[x*S,z*S];
 mx.fillStyle="#3c7330";for(let i=0;i<14;i++){const a=i/14*TAU;mx.beginPath();mx.arc(Math.sin(a)*(RAD-2)*S,Math.cos(a)*(RAD-2)*S,10,0,TAU);mx.fill()}
 // Pfade
 mx.strokeStyle="rgba(140,105,60,.8)";mx.lineWidth=4;mx.lineCap="round";for(const q of PLC){if(q.np)continue;mx.beginPath();mx.moveTo(...P(Math.sin(q.a)*(HR0+2),Math.cos(q.a)*(HR0+2)));mx.lineTo(...P(q.x,q.z));mx.stroke()}
 // Berg
 const left=G.hp?Math.max(.15,G.hp.left/G.hp.total):1;mx.fillStyle="#6e5537";mx.beginPath();mx.arc(0,0,(HR0+1)*S,0,TAU);mx.fill();mx.fillStyle="#2c333b";mx.beginPath();mx.arc(0,0,HR*S*Math.sqrt(left),0,TAU);mx.fill();
 mx.fillStyle="#2f8fb0";mx.beginPath();mx.arc(...P(POND[0],POND[1]),POND[2]*S,0,TAU);mx.fill();
 // Waage
 mx.fillStyle="#ffc93c";mx.beginPath();mx.arc(...P(STP.x,STP.z),5,0,TAU);mx.fill();mx.strokeStyle="#2a1a0e";mx.lineWidth=2;mx.stroke();
 const now=performance.now()/1000;
 for(const q of PLC){const[x,y]=P(q.x,q.z);const hot=(q.id==="brett"&&qClaimable())||(q.id==="schrein"&&dailyAvail())||(PINFO[q.id]&&PINFO[q.id].hot&&PINFO[q.id].hot());mx.fillStyle=MMI[q.id];mx.beginPath();mx.arc(x,y,hot?7+Math.sin(now*5)*1.5:6,0,TAU);mx.fill();mx.strokeStyle=hot?"#fff":"#2a1a0e";mx.lineWidth=2;mx.stroke()}
 if(GS.on){const[x,y]=P(GS.x,GS.z);mx.fillStyle="#ffe14a";mx.beginPath();mx.arc(x,y,6+Math.sin(now*8)*2,0,TAU);mx.fill();mx.strokeStyle="#fff";mx.stroke()}
 // Quaxi
 const[fx,fz]=P(frog.position.x,frog.position.z);mx.translate(fx,fz);mx.rotate(-frog.rotation.y+Math.PI);mx.fillStyle="#9be06a";mx.strokeStyle="#2a1a0e";mx.lineWidth=2.4;mx.beginPath();mx.moveTo(0,-9);mx.lineTo(7,7);mx.lineTo(0,3);mx.lineTo(-7,7);mx.closePath();mx.fill();mx.stroke();
 mx.restore();mx.strokeStyle="rgba(255,255,255,.25)";mx.lineWidth=4;mx.beginPath();mx.arc(W/2,W/2,W/2-3,Math.PI*1.1,Math.PI*1.6);mx.stroke()}
mm.addEventListener("pointerdown",e=>e.stopPropagation());mm.onclick=()=>{qTab=0;drawQuest();openDlg("dQuest")};
let trkT=0;function trkDraw(){if(!G.qs){trk.innerHTML="";return}const open=G.qs.list.filter(q=>!q.c);let h="";for(const q of open){const d=QDEF[q.t];h+=`<div>${QXI.ic(QXI.M[d.ic]||"star")} ${d.short} <b>${fmt(Math.min(q.n,q.g))}/${fmt(q.g)}</b>${q.n>=q.g?" ✔":""}</div>`}
 if(!open.length&&!G.qs.b)h=`<div>${QXI.ic("chest")} <b>Truhe wartet!</b></div>`;if(dailyAvail())h+=`<div>${QXI.ic("shroom")} <b>Tagesbelohnung!</b></div>`;if((G.mtrb||0)>Date.now()){const r=Math.ceil((G.mtrb-Date.now())/1000);h+=`<div>⚙️ <b>Turbo ${Math.floor(r/60)}:${String(r%60).padStart(2,"0")}</b></div>`}if(trk.dataset.h!==h){trk.dataset.h=h;trk.innerHTML=h}}
// ---------------- Goldener Schwarm (Ereignis) ----------------
const GS={on:false,t:0,next:150+Math.random()*120,x:0,z:0,fl:[]};const GG=new T.Group();scene.add(GG);
const gfm=new T.MeshStandardMaterial({color:0xffd23a,emissive:0xffb000,emissiveIntensity:.9,metalness:.6,roughness:.3});const gwg=new T.PlaneGeometry(.34,.16);gwg.translate(.17,0,0);const gwm=new T.MeshBasicMaterial({color:0xfff6c0,transparent:true,opacity:.7,side:T.DoubleSide});
function gsStart(){let x,z;for(let k=0;k<30;k++){const a=Math.random()*TAU,d=HR+5+Math.random()*(RAD-HR-14);x=Math.sin(a)*d;z=Math.cos(a)*d;if(Math.hypot(x-POND[0],z-POND[1])>POND[2]+3&&!PLC.some(q=>Math.hypot(x-q.x,z-q.z)<6))break}
 GS.on=true;GS.t=35;GS.x=x;GS.z=z;GS.fl=[];for(let i=0;i<14;i++){const g=new T.Group();const b=new T.Mesh(new T.SphereGeometry(.13,10,8),gfm);b.scale.set(1,.8,1.4);g.add(b);const l=new T.Mesh(gwg,gwm),r=new T.Mesh(gwg,gwm);l.position.y=r.position.y=.08;r.rotation.y=Math.PI;g.add(l,r);g.add(glow(g,0,0,0,1.1,0xffd23a,.7));GG.add(g);GS.fl.push({g,l,r,a:Math.random()*TAU,rr:.8+Math.random()*2.4,h:.8+Math.random()*1.6,sp:(1+Math.random())*(Math.random()<.5?1:-1),ph:Math.random()*9})}
 const dir=Math.atan2(x-frog.position.x,z-frog.position.z)-camYaw;const deg=((dir*180/Math.PI)%360+540)%360-180;const w=Math.abs(deg)<45?"vor dir":Math.abs(deg)>135?"hinter dir":deg>0?"rechts":"links";
 toast("🌟 Ein goldener Schwarm ist aufgetaucht – "+w+"! Schnell hin!");if(A())A().treasure()}
function gsEnd(){for(const f of GS.fl){GG.remove(f.g)}GS.fl=[];GS.on=false;GS.next=180+Math.random()*180}
function gsStep(dt,t){if(!GS.on){if(!paused&&started&&!started.no&&!document.hidden){GS.next-=dt;if(GS.next<=0)gsStart()}return}
 GS.t-=dt;const fp=frog.position;let got=0;{const dx=GS.x-fp.x,dz=GS.z-fp.z,dd=Math.hypot(dx,dz);if(dd<7&&dd>.01){const nx=GS.x+dx/dd*dt*1.6,nz=GS.z+dz/dd*dt*1.6;if(Math.hypot(nx,nz)<RAD-6&&Math.hypot(nx,nz)>HR+2){GS.x=nx;GS.z=nz}}}
 for(let i=GS.fl.length-1;i>=0;i--){const f=GS.fl[i];f.a+=dt*f.sp;const x=GS.x+Math.cos(f.a)*f.rr+Math.sin(t*2+f.ph)*.3,z=GS.z+Math.sin(f.a)*f.rr,y=groundY(x,z)+f.h+Math.sin(t*3+f.ph)*.3;f.g.position.set(x,y,z);f.g.rotation.y=-f.a+(f.sp>0?0:Math.PI);const fl=Math.sin(t*50+f.ph)*.9;f.l.rotation.z=fl;f.r.rotation.z=-fl;
  if(Math.hypot(x-fp.x,z-fp.z)<2.9){const c=Math.round(bagVal()*.35);G.coins+=c;G.caught+=1;G.gfc=(G.gfc|0)+1;floatTxt(f.g.position,"+"+fmt(c)+" 🪙","#ffd75a");burst(f.g.position,0xffd23a,12);GG.remove(f.g);GS.fl.splice(i,1);got++;if(A())A().coins(3);qAdd("gold",1)}}
 if(got)hud();if(!GS.fl.length){toast("🌟 Ganzen goldenen Schwarm gefangen!");gsEnd();return}
 if(GS.t<=0){toast("Der goldene Schwarm ist weitergezogen …");gsEnd()}}
// ---------------- Fortschritt messen ----------------
{const _bd=bagDrop;bagDrop=function(){const had=G.bag|0;_bd.apply(this,arguments);if(had>0)qAdd("sack",1)};const _tg=trGet;trGet=function(t){_tg.apply(this,arguments);qAdd("schatz",1)}}
let lastC=null,lastCoins=null,lastP=null,pondT=0;
function measure(dt){if(!G.qs)return;if(lastC===null){lastC=G.caught;lastCoins=G.coins;lastP=frog.position.clone();return}
 const dc=G.caught-lastC;if(dc>0)qAdd("fang",dc);lastC=G.caught;const dm=G.coins-lastCoins;if(dm>0)qAdd("muenz",dm);lastCoins=G.coins;
 const dp=Math.hypot(frog.position.x-lastP.x,frog.position.z-lastP.z);if(dp<3)wAcc+=dp;lastP.copy(frog.position);if(wAcc>=1){qAdd("wandern",Math.floor(wAcc));wAcc-=Math.floor(wAcc)}
 if(Math.hypot(frog.position.x-POND[0],frog.position.z-POND[1])<POND[2]+3){pondT+=dt;if(pondT>1.2&&G.qs.list.some(q=>q.t==="teich"&&!q.c&&q.n<1)){qAdd("teich",1);try{croakSnd()}catch(e){}pondT=-99}}else if(pondT>0)pondT=0}
let wAcc=0;
// ---------------- Schleife ----------------
let last=performance.now(),mapT=0,nearId=null,welcome={};
function tick(now){try{const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;
 // Jeder Teil hat einen eigenen Fangbereich: ein Fehler in Aufträgen, Pfad oder Ereignissen darf Knopf und Karte nicht mitreißen
 let best=null,menu=true;
 try{try{qEnsure()}catch(e){plErr(e)}
 const fp=frog.position,cp=cam.position;let bd=1e9;for(const k in PL){const P=PL[k],d=Math.hypot(fp.x-P.q.x,fp.z-P.q.z);const near=d<(P.r||5.2);const cd=Math.hypot(cp.x-P.q.x,cp.z-P.q.z),show=cd<46;
  if(P.shown!==show){P.shown=show;for(const o of P.det)o.visible=show}if(show)for(const f of P.anim){try{f(dt,t,near,d)}catch(e){plErr(e)}}if((near||(k===btnFor&&d<(P.r||5.2)+1.6))&&d<bd){bd=d;best=k}}
 menu=!started||started.no||paused||document.body.classList.contains("inmenu");
 }catch(e){plErr(e)}
 try{if(!menu){qEnsure();measure(dt)}else if(lastC!==null){lastC=G.caught;lastCoins=G.coins}}catch(e){plErr(e)}
 try{if(!menu)gsStep(dt,t);else if(GS.on)gsStep(0,t)}catch(e){plErr(e)}
 try{
 setBtn(menu?null:best);
 if(best&&!menu){const land=innerWidth>innerHeight,y=Math.round(land?innerHeight-150:innerHeight-300);if(btn._y!==y){btn._y=y;btn.style.left="50%";btn.style.top=y+"px"}
  if(!welcome[best]&&!(G.pv&&G.pv[best])){welcome[best]=1;toast(PINFO[best].ic+" "+PINFO[best].n+" – tipp auf den Knopf!")}}
 }catch(e){plErr(e)}
 try{mapT-=dt;if(mapT<=0&&!menu){mapT=.1;drawMap()}}catch(e){plErr(e);try{mx.restore()}catch(_){}}
 try{trkT-=dt;if(trkT<=0){trkT=.5;trkDraw();if(qDirty){qDirty=false;drawNotes()}}}catch(e){plErr(e)}
 }finally{requestAnimationFrame(tick)}}
// Fehler nur einmal je Art melden (Konsole + Fehleranzeige des Hauptspiels, falls vorhanden)
const plSeen={};function plErr(e){const k=String(e&&e.message||e);if(plSeen[k])return;plSeen[k]=1;console.warn("places:",e);try{const l=JSON.parse(localStorage.getItem("quaxijagd1_perr")||"[]");l.push("places: "+k);localStorage.setItem("quaxijagd1_perr",JSON.stringify(l.slice(-10)))}catch(_){}}
// Start
try{buildAll()}catch(e){plErr(e)}
try{qEnsure();drawNotes()}catch(e){plErr(e)}if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{try{drawNotes()}catch(e){plErr(e)}});
requestAnimationFrame(tick);
window.QXP={PL,GS,gsStart,drawQuest,drawWell,drawDaily,qAdd,starAdd,PINFO,QDEF,BLD,finish,addColl,H:{cv,woodTex,barkTex,stoneTex,stripeTex,shingleTex,signTex,M,mesh,glow,lantern,crate,barrel,textPlane,groundY,base,dlg,deco,bagVal,A,pick,dayKey,mWood,mWood2,mDWood,mBark,mStone,mGold,mIron,mGlass,mGlow,V3,TAU}};
})();
