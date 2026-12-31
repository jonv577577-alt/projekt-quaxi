// Restlicht: Klänge nach dem Vorbild echter Körper. Holz, Stein und Metall schwingen in ihren eigenen Tönen aus, Schüsse haben Knall, Druck und Nachhall,
// Infizierte bekommen eine Kehle mit Stimmbändern und Rachen. Jeder Klang wird einmal in mehreren Fassungen berechnet und dann nur noch abgespielt.
'use strict';
const PROBE=new Map(),PROBW=[],PSR=32000;
const PZ=(a,b)=>a+Math.random()*(b-a);
// Schwingkreis: Ton f, Breite b
function schwinger(f,b){let y1=0,y2=0,a,r2,g;const s={ein(f,b){const r=Math.exp(-Math.PI*b/PSR);a=2*r*Math.cos(TAU*f/PSR);r2=r*r;g=(1-r)*Math.sqrt(1-2*r*Math.cos(2*TAU*f/PSR)+r*r)*1.6},q(x){const y=x*g+a*y1-r2*y2;y2=y1;y1=y;return y}};s.ein(f,b);return s}
function glatt1(f){let l=0,k=1-Math.exp(-TAU*f/PSR);return{ein(f){k=1-Math.exp(-TAU*f/PSR)},q(x){return l+=(x-l)*k}}}
// Ausschwingende Eigentöne: [Ton, Dauer, Stärke]
function eigen(d,L,w=0){for(const[f0,t0,v]of L){const f=f0*PZ(.94,1.06),t=t0*PZ(.85,1.15),p=PZ(0,.6),o=w*PSR|0,n=Math.min(d.length-o,t*7*PSR|0);for(let i=0;i<n;i++){const q=i/PSR;d[o+i]+=Math.sin(TAU*f*q+p)*Math.exp(-q/t)*v*Math.min(1,i/12)}}}
function stoss(d,w,t,v,hell,tief=0){const o=w*PSR|0,n=Math.min(d.length-o,t*8*PSR|0),l=glatt1(hell),h=glatt1(tief||20);for(let i=0;i<n;i++){let x=l.q(Math.random()*2-1);if(tief)x-=h.q(x);d[o+i]+=x*Math.exp(-i/PSR/t)*v}}
const PMACH={
  // Axt in Holz: kurzer Biss, dumpfer Stamm, nachfallende Splitter
  holz:[.5,4,d=>{stoss(d,0,.0025,1.1,9000,900);stoss(d,0,.018,.9,1100);eigen(d,[[118,.055,.8],[196,.05,.75],[318,.036,.5],[505,.024,.34],[840,.014,.24],[1420,.008,.16]]);for(let k=0,n=PZ(4,9)|0;k<n;k++)stoss(d,PZ(.03,.26),PZ(.0015,.005),PZ(.04,.16),7000,1500)}],
  stein:[.55,4,d=>{stoss(d,0,.0012,1.4,13000,2500);stoss(d,0,.022,.55,2600,300);eigen(d,[[152,.03,.5],[1310,.016,.3],[2170,.02,.3],[3420,.015,.24],[4980,.01,.18],[7100,.006,.12]]);for(let k=0,n=PZ(4,10)|0;k<n;k++){const w=.06+Math.random()*Math.random()*.4;stoss(d,w,PZ(.0008,.003),PZ(.05,.2),12000,2200);eigen(d,[[PZ(1800,4600),.006,.07]],w)}}],
  metall:[1.1,4,d=>{stoss(d,0,.001,1.1,13000,2500);stoss(d,0,.012,.4,3000);eigen(d,[[287,.16,.32],[291,.13,.2],[713,.2,.3],[1162,.15,.24],[1171,.13,.16],[1790,.11,.2],[2630,.08,.16],[3840,.05,.12],[5400,.03,.09]])}],
  fleisch:[.3,4,d=>{stoss(d,0,.014,1.2,650);stoss(d,0,.004,.45,3200,500);eigen(d,[[72,.045,.9],[128,.03,.5]]);const o=.012*PSR|0,s=schwinger(700,220),l=glatt1(2400);let a=0;for(let i=0;i<.13*PSR;i++){if(i%40===0){s.ein(900-i/PSR*3600,240);a+=(Math.random()-a)*.55}d[o+i]+=s.q(l.q(Math.random()*2-1))*a*2.4*Math.exp(-i/PSR/.045)}}]};
