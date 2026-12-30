// Restlicht: Ziehen und Wegstecken. Ein neuer Gegenstand kommt von unten hoch, dreht sich in die Hand und federt kurz nach. Schweres braucht länger.
'use strict';
const ZIEH={k:null,t:9,T:.4,
  dauer(id){const w=I[id];return!id||!w?.26:w.k==='gun'?(id==='pistole'?.36:id==='werfer'||id==='donner'?.62:.5):w.k==='tool'?.42:w.k==='wep'?.38:.32}};
{const h0=EGO.hand;EGO.hand=function(dt){h0.call(this,dt);const h=this.ha;if(!h||!h.visible)return;const id=build?'bau':h.userData.id||'';
  // Während eines Hiebs wechselt nur das Bild in der Hand, nicht der Gegenstand
  if(ZIEH.k!==id){if(ZIEH.k!==null&&!(this.hz<this.hd3)){ZIEH.t=0;ZIEH.T=ZIEH.dauer(id);if(I[id]&&I[id].k==='gun')SND.noise(.05,1500,{v:.05,to:2600})}ZIEH.k=id}
  if(this.hz<this.hd3)ZIEH.t=9;if(ZIEH.t>=ZIEH.T)return;ZIEH.t+=Math.min(dt,.05);const q=clamp(ZIEH.t/ZIEH.T,0,1),r=1-q,e=r*r*r,n=Math.sin(q*Math.PI)*r*.5,g=I[id]&&I[id].k==='gun';
  h.position.y-=.42*e-.03*n;h.position.z+=.1*e;h.position.x+=.05*e;h.rotation.x+=(g?-.75:.7)*e+.16*n*(g?1:-1);h.rotation.z+=(g?.5:-.45)*e;h.rotation.y+=(g?.25:.1)*e}}
