// Restlicht: Jagd. Wild äst, horcht auf und flieht in einem Zug. Erlegte Tiere bleiben liegen und werden zerlegt: Mit Klinge oder Axt gibt es doppelt so viel.
'use strict';
const KLING=new Set(['machete','axt','eaxt','taxt','blutaxt','glut','obsk','asche','stachel','tklinge']),KADZ={huhn:2,hase:2,robbe:4,wolf:4,eiswolf:4,keiler:5,hirsch:5,whirsch:5,baer:8},KADM=240;
const JAG={e:null,l:null,w:0,wt:0};
const jagdDa=()=>!!(S&&!S.in&&!S.wo&&!S.gast&&!S.tp&&!NET.n);
{const h0=hurtMob;hurtMob=function(e,...a){if(!KADZ[e.k]||e.hp<=0||!jagdDa())return h0.call(this,e,...a);const v=JAG.e,vl=JAG.l;JAG.e=e;JAG.l=[];let r;try{r=h0.call(this,e,...a)}finally{const l=JAG.l;JAG.e=v;JAG.l=vl;if(e.hp<=0&&l.length){const d=DEAD.findLast(d=>d.k===e.k&&!d.bt&&Math.abs(d.x-e.x)<1&&Math.abs(d.y-e.y)<1);if(d){d.bt=l;d.n=d.n0=KADZ[e.k];d.zt=KADM;(S.kad=S.kad||[]).push(d);while(S.kad.length>12)S.kad.shift().zt=0}else for(const[i,q]of l)drop(i,q,e.x,e.y)}}return r};
 const d0=drop;drop=function(i,q,x,y){if(JAG.e&&JAG.e.m.dr.some(r=>r[0]===i)&&hyp(x-JAG.e.x,y-JAG.e.y)<2){JAG.l.push([i,q]);return}return d0(i,q,x,y)}}
// Das tote Tier vor dem Spieler
function kadVor(){if(!S||!S.kad||!S.kad.length||S.in||dead)return null;let b=null,bd=34;for(const d of S.kad){if((d.z||0)!==(S.fz||0)||!d.n)continue;const dx=d.x-P.x,dy=d.y-P.y,l=hyp(dx,dy);if(l>bd)continue;const a=EGO.on?EGO.yaw:P.ang||0,w=Math.abs(((Math.atan2(dy,dx)-a+Math.PI*3)%TAU)-Math.PI);if(l>12&&w>.75)continue;b=d;bd=l}return b}
function zerlegen(d){const w=handDa()||weapon().id,gut=KLING.has(w)||I[w]&&I[w].k==='tool'&&/axt/.test(w),t=1/d.n0;let was=0;d.ak=d.ak||{};
 for(const[i,q]of d.bt){const r=(d.ak[i]||0)+q*t*(gut?1:.5)+1e-6,g=Math.floor(r);d.ak[i]=r-g;if(g){add(i,g);was+=g}}
 d.n--;SND.fx('hit');blutSpritz({k:d.k,m:MOB[d.k],x:d.x,y:d.y},0,-20,8);shake=Math.max(shake,1.2);UI.dirty=1;
 if(!d.n){/* Was an Bruchteilen übrig ist: ein ganzes Stück gibt es immer */const f=d.bt[0];if(gut)for(const i in d.ak)if(d.ak[i]>.45)add(i,1);if(!gut&&!was&&f&&d.n0<3)add(f[0],1);d.zt=0;d.l=1.3;S.st.zerl=(S.st.zerl||0)+1;xp(3+d.n0);quest()}else if(!gut&&!(S.kadh>2)){S.kadh=(S.kadh||0)+1;say('Mit einer Axt oder Klinge bekommst du doppelt so viel')}}
{const a0=act;act=function(...a){const s=P.sw,c=P.cd,d=jagdDa()&&c<=0?kadVor():null,r=a0.apply(this,a);const w=weapon();if(P.cd>c&&P.shot&&w.k==='gun'){if(!w.leise&&w.am!=='pfeil')for(const e of E)if(WILD.has(e.k)&&hyp(e.x-P.x,e.y-P.y)<340)e.flee=Math.max(e.flee||0,5)}else if(d&&P.sw>s&&!P.shot&&!nearestMob(24)){JAG.d=d;JAG.w=.17}return r};
 const u0=update;update=function(dt){u0(dt);if(!S||!S.kad)return;if(JAG.w>0&&(JAG.w-=dt)<=0&&JAG.d&&JAG.d.n>0)zerlegen(JAG.d);
  if(S.in||!S.kad.length)return;for(const d of S.kad){if(d.zt>0){d.zt-=dt;d.l=Math.min(Math.max(d.l,6),9);if(d.zt<=0)d.l=1.4;if(!DEAD.includes(d))DEAD.push(d);if(d.vx&&hyp(d.vx,d.vy)<3)d.vx=d.vy=0;
    // Der Geruch zieht einen Wolf an, wenn man zu lange liegen lässt
    if(!d.ge&&d.zt<KADM-60&&jagdDa()){d.ge=1;if(d.k!=='wolf'&&d.k!=='huhn'&&d.k!=='hase'&&Math.random()<.3&&E.length<14){const a=Math.random()*TAU,x=d.x+Math.cos(a)*300,y=d.y+Math.sin(a)*300;if(hyp(x-P.x,y-P.y)>240&&inZ(tx(x),tx(y))&&!boxHit(x,y,4)&&Z.g[idx(tx(x),tx(y))]!==G.WATER){const w=spawn('wolf',x,y);if(w){w.st='idle';w.hz=[(d.x-x)/300,(d.y-y)/300]}}}}}}
  if(S.kad.some(d=>!(d.zt>0)))S.kad=S.kad.filter(d=>d.zt>0)};
 // Hinweis unter dem Fadenkreuz
 const o0=EGO.oben;EGO.oben=function(dt){o0.call(this,dt);if(UI.p||dead||build||!jagdDa())return;const d=kadVor();if(!d)return;const X=this.x2,x=innerWidth/2,y=innerHeight/2+44;X.textAlign='center';X.font='600 17px "Barlow Semi Condensed",sans-serif';X.lineWidth=3;X.strokeStyle='#15141acc';const t=MOB[d.k].n+' zerlegen';X.strokeText(t,x,y);X.fillStyle='#f4ead6';X.fillText(t,x,y);X.fillStyle='#15141aaa';X.fillRect(x-37,y+7,74,5);X.fillStyle='#d9824a';X.fillRect(x-36,y+8,72*d.n/d.n0,3)}}
