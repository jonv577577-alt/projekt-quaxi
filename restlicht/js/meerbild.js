// Restlicht: Wasser. Runde Uferlinie, flach und klar am Rand, nach draußen tief, Schaum, der am Strand ausläuft, und nasser Sand.
// Wellen liegen fertig gerechnet in einer kleinen Kachel (Neigung in r und g, Höhe in b), das spart der Grafik viel Arbeit.
'use strict';
const WELLT=()=>M3.wellt||(M3.wellt=(()=>{const N=128,A=new Uint8Array(N*N*4),r=RNG(4242),W=[];for(let k=0;k<26;k++){const l=1+(k*.42|0),a=r()*TAU,x=Math.round(Math.cos(a)*l),y=Math.round(Math.sin(a)*l);if(!x&&!y)continue;W.push([x*TAU/N,y*TAU/N,r()*TAU,1/Math.pow(hyp(x,y),1.15)])}
  const H=new Float32Array(N*N);let lo=9,hi=-9;for(let y=0;y<N;y++)for(let x=0;x<N;x++){let h=0;for(const[a,b,p,s]of W)h+=(1-Math.abs(Math.sin((a*x+b*y+p)/1)))*s*.6+Math.sin(a*x+b*y+p)*s*.4;H[y*N+x]=h;lo=Math.min(lo,h);hi=Math.max(hi,h)}
  const q=(x,y)=>(H[((y+N)%N)*N+(x+N)%N]-lo)/(hi-lo);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;A[i]=clamp(128+(q(x-1,y)-q(x+1,y))*640,0,255);A[i+1]=clamp(128+(q(x,y-1)-q(x,y+1))*640,0,255);A[i+2]=q(x,y)*255;A[i+3]=255}
  const t=new THREE.DataTexture(A,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})());
