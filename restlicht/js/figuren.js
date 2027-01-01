// Restlicht 3D: echte Menschen. Körper, Kleidung und Haare stammen aus den freien Grunddaten von MakeHuman (CC0) und werden hier bewegt und eingefärbt.
'use strict';
// Reihenfolge der Knochen: 0 Hüfte, 1 Bauch, 2 Brust, 3 Hals, 4 Kopf, 5–7 linker Arm, 8–10 rechter Arm, 11–13 linkes Bein, 14–16 rechtes Bein
const FELTERN=[-1,0,1,2,3,2,5,6,2,8,9,0,11,12,0,14,15];
const LEUTE3={sets:{},n:0,da:false,fehl:0,
  laden(){if(this.los)return this.los;const hol=async n=>{const V='?v='+(document.documentElement.dataset.v||''),b=await(await fetch('bilder/'+n+'.bin'+V)).arrayBuffer(),l=new DataView(b).getUint32(0,true),k=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,l)));let o=4+l;const N=k.n,nim=(T,c)=>{const a=new T(b,o,c);o+=a.byteLength;return a};
      const p=nim(Int16Array,N*4),P3=new Float32Array(N*3);for(let i=0;i<N;i++)for(let a=0;a<3;a++)P3[i*3+a]=p[i*4+a]/32767*k.s[a];const no=nim(Int8Array,N*4),uv=nim(Uint16Array,N*2),j=nim(Uint8Array,N*4),w=nim(Uint8Array,N*4),z=nim(Uint8Array,N);o=o+3&~3;const ix=nim(Uint16Array,k.i);o=o+3&~3;const fi=nim(Uint16Array,k.f||0);o=o+3&~3;const fp=nim(Int16Array,(k.f||0)*4),fn=nim(Int8Array,(k.f||0)*4);
      const A={position:new THREE.BufferAttribute(P3,3),normal:new THREE.BufferAttribute(no,4,true),uv:new THREE.BufferAttribute(uv,2,true),skinIndex:new THREE.BufferAttribute(j,4),skinWeight:new THREE.BufferAttribute(w,4,true),zo:new THREE.BufferAttribute(z,1)};
      // Zweite Handhaltung: die Faust, die etwas festhält. Alles andere teilt sie sich mit der lockeren Hand
      let F=null;if(k.f){const P4=P3.slice(),N4=no.slice();for(let i=0;i<k.f;i++){const v=fi[i];for(let a=0;a<3;a++){P4[v*3+a]=fp[i*4+a]/32767*k.s[a];N4[v*4+a]=fn[i*4+a]}}F={position:new THREE.BufferAttribute(P4,3),normal:new THREE.BufferAttribute(N4,4,true)}}
      const t=await fotoBild('bilder/'+n+'.webp'+V);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;this.sets[n]={A,F,ix,k,t,g:new Map(),inv:k.g.map(q=>new THREE.Matrix4().makeTranslation(-q[0],-q[1],-q[2]))};this.n++};
    return this.los=Promise.all(['jacke','hemd','latz','frau'].map(hol)).then(()=>{this.da=true}).catch(e=>{this.fehl=1})},
  // Aus einem Satz die passenden Teile zusammenstellen; alle Fassungen teilen sich dieselben Punkte
  geo(set,teile,fern,faust){const s=this.sets[set],K=teile.join()+(fern?'f':'')+(faust&&s.F?'g':'');let g=s.g.get(K);if(g)return g;const Q=teile.map(t=>s.k.t[t]).filter(q=>q).map(q=>fern?[q[2],q[3]]:[q[0],q[1]]),I0=new Uint32Array(Q.reduce((n,q)=>n+q[1],0));let o=0;for(const[a,n]of Q){I0.set(s.ix.subarray(a,a+n),o);o+=n}g=new THREE.BufferGeometry();for(const a in s.A)g.setAttribute(a,faust&&s.F&&s.F[a]||s.A[a]);g.setIndex(new THREE.BufferAttribute(I0,1));s.g.set(K,g);return g}};
