// Restlicht: Ziele, die auf ein Ereignis warten, halten niemanden auf. Bis die Kiste oder der Abwurf kommt, steht das nächste machbare Ziel da.
'use strict';
const ZW={auf:[['Knack eine gesicherte Kiste',()=>!!S.zk],['Plündere einen Abwurf',()=>!!S.air],['Plündere eine Absturzstelle',()=>!!S.ab],['Wehre einen Überfall ab',()=>!!S.raz]],
 da(q){const a=this.auf.find(a=>q[0]===a[0]);return!a||a[1]()},
 // Vertretung nur, wenn das Ziel an der Reihe gerade nicht geht und der Spieler selbst keines gewählt hat
 statt(){if(!S||S.wo||wahlQ()||S.q>=Q.length||this.da(Q[S.q]))return null;for(let k=S.q+1;k<Q.length;k++){const q=Q[k];if((S.zd||[]).includes(q[0])||!this.da(q))continue;const[a,b]=q[1]();if(a<b)return q}return null}};
{const c0=curQ;curQ=function(){return ZW.statt()||c0()};
 let vor=null,wer=null;const q0=quest;quest=function(...a){q0.apply(this,a);if(!S||S.tp)return;
  // Das vertretende Ziel zählt sofort als geschafft, auch wenn es eigentlich noch nicht an der Reihe war
  if(vor&&wer===S.gid&&!ZW.da(Q[S.q]||[''])&&!(S.zd||[]).includes(vor[0])&&Q.indexOf(vor)>S.q){const[x,y]=vor[1]();if(x>=y){(S.zd=S.zd||[]).push(vor[0]);SND.fx('quest');UI.done(vor[0]);UI.dirty=1}}
  vor=ZW.statt();wer=S.gid}}
