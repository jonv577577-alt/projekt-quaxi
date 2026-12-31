// Restlicht: Wohin? Die Zielzeile nennt Entfernung und Himmelsrichtung, und beim Verwerter zeigt sie die Maschine selbst statt nur den Ort.
'use strict';
const WEGE={t:-9,z:null,g:null,
 // „180 m im Nordosten“, auf 20 m gerundet, damit die Zeile ruhig bleibt
 wo(x,y){const d=hyp(x-P.x,y-P.y)/T,a=Math.atan2(y-P.y,x-P.x);return Math.max(20,Math.round(d/20)*20)+'\u00a0m im '+FBH[(Math.round(a/(Math.PI/4))+8)%8]},
 meide:new Set(['camp','kraft','klinik','start']),
 teile(){return P.inv.reduce((a,e)=>a+(e&&I[e.i].teil?e.q:0),0)},
 // Nächste Maschine, möglichst nicht dort, wo Wachen oder der Spähpanzer stehen
 maschine(){if(this.g===S.gid&&S.play-this.t<1.5&&S.play>=this.t)return this.z;this.t=S.play;this.g=S.gid;const z=S.over,l=z.poi.filter(p=>!PRS.nicht.has(p.k)&&!this.meide.has(p.k)).map(p=>[hyp(p.x*T-P.x,p.y*T-P.y),p]).sort((a,b)=>a[0]-b[0]).slice(0,6);this.z=null;
  for(const[d,p]of l){let b=null,bd=1e9;const r=(p.r||6)+4;for(let y=p.y-r;y<=p.y+r;y++)for(let x=p.x-r;x<=p.x+r;x++){if(x<0||y<0||x>=z.w||y>=z.h||z.o[y*z.w+x]!==OID.verwerter)continue;const q=hyp(x*T+8-P.x,y*T+8-P.y);if(q<bd){bd=q;b={x:x*T+8,y:y*T+8,m:1}}}
   if(b){this.z=b;break}if(!(S.vwo||{})[p.x+','+p.y]&&d>330){this.z={x:p.x*T+8,y:p.y*T+8,m:0};break}}return this.z},
 ist:()=>!!S&&!S.in&&!S.wo&&curQ()[0].startsWith('Mach 3 Bauteile')};
{const g0=REN.goal;REN.goal=function(){const r=g0.call(this);if(!WEGE.ist()||r&&r.i==='ruck')return r;const m=WEGE.maschine();return m?{x:m.x,y:m.y,c:'#ff9a42'}:r};
 const w0=SRT.weiter;SRT.weiter=function(t){if(t.startsWith('Mach 3 Bauteile')){for(const k in S.vw||{})if(S.vw[k].e.length)return'Die Maschine läuft. Pass auf, der Lärm ist weit zu hören';const n=WEGE.teile(),f=3-(S.st.vwt||0),m=WEGE.maschine();if(n<f)return'Sammle Bauteile '+n+'/'+f+'. Sie stecken in Fässern und Kisten an der Straße';return m?'Der nächste Verwerter steht '+WEGE.wo(m.x,m.y):''}return w0.call(this,t)};
 const t0=SRT.text;SRT.text=function(q){const r=t0.call(this,q);if(r||!S||S.wo||S.in||!q[3]||q[3]==='herde')return r;const p=S.over.poi.find(p=>p.k===q[3]);if(!p||hyp(p.x*T-P.x,p.y*T-P.y)<((p.r||6)+6)*T)return r;const h=q[2]==='Auf der Karte markiert'?'':q[2];return(h?h+'. ':'')+WEGE.wo(p.x*T,p.y*T)}}
