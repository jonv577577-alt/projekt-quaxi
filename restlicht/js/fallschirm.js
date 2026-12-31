// Restlicht: Aus dem Hubschrauber abspringen, Fallschirm öffnen und gleiten. Der Schirm bleibt im Rucksack und wird immer wieder neu gepackt.
'use strict';
Object.assign(I,{schirm:{n:'Fallschirm',r:2,m:1,k:'mat',d:'Beim Fallen auf Springen drücken, dann öffnet er sich. Du gleitest dorthin, wohin du schaust. Zurückziehen bremst.'}});
REC.push({o:'schirm',c:{stoff:14,leder:3},s:1});
const FS={an:0,q:0,t:0,m:null,wind:0,warn:0,selbst:0};
// Wer einen Hubschrauber hat, findet darin einmal einen Schirm
function schirmDabei(){const w=S.heli;if(!w||w.fs)return;if(cnt('schirm')||addOnly('schirm',1)){w.fs=1;say('Im Hubschrauber lag ein Fallschirm. Er ist jetzt in deinem Rucksack.')}}
const fsHoch=()=>EGO.on&&!S.in&&!S.wo&&!dead&&!faehrt()&&!reitet()&&!sail()?hoeheP()-flaecheAn(P.x,P.y,hoeheP()):0;
function schirmAuf(){if(FS.an||!cnt('schirm')||!(SPR.luft>.12)||fsHoch()<2.5)return false;FS.an=1;FS.q=0;FS.selbst=0;SND.fx('slam');SND.noise(.5,500,{v:.2,to:1400});SPR.vl-=2;shake=Math.max(shake,3);return true}
function heliSprung(){const w=S.heli,frei=w.h-heliStand(w.x,w.y).h;if(!fliegt()||frei<2)return;if(!cnt('schirm')&&frei>5&&!(FS.warn>S.play)){FS.warn=S.play+4;SND.fx('no');return say('Du hast keinen Fallschirm! Noch einmal tippen, um trotzdem zu springen.')}
  const A=w.h;w.f=0;HST.lan=0;HST.ziel=null;HST.steht=0;HST.fall=1;HST.aus=HST.rp;HST.rp=0;const s=w.a+Math.PI/2;P.x=clamp(w.x+Math.cos(s)*30,40,(S.over.w-3)*T);P.y=clamp(w.y+Math.sin(s)*30,40,(S.over.h-3)*T);SPR.h=A-(S.fz||0)*EH;SPR.v=.5;SPR.luft=.13;SPR.vx=SPR.vy=0;FS.an=0;FS.t=0;FS.selbst=1;SND.fx('door');if(!S.fsN){S.fsN=1;UI.big('Springen drücken','Der Fallschirm öffnet sich')}UI.dirty=1}
{const h0=hopp;hopp=function(){if(EGO.on&&!dead&&!paused&&!UI.p&&!FS.an&&schirmAuf())return true;return FS.an?false:h0()};
 const s0=sprungTakt;sprungTakt=function(dt){
  // Der führerlose Hubschrauber sinkt und setzt hart auf
  const w=S.heli;if(HST.fall&&w){if(w.f||S.in||S.wo)HST.fall=0;else{w.a+=dt*1.1;w.h-=dt*4.6;const st=heliStand(w.x,w.y);if(w.h<=(st.ok?st.h:.3)){HST.fall=0;w.h=st.ok?st.h:0;w.vx=w.vy=0;w.hp=Math.max(8,w.hp-35);if(!st.ok)heliUfer(w);knallWolke(w.x,w.y,14);SND.fx('slam');say('Dein Hubschrauber ist hart aufgesetzt. Zustand: '+Math.round(w.hp)+' %');SAVE.now(S)}}}
  if(dead||faehrt()||reitet()||sail()||!EGO.on||S.in||S.wo){FS.an=0;return s0(dt)}
  if(SPR.luft>.1&&!FS.an){FS.t+=dt;if(FS.selbst&&FS.t>1.15)schirmAuf()}else if(!FS.an)FS.t=0;
  if(FS.an){FS.q=Math.min(1,FS.q+dt*1.7);SPR.v+=(-2.5-SPR.v)*(1-Math.exp(-dt*3.4));SPR.v+=17*dt;const vor=SPR.vx*Math.cos(EGO.yaw)+SPR.vy*Math.sin(EGO.yaw),v=(vor<-.3?1.4:5.6+Math.max(0,vor)*1.2)*(FS.tempo||1)*T*FS.q*dt;move(P,Math.cos(EGO.yaw)*v,Math.sin(EGO.yaw)*v,4)}
  s0(dt);
  if(FS.an&&SPR.luft===0){FS.an=0;FS.selbst=0;SND.noise(.35,900,{v:.12,to:300});for(let k=0;k<4;k++)schrittStaub()}
  if(SPR.luft>.3&&(FS.wind-=dt)<=0){FS.wind=.16;SND.noise(.22,FS.an?420:500+Math.min(900,-SPR.v*45),{v:FS.an?.03:Math.min(.12,.02-SPR.v*.006),to:FS.an?380:900})}};
 // Abspringen-Knopf im Flug, Springen-Knopf leuchtet beim Fallen
 const b=document.createElement('button');b.id='absp';b.hidden=true;b.setAttribute('aria-label','Abspringen');b.innerHTML='<svg viewBox="0 0 40 40"><path d="M5 17a15 12 0 0 1 30 0q-3.500-3-7 0-4-3-8 0-4-3-8 0-3.500-3-7 0z"/><path d="M5 17l14 13M35 17 21 30M12 17l7.500 13M28 17l-7.500 13" fill="none" stroke="#f1ede4" stroke-width="1.500"/><circle cx="20" cy="33" r="3.400"/></svg>';$('jmp').after(b);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();SND.start();if(fliegt()&&!paused&&!UI.p)heliSprung()});
 let bz=0;const u0=update;update=function(dt){u0(dt);if((bz-=dt)>0)return;bz=.2;const f=fliegt()&&!dead;b.hidden=!f||S.heli.h-heliStand(S.heli.x,S.heli.y).h<2.5;$('jmp').classList.toggle('fs',!f&&!FS.an&&SPR.luft>.2&&cnt('schirm')>0&&fsHoch()>2.5);
  // Steht das Dach darunter nicht mehr, sinkt der geparkte Hubschrauber nach
  const w=S.heli;if(w&&!w.f&&!HST.fall&&w.h>.05&&!S.in&&!S.wo&&EGO.on&&hyp(w.x-P.x,w.y-P.y)<14*T){HST.setz=(HST.setz||0)+.2;if(HST.setz>3){const st=heliStand(w.x,w.y);if(st.h<w.h-.05)w.h=Math.max(st.h,w.h-.5)}}};
 const e0=enter;enter=function(...a){FS.an=0;FS.selbst=0;return e0.apply(this,a)}}
