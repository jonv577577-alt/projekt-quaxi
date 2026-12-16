/* Quaxi – 3D-Truhen: detailliertes Modell (Holz/Metall, Beschläge, Nieten, Schloss, Edelstein)
   und eine Öffnungs-Animation mit Lichtsäule, Funken und Münzen. Nur Optik. */
(function(){
if(typeof THREE==="undefined")return;const T=THREE,TAU=Math.PI*2;
const TIERS={
 w:{body:0xb07a42,trim:0x6a6e76,gem:0,em:0x000000},          // Holz (Tagestruhe)
 m:{body:0xb8782e,trim:0xffcf4a,gem:0xff5a5a,em:0x3a2400},   // Münzsack
 x:{body:0x3a6ab8,trim:0xdfe8f4,gem:0x8ce8ff,em:0x0a1a3a},   // Erfahrungs-Kristall
 r:{body:0xd04a9a,trim:0xffe9a8,gem:0xfff27a,em:0x3a0a2a},   // Fliegenrausch
 s:{body:0x2a1446,trim:0xffcf4a,gem:0xb47bff,em:0x1a0a3a},   // Geheim-Truhe
 e:{body:0x6a3ac8,trim:0xf4f0ff,gem:0xff8ae0,em:0x1a0a3a}};  // Exklusiv-Truhe
const BYCOL={0xffc928:"m",0x4aa8ff:"x",0xff7ad8:"r",0x3a0a6a:"s",0xb47bff:"e"};
const GLOW={w:0xffd84a,m:0xffd84a,x:0x8cd8ff,r:0xff9ae0,s:0xc89aff,e:0xe0b0ff};
let woodT=null;function woodTex(){if(woodT)return woodT;const c=document.createElement("canvas");c.width=128;c.height=128;const x=c.getContext("2d");x.fillStyle="#d8d8d8";x.fillRect(0,0,128,128);
 for(let i=0;i<4;i++){x.fillStyle=i%2?"#c8c8c8":"#e2e2e2";x.fillRect(0,i*32,128,32);x.fillStyle="rgba(0,0,0,.35)";x.fillRect(0,i*32,128,2)}
 x.strokeStyle="rgba(0,0,0,.16)";x.lineWidth=1.2;for(let i=0;i<14;i++){const y=Math.random()*128;x.beginPath();x.moveTo(0,y);for(let k=0;k<=8;k++)x.lineTo(k*16,y+Math.sin(k*1.3+i)*2.2);x.stroke()}
 for(let i=0;i<5;i++){x.fillStyle="rgba(0,0,0,.18)";x.beginPath();x.ellipse(Math.random()*128,Math.random()*128,3,1.6,0,0,TAU);x.fill()}
 woodT=new T.CanvasTexture(c);woodT.wrapS=woodT.wrapT=T.RepeatWrapping;return woodT}
const MC={};function mats(k){if(MC[k])return MC[k];const t=TIERS[k];
 const lac=k!=="w"&&k!=="m";
 const MCk={body:new T.MeshStandardMaterial({color:t.body,map:lac?null:woodTex(),roughness:lac?.35:.75,metalness:lac?.25:0,emissive:t.em}),
  trim:new T.MeshStandardMaterial({color:t.trim,roughness:.35,metalness:.5}),
  dark:new T.MeshStandardMaterial({color:0x1a120a,roughness:.6}),
  gem:t.gem?new T.MeshStandardMaterial({color:t.gem,roughness:.1,metalness:.2,emissive:t.gem,emissiveIntensity:.45,flatShading:true}):null,
  inner:new T.MeshBasicMaterial({color:GLOW[k]})};MCk.lid=MCk.body.clone();MCk.lid.side=T.DoubleSide;MCk.band=MCk.trim.clone();MCk.band.side=T.DoubleSide;return MC[k]=MCk}
const GC={};function G(key,f){return GC[key]||(GC[key]=f())}
// baut eine Truhe (Breite 1). Rückgabe {g, lid}; lid.rotation.x < 0 öffnet.
function build(k){k=TIERS[k]?k:"w";const m=mats(k),g=new T.Group(),w=1,h=.55,d=.65,add=(geo,mat,x,y,z,p)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);(p||g).add(o);return o};
 add(G("body",()=>new T.BoxGeometry(w,h,d)),m.body,0,h/2,0);
 add(G("in",()=>{const q=new T.PlaneGeometry(w-.1,d-.1);q.rotateX(-Math.PI/2);return q}),m.inner,0,h+.004,0);
 for(const s of[-1,1]){add(G("band",()=>new T.BoxGeometry(.09,h+.02,d+.02)),m.trim,s*.31,h/2,0);
  for(const z of[-1,1])add(G("edge",()=>new T.BoxGeometry(.07,h+.03,.07)),m.trim,s*(w/2-.02),h/2,z*(d/2-.02));
  for(const y of[.12,h-.1])add(G("riv",()=>new T.SphereGeometry(.03,8,6)),m.trim,s*.31,y,d/2+.02)}
 add(G("foot",()=>new T.BoxGeometry(w+.04,.06,d+.04)),m.trim,0,.03,0);
 const lp=add(G("lock",()=>new T.BoxGeometry(.2,.24,.05)),m.trim,0,h-.08,d/2+.02);
 add(G("kh",()=>new T.CylinderGeometry(.03,.03,.02,10).rotateX(Math.PI/2)),m.dark,0,h-.06,d/2+.05);add(G("kh2",()=>new T.BoxGeometry(.025,.07,.02)),m.dark,0,h-.11,d/2+.05);
 const lid=new T.Group();lid.position.set(0,h,-d/2);g.add(lid);
 const lg=G("lidg",()=>{const q=new T.CylinderGeometry(d/2,d/2,w,20,1,false,0,Math.PI);q.rotateZ(Math.PI/2);q.translate(0,0,d/2);return q});add(lg,m.lid,0,0,0,lid);
 const lb=G("lidb",()=>{const q=new T.CylinderGeometry(d/2+.015,d/2+.015,.09,20,1,true,0,Math.PI);q.rotateZ(Math.PI/2);q.translate(0,0,d/2);return q});for(const s of[-1,1])add(lb,m.band,s*.31,0,0,lid);
 const le=G("lide",()=>{const q=new T.CylinderGeometry(d/2+.012,d/2+.012,.05,20,1,false,0,Math.PI);q.rotateZ(Math.PI/2);q.translate(0,0,d/2);return q});for(const s of[-1,1])add(le,m.trim,s*(w/2-.02),0,0,lid);
 add(G("hasp",()=>new T.BoxGeometry(.12,.14,.04)),m.trim,0,.02,d+.01,lid);
 if(m.gem){const ge=add(G("gem",()=>new T.OctahedronGeometry(.1,0)),m.gem,0,d/2+.06,d/2,lid);ge.scale.set(1,1.3,.7)}
 return{g,lid,lock:lp}}
