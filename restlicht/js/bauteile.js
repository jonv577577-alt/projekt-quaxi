// Restlicht: weitere Bauteile. Wandrahmen, Gitterwand, Panzerglas, Fenstergitter, Schießscharte und Fensterläden.
'use strict';
ob('rahmen',{n:'Wandrahmen',hp:500,wall:1,bd:{holz:7},st:1,d:'Offener Durchgang. Setze ein Garagentor, eine Tür, ein Gitter oder Panzerglas hinein.'});
ob('gittw',{n:'Gitterwand',so:1,wall:1,win:1,hp:900,bd:{metall:5,holz:2},st:1,d:'Du siehst und schießt hindurch, aber niemand kommt durch.'});
ob('glasw',{n:'Panzerglas',so:1,wall:1,win:1,fest:1,hp:2200,bd:{metall:12,hqm:2},st:1,d:'Du siehst hinaus, und keine Kugel kommt herein.'});
ob('gittf',{n:'Fenster mit Gitter',so:1,wall:1,win:1,hp:1300,bd:{stein:8,metall:4},st:1,d:'Steinwand mit Eisenstäben im Fenster. Du schießt zwischen den Stäben hindurch.'});
ob('fscha',{n:'Schießscharte',so:1,wall:1,win:1,schl:1,hp:2400,bd:{metall:14,teile:1},st:1,d:'Schmaler Schlitz in Metall. Du triffst hinaus, Gegner treffen kaum herein.'});
ob('flade',{n:'Fensterläden',so:1,wall:1,hp:520,bd:{holz:9,metall:1},st:1,ladz:'fladeo',d:'Fenster mit Holzläden. Geschlossen sieht niemand herein, offen schießt du hinaus.'});
ob('fladeo',{n:'Fensterläden',so:1,wall:1,win:1,hp:520,bd:{holz:9,metall:1},st:1,ladz:'flade'});
const BTN=['rahmen','gittw','glasw','gittf','fscha','flade'],BTM=new Set([...BTN,'fladeo']),BTR=new Set(['gittw','glasw','door','btuer','gtor','stuer']),BTF=new Set(['gittf','fscha','flade','glasw']);
BUILDS.push(...BTN);{const g=BGRUPPEN.find(g=>g[0]==='Haus');if(g)g[1].push(...BTN)}for(const k of['rahmen','gittw','glasw'])REIHE.add(k);
Object.assign(RAID,{rahmen:[1,1,2,20],gittw:[1,2,3,60],glasw:[2,4,10,185],gittf:[1,2,4,80],fscha:[2,4,10,185],flade:[1,1,2,18],fladeo:[1,1,2,18]});
for(const[k,c,t,x,y,v]of[['gittf',30,1,0,4,null],['fscha',60,1,1,4,'gittf'],['glasw',100,2,0,8,null]]){const n={k,c,b:1,t,x,y,v};TECH.push(n);TECHK.set('b_'+k,n)}
// Laden vor der Nase: auf und zu klappen
function ladNah(){if(!S||S.in||!EGO.on||dead||faehrt()||reitet()||sail()||SEIL.an)return-1;let b=-1,bd=30;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const X=(P.x>>4)+x,Y=(P.y>>4)+y;if(!inZ(X,Y))continue;const i=idx(X,Y);if(!O[Z.o[i]]?.ladz)continue;const d=hyp(X*T+8-P.x,Y*T+8-P.y)+EGO.winkel(X*T+8,Y*T+8)*12;if(d<bd){bd=d;b=i}}return b}
function ladTun(){const i=ladNah();if(i<0)return;const h=Z.hp[i];setObj(i,O[Z.o[i]].ladz);if(h!=null)Z.hp[i]=h;EGO.neu=1;SND.fx('door');UI.dirty=1;SAVE.now(S)}
{const c0=context;context=function(){const c=c0();if(c)return c;const i=ladNah();return i<0?c:{t:O[Z.o[i]].win?'Läden zu':'Läden auf',au:'laden'}};
 const a0=autoTun;autoTun=function(k){return k==='laden'?ladTun():a0(k)};
 // In den Rahmen und ins Fenster darf man einsetzen, ohne vorher abzureißen
 const g0=ghost;ghost=function(){const r=g0();if(!r||r.ok||r.rep||!build||S.in)return r;const id=build.id,o=O[Z.o[r.i]];if(!o||fremdBau(r))return r;if(o.id==='rahmen'&&BTR.has(id)||(o.id==='fenster'||o.id==='rahmen')&&BTF.has(id)){const d=O[OID[id]];r.t='Einsetzen';r.why='';r.ok=can(d.bd);if(r.ok&&d.so&&r.i===idx(P.x>>4,P.y>>4)){r.ok=false;r.why='Du stehst im Weg'}}return r};
 const d0=doBuild;doBuild=function(){const g=build&&BTM.has(build.id)&&ghost(),ok=g&&g.ok&&!g.rep;d0.apply(this,arguments);if(ok&&Z.bs)delete Z.bs[g.i];if(ok)EGO.neu=1}}
