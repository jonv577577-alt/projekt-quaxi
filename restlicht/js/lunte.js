// Restlicht: die Luntenflinte. Ein Stück Wasserrohr, ein Brett, etwas Schnur: die erste Schusswaffe, ohne Werkbank und ohne Bauplan.
// Abdrücken zündet die Lunte, einen Augenblick später knallt es. Ein Schuss, dann stopft man neu. Dazu zwei Ziele für den ersten Abend.
'use strict';
const LUN={T:.34,t:0,h:0,f:0,s:0,
 da(){const w=P&&!dead&&weapon();return w&&w.id==='lunte'?w:null},
 aus(){this.t=0},
 takt(dt){if(this.h&&!IN.act)this.h=0;if(!(this.t>0))return;const w=this.da();if(!w||build||UI.p||P.bod||schwimmt()||fliegt()||faehrt()||cnt(w.am)<=0||NLAD)return this.aus();
  this.t-=dt;const a=EGO.on?EGO.yaw:P.ang||0,x=P.x+Math.cos(a)*7,y=P.y+Math.sin(a)*7;LTS.push({x,y:y-6,r:26,l:.05,c:'#ffb450'});
  if((this.s-=dt)<=0){this.s=.07;wolke(x,y-9,'#d8d3c6',{vx:Math.random()*8-4,vy:-16,g:.25,l:.35,a:.5})}
  if(this.t<=0){this.t=0;this.f=1;P.cd=0;try{act()}finally{this.f=0}}}};
Object.assign(I,{
 lunte:{n:'Luntenflinte',r:0,k:'gun',dmg:11,cd:.5,rg:150,am:'kies',sp:2300,pel:8,d:'Wasserrohr, Brett und Schnur. Nach dem Abdrücken brennt kurz die Lunte, dann knallt es. Nur aus der Nähe gut.'},
 kies:{n:'Steinschrot',m:40,k:'mat',r:0,d:'Kleine Steine und Schwarzpulver, in Papier gewickelt. Nur für die Luntenflinte.'}});
KUG.W.lunte={sp:2300,rg:150,h:.125,z:.105,b:0};KUG.LAUT.lunte=330;MAGA.lunte=[1,2.4];
SCHW.lunte={r:6.5,p:8.8,k:2.1,f:.65,m:[0,.056,-.44],s:.0845};GRIFFE.lunte={r:[0,-.006,.06,-.38,.94],l:[0,.012,-.23,'v',1.08]};
RSTM.lunte={h:.075,m:[1.1,-1.3],z:.85};LAST.lang.lunte=.8;KNALL.lunte=[.95,900,.46,58,.95];probeWill('knall:lunte');
{const z0=ZIEH.dauer;ZIEH.dauer=function(id){return id==='lunte'?.5:z0.call(this,id)};
 const a0=act;act=function(){const w=LUN.f?null:LUN.da();if(!w||build||P.cd>0||P.roll>0||faehrt()||wurfDa()||NLAD||cnt(w.am)<=0||magDa(w)<=0)return a0.apply(this,arguments);
  if(LUN.t>0||LUN.h)return;LUN.h=IN.act?1:0;LUN.t=LUN.T;LUN.s=0;SND.noise(LUN.T,4200,{v:.075})};
 const u0=update;update=function(dt){u0(dt);if(P)LUN.takt(dt)}}
