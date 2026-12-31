// Restlicht: Handfackel. Leuchtet und brennt nur, solange man sie hält. P.fkZ = Sekunden, die die angebrannte Fackel noch hat.
'use strict';
const FAK={DAU:300,ort:{x:0,y:0,z:0},
  halt(){return!!(P&&!dead&&P.inv[P.sel]&&P.inv[P.sel].i==='fackel'&&!build)},
  an(){return this.halt()&&!(EGO.on&&schwimmt())&&!faehrt()},
  takt(dt){if(!this.an())return;const z0=P.fkZ??this.DAU;P.fkZ=z0-dt;if(Math.random()<dt*2.2)SND.noise(.02+Math.random()*.03,1800+Math.random()*2600,{v:.012+Math.random()*.03,q:1.6});if(z0>25&&P.fkZ<=25)say('Die Fackel ist gleich abgebrannt');
    if(P.fkZ<=0){P.fkZ=null;const e=P.inv[P.sel];if(--e.q<=0)P.inv[P.sel]=null;say(e.q>0?'Du zündest die nächste Fackel an':'Die Fackel ist abgebrannt. 2 Holz und 1 Stoff ergeben eine neue.');SND.noise(.3,900,{v:.08,to:300});UI.dirty=1}}};
{const u0=update;update=function(dt){u0(dt);if(P===S.p)FAK.takt(dt)}}
// Flamme sitzt am Kopf der Fackel und folgt der Hand
{const g0=EGO.geist;EGO.geist=function(...a){const r=g0.apply(this,a);if(!FAK.an())return r;const h=this.ha,U=h&&h.userData,q=FAK.ort;
    if(U&&U.it==='fackel'&&h.visible){const v=FAK.v||(FAK.v=new THREE.Vector3());h.updateMatrixWorld();v.set(0,.47,0);if(U.gm)v.applyMatrix4(U.gm[1])/* Größe und Sitz in der Faust */;v.applyMatrix4(U.W).applyMatrix4(h.matrixWorld);const s=h.scale.x;
      this.flamme(v.x,v.y-.02*s,v.z,.23*s,5);this.flamme(v.x+.012*s,v.y-.02*s,v.z,.17*s,9);q.x=v.x+Math.cos(this.yaw)*.3;q.y=v.y+.2;q.z=v.z+Math.sin(this.yaw)*.3}
    else{q.x=P.x/T+Math.cos(this.yaw)*.5;q.y=this.k.position.y;q.z=P.y/T+Math.sin(this.yaw)*.5}return r}}
