// Restlicht: Leiterluke. Klappe im oberen Boden mit eigener Leiter: spart die Treppe, und Infizierte kommen nicht hinauf.
// z.tr merkt sich wie bei Treppen, zu welcher Seite man oben aussteigt.
'use strict';
ob('luke',{n:'Leiterluke',hp:420,bd:{holz:12,metall:2},st:1,flat:1,d:'Kommt oben in den Holzboden. Geöffnet hängt eine Leiter herunter. Infizierte können sie nicht benutzen.'});
ob('lukeo',{n:'Leiterluke',hp:420,st:1,offen:'luke',flat:1});
BUILDS.push('luke');{const g=BGRUPPEN.find(g=>g[0]==='Haus');if(g)g[1].push('luke')}
const lukIst=o=>!!o&&(o.id==='luke'||o.id==='lukeo'),lukR=(z,i)=>z.tr&&z.tr[i]!=null?z.tr[i]:0;
// Seite zum Aussteigen: am liebsten geradeaus, sonst die erste freie
function lukFrei(z,i,vor){for(let k=0;k<4;k++){const d=(vor+[0,1,3,2][k])&3,j=i+TRI[d][0]+TRI[d][1]*z.w,o=O[z.o[j]];if(z.g[j]!==G.VOID&&(!o||!o.so))return d}return-1}
// Die Luke, die man gerade bedienen kann: oben vor sich, unten über sich
function lukNah(){if(!S||S.in||S.wo||!EGO.on||dead||faehrt()||reitet()||sail()||SEIL.an)return null;const f=S.fz||0;let b=null,bd=38;if(f)for(let y=-2;y<3;y++)for(let x=-2;x<3;x++){const X=(P.x>>4)+x,Y=(P.y>>4)+y;if(!inZ(X,Y))continue;const i=idx(X,Y);if(!lukIst(O[Z.o[i]]))continue;const d=hyp(X*T+8-P.x,Y*T+8-P.y)+EGO.winkel(X*T+8,Y*T+8)*12;if(d<bd){bd=d;b={f,i}}}
  if(b||f>=etagen())return b;bd=24;const z=zone(f+1);for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const X=(P.x>>4)+x,Y=(P.y>>4)+y;if(!inZ(X,Y))continue;const i=idx(X,Y);if(!lukIst(O[z.o[i]]))continue;const d=hyp(X*T+8-P.x,Y*T+8-P.y);if(d<bd){bd=d;b={f:f+1,i}}}return b}
function lukTun(){const l=lukNah();if(!l)return;const z=zone(l.f),o=O[z.o[l.i]];onZ(z,()=>setObj(l.i,o.offen||'lukeo'));EGO.neu=1;LEI.an=0;SND.fx('door');UI.dirty=1;SAVE.now(S)}
{const l0=leiterBei;leiterBei=function(){const r=l0();if(r||S.in||S.wo||!S.over||!(S.ups||[]).length)return r;const x=P.x>>4,y=P.y>>4;if(!inZ(x,y))return null;const i=idx(x,y),A=hoeheP();for(let f=clamp(Math.floor((A+.3)/EH),0,etagen()-1);f>=0;f--){const z=zone(f+1),o=(f+1)*EH;if(O[z.o[i]]?.id==='lukeo')return A>o+.4||A<f*EH-.1?null:{f,i,d:lukR(z,i),b:f*EH,o}}return null};
 const c0=context;context=function(){const c=c0();if(c)return c;const l=lukNah();return l?{t:O[zone(l.f).o[l.i]].offen?'Luke zu':'Luke auf',au:'luke'}:c};
 const a0=autoTun;autoTun=function(k){return k==='luke'?lukTun():a0(k)};
 const g0=ghost;ghost=function(){const r=g0();if(r&&build&&build.id==='luke'&&!r.rep){r.t='Luke einbauen';if(!S.fz){r.ok=false;r.why='Die Luke gehört in den Holzboden eines oberen Stockwerks'}else if(r.ok){const u=O[zone(S.fz-1).o[r.i]];r.d=lukFrei(Z,r.i,blickR());if(u&&(u.so||u.id==='wleiter')){r.ok=false;r.why='Darunter steht etwas im Weg'}else if(r.d<0){r.ok=false;r.why='Daneben ist kein Platz zum Aussteigen'}else if(r.i===idx(P.x>>4,P.y>>4)){r.ok=false;r.why='Du stehst im Weg'}}}return r};
 const d0=doBuild;doBuild=function(){const g=build&&build.id==='luke'&&ghost(),ok=g&&g.ok&&!g.rep;d0();if(ok&&O[Z.o[g.i]]?.id==='luke'){(Z.tr=Z.tr||{})[g.i]=g.d;EGO.neu=1;if(!S.luN){S.luN=1;say('Unten gegen die Leiter laufen, dann kletterst du hinauf')}}};
 // Unter einer Luke darf nichts gebaut werden, das den Schacht versperrt
 const g1=ghost;ghost=function(){const r=g1();if(r&&r.ok&&!r.rep&&build&&!S.in&&!S.wo&&(S.fz||0)<etagen()&&build.id!=='x'&&build.id!=='floor'&&O[OID[build.id]]?.so&&lukIst(O[zone((S.fz||0)+1).o[r.i]])){r.ok=false;r.why='Hier hängt die Leiter der Luke'}return r}}
