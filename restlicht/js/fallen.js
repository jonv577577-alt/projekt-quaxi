// Restlicht: Bärenfalle, Rauchgranate und Blendgranate. Fremde Minen gehen jetzt auch unter Spielern hoch, die eigenen und die des Teams nicht.
// Die Falle unterscheidet niemanden: Wer hineintritt, hängt fest, auch ihr Besitzer. Zugeschnappt ist sie ein eigenes Objekt (bfallez).
'use strict';
ob('bfalle',{n:'Bärenfalle',hp:120,bd:{metall:10,feder:1},st:1,flat:1,d:'Schnappt zu, sobald jemand hineintritt: Tier, Mensch oder du selbst. Wer drin hängt, kommt erst nach ein paar Sekunden los.'});
ob('bfallez',{n:'Zugeschnappte Bärenfalle',hp:120,bd:{metall:10,feder:1},st:1,flat:1,use:'bfalle'});
BUILDS.push('bfalle');(BGRUPPEN.find(g=>g[0]==='Verteidigung')||BGRUPPEN[0])[1].push('bfalle');
Object.assign(I,{
 rauchg:{n:'Rauchgranate',r:1,m:5,k:'wurf',d:'Dichter grauer Rauch für 15 Sekunden. Niemand kann hindurchsehen: gut zum Aufhelfen und zum Weglaufen.'},
 blendg:{n:'Blendgranate',r:2,m:5,k:'wurf',d:'Ein greller Blitz. Wer hinsieht, ist ein paar Sekunden blind. Schau selbst weg!'}});
