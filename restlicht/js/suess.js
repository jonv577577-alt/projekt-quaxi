// Restlicht: Süß oder salzig auf der großen Karte. Meer ist weites Wasser, das bis zum Kartenrand reicht. Flüsse, Bäche und Seen sind süß.
'use strict';
const SUESS={K:8,m:new WeakMap,
 // Grobes Raster: offenes Wasser vom Rand her fluten, danach zwei Zellen Saum für Strand und Buchten
 meer(z){let r=this.m.get(z);if(r)return r;const K=this.K,W=z.w,n=W/K|0,h=(z.o.length/W|0)/K|0,v=new Uint8Array(n*h),f=new Uint8Array(n*h),q=[];
  for(let y=0;y<h;y++)for(let x=0;x<n;x++){let c=1;for(let b=1;b<K&&c;b+=3)for(let a=1;a<K;a+=3)if(z.g[(y*K+b)*W+x*K+a]!==G.WATER){c=0;break}v[y*n+x]=c}
  const weit=(x,y)=>{for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<n&&Y<h&&!v[Y*n+X])return false}return true},
   auf=(x,y)=>{if(x<0||y<0||x>=n||y>=h||f[y*n+x]||!weit(x,y))return;f[y*n+x]=1;q.push(y*n+x)};
  for(let k=0;k<n;k++){auf(k,0);auf(k,h-1)}for(let k=0;k<h;k++){auf(0,k);auf(n-1,k)}
  for(let k=0;k<q.length;k++){const x=q[k]%n,y=q[k]/n|0;auf(x+1,y);auf(x-1,y);auf(x,y+1);auf(x,y-1)}
  const s=new Uint8Array(n*h);for(const i of q){const x=i%n,y=i/n|0;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<n&&Y<h)s[Y*n+X]=1}}
  for(let k=0;k<n;k++)s[k]=s[(h-1)*n+k]=1;for(let k=0;k<h;k++)s[k*n]=s[k*n+n-1]=1;
  r={s,n};this.m.set(z,r);return r}};
{const s0=salzig;salzig=function(i){const z=S.over;if(S.in||S.wo||!z.kf)return s0(i);const x=i%z.w,y=i/z.w|0;if(x<KA&&y<KA)return s0(i);const m=SUESS.meer(z);return!!m.s[(y>>3)*m.n+(x>>3)]}}
// Einmal beim Betreten der Welt berechnen, damit es am ersten Ufer nicht hakt
{const p0=play;play=function(...a){const r=p0.apply(this,a);if(S&&S.over&&S.over.kf)SUESS.meer(S.over);return r}}
