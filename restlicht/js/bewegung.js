// Restlicht: Handgriffe. Hacken mit Ausholen und Aufprall, Hämmern beim Bauen, Nachladen, Essen, Trinken, Verbinden, Bücken.
// Nur Bild: Schaden, Tempo und Wirkung hängen nicht davon ab.
'use strict';
let BEW=null;const HAUT='#e9b48c',HAUTD='#b97a55';
function bewStart(k,T,m){if(!P||dead)return;BEW=Object.assign({k,t:0,T,g:S.gid,z:0},m)}
function bewegTakt(dt){if(!BEW)return;if(dead||BEW.g!==S.gid||P.roll>0||faehrt()){BEW=null;return}const a=BEW.t/BEW.T,b=(BEW.t+=dt)/BEW.T;bewKrumen(a,b);if(b>=1)BEW=null}
// Krümel, Tropfen und das leere Magazin
function bewKrumen(a,b){const m=q=>a<q&&b>=q,x=P.x+seite(P.dir)*6,y=P.y-17;if(P.dir===1)return;
  if(BEW.k==='iss'&&(m(.22)||m(.5)||m(.78)))for(let i=0;i<4;i++)FX.push({x,y,vx:Math.random()*24-12,vy:-12-Math.random()*12,c:i&1?BEW.c:'#e8d2a0',l:.45,z:1});
  if(BEW.k==='trink'&&(m(.35)||m(.6)))for(let i=0;i<3;i++)FX.push({x,y,vx:Math.random()*16-8,vy:-4,c:'#9fdcf0',l:.45,z:1})}
// ---------- Auslöser ----------
function bewHack(o,t,X,Y){const a=Math.atan2(Y-P.y,X-P.x);P.ang=a;if(t)bewStart('hack',P.cd+.16,{id:t.id,a});else bewStart('buck',.3,{a})}
const hauptFarbe=new Map();
function farbeVon(id){let c=hauptFarbe.get(id);if(c)return c;const im=IC[id],d=im&&im.getContext?im.getContext('2d').getImageData(0,0,im.width,im.height).data:[],n={};let best='#c98a4a',m=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<200||d[i]+d[i+1]+d[i+2]<170)continue;const k=(d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4);if((n[k]=(n[k]||0)+1)>m){m=n[k];best=`rgb(${d[i]},${d[i+1]},${d[i+2]})`}}hauptFarbe.set(id,best);return best}
function bewEssen(id,d){const heil=d.h>0&&!d.f;bewStart(heil?'heil':(d.w||0)>(d.f||0)?'trink':'iss',heil?.95:.85,{id,c:farbeVon(id)})}
const bewBau=()=>{if(BEW&&BEW.k==='bau'&&BEW.t<BEW.T*.9){BEW.T=Math.min(BEW.t+.5,3);return}bewStart('bau',.5,{a:P.ang||0})};
// ---------- Haltung des Körpers ----------
const lade=()=>NLAD&&!(P.sw>0)&&P.inv[P.sel]&&P.inv[P.sel].i===NLAD.id?NLAD.t/NLAD.T:-1;
function bewHalt(h){const sx=seite(P.dir);
  if(BEW){const q=BEW.t/BEW.T;
    if(BEW.k==='hack'){const t=BEW.t,s=P.dir===0?1:0;if(t<.13){h.x=3*sx;h.y=2}else if(t>.24&&q<.93){h.x=-sx;h.y=s?-1:0}return true}
    if(BEW.k==='bau'){const z=BEW.t/.25%1;h.x=z<.35?2*sx:0;h.y=z<.35?2:0;return true}
    if(BEW.k==='buck'){h.x=2*sx;h.y=q<.85?2:0;return true}
    if(BEW.k==='iss'){h.y=(q*3.5%1)<.4?1:0;return true}
    if(BEW.k==='trink'){h.x=-sx;h.y=q>.18&&q<.85?-1:0;return true}
    if(BEW.k==='heil'){h.x=Math.round(Math.sin(BEW.t*13)*.8);h.y=1;return true}}
  const l=lade();if(l>=0){h.y=l>.62&&l<.7?2:1;return true}
  return false}
