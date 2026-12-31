// Restlicht: Schüsse in der Ferne, hinter denen wirklich etwas steckt. Ab und zu fallen irgendwo in der Gegend Schüsse. Kein Pfeil, keine Markierung:
// Wer dem Klang folgt, findet einen Verletzten, den Sieger über der Beute oder nur noch das, was liegen blieb. Wer wegbleibt, verpasst es.
// SPUR.s={x,y,bis Ende in S.play,art 0 Verletzter 1 Sieger 2 Reste,n noch ausstehende Schüsse,t bis zum nächsten,da schon aufgebaut}
'use strict';
const SPUR={t:210,s:null,kn:0,
  // Knall aus der richtigen Richtung, je weiter weg, desto dumpfer
  knall(x,y,p){const dx=x-P.x,dy=y-P.y,d=hyp(dx,dy)||1,v=clamp(1-d/(T*150),.16,.9),q=120+(1-v)*150,o=ORT;ORT={x:P.x+dx/d*q,y:P.y+dy/d*q,z:S.fz||0};try{SND.noise(.5+.5*(1-v),500+1100*v,{v:.62*v,to:110,t:'lowpass'});SND.tone(p?92:70,.2,{v:.42*v,to:34,t:'triangle'})}finally{ORT=o}},
  richt(x,y){return['Osten','Südosten','Süden','Südwesten','Westen','Nordwesten','Norden','Nordosten'][Math.round((Math.atan2(y-P.y,x-P.x)+TAU)/(TAU/8))%8]},
  neu(art){const m=BEG.frei().filter(m=>m.st>0),o=BEG.platz(P.x,P.y,560,900,520);if(!o||m.length<2)return null;art??=[0,0,1,2][Math.random()*4|0];
    this.s={x:o[0],y:o[1],bis:S.play+260,art,n:3+Math.random()*4|0,t:.4,p:Math.random()<.5?1:0,da:0};this.kn++;return this.s},
  beute(x,y,gut){const R=RNG(Math.random()*2**31|0),l=rollLoot(gut?'mil':'crate',R).slice(0,gut?3:2);l.push({i:'schrott',q:8+Math.random()*12|0});if(Math.random()<.6)l.push({i:'teile',q:1});if(Math.random()<.5)l.push({i:'verband',q:1});for(const e of l)if(I[e.i]&&e.q>0)drop(e.i,e.q,x,y)},
  baue(s){s.da=1;const f=BEG.frei().filter(m=>m.st>0),a=f[Math.random()*f.length|0];if(s.art===2||!a||MS.e.size>=MSG+1){this.beute(s.x,s.y,Math.random()<.35);this.leiche(s);return}
    const e=MS.koerper(a,s.x,s.y);e.weit=1;s.e=e;if(s.art===0){e.hp=BOD.HPE;e.bod=75;e.lad=[];this.beute(s.x+14,s.y+4,0)}
    else{this.beute(s.x+10,s.y+6,1);this.leiche(s);e.wacht=[s.x,s.y,S.play+130]}},
  leiche(s){DEAD.push({z:0,k:'ms'+(Math.random()*6|0),d:Math.random()*4|0,x:s.x-8,y:s.y+3,l:60,fo:5,vx:0,vy:0})},
  takt(dt){if(!MS.da()||S.fz||dead||S.tp){if(this.s&&S&&(S.in||S.wo))this.s=null;return}const s=this.s;
    if(!s){if((this.t-=dt)>0)return;this.t=300+Math.random()*260;if(S.t<1.35||isNight()||S.raz||E.some(e=>e.st==='chase'&&hyp(e.x-P.x,e.y-P.y)<300))return;this.neu();return}
    if(s.n>0&&(s.t-=dt)<=0){s.n--;s.t=s.p?.16+Math.random()*.9:.7+Math.random()*1.3;this.knall(s.x,s.y,s.p);if(!s.n&&(S.spurN||0)<3){S.spurN=(S.spurN||0)+1;UI.toast('Schüsse im '+this.richt(s.x,s.y)+'. Vielleicht liegt dort etwas.')}}
    const d=hyp(s.x-P.x,s.y-P.y);if(!s.da&&d<430)this.baue(s);if(S.play>s.bis&&d>330||s.da&&d>760)this.s=null}};
{const u0=update;update=function(dt){u0(dt);if(S&&P&&S.ms&&!S.gast)SPUR.takt(dt)};const e0=enter;enter=function(...a){SPUR.s=null;return e0.apply(this,a)};
 // Der Sieger bleibt bei der Beute stehen, warnt und zieht irgendwann weiter. Greift jemand zu, wird er böse, aber nur er
 const t0=MS.tick;MS.tick=function(e,dt){const w=e.wacht;if(!w||e.st==='chase')return t0.call(this,e,dt);const d=hyp(P.x-w[0],P.y-w[1]);if(S.play>w[2]){e.wacht=null;return t0.call(this,e,dt)}
   e.sw=Math.max(0,(e.sw||0)-dt);e.mv=0;if(e.blase&&(e.blase.t-=dt)<=0)e.blase=null;if(e.wt2==null)e.wt2=0;
   if(d<150){this.dreh(e,P.x-e.x,P.y-e.y,dt);if(!e.wr1){e.wr1=1;this.sag(e,'Das ist meins. Geh weiter.')}else if(d<62&&!e.wr2){e.wr2=1;this.sag(e,'Letzte Warnung!')}
     const n=DR.filter(q=>hyp(q.x-w[0],q.y-w[1])<44).length;if(e.wn!=null&&n<e.wn&&d<60){e.wacht=null;this.boese(e);this.sag(e,'Selbst schuld!');return}e.wn=n}
   else if(hyp(e.x-w[0],e.y-w[1])>24)this.geh(e,w[0],w[1],dt,44)}}
