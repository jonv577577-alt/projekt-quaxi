// Restlicht: Schusswaffen und Granaten. Was du in der Hand hast, bleibt in der Hand:
// Eine Schusswaffe schießt oder lädt nach, sie schlägt nie heimlich mit Axt oder Machete zu. Granaten fliegen immer dorthin, wohin du schaust.
'use strict';
const GRA={L:[],an:0,z:0,V:15,G:13,
  waffe(){const e=S&&P&&EGO.on?P.inv[P.sel]:null;return e&&I[e.i].k==='gun'?e.i:null},
  klick(w){P.cd=.45;P.shot=1;SND.fx('no');num(P.x,P.y-28,w.am==='pfeil'?'Keine Pfeile!':w.am==='granate'?'Keine Granaten!':'Keine Kugeln!','#ff9a7a')},
  // Punkt am Boden in Blickrichtung, für Waffen, die im Bogen schießen
  punkt(rg){const n=EGO.nick,h=EGO.augen||1.6,d=clamp((n<-.02?h/Math.tan(-n)*T:1e9),40,rg);return{x:P.x+Math.cos(EGO.yaw)*d,y:P.y+Math.sin(EGO.yaw)*d,z:S.fz,hp:1,max:1,m:{r:0,big:0}}},
  darf(){return !!(S&&P&&EGO.on&&!dead&&!build&&!UI.p&&!faehrt()&&!reitet()&&!sail()&&!schwimmt()&&!LEI.an&&!SEIL.an&&wurfDa())},
  wirf(){this.an=0;const e=wurfDa();if(!e||!this.darf())return false;const a=EGO.yaw,n=clamp(EGO.nick+.16,-1.3,1.35),v=this.V,c=Math.cos(n);face(Math.cos(a),Math.sin(a));P.ang=a;P.cd=.9;P.sw=P.sw0=.24;P.shot=0;P.held=e.i;SND.fx('swing');
    this.L.push({k:e.i,x:P.x+Math.cos(a)*6,y:P.y+Math.sin(a)*6,h:ZON.auge()-.1,vx:Math.cos(a)*c*v+SPR.vx*2.5,vy:Math.sin(a)*c*v+SPR.vy*2.5,vh:Math.sin(n)*v,t:0,ru:0,a});if(--e.q<=0)P.inv[P.inv.indexOf(e)]=null;S.st.wurf=(S.st.wurf||0)+1;UI.dirty=1;return true},
  zu(g,x,y){const X=x>>4,Y=y>>4;if(!inZ(X,Y))return true;const i=idx(X,Y),f=S.in?0:clamp(Math.floor((g.h+.1)/EH),0,etagen()),z=S.in?Z:zone(f),o=O[z.o[i]];if(!o||!o.so||o.offen)return false;const u=g.h-f*EH;return u<(o.wall||o.win||o.use==='door'||o.big||o.tl==='axe'?EH:niedrig(o)?.6:1.1)},
  platz(g){g.weg=1;const f=S.in?S.fz:clamp(Math.floor((g.h+.3)/EH),0,etagen()),i=inZ(g.x>>4,g.y>>4)?idx(g.x>>4,g.y>>4):-1;if(g.k==='granate'&&!(i>=0&&nass(i)&&g.h<.4))knall(g.x,g.y,54,f,120,'die eigene Granate');else landen({k:g.k,x1:g.x,y1:g.y,z:f})},
  takt(dt){if(this.an){if(!this.darf()){this.an=0}else{this.z+=dt;if(!IN.act)this.wirf()}}
    for(const g of this.L){for(let r=dt;r>1e-6&&!g.weg;r-=1/120){const d=Math.min(r,1/120);g.t+=d;if(!g.ru){g.vh-=this.G*d;const nx=g.x+g.vx*d*T,ny=g.y+g.vy*d*T,wx=this.zu(g,nx,g.y),wy=this.zu(g,g.x,ny);if(wx||wy||this.zu(g,nx,ny)){if(g.k==='molo'){this.platz(g);break}if(wx||!wy)g.vx*=-.3;if(wy||!wx)g.vy*=-.3;SND.bei({x:g.x,y:g.y},'stone')}else{g.h-=RL.st(g.x,g.y,nx,ny);g.x=nx;g.y=ny}
        g.h+=g.vh*d;const b=S.in?0:flaecheAn(g.x,g.y,g.h+.25);if(g.h<=b+.05&&g.vh<0){g.h=b+.05;const i=inZ(g.x>>4,g.y>>4)?idx(g.x>>4,g.y>>4):-1;if(g.k==='molo'||i>=0&&b<.1&&nass(i)){this.platz(g);break}if(g.vh<-2)SND.bei({x:g.x,y:g.y},'stone');g.vh*=-.32;g.vx*=.5;g.vy*=.5;if(Math.abs(g.vh)<.7&&hyp(g.vx,g.vy)<.8){g.ru=1;g.vh=0}}
        if(g.k==='molo'&&g.t>.06&&E.some(e=>e.hp>0&&e.z===S.fz&&hyp(e.x-g.x,e.y-g.y)<e.m.r+4&&g.h-S.fz*EH<2)){this.platz(g);break}}
      if(g.k==='krach'?g.ru||g.t>2.5:g.t>=2.4)this.platz(g)}}
    if(this.L.some(g=>g.weg))this.L=this.L.filter(g=>!g.weg)}};
