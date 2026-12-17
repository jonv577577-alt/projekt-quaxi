/* Quaxi – Begleiter in 3D: der zuletzt geschlüpfte Begleiter flattert oder krabbelt hinter Quaxi her.
   Kleine, geteilte Geometrien und einfache Materialien – kostet praktisch keine Leistung. */
(function(){
if(typeof T==="undefined"||typeof frog==="undefined")return;
const MC={};const mat=(c,e)=>MC[c+"|"+(e||0)]||(MC[c+"|"+(e||0)]=new T.MeshStandardMaterial({color:c,roughness:.55,emissive:e?c:0,emissiveIntensity:e||0}));
const wingM=new T.MeshStandardMaterial({color:0xe8f6ff,transparent:true,opacity:.55,roughness:.2,side:T.DoubleSide,depthWrite:false});
const sph=new T.SphereGeometry(1,12,9),wingG=new T.CircleGeometry(1,10);
function ball(g,c,s,x,y,z,e){const m=new T.Mesh(sph,mat(c,e));m.scale.set(s[0],s[1],s[2]);m.position.set(x,y,z);g.add(m);return m}
function wing(g,x,y,z,sx,sz){const w=new T.Mesh(wingG,wingM);w.scale.set(sx,sz,1);w.rotation.x=-Math.PI/2;const p=new T.Group();p.position.set(x,y,z);w.position.x=Math.sign(x||1)*sx*.9;p.add(w);g.add(p);return p}
function eyes(g,y,z,sp,r){for(const s of[-1,1]){ball(g,0xffffff,[r,r,r],s*sp,y,z);ball(g,0x1a120c,[r*.55,r*.55,r*.55],s*sp,y,z+r*.6)}}
// Jedes Tier: Aufbau + Art der Bewegung
const TAU=Math.PI*2,cylG=new T.CylinderGeometry(1,1,1,6);
function stick(g,c,x,y,z,len,r,rx,rz){const p=new T.Group();p.position.set(x,y,z);p.rotation.set(rx||0,0,rz||0);const m=new T.Mesh(cylG,mat(c));m.scale.set(r,len,r);m.position.y=-len/2;p.add(m);g.add(p);return p}
function legs6(g,c,y,zs,sp,len){const L=[];zs.forEach((z,i)=>{for(const s of[-1,1]){const l=stick(g,c,s*sp,y,z,len,.012,0,s*1.1);l.userData.b=s*1.1;l.userData.ph=i*2.1+(s>0?Math.PI:0);L.push(l)}});return L}
function feelers(g,c,y,z,sp,len,tip){const A=[];for(const s of[-1,1]){const a=stick(g,c,s*sp,y,z,len,.008,-2.4,s*-.35);if(tip)ball(a,tip,[.025,.025,.025],0,-len,0);A.push(a)}return A}
function eyes2(g,y,z,sp,r){const E=[];for(const s of[-1,1]){const e=new T.Group();e.position.set(s*sp,y,z);g.add(e);ball(e,0xffffff,[r,r,r],0,0,0);ball(e,0x1a120c,[r*.6,r*.6,r*.6],0,0,r*.55);ball(e,0xffffff,[r*.18,r*.18,r*.18],r*.2,r*.25,r*.95,.6);E.push(e)}return E}
const BUILD={
 kaefer(g){const b=ball(g,0xe2463c,[.27,.17,.31],0,.2,0);const sh=ball(g,0xff7a6a,[.12,.05,.1],-.08,.33,.06);sh.material=mat(0xff8a7a,.15);
  ball(g,0x1a120c,[.012,.165,.3],0,.21,-.01);ball(g,0x2a1a0e,[.16,.12,.13],0,.19,.29);for(const[x,z]of[[-.12,.06],[.12,.06],[-.1,-.14],[.11,-.13],[-.04,.18],[.05,-.03]])ball(g,0x1a120c,[.055,.025,.055],x,.33,z);
  g.userData.E=eyes2(g,.24,.39,.065,.045);g.userData.A=feelers(g,0x1a120c,.27,.36,.04,.16,0x1a120c);g.userData.L=legs6(g,0x1a120c,.14,[.14,0,-.14],.17,.16);g.userData.w=[wing(g,-.05,.3,0,.22,.12),wing(g,.05,.3,0,.22,.12)];return"fly"},
 schnecke(g){const body=ball(g,0xf0c48a,[.12,.085,.4],0,.085,.02);ball(g,0xe8b070,[.15,.03,.42],0,.03,.02);
  const pts=[];for(let i=0;i<=60;i++){const k=i/60,a=k*TAU*2.4,r=.2*(1-k*.85);pts.push(new T.Vector3(0,Math.sin(a)*r,Math.cos(a)*r))}
  const shell=new T.Group();shell.position.set(0,.3,-.1);g.add(shell);const sm=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),80,.075,8,false),mat(0xe08a3a));sm.scale.set(1.6,1,1);shell.add(sm);ball(shell,0xc0662a,[.13,.2,.2],0,0,0);ball(shell,0xffc070,[.03,.03,.03],.1,.03,.0,.5);
  const A=[];for(const s of[-1,1]){const a=stick(g,0xf0c48a,s*.05,.12,.36,.18,.018,-2.6,s*-.25);const e=new T.Group();e.position.y=-.18;a.add(e);ball(e,0xffffff,[.04,.04,.04],0,0,0);ball(e,0x1a120c,[.025,.025,.025],0,.0,.025);A.push(a)}g.userData.A=A;g.userData.shell=shell;return"crawl"},
 grille(g){ball(g,0x5fae3a,[.12,.12,.34],0,.2,0);ball(g,0x4a9a30,[.13,.06,.3],0,.29,-.02);ball(g,0x3f8a2a,[.12,.11,.11],0,.24,.31);
  for(const s of[-1,1]){const th=stick(g,0x3f8a2a,s*.12,.24,-.02,.26,.035,.8,s*.25);const sh=stick(th,0x3f8a2a,0,-.26,0,.24,.018,-1.9,0);g.userData.H=(g.userData.H||[]).concat([th])}
  g.userData.L=legs6(g,0x2f7a1e,.16,[.22,.1],.11,.13);g.userData.E=eyes2(g,.29,.38,.065,.04);g.userData.A=feelers(g,0x2f6a1a,.3,.38,.03,.34);return"hop"},
 libelle(g){for(let i=0;i<7;i++)ball(g,i%2?0x2a6ec0:0x3a8ee0,[.045-i*.003,.045-i*.003,.07],0,.21,-.06-i*.085);ball(g,0x4fd8c4,[.1,.1,.15],0,.22,.14);ball(g,0x3fc8b4,[.08,.08,.08],0,.22,.02);
  g.userData.E=eyes2(g,.27,.29,.07,.06);g.userData.L=legs6(g,0x1a2a3a,.16,[.16,.08,.0],.06,.1);
  g.userData.w=[wing(g,-.03,.26,.12,.44,.1),wing(g,.03,.26,.12,.44,.1),wing(g,-.03,.26,.02,.38,.09),wing(g,.03,.26,.02,.38,.09)];return"fly"},
 gluehw(g){ball(g,0x6a5a3a,[.1,.09,.2],0,.2,.06);ball(g,0x2a1a0e,[.08,.07,.07],0,.2,.24);const lamp=ball(g,0xf4ff8a,[.14,.12,.17],0,.18,-.17,1.8);
  const halo=new T.Mesh(sph,new T.MeshBasicMaterial({color:0xf4ff8a,transparent:true,opacity:.25,blending:T.AdditiveBlending,depthWrite:false}));halo.scale.setScalar(.34);halo.position.set(0,.18,-.17);g.add(halo);
  g.userData.E=eyes2(g,.23,.29,.05,.035);g.userData.A=feelers(g,0x2a1a0e,.24,.28,.03,.14);g.userData.glow=[lamp,halo];g.userData.w=[wing(g,-.04,.28,0,.18,.08),wing(g,.04,.28,0,.18,.08)];return"fly"},
 goldk(g){const gm=new T.MeshStandardMaterial({color:0xf0b020,metalness:.85,roughness:.22,emissive:0x5a3a00,emissiveIntensity:.35});const b=new T.Mesh(sph,gm);b.scale.set(.28,.18,.34);b.position.y=.22;g.add(b);
  ball(g,0x1a120c,[.012,.175,.33],0,.23,-.01);const hd=new T.Mesh(sph,gm);hd.scale.set(.15,.12,.12);hd.position.set(0,.22,.33);g.add(hd);
  const horn=stick(g,0xd08a10,0,.27,.42,.2,.025,-2.2,0);ball(horn,0xffe58a,[.035,.035,.035],0,-.2,0,.6);
  g.userData.E=eyes2(g,.27,.44,.075,.045);g.userData.A=feelers(g,0x8a5a10,.3,.42,.05,.15,0xffd54a);g.userData.L=legs6(g,0x8a5a10,.16,[.16,0,-.16],.18,.17);
  const mo=[];for(let i=0;i<6;i++){const m=new T.Mesh(new T.OctahedronGeometry(.03,0),new T.MeshBasicMaterial({color:0xfff1a8,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));g.add(m);mo.push(m)}g.userData.mo=mo;
  g.userData.w=[wing(g,-.05,.36,0,.26,.13),wing(g,.05,.36,0,.26,.13)];return"fly"}};
