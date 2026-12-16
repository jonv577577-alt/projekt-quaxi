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
const BUILD={
 kaefer(g){ball(g,0xe2463c,[.26,.16,.3],0,.18,0);ball(g,0x2a1a0e,[.14,.12,.12],0,.18,.28);for(const[x,z]of[[-.11,.05],[.11,.05],[-.09,-.14],[.1,-.13],[0,.18]])ball(g,0x1a120c,[.05,.02,.05],x,.33,z);eyes(g,.22,.37,.06,.04);g.userData.w=[wing(g,-.05,.3,0,.22,.12),wing(g,.05,.3,0,.22,.12)];return"fly"},
 schnecke(g){ball(g,0xf0c48a,[.12,.09,.38],0,.09,0);const sh=ball(g,0xe08a3a,[.22,.22,.18],0,.3,-.08);ball(g,0xf0a85a,[.12,.12,.1],0,.32,-.02);for(const s of[-1,1]){const st=ball(g,0xf0c48a,[.025,.12,.025],s*.06,.24,.3);ball(g,0x2a1a0e,[.04,.04,.04],s*.06,.36,.3)}return"crawl"},
 grille(g){ball(g,0x5fae3a,[.12,.12,.34],0,.18,0);ball(g,0x3f8a2a,[.11,.1,.1],0,.22,.3);for(const s of[-1,1]){const l=ball(g,0x3f8a2a,[.04,.2,.04],s*.13,.18,-.08);l.rotation.x=.9}eyes(g,.27,.36,.06,.035);return"hop"},
 libelle(g){ball(g,0x3a8ee0,[.06,.06,.5],0,.2,-.2);ball(g,0x4fd8c4,[.12,.11,.14],0,.22,.18);eyes(g,.27,.28,.07,.05);g.userData.w=[wing(g,-.03,.24,.12,.42,.1),wing(g,.03,.24,.12,.42,.1),wing(g,-.03,.24,.0,.36,.09),wing(g,.03,.24,.0,.36,.09)];return"fly"},
 gluehw(g){ball(g,0x6a5a3a,[.1,.09,.2],0,.18,.04);ball(g,0xf4ff8a,[.14,.12,.16],0,.17,-.18,1.6);eyes(g,.22,.2,.05,.03);g.userData.w=[wing(g,-.04,.26,0,.18,.08),wing(g,.04,.26,0,.18,.08)];return"fly"},
 goldk(g){ball(g,0xe8a820,[.28,.18,.34],0,.2,0,.08);ball(g,0xf09a1e,[.15,.12,.12],0,.2,.32,.2);for(const s of[-1,1]){const h=ball(g,0xf09a1e,[.03,.03,.16],s*.06,.3,.46);h.rotation.x=-.6}eyes(g,.24,.42,.07,.04);g.userData.w=[wing(g,-.05,.34,0,.26,.13),wing(g,.05,.34,0,.26,.13)];return"fly"}};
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
 const side=.9+Math.sin(t*.7)*.5;tgt.set(fr.x-Math.sin(ry)*2.3+Math.cos(ry)*side,fr.y,fr.z-Math.cos(ry)*2.3-Math.sin(ry)*side);
 const d=tgt.distanceTo(g.position);if(d>14)g.position.copy(tgt);
 const k=Math.min(1,dt*(pet.mode==="crawl"?1.6:3.2));g.position.x+=(tgt.x-g.position.x)*k;g.position.z+=(tgt.z-g.position.z)*k;
 let gy=fr.y;try{if(typeof groundH==="function")gy=groundH(g.position.x,g.position.z)}catch(e){}
 if(pet.mode==="fly"){g.position.y+=((Math.max(gy,fr.y)+1.3+Math.sin(t*2.3)*.25)-g.position.y)*Math.min(1,dt*4);const w=g.userData.w||[];const f=Math.sin(t*(cur==="libelle"?55:40))*.9;w.forEach((p,i)=>p.rotation.z=(i%2?-1:1)*f)}
 else if(pet.mode==="hop"){pet.hop=(pet.hop+dt*2.2*(d>.4?1:.3))%1;g.position.y=Math.max(gy,fr.y-.5)+Math.sin(pet.hop*Math.PI)*.45*(d>.3?1:.3)}
 else{g.position.y+=(Math.max(gy,fr.y-.3)-g.position.y)*Math.min(1,dt*6);g.scale.z=1.25*(1+Math.sin(t*5)*.06)}
 const dx=tgt.x-g.position.x,dz=tgt.z-g.position.z;if(dx*dx+dz*dz>.01){const a=Math.atan2(dx,dz);let da=a-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*6)}};
window.QXPET={make,choose,get pet(){return pet}};
})();
