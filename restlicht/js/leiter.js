// Restlicht: Leitern. An jede Wand stellen und ohne Knopf klettern: nach vorn hoch, zurück runter, Springen lässt los.
// Reicht die Wand über zwei Stockwerke, wächst die Leiter mit. z.tr merkt sich wie bei Treppen, an welcher Seite die Wand steht.
'use strict';
ob('wleiter',{n:'Leiter',hp:140,bd:{holz:10,stoff:2},st:1,d:'An eine Wand stellen und hinaufklettern, auch von außen aufs Dach. Hochdrücken: hinauf. Zurück: hinunter. Springen: loslassen.'});
BUILDS.push('wleiter');{const g=BGRUPPEN.find(g=>g[0]==='Haus');if(g)g[1].push('wleiter')}
const LEI={an:0,frei:0,los:0,w:0,l:null},LTOP=.12;
const lWand=o=>!!o&&(dZu(o)||o.win);
// Seite mit der Wand: gemerkt, sonst die Blickrichtung, sonst die erste, an der eine steht
function lRicht(z,i,vor){const j=d=>i+TRI[d][0]+TRI[d][1]*z.w,m=z.tr&&z.tr[i];if(m!=null&&lWand(O[z.o[j(m)]]))return m;if(vor!=null&&lWand(O[z.o[j(vor)]]))return vor;for(let d=0;d<4;d++)if(lWand(O[z.o[j(d)]]))return d;return-1}
// Wie viele Stockwerke hoch? 0 heißt: keine Wand oder etwas ist darüber gebaut
function lHoehe(f,i,d){if(d<0)return 0;const j=i+TRI[d][0]+TRI[d][1]*S.over.w;let n=0;for(;n<2&&f+n<=etagen();n++){const z=zone(f+n);if(n&&z.g[i]!==G.VOID||!lWand(O[z.o[j]])||DR_.some(r=>r.f===f+n&&r.reg.has(i)))break}const u=f+n<=etagen()&&n?zone(f+n):null;return u&&u!==zone(f)&&u.g[i]!==G.VOID?0:n}
// Oberkante: die Mauerkrone, an der Giebelseite die Dachfläche darüber
function lOben(f,i,d,n){const W=S.over.w,j=i+TRI[d][0]+TRI[d][1]*W;let h=(f+n)*EH;for(const r of DR_)if(r.f===f+n-1&&r.T.has(j))h=Math.max(h,dachH(r,(j%W)*T+8,(j/W|0)*T+8));return h}
function leiterBei(){if(S.in||S.wo||!S.over)return null;const x=P.x>>4,y=P.y>>4;if(!inZ(x,y))return null;const i=idx(x,y),A=hoeheP();for(let f=clamp(Math.floor((A+.3)/EH),0,etagen());f>=0;f--){const z=zone(f);if(O[z.o[i]]?.id!=='wleiter')continue;const d=lRicht(z,i),n=lHoehe(f,i,d);if(!n)return null;const o=lOben(f,i,d,n);return A>o+.4?null:{f,i,d,b:f*EH,o}}return null}
// Ein Takt an der Leiter; wahr, solange man daran hängt
function leiterTakt(dt){LEI.los=Math.max(0,LEI.los-dt);const l=LEI.los>0||P.roll>0?null:leiterBei();LEI.l=l;if(LEI.frei&&hoeheP()<=trittH()+.02)LEI.frei=0;if(!l){LEI.an=0;return false}let A=hoeheP();const q=SPR.vx*TRI[l.d][0]+SPR.vy*TRI[l.d][1];
  if(!LEI.an){if(!(q>.35&&A<l.o-.02||!LEI.frei&&A>l.b+.5&&SPR.v<=0&&A>trittH()+.05))return false;LEI.an=1;LEI.frei=0;SND.noise(.07,500,{v:.1,to:260})}
  const v=(q>.22?2.5*q:q<-.22?3*q:0)*(P.bein?.45:1),A0=A;A=clamp(A+v*dt,l.b,l.o);LEI.w+=Math.abs(A-A0);if(LEI.w>.5){LEI.w=0;SND.schritt()}
  SPR.v=0;SPR.luft=0;SPR.s=0;SPR.h=A-(S.fz||0)*EH;etageStill(clamp(Math.floor((A+.3)/EH),0,etagen()));if(Math.abs(SPR.h)<1e-6)SPR.h=0;/* Unter der Luke steht ein Möbel: daneben absteigen statt hinein */if(A<A0&&klemmt()){freiRuecken();if(!klemmt()){LEI.an=0;LEI.los=.35;return true}}if(A<=l.b&&q<=.22)LEI.an=0;return true}
