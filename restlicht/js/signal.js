// Restlicht: Signalrauch und Fernglas.
// Signalrauch: werfen, 40 Sekunden warten, dann wirft ein Flugzeug genau dort eine Kiste ab. Den roten Rauch sieht jeder.
// S.sig=[{x,y,t Sekunden bis zum Abwurf}]. Im Server rechnet der Gastgeber, alle anderen sehen nur den Rauch.
'use strict';
Object.assign(I,{
 signal:{n:'Signalrauch',r:3,m:3,k:'wurf',d:'Werfen und warten: Nach 40 Sekunden wirft ein Flugzeug genau dort eine Kiste ab. Den roten Rauch sehen alle, auch deine Gegner.'},
 fernglas:{n:'Fernglas',r:1,m:1,k:'mat',d:'In die Hand nehmen und den großen Knopf tippen. So siehst du aus sicherer Entfernung, wer unterwegs ist und was eine Basis taugt.'}});
REC.push({o:'fernglas',c:{metall:6,leder:3,flasche:2},s:1});
for(const[t,l]of[['fest',['signal',1,1,.8]],['zkiste',['signal',1,1,1]],['mil',['signal',1,1,.22]],['heli',['signal',1,1,.5]],['bunker',['signal',1,1,.35]],['lager',['fernglas',1,1,.35]],['mil',['fernglas',1,1,.4]]])if(LOOT[t])LOOT[t][2].push(l);
EXTRA.push(['signal',1],['fernglas',1]);Object.assign(ROHW,{signal:110,fernglas:16});
const SIGN={T:40,NACH:35,L:[],sp:new Map(),lt:0,
 // Ein freies Feld möglichst nah am Rauch, zu dem man auch hinkommt
 feld(X,Y){const z=S.over;for(let r=0;r<15;r++)for(let n=0,m=r?r*7:1;n<m;n++){const a=n/m*TAU,x=tx(X)+Math.round(Math.cos(a)*r),y=tx(Y)+Math.round(Math.sin(a)*r);if(!inZ(x,y))continue;const i=idx(x,y);if(z.o[i]||nass(i)||z.g[i]===G.LAVA||boxHit(x*T+8,y*T+8,6))continue;let f=0;for(const[b,c]of[[1,0],[-1,0],[0,1],[0,-1]])if(!solidAt((x+b)*T+8,(y+c)*T+8))f++;if(f>2)return i}return-1},
 rauch(x,y,t=this.T){if(!isFinite(x)||!isFinite(y))return;this.L.push({x,y,t:-t,s:Math.random()*9});if(this.L.length>6)this.L.shift()},
 // Nur wer die Welt rechnet, bestellt das Flugzeug
 ruf(x,y,w=NET.id){(S.sig=S.sig||[]).push({x,y,t:this.T});this.rauch(x,y);if(NET.n)NET.an({a:'sr',x:Math.round(x),y:Math.round(y),w});SAVE.now(S)},
 geworfen(x,y){const nah=hyp(x-P.x,y-P.y)<700;SND.bei({x,y,z:0},'open');if(NET.n&&NET.rolle==='gast')NET.zu(1,{a:'sr',x:Math.round(x),y:Math.round(y)});else this.ruf(x,y);if(nah)UI.toast('Das Flugzeug kommt in 40 Sekunden')},
 kiste(s){onZ(S.over,()=>{const i=this.feld(s.x,s.y);if(i<0)return;if(S.air&&S.over.o[S.air.i]===OID.drop){delete S.over.box[S.air.i];delete S.over.bt[S.air.i];setObj(S.air.i,0)}setObj(i,'drop');S.air={i,t:S.t,o:0}});
  const a=Math.random()*TAU;PLANE={x:s.x-Math.cos(a)*420,y:s.y-Math.sin(a)*420,vx:Math.cos(a)*105,vy:Math.sin(a)*105,l:8};SND.fx('plane');EVG.war();if(hyp(s.x-P.x,s.y-P.y)<900)UI.big('Die Kiste ist da','Sie liegt beim roten Rauch');SAVE.now(S)},
 takt(dt){for(const s of this.L)s.t+=dt;if(this.L.length)this.L=this.L.filter(s=>s.t<this.NACH);
  if(S.sig&&S.sig.length&&!(NET.n&&NET.rolle==='gast')){for(const s of S.sig)if((s.t-=dt)<=0){s.weg=1;if(S.over)this.kiste(s)}if(S.sig.some(s=>s.weg))S.sig=S.sig.filter(s=>!s.weg)}
  if((this.lt-=dt)<=0){this.lt=.12;if(!S.in&&!S.wo)for(const s of this.L)if(hyp(s.x-P.x,s.y-P.y)<500)LTS.push({x:s.x,y:s.y-6,r:58+Math.random()*10,l:.2,c:'#ff4a30'})}},
 // Rauchsäule: Ballen steigen auf, werden größer und treiben mit dem Wind davon
 mal(E3){if(S.in||S.wo||Z.lvl)return;for(const s of this.L){const d=hyp(s.x-P.x,s.y-P.y)/T;if(d>120)continue;const n=REN.spar?9:15,D=dingM(IC.signal?'signal':'granate');if(d<40)E3.rein(E3.topf('d:signal',D.g,D.s,{max:8}),E3.dreh(s.s,s.x/T,.12,s.y/T,.32));
   const aus=clamp((this.NACH-s.t)/8,0,1),an=clamp((s.t+this.T)/5,0,1);for(let k=0;k<n;k++){const u=((REN.t*.075+k/n+s.s)%1),h=u*15*an,g=(.7+u*4.6)*(.35+.65*Math.min(1,u*9)),w=u*u*5,a=k*2.4+s.s,hell=.55+.45*E3.hell,q=(1-u*.35)*hell;if(u>.93)continue;E3.schild('srauch',E3.wolkeT(),s.x/T+w*.8+Math.sin(a+REN.t*.3)*u*.9,.25+h,s.y/T+w*.45+Math.cos(a)*u*.9,g*aus,[.86*q,(.13+u*.12)*q,(.09+u*.12)*q],{op:.55,ro:6})}}}};
{const l0=landen;landen=function(w){if(w.k!=='signal')return l0(w);if(S.in||S.wo){add('signal',1);return UI.toast('Von hier sieht das Flugzeug den Rauch nicht')}SIGN.geworfen(w.x1,w.y1)};
 const u0=update;update=function(dt){u0(dt);if(S&&P&&P===S.p&&!paused)SIGN.takt(dt)};
 const g0=EGO.geist;EGO.geist=function(...a){const r=g0.apply(this,a);if(SIGN.L.length)SIGN.mal(this);return r};
 // Nach dem Laden raucht es weiter, wo noch ein Flugzeug unterwegs ist
 let von=null;const p0=play;play=function(...a){const r=p0.apply(this,a);if(von!==S.gid){von=S.gid;SIGN.L=[];for(const s of S.sig||[])SIGN.rauch(s.x,s.y,s.t)}return r};
 const r0=NET.rein;NET.rein=function(m,v){if(!m||m.a!=='sr')return r0.call(this,m,v);const x=+m.x,y=+m.y,g=S&&S.over?S.over.w*T:0;if(!(x>0&&y>0&&x<g&&y<g))return;
  if(this.rolle==='host'){if(!v.da||S.wo)return;const t=performance.now();if(t-(SIGN.sp.get(v.id)||-1e9)<4000||(S.sig||[]).length>4)return;SIGN.sp.set(v.id,t);SIGN.ruf(x,y,v.id);if(hyp(x-P.x,y-P.y)<1500)UI.toast('Jemand hat roten Signalrauch geworfen')}else{SIGN.rauch(x,y);if((m.w|0)!==this.id&&hyp(x-P.x,y-P.y)<1500)UI.toast('Jemand hat roten Signalrauch geworfen')}};
 const b0=NET.beginn;NET.beginn=function(...a){SIGN.L=[];SIGN.sp.clear();return b0.apply(this,a)}}
