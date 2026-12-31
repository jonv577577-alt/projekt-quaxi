// Restlicht: Speer werfen. Er fliegt im Bogen, trifft doppelt so hart und lässt sich danach wieder aufheben.
'use strict';
const WSP={L:[],W:{speer:2.4,harpune:2.2},
  kann(){const e=S&&P&&!dead?P.inv[P.sel]:null;return EGO.on&&e&&this.W[e.i]&&!build&&!UI.p&&!faehrt()&&!reitet()&&!sail()&&!schwimmt()&&!LEI.an&&!SEIL.an?e:null},
  los(){const e=this.kann();if(!e||P.cd>0||P.roll>0)return false;const id=e.i,w=weapon(),a=EGO.yaw,v=270;face(Math.cos(a),Math.sin(a));P.ang=a;P.cd=.7;P.sw=P.sw0=.24;P.shot=0;
    const s={z:S.fz,x:P.x+Math.cos(a)*9,y:P.y-6+Math.sin(a)*9,vx:Math.cos(a)*v,vy:Math.sin(a)*v,d:w.dmg*this.W[id]*adrK()*mahlS()*(1+.08*fae('kraft')),l:.8,me:1,ar:1,sp:id,ey:ZON.auge()-.08,tn:Math.tan(EGO.nick)+.05,px:P.x,py:P.y,ya:a,fa:.011};
    SH.push(s);this.L.push(s);if(--e.q<=0)P.inv[P.inv.indexOf(e)]=null;SND.fx('swing');S.st.speerw=(S.st.speerw||0)+1;UI.dirty=1;return true},
  hoehe(s){const d=hyp(s.x-s.px,s.y+6-s.py)/T;return s.ey+s.tn*d-(s.fa||0)*d*d-RL.d(s.x/T,s.y/T)},
  // Liegt der Speer, bleibt er als Beute an der Stelle liegen
  fall(s){let x=s.x,y=s.y+6;const v=hyp(s.vx,s.vy)||1;for(let k=0;k<14;k++){const X=x>>4,Y=y>>4;if(inZ(X,Y)&&!solidAt(x,y,1)&&!nass(idx(X,Y)))break;x-=s.vx/v*8;y-=s.vy/v*8;if(k===13||hyp(x-s.px,y-s.py)<9){x=s.px;y=s.py;break}}DZ=s.z;try{drop(s.sp,1,x,y)}finally{DZ=null}},
  takt(dt){for(const s of this.L){if(s.l<=0||!SH.includes(s))continue;const h=this.hoehe(s),g=(s.z||0)*EH;if(h<=g+.05){s.l=0;for(let k=0;k<4;k++)part(s.x,s.y+6,'#b7a27c',26,.3)}}
    const f=this.L.filter(s=>s.l<=0||!SH.includes(s));if(f.length){this.L=this.L.filter(s=>!f.includes(s));for(const s of f)this.fall(s)}
    const b=$('werf'),da=!!this.kann();if(b.hidden===da)b.hidden=!da}};
{const v0=ZON.von;ZON.von=function(e,s){if(!s.fa)return v0.call(this,e,s);const d=hyp(e.x-s.px,e.y-s.py)/T,t=s.tn;s.tn=t-s.fa*d;const r=v0.call(this,e,s);s.tn=t;return r};
 const u0=update;update=function(dt){u0(dt);if(S&&P===S.p)WSP.takt(dt)};
 // Beim Gebietswechsel nichts verlieren: Fliegende Speere landen vorher
 const e0=enter;enter=function(...a){for(const s of WSP.L)add(s.sp,1,1);WSP.L=[];SH=SH.filter(s=>!s.sp);return e0.apply(this,a)};
 const g0=EGO.geist;EGO.geist=function(...a){const r=g0.apply(this,a);for(const s of WSP.L){if(s.l<=0)continue;const G=geraet(s.sp);if(!G)continue;const M=WSP.M||(WSP.M=new THREE.Matrix4()),q=WSP.q||(WSP.q=new THREE.Quaternion()),v=WSP.v||(WSP.v=new THREE.Vector3()),p=WSP.p||(WSP.p=new THREE.Vector3()),d=hyp(s.x-s.px,s.y+6-s.py)/T,l=hyp(s.vx,s.vy);
    v.set(s.vx/l,s.tn-2*s.fa*d,s.vy/l).normalize();q.setFromUnitVectors(WSP.o||(WSP.o=new THREE.Vector3(0,1,0)),v);p.set(s.x/T,WSP.hoehe(s),(s.y+6)/T);M.compose(p,q,WSP.e||(WSP.e=new THREE.Vector3(1.15,1.15,1.15)));this.rein(this.topf('wsp'+s.sp,G.g,G.s,{max:4}),M)}return r}}
$('werf').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();SND.start();if(!WSP.los()&&P&&!(P.cd>0))SND.fx('no')});
addEventListener('mousedown',e=>{if(e.button===2&&S&&WSP.kann())WSP.los()});
