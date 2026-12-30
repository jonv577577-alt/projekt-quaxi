// Restlicht: Hohe Außenmauern mit Tor und Stachelbarrikaden, für den Hof rund ums Haus.
// Die Mauern zählen nicht als Hauswand (kein Dach darüber), halten aber Blicke, Schüsse und Infizierte ab. hoch = höher als ein Stockwerk.
'use strict';
const PALH=3.35,PALM=['palis','palist','paltor','paltoro'];
ob('palis',{n:'Hohe Holzmauer',so:1,hoch:1,hp:900,bd:{holz:12},st:1,d:'Über drei Meter hoch. Stell sie um dein Grundstück, dann kommt niemand einfach an dein Haus heran.'});
ob('palist',{n:'Hohe Steinmauer',so:1,hoch:1,hp:2400,bd:{stein:16,holz:3},st:1,d:'Die starke Außenmauer. Nur Sprengstoff kommt schnell durch.'});
ob('paltor',{n:'Hohes Tor',so:1,hoch:1,hp:1300,bd:{holz:16,metall:2},st:1,use:'door',tuer:1,auf:'paltoro',d:'Das Tor für deine Außenmauer. Du kannst ein Schloss einbauen.'});
ob('paltoro',{n:'Hohes Tor',hp:1300,st:1,use:'door',offen:'paltor',flat:0});
ob('stachb',{n:'Stachelbarrikade',so:1,inn:1,hp:240,bd:{holz:9,metall:1},st:1,d:'Angespitzte Pfähle mit Draht. Wer daran rüttelt, verletzt sich. Du kannst darüber schießen.'});
BUILDS.push('palis','palist','paltor','stachb');{const g=BGRUPPEN.find(g=>g[0]==='Verteidigung');if(g)g[1].unshift('palis','paltor','palist','stachb')}
HOEHER.palis='palist';for(const k of['palis','palist','stachb'])REIHE.add(k);
// ---------- Modelle ----------
const palPf=(o,x,z,h,q,c)=>{o.r([x,0,z],[x,h-.26,z],q,q*.94,c,9,o.A);o.r([x,h-.26,z],[x,h,z],q*.94,.008,'#c79a63',9,o.A)};
// Ein Arm von der Mitte zum Rand, a..b in Metern
function palArm(o,a,b){const n=Math.round((b-a)/.167);for(let k=0;k<n;k++){const x=a+(k+.5)*(b-a)/n;palPf(o,x,(k%2?.012:-.012),PALH-.1+((k*37+7)%11)*.017,.089,['#8a6340','#7d5736','#946c47'][k%3])}for(const y of[.75,2.35])o.w(a,y,.075,b,y+.13,.125,'#6b4a2e')}
MOEBB.palis=o=>palArm(o,-.5,.5);
const TORH=2.75;
MOEBB.paltor=o=>{for(const s of[-1,1])palPf(o,s*.47,0,PALH+.12,.1,'#6b4a2e');for(let k=0;k<6;k++)o.w(-.37+k*.1235,.06,-.035,-.37+k*.1235+.118,TORH,.035,k%2?'#9a6b41':'#8a5f3a',1);for(const y of[.42,2.2])o.m(-.38,y,.035,.38,y+.09,.056,'#4a5158',.008);o.w(-.34,1.2,.036,.36,1.32,.07,'#6b4a2e');o.w(-.47,TORH+.04,-.06,.47,TORH+.18,.06,'#6b4a2e');o.m(.2,1.42,.036,.3,1.56,.075,'#7d868e',.01);o.r([.25,1.34,.08],[.25,1.42,.08],.012,.012,'#aeb9c2',6)};
MOEBB.paltoro=o=>{for(const s of[-1,1])palPf(o,s*.47,0,PALH+.12,.1,'#6b4a2e');o.w(-.47,TORH+.04,-.06,.47,TORH+.18,.06,'#6b4a2e');for(let k=0;k<6;k++)o.w(-.41,.06,.03+k*.1235,-.34,TORH,.03+k*.1235+.118,k%2?'#9a6b41':'#8a5f3a');for(const y of[.42,2.2])o.m(-.34,y,.03,-.32,y+.09,.77,'#4a5158',.008);o.w(-.34,1.2,.04,-.305,1.32,.76,'#6b4a2e')};
MOEBB.stachb=o=>{o.r([-.48,.34,0],[.48,.34,0],.05,.045,'#6b4a2e',9,o.A);for(let k=0;k<5;k++){const x=-.4+k*.2,s=k%2?1:-1;o.r([x,.02,-s*.34],[x+.02,.62,s*.24],.042,.036,'#8a6340',8,o.A);o.r([x+.02,.62,s*.24],[x+.026,.86,s*.47],.036,.004,'#d0a878',8,o.A)}for(let q=0;q<2;q++)for(let k=0;k<22;k++){const f=t=>[-.47+t*.0427,.5+q*.16+Math.sin(t*1.9+q)*.055,Math.cos(t*1.9+q)*.07];o.r(f(k),f(k+1),.006,.006,'#8f989f',4);if(k%3===0){const p=f(k);o.r([p[0]-.02,p[1]-.025,p[2]],[p[0]+.02,p[1]+.025,p[2]],.005,.001,'#c2cbd0',3)}}};
// Steinmauer: gleiche Steine wie die Hauswand, höher, mit Abdeckung
function palStein(t){const K='palst'+t;if(M3[K])return M3[K];const q=wandTeil('wall2',t),g=q.g.clone();g.scale(1,PALH/EH,1.25);return M3[K]={g,s:q.s}}
{const t0=EGO.teile;EGO.teile=function(id,...r){if(id!=='palist')return t0.call(this,id,...r);const a=palStein('o'),b=palStein('w');return[{g:a.g,s:a.s},{g:b.g,s:b.s}]}}
const palN=o=>!!o&&(o.hoch||PALM.includes(o.id)||istWd(o));
function palForm(z,i){const W=z.w,x=i%W,n=k=>palN(O[z.o[k]]);return[x<W-1&&n(i+1),x>0&&n(i-1),n(i+W),n(i-W)]}
const palQuer=(z,i)=>{const[a,b,c,d]=palForm(z,i);return!a&&!b&&(c||d)};
{const d0=EGO.ding;EGO.ding=function(o,z,i,x,y,y0,d,neu,f){if(S.in||!PALM.includes(o.id)&&o.id!=='stachb')return d0.call(this,o,z,i,x,y,y0,d,neu,f);
  const pq=this.pops&&this.pops.get(f*1e8+i);if(pq!=null)y0+=(1-pq)*(1-pq)*.5;const wob=WOB[i]?Math.sin(WOB[i]*60)*.03:0,rein=(k,q,a)=>this.rein(this.topf('pl:'+k,q.g,q.s,{st:1,max:64}),this.dreh(a+wob,x+.5,y0,y+.5));
  if(o.id==='stachb'){const n=j=>{const p=O[z.o[j]];return p&&(p.id==='stachb'||palN(p))},a=!(n(i-1)||n(i+1))&&(n(i-z.w)||n(i+z.w))?-Math.PI/2:0;(this.teile(o.id,0)||[]).forEach((q,k)=>rein(o.id+k,q,a));return}
  if(o.use==='door'){const a=palQuer(z,i)?-Math.PI/2:0;(this.teile(o.id,0)||[]).forEach((q,k)=>rein(o.id+k,q,a));return}
  let F=palForm(z,i);if(!F.some(Boolean))F=[1,1,0,0];const W=[[0,'o'],[0,'w'],[-Math.PI/2,'o'],[-Math.PI/2,'w']],ecke=!(F[0]&&F[1]&&!F[2]&&!F[3]||F[2]&&F[3]&&!F[0]&&!F[1]);
  if(o.id==='palist'){F.forEach((v,k)=>v&&rein('st'+W[k][1],palStein(W[k][1]),W[k][0]));if(ecke)rein('stp',palStein('p'),0)}
  else{F.forEach((v,k)=>{if(!v)return;const s=W[k][1],T3=M3['palh'+s]||(M3['palh'+s]=(()=>{MOEBB.palh=q=>s==='o'?palArm(q,0,.5):palArm(q,-.5,0);const r=moebelM('palh');delete MOEBB.palh;return r})());T3.forEach((q,j)=>rein('ho'+s+j,q,W[k][0]))});if(ecke){const T4=M3.palhp||(M3.palhp=(()=>{MOEBB.palh=q=>palPf(q,0,0,PALH+.16,.115,'#6b4a2e');const r=moebelM('palh');delete MOEBB.palh;return r})());T4.forEach((q,j)=>rein('hop'+j,q,0))}}
  const hp=z.hp[i];if(hp!=null&&o.so){const q=hp/o.hp,k=q<.34?2:q<.67?1:0;if(q<.97&&SP.riss){const dk=o.id==='palist'?.25:.13;F=o.use==='door'?[1,1,0,0]:F;F.forEach((v,j)=>{if(!v)return;const e=j%2?-.5:0;this.rein(this.topf('priss'+k+j%2+o.id,()=>new Netz().box(e,0,-dk,e+.5,PALH-.2,dk,{r:0,l:0,u:0,o:0}).fertig(),()=>stoff(glattT(feinB(sauber(SP.riss[k]),.1)),{at:.5}),{st:1,sch:0}),this.dreh(W[j][0],x+.5,y0,y+.5))})}}};
 // Vorschau dreht sich mit der Mauer
 const g0=EGO.geist;EGO.geist=function(...r){g0.apply(this,r);const id=build&&build.id,g=REN.g;if(!g||!id||!PALM.includes(id)&&id!=='stachb'||!this.gm)return;const i=idx(g.x,g.y),a=palQuer(Z,i)?-Math.PI/2:0;for(const k in this.gm)if(k.startsWith('g'+id))this.gm[k].rotation.y=a}}