REC.push({o:'rauchg',q:2,c:{metall:3,pulver:2,stoff:2},s:1},{o:'blendg',c:{metall:4,pulver:4,phosphor:1},s:2,bp:20});
{const y=Math.max(...TECH.filter(n=>n.t===1).map(n=>n.y))+1,n={k:'blendg',c:20,b:0,t:1,x:0,y,v:null};TECH.push(n);TECHK.set('blendg',n)}
for(const[t,l]of[['mil',['rauchg',1,2,1]],['mil',['blendg',1,2,.7]],['waffk',['rauchg',1,3,1]],['waffk',['blendg',1,2,1]],['fest',['blendg',1,3,1]],['lager',['rauchg',1,1,.5]]])if(LOOT[t])LOOT[t][2].push(l);
EXTRA.push(['rauchg',2],['blendg',2]);Object.assign(ROHW,{rauchg:9,blendg:20});
const FAL={RT:15,R:2.6*T,RL:[],bl:0,fest:null,cd:0,
 // ---------- Rauch: Eine Wolke wächst, steht und verzieht sich ----------
 rauch(x,y,z){this.RL.push({x,y,z:z||0,t:0,s:Math.random()*9});if(this.RL.length>6)this.RL.shift();SND.noise(.9,1500,{v:clamp(.16-hyp(x-P.x,y-P.y)/2600,0,.16)})},
 dicht(r){return r.t<.8?0:r.t>this.RT-2?0:this.R*Math.min(1,.45+r.t*.35)},
 // Liegt eine Wolke zwischen zwei Punkten?
 zu(ax,ay,bx,by){for(const r of this.RL){if(r.z!==(S.fz||0))continue;const R=this.dicht(r);if(!R)continue;const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1,u=clamp(((r.x-ax)*dx+(r.y-ay)*dy)/l,0,1);if(hyp(ax+dx*u-r.x,ay+dy*u-r.y)<R*.8&&hyp(bx-ax,by-ay)>22)return true}return false},
 // ---------- Blitz ----------
 blitz(x,y,z){z=z||0;const o={x,y,z};SND.bei(o,'shot');SND.bei(o,'slam');LTS.push({x,y,r:230,l:.22,c:'#ffffff'});if(z!==S.fz||S.in&&!Z)return;const d=hyp(x-P.x,y-P.y);
  if(!dead&&P===S.p&&d<14*T&&los(x,y-4,P.x,P.y-4)){const w=Math.abs(((Math.atan2(y-P.y,x-P.x)-(EGO.on?EGO.yaw:P.ang)+Math.PI*3)%TAU)-Math.PI),s=(w<.95?1:w<1.7?.45:.15)*clamp(1.35-d/(14*T),.2,1);this.bl=Math.max(this.bl,s*4.2)}
  if(NET.n&&NET.rolle==='gast')return;for(const e of E)if(e.hp>0&&!e.gh&&(e.z||0)===z&&!e.m.sea&&hyp(e.x-x,e.y-y)<9*T&&los(x,y-4,e.x,e.y-4))betaeube(e,4)},
 wirkt(k,x,y,z){k==='rauchg'?this.rauch(x,y,z):this.blitz(x,y,z)},
 // ---------- Fallen unter den eigenen Füßen ----------
 schnapp(i){Z.hp[i]&&delete Z.hp[i];const ow=Z.ow&&Z.ow[i];setObj(i,'bfallez');if(ow!=null)(Z.ow=Z.ow||{})[i]=ow;const X=(i%Z.w)*T+8,Y=(i/Z.w|0)*T+8,o={x:X,y:Y,z:S.fz};SND.bei(o,'slam');SND.bei(o,'metal');for(let k=0;k<8;k++)part(X,Y-2,k%2?'#8b9198':'#6b5a45',60,.4);return[X,Y]},
 tritt(){if(this.fest||dead||P.bod||S.in||S.wo||P!==S.p||P.inv0>1||SPR.h>.35||faehrt()||reitet()||schwimmt())return;const i=idx(tx(P.x),tx(P.y)),id=O[Z.o[i]]?.id;
  if(id==='bfalle'){const[X,Y]=this.schnapp(i);P.inv0=0;hurt(34,X,Y,'eine Bärenfalle');P.kx=P.ky=0;if(!dead&&!P.bod){this.fest={x:clamp(P.x,X-5,X+5),y:clamp(P.y,Y-5,Y+5),t:3.4,z:S.fz};P.blut=Math.max(P.blut||0,12);say('Dein Bein steckt in der Falle. Du ziehst sie auf …')}}
  else if(id==='mine'&&NET.n&&fremd(i)){const X=(i%Z.w)*T+8,Y=(i/Z.w|0)*T+8;delete Z.hp[i];setObj(i,0);P.inv0=0;knall(X,Y,44,S.fz,170,'eine Landmine')}},
 takt(dt){for(const r of this.RL)r.t+=dt;if(this.RL.length)this.RL=this.RL.filter(r=>r.t<this.RT);if((this.cd-=dt)<=0){this.cd=.05;this.tritt()}
  const f=this.fest;if(f){if(dead||P.bod||S.fz!==f.z||S.in||hyp(P.x-f.x,P.y-f.y)>60)this.fest=null;else{P.x=f.x;P.y=f.y;SPR.h=SPR.v=0;P.mov=0;if((f.t-=dt)<=0){this.fest=null;P.inv0=Math.max(P.inv0,.4);SND.fx('metal');const i=idx(tx(P.x),tx(P.y));/* einen Schritt aus der Falle */for(let a=0;a<8;a++){const X=P.x+Math.cos(a*.785)*12,Y=P.y+Math.sin(a*.785)*12;if(!boxHit(X,Y,4)&&idx(tx(X),tx(Y))!==i){P.x=X;P.y=Y;break}}}}}
  if(this.bl>0)this.bl-=dt;const w=$('blend'),o=clamp(this.bl/1.6,0,1);if(w){if(w.hidden!==(o<=0))w.hidden=o<=0;if(o>0)w.style.opacity=o.toFixed(2)}},
 mal(E3){for(const r of this.RL){if(r.z!==S.fz||hyp(r.x-P.x,r.y-P.y)>90*T)continue;const n=REN.spar?14:24,g=Math.min(1,.25+r.t*.5),aus=clamp((this.RT-r.t)/2.5,0,1),q=(.35+.65*E3.hell);for(let k=0;k<n;k++){const a=k*2.4+r.s,s=Math.sqrt((k+.5)/n)*2.2*g,h=.35+((k*7)%5)*.42*g+Math.sin(REN.t*.5+k)*.12,v=(.62+((k*3)%4)*.06)*q;E3.schild('nebelg',E3.wolkeT(),r.x/T+Math.cos(a+REN.t*.05)*s,S.fz*EH+h,r.y/T+Math.sin(a+REN.t*.05)*s,2.5*g*(.4+.6*aus),[v,v,v*1.03],{op:.78,ro:5})}}}};
{const l0=landen;landen=function(w){if(w.k!=='rauchg'&&w.k!=='blendg')return l0(w);FAL.wirkt(w.k,w.x1,w.y1,w.z);if(NET.n&&!S.in&&!S.wo)NET.an({a:'rg',k:w.k,x:Math.round(w.x1),y:Math.round(w.y1),z:w.z|0,w:NET.id})};
 const r0=NET.rein;NET.rein=function(m,v){if(!m||m.a!=='rg')return r0.call(this,m,v);if(this.rolle==='host'&&!v.da)return;const x=+m.x,y=+m.y;if(S&&P&&!S.in&&!S.wo&&(m.k==='rauchg'||m.k==='blendg')&&x>0&&y>0&&x<S.over.w*T&&y<S.over.h*T){FAL.wirkt(m.k,x,y,clamp(m.z|0,0,9))}};
 const s0=FAL.los=los;los=function(ax,ay,bx,by){return s0(ax,ay,bx,by)&&!(FAL.RL.length&&FAL.zu(ax,ay,bx,by))};
 const f0=falle;falle=function(e){const i=idx(tx(e.x),tx(e.y));if(Z.o[i]===OID.bfalle&&!e.gh&&e.hp>0&&!(e.m.r>9)){FAL.schnapp(i);betaeube(e,4);hurtMob(e,45,0,0);if(e.hp>0)e.blu=Math.max(e.blu||0,8);return}return f0(e)};
 const u0=update;update=function(dt){u0(dt);if(S&&P&&!paused)FAL.takt(dt)};
 const g0=EGO.geist;EGO.geist=function(...a){const r=g0.apply(this,a);if(FAL.RL.length)FAL.mal(this);return r};
 const p0=play;play=function(...a){FAL.RL=[];FAL.fest=null;FAL.bl=0;return p0.apply(this,a)};
 // Zugeschnappte Falle wieder spannen
 const c0=context;context=function(){const c=c0();if(c&&c.o&&c.o.use==='bfalle')c.t='Falle spannen';return c};
 const i0=interact;interact=function(...a){const c=context();if(c&&c.o&&c.o.use==='bfalle'&&c.i!=null){if(hyp((c.i%Z.w)*T+8-P.x,(c.i/Z.w|0)*T+8-P.y)<9)return say('Geh erst einen Schritt zurück');const ow=Z.ow&&Z.ow[c.i];setObj(c.i,'bfalle');if(ow!=null)(Z.ow=Z.ow||{})[c.i]=ow;SND.fx('metal');return}return i0.apply(this,a)}}
