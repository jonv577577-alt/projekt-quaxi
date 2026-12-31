// Restlicht 3D: Modelle. Aus den gezeichneten Bildern werden Körper, Bäume und Felsen entstehen aus eigenen Formen.
// 1 Einheit = 1 Feld. x nach Osten, z nach Süden, y nach oben.
'use strict';
const EH=2.8,M3={};                      // Höhe einer Etage
const dreiDa=()=>typeof THREE!=='undefined';
// ---------- Geometrie sammeln ----------
class Netz{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
  quad(a,b,c,d,n,uv=[0,0,1,0,1,1,0,1],col=[1,1,1]){const k=this.p.length/3;this.p.push(...a,...b,...c,...d);const N=Array.isArray(n[0])?n:[n,n,n,n];for(const q of N)this.n.push(...q);this.u.push(...uv);const C=Array.isArray(col[0])?col:[col,col,col,col];for(const q of C)this.c.push(...q);this.i.push(k,k+1,k+2,k,k+2,k+3);return this}
  // Quader mit je einem Bildausschnitt für alle sechs Seiten: [u0,v0,u1,v1] mit v nach oben
  box(x0,y0,z0,x1,y1,z1,f,col=[1,1,1]){const g=k=>{const r=(f&&(f[k]||f.a))||[0,0,1,1];return[r[0],r[1],r[2],r[1],r[2],r[3],r[0],r[3]]},d=[1,.98,.96,.94,1.05,.7],C=q=>col.map(v=>v*d[q]);
    if(!f||f.v!==0)this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],g('v'),C(0));if(!f||f.h!==0)this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],g('h'),C(1));
    if(!f||f.r!==0)this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],g('r'),C(2));if(!f||f.l!==0)this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],g('l'),C(3));
    if(!f||f.o!==0)this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],g('o'),C(4));if(!f||f.u!==0)this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],g('u'),C(5));return this}
  // Rohr von a nach b mit zwei Radien
  rohr(a,b,r0,r1,n=6,col=[1,1,1],uv=[0,0,1,1]){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,w=d.map(v=>v/l),s=Math.abs(w[1])>.9?[1,0,0]:[0,1,0],e=[w[1]*s[2]-w[2]*s[1],w[2]*s[0]-w[0]*s[2],w[0]*s[1]-w[1]*s[0]],m=Math.hypot(...e)||1,A=e.map(v=>v/m),B=[w[1]*A[2]-w[2]*A[1],w[2]*A[0]-w[0]*A[2],w[0]*A[1]-w[1]*A[0]];
    const P=(q,k,r)=>{const t=k/n*TAU,c=Math.cos(t)*r,s2=Math.sin(t)*r;return[q[0]+A[0]*c+B[0]*s2,q[1]+A[1]*c+B[1]*s2,q[2]+A[2]*c+B[2]*s2]},N=k=>{const t=k/n*TAU;return[0,1,2].map(j=>A[j]*Math.cos(t)+B[j]*Math.sin(t))};
    for(let k=0;k<n;k++){const u0=uv[0]+(uv[2]-uv[0])*k/n,u1=uv[0]+(uv[2]-uv[0])*(k+1)/n;this.quad(P(a,k,r0),P(a,k+1,r0),P(b,k+1,r1),P(b,k,r1),[N(k),N(k+1),N(k+1),N(k)],[u0,uv[1],u1,uv[1],u1,uv[3],u0,uv[3]],col)}return this}
  fertig(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g}}
