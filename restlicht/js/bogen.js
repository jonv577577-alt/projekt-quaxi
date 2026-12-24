// Restlicht: Bogen wie in Rust. Halten spannt, Loslassen schießt. Je weiter gespannt, desto härter und flacher fliegt der Pfeil.
// Pfeile fallen im Flug, bleiben liegen und lassen sich meistens wieder aufheben.
'use strict';
const BOG={z:0,h:0,an:0,T:.75,
  da(){const e=S&&P&&!dead?P.inv[P.sel]:null;return EGO.on&&e&&e.i==='bogen'&&!build&&!UI.p&&!sail()&&!faehrt()&&!reitet()&&P===S.p&&!NLAD&&!(P.roll>0)},
  // Spannen statt Ernten, sobald ein Gegner zu sehen ist oder nichts Erntbares vor einem steht
  soll(){return cnt('pfeil')>0&&!wurfDa()&&(!!nearestMob(I.bogen.rg,1)||harvestTarget()<0)},
  weg(){this.an=0;this.z=this.h=0},
  schuss(k){const w=weapon();this.weg();if(w.id!=='bogen'||cnt('pfeil')<1)return;const a=EGO.yaw,f=clamp(k,.3,1),v=(190+230*f)*(w.sp/I.bogen.sp),e=nearestMob(w.rg,1),kr=e?zielSchuss(e):false;schussAb(w);face(Math.cos(a),Math.sin(a));P.ang=a;take('pfeil',1);P.cd=w.cd*.55*.9**runeN('hast');P.sw=.16;P.shot=1;
    const st=(1-f)*.05+(P.mov?.022:.004)*(P.du?.6:1),b=a+(Math.random()-.5)*st,m=v/T,s={z:S.fz,x:P.x+Math.cos(a)*9,y:P.y-6+Math.sin(a)*9,vx:Math.cos(b)*v,vy:Math.sin(b)*v,d:w.dmg*(.4+.85*f)*adrK()*mahlS()*talFern()*(1+.08*fae('kraft')),l:1.3,l0:1.3,pi:w.pierce,me:1,ar:1,sp:'pfeil',kr,ey:ZON.auge()-.05,tn:Math.tan(EGO.nick)+.012+(Math.random()-.5)*st,px:P.x,py:P.y,ya:b,fa:5.2/(m*m)};
    SH.push(s);WSP.L.push(s);SND.fx('bow');S.st.pfeile=(S.st.pfeile||0)+1;waffeLeer('pfeil');magNach(w);UI.dirty=1},
  takt(dt){if(!this.an)return;if(!this.da()||cnt('pfeil')<1){this.weg();return}this.z=Math.min(1,this.z+dt/(this.T*(P.mov?1.2:1)));P.sprint=0;
    if(this.z>=1){this.h+=dt;P.stam=Math.max(0,P.stam-dt*(this.h>1?26:19));if(this.h>3.2||P.stam<=0){this.schuss(.8);return}}
    // Losgelassen: Ein kurzes Tippen spannt noch halb durch
    if(!IN.act&&(this.z>=.45||!this.tipp))this.schuss(this.z)}};
{const a0=act;act=function(){if(IN.act&&BOG.da()){if(BOG.an||P.cd>0)return;if(BOG.soll()){BOG.an=1;BOG.z=BOG.h=0;BOG.tipp=1;SND.fx('spann');return}}return a0()};
 const u0=update;update=function(dt){u0(dt);if(S&&P)BOG.takt(dt)};
 const f0=WSP.fall;WSP.fall=function(s){if(s.sp!=='pfeil')return f0.call(this,s);if(Math.random()<.72)f0.call(this,s);else part(s.x,s.y+6,'#ad7f52',30,.4)};
 const g0=EGO.geist;EGO.geist=function(...q){const r=g0.apply(this,q);if(M3.pfeilg){const M=this.Mpf||(this.Mpf=new THREE.Matrix4()),Q=this.Qpf||(this.Qpf=new THREE.Quaternion()),v=this.vpf||(this.vpf=new THREE.Vector3()),o=this.opf||(this.opf=new THREE.Vector3(0,0,-1)),e=this.epf||(this.epf=new THREE.Vector3(1.15,1.15,1.15)),p=this.ppf||(this.ppf=new THREE.Vector3());for(const s of WSP.L){if(s.sp!=='pfeil'||s.l<=0)continue;const d=hyp(s.x-s.px,s.y+6-s.py)/T,l=hyp(s.vx,s.vy);if(d<.7)continue;v.set(s.vx/l,s.tn-2*s.fa*d,s.vy/l).normalize();Q.setFromUnitVectors(o,v);p.set(s.x/T,WSP.hoehe(s),(s.y+6)/T);M.compose(p,Q,e);this.rein(this.topf('pfeilf',M3.pfeilg,M3.pfeilfs||(M3.pfeilfs=stoff(null)),{max:12,sch:0}),M)}}return r}}
