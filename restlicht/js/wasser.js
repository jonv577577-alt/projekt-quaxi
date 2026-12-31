// Restlicht: Durchs Wasser waten, schwimmen und darüber springen. Die Tiefe folgt dem Abstand zum Ufer und wird nie gespeichert.
'use strict';
const WAS={d:0,t:0,st:0,not:0};
const wasGeht=()=>EGO.on&&!S.in&&!S.fz&&!dead&&!faehrt()&&!reitet()&&!sail()&&!(typeof MIT==='object'&&MIT.an)&&(!anDeck()||SPR.h>.05);
// 0 an Land, dann knietief, hüfttief, schwimmtief
function wasserTiefe(px,py){const x=px>>4,y=py>>4,W=(a,b)=>!inZ(a,b)||Z.g[idx(a,b)]===G.WATER&&!deck(idx(a,b));if(!inZ(x,y)||!W(x,y))return 0;for(let r=1;r<3;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(!W(x+a,y+b))return r===1?.36:.78;return 1.3}
const schwimmt=()=>WAS.d>1&&SPR.h<=.05;
{const s0=solidAt;solidAt=function(px,py,mob){const r=s0(px,py,mob);if(!r||mob||SPR.wer!==P||!WAS.an)return r;const x=px>>4,y=py>>4;if(!inZ(x,y))return r;const i=idx(x,y),o=O[Z.o[i]];return Z.g[i]===G.WATER&&!deck(i)&&!(o&&o.so)?false:r};
 const m0=move;move=function(e,dx,dy,r,m){if(e!==P||!S||!wasGeht())return m0(e,dx,dy,r,m);const v=SPR.h>.05?1:WAS.d>1?.5:WAS.d>.6?.6:WAS.d>.1?.78:1,w=SPR.wer;SPR.wer=P;WAS.an=1;try{return m0(e,dx*v,dy*v,r,m)}finally{SPR.wer=w;WAS.an=0}};
 const u0=update;update=function(dt){u0(dt);if(!P||!S||dead||!wasGeht()){WAS.d=0;/* in der Ansicht von oben gibt es kein Schwimmen: ans Ufer setzen */if(P&&S&&!dead&&!EGO.on&&!S.in&&!S.fz&&!faehrt()&&!sail()&&!reitet()&&inZ(P.x>>4,P.y>>4)&&Z.g[idx(P.x>>4,P.y>>4)]===G.WATER&&!deck(idx(P.x>>4,P.y>>4)))unstick(P,4);return}const t=SPR.h>.05?0:wasserTiefe(P.x,P.y);if(t>.1&&WAS.d<.06){SND.fx('splash');for(let k=0;k<7;k++)part(P.x+Math.random()*8-4,P.y,'#bfe3ee',34,.5)}WAS.d+=(t-WAS.d)*Math.min(1,dt*5);if(t<=0&&WAS.d<.03)WAS.d=0;if(!t)return;
  P.nass=Math.min(100,(P.nass||0)+dt*(t>1?40:t>.5?16:5));if(P.mov&&(WAS.st-=dt)<=0){WAS.st=t>1?.75:.42;SND.noise(t>1?.34:.18,t>1?620:1050,{v:t>1?.12:.08,to:t>1?300:520});if(t<1)part(P.x,P.y,'#cfeaf2',26,.35)}
  if(t>1){P.stam=Math.max(0,P.stam-dt*(P.mov?33:26));if(!S.schwN){S.schwN=1;UI.big('Du schwimmst','Das kostet Ausdauer. Ist sie leer, gehst du unter.')}if(P.stam<=0){P.hp-=dt*6;if((WAS.not-=dt)<=0){WAS.not=1.6;P.fl=.15;flash=.25;SND.fx('hurt');say('Du gehst unter! Schwimm ans Ufer')}UI.bars=1;if(P.hp<=0)die('Ertrinken')}}};
 const a0=act;act=function(){if(EGO.on&&S&&!dead&&schwimmt()){if((WAS.not-=.02)<=0){WAS.not=1;say('Beim Schwimmen hast du keine Hand frei')}return}return a0()};
 const h0=EGO.hand;EGO.hand=function(dt){h0.call(this,dt);if(!WAS.d)return;const w=WAS.d>1;this.k.position.y-=Math.max(0,WAS.d-.28)-(w?Math.sin(REN.t*2.1)*.045:0);if(w)this.k.rotation.z+=Math.sin(REN.t*1.5)*.012;if(WAS.d>.95)this.ha.visible=false}}