// ---------- Bilder und Stoffe ----------
const texAus=(c,o={})=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;/* große Bilder weich, nur kleine Pixelbilder bleiben hart */t.magFilter=(c.width||0)>=64?THREE.LinearFilter:THREE.NearestFilter;t.minFilter=o.mip===0?THREE.NearestFilter:THREE.LinearMipmapLinearFilter;t.anisotropy=o.an||2;if(o.wdh)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const WIND={value:0},WSTARK={value:1};
// Lambert-Stoff; wind = wie stark sich die Spitzen neigen
function stoff(tex,o={}){const m=new THREE.MeshLambertMaterial({map:tex||null,vertexColors:o.vc!==0,alphaTest:o.at??0,side:o.ds?THREE.DoubleSide:THREE.FrontSide,transparent:!!o.tr,opacity:o.op??1,emissive:o.em||0,emissiveMap:o.em?tex:null,depthWrite:o.dw!==0});
  if(o.wind||o.ds)m.onBeforeCompile=s=>{s.uniforms.uT=WIND;s.uniforms.uW=WSTARK;if(o.wind)s.vertexShader='uniform float uT;uniform float uW;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
vec4 wp=instanceMatrix*vec4(position,1.);
#else
vec4 wp=vec4(position,1.);
#endif
float wh=max(0.,position.y-${(o.ab||0).toFixed(2)})*${o.wind.toFixed(3)}*uW;transformed.x+=(sin(uT*1.5+wp.x*.7+wp.z*.4)+.4*sin(uT*3.7+wp.z*1.9))*wh;transformed.z+=sin(uT*1.2+wp.z*.6)*wh*.6;`);
    // Blätter von hinten nicht umdrehen, sonst flackert das Licht
    if(o.ds)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal*=faceDirection;\n#endif')};m.customProgramCacheKey=()=>'w'+(o.wind||0)+(o.ds?1:0)+(o.ab||0);return m}
// Nur kräftige Bildpunkte zählen, gemalte Schatten fallen weg
function maske(c){const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,m=new Uint8Array(c.width*c.height);for(let i=0;i<m.length;i++)m[i]=d[i*4+3]>170?1:0;return m}
function sauber(c){const o=cv(c.width,c.height),x=o.getContext('2d');x.drawImage(c,0,0);const im=x.getImageData(0,0,c.width,c.height),d=im.data;for(let i=3;i<d.length;i+=4)d[i]=d[i]>170?255:0;
  // Farbe über den Rand ziehen, damit entfernte Bilder keine dunklen Säume bekommen
  const W=c.width,H=c.height,s=d.slice();for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(s[i+3])continue;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,j=(Y*W+X)*4;if(X>=0&&Y>=0&&X<W&&Y<H&&s[j+3]){d[i]=s[j];d[i+1]=s[j+1];d[i+2]=s[j+2];d[i+3]=1;break}}}x.putImageData(im,0,0);return o}
// Die gemalte schwarze Außenlinie gehört ins flache Bild, in 3D stört sie
function ohneRand(c0){const c=sauber(c0),x=c.getContext('2d'),W=c.width,H=c.height,im=x.getImageData(0,0,W,H),d=im.data,a=(X,Y)=>X>=0&&Y>=0&&X<W&&Y<H&&d[(Y*W+X)*4+3]>170,w=[];let n=0;for(let y=0;y<H;y++)for(let X=0;X<W;X++){if(!a(X,y))continue;n++;const i=(y*W+X)*4;if(d[i]+d[i+1]+d[i+2]<130&&(!a(X-1,y)||!a(X+1,y)||!a(X,y-1)||!a(X,y+1)))w.push(i)}if(w.length>n*.55){const s=d.slice();for(const i of w){let r=0,g=0,b=0,k=0;for(const q of[-4,4,-W*4,W*4,-8,8,-W*4-4,W*4+4,W*4-4,-W*4+4]){const j=i+q;if(j<0||j>=s.length||s[j+3]<170||s[j]+s[j+1]+s[j+2]<130)continue;r+=s[j];g+=s[j+1];b+=s[j+2];k++}if(k){d[i]=r/k*.8;d[i+1]=g/k*.8;d[i+2]=b/k*.8}else d[i+3]=0}}else for(const i of w)d[i+3]=0;for(let v=0;v<3;v++){const s=d.slice();for(let i=0;i<d.length;i+=4){if(s[i+3]<170||s[i]+s[i+1]+s[i+2]>=110)continue;let r=0,g=0,b=0,k=0;for(const q of[-4,4,-W*4,W*4]){const j=i+q;if(j<0||j>=s.length||s[j+3]<170||s[j]+s[j+1]+s[j+2]<110)continue;r+=s[j];g+=s[j+1];b+=s[j+2];k++}if(k>1||k&&v){d[i]=Math.max(24,r/k*.52);d[i+1]=Math.max(20,g/k*.5);d[i+2]=Math.max(20,b/k*.5)}}}x.putImageData(im,0,0);return sauber(c)}
// ---------- Bild wird Körper: mehrere Scheiben, zur Mitte hin dicker ----------
// st: Liste der halben Dicken in Bildpunkten von außen nach innen, px: Größe eines Bildpunkts
function relief(c,st,px,o={}){const W=c.width,H=c.height,N=new Netz(),m0=maske(c);let y1=0;for(let i=0;i<m0.length;i++)if(m0[i])y1=Math.max(y1,(i/W|0)+1);if(o.unten!=null)y1=o.unten;let m=m0;const X=x=>(x-W/2)*px,Y=y=>(y1-y)*px,e=.5/W;
  st.forEach((h,l)=>{const z=h*px;if(l){const q=new Uint8Array(m.length);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;q[i]=m[i]&&m[i-1]&&m[i+1]&&m[i-W]&&m[i+W]?1:0}m=q}
    const an=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&m[y*W+x];
    if(!l)for(const s of[1,-1]){const a=s>0?0:W,b=W-a;N.quad([X(a),Y(H),s*z],[X(b),Y(H),s*z],[X(b),Y(0),s*z],[X(a),Y(0),s*z],[0,0,s],[a/W,0,b/W,0,b/W,1,a/W,1])}
    else for(let y=0;y<H;y++)for(let x=0;x<W;){if(!an(x,y)){x++;continue}let b=x;while(an(b,y))b++;const v0=1-(y+1)/H,v1=1-y/H;for(const s of[1,-1]){const p=s>0?x:b,q=s>0?b:x;N.quad([X(p),Y(y+1),s*z],[X(q),Y(y+1),s*z],[X(q),Y(y),s*z],[X(p),Y(y),s*z],[0,0,s],[p/W,v0,q/W,v0,q/W,v1,p/W,v1])}x=b}
    const zi=l?0:-z; // Seitenflächen, Farbe vom Randpunkt
    for(let y=0;y<H;y++)for(const[dy,ny]of[[-1,1],[1,-1]])for(let x=0;x<W;){if(!an(x,y)||an(x,y+dy)){x++;continue}let b=x;while(an(b,y)&&!an(b,y+dy))b++;const yy=Y(dy<0?y:y+1),v=1-(y+.5)/H,u0=x/W+e,u1=b/W-e;if(ny>0)N.quad([X(x),yy,z],[X(b),yy,z],[X(b),yy,-z],[X(x),yy,-z],[0,1,0],[u0,v,u1,v,u1,v,u0,v]);else N.quad([X(x),yy,-z],[X(b),yy,-z],[X(b),yy,z],[X(x),yy,z],[0,-1,0],[u0,v,u1,v,u1,v,u0,v],[.8,.8,.8]);x=b}
    for(let x=0;x<W;x++)for(const s of[1,-1])for(let y=0;y<H;){if(!an(x,y)||an(x+s,y)){y++;continue}let b=y;while(an(x,b)&&!an(x+s,b))b++;const xx=X(s>0?x+1:x),u=(x+.5)/W,v0=1-(b-.5)/H,v1=1-(y+.5)/H;if(s>0)N.quad([xx,Y(b),z],[xx,Y(b),-z],[xx,Y(y),-z],[xx,Y(y),z],[1,0,0],[u,v0,u,v0,u,v1,u,v1],[.94,.94,.94]);else N.quad([xx,Y(b),-z],[xx,Y(b),z],[xx,Y(y),z],[xx,Y(y),-z],[-1,0,0],[u,v0,u,v0,u,v1,u,v1],[.9,.9,.9]);y=b}});return N.fertig()}
// Rundes aus der Silhouette: Leuchtturm, Fass, Krug, Kühlturm
function drechseln(c,px,n=14){const W=c.width,H=c.height,m=maske(c),N=new Netz(),R0=[];let top=-1,bot=0;for(let y=0;y<H;y++){let a=-1,b=-1;for(let x=0;x<W;x++)if(m[y*W+x]){if(a<0)a=x;b=x+1}R0.push(a<0?null:[a,b]);if(a>=0){if(top<0)top=y;bot=y+1}}
  const mid=(()=>{let s=0,k=0;for(const r of R0)if(r){s+=(r[0]+r[1])/2;k++}return s/k})();for(let y=top;y<bot;y++){const r=R0[y];if(!r)continue;const R1=(r[1]-r[0])/2*px,u0=r[0]/W,uw=(r[1]-r[0])/W,v0=1-(y+1)/H,v1=1-y/H,Y0=(bot-y-1)*px,Y1=(bot-y)*px;
    for(let k=0;k<n;k++){const a=k/n*TAU,b=(k+1)/n*TAU,s=t=>.5+.48*Math.sin(t),P=(t,Y)=>[Math.sin(t)*R1,Y,Math.cos(t)*R1],N0=t=>[Math.sin(t),0,Math.cos(t)];N.quad(P(a,Y0),P(b,Y0),P(b,Y1),P(a,Y1),[N0(a),N0(b),N0(b),N0(a)],[u0+uw*s(a),v0,u0+uw*s(b),v0,u0+uw*s(b),v1,u0+uw*s(a),v1]);
      const rr=y>top&&R0[y-1]?(R0[y-1][1]-R0[y-1][0])/2*px:0;if(rr<R1-.001){const Q=t=>[Math.sin(t)*rr,Y1,Math.cos(t)*rr],u=u0+uw*.5,v=v1-.5/H;N.quad(P(a,Y1),P(b,Y1),Q(b),Q(a),[0,1,0],[u0+uw*s(a),v,u0+uw*s(b),v,u,v,u,v])}}}return N.fertig()}
// ---------- Eigene Texturen ----------
function blattBild(F,art){const c=cv(32,32),r=RNG(art*31+7),x=c.getContext('2d');if(art===2){ // Nadelzweig
    for(let k=0;k<15;k++){const y=2+k*2,w=3+k*.88;x.fillStyle=F[0];x.fillRect(16-w,y,w*2,2);for(let q=-w;q<w;q+=2){x.fillStyle=F[1+(r()*2.4|0)]||F[2];x.fillRect(16+q,y+(r()*2|0),2,1+(r()*3|0))}}return c}
  for(let k=0;k<54;k++){const a=r()*TAU,d=Math.sqrt(r())*12.5,X=16+Math.cos(a)*d|0,Y=16+Math.sin(a)*d|0,q=F[clamp((r()*3.4+(Y<14?.7:-.3))|0,0,3)];x.fillStyle=q;x.fillRect(X-2,Y-1,4,3);x.fillRect(X-1,Y-2,2,5);if(r()<.45){x.fillStyle=F[3];x.fillRect(X-1,Y-1,2,1)}}return c}
function rindeBild(F){const c=cv(16,32);for(let y=0;y<32;y++)for(let x=0;x<16;x++){const n=vnoise(x*.9,y*.16,7);R(c,x,y,1,1,F[n>.62?2:n>.38?1:0])}return c}
function halmBild(){const c=cv(32,24),r=RNG(5),F=['#3f6a2a','#5c8c36','#86b04c','#a9c862'];for(let k=0;k<17;k++){const x0=1+k*1.85+r(),h=9+r()*14,cu=(r()-.5)*9;for(let y=0;y<h;y++){const u=y/h;c.x.fillStyle=F[u<.3?0:u<.65?1:u<.9?2:3];c.x.fillRect(clamp(x0+cu*u*u,0,30)|0,23-y,u<.55?2:1,1)}}return c}
// ---------- Bäume ----------
// Krone aus vielen kleinen Blattbildern. Die Lichtrichtung geht vom Kronenkern aus, dadurch wirkt sie rund und weich.
function krone(N,K,anz,gr,r){let S0=0;for(const k of K)S0+=k[3]**2;let cy=0;for(const k of K)cy+=k[1]/K.length;for(const[kx,ky,kz,kr]of K){const n=Math.round(anz*kr*kr/S0);for(let i=0;i<n;i++){const u=1-2*(i+.5)/n,t=i*2.39996+r()*.5,s=Math.sqrt(1-u*u),d=[s*Math.cos(t),u,s*Math.sin(t)],q=kr*(.72+r()*.3),p=[kx+d[0]*q,ky+d[1]*q*.85,kz+d[2]*q];
      const a=r()*TAU,h=gr*(.8+r()*.45),e=[-Math.sin(t),(r()-.5)*.5,Math.cos(t)],f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]],c=Math.cos(a),z=Math.sin(a),A=[0,1,2].map(j=>(e[j]*c+f[j]*z)*h),B=[0,1,2].map(j=>(f[j]*c-e[j]*z)*h),L=.62+.42*clamp((p[1]-cy)/1.6+.5,0,1),n0=[d[0],d[1]*.8+.45,d[2]],l=Math.hypot(...n0);
      const V=(s1,s2)=>[0,1,2].map(j=>p[j]+A[j]*s1+B[j]*s2);N.quad(V(-1,-1),V(1,-1),V(1,1),V(-1,1),n0.map(v=>v/l),undefined,[L,L,L*.96])}}}
function eiche(v,fern){const r=RNG(v*17+3),St=new Netz(),Kr=new Netz(),h=2.75+v*.3,hy=[.78,.6,.44];St.rohr([0,-.1,0],[.06,h,.03],.27,.17,fern?4:7,hy,[0,0,2,2]);if(!fern){for(const[a,l]of[[.4,1.1],[2.4,1.2],[4.3,1]])St.rohr([.05,h-.35,.03],[Math.cos(a)*l*.75,h+.75,Math.sin(a)*l*.75],.1,.05,5,hy);for(let k=0;k<5;k++){const a=k*1.26+v;St.rohr([Math.cos(a)*.12,.35,Math.sin(a)*.12],[Math.cos(a)*.42,-.06,Math.sin(a)*.42],.1,.04,4,hy)}}
  const K=[[0,h+1.25,0,1.15],[.95,h+.7,.25,.85],[-.85,h+.75,-.3,.9],[.1,h+.6,.95,.82],[-.1,h+.8,-.95,.8]];if(v===1)K.push([.35,h+2,.1,.75]);krone(Kr,K,fern?26:92,fern?.8:.5,r);return[St.fertig(),Kr.fertig()]}
function kiefer(v,fern){const r=RNG(v*23+9),St=new Netz(),Kr=new Netz(),H=6.5+v*.7;St.rohr([0,-.1,0],[0,H*.86,0],.2,.04,fern?4:6,[.66,.5,.4],[0,0,2,3]);const L=fern?5:9;for(let l=0;l<L;l++){const q=l/(L-1),y=2.15+q*(H-2.55),w=(1.7-v*.08)*(1-q*.86),n=fern?5:Math.round(9-q*3);for(let k=0;k<n;k++){const a=k/n*TAU+l*.7+r()*.3,c=Math.cos(a),s=Math.sin(a),b=w*(fern?.8:.56),y1=y+.42,y0=y-.28-w*.16,B=.62+q*.4+r()*.1,t=[c*.08,y1,s*.08],o=[c*w,y0,s*w],e=[-s*b,0,c*b],nn=[c*.62,.78,s*.62];
      Kr.quad([o[0]-e[0],y0,o[2]-e[2]],[o[0]+e[0],y0,o[2]+e[2]],[t[0]+e[0]*.5,y1,t[2]+e[2]*.5],[t[0]-e[0]*.5,y1,t[2]-e[2]*.5],nn,undefined,[B,B,B])}}Kr.rohr([0,H-.6,0],[0,H+.2,0],.16,.01,4,[1,1,1],[.4,.1,.6,.4]);return[St.fertig(),Kr.fertig()]}
function kahl(v){const r=RNG(v*7+5),N=new Netz(),C=[.72,.62,.54];N.rohr([0,-.1,0],[.1,2.2,0],.2,.12,6,C);const ast=(p,a,l,w,t)=>{const q=[p[0]+Math.cos(a)*l*.7,p[1]+l*.75,p[2]+Math.sin(a)*l*.7];N.rohr(p,q,w,w*.55,5,C);if(t)for(const d of[-.7,.6])ast(q,a+d+r()*.4,l*.62,w*.55,t-1)};ast([.08,1.3,0],.3,.9,.09,1);ast([.1,2.1,0],2.6,1,.1,1);ast([.1,2.2,0],4.6,1,.1,2);return N.fertig()}
// Palme: schlanker, leicht gebogener Stamm mit Blattnarben, gefiederte Wedel, die nach außen überhängen, darunter ein paar trockene
function palmeM(v){const N=new Netz(),B=new Netz(),r=RNG(v*77+5),bg=.5+v*.22,H=5.1+v*.35,pt=t=>[bg*t*t,-.1+H*t,(v-1)*.28*t*t],n=38;let p=pt(0),R=.24;
  for(let k=1;k<=n;k++){const t=k/n,q=pt(t),b=.115+.12*Math.pow(1-t,3),f=.9+r()*.16,c=[.4*f,.335*f,.255*f],p0=[p[0],p[1]-.05,p[2]];N.rohr(p0,q,R*.985,b*1.035,10,c,[0,k*.19,1,k*.19+.21]);p=q;R=b}
  const C=pt(1);N.rohr([C[0],C[1]-.35,C[2]],[C[0],C[1]+.12,C[2]],.13,.17,8,[.3,.27,.15]);for(let k=0;k<4;k++){const a=k*1.57+.5;N.rohr([C[0]+Math.cos(a)*.17,C[1]-.3,C[2]+Math.sin(a)*.17],[C[0]+Math.cos(a)*.19,C[1]-.06,C[2]+Math.sin(a)*.19],.075,.085,6,[.24,.17,.08])}
  const wedel=(a,st,l,tr)=>{const c=Math.cos(a),s=Math.sin(a),m=13,P=[];let x=0,y=0,w=st;for(let k=0;k<=m;k++){P.push([C[0]+c*(x+.08),C[1]+.08+y,C[2]+s*(x+.08)]);w-=(tr?.05:.115)*(1+k*.045);x+=Math.cos(w)*l/m;y+=Math.sin(w)*l/m}
    for(let k=0;k<m;k++)B.rohr(P[k],P[k+1],.028*(1-k/m)+.007,.028*(1-(k+1)/m)+.007,3,tr?[.42,.33,.18]:[.34,.4,.13]);
    for(let k=1;k<=m;k++)for(const sd of[-1,1])for(const h of k<m?[0,.5]:[0]){const t=(k+h)/(m+1),A=P[k],E=P[Math.min(m,k+1)],o=[A[0]+(E[0]-A[0])*h,A[1]+(E[1]-A[1])*h,A[2]+(E[2]-A[2])*h],L=.66*Math.pow(Math.sin(Math.min(1,t*.92+.16)*Math.PI),.6)*(.88+r()*.24)+.08,vo=.42+t*.75,fa=(tr?.95:.34)+r()*.16,b=.034,dx=c*vo*L-s*sd*L*.86,dz=s*vo*L+c*sd*L*.86,q=[o[0]+dx*.55,o[1]-fa*L*.3,o[2]+dz*.55],e=[o[0]+dx,o[1]-fa*L*1.05,o[2]+dz],g=.82+r()*.3,f0=tr?[.34*g,.25*g,.12*g]:[.075*g,.17*g,.04*g],f1=tr?[.46*g,.36*g,.19*g]:[.17*g,.31*g,.07*g];
      B.quad([o[0]-c*b,o[1],o[2]-s*b],[o[0]+c*b,o[1],o[2]+s*b],[q[0]+c*b,q[1],q[2]+s*b],[q[0]-c*b,q[1],q[2]-s*b],[0,.96,.28],undefined,[f0,f0,f1,f1]);B.quad([q[0]-c*b,q[1],q[2]-s*b],[q[0]+c*b,q[1],q[2]+s*b],[e[0]+c*.004,e[1],e[2]+s*.004],[e[0]-c*.004,e[1],e[2]-s*.004],[0,.96,.28],undefined,[f1,f1,f1,f1])}};
  for(let k=0;k<7;k++)wedel(k/7*TAU+r()*.3,.95+r()*.2,2.5+r()*.3,0);for(let k=0;k<7;k++)wedel(k/7*TAU+.45+r()*.3,.42+r()*.2,2.7+r()*.3,0);for(let k=0;k<3;k++)wedel(k/3*TAU+v+r(),-.75-r()*.3,1.7,1);
  return[N.fertig(),B.fertig()]}
// Fels: Kugel aus Dreiecken, vom Rauschen verbeult, mit flachen Kanten
function felsM(v,F,sx=.62,sy=.62,fl=.5){const g=new THREE.IcosahedronGeometry(1,3),p=g.attributes.position,N=new Netz(),q=i=>{const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=.72+vnoise(x*1.5+9+v*7,y*1.5+z*1.7+9,v+3)*.5;return[x*d*sx,Math.max(-.12,y*d*sy+sy*.52),z*d*sx*.9]};const r=RNG(v+41);
  for(let i=0;i<p.count;i+=3){const a=q(i),b=q(i+1),c=q(i+2),u=[0,1,2].map(j=>b[j]-a[j]),w=[0,1,2].map(j=>c[j]-a[j]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;let C=F[0];const t=r();if(F.length>1&&t<fl*.4)C=F[1+(r()*(F.length-1)|0)];const m=.86+r()*.22,k=N.p.length/3;N.p.push(...a,...b,...c);for(let j=0;j<3;j++){N.n.push(...n.map(e=>e/l));N.c.push(...C.map(e=>e*m))}{const an=n.map(Math.abs),ax=an[1]>an[0]&&an[1]>an[2]?1:an[0]>an[2]?0:2;for(const p of[a,b,c]){N.u.push(...(ax===1?[p[0],p[2]]:ax===0?[p[2],p[1]]:[p[0],p[1]]).map(t=>t*.9));const j=N.n.length/3-(3-[a,b,c].indexOf(p)),R2=[p[0],p[1]-sy*.4,p[2]],m2=Math.hypot(...R2)||1;for(let g=0;g<3;g++)N.n[j*3+g]=N.n[j*3+g]*.55+R2[g]/m2*.45}}N.i.push(k,k+1,k+2)}return N.fertig()}
const farb=h=>hex(h).map(v=>(v/255)**2.2);
// ---------- Menschen und Infizierte aus sechs Körperteilen ----------
// Bildausschnitte aus der gezeichneten Figur (28 x 39 Punkte)
const ausB=(c,x,y,w,h)=>{const e=.02;return[(x+e)/c.W,1-(y+h-e)/c.H,(x+w-e)/c.W,1-(y+e)/c.H]};
function figurM(k,w){const K='fig'+(w?'~':'')+k;return M3[K]||(M3[K]=koerperM(k,w))}
function figurAlt(k){const s=CH[k],w=s[0][0].width,h=s[0][0].height,c=cv(w*3,h),x=c.getContext('2d');for(let d=0;d<3;d++)x.drawImage(s[d][0],d*w,0);const D={W:w*3,H:h},b=(d,X,Y,W,H)=>ausB(D,d*w+X,Y,W,H),px=.05,T3={},um=q=>[q[2],q[1],q[0],q[3]],mk=(n,f)=>{const N=new Netz();f(N);T3[n]=N.fertig()};T3.t=glattT(feinB(sauber(c),.2));
  if(h===39){const q=px,R0=(N,B,r,F,C)=>rund(N,...B.map(v=>v*q),r*q,F,C);
    mk('kopf',N=>{const r=b(2,10,5,10,12);R0(N,[-4.4,-.2,-4.3,4.4,10.4,4.3],2.6,{v:b(0,9.4,5,9.2,12),h:b(1,9.4,5,9.2,11),r,l:um(r),o:b(1,10,5,8,3),u:b(0,12,16,4,1)});R0(N,[-1.7,-1.6,-1.7,1.7,1,1.7],1.2,{a:b(0,12,16,4,1)},[.8,.8,.8])});
    mk('rumpf',N=>{const r=b(2,10,17,7,10);R0(N,[-4.9,-.6,-2.9,4.9,11.7,2.9],2.3,{v:b(0,9,16,10,11),h:b(1,9,16,10,11),r,l:um(r),o:b(0,10,17,8,1),u:b(0,10,26,8,1)});if(PAL[k]?.pack||/^p\d/.test(k)&&PAL.p0.pack)R0(N,[-3.7,2,-5.8,3.7,10.6,-2.4],1.3,{h:b(1,9,17,10,9),a:b(1,9,17,2,9)})});
    const A=(d,y0,y1)=>b(d,6,18+y0,3,y1-y0);mk('oarm',N=>R0(N,[-1.9,-5.8,-2,1.9,1.2,2],1.7,{a:A(0,0,4),h:A(1,0,4)}));mk('uarm',N=>{R0(N,[-1.6,-4,-1.7,1.6,.7,1.7],1.4,{a:A(0,2.5,5.2),h:A(1,2.5,5.2)});R0(N,[-1.4,-6.3,-1.5,1.4,-3.5,1.6],1.1,{a:b(0,7,24,1.6,1.8)})});
    const L=(d,y0,y1)=>d===2?b(2,12,27+y0,4,y1-y0):b(d,9,27+y0,4,y1-y0);mk('obein',N=>R0(N,[-2.3,-6.6,-2.4,2.3,1.2,2.4],1.9,{a:L(2,0,4),v:L(0,0,4),h:L(1,0,4)}));mk('ubein',N=>{R0(N,[-1.95,-4.6,-2,1.95,.9,2],1.6,{a:L(2,3.5,6.5),v:L(0,3.5,6.5),h:L(1,3.5,6.5)});R0(N,[-2.2,-5.5,-2.2,2.2,-2.9,3.9],1.2,{a:L(0,7.6,9.4)})});T3.m={H:11.9*q,S:21.9*q,K:23*q,ax:6.5*q,bx:2.5*q,oa:5.3*q,ob:6.2*q}}
  else{const f=w/48,q=.056*f,B=(d,X,Y,W,H)=>b(d,X*f,Y*f,W*f,H*f),R0=(N,A,r,F,C)=>rund(N,...A.map(v=>v*q),r*q,F,C);
    mk('kopf',N=>{const r=B(2,21,3,12,13);R0(N,[-6,-1,-5.6,6,12,5.6],3.4,{v:B(0,18,3,12,13),h:B(1,18,3,12,12),r,l:um(r),o:B(1,19,4,10,4),u:B(0,20,14,8,2)})});
    mk('rumpf',N=>{const r=B(2,16,14,14,18);R0(N,[-11,6,-7.6,11,21,7.6],5.4,{v:B(0,13,13,22,13),h:B(1,13,13,22,13),r,l:um(r),o:B(1,14,14,20,3),u:B(0,16,30,16,2)});R0(N,[-8.4,-1.5,-6.4,8.4,9,6.4],4,{v:B(0,15,24,18,10),h:B(1,15,24,18,10),a:B(2,17,24,12,10)})});
    mk('oarm',N=>R0(N,[-4.9,-10.5,-5,4.9,3.6,5],4.4,{a:B(0,5,17,7,10),h:B(1,5,17,7,10)}));mk('uarm',N=>{R0(N,[-3.9,-8,-4.2,3.9,1.6,4.2],3.5,{a:B(0,5,25,7,7)});R0(N,[-4.4,-12.5,-4.6,4.4,-6.4,4.8],3,{a:B(0,6,32,6,4)})});
    mk('obein',N=>R0(N,[-5,-8,-5.2,5,2,5.2],4,{a:B(0,14,33,8,5)}));mk('ubein',N=>{R0(N,[-4.2,-6,-4.4,4.2,1.6,4.4],3.3,{a:B(0,14,37,8,5)});R0(N,[-4.7,-7.2,-4.6,4.7,-3.2,7],2.2,{a:B(0,14,42,8,3)})});T3.m={H:14.4*q,S:18.5*q+14*q*.98,K:34*q,ax:13.6*q,bx:5.3*q,oa:9.4*q,ob:7.2*q,gr:1}}
  T3.s=stoff(T3.t);return T3}
// Gegenstand in der Hand oder am Boden
const DINGM=new Map();function dingM(k){let m=DINGM.get(k);if(!m&&typeof dingNetz==='function'&&SACHEN[k]){m={g:dingGeo(dingNetz(k)),s:SACHS()};DINGM.set(k,m)}if(!m){const w=geraet(k);if(w){const g=w.g.clone(),q=new THREE.Matrix4();g.applyMatrix4(q.makeRotationX(1.35));g.computeBoundingBox();const b=g.boundingBox;g.applyMatrix4(q.makeTranslation(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2));const l=1.25/Math.max(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z);g.applyMatrix4(q.makeScale(l*1.3,l,l));m={g,s:w.s};DINGM.set(k,m)}}if(!m){const c=ohneRand(IC[k]||IC.holz);m={g:relief(c,[.75],1/16,{unten:16}),s:stoff(glattT(feinB(c)),{at:.5})};DINGM.set(k,m)}return m}
// Schusswaffen waagerecht legen, Lauf nach vorn
const GEHR=new Map();function dreh45(g,k){let q=GEHR.get(k);if(!q){q=g.clone();const m=new THREE.Matrix4();q.applyMatrix4(m.makeTranslation(0,-.5,0));if(k==='karab'||k==='gewehr'||k==='werfer')q.applyMatrix4(m.makeRotationZ(-Math.PI/4));else if(k==='pistole'||k==='donner')q.applyMatrix4(m.makeRotationY(Math.PI));else if(k==='bogen')q.applyMatrix4(m.makeRotationZ(-Math.PI/4));GEHR.set(k,q)}return q}