// ---------- Regeln ----------
{const l0=los;los=function(ax,ay,bx,by){if(!l0(ax,ay,bx,by))return false;const n=Math.ceil(hyp(bx-ax,by-ay)/6);for(let i=1;i<n;i++){const o=objAt((ax+(bx-ax)*i/n)>>4,(ay+(by-ay)*i/n)>>4);if(o&&o.hoch&&o.so&&!(EGO.on&&hoeheP()>EH*.9))return false}return true};
 const g0=ghost;ghost=function(){const r=g0();if(r&&r.ok&&build&&(PALM.includes(build.id)||build.id==='stachb')&&!r.rep){if(S.fz){r.ok=false;r.why='Das steht nur auf dem Erdboden'}else if(S.raft&&deck(r.i)){r.ok=false;r.why='Dafür ist das Floß zu klein'}}return r};
 // Rütteln an der Stachelbarrikade tut weh
 const h0=hitStruct;hitStruct=function(e){const o=O[Z.o[e.sti]];h0(e);if(o&&o.id==='stachb'&&e.hp>0&&!e.m.rng)hurtMob(e,e.m.wall?16:9,0,0)}}
{const b0=gartenBilder;gartenBilder=function(){b0();const mk=(a,b,d,tor)=>{const c=cv(16,34);for(let k=0;k<4;k++){R(c,k*4,3+(k%2),4,31,a);R(c,k*4,3+(k%2),1,31,b);R(c,k*4+3,3,1,31,d);R(c,k*4+1,1+(k%2),2,2,b)}for(const y of[11,25])R(c,0,y,16,2,tor?'#4a5158':d);if(tor)R(c,11,18,2,3,'#aeb9c2');return c};SP.palis=[mk('#8a6340','#a87c52','#5f4229')];SP.paltor=[mk('#9a6b41','#b98a58','#6b4a2e',1)];
  {const c=cv(16,34);R(c,0,0,3,34,'#6b4a2e');R(c,13,0,3,34,'#6b4a2e');R(c,0,2,16,3,'#6b4a2e');R(c,3,6,3,27,'#8a5f3a');SP.paltoro=[c]}
  {const c=cv(16,34);R(c,0,1,16,33,'#8b8983');for(let y=0;y<8;y++)for(let x=0;x<3;x++)R(c,(x*6+(y%2)*3)%16,2+y*4,5,3,(x+y)%3?'#9d9a93':'#7a7872');R(c,0,0,16,2,'#b4b1a8');SP.palist=[c]}
  {const c=cv(18,16);R(c,0,8,18,2,'#6b4a2e');for(let k=0;k<5;k++){line(c,1+k*4,14,3+k*3,1,'#a87748');line(c,2+k*4,14,4+k*3,1,'#7d5535')}line(c,0,5,17,6,'#c2cbd0');SP.stachb=[outline(c)]}}}
