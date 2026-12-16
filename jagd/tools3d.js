/* Quaxi – sichtbare Werkzeuge: Quaxi trägt sein bestes Werkzeug in der Hand.
   Jede Werkzeug-Art hat eine eigene Bewegung und eigene Effekte (Staubwelle, Funken, Mündungsblitz,
   Bumerang-Flug, Zauberkreis, Blitz …). Nur Optik; nutzt toolBest(), F (Froschteile), frog, scene, R. */
(function(){
if(typeof THREE==="undefined"||typeof F==="undefined"||!F.hands)return;const T=THREE,TAU=Math.PI*2;
// Werkzeug-Id -> [Form, Hauptfarbe, Zweitfarbe, Kopf-Art]
const D={k1:["roll",0xe8e2cf,0x6a6a6a],k2:["swat",0xff5a4a,0x3a7ad8],k3:["spoon",0xc8945a,0x8a5a2a],k4:["hammer",0xd83a3a,0x6a4a2a],k5:["broom",0xc8a04a,0x7a5228],
 k6:["pick",0x9aa4b0,0x7a5228],k7:["net",0xf4f4f4,0x3a8ad8],k8:["cannon",0xff9a2a,0x3a3a3a],k9:["hammer",0xb07a42,0x7a5228],k10:["cannon",0x3ab0e8,0x2a6a3a],
 k11:["hammer",0x7a8088,0x5a3a20,"big"],k12:["boom",0xffb43a,0xd84a2a],k13:["staff",0xb8c0c8,0x6a6a7a,"coil"],k14:["cannon",0x9ad8ff,0xffffff],k15:["staff",0xffd75a,0x8a5a2a,"bell"],
 k16:["staff",0xb8d8ff,0x5a6a8a,"swirl"],k17:["cannon",0xff6ad8,0xffe14a],k18:["hammer",0x4fae38,0x2a5a1a,"big"],k19:["staff",0xffe14a,0x4a4a6a,"bolt"],k20:["hammer",0xd83a3a,0xc0c8d0,"magnet"],
 k21:["net",0xffe9a8,0x8a5a2a,"big"],k22:["cannon",0xffffff,0x6aa8d8],k23:["staff",0xffd75a,0x7a4ad8,"star"],k24:["hammer",0x8a5a2a,0x3a2a1a,"big"],k25:["staff",0xd8f0ff,0x5a8ab0,"swirl"],
 k26:["cannon",0xd83a6a,0xffd75a],k27:["staff",0xfff27a,0x3a3a8a,"bolt"],k28:["hammer",0xff5a1a,0x3a2a2a,"big"],k29:["staff",0x8ae8ff,0x2a4a8a,"orb"],k30:["hammer",0xa8e8ff,0x6a4ad0,"crystal"],
 k31:["staff",0xffcf4a,0x8a5a2a,"bell"],k32:["staff",0x3ab0e8,0xe8f8ff,"swirl"],k33:["hammer",0xff7a3a,0x4a2a5a,"big"],k34:["staff",0xff8ae0,0xffffff,"rainbow"],k35:["hammer",0xe8ecff,0x4a4a8a,"big"],
 k36:["staff",0xffd23a,0xff8a2a,"sun"],k37:["staff",0x8affc8,0x5a3ab0,"orb"],k38:["staff",0xff5a3a,0x3a8a3a,"orb"],k39:["hammer",0xc0c8d0,0x3a3a4a,"big"],k40:["staff",0xc8d0e0,0x4a4a6a,"bolt"],
 k41:["staff",0xfff0a8,0x8a6ad8,"star"],k42:["staff",0xc89aff,0x4a2a8a,"orb"],k43:["staff",0x8ad8ff,0x2a3a6a,"star"],k44:["staff",0x2a1a3a,0xb47bff,"orb"],k45:["hammer",0xffd75a,0xff5ad8,"big"],
 k46:["staff",0xffe9a8,0x8a5a2a,"orb"],k47:["hammer",0xd8a05a,0x3a4a8a,"planet"],k48:["staff",0xffffff,0xffd75a,"sun"],k49:["hammer",0x5ad84a,0xffd75a,"big"],k50:["staff",0xffd75a,0xd83a3a,"crown"]};
// ---------- Materialien & Formen ----------
const MC={};const mat=(c,o)=>{const k=c+"|"+(o||"");if(MC[k])return MC[k];let m;
 if(o==="glow")m=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.7,roughness:.25,metalness:.1});
 else if(o==="metal")m=new T.MeshStandardMaterial({color:c,metalness:.75,roughness:.22});
 else if(o==="wood")m=new T.MeshStandardMaterial({color:c,roughness:.75,metalness:0});
 else m=new T.MeshStandardMaterial({color:c,roughness:.42,metalness:.08});return MC[k]=m};
const GC={};const geo=(k,f)=>GC[k]||(GC[k]=f());
const cyl=(r1,r2,h,s)=>geo("c"+r1+"_"+r2+"_"+h+"_"+(s||18),()=>new T.CylinderGeometry(r1,r2,h,s||18));
function add(g,ge,m,x,y,z,rx,ry,rz){const o=new T.Mesh(ge,m);o.position.set(x||0,y||0,z||0);o.rotation.set(rx||0,ry||0,rz||0);o.castShadow=true;g.add(o);return o}
// gedrechselter Griff mit Knauf, Wicklung und Metallring
function handle(g,L,cWood,cWrap){add(g,geo("hd"+L,()=>{const p=[[0,0],[.034,0],[.04,.012],[.036,.03],[.026,.05],[.027,L*.45],[.024,L*.8],[.022,L-.02],[.03,L-.01],[.03,L]].map(v=>new T.Vector2(v[0],v[1]));return new T.LatheGeometry(p,16)}),mat(cWood,"wood"));
 for(let i=0;i<5;i++)add(g,geo("wr",()=>new T.TorusGeometry(.029,.008,6,16)),mat(cWrap||0x5a3a22),0,.07+i*.028,0,Math.PI/2,0,(i%2?.12:-.12));
 add(g,geo("fe",()=>new T.CylinderGeometry(.033,.033,.03,16)),mat(0xd8c890,"metal"),0,L-.015)}
