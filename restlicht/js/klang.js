// Restlicht: Klangwelt. Durchgehende Umgebung (Feuer, Brandung, Laub, Grillen, Regen auf dem Dach, Strombrummen), Schritte je Boden
// auch für Gegner, Dumpfheit nach Explosionen und bei wenig Leben, neue Stücke je Tageszeit, Übergänge. Alles erzeugt, keine Dateien.
'use strict';
Object.assign(LIED,{
  morgen:{t:.36,g:164.8,l:'dur',ak:[0,3,0,4,5,3,1,4],m:['4---7---9-7-4---','2---4-5-4---1---','7---b-9-7---4---'],b:'0-------',w:'glas',arp:'0-2-4-2-',pz:5,f:'a-b-c-b-'},
  wiese:{t:.28,g:130.8,l:'dor',ak:[0,3,0,6,0,3,5,4],m:['7-9-b---9-7-5---','4-5-7-5-4---2---','b---9-7-9---7-4-'],b:'0--4--7-',w:'zupf',arp:'-4-2-4-7',pz:6,f:'aba-cab-'},
  abend:{t:.38,g:116.5,l:'moll',ak:[0,5,2,6,3,0,5,4],m:['9---7---5-7-4---','7---5-4-2-------','b---9-7-9---7---'],b:'0---4---',w:'dose',arp:'0-4-2-4-',pz:6,f:'a-bac-b-'},
  sterne:{t:.48,g:98,l:'dor',ak:[0,6,3,4],m:['b-------9---7---','7---9---b---e---','9-------7-------'],b:'0-------',w:'glas',arp:'0---4---',pz:9,f:'a--b-c--'}});
const NACHTL=['nacht','sterne'];
// Welches Stück gehört zur Tageszeit?
function liedVon(mode){if(!S||S.tp)return mode;if(mode==='tag'){const f=frac();return f<.37?'morgen':f>.64?'abend':dayNo()%2?'wiese':'tag'}if(mode==='nacht')return dayNo()%2?'sterne':'nacht';return mode}
const BETT={},SCHR=new WeakMap();let taubB=0,herzT=0,warZ=0,kampfT=0,feuN=null;
// Schleifen für Klänge, die man nicht einzeln würfeln soll
function schleife(c,art){const s=c.sampleRate,D=art==='grillen'?3:5,n=Math.floor(s*D),b=c.createBuffer(1,n,s),d=b.getChannelData(0),R=Math.random;
  if(art==='feuer'){let l=0,m=0;for(let i=0;i<n;i++){l+=((R()*2-1)-l)*.03;m+=(l-m)*.2;d[i]=m*1.5}for(let k=0;k<70;k++){const a=R()*n|0,L=s*(.004+R()*.018),v=.12+R()*R()*.75;let p=0;for(let i=0;i<L*3;i++){p+=((R()*2-1)-p)*(.35+R()*.3);d[(a+i)%n]+=p*v*Math.exp(-i/L)}}}
  else if(art==='dach'){for(let k=0;k<620;k++){const a=R()*n|0,f=260+R()*900,v=.05+R()*.17,L=s*(.006+R()*.012);for(let i=0;i<L*4;i++)d[(a+i)%n]+=Math.sin(i/s*f*TAU)*v*Math.exp(-i/L)}}
  else if(art==='grillen'){for(const[f,v,per,off]of[[4150,.3,.62,0],[4480,.2,.75,.21],[3820,.14,1,.4]])for(let t=off;t<D-.25;t+=per)for(let q=0;q<4;q++){const a=(t+q*.042)*s|0,L=s*.03|0;for(let i=0;i<L;i++)d[a+i]+=Math.sin(i/s*f*TAU)*v*Math.sin(i/L*Math.PI)}}
  // Nahtlos: Anfang und Ende laufen ineinander (Grillen haben dort Stille)
  if(art==='feuer'){const q=s*.05|0;for(let i=0;i<q;i++){const u=i/q;d[n-q+i]=d[n-q+i]*(1-u)+d[i]*u*.5}}return b}