// Bild laden, das notfalls erst später kommt
function fotoBild(u,o={}){return new Promise((ok,nein)=>{const i=new Image();i.decoding='async';i.onload=()=>{const t=new THREE.Texture(i);t.colorSpace=o.roh?'':THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=o.an||4;t.needsUpdate=true;ok(t)};i.onerror=()=>nein(new Error('Bild fehlt: '+u));i.src=u})}
// ---------- Aussehen ----------
const F3ART={schlurf:['hemd','frau','jacke','hemd'],renner:['frau','hemd'],speier:['latz'],kriech:['hemd'],zarbeiter:['latz'],zbauer:['latz'],zpatient:['hemd','frau'],zpolizist:['jacke'],zsoldat:['jacke'],haendlerk:['latz'],pluend:['jacke','latz','hemd'],schuetze:['jacke'],frostling:['jacke'],glutling:['jacke']};
// Abgetragene Farben, damit nicht jeder Infizierte gleich aussieht
const F3COAT=[null,'#6d6a5c','#4d5a66','#7a5a4a','#5c6b52'],F3HOSE=[null,'#39404a','#4d4538','#2f3238','#54503f'];
function aussehen(k,n){const p=FPAL[k]||PAL[k]||PAL.p0,L=F3ART[k]||(p.lang?['frau']:['jacke']),set=L[n%L.length],fv=p.z&&k!=='zpolizist'&&k!=='zsoldat'&&k!=='frostling'&&k!=='glutling'?n%5:0;return{p,set,fv,K:set+fv+(p.lang&&set!=='frau'?'l':'')}}
function f3Teile(p,set){const T=['kleid','haut'],hut=p.visor?(p.helm?'helm':null):p.helm?(p.bauh?'bau':'helm'):p.cap?'kappe':p.beanie||p.fur?'muetze':null;if(p.visor)T.push('maske');if(hut)T.push(hut);if(hut!=='helm')T.push(p.lang||set==='frau'&&p.lang?'haar1':'haar0');if(p.scarf&&!p.z)T.push('schal');if(p.plate)T.push('weste');if(p.pack)T.push('pack');return T}
const F3HAUT=farb('#d9ad8c');
const RAUSCH=()=>M3.hautB||(M3.hautB=hautBild());
function leutStoff(A){const K='l3'+A.kk;if(M3[K])return M3[K];const{p,set,fv}=A,z=!!p.z,s=LEUTE3.sets[set],vg=z?.42:.56,f=(h,v=vg)=>{const a=vergrau(farb(h),v).map((q,i)=>q*(z?.8:.5*[1.04,1,.92][i])),l=a[0]*.3+a[1]*.55+a[2]*.15,k=z?1:Math.max(1,Math.min(3,.062/Math.max(l,.004)));/* Dunkler Stoff bleibt lesbar, statt schwarz zuzulaufen */return a.map(q=>q*(1+(k-1)*.8)+(z?0:.002))},m=M3[K]=new THREE.MeshPhongMaterial({map:s.t,specular:new THREE.Color('#ffffff'),shininess:20,alphaTest:.42,side:THREE.DoubleSide});
  const h=farb(p.skin||'#e9b48c').map((v,i)=>v/F3HAUT[i]),l=h[0]*.3+h[1]*.55+h[2]*.15,C=Array.from({length:21},()=>[.5,.5,.5]);C[0]=z?[lerp(h[0]/l,1,.6)*.5,lerp(h[1]/l,1,.6)*.54,lerp(h[2]/l,1,.6)*.56]:h.map((v,i)=>lerp(lerp(v,l,.58),1,.22)*[.90,.88,.86][i]);
  C[1]=f(z&&F3COAT[fv]||p.coat);C[2]=f(z&&F3HOSE[(fv*3)%5]||p.pants).map(v=>z?v:v*1.5+.012);C[3]=f(p.boot||'#2a2622').map(v=>v*1.5+.01);C[4]=f(p.hair||'#3a2a20');C[5]=f(z?p.belt||'#3a3028':p.pack?'#7d7258':'#6a5a44',z?vg:.3);C[6]=f(p.scarf||p.coat2);C[7]=f(p.helm||p.cap||p.beanie||p.hair);C[8]=f(p.plate||p.pad||p.coat3||'#666666',.4).map(v=>Math.min(v,.3)*.6);C[9]=f(z?p.pack||'#6b5030':['#77704e','#6b6a52','#7a6a50'][(parseInt(String(p.coat||'#0').slice(1),16)||0)%3],.3);C[12]=f(p.coat2);C[14]=farb(p.visor||'#2a3a40').map(v=>v*.5);C[16]=farb('#3a372b').map(v=>v*.8);C[20]=[1,1,1];
  const U={hB:{value:RAUSCH()},zf:{value:C.map(c=>new THREE.Vector3(...c))},kr:{value:z?1:0},ti:{value:new THREE.Vector3(1,1,1)},mu:{value:0},vs:{value:new THREE.Vector2(fv*.217,fv*.381)},km:{value:new THREE.Vector3(...s.k.km)},hf:{value:new THREE.Vector3(...f(p.hair||'#3a2a20'))},ma:{value:z||set==='frau'||p.lang?0:1},hu:{value:p.helm?3:p.cap?1:p.beanie||p.fur?2:0}};m.userData.U=U;
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,U);q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float zo;uniform vec3 zf[21];uniform vec3 km;uniform float mu;varying vec3 vF;varying float vZ;varying vec3 vO;varying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nint zi=int(zo+.5);vF=zf[zi];vZ=zo;vO=position;vP=normal;if(zi==4)transformed+=normal*.004;{/* Unterkiefer */float ky=position.y-km.y,kf=(1.-smoothstep(-.104,-.094,ky))*smoothstep(-.19,-.14,ky)*smoothstep(km.z,km.z+.05,position.z);transformed+=vec3(0.,-.011,-.004)*mu*kf;}');
    q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D hB;uniform float kr;uniform vec3 ti;uniform vec2 vs;uniform vec3 km,hf;uniform float hu,ma;varying vec3 vF;varying float vZ;varying vec3 vO;varying vec3 vP;float hGl,hHo;')
    .replace('#include <map_fragment>',`vec4 tx=texture2D(map,vMapUv);
{float haut=1.-step(.5,vZ),aug=step(19.5,vZ),mund=step(9.5,vZ)*(1.-step(10.5,vZ)),haar=step(3.5,vZ)*(1.-step(4.5,vZ)),zeug=step(4.5,vZ)*(1.-step(19.,vZ))*(1.-mund),sto=1.-clamp(haut+aug+mund+haar+zeug,0.,1.);
float glas=step(13.5,vZ)*(1.-step(14.5,vZ)),helm=step(6.5,vZ)*(1.-step(7.5,vZ));if(vZ>5.5&&vZ<6.5)sto=1.;
float kx=smoothstep(.3,.7,abs(vP.z)/(abs(vP.x)+abs(vP.z)+.001));vec2 a=vO.xy+vs,c=vec2(vO.z+.37,vO.y)+vs;vec4 g=mix(texture2D(hB,c*1.3),texture2D(hB,a*1.3),kx),f=mix(texture2D(hB,c*14.),texture2D(hB,a*14.),kx);
vec3 K=mix(tx.rgb*2.*vF,tx.rgb*vF,max(haut,max(aug,mund)));if(zeug>.5)K=vF*(.62+.5*f.b*(1.-glas)+.25*g.g);if(haar>.5){diffuseColor.a*=tx.a;if(hu>.5&&vO.y>km.y+.012)discard;}
float L=dot(tx.rgb,vec3(.33));hGl=.12+haut*.26+haar*.2+aug*.75+zeug*(.05+.17*step(2.5,hu)*helm)+glas*.7+step(2.5,vZ)*(1.-step(3.5,vZ))*.3;hHo=(L*(sto*.010+haut*mix(.0011,.0021,step(.01,kr))+haar*.0016)+f.b*(sto+zeug*(1.-glas))*.00035+f.g*haut*mix(.0003,.0006,step(.01,kr)));
K*=mix(1.,.74+.5*g.r,sto*.55+zeug*.4*(1.-glas));
if(haar>.5){float w=atan(vO.x,vO.z-km.z),h1=texture2D(hB,vec2(w*2.6,vO.y*.9)).b,h2=texture2D(hB,vec2(w*7.+.3,vO.y*2.1)).g;K=vF*(.45+1.15*h1)*(.7+.6*h2)*(.55+L*1.1)+vec3(.010,.008,.006)*h2;K*=mix(.62,1.,smoothstep(-.09,.05,vO.y-km.y));hHo+=(h1*.7+h2*.3)*.0007;}
if(helm>.5&&hu>.5&&hu<2.5){float w=atan(vO.x,vO.z-km.z),y=vO.y-km.y,r=length(vec2(vO.x,vO.z-km.z));
if(hu<1.5){/* Schirmmütze: sechs Stoffbahnen, Nähte, Ösen, abgesteppter Schirm */float u=fract(w*.95493+.5)-.5,s=abs(u)*r*1.047,vorn=step(.112,r)*step(0.,vO.z-km.z)*(1.-smoothstep(.02,.03,y)),na=(1.-smoothstep(.0006,.002,s))*(1.-vorn),st=(1.-smoothstep(.0004,.0011,abs(s-.0042)))*step(.45,fract(y*170.))*(1.-vorn),ring=vorn*(1.-smoothstep(.0,.16,abs(fract(r*85.)-.5))),oe=1.-smoothstep(.0022,.0034,length(vec2((.5-abs(u))*r*1.047,y-.072)));
K*=1.-.5*na-.22*ring;K=mix(K,K*1.45+.012,st*.7);K=mix(K,K*.3,oe*(1.-vorn));K*=mix(.72,1.,smoothstep(.0,.016,y));hHo+=-.0011*na-.0005*ring+.0004*st;}
else{/* Gestrickt: Rippen und Maschen */float ri=abs(sin(w*40.)),ma=.5+.5*sin(y*820.+step(.5,fract(w*12.7324))*3.14);K*=.62+.42*ri*(.8+.2*ma);hHo+=ri*.0013+ma*.0003;}
K=mix(K,K*vec3(.52,.47,.40),smoothstep(.46,.72,g.r*.8+f.g*.2)*.6);K*=.84+.3*g.b;hGl=.09;}
if(kr<.01){
if(haut>.5&&vO.y>km.y-.26){/* Gesicht: tiefe Augenhöhlen, Brauen, Bartschatten, Falten, Wetter */
float y=vO.y-km.y,x=abs(vO.x),vo=smoothstep(.01,.05,vO.z-km.z),n1=f.g,n2=texture2D(hB,a*46.).g;
vec2 au=vec2(x-.032,(y+.016)*1.25);K*=1.-.40*vo*exp(-dot(au,au)*3600.);
vec2 tr=vec2(x-.030,(y+.044)*2.1);K*=1.-.20*vo*exp(-dot(tr,tr)*3600.);
float wa=length(vec2((x-.052)*1.1,(y+.088)*.75));K*=1.-.20*vo*exp(-wa*wa*2600.);
float nf=abs(x-(.019+(-y-.062)*.52));K*=1.-.24*vo*smoothstep(.0045,.0005,nf)*step(-.108,y)*step(y,-.064);hHo-=.0006*vo*smoothstep(.0045,.0005,nf)*step(-.108,y)*step(y,-.064);
float bt=(x-.031)/.0225,bm=-.002+.0035*(1.-bt*bt)-.0025*bt,br=smoothstep(1.05,.55,abs(bt))*smoothstep(.0068,.0012,abs(y-bm-.0016*(n2-.5)))*(.35+.95*texture2D(hB,vec2(x*16.+y*9.,y*5.)).g);K=mix(K,hf*.55,clamp(br,0.,1.)*vo*.88);
float st=ma*smoothstep(-.064,-.088,y)*(1.-smoothstep(-.175,-.215,y))*smoothstep(-.035,.03,vO.z-km.z+x*.25),li=exp(-dot(vec2(x*.62,(y+.098)*2.4),vec2(x*.62,(y+.098)*2.4))*1500.);st=max(st*(1.-li*.95),ma*smoothstep(.030,.016,x)*smoothstep(-.090,-.083,y)*smoothstep(-.064,-.072,y)*vo);
K=mix(K,hf*.8+K*.16,clamp(st*(.30+.85*n2*n2+.25*n1),0.,.78));hHo+=st*n2*.0005;
K=mix(K,vec3(dot(K,vec3(.34,.5,.16)))*vec3(1.08,.97,.86),.28+.3*li*vo);
K*=mix(vec3(1.),vec3(1.10,.90,.84),vo*exp(-pow((y+.055)*26.,2.))*.5*(.5+g.r));
if(hu>.5)K*=mix(1.,.60,vo*smoothstep(-.018,.022,y));
K*=mix(1.,.60,(1.-smoothstep(-.182,-.150,y))*smoothstep(.10,.0,vO.z-km.z-.01));hHo+=(n2-.5)*.00022;}
if(haut>.5){K=mix(K,K*vec3(.52,.44,.36),smoothstep(.50,.74,g.r*.6+f.g*.28+g.b*.16)*.55);K*=.86+.28*g.g;}
/* Kleidung: Staub am Saum, Flecken, abgescheuerte Kanten, sichtbares Gewebe */
if(sto>.5||zeug>.5){float wn=fwidth(vO.y)*900.,nah=1.-smoothstep(.5,1.6,wn),tw=sin((vO.x+vO.y*1.05+vO.z)*2300.),tq=sin((vO.x-vO.y*1.05+vO.z)*2300.);float gw=(tw*.6+tq*.4)*nah*(1.-glas);K*=1.+.10*gw*(sto+.5*zeug);hHo+=.00010*gw*sto;
float fl=smoothstep(.50,.72,g.r*.55+f.g*.25+g.a*.25),sa=sto*(1.-smoothstep(.05,.62,vO.y+g.g*.25));K=mix(K,K*vec3(.56,.50,.42),fl*.62);K=mix(K,vec3(.105,.085,.060)*(.6+g.b*.8),sa*.62);
float ab=smoothstep(.70,.92,L)*sto;K=mix(K,K*1.28+.012,ab*.55);K*=mix(.70,1.,smoothstep(.0,.16,abs(vO.x)+.16-smoothstep(1.28,1.40,vO.y)*.0+step(vO.y,1.30)*.16-.0*L));
if(vZ>5.5&&vZ<6.5&&vO.y>km.y-.315){/* Halstuch: grobes Tuch in Falten */float w=atan(vO.x,vO.z-km.z+.03),fa=sin(vO.y*165.+sin(w*3.)*2.4+g.g*5.)*.5+.5,ka=max(step(.82,fract(vO.y*62.+w*1.4)),step(.82,fract(w*5.5-vO.y*9.)));K*=(.50+.62*fa)*(1.-.34*ka);hHo+=fa*.0032;}
K*=mix(.62,1.,smoothstep(.0,.05,abs(vO.y-km.y+.255)));}
}
if(kr>.01){vec2 au=vec2(abs(vO.x)-.032,vO.y-km.y+.026);K*=1.-.78*haut*step(km.z,vO.z)*exp(-dot(au,au)*3200.);K*=mix(1.,.45+1.1*g.r,haut*.8);K=mix(K,K*vec3(1.25,.8,.75),haut*smoothstep(.5,.7,f.g*.4+g.b*.2+g.g*.4)*.6);float ad=1.-smoothstep(.0,.03,abs(g.g-.5));K=mix(K,K*vec3(.55,.5,.68),haut*ad*.7);K=mix(K,K*vec3(.6,.55,.45),haut*smoothstep(.48,.7,g.r)*.8);K=mix(K,vec3(.62,.6,.5)*(.5+L),aug*.75);
float t=g.r*.72+g.g*.2+f.g*.08,ri=smoothstep(.665,.675,t)*sto,ra=smoothstep(.61,.665,t)*sto;K*=1.-ra*.5;K=mix(K,vec3(.15,.095,.07)*(.4+g.g),ri*.9);
K=mix(K,vec3(.10,.085,.06)*(.5+g.g),(sto+haut*.4+haar*.4)*smoothstep(.42,.72,g.a*.5+g.r*.5)*.55);K=mix(K,vec3(.10,.085,.06),sto*(1.-smoothstep(.0,.5,vO.y))*.5);
vec4 q=mix(texture2D(hB,c*1.1+.63),texture2D(hB,a*1.1+vec2(.13,.71)),kx);float my=exp(-pow((vO.y-km.y+.09)*14.,2.))*step(.04,vO.z)*(1.-smoothstep(.02,.07,abs(vO.x)));float bl=smoothstep(.69,.725,q.r*.7+f.g*.12+g.g*.18+my*.16+exp(-pow((vO.y-1.38)*5.,2.))*.05*step(0.,vO.z));K=mix(K,vec3(.075,.006,.004)*(.6+f.g*.8),bl*.93*(1.-aug));hGl=mix(hGl,.42,bl);}
diffuseColor.rgb*=K*ti;}`)
    .replace('#include <specularmap_fragment>','float specularStrength=hGl*hGl*.34;')
    .replace('#include <normal_fragment_maps>',`{vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1);vec3 gr=sign(de)*(dFdx(hHo)*r1+dFdy(hHo)*r2);normal=normalize(abs(de)*normal+gr*.9);}`)
    .replace('#include <lights_phong_fragment>','#include <lights_phong_fragment>\nmaterial.specularShininess=6.+60.*hGl*hGl;')
    .replace('#include <opaque_fragment>',`{float fr=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);vec3 li=reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(.02));outgoingLight+=li*(pow(fr,3.)*(.04+hGl*.3)*vec3(.8,.92,1.)+diffuseColor.rgb*(1.-step(.5,vZ))*fr*vec3(.42,.12,.08));}
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'leute3';return m}
// ---------- Körperhaltung ----------
const F3=(()=>{if(!dreiDa())return null;const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion(),M=()=>new THREE.Matrix4();return{q:Q(),q2:Q(),v:V(),w:V(),e:new THREE.Euler(0,0,0,'YXZ'),m:M(),eins:new THREE.Vector3(1,1,1),ab:new THREE.Vector3(0,-1,0),a:V(),b:V(),c:V(),d:V()}})();
class Mensch3{constructor(set,teile,stoff){const s=LEUTE3.sets[set];this.set=set;this.s=s;this.B=s.k.g.map(()=>{const b=new THREE.Bone();b.matrixAutoUpdate=b.matrixWorldAutoUpdate=false;return b});this.sk=new THREE.Skeleton(this.B,s.inv);const m=this.m=new THREE.SkinnedMesh(LEUTE3.geo(set,teile,0),stoff);m.bindMode='detached';m.bind(this.sk,new THREE.Matrix4());m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;this.R=this.B.map(()=>new THREE.Quaternion());this.W=this.B.map(()=>new THREE.Matrix4());this.ti=new THREE.Vector3(1,1,1);const U=stoff.userData.U;this.mu=0;m.onBeforeRender=()=>{const mu=this.mu;if(!U.ti.value.equals(this.ti)||U.mu.value!==mu){U.ti.value.copy(this.ti);U.mu.value=mu;stoff.uniformsNeedUpdate=true}}}
  dr(i,x=0,y=0,z=0){F3.e.set(x,y,z);this.R[i].setFromEuler(F3.e)}
  // Knochenkette ausrechnen; von..bis erlaubt es, die Arme nachträglich zu setzen
  kette(von=0){const g=this.s.k.g;for(let i=von;i<17;i++){const p=FELTERN[i],W=this.W[i];if(p<0){F3.m.compose(F3.v.set(g[0][0]+this.hx,g[0][1]+this.hy,g[0][2]+this.hz),this.R[0],F3.eins);W.multiplyMatrices(this.wu,F3.m)}else{F3.m.compose(F3.v.set(g[i][0]-g[p][0],g[i][1]-g[p][1],g[i][2]-g[p][2]),this.R[i],F3.eins);W.multiplyMatrices(this.W[p],F3.m)}}}
  // Arm so beugen, dass die Hand einen Punkt vor der Brust erreicht (Punkt im Raum der Brust)
  greif(i,x,y,z,po){const g=this.s.k.g,S=F3.a.set(g[i][0]-g[2][0],g[i][1]-g[2][1],g[i][2]-g[2][2]),d=F3.b.set(x,y,z).sub(S),l1=Math.abs(g[i+1][1]-g[i][1]),l2=Math.abs(g[i+2][1]-g[i+1][1])+.03;let l=Math.min(d.length(),(l1+l2)*.985);d.normalize();const c=(l1*l1+l*l-l2*l2)/(2*l1*l),h=Math.sqrt(Math.max(0,1-c*c)),n=F3.c.set(...po);n.addScaledVector(d,-n.dot(d)).normalize();const el=F3.d.copy(d).multiplyScalar(c).addScaledVector(n,h);this.R[i].setFromUnitVectors(F3.ab,el);const u=F3.v.copy(d).multiplyScalar(l).addScaledVector(el,-l1).normalize();F3.q.setFromUnitVectors(F3.ab,u);this.R[i+1].copy(F3.q2.copy(this.R[i]).invert()).multiply(F3.q)}
  fertig(){for(let i=0;i<17;i++)this.B[i].matrixWorld.copy(this.W[i])}
  // o wie bei mensch(): an Schrittphase, geh Tempo, neig Beuge, duck Hocke, la/ra Arme, kn/kr/kd Kopf, ziel Gewehr im Anschlag
  stell(o,t,sd){const geh=o.geh||0,A=(o.an||0)/4*TAU,s=Math.sin(A)*geh,c=Math.cos(A)*geh,ne=o.neig||0,d=o.duck||0,z=o.z||0,at=Math.sin(t*1.7+sd)*.5+.5,la=o.la,ra=o.ra;
    this.hx=Math.sin(A)*.018*geh;this.hy=-d*.36-(geh?.028-Math.abs(c)*.034:0)+(geh?0:-at*.004);this.hz=-Math.sin(ne)*.08-d*.1;
    this.dr(0,ne*.34+geh*.05,c*.1,s*.03+(z?Math.sin(sd*3)*.04:0));this.dr(1,ne*.33+at*.012,-c*.06,-s*.03);this.dr(2,ne*.33-at*.02+geh*.02,-c*.13,-s*.02+(z?Math.sin(sd*5)*.07:0));this.dr(3,(o.kn||0)*.4-ne*.3,c*.04,(o.kr||0)*.4);this.dr(4,(o.kn||0)*.6-ne*.35,(o.kd||0)+c*.05,(o.kr||0)*.6);
    // Beine: Schwung, Knie beugt beim Vorziehen, Fuß rollt ab
    const hk=z&&geh?.18*(Math.sin(sd*7)>0?1:-1):0;for(const[i,v]of[[11,1],[14,-1]]){const S1=s*v,C1=c*v,sch=Math.max(0,-C1);const hu=-S1*(.56-Math.abs(hk)*.4)-d*.95-ne*.34-geh*.05,kn=geh?.08+Math.max(0,-C1*.55+S1*.12+.18)*1.15*(1-(hk*v>0?.6:0)):.05;this.dr(i,hu,0,v*(-.012+d*.05));this.dr(i+1,kn+d*1.55);this.dr(i+2,-(d*.55)+(geh?S1*.22-kn*.25+.06:-.02),v*.12)}
    const arm=(i,v,w,eb)=>{const r=w??-s*v*.6+ne*.3-.05;const hoch=r<-1;this.dr(i,r,hoch?v*-.12:0,v*(.05+(hoch?-.06:0)+(o.lz||0)));this.dr(i+1,eb??(hoch?-.22:-.24-geh*.4-Math.max(0,-r)*.25),0,0);this.dr(i+2,z?.35:.05,0,0)};arm(5,1,la,o.el);arm(8,-1,ra,o.er);
    // Gewehr gesenkt: der Lauf zeigt schräg nach unten links, beide Hände bleiben daran
    if(o.ziel===4){const w=F3.m.makeRotationFromEuler(F3.e.set(.62+at*.02,.62,0)),h=o.hz||0;(this.G4||(this.G4=new THREE.Matrix4())).copy(w).setPosition(-.135,-.075-h*.5+s*.008,.235);const g=this.g4||(this.g4=new THREE.Vector3());g.set(.075,-.035,.215).applyMatrix4(this.G4);this.greif(8,-.145,-.095-h*.5+s*.008,.195,[-.8,-.5,-.6]);this.greif(5,g.x,g.y,g.z,[.9,-.6,-.2]);this.R[10].identity();this.dr(7,0,-1.1,0);this.kette();return}
    if(o.ziel===3){/* Bogen: links vorn der Griff, rechts die Sehne */const h=o.hz||0;this.greif(8,-.07,.17-h,.27,[-.9,-.6,-.2]);this.greif(5,-.03,.165-h,.57,[.8,-1,0]);this.R[10].identity();this.R[7].identity()}else if(o.ziel){const b=o.ziel===2?0:1,h=o.hz||0;this.greif(8,-.10,.18-h,.30,[-.7,-1,-.1]);this.greif(5,b?.02:-.07,b?.16-h:.15-h,b?.52:.33,[.8,-1,0]);this.R[10].identity();this.R[7].identity()}
    this.kette()}
}
// ---------- Einbau in die Ansicht ----------
EGO.l3=new Map();EGO.lnr=new WeakMap();let L3N=0;
EGO.l3Nr=function(e){if(!e)return 0;let n=this.lnr.get(e);if(n==null){n=e.l3??(e.l3=undefined,Math.floor(hash((e.x0??e.x??0)|0,(e.y0??e.y??0)|0,77)*997));this.lnr.set(e,n)}return n};
{const l0=EGO.leer,f0=EGO.fertig,m0=EGO.mensch;
EGO.leer=function(st){l0.call(this,st);if(!st)for(const p of this.l3.values())p.n=0};
EGO.fertig=function(st){f0.call(this,st);if(!st)for(const[k,p]of this.l3){for(let i=p.n;i<p.L.length;i++)p.L[i].m.visible=false;if(p.n)p.t=REN.t;else if(this.l3.size>40&&REN.t-(p.t||0)>30){for(const q of p.L){this.sz.remove(q.m);q.sk.dispose()}this.l3.delete(k)}}};
EGO.mensch3=function(k,n){const A=aussehen(k,n),kk=k+A.K;let p=this.l3.get(kk);if(!p){A.kk=kk;p={L:[],n:0,A,T:f3Teile(A.p,A.set),s:leutStoff(A)};p.g=[LEUTE3.geo(A.set,p.T,0),LEUTE3.geo(A.set,p.T,1)];this.l3.set(kk,p)}let q=p.L[p.n];if(!q){q=new Mensch3(A.set,p.T,p.s);p.L.push(q);this.sz.add(q.m)}p.n++;q.m.visible=true;q.p=p;return q};
EGO.mensch=function(k,x,y,z,ga,o){if(!LEUTE3.da||RIESEN[k])return m0.call(this,k,x,y,z,ga,o);const n=o.nr??this.l3Nr(o.e),q=this.mensch3(k,n),s=(o.s||1)*(.97+(n%7)*.01),d=hyp(x-P.x/T,z-P.y/T);q.m.geometry=d>(REN.spar?6:10)?q.p.g[1]:o.wf&&q.p.T?q.p.gf||(q.p.gf=LEUTE3.geo(q.set,q.p.T,0,1)):q.p.g[0];q.m.castShadow=d<14;q.wu=q.wu||new THREE.Matrix4();F3.e.set(0,ga,0);F3.q.setFromEuler(F3.e);q.wu.compose(F3.w.set(x,y,z),F3.q,F3.v.set(s,s,s));if(o.tot)q.wu.multiply(F3.m.makeRotationX(-o.tot));o.z=q.p.A.p.z;if(o.ziel===1&&(o.wf==='pistole'||o.wf==='revolver'))o.ziel=2;else if(o.ziel===1&&o.wf==='bogen')o.ziel=3;this.trage(o);q.stell(o,REN.t,n);q.fertig();q.mu=o.mu||0;q.ti.set(...(o.c||[1,1,1]));
  if(o.wf){const G=geraet(o.wf);if(G){const M=this.M5||(this.M5=new THREE.Matrix4());if(o.ziel===4)M.copy(q.G4).multiply(F3.m.makeRotationY(Math.PI));else if(o.ziel)M.makeTranslation(o.ziel===3?-.045:-.09,.20-(o.hz||0),o.ziel===3?.585:.34).multiply(F3.m.makeRotationY(Math.PI));else{M.makeRotationFromEuler(F3.e.set(I[o.wf]?.k==='gun'?.9:-1.39,Math.PI,0));M.setPosition(.03,-.088,.004)}M.premultiply(q.W[o.ziel?2:10]);this.rein(this.topf('hw'+o.wf,G.g,G.s,{max:8}),M,o.c)}}}}
// Wer nicht zielt, trägt sein Zeug auch so: Gewehr gesenkt vor dem Körper, Werkzeug am leicht gebeugten Arm. Im Nahkampf Arme hoch, nie wie ein Gewehr an der Schulter
const KURZW=new Set(['pistole','revolver','mp']);
EGO.trage=function(o){if(!o.wf||o.tot||o.liegt)return;const gun=I[o.wf]?.k==='gun';if(!gun){if(o.ziel){o.ziel=0;const q=o.e&&o.e.sw>0?Math.min(1,(.3-o.e.sw)/.3):-1;if(q>=0){o.ra=-2.5+q*1.9;o.er=-1.1+q*.9}else{o.ra=-.62;o.er=-1.55}o.la=-.7;o.el=-1.45;o.neig=(o.neig||0)+.1}else if(o.ra==null)o.er=-.55-(o.geh||0)*.35;return}
  if(!o.ziel&&o.ra==null&&!KURZW.has(o.wf)&&o.wf!=='bogen')o.ziel=4};
// Besiegte fallen mit demselben Körper; er sinkt am Ende ein
EGO.tot3=function(d,q,y){if(!LEUTE3.da||RIESEN[d.k])return false;const n=this.l3Nr(d),v=n%2?1:-1;this.mensch(d.k,d.x/T,y+.13*q,d.y/T,this.fallR(d),{nr:n,tot:q*1.5,an:.7,geh:0,la:-.35*q-.9*(1-q)*q*2,ra:.25*q-.7*(1-q)*q*2,lz:.55*q,kd:.5*v*q,duck:.12*q});return true};
// Eigene Figur für das Inventar
function figur3(){if(!LEUTE3.da)return null;const k=figur(),A=aussehen(k,0),T3=f3Teile(A.p,A.set),q=new Mensch3(A.set,T3,leutStoff(A));q.wu=new THREE.Matrix4();const e=P.inv[P.sel],W=e&&geraet(e.i),gun=W&&I[e.i].k==='gun';if(W)q.m.geometry=LEUTE3.geo(A.set,T3,0,1);q.stell({z:0,an:0,geh:0,ziel:gun?2:0,hz:gun?.22:0,ra:W&&!gun?-.55:undefined},2.2,0);q.fertig();const G=new THREE.Group();G.add(q.m);if(W){const w=new THREE.Mesh(W.g,W.s),M=new THREE.Matrix4();if(gun)M.makeTranslation(-.09,-.02,.34).multiply(new THREE.Matrix4().makeRotationY(Math.PI));else{M.makeRotationFromEuler(new THREE.Euler(1.75,Math.PI,0,'YXZ'));M.setPosition(-.01,-.09,.03)}w.matrixAutoUpdate=false;w.matrix.multiplyMatrices(q.W[gun?2:10],M);G.add(w)}q.m.receiveShadow=false;G.userData.q=q;return G}
// Erst laden, wenn die 3D-Ansicht steht; bis dahin gelten die alten Körper
if(dreiDa())LEUTE3.laden();
