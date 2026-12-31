// Restlicht: eigene Wegpunkte. Im Spielbild stehen nur noch sie im Kompass; Zuhause, Orte und Ereignisse zeigt allein die Karte.
'use strict';
const WPF=['#ffcf5a','#6fc3ff','#8fe07a','#ff8f6a','#d79bf0'],WPMAX=5;
const wpL=()=>{const l=S&&S.wp;return Array.isArray(l)?l.filter(w=>w&&Number.isFinite(w.x)&&Number.isFinite(w.y)):[]};
const wpDa=()=>!!(S&&!S.wo&&!(Z&&Z.lvl));
// Was der Kompass zeigt
REN.kompass=()=>wpDa()?wpL().map(w=>({x:w.x*T+8,y:w.y*T+8,c:WPF[w.f%5],n:''})):[];
function wpSetz(x,y){const l=S.wp=wpL(),W=S.over;x=clamp(Math.round(x),0,W.w-1);y=clamp(Math.round(y),0,W.h-1);if(l.length>=WPMAX)l.shift();const f=[0,1,2,3,4].find(k=>!l.some(w=>w.f===k))??0;l.push({x,y,f});SND.fx('ui');SAVE.now(S);return l.at(-1)}
function wpWeg(i){S.wp=wpL().filter((_,k)=>k!==i);SND.fx('ui');SAVE.now(S)}
// Zuhause: das Bett oder der Schlafsack, sonst der Werkzeugschrank
const wpHeim=()=>{if(P.bed!=null&&!P.bedw)return[P.bed%S.over.w,P.bed/S.over.w|0];const s=typeof schraenke==='function'&&schraenke()[0];return s&&Number.isFinite(s.x)?[s.x,s.y]:null};
{const pr=(v,w)=>v/w*100;
 const k0=karteFenster;karteFenster=function(){let h=k0();if(!wpDa())return h;const W=S.over,heim=wpHeim(),l=wpL(),
   a=(heim?`<span class="heim" data-r="0" style="left:${pr(heim[0]+.5,W.w)}%;top:${pr(heim[1]+.5,W.h)}%">Zuhause</span>`:'')+l.map((w,i)=>`<b class="wp" data-wp="${i}" style="left:${pr(w.x+.5,W.w)}%;top:${pr(w.y+.5,W.h)}%;--c:${WPF[w.f%5]}">${Math.round(hyp(w.x*T+8-P.x,w.y*T+8-P.y)/T)} m</b>`).join('');
  h=h.replace('<i class="me"',a+'<i class="me"');const z=REN.goal(),leiste=`<div class="row wpl">${z?'<button data-a="wp:z">Aufgabe markieren</button>':''}${heim?'<button data-a="wp:h">Zuhause markieren</button>':''}${l.length?'<button data-a="wp:x">Wegpunkte löschen</button>':''}</div>`;
  const gr=h.includes('<div class="gkz">');if(gr)h=h.replace('<div class="gkz">',leiste+'<div class="gkz">');return h.replace(/<p class="dim">[^]*?<\/p>$/,`${gr?'':leiste}<p class="dim">Tippe auf die Karte, um einen Wegpunkt zu setzen. Er steht dann mit Entfernung im Kompass. Noch einmal antippen löscht ihn.</p>`)};
 const a0=UI.act;UI.act=function(a){if(!/^wp:/.test(a))return a0.call(this,a);const k=a.slice(3);if(k==='x'){S.wp=[];SND.fx('ui');SAVE.now(S)}else{const q=k==='h'?wpHeim():(g=>g&&[g.x/T-.5,g.y/T-.5])(REN.goal());if(q&&!wpL().some(w=>hyp(w.x-q[0],w.y-q[1])<2))wpSetz(q[0],q[1])}wpNeu()};
 // Neu zeichnen, ohne dass die Karte wegspringt
 function wpNeu(){const s=$('sheet').scrollTop,m=kzM;UI.render();kzM=m;if(m)karteHin(m);$('sheet').scrollTop=s}
 $('sheet').addEventListener('click',e=>{if(UI.p!=='map'||!wpDa())return;const m=e.target.closest('.gki,.map:not(.gk)');if(!m||e.target.closest('button'))return;const r0=m.getBoundingClientRect(),r={left:r0.left+m.clientLeft,top:r0.top+m.clientTop,width:m.clientWidth,height:m.clientHeight},W=S.over,l=wpL();
  // Knapp daneben zählt auch: Fingerspitzen sind breit
  let b=-1,bd=24;l.forEach((w,i)=>{const d=hyp(r.left+(w.x+.5)/W.w*r.width-e.clientX,r.top+(w.y+.5)/W.h*r.height-e.clientY);if(d<bd){bd=d;b=i}});
  const ux=(e.clientX-r.left)/r.width,uy=(e.clientY-r.top)/r.height;if(b<0&&(ux<0||uy<0||ux>1||uy>1))return;/* neben der Karte */
  if(b>=0)wpWeg(b);else wpSetz((e.clientX-r.left)/r.width*W.w-.5,(e.clientY-r.top)/r.height*W.h-.5);wpNeu()})}
