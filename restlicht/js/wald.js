// Restlicht: Wälder in der Ferne. Hinter der nahen Welt steht jeder Baum an seinem wahren Platz, als Bild des echten Modells.
// Die Insel ist in Stücke von 256 m geteilt; ein Stück ist ein einziger Zeichenaufruf. Je weiter weg, desto weniger Bäume, dafür etwas größer.
'use strict';
const FW={B:256,k:new Map(),L:[],g:null,U:{E:{value:0}},it:null,ix:null,
 weite(){if(REN.spar>1||!WSI.A||!RL.fm||!RL.fm.visible||!RL.da())return 0;const f=EGO.sz.fog.far;return Math.min(REN.spar?520:900,f*.8)},
 stoff(){if(this.st&&this.sA===WSI.A)return this.st;this.sA=WSI.A;const l=WSI.licht,F=RL.fm?RL.fm.material.uniforms:{hc:{value:new THREE.Color()}};return this.st=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{m:{value:WSI.A.texture},E:this.U.E,lh:l.h,lb:l.b,ls:l.s,f0:l.n,f1:l.f,hc:F.hc},
  vertexShader:RL.kopf+`attribute vec4 a;attribute vec3 b;uniform float E;varying vec2 vu;varying float vt,vf,vh;
void main(){vec3 c=position;vec2 q=c.xz-rlK.xy;float d=length(q),rk=abs(a.w)-1.,fr=mix(1.1,.34,smoothstep(230.,900.,d));
float gr=a.z*smoothstep(126.,160.,d)*(1.-smoothstep(E*.82,E,d))*(1.-smoothstep(fr-.1,fr,rk))*(1.+.35*smoothstep(260.,900.,d));
vec2 r=normalize(cameraPosition.xz-c.xz+vec2(.0001));vec3 p=vec3(c.x,rlH(c.xz)-rlP.z-.15,c.z)+vec3(r.y*a.x*sign(a.w),a.y,-r.x*a.x*sign(a.w))*gr;
vu=b.xy+vec2(.5+a.x,a.y)*.25*.985+.0018;vt=b.z;vh=a.y;vec4 w=viewMatrix*vec4(p,1.);vf=-w.z;gl_Position=projectionMatrix*w;if(gr<.05)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`uniform sampler2D m;uniform vec3 lh,lb,ls,hc;uniform float f0,f1;varying vec2 vu;varying float vt,vf,vh;
void main(){vec4 t=texture2D(m,vu);if(t.a<mix(.3,.2,smoothstep(150.,500.,vf)))discard;vec3 c=t.rgb/max(t.a,.3)*vt;{float rb=smoothstep(1.12,1.4,c.r/max(c.g,.004));c*=mix(vec3(1.),vec3(.42,.46,.6),rb);}c*=mix(lb,lh,.3+.6*vh)+ls*(.2+.28*vh);c*=vec3(.72,.80,.86);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(hc,vec3(.25,.33,.36)*(.25+length(hc)*.5),.38),smoothstep(f0,f1,vf));
#include <colorspace_fragment>
}`})},
 // Ein Stück Insel in kleinen Schritten: je 4×4 m höchstens ein Baum, der dort wirklich steht
 *bau(X,Y){const z=S.over,B=this.B,x0=X*B,y0=Y*B,w=Math.min(B,z.w-x0),h=Math.min(B,z.h-y0),ja=this.ja||(this.ja=O.map(o=>o&&/^(oak|pine|eistanne|palme)$/.test(o.id)?1:0)),L=[],be=new Uint8Array(B>>2);
  for(let y=0;y<h;y++){if(!(y&3))be.fill(0);if(y%24===23)yield;const j=(y0+y)*z.w+x0;for(let x=0;x<w;x++){const k=z.o[j+x];if(k&&ja[k]&&!be[x>>2]){be[x>>2]=1;L.push([hash(x0+x,y0+y,71),x0+x,y0+y,O[k]])}}}
  yield;if(!L.length)return null;L.sort((a,b)=>a[0]-b[0]);yield;const n=L.length,P0=new Float32Array(n*12),A=new Float32Array(n*16),C=new Float32Array(n*12);let v=0;
  for(let i=0;i<n;i++){if(i%500===499)yield;const[rk,x,y,o]=L[i],M=WSI.M[WSI.feld(o.id,dingV(o,x,y))];if(!M)continue;const s=(.86+hash(x,y,33)*.34)*M.s,q=x+.5+(hash(x,y,7)*5-2)/16,t=.8+hash(x,y,61)*.34,r=(hash(x,y,31)>.5?1:-1)*(1+rk);for(let e=0;e<4;e++){const a=v*3,c=v*4;P0[a]=q;P0[a+2]=y+.5;A[c]=e===1||e===2?.5:-.5;A[c+1]=e>1?1:0;A[c+2]=s;A[c+3]=r;C[a]=M.u;C[a+1]=M.v;C[a+2]=t;v++}}
  if(!v)return null;if(!this.ix){const N=(B>>2)*(B>>2),I0=new Uint16Array(N*6);for(let i=0;i<N;i++)I0.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);this.ix=new THREE.BufferAttribute(I0,1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P0,3));g.setAttribute('a',new THREE.BufferAttribute(A,4));g.setAttribute('b',new THREE.BufferAttribute(C,3));g.setIndex(this.ix);yield;g.computeBoundingSphere();g.boundingSphere.radius+=14;const m=new THREE.Mesh(g,this.stoff());m.renderOrder=1.5;m.userData.n=v/4;return m},
 leer(){for(const m of this.k.values())if(m){this.g.remove(m);this.weg(m)}this.k.clear();this.it=null},
 // Der gemeinsame Index bleibt bestehen
 weg(m){m.geometry.setIndex(null);m.geometry.dispose()},
 takt(){const E=this.U.E.value=this.weite(),F=RL.fm;if(F)F.material.uniforms.we.value=E;if(!E){if(this.g)this.g.visible=false;return}
  if(!this.g){this.g=new THREE.Group();EGO.sz.add(this.g)}this.g.visible=true;if(this.S!==S.over||this.A!==WSI.A){this.leer();this.S=S.over;this.A=WSI.A}
  const z=S.over,B=this.B,px=P.x/T,py=P.y/T;if(this.it){const t=performance.now();let e;do e=this.it.it.next();while(!e.done&&performance.now()-t<1);if(e.done){const m=e.value;this.k.set(this.it.k,m);if(m)this.g.add(m);this.it=null}}
  else{let b=null,bd=E;for(let y=Math.max(0,(py-E)/B|0);y<=(py+E)/B&&y*B<z.h;y++)for(let x=Math.max(0,(px-E)/B|0);x<=(px+E)/B&&x*B<z.w;x++){const d=hyp(clamp(px,x*B,x*B+B)-px,clamp(py,y*B,y*B+B)-py);if(d<bd&&!this.k.has(x+','+y)){bd=d;b=[x,y]}}if(b)this.it={k:b+'',it:this.bau(b[0],b[1])}}
  // Weit entfernte Stücke zeichnen nur ihren Anteil; was hinter dem Rücken liegt, lässt die Kamera ohnehin weg
  for(const[k,m]of this.k){const[x,y]=k.split(',').map(Number),d=hyp(clamp(px,x*B,x*B+B)-px,clamp(py,y*B,y*B+B)-py);if(d>1500){if(m){this.g.remove(m);this.weg(m)}this.k.delete(k);continue}if(!m)continue;m.visible=d<E;const q=clamp((d-230)/670,0,1),f=1.1-.76*q*q*(3-2*q);m.geometry.setDrawRange(0,Math.ceil(m.userData.n*Math.min(1,f))*6)}}};
{const h0=EGO.hand;EGO.hand=function(dt){h0.call(this,dt);FW.takt()}}
// Unter den Bäumen bleibt der Waldboden niedrig, erst ganz hinten wird aus dem Wald eine geschlossene Decke
{const f0=RL.fernBau;RL.fernBau=function(){const e=f0.call(this),m=e.material;m.uniforms.we={value:0};m.vertexShader=m.vertexShader.replace('uniform sampler2D m;','uniform sampler2D m;uniform float we;').replace('w*7.*smoothstep(150.,240.,r)','w*7.*smoothstep(150.,240.,r)*(we>1.?mix(.2,1.,smoothstep(we*.6,we*.95,r)):1.)');m.needsUpdate=true;return e}}
{const v0=WSI.verloren;WSI.verloren=function(){v0.call(this);if(FW.g)FW.leer();FW.st=null}}
// Grafikprogramm schon beim Laden übersetzen, sonst stockt der erste Blick in die Ferne
{const p0=VORRAT.pr;VORRAT.pr=function(w){if(w!=='wald')return p0.call(this,w);const A=WSI.A;if(!A)WSI.A={texture:null};try{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0,0,0,0,0],3));const q=new THREE.Mesh(g,FW.stoff());FW.warm=q;this.merk(q);if(!A)WSI.A={texture:texAus(cv(4,4))};const h=M3.mbstoak,i=new THREE.InstancedMesh(new THREE.PlaneGeometry(.01,.01),(M3.mbstoak=undefined,BMB.stoff('oak')),1);if(h)M3.mbstoak=h;else delete M3.mbstoak;const c=i.geometry.attributes.position.count;i.geometry.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(c*3).fill(1),3));i.setColorAt(0,new THREE.Color(1,1,1));i.castShadow=true;i.receiveShadow=true;BMB.warm=i;this.merk(i)}finally{if(!A){WSI.A=A;FW.st=null}}};VORRAT.probe.push('wald')}
// Mittlere Entfernung (15 bis 34 m): zwei gekreuzte Bilder des echten Baumes statt der alten, zu kleinen und zu hellen Pappbäume
const BMB={ton:{oak:[.44,.47,.4],pine:[.62,.64,.62],eistanne:[.7,.7,.7]},K:[],
 stoff(id){const k='mbst'+id;if(M3[k])return M3[k];const m=new THREE.MeshLambertMaterial({map:WSI.A.texture,vertexColors:true,alphaTest:.42,side:THREE.DoubleSide});m.color.setRGB(...this.ton[id]);m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb/=max(sampledDiffuseColor.a,.3);{float rb=smoothstep(1.12,1.4,diffuseColor.r/max(diffuseColor.g,.004));diffuseColor.rgb*=mix(vec3(1.),vec3(.42,.46,.6),rb);}').replace('#include <alphatest_fragment>',`/* die Karte, die man von der Kante sieht, verschwindet */{float kv=abs(dot(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),normalize(vViewPosition)));diffuseColor.a*=smoothstep(.12,.42,kv);}
