// Restlicht 3D: Material für Menschen, Infizierte und Tiere. Gewebe, Poren, Fell, Risse und Blut entstehen erst je Bildpunkt und bleiben so auch von nahem scharf.
'use strict';
// Eckwerte je Punkt (hs): x Haut, y Stoff, z Glanz, w Art (0 gesund, 1 infiziert, 2 glühende Risse, -1 Fell)
const HSM={0:[1,0,.3],1:[0,1,.04],2:[0,1,.05],3:[0,0,.42],4:[0,0,.3],5:[0,0,.4],6:[0,1,.03],7:[0,.25,.45],8:[0,0,.62],9:[0,1,.12],10:[1,0,.8],11:[0,0,.35],12:[0,1,.05],13:[1,0,.6],14:[0,0,1],15:[1,0,.6],16:[0,0,.3],20:[0,0,1],21:[0,0,1],22:[0,0,1],23:[0,0,.8],27:[0,0,.35]};
const vergrau=(c,t)=>{const l=c[0]*.35+c[1]*.5+c[2]*.15;return[lerp(c[0],l*1.04,t),lerp(c[1],l,t),lerp(c[2],l*.93,t)]};
function hautBild(){const n=256,d=new Uint8Array(n*n*4),r=RNG(4711),gitter=(a,b)=>{const g=new Float32Array(a*b);for(let i=0;i<g.length;i++)g[i]=r();return(u,v)=>{const x=u*a,y=v*b,i=x|0,j=y|0;let s=x-i,t=y-j;s=s*s*(3-2*s);t=t*t*(3-2*t);const q=(k,l)=>g[(l%b)*a+k%a];return lerp(lerp(q(i,j),q(i+1,j),s),lerp(q(i,j+1),q(i+1,j+1),s),t)}};
  const L=[4,8,16,32,64].map(a=>gitter(a,a)),F=[16,32,64,128].map(a=>gitter(a,a)),S=[gitter(64,6),gitter(128,12)],fb=(G,u,v)=>{let s=0,w=0,a=1;for(const g of G){s+=g(u,v)*a;w+=a;a*=.55}return s/w};
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){const u=x/n,v=y/n,a=u*TAU*32,b=v*TAU*32,k=((u*32|0)+(v*32|0))&1;d[i]=clamp((fb(L,u,v)-.5)*1.7+.5,0,1)*255;d[i+1]=clamp((fb(F,u,v)-.5)*1.7+.5,0,1)*255;d[i+2]=255*(k?.5+.5*Math.abs(Math.sin(a/2)):.25+.6*Math.abs(Math.sin(b/2)));d[i+3]=255*(S[0](u,v)*.6+S[1](u,v)*.4)}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;return t}
function hautStoff(){const m=new THREE.MeshPhongMaterial({vertexColors:true,specular:new THREE.Color('#ffffff'),shininess:20}),b=M3.hautB||(M3.hautB=hautBild());m.onBeforeCompile=s=>{s.uniforms.hB={value:b};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 hs;varying vec4 vS;varying vec3 vO;varying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=hs;vO=position;vP=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D hB;varying vec4 vS;varying vec3 vO;varying vec3 vP;float hGl,hHo;vec3 hLe;')
  .replace('#include <color_fragment>',`#include <color_fragment>
{float kx=smoothstep(.3,.7,abs(vP.z)/(abs(vP.x)+abs(vP.z)+.001));vec2 a=vec2(vO.x,vO.y),c=vec2(vO.z+.37,vO.y);vec4 g=mix(texture2D(hB,c*1.3),texture2D(hB,a*1.3),kx),f=mix(texture2D(hB,c*6.),texture2D(hB,a*6.),kx);
float haut=vS.x,sto=vS.y,krank=vS.w>1.5?0.:clamp(vS.w,0.,1.),fell=clamp(-vS.w,0.,1.);vec3 K=diffuseColor.rgb;hGl=vS.z;hLe=vec3(0.);
if(vS.w<-1.5){/* Tierfell: Haare laufen am Körper entlang nach hinten, auch auf dem Rücken */float o1=smoothstep(.45,.75,abs(vP.y));vec2 s1=vec2(vO.y,vO.z+vO.x*.2),t1=vec2(vO.x,vO.z);vec4 fe=mix(texture2D(hB,s1*3.4),texture2D(hB,t1*3.4),o1),gr=mix(texture2D(hB,s1*1.1+.31),texture2D(hB,t1*1.1+.31),o1);f.a=fe.a*.62+gr.a*.38;g=gr;}
float h=f.b*sto*.0011+f.g*(.0016*haut+.0012*sto+.001)+g.g*.004*(1.-haut*.4)+f.a*fell*.007;
if(vS.w<-.5){float ra=1.-abs(normalize(vNormal).z);K*=mix(vec3(1.),vec3(1.3,1.26,1.2),ra*ra);}K*=mix(1.,.72+.5*f.b,sto*.55)*mix(1.,.55+.85*g.r,sto*.6)*mix(1.,.45+1.05*f.a,fell*.8);
K=mix(K,K*vec3(1.16,.84,.82),haut*smoothstep(.45,.75,g.g)*.6);K*=mix(1.,.82+.34*f.g,haut);
if(krank>.01){float ad=1.-smoothstep(.0,.035,abs(g.g-.5));K=mix(K,K*vec3(.52,.5,.66),haut*krank*ad*.75);K=mix(K,K*vec3(.62,.6,.5),haut*krank*smoothstep(.5,.72,g.r)*.7);
float t=g.r*.72+g.g*.2+f.g*.08,ri=smoothstep(.655,.668,t)*sto*krank,ra=smoothstep(.61,.655,t)*sto*krank;K*=1.-ra*.55;K=mix(K,vec3(.17,.105,.075)*(.45+g.g),ri);h-=ri*.006;hGl=mix(hGl,.45,ri);
vec4 q=mix(texture2D(hB,c*1.1+.63),texture2D(hB,a*1.1+vec2(.13,.71)),kx);float bl=smoothstep(.695,.73,q.r*.7+f.g*.12+g.g*.18)*krank;K=mix(K,vec3(.085,.007,.005)*(.6+f.g*.8),bl*.93);hGl=mix(hGl,.62,bl);}
if(vS.w>1.5){float v=abs(g.r-.5+(f.g-.5)*.05),gl=1.-smoothstep(.0,.03,v);K*=.35+.65*smoothstep(.02,.12,v);hLe=mix(vec3(1.6,.22,.02),vec3(2.6,1.1,.25),smoothstep(.4,1.,gl))*gl*(haut+sto*.5);h+=smoothstep(.0,.08,v)*.012;}
diffuseColor.rgb=K;hHo=h;}`)
  .replace('#include <specularmap_fragment>','#include <specularmap_fragment>\nspecularStrength=hGl*hGl*.34;')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1);vec3 gr=sign(de)*(dFdx(hHo)*r1+dFdy(hHo)*r2);normal=normalize(abs(de)*normal+gr*.9);}`)
  .replace('#include <lights_phong_fragment>','#include <lights_phong_fragment>\nmaterial.specularShininess=6.+60.*hGl*hGl;')
  .replace('#include <opaque_fragment>',`{float fr=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);vec3 li=reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(.02));outgoingLight+=li*(pow(fr,3.)*(.05+hGl*.32+clamp(-vS.w,0.,1.)*.1)*vec3(.8,.92,1.)+diffuseColor.rgb*vS.x*fr*vec3(.5,.12,.08))+hLe;}
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'haut';return m}