function leiterLos(){const d=LEI.l?LEI.l.d:0;LEI.an=0;LEI.los=.35;LEI.frei=1;SPR.v=2.2;SPR.luft=.2;SPR.vx=-TRI[d][0];SPR.vy=-TRI[d][1];SND.noise(.08,900,{v:.07,to:1500});return true}
{const s0=sprungTakt;sprungTakt=function(dt){if(dead||faehrt()||reitet()||sail()||!EGO.on||paused){LEI.an=0;return s0(dt)}if(!leiterTakt(dt))s0(dt)};
const m0=move;move=function(e,dx,dy,r,m){if(e!==P||!LEI.an||!LEI.l||!EGO.on)return m0(e,dx,dy,r,m);const l=LEI.l,[a,b]=TRI[l.d],q=dx*a+dy*b,A=hoeheP(),frei=q>0?A>=l.o-LTOP:A<=l.b+.12;
  // Hängt man, zieht es einen in die Mitte der Leiter; erst oben oder unten geht es wieder weg
  const X=(l.i%S.over.w)*T+8,Y=(l.i/S.over.w|0)*T+8,k=.18;if(!frei){dx=a?0:(X-P.x)*k;dy=a?(Y-P.y)*k:0;if(a)dx=(X+a*2-P.x)*k;else dy=(Y+b*2-P.y)*k}return m0(e,dx,dy,r,m)};
// Über dem Erdgeschoss ohne zweite Etage: Mauerkrone und Dach tragen, Möbel darunter stehen nicht im Weg
const s1=solidAt;solidAt=function(px,py,mob){if(!mob&&EGO.on&&SPR.wer===P&&!S.in){const x=px>>4,y=py>>4,A=hoeheP(),t=etagen();if(inZ(x,y)&&A>=(t+1)*EH-.35){const o=O[zone(t).o[idx(x,y)]];if(!o||!o.big)return false}}return s1(px,py,mob)};
const g0=ghost;ghost=function(){const r=g0();if(r&&build&&build.id==='wleiter'&&!r.rep){r.t='Leiter aufstellen';if(r.ok){const d=lRicht(Z,r.i,blickR());r.d=d;if(d<0){r.ok=false;r.why='Die Leiter braucht eine Wand zum Anlehnen'}else if(S.wo||!lHoehe(S.fz||0,r.i,d)){r.ok=false;r.why='Darüber ist kein Platz zum Hinaufklettern'}}}return r};
const d0=doBuild;doBuild=function(){const g=build&&build.id==='wleiter'&&ghost(),ok=g&&g.ok&&!g.rep;d0();if(ok&&O[Z.o[g.i]]?.id==='wleiter'){(Z.tr=Z.tr||{})[g.i]=g.d;if(EGO.da)EGO.schmutz(g.i);if(!S.heL){S.heL=1;say('Lauf gegen die Leiter, dann kletterst du')}}}}
MOEBB.wleiter=o=>{const h=EH+.32,z=-.4;for(const s of[-1,1]){o.r([s*.25,0,z+.06],[s*.235,h,z],.034,.03,'#8a6340',8,o.A);o.ku?.([s*.235,h,z],[.032,.02,.032],null,6)}for(let y=.24;y<h-.06;y+=.3)o.r([-.26,y,z+.06-y*.022],[.26,y,z+.06-y*.022],.022,.022,'#b08653',7,o.A);for(const y of[.54,1.44,2.34,2.94])for(const s of[-1,1])o.m(s*.25-.045,y-.03,z+.015-y*.022,s*.25+.045,y+.03,z+.105-y*.022,'#cbb489',.012)};
{const b0=gartenBilder;gartenBilder=function(){b0();const c=cv(20,32);R(c,5,1,2,30,'#a87748');R(c,13,1,2,30,'#7d5535');for(let y=4;y<30;y+=4){R(c,6,y,8,2,'#c99a6a');R(c,6,y+1,8,1,'#8a5f3a')}SP.wleiter=[outline(c)]}}
{const d0=EGO.ding;EGO.ding=function(o,z,i,x,y,y0,...r){d0.call(this,o,z,i,x,y,y0,...r);if(o.id==='wleiter'&&!S.in){const f=z===S.over?0:(S.ups||[]).indexOf(z)+1;const d=lRicht(z,i),n=lHoehe(f,i,d);if(n>1)d0.call(this,o,z,i,x,y,y0+EH,...r);if(n){const u=lOben(f,i,d,n)-(f+n)*EH;if(u>.3)d0.call(this,o,z,i,x,y,y0+(n-1)*EH+Math.ceil(u/.3)*.3,...r)}}}}
// Einrasten: Zeigt man auf eine Wand oder in ihre Nähe, stellt sich die Leiter von selbst davor
{const z0=EGO.zielFeld;EGO.zielFeld=function(){if(!build||build.id!=='wleiter')return z0.call(this);const r=this.zielRoh(),c=Math.cos(this.yaw),q0=Math.sin(this.yaw),w=hyp(r[0]-P.x/T,r[1]-P.y/T);for(let k=.2;k<w+.6;k+=.15){const x=P.x/T+c*k,y=P.y/T+q0*k;if(inZ(x|0,y|0)&&lWand(O[Z.o[idx(x|0,y|0)]])){r[0]=x-c*.4;r[1]=y-q0*.4;break}}const a=Math.floor(r[0]),b=Math.floor(r[1]),v='L'+(r[0]*4|0)+','+(r[1]*4|0)+','+S.fz+','+(this.yaw*4|0);if(this.zv===v&&this.zz>REN.t)return this.zf;let f=[a,b],m=1e9;const px=P.x/T,py=P.y/T;for(let y=-2;y<3;y++)for(let x=-2;x<3;x++){const X=a+x,Y=b+y;if(!inZ(X,Y))continue;const d=hyp(X+.5-r[0],Y+.5-r[1])+.35*hyp(X+.5-px,Y+.5-py);if(d>=m||!los(P.x,P.y,X*T+8,Y*T+8))continue;const q=pruef(X,Y);if(q&&(q.ok||q.d>=0&&!q.why)){m=d;f=[X,Y]}}this.zv=v;this.zz=REN.t+.2;return this.zf=f}}
