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

// ---------- Meisterhut: edler Zylinder mit Goldband, Schnalle und Feder ----------
function master(g){
 const felt=std(0x1c1a2a,{roughness:.55}),satin=std(0x2a2640,{roughness:.3,metalness:.15}),gold=std(0xffcf4a,{metalness:.8,roughness:.25,emissive:0x3a2600});
 const brim=new T.Mesh(new T.CylinderGeometry(.4,.4,.035,32),felt);brim.scale.z=.9;g.add(brim);
 const curl=new T.Mesh(new T.TorusGeometry(.39,.025,8,40),felt);curl.rotation.x=Math.PI/2;curl.scale.y=.9;curl.position.y=.01;g.add(curl);
 const crown=new T.Mesh(new T.CylinderGeometry(.235,.215,.46,28),satin);crown.position.y=.25;g.add(crown);
 const top=new T.Mesh(new T.CylinderGeometry(.237,.237,.02,28),felt);top.position.y=.485;g.add(top);
 const band=new T.Mesh(new T.CylinderGeometry(.222,.222,.085,28),gold);band.position.y=.08;g.add(band);
 for(const y of[.04,.12]){const r=new T.Mesh(new T.TorusGeometry(.223,.008,6,32),std(0xfff1a8,{metalness:.9,roughness:.2}));r.rotation.x=Math.PI/2;r.position.y=y;g.add(r)}
 const buck=new T.Group();buck.position.set(0,.08,.225);g.add(buck);
 const fr=new T.Mesh(new T.TorusGeometry(.045,.012,6,4),gold);fr.rotation.z=Math.PI/4;buck.add(fr);
 const gem=new T.Mesh(new T.OctahedronGeometry(.03,0),new T.MeshStandardMaterial({color:0xff3a5a,roughness:.1,metalness:.2,emissive:0x6a0012,emissiveIntensity:.6}));gem.position.z=.012;buck.add(gem);
 const fe=new T.Group();fe.position.set(.17,.14,.1);fe.rotation.set(-.2,0,-.45);g.add(fe);
 const vane=new T.Mesh(new T.SphereGeometry(.06,12,8),std(0xf4f0ff,{roughness:.7,side:T.DoubleSide}));vane.scale.set(.4,3.2,.1);vane.position.y=.19;fe.add(vane);
 const tip=new T.Mesh(new T.SphereGeometry(.04,10,8),std(0xb47bff));tip.scale.set(.5,1.3,.15);tip.position.y=.36;fe.add(tip);
 const shine=new T.Mesh(new T.PlaneGeometry(.04,.38),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.18}));shine.position.set(-.12,.27,.19);shine.rotation.y=-.5;g.add(shine);
 ANIM.push(t=>{fe.rotation.z=-.45+Math.sin(t*2.4)*.07;gem.rotation.y=t*1.2});
}
// ---------- Feuerkrone: dunkler Eisenreif mit lodernden Flammenzacken ----------
function fire(g){
 const iron=std(0x2a1c18,{metalness:.6,roughness:.45}),ember=std(0xff6a1a,{emissive:0xff3a00,emissiveIntensity:.8,roughness:.4});
 const ring=new T.Mesh(new T.CylinderGeometry(.27,.29,.12,28,1,true),Object.assign(iron.clone(),{side:T.DoubleSide}));ring.position.y=.06;g.add(ring);
 const glowR=new T.Mesh(new T.TorusGeometry(.285,.018,6,40),ember);glowR.rotation.x=Math.PI/2;glowR.position.y=.005;g.add(glowR);
 const fl=[],cols=[0xff3a1a,0xff8a1a,0xffd84a];
 for(let i=0;i<7;i++){const a=i/7*TAU,big=i%2===0;const grp=new T.Group();grp.position.set(Math.cos(a)*.27,.11,Math.sin(a)*.27);g.add(grp);
  for(let l=0;l<3;l++){const h=(big?.3:.2)*(1-l*.28),m=new T.Mesh(new T.ConeGeometry((big?.07:.05)*(1-l*.25),h,7),new T.MeshStandardMaterial({color:cols[l],emissive:cols[l],emissiveIntensity:.9-l*.15,transparent:true,opacity:.92-l*.1,roughness:.6}));m.position.y=h/2+l*.015;grp.add(m)}
  fl.push([grp,a,big])}
 const gem=new T.Mesh(new T.OctahedronGeometry(.045,0),new T.MeshStandardMaterial({color:0xffe14a,emissive:0xff7a00,emissiveIntensity:.9,roughness:.1}));gem.scale.y=1.3;gem.position.set(0,.06,.29);g.add(gem);
 const light=new T.PointLight(0xff7a2a,.7,1.6);light.position.y=.3;g.add(light);
 const sp=[];for(let i=0;i<8;i++){const s=new T.Mesh(new T.SphereGeometry(.014,6,4),new T.MeshBasicMaterial({color:0xffc04a}));g.add(s);sp.push(s)}
 ANIM.push(t=>{fl.forEach(([grp,a,big],i)=>{const k=Math.sin(t*9+i*2.1)*.5+Math.sin(t*14.3+i)*.3;grp.scale.set(1-k*.08,1+k*.22,1-k*.08);grp.rotation.z=Math.sin(t*5+i)*.12});light.intensity=.6+Math.sin(t*13)*.15+Math.sin(t*7.7)*.1;gem.rotation.y=t;
  sp.forEach((s,i)=>{const k=(t*.8+i/8)%1,a=i*2.4;s.position.set(Math.cos(a)*(.2+k*.08),.15+k*.55,Math.sin(a)*(.2+k*.08));s.scale.setScalar((1-k)*1.2+.01)})});
}
// ---------- Legenden-Krone: prächtige Krone mit Bögen, Hermelin, Edelsteinen und Strahlenkranz ----------
function legend(g){
 const gold=std(0xffd24a,{metalness:.85,roughness:.2,emissive:0x4a3000,emissiveIntensity:.5});
 const velvet=std(0x8a1030,{roughness:.9});
 const ermine=std(0xfaf7f0,{roughness:1});
 const fur=new T.Mesh(new T.TorusGeometry(.29,.055,10,40),ermine);fur.rotation.x=Math.PI/2;fur.position.y=.03;g.add(fur);
 for(let i=0;i<12;i++){const a=i/12*TAU;const d=new T.Mesh(new T.SphereGeometry(.014,6,4),std(0x111111));d.position.set(Math.cos(a)*.31,.06,Math.sin(a)*.31);g.add(d)}
 const band=new T.Mesh(new T.CylinderGeometry(.27,.28,.12,32,1,true),Object.assign(gold.clone(),{side:T.DoubleSide}));band.position.y=.13;g.add(band);
 const cap=new T.Mesh(new T.SphereGeometry(.25,24,12,0,TAU,0,Math.PI/2),velvet);cap.position.y=.17;cap.scale.y=.85;g.add(cap);
 const gemC=[0xff2a4a,0x2a8aff,0x2ad46a,0xb04aff];
 for(let i=0;i<8;i++){const a=i/8*TAU;
  const gm=new T.Mesh(new T.OctahedronGeometry(.028,0),new T.MeshStandardMaterial({color:gemC[i%4],roughness:.05,metalness:.2,emissive:gemC[i%4],emissiveIntensity:.35}));gm.position.set(Math.cos(a)*.283,.13,Math.sin(a)*.283);g.add(gm);
  const fleur=new T.Group();fleur.position.set(Math.cos(a)*.27,.2,Math.sin(a)*.27);fleur.rotation.y=-a+Math.PI/2;g.add(fleur);
  const mid=new T.Mesh(new T.ConeGeometry(.035,.12,6),gold);mid.position.y=.06;fleur.add(mid);
  for(const sd of[-1,1]){const pet=new T.Mesh(new T.SphereGeometry(.03,8,6),gold);pet.scale.set(1,.6,.5);pet.position.set(sd*.035,.035,0);fleur.add(pet)}
  const pearl=new T.Mesh(new T.SphereGeometry(.018,8,6),std(0xffffff,{roughness:.15}));pearl.position.y=.135;fleur.add(pearl)}
 // Bögen über der Haube
 for(let i=0;i<4;i++){const arc=new T.Mesh(new T.TorusGeometry(.25,.016,6,24,Math.PI),gold);arc.position.y=.2;arc.rotation.y=i*Math.PI/4;arc.scale.y=1.05;g.add(arc)}
 const orb=new T.Mesh(new T.SphereGeometry(.05,16,12),gold);orb.position.y=.48;g.add(orb);
 const cross=new T.Group();cross.position.y=.55;g.add(cross);
 const cv=new T.Mesh(new T.BoxGeometry(.022,.1,.022),gold);cross.add(cv);const ch=new T.Mesh(new T.BoxGeometry(.07,.022,.022),gold);ch.position.y=.015;cross.add(ch);
 const big=new T.Mesh(new T.OctahedronGeometry(.045,0),new T.MeshStandardMaterial({color:0xfff0a0,roughness:.05,emissive:0xffc020,emissiveIntensity:.8}));big.scale.y=1.4;big.position.set(0,.16,.3);g.add(big);
 // Strahlenkranz hinter der Krone
 const halo=new T.Group();halo.position.set(0,.32,-.05);g.add(halo);
 const rayM=new T.MeshBasicMaterial({color:0xffe68a,transparent:true,opacity:.35,depthWrite:false,side:T.DoubleSide});
 for(let i=0;i<14;i++){const r=new T.Mesh(new T.PlaneGeometry(.03,.22),rayM);const a=i/14*TAU;r.position.set(Math.cos(a)*.42,Math.sin(a)*.42,0);r.rotation.z=a-Math.PI/2;halo.add(r)}
 const light=new T.PointLight(0xffd86a,.5,1.5);light.position.y=.5;g.add(light);
 ANIM.push(t=>{halo.rotation.z=t*.25;rayM.opacity=.25+Math.sin(t*2)*.1;big.rotation.y=t*.9;cross.rotation.y=Math.sin(t*.8)*.3;light.intensity=.4+Math.sin(t*2.5)*.15});
}

