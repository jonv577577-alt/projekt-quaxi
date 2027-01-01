// Restlicht: Hügel, Täler und Berge. Die Regeln der Welt rechnen weiter auf der Karte, die Höhe kommt im Bild dazu:
// Alles, was gezeichnet wird, hebt sich um die Geländehöhe an seiner Stelle, abzüglich der Höhe unter den eigenen Füßen.
'use strict';
// Farben des Bodens aus der Ferne: Fels grau statt violett, Schnee kühl statt cremefarben
const FERNF=k=>k===G.ROCK?[102,97,92]:k===G.SNOW?[178,196,222]:k===G.FOREST?[72,94,50]:k===G.GRASS?[98,126,60]:GR[k]&&GR[k][2]||[90,90,80];
const RL={C:4,/* Meter je Stützpunkt */S:null,H:null,n:0,an:1,hk:0,U:{T:{value:null},P:{value:null},M:[{value:0},{value:1},{value:2}]},
 // Höhe an einer Stelle in Metern (Felder), genau wie im Grafikprogramm
 h(x,y){const H=this.H,n=this.n;if(!H)return 0;x=x/this.C-.5;y=y/this.C-.5;const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,q=(i,j)=>H[clamp(j,0,n-1)*n+clamp(i,0,n-1)];return(q(a,b)*(1-u)+q(a+1,b)*u)*(1-v)+(q(a,b+1)*(1-u)+q(a+1,b+1)*u)*v},
 da(){return this.an&&this.H&&this.S===S.over&&!S.in&&!S.wo&&!Z.lvl},
 // Wie weit reicht ein Blick oder Schuss, bis er den Boden trifft (Meter)? w Richtung, n Neigung, h Höhe über den eigenen Füßen
 strecke(x,y,w,n,h,von,bis){const t=Math.tan(n);if(!this.da()||S.fz)return t<0?clamp(h/-t,von,bis):bis;const c=Math.cos(w),s=Math.sin(w);let d=0,a=h;while(d<bis){const q=d<8?.4:d<40?1:2.5,e=d+q,b=h+t*e-this.d(x+c*e,y+s*e);if(b<=0)return clamp(d+q*a/Math.max(1e-4,a-b),von,bis);d=e;a=b;if(b>90)break}return bis},
 // Höhe unter der Kamera. Hoch in der Luft gleitet man über die Buckel hinweg, statt jedem zu folgen
 unten(){const x=P.x/T,y=P.y/T,h=this.h(x,y),f=typeof fliegt==='function'&&fliegt()?S.heli.h:typeof MIT==='object'&&MIT.an&&MIT.art==='heli'?SPR.h:0/* beim Springen und am Fallschirm trägt SPR.h die wahre Höhe, siehe ankunft.js */,k=clamp((f-2)/9,0,1);if(!k){this.hg=null;return h}let m=h;for(let i=0;i<8;i++){const a=i*TAU/8;m+=this.h(x+Math.cos(a)*45,y+Math.sin(a)*45)+this.h(x+Math.cos(a)*22,y+Math.sin(a)*22)}m/=17;return Math.max(lerp(h,m,k),h+1.8-f)},
 // Verdeckt ein Hügel die Sicht zwischen zwei Köpfen?
 frei(ax,ay,bx,by){const l=hyp(bx-ax,by-ay);if(l<9||!this.da())return true;const a=this.h(ax,ay)+1.6,b=this.h(bx,by)+1.5,n=Math.min(12,Math.ceil(l/6));for(let i=1;i<n;i++){const t=i/n;if(this.h(ax+(bx-ax)*t,ay+(by-ay)*t)>a+(b-a)*t)return false}return true},
 // Unterschied zu den eigenen Füßen
 d(x,y){return this.da()?this.h(x,y)-this.hk:0},
 // Höhenunterschied zwischen zwei Stellen (Karteneinheiten), für alles, was durch die Luft fliegt
 st(a,b,c,d){return this.da()&&!S.fz?this.h(c/T,d/T)-this.h(a/T,b/T):0},
 // Bilder außerhalb der Welt (Figur im Inventar, Baumbilder für die Ferne) kennen kein Gelände
 ohne(f){const p=this.U.P.value,y=p?p.y:0;if(p)p.y=0;try{return f()}finally{if(p)p.y=y}},
 // Weiches Rauschen
 ra(x,y,s){const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,f=t=>t*t*t*(t*(t*6-15)+10),U=f(u),V=f(v),q=(i,j)=>hash(i,j,s);return(q(a,b)*(1-U)+q(a+1,b)*U)*(1-V)+(q(a,b+1)*(1-U)+q(a+1,b+1)*U)*V},
 // Entfernung zum nächsten markierten Feld (in Stützpunkten), auf Wunsch mit dessen Nummer
 weit(m,n,id){const d=new Float32Array(n*n),r=Math.SQRT2;for(let i=0;i<n*n;i++)d[i]=m[i]?0:1e6;const z=(i,j,c)=>{const e=d[j]+c;if(e<d[i]){d[i]=e;if(id)id[i]=id[j]}};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;if(x)z(i,i-1,1);if(y){z(i,i-n,1);if(x)z(i,i-n-1,r);if(x<n-1)z(i,i-n+1,r)}}
  for(let y=n-1;y>=0;y--)for(let x=n-1;x>=0;x--){const i=y*n+x;if(x<n-1)z(i,i+1,1);if(y<n-1){z(i,i+n,1);if(x<n-1)z(i,i+n+1,r);if(x)z(i,i+n-1,r)}}return d},
 bau(z){const C=this.C,n=this.n=Math.ceil(z.w/C),N=n*n,nass=new Uint8Array(N),fest=new Uint8Array(N),kalt=new Float32Array(N),H=new Float32Array(N),s=(z.seed||S.seed||7)&1023;
  const eben=new Uint8Array(O.length);O.forEach((o,k)=>{if(o&&(o.wall||o.use==='door'||o.offen)&&!/^h(wall|hart|kohle|erz|gold)$/.test(o.id))eben[k]=1});
  const FB=this.FB=new Uint8Array(N*4),fr=new Float32Array(N),fg=new Float32Array(N),fb=new Float32Array(N),wald=new Uint8Array(N),baum=new Uint8Array(O.length),gr=Array.from({length:32},(_,k)=>FERNF(k));O.forEach((o,k)=>{if(o&&/^(oak|pine|eistanne|palme)$/.test(o.id))baum[k]=1});
  for(let y=0;y<z.h;y++){const J=(y>>2)*n;for(let x=0;x<z.w;x++){const i=y*z.w+x,k=J+(x>>2),g=z.g[i],F=gr[g];fr[k]+=F[0];fg[k]+=F[1];fb[k]+=F[2];if(baum[z.o[i]])wald[k]++;if(g===G.WATER)nass[k]=1;else if(g===G.SNOW||g===G.ROCK)kalt[k]+=1/16;const o=z.o[i];if(o&&eben[o])fest[k]=1}}
  for(const i in z.mb||{})fest[(i/z.w>>2)*n+(i%z.w>>2)]=1;
  for(const p of z.poi||[]){if(!p.w)continue;for(let y=(p.y>>2)-1;y<=(p.y+p.h>>2)+1;y++)for(let x=(p.x>>2)-1;x<=(p.x+p.w>>2)+1;x++)if(x>=0&&y>=0&&x<n&&y<n&&!nass[y*n+x])fest[y*n+x]=1}
  // Gebirge dort, wo Schnee und Fels liegen; der Übergang ist weich
  const wd=this.weit(nass,n),weich=(q,R)=>{const t=new Float32Array(N),k2=new Float32Array(N);for(let y=0;y<n;y++){let a=0;for(let x=-R;x<n;x++){if(x+R<n)a+=q[y*n+x+R];if(x-R-1>=0)a-=q[y*n+x-R-1];if(x>=0)t[y*n+x]=a/(2*R+1)}}for(let x=0;x<n;x++){let a=0;for(let y=-R;y<n;y++){if(y+R<n)a+=t[(y+R)*n+x];if(y-R-1>=0)a-=t[(y-R-1)*n+x];if(y>=0)k2[y*n+x]=a/(2*R+1)}}return k2},k2=weich(kalt,10),/* Wälder stehen eher in den Tälern und an den Hängen, die Kuppen bleiben frei */wl=weich(wald,7);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;if(nass[i])continue;const X=x*C,Y=y*C,a=this.ra(X/420,Y/420,s+1),b=this.ra(X/170+9,Y/170+3,s+2),c=this.ra(X/62,Y/62,s+3),r=1-Math.abs(this.ra(X/260+5,Y/260+1,s+4)*2-1),u=clamp(wd[i]/34,0,1),uf=u*u*(3-2*u),w=clamp(wd[i]/9,0,1);
   H[i]=(1.2+c*1.6)*w*w*(3-2*w)+uf*(a*a*30+b*9+c*2.2+k2[i]*(r*r*46+10))*(1.1-.5*clamp(wl[i]*1.1,0,1))}
  // Häuser, Orte und Basen stehen auf ebenem Grund: jede zusammenhängende Fläche bekommt eine Höhe
  const id=new Int32Array(N).fill(-1),HF=[],st=[];for(let i=0;i<N;i++){if(!fest[i]||id[i]>=0)continue;const k=HF.length;let sum=0,m=0,mi=1e9,nw=1e9;id[i]=k;st.push(i);while(st.length){const j=st.pop(),x=j%n,y=j/n|0;sum+=H[j];m++;if(H[j]<mi)mi=H[j];if(wd[j]<nw)nw=wd[j];for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const X=x+a,Y=y+b;if(X<0||Y<0||X>=n||Y>=n)continue;const q=Y*n+X;if(fest[q]&&id[q]<0){id[q]=k;st.push(q)}}}HF.push(nw<3?mi:sum/m)}
  this.H0=H.slice();this.eb=eben;const FH=this.FH=new Float32Array(N);for(let i=0;i<N;i++)if(fest[i])FH[i]=HF[id[i]];const fd=this.weit(fest,n,id);for(let i=0;i<N;i++){if(id[i]<0||fd[i]>11)continue;const t=clamp((fd[i]-1.6)/9.4,0,1),q=t*t*(3-2*t);let h=lerp(HF[id[i]],H[i],q);if(nass[i])h=0;H[i]=h}
  // Einmal glätten, das Ufer bleibt unten
  for(let l=0;l<2;l++){const T=H.slice();for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){const i=y*n+x;if(nass[i]||fest[i])continue;H[i]=(T[i]*4+T[i-1]+T[i+1]+T[i-n]+T[i+n])/8}}
  // Farben für den Blick über die ganze Insel; die vierte Zahl sagt, wie dicht der Wald steht (0 = Wasser)
  const wq=new Float32Array(N);for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){let a=0;for(let b=-1;b<2;b++)for(let c=-1;c<2;c++)a+=wald[(y+b)*n+x+c];wq[y*n+x]=a/9}
  for(let i=0;i<N;i++){const w=nass[i]?0:clamp(wq[i]*1.15+(wald[i]?.12:0)-.08,0,1),q=nass[i]?[16,72,98]:[lerp(fr[i]/16,kalt[i]>.4?74:44,w*.86),lerp(fg[i]/16,kalt[i]>.4?92:66,w*.86),lerp(fb[i]/16,kalt[i]>.4?88:28,w*.86)];FB[i*4]=q[0];FB[i*4+1]=q[1];FB[i*4+2]=q[2];FB[i*4+3]=nass[i]?0:60+w*195}
  this.H=H;this.S=z;this.nass=nass;this.fest=fest;this.wd=wd;
  if(this.U.T.value)this.U.T.value.dispose();const D=new Uint16Array(N);for(let i=0;i<N;i++)D[i]=this.halb(H[i]);const t=new THREE.DataTexture(D,n,n,1028,THREE.HalfFloatType);t.magFilter=t.minFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.generateMipmaps=false;t.needsUpdate=true;this.U.T.value=t;
  if(this.ft)this.ft.dispose();const f=this.ft=new THREE.DataTexture(FB,n,n);f.colorSpace=THREE.SRGBColorSpace;f.minFilter=THREE.LinearMipmapLinearFilter;f.magFilter=THREE.LinearFilter;f.generateMipmaps=true;f.anisotropy=4;f.needsUpdate=true;if(this.fm)this.fm.material.uniforms.m.value=f},
 // Die ganze Insel bis zum Horizont, in einem einzigen Zeichenaufruf: ein Fächer rund um die Kamera, dessen Punkte der Geländehöhe folgen
 fernBau(){const RI=64,SE=240,p=[],ix=[];for(let j=0;j<=RI;j++){const r=146*Math.pow(19,j/RI);for(let i=0;i<=SE;i++){const a=i/SE*TAU;p.push(Math.cos(a)*r,0,Math.sin(a)*r)}}for(let j=0;j<RI;j++)for(let i=0;i<SE;i++){const a=j*(SE+1)+i,b=a+SE+1;ix.push(a,a+1,b,a+1,b+1,b)}const VF=ix.length;/* dazu das Wasser zwischen naher Welt und Ferne, für den Blick von oben (y=1 heißt: immer Wasser) */{const o=p.length/3,Q=6;for(let j=0;j<=Q;j++)for(let i=0;i<=60;i++){const a=i/60*TAU,r=j/Q*196;p.push(Math.cos(a)*r,1,Math.sin(a)*r)}for(let j=0;j<Q;j++)for(let i=0;i<60;i++){const a=o+j*61+i,b=a+61;ix.push(a,a+1,b,a+1,b+1,b)}}this.vf=VF;this.va=ix.length;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);const L=WSI.licht,m=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{m:{value:this.ft},lh:L.h,lb:L.b,ls:L.s,lr:EGO.him.uniforms.s,f0:L.n,f1:L.f,fc:L.c,hc:{value:new THREE.Color()},oz:EGO.was.uniforms.o,wl:EGO.was.uniforms.l},
   vertexShader:RL.kopf+`uniform sampler2D m;varying vec3 vw;varying float vf,vn;
void main(){vec2 q=position.xz+rlK.xy;float r=length(position.xz),w=max(texture2D(m,q*rlP.x).a*1.31-.31,0.);vec3 p=vec3(q.x,rlH(q)-rlP.z-.5*(1.-smoothstep(150.,190.,r))-.25+w*7.*smoothstep(150.,240.,r),q.y);vn=position.y;if(vn>.5)p.y=-rlP.z-.34;vw=p;vec4 e=viewMatrix*vec4(p,1.);vf=-e.z;gl_Position=projectionMatrix*e;}`,
   fragmentShader:RL.kopf+`uniform sampler2D m;uniform vec3 lh,lb,ls,lr,fc,hc,oz;uniform float f0,f1,wl;varying vec3 vw;varying float vf,vn;
float H2(vec2 p){return fract(sin(dot(floor(p),vec2(12.9898,78.233)))*43758.5453);}float N2(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H2(p),H2(p+vec2(1.,0.)),f.x),mix(H2(p+vec2(0.,1.)),H2(p+vec2(1.,1.)),f.x),f.y);}
void main(){vec2 u=vw.xz*rlP.x;vec4 t=texture2D(m,u);float w=max(t.a*1.31-.31,0.);vec3 V=normalize(cameraPosition-vw);vec3 c;
if(vn>.5)t=vec4(.0052,.0648,.1221,0.);if(t.a<.1){/* See und Meer: Himmel spiegelt sich, je flacher der Blick, desto heller */float f=pow(1.-max(V.y,0.),4.);float we=H2(vw.xz/vec2(9.,4.))*.03;vec3 R=reflect(-V,normalize(vec3(we,1.,we)));float gl=pow(max(dot(R,lr),0.),180.);/* am Rand der nahen Welt genau wie das Wasser dort */float na=1.-smoothstep(150.,620.,vf);c=mix(mix(t.rgb*(lh*.55+ls*.22),vec3(.035,.17,.2)*wl*vec3(.62,.74,.82),na),mix(hc,oz,mix(.12,.75,na))*vec3(.62,.74,.83),clamp(.06+f*mix(.62,.9,na),0.,.7))+ls*gl*.5;}
else{float e=4.;vec2 g=vec2(rlH(vw.xz+vec2(e,0.))-rlH(vw.xz-vec2(e,0.)),rlH(vw.xz+vec2(0.,e))-rlH(vw.xz-vec2(0.,e)))/(2.*e);float k=mix(.86,1.14,N2(vw.xz/3.7));g+=(vec2(N2(vw.xz/4.3),N2(vw.zx/4.9+7.))-.5)*w*1.5*(1.-smoothstep(200.,900.,vf));vec3 b=t.rgb;/* Fels und Schnee: scharfe Kanten statt verwischter Flecken. Schnee bleibt auf flachen Stellen liegen, steile Wände sind kahl */
/* Wiesen mal saftig, mal trocken */float wg=smoothstep(.01,.09,b.g-max(b.r,b.b))*(1.-w*.6);b=mix(b,b*vec3(1.3,.93,.72)+vec3(.012,.004,0.),wg*(.35+.65*N2(vw.xz/47.+5.)));float hi=max(b.r,max(b.g,b.b)),ne=(1.-smoothstep(.12,.34,(hi-min(b.r,min(b.g,b.b)))/max(hi,.01)))*(1.-w);if(ne>.01){float r1=N2(vw.xz/21.+3.),r2=N2(vw.zx/8.+9.),r3=N2(vw.xz/3.1),na2=1.-smoothstep(500.,1500.,vf);vec2 q=vec2(N2((vw.xz+vec2(3.,0.))/11.)-N2((vw.xz-vec2(3.,0.))/11.),N2((vw.xz+vec2(0.,3.))/11.)-N2((vw.xz-vec2(0.,3.))/11.));float sn=smoothstep(.06,.5,hi)+(r1*.5+r2*.35+r3*.15-.5)*.95-smoothstep(.35,1.1,length(g))*.55;sn=smoothstep(.5-.07-.2*(1.-na2),.5+.07+.2*(1.-na2),sn);vec3 fel=mix(vec3(.085,.082,.085),vec3(.21,.195,.18),r2*.6+r3*.4);b=mix(b,mix(fel,vec3(.66,.71,.78),sn),ne);g+=q*mix(.95,.3,sn)*ne*na2;}
vec3 n=normalize(vec3(-g.x*1.7,1.,-g.y*1.7));float d=max(dot(n,lr),0.);/* Schnee blendet aus der Ferne nicht */b*=mix(1.,.88,smoothstep(.45,.8,min(b.r,b.b)));/* einzelne Kronen */float kr=smoothstep(.25,.8,N2(vw.xz/2.6)*.65+N2(vw.zx/6.1+3.)*.35)*w;b*=1.-.42*kr*(1.-smoothstep(260.,1100.,vf));float st=smoothstep(.42,.75,length(g))*(1.-w);b=mix(b,vec3(.20,.19,.17),st*.8);c=b*(mix(lb,lh,.5+.5*n.y)*1.05+ls*d*1.15+hc*.07)*mix(1.,k,.6);}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
/* Dunst in genau der Farbe, die der Himmel am Horizont hat */gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(hc,vec3(.25,.33,.36)*(.25+length(hc)*.5),.38),smoothstep(f0,f1,vf));
#include <colorspace_fragment>
}`});const e=this.fm=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=1.4;EGO.sz.add(e);return e},
 // Neu gebaut: Der Grund darunter wird eingeebnet, der Hang ringsum läuft weich darauf zu
 ebne(L){const n=this.n,F=this.fest,neu=new Set();for(const[x,y]of L){const k=(y>>2)*n+(x>>2);if(x>=0&&y>=0&&x>>2<n&&y>>2<n&&!F[k]&&!this.nass[k])neu.add(k)}if(!neu.size)return;let x0=n,x1=0,y0=n,y1=0;
  for(const k of neu){const x=k%n,y=k/n|0;let h=null;for(let b=-1;b<2&&h===null;b++)for(let a=-1;a<2;a++){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<n&&Y<n&&F[Y*n+X]){h=this.FH[Y*n+X];break}}this.FH[k]=h===null?this.H[k]:h;F[k]=1;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const R=11,Q=[];for(let y=Math.max(0,y0-2*R);y<=Math.min(n-1,y1+2*R);y++)for(let x=Math.max(0,x0-2*R);x<=Math.min(n-1,x1+2*R);x++)if(F[y*n+x])Q.push(x,y);const D=this.U.T.value.image.data;
  for(let y=Math.max(0,y0-R);y<=Math.min(n-1,y1+R);y++)for(let x=Math.max(0,x0-R);x<=Math.min(n-1,x1+R);x++){const i=y*n+x;if(this.nass[i])continue;let b=1e9,h=0;for(let q=0;q<Q.length;q+=2){const d=(Q[q]-x)**2+(Q[q+1]-y)**2;if(d<b){b=d;h=this.FH[Q[q+1]*n+Q[q]]}}b=Math.sqrt(b);if(b>R)continue;const t=clamp((b-1.6)/9.4,0,1);this.H[i]=lerp(h,this.H0[i],t*t*(3-2*t));D[i]=this.halb(this.H[i])}
  this.U.T.value.needsUpdate=true},
 neu:[],mbn:-1,
 schau(){const z=S.over;if(!this.H||this.S!==z)return;const L=this.neu;this.neu=[];const n=z.mb?Object.keys(z.mb).length:0;if(n!==this.mbn){this.mbn=n;for(const i in z.mb||{})L.push([i%z.w,i/z.w|0])}if(L.length)this.ebne(L)},
 // Zahl als 16-Bit-Kommazahl
 halb(v){const f=this.f32||(this.f32=new Float32Array(1)),u=this.u32||(this.u32=new Uint32Array(f.buffer));f[0]=v;const x=u[0],e=((x>>>23)&255)-112;if(e<=0)return 0;return((x>>>16)&0x8000)|(e<<10)|((x>>>13)&1023)},
 takt(){const U=this.U;if(S.over&&this.an&&(this.S!==S.over||!this.H))this.bau(S.over);if(!U.P.value){U.P.value=new THREE.Vector3();U.K={value:new THREE.Vector3()}}const an=this.da();this.hk=an?this.unten():0;U.P.value.set(an?1/(this.n*this.C):0,an?1:0,this.hk);/* Im Fahrzeug bleibt alles im Umkreis starr: Sitz, Körper, Anzeigen folgen nicht einzeln dem Hang */const fa=typeof faehrt==='function'&&faehrt()||typeof MIT==='object'&&MIT.an,hi=fa&&(fliegt()?S.heli.h:MIT.an&&MIT.art==='heli'?SPR.h:0);U.K.value.set(P.x/T,P.y/T,fa?hi>2?6:3.2:0)}};