REC.push({o:'lunte',c:{holz:20,schrott:8,stoff:2},s:0},{o:'kies',q:3,c:{stein:4,pulver:1},s:0});
// ---------- Modell: Griff im Ursprung, Lauf nach -z, Meter ----------
WAF.M.lunte=({umr,rohr,ring,band,niete,N})=>{const HO='#7b5a3a',HD='#5d4128',RO='#74675a',RD='#4b3f36',SN='#b8a57e',HE='#9a958a';
 // Brett als Schaft: grob gesägt, hinten breiter, mit Lappen umwickelt
 schaftNetz(N,[[.032,.027,.025,.0165],[.052,.014,.0225,.0155],[.085,-.002,.022,.0155],[.14,-.016,.029,.0165],[.215,-.03,.042,.0175],[.285,-.041,.053,.018]],0,HO,{e:4.2,hart:1});
 schaftNetz(N,[[.034,.037,.024,.0185],[-.02,.034,.023,.0195],[-.12,.03,.0215,.0195],[-.27,.031,.019,.0185],[-.3,.033,.0165,.0175]],0,HO,{e:4.4,hart:1});
 for(let i=0;i<4;i++)umr([[.262-i*.0125,-.01+i*.0035],[.2545-i*.0125,-.009+i*.0035],[.2535-i*.0125,-.078+i*.0065],[.2615-i*.0125,-.0805+i*.0065]],-.0212,.0212,3,i%2?'#8d7f6a':'#7d705d',.004);
 for(let i=0;i<5;i++){const z=.062+i*.0062,y=.0095-i*.0033;ring(z,y,.0243,.0055,3,i%2?SN:'#a08d68',18)}
 // Rohr mit Gewindemuffe und Verschlusskappe, Rost in den Fugen
 rohr([0,.056,.012],[0,.056,-.43],.0158,.0152,1,RO,26,.74);ring(.004,.056,.0208,.034,1,RD,8);ring(-.022,.056,.0178,.007,1,'#8a6248',26);ring(-.205,.056,.0202,.03,1,RD,26);ring(-.2235,.056,.0172,.004,1,'#8a6248',26);ring(-.424,.056,.0174,.012,1,RD,26);
 // Schnur hält Rohr und Brett zusammen
 for(const z0 of[-.085,-.262])for(let i=0;i<6;i++){const z=z0-i*.0046;umr([[z,.0745,.004],[z-.0042,.0745,.004],[z-.0042,.0095,.004],[z,.0095,.004]],-.0218,.0218,3,i%2?SN:'#a08d68',.0042)}
 rohr([.0205,.04,-.09],[.0285,.018,-.082],.0021,.0018,3,SN,8);rohr([.0285,.018,-.082],[.026,-.004,-.09],.0018,.0012,3,SN,8);
 // Blechlasche mit Zündloch, Lunte steckt darin und hängt nach hinten
 umr([[-.026,.0705],[-.052,.0705],[-.052,.0755],[-.026,.0755]],-.0085,.0085,2,HE,.0012);rohr([0,.0745,-.039],[.001,.0835,-.034],.0025,.0025,3,'#cdbb92',8);rohr([.001,.0835,-.034],[.006,.0875,-.021],.0025,.0024,3,'#cdbb92',8);rohr([.006,.0875,-.021],[.012,.0855,-.0075],.0024,.0022,3,'#8a7450',8);rohr([.012,.0855,-.0075],[.0128,.085,-.0055],.0024,.0016,3,'#2a2320',8);
 // Nägel, Drahtabzug und Bügel aus Bandeisen, Nagel als Korn
 for(const s of[-1,1])for(const[z,y]of[[.02,.032],[-.055,.024],[-.155,.026],[-.292,.03]])niete(s*.0192,y,z,.0031,2,HE);
 band([[.012,.012],[.006,-.013],[-.01,-.0235],[-.034,-.0235],[-.048,-.011],[-.052,.014]],.0092,.0026,1,RD);rohr([0,.014,-.018],[0,-.001,-.0235],.002,.002,2,HE,8);rohr([0,-.001,-.0235],[0,-.0145,-.0175],.002,.0018,2,HE,8);
 rohr([0,.0705,-.418],[0,.0815,-.418],.0017,.0015,2,HE,8);rohr([0,.0815,-.418],[0,.0828,-.418],.0032,.0032,2,HE,10);umr([[.012,.0755],[.0095,.0755],[.0095,.083],[.012,.083]],-.0085,-.003,2,HE,.0005);umr([[.012,.0755],[.0095,.0755],[.0095,.083],[.012,.083]],.003,.0085,2,HE,.0005)};
{const b0=gartenBilder;gartenBilder=function(){b0();const mk=(k,f)=>{const c=cv(16,16);f(c);IC[k]=IC[k]||outline(c);ICU[k]=IC[k].toDataURL()};
  mk('lunte',c=>{line(c,1,5,11,9,'#74675a',2);line(c,9,9,14,12,'#7b5a3a',3);R(c,6,7,2,3,'#b8a57e')});mk('kies',c=>{R(c,5,4,6,9,'#b8a57e');R(c,5,4,6,2,'#8d7f6a');R(c,6,7,2,2,'#77736b');R(c,8,9,2,2,'#8d8980')})}}
