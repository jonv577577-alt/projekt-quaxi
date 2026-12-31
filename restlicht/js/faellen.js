// Restlicht: Bäume fällen. Der Schlag zählt, wenn die Klinge ankommt. Der Stamm bricht über dem Stumpf,
// kippt mit echter Schwerkraft vom Spieler weg, federt nach, bleibt kurz liegen und der Stumpf bleibt stehen.
'use strict';
const FAEL={L:[],St:[],Hi:[],C:new Map(),H:.42,still:0,
  // Teilt ein Netz an der Schnitthöhe h: oben fällt, unten bleibt als Stumpf stehen
  teil(g,h){const A=Object.entries(g.attributes),ix=g.index?g.index.array:null,n=ix?ix.length:g.attributes.position.count,o=[{},{}],P0=g.attributes.position;for(const s of o)for(const[k]of A)s[k]=[];
    const hol=i=>{const v={};for(const[k,a]of A){const s=a.itemSize,q=a.array,m=a.normalized?(q instanceof Uint8Array?255:q instanceof Int8Array?127:q instanceof Uint16Array?65535:32767):1;v[k]=[];for(let j=0;j<s;j++)v[k].push(q[i*s+j]/m)}return v},mix=(a,b)=>{const t=(h-a.position[1])/(b.position[1]-a.position[1]),v={};for(const[k]of A)v[k]=a[k].map((x,j)=>x+(b[k][j]-x)*t);return v},rein=(s,...V)=>{for(let j=1;j<V.length-1;j++)for(const v of[V[0],V[j],V[j+1]])for(const[k]of A)s[k].push(...v[k])};
    for(let q=0;q<n;q+=3){const V=[0,1,2].map(j=>hol(ix?ix[q+j]:q+j)),ob=V.map(v=>v.position[1]>=h),m=ob[0]+ob[1]+ob[2];if(m===3)rein(o[0],...V);else if(!m)rein(o[1],...V);else{const up=[],un=[];for(let j=0;j<3;j++){const a=V[j],b=V[(j+1)%3];(ob[j]?up:un).push(a);if(ob[j]!==ob[(j+1)%3]){const c=mix(a,b);up.push(c);un.push(c)}}rein(o[0],...up);rein(o[1],...un)}}
    return o.map(s=>{const N=new THREE.BufferGeometry();for(const[k,a]of A)N.setAttribute(k,new THREE.Float32BufferAttribute(s[k],a.itemSize));return N})},
  // Schnittfläche mit Jahresringen und gesplittertem Rand
  scheibe(g,h,auf){const R=[];for(let k=0;k<20;k++){const a=k/20*TAU,d=SKR.strahl(g,Math.cos(a)*2,h,Math.sin(a)*2,-Math.cos(a),0,-Math.sin(a));R.push(d>1e8?0:2-d)}const g0=R.filter(r=>r>.03&&r<1.2).sort((a,b)=>a-b),m=g0[g0.length>>1]||.22,r=RNG(17),N=new Netz(),hz=farb('#c79a63'),dk=farb('#8d6238'),Q=(k,f)=>{const a=(k%20)/20*TAU,w=clamp(R[k%20]||m,m*.6,m*1.6)*f,z=f>.5?((k%20*7919)%13/13-.35)*.07*(auf?1:-1):0;return[Math.cos(a)*w,h+z,Math.sin(a)*w]};
    for(let j=0;j<4;j++)for(let k=0;k<20;k++){const f0=j/4,f1=(j+1)/4,c=j%2?hz:hz.map((v,i)=>lerp(v,dk[i],.35)),n=[0,auf?1:-1,0],q=auf?[Q(k,f0),Q(k+1,f0),Q(k+1,f1),Q(k,f1)]:[Q(k,f1),Q(k+1,f1),Q(k+1,f0),Q(k,f0)];N.quad(...q,n,undefined,c)}return{g:N.fertig(),r:m}},
  holz(){return M3.schnitt||(M3.schnitt=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}))},
  stamm(t){return t.reduce((a,q)=>{q.g.boundingBox||q.g.computeBoundingBox();const b=q.g.boundingBox;return b.min.y<.4&&(!a||b.min.y<a.g.boundingBox.min.y-.01)?q:a},null)},
  // Fertige Teile einer Baumform, einmal gerechnet
  form(id,v){const K=id+v;if(this.C.has(K))return this.C.get(K);const t=EGO.teile(id,v,0);if(!t)return null;const s=this.stamm(t);if(!s)return null;const[ob,un]=this.teil(s.g,this.H),a=this.scheibe(s.g,this.H,1),b=this.scheibe(s.g,this.H,0);let hoch=3;for(const q of t){q.g.boundingBox||q.g.computeBoundingBox();hoch=Math.max(hoch,q.g.boundingBox.max.y)}
    const f={K,r:a.r,hoch,oben:[...t.filter(q=>q!==s).map(q=>({g:q.g,s:q.s})),{g:ob,s:s.s},{g:b.g,s:this.holz()}],stumpf:[{g:un,s:s.s},{g:a.g,s:this.holz()}]};this.C.set(K,f);return f},
  // Vom Spieler weg, aber nicht mitten durch ein Haus
  richtung(x,y,w,l){const frei=a=>{for(let d=1.5;d<=l;d+=.7){const X=Math.floor(x+Math.cos(a)*d),Y=Math.floor(y+Math.sin(a)*d);if(!inZ(X,Y))return d;const o=O[Z.o[idx(X,Y)]];if(o&&(o.wall||o.st&&o.so||o.win||o.use==='door'))return d}return 99};let b=w,bd=-1;for(const q of[0,.45,-.45,.9,-.9,1.4,-1.4]){const d=frei(w+q);if(d>=99)return w+q;if(d>bd){bd=d;b=w+q}}return b},
  los(i,o){const x=i%Z.w,y=i/Z.w|0,v=dingV(o,x,y),f=this.form(o.id,v);if(!f)return false;const s=.86+hash(x,y,33)*.34,px=x+.5+(hash(x,y,7)*5-2)/16,pz=y+.5,q=hash(x,y,61),boden=(a,b)=>S.fz?S.fz*EH:EGO.bh(a,b),y0=boden(px,pz),w=this.richtung(px,pz,Math.atan2(pz-P.y/T,px-P.x/T)+(Math.random()-.5)*.35,f.hoch*s*.8),L=f.hoch*s;
    const e={f,s,px,pz,y0,w,L,Z,a:-hash(x,y,31)*TAU,T0:['oak','pine','eistanne'].includes(o.id)?[.82+q*.3,.86+q*.22,.8+q*.2]:null,th:.012,om:.16,t:0,ru:0,sink:0,n:0,kn:.35,kz:-(L-this.H*s),i};
    // Liegt auf dem Gelände: unterwegs die höchste Stelle suchen
    let en=1.62;for(let d=1;d<L;d+=.8)en=Math.min(en,Math.PI/2-Math.atan2(boden(px+Math.cos(w)*d,pz+Math.sin(w)*d)-y0-this.H*s+f.r*s*(1-.75*d/L),d));e.en=clamp(en,1.1,1.75);
    this.L.push(e);this.St.push({f,s,px,pz,y0,a:e.a,Z,t:0,i});if(this.St.length>14)this.St.shift();if(this.L.length>4)this.L.shift();SND.bei({x:px*T,y:pz*T},'bruch');return true},
  aufprall(e,st){const c=Math.cos(e.w),s=Math.sin(e.w),d=hyp(e.px+c*e.L*.5-P.x/T,e.pz+s*e.L*.5-P.y/T);SND.bei({x:(e.px+c*e.L*.4)*T,y:(e.pz+s*e.L*.4)*T},st>.5?'baumauf':'wood');shake=Math.max(shake,clamp(7-d*.35,0,6)*st);const n=st>.5?9:3;for(let k=0;k<n;k++){const q=(k+.6)/n*e.L*T,z=(Math.random()-.5)*18;wolke(e.px*T+c*q-s*z,e.pz*T+s*q+c*z,k%2?'#a89a7c':'#8f9a68',{vx:-s*z*1.6,vy:c*z*1.6-6,g:.9+Math.random()*.8,l:.9,w:k*.01})}if(st>.5&&!/dead/.test(e.f.K))brocken((e.px+c*e.L*.7)*T,(e.pz+s*e.L*.7)*T,STOFFE.laub.b,16,60,{h:14,auf:70,l:1.8,fl:1})},
  takt(dt){for(const e of this.L){e.t+=dt;if(!e.ru){
        // Umkippender Stab: Drehbeschleunigung 3g/2L mal sin, erst zögernd (Restfasern halten), dann immer schneller
        for(let k=0;k<4;k++){const h=dt/4;e.om+=(14.7/Math.max(4,e.L)*Math.sin(e.th)*(e.th<.09?.55:1)-e.om*.06)*h;e.th+=e.om*h;if(e.th>=e.en){e.th=e.en;const v=e.om;if(e.n<3)this.aufprall(e,e.n?.25:1);e.n++;e.om=-v*(e.n===1?.17:.12);if(Math.abs(e.om)<.06||e.n>3){e.ru=1;e.t=0;break}}}
        if((e.kn-=dt)<0&&e.th<.8){e.kn=.16+Math.random()*.25;SND.bei({x:e.px*T,y:e.pz*T},'knarz')}
        if(e.th>.25&&!/dead/.test(e.f.K)&&Math.random()<dt*14){const d=(.45+Math.random()*.5)*e.L*Math.sin(e.th);brocken((e.px+Math.cos(e.w)*d)*T,(e.pz+Math.sin(e.w)*d)*T,STOFFE.laub.b,1,20,{h:Math.cos(e.th)*e.L*12+6,auf:4,l:2,fl:1})}}
      else if(e.t>3.2)e.sink+=dt*(.1+e.sink*.9)}
    this.L=this.L.filter(e=>e.Z===Z&&e.sink<1.5);for(const s of this.St)s.t+=dt;this.St=this.St.filter(s=>s.t<150&&(s.Z!==Z||!Z.o[s.i]));
    // Schläge, deren Klinge jetzt ankommt
    for(const h of this.Hi)if((h.t-=dt)<=0){h.weg=1;if(h.Z===Z&&P===S.p&&!dead&&Z.o[h.i]&&O[Z.o[h.i]]===h.o){TREFF.vor=h.gut?h.i+1:0;try{hitObj(h.i,h.o,h.pw,h.X,h.Y)}finally{TREFF.vor=0}}}if(this.Hi.some(h=>h.weg))this.Hi=this.Hi.filter(h=>!h.weg)},
  mal(E3){if(!this.L.length&&!this.St.length)return;const M=this.M||(this.M=new THREE.Matrix4()),R=this.R||(this.R=new THREE.Matrix4()),A=this.A||(this.A=new THREE.Vector3()),nah=q=>hyp(q.px-P.x/T,q.pz-P.y/T)<45;
    for(const q of this.St)if(q.Z===Z&&nah(q)&&!(q.t>148))q.f.stumpf.forEach((p,k)=>E3.rein(E3.topf('st:'+q.f.K+k,p.g,p.s,{max:4}),E3.dreh(q.a,q.px,q.y0-Math.max(0,q.t-140)*.06,q.pz,q.s)));
    for(const e of this.L){const h=this.H*e.s;A.set(Math.sin(e.w),0,-Math.cos(e.w));R.makeRotationAxis(A,e.th);R.setPosition(e.px,e.y0+h-e.sink,e.pz);M.copy(E3.dreh(e.a,0,-h,0,e.s));M.premultiply(R);(e.M9||(e.M9=new THREE.Matrix4())).copy(M);e.f.oben.forEach((p,k)=>E3.rein(E3.topf('fa:'+e.f.K+k,p.g,p.s,{max:2}),M,e.T0))}}};
{const f0=fell;fell=function(i,o,fx){if(EGO.on&&o.big&&o.tl==='axe')try{if(FAEL.los(i,o)){FAEL.still=1;return}}catch(e){reportError(e)}return f0(i,o,fx)};
 const h0=hitObj;hitObj=function(i,o,...a){try{return h0(i,o,...a)}finally{if(FAEL.still){FAEL.still=0;EGO.neu=1}}};
 const u0=update;update=function(dt){u0(dt);if(S&&P&&EGO.on)FAEL.takt(dt)};
 const e0=enter;enter=function(...a){FAEL.L=[];FAEL.St=[];FAEL.Hi=[];return e0.apply(this,a)};
 const g0=EGO.geist;EGO.geist=function(...a){const r=g0.apply(this,a);try{FAEL.mal(this)}catch(e){reportError(e);FAEL.L=[];FAEL.St=[]}return r};
 // Die Klinge braucht einen Augenblick bis zum Holz, erst dann splittert es
 hiebAb=function(i,o,pw,X,Y){if(!EGO.on||o.pk)return hitObj(i,o,pw,X,Y);FAEL.Hi.push({i,o,pw,X,Y,Z,t:clamp(P.cd*.95,.26,.44)*.4,gut:hatTreff(o)&&treffSitzt(i,o)})};
 const s0=SND.fx;SND.fx=function(k,...a){if(k==='fall'&&FAEL.still)return;
   if(k==='bruch'){this.noise(.06,2600,{v:.5,to:700});this.noise(.22,900,{v:.4,to:180,t:'lowpass'});this.tone(150,.12,{v:.2,to:60});return}
   if(k==='knarz'){const f=150+Math.random()*130;this.tone(f,.16,{v:.05,to:f*.7,t:'sawtooth'});this.noise(.05,1500+Math.random()*900,{v:.1,to:600,q:3});return}
   if(k==='baumauf'){this.noise(.85,420,{v:.7,to:70,t:'lowpass'});this.noise(.6,3200,{v:.16,to:900});this.tone(62,.45,{v:.45,to:28});return}
   return s0.call(this,k,...a)}}