// Gebogener Kegel aus Segmenten (für Zauberhut und Weihnachtsmütze)
function bentCone(par,r0,h,n,bend,mat,segs){let p=par,r=r0;const sh=h/n,out=[];for(let i=0;i<n;i++){const r1=r0*(1-(i+1)/n)+.008;const s=new T.Group();s.position.y=i?sh:0;s.rotation.z=i?bend:0;p.add(s);const m=new T.Mesh(new T.CylinderGeometry(r1,r,sh,segs||18,1),mat);m.position.y=sh/2;s.add(m);if(i){const j=new T.Mesh(new T.SphereGeometry(r,segs||18,8),mat);s.add(j)}out.push(s);p=s;r=r1}return out}
function starShape(R,r){const s=new T.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+Math.PI/2,rr=i%2?r:R;i?s.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):s.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}return s}
// ---------- Zauberhut: hoher, geknickter Spitzhut mit Sternen und Mond ----------
function wizard(g){const cl=std(0x2c1d5a,{roughness:.8}),gold=std(0xffcf4a,{roughness:.3,metalness:.8,emissive:0x5a3a00,emissiveIntensity:.4});
 const brim=new T.Mesh(new T.CylinderGeometry(.46,.48,.035,32),cl);g.add(brim);const rim=new T.Mesh(new T.TorusGeometry(.47,.016,6,40),gold);rim.rotation.x=Math.PI/2;g.add(rim);
 const seg=bentCone(g,.25,.72,6,.13,cl,20);const band=new T.Mesh(new T.CylinderGeometry(.252,.252,.07,24,1,true),std(0xb47bff,{roughness:.4,emissive:0x3a1a6a,emissiveIntensity:.4}));band.position.y=.05;g.add(band);
 const buckle=new T.Mesh(new T.BoxGeometry(.08,.07,.02),gold);buckle.position.set(0,.05,.25);g.add(buckle);
 const sg=new T.ExtrudeGeometry(starShape(.035,.015),{depth:.008,bevelEnabled:false});const stars=[];
 [[0,.07,.8],[1,.06,-.9],[2,.05,2.2],[3,.04,.2],[1,.07,2.6]].forEach(([si,y,a])=>{const m=new T.Mesh(sg,std(0xfff2a0,{emissive:0xffd54a,emissiveIntensity:.8,metalness:.3}));const r=.22*(1-si/6)+.008;m.position.set(Math.sin(a)*r,y,Math.cos(a)*r);m.rotation.y=a;seg[si].add(m);stars.push(m)});
 const moon=new T.Shape();moon.absarc(0,0,.05,0,TAU,false);const hole=new T.Path();hole.absarc(.03,.018,.044,0,TAU,true);moon.holes.push(hole);const mm=new T.Mesh(new T.ExtrudeGeometry(moon,{depth:.008,bevelEnabled:false}),std(0xfff6c8,{emissive:0xffe58a,emissiveIntensity:.7}));mm.position.set(.12,.2,.2);mm.rotation.y=.5;g.add(mm);
 const tip=new T.Mesh(new T.SphereGeometry(.03,10,8),gold);tip.position.y=.13;seg[5].add(tip);
 ANIM.push(t=>{seg.forEach((s,i)=>{if(i)s.rotation.z=.13+Math.sin(t*1.8-i*.5)*.035*i});stars.forEach((m,i)=>{m.material.emissiveIntensity=.5+.5*Math.max(0,Math.sin(t*3+i*1.7))})})}
