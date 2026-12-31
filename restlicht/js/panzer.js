// Restlicht: Spähpanzer am Militärlager (ab Tag 4). S.pz={hp,x,y,t letzter Kontakt,tot Zeitpunkt der Zerstörung}
// Kugeln prallen fast ab. Granaten, Minen und Explosionen treffen voll. Beute: Granatwerfer
'use strict';
const PZR=24,PZN=3;
const pzPoi=()=>S.over.poi.find(p=>p.k==='camp');
const pzWer='der Spähpanzer';
let pzT=0,pzM=0,pzL=0;
// Bäume und Zäune walzt er um
const pzHolz=o=>o&&o.so&&o.tl==='axe'&&!o.st&&o.dr;
function pzWalz(e){const X=tx(e.x),Y=tx(e.y);for(let y=Y-1;y<=Y+1;y++)for(let x=X-1;x<=X+1;x++){const o=objAt(x,y);if(!pzHolz(o)||hyp(x*T+8-e.x,y*T+8-e.y)>21)continue;const i=idx(x,y);fell(i,o,e.x);delete Z.hp[i];Z.gone.push([i,o.id,+(S.t+(o.re||2)*NWK).toFixed(2)]);setObj(i,0);if(hyp(x*T-P.x,y*T-P.y)<260)SND.fx('fall')}}
// Alle Felder rund ums Lager, auf die der Panzer passt
function pzFeld(p){const W=Z.w,s=new Set(),so=new Uint8Array(W*Z.h),x0=Math.max(2,p.x-PZR),x1=Math.min(W-3,p.x+PZR),y0=Math.max(2,p.y-PZR),y1=Math.min(Z.h-3,p.y+PZR);
  for(let y=y0-1;y<=y1+1;y++)for(let x=x0-1;x<=x1+1;x++){const i=y*W+x,o=O[Z.o[i]];so[i]=Z.g[i]===G.WATER||Z.g[i]===G.VOID||Z.g[i]===G.LAVA||o&&o.so&&!pzHolz(o)?1:0}
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(hyp(x-p.x,y-p.y)<=PZR&&!so[i]&&!so[i-1]&&!so[i+1]&&!so[i-W]&&!so[i+W])s.add(i)}
  // nur das größte zusammenhängende Stück
  let gr=new Set();while(s.size>gr.size){const a=s.values().next().value,q=[a];s.delete(a);for(let n=0;n<q.length;n++)for(const d of[1,-1,W,-W])if(s.delete(q[n]+d))q.push(q[n]+d);if(q.length>gr.size)gr=new Set(q)}return gr}
function pzNah(F,x,y,m=8){let b=-1,bd=m*m;const W=Z.w,X=tx(x),Y=tx(y);for(const i of F){const d=(i%W-X)**2+((i/W|0)-Y)**2;if(d<bd){bd=d;b=i}}return b}
function pzWeg(e,gut){const W=Z.w,a=pzNah(e.F,e.x,e.y);if(a<0)return[];const von=new Map([[a,-1]]),B=[[a]];let z=-1,best=-1e9;for(let n=0;n<B.length;n++)for(const i of B[n]||[]){const g=gut(i%W*T+8,(i/W|0)*T+8);if(g>best){best=g;z=i}for(const d of[1,-1,W,-W]){const j=i+d;if(!e.F.has(j)||von.has(j))continue;von.set(j,i);let k=1;for(const c of[0,1,-1,W,-W])if(pzHolz(O[Z.o[j+c]]))k+=4;(B[n+k]=B[n+k]||[]).push(j)}}
  const l=[];for(let i=z;i>=0&&i!==a;i=von.get(i))l.push(i);return l.reverse()}
function pzRein(){const p=pzPoi(),s=S.pz=S.pz||{hp:0};if(s.t!=null&&S.t-s.t>1)s.hp=0;const F=pzFeld(p);let i=s.x&&s.hp?pzNah(F,s.x,s.y):-1;if(i<0){// möglichst weit weg vom Spieler auftauchen
    let b=-1;for(const j of F){const d=hyp(j%Z.w*T+8-P.x,(j/Z.w|0)*T+8-P.y)+hash(j,3,S.seed%97)*90;if(d>b){b=d;i=j}}}
  if(i<0)return;const e=spawn('spzr',i%Z.w*T+8,(i/Z.w|0)*T+8);e.F=F;e.pw=[];e.ta=e.ha=Math.random()*TAU;e.nx=2;e.fT=0;if(s.hp>0)e.hp=Math.min(e.max,s.hp);e.hp0=e.hp;return e}
