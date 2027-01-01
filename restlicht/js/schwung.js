// Restlicht 3D: Körpergefühl. Laufen mit Schwung, Springen auf Kisten und über Hindernisse, Landen, Neigen, federnde Gegner und Beute.
// Die Spielwelt bleibt ein Feldraster: Die Sprunghöhe lebt nur hier (SPR.h in Metern über dem Boden) und wird nie gespeichert.
'use strict';
const SPR={h:0,v:0,g:0,vx:0,vy:0,ne:0,vo:0,land:0,vl:0,bx:0,by:0,fl:0,luft:0,drang:0},HOEHE=new Map();
// Wie hoch ist ein Hindernis wirklich? Bis Hüfthöhe kann man hinauf, was höher ist oder brennt und sticht, bleibt Hindernis.
function niedrig(o){let h=HOEHE.get(o.id);if(h!==undefined)return h;h=0;if(!o.wall&&!o.win&&!o.dmg&&o.use!=='door'&&!/spike|stach|stairo|luke|meteor|zaun|fire|lagerf|kweg|torch|strahlf|haendler|wache|mine/.test(o.id)&&!o.npc&&EGO.da)try{let y=0;const z=EGO.bauZ;let l;EGO.bauZ=0;try{l=EGO.teile(o.id,0,0)}finally{EGO.bauZ=z}/* noch nicht fertig: später noch einmal messen statt für immer als hoch zu merken */if(!l)return 0;for(const t of l){t.g.computeBoundingBox();y=Math.max(y,t.g.boundingBox.max.y)}if(y>.12&&y<=.98)h=y}catch{}HOEHE.set(o.id,h);return h}
// ---------- Höhen: Treppen, Dächer, Wandkronen ----------
// Alles rechnet mit der Höhe A in Metern über dem Erdboden: A = Etage mal Raumhöhe + SPR.h. Daraus folgt, was im Weg steht, worauf man steht und in welcher Etage man ist.
const TRI=[[0,-1],[1,0],[0,1],[-1,0]],hoeheP=()=>(S.fz||0)*EH+SPR.h,etagen=()=>S.in?0:(S.ups||[]).length;
// Treppen steigen in eine der vier Richtungen. Neue merken sich die Blickrichtung beim Bauen, alte bekommen die erste freie. Ergebnis: Richtung, oder -1 wenn alles zugestellt ist.
function trRicht(f,i){const z=zone(f);if(!z||O[z.o[i]]?.id!=='stair')return 0;const m=z.tr=z.tr||{};if(m[i]!=null)return m[i];const u=(S.ups||[])[f],fr=(q,j)=>{const o=O[q.o[j]];return!o||!o.so||o.use==='door'};if(!u)return 0;for(let d=0;d<4;d++){const s=TRI[d][0]+TRI[d][1]*z.w;if(fr(z,i-s)&&(f||z.g[i-s]!==G.WATER)&&z.g[i-s]!==G.VOID&&fr(u,i+s)&&u.g[i+s]!==G.VOID)return m[i]=d}return-1}
// Blickrichtung als Himmelsrichtung: 0 Nord, 1 Ost, 2 Süd, 3 West
const blickR=()=>(Math.round(EGO.yaw/(Math.PI/2))+5)&3;
const trTg=(d,i,W,px,py)=>clamp((px/T-i%W-.5)*TRI[d][0]+(py/T-(i/W|0)-.5)*TRI[d][1]+.5,0,1);
let trT=trTg,trAus=(z,i,d)=>i+TRI[d][0]+TRI[d][1]*z.w; // treppen.js kennt weitere Formen
function trFrei(f,i){const z=zone(f),u=(S.ups||[])[f],d=trRicht(f,i);if(d<0||!u||O[u.o[i]]?.id!=='stairo')return false;const s=TRI[d][0]+TRI[d][1]*z.w,fr=(q,j)=>{const o=O[q.o[j]];return!o||!o.so||o.use==='door'};return fr(z,i-s)&&fr(u,trAus(z,i,d))}
// Höhe eines Schrägdachs über einem Punkt
function dachH(r,px,py){const W=S.over.w,x=px>>4,y=py>>4,st=r.art===3?0:1;let a=y,b=y;while(r.T.has((a-1)*W+x))a--;while(r.T.has((b+1)*W+x))b++;const n=b-a+1,mi=n/2,q=py/T-a;return(r.f+1)*EH+.02+st*Math.min(1.7,mi*.55)*Math.min(q,n-q)/mi}
// Worauf steht ein Punkt? Höchste Fläche, die nicht höher liegt als A
function flaecheAn(px,py,A,mitte){const x=px>>4,y=py>>4;if(!inZ(x,y))return 0;const i=idx(x,y);for(let f=etagen();f>=0;f--){const z=S.in?Z:zone(f),o=O[z.o[i]],y0=f*EH;if(!S.in){if(!(S.wo||f===etagen()&&A<y0+EH-.6))for(const r of DR_)if(r.f===f&&r.T.has(i)){const h=dachH(r,px,py);if(h<=A+.45)return h}
      if(!f&&A>2)for(const r of RUI)if(x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1){const h=dachH(r,px,py);if(h<=A+.45)return h}
      if(o&&(dZu(o)||o.win)&&y0+EH<=A+.3)return y0+EH;if(o&&o.id==='stair'&&mitte){const d=trRicht(f,i);if(d>=0){const h=y0+trT(d,i,z.w,px,py,z)*EH;if(h<=A+EH*.27)return h}}
      if(f&&(z.g[i]===G.VOID||o&&(o.id==='stairo'||o.id==='lukeo')))continue}
    if(o&&o.so){const n=o.inn||0,u=px&15,v=py&15;if(!n||u>=n&&u<16-n&&v>=n&&v<16-n){const q=niedrig(o);if(q&&y0+q<=A+.2)return y0+q}}if(!f||y0<=A+.35)return y0}return 0}
