/* Quaxi – weitere Orte: Angelsteg mit Opa Molch (Angel-Minispiel), Fallen-Garten (Venusfliegenfallen
   fangen auch, wenn du nicht spielst), Quaxis Museum (Sammlung & Trophäen). Nutzt den Baukasten aus places.js. */
(function(){
if(!window.QXP)return;
const {cv,woodTex,stoneTex,shingleTex,signTex,M,mesh,glow,lantern,crate,barrel,textPlane,groundY,base,dlg,deco,bagVal,A,pick,dayKey,mWood,mWood2,mDWood,mStone,mGold,mIron,mGlass,mGlow,V3,TAU}=QXP.H;
const PL=QXP.PL,PINFO=QXP.PINFO,QDEF=QXP.QDEF;
const css=document.createElement("style");css.textContent=`
#fishCv{width:100%;height:230px;border-radius:16px;border:2px solid rgba(255,241,207,.2);display:block;touch-action:none;background:#1d5a66}
.frow{display:flex;gap:8px;align-items:center;margin-top:10px}.frow .buy{flex:1}
.coll{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.cit{border-radius:14px;padding:8px 4px;text-align:center;background:rgba(255,241,207,.07);border:1.5px solid rgba(255,241,207,.12);font-size:11px}
.cit .i{font-size:26px;display:block}.cit .i .qi{width:34px;height:34px}.cit.no{opacity:.4;filter:grayscale(1)}.cit b{display:block;font-size:13px}
.beds{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:8px 0}
.bed{border-radius:14px;padding:8px 6px;text-align:center;background:rgba(110,80,50,.35);border:2px solid rgba(255,241,207,.12);font-size:12px}
.bed .i .qi{width:36px;height:36px}.bed .lv{font:600 13px Fredoka,sans-serif}.bed .buy{width:100%;margin-top:6px;padding:7px 4px;font-size:12px;min-width:0}
.gstore{text-align:center;font:600 16px Fredoka,sans-serif;margin:4px 0 8px}
`;document.head.appendChild(css);
const wy=()=>{const w=WG&&WG.userData.water;return w?w.position.y:-.8};
// ================= Angelsteg =================
function buildSteg(q){const g=base(q),P=PL.steg;g.rotation.y=q.a;// Steg zeigt vom Ufer in den Teich
 const gy=g.position.y,top=wy()-gy+.45;
 const pl=woodTex("#9a6a3a","#4a2a10",1);
 for(let i=0;i<20;i++){const z=1.2+i*.42;const b=mesh(new T.BoxGeometry(1.7,.08,.36),M(0xffffff,{map:pl}),(Math.random()-.5)*.05,Math.max(top,.15)+(Math.random()-.5)*.03,z,g);b.rotation.y=(Math.random()-.5)*.04;b.rotation.z=(Math.random()-.5)*.03}
 for(let i=0;i<5;i++){const z=1.4+i*1.9;for(const sx of[-.9,.9]){mesh(new T.CylinderGeometry(.09,.1,2.4,8),mDWood,sx,top-.9,z,g)}}
 for(const sx of[-.92,.92])mesh(new T.BoxGeometry(.06,.06,8.4),mDWood,sx,top+.55,5.2,g);
 for(let i=0;i<5;i++)for(const sx of[-.92,.92])mesh(new T.BoxGeometry(.06,.6,.06),mDWood,sx,top+.28,1.4+i*1.9,g);
 // Bank, Eimer, Laterne, Rutenständer
 const bench=new T.Group();bench.position.set(0,top+.04,8.6);g.add(bench);mesh(new T.BoxGeometry(1.2,.08,.4),mWood2,0,.42,0,bench);for(const x of[-.5,.5])mesh(new T.BoxGeometry(.08,.42,.36),mDWood,x,.21,0,bench);
 barrel(g,.55,top+.04,2.1,.45);const bk=new T.Group();bk.position.set(-.55,top+.04,2.4);g.add(bk);mesh(new T.CylinderGeometry(.2,.16,.3,12,1,true),M(0x6a8ab0,{side:T.DoubleSide,metalness:.4,roughness:.4}),0,.15,0,bk);mesh(new T.CylinderGeometry(.19,.19,.02,12),M(0x2a6a80,{roughness:.1}),0,.25,0,bk,false);
 lantern(g,.92,top+.95,9.2);
 const rack=new T.Group();rack.position.set(-1.6,0,.6);g.add(rack);mesh(new T.BoxGeometry(.9,.08,.12),mDWood,0,1,0,rack);for(const x of[-.4,.4])mesh(new T.BoxGeometry(.08,1.1,.08),mDWood,x,.55,0,rack);for(let i=0;i<3;i++){const r=mesh(new T.CylinderGeometry(.015,.025,1.8,5),M(0xb5884a),-.25+i*.25,.95,.05,rack);r.rotation.x=-.25}
 // Ruderboot
 const boat=new T.Group();boat.position.set(-1.9,wy()-gy+.05,5.5);g.add(boat);boat.userData.dyn=1;P.boat=boat;
 const hullPts=[];for(let i=0;i<=8;i++){const t=i/8;hullPts.push(new T.Vector2(Math.sin(t*Math.PI*.5)*.62+.02,t*.5-.25))}const hg=new T.LatheGeometry(hullPts,16,0,Math.PI);hg.rotateZ(Math.PI);hg.scale(1,1,2.6);hg.rotateY(Math.PI/2);hg.rotateY(Math.PI/2);
 mesh(hg,M(0xc0603a,{side:T.DoubleSide,roughness:.7}),0,.1,0,boat);mesh(new T.BoxGeometry(1.1,.05,.25),mWood2,0,.05,0,boat);mesh(new T.BoxGeometry(.06,.06,2.6),mWood,.6,.32,0,boat);mesh(new T.BoxGeometry(.06,.06,2.6),mWood,-.6,.32,0,boat);
 const oar=mesh(new T.CylinderGeometry(.025,.025,1.6,5),mWood2,.2,.2,.3,boat);oar.rotation.set(0,0,1.35);
 // Seil
 const rope=new T.CatmullRomCurve3([V3(-.95,top+.5,5.2),V3(-1.4,top+.1,5.3),V3(-1.75,wy()-gy+.35,5.5)]);mesh(new T.TubeGeometry(rope,8,.02,4,false),M(0xc9b48a),0,0,0,g,false);
 // Opa Molch
 const nw=new T.Group();nw.position.set(.15,top+.5,8.55);nw.rotation.y=0;g.add(nw);nw.userData.dyn=1;P.newt=nw;const sk=new T.MeshPhysicalMaterial({color:0xd46a2a,roughness:.45,clearcoat:.5}),bel=M(0xffc04a,{roughness:.6});
 const bd=mesh(new T.SphereGeometry(.32,16,12),sk,0,.25,0,nw);bd.scale.set(1,1.3,.9);mesh(new T.SphereGeometry(.24,14,10),bel,0,.2,.12,nw).scale.set(1,1.3,.6);
 for(let i=0;i<4;i++){const s=mesh(new T.SphereGeometry(.05,6,5),M(0x2a1a0e),(i%2?.12:-.14),.35+i*.08,-.22,nw,false);s.scale.set(1,.7,.5)}
 const tail=new T.CatmullRomCurve3([V3(0,0,-.2),V3(.1,-.1,-.6),V3(.35,-.25,-.85),V3(.55,-.3,-.75)]);mesh(new T.TubeGeometry(tail,12,.08,8,false),sk,0,0,0,nw);
 const hd=new T.Group();hd.position.set(0,.72,.05);nw.add(hd);P.nh=hd;const head=mesh(new T.SphereGeometry(.26,16,12),sk,0,0,0,hd);head.scale.set(1.1,.85,1.05);
 for(const s of[-1,1]){mesh(new T.SphereGeometry(.08,10,8),M(0xffffff,{roughness:.2}),s*.14,.08,.17,hd,false);mesh(new T.SphereGeometry(.042,8,6),M(0x111111),s*.14,.08,.24,hd,false);mesh(new T.SphereGeometry(.09,8,4,0,TAU,0,Math.PI/2),sk,s*.14,.1,.16,hd,false).rotation.x=-.5}
 mesh(new T.TorusGeometry(.12,.015,5,12,Math.PI),M(0x5a1a0a),0,-.06,.22,hd,false).rotation.z=Math.PI;
 // Strohhut
 mesh(new T.CylinderGeometry(.42,.42,.03,18),M(0xe8c878,{roughness:.9}),0,.2,0,hd);mesh(new T.CylinderGeometry(.2,.23,.18,14),M(0xe8c878,{roughness:.9}),0,.29,0,hd);mesh(new T.CylinderGeometry(.235,.235,.05,14),M(0xc0392b),0,.24,0,hd);
 // Arme und Angel
 for(const s of[-1,1]){const a=mesh(new T.CylinderGeometry(.05,.045,.38,6),sk,s*.28,.35,.18,nw);a.rotation.x=-1.1;a.rotation.z=-s*.3}
 const rod=new T.Group();rod.position.set(0,.38,.35);nw.add(rod);P.rod=rod;const rm=mesh(new T.CylinderGeometry(.012,.03,2.6,6),M(0xb5884a),0,1.1,.55,rod);rm.rotation.x=.45;
 P.tip=V3(0,2.27,1.18);// Spitze lokal in rod
 P.bob=new T.Group();g.add(P.bob);P.bob.userData.dyn=1;mesh(new T.SphereGeometry(.09,10,8,0,TAU,0,Math.PI/2),M(0xffffff),0,0,0,P.bob,false);mesh(new T.SphereGeometry(.09,10,8,0,TAU,Math.PI/2,Math.PI/2),M(0xe2463c),0,0,0,P.bob,false);mesh(new T.CylinderGeometry(.01,.01,.12,4),M(0x222222),0,.12,0,P.bob,false);
 P.bobBase=V3(.15,wy()-gy+.02,11.5);P.lineG=new T.BufferGeometry().setFromPoints([V3(),V3()]);P.line=new T.Line(P.lineG,new T.LineBasicMaterial({color:0xeeeeee,transparent:true,opacity:.6}));P.line.frustumCulled=false;g.add(P.line);P.line.userData.dyn=1;
 // Ringe im Wasser
 P.rings=[];for(let i=0;i<3;i++){const r=new T.Mesh(new T.RingGeometry(.15,.19,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));g.add(r);P.rings.push({r,t:i/3})}
 const sg=textPlane(signTex(["Angelsteg"],{bg:"#e9c07a",fs:86,h:120}),1.4,.34);sg.position.set(0,1.45,.62);sg.rotation.y=Math.PI;g.add(sg);for(const x of[-.6,.6])mesh(new T.BoxGeometry(.08,1.6,.08),mDWood,x,.8,.62,g);
 P.dip=0;P.nib=0;
 P.anim.push((dt,t,near)=>{boat.position.y=wy()-gy+.05+Math.sin(t*1.1)*.04;boat.rotation.z=Math.sin(t*.9)*.05;boat.rotation.x=Math.sin(t*.7)*.03;
  hd.rotation.y=near?-.5+Math.sin(t*.6)*.15:Math.sin(t*.3)*.25;hd.rotation.x=Math.sin(t*.5)*.05;
  // Pose der Angel
  rod.rotation.x=-.1+Math.sin(t*.8)*.03-(P.dip>0?.25:0);
  const bb=P.bobBase;let by=bb.y+Math.sin(t*2.2)*.025;if(P.nib>0){P.nib-=dt;by-=Math.max(0,Math.sin(P.nib*25))*.05}if(P.dip>0){P.dip-=dt;by-=.12}P.bob.position.set(bb.x,by,bb.z);
  const tip=rod.localToWorld(P.tip.clone());g.worldToLocal(tip);const pa=P.lineG.attributes.position;pa.setXYZ(0,tip.x,tip.y,tip.z);pa.setXYZ(1,bb.x,by+.12,bb.z);pa.needsUpdate=true;
  for(const o of P.rings){o.t+=dt*.35;if(o.t>1)o.t-=1;o.r.position.set(bb.x,bb.y+.01,bb.z);o.r.scale.setScalar(1+o.t*5);o.r.material.opacity=(1-o.t)*.35}});
 P.coll=[];P.r=5.6}
// ---- Angel-Minispiel ----
const FISH=[{id:"stiefel",ic:"🥾",n:"Alter Stiefel",w:16,f:v=>{const c=Math.round(v*.3);G.coins+=c;return"+"+fmt(c)+" 🪙 – na immerhin!"}},
 {id:"blatt",ic:"🌿",n:"Seerosen-Blatt",w:13,f:()=>{const x=Math.round(need(G.lvl)*.12);addXp(x);return"+"+fmt(x)+" XP"}},
 {id:"goldfisch",ic:"🐟",n:"Goldfisch",w:22,f:v=>{const c=Math.round(v*1.2);G.coins+=c;return"+"+fmt(c)+" 🪙"}},
 {id:"karpfen",ic:"🐟",n:"Riesen-Karpfen",w:11,f:v=>{const c=Math.round(v*2);G.coins+=c;const x=Math.round(need(G.lvl)*.08);addXp(x);return"+"+fmt(c)+" 🪙 · +"+fmt(x)+" XP"}},
 {id:"quappen",ic:"🫧",n:"Kaulquappen-Schwarm",w:14,f:()=>{G.rush=Math.max(Date.now(),G.rush||0)+30000;return"30 s Fliegenrausch!"}},
 {id:"perle",ic:"🦪",n:"Teich-Perle",w:9,f:v=>{const c=Math.round(v*3);G.coins+=c;return"+"+fmt(c)+" 🪙"}},
 {id:"post",ic:"📜",n:"Flaschenpost",w:8,f:v=>{const c=Math.round(v*.8);G.coins+=c;QXP.starAdd(1);return"+1 ⭐ · +"+fmt(c)+" 🪙"}},
 {id:"krone",ic:"👑",n:"Krone des Froschkönigs",w:1.2,f:()=>{secGive("Angelsteg");return"Ein uraltes Geheimnis!"}}];
const dF=dlg("dFish","🎣 Angelsteg");
const FS={st:"idle",t:0,wait:0,res:"",nib:0};
function bait(){if(G.fd!==dayKey()){G.fd=dayKey();G.fb=Math.max(G.fb|0,0)+5}return G.fb|0}
function drawFish(){bait();const b=dF.querySelector(".bd");const v=bagVal();
 b.innerHTML=`<div class="sub">Opa Molch leiht dir seine Angel. Wirf aus, warte – und tipp genau dann, wenn der Schwimmer abtaucht! Jeden Tag gibt es 5 Köder gratis.</div>
 <canvas id="fishCv" width="640" height="300"></canvas>
 <div class="frow"><button class="buy" id="fCast">🎣 Auswerfen</button><button class="buy" id="fBuy" style="flex:.8">+5 Köder · ${fmt(v)} 🪙</button></div>
 <div class="sub" id="fInfo" style="margin-top:8px;text-align:center">Köder: <b>${bait()}</b> · Gefangen: ${fmt(Object.values(G.fish||{}).reduce((a,b)=>a+b,0))}</div>`;
 const cvs=b.querySelector("#fishCv");cvs.onpointerdown=e=>{e.preventDefault();fishTap()};b.querySelector("#fCast").onclick=fishTap;
 b.querySelector("#fBuy").onclick=()=>{if(G.coins<v){toast("Nicht genug Münzen");return}G.coins-=v;G.fb=(G.fb|0)+5;hud();save();drawFishInfo()};deco(b);FS.st="idle";FS.res="";fishLoop()}
function drawFishInfo(){const e=document.getElementById("fInfo");if(e){e.innerHTML=`Köder: <b>${bait()}</b> · Gefangen: ${fmt(Object.values(G.fish||{}).reduce((a,b)=>a+b,0))}`;deco(e)}}
function fishTap(){const P=PL.steg;if(FS.st==="idle"||FS.st==="done"){if(bait()<1){toast("Keine Köder mehr – kauf neue oder komm morgen wieder");return}G.fb--;drawFishInfo();FS.st="cast";FS.t=0;FS.res="";if(A())A().whoosh();return}
 if(FS.st==="wait"){FS.st="done";FS.res="Zu früh! Der Fisch ist weg.";FS.icon=null;if(A())A().tone(300,.12,"sine",.06);return}
 if(FS.st==="bite"){const tot=FISH.reduce((s,f)=>s+f.w,0);let r=Math.random()*tot,f=FISH[0];for(const x of FISH){r-=x.w;if(r<=0){f=x;break}}
  G.fish=G.fish||{};const first=!G.fish[f.id];G.fish[f.id]=(G.fish[f.id]|0)+1;let m=f.f(bagVal());if(first){const c=bagVal();G.coins+=c;m+=" · Neu im Museum! +"+fmt(c)+" 🪙"}
  FS.st="done";FS.res=f.n+"! "+m;FS.icon=f.ic;FS.t=0;catch3d(f);if(A()){A().slurp();setTimeout(()=>A()&&A().treasure(),150)}
  try{QXP.qAdd("angeln",1)}catch(e){}if(P){P.dip=.6}save();hud();drawFishInfo();const el=document.getElementById("fInfo");return}}
// ---------- 3D-Fang: der Fang springt sichtbar aus dem Teich ----------
const C3={};
function c3mat(c,o){return new T.MeshStandardMaterial(Object.assign({color:c,roughness:.45,metalness:.05},o||{}))}
function c3fish(body,belly,fin,len){const g=new T.Group();const b=new T.Mesh(new T.SphereGeometry(.5,20,14),c3mat(body,{roughness:.3,metalness:.25}));b.scale.set(len,.62,.36);g.add(b);
 const be=new T.Mesh(new T.SphereGeometry(.47,16,10),c3mat(belly,{roughness:.4}));be.scale.set(len*.85,.42,.3);be.position.y=-.1;g.add(be);
 const tail=new T.Mesh(new T.ConeGeometry(.34,.5,4),c3mat(fin,{side:T.DoubleSide,transparent:true,opacity:.92}));tail.rotation.z=Math.PI/2;tail.scale.set(1,1,.18);tail.position.x=-len*.5-.15;g.add(tail);g.userData.tail=tail;
 const df=new T.Mesh(new T.ConeGeometry(.2,.34,3),c3mat(fin,{transparent:true,opacity:.9}));df.scale.set(1.4,1,.15);df.position.set(-.05,.33,0);g.add(df);
 for(const s of[-1,1]){const pf=new T.Mesh(new T.ConeGeometry(.1,.26,3),c3mat(fin,{transparent:true,opacity:.85}));pf.rotation.set(Math.PI/2*s,0,-.9);pf.scale.set(1,1,.3);pf.position.set(len*.18,-.12,.17*s);g.add(pf);
  const e=new T.Mesh(new T.SphereGeometry(.075,10,8),c3mat(0xffffff,{roughness:.2}));e.position.set(len*.36,.08,.15*s);g.add(e);const pu=new T.Mesh(new T.SphereGeometry(.042,8,6),c3mat(0x111111,{roughness:.1}));pu.position.set(len*.39,.09,.19*s);g.add(pu)}
 for(let i=0;i<5;i++){const sc=new T.Mesh(new T.SphereGeometry(.05,6,4),c3mat(body,{metalness:.6,roughness:.2,emissive:body,emissiveIntensity:.15}));sc.position.set(len*(.2-i*.12),.12+Math.sin(i)*.05,.17);sc.scale.set(1,1,.4);g.add(sc)}
 return g}
function c3build(id){const g=new T.Group();
 if(id==="goldfisch")g.add(c3fish(0xff8a1f,0xffd27a,0xffb347,1.3));
 else if(id==="karpfen"){const f=c3fish(0x8a6a3a,0xd9c08a,0x6b5030,1.9);f.scale.setScalar(1.35);g.add(f)}
 else if(id==="stiefel"){const m=c3mat(0x5a3a22,{roughness:.9});const a=new T.Mesh(new T.CylinderGeometry(.22,.26,.7,12),m);a.position.y=.25;g.add(a);const f=new T.Mesh(new T.BoxGeometry(.55,.22,.3),m);f.position.set(.16,-.1,0);g.add(f);const s=new T.Mesh(new T.BoxGeometry(.6,.06,.32),c3mat(0x222222));s.position.set(.16,-.22,0);g.add(s)}
 else if(id==="blatt"){const l=new T.Mesh(new T.CircleGeometry(.6,24,.3,TAU-.5),c3mat(0x3f8f2e,{side:T.DoubleSide}));l.rotation.x=-Math.PI/2;g.add(l);const fl=new T.Mesh(new T.SphereGeometry(.14,10,8),c3mat(0xff86a8));fl.position.set(.2,.1,.1);g.add(fl)}
 else if(id==="quappen"){for(let i=0;i<7;i++){const q=new T.Group();const h=new T.Mesh(new T.SphereGeometry(.12,10,8),c3mat(0x2b2b2b,{roughness:.3}));q.add(h);const t=new T.Mesh(new T.ConeGeometry(.06,.3,6),c3mat(0x3a3a3a));t.rotation.z=Math.PI/2;t.position.x=-.18;q.add(t);q.position.set(Math.cos(i*.9)*.35,Math.sin(i*1.7)*.2,Math.sin(i*.9)*.35);q.rotation.y=i;g.add(q)}}
 else if(id==="perle"){const sh=c3mat(0xd9c3b0,{roughness:.5,side:T.DoubleSide});const lo=new T.Mesh(new T.SphereGeometry(.45,16,8,0,TAU,0,Math.PI/2),sh);lo.scale.y=.4;lo.rotation.x=Math.PI;g.add(lo);const up=new T.Mesh(new T.SphereGeometry(.45,16,8,0,TAU,0,Math.PI/2),sh);up.scale.y=.4;up.position.set(0,.05,-.38);up.rotation.x=-1.1;g.add(up);const pr=new T.Mesh(new T.SphereGeometry(.16,16,12),c3mat(0xfff8f0,{roughness:.08,metalness:.3,emissive:0xfff0e0,emissiveIntensity:.35}));pr.position.y=.08;g.add(pr)}
 else if(id==="post"){const b=new T.Mesh(new T.CylinderGeometry(.16,.18,.7,14),c3mat(0x7fd0b0,{transparent:true,opacity:.55,roughness:.05,metalness:.2}));b.rotation.z=Math.PI/2;g.add(b);const n=new T.Mesh(new T.CylinderGeometry(.07,.1,.22,10),c3mat(0x7fd0b0,{transparent:true,opacity:.55}));n.rotation.z=Math.PI/2;n.position.x=.45;g.add(n);const k=new T.Mesh(new T.CylinderGeometry(.075,.075,.1,8),c3mat(0x9a6b3f));k.rotation.z=Math.PI/2;k.position.x=.58;g.add(k);const sc=new T.Mesh(new T.CylinderGeometry(.09,.09,.5,10),c3mat(0xf2e2b8));sc.rotation.z=Math.PI/2;g.add(sc)}
 else if(id==="krone"){const gm=c3mat(0xffc928,{metalness:.85,roughness:.25,emissive:0x8a5a00,emissiveIntensity:.3});const r=new T.Mesh(new T.CylinderGeometry(.36,.32,.28,18,1,true),gm);r.material.side=T.DoubleSide;g.add(r);for(let i=0;i<6;i++){const a=i/6*TAU;const sp=new T.Mesh(new T.ConeGeometry(.08,.3,6),gm);sp.position.set(Math.cos(a)*.33,.27,Math.sin(a)*.33);g.add(sp);const j=new T.Mesh(new T.SphereGeometry(.055,8,6),c3mat([0xff3355,0x33aaff,0x44dd66][i%3],{roughness:.1,metalness:.3,emissive:[0xaa1133,0x1166aa,0x22aa44][i%3],emissiveIntensity:.4}));j.position.set(Math.cos(a)*.35,0,Math.sin(a)*.35);g.add(j)}}
 else g.add(c3fish(0x7aa0c8,0xdde8f0,0x5a7aa0,1.3));
 return g}
function c3label(txt,rare){const c=document.createElement("canvas");c.width=512;c.height=128;const x=c.getContext("2d");let fs=58;do{x.font="800 "+fs+"px Fredoka,system-ui,sans-serif";fs-=2}while(x.measureText(txt).width>470&&fs>20);x.textAlign="center";x.textBaseline="middle";
 x.lineWidth=12;x.strokeStyle="#22170e";x.strokeText(txt,256,64);x.fillStyle=rare?"#ffd24a":"#fff1cf";x.fillText(txt,256,64);
 const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false}));sp.scale.set(3.4,.85,1);sp.renderOrder=999;return sp}
