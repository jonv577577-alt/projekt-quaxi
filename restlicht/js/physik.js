// Restlicht: Gewicht. Beute fliegt im Bogen, taumelt, prallt auf und bleibt liegen; Waffen sinken beim Rennen und weichen vor Wänden zurück.
'use strict';
const WURF={m:new WeakMap(),g:9.6,M:new THREE.Matrix4(),Q:new THREE.Quaternion(),Y:new THREE.Quaternion(),V:new THREE.Vector3(),S:new THREE.Vector3(),A:new THREE.Vector3(),O:new THREE.Vector3(0,1,0),
  // Woher kommt der Gegenstand? x, y in Weltpunkten, h in Metern über dem Boden, v = Schwung nach oben
  start(d,x,y,h,v){const L=hyp(d.x-x,d.y-y)/T,g=this.g,t1=(v+Math.sqrt(v*v+2*g*h))/g,w=(g*t1-v)*.34,t2=2*w/g,w2=w*.34,t3=2*w2/g,a=L>.02?Math.atan2(d.y-y,d.x-x):Math.random()*TAU,s=t1+.45*t2+.2*t3;
    this.m.set(d,{t0:REN.t,ox:(x-d.x)/T,oy:(y-d.y)/T,h,v,t1,w,t2,w2,t3,s,a,r:(1+(Math.random()*2|0))*(Math.random()<.5?-1:1),n:0,e:t1+t2+t3})},
  klang(d,n){if((d.z||0)!==(S.fz||0)||hyp(d.x-P.x,d.y-P.y)>9*T)return;const f=(I[d.i]||{}).k,hart=/^(metall|kugel|schrott|teile|dose|stein|gold)$/.test(d.i)||f==='gun'||f==='tool'||f==='wep';SND.noise(hart?.035:.05,hart?1500:420,{v:(n?.035:.08)*(hart?1:.9),to:hart?700:180})},
  // Lage im Flug; null = liegt still
  lage(d){const f=this.m.get(d);if(!f)return null;const t=REN.t-f.t0;if(t>=f.e||t<0){if(f.n<1)this.klang(d,0);this.m.delete(d);return null}let h,q;
    if(t<f.t1){h=f.h+f.v*t-this.g*t*t/2;q=t}else{if(f.n<1){f.n=1;this.klang(d,0)}const u=t-f.t1;if(u<f.t2){h=f.w*u-this.g*u*u/2;q=f.t1+.45*u}else{if(f.n<2){f.n=2;this.klang(d,1)}const z=u-f.t2;h=f.w2*z-this.g*z*z/2;q=f.t1+.45*f.t2+.2*z}}
    const p=Math.min(1,q/f.s);return{x:f.ox*(1-p),y:f.oy*(1-p),h:Math.max(0,h),a:f.a,r:(1-p)*f.r*TAU}}};
EGO.beuteM=function(d,gr){const w=d.x*1.7+d.y,X=d.x/T,Y=d.y/T,H=(d.z||0)*EH+.015+this.bh(X,Y);
  // Zum ersten Mal zu sehen und gerade erst entstanden: Dann fliegt es jetzt los
  if(!d.w9){Object.defineProperty(d,'w9',{value:1,enumerable:false,configurable:true});if(!WURF.m.has(d)&&d.l>=0&&d.l<.3&&!d.nid)WURF.start(d,d.x+(hash(d.x|0,d.y|0,3)-.5)*14,d.y+(hash(d.x|0,d.y|0,4)-.5)*14,.75,1.7)}
  const f=WURF.lage(d);if(!f)return this.dreh(w,X,H,Y,gr);
  // Taumeln um die Querachse der Flugrichtung, am Ende liegt es genau so wie immer
  WURF.A.set(Math.sin(f.a),0,-Math.cos(f.a));WURF.Q.setFromAxisAngle(WURF.A,f.r);WURF.Y.setFromAxisAngle(WURF.O,w);WURF.Q.multiply(WURF.Y);return WURF.M.compose(WURF.V.set(X+f.x,H+f.h+Math.abs(Math.sin(f.r))*gr*.22,Y+f.y),WURF.Q,WURF.S.set(gr,gr,gr))};