function panzerTakt(dt){if(S.wo||S.in||sail())return;const p=pzPoi();if(!p)return;let e=E.find(q=>q.k==='spzr');const s=S.pz;
  if((pzT-=dt)<=0){pzT=.7;const d=hyp(p.x*T-P.x,p.y*T-P.y);if(!e&&!(s&&s.fr>S.t)&&d<560&&d>150&&!dead&&dayNo()>=4&&!(s&&s.tot!=null&&S.t-s.tot<PZN)){if(s&&s.tot!=null)S.pz=null;onZ(S.over,()=>{e=pzRein()})}
    if(e){S.pz=S.pz||{};S.pz.hp=Math.round(e.hp);S.pz.x=e.x|0;S.pz.y=e.y|0;S.pz.t=+S.t.toFixed(3);if(d>760){e.gone=1;return}
      if(!S.pzS&&!S.fz&&hyp(e.x-P.x,e.y-P.y)<330){S.pzS=1;UI.big('Spähpanzer','Er schießt auf jeden, der eine Schusswaffe oder Sprengstoff trägt. Kugeln prallen fast ab')}}}
  if(e&&e.hp>0&&!S.fz&&!faehrt()&&(pzM-=dt)<=0){pzM=.09;const v=clamp(1-hyp(e.x-P.x,e.y-P.y)/330,0,1);if(v>0)SND.motor(30+(e.v||0)*.35,.035*v)}
  // Wrack raucht noch eine Weile
  if(s&&s.w!=null&&S.t-s.tot<.2&&Math.random()<dt*9){const x=s.w%S.over.w*T+8,y=(s.w/S.over.w|0)*T;if(hyp(x-P.x,y-P.y)<260)FX.push({x:x+Math.random()*12-6,y:y-6,vx:Math.random()*8-2,vy:-26,c:['#2c2a30','#55525a','#ff9a42'][Math.random()*3|0],l:1.3,z:3,sm:1})}}
