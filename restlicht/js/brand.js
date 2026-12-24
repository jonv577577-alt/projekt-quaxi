// Restlicht: Brennende Gegner. Die Handfackel setzt manchmal in Brand, Flammen züngeln am Körper und werfen Licht.
'use strict';
Object.defineProperty(I.fackel,'burn',{get:()=>Math.random()<.35?1:0,enumerable:true,configurable:true});
I.fackel.d='In der Hand macht sie die Nacht hell. Schläge setzen Gegner manchmal in Brand. Eine Fackel brennt fünf Minuten.';
{const g0=EGO.geist;EGO.geist=function(...a){const r=g0.apply(this,a);let n=0;for(const e of E){if(!(e.burn>0)||e.gift||e.hp<=0||e.z!==S.fz)continue;const d=hyp(e.x-P.x,e.y-P.y)/T;if(d>22||++n>5)continue;const M=ZON.mass(e),h=(M.o||1.7)*.92,w=Math.max(.12,e.m.r/T*.55),q=Math.min(1,e.burn*1.6),m=d>9?3:6,ax=(P.x-e.x)/T/(d||1),ay=(P.y-e.y)/T/(d||1);for(let k=0;k<m;k++){const u=[-.7,.65,.05,-.4,.45,0][k]*w*1.25,v=w*.8+.1;this.flamme(e.x/T+ax*v-ay*u,M.b+h*[.08,.16,.3,.46,.6,.74][k],e.y/T+ay*v+ax*u,(.82-.07*k)*q*clamp(h/1.6,.55,1.7),k*3+e.x*.1)}}return r};
 let t=0;const u0=update;update=function(dt){u0(dt);if((t-=dt)>0)return;t=.1;for(const e of E)if(e.burn>0&&!e.gift&&e.hp>0&&e.z===S.fz&&hyp(e.x-P.x,e.y-P.y)<260)LTS.push({x:e.x,y:e.y-6,r:70+Math.random()*14,l:.14,c:'#ff9a42'})}}