// ---------- Modelle ----------
{const grund=o=>{o.r([0,.012,0],[0,.03,0],.085,.08,'#6e655b',16);o.m(-.44,.012,-.022,.44,.03,.022,'#55504a',.004);for(const s of[-1,1]){o.m(s*.4-.05,.018,-.045,s*.4+.05,.05,.045,'#6b5648',.012);o.r([s*.46,.03,0],[s*.52,.03,0],.02,.02,'#7a7168',10)}for(let i=0;i<5;i++)o.r([.52+i*.035,.022,(i%2)*.012],[.55+i*.035,.022,(i%2)*.012],.013,.013,'#5b554e',7)},
 bogen=(o,a,k)=>{/* k 0 offen, 1 geschlossen: Bügel klappt um die Achse */const P9=[];for(let i=0;i<=10;i++){const t=i/10*Math.PI,x=-Math.cos(t)*.3,q=Math.sin(t)*.28;P9.push(k?[x,.035+q*.985,a*(.012+q*.06)]:[x,.035+q*.05,a*q])}for(let i=0;i<10;i++)o.r(P9[i],P9[i+1],.017,.017,'#7d746a',8);for(let i=1;i<10;i++){const p=P9[i];o.r(p,k?[p[0],p[1]-.0,p[2]-a*.055]:[p[0],p[1]+.075,p[2]-a*.02],.014,.002,'#b3aba0',6)}};
 MOEBB.bfalle=o=>{grund(o);bogen(o,1,0);bogen(o,-1,0)};MOEBB.bfallez=o=>{grund(o);bogen(o,1,1);bogen(o,-1,1)};
 const b0=technikBilder;technikBilder=function(...a){const r=b0.apply(this,a);SP.bfalle=SP.bfallez=[SP.mine[0]];return r}}