function knallP(k){const[,f,dau,s]=KNALL[k],lang=dau*3.4+.35;return[lang,3,function*(d){const n=d.length,l=glatt1(f*4),l2=glatt1(500),h=glatt1(120);let ph=0;const o=PZ(.97,1.04);for(let i=0;i<n;i++){const t=i/PSR,x=Math.random()*2-1;if(i%1500===1499)yield;if(i%24===0)l.ein(260+(f*4.2-260)*Math.exp(-t/(dau*.2)));ph+=TAU*(s*.42+s*1.5*Math.exp(-t/.022))/PSR;const druck=t<.0009?1-t/.00045:0;let y=druck*1.5+l.q(x)*2.6*Math.exp(-t/(dau*.24))+Math.sin(ph)*.95*Math.exp(-t/(dau*.42))*Math.min(1,i/20)+l2.q(x)*1.3*Math.exp(-t/(dau*1.05));d[i]=Math.tanh((y-h.q(y)*.25)*1.7*o)}
  // Rückwürfe von Wald und Wänden
  for(const[w,v]of[[PZ(.075,.11),.16],[PZ(.15,.21),.09],[PZ(.26,.33),.05]]){const q=w*PSR|0,g=glatt1(1300);for(let i=n-1;i>=q;i--)if(i-q<.2*PSR)d[i]+=g.q(d[i-q])*v}}]}
// Kehle: Stimmbänder klappen unregelmäßig, Luft rauscht mit, drei Räume im Rachen färben den Laut
function kehleP([f0,dau,A,B],art){const wut=art==='w',tot=art==='t',D=dau*(wut?PZ(.6,.8):tot?1.05:PZ(.9,1.25));return[D+.1,1,function*(d){const h=f0*PZ(.88,1.14)*(wut?1.38:1),r1=schwinger(A,90),r2=schwinger(A*2,140),r3=schwinger(2500,260),a2=PZ(1000,1350),b2=PZ(780,1050),wo=PZ(.2,.5),zit=PZ(5,9),n=D*PSR|0,l=glatt1(wut?5200:3400);let p=0,st=1,alt=0,j=1,z=0;for(let i=0;i<n;i++){const t=i/n;if(i%1000===999)yield;if(i%48===0){const m=Math.sin(Math.min(1,t/wo)*Math.PI/2)*(t<wo?1:1-(t-wo)/(1-wo)*.8);r1.ein(B+(A-B)*m+70,80+50*(1-m));r2.ein(b2+(a2-b2)*m+(wut?220:0),130);r3.ein(2350+300*m,240)}
    const ton=h*(tot?1.35-.95*t:t<.35?.86+.3*t/.35:1.16-.5*(t-.35)/.65)*(1+.03*Math.sin(t*D*zit*TAU))*j;p+=ton/PSR;if(p>=1){p-=1;z++;j=PZ(.93,1.07);st=PZ(.45,1)*(z%2?1:wut?.62:.8)*(tot&&Math.random()<t*.6?.15:1)}
    const g=p<.58?Math.pow(Math.sin(Math.PI*p/.58),2):0,x=(g-alt)*9*st+(Math.random()*2-1)*(.05+.16*g+(tot?t*.1:0));alt=g;const e=Math.min(1,t/(wut?.07:.16))*Math.min(1,(1-t)/(tot?.5:.34));d[i]=l.q(Math.tanh((r1.q(x)*1.5+r2.q(x)*1+r3.q(x)*.55)*(wut?3.4:2.2)))*e}}]}
function*probeBau(k){const[a,b]=k.split(':'),m=a==='knall'?knallP(b):a==='kehle'?kehleP(STIMME[b.slice(1)],b[0]):PMACH[a],L=PROBE.get(k),c=SND.ctx;const[s,n,f]=m,buf=c.createBuffer(1,Math.ceil(s*PSR),PSR),d=buf.getChannelData(0),G1=f(d);if(G1&&G1.next)yield*G1;let mx=0;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>mx)mx=v}yield;const g=.95/(mx||1),e=Math.min(d.length,300);for(let i=0;i<d.length;i++)d[i]*=g;for(let i=0;i<e;i++)d[d.length-1-i]*=i/e;L.push(buf);return L.length<(a==='kehle'?3:n)}
function probeWill(k,vorn){if(PROBE.has(k))return;PROBE.set(k,[]);vorn?PROBW.splice(1,0,k):PROBW.push(k)}
// Höchstens drei Millisekunden am Stück, damit nichts stockt
let PROBG=null;
function probeSchritt(){const k=PROBW[0];if(!k||!SND.ctx)return false;const t=performance.now();try{if(!PROBG)PROBG=probeBau(k);let r;do r=PROBG.next();while(!r.done&&performance.now()-t<3);if(r.done){PROBG=null;if(!r.value)PROBW.splice(PROBW.indexOf(k),1)}else if(PROBW[0]!==k)PROBG=null}catch(e){PROBG=null;PROBW.shift();console.warn('Klang',k,e)}return true}
{for(const k of['holz','stein','fleisch','metall','knall:pistole','kehle:nschlurf','kehle:wschlurf','kehle:tschlurf','kehle:nrenner','kehle:wrenner','knall:karab','knall:gewehr','knall:mp','knall:donner'])probeWill(k);
 const n=()=>{let w=700;if(SND.ctx&&SND.ctx.state==='running'&&!document.hidden&&probeSchritt())w=22;setTimeout(n,w)};setTimeout(n,900)}