// ---------- Wild ----------
const WILD=new Set(['hirsch','whirsch','hase','huhn']);
{const k0=mobKI;mobKI=function(e,dt){if(!WILD.has(e.k)||e.burn>0||e.hp<=0||e.gh)return k0.call(this,e,dt);e.fl=Math.max(0,e.fl-dt);e.cd-=dt;const m=e.m,dx=P.x-e.x,dy=P.y-e.y,d=hyp(dx,dy)||1,kl=e.k==='huhn'||e.k==='hase';
  if(Math.abs(e.kx)+Math.abs(e.ky)>3){move(e,e.kx*dt,e.ky*dt,Math.min(m.r,6),1);e.kx*=Math.pow(.004,dt);e.ky*=Math.pow(.004,dt)}
  const S9=dead?0:m.see*(P.du?.45:P.leis?.62:P.mov?1.15:.85)*(isNight()?.75:1)*(faehrt()?2:1);if(e.hp<(e.jh??e.hp))e.flee=7;e.jh=e.hp;
  const los1=t=>{if(!(e.flee>0)){e.fw=Math.atan2(-dy,-dx)+(Math.random()-.5)*.7;if(e.k!=='huhn')for(const o of E)if(o!==e&&o.k===e.k&&!(o.flee>0)&&hyp(o.x-e.x,o.y-e.y)<120)o.flee=t*.8,o.fw=e.fw+(Math.random()-.5)*.5}e.flee=Math.max(e.flee||0,t)};
  let v=0,a=e.fw??0;
  if(d<S9*.6||e.flee>0&&d<S9*1.1)los1(kl?2.2:4);
  if(e.flee>0){e.flee-=dt;e.al=0;e.kau=0;e.st='flee';e.fw??=Math.atan2(-dy,-dx);const z=Math.atan2(-dy,-dx)+Math.sin(S.play*(kl?2.6:1.1)+(e.jp??=Math.random()*9))*(kl?.9:.45),q=((z-e.fw+Math.PI*3)%TAU)-Math.PI;e.fw+=clamp(q,-1,1)*Math.min(1,dt*(e.aus>0?0:2.6));if(e.aus>0)e.aus-=dt;a=e.fw;e.v9=Math.min(m.sp,(e.v9||0)+m.sp*2.4*dt);v=e.v9}
  else if(d<S9){/* aufhorchen: steht und schaut her, flieht dann doch */e.st='idle';e.kau=0;e.v9=0;e.al=(e.al||0)+dt*(P.mov?1:.45);a=Math.atan2(dy,dx);if(e.al>1.7)los1(4)}
  else if(d<S9*1.45&&P.mov&&!P.du&&(e.al||0)<3){e.st='idle';e.kau=0;e.v9=0;e.al=(e.al||0)+dt*.6;a=Math.atan2(dy,dx)}
  else{e.st='idle';e.al=Math.max(0,(e.al||0)-dt*.3);e.jw=(e.jw||0)-dt;if(e.jw<=0){const g=Math.random();if(g<.6){e.kau=e.jw=3+Math.random()*5;e.jg=0}else if(g<.72){e.jw=1.5;e.jg=0;e.kau=0}else{e.jw=1.5+Math.random()*3;e.jg=1;e.kau=0;e.fw=(e.fw??Math.random()*TAU)+(Math.random()-.5)*1.8}}else if(e.kau>0)e.kau-=dt;v=e.jg?(kl?16:19):0;e.v9=v;a=e.fw??0}
  if(v>1){const x=e.x,y=e.y;move(e,Math.cos(a)*v*dt,Math.sin(a)*v*dt,m.r>4?4:3,1);const w=hyp(e.x-x,e.y-y);if(w<v*dt*.35){/* Hindernis: zur freien Seite ausweichen und dabei bleiben */e.sd=e.sd||(Math.random()<.5?1:-1);e.fw=a+e.sd*(.5+Math.random()*.6);e.aus=.45;if((e.an9=(e.an9||0)+1)>14){e.an9=0;e.sd=-e.sd}}else e.an9=0;e.an+=dt*v*.12;e.dir=Math.abs(Math.cos(a))<.15?(e.dir===3?3:2):Math.cos(a)>0?2:3;e.mv=1}else{e.mv=0;if(e.al>0&&e.st==='idle'&&!e.kau)e.dir=dx>0?2:3}falle(e)}}