function rShape(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
let netTex=null;function netT(){if(netTex)return netTex;const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d");x.strokeStyle="#fff";x.lineWidth=3;for(let i=0;i<=64;i+=10.6){x.beginPath();x.moveTo(i,0);x.lineTo(i,64);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(64,i);x.stroke()}netTex=new T.CanvasTexture(c);netTex.wrapS=netTex.wrapT=T.RepeatWrapping;netTex.repeat.set(4,3);return netTex}
// baut das Werkzeug: Griff im Ursprung, Stiel entlang +Y; userData.tip = Spitze, st = Bewegungsstil
function build(id){const d=D[id];if(!d)return null;const[k,c1,c2,h]=d,g=new T.Group(),m1=mat(c1),m2=mat(c2);let tip=.6,st="smash";
 switch(k){
  case"roll":{add(g,geo("rlb",()=>{const p=[[0,0],[.05,0],[.06,.02],[.058,.6],[.05,.62],[0,.62]].map(v=>new T.Vector2(v[0],v[1]));return new T.LatheGeometry(p,20)}),m1,0,-.06);
   for(const y of[.04,.26,.46])add(g,cyl(.062,.062,.022,20),m2,0,y);add(g,geo("rlx",()=>new T.PlaneGeometry(.07,.1)),mat(0x3a3a3a),0,.34,.061);tip=.56;break}
  case"swat":{handle(g,.46,c2,0x2a4a8a);const s=rShape(.24,.27,.05);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){if((i+j)%2)continue;const hh=new T.Path();hh.absarc(i*.04,j*.045,.012,0,TAU,true);s.holes.push(hh)}
   add(g,geo("swp",()=>new T.ExtrudeGeometry(s,{depth:.014,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:2}).translate(0,0,-.007)),m1,0,.62);add(g,cyl(.028,.018,.06),m1,0,.47);tip=.75;st="flick";break}
  case"spoon":{handle(g,.44,c2,0x6a4020);add(g,cyl(.02,.03,.08),m1,0,.48);const b=add(g,geo("spb",()=>new T.SphereGeometry(.1,24,16,0,TAU,0,Math.PI*.62)),new T.MeshStandardMaterial({color:c1,roughness:.35,side:T.DoubleSide}),0,.6,.0,-Math.PI/2);b.scale.set(1,.45,1.35);tip=.72;st="scoop";break}
  case"hammer":{const big=h==="big"||h==="planet",L=big?.6:.48;handle(g,L,0x8a5a2a,0x4a2a14);
   if(h==="planet"){add(g,geo("pls",()=>new T.SphereGeometry(.15,28,20)),m1,0,L+.1);add(g,geo("plr",()=>new T.TorusGeometry(.22,.022,10,40)),mat(c2,"metal"),0,L+.1,0,1.2,.3);add(g,geo("plm",()=>new T.SphereGeometry(.035,12,8)),mat(0xe8e8f0,"glow"),.24,L+.16);tip=L+.12;break}
   if(h==="crystal"){const cr=add(g,geo("crh",()=>new T.OctahedronGeometry(.16,1)),new T.MeshStandardMaterial({color:c1,emissive:c1,emissiveIntensity:.5,roughness:.1,metalness:.2,flatShading:true}),0,L+.07,0,0,0,Math.PI/2);cr.scale.set(1.5,.8,.8);
    for(const s of[-1,1])add(g,geo("crs",()=>new T.ConeGeometry(.04,.12,6)),mat(c2,"glow"),s*.12,L+.15,0,0,0,-s*.5);tip=L+.07;break}
   const hw=big?.36:.27,hr=big?.105:.075;add(g,geo("hh"+hw,()=>{const p=[[0,-hw/2],[hr*.86,-hw/2],[hr,-hw/2+.018],[hr*.94,-hw*.2],[hr*.9,0],[hr*.94,hw*.2],[hr,hw/2-.018],[hr*.86,hw/2],[0,hw/2]].map(v=>new T.Vector2(v[0],v[1]));return new T.LatheGeometry(p,26).rotateZ(Math.PI/2)}),h==="magnet"?m1:m1,0,L+.04);
   for(const s of[-1,1]){add(g,geo("hc"+hw,()=>new T.TorusGeometry(hr*.98,.014,8,26).rotateY(Math.PI/2)),mat(c2,"metal"),s*(hw/2-.02),L+.04);if(h==="magnet")add(g,geo("hmg"+hw,()=>new T.CylinderGeometry(hr*.7,hr*.7,.012,20).rotateZ(Math.PI/2)),mat(0xffffff,"glow"),s*(hw/2+.002),L+.04)}
   add(g,cyl(.034,.04,.07),mat(c2,"metal"),0,L-.02);tip=L+.04;break}
  case"broom":{handle(g,.68,0x9a6a3a,0x6a2a1a);add(g,geo("brb",()=>{const p=[[0,0],[.05,0],[.09,.06],[.13,.2],[.145,.3],[0,.3]].map(v=>new T.Vector2(v[0],v[1]));return new T.LatheGeometry(p,20)}),m1,0,.69);
   for(const y of[.73,.78])add(g,geo("brt",()=>new T.TorusGeometry(.075,.012,6,20)),mat(0xc83a2a),0,y,0,Math.PI/2);for(let i=0;i<16;i++){const a=i/16*TAU;add(g,geo("brs",()=>new T.CylinderGeometry(.006,.004,.1,4)),mat(0x8a6a2a),Math.cos(a)*.13,1.02,Math.sin(a)*.13,Math.sin(a)*.3,0,-Math.cos(a)*.3)}tip=1;st="sweep";break}
  case"pick":{handle(g,.6,c2,0x3a2a1a);const hd=new T.Group();hd.position.y=.64;g.add(hd);add(hd,geo("pkh",()=>{const q=new T.TorusGeometry(.26,.03,10,30,1.6);q.rotateZ(Math.PI/2-.8);return q}),mat(c1,"metal"),0,-.22);
   for(const s of[-1,1])add(hd,geo("pkt",()=>new T.ConeGeometry(.03,.09,10)),mat(c1,"metal"),s*.255,-.03,0,0,0,-s*1.35);add(hd,geo("pkc",()=>new T.CylinderGeometry(.05,.05,.1,14).rotateX(Math.PI/2)),mat(c1,"metal"),0,0);tip=.64;break}
  case"net":{const L=h==="big"?.72:.58,r=h==="big"?.2:.15;handle(g,L,c2,0x2a3a6a);add(g,geo("nr"+r,()=>new T.TorusGeometry(r,.014,8,36)),mat(0xd8d8e0,"metal"),0,L+r,0,Math.PI/2);
   add(g,geo("nb"+r,()=>new T.SphereGeometry(r*.97,22,14,0,TAU,0,Math.PI*.55)),new T.MeshStandardMaterial({color:c1,map:netT(),alphaMap:netT(),transparent:true,alphaTest:.3,side:T.DoubleSide,roughness:.8}),0,L+r,-.0,Math.PI/2).scale.set(1,1.6,1);tip=L+r;st="net";break}
  case"cannon":{add(g,cyl(.03,.034,.22),mat(0x3a3a3a),0,.11);add(g,geo("cng",()=>new T.TorusGeometry(.05,.012,6,14,Math.PI)),mat(0x3a3a3a,"metal"),0,.12,.05,0,Math.PI/2);
   const bg=geo("cnb",()=>{const p=[[0,0],[.08,0],[.085,.03],[.07,.06],[.075,.34],[.095,.38],[.095,.42],[.06,.42],[.06,.05],[0,.05]].map(v=>new T.Vector2(v[0],v[1]));return new T.LatheGeometry(p,24)});
   const br=new T.Group();br.position.set(0,.28,-.04);br.rotation.x=Math.PI/2.3;g.add(br);add(br,bg,m1);for(const y of[.1,.22])add(br,geo("cnr",()=>new T.TorusGeometry(.077,.014,8,24)),mat(c2,"metal"),0,y,0,Math.PI/2);
   add(br,geo("cnm",()=>new T.CircleGeometry(.06,20)),mat(0x111111),0,.415,0,-Math.PI/2);add(g,geo("cnt",()=>new T.SphereGeometry(.085,18,12)),m2,0,.26,-.08);g.userData.muz=new T.Vector3(0,.28+Math.cos(Math.PI/2.3)*.0,-.04);g.userData.br=br;tip=.42;st="shoot";break}
  case"boom":{const s=new T.Shape();s.moveTo(-.02,0);s.quadraticCurveTo(.12,.02,.26,.2);s.quadraticCurveTo(.28,.26,.22,.25);s.quadraticCurveTo(.1,.1,0,.08);s.quadraticCurveTo(-.1,.1,-.22,.25);s.quadraticCurveTo(-.28,.26,-.26,.2);s.quadraticCurveTo(-.12,.02,-.02,0);
   const b=add(g,geo("bmg",()=>new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:3}).translate(0,0,-.015)),m1,0,.12);for(const sx of[-1,1])add(g,geo("bmd",()=>new T.SphereGeometry(.022,10,8)),m2,sx*.2,.32);
   add(g,geo("bmc",()=>new T.SphereGeometry(.03,10,8)),m2,0,.17);tip=.3;st="throw";break}
  case"staff":{add(g,geo("stf",()=>{const p=[[0,0],[.026,0],[.03,.02],[.022,.06],[.02,.4],[.024,.7],[.03,.74],[.03,.76],[0,.76]].map(v=>new T.Vector2(v[0],v[1]));return new T.LatheGeometry(p,14)}),mat(c2));
   add(g,geo("stw",()=>{const pts=[];for(let i=0;i<60;i++){const a=i/60*TAU*5;pts.push(new T.Vector3(Math.cos(a)*.026,.12+i/60*.5,Math.sin(a)*.026))}return new T.TubeGeometry(new T.CatmullRomCurve3(pts),90,.006,5)}),mat(0xffd75a,"metal"));
   add(g,cyl(.036,.03,.05),mat(0xffd75a,"metal"),0,.75);for(const s of[-1,1])add(g,geo("stp",()=>new T.ConeGeometry(.014,.07,6)),mat(0xffd75a,"metal"),s*.03,.8,0,0,0,-s*.5);
   const top=.86;tip=top;st="cast";
   if(h==="orb"){add(g,geo("so",()=>new T.SphereGeometry(.1,24,18)),mat(c1,"glow"),0,top+.02);add(g,geo("soh",()=>new T.SphereGeometry(.135,20,14)),new T.MeshBasicMaterial({color:c1,transparent:true,opacity:.22,depthWrite:false,blending:T.AdditiveBlending}),0,top+.02)}
   else if(h==="star"){add(g,geo("sst",()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+Math.PI/2,r=i%2?.05:.12;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}return new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelThickness:.012,bevelSize:.01,bevelSegments:2}).translate(0,0,-.015)}),mat(c1,"glow"),0,top+.03)}
   else if(h==="bolt"){add(g,geo("sbo",()=>{const s=new T.Shape();s.moveTo(.02,.14);s.lineTo(-.06,0);s.lineTo(0,0);s.lineTo(-.03,-.13);s.lineTo(.07,.02);s.lineTo(.01,.02);s.lineTo(.05,.14);return new T.ExtrudeGeometry(s,{depth:.025,bevelEnabled:true,bevelThickness:.008,bevelSize:.006,bevelSegments:1}).translate(0,0,-.012)}),mat(c1,"glow"),0,top+.03)}
   else if(h==="bell"){add(g,geo("sbl",()=>{const p=[[.02,.07],[.04,.06],[.05,.02],[.07,-.03],[.1,-.06],[.105,-.07]].map(v=>new T.Vector2(v[0],v[1]));return new T.LatheGeometry(p,24)}),new T.MeshStandardMaterial({color:c1,metalness:.7,roughness:.25,side:T.DoubleSide}),0,top);add(g,geo("sbk",()=>new T.SphereGeometry(.025,10,8)),m2,0,top-.07)}
   else if(h==="swirl"||h==="coil"){add(g,geo("ssw",()=>{const pts=[];for(let i=0;i<50;i++){const a=i/50*TAU*2.5,r=.03+i/50*.08;pts.push(new T.Vector3(Math.cos(a)*r,i/50*.18,Math.sin(a)*r))}return new T.TubeGeometry(new T.CatmullRomCurve3(pts),80,.012,8)}),mat(c1,h==="coil"?"metal":"glow"),0,top-.06)}
   else if(h==="sun"){add(g,geo("ssu",()=>new T.SphereGeometry(.075,20,14)),mat(c1,"glow"),0,top+.02);for(let i=0;i<10;i++){const a=i/10*TAU;add(g,geo("ssr",()=>new T.ConeGeometry(.02,.07,8)),mat(c2,"glow"),Math.cos(a)*.11,top+.02+Math.sin(a)*.11,0,0,0,a-Math.PI/2)}}
   else if(h==="rainbow"){const cs=[0xff5a5a,0xffb43a,0xffe14a,0x5ad84a,0x3ab0e8,0x9a5ad8];cs.forEach((c,i)=>add(g,geo("srb"+i,()=>new T.TorusGeometry(.13-i*.014,.008,8,28,Math.PI)),mat(c,"glow"),0,top-.04))}
   else if(h==="crown"){add(g,geo("scr",()=>new T.CylinderGeometry(.09,.08,.07,20,1,true)),new T.MeshStandardMaterial({color:c1,metalness:.7,roughness:.25,side:T.DoubleSide}),0,top);for(let i=0;i<5;i++){const a=i/5*TAU;add(g,geo("scp",()=>new T.ConeGeometry(.02,.06,8)),mat(c1,"metal"),Math.cos(a)*.085,top+.06,Math.sin(a)*.085);add(g,geo("scb",()=>new T.SphereGeometry(.012,8,6)),mat(0xffffff,"glow"),Math.cos(a)*.085,top+.095,Math.sin(a)*.085)}add(g,geo("scg",()=>new T.OctahedronGeometry(.03,0)),mat(c2,"glow"),0,top+.01,.09)}
   break}
 }
 g.userData.tip=tip;g.userData.st=st;g.userData.h=h||"";g.userData.c1=c1;g.userData.c2=c2;return g}