function bett(c,n,buf,typ,f,q){if(BETT[n]&&BETT[n].c===c)return BETT[n];const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner?c.createStereoPanner():null;s.buffer=buf||SND.nb;s.loop=true;b.type=typ;b.frequency.value=f;b.Q.value=q||.5;g.gain.value=0;s.connect(b);b.connect(g);if(p){g.connect(p);p.connect(SND.out)}else g.connect(SND.out);s.start(0,Math.random()*2);return BETT[n]={c,s,b,g,p,v:0}}
function bettAuf(B,v,t,k=.5,pan){B.v=v;B.g.gain.setTargetAtTime(v,t,k);if(B.p&&pan!=null)B.p.pan.setTargetAtTime(pan,t,.3)}
// Was brennt oder brummt in der Nähe?
const FEUERA=['fire','lagerf','ofena'],BRUMM=['akku','windrad','spule','server','notstroma'];
function klangNah(){const X=tx(P.x),Y=tx(P.y);let f=null,fd=1e9,s=0;for(let b=-7;b<8;b++)for(let a=-7;a<8;a++){const x=X+a,y=Y+b;if(!inZ(x,y))continue;const o=O[Z.o[idx(x,y)]];if(!o)continue;const d=hyp(x*T+8-P.x,y*T+8-P.y);if(FEUERA.includes(o.id)){if(d<fd){fd=d;f=[x*T+8,y*T+8]}}else if(BRUMM.includes(o.id))s=Math.max(s,clamp(1-d/70,0,1))}feuN=f&&{x:f[0],y:f[1],d:fd};return s}
Object.assign(SND,{
  // Alle halbe Sekunde: Umgebung mischen
  klangwelt(mode){const c=this.ctx;if(!c||c.state!=='running'||!P||!S)return;const t=c.currentTime,rn=REN.rn||0,innen=!!S.in,da=!innen&&!!dach(),nah=klangNah(),R=Math.random,boe=.6+.4*Math.sin(t*.21)+.25*Math.sin(t*.57+1);
    const F=bett(c,'feuer',this.fb||(this.fb=schleife(c,'feuer')),'lowpass',6200,.3),G=bett(c,'grillen',this.gb||(this.gb=schleife(c,'grillen')),'highpass',2600,.4),D=bett(c,'dach',this.db||(this.db=schleife(c,'dach')),'lowpass',1700,.4),W=bett(c,'welle',null,'lowpass',420,.4),L=bett(c,'laub',null,'bandpass',3300,.45),B=bett(c,'brumm',null,'bandpass',100,14);
    bettAuf(F,feuN&&feuN.d<112?.34*Math.pow(1-feuN.d/118,1.4):0,t,.35,feuN?ohr(feuN.x,feuN.y)[0]*.75:0);
    const nacht=(mode==='nacht'||mode==='blut')&&!innen,warm=!S.wo;bettAuf(G,nacht&&warm&&rn<.3?(mode==='blut'?.035:.09)*(da?.45:1)*(this.z>.3?.4:1):0,t,1.6);
    bettAuf(D,da&&!S.in&&rn>.05?.5*rn:0,t,.6);
    const see=innen?0:mode==='meer'||S.raft&&anDeck()?1:kueste;W.b.frequency.setTargetAtTime(330+420*Math.max(0,Math.sin(t*.9)),t,.7);bettAuf(W,see*(da?.5:1)*(.13+.14*Math.max(0,Math.sin(t*.9-.4))),t,.7,see&&kueX!=null&&!anDeck()?ohr(P.x+kueX,P.y+kueY)[0]*.6:0);
    const wald=!innen&&inZ(tx(P.x),tx(P.y))&&Z.g[idx(tx(P.x),tx(P.y))]===G_WALD;bettAuf(L,innen||da?0:(wald?.034:.011)*Math.max(.2,boe),t,1.1);bettAuf(B,nah*.3,t,.4);
    if(this.rg)this.rg.gain.setTargetAtTime(rn*(innen?0:da?.03:.11),t,.6);
    // Nach dem Kampf atmet die Musik auf
    if(this.z>.55)kampfT=S.play;if(warZ>.12&&this.z<=.12&&kampfT&&S.play-kampfT<25&&S.play>=kampfT){kampfT=0;if(this.musOn&&!dead)[0,2,4,7].forEach((n,i)=>this.tone(stufe(LIED.tag,n),1.8,{v:.045,w:i*.24,t:'sine',a:.05,e:1}))}warZ=this.z},
  // Knall ganz nah: Ohren zu, Pfeifton, langsam wieder klar
  taub(x,y){const c=this.ctx;if(!c||c.state!=='running'||!P||!this.dmp)return;const q=clamp(1-hyp(x-P.x,y-P.y)/150,0,1);if(q<.25)return;const t=c.currentTime;taubB=t+1+q*1.6;const f=this.dmp.frequency;f.cancelScheduledValues(t);f.setValueAtTime(Math.max(420,2600-q*2300),t+.05);f.exponentialRampToValueAtTime(18000,taubB);this.tone(3950,1+q*1.7,{v:.035*q,t:'sine',a:.1})},
  // Wenig Leben: alles wird dumpfer, das Herz schlägt
  herz(dt){const c=this.ctx;if(!c||c.state!=='running'||!this.dmp||!P)return;const h=dead?1:P.hp/100,not=h<.28&&!dead,t=c.currentTime;if(t>taubB){const w=not?1500+h*7000:18000;if(this.dw!==w){this.dw=w;this.dmp.frequency.setTargetAtTime(w,t,.5)}}if(!not)return herzT=0;if((herzT-=dt)<=0){herzT=.62+h*1.5;this.tone(58,.17,{v:.3,to:38,t:'sine'});this.tone(52,.2,{v:.2,to:34,t:'sine',w:.19})}},
  // Schritt: Ferse und Ballen, links und rechts leicht verschieden
  tritt(g,o={}){const v=(o.v??1)*([G.GRASS,G.FOREST,G.MOOS,G.SAND,G.SNOW,G.MUD,G.WATER].includes(g)?1.9:1),r=(.93+Math.random()*.14)*(o.li?1.05:.96),N=(d,f,q)=>this.noise(d,f*r,{...q,v:q.v*v}),K=(f,d,q)=>this.tone(f*r,d,{...q,v:q.v*v});
    if(o.nass)N(.09,2600,{v:.05,to:900});
    if(g===G.WOOD){K(128,.06,{v:.1,to:78,t:'sine'});N(.022,1500,{v:.06,q:1.6});N(.02,2100,{v:.03,q:2,w:.06});if(Math.random()<.05)this.tone(310*r,.22,{v:.014*v,to:365,t:'sawtooth',a:.06})}
    else if(g===G.ROAD||g===G.CONC){K(92,.035,{v:.06,to:60,t:'sine'});N(.02,2900,{v:.07,q:1.2});N(.045,3900,{v:.028,q:1,w:.035})}
    else if(g===G.SAND){N(.1,1300,{v:.05,to:700,q:.7});N(.08,3400,{v:.018,q:.8,w:.04})}
    else if(g===G.SNOW){for(let k=0;k<4;k++)N(.024,1500+k*350,{v:.055,q:2.2,w:k*.021})}
    else if(g===G.FOREST||g===G.MOOS){N(.06,850,{v:.055,to:480,q:.8});for(let k=0;k<3;k++)N(.02,3000+Math.random()*2600,{v:.034,q:1.6,w:.012+k*.024});if(Math.random()<.035){N(.014,2400,{v:.17,q:3,w:.02});K(620,.02,{v:.05,w:.02})}}
    else if(g===G.MUD||g===G.WATER){N(.12,520,{v:.09,to:1300,q:2.4});N(.05,1800,{v:.03,w:.07})}
    else if(g===G.DIRT){K(84,.045,{v:.07,to:52,t:'sine'});N(.05,1000,{v:.05,q:.9});N(.02,3200,{v:.02,q:1.4,w:.04})}
    else if(g===G.GRASS){N(.07,1150,{v:.042,to:2100,q:.7});N(.045,560,{v:.05,t:'lowpass',w:.01})}
    else{HS=.3;K(108,.05,{v:.07,to:64,t:'sine'});N(.03,1800,{v:.08,q:1.8});N(.035,3600,{v:.026,q:1.6,w:.04});HS=0}
    if(o.schwer){this.tone(2100*r,.035,{v:.012*v,t:'triangle',w:.03});this.noise(.03,4700*r,{v:.022*v,q:3,w:.035})}},
  schritt(){const i=idx(tx(P.x),tx(P.y));this.tritt(S.fz?G.WOOD:Z.g[i],{v:P.leis?.32:1,li:P.step%2,nass:REN.rn>.3&&!S.in&&!dach(),schwer:['platten','titanp','panzer','waechter'].includes(P.arm)&&!P.leis})}});
