// Restlicht: Technikräume in drei Stufen. Sicherung in den Kasten, dann läuft der Strom für kurze Zeit: Karte durchziehen, hinein, mitnehmen, weg.
// In jedem Raum liegt die Karte für die nächste Stufe. Der Trafo brummt laut, ab Stufe 2 geht beim Öffnen ein Alarm los.
// S.tr={'x,y': 0 (kein Platz) oder {i:[Tür],s Stufe,t Strom bis (Spielzeit),z geöffnet um (Inselzeit)}}
'use strict';
Object.assign(I,{
  karte1:{n:'Werkskarte',r:1,m:5,k:'mat',d:'Gelbe Karte. Öffnet Technikräume der Stufe 1 in den Städten. Liegt an Tankstellen und auf Höfen.'},
  karte2:{n:'Dienstkarte',r:2,m:5,k:'mat',d:'Blaue Karte. Öffnet Technikräume der Stufe 2 in Depots und Vorposten. Liegt in Räumen der Stufe 1.'},
  karte3:{n:'Sperrkarte',r:3,m:5,k:'mat',d:'Rote Karte. Öffnet die Sperrräume in den Kasernen. Liegt in Räumen der Stufe 2.'},
  sich:{n:'Sicherung',r:1,m:10,k:'mat',d:'Für den Sicherungskasten neben einem Technikraum. Der Strom läuft damit nur kurz.'}});