// ---------- am rechten Arm befestigen ----------
const hand=F.hands[1]||F.hands[0],arm=F.arms[1]||F.arms[0];const holder=new T.Group();hand.add(holder);const HB=2.64;holder.rotation.set(HB,0,0);holder.position.set(0,-.02,.02);holder.scale.setScalar(2.7);
let curId=null,cur=null;function sync(){let id=null;try{const t=toolBest();id=t?t.id:null}catch(e){}if(id===curId)return;curId=id;if(cur){holder.remove(cur);cur=null}if(id){cur=build(id);if(cur)holder.add(cur)}}
// ---------- Partikel (weiches Leuchten und Staub) ----------
const SC=typeof scene!=="undefined"?scene:null;
function mkPts(n,add){const g=new T.BufferGeometry(),P=new Float32Array(n*3),C=new Float32Array(n*3),Z=new Float32Array(n),A=new Float32Array(n);
 g.setAttribute("position",new T.BufferAttribute(P,3));g.setAttribute("color",new T.BufferAttribute(C,3));g.setAttribute("size",new T.BufferAttribute(Z,1));g.setAttribute("alpha",new T.BufferAttribute(A,1));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,vertexColors:true,
  vertexShader:"attribute float size;attribute float alpha;varying vec3 vC;varying float vA;void main(){vC=color;vA=alpha;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=size*(640.0/-mv.z);gl_Position=projectionMatrix*mv;}",
  fragmentShader:add?"varying vec3 vC;varying float vA;void main(){vec2 d=gl_PointCoord-0.5;float r=length(d);if(r>0.5)discard;float a=pow(1.0-r*2.0,1.6);gl_FragColor=vec4(vC*(0.7+a*0.9),a*vA);}":"varying vec3 vC;varying float vA;void main(){vec2 d=gl_PointCoord-0.5;float r=length(d);if(r>0.5)discard;float a=smoothstep(0.5,0.15,r);gl_FragColor=vec4(vC,a*vA);}"});
 const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=5;if(SC)SC.add(o);return{o,g,P,C,Z,A,n,L:[]}}