// Er schießt nur auf Leute, die ihm gefährlich werden können: Schusswaffe oder Sprengstoff dabei. Wer eben erst seinen Rucksack geholt hat, bekommt Zeit zu verschwinden. Angriffe beenden die Ruhe
const PZSP=['spreng','c4','rakete','sprengm'],pzReizt=e=>e.hp<(e.hp0??(e.hp0=e.hp))||!(S.play<(P.gna||0))&&P.inv.some(q=>q&&I[q.i]&&(I[q.i].k==='gun'&&q.i!=='bogen'||I[q.i].k==='wurf'||PZSP.includes(q.i)));
// Was andere Überlebende anrichten, wird dem Spieler nicht angelastet
{const h0=hurtMob;hurtMob=function(e,...r){const v=e.hp;h0.call(this,e,...r);if(e.k==='spzr'&&typeof MS!=='undefined'&&MS.bot)e.hp0=(e.hp0??v)-(v-e.hp)}}
function pzAI(e,dt,dx,dy,d){e.fl=Math.max(0,e.fl-dt);e.kx=e.ky=0;const p=pzPoi(),kr=e.hp<e.max*.4,weit=hyp(P.x-p.x*T,P.y-p.y*T)>(PZR+7)*T;
  if(!e.F){e.F=pzFeld(p);e.pw=[]}if((e.fT+=dt)>9){e.fT=0;e.F=pzFeld(p)}
  const see=!dead&&!weit&&d<(P.du?120:195)&&(e.on||pzReizt(e))&&los(e.x,e.y-6,P.x,P.y-4);if(see){if(!e.on){e.on=1;e.nx=2.6;if(S.play>(e.wa||0)){e.wa=S.play+25;UI.toast('Der Panzer hat dich gesehen. Lauf hinter etwas Festes!')}e.pw=[];SND.fx('chain');num(e.x,e.y-34,'!','#ff6a4a')}e.seh=S.play;e.lx=P.x;e.ly=P.y}
  else if(e.st==='chase'&&!e.on&&!dead&&!weit&&pzReizt(e)){e.on=1;e.seh=S.play;e.lx=P.x;e.ly=P.y;e.nx=1.6;e.pw=[]}
  if(e.on&&(dead||weit||S.play-e.seh>14)){e.on=0;e.hp0=e.hp;e.st='idle';e.pw=[]}
  // Turm dreht sich mit
  {const z=e.on?Math.atan2(e.ly-e.y,e.lx-e.x):e.ha+Math.sin(S.play*.7)*.9,q=((z-e.ta+Math.PI*5)%TAU)-Math.PI;if(!(e.salv>0)&&!(e.lad>0))e.ta+=clamp(q,-dt*(e.on?2.6:1.1),dt*(e.on?2.6:1.1));e.ziel=Math.abs(q)<.25}
  if(night>.25&&(pzL-=dt)<=0){pzL=.1;for(const[r,w]of[[34,26],[72,40],[118,54]])LTS.push({x:e.x+Math.cos(e.ta)*r,y:e.y+Math.sin(e.ta)*r*.9-4,r:w,l:.13,c:e.on?'#ffb0a0':'#fff0c0'})}
  if(kr&&Math.random()<dt*12)FX.push({x:e.x+Math.random()*10-5,y:e.y-16,vx:Math.random()*8-2,vy:-24,c:['#2c2a30','#55525a','#77737a'][Math.random()*3|0],l:1,z:3,sm:1});
  if(d<21&&!S.fz&&!dead&&P.roll<=0){if((e.v||0)>24&&!(e.ut>S.play)){e.ut=S.play+1;hurt(e.dmg*.8,e.x,e.y,pzWer)}else{const l=d||1;move(P,dx/l*70*dt,dy/l*70*dt,4)}}
  for(const o of E)if(o!==e&&o.hp>0&&!o.m.big&&(e.v||0)>20&&o.z===e.z&&hyp(o.x-e.x,o.y-e.y)<16+o.m.r&&!(o.ut>S.play)){o.ut=S.play+.6;hurtMob(o,60,Math.cos(e.ha)*90,Math.sin(e.ha)*90)}
  let steh=0;
  // Maschinengewehr: Salve
  if(e.salv>0){steh=1;e.st2-=dt;if(e.st2<=0){e.st2=.11;e.salv--;const a=e.ta+(Math.random()-.5)*(e.sn<4?.42:.2),x=e.x+Math.cos(e.ta)*24,y=e.y-12+Math.sin(e.ta)*20;SH.push({z:0,b:1,wer:pzWer,x,y,vx:Math.cos(a)*210,vy:Math.sin(a)*210,d:Math.round(e.dmg*.26),l:1.15});LTS.push({x,y,r:70,l:.06,c:'#ffd98a'});SND.fx('tur')}}
  // Kanone: der Einschlag wird am Boden angezeigt
  if(e.lad>0){steh=1;e.lad-=dt;if(e.lad<=0){const x=e.x+Math.cos(e.ta)*26,y=e.y-12+Math.sin(e.ta)*22;SND.fx('slam');SND.fx('shot');shake=Math.max(shake,5);LTS.push({x,y,r:130,l:.12,c:'#ffd98a'});for(let k=0;k<14;k++)part(x,y,['#ffe08a','#c9c4bb','#77737a'][k%3],60,.6)}}
  if(e.on&&!e.salv&&!(e.lad>0)&&e.ziel&&(e.nx-=dt*(kr?1.35:1))<=0&&(see||S.play-e.seh<2.5)){e.sn=(e.sn||0)+1;
    if(e.sn%3===0||S.fz){const x=e.lx+(P.mov&&see?Math.cos(P.ang||0)*14:0),y=e.ly+(P.mov&&see?Math.sin(P.ang||0)*14:0);e.lad=.75;e.nx=1.9;TEL.push({e,k:'circ',x,y,r:42,l:1.15,max:1.15,f(){if(e.hp<=0||e.gone)return;pzEinschlag(e,x,y)}})}
    else if(see){e.nx=2.1;const a=e.ta;TEL.push({e,k:'line',x:e.x+Math.cos(a)*22,y:e.y-6+Math.sin(a)*20,a,len:200,w:16,l:.6,max:.6,f(){if(e.hp>0&&!e.gone){e.salv=kr?9:7;e.st2=0}}});e.lad=.61;e.mg=1}
    else e.nx=.4}
  // Fahren
  if(!e.pw.length&&(e.pt=(e.pt||0)-dt)<=0){e.pt=e.on?1.2:2.5;if(e.on){const lx=e.lx,ly=e.ly;e.pw=pzWeg(e,(x,y)=>{const q=hyp(x-lx,y-ly);return-Math.abs(q-105)-hyp(x-e.x,y-e.y)*.35-(q<60?200:0)-Math.random()*30}).slice(0,9)}
    else{const a=Math.atan2(e.y-p.y*T,e.x-p.x*T)+.9+Math.random()*.5,zx=p.x*T+Math.cos(a)*14*T,zy=p.y*T+Math.sin(a)*13*T;e.pw=pzWeg(e,(x,y)=>-hyp(x-zx,y-zy))}}
  let v=0;if(e.pw.length&&!steh){const i=e.pw[0],a=i%Z.w*T+8-e.x,b=(i/Z.w|0)*T+8-e.y,l=hyp(a,b);if(l<7)e.pw.shift();else{pzWalz(e);const q=((Math.atan2(b,a)-e.ha+Math.PI*5)%TAU)-Math.PI;e.ha+=clamp(q,-dt*3,dt*3);v=e.m.sp*(e.on?1.25:.8)*clamp(Math.cos(q)*1.3,.12,1);const x0=e.x,y0=e.y;move(e,a/l*v*dt,b/l*v*dt,7);if(hyp(e.x-x0,e.y-y0)<v*dt*.3){if((e.fest=(e.fest||0)+dt)>.6){e.fest=0;e.pw=[];e.F=pzFeld(p);const n=pzNah(e.F,e.x,e.y,20);if(n>=0&&boxHit(e.x,e.y,7)){e.x=n%Z.w*T+8;e.y=(n/Z.w|0)*T+8}}}else e.fest=0;if(Math.random()<dt*v*.2)part(e.x-Math.cos(e.ha)*17,e.y-Math.sin(e.ha)*14,'#a89a7c',16,.7)}}
  e.v=(e.v||0)+(v-(e.v||0))*Math.min(1,dt*5);e.mv=0;e.dir=Math.abs(Math.cos(e.ha))>.6?(Math.cos(e.ha)>0?2:3):Math.sin(e.ha)>0?0:1;falle(e)}