for(let s=1;s<4;s++)ob('ktue'+s,{n:['','Technikraum','Technikraum Stufe 2','Sperrraum'][s],so:1,wall:1,opq:1,use:'ktue',ks:s});
ob('ktoff',{n:'Offene Stahltür',so:0});
ob('ksich',{n:'Sicherungskasten',so:1,inn:0,use:'ksich'});
ob('kdecke',{n:'Betondecke',so:0,lt:[58,'#ffe6b8']});
for(const[t,l]of Object.entries({home:[['sich',1,1,.7],['karte1',1,1,.35]],crate:[['sich',1,1,.8]],fund:[['sich',1,1,.5]],mil:[['sich',1,2,.8]]}))if(LOOT[t])LOOT[t][2].push(...l);
const TRFA=['','#d8a520','#2f74c8','#c23a2c'],TRZ=75;
const TRR={t:0,w:0,
  stufe(p){return p.k==='town'?1:p.k==='camp'?/Kaserne/.test(p.n||'')?3:2:0},
  da(){return S&&P&&S.over&&!S.in&&!S.wo&&!S.tp&&!S.gast},
  plan:['WWWWW','WA.BW','W.L.W','W...W','WWDWW'],
  stell(){const z=S.over;if(!z.poi||S.fz)return;const m=S.tr=S.tr||{};for(const p of z.poi){const s=this.stufe(p),k=p.x+','+p.y;if(!s||m[k]!==undefined)continue;const d=hyp(p.x*T-P.x,p.y*T-P.y);if(d>1150||d<420)continue;m[k]=0;const R=RNG(((p.x*3571)^(p.y*92821)^S.seed)>>>0);
      for(let t=0;t<260;t++){const a=R()*TAU,q=4+R()*(p.r+5),x=Math.round(p.x+Math.cos(a)*q),y=Math.round(p.y+Math.sin(a)*q);if(!this.frei(x,y)||hyp(x*T-P.x,y*T-P.y)<300)continue;m[k]={i:this.bau(x,y,s),s};break}return}},
  frei(x,y){for(let v=-3;v<5;v++)for(let u=-3;u<4;u++){if(!inZ(x+u,y+v))return false;const i=idx(x+u,y+v),o=O[Z.o[i]],g=Z.g[i];if(g===G.WATER||g===G.VOID||g===G.LAVA||nass(i)||S.fl&&S.fl[i]!=null||o&&(o.st||o.so&&!['oak','pine','dead','bush','rock'].includes(o.id)||o.box||o.use||o.wall))return false;if(g===G.WOOD||g===G.ROAD&&v<3)return false}return!wsGeb(x,y)},
  bau(x,y,s){let tue=0;const box=[];for(let r=0;r<5;r++)for(let c=0;c<5;c++){const i=idx(x-2+c,y-2+r),k=this.plan[r][c];Z.g[i]=G.CONC;for(const n of['hp','box','bt'])if(Z[n])delete Z[n][i];setObj(i,{W:'dwall',D:'ktue'+s,A:s>1?'mil':'crate',B:s>2?'wschrank':'mil',L:'kdecke'}[k]||0);if(k==='D')tue=i;if(k==='A'||k==='B')box.push(i);REN.dirty(i)}
    setObj(tue+Z.w+1,'ksich');{const w=new Set;for(let c=0;c<5;c++){const j=idx(x-2+c,y+3);if(O[Z.o[j]]?.so&&Z.o[j]!==OID.ksich)setObj(j,0)}for(let r=0;r<6;r++)for(let c=0;c<5;c++)w.add(idx(x-2+c,y-2+r));Z.gone=(Z.gone||[]).filter(e=>!w.has(e[0]))}this.fuell(tue,s);if(typeof FLOW==='object')FLOW.t=0;REN.map=null;REN.lit.clear();return tue},
  kisten(i){const W=S.over.w;return[i-3*W-1,i-3*W+1]},
  fuell(i,s){const[a,b]=this.kisten(i),z=S.over,r=k=>rollLoot(k,RNG(Math.random()*2**31|0)),zu=(l,i,q)=>{const e=l.find(e=>e.i===i);if(e)e.q=Math.min(e.q+q,cap(i));else l.push({i,q})};
    const l=r(['','crate','mil','mil'][s]),m=r(['','mil','lager','waffk'][s]);zu(l,'schrott',[0,18,40,80][s]);if(s<3)zu(m,'karte'+(s+1),1);else{zu(m,'verschl',1);zu(l,'sprengm',2)}z.box[a]=l;z.box[b]=m;z.bt[a]=z.bt[b]=S.t},
  von(i){for(const k in S.tr||{}){const m=S.tr[k];if(m&&m.i===i)return m}return null},
  strom(m){return m&&m.t>S.play},
  kasten(i){const m=this.von(i-Z.w-1);if(!m)return;if(this.strom(m))return say('Der Strom läuft noch '+Math.ceil(m.t-S.play)+' Sekunden');if(m.z)return say('Der Raum ist schon offen');if(!cnt('sich')){SND.fx('no');return say('Hier fehlt eine Sicherung. Sie stecken in Schränken und Kisten.')}
    take('sich',1);m.t=S.play+TRZ;SND.fx('strom');shake=Math.max(shake,2);say('Der Strom läuft. Du hast '+TRZ+' Sekunden.');UI.dirty=1;SAVE.now(S)},
  tuer(i){const m=this.von(i);if(!m)return;const k='karte'+m.s;if(!cnt(k)){SND.fx('no');return say('Diese Tür braucht eine '+I[k].n+'. '+['','Such an Tankstellen und auf Höfen.','Sie liegt in Technikräumen in den Städten.','Sie liegt in den Räumen der Depots und Vorposten.'][m.s])}
    if(!this.strom(m)){SND.fx('no');return say('Kein Strom. Setz rechts im Kasten eine Sicherung ein.')}
    take(k,1);m.t=0;m.z=S.t;SND.fx('piep');setObj(i,'ktoff');SND.fx('slam');shake=Math.max(shake,4);S.st.trm=(S.st.trm||0)+1;if(m.s>2)S.st.trs=(S.st.trs||0)+1;xp(10*m.s);if(m.s>1){SND.fx('horn');say('Alarm! Beeil dich.');for(const e of E)if(e.hp>0&&e.ms==null&&!e.gh&&!e.m.prey&&!e.m.big&&!e.m.sea&&(e.z||0)===0&&hyp(e.x-P.x,e.y-P.y)<420)e.st='chase'}quest();SAVE.now(S)},
  // Nach gut einem Tag schließt der Raum und ist wieder voll, aber nie, solange jemand in der Nähe ist
  zu(){for(const k in S.tr){const m=S.tr[k];if(!m||!m.z||S.t-m.z<1.3)continue;const x=m.i%S.over.w*T+8,y=(m.i/S.over.w|0)*T+8;if(hyp(x-P.x,y-P.y)<560||E.some(e=>e.hp>0&&hyp(e.x-x,e.y-y)<90))continue;onZ(S.over,()=>setObj(m.i,'ktue'+m.s));m.z=0;this.fuell(m.i,m.s)}},
  drin(x,y){if(!S.tr)return false;const X=tx(x),Y=tx(y),W=S.over.w;for(const k in S.tr){const m=S.tr[k];if(m&&Math.abs(X-m.i%W)<3&&Y<=(m.i/W|0)&&Y>(m.i/W|0)-5)return true}return false},
  takt(dt){if(!this.da())return;if((this.t-=dt)<=0){this.t=1.3;this.stell();if(S.tr)this.zu()}
    if(!S.tr||(this.w-=dt)>0)return;this.w=.9;for(const k in S.tr){const m=S.tr[k];if(!m||!m.t)continue;const x=m.i%Z.w*T+24,y=(m.i/Z.w|0)*T+24;if(m.t<=S.play){m.t=0;if(hyp(x-P.x,y-P.y)<300){SND.fx('no');say('Der Strom ist weg')}continue}
      if(hyp(x-P.x,y-P.y)<330){const a=ORT;ORT={x,y,z:0};try{SND.tone(100,.95,{v:.13,t:'sawtooth'})}finally{ORT=a}if(m.t-S.play<10)SND.fx('piep')}for(const e of E)if(e.hp>0&&e.st==='idle'&&!e.m.mensch&&!e.m.prey&&!e.m.big&&!e.m.sea&&(e.z||0)===0&&hyp(e.x-x,e.y-y)<190)e.st='chase'}}
};
{const c0=context;context=function(){const c=c0();if(c&&c.o){if(c.o.use==='ktue')c.t='Karte durchziehen';else if(c.o.use==='ksich'){const m=TRR.von(c.i-Z.w-1);c.t=TRR.strom(m)?'Strom läuft':'Sicherung einsetzen'}}return c};
 const i0=interact;interact=function(){const c=context();if(c&&c.o&&c.i!=null&&!S.in){if(c.o.use==='ktue')return TRR.tuer(c.i);if(c.o.use==='ksich')return TRR.kasten(c.i)}return i0()};
 const u0=update;update=function(dt){u0(dt);if(!dead)TRR.takt(dt)};
 const e0=erscheintFrei;erscheintFrei=function(x,y){return!(S&&!S.in&&!S.wo&&TRR.drin(x,y))&&e0(x,y)}}