const aufTreppe=()=>{if(S.in)return null;const x=P.x>>4,y=P.y>>4;if(!inZ(x,y))return null;const i=idx(x,y),A=hoeheP();for(let f=Math.min(etagen()-1,1);f>=0;f--){const z=zone(f);if(O[z.o[i]]?.id==='stair'){const d=trRicht(f,i);if(d<0)continue;const t=trT(d,i,z.w,P.x,P.y,z),h=(f+t)*EH;if(A<h+EH*.31&&A>h-EH*.4)return{f,i,d,t,h}}}return null};
function trittH(){const A=hoeheP(),m=flaecheAn(P.x,P.y,A,1),t=aufTreppe();if(t&&Math.abs(t.h-m)<.01)return m;let h=m;for(const[a,b]of[[-4,-4],[4,-4],[-4,4],[4,4]])h=Math.max(h,flaecheAn(P.x+a,P.y+b,A));return h}
{const s0=solidAt;solidAt=function(px,py,mob){if(mob||!EGO.on||SPR.wer!==P)return s0(px,py,mob);const x=px>>4,y=py>>4;if(!inZ(x,y))return true;const i=idx(x,y),A=hoeheP(),L=S.in?0:clamp(Math.floor((A+EH*.27)/EH),0,etagen()),z=S.in?Z:zone(L),o=O[z.o[i]];
    if(!S.in){if(o&&o.id==='stair'){const d=trRicht(L,i),F=trForm(z,i);if(F)return!(P.x>>4===x&&P.y>>4===y)&&(d<0||!trTuer(z,i,d,0)||A-L*EH>.9);return d<0||(L+trT(d,i,z.w,px,py,z))*EH>A+EH*.38}
      if(L&&o&&o.id==='stairo')return false; // offenes Loch: Wer nicht aufpasst, tritt hinein
      if(L&&z.g[i]===G.VOID){const q=O[zone(L-1).o[i]];return!!(q&&q.so&&!niedrig(q)&&((dZu(q)||q.win)?A<L*EH-.35:q.id!=='stair'))}}
    const Z0=Z;Z=z;let r;try{r=s0(px,py,mob)}finally{Z=Z0}if(!r||!o||z.g[i]===G.VOID||z.g[i]===G.WATER&&!deck(i))return r;const h=niedrig(o);return h&&A-L*EH>=h-.14?false:r}}
