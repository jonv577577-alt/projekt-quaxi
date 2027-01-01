// Restlicht: Abbauen ist Arbeit. Ein Baum oder Fels braucht rund dreimal so viele Schläge und einen ruhigeren Takt, gibt dafür aber auch dreimal so viel her.
// Mit dem Felsbrocken dauert ein Baum eine gute halbe Minute, mit der Steinaxt etwa zwanzig Sekunden; wer die Kreuze trifft, ist fast doppelt so schnell.
'use strict';
const FARM={X:{pine:3,oak:3,dead:3,palme:3,eistanne:3,stamm:3,rock:3,eisblock:3,ore:2,titanerz:2,obsid:2,hkohle:2,herz:2,hgold:2,hkrist:2},
  // Sekunden je Schlag beim Abbauen. Im Kampf bleiben die Werkzeuge so schnell wie bisher
  T:{brocken:1,axt:.9,hacke:.9,eaxt:.95,ehacke:.95,taxt:1,thacke:1},takt(t){return t?this.T[t.id]||t.cd:.5}};
for(const k in FARM.X){const o=O[OID[k]],x=FARM.X[k];if(!o)continue;o.hp=Math.round(o.hp*x);o.dr=o.dr.map(([i,a,b,...r])=>{const q=i==='kokos'||i==='pilz'?1:x;return[i,a*q,b*q,...r]})}
{const q={eaxt:'Fällt Bäume doppelt so schnell wie die Steinaxt.',ehacke:'Bricht Felsen doppelt so schnell wie die Steinhacke.',taxt:'Die schnellste Axt ohne Motor.',axt:'Fällt Bäume doppelt so schnell wie der Felsbrocken.'};for(const k in q)if(I[k])I[k].d=q[k]}
// Um die Schmugglerware wird gekämpft, darum liegen dort immer mindestens drei verschiedene Dinge
{const r0=rollLoot;rollLoot=function(kind,rnd,...a){let l=r0.call(this,kind,rnd,...a);if(kind==='nacht')for(let k=0;k<12&&l.length<3;k++)for(const e of r0.call(this,kind,rnd,...a))if(l.length<3&&!l.some(q=>q.i===e.i))l.push(e);return l}}
