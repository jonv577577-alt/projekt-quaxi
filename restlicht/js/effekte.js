// Restlicht: Staub, Trümmer, Spritzer und Rauch. Bauteile fallen ein und stauben beim Aufsetzen, Zerstörtes zerbricht in Stücke.
'use strict';
let WO=[],BR=[],RI=[];const SETZ=new Map(),PUFF={};
// ---------- Wolken: eigene kleine Pixelbilder, die sich auflösen ----------
function puffBild(c,v,f){const k=c+v+f;if(PUFF[k])return PUFF[k];const im=cv(22,22),x=im.x,r=[4,6,7.6,8.6,9.2][f],n=parseInt(c.slice(1),16),h=q=>'#'+[16,8,0].map(s=>clamp(((n>>s)&255)*q|0,0,255).toString(16).padStart(2,'0')).join(''),hell=h(1.16),dun=h(.76);
  const B=[0,1,2,3,4].map(k=>{const a=k*1.257+v*.9,d=k?r*.42:0;return[11+Math.cos(a)*d,11+Math.sin(a)*d*.8,r*(k?.52+.12*hash(k,v,3):.62)]});
  for(let j=0;j<22;j++)for(let i=0;i<22;i++){let m=-9;for(const[a,b,q]of B)m=Math.max(m,q-hyp(i-a,j-b));if(m<0)continue;const lo=hash(i>>1,j>>1,v*7+5);if(f>1&&lo<(f-1)*.2+(m<1.2?.15:0))continue;const l=(11-i)+(11-j)*1.4;x.fillStyle=l>r*.7&&m<r*.4?hell:l<-r*.7&&m<r*.34?dun:c;x.fillRect(i,j,1,1)}
  return PUFF[k]=im}
// g Größe, a Deckkraft, vx/vy Trieb, l Dauer, w Wartezeit
function wolke(x,y,c,o={}){if(WO.length>(REN.spar?34:90))return;const l=(o.l||.55)*(.8+Math.random()*.45);WO.push({x,y,c,v:Math.random()*4|0,vx:o.vx||0,vy:o.vy??-6,l,l0:l,g:o.g||1,a:o.a||.8,w:o.w||0,st:o.st||.02})}
// ---------- Brocken: fliegen, prallen auf, bleiben kurz liegen ----------
function brocken(x,y,cs,n,sp,o={}){if(REN.spar)n=n>>1;for(let k=0;k<n&&BR.length<150;k++){const a=Math.random()*TAU,s=sp*(.35+Math.random()*.8);BR.push({x:x+(Math.random()*8-4),y:y+(Math.random()*4-2),h:o.h==null?4+Math.random()*10:o.h*Math.random(),vx:Math.cos(a)*s+(o.vx||0),vy:Math.sin(a)*s*.6+(o.vy||0),vh:(o.auf||60)*(.5+Math.random()*.8),c:cs[k%cs.length],b:o.klein?1:1+(Math.random()*2.4|0),t:o.klein?1:1+(Math.random()*1.7|0),l:(o.l||1.1)*(.7+Math.random()*.6),fl:o.fl||0})}}
const ring=(x,y,r,l,c)=>RI.push({x,y,r,l,l0:l,c});
// ---------- Stoffe ----------
const STOFFE={holz:{s:'#b7a083',b:['#ad7f52','#7d5535','#c99b66']},stein:{s:'#a3a198',b:['#848a92','#535862','#a8b1bb']},stahl:{s:'#a7a9aa',b:['#a8b1bb','#5d6570','#d5dce2']},stoff:{s:'#b5ab98',b:['#b9a184','#8a6a4c']},rost:{s:'#a08a76',b:['#8a5a3a','#5d6570','#c98443']},laub:{s:'#8f9a68',b:['#50773a','#3d6031','#6d9447']},eis:{s:'#d6e6ec',b:['#bfe0ea','#8fc4d8','#f2fbff']},glut:{s:'#57504f',b:['#2c2830','#4a4450','#ff8a3a']}};
function stoffVon(o){const c=o.bd||{},id=o.id;if(id==='wall3'||id==='stuer'||c.metall||c.hqm)return'stahl';if(id==='wall2'||id==='kweg'||id==='ofen'||id==='herd'||(c.stein||0)>(c.holz||0))return'stein';if(c.schrott)return'rost';if(o.st)return'holz';if(id==='eisblock')return'eis';if(id==='obsid')return'glut';if(['car','barrel','ore','server','wgesch','fturm'].includes(id))return'rost';return o.tl==='axe'?'holz':o.tl==='pick'?'stein':'stoff'}
const feldOrt=i=>[(i%Z.w)*T+8,(i/Z.w|0)*T+8];
// ---------- Bauen ----------
function aufstell(i,id,n){const o=O[OID[id]]||{id,st:1,bd:FLOOR.bd};SETZ.set(i,{z:Z,t:REN.t+(n||0)*.035,s:stoffVon(o),f:o.flat||o.tepp||id==='floor',e:n||0})}
function aufgesetzt(i,q){const[x,y]=feldOrt(i),m=STOFFE[q.s],fl=q.f;for(const d of fl?[-1,1]:[-1,1,-.5,.5])wolke(x+d*7,y+7,m.s,{vx:d*(fl?14:34),vy:-5-Math.random()*7,g:fl?.6:.8+Math.random()*.5,l:fl?.4:.85,a:.88,st:.05});if(!fl){wolke(x,y+8,m.s,{vy:6,g:1,l:.7,a:.8});if(q.e%2===0)wolke(x+Math.random()*10-5,y+2,m.s,{vy:-16,g:.9,l:1,a:.42,w:.08});brocken(x,y+6,m.b,q.e>3?3:6,34,{klein:q.s!=='stahl',l:.8,h:3,auf:44});if(q.s==='stahl')for(let k=0;k<5;k++)part(x+Math.random()*12-6,y+4,'#ffe08a',55,.35);if(q.e<1)shake=Math.max(shake,1.2)}}
// Versatz beim Einfallen: null heißt noch nicht zu sehen
function einfall(i,Q){const q=SETZ.get(i);if(!q||q.z!==Q)return 0;const t=REN.t-q.t;if(t<0)return null;if(t<.13)return q.f?0:-Math.round(13*(1-(t/.13)**2));if(!q.ab){q.ab=1;aufgesetzt(i,q)}if(t<.18)return q.f?0:1;SETZ.delete(i);return 0}
// ---------- Zerbrechen: hängt an setObj ----------
function zerfall(i,o){if(!S||paused&&!build||o.npc||o.box==='grave')return;const[x,y]=feldOrt(i);if(hyp(x-P.x,y-P.y)>330||(o.pk&&!o.st))return;if(o.st||o.wall){const m=STOFFE[stoffVon(o)],fl=o.flat||o.tepp;brocken(x,y+2,m.b,fl?5:15,46,{h:fl?3:22,auf:50,l:1.7});for(let k=0;k<(fl?2:6);k++)wolke(x+Math.random()*16-8,y+6-Math.random()*(fl?2:14),m.s,{vx:Math.random()*30-15,vy:-8-Math.random()*8,g:.8+Math.random()*.5,l:.8,a:.85,w:k*.03})}
  else if(o.dr&&o.so){if(['oak','pine','dead'].includes(o.id))return;const m=STOFFE[stoffVon(o)];brocken(x,y+2,m.b,12,50,{h:12,auf:70,l:1.5});for(let k=0;k<4;k++)wolke(x+Math.random()*14-7,y+4-Math.random()*6,m.s,{vx:Math.random()*30-15,g:.8+Math.random()*.4,l:.7,w:k*.03})}}
