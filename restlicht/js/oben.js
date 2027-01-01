// Restlicht: Das obere Stockwerk der Stadthäuser. Eine feste Leiter führt durch die geborstene Decke, oben liegt etwas, und man sieht über die Dächer.
// Die Löcher sind echt: Wer hineintritt, fällt ins Erdgeschoss. Hohe Mauerreste halten auf, niedrige kann man überspringen.
// S.std={Hausschlüssel:1} merkt sich eingerichtete Häuser; Leiter und Kiste liegen als gewöhnliche Dinge in der Welt
'use strict';
ob('rleiter',{n:'Leiter'});
ob('okiste',{n:'Kiste im Obergeschoss',box:'stadt',oben:1});
LOOT.stadt=[2,4,[['schrott',7,14,5],['stoff',3,7,3.5],['dose',1,2,3],['wasser',1,1,2],['verband',1,3,3],['teile',1,2,2.6],['kugel',5,11,2.4],['pulver',2,4,2.2],['metall',4,8,2.4],['leder',2,4,2],['medkit',1,1,1],['molo',1,1,.7],['krach',1,1,.7],['visier',1,1,.22],['lampe',1,1,.35],['pistole',1,1,.3],['machete',1,1,.4],['skarte',1,1,.7]]];
const OBEN={st:null,
 // Feld der Leiter im Haus oder -1
 leiter(r){const z=S.over,W=z.w,id=OID.rleiter;for(let y=r.y0+1;y<r.y1;y++)for(let x=r.x0+1;x<r.x1;x++)if(z.o[y*W+x]===id)return y*W+x;return-1},
 haus(px,py){const x=px>>4,y=py>>4;for(const r of RUI)if(x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1&&STADTH.ist(r))return r;return null},
 // Höhe der Mauer an diesem Punkt über der Decke, 0 im Raum
 mauer(r,px,py){const x=px/T,y=py/T,D=.42,X1=r.x1+1,Z1=r.y1+1;let h=0;if(y<r.y0+D)h=Math.max(h,STADTH.kante(r,0,x-r.x0,X1-r.x0));if(y>Z1-D)h=Math.max(h,STADTH.kante(r,1,x-r.x0,X1-r.x0));if(x<r.x0+D)h=Math.max(h,STADTH.kante(r,2,y-r.y0,Z1-r.y0));if(x>X1-D)h=Math.max(h,STADTH.kante(r,3,y-r.y0,Z1-r.y0));return h},
 hoehe(r,px,py){const x=px>>4,y=py>>4;if(STADTH.loch(r,x,y)||S.over.o[y*S.over.w+x]===OID.rleiter)return 0;const h=this.mauer(r,px,py);return EH+.1+(h>.2?h:0)},
 // Plätze suchen: Leiter an einer heilen Innenwand, Kiste so weit weg wie möglich, aber zu Fuß zu erreichen
 plan(r){const z=S.over,W=z.w,Q=RNG(r.s+77),L=[],frei=(x,y)=>{const i=y*W+x;return!z.o[i]&&![G.WATER,G.VOID,G.LAVA].includes(z.g[i])&&!(z.mb&&z.mb[i])},drin=(x,y)=>x>r.x0&&y>r.y0&&x<r.x1&&y<r.y1;
  for(let y=r.y0+1;y<r.y1;y++)for(let x=r.x0+1;x<r.x1;x++)if(frei(x,y))for(let d=0;d<4;d++){const a=TRI[d][0],b=TRI[d][1],w=O[z.o[(y+b)*W+x+a]];if(drin(x+a,y+b)||!w||w.id!=='rwall'||!drin(x-a,y-b)||STADTH.loch(r,x-a,y-b))continue;const o=O[z.o[(y-b)*W+x-a]];if(o&&o.so)continue;L.push([x,y,d])}
  while(L.length){const[x,y,d]=L.splice(Q()*L.length|0,1)[0],s=(y-TRI[d][1])*W+x-TRI[d][0],D=new Map([[s,0]]),q=[s];for(let n=0;n<q.length;n++){const i=q[n];for(const j of[i-1,i+1,i-W,i+W]){const X=j%W,Y=j/W|0;if(D.has(j)||!drin(X,Y)||STADTH.loch(r,X,Y)||X===x&&Y===y)continue;D.set(j,D.get(i)+1);q.push(j)}}
   const k=q.filter(i=>D.get(i)>1&&frei(i%W,i/W|0)).sort((a,b)=>D.get(b)-D.get(a));if(k.length)return{l:y*W+x,d,k:k[Math.min(k.length-1,Q()*3|0)]}}return null},
 // Einmal je Haus, nur der Gastgeber und nie in Häusern, in denen schon jemand etwas gebaut hat
 richte(){if(!S||S.gast||S.in||S.wo||S.tp||!S.over||S.over.w<=KA)return;const z=S.over,W=z.w,o=S.std=S.std||{};for(const r of RUI){if(!STADTH.ist(r))continue;const k=r.x0+','+r.y0;if(o[k])continue;if(P.x>r.x0*T-90&&P.x<r.x1*T+106&&P.y>r.y0*T-90&&P.y<r.y1*T+106)continue;let eigen=0;for(let y=r.y0;y<=r.y1&&!eigen;y++)for(let x=r.x0;x<=r.x1;x++){const i=y*W+x,q=O[z.o[i]];if(q&&q.st||S.fl&&S.fl[i]!=null){eigen=1;break}}if(eigen)continue;
   o[k]=1;const p=this.plan(r);if(!p)continue;onZ(z,()=>{setObj(p.l,'rleiter');(z.tr=z.tr||{})[p.l]=p.d;setObj(p.k,'okiste')})}},
 // Oben angekommen: ein Schritt weg vom Loch auf die Decke
 steig(l){const W=S.over.w,j=l.i-TRI[l.d][0]-TRI[l.d][1]*W;this.st={x:P.x,y:P.y,X:(j%W)*T+8,Y:(j/W|0)*T+8,a:hoeheP(),t:0};LEI.an=0;LEI.los=.5;LEI.run=0;SND.schritt()},
 takt(dt){const s=this.st;if(!s)return false;s.t=Math.min(1,s.t+dt/.32);const q=s.t*s.t*(3-2*s.t);P.x=lerp(s.x,s.X,q);P.y=lerp(s.y,s.Y,q);SPR.h=lerp(s.a,EH+.1,Math.min(1,q*2.2))-(S.fz||0)*EH;SPR.v=SPR.luft=SPR.s=0;if(s.t>=1)this.st=null;return true}};
{const r0=ruinenSuche;ruinenSuche=function(){r0();OBEN.richte()};
 // Kommt die Leiter erst später an (Gast) oder ist sie weg, wird das Haus neu gezeichnet
 let t=0;const t0=ruinenTakt;ruinenTakt=function(dt){t0(dt);if((t-=dt)>0||S.in)return;t=2;for(const r of RUI)if(r.li!=null&&STADTH.ist(r)&&OBEN.leiter(r)!==r.li&&EGO.dach){r.li=null;for(const[k,d]of EGO.dach)if(k.startsWith(r.key+'|')){EGO.sz.remove(d.m);d.m.geometry.dispose();EGO.dach.delete(k)}}};
 // Mauerreste oben sind fest, solange man nicht darüber ist
 const s0=solidAt;solidAt=function(px,py,mob){if(!mob&&EGO.on&&SPR.wer===P&&!S.in&&!S.wo){const A=hoeheP();if(A>EH-.35&&A<EH+3){const r=OBEN.haus(px,py);if(r){const h=OBEN.mauer(r,px,py);if(h>.2)return A<EH+h;return false}}}return s0(px,py,mob)};
 const d0=EGO.ding;EGO.ding=function(o,z,i,x,y,y0,...q){return d0.call(this,o,z,i,x,y,o.id==='okiste'?y0+EH+.08:y0,...q)}}
MOEBB.okiste=o=>o.truhe('#5d6350','#4d5343','#a08a4a');
MOEBB.rleiter=o=>{const h=EH+.02,z=-.42,c='#6b5f55';for(const s of[-1,1])o.r([s*.22,0,z],[s*.22,h,z],.024,.024,c,8);for(let y=.28;y<h;y+=.3)o.r([-.22,y,z],[.22,y,z],.014,.014,'#7a6a5c',6);for(const y of[.5,1.7])for(const s of[-1,1])o.m(s*.22-.02,y-.02,z-.08,s*.22+.02,y+.02,z,'#4f4841',.006)};
{const b0=gartenBilder;gartenBilder=function(){b0();const c=cv(20,32);R(c,5,1,2,30,'#7a6a5c');R(c,13,1,2,30,'#5b5048');for(let y=4;y<30;y+=4)R(c,6,y,8,1,'#8a7a6a');SP.rleiter=[outline(c)];SP.okiste=SP.chest||SP.crate}}
