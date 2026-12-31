// Restlicht: Losziehen, einsammeln, heil nach Hause bringen. Das Spiel merkt, was du von einer Tour mitbringst, und sagt es dir, wenn du es weggeschlossen hast.
'use strict';
const TOUR={t:0,WEG:26*T,DA:7*T,
 zahl(){const o={};for(const e of P.inv)if(e)o[e.i]=(o[e.i]||0)+e.q;return o},
 // Zuhause ist der Schlafsack, solange er noch steht
 heim(){if(P.bed==null||P.bedz||P.bedw)return null;const z=S.over,o=O[z.o[P.bed]];return o&&o.use==='bed'?{x:P.bed%z.w*T+8,y:(P.bed/z.w|0)*T+8}:null},
 // Was ist dazugekommen? Wertvollstes zuerst
 plus(a,b){return Object.keys(b).filter(k=>I[k]&&b[k]>(a[k]||0)).map(k=>[k,b[k]-(a[k]||0)]).sort((p,q)=>wertVon(q[0])*q[1]-wertVon(p[0])*p[1])},
 wert(l){return l.reduce((s,[k,q])=>s+wertVon(k)*q,0)},
 text(l){return l.slice(0,3).map(([k,q])=>mzahl(q,I[k].n)).join(', ')+(l.length>3?' und mehr':'')},
 takt(dt){if((this.t-=dt)>0)return;this.t=.7;if(dead||S.tp||S.wo||S.in||NET.n)return;const h=this.heim(),u=S.tour;if(!h){if(u&&!u.z)delete S.tour;return}
  const d=hyp(P.x-h.x,P.y-h.y);
  if(!u||u.z){if(d>this.WEG)S.tour={a:this.zahl(),t:Math.round(S.play)};return}
  const l=this.plus(u.a,this.zahl());
  if(d>this.DA){if(!u.w&&d>this.WEG&&this.wert(l)>wertVon('schrott')*90){u.w=1;UI.toast('Du trägst viel bei dir. Bring es heim, bevor es jemand holt.')}return}
  if(S.play-u.t<45||!l.length){delete S.tour;return}
  u.z=1;u.l=l;u.m=Math.max(1,Math.round((S.play-u.t)/60));UI.toast('Zurück mit '+this.text(l)+'. Schließ es weg!')},
 // Beim Schließen einer eigenen Kiste: Was von der Tour liegt jetzt drin?
 weg(vor){const u=S.tour;if(!u||!u.z)return;const n=this.zahl(),r=[];for(const q of u.l){const k=q[0],g=Math.min(q[1],(vor[k]||0)-(n[k]||0));if(g>0){r.push([k,g]);q[1]-=g}}if(!r.length)return;u.l=u.l.filter(q=>q[1]>0);
  r.sort((p,q)=>wertVon(q[0])*q[1]-wertVon(p[0])*p[1]);u.s=(u.s||0)+this.wert(r);const st=S.st;if(!u.g){u.g=1;st.touren=(st.touren||0)+1}
  const best=u.s>(st.tourB||0)&&st.touren>1;if(u.s>(st.tourB||0))st.tourB=Math.round(u.s);
  SND.fx('quest');UI.toast('In Sicherheit: '+this.text(r)+(best?'. Deine beste Tour bisher!':''));if(!u.l.length)delete S.tour}};
{const u0=update;update=function(dt){u0(dt);TOUR.takt(dt)};
 const o0=UI.open;UI.open=function(p,a,...r){const x=o0.call(this,p,a,...r);if(p==='box'&&O[Z.o[a]]?.box==='own')TOUR.vor=TOUR.zahl();return x};
 const c0=UI.close;UI.close=function(...a){const w=this.p==='box'&&TOUR.vor;c0.apply(this,a);if(w){TOUR.vor=null;if(S&&P&&!dead)TOUR.weg(w)}};
 const d0=die;die=function(...a){const v=S.tour;d0.apply(this,a);if(v&&dead)delete S.tour}}