function petAnim(g,t,mv){const u=g.userData;
 if(u.L)u.L.forEach(l=>{l.rotation.x=Math.sin(t*16+l.userData.ph)*.5*mv});
 if(u.A)u.A.forEach((a,i)=>{a.rotation.z=(i?-1:1)*-.35+Math.sin(t*3+i)*.12;a.rotation.x=-2.4+Math.sin(t*2.2+i*1.3)*.1});
 if(u.E){const bl=(t%3.7)<.12?.15:1;u.E.forEach(e=>e.scale.y=bl)}
 if(u.H)u.H.forEach(h=>h.rotation.x=.8+Math.max(0,Math.sin(t*4.4))*.5*mv);
 if(u.shell)u.shell.rotation.z=Math.sin(t*2.5)*.06;
 if(u.glow){const k=.6+.4*Math.sin(t*2.6);u.glow[0].material.emissiveIntensity=1+k;u.glow[1].material.opacity=.08+.12*k;u.glow[1].scale.setScalar(.2+.05*k)}
 if(u.mo)u.mo.forEach((m,i)=>{const k=(t*.5+i/6)%1,a=i*1.7+t*2;m.position.set(Math.cos(a)*.3*(1-k*.3),.1+k*.6,Math.sin(a)*.3-.1);m.material.opacity=Math.sin(k*Math.PI)*.9;m.rotation.y=t*4})}