Object.assign(SACHEN,{
 rauchg:o=>{o._('blech','#5d6a5a').dreh([[0,-.44],[.18,-.44],[.2,-.41],[.2,.2],[.18,.24],[.1,.26],[.1,.3]],34);for(const y of[-.2,.02])o._('blech','#c9cbc4').dreh([[.202,y],[.206,y],[.206,y+.05],[.202,y+.05]],34);for(let i=0;i<5;i++){const a=i/5*TAU+.3;o._('kohle','#15100e').st([Math.cos(a)*.14,.235,Math.sin(a)*.14],[Math.cos(a)*.145,.255,Math.sin(a)*.145],.02,.02,10)}
  o._('metall','#8b9197').dreh([[.1,.28],[.12,.28],[.12,.36],[.08,.39],[0,.39]],24);o._('metall','#a5abb0').rohr([[.05,.375,0],[.16,.38,0],[.24,.28,0],[.245,-.12,0]],.02,10,{fl:1.8});o._('metall','#cfd2d4').rohr(bogenP(t=>[-.16+Math.cos(t*TAU)*.08,.32+Math.sin(t*TAU)*.08,.02],22),.012,8)},
 blendg:o=>{o._('matt','#2f3336').dreh([[0,-.42],[.14,-.42],[.17,-.4],[.17,-.33],[.15,-.31],[.15,.16],[.17,.18],[.17,.25],[.13,.27],[0,.27]],30);for(let r=0;r<4;r++)for(let i=0;i<7;i++){const a=(i+r%2*.5)/7*TAU,y=-.23+r*.1;o._('kohle','#0b0c0d').st([Math.cos(a)*.146,y,Math.sin(a)*.146],[Math.cos(a)*.153,y,Math.sin(a)*.153],.026,.026,12)}
  o._('metall','#8b9197').dreh([[.09,.26],[.1,.26],[.1,.35],[.07,.38],[0,.38]],24);o._('metall','#a5abb0').rohr([[.04,.365,0],[.14,.37,0],[.2,.28,0],[.205,-.1,0]],.02,10,{fl:1.8});o._('metall','#cfd2d4').rohr(bogenP(t=>[-.14+Math.cos(t*TAU)*.075,.32+Math.sin(t*TAU)*.075,.02],22),.012,8)}});
{const b0=gartenBilder;gartenBilder=function(){b0();for(const[k,a,b]of[['rauchg','#5d6a5a','#c9cbc4'],['blendg','#2f3336','#8b9197']]){const c=cv(16,16);R(c,4,5,8,8,a);R(c,5,6,3,3,b);IC[k]=outline(c);ICU[k]=IC[k].toDataURL()}}}
