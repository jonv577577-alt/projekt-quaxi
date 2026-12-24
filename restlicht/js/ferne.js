// Restlicht: Schwere Dinge werden in der Ferne gröber gezeichnet. Nah bleibt alles, wie es ist.
const GROB3={tri:g=>(g.index?g.index.count:g.attributes.position.count)/3|0,
 // Eckpunkte in kleinen Würfeln zusammenlegen. Die Lage teilen sich alle im Würfel (keine Risse), Farbe und Bild behält jede Blickrichtung für sich
 grob(g,fein=24){const P0=g.attributes.position,N0=g.attributes.normal,n=P0.count;let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++){const q=[P0.getX(i),P0.getY(i),P0.getZ(i)];for(let k=0;k<3;k++){if(q[k]<a[k])a[k]=q[k];if(q[k]>b[k])b[k]=q[k]}}
  const s=Math.max(.035,Math.max(b[0]-a[0],b[1]-a[1],b[2]-a[2])/fein),ort=new Map(),ecke=new Map(),neu=new Int32Array(n),wahl=[],lage=[];for(let i=0;i<n;i++){const w=((P0.getX(i)-a[0])/s|0)+((P0.getY(i)-a[1])/s|0)*512+((P0.getZ(i)-a[2])/s|0)*262144;let o=ort.get(w);if(o===undefined)ort.set(w,o=i);const r=N0?Math.round(N0.getX(i))+1+(Math.round(N0.getY(i))+1)*3+(Math.round(N0.getZ(i))+1)*9:0,k=o*27+r;let e=ecke.get(k);if(e===undefined){ecke.set(k,e=wahl.length);wahl.push(i);lage.push(o)}neu[i]=e}
  const I=g.index,m=I?I.count:n,ix=[],da=new Set();for(let t=0;t<m;t+=3){const q=[0,1,2].map(k=>neu[I?I.getX(t+k):t+k]),[x,y,z]=q.map(e=>lage[e]);if(x===y||y===z||x===z)continue;const l=q.slice().sort((c,d)=>c-d).join();if(da.has(l))continue;da.add(l);ix.push(...q)}
  const G1=new THREE.BufferGeometry();for(const k in g.attributes){const A=g.attributes[k],z=A.itemSize,B=new A.array.constructor(wahl.length*z);wahl.forEach((i,e)=>{const q=k==='position'?lage[e]:i;for(let c=0;c<z;c++)B[e*z+c]=A.array[q*z+c]});G1.setAttribute(k,new THREE.BufferAttribute(B,z,A.normalized))}
  G1.setIndex(new THREE.BufferAttribute(new(wahl.length>65535?Uint32Array:Uint16Array)(ix),1));return G1},
 // so grob, dass höchstens ein Drittel übrig bleibt, aber nie klobig
 passt(g){g.computeBoundingBox();const B=g.boundingBox;if(Math.max(B.max.x-B.min.x,B.max.y-B.min.y,B.max.z-B.min.z)>3.2)return g;/* Türme und Wracks behalten ihre Form */const z=this.tri(g)*.34;let r=null;for(const f of[24,18,14,11]){r=this.grob(g,f);if(this.tri(r)<=z)break}return r},
 // Hat dieses Ding eine grobe Fassung?
 gibt(o,t){if(!t||o.wall||o.id==='bush'||o.big&&/^(oak|pine|eistanne)$/.test(o.id))return false;if(t.tri===undefined)t.tri=t.reduce((n,q)=>n+this.tri(q.g),0);return t.tri>300},
 ab:n=>n>3000?7:n>500?11:n>300?14:1e9};
{const t0=EGO.teil0;EGO.teil0=function(id,v,fern){if(fern!==2)return t0.call(this,id,v,fern);const t=this.teile(id,v,0);return t&&t.map(q=>GROB3.tri(q.g)>250&&!q.g.attributes.skinIndex?{...q,g:GROB3.passt(q.g)}:q)}}