let pet=null,cur="",snap={},t=0;
function choose(){const o=G.pets||{};let pick=G.petSel&&o[G.petSel]?G.petSel:"";for(const k in o){if((o[k]|0)>(snap[k]|0))pick=k}snap=Object.assign({},o);
 if(!pick){let best=-1;if(typeof PETS!=="undefined")for(const q of PETS)if(o[q[0]]&&q[3]>best){best=q[3];pick=q[0]}}
 if(pick&&pick!==G.petSel)G.petSel=pick;return pick}
function make(id){if(pet){scene.remove(pet.g)}pet=null;cur=id;if(!id||!BUILD[id])return;const g=new T.Group();const mode=BUILD[id](g);g.traverse(m=>{if(m.isMesh)m.castShadow=false});const s=1.25;g.scale.set(s,s,s);
 g.position.copy(frog.position).add(new T.Vector3(-1,0,-1));scene.add(g);pet={g,mode,v:new T.Vector3(),hop:0}}
snap=Object.assign({},G.pets||{});make(choose());
const tgt=new T.Vector3();let chk=0;
const _s=step;
step=function(dt){_s(dt);t+=dt;chk-=dt;if(chk<=0){chk=1;const id=choose();if(id!==cur)make(id)}
 if(!pet)return;const g=pet.g,fr=frog.position,ry=frog.rotation.y;
 // Platz schräg hinter Quaxi
 const side=.9+Math.sin(t*.7)*.5;tgt.set(fr.x-Math.sin(ry)*2.3+Math.cos(ry)*side,fr.y,fr.z-Math.cos(ry)*2.3-Math.sin(ry)*side);if(typeof act!=="undefined"&&act&&act.spot)tgt.set(act.spot.x,fr.y,act.spot.z);
 const d=tgt.distanceTo(g.position);if(d>14)g.position.copy(tgt);
 const k=Math.min(1,dt*(pet.mode==="crawl"?1.6:3.2));g.position.x+=(tgt.x-g.position.x)*k;g.position.z+=(tgt.z-g.position.z)*k;
 let gy=fr.y;try{if(typeof groundH==="function")gy=groundH(g.position.x,g.position.z)}catch(e){}
 if(pet.mode==="fly"){g.position.y+=((Math.max(gy,fr.y)+1.3+Math.sin(t*2.3)*.25)-g.position.y)*Math.min(1,dt*4);const w=g.userData.w||[];const f=Math.sin(t*(cur==="libelle"?55:40))*.9;w.forEach((p,i)=>p.rotation.z=(i%2?-1:1)*f)}
 else if(pet.mode==="hop"){pet.hop=(pet.hop+dt*2.2*(d>.4?1:.3))%1;g.position.y=Math.max(gy,fr.y-.5)+Math.sin(pet.hop*Math.PI)*.45*(d>.3?1:.3)}
 else{g.position.y+=(Math.max(gy,fr.y-.3)-g.position.y)*Math.min(1,dt*6);g.scale.z=1.25*(1+Math.sin(t*5)*.06)}
 try{petAnim(g,t,Math.min(1,d*2))}catch(e){}
 const dx=tgt.x-g.position.x,dz=tgt.z-g.position.z;if(dx*dx+dz*dz>.01){const a=Math.atan2(dx,dz);let da=a-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*6)}};
