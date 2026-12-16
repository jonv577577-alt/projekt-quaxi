/* Quaxi – sichtbare Werkzeuge: Quaxi trägt sein bestes Werkzeug in der Hand
   und schwingt es bei jedem Bissen. Nur Optik; nutzt toolBest(), F (Froschteile), frog, R. */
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
const MC={};const mat=(c,o)=>{const k=c+"|"+(o||"");if(MC[k])return MC[k];const m=o==="glow"?new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.6,roughness:.3}):o==="metal"?new T.MeshStandardMaterial({color:c,metalness:.6,roughness:.3}):new T.MeshStandardMaterial({color:c,roughness:.6});return MC[k]=m};
const GC={};const geo=(k,f)=>GC[k]||(GC[k]=f());
const cyl=(r1,r2,h,s)=>geo("c"+r1+"_"+r2+"_"+h,()=>new T.CylinderGeometry(r1,r2,h,s||10));
function add(g,ge,m,x,y,z,rx,ry,rz){const o=new T.Mesh(ge,m);o.position.set(x||0,y||0,z||0);o.rotation.set(rx||0,ry||0,rz||0);o.castShadow=true;g.add(o);return o}
// baut das Werkzeug: Griff im Ursprung, Stiel entlang +Y
function build(id){const d=D[id];if(!d)return null;const[k,c1,c2,h]=d,g=new T.Group(),m1=mat(c1),m2=mat(c2),wood=mat(0x8a5a2a);
 switch(k){
  case"roll":{add(g,cyl(.055,.055,.62,12),m1,0,.24);for(const y of[.06,.3,.48])add(g,cyl(.058,.058,.025,12),m2,0,y);add(g,geo("rlx",()=>new T.BoxGeometry(.06,.08,.004)),mat(0x3a3a3a),0,.36,.058);break}
  case"swat":{add(g,cyl(.018,.022,.5),m2,0,.25);const p=add(g,geo("swp",()=>new T.BoxGeometry(.22,.24,.02)),m1,0,.6);for(let i=-2;i<=2;i++){add(g,geo("swl",()=>new T.BoxGeometry(.005,.22,.025)),mat(0xb03020),i*.04,.6)}break}
  case"spoon":{add(g,cyl(.022,.026,.46),m2,0,.23);const b=add(g,geo("spb",()=>new T.SphereGeometry(.1,16,12)),m1,0,.58);b.scale.set(1,1.4,.35);add(g,geo("spi",()=>new T.SphereGeometry(.08,14,10)),mat(0x7a4a1a),0,.6,.018).scale.set(1,1.35,.2);break}
  case"hammer":{const big=h==="big"||h==="planet",L=big?.62:.5;add(g,cyl(.024,.03,L),wood,0,L/2);
   if(h==="planet"){add(g,geo("pls",()=>new T.SphereGeometry(.15,18,12)),m1,0,L+.08);const r=add(g,geo("plr",()=>new T.TorusGeometry(.22,.025,8,28)),m2,0,L+.08,1.2);break}
   if(h==="crystal"){const cr=add(g,geo("crh",()=>new T.OctahedronGeometry(.16,0)),mat(c1,"glow"),0,L+.06,0,0,0,Math.PI/2);cr.scale.set(1.5,.8,.8);break}
   const hw=big?.36:.26,hr=big?.11:.075;add(g,geo("hh"+hw,()=>new T.CylinderGeometry(hr,hr,hw,16).rotateZ(Math.PI/2)),h==="magnet"?m1:m1,0,L+.03);
   for(const s of[-1,1])add(g,geo("hc"+hw,()=>new T.CylinderGeometry(hr*1.08,hr*1.08,.03,16).rotateZ(Math.PI/2)),h==="magnet"?mat(c2,"metal"):mat(c2),s*hw/2,L+.03);break}
  case"broom":{add(g,cyl(.02,.024,.7),wood,0,.35);add(g,geo("brb",()=>new T.ConeGeometry(.13,.28,12,1,false)),m1,0,.82,0,Math.PI);for(let i=0;i<10;i++){const a=i/10*TAU;add(g,geo("brs",()=>new T.CylinderGeometry(.006,.006,.12,4)),mat(0x8a6a2a),Math.cos(a)*.1,.98,Math.sin(a)*.1)}add(g,cyl(.04,.04,.04),mat(0xc83a2a),0,.69);break}
  case"pick":{add(g,cyl(.022,.028,.62),m2,0,.31);const hd=new T.Group();hd.position.y=.64;g.add(hd);const cv=geo("pkh",()=>{const q=new T.TorusGeometry(.26,.035,8,18,1.6);q.rotateZ(Math.PI/2-.8);return q});const t=add(hd,cv,mat(c1,"metal"),0,-.22);add(hd,geo("pkc",()=>new T.BoxGeometry(.08,.08,.08)),mat(c1,"metal"),0,0);break}
  case"net":{const L=h==="big"?.75:.6;add(g,cyl(.018,.022,L),m2,0,L/2);const r=h==="big"?.2:.15;add(g,geo("nr"+r,()=>new T.TorusGeometry(r,.016,6,24)),m2,0,L+r,0,Math.PI/2);const n=add(g,geo("nn"+r,()=>new T.ConeGeometry(r*.95,r*1.6,14,1,true)),new T.MeshStandardMaterial({color:c1,transparent:true,opacity:.55,side:T.DoubleSide,wireframe:true}),0,L+r,-r*.75,-Math.PI/2);break}
  case"cannon":{add(g,cyl(.03,.03,.24),mat(0x3a3a3a),0,.12);const b=add(g,geo("cnb",()=>new T.CylinderGeometry(.075,.1,.42,14)),m1,0,.38,.12,Math.PI/2.4);add(g,geo("cnr",()=>new T.TorusGeometry(.078,.02,8,16)),m2,0,.43,.32,Math.PI/2.4-Math.PI/2);add(g,geo("cnt",()=>new T.SphereGeometry(.09,12,8)),m2,0,.26,0);break}
  case"boom":{const b=add(g,geo("bmg",()=>{const q=new T.TorusGeometry(.2,.035,6,16,2.2);return q}),m1,.0,.28,0,0,0,-.2);b.scale.set(1,1,.5);add(g,geo("bms",()=>new T.SphereGeometry(.04,8,6)),m2,.2,.28);break}
  case"staff":{add(g,cyl(.02,.026,.78),m2,0,.39);add(g,cyl(.034,.034,.05),mat(0xffd75a,"metal"),0,.74);
   const top=.86;if(h==="orb"){add(g,geo("so",()=>new T.SphereGeometry(.1,18,12)),mat(c1,"glow"),0,top+.02)}
   else if(h==="star"){add(g,geo("sst",()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+Math.PI/2,r=i%2?.05:.12;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}return new T.ExtrudeGeometry(s,{depth:.04,bevelEnabled:false}).translate(0,0,-.02)}),mat(c1,"glow"),0,top+.03)}
   else if(h==="bolt"){add(g,geo("sbo",()=>{const s=new T.Shape();s.moveTo(.02,.14);s.lineTo(-.06,0);s.lineTo(0,0);s.lineTo(-.03,-.13);s.lineTo(.07,.02);s.lineTo(.01,.02);s.lineTo(.05,.14);return new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false}).translate(0,0,-.015)}),mat(c1,"glow"),0,top+.03)}
   else if(h==="bell"){const b=add(g,geo("sbl",()=>new T.CylinderGeometry(.04,.1,.12,14,1,true)),new T.MeshStandardMaterial({color:c1,metalness:.6,roughness:.3,side:T.DoubleSide}),0,top);add(g,geo("sbk",()=>new T.SphereGeometry(.025,8,6)),m2,0,top-.07)}
   else if(h==="swirl"||h==="coil"){add(g,geo("ssw",()=>{const pts=[];for(let i=0;i<40;i++){const a=i/40*TAU*2.5,r=.03+i/40*.08;pts.push(new T.Vector3(Math.cos(a)*r,i/40*.18,Math.sin(a)*r))}return new T.TubeGeometry(new T.CatmullRomCurve3(pts),60,.012,6)}),mat(c1,h==="coil"?"metal":"glow"),0,top-.06)}
   else if(h==="sun"){add(g,geo("ssu",()=>new T.SphereGeometry(.075,14,10)),mat(c1,"glow"),0,top+.02);for(let i=0;i<8;i++){const a=i/8*TAU;add(g,geo("ssr",()=>new T.ConeGeometry(.022,.07,6)),mat(c2,"glow"),Math.cos(a)*.11,top+.02+Math.sin(a)*.11,0,0,0,a-Math.PI/2)}}
   else if(h==="rainbow"){const cs=[0xff5a5a,0xffb43a,0xffe14a,0x5ad84a,0x3ab0e8,0x9a5ad8];cs.forEach((c,i)=>add(g,geo("srb"+i,()=>new T.TorusGeometry(.13-i*.014,.008,6,20,Math.PI)),mat(c,"glow"),0,top-.04))}
   else if(h==="crown"){const cr=add(g,geo("scr",()=>new T.CylinderGeometry(.09,.08,.07,10,1,true)),new T.MeshStandardMaterial({color:c1,metalness:.7,roughness:.25,side:T.DoubleSide}),0,top);for(let i=0;i<5;i++){const a=i/5*TAU;add(g,geo("scp",()=>new T.ConeGeometry(.02,.06,6)),mat(c1,"metal"),Math.cos(a)*.085,top+.06,Math.sin(a)*.085)}add(g,geo("scg",()=>new T.OctahedronGeometry(.03,0)),mat(c2,"glow"),0,top+.01,.09)}
   break}
 }
 return g}
