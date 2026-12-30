// Restlicht: Die feinen Modelle für die Hand laden, bevor man sie braucht. Sonst sieht man beim ersten Griff kurz den einfachen Platzhalter.
'use strict';
const VLAD={t:0,n:0,fertig:new Set(),
 // Was als Nächstes in der Hand liegen kann: Rucksack, dann alles, was man gerade herstellen könnte
 liste(){const l=[];if(!S||!P)return l;for(const e of P.inv)if(e)l.push(e.i);if(this.n%3===0)for(const r of REC)if(!r.s&&ZEUG3.L[r.o])l.push(r.o);return l},
 eins(k){const q=ZEUG3.L[k];if(!q||this.fertig.has(k))return false;this.fertig.add(k);ZEUG3.hol(q.m);if(q.d)ZEUG3.hol(q.d);return true},
 takt(dt){if((this.t-=dt)>0||!EGO.on)return;this.t=.5;this.n++;for(const k of this.liste())if(this.eins(k))return}};
{const u0=update;update=function(dt){u0(dt);VLAD.takt(dt)};
 // Der Stein in der Startausrüstung und die erste Axt schon im Titelbild
 FOTO.los&&FOTO.los.then(()=>{for(const k of['brocken','axt','hacke','fackel'])VLAD.eins(k)}).catch(()=>{})}