// Mit leerem Magazin bleibt die Waffe trotzdem in der Hand
{const w0=weapon;weapon=function(){const id=GRA.waffe();if(!id)return w0();const w=waffe(id);w.id=id;return w};
 const l0=waffeLeer;waffeLeer=function(am){if(!GRA.waffe())return l0(am);if(cnt(am)>0)return;num(P.x,P.y-28,am==='pfeil'?'Keine Pfeile!':am==='granate'?'Keine Granaten!':'Keine Kugeln!','#ff9a7a');SND.fx('no');wwKey='';UI.dirty=1};
 const s0=BOG.soll;BOG.soll=function(){return GRA.waffe()?cnt('pfeil')>0:s0.call(this)};
 const a0=act;act=function(){if(!EGO.on||P.cd>0||P.roll>0||fliegt())return a0();
   if(wurfDa()){if(!GRA.darf())return;if(!GRA.an){GRA.an=1;GRA.z=0;SND.fx('ui')}return}
   const id=GRA.waffe();if(!id||schwimmt())return a0();const w=weapon();if(cnt(w.am)<=0)return GRA.klick(w);if(laedt(w))return;
   const n1=nearestMob,h1=harvestTarget,f=w.gr?GRA.punkt(w.rg):{x:P.x+Math.cos(EGO.yaw)*w.rg,y:P.y+Math.sin(EGO.yaw)*w.rg,z:S.fz,hp:1,max:1,m:{r:0,big:0}};
   // Die Kugel fliegt genau in Blickrichtung, nichts zieht sie zum Gegner. Vom Gegner bleibt nur Stockwerk und (bei Granaten) die Entfernung
   nearestMob=(r,see)=>{if(!see)return null;const e=n1(r,see);if(!e||e===PHBZ())return e||f;const d=w.gr?Math.max(24,hyp(e.x-P.x,e.y-P.y)):w.rg;f.x=P.x+Math.cos(EGO.yaw)*d;f.y=P.y+Math.sin(EGO.yaw)*d;f.z=e.z;if(ZIEL.e===e)ZIEL.e=f;return f};harvestTarget=()=>-1;try{return a0()}finally{nearestMob=n1;harvestTarget=h1}};
 const u0=update;update=function(dt){u0(dt);if(S&&P===S.p)GRA.takt(dt)};
 const e0=enter;enter=function(...a){GRA.L=[];GRA.an=0;return e0.apply(this,a)};
 const g0=EGO.geist;EGO.geist=function(...a){const r=g0.apply(this,a);for(const g of GRA.L){const D=dingM(IC[g.k]?g.k:'granate');this.rein(this.topf('d:'+g.k,D.g,D.s,{max:8}),this.dreh(g.ru?g.a:g.t*11,g.x/T,g.h+.02,g.y/T,.4))}return r}}