/* ---------- Begleiter-Talente: jeder Begleiter hilft sichtbar mit ----------
   dig: läuft/fliegt zum Berg und holt Fliegen (in den Sack, sonst direkt Münzen)
   coin/gold: bringt Münzen · xp: Leuchtfund mit Erfahrung
   Stärke wächst mit Sternen (Exemplaren) und Freundschaft. */
const PACT={kaefer:{ic:"🐞",n:"Buddeln",d:"buddelt alle 12 s Fliegen aus dem Berg",cd:12,dig:1.6,R:1},
 schnecke:{ic:"🐌",n:"Schleim-Schatz",d:"findet alle 16 s ein paar Münzen",cd:16,coin:3},
 grille:{ic:"🦗",n:"Zirp-Lockruf",d:"lockt alle 18 s einen Schwarm aus dem Berg",cd:18,dig:2.8,R:1.6},
 libelle:{ic:"🪽",n:"Flitz-Fang",d:"fliegt alle 14 s zum Berg und fängt Fliegen",cd:14,dig:2.6,R:1.2},
 gluehw:{ic:"✨",n:"Leuchtfund",d:"entdeckt alle 30 s Erfahrung und Münzen",cd:30,xp:.04,coin:4},
 goldk:{ic:"🪲",n:"Goldrausch",d:"bringt alle 25 s einen Haufen Gold",cd:25,coin:12}};