// ---------- Fernglas: tippen hebt es an die Augen, noch einmal tippen setzt es ab ----------
const FGL={h:0};
{const a0=act;act=function(){if(!fernDa())return a0.apply(this,arguments);if(FGL.h)return;FGL.h=1;ZIELN.on=ZIELN.on?0:1;SND.noise(.03,1900,{v:.06})};
 const u0=update;update=function(dt){if(FGL.h&&!IN.act)FGL.h=0;u0(dt)}}
// ---------- Modelle ----------
Object.assign(SACHEN,{
 signal:o=>{o._('blech','#a62c20').dreh([[0,-.46],[.19,-.46],[.215,-.43],[.215,.2],[.19,.24],[.1,.26],[.1,.31]],34);for(const y of[-.36,.12])o._('blech','#7d2016').dreh([[.217,y],[.224,y],[.224,y+.035],[.217,y+.035]],34);o._('papier','#e6dfc6').dreh([[.217,-.24],[.22,-.24],[.22,.02],[.217,.02]],34);o._('papier','#262420').an([0,-.11,.2205],0,1,()=>o.um([[-.07,-.02],[.07,-.02],[0,.07]],0,.004,.001));for(let i=0;i<6;i++){const a=i/6*TAU;o._('kohle','#15100e').st([Math.cos(a)*.15,.235,Math.sin(a)*.15],[Math.cos(a)*.155,.255,Math.sin(a)*.155],.018,.018,10)}
  o._('metall','#8b9197').dreh([[.1,.29],[.12,.29],[.12,.37],[.08,.4],[0,.4]],24);o._('metall','#a5abb0').rohr([[.05,.385,0],[.17,.39,0],[.255,.29,0],[.26,-.1,0]],.02,10,{fl:1.8});o._('metall','#cfd2d4').rohr(bogenP(t=>[-.16+Math.cos(t*TAU)*.08,.33+Math.sin(t*TAU)*.08,.02],22),.012,8)},
 fernglas:o=>{const G='#3d4437',D='#1d1f1e',M='#63686a';for(const s of[-1,1]){const x=s*.2;
   // Vorderes Rohr weit, hinten schmal, dazwischen das Prismengehäuse
   o._('matt',G).an([x,.02,0],[Math.PI/2,0,0],1,()=>o.dreh([[.0,.5],[.13,.5],[.165,.49],[.168,.3],[.15,.16],[.12,.05],[.12,-.02],[0,-.02]],32));o._('matt',D).an([x,.02,0],[Math.PI/2,0,0],1,()=>o.dreh([[.166,.44],[.18,.44],[.18,.52],[.15,.52],[.15,.47]],32));o._('glasb','#5a4a86').an([x,.02,0],[Math.PI/2,0,0],1,()=>o.dreh([[0,.492],[.148,.492]],28));
   o._('matt',G).kiste(x-.13,-.1,-.2,x+.13,.14,.02,.05);o._('matt',D).an([x-s*.03,.03,0],[Math.PI/2,0,0],1,()=>o.dreh([[0,-.44],[.07,-.44],[.092,-.42],[.096,-.32],[.075,-.3],[.075,-.18],[0,-.18]],26));o._('glas','#9fb6c0').an([x-s*.03,.03,-.441],0,1,()=>o.st([0,0,0],[0,0,-.002],.055,.055,20))}
  // Mittelachse mit Stellrad
  o._('metall',M).st([0,.03,-.3],[0,.03,.2],.032,.032,18);o._('matt',D).st([0,.03,-.2],[0,.03,-.08],.058,.058,24);for(const z of[-.03,.13])o._('matt',G).kiste(-.12,.0,z-.03,.12,.06,z+.03,.012)}});
{const b0=gartenBilder;gartenBilder=function(){b0();for(const[k,a,b]of[['signal','#a62c20','#e6dfc6'],['fernglas','#3d4437','#5a4a86']]){const c=cv(16,16);R(c,4,5,8,8,a);R(c,5,6,3,3,b);IC[k]=outline(c);ICU[k]=IC[k].toDataURL()}}}