// Nur für die eigene Figur gelten Höhe, Treppen und Dachkanten. Auf der Treppe geht es langsamer, das Geländer führt.
{const m0=move;move=function(e,dx,dy,r,m){if(e!==P||!EGO.on||!S||faehrt()||reitet()||sail())return m0(e,dx,dy,r,m);const t=aufTreppe(),w=SPR.wer,vx=P.x,vy=P.y;if(t){const q=zone(t.f).ts&&zone(t.f).ts[t.i]>4?.7:.52;dx*=q;dy*=q}SPR.wer=P;try{if(t&&SPR.luft<.1&&trForm(zone(t.f),t.i))return trSchiene(t,dx,dy,r,m0);const k=m0(e,dx,dy,r,m);if(!t)trRein(vx,vy);const n=aufTreppe();if(n&&!trForm(zone(n.f),n.i)&&!(zone(n.f).ts&&zone(n.f).ts[n.i]>4)){const q=lerp(8,3.6,clamp((n.t-.05)/.3,0,1)),X=(n.i%S.over.w)*T+8,Y=(n.i/S.over.w|0)*T+8;const x0=P.x,y0=P.y;if(TRI[n.d][0])P.y=clamp(P.y,Y-q,Y+q);else P.x=clamp(P.x,X-q,X+q);if(hyp(P.x-x0,P.y-y0)>1){SPR.ox=(SPR.ox||0)+(x0-P.x)/T;SPR.oy=(SPR.oy||0)+(y0-P.y)/T}}return k}finally{SPR.wer=w}}}
// Ducken: leiser, langsamer, ruhigere Hand. Unter einer niedrigen Decke gibt es nichts zu beachten, Räume sind hoch genug.
function ducken(v){if(!EGO.on||dead||faehrt()||reitet()||sail())v=0;v=v?1:0;if((P.du||0)===v)return;P.du=v;SPR.re=0;SND.noise(.08,700,{v:.05,to:380})}
let hopp=()=>{if(!EGO.on||dead||paused||UI.p||faehrt()||reitet()||sail()||P.roll>0)return false;if(SEIL.an){seilAb();return true}if(LEI.an)return leiterLos();if(P.du){ducken(0);return false}if(P.bein){say('Mit dem gebrochenen Bein geht das nicht');return false}if(SPR.luft>.12||SPR.v>0)return false;if(P.stam<8){say('Du bist außer Atem');return false}P.stam-=8;SPR.v=5.8;SPR.luft=1;SPR.h+=.01;SPR.vl-=.5;SND.noise(.09,900,{v:.07,to:1700});schrittStaub();return true};
// Etage wechseln, ohne dass man etwas davon merkt
function etageStill(n){const d=n-(S.fz||0);if(!d)return;S.fz=n;Z=zone(n);SPR.h-=d*EH;if(EGO.hy!=null)EGO.hy+=d*EH;flo(n).t=0;REN.lit.clear();UI.dirty=1}
const klemmt=()=>{const w=SPR.wer,n=WAS.an;SPR.wer=P;/* Wasser ist kein Hindernis, dort landet man und schwimmt */WAS.an=wasGeht()?1:0;try{return boxHit(P.x,P.y,4)}finally{SPR.wer=w;WAS.an=n}};
// Steckt man in einer Wand, geht es auf der Seite hinaus, von der man schaut, nie quer durch. Das Auge gleitet nur über freie Strecken nach, nie durch eine Wand
const wandWeg=(x,y,u,v)=>{const n=Math.ceil(hyp(u-x,v-y)/2);for(let k=0;k<=n;k++){const o=objAt((x+(u-x)*k/n)>>4,(y+(v-y)*k/n)>>4);if(o&&o.so&&(o.wall||o.use==='door'))return true}return false};
const inWandBei=(x,y)=>[[-4,-4],[4,-4],[-4,4],[4,4]].some(([a,b])=>{const o=objAt((x+a)>>4,(y+b)>>4);return o&&o.so&&o.wall}),inWand=()=>inWandBei(P.x,P.y);
function freiRuecken(){if(!klemmt())return;const x=P.x,y=P.y,hin=EGO.yaw+Math.PI,l=(SPR.frei||[]).length&&hyp(SPR.frei[0]-x,SPR.frei[1]-y)<30&&SPR.frei[2]===S.fz?SPR.frei:null;let b=null,bw=1e9;for(let r=1;r<26;r+=1){for(let a=0;a<16;a++){const w=hin+a/16*TAU;P.x=x+Math.cos(w)*r;P.y=y+Math.sin(w)*r;if(klemmt())continue;/* kürzester Weg, im Zweifel dorthin, wo man eben noch frei stand, sonst nach hinten */const q=r+(l&&hyp(l[0]-x,l[1]-y)>1.5?(wandWeg(l[0],l[1],P.x,P.y)?14:0):0)+(1-Math.cos(w-hin))*.6;if(q<bw){bw=q;b=[P.x,P.y]}}if(b&&r>bw)break}
  if(b){P.x=b[0];P.y=b[1];if(wandWeg(x,y,P.x,P.y)||inWandBei(x,y))SPR.ox=SPR.oy=0;else{SPR.ox=(SPR.ox||0)+(x-P.x)/T;SPR.oy=(SPR.oy||0)+(y-P.y)/T}return}P.x=x;P.y=y;unstick(P,4)}