// am rechten Arm befestigen
const hand=F.hands[1]||F.hands[0],arm=F.arms[1]||F.arms[0];const holder=new T.Group();hand.add(holder);const HB=2.64;holder.rotation.set(HB,0,0);holder.position.set(0,-.02,.02);holder.scale.setScalar(2);
let curId=null,cur=null;function sync(){let id=null;try{const t=toolBest();id=t?t.id:null}catch(e){}if(id===curId)return;curId=id;if(cur){holder.remove(cur);cur=null}if(id){cur=build(id);if(cur)holder.add(cur)}}
// Schwung bei jedem Bissen
let swT=-9;const tnow=()=>performance.now()/1000;
if(typeof window.digOnce==="function"){const _d=window.digOnce;window.digOnce=function(auto){const r=_d.apply(this,arguments);if(!auto&&r>0)swT=tnow();return r}}
let forceK=null;function pose(){sync();if(!cur)return;const k=forceK!=null?forceK:(tnow()-swT)/.34;
 const base=arm.rotation.x;// Wert aus der Lauf-Animation des Hauptspiels
 if(k>=0&&k<1){const e=q=>q*q*(3-2*q);// ausholen, zuschlagen, zurück
  const a=k<.3?-2.1-.6*e(k/.3):k<.5?-2.7+2.4*e((k-.3)/.2):-.3-1.8*e((k-.5)/.5);arm.rotation.x=a;arm.rotation.z=-.12;holder.rotation.x=HB+(k<.3?.35*e(k/.3):k<.5?.35-.75*e((k-.3)/.2):-.4+.4*e((k-.5)/.5))}
 else{arm.rotation.x=-2.1+base*.25+Math.sin(tnow()*2)*.04;arm.rotation.z=-.1;holder.rotation.x=HB}}
if(typeof R!=="undefined"&&R.render){const _r=R.render.bind(R);R.render=function(s,c){try{pose()}catch(e){}return _r(s,c)}}
window.QXT={build,D,swing:()=>{swT=tnow()},force:k=>{forceK=k},holder,arm};
})();
