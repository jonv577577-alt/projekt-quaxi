// Restlicht: Abbauen. Jeder Schlag bringt etwas ein, der letzte am meisten. Ein Treffpunkt wandert über Stamm und Fels: Wer ihn trifft, schlägt doppelt so stark.
'use strict';
const TREFF={i:-1,z:null,a:0,h:1,n:0,t:0,bl:0};
const ABTEIL=.6; // Anteil, der schon während des Schlagens in den Rucksack kommt
const hatTreff=o=>!!(o&&o.tl&&!o.st&&!o.wall&&(o.hp||0)>=8);
// Die Menge steht je Stelle fest: So geht auch nach dem Neuladen nichts verloren und nichts entsteht doppelt
function ernteMenge(i,n,a,b){return a+Math.floor(hash(i%Z.w+(S.seed%89),(i/Z.w|0)+(S.wo||0)*31,211+n)*(b-a+1))}
const ernteBisher=(i,n,a,b,f)=>Math.floor(ernteMenge(i,n,a,b)*ABTEIL*clamp(f,0,1)+1e-6);
function ernteTeil(i,o,h0,h1){if(!o.tl||!o.hp)return;let da=0;const f0=1-h0/o.hp,f1=1-h1/o.hp;o.dr.forEach(([k,a,b],n)=>{const q=ernteBisher(i,n,a,b,f1)-ernteBisher(i,n,a,b,f0);if(q>0){da=1;add(k,q);ernteZahl(k,q)}});if(da)quest();
  if(stufeVon(h0/o.hp)!==stufeVon(h1/o.hp)&&schrumpft(o)&&EGO.on)EGO.neu=1}
function ernteZahl(k,q){if(k==='holz')S.st.wood+=q;if(k==='kohle')S.st.kohle=(S.st.kohle||0)+q}
const schrumpft=o=>['rock','ore','titanerz','obsid','eisblock','meteor'].includes(o.id),stufeVon=q=>q>.75?0:q>.5?1:q>.25?2:3,ernteGr=(o,hp)=>hp==null||!schrumpft(o)?1:[1,.88,.76,.63][stufeVon(hp/o.hp)];
// ---------- Treffpunkt ----------
function treffNeu(i,o){const x=i%Z.w,y=i/Z.w|0,b=Math.atan2(P.y-(y*T+8),P.x-(x*T+8)),alt=TREFF.i===i&&TREFF.z===Z?TREFF.h:null,baum=!!o.big||o.tl==='axe';TREFF.i=i;TREFF.z=Z;TREFF.a=b+(Math.random()-.5)*(baum?.9:1.3);let h=baum?.95+Math.random()*.75:.42+Math.random()*.36;if(alt!=null&&Math.abs(h-alt)<.16)h=alt+(alt>(baum?1.3:.48)?-.2:.2);TREFF.h=h;TREFF.t=REN.t}
function treffOrt(i,o){const x=i%Z.w,y=i/Z.w|0,r=o.big?.27:o.tl==='axe'?.3:.42*ernteGr(o,Z.hp[i]);return[(x+.5+(hash(x,y,7)*5-2)/16+Math.cos(TREFF.a)*r)*T,(y+.5+Math.sin(TREFF.a)*r)*T,S.fz*EH+TREFF.h*ernteGr(o,Z.hp[i])]}
function treffZiel(){if(!EGO.on||dead||build||UI.p)return null;const i=harvestTarget();if(i<0)return null;const o=O[Z.o[i]];if(!hatTreff(o)||Z.hp[i]==null)return null;const t=toolFor(o.tl);if(!t||o.min&&t.pw<o.min)return null;
  const b=Math.atan2(P.y-((i/Z.w|0)*T+8),P.x-(i%Z.w*T+8)),w=Math.abs(((TREFF.a-b+Math.PI*3)%TAU+TAU)%TAU-Math.PI);if(TREFF.i!==i||TREFF.z!==Z||w>1.15){if(TREFF.i!==i||TREFF.z!==Z)TREFF.n=0;treffNeu(i,o)}return{i,o}}
// Am Handy großzügig: ein Kreis um die Bildmitte
function treffSitzt(i,o){if(TREFF.vor===i+1)return true;const z=treffZiel();if(!z||z.i!==i)return false;const p=EGO.punkt(...treffOrt(i,o));return!!p&&hyp(p[0]-innerWidth/2,p[1]-innerHeight/2)<Math.max(34,Math.min(innerWidth,innerHeight)*.105)}
{const h0=hitObj;hitObj=function(i,o,pw,X,Y){const gut=hatTreff(o)&&treffSitzt(i,o);if(gut){TREFF.n++;TREFF.bl=REN.t;pw*=2;SND.tone(620*Math.pow(1.06,Math.min(TREFF.n,12)),.11,{v:.16,w:0});burst(X,Y-8,o.tl==='axe'?['#ffe9b0','#e0b070']:['#fff2c0','#ffc860','#ffffff'],7,85)}else if(hatTreff(o))TREFF.n=0;h0(i,o,pw,X,Y);if(gut&&O[Z.o[i]]===o)treffNeu(i,o)}}
{const o0=EGO.oben;EGO.oben=function(dt){o0.call(this,dt);const z=treffZiel();if(!z)return;const o=z.o,q=treffOrt(z.i,o),p=this.punkt(...q);if(!p)return;const X=this.x2,d=Math.max(.7,hyp(q[0]-P.x,q[1]-P.y)/T),r=clamp(innerHeight*.05/d,9,30),e=clamp((REN.t-TREFF.t)/.16,0,1),pu=1+Math.sin(REN.t*6)*.06;X.save();X.translate(p[0],p[1]);X.scale(e*pu,e*pu);X.lineCap='round';
  if(o.tl==='axe'){if(SKR.ist){X.restore();return}X.rotate(.12);for(const[w,c]of[[r*.5,'#3a0d08aa'],[r*.3,'#e8402c'],[r*.1,'#ff9a7c']]){X.lineWidth=w;X.strokeStyle=c;X.beginPath();X.moveTo(-r*.62,-r*.62);X.lineTo(r*.62,r*.62);X.moveTo(r*.62,-r*.62);X.lineTo(-r*.62,r*.62);X.stroke()}}
  else{const g=X.createRadialGradient(0,0,0,0,0,r*1.25);g.addColorStop(0,'rgba(255,250,220,.95)');g.addColorStop(.22,'rgba(255,220,130,.6)');g.addColorStop(1,'rgba(255,200,90,0)');X.fillStyle=g;X.beginPath();X.arc(0,0,r*1.25,0,TAU);X.fill();X.rotate(REN.t*.9);X.fillStyle='#fffdf2';X.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,R=k%2?r*.14:r*.85;X.lineTo(Math.cos(a)*R,Math.sin(a)*R)}X.closePath();X.fill()}
  X.restore()}}
