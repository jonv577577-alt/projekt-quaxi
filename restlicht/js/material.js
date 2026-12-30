// Restlicht: echte Oberflächen für gebaute Waffen, Gegenstände und Möbel. bilder/stoffe.webp enthält je Stoff eine Lage mit
// Helligkeit, Rost oder Abplatzer und Glanz sowie eine Lage mit dem Relief. Farben kommen weiter aus dem Modell.
// Lagen: 0 Holz, 1 Stahl, 2 Lack, 3 Leder, 4 Stoff, 5 Stein. Alles in einer Textur, von drei Seiten aufgetragen, deshalb ohne Nähte.
'use strict';
const MATF={N:512,U:{value:null},da:0,
  leer(){const n=1,d=new Uint8Array(n*n*48);for(let i=0;i<12;i++)d.set(i<6?[128,0,[70,150,95,70,10,25][i],255]:[128,128,128,255],i*4);return this.tex(d,n)},
  tex(d,n){const t=new THREE.DataArrayTexture(d,n,n,12);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t},
  uni(){if(!this.U.value){this.U.value=this.leer();this.hol()}return this.U},
  hol(){if(this.p)return this.p;return this.p=new Promise(ok=>{const i=new Image();i.decoding='async';i.onload=()=>{const N=this.N,c=document.createElement('canvas');c.width=N;c.height=N;const X=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(N*N*48);let k=0;/* Lage für Lage, damit nichts stockt */const f=()=>{const t0=performance.now();do{X.drawImage(i,0,-k*N);d.set(X.getImageData(0,0,N,N).data,k*N*N*4);k++}while(k<12&&performance.now()-t0<9);if(k<12)return setTimeout(f,12);const alt=this.U.value;this.U.value=this.tex(d,N);if(alt)alt.dispose();this.da=1;ok(1)};f()};i.onerror=()=>ok(0);i.src='bilder/stoffe.webp?v='+(document.documentElement.dataset.v||'')})},
  // vP Stelle am Modell, vN Richtung, vS wirkliche Größe, vB0..2 Achsen des Modells im Blickraum
  vert(s){return s.replace('#include <common>','#include <common>\nvarying vec3 sP,sN,sA,sB,sC;varying float sS;').replace('#include <begin_vertex>',`#include <begin_vertex>
sP=position;sN=normal;{mat3 sM=mat3(modelViewMatrix);sS=length(modelMatrix[0].xyz);
#ifdef USE_INSTANCING
sM=sM*mat3(instanceMatrix);sS*=length(instanceMatrix[0].xyz);
#endif
sA=normalize(sM[0]);sB=normalize(sM[1]);sC=normalize(sM[2]);}`)},
  kopf:`uniform highp sampler2DArray stT;varying vec3 sP,sN,sA,sB,sC;varying float sS;vec3 stR;
// liefert Helligkeit (1 = unverändert), Rost, Glanz; stR wird die Neigung im Blickraum
vec3 stoffT(float l,float f,float k){vec3 w=abs(sN);w*=w;w*=w;w/=w.x+w.y+w.z+1e-5;vec3 p=sP*f;if(l<.5)p*=vec3(1.5,1.5,.42);vec2 a=p.zy,b=p.zx+.37,c=p.xy+.71;
vec3 d=texture(stT,vec3(a,l)).rgb*w.x+texture(stT,vec3(b,l)).rgb*w.y+texture(stT,vec3(c,l)).rgb*w.z;
vec2 x=texture(stT,vec3(a,l+6.)).rg*2.-1.004,y=texture(stT,vec3(b,l+6.)).rg*2.-1.004,z=texture(stT,vec3(c,l+6.)).rg*2.-1.004;
vec3 o=vec3(0.,-x.y,x.x)*w.x+vec3(-y.y,0.,y.x)*w.y+vec3(z.x,-z.y,0.)*w.z;stR=(sA*o.x+sB*o.y+sC*o.z)*k;return vec3(d.r*2.,d.g,d.b);}
`};
// ---------- Gebaute Waffen und Aufsätze ----------
// Streifen je Teil: 0 Holz, 1 brünierter Stahl, 2 blanker Stahl, 3 Leder und Band, 4 Lack
WAF.uv=(m)=>[.5,1-(m+.5)/5];
WAF.stoff=function(){if(this.S)return this.S;const t=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);t.needsUpdate=true;const m=ZEUG3.stoff({t},{}),f0=m.onBeforeCompile;m.onBeforeCompile=s=>{f0(s);s.uniforms.stT=MATF.uni();s.vertexShader=MATF.vert(s.vertexShader);
  s.fragmentShader=MATF.kopf+s.fragmentShader.replace('vec4 zT=texture2D(map,vMapUv);',`float wm=floor((1.-vMapUv.y)*5.);float wl=wm<.5?0.:wm<2.5?1.:wm<3.5?3.:2.;vec3 wt=stoffT(wl,wm<.5?2.6:wm<2.5?3.4:wm<3.5?7.:3.1,wm<.5?.2:wm<2.5?.5:.8);float ro=wt.y*(wm>1.5&&wm<2.5?.45:1.);
float hl=wm<.5?mix(1.,wt.x,.62):mix(wt.x,wt.x*wt.x,.35);vec3 vc=max(vColor.rgb,vec3(.001));vec3 zc=vec3(hl);
/* Holz: dunkle Poren rötlich. Rost und blanke Stellen bekommen ihre eigene Farbe */
if(wm<.5)zc*=mix(vec3(1.12,.92,.78),vec3(1.),clamp(hl,0.,1.));else if(wm<2.5||wm>3.5)zc=mix(zc,vec3(.115,.062,.036)*(.5+wt.x)/vc,ro*.85);
vec4 zT=vec4(zc,1.-clamp(wt.z*(wm>1.5&&wm<2.5?1.25:1.),0.,.96)/2.02);`)
   .replace('if(vEx<.5){vec2 ux=','normal=normalize(normal+stR);if(false){vec2 ux=')};m.customProgramCacheKey=()=>'wafst';return this.S=m};
