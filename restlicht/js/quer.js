// Restlicht: Das Spiel wird quer gespielt. Hochkant am Handy erscheint nur der Hinweis, das Spiel wartet so lange (mit Freunden läuft es weiter).
'use strict';
const DREH={an:false,
  hoch:()=>innerHeight>innerWidth&&Math.min(innerWidth,innerHeight)<600&&document.documentElement.dataset.hoch!=='1',
  pruef(){const h=this.hoch();if(h===this.an)return;this.an=h;$('dreh').hidden=!h;if(h){IN.x=IN.y=0;IN.act=IN.fix=false;if(S&&$('title').hidden&&!S.tp)SAVE.now(S)}}};
{const u0=update;update=function(dt){if(DREH.an&&!NET.n)return;return u0(dt)};
 for(const e of['resize','orientationchange'])addEventListener(e,()=>{DREH.pruef();setTimeout(()=>DREH.pruef(),350)});
 // Android darf das Querformat festhalten, das iPhone erlaubt es Webseiten nicht
 addEventListener('click',()=>{try{const p=screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape');p&&p.catch&&p.catch(()=>{})}catch{}},{once:true});
 DREH.pruef()}