// Beute springt dort heraus, wo sie entsteht, weggeworfene Dinge kommen aus der Hand
{const d0=drop;drop=function(i,q,x,y){const n=DR.length;d0(i,q,x,y);if(EGO.on)for(let k=n;k<DR.length;k++)if(!DR[k].nid)WURF.start(DR[k],x,y,.7+Math.random()*.25,1.6+Math.random()*1.1)}}
function wurfHand(n){if(!EGO.on||!P)return;for(let k=n;k<DR.length;k++)if(!DR[k].nid)WURF.start(DR[k],P.x+Math.cos(EGO.yaw)*5,P.y+Math.sin(EGO.yaw)*5,1.25+(SPR.h||0),1.1)}
{const s0=SPG.schaden;SPG.schaden=function(z,i,k,t){const n=DR.length,r=s0.call(this,z,i,k,t);if(EGO.on)for(let j=n;j<DR.length;j++)WURF.start(DR[j],(i%z.w+.5)*T,((i/z.w|0)+.5)*T,.5,3+Math.random()*1.6);return r}}

// ---------- Hand und Waffe ----------
const LAST={re:0,w:0,n:0,d:9,lang:{gewehr:1,karab:1,mp:.8,donner:1,werfer:1,raketw:1,bogen:.6,speer:1}};
{const h0=EGO.hand;EGO.hand=function(dt){h0.call(this,dt);const h=this.ha,q=Math.min(dt,.05);if(!h||!P||dead||faehrt()||reitet()||sail()){LAST.re=LAST.w=0;return}
  const id=h.userData.id||'',gun=I[id]&&I[id].k==='gun',frei=(P.sw>0||this.hz<this.hd3||build||NLAD||ZIELN.on||SPR.luft>.2)?0:1,ziel=P.renn&&P.mov&&frei?SPR.re:0;
  LAST.re+=(ziel-LAST.re)*(1-Math.exp(-q*(ziel>LAST.re?7:15)));const lang=LAST.lang[id]||0;
  if(--LAST.n<0){LAST.n=1;/* auch seitlich: der Lauf ist lang */const b=SPG.blick(1.5);LAST.d=b&&b.o?b.d:9;if(LAST.d>1.35)for(const s of[-.45,.45]){const a=EGO.yaw+s;for(const m of[.45,.8,1.15])if(solidAt(P.x+Math.cos(a)*m*T,P.y+Math.sin(a)*m*T))LAST.d=Math.min(LAST.d,1.3)}}
  const wz=lang&&!ZIELN.on?clamp((1-LAST.d)/.6,0,1)*lang:0;LAST.w+=(wz-LAST.w)*(1-Math.exp(-q*10));
  if(!h.visible)return;const R=LAST.re,W=LAST.w*(1-SCH.a),A=(P.an||0)*.8;
  // Rennen: Langes liegt schräg vor der Brust, Werkzeug sinkt an die Seite. Beides schwingt mit den Schritten
  if(R>.004){const s=Math.sin(A)*R,c=Math.abs(Math.cos(A))*R;
    if(gun||id==='bogen'){h.rotation.y+=.42*R+s*.06;h.rotation.x-=.05*R-c*.045;h.rotation.z+=.2*R+s*.05;h.position.x+=.055*R+s*.026;h.position.y+=.012*R-c*.024;h.position.z-=.04*R}
    else{h.rotation.x-=.1*R-s*.13;h.rotation.z-=.06*R;h.position.x+=.01*R+s*.02;h.position.y-=.012*R-s*.028;h.position.z+=s*.035}}
  // Dicht vor einer Wand geht der Lauf ein Stück hoch
  if(W>.004){h.rotation.x+=.16*W;h.rotation.y+=.1*W;h.position.y-=.04*W;h.position.z+=.05*W}
  // Näher ans Auge gerückt und im selben Maß verkleinert: Das Bild bleibt gleich, aber nichts steckt mehr in der Wand
  const nah=LAST.d<1.35?.34:1;if(nah<1){h.position.multiplyScalar(nah);h.scale.multiplyScalar(nah)}}}
