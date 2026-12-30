// Restlicht: Alles Lebendige ist verwundbar. Wildpferde, das eigene Pferd und die Bewohner im Lager lassen sich treffen und sterben.
// Tote Pferde bleiben liegen und werden zerlegt wie anderes Wild. Die Herde wächst langsam nach: S.pfN=[Tag, an dem wieder ein Tier dazukommt]
'use strict';
for(let v=0;v<4;v++)for(const k of['pfe','pfs'])Object.defineProperty(MOB,k+v,{enumerable:false,value:{n:'Pferd',hp:PFA[v].hp,dmg:0,sp:PFA[v].sp,r:9,see:120,prey:1,beast:1,fo:8,dr:[]}});
for(let v=0;v<4;v++)KADZ['pfe'+v]=KADZ['pfs'+v]=8;
const PFNEU=3,LEIBM={r:4,fo:5,mensch:1,n:'Überlebender'};
const LEIB={
 // Herde aufscheuchen: ein Schuss oder ein getroffenes Tier jagt alle davon
 scheuch(x,y,r=420){if(PW)for(const e of PW)if(hyp(e.x-x,e.y-y)<r){if(!(e.pan>0)&&Math.random()<.5)SND.wiehern(.6);e.pan=6+Math.random()*3;e.kau=0}},
 beute(k,sat){return[['fleisch',6+Math.floor(Math.random()*4)],['leder',4+Math.floor(Math.random()*3)]]},
 fallen(k,x,y,d,vx,vy){const o={z:0,k,d,x,y,l:9,fo:8,vx,vy};DEAD.push(o);if(DEAD.length>24)DEAD.shift();burst(x,y-8,['#7c2a2a','#6b665c'],16,60);const b=this.beute();if(jagdDa()){o.bt=b;o.n=o.n0=KADZ[k];o.zt=KADM;(S.kad=S.kad||[]).push(o);while(S.kad.length>12)S.kad.shift().zt=0}else for(const[i,q]of b)drop(i,q,x,y);SND.wiehern(1);SND.bei({x,y,z:0},'fall')},
 wund(e,d,kx,ky){SND.fx('hit');blutSpritz({k:'pfe0',m:MOB.pfe0,x:e.x,y:e.y},kx,ky,d);num(e.x,e.y-22,Math.round(d),'#fff4e0');e.fl=.14},
 wild(e,d,von,kx,ky){const w=e.w;w.hp=(w.hp??PFA[w.v].hp)-d;this.wund(e,d,kx,ky);e.kau=0;this.scheuch(e.x,e.y,300);e.pan=9;if(von==='ich')w.t=0;if(w.hp>0){SND.wiehern(.9);return}
  PW=PW.filter(q=>q!==e);S.pfw=S.pfw.filter(q=>q!==w);(S.pfN=S.pfN||[]).push(+(S.t+PFNEU).toFixed(2));this.fallen('pfe'+w.v,e.x,e.y,e.d,kx,ky);UI.dirty=1;SAVE.now(S)},
 eigen(d,von,kx=0,ky=0){const f=S.pf;if(!f)return;f.hp-=d;this.wund(f,d,kx,ky);if(f.hp>0){if(!f.r&&von!=='biss'){SND.wiehern(.8);f.pan=2.5;f.pa=Math.atan2(ky||f.y-P.y,kx||f.x-P.x)}return}this.eigenTot(von,kx,ky)},
 eigenTot(von,kx=0,ky=0){const f=S.pf;if(!f)return;const r=f.r;if(r)absteigen();S.pf=null;const x=f.x,y=f.y;if(f.sat)drop('sattel',1,x,y);const l=S.over.box[1];if(l&&S.over.o[1]===OID.stasche){for(const e of l)drop(e.i,e.q,x,y);delete S.over.box[1];S.over.o[1]=0}
  (S.pfN=S.pfN||[]).push(+(S.t+PFNEU).toFixed(2));this.fallen('pfe'+f.v,x,y,f.d,kx,ky);if(r){P.kx=70;shake=Math.max(shake,5)}UI.big(f.n+' ist tot',von==='ich'?'Du hast dein Pferd getötet':l&&l.length||f.sat?'Sattel und Taschen liegen daneben':'');UI.dirty=1;SAVE.now(S)},
 // Bewohner im eigenen Lager. Wer sie angreift, verliert sie
 mensch(e,d,von,kx,ky){const s=e.s||e.n;s.hp=(s.hp??100)-d;s.hpT=S.t;blutSpritz({k:'pluend',m:LEIBM,x:e.x,y:e.y},kx,ky,d);SND.bei(e,'hit');num(e.x,e.y-22,Math.round(d),'#fff4e0');e.angst=6;if(s.hp>0){if(von==='ich'&&!(this.rT>S.play)){this.rT=S.play+6;say(s.n+': Hör auf! Ich gehöre zu dir!')}return}
  DEAD.push({z:e.z||0,k:e.k,d:e.dir||0,x:e.x,y:e.y,l:9,fo:5,vx:kx,vy:ky});if(DEAD.length>24)DEAD.shift();SND.bei(e,'die');if(e.s){S.le=S.le.filter(q=>q!==s);LEUT=LEUT.filter(q=>q!==e)}else{S.not=null;GAST=null}UI.big(s.n+' ist tot',von==='ich'?'Du hast einen Verbündeten getötet':'');UI.dirty=1;SAVE.now(S)},
 // Alle Ziele in dieser Ebene: {e Ort und Art, r Halbmesser, f Treffer}
 liste(){const l=[];if(!S||S.in||S.wo||S.gast||S.tp)return l;if(!S.fz){if(PW&&PWO===S.over)for(const e of PW)l.push({e:e.zk||(e.zk={k:'pfe'+e.v,get x(){return e.x},get y(){return e.y},z:0}),r:9,f:(d,v,a,b)=>this.wild(e,d,v,a,b)});const f=S.pf;if(f&&!f.r)l.push({e:{k:'pfe'+f.v,x:f.x,y:f.y,z:0},r:9,f:(d,v,a,b)=>this.eigen(d,v,a,b)})}
  for(const e of LEUT)if((e.z||0)===S.fz)l.push({e,r:5,m:1,f:(d,v,a,b)=>this.mensch(e,d,v,a,b)});if(GAST&&(GAST.z||0)===S.fz&&typeof notDa==='function'&&!notDa())l.push({e:GAST,r:5,m:1,f:(d,v,a,b)=>this.mensch(GAST,d,v,a,b)});return l},
 // Die Liste gilt für ein Bild lang, damit viele Kugeln nichts kosten
 da(){if(this.lp!==S.play||this.lS!==S){this.lp=S.play;this.lS=S;this.l=this.liste()}return this.l},
 schuss(s){if(s.luft||s.nur||s.lb||(s.z||0)!==(S.fz||0))return false;for(const t of this.da()){const e=t.e;if(hyp(e.x-s.x,e.y-5-s.y)>t.r+4)continue;if(!s.me){if(t.m)continue;s.lb=1;t.f(s.d*.7,'feind',s.vx*.15,s.vy*.15);this.lp=-1;return true}
   const z=s.tn!=null?ZON.von(e,s):2;if(!z)continue;s.lb=1;t.f(Math.round(s.d*(z===3?2:z===1?.75:1)*(.9+Math.random()*.2)),'ich',s.vx*.2,s.vy*.2);this.lp=-1;return!s.pi}return false},
 knall(x,y,r,d){for(const t of[...this.liste()]){const q=hyp(t.e.x-x,t.e.y-y);if(q<r+t.r)t.f(Math.round(d*(1-.45*q/(r+t.r))),'knall',(t.e.x-x)*2,(t.e.y-y)*2)}this.lp=-1;if(!S.in&&!S.wo)this.scheuch(x,y,600)},
 // Wer steht im Nahkampf wirklich vor einem? Ein Tier vor der Nase geht vor Baum und Stein daneben
 vorne(){const w=weapon(),m=w.k==='gun'?FIST:w;if(!(m.dmg>0)||nearestMob((m.rg||16)+12))return null;const a=EGO.on?EGO.yaw:P.ang||0,wi=(x,y)=>Math.abs(((Math.atan2(y-P.y,x-P.x)-a+Math.PI*3)%TAU)-Math.PI);let b=null,bd=1e9;
  const l=this.liste();if(DOG&&S.hund&&DOG.z===S.fz)l.push({e:DOG,r:4,hund:1});for(const t of l){const d=hyp(t.e.x-P.x,t.e.y-P.y),q=wi(t.e.x,t.e.y);if(d>(m.rg||16)+t.r+4||q>(d<14?.9:.5)||d>bd)continue;bd=d;b={t,d,q,m}}if(!b)return null;
  const i=harvestTarget();if(i>=0){const x=i%Z.w*T+8,y=(i/Z.w|0)*T+8,d=hyp(x-P.x,y-P.y),q=wi(x,y);if(q+.12<b.q||q<.25&&d<b.d-10)return null}return b},
 // Raubtiere und Infizierte gehen auch auf das Pferd los, wenn es ihnen näher ist. Heilung nur langsam, die Herde wächst nach
 takt(dt){if((this.t=(this.t||0)-dt)>0)return;this.t=.8;if(!S||S.in||S.wo||S.gast)return;const f=S.pf;if(f&&!f.r&&!S.fz)for(const e of E){if(e.hp<=0||e.ms!=null||e.m.prey||e.m.mensch||e.m.sea||(e.z||0)||e.k==='spzr'||hyp(e.x-f.x,e.y-f.y)>20||hyp(e.x-P.x,e.y-P.y)<22)continue;this.eigen(Math.max(2,e.dmg*.6),'biss',f.x-e.x,f.y-e.y);if(!S.pf)break}
  for(const s of S.le||[])if(s.hp<100&&S.t-(s.hpT||0)>.02)s.hp=Math.min(100,s.hp+.6);if(PW)for(const e of PW)if(e.w.hp<PFA[e.w.v].hp)e.w.hp+=.3;
  if(S.pfN&&S.pfN.length&&S.t>=S.pfN[0]&&!PW){S.pfN.shift();const da=new Set((S.pfw||[]).map(w=>w.v));if(S.pf)da.add(S.pf.v);const v=[0,1,2,3].find(v=>!da.has(v));if(v!=null)(S.pfw=S.pfw||[]).push({v,t:0})}}
};
// Geritten wird jeder Treffer geteilt. Reicht es für das Pferd nicht mehr, bricht es unter dem Reiter zusammen
pferdTreffer=function(d){const f=S.pf;f.hp-=d*.7;if(f.hp<=0){f.hp=0;LEIB.eigenTot('feind')}return d*.6};
{const k0=knall;knall=function(x,y,r,z,d,...q){const v=k0.call(this,x,y,r,z,d,...q);if((z||0)===(S.fz||0))LEIB.knall(x,y,r,d*.6);return v};
 const a0=act;act=function(...q){if(P.cd>0||dead||!S||faehrt()||wurfDa())return a0.apply(this,q);const v=weapon().k==='gun'&&cnt(weapon().am)>0?null:LEIB.vorne(),h=harvestTarget;if(v)harvestTarget=()=>-1;let r;try{r=a0.apply(this,q)}finally{harvestTarget=h}if(!(P.cd>0))return r;
  if(P.shot){if(!weapon().leise&&weapon().am!=='pfeil'&&!S.in&&!S.wo)LEIB.scheuch(P.x,P.y)}else if(v&&!v.t.hund){const x=v.t.e.x-P.x,y=v.t.e.y-P.y,l=hyp(x,y)||1;v.t.f(Math.round(v.m.dmg*(.9+Math.random()*.2)),'ich',x/l*50,y/l*50);LEIB.lp=-1}return r};
 const u0=update;update=function(dt){u0(dt);if(P===S?.p&&!dead){LEIB.takt(dt);if(S.pkt>0&&!UI.p)pktUm()}}}