// ---------- Gegenstände und Möbel ----------
const STLAGE={holz:0,rinde:0,metall:1,rost:1,edel:1,blech:2,plast:2,keramik:-1,leder:3,stoff:4,fell:4,stein:5};
{const w0=WRAU;for(const k in STLAGE)if(STLAGE[k]>=0)w0[k]=(w0[k]??.5)*.499+(k==='plast'?7:STLAGE[k]+1)}
{const g0=glanzStoff;glanzStoff=function(map,af){const m=g0(map,af);if(af)return m;const f0=m.onBeforeCompile;m.onBeforeCompile=s=>{f0(s);s.uniforms.stT=MATF.uni();s.vertexShader=MATF.vert(s.vertexShader);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+MATF.kopf+'float stG;').replace('float q=vMapUv.y;',`float sm=floor(vMapUv.y+.0005)-1.,q=vMapUv.y;stR=vec3(0.);stG=vMapUv.x;if(sm>=0.){bool pl=sm>5.5;q=0.;float kl=smoothstep(.25,1.,sS);vec3 wt=stoffT(pl?2.:sm,sm<.5?mix(2.6*sS,1.1,kl):mix(3.4*max(sS,.12),1.5,kl)*(sm>2.5&&sm<4.5?2.4:1.),sm<.5?.3:sm<1.5?.45:pl?.3:sm>2.5&&sm<4.5?.4:.7);float ro=pl?0.:wt.y*(vMapUv.x<.5&&sm>.5&&sm<1.5?2.2:sm>1.5?.9:.6);
float hl=sm<.5?mix(1.,wt.x,.75):mix(wt.x,wt.x*wt.x,.3);vec3 zc=vec3(mix(1.,hl,pl?.5:1.));if(sm<.5)zc*=mix(vec3(1.1,.94,.82),vec3(1.),clamp(hl,0.,1.));zc=mix(zc,vec3(.13,.07,.04)*(.5+wt.x)/max(vColor.rgb,vec3(.02)),clamp(ro,0.,.9));if(sm>.5&&sm<1.5)zc*=mix(1.,.62,smoothstep(.5,.85,dot(vColor.rgb,vec3(.33))));diffuseColor.rgb*=zc;stG=sm>2.5||sm<.5?wt.z*.5+vMapUv.x*.3:clamp(vMapUv.x*(.55+wt.z*.75)*(1.-ro*.7),0.,1.);}`)
   .replace('#include <opaque_fragment>','#include <opaque_fragment>').replace('float gl=vMapUv.x;','float gl=stG;').replace('normal=normalize(abs(de)*normal+sign(de)*(dFdx(hHo)*r1+dFdy(hHo)*r2));','normal=normalize(abs(de)*normal+sign(de)*(dFdx(hHo)*r1+dFdy(hHo)*r2));normal=normalize(normal+stR);')};m.customProgramCacheKey=()=>'glanzst';return m}}
// Möbel und Geräte: uv.y trägt die Lage in Zehnerschritten, sonst bleibt der Grundstoff wie er war
function MOEBSTOFF(){if(M3.moebst)return M3.moebst;const m=stoff(GLATTT().map,{});m.onBeforeCompile=s=>{s.uniforms.stT=MATF.uni();s.vertexShader=MATF.vert(s.vertexShader);
  s.fragmentShader=MATF.kopf+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
stR=vec3(0.);float mL=floor((vMapUv.y+5.)/10.)-1.;`).replace('#include <color_fragment>',`#include <color_fragment>
if(mL>-.5){vec3 wt=stoffT(mL,mL>4.5?1.6:1.35,mL>4.5?.8:mL>1.5?.5:.55);float hl=mix(wt.x,wt.x*wt.x,.35);float ro=mL>4.5?0.:wt.y*(mL>1.5?.95:.8);diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.,hl,mL>4.5?.85:1.),vec3(.13,.07,.04)*(.5+wt.x),clamp(ro,0.,.9));}`)
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+stR);')};m.customProgramCacheKey=()=>'moebst';return M3.moebst=m}
// Schon beim Titelbild laden, damit die erste Waffe fertig aussieht
setTimeout(()=>MATF.uni(),150);