const G_WALD=G.FOREST;
// Einheitliche, vollere Klänge für häufige Handlungen
Object.assign(TON,{
  pick(r){this.noise(.03,2300*r,{v:.13,q:1.4});this.tone(610*r,.07,{v:.09,t:'sine'});this.tone(915*r,.12,{v:.085,t:'sine',w:.055})},
  eat(r){for(let i=0;i<4;i++){this.noise(.035,1300*r+i*170,{v:.24,q:1.6,w:i*.13});this.noise(.05,520*r,{v:.16,t:'lowpass',w:i*.13+.03})}},
  drink(r){for(let i=0;i<4;i++){this.tone((250+i*28)*r,.085,{v:.15,w:i*.17,to:(430+i*30)*r,t:'sine'});this.noise(.04,900,{v:.06,q:2,w:i*.17+.06})}},
  door(r){HS=.2;this.noise(.02,2600*r,{v:.24,q:3});this.tone(236*r,.34,{v:.035,to:318*r,t:'sawtooth',a:.05,w:.04});this.tone(243*r,.3,{v:.025,to:296*r,t:'sawtooth',a:.08,w:.08});this.tone(118*r,.12,{v:.24,to:70,t:'sine',w:.34});this.noise(.05,800*r,{v:.24,q:1.4,w:.34})},
  open(r){this.noise(.02,3000*r,{v:.2,q:4});this.tone(270*r,.24,{v:.028,to:390*r,t:'sawtooth',a:.04,w:.03});this.tone(150*r,.09,{v:.16,to:92,t:'sine',w:.2});this.noise(.12,1500*r,{v:.07,q:1,w:.1})},
  craft(r){for(let i=0;i<2;i++){this.noise(.02,3300*r,{v:.16,q:2.4,w:i*.1});this.tone((330+i*70)*r,.06,{v:.1,w:i*.1})}[659,988].forEach((f,i)=>{this.tone(f,.34,{v:.075,t:'sine',w:.2+i*.08,e:1});this.tone(f*2.76,.08,{v:.018,t:'sine',w:.2+i*.08})})},
  die(r){this.tone(142*r,.42,{v:.15,to:52,t:'sawtooth',a:.02});this.tone(149*r,.36,{v:.08,to:47,t:'sawtooth',a:.03});this.noise(.3,520*r,{v:.13,to:170,q:2});this.noise(.14,240,{v:.42,t:'lowpass',w:.3});this.tone(62,.14,{v:.26,to:34,t:'sine',w:.3})},
  splash(r){this.noise(.1,1900*r,{v:.24,to:700,q:.8});this.noise(.34,620*r,{v:.2,to:1500,q:.9,w:.04});for(let k=0;k<4;k++)this.tone((700+Math.random()*700)*r,.05,{v:.035,to:1500,t:'sine',w:.12+k*.055})},
  horn(r){HS=.7;for(const[f,v]of[[110,.13],[110.9,.1],[165,.06],[220,.045]])this.tone(f,1.7,{v,to:f*.985,t:'sawtooth',a:.16});this.noise(1.2,420,{v:.05,q:1.4})},
  heal(){[440,554,659,880].forEach((f,i)=>this.tone(f,.42,{v:.07,w:i*.08,t:'sine',e:1,a:.02}));this.noise(.16,2600,{v:.07,q:.8})},
  quest(){[392,523,659,784,1046].forEach((f,i)=>{this.tone(f,.7,{v:.09,w:i*.1,t:'triangle',e:1,a:.008});this.tone(f*2,.3,{v:.028,w:i*.1,t:'sine'})});for(const f of[523,659,784])this.tone(f,1.5,{v:.035,w:.55,t:'sine',a:.1,e:1})},
  night(){HS=.6;for(const[f,w]of[[98,0],[116.5,.45],[92.5,.9]]){this.tone(f,1.7,{v:.11,w,t:'sawtooth',a:.35});this.tone(f*1.006,1.7,{v:.09,w,t:'sawtooth',a:.4});this.tone(f/2,1.8,{v:.16,w,t:'sine',a:.3})}},
  dawn(){[330,415,494,659,831].forEach((f,i)=>{this.tone(f,1.7,{v:.06,w:i*.2,t:'sine',a:.08,e:1});this.tone(f*2.76,.2,{v:.012,w:i*.2,t:'sine'})})},
  no(r){this.tone(196,.1,{v:.13,t:'triangle',to:170});this.tone(147,.16,{v:.14,t:'triangle',to:130,w:.09})},
  ui(r){this.noise(.012,3400,{v:.1,q:2});this.tone(720,.035,{v:.05,t:'sine'})}});
