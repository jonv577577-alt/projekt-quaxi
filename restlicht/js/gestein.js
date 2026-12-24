// Restlicht: Fels unter Tage. Wände und Decken aus echtem Gestein: gewölbt, ohne Nähte von Feld zu Feld, mit sichtbaren Adern.
// Die Form entsteht aus der Lage in der Welt, deshalb passen Nachbarfelder immer aneinander.
const GST={
 A:{hwall:['fels1',[.92,.88,.84]],hhart:['fels2',[.5,.5,.56]],hkohle:['fels1',[.86,.83,.8],[.012,.012,.016]],herz:['fels1',[.92,.86,.8],[.62,.27,.1]],hgold:['fels1',[.86,.83,.8],[1,.62,.12]],twand1:['fels2',[.62,.7,.86]],twand2:['fels1',[.56,.64,.42]],twand3:['fels2',[.56,.42,.38],[1.5,.3,.03]]},
 kopf:`varying vec3 gW;varying vec3 gN;
vec3 gV(vec3 p){return vec3(sin(p.y*2.3+p.z*1.9+sin(p.x*1.1)*1.4)+.5*sin(p.z*5.1+p.y*3.7),.55*sin(p.x*2.1+p.z*2.6)+.3*sin(p.x*5.3-p.z*4.1),sin(p.x*2.2+p.y*2.7+sin(p.z*1.3)*1.4)+.5*sin(p.x*4.7-p.y*4.3));}
`,
 stoff(id){const K='gst3'+id;if(M3[K])return M3[K];const eb=id==='beton',a=eb?['dwall',[.62,.63,.66]]:this.A[id]||this.A.hwall,z=v=>v.toFixed(3),f=a[1].map(z).join(),ad=a[2]&&a[2].map(z).join(),hub=eb?'0.':'.11',m=new THREE.MeshLambertMaterial({map:FOTO.W[a[0]],vertexColors:true});
  m.onBeforeCompile=s=>{s.vertexShader=GST.kopf+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
vec4 gp=vec4(position,1.);
#ifdef USE_INSTANCING
gp=instanceMatrix*gp;
#endif
gp=modelMatrix*gp;vec3 gd=gV(gp.xyz)*${hub};
{vec3 t1=abs(objectNormal.y)>.5?vec3(1.,0.,0.):vec3(0.,1.,0.),t2=cross(objectNormal,t1);const float e=.12;vec3 a1=t1*e+(gV(gp.xyz+t1*e)*${hub}-gd),a2=t2*e+(gV(gp.xyz+t2*e)*${hub}-gd),gq=cross(a1,a2);gN=objectNormal;objectNormal=normalize(dot(gq,objectNormal)<0.?-gq:gq);}`).replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=gd;gW=gp.xyz;');
   s.fragmentShader='varying vec3 gW;varying vec3 gN;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 rw=abs(normalize(gN)+.35*sin(gW.zxy*3.));rw*=rw;rw*=rw;rw/=rw.x+rw.y+rw.z+.001;rw=max(rw-.12,0.);rw/=rw.x+rw.y+rw.z;vec3 rk=vec3(0.),rx=dFdx(gW)*.62,ry=dFdy(gW)*.62;if(rw.x>0.)rk+=textureGrad(map,gW.zy*.62,rx.zy,ry.zy).rgb*rw.x;if(rw.z>0.)rk+=textureGrad(map,gW.xy*.62+.37,rx.xy,ry.xy).rgb*rw.z;if(rw.y>0.)rk+=textureGrad(map,gW.xz*.62+.71,rx.xz,ry.xz).rgb*rw.y;float gl=dot(rk,vec3(.33));
float gg=.8+.2*sin(gW.x*.9+sin(gW.z*1.1)*2.)*sin(gW.y*1.7+gW.z*.8);diffuseColor.rgb*=mix(vec3(gl),rk,.45)*vec3(${f})*${eb?'1.7':'1.45'}*gg;`+(ad?`
{vec3 q=gW*3.1+1.6*rk.r;float w=sin(q.x+1.7*sin(q.y*.8+q.z*.5))+sin(q.y*1.2+1.5*sin(q.z*.9-q.x*.4))+sin(q.z*1.1+1.6*sin(q.x*.7+q.y*.6)),n=sin(q.x*4.1+q.z*3.3)*sin(q.y*4.7-q.x*2.9);float e=smoothstep(.62,.95,1.-abs(w-.35)*.9+n*.22+(gl-.3)*.9);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(${ad})*(.35+gl*2.6),e*.92);}`:'')).replace('#include <normal_fragment_maps>',`if(length(vViewPosition)<9.){float h=gl,hx=dFdx(h),hy=dFdy(h);vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1);normal=normalize(abs(de)*normal-sign(de)*(hx*r1+hy*r2)*${eb?'.014':'.026'}*(1.-length(vViewPosition)/9.));}`).replace('#include <opaque_fragment>',`float lm=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));if(lm>.45)outgoingLight*=(.45+.5*(1.-exp((.45-lm)*1.3)))/lm;
#include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>K;return M3[K]=m},
 // Block mit feinen Feldern an den vier Seiten, oben offen: da sitzt die Decke
 form(){if(M3.gstF)return M3.gstF;const N=new Netz(),n=3,m=4,H=EH+.2,W=[1,1,1];for(const[nx,nz]of[[0,1],[0,-1],[1,0],[-1,0]])for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=(a,b)=>{const u=a/n-.5,y=b/m*(H+.15)-.15;return nz?[u*nz,y,.5*nz]:[.5*nx,y,-u*nx]},c=b=>{const v=.72+.28*Math.min(1,b/1.4);return[v,v,v]};N.quad(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),[nx,0,nz],undefined,[c(j),c(j),c(j+1),c(j+1)])}return M3.gstF=N.fertig()},
 decke(){const N=new Netz(),n=36,s=1,h=n*s/2,W=[1,1,1];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i*s-h,z=j*s-h;N.quad([x,0,z],[x+s,0,z],[x+s,0,z+s],[x,0,z+s],[0,-1,0],undefined,[W,W,W,W])}return N.fertig()}};
{const t0=EGO.teil0;EGO.teil0=function(id,v,fern){return FOTO.da&&Object.hasOwn(GST.A,id)?[{g:GST.form(),s:GST.stoff(id)}]:t0.call(this,id,v,fern)};
 // Fels, der ringsum von Fels umgeben ist, sieht niemand
 const g0=EGO.ding;EGO.ding=function(o,z,i,x,y,...r){if(Object.hasOwn(GST.A,o.id)&&x>0&&y>0&&x<z.w-1&&y<z.h-1){const zu=j=>z.g[j]===G.VOID||Object.hasOwn(GST.A,O[z.o[j]]?.id||'');if(zu(i-1)&&zu(i+1)&&zu(i-z.w)&&zu(i+z.w))return}return g0.call(this,o,z,i,x,y,...r)};
 // Bilder noch nicht geladen: nichts Altes behalten
 const w0=FOTO.tausch;FOTO.tausch=function(){for(const k of Object.keys(M3))if(/^(hwall|hhart|hkohle|herz|hgold|twand)/.test(k))delete M3[k];return w0.call(this)};
 const d0=EGO.decke;EGO.decke=function(){d0.call(this);if(!FOTO.da||!Z.lvl){if(this.dk4)this.dk4.visible=false;return}const id=S.in===1?'beton':Z.tf?tArt(Z.tf).w:'hwall';let d=this.dk4;if(!d){d=this.dk4=new THREE.Mesh(GST.decke(),GST.stoff(id));d.frustumCulled=false;this.sz.add(d)}d.material=GST.stoff(id);this.dk.visible=false;d.visible=true;d.position.set(Math.round(P.x/T),EH+(S.in===1?0:-.02),Math.round(P.y/T))}}