window.RLF={uni(s,m){const U=RL.U;if(!U.P.value){U.P.value=new THREE.Vector3();U.K={value:new THREE.Vector3()}}if(!U.T.value){const t=new THREE.DataTexture(new Uint16Array(1),1,1,1028,THREE.HalfFloatType);t.needsUpdate=true;U.T.value=t}Object.assign(s.uniforms,{rlT:U.T,rlP:U.P,rlK:U.K,rlM:U.M[m.userData&&m.userData.rl||0]})},
 kugel(k){if(!RL.da())return;const K=RL.U.K.value;if(K.z>.5&&hyp(k.center.x-K.x,k.center.z-K.y)<K.z){k.radius+=3;return}k.center.y+=RL.d(k.center.x,k.center.z);k.radius+=Math.min(12,k.radius*.4)}};
RL.kopf=`uniform sampler2D rlT;uniform vec3 rlP,rlK;uniform float rlM;float rlH(vec2 p){return texture2D(rlT,p*rlP.x).r;}\n`;
{const K=THREE.ShaderChunk;
 // Farbstimmung für das ganze Bild: gedecktes Grün, kräftigere Tiefen, kühle Schatten und warmes Licht statt bunter Spielzeugfarben
 K.tonemapping_fragment+=`
#ifdef TONE_MAPPING
{vec3 c=gl_FragColor.rgb;float l=dot(c,vec3(.2126,.7152,.0722)),gr=clamp((c.g-max(c.r*.96,c.b))/(c.g+.004),0.,1.);c=mix(c,vec3(l)*vec3(1.05,1.,.90),clamp(.13+gr*.62,0.,.62));c*=mix(1.,.90,gr);
vec3 s=sqrt(max(c,0.));s=mix(s,s*s*(3.-2.*s),.26*smoothstep(.015,.16,l));s+=.012*(1.-smoothstep(0.,.05,l))*smoothstep(0.,.004,l);c=s*s;float t=smoothstep(.0,.42,l);c*=mix(vec3(.90,.98,1.10),vec3(1.045,1.,.935),t);gl_FragColor.rgb=c;}
#endif
`;
}
{const K=THREE.ShaderChunk,orig=`
#ifdef USE_INSTANCING
 vec3 rlO=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz;
#else
 vec3 rlO=modelMatrix[3].xyz;
#endif
`;
 // Alles folgt dem Hang Punkt für Punkt, so steht jeder Baum und jeder Wagen satt auf dem Boden. Nur was die Kamera trägt (Hände, Waffe), bleibt liegen
 K.uv_pars_vertex=RL.kopf+'float rlDy=0.;\n'+K.uv_pars_vertex;
 K.defaultnormal_vertex+=`
if(rlP.y>.5&&rlM<1.5){${orig} if(rlM>.5||dot(rlO.xz,rlO.xz)<.01){vec4 rq=vec4(transformed_rl(),1.);
#ifdef USE_INSTANCING
 rq=instanceMatrix*rq;
#endif
 vec2 rp=(modelMatrix*rq).xz;vec2 rg=vec2(rlH(rp+vec2(2.,0.))-rlH(rp-vec2(2.,0.)),rlH(rp+vec2(0.,2.))-rlH(rp-vec2(0.,2.)))*.25;transformedNormal-=(viewMatrix*vec4(rg.x,0.,rg.y,0.)).xyz*dot(transformedNormal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz);}}`;
 K.defaultnormal_vertex=K.defaultnormal_vertex.replace('transformed_rl()','position');
 K.project_vertex=K.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;',`if(rlP.y>.5&&rlM<1.5){${orig} bool ei=rlM>.5||dot(rlO.xz,rlO.xz)<.01;vec2 rp=(modelMatrix*mvPosition).xz;
#ifndef USE_INSTANCING
 if(!ei&&rlO.y>1.5)rp=rlO.xz;
#endif
 rlDy=rlH(rp)-rlP.z;
#ifndef USE_INSTANCING
 if(!ei)rlDy*=smoothstep(max(.9,rlK.z),max(2.2,rlK.z+1.2),distance(rlO.xz,rlK.xy));
#endif
#ifdef USE_SKINNING
 if(ei&&rlK.z>.5)rlDy*=smoothstep(rlK.z*.66,rlK.z*.66+.4,distance(rp,rlK.xy));
#endif
}
mvPosition = modelViewMatrix * mvPosition;mvPosition.xyz+=(viewMatrix*vec4(0.,rlDy,0.,0.)).xyz;`);
 K.worldpos_vertex=K.worldpos_vertex.replace('worldPosition = modelMatrix * worldPosition;','worldPosition = modelMatrix * worldPosition;\n\tworldPosition.y+=rlDy;')}

// Einhängen: vor jedem Bild die Höhe unter den Füßen, dazu Wasser, Lampen, Himmel und Ferne
function reliefAn(){
 {const f0=figurBild;figurBild=function(){return RL.ohne(f0)}}
 // Regentropfen schlagen auf dem Hang auf, nicht auf einer gedachten Ebene
 {const b0=EGO.regenBau;EGO.regenBau=function(){const e=b0.call(this),m=e.material;m.vertexShader=RL.kopf+m.vertexShader.replace('p=vec3(x.x,y0+','p=vec3(x.x,(rlP.y>.5?rlH(x)-rlP.z:0.)+y0+');return e}}
 {const h0=EGO.himmel;EGO.himmel=function(){h0.call(this);this.him.vertexShader='varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.999999;}';const f=this.him.fragmentShader;this.him.uniforms.fe={value:0};this.him.fragmentShader='uniform float fe;'+f.replace('if(d.y<.17){','if(d.y<.17&&fe<.5){').replace('gl_FragColor=vec4(c,1.);','if(fe>.5){/* Dunst über dem Meer */c=mix(c,mix(h,vec3(.25,.33,.36)*(.25+length(h)*.5),.38),1.-smoothstep(0.,.085,d.y));}gl_FragColor=vec4(c,1.);')}}
 const so=setObj;setObj=function(i,o,...q){const r=so(i,o,...q);if(o&&RL.eb&&Z===RL.S&&RL.eb[typeof o==='string'?OID[o]:o])RL.neu.push([i%Z.w,i/Z.w|0]);return r};if(typeof MOD==='object'){const s0=MOD.setz;MOD.setz=function(...a){const r=s0.apply(this,a);RL.schau();return r}}const u0=update;let zt=0;update=function(dt){u0(dt);if((zt+=dt)>.7){zt=0;RL.schau()}};
 const d0=EGO.draw;EGO.draw=function(dt){RL.takt();return d0.call(this,dt)};
 const l0=EGO.licht;EGO.licht=function(){l0.call(this);if(!RL.da())return;for(const p of this.pl)if(p.intensity>0)p.position.y+=RL.d(p.position.x,p.position.z);
  // Klare Luft: Bei gutem Wetter sieht man weit, Regen, Nebel und Nacht holen den Dunst zurück
  if(WSI.zuFuss()){const F=this.sz.fog,k=(1-REN.rn)*(1-nebelJetzt())*WSI.auf*clamp((this.hell-.3)/.5,0,1);F.far=lerp(F.far,2300,k*k*k);F.near=lerp(F.near,60,k)}};
 const h0=EGO.hand;EGO.hand=function(dt){h0.call(this,dt);if(this.wm)this.wm.position.y=-.26-RL.hk;const an=RL.da()&&WEIT.an&&WSI.A;if(an&&!RL.fm&&RL.ft)RL.fernBau();if(RL.fm){RL.fm.visible=!!an;const oben=an&&WSI.hoch();this.him.uniforms.fe.value=an&&WSI.zuFuss()||oben?1:0;RL.fm.geometry.setDrawRange(0,oben?RL.va:RL.vf);WEIT.f.see.visible=!oben;if(an){RL.fm.material.uniforms.hc.value.copy(this.him.uniforms.h.value);WEIT.f.see.position.y-=RL.hk}}};
 const s0=EGO.start;EGO.start=function(){const vor=this.da,r=s0.call(this);if(r&&!vor&&this.k){this.k.far=3400;this.son.shadow.normalBias=.12;this.k.updateProjectionMatrix()}return r}}
{const l0=los;los=function(a,b,c,d){return l0(a,b,c,d)&&RL.frei(a/T,b/T,c/T,d/T)}}

