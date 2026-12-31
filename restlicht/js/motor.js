// Restlicht: Kettensäge und Presslufthammer. Beide laufen, solange man drückt, brauchen Brennstoff und sind weit zu hören.
// P.mb Restlaufzeit des eingefüllten Brennstoffs in Sekunden. Modelle: Griff im Ursprung, Arbeitsseite nach -z, Maße in Metern
'use strict';
Object.assign(I,{
 msaege:{n:'Kettensäge',r:2,k:'tool',tool:'axe',pw:5,dmg:11,cd:.2,rg:22,kb:20,mot:5,d:'Fällt Bäume in Sekunden. Braucht Brennstoff und ist weit zu hören.'},
 pressl:{n:'Presslufthammer',r:2,k:'tool',tool:'pick',pw:5,dmg:9,cd:.2,rg:22,kb:20,mot:5,d:'Bricht Felsen und Erz in Sekunden. Braucht Brennstoff und ist weit zu hören.'}});
REC.push({o:'msaege',c:{metall:28,zahnr:2,feder:1,blechp:1},s:3,bp:125},{o:'pressl',c:{metall:30,rohrm:2,feder:2,blechp:1},s:3,bp:125});
{const y=Math.max(...TECH.filter(n=>n.t===2).map(n=>n.y))+1;[['msaege',null],['pressl','msaege']].forEach(([k,v],x)=>{const n={k,c:125,b:0,t:2,x,y,v};TECH.push(n);TECHK.set(k,n)})}
for(const[t,l]of[['mil',[['msaege',1,1,.18],['pressl',1,1,.18]]],['zkiste',[['msaege',1,1,.7],['pressl',1,1,.7]]],['fest',[['pressl',1,1,.3]]],['heli',[['msaege',1,1,.35]]]])if(LOOT[t])LOOT[t][2].push(...l);
if(typeof EXTRA!=='undefined')EXTRA.push(['msaege',1],['pressl',1],['brennst',10]);Object.assign(ROHW,{msaege:150,pressl:150});
Object.assign(TRAGL,{msaege:[0,0,0,0,0,0],pressl:[0,0,0,0,0,0]});
Object.assign(GRIFFE,{msaege:{r:[0,-.008,.05,.02,.94],l:[-.104,.052,-.16,.02,.94]},pressl:{r:[0,-.008,.05,.02,.94],l:[0,-.1,-.29,.06,.94]}});
const MOTW={msaege:[[.27,-.345,-.56],[.1,.5,-.16]],pressl:[[.26,-.315,-.53],[.1,.4,-.1]]};
const MOT={an:0,t:0,l:0,s:0,ph:0,
 da(){const w=weapon();return w&&w.mot?w:null},
 sprit(){return(P.mb||0)>0||cnt('brennst')>0},
 // Ein Teil Brennstoff reicht für einige Sekunden Arbeit
 zieh(w){P.mb=(P.mb||0)-w.cd;if(P.mb<=0&&cnt('brennst')>0){take('brennst',1);P.mb+=w.mot;UI.dirty=1}},
 takt(dt){const w=this.da(),an=!!(w&&IN.act&&!dead&&!paused&&!UI.p&&!build&&!P.bod&&this.sprit()&&!faehrt()&&!schwimmt());this.an+=((an?1:0)-this.an)*(1-Math.exp(-dt*(an?9:5)));if(this.an<.02){this.an=0;return}
  if((this.t-=dt)<=0){this.t=.075;const b=this.an,h=REN.t-this.s<.3;if(w&&w.id==='pressl'){this.k=!this.k;if(this.k){SND.noise(.045,h?2300:1300,{v:.13*b});SND.tone(92,.06,{v:.12*b,t:'square',to:60})}}else{const f=(h?88:112)+Math.random()*7;SND.tone(f,.12,{v:.055*b,t:'sawtooth',to:f*.94});SND.tone(f*2.02,.1,{v:.024*b,t:'square'});SND.noise(.09,h?1900:900,{v:(h?.07:.035)*b})}}
  if(an&&(this.l-=dt)<=0){this.l=1.1;for(const e of E){if(e.hp<=0||(e.z||0)!==S.fz)continue;const d=hyp(e.x-P.x,e.y-P.y);if(e.m.prey){if(d<300)e.flee=Math.max(e.flee||0,4)}else if(e.st==='idle'&&e.ms==null&&!e.np&&d<270&&Math.random()<.4)e.st='chase'}}}
};
{const a0=act;act=function(){const w=P&&!(P.cd>0||P.roll>0)&&!faehrt()&&!wurfDa()&&MOT.da();if(!w)return a0.apply(this,arguments);if(!MOT.sprit()){P.cd=.6;P.sw=0;SND.fx('no');return say('Kein Brennstoff mehr. Koch ihn aus Fett und Stoff oder such in Fässern')}
  const fx=SND.fx;SND.fx=function(n,...r){return n==='swing'?0:fx.call(this,n,...r)};let r;try{r=a0.apply(this,arguments)}finally{SND.fx=fx}if(P.cd>0)MOT.zieh(w);return r};
 const u0=update;update=function(dt){u0(dt);if(S&&P&&!paused)MOT.takt(dt)};
 const h0=hiebAb;hiebAb=function(i,o,...r){if(MOT.da())MOT.s=REN.t;return h0(i,o,...r)};
 // Kein Ausholen: Die Maschine bleibt vor dem Körper, zittert und drückt nach vorn
 const e0=EGO.hand;EGO.hand=function(dt){const w=P&&!build&&MOT.da();if(!w)return e0.call(this,dt);const s=P.sw;P.sw=0;try{e0.call(this,dt)}finally{P.sw=s}const h=this.ha;if(!h||!h.visible||h.userData.it!==w.id)return;
  const U=h.userData,a=MOT.an,g=h.children[0];if(U.mo===undefined){U.mo=[];for(const t of w.id==='msaege'?['ko','ku']:['mei'])if(WAF.M[w.id+'.'+t]){const m=new THREE.Mesh(WAF.netz(w.id+'.'+t),g.children[0]?g.children[0].material:WAF.stoff());g.add(m);U.mo.push(m)}}
  const r=()=>Math.random()-.5,z=a*(REN.t-MOT.s<.3?1:.55);h.position.x+=r()*.0035*z;h.position.y+=r()*.0045*z;h.position.z+=r()*.004*z-.055*a;h.rotation.x+=r()*.011*z-.03*a;h.rotation.z+=r()*.012*z;
  if(w.id==='msaege'){MOT.ph=(MOT.ph+Math.min(dt,.05)*a*3.1)%.044;if(U.mo[0])U.mo[0].position.z=-MOT.ph%.022;if(U.mo[1])U.mo[1].position.z=MOT.ph%.022}else if(U.mo[0])U.mo[0].position.z=a>.1?-.022*Math.abs(Math.sin(REN.t*46))*a:0}}
{const DU='#2b2c2c',GU='#232120',ST='#55565a',HE='#a7aab0',GE='#c08a22',GD='#946a1c',RO='#94402c',RD='#6d2a1e';
 // Hinterer Bügelgriff mit Gashebel
 const buegel=(b,y0=.058)=>{b.band([[-.07,y0],[.03,y0+.006],[.052,y0-.01],[.056,.02],[.055,-.034],[.048,-.058],[.028,-.067],[-.07,-.056]],.0135,.0125,3,GU);b.band([[.034,.034],[.026,.016],[.029,-.004]],.0068,.005,2,HE);};
 WAF.M.msaege=b=>{const{umr,rohr,ring,band,niete,N}=b;buegel(b);
  // Gehäuse: unten Tank und Kurbelgehäuse, oben Haube
  umr([[-.055,.062,.012],[-.055,-.058,.012],[-.29,-.058,.014],[-.3,-.01,.01],[-.292,.045]],-.047,.047,1,DU,.006);umr([[-.06,.05],[-.06,.088,.018],[-.12,.112,.02],[-.215,.112,.02],[-.262,.078,.014],[-.262,.045]],-.05,.05,1,GE,.007);umr([[-.075,-.02,.01],[-.075,-.05,.01],[-.2,-.05,.01],[-.2,-.02,.01]],-.0505,.0505,1,GD,.004);
  for(const s of[-1,1])for(let i=0;i<6;i++)umr([[-.1-i*.02,.096],[-.111-i*.02,.096],[-.113-i*.02,.066],[-.102-i*.02,.066]],s>0?.0492:-.0512,s>0?.0512:-.0492,3,'#17150f',.0005);
  // Anwerfer links, Kettenraddeckel rechts
  rohr([-.05,.005,-.165],[-.0635,.005,-.165],.044,.04,1,ST,26);for(let i=0;i<8;i++){const a=i/8*TAU;umr([[-.165+Math.cos(a)*.034,.005+Math.sin(a)*.034],[-.165+Math.cos(a+.3)*.034,.005+Math.sin(a+.3)*.034],[-.165+Math.cos(a+.25)*.018,.005+Math.sin(a+.25)*.018]],-.0648,-.063,3,'#101112',.0002)}rohr([-.0635,.005,-.165],[-.067,.005,-.165],.011,.009,2,HE,14);
  umr([[-.13,.052,.014],[-.13,-.04,.014],[-.29,-.04,.02],[-.31,.03,.018],[-.27,.052,.014]],.047,.0625,1,ST,.004);for(const z of[-.2,-.245])niete(.064,.012,z,.0065,2,HE);
  rohr([.02,.112,-.09],[.02,.124,-.09],.015,.014,3,GU,18);rohr([-.052,-.03,-.095],[-.062,-.03,-.095],.0145,.0135,3,GU,18);
  // Auspuff vorn
  umr([[-.29,.03,.006],[-.29,-.045,.006],[-.322,-.045,.008],[-.322,.03,.008]],-.044,.018,1,'#77736a',.004);for(let i=0;i<3;i++)umr([[-.3225,.018-i*.014],[-.3235,.018-i*.014],[-.3235,.011-i*.014],[-.3225,.011-i*.014]],-.034,.006,3,'#0c0c0c',.0002);
  // Vorderer Bügel: links senkrecht zum Greifen, oben quer
  const P9=[[-.05,-.04,-.16],[-.088,-.036,-.16],[-.104,-.018,-.16],[-.106,.1,-.16],[-.094,.134,-.16],[-.066,.146,-.16],[.034,.146,-.16],[.054,.134,-.16],[.0575,.1,-.16],[.054,.05,-.16]];for(let i=0;i<P9.length-1;i++)rohr(P9[i],P9[i+1],.0112,.0112,3,GU,14);for(const p of P9.slice(1,-1))rohr([p[0]-.0001,p[1],p[2]-.0001],[p[0],p[1],p[2]],.0112,.0112,3,GU,14);
  // Handschutz
  umr([[-.225,.075],[-.252,.17,.006],[-.262,.17,.006],[-.24,.07]],-.075,.052,3,GU,.004);
  // Schwert mit Schlitz und Umlenkstern
  umr([[-.29,.05],[-.7,.048,.03],[-.742,.0175,.034],[-.7,-.013,.03],[-.29,-.015]],.0265,.0335,2,'#b9bbbd',.0012);umr([[-.33,.025,.008],[-.62,.024,.008],[-.62,.011,.008],[-.33,.01,.008]],.0255,.0345,1,'#8e9195',.0006);for(const z of[-.66,-.69])niete(.0345,.0175,z,.004,1,ST);
  // Kette um die Spitze, dort dreht sie zu schnell, um sie zu sehen
  for(let i=0;i<7;i++){const a=-Math.PI/2+(i+.5)/7*Math.PI,z=-.703-Math.cos(a)*.037,y=.0175+Math.sin(a)*.0335;rohr([.0262,y,z],[.0338,y,z],.0062,.0062,2,i%2?'#6d7074':'#94989d',8)}};
 // Kettenglieder oben und unten, sie laufen gegeneinander
 const glied=(b,y,o)=>{for(let i=0;i<18;i++){const z=-.312-i*.022;b.umr([[z,y],[z-.015,y],[z-.0135,y+o*.006],[z-.0085,y+o*.0045],[z-.004,y+o*.0098],[z,y+o*.0085]].slice()[o>0?'slice':'reverse'](),.0258,.0342,2,i%2?'#7b7f84':'#a4a8ad',.0006)}};
 WAF.M['msaege.ko']=b=>glied(b,.0485,1);WAF.M['msaege.ku']=b=>glied(b,-.0135,-1);
 WAF.M.pressl=b=>{const{umr,rohr,ring,band,niete,N}=b;buegel(b,.056);
  // Motorblock und Zylinder mit Kühlrippen
  umr([[-.055,.06,.012],[-.055,-.058,.012],[-.17,-.052,.016],[-.17,.06,.016]],-.042,.042,1,RO,.007);umr([[-.075,.058],[-.082,.088,.012],[-.15,.088,.012],[-.157,.058]],-.034,.034,1,DU,.005);for(let i=0;i<4;i++)umr([[-.09-i*.016,.0885],[-.099-i*.016,.0885],[-.099-i*.016,.092],[-.09-i*.016,.092]],-.028,.028,3,'#101010',.0004);
  rohr([0,.002,-.165],[0,.002,-.345],.0415,.039,1,ST,28);for(let i=0;i<8;i++)ring(-.185-i*.018,.002,.0465,.0062,1,i%2?'#5e5f63':'#4a4b4f',28);ring(-.352,.002,.043,.018,1,RD,28);
  // Luftflasche oben auf mit Ventil und Schlauch
  rohr([.0,.077,-.17],[.0,.077,-.31],.0255,.0255,1,RD,24);rohr([0,.077,-.31],[0,.077,-.328],.0255,.012,1,RD,24);rohr([0,.077,-.328],[0,.077,-.342],.0085,.0085,2,HE,14);for(const z of[-.195,-.285])ring(z,.077,.0272,.009,1,DU,24);
  {const S9=[[0,.077,-.342],[.024,.072,-.356],[.04,.05,-.356],[.044,.022,-.345],[.043,.004,-.33]];for(let i=0;i<4;i++)rohr(S9[i],S9[i+1],.0052,.0052,3,GU,10)}
  // Hülse und Meißelaufnahme
  rohr([0,.002,-.36],[0,.002,-.435],.034,.0265,1,ST,26);ring(-.44,.002,.0305,.016,2,HE,26);rohr([0,.002,-.448],[0,.002,-.475],.0225,.0185,1,DU,22);
  // Vorderer Griff an einer Schelle
  ring(-.29,.002,.0495,.021,1,DU,28);rohr([0,-.042,-.29],[0,-.06,-.29],.0125,.0125,2,HE,14);rohr([0,-.056,-.29],[0,-.152,-.29],.0158,.0168,3,GU,18);for(let i=0;i<6;i++)rohr([0,-.066-i*.014,-.29],[0,-.0705-i*.014,-.29],.0174,.0174,3,'#161514',18);
  // Warnstreifen und Schrauben
  for(const s of[-1,1]){for(let i=0;i<3;i++)umr([[-.075-i*.026,.034],[-.088-i*.026,.034],[-.097-i*.026,.012],[-.084-i*.026,.012]],s>0?.0415:-.0428,s>0?.0428:-.0415,0,'#c9a13a',.0003);for(const[z,y]of[[-.066,.046],[-.066,-.044],[-.158,-.04],[-.158,.046]])niete(s*.0428,y,z,.0042,2,HE)}};
 WAF.M['pressl.mei']=({rohr})=>{rohr([0,.002,-.46],[0,.002,-.62],.0128,.0122,2,'#9b9ea2',16);rohr([0,.002,-.5],[0,.002,-.508],.0178,.0178,2,'#7d8084',18);rohr([0,.002,-.62],[0,.002,-.72],.0122,.0018,2,'#c4c6c9',10)}}
{const b0=gartenBilder;gartenBilder=function(){b0();const mk=(k,f)=>{const c=cv(16,16);f(c);IC[k]=IC[k]||outline(c);ICU[k]=IC[k].toDataURL()};mk('msaege',c=>{R(c,1,6,6,5,'#b88a2c');R(c,7,7,8,2,'#a7aab0')});mk('pressl',c=>{R(c,1,5,5,5,'#8a3626');R(c,6,6,5,3,'#55565a');R(c,11,7,4,1,'#a7aab0')})}}