// ---------- Einhorn-Horn: gedrehtes Perlmutt-Horn mit Goldspirale, Blüten und Funkeln ----------
function unicorn(g){const pearl=new T.MeshStandardMaterial({color:0xfff4ff,roughness:.25,metalness:.15,emissive:0xd08aff,emissiveIntensity:.25});
 const h=new T.Group();h.position.set(0,.02,.12);h.rotation.x=.28;g.add(h);
 const pts=[];for(let i=0;i<=24;i++){const y=i/24*.62,r=.1*(1-i/24)+.004;pts.push(new T.Vector2(r*(1+.12*Math.sin(i*1.9)),y))}const horn=new T.Mesh(new T.LatheGeometry(pts,24),pearl);h.add(horn);
 const hp=[];for(let i=0;i<=80;i++){const k=i/80,a=k*TAU*3.2,r=.1*(1-k)+.006;hp.push(new T.Vector3(Math.cos(a)*r,k*.6,Math.sin(a)*r))}const tube=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(hp),120,.012,6,false),std(0xffcf4a,{metalness:.8,roughness:.25,emissive:0x5a3a00,emissiveIntensity:.5}));h.add(tube);
 const cols=[0xff9ac8,0xb48cff,0x8fd3ff,0xfff27a];for(let i=0;i<6;i++){const a=i/6*TAU,fl=new T.Group();fl.position.set(Math.cos(a)*.13,0,Math.sin(a)*.13);h.add(fl);for(let j=0;j<5;j++){const pt=new T.Mesh(new T.SphereGeometry(.03,8,6),std(cols[i%4],{roughness:.6}));const b=j/5*TAU;pt.scale.set(1,.5,1);pt.position.set(Math.cos(b)*.028,0,Math.sin(b)*.028);fl.add(pt)}const c=new T.Mesh(new T.SphereGeometry(.016,8,6),std(0xffe14a));c.position.y=.01;fl.add(c)}
 const glow=new T.Mesh(new T.SphereGeometry(.05,12,10),new T.MeshBasicMaterial({color:0xffd0ff,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}));glow.position.y=.63;h.add(glow);
 const sp=[];for(let i=0;i<7;i++){const m=new T.Mesh(new T.OctahedronGeometry(.018,0),new T.MeshBasicMaterial({color:[0xffffff,0xffd0ff,0xbfe8ff][i%3],transparent:true,blending:T.AdditiveBlending,depthWrite:false}));h.add(m);sp.push(m)}
 ANIM.push(t=>{pearl.emissiveIntensity=.2+.15*Math.sin(t*2);pearl.emissive.setHSL((t*.08)%1,.7,.55);glow.scale.setScalar(1+.35*Math.sin(t*4));sp.forEach((m,i)=>{const k=((t*.35+i/7)%1),a=i*2.4+t*1.5,r=.16*(1-k)+.03;m.position.set(Math.cos(a)*r,k*.7,Math.sin(a)*r);m.rotation.y=t*3;m.material.opacity=Math.sin(k*Math.PI)})})}
