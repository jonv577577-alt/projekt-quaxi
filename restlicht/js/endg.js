// Restlicht: Endgegner. Kampfphasen, Deckung gegen Dauerfeuer, Taumeln und neue Angriffe
'use strict';
// r: Schaden je Sekunde, den er voll nimmt, darüber geht er in Deckung. ph: Schwellen der Phasen. hp: Lebensfaktor
const EG={boss:{n:'der Wärter',r:62,ph:[.66,.33],f:['#8a8478','#6b665c'],h:26},koloss:{n:'der Koloss',r:62,ph:[.66,.33],f:['#8a8478','#ff7a2e'],h:40},fuerst:{n:'der Aschefürst',r:70,ph:[.7,.4],f:['#ff7a2e','#ffd24a'],h:42},hueter:{n:'der Kristallhüter',r:66,ph:[.66,.33],f:['#7fe0ff','#4c587f'],h:36},brutm:{n:'die Brutmutter',r:75,ph:[.6,.3],f:['#7a5f78','#b9cf4a'],h:22}};
const egVon=e=>e.k==='boss'&&!(Z.lvl>=2)?null:EG[e.k];
function endSchaden(e,d){const g=egVon(e);if(e.stun>0&&EG[e.k]){e.gelb=1;return d*(g?1.6:1.3)}e.gelb=0;if(!g)return d;if(e.pw>0){e.grau=1;return Math.min(d*.1,6)}
  const R=g.r*(1+.18*((Z.lvl||1)-1));let w=d;const zeit=S.play-(e.dz??S.play);e.dz=S.play;e.dk=Math.max(0,(e.dk||0)-zeit*R);e.grau=0;
  if(e.dk>R*.8){w=d*(e.wu>0?.7:.4);e.grau=1;if(!(e.dw>S.play)){e.dw=S.play+2.2;num(e.x,e.y-g.h-14,'Deckung','#a8b1bb');SND.fx('metal')}burst(e.x,e.y-12,['#d5dce2','#8f979f'],3,60)}else e.dk+=d;
  const n=e.ph||0;if(n<g.ph.length){const s=e.max*g.ph[n];if(e.hp-w<s){w=Math.max(1,e.hp-s+1);phase(e,g)}}return w}
// Neue Phase: Er brüllt, schleudert dich weg und kämpft danach härter
function phase(e,g){e.ph=(e.ph||0)+1;e.pw=1.3;e.wu=e.dash=e.stun=0;e.dk=0;e.ket=0;e.next=.5;e.sp0=0;for(const t of TEL)if(t.e===e&&t.l>0){t.done=1;t.l=-1}
  SND.fx('roar');shake=Math.max(shake,11);flash=Math.max(flash,.12);LTS.push({x:e.x,y:e.y-10,r:150,l:.4,c:g.f[1]});for(let k=0;k<34;k++)part(e.x+Math.cos(k)*12,e.y-6+Math.sin(k)*8,g.f[k%2],150,.7);
  const dx=P.x-e.x,dy=P.y-e.y,l=hyp(dx,dy)||1;if(l<95&&e.z===S.fz){P.kx=dx/l*230;P.ky=dy/l*230}num(e.x,e.y-g.h-16,e.ph===1?'Jetzt wird er wütend!':'Er gibt alles!','#ff7a5a')}
const egWarn=e=>!!(e.hp>0&&!e.gone);
// Ringwelle: Gefahr läuft nach außen, wer drinnen steht oder rollt, bleibt heil
function ringe(e,g,n){const x=e.x,y=e.y;e.wu=.8;for(let k=0;k<n;k++){const a=k*38+14,b=a+30,l=.85+k*.38;TEL.push({e,k:'ring',x,y,r0:a,r:b,l,max:l,f(){if(!egWarn(e))return;SND.fx('slam');shake=Math.max(shake,7);for(let i=0;i<22;i++){const w=i/22*TAU;part(x+Math.cos(w)*(a+15),y+Math.sin(w)*(a+15)*.8,g.f[i%2],50,.5)}const q=hyp(P.x-x,(P.y-y)/.8);if(q>a&&q<b)hurt(e.dmg*.9,x,y,g.n)}})}}
// Bebenspur: Einschläge laufen auf dich zu
function beben(e,g){const a=Math.atan2(P.y-e.y,P.x-e.x),x0=e.x,y0=e.y;e.wu=.9;SND.fx('roar');for(const s of e.ph>1?[-.38,0,.38]:[0])for(let k=1;k<7;k++){const x=x0+Math.cos(a+s)*k*27,y=y0+Math.sin(a+s)*k*27,l=.7+k*.12;if(S.in&&Z.g[idx(tx(x),tx(y))]===G.VOID)break;TEL.push({e,k:'circ',x,y,r:15,l,max:l,f(){if(!egWarn(e))return;SND.fx('fall');shake=Math.max(shake,4);for(let i=0;i<9;i++)part(x+Math.cos(i)*8,y+Math.sin(i)*6,g.f[i%2],75,.6);if(!S.in)smash(x,y,14,60);if(hyp(P.x-x,(P.y-y)*1.15)<17)hurt(e.dmg*.8,x,y,g.n)}})}}
// Sturmkette: mehrere Anläufe hintereinander, danach ist er kurz außer Atem
function sturm(e,g){if(!(e.ket>0))e.ket=e.ph+1;e.ket--;const a=Math.atan2(P.y-e.y,P.x-e.x);e.dx=Math.cos(a);e.dy=Math.sin(a);e.wu=.55;e.next=.05;const zu=e.ket;TEL.push({e,k:'line',x:e.x,y:e.y,a,len:175,w:22,l:.55,max:.55,f(){if(!egWarn(e))return;e.dash=.6;e.aus=zu?0:1}})}
// Sprung der Brutmutter
function sprung(e,g){const x=P.x,y=P.y,x0=e.x,y0=e.y;e.wu=.85;e.spr={x0,y0,x,y,t:0,d:.8};TEL.push({e,k:'circ',x,y,r:32,l:.8,max:.8,f(){e.spr=null;if(!egWarn(e))return;if(!boxHit(x,y,6)){e.x=x;e.y=y}SND.fx('slam');shake=Math.max(shake,8);for(let i=0;i<20;i++)part(x+Math.cos(i)*18,y+Math.sin(i)*14,g.f[i%2],80,.6);if(hyp(P.x-x,(P.y-y)*1.1)<34)hurt(e.dmg*.8,x,y,g.n)
  if(e.ph>1)for(let k=0;k<9;k++){const w=k/9*TAU;SH.push({z:e.z,wer:g.n,x,y:y-8,vx:Math.cos(w)*95,vy:Math.sin(w)*95,d:Math.round(e.dmg*.45),l:1.3})}}})}