function hiebStaub(o,X,Y){const b=o.big&&o.id!=='mast',m=STOFFE[stoffVon(o)],r=Math.sign(P.x-X)||1;brocken(X+r*4,Y+2,m.b,o.pk?0:4,30,{h:9,auf:52,vx:r*26,klein:1,l:.9});if(b&&o.id!=='dead')for(let k=0;k<3;k++)BR.push({x:X+Math.random()*24-12,y:Y+Math.random()*6,h:26+Math.random()*16,vx:Math.random()*10-5,vy:0,vh:0,c:STOFFE.laub.b[k],b:2,t:1,l:2.2,fl:1});else if(!o.pk&&stoffVon(o)!=='holz')wolke(X+r*5,Y,m.s,{vx:r*14,g:.5,l:.35,a:.6})}
function baumAuf(f){for(let k=0;k<8;k++)wolke(f.x+f.d*(8+k*5),f.y-1+Math.random()*4,k%2?'#a89a7c':'#8f9a68',{vx:Math.random()*20-10,vy:-7-Math.random()*8,g:.8+Math.random()*.6,l:.8,w:k*.015});brocken(f.x+f.d*26,f.y,STOFFE.laub.b,14,60,{h:8,auf:70,l:1.8,fl:1})}
// ---------- Figuren ----------
const BODENS={0:'#9c9a74',1:'#8a8560',2:'#a08664',3:'#d9c79a',5:'#9a948c',7:'#a6a49c',8:'#8f8a84',11:'#9a9690',12:'#eef5f8',14:'#7d7470',15:'#8f8a84'};
function schrittStaub(){const g=Z.g[idx(tx(P.x),tx(P.y))],c=BODENS[g];if(!c||REN.rn>.3&&!dach()&&g!==G.SNOW)return;const gras=g<2;if(gras&&P.step%2)return;wolke(P.x-Math.sign(IN.x)*3,P.y+4,c,{vx:-IN.x*9,vy:-4,g:g===G.SAND||g===G.SNOW||g===G.DIRT?.42:.3,l:.36,a:gras?.4:.6})}
function rollStaub(){const c=BODENS[Z.g[idx(tx(P.x),tx(P.y))]];if(c)for(let k=0;k<4;k++)wolke(P.x+Math.random()*8-4,P.y+4,c,{vx:-P.rx*(14+k*6),vy:-P.ry*16-3,g:.5+Math.random()*.3,l:.45,w:k*.05})}
const BLUTF={speier:['#b6cf4a','#808e34'],blaeh:['#9aa848','#5f6a2c'],spzr:0};
function blutSpritz(e,kx,ky,d){const f=BLUTF[e.k]??(e.m.mensch||e.m.beast||e.m.prey?['#a8232a','#7a161c']:['#7a2420','#4f1614']);if(!f)return;const l=hyp(kx,ky)||1;brocken(e.x,e.y+2,f,Math.min(9,3+d/8|0),14,{h:12,auf:34,vx:kx/l*42,vy:ky/l*30,l:2.6,klein:d<16})}
function schussRauch(a,w){const x=P.x+Math.cos(a)*15,y=P.y-6+Math.sin(a)*15;for(let k=0;k<2;k++)wolke(x+Math.cos(a)*k*5,y+Math.sin(a)*k*5,'#b9b6ae',{vx:Math.cos(a)*(20-k*8),vy:Math.sin(a)*14-8,g:.45+k*.15,l:.5,a:.6});BR.push({x:P.x,y:P.y+3,h:9,vx:-Math.cos(a)*18+(Math.random()*16-8),vy:12+Math.random()*10,vh:46,c:'#e8b84a',b:2,t:1,l:2.4,fl:0})}
function knallWolke(x,y,r){ring(x,y,r*1.05,.32,'#fff0c0');ring(x,y,r*.7,.42,'#ff9a4a');for(let k=0;k<16;k++){const a=k*.393,d=r*.32*Math.random();wolke(x+Math.cos(a)*d,y+Math.sin(a)*d*.7,k<5?'#ffb050':k<9?'#8a5f4a':'#4b454a',{vx:Math.cos(a)*38,vy:Math.sin(a)*24-16,g:1.2+Math.random()*.9,l:k<5?.4:1.2,a:.92,w:k<5?0:.05})}brocken(x,y,['#4b454a','#7a6a5a','#ff9a3a'],22,105,{h:6,auf:120,l:1.7})}
// ---------- Takt ----------
let feuT0=0;
function effektTakt(dt){for(const w of WO){if(w.w>0){w.w-=dt;continue}w.l-=dt;w.x+=w.vx*dt;w.y+=w.vy*dt;w.vx*=1-2.6*dt;w.vy*=1-1.2*dt}WO=WO.filter(w=>w.l>0);
  for(const b of BR){b.l-=dt;if(b.h>0||b.vh>0){b.x+=b.vx*dt+(b.fl?Math.sin(b.l*7)*10*dt:0);b.y+=b.vy*dt;b.vh-=(b.fl?42:230)*dt;if(b.fl&&b.vh<-22)b.vh=-22;b.h+=b.vh*dt;if(b.h<=0){b.h=0;if(b.vh<-55&&!b.fl){b.vh*=-.32;b.vx*=.5;b.vy*=.5}else b.vh=0}}}BR=BR.filter(b=>b.l>0);for(const r of RI)r.l-=dt;RI=RI.filter(r=>r.l>0);
  if((feuT0-=dt)<=0){feuT0=REN.spar?.6:.26;let n=0;for(const i of Z.live){const o=O[Z.o[i]];if(!o||o.id!=='fire'&&o.id!=='lagerf')continue;const[x,y]=feldOrt(i);if(Math.abs(x-P.x)>170||Math.abs(y-P.y)>220)continue;if(n++>3)break;wolke(x+Math.random()*4-2,y-8,'#8b868a',{vx:5+Math.sin(REN.t*.6)*5,vy:-17,g:.55+Math.random()*.4,l:1.7,a:.34,st:.4})}}}