Object.assign(SACHEN,{kies:o=>{o._('matt','#c4b48f').dreh([[0,-.46],[.23,-.46],[.255,-.42],[.25,.1],[.262,.16],[.2,.3],[.1,.36],[.07,.4]],26);o._('leder','#8a7450');for(const y of[-.3,.02])o.dreh([[.258,y],[.274,y+.02],[.258,y+.045]],26);
  o._('leder','#5a4a34').dreh([[.075,.33],[.098,.35],[.075,.375]],18);const R1=RNG(3);for(let i=0;i<13;i++){const a=R1()*TAU,q=.36+R1()*.2,r=.055+R1()*.05;o._('stein',['#7c7870','#97928a','#66625b'][i%3]).fels([Math.cos(a)*q,-.46+r*.6,Math.sin(a)*q],[r,r*.8,r],i+3,10)}}});
// ---------- Ziele für den ersten Abend. Drei Dinge, die man daheim erledigen kann, stehen jetzt vor der Nacht ----------
const ABEND={A:'Bau dir eine Luntenflinte',alt:Q.map(q=>q[0]),waffe:()=>M('lunte')>0||cnt('lunte')>0||BOGZ.waffe()?1:0};
const STWK=()=>{const q=Q.find(q=>q[0].startsWith('Verstärke 6 W'));return q&&q[1]()[1]===4?MODK.m_wand.k[2]:O[OID.wall2].bd};
{const qa=[ABEND.A,()=>[ABEND.waffe(),1],'Geht ohne Werkbank: 20 Holz, 8 Schrott, 2 Stoff'],k=KAP.find(k=>k.q.some(q=>q[0]===LEISE.NACHT)),n=ABEND.alt.indexOf(LEISE.NACHT);
 if(k&&n>0){const hol=t=>{for(const k of KAP){const i=k.q.findIndex(q=>q[0].startsWith(t));if(i>=0)return k.q.splice(i,1)[0]}return null},vor=[qa,hol('Verstärke 6 Wände'),hol('Stelle Metallwerkzeug')].filter(Boolean);
  k.q.splice(k.q.findIndex(q=>q[0]===LEISE.NACHT),0,...vor);QALLE.push(qa);for(const k of KAP)k.z=k.q.map(q=>q[0]);Q.splice(0,Q.length,...KAP.flatMap(k=>k.q));
  HILF.push([ABEND.A,()=>({t:'craft',k:'lunte'})]);const w0=SRT.weiter;SRT.weiter=function(t){if(t.startsWith('Verstärke 6 W')){const q=Q.find(q=>q[0]===t),[a9,b9]=q?q[1]():[0,0],n=b9-a9;if(n<=0)return'';const c=b9===4?MODK.m_wand.k[2]:O[OID.wall2].bd;
    // Immer nur zwei Wände auf einmal rechnen: So muss niemand mit einem Berg Stein nach Hause laufen
    if(can(c))return'Nimm den Hammer, ziel auf eine Holzwand deiner Hütte und wähle Stein. Noch '+n+(n===1?' Wand':' Wände');const z=Math.min(2,n),f={};for(const k in c)f[k]=c[k]*z;return'Für '+(z===1?'eine Wand':'zwei Wände')+': '+this.satz(f)+'. Stein gibt es an Felsen'}
   return w0.call(this,t)};
  HILF.push(['Verstärke 6 W',()=>{const c=STWK();return{m:Object.keys(c).find(k=>cnt(k)<c[k])||''}}]);
  // Stände der Fassung 19 zählen S.q in der alten Reihenfolge. Wer die Nacht hinter sich hat, holt nichts nach
  const u0=zielUmzug;zielUmzug=function(){const v=S.qv||0,q0=S.q;u0();if(v>=20)return;
   if(v===19&&q0>0){S.zd=[...new Set([...(S.zd||[]),...ABEND.alt.slice(0,q0),...(q0>n?vor.map(q=>q[0]):[])])];S.q=0;while(S.q<Q.length){if(!S.zd.includes(Q[S.q][0])){const[a,b]=Q[S.q][1]();if(a<b)break}S.q++}}S.qv=20}}}
