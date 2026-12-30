// Restlicht: Aufheben sieht man. Die linke Hand greift nach unten, holt den Gegenstand kurz ins Bild und steckt ihn ein.
'use strict';
const GREIF={t:9,T:.62,id:null,g:null,ruhe:0,
  // Wer gerade zuschlägt, zielt, nachlädt oder schießt, hat keine Hand frei
  frei(){const e=EGO;return e.on&&e.ha&&e.ha.visible&&!dead&&!UI.p&&!build&&!(e.hz<e.hd3)&&!NLAD&&!(typeof ZIELN!=='undefined'&&ZIELN.q>.1)&&!sail()},
  los(id){if(!id||!I[id]||this.t<this.T||this.ruhe>0||!this.frei())return false;this.id=id;this.t=0;this.neu=1;return true},
  bau(){if(!this.g){const b=new THREE.Group();haendeBau(b,'brot','eat',LOOKP[(/^p\d+/.exec(figur())||[])[0]]||PAL.p0);/* gespiegelte rechte Hand, das Brot fliegt heraus */const r=b.userData.R;for(const c of[...b.children])if(c!==r)b.remove(c);const a=new THREE.Group();b.scale.x=-1;a.add(b);this.g=a;this.b=b;this.W=b.userData.W;EGO.k.add(a)}
    if(this.m)this.b.remove(this.m);const D=dingM(this.id),g=D.g;if(!g.boundingBox)g.computeBoundingBox();const q=g.boundingBox,s=Math.max(q.max.x-q.min.x,q.max.y-q.min.y,q.max.z-q.min.z)||1,z=(I[this.id].k==='mat'||I[this.id].k==='eat'?.13:.22)/s,u=UMFASS.mass(this.id,(q.max.x-q.min.x)*z/2,(q.max.z-q.min.z)*z/2,(q.max.y-q.min.y)*z),Q=new THREE.Matrix4().makeTranslation(u.x,u.y,u.z).multiply(new THREE.Matrix4().makeScale(z,z,z)).multiply(new THREE.Matrix4().makeTranslation(-(q.min.x+q.max.x)/2,-q.min.y,-(q.min.z+q.max.z)/2));
    this.m=new THREE.Mesh(g,D.s);this.m.matrixAutoUpdate=false;this.m.matrix.copy(this.W).multiply(Q);this.b.add(this.m);this.neu=0},
  takt(dt){this.ruhe=Math.max(0,this.ruhe-dt);const u=EGO.ha&&EGO.ha.userData;if(this.t>=this.T){if(this.g&&this.g.visible){this.g.visible=false;if(this.l)this.l.visible=true;this.l=null;this.ruhe=.25}return}
    if(!EGO.ha.visible||UI.p){this.t=this.T;return}if(this.neu)this.bau();this.t+=Math.min(dt,.05);const q=clamp(this.t/this.T,0,1),g=this.g,st=(a,b)=>{const x=clamp((q-a)/(b-a),0,1);return x*x*(3-2*x)};
    // 0 bis .3 hinunter greifen, bis .55 hochholen, dann einstecken
    const hoch=st(.24,.52)*(1-st(.7,1)),vor=st(0,.26)*(1-st(.3,.6));g.visible=true;g.position.set(.03+.05*st(.7,1),-.36+.63*hoch,-.12*vor+.1*st(.7,1));g.rotation.set(-.55*vor+.35*st(.7,1),0,.25*(1-hoch));this.m.visible=q>.2;
    // Hält die linke Hand gerade eine Waffe, lässt sie los
    if(u&&u.L&&u.L!==this.l){if(this.l)this.l.visible=true;this.l=u.L}if(this.l)this.l.visible=false}};
{const h0=EGO.hand;EGO.hand=function(dt){h0.call(this,dt);if(this.ha)GREIF.takt(dt);
  // Beim Bücken geht der Blick ein wenig mit
  if(GREIF.t<GREIF.T){const q=GREIF.t/GREIF.T;this.k.rotation.x-=Math.sin(Math.min(1,q*1.6)*Math.PI)*.022}}}
// Beeren pflücken, Pilze sammeln, Kleinkram mitnehmen: Was beim Benutzen neu im Rucksack landet, zeigt die Hand ebenfalls
{const i0=interact;interact=function(...a){if(!EGO.on||!P||UI.p)return i0.apply(this,a);const v=new Map();for(const e of P.inv)if(e)v.set(e.i,(v.get(e.i)||0)+e.q);const r=i0.apply(this,a);if(!UI.p&&!dead&&P)for(const e of P.inv)if(e){const n=(v.get(e.i)||0)-e.q;v.set(e.i,n);if(n<0){GREIF.los(e.i);break}}return r}}