function c3splash(pos,n){const grp=new T.Group();scene.add(grp);const drops=[];const dm=new T.MeshBasicMaterial({color:0xdff6ff,transparent:true,opacity:.9});
 for(let i=0;i<n;i++){const d=new T.Mesh(new T.SphereGeometry(.05+Math.random()*.05,6,4),dm);d.position.copy(pos);const a=Math.random()*TAU,sp=1+Math.random()*2.4;drops.push({m:d,v:V3(Math.cos(a)*sp,3+Math.random()*3.5,Math.sin(a)*sp)});grp.add(d)}
 const rings=[];for(let i=0;i<3;i++){const r=new T.Mesh(new T.RingGeometry(.2,.28,32).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false}));r.position.set(pos.x,pos.y+.03,pos.z);r.userData.d=i*.18;grp.add(r);rings.push(r)}
 let t=0,last=performance.now();(function an(now){const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
  for(const d of drops){d.v.y-=12*dt;d.m.position.addScaledVector(d.v,dt);if(d.m.position.y<pos.y)d.m.visible=false}
  dm.opacity=Math.max(0,.9-t*.6);for(const r of rings){const k=Math.max(0,t-r.userData.d);r.scale.setScalar(1+k*5);r.material.opacity=Math.max(0,.8-k*.7)}
  if(t<1.6)requestAnimationFrame(an);else{scene.remove(grp);grp.traverse(o=>{if(o.geometry)o.geometry.dispose()})}})(last)}