// Abstand zum Ufer in Feldern: an der Kante 0, zum Land hin negativ, draußen bis 9
const UFN=384; // Nur die Umgebung: Die ganze Karte hat Millionen Felder
function uferKarte(z,X0,Y0,w,h){const D=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)D[y*w+x]=grundG(z,(y+Y0)*z.w+x+X0)===G.WATER?99:0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!D[i])continue;let d=D[i];if(x)d=Math.min(d,D[i-1]+1);if(y){d=Math.min(d,D[i-w]+1);if(x)d=Math.min(d,D[i-w-1]+1.41);if(x<w-1)d=Math.min(d,D[i-w+1]+1.41)}D[i]=d}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;if(!D[i])continue;let d=D[i];if(x<w-1)d=Math.min(d,D[i+1]+1);if(y<h-1){d=Math.min(d,D[i+w]+1);if(x<w-1)d=Math.min(d,D[i+w+1]+1.41);if(x)d=Math.min(d,D[i+w-1]+1.41)}D[i]=d}
  // g: wie offen das Wasser hier ist. Kleine Teiche haben keine Brandung.
  const R=6,M=new Float32Array(w*h),F=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let m=0;for(let a=Math.max(0,x-R);a<=Math.min(w-1,x+R);a++)m=Math.max(m,D[y*w+a]);M[y*w+x]=m}for(let y=0;y<h;y++)for(let x=0;x<w;x++){let m=0;for(let b=Math.max(0,y-R);b<=Math.min(h-1,y+R);b++)m=Math.max(m,M[b*w+x]);F[y*w+x]=m}
  const A=new Uint8Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0,n=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const X=x+a,Y=y+b;const g=a||b?(a&&b?1:2):4;s+=(X<0||Y<0||X>=w||Y>=h?9:Math.min(9,D[Y*w+X]))*g;n+=g}A[(y*w+x)*4]=clamp((s/n-.5+1)*25.5,0,255);A[(y*w+x)*4+1]=clamp((F[y*w+x]-2)/3.5,0,1)*255}return A}
{const w0=EGO.wasserBau;EGO.wasserBau=function(){w0.call(this);const m=this.was;Object.assign(m.uniforms,{we:{value:WELLT()},uf:{value:null},gr:{value:new THREE.Vector2(1,1)},go:{value:new THREE.Vector2(0,0)}});
  m.fragmentShader=`varying vec3 w;uniform float t,l,f0,f1,r;uniform vec3 h,o,s,sf;uniform sampler2D we,uf;uniform vec2 gr,go;
void main(){vec2 p=w.xz;vec3 V=cameraPosition-w;float d=length(V);vec3 v=V/d;
vec2 U=texture2D(uf,(p-go)/gr).rg;float u=U.r*10.-1.,of=U.g;
vec3 a=texture2D(we,p*.083+vec2(t*.011,t*.006)).rgb,b=texture2D(we,p.yx*.21+vec2(-t*.021,t*.017)).rgb,c2=texture2D(we,p*.57+vec2(t*.03,-t*.041)).rgb;
vec2 N=(a.rg-.5)*.62+(b.gr-.5)*.5+(c2.rg-.5)*(.3+r*.5);N*=mix(.45,1.,smoothstep(0.,3.,u))*mix(1.,.5,smoothstep(8.,40.,d));vec3 n=normalize(vec3(N.x,1.,N.y));
float ti=smoothstep(.0,4.2,u+(a.b-.5)*.8);
float f=.03+.97*pow(1.-max(dot(n,v),0.),5.);vec3 q=reflect(-v,n);
vec3 g=mix(h,o,smoothstep(-.02,.55,q.y));
vec3 kl=mix(vec3(.13,.36,.33),vec3(.05,.185,.2),smoothstep(0.,.45,ti)),K=mix(kl,vec3(.016,.078,.1),smoothstep(.35,1.,ti));K+=vec3(.02,.075,.07)*(a.b*.6+b.b*.4)*(1.-ti*.5);
vec3 c=mix(K*l,g,clamp(f,0.,.82));
float gl=max(dot(q,s),0.);c+=sf*(pow(gl,220.)*3.2+pow(gl,24.)*.16)*(1.-r);
float al=mix(mix(.3,.86,smoothstep(0.,.5,ti)),.97,smoothstep(.4,1.,ti));al=max(al,f*.9);
/* Schaum: eine Kante, die atmet, und Wellen, die auf den Strand zulaufen */
float fs=texture2D(we,p*1.9+vec2(-t*.02,t*.03)).b*.6+c2.b*.4,mu=b.b*.55+c2.b*.45,at=.5+.5*sin(t*.75+a.b*5.);float s1=smoothstep(.34+at*.3,.02,u-(mu-.5)*.55)*mix(.25,1.,smoothstep(.42,.62,fs));
s1*=smoothstep(-.35,.1,u+at*.2);
float ph=fract(u*.42+t*.105+a.b*.55),s2=smoothstep(.12,.0,abs(ph-.5)-.015)*smoothstep(2.9,.5,u)*smoothstep(.0,.35,u)*smoothstep(.47,.66,mu)*mix(.35,1.,smoothstep(.4,.6,fs));
float s3=smoothstep(.72,.9,a.b*.55+b.b*.5)*smoothstep(.5,.75,c2.b)*(.12+r*.4);
float sc=clamp(s1*.85*mix(.1,1.,of)+s2*.6*of+s3*of,0.,1.)*(1.-smoothstep(16.,34.,d));c=mix(c,vec3(.78,.84,.84)*(l*.9+.08),sc);al=max(al,sc*.92);al*=smoothstep(-.62,-.18,u);
float fo=smoothstep(f0,f1,d);gl_FragColor=vec4(c,mix(al,1.,fo));
#include <tonemapping_fragment>
gl_FragColor.rgb=mix(gl_FragColor.rgb,h,fo);
#include <colorspace_fragment>
}`;m.needsUpdate=true};
 const l0=EGO.licht;EGO.licht=function(){l0.call(this);if(Z.lvl||!this.was.uniforms.uf)return;const u=this.was.uniforms,w=Math.min(UFN,Z.w),h=Math.min(UFN,Z.h),px=P.x/T,py=P.y/T,o=u.go.value,fern=(w<Z.w||h<Z.h)&&Math.max(Math.abs(px-clamp(o.x+w/2,w/2,Z.w-w/2)),Math.abs(py-clamp(o.y+h/2,h/2,Z.h-h/2)))>90&&(clamp(px-w/2|0,0,Z.w-w)!==o.x||clamp(py-h/2|0,0,Z.h-h)!==o.y);if(this.ufZ===Z&&!this.ufN&&!fern)return;this.ufZ=Z;this.ufN=0;const X0=clamp(px-w/2|0,0,Z.w-w),Y0=clamp(py-h/2|0,0,Z.h-h);u.uf.value?.dispose();const t=new THREE.DataTexture(uferKarte(Z,X0,Y0,w,h),w,h);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;u.uf.value=t;u.gr.value.set(w,h);o.set(X0,Y0)};
 const s0=setGround;setGround=function(i,g){if(Z.g[i]===G.WATER||g===G.WATER)EGO.ufN=1;return s0(i,g)};
 // Uferlinie: der Boden senkt sich nach dem Wasseranteil im Umkreis, so werden aus Treppenstufen Bögen
 EGO.uferH=function(x,y){const z=Z,X=Math.floor(x-.5),Y=Math.floor(y-.5);let s=0,n=0;for(let b=-1;b<3;b++)for(let a=-1;a<3;a++){const cx=X+a,cy=Y+b,dx=cx+.5-x,dy=cy+.5-y,q=1-(dx*dx+dy*dy)/3.3;if(q<=0)continue;const g=cx<0||cy<0||cx>=z.w||cy>=z.h?G.WATER:grundG(z,cy*z.w+cx);if(g===G.LAVA)return null;n+=q;if(g===G.WATER)s+=q}if(!s)return 0;const f=s/n;return f<.5?-.26*Math.pow(f*2,1.6):-.26-.92*Math.pow((f-.5)*2,.85)}}
