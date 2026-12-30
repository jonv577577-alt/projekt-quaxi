// Restlicht: Feinschliff für Waffen und Visiere. Metall mit Gebrauchsspuren, Aufsätze mit echten Kanten und Schrauben,
// Leuchtvisier mit Scheibe, dessen Punkt auf dem Ziel liegt und nicht auf der Waffe.
'use strict';
{const DU='#3a3937',MI='#55534e',HE='#77756f',
 // Vorhandene einfache Teile (Kiste, Rohr) in fein gebaute übersetzen
 ein=x=>b=>{const m=c=>/fff6|ff2a|0505/.test(c)?3:1;AUFM[x]((a,q,c,d,e,f,h,r=.002)=>b.umr([[c,q],[f,q],[f,e],[c,e]],Math.min(a,d),Math.max(a,d),m(h),h,Math.min(r,.003)),(a,q,r0,r1,c,n=18)=>b.rohr(a,q,r0,r1,m(c),c,Math.max(n,18)))},
 rohrGlas=({umr,rohr,ring,niete},y,r,z0,z1,gz,o)=>{/* Zielfernrohr: Rohr, zwei Schellen, Drehknöpfe mit Rillen, Linsen */
  rohr([0,y,z1],[0,y,z0],r,r,o.m||1,o.f,26);rohr([0,y,z0],[0,y,z0-o.a*.45],r,o.v,o.m||1,o.f,28);rohr([0,y,z0-o.a*.45],[0,y,z0-o.a],o.v,o.v,o.m||1,o.f,28,.88);ring(z0-o.a*.98,y,o.v*1.035,.005,1,DU,28);rohr([0,y,z1],[0,y,z1+.022],r,o.h,o.m||1,o.f,26);rohr([0,y,z1+.022],[0,y,z1+o.b],o.h,o.h,3,'#222324',28,.86);for(let i=0;i<5;i++)ring(z1+.027+i*.0045,y,o.h*1.03,.002,3,'#141515',28);
  for(const z of gz){ring(z+.007,y,r*1.17,.014,1,MI,26);umr([[z-.008,-.026],[z+.008,-.026],[z+.0065,y-r*.8],[z-.0065,y-r*.8]],-.0125,.0125,1,MI,.0018);for(const s of[-1,1]){umr([[z-.0065,y-.004],[z+.0065,y-.004],[z+.0065,y+.004],[z-.0065,y+.004]],s>0?r*1.02:-r*1.36,s>0?r*1.36:-r*1.02,1,MI,.001);niete(s*(r*1.36+.0012),y,z,.0026,2,HE);niete(s*.0137,-.018,z,.0034,2,HE)}}
  for(const[q,l]of[[0,1],[1,1]]){const L=(a,b,w,m,c)=>rohr(q?[a,y,o.k]:[0,y+a,o.k],q?[b,y,o.k]:[0,y+b,o.k],w,w,m,c,20);L(r*.9,r+.006,.0125,1,MI);L(r+.006,r+.019,.0108,1,DU);for(let i=0;i<3;i++)L(r+.008+i*.0035,r+.0095+i*.0035,.0113,2,'#55554f');L(r+.019,r+.0205,.0085,2,HE)}
  for(const[z,w,c]of[[z0-o.a+.012,o.v*.88,'#152a33'],[z1+o.b-.008,o.h*.86,'#1a2430']])rohr([0,y,z+.0012],[0,y,z-.0012],w,w,2,c,26)};
 Object.assign(WAF.M,{
  'a.holo':({umr,rohr,niete})=>{
   umr([[.044,-.027],[.044,-.018],[-.036,-.018],[-.036,-.027]],-.0145,.0145,1,MI,.0016);for(let i=0;i<4;i++)umr([[.034-i*.019,-.0275],[.029-i*.019,-.0275],[.029-i*.019,-.0205],[.034-i*.019,-.0205]],-.0151,.0151,3,'#101112',.0006);
   umr([[.05,-.019],[.05,-.008,.004],[.034,-.0035,.004],[-.036,-.0035,.004],[-.044,-.01,.003],[-.044,-.019]],-.0185,.0185,1,DU,.0022);
   for(const s of[-1,1]){const a=s>0?.0186:-.0222,b=s>0?.0222:-.0186;umr([[.023,-.012],[.0165,.0375,.005],[-.0135,.0375,.005],[-.024,-.012]],a,b,1,DU,.0011);niete(s*.0232,-.005,.013,.0026,2,HE);niete(s*.0232,-.005,-.014,.0026,2,HE);niete(s*.0229,.03,.001,.0018,2,HE)}
   umr([[.0165,.0345],[.0165,.0385,.002],[-.0135,.0385,.002],[-.0135,.0345]],-.0222,.0222,1,DU,.0011);
   umr([[.0525,-.017],[.0525,.0005,.003],[.028,.0025,.003],[.026,-.006]],-.0135,.0135,1,MI,.0016);for(const s of[-1,1])rohr([s*.0055,-.0065,.052],[s*.0055,-.0065,.0542],.0034,.0031,3,'#1a1b1b',14);
   rohr([.0185,-.0125,.0],[.0285,-.0125,.0],.0068,.0068,1,MI,18);for(let i=0;i<3;i++)rohr([.0205+i*.0025,-.0125,.0],[.0215+i*.0025,-.0125,.0],.0072,.0072,2,'#5b5a56',18);umr([[-.012,-.0225],[.02,-.0225],[.022,-.0265,.002],[-.012,-.0265]],-.0205,-.0148,2,HE,.001)},
  'a.visier':b=>rohrGlas(b,.012,.0148,-.075,.07,[-.045,.04],{f:'#2a2b2c',a:.062,b:.05,v:.0232,h:.019,k:-.004}),
  'a.fern8':b=>{rohrGlas(b,.02,.0182,-.11,.09,[-.062,.05],{f:'#4b493f',m:4,a:.095,b:.062,v:.0325,h:.0245,k:-.006});b.rohr([-.017,.02,-.006],[-.036,.02,-.006],.0118,.0118,1,'#2a2b2c',20)},
  'a.daempf':({rohr,ring})=>{rohr([0,0,.022],[0,0,-.17],.0192,.0192,1,'#232425',26);ring(.022,0,.0205,.02,1,MI,26);for(let i=0;i<7;i++)ring(.02-i*.0026,0,.0211,.0012,2,'#5b5a56',26);for(const z of[-.03,-.09])ring(z,0,.0198,.0035,1,MI,26);rohr([0,0,-.17],[0,0,-.178],.0192,.0165,1,MI,26,.42);for(let i=0;i<6;i++){const a=i*TAU/6;rohr([Math.cos(a)*.0125,Math.sin(a)*.0125,-.177],[Math.cos(a)*.0125,Math.sin(a)*.0125,-.1788],.0018,.0018,3,'#0b0b0b',8)}}});
 for(const x of['lauf','bremse','laser','lampe'])WAF.M['a.'+x]=ein(x);
}
// ---------- Leuchtvisier ----------
// Strichbild scharf gezeichnet: Ring mit vier Marken und Punkt, dazu ein schwacher Schein
const holoT=()=>M3.holo4||(M3.holo4=(()=>{const N=256,c=cv(N,N),X=c.x,z=N/2;const mal=(w,f)=>{X.strokeStyle=X.fillStyle=f;X.lineWidth=w;X.beginPath();X.arc(z,z,88,0,TAU);X.stroke();X.beginPath();X.arc(z,z,w*1.15,0,TAU);X.fill();for(const[a,b]of[[0,-1],[0,1],[-1,0],[1,0]]){X.beginPath();X.moveTo(z+a*88,z+b*88);X.lineTo(z+a*112,z+b*112);X.stroke()}};mal(17,'rgba(255,40,20,.16)');mal(11,'rgba(255,40,20,.25)');mal(5.5,'#ff2a16');X.fillStyle='#ff5a40';X.beginPath();X.arc(z,z,4,0,TAU);X.fill();const t=texAus(c);t.anisotropy=1;return t})());
// Beschichtete Scheibe: leichte Tönung, schräger Lichtstreif, heller Rand
const scheibeT=()=>M3.scheib4||(M3.scheib4=(()=>{const N=128,c=cv(N,N),X=c.x;X.fillStyle='rgba(70,110,120,.13)';X.fillRect(0,0,N,N);let g=X.createLinearGradient(0,0,N,N);g.addColorStop(0,'rgba(235,245,255,.2)');g.addColorStop(.28,'rgba(235,245,255,.03)');g.addColorStop(.42,'rgba(235,245,255,.1)');g.addColorStop(.5,'rgba(235,245,255,0)');g.addColorStop(1,'rgba(255,170,120,.07)');X.fillStyle=g;X.fillRect(0,0,N,N);X.strokeStyle='rgba(190,215,220,.4)';X.lineWidth=2;X.strokeRect(1,1,N-2,N-2);return texAus(c)})());
function holoBau(Wg,o,m,w){const G1=M3.feug||(M3.feug=new THREE.PlaneGeometry(1,1)),s=new THREE.Mesh(G1,M3.scheibm4||(M3.scheibm4=new THREE.MeshBasicMaterial({map:scheibeT(),transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide}))),r=new THREE.Mesh(G1,M3.holom4||(M3.holom4=new THREE.MeshBasicMaterial({map:holoT(),transparent:true,depthWrite:false,fog:false,toneMapped:false})));
 const k=m.scale.x,z=m.position.z;s.position.set(0,m.position.y+.0155*k,z);s.scale.set(.0375*k,.038*k,1);s.renderOrder=6;r.renderOrder=7;r.scale.setScalar(.036);Wg.add(s,r);o.holoR={r,z,y:s.position.y,b:.0172*k,h:.0176*k}}
{const h0=EGO.hand;let M=null,A,B;EGO.hand=function(dt){h0.call(this,dt);const o=this.ha.userData,H=o.t&&o.t.holoR;if(!H||!this.ha.visible||!o.W)return;if(!M){M=new THREE.Matrix4();A=new THREE.Vector3();B=new THREE.Vector3()}
 // Der Punkt liegt optisch weit weg: Schnitt des Blicks mit der Scheibe. Schaut man schräg darauf, wandert er aus dem Glas
 this.ha.updateMatrix();M.multiplyMatrices(this.ha.matrix,o.W).invert();A.set(0,0,0).applyMatrix4(M);B.set(0,0,-1).applyMatrix4(M);const t=(H.z-A.z)/((B.z-A.z)||1e-6),x=A.x+(B.x-A.x)*t,y=A.y+(B.y-A.y)*t;H.r.visible=t>0&&Math.abs(x)<H.b*.8&&Math.abs(y-H.y)<H.h*.8;H.r.position.set(x,y,H.z+.0015)}}
// ---------- Zielfernrohr: Rand wandert beim Schwenken und Laufen leicht mit ----------
{const z0=zielTakt;let gx=0,gy=0;zielTakt=function(dt){z0(dt);const e=$('glas');if(e.hidden)return;const t=REN.t,g=P.mov?1:.25,X=clamp(SCH.sx*420+Math.sin(t*5.2)*5*g,-26,26),Y=clamp(-SCH.sy*420+Math.sin(t*(P.mov?10.4:1.6))*5*g+SCH.p*70,-26,26),q=1-Math.exp(-dt*12);gx+=(X-gx)*q;gy+=(Y-gy)*q;e.style.setProperty('--gx',gx.toFixed(1)+'px');e.style.setProperty('--gy',gy.toFixed(1)+'px')}}
