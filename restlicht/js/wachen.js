// Restlicht: Wachen mit Verstand. Bewaffnete an Fundorten kämpfen so überlegt wie die anderen Überlebenden: zielen sichtbar, laden in Deckung nach,
// weichen aus, wenn sie getroffen werden, und tragen ihre Waffe auch dann, wenn nichts los ist.
// e.wkT bis wann der eigene Blick (e.ri) gilt, e.rk Rückstoß nach dem Schuss
'use strict';
const WAK={
  ist:e=>e.k==='schuetze'&&e.ms==null&&!e.raz&&!e.gh,
  geh(e,X,Y,dt,sp){let vx=X-e.x,vy=Y-e.y;const d=hyp(vx,vy)||1;vx/=d;vy/=d;if(e.um>0){e.um-=dt;const c=Math.cos(e.ua),s=Math.sin(e.ua);[vx,vy]=[vx*c-vy*s,vx*s+vy*c]}
    for(const o of E)if(o!==e&&o.hp>0&&!o.m.prey){const a=e.x-o.x,b=e.y-o.y,q=a*a+b*b;if(q<150&&q>0){const l=Math.sqrt(q);vx+=a/l*.7;vy+=b/l*.7}}
    const x=e.x,y=e.y,l=Math.max(1,hyp(vx,vy));move(e,vx/l*sp*dt,vy/l*sp*dt,4,2);if(hyp(e.x-x,e.y-y)<sp*dt*.35){e.ha9=(e.ha9||0)+dt;if(e.ha9>.25&&!(e.um>0)){e.ha9=0;e.um=.6+Math.random()*.5;e.ua=(Math.random()<.5?-1:1)*(1+Math.random()*.7)}}else e.ha9=0;
    e.mv=1;e.an+=dt*sp*.12;MS.dreh(e,vx,vy,dt);return true},
  // true: er kämpft hier selbst, sonst gilt der gewöhnliche Weg zum Spieler
  tun(e,dt){if(e.st!=='chase'||dead||S.in||S.wo||e.hp<=0||e.wu>0||e.bite>0||e.burn>0||P.px||(e.z||0)!==S.fz)return false;
    if(WARN.ist(e)&&(!e.zo||e.hx==null||hyp(e.hx-e.x,e.hy-e.y)>WARN.leine))return false;
    const dx=P.x-e.x,dy=P.y-e.y,d=hyp(dx,dy)||1,see=d<190&&los(e.x,e.y-4,P.x,P.y-4);if(!e.tkW&&!(e.zielT>0)&&(!see||d>150))return false;if(d>300)return false;
    e.hw='karab';if(e.tkM==null){e.tkM=5;e.tkV=Math.random()<.35?1:0;e.tkH=e.hp;e.tks=Math.random()<.5?1:-1}
    e.fl=Math.max(0,e.fl-dt);e.cd-=dt;e.rk=Math.max(0,(e.rk||0)-dt);e.mv=0;e.wkT=S.play+.25;spurWeg(e,dt,d);if(e.st!=='chase'){e.tkW=0;e.tkD=0;e.zielT=0;return true}
    if(Math.abs(e.kx)+Math.abs(e.ky)>3){move(e,e.kx*dt,e.ky*dt,4,1);e.kx*=Math.pow(.004,dt);e.ky*=Math.pow(.004,dt)}
    if(TAKT.tun(e,e.m,dt,dx,dy,d,see)){falle(e);return true}
    const s=e.tks;
    if(e.zielT>0){MS.dreh(e,dx,dy,dt*1.5);if((e.zielT-=dt)<=0){e.rk=.16;e.tkM--;if((e.wkN=(e.wkN||0)+1)%2===0)e.tks=-s;MS.knall(e,Math.atan2(dy,dx)+(Math.random()-.5)*(.19+(P.mov?.14:0)+(P.du?.06:0)),1)}return true}
    // Hinter dem Stamm hervor: erst zur Seite, dann schießen
    if(!TAKT.frei(e)){this.geh(e,e.x-dy/d*s*40,e.y+dx/d*s*40,dt,40);MS.dreh(e,dx,dy,dt*2);falle(e);return true}
    if(e.cd<=0){e.cd=e.m.atk*(.75+Math.random()*.5);e.zielT=.45;return true}
    const v=d<60?-.8:d>125?.7:0;this.geh(e,e.x+(-dy/d*s+dx/d*v)*40,e.y+(dx/d*s+dy/d*v)*40,dt,26);MS.dreh(e,dx,dy,dt*2);falle(e);return true}};
{const g0=MS.geh0;MS.geh0=function(e,X,Y,dt,sp,...r){return e.ms==null?WAK.geh(e,X,Y,dt,Math.min(sp,54)):g0.call(this,e,X,Y,dt,sp,...r)}}
{const k0=mobKI;mobKI=function(e,dt){if(WAK.ist(e)){if(WAK.tun(e,dt))return;if(e.tkD||e.tkW){e.tkD=0;e.tkW=0}if(e.zielT>0)e.zielT=0;if(e.st!=='chase')e.tkM=null}return k0.call(this,e,dt)}}
{const w0=EGO.wend;EGO.wend=function(e,dt){if(!(e.wkT>S.play)||e.ri==null)return w0.call(this,e,dt);let r=this.richt.get(e);if(!r)this.richt.set(e,r={x:e.x,y:e.y,a:e.ri});r.x=e.x;r.y=e.y;const d=((e.ri-r.a+Math.PI*3)%TAU)-Math.PI;r.a+=d*Math.min(1,dt*12);return r.a}}
// Haltung: Waffe immer in der Hand, vor dem Schuss an der Schulter, beim Schlag holt nur der rechte Arm aus
NEX.push('tkD');
{const p0=EGO.koerper;EGO.koerper=function(e,o,dt){p0.call(this,e,o,dt);const k=e.k;if(e.ms!=null||e.np||e.schl||e.bod>0||e.erg>0||!/^(pluend|schuetze|sprenger)$/.test(k))return;const gun=k==='schuetze';o.wf=gun?'karab':'eaxt';
  if(gun&&(e.wu>0||e.zielT>0||e.rk>0||e.st==='chase')){o.ziel=1;o.ra=-1.45;o.la=-1.2;o.kn=0;o.neig=e.rk>0?-.5*e.rk:.05}
  else if(!gun&&(e.wu>0||e.st==='chase')){o.ziel=1;o.ra=o.la=undefined;o.kn=0;o.neig=e.wu>0?.12-e.wu*.7:.08;e.sw=e.wu>0?Math.min(.3,e.wu):0}}}

// Kein Anhalten und keine Zeitlupe bei Treffern: In der Ego-Ansicht wirkt beides wie ein Ruckler, und zu zweit liefe die Zeit verschieden schnell.
// Rollen schützt weiterhin vor dem Schlag, verdoppelt aber keinen Schaden mehr.
{const u0=update;update=function(dt){hitstop=0;LUPE=0;u0(dt)}}
ausweichen=function(){};
