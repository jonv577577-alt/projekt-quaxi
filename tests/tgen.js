const fs=require('fs');new Function(fs.readFileSync(process.cwd()+'/../restlicht/js/core.js','utf8')+fs.readFileSync(process.cwd()+'/../restlicht/js/gen.js','utf8').replace(/'use strict';/,'')+`
let bad=0,ms=0;const flood=(z,sx,sy,open)=>{const s=new Uint8Array(z.w*z.h),q=[(sy/T|0)*z.w+(sx/T|0)];s[q[0]]=1;while(q.length){const i=q.pop();for(const j of[i-1,i+1,i-z.w,i+z.w]){if(j<0||j>=s.length||s[j])continue;if(z.g[j]===G.WATER||z.g[j]===G.VOID)continue;s[j]=1;const o=O[z.o[j]];if(o&&o.so&&!(open&&o.id==='ddoor'))continue;q.push(j)}}return s};
for(let k=1;k<=60;k++){const t=Date.now();const z=genWorld(k*7919);ms+=Date.now()-t;const s=flood(z,z.sx,z.sy);let c={},b=0,br=0;for(let i=0;i<z.o.length;i++){const o=O[z.o[i]];if(!o)continue;c[o.id]=(c[o.id]||0)+1;if(o.box||o.use){b++;if(!s[i])br++}}
 for(const u of['mast','bunker']){const i=z.o.indexOf(OID[u]);if(i<0||!s[i]){bad++;console.log('unreach',u,k)}}
 if(k<3)console.log(JSON.stringify(c),'boxes',b,'unreach',br);if(br>b*.15)console.log('viele unerreichbar',k,br,b);if(z.o[(z.sy/T|0)*z.w+(z.sx/T|0)])bad++;
 const d=genBunker(k*31,1+k%4),q=flood(d,d.sx,d.sy),q2=flood(d,d.sx,d.sy,1);const ki=d.o.indexOf(OID.kcrate),bi=d.o.indexOf(OID.bchest);if(ki<0||bi<0||!q[ki]||q[bi]||!q2[bi]){bad++;console.log('bunker',k,ki,bi,q[ki],q[bi],q2[bi])}if(k<3)console.log('mobs',d.mobs.length)}
console.log('bad',bad,'ms',ms/60)`)()