// ---------- Weihnachtsmütze: weiche, hängende Mütze mit Plüschrand und Bommel ----------
function santa(g){const red=std(0xd8232a,{roughness:.85}),fur=std(0xffffff,{roughness:1});
 const seg=bentCone(g,.31,.66,11,.2,red,20);for(let i=0;i<34;i++){const a=i/34*TAU,b=new T.Mesh(new T.SphereGeometry(.07+Math.random()*.015,8,6),fur);b.position.set(Math.cos(a)*.31,.02+Math.random()*.02,Math.sin(a)*.31);g.add(b)}
 const pom=new T.Group();pom.position.y=.07;seg[10].add(pom);for(let i=0;i<14;i++){const b=new T.Mesh(new T.SphereGeometry(.045,8,6),fur);b.position.set((Math.random()-.5)*.07,(Math.random()-.5)*.07,(Math.random()-.5)*.07);pom.add(b)}
 const bell=new T.Mesh(new T.SphereGeometry(.03,10,8),std(0xffcf4a,{metalness:.85,roughness:.25}));bell.position.set(0,-.06,0);pom.add(bell);
 ANIM.push(t=>{seg.forEach((s,i)=>{if(i)s.rotation.z=.2+Math.sin(t*2.2-i*.4)*.035});pom.rotation.y=t*.6})}