const GLW=SC?mkPts(360,true):null,DST=SC?mkPts(220,false):null;
const col=new T.Color();
function emit(sys,x,y,z,vx,vy,vz,life,size,c,o){if(!sys||sys.L.length>=sys.n)return;col.set(c);sys.L.push({x,y,z,vx,vy,vz,t:0,life,size,r:col.r,g:col.g,b:col.b,gr:o&&o.gr!=null?o.gr:0,dr:o&&o.dr!=null?o.dr:1.6,grow:o&&o.grow||0})}
function stepPts(sys,dt){if(!sys)return;const L=sys.L;let j=0;for(let i=0;i<L.length;i++){const p=L[i];p.t+=dt;if(p.t>=p.life)continue;const f=Math.exp(-p.dr*dt);p.vx*=f;p.vz*=f;p.vy=p.vy*f-p.gr*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;L[j++]=p}L.length=j;
 for(let i=0;i<sys.n;i++){if(i<j){const p=L[i],k=p.t/p.life;sys.P[i*3]=p.x;sys.P[i*3+1]=p.y;sys.P[i*3+2]=p.z;sys.C[i*3]=p.r;sys.C[i*3+1]=p.g;sys.C[i*3+2]=p.b;sys.Z[i]=p.size*(1+p.grow*k);sys.A[i]=k<.12?k/.12:1-(k-.12)/.88}else{sys.A[i]=0;sys.Z[i]=0}}
 const g=sys.g;g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=g.attributes.size.needsUpdate=g.attributes.alpha.needsUpdate=true;g.setDrawRange(0,Math.max(1,j))}
