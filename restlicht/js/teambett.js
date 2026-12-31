// Restlicht: Schlafsäcke im Team. Wer stirbt, kann auch im Schlafsack oder Bett eines Teamkollegen aufwachen, statt allein am Strand.
// Jeder schickt seine Liste (Nachricht tb), genutzt wird sie nur, solange beide im selben Team sind. Der Platz bleibt der des anderen.
'use strict';
const TBETT={l:new Map(),v:'',t:0,
  eigen(){if(S.wo)return[];return SCHLAF.liste().filter(b=>!(b[2]||0)).slice(0,6).map(b=>[b[0],b[1]||0])},
  sende(neu){if(!NET.n||!S||!S.p||!TEAM.ich())return;const l=this.eigen(),v=JSON.stringify(l);if(!neu&&v===this.v)return;this.v=v;NET.an({a:'tb',l})},
  setz(id,l){this.l.set(id,(Array.isArray(l)?l:[]).slice(0,6).filter(b=>Array.isArray(b)&&Number.isInteger(b[0])&&b[0]>=0&&b[0]<S.over.w*S.over.h&&Number.isInteger(b[1])&&b[1]>=0&&b[1]<9))},
  // Plätze der anderen, die wirklich noch stehen und nicht schon die eigenen sind
  da(){if(!NET.n||S.wo||!TEAM.ich())return[];const e=new Set(SCHLAF.liste().map(b=>b[0]+','+(b[1]||0))),r=[];for(const[id,s]of NET.sp)if(TEAM.im(id)){let n=0;for(const b of this.l.get(id)||[])if(n<2&&!e.has(b+'')&&SCHLAF.ist(b)){n++;r.push([s.name,b])}}return r.slice(0,3)},
  hin(b){const q=[P.bed,P.bedz,P.bedw],l=(P.sb||[]).map(x=>[...x]);SCHLAF.hin(b);[P.bed,P.bedz,P.bedw]=q;P.sb=l;SAVE.now(S)}};
{const k0=SCHLAF.knoepfe;SCHLAF.knoepfe=function(){const k=k0.call(this),l=TBETT.da();if(!l.length)return k;const o=l.map(([n,b])=>['Bei '+n+': '+this.name(b,this.ort),()=>TBETT.hin(b)]);
  if(k.length<2)return[...o,['Am Strand aufwachen',k[0][1]]];return[...k.slice(0,Math.min(4,k.length-1)),...o,k[k.length-1]]};
 const t0=SCHLAF.text;SCHLAF.text=function(){return TBETT.da().length?'':t0.call(this)};
 const r0=NET.rein;NET.rein=function(m,v){if(!m||m.a!=='tb')return r0.call(this,m,v);if(this.rolle==='host'){if(!v.da)return;TBETT.setz(v.id,m.l);this.weiter({a:'tb',w:v.id,l:TBETT.l.get(v.id)},v.id)}else TBETT.setz(m.w||1,m.l)};
 const s0=TEAM.setz;TEAM.setz=function(m){s0.call(this,m);setTimeout(()=>TBETT.sende(1),60)};
 const b0=NET.beginn;NET.beginn=function(...a){TBETT.l.clear();TBETT.v='';return b0.apply(this,a)};
 const f0=NET.fort;NET.fort=function(id){f0.call(this,id);TBETT.l.delete(id)};
 const u0=update;update=function(dt){u0(dt);if(NET.n&&(TBETT.t-=dt)<=0){TBETT.t=3;TBETT.sende()}}}