function pzEinschlag(e,x,y){SND.fx('thunder');SND.fx('slam');shake=Math.max(shake,11);for(let k=0;k<36;k++)part(x+Math.random()*24-12,y+Math.random()*16-8,['#ffe08a','#ff7a2e','#6b665c','#4a4038'][k%4],110,.8);LTS.push({x,y,r:150,l:.25,c:'#ffb060'});if(!S.in)smash(x,y,30,70);if(!S.fz&&hyp(P.x-x,(P.y-y)*1.15)<44)hurt(e.dmg*1.15,x,y,pzWer);for(const q of[...E])if(q!==e&&q.hp>0&&!q.z&&hyp(q.x-x,q.y-y)<40)hurtMob(q,60,(q.x-x)*3,(q.y-y)*3)}
// Panzerung: Explosionen treffen doppelt, Kugeln knapp zur Hälfte, Klingen kaum
function pzSchaden(e,d,kx,ky){if(EXPL||d>=100){burst(e.x,e.y-10,['#ffe08a','#8f979f','#5d6b45'],14,90);return d*2}burst(e.x,e.y-12,['#fff0b8','#d5dce2'],3,60);if(!kx&&!ky)return d*.4;const nah=!P.shot&&hyp(P.x-e.x,P.y-e.y)<46;if(nah||Math.random()<.3)SND.fx('metal');return d*(nah?.2:.45)}
function pzTot(e){if(e.k!=='spzr')return;const n=S.st.panz=(S.st.panz||0)+1,x=e.x,y=e.y;for(const t of TEL)if(t.e===e){t.done=1;t.l=-1}SND.fx('thunder');SND.fx('slam');SND.fx('quest');shake=14;for(let k=0;k<70;k++)part(x+Math.random()*34-17,y+Math.random()*22-14,['#ffe08a','#ff7a2e','#6b665c','#5d6b45','#2c2a30'][k%5],140,1.1);LTS.push({x,y,r:230,l:.5,c:'#ffb060'});FEU.push({x,y:y+4,r:24,l:5,t:.5,z:0});
  onZ(S.over,()=>{const W=Z.w,X=tx(x),Y=tx(y);let w=-1,bd=1e9;for(let b=-4;b<5;b++)for(let a=-4;a<5;a++){const i=(Y+b)*W+X+a,q=a*a+b*b;if(q<bd&&inZ(X+a,Y+b)&&!Z.o[i]&&!nass(i)&&Z.g[i]!==G.VOID&&hyp((X+a)*T+8-P.x,(Y+b)*T+8-P.y)>13){bd=q;w=i}}
    const alt=S.pz&&S.pz.w0;S.pz={hp:0,tot:+S.t.toFixed(3)};if(alt!=null&&Z.o[alt]===OID.pzwrack){delete Z.box[alt];setObj(alt,0)}if(w<0)return;delete Z.box[w];delete Z.bt[w];setObj(w,'pzwrack');S.pz.w=S.pz.w0=w;const l=rollLoot('panzer',RNG(Math.random()*1e9|0));if(n===1||Math.random()<.3)l.unshift({i:'werfer',q:1});Z.box[w]=l;Z.live=buildLights()});
  UI.big('Panzer zerstört',n===1?'Im Wrack liegt ein Granatwerfer':'Durchsuche das Wrack');xp(80);SAVE.now(S)}
