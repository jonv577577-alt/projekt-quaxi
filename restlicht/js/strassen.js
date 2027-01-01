// Restlicht: An den Straßen lohnt es sich. Alle paar Dutzend Meter liegt etwas am Rand: Fässer, ein Wrack, ein Koffer, eine Kiste.
// Einmal je Insel angelegt (z.strf). Was man aufschlägt oder leert, füllt sich nach den üblichen Regeln wieder.
'use strict';
const STRF={K:26,
 // Dicht an der Straße, aber nicht darauf: höchstens zwei Felder Abstand
 rand(z,i,W){const R=G.ROAD,g=z.g;if([R,G.WATER,G.DEEP,G.LAVA,G.VOID,G.WOOD,G.CONC].includes(g[i]))return false;for(const d of[1,-1,W,-W,2,-2,2*W,-2*W])if(g[i+d]===R)return true;return false},
 // Kleines Grünzeug darf weichen, alles andere nicht
 frei(z,i){const k=z.o[i];if(!k)return true;const o=O[k];return!!o&&!o.so&&!o.st&&!o.box&&!o.use&&!o.wall&&!o.lt&&!!(o.pk||o.tl)},
 bau(){const z=S.over;if(!z||z.strf||S.wo||S.tp||S.gast||!z.kf)return 0;z.strf=1;const W=z.w,H=z.h,K=this.K,N=Math.ceil(W/K),g=z.g,R=G.ROAD,n=new Uint16Array(N*N),r=RNG((S.seed^0x5f3a)>>>0);
   for(let y=3;y<H-3;y++){const q=y*W,b=(y/K|0)*N;for(let x=3;x<W-3;x++)if(g[q+x]===R)n[b+(x/K|0)]++}
   // Abstand zu allem, was jemand gebaut hat
   if(!z.bes)z.live=onZ(z,buildLights);const bau=[];const merk=i=>bau.push([i%W,i/W|0]);for(const k in z.mb||{})merk(+k);for(const k in S.fl||{})merk(+k);for(const i of z.bes||[]){const o=O[z.o[i]];if(o&&o.st)merk(i)}const BZ=new Set(bau.map(([x,y])=>(y>>4)*4096+(x>>4))),zu=(x,y)=>{for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(BZ.has(((y>>4)+b)*4096+(x>>4)+a))return true;return false};
   const weg=new Set((z.gone||[]).map(e=>e[0])),px=tx(S.p.x),py=tx(S.p.y);let z0=0;
   const setz=(i,id)=>{z.o[i]=OID[id];kMerk(z.o,i,W);delete(z.hp||{})[i]};
   for(let c=0;c<n.length;c++){const a=r(),w=r();if(n[c]<12||a>.72)continue;const X0=(c%N)*K,Y0=(c/N|0)*K;let mi=-1;
     for(let t=0;t<40&&mi<0;t++){const x=X0+(r()*K|0),y=Y0+(r()*K|0);if(x<6||y<6||x>W-7||y>H-7)continue;const i=y*W+x;if(this.rand(z,i,W)&&this.frei(z,i)&&!weg.has(i)&&!zu(x,y)&&hyp(x-px,y-py)>9)mi=i}
     if(mi<0)continue;const l=w<.5?['barrel','barrel',...(r()<.45?['barrel']:[])]:w<.7?['car','barrel',...(r()<.4?['koff']:[])]:w<.86?['crate','barrel']:w<.95?['koff','barrel']:['crate','barrel','barrel'];
     const um=[mi];for(const d of[1,W,-1,-W,W+1,W-1,-W+1,-W-1,2,2*W,-2,-2*W])um.push(mi+d);let k=0;for(const i of um){if(k>=l.length)break;const id=l[k];if(g[i]===R||[G.WATER,G.DEEP].includes(g[i])||!this.frei(z,i)||weg.has(i))continue;if(id==='car'&&(!this.frei(z,i+1)||g[i+1]===R))continue;setz(i,id);k++;z0++}}
   return z0},
 // Ein Fass geht mit allem auf: mit der Faust mühsam, mit Waffe oder Werkzeug in drei Schlägen
 schlag(){const w=weapon();if(w.k==='tool'&&(w.pw||1)>=3&&(w.tool==='pick'||w.tool==='beide'))return w;const h=w.id&&w.k!=='gun';return h?{...w,cd:Math.max(.5,w.cd||.5),pw:Math.max(3,w.k==='tool'?w.pw||1:3)}:{id:handDa(),cd:.45,pw:1}}};
{const h0=handTool;handTool=function(t){const i=STRF.ziel;if(i!=null&&Z.o[i]===OID.barrel)return STRF.schlag();return h0(t)};
 const e0=enter;enter=function(...a){try{if(!S.in)STRF.n=STRF.bau()}catch(x){console.warn('Straßen',x)}return e0.apply(this,a)}}