const BUILD={g4:nest,g8:peaks,l3:master,l5:fire,l9:legend,x2:wizard,x4:unicorn,x7:santa};
// ---------- Engelsflügel (Rücken l7): gefiederte Schwingen mit Lichtschein ----------
function angel(bk){
 const white=std(0xffffff,{roughness:.75,emissive:0xfff4d0,emissiveIntensity:.18}),soft=std(0xf2f0ff,{roughness:.8}),tipM=std(0xffe9a8,{roughness:.6,emissive:0xffd060,emissiveIntensity:.3});
 const wings=[];
 for(const sd of[-1,1]){const w=new T.Group();w.position.set(sd*.18,1.05,-.36);w.scale.setScalar(1.75);w.rotation.z=sd*.4;bk.add(w);const inner=new T.Group();w.add(inner);
  // Schulter-Bogen
  const arm=new T.Mesh(new T.CylinderGeometry(.045,.055,.5,8),white);arm.rotation.z=sd*(Math.PI/2-.55);arm.position.set(sd*.2,.16,0);inner.add(arm);
  // drei Reihen Federn
  const rows=[[7,.34,.2,white,.0],[6,.26,.13,soft,.06],[5,.18,.09,soft,.1]];
  rows.forEach(([n,len,wd,m,dz],ri)=>{for(let i=0;i<n;i++){const k=i/(n-1),a=-.25-k*1.05;const f=new T.Mesh(new T.SphereGeometry(.5,10,6),ri===0&&i>n-3?tipM:m);f.scale.set(wd*.8,len,.04);
    const px=sd*(.08+k*.38),py=.28-k*.08-ri*.06;f.position.set(px+sd*Math.cos(a)*len*.45*0,py-len*.45,-dz);f.rotation.z=sd*(a+.25)*.6;inner.add(f)}});
  wings.push([w,inner,sd])}
 // Heiligenschein-Schimmer zwischen den Flügeln
 const glow=new T.Mesh(new T.RingGeometry(.12,.17,28),new T.MeshBasicMaterial({color:0xfff2b0,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false}));glow.position.set(0,1.75,-.3);bk.add(glow);
 const motes=[];for(let i=0;i<6;i++){const m=new T.Mesh(new T.SphereGeometry(.015,6,4),new T.MeshBasicMaterial({color:0xfff6c8,transparent:true}));bk.add(m);motes.push(m)}
 ANIM.push(t=>{const f=Math.sin(t*2.2);wings.forEach(([w,inner,sd])=>{inner.rotation.y=sd*(.35+f*.22);inner.rotation.z=sd*f*.06});glow.material.opacity=.35+Math.sin(t*1.7)*.15;glow.rotation.z=t*.4;
  motes.forEach((m,i)=>{const k=(t*.3+i/6)%1,sd=i%2?1:-1;m.position.set(sd*(.3+k*.25),1.1-k*.6,-.35);m.material.opacity=Math.sin(k*Math.PI)*.9})});
}
// Coole Sonnenbrille: Rahmen mit Tiefe, getönte Gläser mit wanderndem Glanz, Bügel
function rr(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r*1.6);s.quadraticCurveTo(x+w,y+h,x+w-r*1.6,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
function shades(lg){const fr=std(0x111216,{roughness:.22,metalness:.35}),gold=std(0xe8c25a,{roughness:.25,metalness:.85});
 const lens=new T.MeshStandardMaterial({color:0x1a2236,roughness:.05,metalness:.9,emissive:0x0a1430,emissiveIntensity:.5,transparent:true,opacity:.95});
 const g=new T.Group();g.position.set(0,.32,.47);lg.add(g);const W=.36,H=.3;
 for(const sd of[-1,1]){const side=new T.Group();side.position.set(sd*.29,0,0);side.rotation.y=sd*.32;g.add(side);
  const outer=rr(W,H,.06),hole=rr(W-.05,H-.05,.04);outer.holes.push(hole);
  const f=new T.Mesh(new T.ExtrudeGeometry(outer,{depth:.035,bevelEnabled:true,bevelThickness:.01,bevelSize:.008,bevelSegments:2,curveSegments:6}),fr);f.position.z=-.02;side.add(f);
  const l=new T.Mesh(new T.ShapeGeometry(rr(W-.04,H-.04,.04),6),lens);l.position.z=.0;side.add(l);
  const shM=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.0,depthWrite:false,blending:T.AdditiveBlending});const sh=new T.Mesh(new T.PlaneGeometry(.055,.26),shM);sh.rotation.z=-.6;sh.position.z=.004;
  const clip=new T.Group();clip.add(sh);side.add(clip);
  const sh2=new T.Mesh(new T.PlaneGeometry(.022,.2),new T.MeshBasicMaterial({color:0xbfe0ff,transparent:true,opacity:.35,depthWrite:false}));sh2.position.set(-sd*.09,.05,.003);sh2.rotation.z=-.6;side.add(sh2);
  const rv=new T.Mesh(new T.SphereGeometry(.012,8,6),gold);rv.position.set(sd*(W/2-.01),H/2-.04,.02);side.add(rv);
  const tm=new T.Mesh(new T.BoxGeometry(.02,.035,.5),fr);tm.position.set(sd*(W/2+.005),H/2-.06,-.25);tm.rotation.y=-sd*.12;side.add(tm);
  ANIM.push(t=>{const c=(t*.45+(sd>0?.08:0))%2.2;sh.position.x=-.22+c*.22;shM.opacity=c<1.9?Math.max(0,.6-Math.abs(sh.position.x)*4):0})}
 const br=new T.Mesh(new T.TorusGeometry(.075,.016,6,12,Math.PI),fr);br.position.set(0,.04,-.01);g.add(br);
 g.traverse(o=>{if(o.isMesh)o.castShadow=true})}