// Vor dem normalen Verhalten. true: Dieser Takt ist verbraucht
function egTakt(e,dt){const g=egVon(e);if(!g)return false;
  if(e.pw>0){e.pw-=dt;e.mv=0;e.x+=Math.sin(S.play*70)*.5;if(Math.random()<dt*30)part(e.x+Math.random()*26-13,e.y-Math.random()*g.h,g.f[1],26,.6);return true}
  if(e.aus&&!(e.dash>0)&&!(e.wu>0)){e.aus=0;if(!(e.stun>0)){e.stun=1.5;num(e.x,e.y-g.h-14,'Außer Atem!','#ffcf5a')}}
  if(e.k!=='brutm')return false;
  if(e.stun>0){e.stun-=dt;e.mv=0;return true}
  if(e.spr){const s=e.spr;s.t+=dt;e.wu=0;e.mv=0;const q=clamp(s.t/s.d,0,1);e.hoch=Math.sin(q*Math.PI)*34;const nx=lerp(s.x0,s.x,q),ny=lerp(s.y0,s.y,q);if(!boxHit(nx,ny,5)){e.x=nx;e.y=ny}if(s.t>s.d+.2)e.spr=null;if(!e.spr)e.hoch=0;return true}e.hoch=0;
  if(e.st!=='chase'||dead||e.wu>0||e.bite>0)return false;e.eg=(e.eg??4)-dt*(e.ph?1.35:1);if(e.eg<=0&&hyp(P.x-e.x,P.y-e.y)<150&&los(e.x,e.y-4,P.x,P.y-4)){e.eg=5;e.nv=(e.nv||0)+1;if(e.nv%3===0){e.stun=1.7;num(e.x,e.y-g.h-14,'Sie ruht kurz','#ffcf5a')}else sprung(e,g);return true}return false}
// Eigene Angriffe statt der normalen. true: Angriff läuft
function egAngriff(e,d){const g=egVon(e);if(!g||!(e.ph>0))return false;if(e.ket>0){sturm(e,g);return true}const n=e.sp0=(e.sp0||0)+1;if(n%2===0||d>200)return false;const w=(n>>1)%3;e.next=2.1;if(w===0)beben(e,g);else if(w===1)sturm(e,g);else ringe(e,g,e.ph+1);return true}
// Lebensfaktor im späten Spiel. Der erste Wärter bleibt, wie er war
const egLeben=(k,lv)=>k==='koloss'?1.75:k==='fuerst'?1.4:k==='boss'&&lv>=2?1.4:1;
// Lebensleiste mit Marken für die Phasen
const egBalken=b=>{const g=egVon(b),k=g?b.k+(Z.lvl||0):'';if(egBK===k)return;egBK=k;const u=$('bh').parentElement;for(const x of u.querySelectorAll('.ph'))x.remove();if(g)for(const p of g.ph){const i=document.createElement('i');i.className='ph';i.style.left=p*100+'%';u.append(i)}};let egBK=null;
// Kampf mit einem Endgegner in der Nähe: Die Kamera rückt so, dass beide im Bild sind
const endNah=()=>S.fz||sail()?null:E.find(e=>EG[e.k]&&e.hp>0&&!e.gone&&(e.on||e.k==='brutm'&&e.st==='chase')&&hyp(e.x-P.x,e.y-P.y)<210);
// Rand der Warnflächen, auch nachts und im Bunker gut zu sehen
function malWarn(X,ox,oy){for(const t of TEL){if(t.l<0)continue;const a=clamp(1-t.l/t.max,0,1),x=t.x-ox,y=t.y-oy;X.fillStyle=`rgba(255,${100-a*40|0},64,${.45+a*.4})`;
  if(t.k==='circ')REN.ring(X,x,y,t.r-1.6,t.r);else if(t.k==='ring'){REN.ring(X,x,y,t.r0,t.r0+1.6);REN.ring(X,x,y,t.r-1.6,t.r)}else{X.save();X.translate(x,y);X.rotate(t.a);X.fillRect(0,-t.w/2,t.len,1);X.fillRect(0,t.w/2-1,t.len,1);X.restore()}
  X.fillStyle=`rgba(255,70,48,${.1+a*.16})`;if(t.k==='circ')REN.disc(X,x,y,t.r,t.r*.8);else if(t.k==='ring')REN.ring(X,x,y,t.r0,t.r);else{X.save();X.translate(x,y);X.rotate(t.a);X.fillRect(0,-t.w/2,t.len,t.w);X.restore()}}}