function fremdBau(r){return/Gebiet/.test(r.why||'')}
// ---------- Aussehen: Wand liegt quer zu x ----------
{const holzR=(o,t=.13)=>{for(const s of[-1,1])o.w(s*.44-.06,0,-t,s*.44+.06,EH,t,'#7a5231',1);o.w(-.38,EH-.17,-t,.38,EH,t,'#8a5f3a');o.w(-.38,0,-t,.38,.03,t,'#6b4a2e')};
 const eisR=(o,c='#59636c',t=.07)=>{for(const s of[-1,1])o.m(s*.46-.04,0,-t,s*.46+.04,EH,t,c,.012);o.m(-.42,EH-.09,-t,.42,EH,t,c,.012);o.m(-.42,0,-t,.42,.09,t,c,.012)};
 const laden=(o,s,auf)=>{const X=(a,b,z0,z1,y0,y1,c)=>auf?o.w(s*.39-(s<0?z1:-z0),y0,.14+a,s*.39+(s<0?-z0:z1),y1,.14+b,c):o.w(s<0?-.39+a:.39-b,y0,.1+z0,s<0?-.39+b:.39-a,y1,.1+z1,c);
   for(let k=0;k<3;k++)X(k*.128+.003,k*.128+.125,0,.035,.84,1.81,['#7d5a38','#8d6843','#74512f'][k]);for(const y of[.98,1.58])X(.01,.375,.035,.06,y,y+.09,'#5e4128');for(const y of[1.0,1.6])o.m(s*.39-.03,y,auf?.13:.1,s*.39+.03,y+.05,auf?.19:.17,'#3a4046',.006)};
 Object.assign(MOEBB,{rahmen:o=>{holzR(o);for(const s of[-1,1])for(const z of[-.135,.115])o.m(s*.42-.08,EH-.26,z,s*.42+.08,EH-.2,z+.02,'#4a5158',.004)},
  gittw:o=>{eisR(o);o.m(-.42,EH/2-.03,-.035,.42,EH/2+.03,.035,'#59636c',.008);const h=EH-.18,q=.17;for(const d of[1,-1])for(let c=-.42-h;c<.42;c+=q){const x0=Math.max(-.42,c),x1=Math.min(.42,c+h);if(x1-x0<.02)continue;const y=x=>.09+(d>0?x-c:h-(x-c));o.r([x0,y(x0),d*.006],[x1,y(x1),d*.006],.007,.007,'#aab3ba',5)}},
  glasr:o=>{eisR(o,'#444d56',.12);for(const y of[.86,1.6])o.m(-.42,y-.03,-.07,.42,y+.03,.07,'#59636c',.01);for(const s of[-1,1])for(const y of[.2,.8,1.4,2])o.r([s*.46,y,-.13],[s*.46,y,.13],.018,.018,'#98a3ab',7)},
  gittr:o=>{for(let k=0;k<5;k++){const x=-.3+k*.15;o.r([x,.83,0],[x,1.82,0],.016,.016,'#3b4249',8)}for(const y of[1.1,1.55])o.m(-.39,y-.018,-.02,.39,y+.018,.02,'#454d55',.005)},
  schar:o=>{o.m(-.4,.83,-.1,.4,1.24,.1,'#4b555e',.015);o.m(-.4,1.42,-.1,.4,1.82,.1,'#4b555e',.015);for(const s of[-1,1])for(const y of[.95,1.13,1.52,1.7])for(const z of[-.1,.1])o.r([s*.32,y,z-.012],[s*.32,y,z+.012],.022,.022,'#8d98a1',7)},
  lad0:o=>{laden(o,-1,0);laden(o,1,0)},lad1:o=>{laden(o,-1,1);laden(o,1,1)}});
 const glas=()=>{const z=EGO.bauZ;EGO.bauZ=0;try{return EGO.teile('fenster',0)[1].s}finally{EGO.bauZ=z}},scheibe=()=>new Netz().box(-.42,.09,-.03,.42,EH-.09,.03,{r:0,l:0,u:0,o:0}).fertig();
 const BT3={rahmen:()=>moebelM('rahmen'),gittw:()=>moebelM('gittw'),glasw:()=>[...moebelM('glasr'),{g:scheibe(),s:glas(),gl:1}],gittf:()=>[wandTeil('wall2','k'),...moebelM('gittr')],fscha:()=>[wandTeil('wall3','k'),...moebelM('schar')],flade:()=>[wandTeil('wall1','k'),...moebelM('lad0')],fladeo:()=>[wandTeil('wall1','k'),...moebelM('lad1')]};
 const t0=EGO.teile;EGO.teile=function(id,...r){return BTM.has(id)?M3['bt:'+id]||(M3['bt:'+id]=BT3[id]()):t0.call(this,id,...r)};
 // Liegt die Wand quer? Nachbarn links und rechts oder oben und unten
 const quer=(z,i)=>{const w=j=>istWd(O[z.o[j]]);return!(w(i-1)||w(i+1))&&(w(i-z.w)||w(i+z.w))};
 const d0=EGO.ding;EGO.ding=function(o,z,i,x,y,y0,d,neu,f){if(S.in||!BTM.has(o.id))return d0.call(this,o,z,i,x,y,y0,d,neu,f);const pq=this.pops&&this.pops.get(f*1e8+i);if(pq!=null)y0+=(1-pq)*(1-pq)*.5;const a=(quer(z,i)?-Math.PI/2:0)+(WOB[i]?Math.sin(WOB[i]*60)*.03:0);
   this.teile(o.id,0).forEach((q,k)=>this.rein(this.topf('bt:'+o.id+k,q.g,q.s,q.gl?{st:1,sch:0}:{st:1,max:48}),this.dreh(a,x+.5,y0,y+.5)));
   const hp=z.hp[i];if(hp!=null&&hp/o.hp<.97&&!['rahmen','gittw'].includes(o.id)&&SP.riss){const q=hp/o.hp,k=q<.34?2:q<.67?1:0;this.rein(this.topf('btriss'+k,()=>new Netz().box(-.5,0,-.2,.5,EH,.2,{r:0,l:0,u:0,o:0}).fertig(),()=>stoff(glattT(feinB(sauber(SP.riss[k]),.1)),{at:.5}),{st:1,sch:0}),this.dreh(a,x+.5,y0,y+.5))}};
 const g0=EGO.geist;EGO.geist=function(...r){g0.apply(this,r);const id=build&&build.id,g=REN.g;if(!g||!BTM.has(id)||!this.gm)return;const a=quer(Z,idx(g.x,g.y))?-Math.PI/2:0;for(const k in this.gm)if(k.startsWith('g'+id))this.gm[k].rotation.y=a};
 const b0=gartenBilder;gartenBilder=function(){b0();const mk=(a,b,f)=>{const c=cv(16,26);R(c,0,0,16,26,a);f(c,b);return c};
   SP.rahmen=[mk('#7a5231','#1a1418',(c,b)=>c.getContext('2d').clearRect(3,4,10,22))];SP.gittw=[mk('#59636c','#aab3ba',(c,b)=>{for(let y=2;y<24;y+=3)for(let x=2;x<14;x+=3)R(c,x,y,1,1,b)})];SP.glasw=[mk('#444d56','#9cc4d4',(c,b)=>R(c,2,2,12,21,b))];
   SP.gittf=[mk('#8b8983','#20262c',(c,b)=>{R(c,3,6,10,9,b);for(let x=4;x<13;x+=2)R(c,x,6,1,9,'#7d868e')})];SP.fscha=[mk('#5d666e','#14181c',(c,b)=>R(c,3,10,10,2,b))];SP.flade=[mk('#8a5f3a','#5e4128',(c,b)=>{R(c,3,6,10,9,b);R(c,8,6,1,9,'#2a1c10')})];SP.fladeo=[mk('#8a5f3a','#9cc4d4',(c,b)=>{R(c,4,6,8,9,b);R(c,2,6,2,9,'#5e4128');R(c,12,6,2,9,'#5e4128')})]}}