// ---------- Granatwerfer ----------
function rohr(w,e){let dx=e.x-P.x,dy=e.y-P.y,d=hyp(dx,dy)||1;dx/=d;dy/=d;const q=clamp(d,62,w.rg+20);face(dx,dy);P.ang=Math.atan2(dy,dx);take(w.am,1);P.cd=w.cd;P.sw=.16;P.shot=1;SND.fx('slam');SND.fx('bow');shake=Math.max(shake,4);LTS.push({x:P.x+dx*14,y:P.y-6+dy*14,r:80,l:.08,c:'#ffd98a'});for(let k=0;k<8;k++)part(P.x+dx*14,P.y-8+dy*14,['#c9c4bb','#77737a'][k%2],30,.5);WU.push({k:'rohr',x0:P.x+dx*10,y0:P.y-10,x1:P.x+dx*q,y1:P.y+dy*q,t:0,T:.16+q/560,z:S.fz});for(const m of E)if(m.st==='idle'&&hyp(m.x-P.x,m.y-P.y)<230)m.st='chase';UI.dirty=1}
// ---------- Bild ----------
const PZB=new Map(),PZF=(x,y)=>{const h=hash(x>>2,y>>2,41);return h<.26?1:h>.8?2:0},PZC=[['#66734a','#7d8b5a','#4d5838'],['#4b5638','#5d6a45','#39422b'],['#85795a','#9c8f6c','#665c44']];
function wannePix(z,x,y){const m=Math.abs(y-9.5);// Wanne 38 x 20
  if(z<6&&m>6){for(const w of[5,14,23,32]){const r=hyp(x-w,z-3);if(r<3.6)return m<8?'#121114':r<1.3?'#8f979f':r<2.2?'#4b4a4f':z===6?'#3a383e':'#201f24'}}
  if(z<3)return null;const vorn=37-Math.max(0,z-6)*1.7,hin=Math.max(0,z-7);if(x>vorn||x<hin||m>9.5)return null;if(z<=5)return m>7?null:x>vorn-1?'#3f4a2e':'#39422b';
  const c=PZC[PZF(x,y)];if(z===6&&m>8)return x%9===4?'#2b2f22':c[2];if(z===9){if(m>9)return c[1];if(x<9&&x>2&&m<6)return x%2?'#2f3626':'#454f34';if(x>27&&m>3&&m<6)return'#23271b';if(x===vorn|0)return c[1];if(m<1&&x>22&&x<26)return'#8f9a6c';return c[0]}
  if(z===8&&x>34&&m>6&&m<9)return'#fff0b0';if(x<=hin+.6&&m>6&&m<9)return'#d8483a';return z>9?null:x>vorn-1.7?c[1]:m>8.5?c[2]:c[0]}
