// Eigene 3D-Modelle für besondere Hüte (nur Optik).
// Umhüllt itApplyLook: Original läuft, danach wird für bestimmte Hut-IDs die Hut-Group neu befüllt.
// IDs im Spielstand und LVA bleiben unverändert.
(function(){
if(typeof itApplyLook!=="function"||!window.QXJ||!QXJ.lookGet)return;
const T=THREE,TAU=Math.PI*2;
const std=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.65,metalness:0},o||{}));
const ANIM=[];

// ---------- Nesthüter-Hut: Vogelnest mit Eiern, Feder und Küken ----------
function nest(g){
 const twigM=[std(0x8a5a2b),std(0x6e4520),std(0xa8763c)];
 // Nestkranz aus vielen schräg liegenden Zweigen
 for(let i=0;i<46;i++){const a=i/46*TAU+Math.random()*.1,r=.3+Math.random()*.04,len=.16+Math.random()*.1;
  const tw=new T.Mesh(new T.CylinderGeometry(.013,.016,len,5),twigM[i%3]);
  tw.position.set(Math.cos(a)*r,.05+(i%3)*.035+Math.random()*.02,Math.sin(a)*r);
  tw.rotation.set(Math.PI/2+(Math.random()-.5)*.6,0,0);tw.rotation.y=-a+(Math.random()-.5)*.5;tw.rotation.z=(Math.random()-.5)*.8;g.add(tw)}
 const rim=new T.Mesh(new T.TorusGeometry(.3,.075,8,28),std(0x7a4c22,{roughness:.95}));rim.rotation.x=Math.PI/2;rim.position.y=.08;rim.scale.z=.8;g.add(rim);
 const bowl=new T.Mesh(new T.SphereGeometry(.3,22,10,0,TAU,Math.PI*.55,Math.PI*.45),std(0x5c3a1a,{roughness:1,side:T.DoubleSide}));bowl.position.y=.15;g.add(bowl);
 // weiches Moos innen
 const moss=new T.Mesh(new T.CircleGeometry(.25,22),std(0x8fbf4a,{roughness:1}));moss.rotation.x=-Math.PI/2;moss.position.y=.075;g.add(moss);
 // abstehende Halme
 for(let i=0;i<9;i++){const a=i/9*TAU+.3;const h=new T.Mesh(new T.CylinderGeometry(.006,.01,.2,4),twigM[(i+1)%3]);h.position.set(Math.cos(a)*.36,.12,Math.sin(a)*.36);h.rotation.z=Math.cos(a)*.9;h.rotation.x=-Math.sin(a)*.9;g.add(h)}
 // gesprenkelte Eier
 const eggTex=(()=>{const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d");x.fillStyle="#9fe0f0";x.fillRect(0,0,64,64);for(let i=0;i<40;i++){x.fillStyle=i%3?"rgba(70,90,110,.55)":"rgba(120,80,50,.6)";x.beginPath();x.arc(Math.random()*64,Math.random()*64,1+Math.random()*2.2,0,TAU);x.fill()}const t=new T.CanvasTexture(c);return t})();
 const eggM=std(0xffffff,{map:eggTex,roughness:.35});
 [[-.09,.04,.4],[.08,-.06,-.3],[.0,.1,.1]].forEach(([x,z,rz],i)=>{const e=new T.Mesh(new T.SphereGeometry(.075,16,12),eggM);e.scale.set(1,1.3,1);e.position.set(x,.15,z);e.rotation.z=rz;g.add(e);
  if(i===2){ANIM.push(t=>{e.rotation.z=rz+Math.sin(t*7)*.12*(Math.sin(t*.9)>.6?1:0)})}});
 // kleines Küken, das aus dem Nest schaut
 const ck=new T.Group();ck.position.set(.13,.15,.1);g.add(ck);
 const yel=std(0xffd84a,{roughness:.8});
 const bd=new T.Mesh(new T.SphereGeometry(.075,16,12),yel);ck.add(bd);
 const hd=new T.Mesh(new T.SphereGeometry(.055,16,12),yel);hd.position.set(0,.09,.02);ck.add(hd);
 const bk=new T.Mesh(new T.ConeGeometry(.018,.045,8),std(0xff8a1a));bk.rotation.x=Math.PI/2;bk.position.set(0,.085,.08);ck.add(bk);
 for(const s of[-1,1]){const ey=new T.Mesh(new T.SphereGeometry(.012,8,6),std(0x1a1008,{roughness:.2}));ey.position.set(s*.025,.105,.065);ck.add(ey)}
 const tuft=new T.Mesh(new T.ConeGeometry(.012,.05,5),yel);tuft.position.set(0,.155,.01);tuft.rotation.z=.3;ck.add(tuft);
 ANIM.push(t=>{const p=Math.sin(t*1.6);ck.position.y=.15+Math.max(0,p)*.03;hd.rotation.y=Math.sin(t*2.3)*.5;ck.rotation.z=Math.sin(t*4.1)*.06});
 // Feder seitlich
 const fe=new T.Group();fe.position.set(-.3,.18,-.05);fe.rotation.set(0,0,.5);g.add(fe);
 const vane=new T.Mesh(new T.SphereGeometry(.06,12,8),std(0x5aa0e0,{roughness:.6,side:T.DoubleSide}));vane.scale.set(.35,2.6,.08);vane.position.y=.14;fe.add(vane);
 const tip=new T.Mesh(new T.SphereGeometry(.03,10,8),std(0xffffff));tip.scale.set(.5,1.4,.15);tip.position.y=.27;fe.add(tip);
 const quill=new T.Mesh(new T.CylinderGeometry(.005,.007,.32,4),std(0xf5ecd0));quill.position.y=.13;fe.add(quill);
 ANIM.push(t=>{fe.rotation.z=.5+Math.sin(t*2.2)*.06});
}

// ---------- Gipfel-Krone: Bergkrone mit Schneegipfeln, Eiskristallen und Edelweiß ----------
function peaks(g){
 const gold=std(0xffcf4a,{metalness:.75,roughness:.28,emissive:0x3a2600});
 const band=new T.Mesh(new T.CylinderGeometry(.27,.29,.11,28,1,true),Object.assign(gold.clone(),{side:T.DoubleSide}));band.position.y=.06;g.add(band);
 for(const y of[.005,.115]){const rr=new T.Mesh(new T.TorusGeometry(y<.1?.29:.27,.016,6,32),gold);rr.rotation.x=Math.PI/2;rr.position.y=y;g.add(rr)}
 const rock=std(0x8a93a8,{roughness:.85}),rockD=std(0x6a7288,{roughness:.9}),snow=std(0xffffff,{roughness:.5,emissive:0x223344,emissiveIntensity:.25});
 const ice=new T.MeshStandardMaterial({color:0xaeeaff,roughness:.08,metalness:.1,transparent:true,opacity:.85,emissive:0x2a8ad0,emissiveIntensity:.55});
 const N=5;for(let i=0;i<N;i++){const a=i/N*TAU+Math.PI/2,hi=i===0?.34:(i%2?.24:.28);
  const pk=new T.Group();pk.position.set(Math.cos(a)*.25,.11,Math.sin(a)*.25);pk.rotation.y=-a+Math.PI/2;g.add(pk);
  const m=new T.Mesh(new T.ConeGeometry(.1,hi,5),i%2?rockD:rock);m.position.y=hi/2;pk.add(m);
  const sc=new T.Mesh(new T.ConeGeometry(.052,hi*.38,5),snow);sc.position.y=hi*.81;pk.add(sc);
  // kleiner Nebengipfel
  const s2=new T.Mesh(new T.ConeGeometry(.055,hi*.55,5),rockD);s2.position.set(.07,hi*.27,0);pk.add(s2);
  // Eiskristall im Reif
  const gem=new T.Mesh(new T.OctahedronGeometry(.04,0),ice);gem.scale.y=1.4;gem.position.set(Math.cos(a)*.292,.06,Math.sin(a)*.292);g.add(gem);
  ANIM.push(t=>{gem.rotation.y=t*1.5+i})}
 // Edelweiß vorne
 const ew=new T.Group();ew.position.set(0,.07,.305);g.add(ew);
 for(let i=0;i<8;i++){const a=i/8*TAU;const pt=new T.Mesh(new T.SphereGeometry(.024,8,6),std(0xf4f6ee,{roughness:.9}));pt.scale.set(1.9,.35,.75);pt.position.set(Math.cos(a)*.035,Math.sin(a)*.035,0);pt.rotation.z=a;ew.add(pt)}
 const ctr=new T.Mesh(new T.SphereGeometry(.018,8,6),std(0xe8d24a));ctr.position.z=.008;ew.add(ctr);
 // großer Gipfelkristall oben mit Leuchten
 const top=new T.Mesh(new T.OctahedronGeometry(.06,0),ice);top.scale.y=1.6;top.position.set(0,.53,.25);g.add(top);
 const glow=new T.PointLight(0x8cdcff,.5,1.4);glow.position.copy(top.position);g.add(glow);
 // Schneeflocken-Funkeln
 const fl=[];for(let i=0;i<6;i++){const s=new T.Mesh(new T.OctahedronGeometry(.016,0),snow);g.add(s);fl.push(s)}
 ANIM.push(t=>{top.rotation.y=t*.8;top.position.y=.53+Math.sin(t*2)*.015;glow.intensity=.35+Math.sin(t*3)*.15;
  fl.forEach((s,i)=>{const k=(t*.35+i/6)%1,a=i*1.7+t*.4;s.position.set(Math.cos(a)*.33,.05+k*.55,Math.sin(a)*.33);s.scale.setScalar(Math.sin(k*Math.PI)+.01)})});
}

const BUILD={g4:nest,g8:peaks};
const orig=itApplyLook;
function wrapped(){orig.apply(this,arguments);ANIM.length=0;
 try{const id=G&&G.eq&&G.eq.hut,fn=BUILD[id];if(!fn)return;const lg=QXJ.lookGet();if(!lg||!lg.children.length)return;
  const hg=lg.children[0];for(let i=hg.children.length-1;i>=0;i--){const c=hg.children[i];hg.remove(c);c.geometry&&c.geometry.dispose()}
  fn(hg);hg.traverse(o=>{if(o.isMesh)o.castShadow=true})}catch(e){console.warn("hats3d",e)}}
window.itApplyLook=wrapped;try{itApplyLook=wrapped}catch(e){}
let t0=performance.now();(function loop(){requestAnimationFrame(loop);if(!ANIM.length)return;const t=(performance.now()-t0)/1000;for(const f of ANIM)f(t)})();
setTimeout(()=>wrapped(),50);
window.QXH={rebuild:wrapped,get n(){return ANIM.length}};
})();