const orig=itApplyLook;
function wrapped(){orig.apply(this,arguments);ANIM.length=0;
 try{if(G&&G.eq&&G.eq.ruecken==="l7"){const lg=QXJ.lookGet(),bk=lg&&lg.userData.back;if(bk){for(let i=bk.children.length-1;i>=0;i--){const c=bk.children[i];bk.remove(c);c.geometry&&c.geometry.dispose()}bk.userData.w=[];angel(bk)}}}catch(e){console.warn("hats3d wings",e)}
 try{if(G&&G.eq&&G.eq.brille==="x3"){const lg=QXJ.lookGet();if(lg){for(let i=lg.children.length-1;i>=0;i--){const c=lg.children[i];if(c.isMesh){lg.remove(c);c.geometry&&c.geometry.dispose()}}shades(lg)}}}catch(e){console.warn("hats3d shades",e)}
 try{const id=G&&G.eq&&G.eq.hut,fn=BUILD[id];if(!fn)return;const lg=QXJ.lookGet();if(!lg||!lg.children.length)return;
  const hg=lg.children[0];for(let i=hg.children.length-1;i>=0;i--){const c=hg.children[i];hg.remove(c);c.geometry&&c.geometry.dispose()}
  fn(hg);hg.traverse(o=>{if(o.isMesh)o.castShadow=true})}catch(e){console.warn("hats3d",e)}}
window.itApplyLook=wrapped;try{itApplyLook=wrapped}catch(e){}
let t0=performance.now();(function loop(){requestAnimationFrame(loop);if(!ANIM.length)return;const t=(performance.now()-t0)/1000;for(const f of ANIM)f(t)})();
setTimeout(()=>wrapped(),50);
window.QXH={rebuild:wrapped,get n(){return ANIM.length}};
})();