// Aufprall: Ein Stockwerk tut nicht weh, ab zwei wird es ernst
function aufprall(w){if(w<=11.4)return;const d=Math.round((w-10.8)*9);P.inv0=0;P.hp-=d;P.fl=.3;shake=Math.max(shake,6);SND.fx('fall');burst(P.x,P.y+3,['#c9b796','#8b7a5c'],10,40);UI.bars=1;if(w>12.4)beinBruch(.35);if(P.hp<=0)die('Sturz')}
// Ist über dieser Stelle auf Kopfhöhe eine Decke? Dann kommt man dort springend oder fallend nicht hinein
const KOPFH=1.74,deckeBei=(x,y,A)=>{if(S.in)return false;const i=idx(tx(x),tx(y));for(let f=S.fz||0;f<=etagen();f++){const u=f<etagen()&&zone(f+1),c=(f+1)*EH;if(A+KOPFH>c+.02&&A<c-.35&&(u&&u.g[i]!==G.VOID&&!/^(stairo|lukeo)$/.test(O[u.o[i]]?.id)||DR_.some(r=>r.f===f&&r.reg.has(i)&&r.art!==0)))return true}return false};
function sprungTakt(dt){if(dead||faehrt()||reitet()||sail()||!EGO.on){SPR.h=SPR.v=SPR.luft=SPR.s=0;SPR.vp=null;return}
  /* Mitten im Sprung stößt man an der Kante einer Decke an, statt mit dem Kopf hindurchzugleiten */{const v=SPR.vp,A=hoeheP();if(v&&v[2]===S.in&&hyp(P.x-v[0],P.y-v[1])<12&&deckeBei(P.x,P.y,A)&&!deckeBei(v[0],v[1],A)){const X=P.x,Y=P.y;if(!deckeBei(X,v[1],A))P.y=v[1];else if(!deckeBei(v[0],Y,A))P.x=v[0];else{P.x=v[0];P.y=v[1]}if(klemmt()){P.x=v[0];P.y=v[1]}}SPR.vp=[P.x,P.y,S.in]}
  let A=hoeheP();const b=trittH(),E0=A;SPR.s=(SPR.s||0)*Math.exp(-dt*13);
  if(SPR.v>0||A>b+.5||SPR.luft>0&&A>b+.001){SPR.luft+=dt;SPR.v-=17*dt;A+=SPR.v*dt;
    if(SPR.v>0&&!S.in){const i=idx(tx(P.x),tx(P.y));for(let f=S.fz||0;f<=etagen();f++){const u=f<etagen()&&zone(f+1),zu=u&&u.g[i]!==G.VOID&&!/^(stairo|lukeo)$/.test(O[u.o[i]]?.id)||DR_.some(r=>r.f===f&&r.reg.has(i)&&r.art!==0);if(!zu)continue;const c=(f+1)*EH-1.74;if(E0<c+1.2&&A>c){A=Math.max(b,c);SPR.v=Math.min(0,SPR.v)}break}}
    if(SPR.v<=0&&A<=b){const w=-SPR.v;A=b;SPR.v=0;SPR.luft=0;SPR.vl-=Math.min(4.2,w*.42);if(w>1.6){SND.schritt();for(let k=0;k<(w>3?5:2);k++)schrittStaub()}SPR.h=A-(S.fz||0)*EH;aufprall(w);if(dead)return;SPR.auf=1}}
  else{SPR.s=clamp(SPR.s+A-b,-.6,.6);A=b;SPR.v=0;SPR.luft=0}
  SPR.h=A-(S.fz||0)*EH;if(!S.in){etageStill(clamp(Math.floor((A+.3)/EH),0,etagen()))}if(Math.abs(SPR.h)<1e-6)SPR.h=0;if(SPR.auf){SPR.auf=0;freiRuecken()}
  // Sicherung: Wer trotzdem irgendwo klemmt, gleitet gleich wieder frei
  if(!LEI.an&&!SEIL.an&&!(P.roll>0)&&klemmt()){if((SPR.kt=(SPR.kt||0)+dt)>.02||inWand()){SPR.kt=0;freiRuecken()}}else{SPR.kt=0;SPR.frei=[P.x,P.y,S.fz]}}
{const f0=fallen;fallen=function(){if(!EGO.on)f0()}}
// Laufen: rasch, aber nicht sofort auf Tempo, in der Luft kaum lenkbar
EGO.schwung=function(dt,x,y){if(faehrt()||reitet()||sail()){SPR.vx=x;SPR.vy=y;IN.x=x;IN.y=y;return}const l=hyp(x,y),q=1-Math.exp(-dt*(SPR.luft>.05?3.4:l>.05?12:14));SPR.vx+=(x-SPR.vx)*q;SPR.vy+=(y-SPR.vy)*q;if(l<.05&&hyp(SPR.vx,SPR.vy)<.13)SPR.vx=SPR.vy=0;const vor=x*Math.cos(EGO.yaw)+y*Math.sin(EGO.yaw),re=l>.97&&vor>.72*l&&!P.bein&&!P.du&&!(IN.act&&!build)&&!(ZIEL.q>.2)&&ZIELN.q<=0;SPR.re=clamp((SPR.re||0)+(re?dt*3.5:-dt*6),0,1);P.renn=SPR.re>.5;SPR.tk=l>.05?lerp(vor<-.2*l?.8:.94,1.2,SPR.re)*(P.du?.55:1):1;IN.x=SPR.vx;IN.y=SPR.vy};
{const u0=update;update=function(dt){u0(dt);sprungTakt(dt)};const e0=enter;enter=function(...a){SPR.h=SPR.v=SPR.luft=SPR.s=SPR.vx=SPR.vy=0;return e0.apply(this,a)}}
// ---------- Blick und Hände ----------
{const h0=EGO.hand;EGO.hand=function(dt){h0.call(this,dt);const q=Math.min(dt,.05),k=this.k,h=this.ha,c=Math.cos(this.yaw),s=Math.sin(this.yaw),vor=P.mov?SPR.vx*c+SPR.vy*s:0,seit=P.mov?-SPR.vx*s+SPR.vy*c:0,zu=!faehrt()&&!reitet()&&!dead&&!sail(),e=1-Math.exp(-q*8);
  SPR.ne+=((zu?seit:0)-SPR.ne)*e;SPR.vo+=((zu?vor:0)-SPR.vo)*(1-Math.exp(-q*6));for(let i=0;i<3;i++){const t=q/3;SPR.vl+=(-150*SPR.land-15*SPR.vl)*t;SPR.land+=SPR.vl*t}
  // Treffer reißen den Kopf zur Seite
  if((P.fl||0)>SPR.fl+.05){const a=Math.atan2(P.ky||0,P.kx||0)-this.yaw;SPR.kz=(SPR.kz||0)-Math.sin(a)*.09;SPR.kn=(SPR.kn||0)-Math.cos(a)*.06}SPR.fl=P.fl||0;if(SPR.ox||SPR.oy){const g=Math.exp(-q*11);SPR.ox*=g;SPR.oy*=g;if(Math.abs(SPR.ox)+Math.abs(SPR.oy)<.004)SPR.ox=SPR.oy=0;k.position.x+=SPR.ox;k.position.z+=SPR.oy}const ab=Math.exp(-q*7);SPR.kz=(SPR.kz||0)*ab;SPR.kn=(SPR.kn||0)*ab;
  // Leere Hände sieht man nur, wenn sie etwas tun
  {const o=h.userData,leer=!(o&&(o.id||o.it))&&!build,tut=!leer||P.sw>0||this.hz<1||typeof BEW==='object'&&BEW;SPR.hz=tut?1.1:Math.max(0,(SPR.hz??0)-q);SPR.hs=(SPR.hs??0)+((SPR.hz>0?1:0)-(SPR.hs??0))*(1-Math.exp(-q*(SPR.hz>0?26:7)));if(leer){h.position.y-=(1-SPR.hs)*.55;if(SPR.hs<.04)h.visible=false}}
  if(!zu)return;const g=P.mov&&SPR.luft<.05&&P.roll<=0?hyp(SPR.vx,SPR.vy):0;SPR.g+=(Math.min(1,g)-SPR.g)*e;const A=(P.an||0)*.8,w=Math.sin(A)*SPR.g,atem=Math.sin(REN.t*1.5)*(1-SPR.g);
  k.position.y+=SPR.h+(SPR.s||0)+Math.max(-.32,SPR.land);k.position.x+=-s*w*.022;k.position.z+=c*w*.022;k.rotation.z+=-SPR.ne*.02+w*.0045+SPR.kz;k.rotation.x+=-SPR.vo*.008+SPR.land*.22+SPR.kn+Math.cos(A*2)*.0035*SPR.g+atem*.0022;
  const a=SCH.a;h.position.x+=(-SPR.ne*.018+w*.016)*(1-a);h.position.y+=(-Math.abs(SPR.vo)*.016-SPR.land*.22-clamp(SPR.v,-5,5)*.011*(SPR.luft>.05?1:0)+atem*.004)*(1-a*.8);h.rotation.z+=(-SPR.ne*.055+w*.02)*(1-a*.8);h.rotation.x+=SPR.land*.35-(SPR.luft>.05?clamp(SPR.v,-4,4)*.018:0)}}