function pMult(k){const st=Math.max(1,Math.min(5,((G.pets||{})[k])|0));let fr=0;try{fr=Math.min(10,Math.floor(Math.sqrt((((G.pfr||{})[k])|0)/600)))}catch(e){}return(1+.25*(st-1))*(1+.03*fr)}
let actT=6,act=null;G.pst=G.pst||{};
function rateNow(){try{const {F}=toolNow();return F/digCd()}catch(e){return 1}}
function heapSpot(){const fp=frog.position,d0=Math.hypot(fp.x,fp.z);if(!G.hp||G.hp.done||d0>(typeof HR0==="number"?HR0:24)+14)return null;
 const ux=-fp.x/(d0||1),uz=-fp.z/(d0||1);for(let r=1.5;r<12;r+=.5){const x=fp.x+ux*r+(Math.random()-.5)*2,z=fp.z+uz*r+(Math.random()-.5)*2;if(heapAt(x,z)>.35)return{x,z}}return null}
function pFloat(txt,col){try{const v=pet.g.position.clone();v.y+=1.4;floatTxt(v,txt,col)}catch(e){}}
function pDone(k,A,spot){const m=pMult(k),r=rateNow();let msg="";
 if(A.dig&&spot){const want=Math.max(1,Math.round(r*A.dig*m));const fl=heapTake(spot.x,spot.z,A.R,want);if(fl>0){const cap=bagCap(),room=Math.max(0,cap-(G.bag|0)),inb=Math.min(room,fl),rest=fl-inb;G.bag=(G.bag|0)+inb;G.caught+=fl;let c=0;if(rest>0){c=Math.max(1,Math.round(rest*cpf()));G.coins+=c}
   msg="+"+fmt(fl)+" 🪰"+(c?" +"+fmt(c)+" 🪙":"");G.pst[k]=(G.pst[k]||0)+fl;try{flyCloud(spot.x,_gh0(spot.x,spot.z)+heapAt(spot.x,spot.z)+.3,spot.z,Math.min(10,3+fl),A.R*.6)}catch(e){}try{hpGeo();needleCheck()}catch(e){}}}
 else if(A.coin&&!A.xp){const c=Math.max(1,Math.round(r*cpf()*A.coin*m));G.coins+=c;msg="+"+fmt(c)+" 🪙";G.pst[k]=(G.pst[k]||0)+c;try{burst(pet.g.position.clone().setY(pet.g.position.y+.6),k==="goldk"?0xffd23a:0x9cf08a,k==="goldk"?26:12)}catch(e){}}
 else if(A.xp){const x=Math.max(1,Math.round(need(G.lvl)*A.xp*m)),c=Math.max(1,Math.round(r*cpf()*A.coin*m));addXp(x);G.coins+=c;msg="+"+fmt(x)+" XP +"+fmt(c)+" 🪙";try{burst(pet.g.position.clone().setY(pet.g.position.y+.8),0xd8ff5a,18)}catch(e){}}
 if(msg){pFloat(A.ic+" "+msg,"#fff2a0");try{beep(k==="grille"?2400:880,.07,"triangle",.05)}catch(e){}try{hud()}catch(e){}}}
function actStep(dt){if(!pet||!cur||!PACT[cur])return;if(typeof paused!=="undefined"&&paused)return;if(typeof started!=="undefined"&&(!started||started.no))return;
 const A=PACT[cur];if(!G.pIntro||!G.pIntro[cur]){G.pIntro=G.pIntro||{};G.pIntro[cur]=1;try{toast(A.ic+" Begleiter-Talent „"+A.n+"“: dein Begleiter "+A.d+"!")}catch(e){}}
 if(act){act.t-=dt;if(act.t<=0||(act.spot&&Math.hypot(pet.g.position.x-act.spot.x,pet.g.position.z-act.spot.z)<1.1)){pDone(cur,A,act.spot);act=null;actT=A.cd}return}
 actT-=dt;if(actT>0)return;if(A.dig){const sp=heapSpot();if(!sp){actT=2;return}act={spot:sp,t:3.5}}else{pDone(cur,A,null);actT=A.cd}}
const _s2=step;step=function(dt){_s2(dt);try{actStep(dt)}catch(e){actT=5;act=null}};
window.QXPET={make,choose,get pet(){return pet},PACT,pMult,get act(){return act}};
})();