// ---------- Zeichnen ----------
let HAMM=null;
function hammer(){if(HAMM)return HAMM;const c=cv(16,16);line(c,3,12,10,5,'#8a5a35',2);line(c,3,12,9,6,'#b07a48');for(let i=0;i<7;i++){c.x.fillStyle=i<2?'#d9e0e4':i<5?'#9aa5ad':'#66717a';c.x.fillRect(8+i,1+i,3,3)}return HAMM=outline(c)}
function faust(X,x,y){X.fillStyle=OUT;X.fillRect(x-2,y-2,5,5);X.fillStyle=HAUT;X.fillRect(x-1,y-1,3,3);X.fillStyle=HAUTD;X.fillRect(x-1,y+1,3,1)}
// Werkzeug am Griff gehalten: gx/gy Faust, an Richtung, in die der Kopf zeigt
function amGriff(X,im,gx,gy,an,li){if(!im)return faust(X,gx,gy);X.save();X.translate(gx,gy);X.rotate(an);if(li)X.scale(1,-1);X.rotate(Math.PI/4);X.drawImage(im,-4,-12,16,16);X.restore();faust(X,gx,gy)}
const sanft=q=>{q=clamp(q,0,1);return q*q*(3-2*q)};
// Bogen von oben (über dem Kopf) nach unten zum Ziel
function schwung(){const d=P.dir;return d===3?[-.62,-2.82]:d===2?[-2.52,-.32]:d===1?[-.2,-1.75]:[-1.35,1.15]}
function hieb(X,x,y,im,p,heben){const[o,u]=schwung(),s=P.dir===3?-1:1;let q;
  if(p<.05)q=p/.05;else if(p<.14)q=1-Math.sin((p-.05)*70)*.05;else q=1-sanft((p-.14)/heben);const an=lerp(o,u,q),sx=seite(P.dir),gx=Math.round(x+(sx?sx*lerp(-5,8,q):P.dir===1?6:lerp(9,3,q))),gy=Math.round(y+lerp(sx?-25:-20,-9,q));
  // Wischspur beim Niedersausen
  if(p<.1){const n=14;for(let k=0;k<n;k++){const b=lerp(o,u,k/n);X.globalAlpha=(k/n)*.75*(1-p/.1);X.fillStyle=k>n*.6?'#ffffff':'#b9c8d2';for(let w=0;w<3;w++)X.fillRect(gx+Math.cos(b)*(14-w)|0,gy+Math.sin(b)*(14-w)|0,2,2)}X.globalAlpha=1}
  amGriff(X,im,gx,gy,an,s<0)}
// true: Die Hand ist beschäftigt, die normale Waffenhaltung entfällt
function malHand(X,x,y,t){const sx=seite(P.dir);
  if(BEW){const q=BEW.t/BEW.T;
    if(BEW.k==='hack'){hieb(X,x,y,IC[BEW.id],BEW.t,Math.max(.12,BEW.T-.32));return true}
    if(BEW.k==='bau'){hieb(X,x,y,hammer(),(BEW.t%.25),.1);return true}
    if(BEW.k==='buck')return true;
    if(BEW.k==='heil'){if(P.dir===1)return true;const w=BEW.t*13,bx=x+(sx||1)*5,by=y-11;X.fillStyle=OUT;X.fillRect(bx-3,by-1,7,Math.round(2+q*5));X.fillStyle='#f4efe2';X.fillRect(bx-2,by,5,Math.round(q*5));X.fillStyle='#d9483a';if(q>.6)X.fillRect(bx,by+1,1,3),X.fillRect(bx-1,by+2,3,1);const hx=Math.round(bx+Math.cos(w)*5),hy=Math.round(by+2+Math.sin(w)*3);if(IC[BEW.id]&&q<.7){X.drawImage(IC[BEW.id],hx-5,hy-6,9,9)}faust(X,hx,hy);return true}
    if(BEW.k==='iss'||BEW.k==='trink'){if(P.dir===1)return true;const tr=BEW.k==='trink',nah=tr?sanft(q/.18)*(q>.85?1-(q-.85)/.15:1):.55+.45*Math.sin(q*3.5*TAU),hx=Math.round(x+(sx?sx*lerp(9,7,nah):4)),hy=Math.round(y+lerp(-10,-16,nah)),im=IC[BEW.id];
      if(im){X.save();X.translate(hx,hy-2);if(tr){const k=sx||-1;X.rotate(-k*nah*1.15)}const rest=tr?1:q<.22?1:q<.5?.75:q<.78?.5:.25,w=im.width*rest,l=sx<0;X.drawImage(im,l?im.width-w:0,0,w,im.height,l?-5+10*(1-rest):-5,-6,10*rest,10);X.restore()}faust(X,hx,hy+3);return true}}
  const l=lade();if(l>=0){const g=IC[NLAD.id],s=sx||(P.dir===1?1:1),kipp=l<.16?sanft(l/.16):l>.84?1-sanft((l-.84)/.16):1,ruck=l>.72&&l<.8?-2:0,gx=x+s*7+ruck*s,gy=y-10-Math.round(kipp*2);
    X.save();X.translate(gx,gy);X.scale(s,1);X.rotate(.25-kipp*.85);X.drawImage(g,-8,-9,16,16);X.restore();
    // altes Magazin fällt, neues kommt aus der Tasche
    if(l>.16&&l<.36){const f=(l-.16)/.2;X.fillStyle=OUT;X.fillRect(gx-s*2-1,gy+2+f*f*13|0,4,5);X.fillStyle='#7d8790';X.fillRect(gx-s*2,gy+3+f*f*13|0,2,3)}
    if(l>.36){const f=l<.66?sanft((l-.36)/.28):1,hx=Math.round(lerp(x-s*4,gx-s*1,f)),hy=Math.round(lerp(y-5,gy+4,f));if(l<.68){X.fillStyle=OUT;X.fillRect(hx-2,hy-5,4,6);X.fillStyle='#c9a24a';X.fillRect(hx-1,hy-4,2,2);X.fillStyle='#7d8790';X.fillRect(hx-1,hy-2,2,2)}faust(X,hx,hy)}else faust(X,gx-s*3,gy+3);return true}
  if(build&&!(P.sw>0)){const s=P.dir===3;amGriff(X,hammer(),x+(sx?sx*6:6),y-9,P.dir===1?-1.1:s?Math.PI+.75:-.75,s);return true}
  return false}
