// Restlicht: Gesicherte Kiste. Ab Tag 3 bringt jeden zweiten Tag ein Hubschrauber eine Panzerkiste auf die Insel.
// Das Öffnen dauert, und das Schloss piept dabei weithin hörbar. Andere Überlebende hören es und kommen nachsehen.
// S.zk={i Feld, d Tag, s 0 zu | 1 läuft | 2 offen, r Restzeit, w nächste Welle, t Inselzeit der Landung}
'use strict';
ob('zkiste',{n:'Gesicherte Kiste',so:1,inn:1,use:'zkiste',lt:[54,'#ffb545'],pulse:1});
LOOT.zkiste=[6,8,[['schrott',35,60,5],['metall',18,30,4],['hqm',4,9,3],['teile',4,7,4],['kugel',18,34,4],['pulver',10,18,3],['medkit',1,3,3],['spreng',1,1,1.2],['sprengm',4,8,1],['mp',1,1,1.1],['karab',1,1,1],['visier',1,1,.9],['laser',1,1,.8],['platten',1,1,.9],['titan',2,4,1.5],['blutaxt',1,1,.5]].filter(e=>I[e[0]])];
const ZKI={DAU:90,t:0,p:0,an:0,
 da:()=>S&&P&&S.over&&!S.wo&&!S.tp&&!S.gast,
 ort(){const z=S.zk;return z?{x:(z.i%S.over.w)*T+8,y:(z.i/S.over.w|0)*T+8}:null},
 stell(){for(let t=0;t<260;t++){const a=Math.random()*TAU,q=38+Math.random()*34,x=Math.round(tx(P.x)+Math.cos(a)*q),y=Math.round(tx(P.y)+Math.sin(a)*q);if(!inZ(x,y)||Z.o[idx(x,y)]||abseits(x,y,80)||!MS.boden(x,y)||wsGeb(x,y))continue;let fr=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)if((u||v)&&!solidAt((x+u)*T+8,(y+v)*T+8)&&!nass(idx(x+u,y+v)))fr++;if(fr<7)continue;
   const i=idx(x,y);setObj(i,'zkiste');S.zk={i,d:dayNo(),s:0,r:this.DAU,w:0,t:+S.t.toFixed(3)};SND.fx('plane');UI.big('Gesicherte Kiste','Das Schloss braucht 90 Sekunden und ist laut. Auf der Karte gelb markiert');SAVE.now(S);return true}return false},
 // Das offene Ziel verlangt eine Kiste, und es besteht schon einen Moment
 will(){const w=!S.zk&&dayNo()>1&&!!Q[S.q]&&Q[S.q][0].startsWith('Knack eine');if(!w){this.wt=0;return false}return(this.wt=(this.wt||0)+1.5)>20},
 weg(){const z=S.zk;if(!z)return;onZ(S.over,()=>{const id=O[Z.o[z.i]]?.id;if(id==='zkiste'||id==='heliki'&&z.s===2){delete Z.box[z.i];delete Z.bt[z.i];setObj(z.i,0)}});S.zk=null},
 start(){const z=S.zk;if(!z||z.s)return;if(NET.n&&NET.rolle==='gast')NET.zu(1,{a:'zs',i:z.i});z.s=1;z.r=this.DAU;z.w=0;this.p=0;SND.fx('piep');SND.fx('metal');say('Das Schloss läuft. Such dir Deckung und halte sie dir vom Leib');SAVE.now(S)},
 auf(){const z=S.zk;z.s=2;z.o=S.t;onZ(S.over,()=>{delete Z.hp[z.i];setObj(z.i,'heliki');Z.box[z.i]=rollLoot('zkiste',RNG(Math.random()*2**31|0));Z.bt[z.i]=S.t});S.st.zk=(S.st.zk||0)+1;SND.fx('quest');SND.fx('open');xp(25);UI.big('Die Kiste ist offen','Nimm alles und verschwinde');SAVE.now(S)},
 // Wie viele kommen, und wann: früh im Spiel einer, später bis zu drei nacheinander
 wellen(){const d=dayNo();return d<5?[38]:d<9?[24,56]:[18,42,64]},
 gast(){const o=this.ort(),f=BEG.frei().filter(m=>hyp(m.x*T-o.x,m.y*T-o.y)<T*600);if(!f.length||MS.e.size>=MSG)return null;f.sort((a,b)=>hyp(a.x*T-o.x,a.y*T-o.y)-hyp(b.x*T-o.x,b.y*T-o.y));let q=null;for(let v=0;v<20&&!q;v++){q=BEG.platz(o.x,o.y,340,520,330,v>8);if(q&&!BEG.trocken(...q,o.x,o.y))q=null}if(!q)return null;const e=MS.koerper(f[Math.random()*Math.min(4,f.length)|0],...q);e.weit=1;e.zki=S.zk.i;return e},
 // Weg zur Kiste. Wer dort jemanden trifft, warnt einmal und schießt dann
 tick(e,dt){const z=S.zk;if(e.zki==null||e.st==='chase'||e.jagd&&e.jagd.hp>0)return false;if(!z||z.i!==e.zki||z.s===2&&!(Z.box[z.i]||[]).length){e.zki=null;return false}
   const o=this.ort(),w=hyp(o.x-e.x,o.y-e.y),d=hyp(P.x-e.x,P.y-e.y),nah=!dead&&!S.fz&&hyp(P.x-o.x,P.y-o.y)<190;
   if(nah&&d<210&&los(e.x,e.y-4,P.x,P.y-4)){MS.dreh(e,P.x-e.x,P.y-e.y,dt);if(!e.zkW){e.zkW=S.play+3.2;MS.sag(e,['Weg von der Kiste!','Die Kiste gehört mir!','Lass sie liegen und geh!'][Math.random()*3|0])}else if(S.play>e.zkW){e.zkW=0;MS.boese(e);e.bo=S.play+45}return true}
   if(MS.fest(e,dt))return true;if(w>24){MS.geh(e,o.x,o.y,dt,58);return true}MS.dreh(e,o.x-e.x,o.y-e.y,dt);
   if(z.s===0)this.start0(z);if(z.s!==2)return true;e.zkT=(e.zkT||0)+dt;if(e.zkT<5)return true;const b=Z.box[z.i]||[];e.lad.push(...b.splice(0,5));Z.box[z.i]=b;SND.bei(e,'open');MS.sag(e,'Hab sie!');e.zki=null;if(d<700)UI.toast(S.ms.l[e.ms].n+' hat die Kiste geplündert');return true},
 start0(z){z.s=1;z.r=this.DAU;z.w=9},
 takt(dt){if(!this.da())return;const z=S.zk;
   if(z&&z.s===1){const o=this.ort(),d=hyp(o.x-P.x,o.y-P.y),v=z.r;z.r-=dt;if((this.p-=dt)<=0&&d<520&&!S.in){this.p=z.r<10?.45:z.r<30?.9:1.6;SND.bei({x:o.x,y:o.y,z:0},'piep');LTS.push({x:o.x,y:o.y,r:60,l:.12,c:'#ffb545'})}
     const l=this.wellen(),um=this.DAU-z.r;if(z.w<l.length&&um>=l[z.w]&&d<900&&!S.in){const e=onZ(S.over,()=>this.gast());z.w++;if(e&&!(this.an>S.play)){this.an=S.play+30;UI.toast('Jemand hat das Piepen gehört')}}
     if(z.r<=0)this.auf();else if((v|0)%15===0&&(v|0)!==(z.r|0))SAVE.push()}
   if((this.t-=dt)>0||S.in||S.fz)return;this.t=1.5;
   if(z){const o=this.ort(),d=hyp(o.x-P.x,o.y-P.y),id=O[S.over.o[z.i]]?.id;if(id!=='zkiste'&&id!=='heliki'){S.zk=null;return}if(d>420&&!(UI.p==='box'&&UI.arg===z.i)&&(z.s===2&&(!(S.over.box[z.i]||[]).length||S.t-z.o>1)||z.s===0&&S.t-z.t>1.2))this.weg();return}
   const f=frac();/* Wer sie gerade als Ziel hat, wartet nicht auf den nächsten ungeraden Tag */const will=this.will();if((will?f>.24&&f<.7:dayNo()>=3&&dayNo()%2===1&&f>.25&&f<.62)&&S.zkD!==dayNo()&&!blood()&&(will||EVG.frei())&&!dead){if(onZ(S.over,()=>this.stell())){S.zkD=dayNo();EVG.war()}}}};
{const c0=context;context=function(...a){const c=c0.apply(this,a);if(c&&c.o&&c.o.use==='zkiste')c.t=S.zk&&S.zk.s===1?'Noch '+Math.ceil(S.zk.r)+' s':'Schloss starten';return c};
 const i0=interact;interact=function(...a){const c=context();if(c&&c.o&&c.o.use==='zkiste'&&c.i!=null){if(S.zk&&S.zk.s===1)return say('Noch '+Math.ceil(S.zk.r)+' Sekunden');if(!S.zk||S.zk.i!==c.i){S.zk={i:c.i,d:dayNo(),s:0,r:ZKI.DAU,w:0,t:S.t}}return ZKI.start()}return i0.apply(this,a)};
 const t0=MS.tick;MS.tick=function(e,dt){if(e.zki!=null&&e.hp>0){e.sw=Math.max(0,(e.sw||0)-dt);e.mv=0;if(e.blase){e.blase.t-=dt;if(e.blase.t<=0)e.blase=null}if(ZKI.tick(e,dt))return}return t0.call(this,e,dt)};
 const u0=update;update=function(dt){u0(dt);if(P===S?.p&&!dead)ZKI.takt(dt)};
 const g0=REN.goals;REN.goals=function(){const l=g0.call(this);if(S.zk&&!S.in&&!S.wo&&!(S.zk.s===2&&!(S.over.box[S.zk.i]||[]).length)){const o=ZKI.ort();l.push({x:o.x,y:o.y,c:'#ffcf3a',n:'Gesicherte Kiste'})}return l};
 // Schüsse und Türen: die Kiste selbst geht nicht kaputt
 MOEBB.zkiste=o=>{o.m(-.5,0,-.34,.5,.62,.34,'#59636c',.04,3);o.m(-.53,.58,-.37,.53,.72,.37,'#3a424b',.04,3);for(const x of[-.42,.42])o.m(x-.05,-.01,-.36,x+.05,.73,.36,'#2a2e34',.012);for(let i=0;i<5;i++)o.m(-.34+i*.14,.04,.342,-.27+i*.14,.12,.35,i%2?'#20242a':'#e8bf38',.004);schirmM(o,-.17,.3,.17,.5,.35,'#ffb545');for(let i=0;i<4;i++)o.m(-.13+i*.075,.19,.345,-.08+i*.075,.24,.358,'#c5ccd2',.006);o.r([.3,.62,.3],[.3,.8,.3],.03,.02,'#8b9198',8);o.r([.3,.8,.3],[.3,.86,.3],.045,.03,'#ff7a3a',10);for(const s of[-1,1])o.m(s*.53-.03,.3,-.12,s*.53+.03,.36,.12,'#8b9198',.012)}}
{const b0=gartenBilder;gartenBilder=function(){b0();const c=cv(22,18);R(c,1,4,20,13,'#59636c');R(c,1,3,20,3,'#3a424b');R(c,3,3,2,14,'#2a2e34');R(c,17,3,2,14,'#2a2e34');R(c,8,8,6,4,'#ffb545');SP.zkiste=[c]}}
