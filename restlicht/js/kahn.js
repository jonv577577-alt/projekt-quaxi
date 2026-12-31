// Restlicht: Ein Frachtkahn ankert für eine Weile vor der Küste. Wer mit Boot, Floß oder Hubschrauber hinkommt, findet Fracht und Bewaffnete.
// S.kahn={x,y Mitte,q quer 0|1,t Tag der Ankunft,f Felder,w:[[Art,u,v]] lebende Wachen,ab legt gleich ab}. S.kaN = frühester Tag für den nächsten.
// Das Deck sind begehbare Felder über dem Meer. Legt er ab, wird dort wieder Wasser daraus.
'use strict';
NWELT.push('kahn');
const KAHN={L:10,B:3,DAU:.62,t:0,p:0,
 // Was auf Deck steht: u nach vorn, v nach rechts. Steuerhaus und Container sind fest
 fest:(u,v)=>u>=-9&&u<=-7&&v>=-1&&v<=1||u>=-5&&u<=-1&&v<=-2||u>=1&&u<=5&&v>=2||u===7&&v===0,
 da:(u,v)=>Math.abs(v)<=(u>9?1:u>8?2:3),
 ding:[[3,-1,'zkiste'],[-4,2,'mil'],[6,-2,'mil'],[-2,3,'fkiste'],[8,2,'barrel'],[-6,-3,'barrel'],[0,-3,'barrel'],[-6,3,'barrel'],[1,-2,'sandbag'],[-1,1,'sandbag']],
 mann:[['schuetze',-6,0],['pluend',0,0],['schuetze',5,0],['pluend',8,-1]],
 feld(k,u,v){return k.q?[k.x-v,k.y+u]:[k.x+u,k.y+v]},
 lokal(k,x,y){const a=x-k.x,b=y-k.y;return k.q?[b,-a]:[a,b]},
 auf(x,y){const k=S&&S.kahn;if(!k||S.in||S.wo)return false;const[u,v]=this.lokal(k,x,y);return Math.abs(u)<=this.L&&this.da(Math.round(u),Math.round(v))},
 leute(){const l=[[P.x,P.y]];if(NET.n)for(const s of NET.sp.values())if(s.e&&!s.oo)l.push([s.e.x,s.e.y]);return l},
 nah(k,x=0){let d=1e9;for(const[a,b]of this.leute())d=Math.min(d,hyp(k.x*T+8-a,k.y*T+8-b));return d},
 // Freies Meer rundherum, aber die Küste bleibt in Sicht
 platz(){const z=S.over,W=z.w,m=bootMeer(z),px=P.x>>4,py=P.y>>4;let b=null,bk=1e9;for(let n=0;n<1400;n++){const a=Math.random()*TAU,r=48+Math.random()*150,x=Math.round(px+Math.cos(a)*r),y=Math.round(py+Math.sin(a)*r);if(x<18||y<18||x>W-19||y>z.h-19||!m[y*W+x])continue;const q=Math.random()<.5?1:0,k={x,y,q};let ok=1;
    for(let u=-14;u<15&&ok;u+=1)for(let v=-7;v<8;v++){const[X,Y]=this.feld(k,u,v),i=Y*W+X;if(!m[i]||z.g[i]!==G.WATER||z.o[i]||RD.has(i)||S.fl&&S.fl[i]!=null){ok=0;break}}if(!ok)continue;
    let l=1e9;for(let w=0;w<20;w++){const c=Math.cos(w/20*TAU),s=Math.sin(w/20*TAU);for(let d=9;d<46&&d<l;d+=2){const X=Math.round(x+c*d),Y=Math.round(y+s*d);if(X<1||Y<1||X>=W||Y>=z.h)break;if(z.g[Y*W+X]!==G.WATER){l=d;break}}}if(l<13||l>44)continue;
    if(this.nah(k)<44*T||S.boot&&hyp(S.boot.x/T-x,S.boot.y/T-y)<16||S.raft&&hyp(S.raft.x-x,S.raft.y-y)<16)continue;const w=r+l*.6;if(w<bk){bk=w;b=k}}return b},
 baue(k0){const k=k0||this.platz();if(!k)return false;const z=S.over;return onZ(z,()=>{const f=[];for(let u=-this.L;u<=this.L;u++)for(let v=-this.B;v<=this.B;v++)if(this.da(u,v)){const i=idx(...this.feld(k,u,v));f.push(i);delete z.hp[i];delete z.box[i];delete z.bt[i];setGround(i,G.WOOD);setObj(i,this.fest(u,v)?'sperr':0)}
   S.kahn={x:k.x,y:k.y,q:k.q,t:+S.t.toFixed(3),f,w:this.mann.map(m=>[...m])};
   for(const[u,v,id]of this.ding){const i=idx(...this.feld(k,u,v));if(id==='zkiste'){if(S.zk){setObj(i,'fkiste');continue}S.zk={i,d:dayNo(),s:0,r:ZKI.DAU,w:9,t:+S.t.toFixed(3)}}setObj(i,id)}
   FLOW.t=0;REN.map=null;this.melde();return true})},
 wo(k){const a=Math.atan2(k.y*T-P.y,k.x*T-P.x),n=['Osten','Südosten','Süden','Südwesten','Westen','Nordwesten','Norden','Nordosten'][Math.round(a/TAU*8+8)%8];return Math.round(hyp(k.x*T-P.x,k.y*T-P.y)/T/10)*10+' m im '+n},
 weg(){const k=S.kahn,z=S.over;if(!k)return;const g=new Set(k.f);onZ(z,()=>{for(const i of k.f){delete z.hp[i];delete z.box[i];delete z.bt[i];if(z.o[i])setObj(i,0);setGround(i,G.WATER)}z.gone=z.gone.filter(e=>!g.has(e[0]));FLOW.t=0;REN.map=null});if(S.zk&&g.has(S.zk.i))S.zk=null;if(S.air&&g.has(S.air.i))S.air=null;for(const e of E)if(e.kh)e.gone=1;S.kahn=null;S.kaN=+(S.t+1.1+Math.random()*.7).toFixed(3);this.melde();SAVE.now(S)},
 // Die Wachen rechnet, wer als Erster in der Nähe ist. Bei allen anderen laufen sie als Geister mit
 meins(k){if(!k.w||!k.w.length||hyp(k.x*T-P.x,k.y*T-P.y)>360||E.some(e=>e.hp>0&&(e.kh||e.gh&&!e.sp&&this.auf(e.x>>4,e.y>>4))))return false;if(NET.n)for(const s of NET.sp.values())if(!s.oo&&s.id<NET.id&&hyp(k.x*T-s.v.x,k.y*T-s.v.y)<420)return false;return true},
 melde(){if(NET.n&&NET.rolle==='host')NET.an({a:'ka',k:S.kahn?{...S.kahn,f:0}:0})},
 tot(u,v){const k=S.kahn;if(!k||!k.w)return;k.w=k.w.filter(w=>w[1]!==u||w[2]!==v)},
 // Liegt ein Rucksack von jemandem an Deck, wartet der Kahn noch bis zu einem Tag
 fremd(k){const l=[S.heli];if(NET.n)for(const s of NET.sp.values())l.push(s.heli);/* Ein Hubschrauber an Deck hält ihn fest */if(l.some(h=>h&&this.auf(h.x>>4,h.y>>4)))return true;return S.t<k.t+1.6&&k.f.some(i=>{const o=O[S.over.o[i]];return o&&o.box==='grave'})},
 takt(dt){if(!S||!P||S.in||S.wo||S.tp||P!==S.p)return;const k=S.kahn;
   if(k&&(this.p-=dt)<=0){this.p=.8;/* Kamen zwei gleichzeitig an, behält der mit der kleineren Nummer seine Wachen */if(NET.n&&E.some(e=>e.kh)&&E.some(e=>e.gh&&e.gh<NET.id&&e.hp>0&&!e.sp&&e.m.mensch&&this.auf(e.x>>4,e.y>>4)))for(const e of E)if(e.kh)e.gone=1;if(this.meins(k))for(const w of k.w){const[x,y]=this.feld(k,w[1],w[2]),e=spawn(w[0],x*T+8,y*T+8);e.kh=w;e.wache=1;e.lo=1}
     if(S.gast)return;const d=this.nah(k);if(S.t>k.t+this.DAU&&!this.fremd(k)){if(!k.ab){k.ab=1;SND.fx('horn');UI.toast('Der Frachtkahn macht sich zum Ablegen bereit');k.abZ=S.play+70}else if(d>30*T&&S.play>k.abZ){this.weg();UI.toast('Der Frachtkahn ist abgefahren')}}}
   if(S.gast||(this.t-=dt)>0)return;this.t=6;if(S.kahn||dead||S.fz)return;const f=frac();if(S.kaN==null)S.kaN=2.45;if(S.t<S.kaN||f<.27||f>.66||!EVG.frei())return;
   if(this.baue()){EVG.war();SND.fx('horn');UI.big('Ein Frachtkahn liegt vor der Küste','Etwa '+this.wo(S.kahn)+'. Fracht an Bord, aber bewacht. Du findest ihn auf der Karte');SAVE.now(S)}else S.kaN=+(S.t+.3).toFixed(3)},
 // ---------- Bild ----------
 mal(e){const k=S.kahn;if(!k||S.in||S.wo||Z.lvl)return;const d=hyp(k.x*T-P.x,k.y*T-P.y)/T;if(d>200)return;const t=M3.kahnx||(M3.kahnx=moebelM('kahnx'));t.forEach((q,n)=>e.rein(e.topf('kahn'+n,q.g,q.s,{max:2}),e.dreh(k.q?-Math.PI/2:0,k.x+.5,0,k.y+.5)))}};
{const n0=NET.rein;NET.rein=function(m,v){if(!m||m.a!=='ka'&&m.a!=='kt')return n0.call(this,m,v);if(!S||!S.over)return;
  if(m.a==='kt'){if(this.rolle==='host'){if(!v||!v.da)return;NET.an({a:'kt',u:m.u|0,v:m.v|0})}KAHN.tot(m.u|0,m.v|0);return}
  if(this.rolle!=='gast')return;const k=m.k;if(!k){if(S.kahn)UI.toast('Der Frachtkahn ist abgefahren');S.kahn=null;for(const e of E)if(e.kh)e.gone=1;return}const W=S.over.w;if(!(k.x>12&&k.y>12&&k.x<W-12&&k.y<S.over.h-12))return;S.kahn={x:k.x|0,y:k.y|0,q:k.q?1:0,t:+k.t||S.t,f:[],w:(Array.isArray(k.w)?k.w:[]).slice(0,6).filter(w=>MOB[w[0]]&&MOB[w[0]].mensch).map(w=>[w[0],w[1]|0,w[2]|0])};SND.fx('horn');UI.big('Ein Frachtkahn liegt vor der Küste','Etwa '+KAHN.wo(S.kahn)+'. Du findest ihn auf der Karte')};
 const u0=update;update=function(dt){u0(dt);if(!dead)KAHN.takt(dt)};
 const f0=festTot;festTot=function(e){f0(e);const k=S.kahn;if(!e.kh||!k)return;{const[,u,v]=e.kh;KAHN.tot(u,v);if(NET.n){const m={a:'kt',u,v};NET.rolle==='host'?NET.an(m):NET.zu(1,m)}}if(!k.w.length)say('Der Kahn gehört jetzt dir. Nimm, was du tragen kannst')};
 // Neben dem Rumpf ist das Meer tief, dort steht niemand hüfthoch im Wasser
 const t0=wasserTiefe;wasserTiefe=function(px,py){const t=t0(px,py),k=S.kahn;return t>0&&k&&!S.in&&!S.wo&&Math.abs((px>>4)-k.x)<14&&Math.abs((py>>4)-k.y)<14?1.3:t};
 const l0=EGO.floss;EGO.floss=function(...q){l0.apply(this,q);KAHN.mal(this)};
 const s0=EGO.stegBild;EGO.stegBild=function(z,i,x,y,d){if(KAHN.auf(x,y))return;return s0.call(this,z,i,x,y,d)};
 const g0=ghost;ghost=function(...a){const r=g0.apply(this,a);if(r&&r.ok&&KAHN.auf(r.x,r.y)){r.ok=false;r.why='Auf dem Frachtkahn kannst du nichts bauen, er fährt bald wieder ab'}return r};
 const z0=REN.goals;REN.goals=function(){const l=z0.call(this),k=S.kahn;if(k&&!S.in&&!S.wo)l.push({x:k.x*T+8,y:k.y*T+8,c:'#7fc4dd',n:'Frachtkahn'});return l}}