// ---------- Regen: feine Schlieren und Aufschläge, alles in einem einzigen Zeichenaufruf ----------
{const NR=1100,NA=260;EGO.regenBau=function(){const N=NR+NA,o=new Float32Array(N*12),k=new Float32Array(N*8),ix=[],r=RNG(99);for(let i=0;i<N;i++){const a=r(),b=r(),c=r();for(let j=0;j<4;j++){o.set([a,b,i<NR?c:c+2],(i*4+j)*3);k.set([j&1?1:-1,j>1?1:0],(i*4+j)*2)}ix.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(o,3));g.setAttribute('k',new THREE.BufferAttribute(k,2));g.setIndex(ix);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0},q:{value:0},y0:{value:0},c:{value:new THREE.Color()},uf:{value:null},gr:{value:new THREE.Vector2(1,1)},go:{value:new THREE.Vector2(0,0)}},
   vertexShader:`attribute vec2 k;uniform float t,q,y0;uniform sampler2D uf;uniform vec2 gr,go;varying float a;varying vec2 e;
void main(){bool auf=position.z>1.5;float z=auf?position.z-2.:position.z;e=vec2(k.x,auf?-1.:k.y);vec3 C=cameraPosition,p;
if(auf){float T=t*2.6+z*7.,s=floor(T),f=T-s;vec2 h=fract(position.xy+vec2(s*.618,s*.414)),x=C.xz+(h-.5)*13.;float u=texture2D(uf,(x-go)/gr).r*10.-1.;p=vec3(x.x,y0+(u>0.&&y0<.1?-.245:.02),x.y);float r=.02+f*.075;p.xz+=vec2(k.x,k.y*2.-1.)*r;e=vec2(k.x,k.y*2.-1.)*1.0;a=(1.-f)*.7*step(z,q)+2.;}
else{vec2 B=vec2(17.);vec2 w=mod(position.xy*B-C.xz+vec2(t*1.3,t*.5),B)-B*.5+C.xz;float H=8.,y=mod(z*H-t*(10.5+fract(position.x*31.)*3.),H)-2.6+C.y,d=length(w-C.xz);vec2 s=normalize(vec2(C.z-w.y,w.x-C.x)+1e-4);float b=.0036+d*.0009,L=.34+fract(position.y*17.)*.3;p=vec3(w.x,y,w.y)+vec3(s.x,0.,s.y)*k.x*b+vec3(.075,-1.,.03)*k.y*L*-1.;a=.5*smoothstep(.5,1.7,d)*smoothstep(8.6,5.,d)*step(fract(position.x*53.+position.y*29.),q)*step(y0-.3,y);}
gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform vec3 c;varying float a;varying vec2 e;void main(){float A=a;if(A>1.5){float r=length(e);A=(A-2.)*smoothstep(.62,.8,r)*smoothstep(1.,.85,r);}else A*=(1.-e.x*e.x)*smoothstep(0.,.25,e.y)*smoothstep(1.,.6,e.y);if(A<.01)discard;gl_FragColor=vec4(c,A);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
  const e=this.rgn=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=7;e.visible=false;this.sz.add(e);return e};
 EGO.regen=function(){const an=REN.rn>.05&&!Z.lvl&&!dach(),e=this.rgn||(an?this.regenBau():null);if(!e)return;e.visible=an;if(!an)return;const u=e.material.uniforms;u.t.value=REN.t%3600;u.q.value=clamp(REN.rn*(REN.spar>1?.55:1),0,1);u.y0.value=S.fz*EH;const l=.25+this.hell*.75;u.c.value.setRGB(.62*l,.7*l,.77*l);u.uf.value=this.was.uniforms.uf.value;u.gr.value=this.was.uniforms.gr.value;u.go.value=this.was.uniforms.go.value}}
// Treibholz: krumme, ausgeblichene Äste aus echter Holzmaserung statt glatter Rollen
{const t0=EGO.teil0;EGO.teil0=function(id,v,fern){if(id!=='treibh'||!FOTO.da)return t0.call(this,id,v,fern);const N=new Netz(),r=RNG(61+v*7),ast=(a,b,r0,r1,bi,n=7)=>{const m=[(r()-.5)*bi,r()*bi*.5,(r()-.5)*bi],P0=t=>{const w=Math.sin(t*Math.PI);return a.map((q,i)=>q+(b[i]-q)*t+m[i]*w+(i===1?Math.sin(t*9+r0*90)*.008:Math.sin(t*7+i)*.012))},R0=t=>(r0+(r1-r0)*t)*(1+.16*Math.sin(t*11+r0*70));for(let k=0;k<n;k++){const c=.92+.16*Math.sin(k*2.3+v);N.rohr(P0(k/n),P0((k+1)/n),R0(k/n),R0((k+1)/n),8,[c*2.3,c*2.25,c*2.15])}for(const[t,s]of[[0,-1],[1,1]]){const e=P0(t),g=P0(t-s*.05),d=e.map((q,i)=>q+(q-g[i])*.12);N.rohr(e,d,R0(t),.004,8,[2.7,2.5,2.2])}return P0};
  const A=ast([-.68,.07,-.14],[.62,.1,.12],.085,.045,.2),B=ast([-.42,.06,.3],[.38,.15,-.2],.05,.024,.16);ast(A(.62),[.34,.4,-.12],.03,.008,.1,5);ast(A(.36),[-.36,.27,.12],.022,.006,.08,4);ast(B(.7),[.5,.3,-.34],.018,.005,.08,4);return[{g:N.fertig(),s:M3.treibR||(M3.treibR=FOTO.rinde('totholz',1.5))}]};
 for(const k of Object.keys(M3))if(/^treibh/.test(k))delete M3[k];}
