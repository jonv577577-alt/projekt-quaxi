// Restlicht: Decken und Dächer halten Sprengungen nicht ewig stand. z.dh[Feld] = was vom Bauteil über diesem Feld noch heil ist (1 bis 0).
// Höhere Ausbaustufen halten so viel aus wie die Wand derselben Stufe. Steht oben noch etwas, geht das zuerst kaputt.
'use strict';
function dkSchaden(f,i,k,teil){const z=zone(f);if(!z)return 0;const da=dkDach(f,i),u=dkOben(f);if(!da&&!(u&&u.g[i]===G.WOOD))return 0;
  if(!da&&u.o[i]){if(SPG.ziel_(O[u.o[i]]))SPG.schaden(u,i,k,teil);return 1}
  const s=clamp(da?stufeB(z,i,2):stufeB(u,i,1),1,4),h=((z.dh||{})[i]??1)-teil/RAID['wand'+(s||1)][RAIDN[k]];
  if(h>.04){(z.dh=z.dh||{})[i]=Math.round(h*1000)/1000;return 1}
  if(z.dh)delete z.dh[i];if(!dkWeg(f,i,da?'dachs':'decke'))return 0;const W=z.w;SPG.truemmer(i%W*T+8,(i/W|0)*T+8,f+1,{id:'decke',bd:s===4?{hqm:1}:s===3?{metall:1}:s===2?{stein:1}:{}});dkLos(f,i);return 2}
// Was danach nirgends mehr aufliegt, stürzt hinterher
function dkLos(f,i0){const z=zone(f),W=z.w,u=dkOben(f),ist=i=>dkDach(f,i)||!!(u&&u.g[i]===G.WOOD);for(const d of[1,-1,W,-W]){const s=i0+d;if(!ist(s))continue;const q=[s],da=new Set(q);let halt=0;for(let n=0;n<q.length&&!halt&&n<900;n++){const j=q[n];for(const e of[0,1,-1,W,-W]){const o=O[z.o[j+e]];if(dkWand(o)||o&&o.id==='stair'){halt=1;break}}for(const e of[1,-1,W,-W])if(!da.has(j+e)&&ist(j+e)){da.add(j+e);q.push(j+e)}}
    if(halt)continue;for(const j of q){if(u&&u.o[j])continue;if(z.dh)delete z.dh[j];if(dkWeg(f,j,dkDach(f,j)?'dachs':'decke'))SPG.truemmer(j%W*T+8,(j/W|0)*T+8,f+1,{id:'decke',bd:{}})}}}
{const b0=SPG.bum;SPG.bum=function(k,x,y,h,f,ziel){b0.apply(this,arguments);if(S.in||S.wo)return;const X=x>>4,Y=y>>4,nah=k==='c4'?1.6:k==='rakete'?1.7:1.3,oben=(h-f*EH)/EH;
   for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){if(!inZ(X+a,Y+b))continue;const q=hyp((X+a+.5)*T-x,(Y+b+.5)*T-y)/T;if(q>=nah)continue;const i=(Y+b)*Z.w+X+a,t=q<.75?1:.45;dkSchaden(f,i,k,t*clamp(.35+oben*.65,.35,1));if(f>0&&oben<.35)dkSchaden(f-1,i,k,t)}EGO.neu=1};
 // Ausgebessert ist es wieder ganz: neu gesetzt, abgerissen oder ausgebaut
 const w0=dkWeg;dkWeg=function(f,i,art){const r=w0(f,i,art),z=zone(f);if(r&&z.dh)delete z.dh[i];return r};
 const h0=hebe;hebe=function(z,i,t,b,...r){const n=h0(z,i,t,b,...r);if(n&&b){const u=S.ups||[],z1=b===2?z:u.indexOf(z)>0?u[u.indexOf(z)-1]:S.over;if(z1.dh&&(b===2||z!==S.over))delete z1.dh[i]}return n}}
