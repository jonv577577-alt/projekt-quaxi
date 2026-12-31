// Restlicht: Eine neue Welt beginnt in der Luft. Man hängt am Fallschirm über der Insel, sieht Berge und Küste und landet am Startplatz.
'use strict';
const ANK={q:0,H:64,
 // Blickrichtung über den Startplatz hinweg zur schönsten Aussicht: dorthin, wo das Land am höchsten steht
 weg(x,y,H){const z=S.over;let b=null,bw=-1e9;for(let k=0;k<32;k++){const a=k/32*TAU,c=Math.cos(a),s=Math.sin(a);let L=H/2.45*5.6;while(L>50&&(x-c*L<6||y-s*L<6||x-c*L>z.w-6||y-s*L>z.h-6))L-=6;const X=x-c*L,Y=y-s*L;if(L<=50)continue;let w=0;for(let d=60;d<900;d+=20){const h=RL.h(x+c*d,y+s*d);if(x+c*d<8||y+s*d<8||x+c*d>z.w-8||y+s*d>z.h-8)break;w=Math.max(w,h*(1-d/1500))}/* nicht über einen Berg hinweg starten müssen */let m=0;for(let d=0;d<=L;d+=8)m=Math.max(m,RL.h(X+c*d,Y+s*d)-(H*(1-d/L)));w-=Math.max(0,m+12)*6;if(w>bw){bw=w;b={a,X,Y,v:L/(H/2.45*5.6)}}}return b},
 los(gast){if(document.documentElement.dataset.ankunft==='0'||!S||S.tp||S.in||S.wo||S.fz||!EGO.on||!EGO.da||NET.n&&!gast)return false;RL.takt();if(!RL.H||RL.S!==S.over)return false;const x=P.x/T,y=P.y/T,b=this.weg(x,y,this.H);if(!b)return false;
  this.zu=S.ank=[P.x,P.y];/* wer mitten im Flug schließt, wacht am Startplatz auf */FS.tempo=b.v;P.x=b.X*T;P.y=b.Y*T;EGO.yaw=P.ang=b.a;EGO.nick=-.2;SPR.h=this.H+RL.h(x,y)-RL.h(b.X,b.Y);SPR.v=-2.4;SPR.vx=SPR.vy=0;SPR.luft=1;FS.an=1;FS.q=1;FS.selbst=0;this.q=1;this.t=0;P.inv0=60;REN.first=1;EGO.neu=1;document.body.classList.add('ank');
  const v=$('vor');if(v){const p=v.querySelectorAll('p'),t=['Der Motor brennt.','Du springst.','Unter dir liegt die Insel.'];p.forEach((e,i)=>e.textContent=t[i]);v.classList.add('luft')}return true},
 ende(){if(!this.q)return;this.q=0;delete S.ank;FS.tempo=1;P.inv0=1.5;document.body.classList.remove('ank');SAVE.now(S);say('Gelandet. Schlag Holz und Steine, dann bau dir ein Werkzeug.')}};
// In der Luft zählt die wahre Höhe: Fällt der Hang unter einem ab, bleibt man oben, steigt er an, landet man früher
{let lx=null,ly=0;const luft=()=>{if(SPR.luft>0&&lx!==null&&!S.in&&!S.wo&&!S.fz&&hyp(P.x-lx,P.y-ly)<8*T){const d=RL.st(lx,ly,P.x,P.y);if(d)SPR.h=Math.max(SPR.h-d,Math.min(SPR.h,trittH()))}lx=P.x;ly=P.y};
 const h0=heliSprung;heliSprung=function(){const an=RL.da(),v=an?RL.unten():0,n=SPR.luft,r=h0();if(an&&!fliegt()&&SPR.luft>0&&!n){SPR.h=Math.max(2,SPR.h+v-RL.h(P.x/T,P.y/T));lx=null}return r};
 const s0=sprungTakt;sprungTakt=function(dt){if(ANK.q){P.inv0=Math.max(P.inv0,1);/* solange es noch schwarz ist, hängt man still in der Luft */const v=$('vor');ANK.t+=dt;if(v&&!v.hidden&&ANK.t<2.3){SPR.luft=Math.max(SPR.luft,.5);return}}s0(dt);luft();if(ANK.q&&(!FS.an||dead))ANK.ende()};
 const h1=EGO.hand;EGO.hand=function(dt){h1.call(this,dt);/* beide Hände halten die Leinen */if(FS.an&&this.ha)this.ha.visible=false};
 const o0=EGO.oben;EGO.oben=function(dt){if(FS.an){const X=this.x2;X.save();X.setTransform(1,0,0,1,0,0);X.clearRect(0,0,X.canvas.width,X.canvas.height);X.restore();return}o0.call(this,dt)};
 const u0=update;let z=0;update=function(dt){u0(dt);if((FS.an>0)!==z)document.body.classList.toggle('gleit',z=FS.an>0)};
 /* Auch wer zum ersten Mal auf einen Server kommt, springt ab */ANK.gast=()=>{try{if(ANK.los(1))a1()}catch(e){reportError(e);ANK.q=0}};const a1=auftakt;
 const p0=play;play=function(){if(S&&S.ank){const[x,y]=S.ank;delete S.ank;if(S.p&&x>0&&y>0){S.p.x=x;S.p.y=y}}ANK.q=0;FS.an=0;FS.tempo=1;document.body.classList.remove('ank');return p0.apply(this,arguments)};
 /* Ortsschilder erst nach der Landung */const b0=UI.big;UI.big=function(a,...q){if(ANK.q&&a!==S.name&&a!==weltName())return;return b0.call(this,a,...q)};
 const a0=auftakt;auftakt=function(){a0();try{ANK.los()}catch(e){reportError(e);ANK.q=0}}}
// Mit Freunden: Die anderen sehen, wie man springt, fällt und am Schirm hängt
{const a0=NET.an;NET.an=function(m,...r){if(m&&m.a==='p'&&m.w===this.id&&S&&!S.in&&!S.wo&&SPR.h>.4&&!fliegt())m.ho=[+SPR.h.toFixed(1),FS.an?1:0];return a0.call(this,m,...r)};
 const r0=NET.rein;NET.rein=function(m,v){const r=r0.call(this,m,v);if(!m||m.a!=='p')return r;const s=this.sp.get(this.rolle==='host'?v.id:m.w|0);if(s){const h=Array.isArray(m.ho)?m.ho:0;s.e.zho=h?clamp(+h[0]||0,0,400)*16:0;s.e.schirm=h&&h[1]&&!m.o?1:0;if(s.e.hoch===undefined)s.e.hoch=s.e.zho}return r};
 const u0=update;update=function(dt){u0(dt);if(NET.n)for(const s of NET.sp.values()){const e=s.e;if(e.zho===undefined)continue;e.hoch+=(e.zho-e.hoch)*(1-Math.exp(-dt*9));if(!e.zho&&e.hoch<1)e.hoch=0}};
 const g0=EGO.geist;EGO.geist=function(...a){const r=g0.apply(this,a);if(NET.n&&!S.in&&!S.wo&&!Z.lvl)try{for(const s of NET.sp.values()){const e=s.e;if(!e.schirm||e.weg||e.hp<=0||hyp(e.x-P.x,e.y-P.y)>400*T)continue;moebelM('gleitschirm').forEach((q,i)=>this.rein(this.topf('fsg'+i,q.g,q.s,{max:4}),this.dreh(-(e.ri||0),e.x/T,(e.hoch||0)/16-.1,e.y/T,1)))}}catch(e){reportError(e)}return r}}