// ---------- Andere ----------
// Zurückzucken bei Treffern, weich anlaufen und stehen bleiben
EGO.koerper=function(e,o,dt){const r=this.richt.get(e);if(!r)return;const q=Math.min(dt,.05);r.g=(r.g??o.geh)+(o.geh-(r.g??o.geh))*(1-Math.exp(-q*9));o.geh=r.g<.02?0:r.g;if((e.fl||0)>(r.f||0)+.03){r.hv=(r.hv||0)+7;r.hs=Math.random()<.5?-1:1}r.f=e.fl||0;r.hv=(r.hv||0)+(-170*(r.h||0)-15*(r.hv||0))*q;r.h=(r.h||0)+r.hv*q;if(Math.abs(r.h)>.003){o.neig=(o.neig||0)-r.h*1.1;o.kr=(o.kr||0)+r.h*r.hs*.8;o.kn=(o.kn||0)-r.h*.5}}
EGO.fallR=d=>{if(d.g0==null){const v=hyp(d.vx||0,d.vy||0);d.g0=v>6?Math.atan2(-d.vx,-d.vy):(d.d*1.7+(d.x|0))%TAU}return d.g0};
// Fallen: erst kippen, dann aufschlagen und kurz nachfedern
EGO.fallQ=l=>{const t=9-l;if(t<.42)return Math.pow(t/.42,2);const u=t-.42;return u<.22?1-Math.sin(u/.22*Math.PI)*.07:u<.36?1-Math.sin((u-.22)/.14*Math.PI)*.02:1};
// Beute springt heraus und hüpft aus
EGO.huepf=d=>{if(d.t9==null)d.t9=REN.t;const t=REN.t-d.t9;if(t>1.05||t<0)return 0;return t<.5?Math.sin(t/.5*Math.PI)*.62:t<.82?Math.sin((t-.5)/.32*Math.PI)*.2:Math.sin((t-.82)/.23*Math.PI)*.06};
{const d=$('duk');d.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();SND.start();ducken(!P.du)});addEventListener('keydown',e=>{if(e.key==='c'&&!e.repeat&&S&&!UI.p&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName))ducken(!P.du)});let v=-1;const u1=update;update=function(dt){u1(dt);if(P.du&&(faehrt()||reitet()||sail()||P.roll>0))ducken(0);if(v!==P.du)d.classList.toggle('an',!!(v=P.du))}}
{const b=$('jmp');b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();SND.start();hopp()});addEventListener('keydown',e=>{if(e.key==='Shift'&&!e.repeat&&S&&!UI.p)hopp()})}