function turmPix(z,x,y){const m=Math.abs(y-7.5),r=hyp((x-9)*.86,y-7.5);// Turm 34 x 16, Drehpunkt bei 9
  if(z===3&&m<1.1&&x>=14&&x<=32)return x>29?'#2b2f22':m<1?'#6f7a50':'#4d5838';if(z===4&&m<1.1&&x>=14&&x<=32)return x>29?'#454b3a':'#97a271';if(z===4&&y===10&&x>13&&x<22)return'#33363d';
  const R0=z<4?7.4:6.4-(z-4)*.5;if(z>6||r>R0)return z<=8&&r<9&&x>2&&x<7&&m<2.6?(hyp(x-4.5,y-7.5)<2.6?z===8?'#8f9a6c':'#39422b':null):null;const c=PZC[PZF(x+9,y+5)];if(z===6){if(r>R0-1)return c[1];if(x===12&&m<2)return'#8fd0e0';if(x>5&&x<13&&y===2)return'#c8b23a';return c[0]}return r>R0-1?c[2]:c[0]}
function pzBild(tu,a){const N=32,n=((Math.round(a/TAU*N)%N)+N)%N,k=tu*100+n;let c=PZB.get(k);if(c)return c;const[L,B,H,mx,my,f]=tu?[34,16,9,9,7.5,turmPix]:[38,20,10,18.5,9.5,wannePix],w=n/N*TAU,co=Math.cos(w),si=Math.sin(w);c=cv(60,58);for(let z=0;z<H;z++)for(let Y=0;Y<44;Y++)for(let X=0;X<56;X++){const dx=X-27.5,dy=(Y-21.5)/.82,x=Math.round(dx*co+dy*si+mx),y=Math.round(dy*co-dx*si+my);if(x<0||y<0||x>=L||y>=B)continue;const q=f(z,x,y);if(q)R(c,X,Y+12-z,1,1,q)}c=outline(c);PZB.set(k,c);return c}
function pzGanz(ha,ta){const c=cv(64,68),a=pzBild(0,ha),b=pzBild(1,ta);c.x.drawImage(a,2,8);c.x.drawImage(b,2,-1);return c}
function malPanzer(X,e,ox,oy){const x=Math.round(e.x-ox),y=Math.round(e.y-oy+(e.v>8?Math.sin(REN.t*30)*.6:0)),c=Math.cos(e.ha),s=Math.sin(e.ha);X.fillStyle='rgba(10,12,20,.4)';for(let k=-2;k<=2;k++)REN.disc(X,x+c*k*7,y+4+s*k*5.6,11,8);const a=pzBild(0,e.ha),b=pzBild(1,e.ta),w=(a.width-60)/2,rk=e.salv>0?Math.random()*2:e.lad>0&&!e.mg?0:0,D=(q,X0,Y0)=>X.drawImage(e.fl>0?pzWeiss(q):q,X0,Y0);D(a,x-28-w|0,y-34-w|0);D(b,Math.round(x-28-w-Math.cos(e.ta)*rk),Math.round(y-43-w-Math.sin(e.ta)*rk))}
const PZW=new Map(),pzWeiss=q=>{let w=PZW.get(q);if(!w){w=white(q);PZW.set(q,w)}return w};
function panzerBilder(){const g=[1.571,-1.571,0,3.1416].map(a=>{const c=pzGanz(a,a);return[c,c,c,c]});CH.spzr=g;CH.spzr.w=g;
  const w=cv(46,40);{const b=pzGanz(.35,2.5);w.x.drawImage(b,0,0,b.width,b.height,-9,-14,b.width,b.height);w.x.globalCompositeOperation='source-atop';w.x.fillStyle='rgba(24,20,22,.62)';w.x.fillRect(0,0,46,40);w.x.globalCompositeOperation='source-over';for(const[x,y,l]of[[12,22,5],[24,18,4],[30,25,6],[18,29,4]])R(w,x,y,l,1,'#8f4f2c');for(const[x,y]of[[20,16],[27,22],[14,25]])R(w,x,y,2,1,'#ff9a42')}SP.pzwrack=[w]}
function panzerSymbole(mk){mk('werfer',c=>{line(c,1,13,5,10,'#6b4424',3);R(c,4,6,6,6,'#4d5838');R(c,4,6,6,1,'#97a271');R(c,5,8,1,3,'#2b2f22');R(c,7,8,1,3,'#2b2f22');line(c,9,8,14,3,'#5d6570',3);line(c,9,7,13,3,'#a8b1bb',1);R(c,13,1,2,3,'#2b2f38');R(c,6,12,2,3,'#33261c')})}