const effektWeg=()=>{WO=[];BR=[];RI=[];SETZ.clear()};
// ---------- Zeichnen ----------
function malBrocken(X,ox,oy){for(const b of BR){const x=b.x-ox|0,y=b.y-oy|0;if(x<-8||y<-40||x>REN.vw+8||y>REN.vh+40)continue;X.globalAlpha=Math.min(1,b.l*2.5);if(b.h>2){X.fillStyle='rgba(10,12,20,.3)';X.fillRect(x,y,b.b,1)}X.fillStyle=b.c;X.fillRect(x,(b.y-b.h-oy|0)-b.t+1,b.b,b.t)}X.globalAlpha=1}
function malWolken(X,ox,oy){for(const w of WO){if(w.w>0)continue;const q=1-w.l/w.l0,f=Math.min(4,q*5|0),s=Math.round(22*w.g*(.7+q*.55)),x=w.x-ox-s/2|0,y=w.y-oy-s/2|0;if(x>REN.vw||y>REN.vh||x<-s||y<-s)continue;X.globalAlpha=w.a*Math.min(1,(1-q)*1.9)*Math.min(1,(q*w.l0+.02)/w.st);X.drawImage(puffBild(w.c,w.v,f),x,y,s,s)}
  for(const r of RI){const q=1-r.l/r.l0,R0=r.r*(.25+.75*Math.sqrt(q));X.globalAlpha=(1-q)*.8;X.fillStyle=r.c;REN.ring(X,r.x-ox|0,r.y-oy|0,Math.max(1,R0-1-5*(1-q)),R0)}X.globalAlpha=1}
