// Restlicht: Doppeltüren. Zwei gleiche Türen nebeneinander in einer Wand gehen zusammen auf und zu, die Griffe treffen sich in der Mitte.
'use strict';
// Liefert die Nachbartür oder -1. Hintereinander liegende Türen (Schleuse) gehören nicht zusammen.
function tuerPaar(z,i){const o=O[z.o[i]];if(!o||o.use!=='door'||!o.st)return-1;const id=tuerZu(o),W=z.w,n=j=>O[z.o[j]],ist=j=>{const p=n(j);return!!p&&p.use==='door'&&!!p.st&&tuerZu(p)===id},w=j=>{const p=n(j);return!!p&&(istWd(p)||!!p.hoch||p.use==='door')};
  for(const[a,b]of[[1,W],[W,1]]){let v=0;while(ist(i-a*(v+1))&&v<9)v++;const s=i-a*v;let l=v+1;while(ist(s+a*l)&&l<9)l++;if(l<2)continue;let quer=0;for(let k=0;k<l;k++)if(w(s+a*k-b)||w(s+a*k+b))quer=1;if(quer)continue;
    const j=v%2?i-a:v+1<l?i+a:-1;return j}
  return-1}
{const frei=i=>{const X=(i%Z.w)*T+8,Y=(i/Z.w|0)*T+8;return hyp(P.x-X,P.y-Y)>13&&!E.some(e=>e.hp>0&&e.z===S.fz&&hyp(e.x-X,e.y-Y)<13)};
 // Nach dem Umstellen zieht der zweite Flügel nach. Ein eigenes, anderes Schloss hält ihn fest.
 const s0=setObj;let an=0;setObj=function(i,id,...r){const a=O[Z.o[i]],q=!an&&a&&a.use==='door'&&a.st?tuerPaar(Z,i):-1,e=s0.call(this,i,id,...r),b=O[Z.o[i]];
  if(q>=0&&b&&b.use==='door'&&tuerZu(a)===tuerZu(b)&&!!a.offen!==!!b.offen){const p=O[Z.o[q]],l=lockVon(q),m=lockVon(i);if(!!p.offen!==!!b.offen&&(!b.offen||!l||!l.k||m&&m.k===l.k&&m.c===l.c)&&(b.offen||frei(q))){an=1;try{setObj(q,p.offen||p.auf)}finally{an=0}}}return e};
 const SG=new WeakMap(),spie=g=>{let q=SG.get(g);if(q)return q;q=g.clone();for(const k of['position','normal']){const a=q.attributes[k];if(a)for(let i=0;i<a.count;i++)a.setX(i,-a.getX(i))}if(q.index){const x=q.index;for(let i=0;i<x.count;i+=3){const t=x.getX(i+1);x.setX(i+1,x.getX(i+2));x.setX(i+2,t)}}else for(const k in q.attributes){const a=q.attributes[k],n=a.itemSize,A=a.array;for(let i=0;i<a.count;i+=3)for(let c=0;c<n;c++){const t=A[(i+1)*n+c];A[(i+1)*n+c]=A[(i+2)*n+c];A[(i+2)*n+c]=t}}q.computeBoundingSphere();SG.set(g,q);return q};
 const d0=EGO.ding;EGO.ding=function(o,z,i,...r){if(S.in||o.use!=='door'||!o.st)return d0.call(this,o,z,i,...r);const p=tuerPaar(z,i);if(p<0)return d0.call(this,o,z,i,...r);
  const t0=this.topf,e0=this.teile,sp=p<i;this.topf=function(k,g,...q){return t0.call(this,(sp?'sp:':'p2:')+k,sp?()=>spie(typeof g==='function'?g():g):g,...q)};this.teile=function(id,...q){return e0.call(this,id===o.id&&MOEBB[id+'2']?id+'2':id,...q)};try{return d0.call(this,o,z,i,...r)}finally{this.topf=t0;this.teile=e0}}}