// ---------- Aussehen: eigene Modelle ----------
{const tue=(o,f)=>{o.m(-.5,0,-.3,-.42,EH,.3,'#50565c',.01);o.m(.42,0,-.3,.5,EH,.3,'#50565c',.01);o.m(-.42,EH-.16,-.3,.42,EH,.3,'#50565c',.01);o.m(-.42,0,-.08,.42,EH-.16,.08,'#7c858c',.02,3);for(const s of[-1,1]){o.m(-.34,.12,s*.08-.012,.34,.95,s*.08+.012,'#6a737a',.012);o.m(-.34,1.05,s*.08-.012,.34,EH-.28,s*.08+.012,'#6a737a',.012);o.m(-.42,.97,s*.09-.006,.42,1.03,s*.09+.006,f,.002);for(let k=0;k<4;k++)o.r([-.36+k*.24,EH-.22,s*.085],[-.36+k*.24,EH-.22,s*.1],.018,.018,'#4a5056',8);
   // Kartenleser auf Griffhöhe
   o.m(.2,1.12,s*.1-.03,.36,1.42,s*.1+.03,'#22262a',.012);o.m(.225,1.3,s*.13-.004,.335,1.385,s*.13+.004,f,.003);o.m(.225,1.17,s*.13-.004,.335,1.185,s*.13+.004,'#0b0c0d',.001)}};
 Object.assign(MOEBB,{ktue1:o=>tue(o,TRFA[1]),ktue2:o=>tue(o,TRFA[2]),ktue3:o=>tue(o,TRFA[3]),
 ktoff:o=>{o.m(-.5,0,-.3,-.42,EH,.3,'#50565c',.01);o.m(.42,0,-.3,.5,EH,.3,'#50565c',.01);o.m(-.42,EH-.16,-.3,.42,EH,.3,'#50565c',.01);o.m(-.42,0,-.06,-.3,EH-.16,-.92,'#7c858c',.02,3)},
 ksich:o=>{o.m(-.3,.0,-.44,-.22,1.1,-.36,'#4a5056',.01);o.m(.22,.0,-.44,.3,1.1,-.36,'#4a5056',.01);o.m(-.36,.62,-.46,.36,1.5,-.2,'#8a9058',.03,3);o.m(-.31,.67,-.2,.31,1.45,-.18,'#7a804c',.012);o.m(.2,.98,-.18,.25,1.14,-.15,'#2a2d30',.008);for(let k=0;k<4;k++)o.m(-.2,1.28+k*.03,-.18,.08,1.292+k*.03,-.172,'#4a4e30',.001);o.m(-.13,.8,-.18,.13,1.02,-.172,'#e0b52c',.002);o.r([-.02,.98,-.17],[.02,.9,-.17],.012,.012,'#1a1b1c',6);o.r([.02,.93,-.17],[-.02,.84,-.17],.012,.012,'#1a1b1c',6);o.r([0,1.5,-.33],[0,EH,-.42],.03,.03,'#33373b',8)},
 kdecke:o=>{const B=betonC('#8f918c',6,.5);o.m(-2.56,EH,-2.56,2.56,EH+.22,2.56,'#8f918c',.03,2);o.m(-2.5,EH+.22,-2.5,2.5,EH+.26,2.5,'#6c6e6a',.02);for(const x of[-1,1])o.m(x*1.35-.1,EH-.12,-1.5,x*1.35+.1,EH,1.5,'#7b7d78',.02);o.m(-.5,EH-.09,-.09,.5,EH-.02,.09,'#565c61',.01);o.m(-.46,EH-.115,-.055,.46,EH-.09,.055,'#fff4d6',.01);o.m(1.1,EH+.26,-1.6,1.9,EH+.72,-.9,'#8d9499',.03,3);for(let k=0;k<5;k++)o.m(1.16,EH+.34+k*.07,-.9,1.84,EH+.37+k*.07,-.885,'#4d5358',.004)}})}
{const karte=(o,c,h)=>o.an([0,0,0],[-.25,.45,.16],1,()=>{o._('plast',c).kiste(-.46,-.29,-.016,.46,.29,.016,.03);o._('papier','#ece7da').kiste(-.4,-.22,.014,-.1,.16,.019,.01);o._('matt','#565d64').ku([-.25,.03,.02],[.07,.085,.006]);o._('matt','#565d64').kiste(-.35,-.18,.018,-.15,-.07,.023,.02);o._('metall','#c9a24a').kiste(.2,-.05,.013,.36,.09,.021,.01);for(const[y,b]of[[.19,.3],[-.12,.36],[-.19,.24]])o._('papier',h).kiste(-.03,y-.018,.014,-.03+b,y+.018,.019,.004)});
 Object.assign(SACHEN,{karte1:o=>karte(o,'#d8a520','#2b2414'),karte2:o=>karte(o,'#2f6ab4','#e8eef6'),karte3:o=>karte(o,'#b8352a','#f6e4e0'),
 sich:o=>o.an([0,0,0],[0,.3,.7],1,()=>{o._('keramik','#e6e0d2').st([-.27,0,0],[.27,0,0],.16,.16,28);for(const s of[-1,1]){o._('metall','#b8833a').st([s*.25,0,0],[s*.4,0,0],.18,.18,28);o._('metall','#c99a52').kiste(s*.4-.02+(s<0?-.12:0),-.09,-.02,s*.4+.02+(s>0?.12:0),.09,.02,.01)}o._('papier','#3f6a4a').st([-.12,0,0],[.12,0,0],.163,.163,28)})})}
// Kleine Bilder für Karten und Sicherung (Draufsicht und Einsammeln)
{const b0=gartenBilder;gartenBilder=function(){b0();for(const[k,a,b]of[['karte1','#d8a520','#2b2414'],['karte2','#2f6ab4','#e8eef6'],['karte3','#b8352a','#f6e4e0'],['sich','#c9ccc8','#8a5a2a']]){if(IC[k])continue;const c=cv(16,16);c.x.fillStyle=a;c.x.fillRect(2,k==='sich'?6:4,12,k==='sich'?5:9);c.x.fillStyle=b;if(k==='sich'){c.x.fillRect(2,6,3,5);c.x.fillRect(11,6,3,5)}else{c.x.fillRect(2,6,12,2);c.x.fillRect(4,10,5,1)}outline(c);IC[k]=c;ICU[k]=ICU[k]||c.toDataURL()}}}