// Ringe (Schockwellen am Boden) und Lichtblitz
const RG=[];if(SC){const rg=new T.RingGeometry(.82,1,56);for(let i=0;i<8;i++){const m=new T.Mesh(rg,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.visible=false;m.renderOrder=4;SC.add(m);RG.push({m,t:9,life:1,r0:.2,r1:2})}}
function ring(x,y,z,c,r0,r1,life,delay,vert){const r=RG.find(q=>q.t>=q.life)||RG[0];if(!r)return;r.t=-(delay||0);r.life=life||.5;r.r0=r0;r.r1=r1;r.m.position.set(x,y+.04,z);r.m.material.color.set(c);r.m.rotation.set(vert?0:-Math.PI/2,vert?(frog.rotation.y):0,0);r.m.visible=false}
function stepRings(dt){for(const r of RG){if(r.t>=r.life){r.m.visible=false;continue}r.t+=dt;if(r.t<0)continue;const k=Math.min(1,r.t/r.life),e=1-Math.pow(1-k,3),s=r.r0+(r.r1-r.r0)*e;r.m.visible=true;r.m.scale.set(s,s,s);r.m.material.opacity=(1-k)*.85}}
const FL=SC?new T.PointLight(0xffffff,0,7,2):null;if(FL){FL.castShadow=false;SC.add(FL)}let flT=0,flI=0;
function flash(x,y,z,c,i){if(!FL)return;FL.position.set(x,y+.6,z);FL.color.set(c);flI=i||2.2;flT=0}
// ---------- Effekte je Werkzeug ----------
const v3=new T.Vector3();const fw=()=>[Math.sin(frog.rotation.y),Math.cos(frog.rotation.y)];
function hitPt(d){const[fx,fz]=fw(),x=frog.position.x+fx*(d||1.05),z=frog.position.z+fz*(d||1.05);let y=frog.position.y;try{y=groundH(x,z)}catch(e){}return{x,y,z}}
function tipW(){if(!cur)return hitPt(.6);cur.updateMatrixWorld(true);v3.set(0,cur.userData.tip||.6,0);cur.localToWorld(v3);return{x:v3.x,y:v3.y,z:v3.z}}
const hex=c=>"#"+c.toString(16).padStart(6,"0");
const R1=()=>Math.random(),RS=()=>Math.random()-.5;
function dust(p,n,sp,c){for(let i=0;i<n;i++){const a=R1()*TAU,s=sp*(.4+R1()*.8);emit(DST,p.x+Math.cos(a)*.1,p.y+.05,p.z+Math.sin(a)*.1,Math.cos(a)*s,.6+R1()*1.2,Math.sin(a)*s,.5+R1()*.4,.16+R1()*.14,c||"#c8b48c",{gr:2.2,dr:2.4,grow:1.2})}}
function sparks(p,n,sp,cs,up){for(let i=0;i<n;i++){const a=R1()*TAU,s=sp*(.5+R1()*.8);emit(GLW,p.x,p.y+.1,p.z,Math.cos(a)*s,(up||1.5)*(.5+R1()),Math.sin(a)*s,.35+R1()*.35,.07+R1()*.07,cs[i%cs.length],{gr:5,dr:1.5})}}
function effect(kind,p){const c1=cur?hex(cur.userData.c1):"#ffffff",c2=cur?hex(cur.userData.c2):"#ffd75a",h=cur?cur.userData.h:"";
 if(kind==="smash"){const big=h==="big"||h==="planet";dust(p,big?22:14,big?2.6:1.9);sparks(p,big?10:6,2,["#ffffff","#ffe9a8"]);ring(p.x,p.y,p.z,"#fff2c8",.2,big?2.4:1.7,.5);flash(p.x,p.y,p.z,"#ffe9c8",big?1.6:1);
  if(big)for(let i=0;i<6;i++){const a=R1()*TAU;emit(DST,p.x,p.y+.1,p.z,Math.cos(a)*1.8,2.4+R1()*1.5,Math.sin(a)*1.8,.8,.12,"#8a6a4a",{gr:9,dr:.5})}
  if(h==="magnet"){for(let i=0;i<26;i++){const a=i/26*TAU,r=1.6;emit(GLW,p.x+Math.cos(a)*r,p.y+.3+R1()*.4,p.z+Math.sin(a)*r,-Math.cos(a)*4,0,-Math.sin(a)*4,.38,.09,i%2?"#ff5a5a":"#9ad8ff",{dr:.2})}}
  if(h==="crystal"){for(let i=0;i<16;i++){const a=R1()*TAU;emit(GLW,p.x,p.y+.15,p.z,Math.cos(a)*2,2.5+R1()*2,Math.sin(a)*2,.7,.1,i%2?c1:"#ffffff",{gr:8,dr:.6})}ring(p.x,p.y,p.z,c1,.2,1.5,.5,.05)}
  if(h==="planet"){for(let i=0;i<30;i++){const a=i/30*TAU;emit(GLW,p.x+Math.cos(a)*.3,p.y+.4,p.z+Math.sin(a)*.3,Math.cos(a)*2.2-Math.sin(a)*1.2,0,Math.sin(a)*2.2+Math.cos(a)*1.2,.6,.08,i%3?c1:"#ffffff",{dr:1.2})}ring(p.x,p.y+.3,p.z,c2,.3,1.6,.6)}}
 else if(kind==="flick"){sparks(p,10,2.6,["#ffffff","#fff2a8",c1],2);ring(p.x,p.y+.3,p.z,"#ffffff",.1,.7,.25,0,true);for(let i=0;i<3;i++)emit(DST,p.x+RS()*.3,p.y+.4,p.z+RS()*.3,RS()*2,2,RS()*2,.6,.06,"#2a2a2a",{gr:6})}
 else if(kind==="scoop"){for(let i=0;i<16;i++){const a=R1()*TAU;emit(DST,p.x,p.y+.1,p.z,Math.cos(a)*1.2,2.5+R1()*2,Math.sin(a)*1.2,.8,.12+R1()*.06,i%3?"#8a6a4a":"#c8a070",{gr:8,dr:.4})}sparks(p,5,1.2,["#ffe9a8"])}
 else if(kind==="net"){const[fx,fz]=fw();for(let i=0;i<24;i++){const a=-1.2+i/24*2.4,ca=Math.cos(a),sa=Math.sin(a),dx=fx*ca-fz*sa,dz=fz*ca+fx*sa;emit(GLW,frog.position.x+dx*1,p.y+.5+Math.sin(i*.6)*.1,frog.position.z+dz*1,-dz*1.5,.4,dx*1.5,.45,.07,i%2?"#ffffff":c1,{dr:2})}sparks(p,6,1.4,["#fff6c8","#bfe8ff"])}
 else if(kind==="sweep"){dust(p,10,1.4,"#d8c8a0");for(let i=0;i<4;i++)emit(GLW,p.x+RS()*.6,p.y+.2,p.z+RS()*.6,RS(),1,RS(),.5,.06,"#fff2c8")}
 else if(kind==="shoot"){const t=tipW(),[fx,fz]=fw();for(let i=0;i<8;i++)emit(GLW,t.x,t.y,t.z,fx*(3+R1()*2)+RS(),RS()+.5,fz*(3+R1()*2)+RS(),.18,.2+R1()*.12,i%2?"#ffffff":c1,{dr:6});
  for(let i=0;i<6;i++)emit(DST,t.x,t.y,t.z,fx*1.2+RS(),.6+R1()*.4,fz*1.2+RS(),.9,.14,"#b8b0a8",{dr:1.5,grow:2});flash(t.x,t.y-.4,t.z,c1,2.4);
  for(let i=0;i<14;i++){const s=7+R1()*2;emit(GLW,t.x,t.y,t.z,fx*s+RS()*.5,1.2+RS(),fz*s+RS()*.5,.22+R1()*.1,.09,i%3?c1:c2,{gr:3,dr:.5})}const q=hitPt(1.9);setTimeout(()=>{sparks(q,10,2.2,[c1,"#ffffff",c2]);ring(q.x,q.y,q.z,c1,.1,1,.35)},170)}
 else if(kind==="throw"){sparks(p,10,2,[c1,"#ffffff",c2]);ring(p.x,p.y+.2,p.z,c1,.1,.9,.3)}
 else if(kind==="cast"){ring(p.x,p.y,p.z,c1,.3,1.7,.7);ring(p.x,p.y,p.z,"#ffffff",.1,1.2,.5,.08);flash(p.x,p.y,p.z,c1,2);
  for(let i=0;i<18;i++){const a=R1()*TAU,r=.2+R1()*.9;emit(GLW,p.x+Math.cos(a)*r,p.y+.05,p.z+Math.sin(a)*r,0,1.4+R1()*1.6,0,.8+R1()*.4,.07+R1()*.05,i%3?c1:"#ffffff",{dr:.6})}
  if(h==="bolt"){let x=p.x,z=p.z;const top=p.y+6;for(let i=0;i<34;i++){const y=top-i/34*6;x+=RS()*.35;z+=RS()*.35;emit(GLW,x,y,z,0,0,0,.22,.16,i%4?"#fff6a8":"#ffffff",{dr:0})}flash(p.x,p.y+2,p.z,"#fff6c8",4);ring(p.x,p.y,p.z,"#fff6a8",.1,2.2,.35)}
  else if(h==="sun"){for(let i=0;i<16;i++){const a=i/16*TAU;emit(GLW,p.x,p.y+.4,p.z,Math.cos(a)*4,0,Math.sin(a)*4,.35,.14,i%2?"#ffd23a":"#fff6c8",{dr:2})}flash(p.x,p.y+1,p.z,"#ffd23a",3.5)}
  else if(h==="swirl"||h==="coil"){for(let i=0;i<30;i++){const a=i/30*TAU*2,r=.3+i/30*.7;emit(GLW,p.x+Math.cos(a)*r,p.y+.1+i*.05,p.z+Math.sin(a)*r,-Math.sin(a)*2.4,1,Math.cos(a)*2.4,.6,.08,h==="coil"?(i%2?"#bfe8ff":"#ffffff"):c1,{dr:1})}}
  else if(h==="star"){for(let i=0;i<14;i++){const a=R1()*TAU;emit(GLW,p.x,p.y+.3,p.z,Math.cos(a)*1.6,3+R1()*2,Math.sin(a)*1.6,.9,.13,i%2?"#ffe14a":c1,{gr:5,dr:.8})}}
  else if(h==="rainbow"){const cs=["#ff5a5a","#ffb43a","#ffe14a","#5ad84a","#3ab0e8","#9a5ad8"];for(let i=0;i<36;i++){const a=i/36*Math.PI;emit(GLW,p.x+Math.cos(a)*1.2,p.y+Math.sin(a)*1.2,p.z,0,.3,0,.7,.1,cs[i%6],{dr:1})}}
  else if(h==="bell"){for(let k=0;k<3;k++)ring(p.x,p.y+.1,p.z,c1,.2,1.6+k*.4,.55,k*.14)}
  else if(h==="crown"){for(let i=0;i<20;i++){const a=R1()*TAU;emit(GLW,p.x,p.y+.3,p.z,Math.cos(a)*1.4,2.6+R1()*2,Math.sin(a)*1.4,1,.1,i%3?"#ffd75a":"#ffffff",{gr:6,dr:.6})}}
  else if(h==="orb"){ring(p.x,p.y+.5,p.z,c1,.1,1,.4,0,true);for(let i=0;i<16;i++){const a=R1()*TAU,b=R1()*Math.PI;emit(GLW,p.x,p.y+.5,p.z,Math.cos(a)*Math.sin(b)*2.5,Math.cos(b)*2.5,Math.sin(a)*Math.sin(b)*2.5,.45,.1,i%2?c1:"#ffffff",{dr:2})}}}}
// ---------- Bewegungen ----------
let swT=-9,dur=.42,fired=0,fired2=0,boomG=null;const tnow=()=>performance.now()/1000;
const STY={smash:{d:.42,hit:.48},flick:{d:.3,hit:.4},scoop:{d:.4,hit:.5},net:{d:.46,hit:.55},sweep:{d:.5,hit:.3,hit2:.72},shoot:{d:.34,hit:.14},throw:{d:.72,hit:.5},cast:{d:.52,hit:.56}};
function startSwing(){swT=tnow();fired=fired2=0;const st=cur?cur.userData.st:"smash";let cd=.5;try{cd=digCd()}catch(e){}dur=Math.min(STY[st].d,Math.max(.22,cd*.98));
 if(st==="throw"&&cur&&SC){if(boomG){SC.remove(boomG);boomG=null}boomG=build(curId);boomG.scale.setScalar(2.2);SC.add(boomG);const t=tipW();boomG.position.set(t.x,t.y,t.z)}}
if(typeof window.digOnce==="function"){const _d=window.digOnce;window.digOnce=function(auto){const r=_d.apply(this,arguments);if(!auto&&r>0)startSwing();return r}}
const e3=q=>q*q*(3-2*q),eIn=q=>q*q*q,lerp=(a,b,k)=>a+(b-a)*k;
let forceK=null,last=tnow(),idleT=0;
function pose(){const now=tnow(),dt=Math.min(.05,now-last);last=now;stepPts(GLW,dt);stepPts(DST,dt);stepRings(dt);if(FL){flT+=dt;FL.intensity=flI*Math.max(0,1-flT/.22)}
 sync();if(!cur)return;const st=cur.userData.st,S=STY[st];const k=forceK!=null?forceK:(now-swT)/dur;const base=arm.rotation.x;cur.visible=true;
 if(k>=0&&k<1){let ax=-2.1,az=-.12,hx=HB,hy=0,hz=0;
  if(st==="smash"){if(k<.35){ax=-2.1-.95*e3(k/.35);hx=HB+.4*e3(k/.35)}else if(k<.48){const q=eIn((k-.35)/.13);ax=-3.05+2.85*q;hx=HB+.4-.85*q}else{const q=e3((k-.48)/.52);ax=-.2-1.9*q;hx=HB-.45+.45*q}}
  else if(st==="flick"){ax=-1.4;if(k<.25){az=-.12+1.0*e3(k/.25);hy=.4*e3(k/.25)}else if(k<.42){const q=eIn((k-.25)/.17);az=.88-1.7*q;hy=.4-1.1*q}else{const q=e3((k-.42)/.58);az=-.82+.7*q;hy=-.7+.7*q;ax=-1.4-.7*q}}
  else if(st==="scoop"){if(k<.3){ax=-2.1+1.6*e3(k/.3);hx=HB-.5*e3(k/.3)}else if(k<.55){const q=e3((k-.3)/.25);ax=-.5-.5*q;hx=HB-.5+.9*q}else{const q=e3((k-.55)/.45);ax=-1-1.1*q;hx=HB+.4-.4*q}}
  else if(st==="net"){ax=-1.3;if(k<.22){az=-.12-.9*e3(k/.22);hy=-.5*e3(k/.22)}else if(k<.62){const q=e3((k-.22)/.4);az=-1.02+2*q;hy=-.5+1.2*q;ax=-1.3+.4*Math.sin(q*Math.PI)}else{const q=e3((k-.62)/.38);az=.98-1.1*q;hy=.7-.7*q;ax=-1.3-.8*q}}
  else if(st==="sweep"){ax=-.9+.15*Math.sin(k*TAU*2);az=-.12+.75*Math.sin(k*TAU*2);hz=.4*Math.sin(k*TAU*2);if(k>.85){const q=e3((k-.85)/.15);ax=lerp(ax,-2.1,q);az=lerp(az,-.12,q);hz*=1-q}}
  else if(st==="shoot"){if(k<.1){ax=-2.1+.7*e3(k/.1)}else if(k<.3){const q=(k-.1)/.2;ax=-1.4-.35*Math.sin(q*Math.PI);hx=HB+.35*Math.sin(q*Math.PI)}else{const q=e3((k-.3)/.7);ax=-1.4-.7*q}}
  else if(st==="throw"){if(k<.14){ax=-2.1-.8*e3(k/.14);az=-.12+.6*e3(k/.14)}else if(k<.24){const q=eIn((k-.14)/.1);ax=-2.9+1.9*q;az=.48-1.1*q}else{const q=e3(Math.min(1,(k-.24)/.3));ax=-1-1.1*q;az=-.62+.5*q}cur.visible=k>=.94}
  else if(st==="cast"){if(k<.38){ax=-2.1-.95*e3(k/.38);hx=HB-.2*e3(k/.38)}else if(k<.58){const q=eIn((k-.38)/.2);ax=-3.05+1.85*q;hx=HB-.2+.5*q}else{const q=e3((k-.58)/.42);ax=-1.2-.9*q;hx=HB+.3-.3*q}
   if(k<.56&&Math.random()<.7){const t=tipW();emit(GLW,t.x+RS()*.1,t.y+RS()*.1,t.z+RS()*.1,RS()*.4,.5,RS()*.4,.35,.08,hex(cur.userData.c1),{dr:2})}}
  arm.rotation.x=ax;arm.rotation.z=az;holder.rotation.set(hx,hy,hz);
  if(!fired&&k>=S.hit){fired=1;effect(st,st==="throw"?hitPt(2.6):hitPt(st==="sweep"||st==="scoop"?.9:1.05))}
  if(S.hit2&&!fired2&&k>=S.hit2){fired2=1;effect(st,hitPt(.9))}}
 else{arm.rotation.x=-2.1+base*.25+Math.sin(now*2)*.04;arm.rotation.z=-.1;holder.rotation.set(HB,0,0);
  if(boomG){SC.remove(boomG);boomG=null}
  // ruhige Aura bei leuchtenden Köpfen
  idleT+=dt;if(st==="cast"&&idleT>.12){idleT=0;const t=tipW();emit(GLW,t.x+RS()*.15,t.y+RS()*.1,t.z+RS()*.15,0,.35,0,.7,.05,hex(cur.userData.c1),{dr:1})}}
 // Bumerang im Flug
 if(boomG&&k>=0&&k<1){const t=tipW(),[fx,fz]=fw(),q=Math.max(0,(k-.2)/.75),a=q*TAU,out=Math.sin(Math.min(1,q)*Math.PI)*2.8,side=Math.sin(a)*.9;
  const px=frog.position.x+fx*out-fz*side,pz=frog.position.z+fz*out+fx*side;boomG.position.set(lerp(t.x,px,Math.min(1,q*4)),t.y+.2*Math.sin(q*Math.PI),lerp(t.z,pz,Math.min(1,q*4)));boomG.rotation.set(Math.PI/2,0,now*22);
  if(Math.random()<.8)emit(GLW,boomG.position.x,boomG.position.y,boomG.position.z,0,.2,0,.3,.07,hex(cur.userData.c1),{dr:1})}}
if(typeof R!=="undefined"&&R.render){const _r=R.render.bind(R);R.render=function(s,c){try{pose()}catch(e){}return _r(s,c)}}
// ---------- Relikt-Fund: Lichtsäule ----------
if(typeof window.toast==="function"){const _t=window.toast;window.toast=function(m){try{if(typeof m==="string"&&m.indexOf("RELIKT gefunden")>=0){const p=hitPt(0),myth=/Mythisch|Ereignis/.test(m),c=myth?"#ff8ae0":/Legend/.test(m)?"#ffc93c":/Episch/.test(m)?"#c07aff":"#8ad8ff";
  for(let i=0;i<70;i++){const a=R1()*TAU,r=R1()*.5;emit(GLW,p.x+Math.cos(a)*r,p.y+R1()*.4,p.z+Math.sin(a)*r,Math.cos(a)*.3,3+R1()*4,Math.sin(a)*.3,1.2+R1()*.6,.1+R1()*.1,i%3?c:"#ffffff",{dr:.3})}
  for(let k=0;k<3;k++)ring(p.x,p.y,p.z,c,.3,2.4+k*.6,.8,k*.18);flash(p.x,p.y+1,p.z,c,4);if(window.QXSPARK){QXSPARK.bloom(c+"88");QXSPARK.burst([c,"#ffffff","#ffd75a"],myth?90:50)}}}catch(e){}return _t.apply(this,arguments)}}
window.QXT={build,D,swing:startSwing,force:k=>{forceK=k},holder,arm,effect,get cur(){return cur},get np(){return GLW?GLW.L.length:-1},get sw(){return [swT,dur,tnow()]}};
})();