// Körpergrenze: Kein Gegner steht in der eigenen Figur, sonst sieht man ihn beim Kämpfen nicht mehr
{const k0=mobKI;mobKI=function(e,dt){const r=k0(e,dt);if(EGO.on&&e.hp>0&&!dead&&e.z===S.fz&&!faehrt()&&!sail()&&!(P.roll>0)&&!(SPR.h>1)){const dx=e.x-P.x,dy=e.y-P.y,d=hyp(dx,dy),m=Math.min(e.m.r,16)+(e.m.beast?18:8);if(d<m&&!(e.dash>0)){const a=d>.5?Math.atan2(dy,dx):EGO.yaw,w=Math.min(m-d,150*dt);move(e,Math.cos(a)*w,Math.sin(a)*w,Math.min(e.m.r,4),1)}}return r}}

// Niedrige Tiere im Nahkampf: Der Blick senkt sich sanft zu ihnen und geht danach zurück. Wer selbst umsieht, behält immer die Hand darüber
const NBL={t:0,n0:null,ziel:null,an:0};
{const d0=EGO.dreh2;EGO.dreh2=function(...a){const n=this.nick;d0.apply(this,a);if(Math.abs(this.nick-n)>.002){NBL.t=.8;NBL.n0=null}};
 const u0=update;update=function(dt){u0(dt);if(!EGO.on||dead||paused||build||faehrt()||sail()||NBL.t>0){NBL.t-=dt;return}
  let b=null,bd=38;for(const e of E)if(e.hp>0&&e.z===S.fz&&(e.m.beast||e.k==='baer'||e.k==='krabbe')&&!e.m.prey&&!e.m.sea&&(e.st==='chase'||e.wut>0||e.zorn>0)){const d=hyp(e.x-P.x,e.y-P.y);if(d<bd&&EGO.winkel(e.x,e.y)<.7){bd=d;b=e}}
  if(b){const w=Math.max(-.78,-Math.atan2(EGO.augen-(b.m.r>7?.7:.4),Math.max(.6,bd/T-.35)));if(EGO.nick>w+.01){if(NBL.n0==null)NBL.n0=EGO.nick;EGO.nick+=(w-EGO.nick)*Math.min(1,dt*5)}NBL.an=.7}
  else if(NBL.n0!=null&&(NBL.an-=dt)<0){EGO.nick+=(NBL.n0-EGO.nick)*Math.min(1,dt*4);if(Math.abs(NBL.n0-EGO.nick)<.01)NBL.n0=null}}}