// ---------- Bild: gewölbter Gleitschirm mit Kammern und Leinen ----------
MOEBB.gleitschirm=o=>{const N=11,B=3.1,TI=1.05,P0=(u,v)=>{const a=(u-.5)*1.5;return[lerp(-TI,TI,v),4.05+Math.cos(a)*1.5-1.5-Math.pow(v-.35,2)*.35,Math.sin(a)*B/.68]};
 for(let i=0;i<N;i++){const f=farb(i===0||i===N-1?'#c9551f':i%2?'#d9cfb4':'#c9551f'),fu=f.map(v=>Math.min(1.6,v*1.7+.06));for(let j=0;j<4;j++){const u=i/N,w=(i+1)/N,m=(u+w)/2,v=j/4,x=(j+1)/4,A=P0(u,v),C=P0(m,v),D=P0(w,v),A2=P0(u,x),C2=P0(m,x),D2=P0(w,x),h=.17*Math.sin(Math.min(1,v*1.6+.35)*Math.PI*.8),h2=.17*Math.sin(Math.min(1,x*1.6+.35)*Math.PI*.8);C[1]+=h;C2[1]+=h2;const n=(p,q,r)=>{const a=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],b=[r[0]-p[0],r[1]-p[1],r[2]-p[2]];let k=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const l=Math.hypot(...k)||1;return k.map(t=>t/l)};
   for(const[p,q,r,s]of[[A,C,C2,A2],[C,D,D2,C2]]){let k=n(p,q,r);const auf=k[1]>0;if(!auf)k=k.map(t=>-t);if(auf)o.C.quad(p,q,r,s,k,undefined,f);else o.C.quad(s,r,q,p,k,undefined,f);const K=k.map(t=>-t);if(auf)o.C.quad(s,r,q,p,K,undefined,fu);else o.C.quad(p,q,r,s,K,undefined,fu)}}}
 for(const s of[-1,1]){for(const u of[.02,.16,.3,.44])for(const v of[.08,.62]){const p=P0(s<0?u:1-u,v);o.r(p,[lerp(-.06,.1,v),1.95,s*.3],.007,.007,'#2c2a26',4)}o.r([.02,1.95,s*.3],[0,1.42,s*.2],.018,.018,'#3f4634',6)}};
{const g0=EGO.geist;EGO.geist=function(...a){const r=g0.apply(this,a);try{if(!FS.an){if(FS.m)FS.m.visible=false}else{if(!FS.m){const t=moebelM('gleitschirm');FS.m=new THREE.Group();for(const q of t){const m=new THREE.Mesh(q.g,q.s);m.castShadow=true;m.frustumCulled=false;FS.m.add(m)}}if(FS.m.parent!==this.sz)this.sz.add(FS.m);const q=FS.q,w=Math.sin(REN.t*1.3)*.05;FS.m.visible=true;FS.m.position.set(P.x/T,hoeheP()-.1,P.y/T);FS.m.rotation.set(w-SPR.ne*.12,-this.yaw,w*.6,'YXZ');FS.m.scale.set(.35+.65*q,.5+.5*q,.12+.88*q)}}catch(e){reportError(e)}return r}}