// Rumpf 21 x 7 m, Deck knapp über dem Wasser, vorn geschrägt. Achterdeck mit Steuerhaus, dahinter zwei Container und ein Ladebaum
MOEBB.kahnx=o=>{const RU='#3a2f2b',RT='#7a3a2a',GR='#6d7579',DU='#25282b',WE='#c9c6b8',GE='#c79b2f';
 const N=(x,z,f)=>vnoise(x*f+31,z*f+17,4);
 // Deckbohlen aus der Ferne; in der Nähe liegen die gewöhnlichen Dielen knapp darüber
 for(let u=-10;u<11;u++)for(let v=-3;v<4;v++){if(!KAHN.da(u,v))continue;const n=N(u,v,.7),r=clamp((N(u+9,v,1.7)-.52)*3,0,.6),X=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),B0=X('#96795a'),B1=X('#7a6248'),c=B0.map((q,i)=>lerp(q*(.86+n*.28),B1[i],r));o.m(u-.497,-.12,v-.497,u+.497,.035,v+.497,'#'+c.map(q=>Math.round(clamp(q,0,255)).toString(16).padStart(2,'0')).join(''),.012,1)}
 // Bordwand mit Scheuerleiste, unten rot
 const rand=[];for(let u=-10;u<9;u++)rand.push([u-.5,u+.5,3.5]);
 for(const s of[-1,1]){for(const[a,b,w]of rand){o.m(a,-1.1,s*w-.06,b,-.28,s*w+.06,RT,.01,1);o.m(a,-.3,s*w-.07,b,.02,s*w+.07,(a*3|0)%4?RU:'#443630',.01,1)}
  o.r([-10.5,.0,s*3.6],[8.5,.0,s*3.6],.07,.07,DU,8);o.m(-10.5,.05,s*3.44-.05,8.5,.2,s*3.44+.05,GR,.015);
  // Bug in zwei Stufen
  for(const[a,b,w]of[[8.5,9.5,2.5],[9.5,10.5,1.5]]){o.m(a-.06,-1.1,s*w-.06,b,-.28,s*w+.06,RT,.01,1);o.m(a-.06,-.3,s*w-.07,b,.2,s*w+.07,RU,.01,1);o.m(a-.07,-1.1,Math.min(s*w,s*(w+1)),a+.05,.2,Math.max(s*w,s*(w+1)),RU,.01,1)}}
 o.m(10.44,-1.1,-1.55,10.56,.2,1.55,RU,.02,1);o.m(-10.56,-1.1,-3.5,-10.44,.2,3.5,RU,.02,1);
 // Reifen als Fender, Poller, Ankerwinde und Kette
 for(const s of[-1,1])for(const u of[-8.6,-5.2,-1.4,2.4,6.2]){for(let i=0;i<12;i++){const a=i/12*TAU,b=(i+1)/12*TAU;o.r([u+Math.cos(a)*.27,-.16+Math.sin(a)*.27,s*3.7],[u+Math.cos(b)*.27,-.16+Math.sin(b)*.27,s*3.7],.085,.085,'#17191b',7)}o.r([u,.14,s*3.5],[u,.1,s*3.66],.014,.014,'#a58d5f',5)}
 for(const[u,v]of[[-9.9,-3],[-9.9,3],[8.2,-3],[8.2,3]]){for(const w of[-.17,.17]){o.r([u+w,.07,v],[u+w,.42,v],.075,.075,DU,10);o.r([u+w,.42,v],[u+w,.47,v],.1,.1,GR,10)}o.r([u-.17,.2,v],[u+.17,.2,v],.12,.12,'#b39a68',9)}
 o.m(9.1,.07,-.5,9.9,.16,.5,GR,.02);o.r([9.5,.42,-.42],[9.5,.42,.42],.2,.2,RT,14);for(const s of[-1,1])o.r([9.5,.42,s*.36],[9.5,.42,s*.42],.3,.3,DU,14);for(let i=0;i<9;i++)o.r([9.7+i*.1,.42-i*.03,(i%2)*.04-.02],[9.78+i*.1,.4-i*.03,(i%2)*-.04+.02],.03,.03,'#5e4a3c',6);
 // Steuerhaus 3 x 3 m: Unterbau, Fensterband, Dach mit Überstand, Tür, Mast mit Laterne und Radar
 o.m(-9.45,.07,-1.42,-6.55,1.25,1.42,WE,.04);o.m(-9.47,.07,-1.44,-6.53,.32,1.44,RT,.02);for(const x of[-9.42,-6.58])for(const z of[-1.39,1.39])o.m(x-.06,1.2,z-.06,x+.06,2.3,z+.06,WE,.01);
 for(const z of[-1.36,1.36]){o.m(-9.4,1.25,z-.015,-6.6,2.2,z+.015,'#1d2b33',.004,1);for(const x of[-8.7,-8,-7.3])o.m(x-.035,1.22,z-.04,x+.035,2.25,z+.04,WE,.008)}for(const x of[-9.38,-6.62]){o.m(x-.015,1.25,-1.36,x+.015,2.2,1.36,'#21323b',.004,1);for(const z of[-.46,.46])o.m(x-.04,1.22,z-.035,x+.04,2.25,z+.035,WE,.008)}
 o.m(-9.75,2.22,-1.7,-6.25,2.36,1.7,'#8d3b2b',.03);o.m(-9.6,2.36,-1.55,-6.4,2.42,1.55,'#a9a698',.02);o.m(-8.35,.1,1.41,-7.6,2.1,1.46,'#7d6a4a',.02);o.r([-7.72,1.05,1.46],[-7.72,1.05,1.52],.03,.03,GE,8);
 o.r([-8.6,2.4,0],[-8.6,4.4,0],.06,.035,GR,9);o.r([-8.6,3.7,-.7],[-8.6,3.7,.7],.025,.025,GR,7);o.m(-8.66,3.2,-.55,-8.54,3.33,.55,WE,.03);o.r([-8.6,4.4,0],[-8.6,4.58,0],.07,.07,'#e9e2c0',10);o.r([-9.2,2.4,.9],[-9.2,3.3,.9],.14,.14,DU,12);o.r([-9.2,3.24,.9],[-9.38,3.42,.9],.13,.12,DU,12);
 for(const s of[-1,1])for(let i=0;i<14;i++){const a=i/14*TAU,b=(i+1)/14*TAU;o.r([-9+Math.cos(a)*.25,.85+Math.sin(a)*.25,s*1.48],[-9+Math.cos(b)*.25,.85+Math.sin(b)*.25,s*1.48],.055,.055,(i>>1)%2?'#d8d4c6':'#b8452f',7)}
 // Container mit Rippen, Eckpfosten, Türen und Stangen
 const con=(x0,x1,z0,z1,h,A,B)=>{o.m(x0+.05,.12,z0+.05,x1-.05,h-.04,z1-.05,A,.01,1);for(const x of[x0+.07,x1-.07])for(const z of[z0+.07,z1-.07])o.m(x-.07,.07,z-.07,x+.07,h,z+.07,B,.012);for(const y of[.07,h-.13])for(const z of[z0+.05,z1-.05])o.m(x0,y,z-.05,x1,y+.13,z+.05,B,.012);for(const y of[.07,h-.13])for(const x of[x0+.05,x1-.05])o.m(x-.05,y,z0,x+.05,y+.13,z1,B,.012);
  const n=Math.round((x1-x0)/.28);for(let i=1;i<n;i++){const x=x0+.12+i*(x1-x0-.24)/n;for(const z of[z0+.03,z1-.03])o.m(x-.055,.2,z-.022,x+.055,h-.13,z+.022,N(x,z,3)>.62?'#7a4a34':A,.008,1)}
  o.m(x1-.06,.2,z0+.12,x1-.005,h-.14,(z0+z1)/2-.01,A,.01);o.m(x1-.06,.2,(z0+z1)/2+.01,x1-.005,h-.14,z1-.12,A,.01);for(const q of[.24,.4,.6,.76]){const z=lerp(z0,z1,q);o.r([x1+.015,.18,z],[x1+.015,h-.14,z],.018,.018,'#b4b8b6',6);o.m(x1,1.0,z-.05,x1+.05,1.05,z+.12,'#b4b8b6',.006)}
  for(let i=0;i<Math.round((x1-x0)/.5);i++)o.m(x0+.1+i*.5,h-.05,z0+.1,x0+.5+i*.5,h-.02,z1-.1,A,.008,1)};
 con(-5.45,-.55,-3.4,-1.55,2.3,'#4a6470','#3b505a');con(.55,5.45,1.55,3.4,2.3,'#8b4a33','#6f3826');
 // Ladebaum
 o.m(6.6,.07,-.4,7.4,.5,.4,GR,.03);o.r([7,.4,0],[7,4.6,0],.13,.09,GE,12);o.r([7,1.1,0],[2.6,4.3,.4],.07,.05,GE,9);o.r([7,4.55,0],[2.6,4.3,.4],.014,.014,DU,5);o.r([7,4.55,0],[8.4,.2,2.9],.012,.012,DU,5);o.r([7,4.55,0],[8.4,.2,-2.9],.012,.012,DU,5);o.r([2.6,4.25,.4],[2.6,2.6,.4],.014,.014,DU,5);o.r([2.6,2.62,.4],[2.6,2.42,.4],.06,.05,RT,8);o.r([6.62,.75,0],[6.62,.75,.34],.14,.14,DU,12);
 // Kleinzeug: Taurollen, Lukendeckel, Kisten unter Plane
 for(const[u,v]of[[-9.7,-2],[7.4,2.6],[-5.7,1.2]])for(let k=0;k<3;k++)for(let i=0;i<14;i++){const a=i/14*TAU,b=(i+1)/14*TAU,r=.3-k*.045;o.r([u+Math.cos(a)*r,.11+k*.05,v+Math.sin(a)*r],[u+Math.cos(b)*r,.11+k*.05,v+Math.sin(b)*r],.03,.03,'#b39a68',5)}
 for(const[u,v]of[[-2.6,.1],[3,.9]]){o.m(u-.42,.06,v-.42,u+.42,.11,v+.42,GR,.02);o.r([u-.16,.13,v],[u+.16,.13,v],.02,.02,GE,6)}};
