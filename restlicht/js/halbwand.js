// Restlicht: Halbe Wand wie in Rust. Hüfthohe Brüstung für Dach und Hof: Man schießt darüber, Gegner müssen sie einreißen.
'use strict';
const HWH=.96;
ob('halbw',{n:'Halbe Holzwand',so:1,inn:1,hp:240,bd:{holz:3},st:1,brst:1,d:'Hüfthoch. Auf dem Dach oder im Hof schießt du darüber und bist halb geschützt.'});
ob('halbs',{n:'Halbe Steinwand',so:1,inn:1,hp:700,bd:{stein:4,holz:1},st:1,brst:1,d:'Hüfthoch und fest. Du schießt darüber und bist halb geschützt.'});
BUILDS.push('halbw','halbs');{const g=BGRUPPEN.find(g=>g[0]==='Haus');if(g)g[1].push('halbw','halbs')}
HOEHER.halbw='halbs';for(const k of['halbw','halbs'])REIHE.add(k);
const hwIst=o=>!!o&&!!o.brst,hwN=o=>!!o&&(o.brst||o.hoch||istWd(o)||o.use==='door');
// Arme wie bei Hauswänden: zur Seite, an der etwas anschließt; allein steht sie quer
function hwForm(z,i){const W=z.w,x=i%W,n=k=>hwN(O[z.o[k]]),f=[x<W-1&&n(i+1),x>0&&n(i-1),n(i+W),n(i-W)];return f.some(Boolean)?f:[1,1,0,0]}
function hwArm(o,a,b,st){if(st){o.m(a,HWH-.07,-.2,b,HWH,.2,'#a5a199',.02);return}const n=4;for(let k=0;k<n;k++){const x=a+k*(b-a)/n;o.w(x+.004,.03,-.05,x+(b-a)/n-.004,HWH-.1,.05,['#8f6540','#83593a','#996e47','#87603c'][k],1)}for(const y of[.16,.62])o.w(a,y,.05,b,y+.1,.085,'#6b4a2e');o.w(a,HWH-.1,-.11,b,HWH-.03,.11,'#a47a50')}
function hwPf(o,st){if(st)o.m(-.24,0,-.24,.24,HWH+.05,.24,'#97938b',.025);else{o.w(-.085,0,-.085,.085,HWH+.04,.085,'#6b4a2e');o.w(-.105,HWH+.04,-.105,.105,HWH+.075,.105,'#a47a50')}}
MOEBB.halbw=o=>{hwArm(o,-.5,.5,0);for(const s of[-1,1])o.w(s*.44-.06,0,-.065,s*.44+.06,HWH-.1,.065,'#6b4a2e')};
function hwTeil(id,t){const K='hwt'+id+t;if(M3[K])return M3[K];const st=id==='halbs';if(st&&t!=='p'){const q=wandTeil('wall2',t),g=q.g.clone();g.scale(1,(HWH-.05)/EH,1);const k=EGO.hwK(t);return M3[K]=[{g,s:q.s},...k]}
  MOEBB.hwtmp=o=>t==='p'?hwPf(o,st):hwArm(o,t==='o'?0:-.5,t==='o'?.5:0,st);const r=moebelM('hwtmp');delete MOEBB.hwtmp;return M3[K]=r}
EGO.hwK=t=>{MOEBB.hwtmp=o=>o.m(t==='o'?0:-.5,HWH-.08,-.2,t==='o'?.5:0,HWH,.2,'#a5a199',.02);const r=moebelM('hwtmp');delete MOEBB.hwtmp;return r};
{const t0=EGO.teile;EGO.teile=function(id,...r){if(id!=='halbs')return t0.call(this,id,...r);return[...hwTeil('halbs','o'),...hwTeil('halbs','w')]};
 const d0=EGO.ding;EGO.ding=function(o,z,i,x,y,y0,d,neu,f){if(S.in||!hwIst(o))return d0.call(this,o,z,i,x,y,y0,d,neu,f);
  const pq=this.pops&&this.pops.get(f*1e6+i);if(pq!=null)y0+=(1-pq)*(1-pq)*.5;const wob=WOB[i]?Math.sin(WOB[i]*60)*.03:0,F=hwForm(z,i),W=[[0,'o'],[0,'w'],[-Math.PI/2,'o'],[-Math.PI/2,'w']],rein=(t,a)=>hwTeil(o.id,t).forEach((q,j)=>this.rein(this.topf('hwt'+o.id+t+j,q.g,q.s,{st:1,max:64}),this.dreh(a+wob,x+.5,y0,y+.5)));
  F.forEach((v,k)=>v&&rein(W[k][1],W[k][0]));if(!(F[0]&&F[1]&&!F[2]&&!F[3]||F[2]&&F[3]&&!F[0]&&!F[1])||o.id==='halbw')rein('p',0);
  const hp=z.hp[i];if(hp!=null&&hp/o.hp<.97&&SP.riss){const q=hp/o.hp,k=q<.34?2:q<.67?1:0,dk=o.id==='halbs'?.23:.125;F.forEach((v,j)=>{if(!v)return;const e=j%2?-.5:0;this.rein(this.topf('hwriss'+k+j%2+o.id,()=>new Netz().box(e,0,-dk,e+.5,HWH,dk,{r:0,l:0,u:0,o:0}).fertig(),()=>stoff(glattT(feinB(sauber(SP.riss[k]),.1)),{at:.5}),{st:1,sch:0}),this.dreh(W[j][0],x+.5,y0,y+.5))})}};
 const g0=EGO.geist;EGO.geist=function(...r){g0.apply(this,r);const id=build&&build.id,g=REN.g;if(!g||!id||!OID[id]||!hwIst(O[OID[id]])||!this.gm)return;const F=hwForm(Z,idx(g.x,g.y)),a=!F[0]&&!F[1]?-Math.PI/2:0;for(const k in this.gm)if(k.startsWith('g'+id))this.gm[k].rotation.y=a};
 const b0=gartenBilder;gartenBilder=function(){b0();{const c=cv(16,20);for(let k=0;k<4;k++){R(c,k*4,6,4,14,k%2?'#8f6540':'#83593a');R(c,k*4+3,6,1,14,'#5f4229')}R(c,0,4,16,2,'#a47a50');SP.halbw=[c]}{const c=cv(16,20);R(c,0,5,16,15,'#8b8983');for(let y=0;y<4;y++)for(let x=0;x<3;x++)R(c,(x*6+(y%2)*3)%16,6+y*4,5,3,(x+y)%3?'#9d9a93':'#7a7872');R(c,0,3,16,2,'#b4b1a8');SP.halbs=[c]}}}
