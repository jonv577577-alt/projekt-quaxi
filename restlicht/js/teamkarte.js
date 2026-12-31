// Restlicht: Wegpunkte im Team. Was ein Teamkollege auf der Karte markiert, steht auch auf der eigenen Karte und im Kompass.
// Nachricht tw = Liste [x, y, Farbe]; löschen kann sie nur, wer sie gesetzt hat.
'use strict';
const TWP={l:new Map(),v:'',t:0,
  sende(neu){if(!NET.n||!S||!TEAM.ich())return;const l=wpL().map(w=>[w.x,w.y,w.f%5]),v=JSON.stringify(l);if(!neu&&v===this.v)return;this.v=v;NET.an({a:'tw',l})},
  setz(id,l){const W=S.over,n=(Array.isArray(l)?l:[]).slice(0,WPMAX).filter(q=>Array.isArray(q)&&Number.isInteger(q[0])&&Number.isInteger(q[1])&&q[0]>=0&&q[1]>=0&&q[0]<W.w&&q[1]<W.h).map(q=>[q[0],q[1],(q[2]|0)%5<0?0:(q[2]|0)%5]),
    alt=new Set((this.l.get(id)||[]).map(q=>q[0]+','+q[1])),da=this.l.has(id),s=NET.sp.get(id);this.l.set(id,n);
    if(da&&s&&TEAM.im(id)&&n.some(q=>!alt.has(q[0]+','+q[1])))UI.toast(s.name+' hat etwas auf der Karte markiert')},
  da(){if(!NET.n||!TEAM.ich())return[];const r=[];for(const[id,s]of NET.sp)if(TEAM.im(id))for(const q of this.l.get(id)||[])r.push({n:s.name,x:q[0],y:q[1],f:q[2]});return r}};
{const k0=REN.kompass;REN.kompass=()=>{const l=k0();return wpDa()?[...l,...TWP.da().map(w=>({x:w.x*T+8,y:w.y*T+8,c:WPF[w.f],n:''}))]:l};
 const f0=karteFenster;karteFenster=function(){const h=f0(),l=wpDa()?TWP.da():[];if(!l.length)return h;const W=S.over;return h.replace('<i class="me"',l.map(w=>`<b class="wp te" style="left:${(w.x+.5)/W.w*100}%;top:${(w.y+.5)/W.h*100}%;--c:${WPF[w.f]}">${ESC(w.n)}</b>`).join('')+'<i class="me"')};
 const r0=NET.rein;NET.rein=function(m,v){if(!m||m.a!=='tw')return r0.call(this,m,v);if(this.rolle==='host'){if(!v.da)return;TWP.setz(v.id,m.l);this.weiter({a:'tw',w:v.id,l:TWP.l.get(v.id)},v.id)}else TWP.setz(m.w||1,m.l)};
 const s0=TEAM.setz;TEAM.setz=function(m){s0.call(this,m);setTimeout(()=>TWP.sende(1),90)};
 const b0=NET.beginn;NET.beginn=function(...a){TWP.l.clear();TWP.v='';return b0.apply(this,a)};
 const g0=NET.fort;NET.fort=function(id){g0.call(this,id);TWP.l.delete(id)};
 // Die Karte hält das Spiel an, darum gleich beim Setzen und Löschen senden
 const w1=wpSetz;wpSetz=function(...a){const r=w1.apply(this,a);TWP.sende();return r};const w2=wpWeg;wpWeg=function(...a){const r=w2.apply(this,a);TWP.sende();return r};
 const u0=update;update=function(dt){u0(dt);if(NET.n&&(TWP.t-=dt)<=0){TWP.t=1.5;TWP.sende()}}}