// Einhängen: Takt, Stückwahl, Übergänge
{const t0=SND.tick;SND.tick=function(m){t0.call(this,m);this.klangwelt(m)};
 const m0=SND.musik;SND.musik=function(mode,t){const l=liedVon(mode),alt=this.lied;if(alt&&l!==alt&&this.musOn){if(['boss','blut'].includes(l)){this.noise(1.3,300,{v:.12,to:2600,q:.9});this.tone(55,1.5,{v:.26,to:31,t:'sine',w:1.3});this.noise(.7,240,{v:.26,t:'lowpass',to:70,w:1.3})}else if(LIED[alt]&&!LIED[alt].puls&&!['boss','blut'].includes(alt))for(const n of[0,2,4])this.tone(stufe(LIED[alt],n),2.6,{v:.03,t:'sine',a:.3,e:1})}return m0.call(this,l,t)}}
// Schritte der Gegner: höchstens die drei nächsten, damit es klar bleibt
let gsT=0,gsL=[],panT=0;
function klangTakt(dt){SND.herz(dt);if(!SND.ctx||SND.ctx.state!=='running')return;/* Feuer und Brandung bleiben beim Umsehen an ihrem Ort */if((panT-=dt)<=0){panT=.1;const t=SND.ctx.currentTime,d=(b,x,y,v)=>{if(b&&b.p&&b.c===SND.ctx&&b.v>.005)b.p.pan.setTargetAtTime(ohr(x,y)[0]*v,t,.06)};if(feuN)d(BETT.feuer,feuN.x,feuN.y,.75);if(kueX!=null&&!S.raft)d(BETT.welle,P.x+kueX,P.y+kueY,.6)}if((gsT-=dt)<=0){gsT=.3;gsL=E.filter(e=>e.hp>0&&!e.m.sea&&e.k!=='spzr'&&(e.z||0)===(S.fz||0)&&hyp(e.x-P.x,e.y-P.y)<135).sort((a,b)=>hyp(a.x-P.x,a.y-P.y)-hyp(b.x-P.x,b.y-P.y)).slice(0,3)}
  for(const e of gsL){if(!e.mv||e.hp<=0||e.dash>0)continue;const s=Math.floor((e.an||0)/2);if(SCHR.get(e)===s)continue;const neu=!SCHR.has(e);SCHR.set(e,s);if(neu||e.m.prey&&Math.random()<.5)continue;const a=ORT;ORT=e;try{const g=S.fz?G.WOOD:Z.g[idx(clamp(tx(e.x),0,Z.w-1),clamp(tx(e.y),0,Z.h-1))];if(e.m.big||e.m.hv){SND.tone(52,.16,{v:.34,to:32,t:'sine'});SND.noise(.08,300,{v:.18,t:'lowpass'})}SND.tritt(g,{v:e.m.prey?.35:.8,li:s%2,schwer:e.k==='ramme'||e.k==='chef'||e.k==='schild'});if(!e.m.mensch&&!e.m.beast&&!e.m.prey&&s%2)SND.noise(.16,620,{v:.03,to:380,q:1.2,w:.05})}finally{ORT=a}}}