Object.assign(SND,{letzte:{},
  probe(k,v,r=1){const L=PROBE.get(k),c=this.ctx;if(!L||!L.length){probeWill(k,1);return false}let i=Math.random()*L.length|0;if(L.length>1&&i===this.letzte[k])i=(i+1)%L.length;this.letzte[k]=i;const s=c.createBufferSource(),g=c.createGain();s.buffer=L[i];s.playbackRate.value=r;g.gain.value=v;s.connect(g);g.connect(this.ziel());s.start();return true}});
{const nimm=(n,k,v,hs)=>{const a=TON[n];TON[n]=function(r){if(hs)HS=hs;return this.probe(k,v,r)||a.call(this,r)}};
 nimm('wood','holz',.42,.14);nimm('stone','stein',.3,.2);nimm('metal','metall',.25,.26);
 {const a=TON.hit;TON.hit=function(r){if(KRIT)return TON.wucht.call(this,r);if(!this.probe('fleisch',.44,r))return a.call(this,r);if(klinge()&&!ORT)this.noise(.045,4600*r,{v:.13,q:2.2,to:2400})}}
 {const a=TON.shot;TON.shot=function(r){const w=!ORT&&P?weapon().id:KNW||'karab',k=KNALL[w]?w:'karab',[v,,,,h]=KNALL[k];HS=h;if(!this.probe('knall:'+k,v*.62,r))return a.call(this,r);HS=0;if(!ORT)this.noise(.02,3400*r,{v:.09,q:5,w:.075})}}
 {const a=TON.die;TON.die=function(r){if(!this.probe('kehle:tschlurf',.17,r))return a.call(this,r);this.noise(.14,240,{v:.42,t:'lowpass',w:.45});this.tone(62,.14,{v:.22,to:34,t:'sine',w:.45})}}
 const s0=SND.stimme;SND.stimme=function(e,wut){const c=this.ctx;if(!STIMME[e.k]||!c||c.state!=='running')return;const a=ORT;ORT=e;let ok;try{ok=this.probe('kehle:'+(wut?'w':'n')+e.k,wut?.4:.27,PZ(.92,1.09))}finally{ORT=a}if(!ok)s0.call(this,e,wut)}}
// ---------- Woher kam der Treffer? Roter Bogen um das Fadenkreuz, bleibt beim Umsehen an seinem Ort ----------
const TRB={l:[],zeig(x,y){if(!EGO.on||hyp(x-P.x,y-P.y)<3)return;let q=this.l.find(q=>q.t>0&&hyp(q.x-x,q.y-y)<20);if(!q)q=this.l.length<4?null:this.l.reduce((a,b)=>a.t<b.t?a:b);if(!q){const e=document.createElement('div');e.className='trbogen';e.setAttribute('aria-hidden','true');e.innerHTML='<svg viewBox="-100 -100 200 200"><path d="M-38-82A90 90 0 0 1 38-82L31-67A74 74 0 0 0-31-67Z"/></svg>';document.body.appendChild(e);q={e};this.l.push(q)}q.x=x;q.y=y;q.t=1.5;this.takt(0)},
  takt(dt){for(const q of this.l){if(q.t<=0){if(!q.w){q.w=1;q.e.style.opacity=0}continue}q.w=0;q.t-=dt;const[r,v]=ohr(q.x,q.y);q.g=Math.atan2(r,v);q.e.style.opacity=dead||!P||!EGO.on?0:Math.min(.85,Math.max(0,q.t)*1.1).toFixed(2);q.e.style.transform='rotate('+(q.g*180/Math.PI).toFixed(1)+'deg)'}}};
{const h0=hurt;hurt=function(d,x,y,src,...r){const a=P&&P.hp;const w=h0.call(this,d,x,y,src,...r);if(P&&P===S.p&&P.hp<a&&isFinite(x)&&isFinite(y))TRB.zeig(x,y);return w};const u0=update;update=function(dt){u0(dt);TRB.takt(dt)}}