// Lichtsäule-Textur
let beamT=null;function beamTex(){if(beamT)return beamT;const c=document.createElement("canvas");c.width=4;c.height=128;const x=c.getContext("2d"),gr=x.createLinearGradient(0,0,0,128);gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(.7,"rgba(255,255,255,.55)");gr.addColorStop(1,"rgba(255,255,255,1)");x.fillStyle=gr;x.fillRect(0,0,4,128);return beamT=new T.CanvasTexture(c)}
const coinG=()=>G("coin",()=>new T.CylinderGeometry(.09,.09,.025,12).rotateX(Math.PI/2));let coinM=null;
const easeB=k=>{const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
// Ersatz für die einfache Fund-Animation im Berg
function pop(x,y,z,col){if(typeof scene==="undefined")return;const k=BYCOL[col]||"m",gc=GLOW[k];const root=new T.Group();root.position.set(x,y,z);scene.add(root);
 const c=build(k);root.add(c.g);c.g.position.y=-.25;
 const tex=typeof glowTex!=="undefined"?glowTex:null;const own=[];
 const gl=new T.Sprite(new T.SpriteMaterial({map:tex,color:gc,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));gl.scale.setScalar(3.2);gl.position.y=.35;root.add(gl);own.push(gl.material);
 const bm=new T.MeshBasicMaterial({map:beamTex(),color:gc,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});own.push(bm);
 const beam=new T.Mesh(G("beam",()=>new T.CylinderGeometry(.7,.28,4.2,18,1,true)),bm);beam.position.y=2.4;root.add(beam);
 const N=26,pos=new Float32Array(N*3),vel=[];for(let i=0;i<N;i++){const a=Math.random()*TAU,s=1.5+Math.random()*2.5;vel.push([Math.cos(a)*s,3+Math.random()*4,Math.sin(a)*s])}
 const pg=new T.BufferGeometry();pg.setAttribute("position",new T.BufferAttribute(pos,3));const pm=new T.PointsMaterial({map:tex,color:gc,size:.38,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});own.push(pm);const pts=new T.Points(pg,pm);pts.position.y=.4;root.add(pts);
 if(!coinM)coinM=new T.MeshStandardMaterial({color:0xffcf3a,metalness:.9,roughness:.25,emissive:0x5a3a00});
 const coins=[];if(k==="m"||k==="s"||k==="e")for(let i=0;i<7;i++){const o=new T.Mesh(coinG(),coinM);o.visible=false;root.add(o);const a=Math.random()*TAU;coins.push({o,v:[Math.cos(a)*1.6,4+Math.random()*2,Math.sin(a)*1.6],r:Math.random()*10})}
 const t0=performance.now();let last=t0,opened=false;
 (function an(now){now=now||performance.now();const t=(now-t0)/1000/(window.__qxcSlow||1),dt=Math.min(.05,(now-last)/1000);last=now;
  const s=t<.28?Math.max(.01,easeB(t/.28)):t>1.75?Math.max(.01,1-(t-1.75)/.3):1;root.scale.setScalar(s*1.25);
  root.position.y=y+Math.min(1,t/.28)*.7+Math.max(0,t-.8)*.35;
  if(t<.72){const sh=t>.3?(t-.3)*.35:0;c.g.rotation.z=Math.sin(t*60)*sh;c.g.rotation.y=Math.sin(t*3)*.25;gl.material.opacity=Math.min(.55,t);}
  else{c.g.rotation.z*=.8;c.g.rotation.y+=dt*1.2;if(!opened){opened=true;pm.opacity=1;for(const q of coins)q.o.visible=true}
   const kk=Math.min(1,(t-.72)/.2);c.lid.rotation.x=-1.9*easeB(kk);
   const f=Math.max(0,1-(t-.72)/1.3);bm.opacity=.85*f*Math.min(1,(t-.72)*8);gl.material.opacity=.4+.5*f;beam.scale.set(1+Math.sin(t*20)*.04,1,1+Math.sin(t*20)*.04);
   const pa=pg.attributes.position.array,e=t-.72;for(let i=0;i<N;i++){const v=vel[i];pa[i*3]=v[0]*e;pa[i*3+1]=v[1]*e-4.5*e*e;pa[i*3+2]=v[2]*e}pg.attributes.position.needsUpdate=true;pm.opacity=Math.max(0,1-e/1.1);
   for(const q of coins){q.o.position.set(q.v[0]*e,.4+q.v[1]*e-6*e*e,q.v[2]*e);q.o.rotation.set(e*q.r,e*q.r*.7,0)}}
  if(t<2.05)requestAnimationFrame(an);else{scene.remove(root);pg.dispose();for(const m of own)m.dispose()}})()}
window.QXC={build,pop,TIERS};
// Fund-Animation im Berg übernehmen (gleiche Aufruf-Form wie bisher)
if(typeof window.trPop==="function")window.trPop=pop;
})();
