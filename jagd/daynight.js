/* Quaxi – Tageszeiten: Tag, Abendrot, Mondnacht mit Sternen und Glühwürmchen, Morgenrot.
   Ein voller Tag dauert 20 Minuten (13 Tag, 2 Abend, 3 Nacht, 2 Morgen). Kostet kaum Leistung:
   nur Farben, Licht und ein paar Punkte am Himmel. */
(function(){
const CYC=20*60;
// Schlüsselbilder: [Zeitpunkt 0..1, Himmel oben, Horizont, Nebel, Sonnenlicht, Stärke, Himmelslicht-Stärke, Glanzfarbe, Wolkenhelligkeit, Höhe der Lichtquelle]
const K=[[0,0x2f7fd8,0xd6ecf7,0xc9e2ee,0xfff0d6,1.55,.22,[1,1,1],1,.85],
 [.62,0x2f7fd8,0xd6ecf7,0xc9e2ee,0xfff0d6,1.55,.22,[1,1,1],1,.75],
 [.68,0x3b5fa8,0xffa86a,0xe8b08a,0xff8040,1.05,.2,[1.3,.8,.5],.85,.14],
 [.73,0x101a3c,0x3a4a7a,0x26345a,0x8fa8ff,.32,.2,[.5,.6,.9],.35,.7],
 [.87,0x0d1636,0x34446e,0x223052,0x8fa8ff,.32,.2,[.5,.6,.9],.35,.7],
 [.93,0x4a6ab0,0xffc08a,0xf0c4a0,0xffc080,1.2,.25,[1.3,.9,.6],.85,.2],
 [1,0x2f7fd8,0xd6ecf7,0xc9e2ee,0xfff0d6,1.55,.22,[1,1,1],1,.85]];
const ca=new T.Color(),cb=new T.Color(),tmp=new T.Color();
function lerpHex(h1,h2,k,out){ca.setHex(h1);cb.setHex(h2);return out.copy(ca).lerp(cb,k)}
let OFF=0;function phase(){if(G.tz===1)return .3;return (((Date.now()/1000+OFF)%CYC)+CYC)%CYC/CYC}
function nightAt(p){return p<.66?0:p<.73?(p-.66)/.07:p<.87?1:p<.93?1-(p-.87)/.06:0}
// Sterne
const SN=380,sp=new Float32Array(SN*3);for(let i=0;i<SN;i++){const a=Math.random()*Math.PI*2,y=.08+Math.pow(Math.random(),.6)*.92,r=Math.sqrt(1-y*y);sp[i*3]=Math.cos(a)*r*280;sp[i*3+1]=y*280;sp[i*3+2]=Math.sin(a)*r*280}
const sg=new T.BufferGeometry();sg.setAttribute("position",new T.Float32BufferAttribute(sp,3));
const stars=new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));stars.frustumCulled=false;stars.renderOrder=-9;scene.add(stars);
// Glühwürmchen über der Wiese
const FN=90,fp=new Float32Array(FN*3),FB=[];for(let i=0;i<FN;i++){const a=Math.random()*Math.PI*2,d=HR+3+Math.random()*(RAD-HR-6);FB.push({x:Math.cos(a)*d,z:Math.sin(a)*d,h:.4+Math.random()*1.8,ph:Math.random()*9})}
const fg=new T.BufferGeometry();fg.setAttribute("position",new T.Float32BufferAttribute(fp,3));
const ffly=new T.Points(fg,new T.PointsMaterial({map:glowTex,color:0xdfff6a,size:.55,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));ffly.frustumCulled=false;scene.add(ffly);
const SD=new T.Vector3();let lastN=-1,ann=-1,t0=0;
function tick(now){const t=now/1000;try{
 const p=phase();let i=0;while(i<K.length-2&&p>=K[i+1][0])i++;const a=K[i],b=K[i+1],k=Math.max(0,Math.min(1,(p-a[0])/(b[0]-a[0]))),s=k*k*(3-2*k);
 lerpHex(a[1],b[1],s,skyMat.uniforms.a.value);lerpHex(a[2],b[2],s,skyMat.uniforms.b.value);if(scene.fog)lerpHex(a[3],b[3],s,scene.fog.color);
 lerpHex(a[4],b[4],s,sun.color);sun.intensity=a[5]+(b[5]-a[5])*s;hemi.intensity=a[6]+(b[6]-a[6])*s;
 const n=nightAt(p);lerpHex(0xcfe8ff,0x6a86c8,n,hemi.color);
 skyMat.uniforms.sc.value.set(a[7][0]+(b[7][0]-a[7][0])*s,a[7][1]+(b[7][1]-a[7][1])*s,a[7][2]+(b[7][2]-a[7][2])*s);skyMat.uniforms.cb.value=a[8]+(b[8]-a[8])*s;
 // Sonne bzw. Mond wandert
 const el=a[9]+(b[9]-a[9])*s,az=.6+p*2.2;SD.set(Math.cos(az)*Math.cos(Math.asin(Math.min(.99,el))),el,Math.sin(az)*Math.cos(Math.asin(Math.min(.99,el)))).normalize();SUNDIR.copy(SD);
 const f=frog.position;sun.position.set(f.x+SD.x*40,f.y+SD.y*40,f.z+SD.z*40);sun.target.position.copy(f);
 stars.material.opacity=n*.9;stars.position.copy(cam.position);ffly.material.opacity=n;ffly.visible=n>.02;
 if(ffly.visible){const P=fg.attributes.position;for(let j=0;j<FN;j++){const o=FB[j];const x=o.x+Math.sin(t*.4+o.ph)*1.5,z=o.z+Math.cos(t*.33+o.ph)*1.5;P.setXYZ(j,x,_ghW(x,z)+o.h+Math.sin(t*1.3+o.ph)*.3,z)}P.needsUpdate=true}
 R.toneMappingExposure=1-n*.12;hemi.groundColor.setHex(0x5a6b3a).lerp(tmp.setHex(0x1a2440),n);
 // Laternen und Fenster leuchten nachts heller
 if(Math.abs(n-lastN)>.02&&window.QXP){lastN=n;for(const k in QXP.PL)QXP.PL[k].g.traverse(o=>{if(o.isSprite&&o.material.blending===T.AdditiveBlending){if(!o.userData.s0)o.userData.s0=o.scale.x;o.scale.setScalar(o.userData.s0*(1+n*.9))}})}
 if(window.QXA&&QXA.ready)QXA.amb({night:n});
 const st=typeof started!=="undefined"&&!started.no;const ph=n>.5?1:0;if(st&&ann!==ph&&ann!==-1){toast(ph?"🌙 Die Nacht bricht an – Glühwürmchen tanzen, goldene Schwärme sind jetzt häufiger!":"☀️ Ein neuer Morgen am Teich!");if(ph&&window.QXP)QXP.GS.next=Math.min(QXP.GS.next,40)}ann=ph;
 }catch(e){console.warn(e)}requestAnimationFrame(tick)}
requestAnimationFrame(tick);
// sonst setzt die Hauptschleife die Sonne jedes Bild auf den Tag zurück
{const _s=step;step=function(dt){_s(dt);const f=frog.position;sun.position.set(f.x+SUNDIR.x*40,f.y+SUNDIR.y*40,f.z+SUNDIR.z*40)}}
// Menüknopf
{const s2=$("dMenu").querySelector(".sheet");const b=document.createElement("button");b.className="mb s";b.style.cssText="width:100%;margin-bottom:8px";
 const lab=()=>{b.textContent=G.tz===1?"☀️ Tageszeit: immer Tag":"🌗 Tageszeit: wechselt"};lab();b.onclick=()=>{G.tz=G.tz===1?0:1;lab();save()};s2.insertBefore(b,$("mSnd"))}
window.QXN={phase,nightAt,set(p){G.tz=0;OFF=p*CYC-(Date.now()/1000%CYC)}};
})();
