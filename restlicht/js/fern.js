// Restlicht: Die Insel lebt auch außer Sicht. Fremde Gruppen überfallen sich gegenseitig, man hört es aus der Ferne und findet später eine beschädigte Basis.
// Und niemand erscheint vor den Augen des Spielers: Wer neu dazukommt, steht weit weg oder verdeckt.
'use strict';
const FERNK={t:200,l:[],
  takt(dt){if(!MS.da()||S.tp||dead)return;for(const e of this.l)if((e.t-=dt)<=0&&!e.d){e.d=1;this.knall(e)}if(this.l.length)this.l=this.l.filter(e=>!e.d);
    if((this.t-=dt)>0)return;this.t=420+Math.random()*360;if(S.t<3.2||S.raz||S.fz)return;this.ueberfall()},
  // Dumpf und leise, aus der richtigen Richtung
  knall(e){const dx=e.x-P.x,dy=e.y-P.y,d=hyp(dx,dy)||1,v=clamp(1-d/(T*620),.12,.8),q=150+(1-v)*140,o=ORT;ORT={x:P.x+dx/d*q,y:P.y+dy/d*q,z:S.fz||0};try{SND.noise(1.5,300,{v:.75*v,to:45,t:'lowpass'});SND.tone(52,.9,{v:.6*v,to:27,t:'sine'});SND.noise(.5,130,{v:.35*v,to:60,t:'lowpass'})}finally{ORT=o}},
  ueberfall(){const l=S.ms.l.filter(m=>m.k===m.id&&!(m.to>S.t)),d=m=>hyp(m.x-P.x/T,m.y-P.y/T),op=l.filter(m=>m.st>1&&!m.b&&!MS.e.has(m.id)&&d(m)>70&&d(m)<520);if(!op.length)return null;
    const m=op[Math.random()*op.length|0],a=l.filter(q=>q!==m&&q.st>2&&q.st>=m.st-1&&!q.b).sort((p,q)=>hyp(p.x-m.x,p.y-m.y)-hyp(q.x-m.x,q.y-m.y))[0];if(!a)return null;
    // Ungefähr die Hälfte wechselt den Besitzer, nichts entsteht neu
    const weg=[];for(const e of m.l){const n=Math.ceil(e.q*(.35+Math.random()*.3));e.q-=n;weg.push([e.i,n])}m.l=m.l.filter(e=>e.q>0);for(const[i,n]of weg)MS.geb(a,i,n);m.bf=.55;m.p=Math.max(1,m.p-.3);
    const X=m.x*T,Y=m.y*T,n=3+Math.random()*4|0;let t=1;for(let k=0;k<n;k++){this.l.push({t,x:X,y:Y});t+=2+Math.random()*7}if(!S.fernN){S.fernN=1;setTimeout(()=>{if(S&&S.fernN)UI.toast('In der Ferne knallt es. Da wird eine Basis überfallen.')},2500)}return[m,a]}
};
// Abstand für neue Gegner in der Ego-Ansicht: im Blickfeld weit weg oder hinter etwas, sonst mindestens zwölf Felder
function erscheintFrei(x,y){if(!EGO.on||S.in)return true;const dx=x-P.x,dy=y-P.y,d=hyp(dx,dy);let w=Math.atan2(dy,dx)-EGO.yaw;w=Math.abs(Math.atan2(Math.sin(w),Math.cos(w)));if(w>1.05)return d>195;return d>400||d>195&&!los(P.x,P.y-4,x,y-4)}
{const u0=update;update=function(dt){u0(dt);if(S&&P&&S.ms&&!S.gast)FERNK.takt(dt)}}