#include <alphatest_fragment>`).replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(viewMatrix[1].xyz);').replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace(/#if defined\( USE_SHADOWMAP \)/g,'#if 0'))};m.customProgramCacheKey=()=>'mb1';return M3[k]=m},
 form(M){const N=new Netz(),s=M.s,a=M.u+.0018,b=M.v+.0018,w=.25*.985;for(let k=0;k<2;k++){const c=k?0:s/2,q=k?s/2:0;N.quad([-c,-.02*s,-q],[c,-.02*s,q],[c,.98*s,q],[-c,.98*s,-q],[0,1,0],[a,b,a+w,b,a+w,b+w,a,b+w],[GRAU3(.82),GRAU3(.82),GRAU3(1.12),GRAU3(1.12)])}return N.fertig()},
 raus(){for(const[k,b]of EGO.bat)if(/^o:(oak|pine|eistanne)\df/.test(k)){EGO.sz.remove(b.m);b.m.dispose();EGO.bat.delete(k)}for(const k of this.K)delete M3[k];for(const k of Object.keys(M3))if(k.startsWith('mbst')){M3[k].dispose();delete M3[k]}this.K=[]},
 an(){this.raus();for(const id of['oak','pine','eistanne'])for(const v of[0,1,2]){const f=WSI.feld(id,v),M=WSI.M&&WSI.M[f];if(!M)continue;const k=id+v+'f';M3[k]=[{g:this.form(M),s:this.stoff(id)}];this.K.push(k)}EGO.neu=1}};
{const r0=WSI.reif;WSI.reif=function(){const vor=this.A;r0.call(this);if(this.A&&this.A!==vor)BMB.an()};
const v0=WSI.verloren;WSI.verloren=function(){const da=BMB.K.length;v0.call(this);if(da){BMB.raus();EGO.neu=1}}}
// Die Landschaft bis zum Horizont wird schon im Ladebild übersetzt, nicht erst beim ersten Umsehen
{const p0=VORRAT.pr;VORRAT.pr=function(w){if(w!=='relief')return p0.call(this,w);if(!RL.fm){RL.fernBau();if(!RL.fm)return;RL.fm.visible=false}this.merk(RL.fm)};VORRAT.probe.push('relief')}