function catch3d(f){const P=PL.steg;if(!P||!P.bob)return;try{
 const from=new T.Vector3();P.bob.getWorldPosition(from);const to=frog.position.clone();to.y+=1.6;const rare=f.w<=9;
 const g=c3build(f.id);g.position.copy(from);scene.add(g);const lbl=c3label(f.n,rare);lbl.position.copy(from);lbl.material.opacity=0;scene.add(lbl);
 let gl=null;if(rare){gl=new T.Sprite(new T.SpriteMaterial({color:f.id==="krone"?0xffd24a:0xfff2c0,transparent:true,opacity:.0,depthWrite:false,blending:T.AdditiveBlending,map:(()=>{const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d");const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=gr;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})()}));gl.scale.set(3,3,1);scene.add(gl)}
 c3splash(from,26);if(A())try{A().whoosh()}catch(e){}
 // Fenster kurz ausblenden, damit man den Fang sieht
 dF.style.visibility="hidden";dF.style.pointerEvents="none";
 const T0=performance.now(),DUR=3600;let landed=false;const cd=new T.Vector3();
 (function an(now){const k=Math.min(1,(now-T0)/DUR);
  // Schaupunkt vor der Kamera (Nahaufnahme)
  cam.getWorldDirection(cd);const S=cam.position.clone().addScaledVector(cd,4.2);S.y-=.25;
  const top=from.clone();top.y+=3.2;const ease=u=>u*u*(3-2*u);let p,sc;
  if(k<.22){const u=k/.22;p=from.clone();p.y+=Math.sin(u*Math.PI*.5)*3.2;sc=.7+u*.3}
  else if(k<.42){const u=ease((k-.22)/.2);p=top.clone().lerp(S,u);p.y+=Math.sin(u*Math.PI)*.8;sc=1+u*.15}
  else if(k<.8){p=S.clone();p.y+=Math.sin(now/260)*.06;sc=1.15}
  else{const u=ease((k-.8)/.2);p=S.clone().lerp(to,u);p.y+=Math.sin(u*Math.PI)*.8;sc=1.15-u*.75}
  g.position.copy(p);g.rotation.y=k>.42&&k<.8?(now/700):now/250;g.rotation.z=Math.sin(now/90)*.3*(k<.42?1:.25);const tl=g.children[0]&&g.children[0].userData.tail;if(tl)tl.rotation.y=Math.sin(now/60)*.6;
  g.scale.setScalar(sc);
  const lk=k>.42&&k<.8?1:0;lbl.position.set(p.x,p.y+.85,p.z);lbl.scale.set(2.2,.55,1);lbl.material.opacity+=((lk)-lbl.material.opacity)*.15;
  if(gl){gl.position.copy(p);gl.material.opacity=(k>.3&&k<.85?.75:0)*(0.85+Math.sin(now/120)*.15);gl.scale.setScalar(2.2+Math.sin(now/150)*.3)}
  if(!landed&&k>.97){landed=true;try{burst(to.clone(),rare?0xffd24a:0x9fe8ff,rare?40:18)}catch(e){}}
  if(k<1)requestAnimationFrame(an);else{scene.remove(g);scene.remove(lbl);if(gl)scene.remove(gl);dF.style.visibility="";dF.style.pointerEvents=""}})(T0);
 }catch(e){console.warn(e);dF.style.visibility="";dF.style.pointerEvents=""}}
window.QXFS=FS;window.QXC3={catch3d,FISH};
let fRaf=0;
function fishLoop(){cancelAnimationFrame(fRaf);let last=performance.now();const cvs=document.getElementById("fishCv");if(!cvs)return;const x=cvs.getContext("2d"),W=cvs.width,H=cvs.height;
 const draw=now=>{if(!dF.classList.contains("on")||!document.getElementById("fishCv")){FS.st="idle";return}const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;FS.t+=dt;const P=PL.steg;
  if(FS.st==="cast"&&FS.t>.6){FS.st="wait";FS.t=0;FS.wait=1.5+Math.random()*3.5;FS.nib=0}
  if(FS.st==="wait"){if(Math.random()<dt*.9&&FS.t<FS.wait-.6){FS.nib=.35;if(P)P.nib=.35}if(FS.t>=FS.wait){FS.st="bite";FS.t=0;if(P)P.dip=.9;if(A())A().tone(900,.07,"triangle",.08)}}
  if(FS.st==="bite"&&FS.t>.85){FS.st="done";FS.res="Entwischt! Etwas schneller tippen.";FS.icon=null;if(A())A().tone(250,.15,"sine",.06)}
  FS.nib=Math.max(0,FS.nib-dt);
  // Wasser
  const gr=x.createLinearGradient(0,0,0,H);gr.addColorStop(0,"#5fb4c4");gr.addColorStop(1,"#164e5c");x.fillStyle=gr;x.fillRect(0,0,W,H);
  for(let i=0;i<14;i++){const yy=30+i*20,ph=t*(.6+i*.05)+i;x.strokeStyle=`rgba(255,255,255,${.05+.04*Math.sin(ph)})`;x.lineWidth=2;x.beginPath();for(let xx=0;xx<=W;xx+=20)x.lineTo(xx,yy+Math.sin(xx*.02+ph)*4);x.stroke()}
  // Seerosen
  for(const [lx,ly,lr] of [[80,70,34],[560,220,40],[520,60,26]]){x.fillStyle="#3f8f2e";x.beginPath();x.moveTo(lx,ly);x.arc(lx,ly,lr,.3,TAU-.1);x.closePath();x.fill();x.strokeStyle="#2a1a0e";x.lineWidth=3;x.stroke()}
  x.fillStyle="#ff86a8";x.beginPath();x.arc(560,215,10,0,TAU);x.fill();
  // Schnur & Schwimmer
  const bx=W/2,base=H*.55;let by=base+Math.sin(t*2.4)*3;if(FS.st==="cast"){const k=Math.min(1,FS.t/.6);by=H+20-(H+20-base)*Math.sin(k*Math.PI/2)-Math.sin(k*Math.PI)*120}
  if(FS.nib>0)by+=Math.sin(FS.nib*40)*6;if(FS.st==="bite")by+=18+Math.sin(t*30)*3;
  if(FS.st!=="idle"){x.strokeStyle="rgba(255,255,255,.7)";x.lineWidth=2;x.beginPath();x.moveTo(W*.9,-10);x.quadraticCurveTo(W*.7,by-120,bx,by-16);x.stroke();
   if(FS.st!=="cast"){for(let k=0;k<3;k++){const rr=((t*.8+k/3)%1);x.strokeStyle=`rgba(255,255,255,${(1-rr)*.5})`;x.beginPath();x.ellipse(bx,base+6,14+rr*60,(14+rr*60)*.3,0,0,TAU);x.stroke()}}
   x.fillStyle="#fff";x.beginPath();x.arc(bx,by-6,13,Math.PI,0);x.fill();x.fillStyle="#e2463c";x.beginPath();x.arc(bx,by-6,13,0,Math.PI);x.fill();x.strokeStyle="#2a1a0e";x.lineWidth=3;x.beginPath();x.arc(bx,by-6,13,0,TAU);x.stroke();x.beginPath();x.moveTo(bx,by-19);x.lineTo(bx,by-30);x.stroke()}
  x.textAlign="center";x.font="700 34px Fredoka, sans-serif";x.lineWidth=7;x.strokeStyle="#2a1a0e";
  const say=(s,y,c)=>{x.strokeText(s,W/2,y);x.fillStyle=c||"#fff2d2";x.fillText(s,W/2,y)};
  if(FS.st==="idle")say("Tippe zum Auswerfen",60);if(FS.st==="wait")say("Warte … nicht zucken!",60);if(FS.st==="bite"){x.font="900 64px Fredoka, sans-serif";say("JETZT!",80,"#ffd75a")}
  if(FS.st==="done"){x.font="700 26px Fredoka, sans-serif";const words=FS.res.split(" ");let line="",ly=52;for(const w of words){if(x.measureText(line+w).width>W-60){say(line,ly);line="";ly+=32}line+=w+" "}say(line,ly);x.font="600 20px Fredoka, sans-serif";say("Tippe für den nächsten Wurf",H-20,"#cfe")}
  fRaf=requestAnimationFrame(draw)};fRaf=requestAnimationFrame(draw)}
QDEF.angeln={short:"Fische",txt:g=>"Fange "+g+" Fische am Angelsteg",goal:r=>2+(r()*3|0),ic:"🐟"};
// ================= Fallen-Garten =================
const BEDS=6,GMAX=5;
function bedCost(i,L){return Math.round(bagVal()*5*(1+i*.6)*Math.pow(L,1.7))}
function gRate(){let s=0;for(const l of (G.gd||[]))s+=l|0;return s*bagVal()*.25}// pro Stunde
function gStore(){if(!G.gt)return 0;return Math.min(gRate()*8,gRate()*(Date.now()-G.gt)/36e5)}
function trapGeo(){const g=new T.Group();const out=M(0x5fb03a,{roughness:.55}),inn=M(0xd8343a,{roughness:.5}),tooth=M(0xd8f08a);
 mesh(new T.CylinderGeometry(.04,.06,.9,6),M(0x4f8a3a),0,.45,0,g);
 for(let k=0;k<5;k++){const a=k/5*TAU;const l=mesh(new T.SphereGeometry(.22,8,5),out,Math.cos(a)*.22,.06,Math.sin(a)*.22,g);l.scale.set(1.3,.18,.6);l.rotation.y=-a}
 const head=new T.Group();head.position.y=.92;g.add(head);g.userData.jaws=[];
 for(const s of[-1,1]){const j=new T.Group();head.add(j);j.rotation.z=s*.6;const half=new T.Group();half.position.x=s*.02;j.add(half);
  const o=mesh(new T.SphereGeometry(.28,12,8,0,Math.PI,0,Math.PI),out,0,0,0,half);o.scale.set(.5,1,1.1);o.rotation.y=s>0?-Math.PI/2:Math.PI/2;
  const i2=mesh(new T.SphereGeometry(.26,12,8,0,Math.PI,0,Math.PI),inn,s*.004,0,0,half,false);i2.scale.set(.45,.96,1.06);i2.rotation.y=s>0?-Math.PI/2:Math.PI/2;
  for(let k=0;k<7;k++){const a=-1.2+k*.4;const tt=mesh(new T.ConeGeometry(.018,.14,4),tooth,s*.01,Math.sin(a+Math.PI/2)*.3*0+Math.cos(a)*.28,Math.sin(a)*.3,half,false);tt.rotation.x=a;tt.position.y=Math.cos(a)*.29;tt.position.z=Math.sin(a)*.3}
  g.userData.jaws.push(j)}
 g.userData.head=head;return g}
function buildGarten(q){const g=base(q),P=PL.garten;
 const soil=cv(128,128,(x,w,h)=>{x.fillStyle="#4a3220";x.fillRect(0,0,w,h);for(let i=0;i<500;i++){x.fillStyle=`rgba(${Math.random()<.5?"20,10,5":"120,90,60"},${Math.random()*.5})`;x.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*3,2)}});
 // Zaun rundherum (Tor zur Mitte offen)
 const W=4.2,D=3.4;const posts=[];for(let i=0;i<=8;i++){const x=-W+i*W/4;posts.push([x,-D],[x,D])}for(let i=1;i<6;i++){const z=-D+i*D/3;posts.push([-W,z],[W,z])}
 for(const[x,z]of posts){if(z===D&&Math.abs(x)<1.2)continue;mesh(new T.BoxGeometry(.12,.8,.12),mWood2,x,.4,z,g);mesh(new T.ConeGeometry(.1,.14,4),mWood2,x,.87,z,g).rotation.y=Math.PI/4}
 for(const h of[.3,.62]){mesh(new T.BoxGeometry(2*W,.07,.05),mDWood,0,h,-D,g);for(const sx of[-1,1]){mesh(new T.BoxGeometry(W-1.2,.07,.05),mDWood,sx*(W+1.2)/2,h,D,g);mesh(new T.BoxGeometry(.05,.07,2*D),mDWood,sx*W,h,0,g)}}
 // Torbogen mit Schild
 for(const sx of[-1.2,1.2])mesh(new T.BoxGeometry(.16,2.4,.16),mDWood,sx,1.2,D,g);mesh(new T.BoxGeometry(2.7,.14,.2),mDWood,0,2.4,D,g);
 const sg=textPlane(signTex(["Fallen-Garten"],{bg:"#e9c07a",fs:80,h:120}),2.1,.5);sg.position.set(0,2.1,D+.11);g.add(sg);
 // Beete
 P.beds=[];for(let i=0;i<BEDS;i++){const bx=-2.6+(i%3)*2.6,bz=-1.4+Math.floor(i/3)*2.4;const bg=new T.Group();bg.position.set(bx,0,bz);g.add(bg);
  for(const[sx,sz,w,d]of[[0,-.7,1.9,.1],[0,.7,1.9,.1],[-.9,0,.1,1.5],[.9,0,.1,1.5]])mesh(new T.BoxGeometry(w,.32,d),mWood,sx,.16,sz,bg);
  mesh(new T.BoxGeometry(1.7,.26,1.3),M(0xffffff,{map:soil,roughness:1}),0,.13,0,bg);
  const pl=new T.Group();pl.position.y=.26;bg.add(pl);pl.userData.dyn=1;P.beds.push({g:bg,pl,lv:-1,snap:Math.random()*5,ang:.6})}
 // Gießkanne, Schubkarre, Vogelscheuche-Frosch
 const can=new T.Group();can.position.set(3.4,0,2.6);g.add(can);mesh(new T.CylinderGeometry(.2,.22,.38,12),M(0x4a9ad8,{metalness:.5,roughness:.35}),0,.19,0,can);const sp=mesh(new T.CylinderGeometry(.03,.05,.45,6),M(0x4a9ad8,{metalness:.5,roughness:.35}),.28,.32,0,can);sp.rotation.z=-.9;mesh(new T.TorusGeometry(.14,.025,6,12,Math.PI),M(0x4a9ad8,{metalness:.5,roughness:.35}),0,.4,0,can).rotation.y=Math.PI/2;
 crate(g,-3.5,0,2.6,.6,.4);
 const sc=new T.Group();sc.position.set(0,0,-D-.2);g.add(sc);mesh(new T.BoxGeometry(.08,1.9,.08),mDWood,0,.95,0,sc);mesh(new T.BoxGeometry(1.2,.08,.08),mDWood,0,1.35,0,sc);mesh(new T.SphereGeometry(.3,12,10),M(0x6fbf4a),0,2.05,0,sc).scale.set(1.1,.85,1);for(const s of[-1,1]){mesh(new T.SphereGeometry(.11,10,8),M(0xffffff),s*.15,2.25,.12,sc);mesh(new T.SphereGeometry(.05,8,6),M(0x111111),s*.15,2.26,.21,sc)}
 mesh(new T.ConeGeometry(.45,.12,12),M(0xe8c878),0,2.3,0,sc);mesh(new T.CylinderGeometry(.22,.25,.25,12),M(0xe8c878),0,2.42,0,sc);mesh(new T.BoxGeometry(.7,.7,.25),M(0x8a5ad8,{roughness:.9}),0,1.15,0,sc);
 P.stash=glow(g,0,1.5,0,2.4,0xffd84a,0);
 P.anim.push((dt,t,near,dist)=>{const L=G.gd||[];for(let i=0;i<BEDS;i++){const b=P.beds[i],lv=L[i]|0;if(b.lv!==lv){b.lv=lv;while(b.pl.children.length)b.pl.remove(b.pl.children[0]);if(lv>0){const tp=trapGeo();tp.scale.setScalar(.55+lv*.14);tp.rotation.y=i*1.7;b.pl.add(tp);b.trap=tp}else b.trap=null}
   if(b.trap){b.snap-=dt;let target=.55+Math.sin(t*1.3+i)*.08;if(b.snap<0){target=0;if(b.snap<-.25){b.snap=3+Math.random()*6;if(dist<12&&A())A().tone(420,.05,"square",.03)}}b.ang+=(target-b.ang)*Math.min(1,dt*(target<.1?30:3));b.trap.userData.jaws.forEach((j,k)=>j.rotation.z=(k?1:-1)*b.ang);b.trap.userData.head.rotation.x=Math.sin(t*.9+i)*.12}}
  const st=gStore();P.stash.material.opacity=st>=bagVal()?.35+Math.sin(t*3)*.15:0});
 P.coll=[[q.x,q.z,2.6]];P.r=6.4}
const dG=dlg("dGarden","🪴 Fallen-Garten");
function drawGarden(){G.gd=G.gd||[0,0,0,0,0,0];if(!G.gt)G.gt=Date.now();const b=dG.querySelector(".bd");const st=Math.floor(gStore()),rate=gRate();
 let h=`<div class="sub">Venusfliegenfallen schnappen sich die Fliegen, die vom Berg herüberschwirren – auch wenn du nicht spielst (bis zu 8 Stunden). Jede Stufe fängt mehr.</div>
 <div class="gstore">Gefangen: ${fmt(st)} 🪙 <span style="opacity:.7;font-size:13px">· ${fmt(Math.round(rate))} 🪙 pro Stunde</span></div>
 <button class="buy ${st>=1?"":"dis"}" id="gTake" style="width:100%;padding:12px">🧺 Ernten</button><div class="beds">`;
 for(let i=0;i<BEDS;i++){const L=G.gd[i]|0,c=L<GMAX?bedCost(i,L+1):0;h+=`<div class="bed"><div class="i">${L?"🪴":"🌱"}</div><div class="lv">${L?"Stufe "+L:"leeres Beet"}</div>${L<GMAX?`<button class="buy ${G.coins>=c?"":"dis"}" data-b="${i}">${L?"⬆ ":"Pflanzen "}${fmt(c)} 🪙</button>`:'<div style="margin-top:8px">✅ Maximal</div>'}</div>`}
 b.innerHTML=h+"</div>";
 b.querySelector("#gTake").onclick=()=>{const s=Math.floor(gStore());if(s<1)return;G.coins+=s;G.gt=Date.now();if(A())A().coins(5);toast("🧺 Ernte: +"+fmt(s)+" 🪙");try{QXP.qAdd("garten",1)}catch(e){}save();hud();drawGarden()};
 b.querySelectorAll("[data-b]").forEach(x=>x.onclick=()=>{const i=+x.dataset.b,L=G.gd[i]|0;if(L>=GMAX)return;const c=bedCost(i,L+1);if(G.coins<c){toast("Nicht genug Münzen");return}
  const s=Math.floor(gStore());G.coins+=s;G.gt=Date.now();G.coins-=c;G.gd[i]=L+1;if(A())A().level();toast(L?"🪴 Falle auf Stufe "+(L+1)+"!":"🌱 Neue Fliegenfalle gepflanzt!");save();hud();drawGarden()});deco(b)}
QDEF.garten={short:"Garten",txt:()=>"Ernte im Fallen-Garten",goal:()=>1,ic:"🪴"};
// ================= Museum =================
function buildMuseum(q){const g=base(q),P=PL.museum;const marble=cv(256,256,(x,w,h)=>{x.fillStyle="#efe6d2";x.fillRect(0,0,w,h);for(let i=0;i<14;i++){x.strokeStyle=`rgba(150,130,110,${.1+Math.random()*.15})`;x.lineWidth=1+Math.random()*2;x.beginPath();let px=Math.random()*w,py=0;x.moveTo(px,py);while(py<h){px+=(Math.random()-.5)*30;py+=20;x.lineTo(px,py)}x.stroke()}});
 const mm=M(0xcfc6b4,{map:marble,roughness:.7});
 // Stufen und Boden
 for(let i=0;i<3;i++)mesh(new T.BoxGeometry(7.2-i*.4,.22,5.2-i*.4),mm,0,.11+i*.22,0,g);
 // Rückwand und Seiten
 mesh(new T.BoxGeometry(6,3.2,.3),mm,0,2.26,-2.1,g);for(const sx of[-1,1])mesh(new T.BoxGeometry(.3,3.2,4.2),mm,sx*2.85,2.26,-.15,g);
 // Säulen
 for(let i=0;i<4;i++){const x=-2.4+i*1.6;const c=new T.Group();c.position.set(x,.66,1.85);g.add(c);mesh(new T.CylinderGeometry(.26,.28,3.1,14),mm,0,1.55,0,c);mesh(new T.BoxGeometry(.7,.16,.7),mm,0,.08,0,c);mesh(new T.BoxGeometry(.7,.16,.7),mm,0,3.15,0,c);for(let k=0;k<7;k++){const a=k/7*TAU;mesh(new T.BoxGeometry(.04,2.9,.04),M(0xd8ccb0),Math.cos(a)*.26,1.55,Math.sin(a)*.26,c,false)}}
 // Gebälk und Giebel
 mesh(new T.BoxGeometry(6.6,.45,4.6),mm,0,4.15,-.1,g);const tri=new T.Shape();tri.moveTo(-3.4,0);tri.lineTo(3.4,0);tri.lineTo(0,1.3);tri.lineTo(-3.4,0);const tg=new T.ExtrudeGeometry(tri,{depth:4.4,bevelEnabled:false});tg.translate(0,0,-2.3);mesh(tg,mm,0,4.37,0,g);
 const sh=shingleTex("#5a7ab8","#2a3a68");const rmat=new T.MeshStandardMaterial({map:sh,side:T.DoubleSide,roughness:.8});for(const s of[-1,1]){const rg=new T.Group();rg.position.set(s*1.72,5.04,-.1);rg.rotation.z=-s*.365;g.add(rg);mesh(new T.PlaneGeometry(3.8,4.8),rmat,0,0,0,rg).rotation.x=-Math.PI/2}
 const sg=textPlane(signTex(["Quaxis Museum"],{bg:"#2a3a68",fs:84,h:120,c:"#ffd75a"}),3,.42);sg.position.set(0,4.15,2.23);g.add(sg);
 mesh(new T.SphereGeometry(.22,12,10),mGold,0,5.75,2.15,g);
 // Fahnen
 P.flags=[];for(const sx of[-3.3,3.3]){mesh(new T.CylinderGeometry(.04,.04,2.6,6),mIron,sx,5.4,-.1,g);const fgeo=new T.PlaneGeometry(.9,.5,8,2);fgeo.translate(.45,0,0);const f=mesh(fgeo,new T.MeshStandardMaterial({color:sx<0?0xe2463c:0x3f8f2e,side:T.DoubleSide,roughness:.8}),sx,6.4,-.1,g,false);f.userData.dyn=1;P.flags.push(f)}
 // Ausstellungsstücke auf Sockeln unter Glas
 P.ped=[];for(let i=0;i<3;i++){const x=-1.6+i*1.6;const pg=new T.Group();pg.position.set(x,.66,-.8);g.add(pg);mesh(new T.BoxGeometry(.7,1,.7),mm,0,.5,0,pg);mesh(new T.CylinderGeometry(.32,.32,.7,16,1,true),mGlass,0,1.38,0,pg,false);mesh(new T.SphereGeometry(.32,16,8,0,TAU,0,Math.PI/2),mGlass,0,1.73,0,pg,false);
  const item=new T.Group();item.position.y=1.25;pg.add(item);item.userData.dyn=1;P.ped.push(item)}
 // goldene Fliege
 {const it=P.ped[0];const gm=M(0xffc93c,{metalness:.9,roughness:.2,emissive:0x5a3a00});mesh(new T.SphereGeometry(.12,10,8),gm,0,.1,0,it).scale.set(1,.8,1.5);mesh(new T.SphereGeometry(.08,10,8),gm,0,.12,.15,it);for(const s of[-1,1]){const w=mesh(new T.PlaneGeometry(.25,.1),new T.MeshStandardMaterial({color:0xfff6c0,transparent:true,opacity:.7,side:T.DoubleSide}),s*.13,.2,0,it,false);w.rotation.set(-Math.PI/2,0,s*.4)}}
 // Pokal
 {const it=P.ped[1];const pts=[];for(let i=0;i<=10;i++){const t=i/10;pts.push(new T.Vector2(t<.3?.12-.06*t/.3:t<.45?.04:.04+Math.pow((t-.45)/.55,.7)*.16,t*.45))}mesh(new T.LatheGeometry(pts,16),mGold,0,-.05,0,it);for(const s of[-1,1])mesh(new T.TorusGeometry(.07,.015,6,10,Math.PI),mGold,s*.2,.28,0,it).rotation.z=s*-Math.PI/2}
 // Fisch
 {const it=P.ped[2];const fm=M(0xff9a3c,{metalness:.5,roughness:.3});const b=mesh(new T.SphereGeometry(.15,12,10),fm,0,.12,0,it);b.scale.set(.5,.8,1.4);const tl=mesh(new T.ConeGeometry(.12,.16,4),fm,0,.12,-.26,it);tl.rotation.x=-Math.PI/2;tl.scale.x=.3}
 // Lampen
 for(const sx of[-2.4,2.4])lantern(g,sx,3.55,1.55);
 P.anim.push((dt,t)=>{const has=[(G.gfc|0)>0,(typeof achN==="function"?achN():0)>=5,Object.keys(G.fish||{}).length>0];P.ped.forEach((it,i)=>{it.visible=has[i];it.rotation.y=t*.8+i});
  for(const f of P.flags){const pa=f.geometry.attributes.position;if(!f.userData.b)f.userData.b=pa.array.slice();const B=f.userData.b;for(let k=0;k<pa.count;k++){const x=B[k*3];pa.setZ(k,Math.sin(x*6-t*5)*.08*x)}pa.needsUpdate=true}});
 P.coll=[[q.x,q.z,3.3]];P.r=6.4}
const dM=dlg("dMuseum","🏛️ Quaxis Museum");let mTab=0;
function drawMuseum(){const b=dM.querySelector(".bd");const fish=G.fish||{};let h=`<div class="tabs"><button data-t="0" class="${mTab?"":"on"}">🐟 Sammlung</button><button data-t="1" class="${mTab?"on":""}">🏆 Trophäen</button></div>`;
 if(!mTab){const got=FISH.filter(f=>fish[f.id]).length;h+=`<div class="sub">Alles, was du aus dem Teich gezogen hast. Jeder neue Fund bringt eine Belohnung! ${got}/${FISH.length} entdeckt.</div><div class="coll">`;
  for(const f of FISH){const n=fish[f.id]|0;h+=`<div class="cit ${n?"":"no"}"><span class="i">${n?f.ic:"❔"}</span>${n?f.n:"???"}<b>${n?"×"+n:""}</b></div>`}
  h+=`</div><div class="sub" style="margin-top:12px">Goldene Fliegen gefangen: <b>${fmt(G.gfc|0)}</b> · Brunnen-Würfe: <b>${fmt(G.wn|0)}</b> · Berge geschafft: <b>${fmt(G.mdone|0)}</b></div>`}
 else{const n=typeof achN==="function"?achN():0;h+=`<div class="sub">Dein Titel: <b>${typeof titleNow==="function"?titleNow():""}</b> · ${n} Erfolge</div><button class="buy" id="mAch" style="width:100%;padding:12px">🏅 Alle Erfolge ansehen</button>
  <div class="sub" style="margin-top:12px">Ausstellung: 🌟 goldene Fliege (ab der ersten Goldfliege) · 🏆 Pokal (ab 5 Erfolgen) · 🐟 Fisch (ab dem ersten Fang)</div>`}
 b.innerHTML=h;b.querySelectorAll("[data-t]").forEach(x=>x.onclick=()=>{mTab=+x.dataset.t;drawMuseum()});const a=b.querySelector("#mAch");if(a)a.onclick=()=>{dM.classList.remove("on");openAch()};deco(b)}
// ================= anmelden =================
PINFO.steg={ic:"🎣",n:"Angelsteg",s:"Opa Molchs Angel-Spiel",go:()=>{openDlg("dFish");drawFish()},hot:()=>G.fd!==dayKey()};
PINFO.garten={ic:"🪴",n:"Fallen-Garten",s:"Fallen pflanzen & ernten",go:()=>{drawGarden();openDlg("dGarden")},hot:()=>(G.gd||[]).some(x=>x)&&gStore()>=bagVal()};
PINFO.museum={ic:"🏛️",n:"Quaxis Museum",s:"Sammlung & Trophäen",go:()=>{mTab=0;drawMuseum();openDlg("dMuseum")}};
Object.assign(QXP.BLD,{steg:buildSteg,garten:buildGarten,museum:buildMuseum});
for(const q of PLC){if(!["steg","garten","museum"].includes(q.id))continue;try{QXP.BLD[q.id](q);QXP.finish(q.id);for(const c of PL[q.id].coll||[])COLL.push(c)}catch(e){console.warn("Ort",q.id,e)}}
{const _bw=buildWorld;buildWorld=function(i){_bw(i);for(const id of["steg","garten","museum"])for(const c of (PL[id]&&PL[id].coll)||[])COLL.push(c)}}
window.QXP2={FISH,drawFish,drawGarden,drawMuseum,gStore};
})();