// ---------- Modelle: z=-.4 ist die Seite zum Aussteigen ----------
const lukRahm=o=>{for(const s of[-1,1]){o.w(s*.46-.04,-.13,-.5,s*.46+.04,.015,.5,'#7a5231');o.w(-.42,-.13,s*.46-.04,.42,.015,s*.46+.04,'#7a5231')}};
MOEBB.luke=o=>{lukRahm(o);for(let k=0;k<5;k++)o.w(-.42,-.07,-.42+k*.168,.42,.008,-.42+k*.168+.162,k%2?'#b0835a':'#9a6b41');for(const s of[-1,1]){o.m(-.4,.006,s*.25-.03,.4,.018,s*.25+.03,'#4a5158',.004);o.m(.38,.004,s*.25-.045,.47,.03,s*.25+.045,'#7d868e',.008);o.r([-.3,.005,s*.07],[-.3,.03,s*.07],.011,.011,'#aeb9c2',7)}o.r([-.3,.03,-.07],[-.3,.03,.07],.011,.011,'#aeb9c2',7)};
// Offen steht die Klappe seitlich hoch, Weg und Leiter bleiben frei
MOEBB.lukeo=o=>{lukRahm(o);for(let k=0;k<5;k++)o.w(.43,.02,-.42+k*.168,.49,.86,-.42+k*.168+.162,k%2?'#b0835a':'#9a6b41');for(const s of[-1,1]){o.m(.418,.02,s*.25-.03,.432,.84,s*.25+.03,'#4a5158',.004);o.r([s*.23,-EH+.01,-.3],[s*.23,.0,-.39],.026,.026,'#8a6340',8,o.A);o.m(s*.23-.04,-.1,-.44,s*.23+.04,-.03,-.35,'#7d868e',.008)}for(let y=-EH+.25;y<-.1;y+=.29){const z=-.39-(y/EH)*.09;o.r([-.24,y,z],[.24,y,z],.018,.018,'#b08653',7,o.A)}};
{const d0=EGO.ding;EGO.ding=function(o,z,i,x,y,y0,...r){if(S.in||!lukIst(o))return d0.call(this,o,z,i,x,y,y0,...r);const a=-lukR(z,i)*Math.PI/2;(this.teile(o.id,0)||[]).forEach((q,k)=>this.rein(this.topf('lu:'+o.id+k,q.g,q.s,{st:1,max:16}),this.dreh(a,x+.5,y0,y+.5)))};
 const g0=EGO.geist;EGO.geist=function(...r){g0.apply(this,r);const g=REN.g;if(g&&build&&build.id==='luke'&&this.gm)for(const k in this.gm)if(k.startsWith('gluke'))this.gm[k].rotation.y=-(g.d>=0?g.d:blickR())*Math.PI/2}}
{const b0=gartenBilder;gartenBilder=function(){b0();const mk=f=>{const c=cv(16,16);R(c,0,0,16,16,'#6b4a2e');if(f){R(c,2,2,12,12,'#1a1418');for(let k=0;k<3;k++)R(c,4,4+k*4,8,1,'#b08653');R(c,4,2,1,12,'#8a6340');R(c,11,2,1,12,'#8a6340')}else{for(let k=0;k<4;k++)R(c,2+k*3,2,3,12,k%2?'#b0835a':'#9a6b41');for(const x of[4,11])R(c,x,2,1,12,'#4a5158');R(c,6,4,4,1,'#c2cbd0')}return c};SP.luke=[mk(0)];SP.lukeo=[mk(1)]}}
