// Restlicht – Spielregeln (keine Darstellung)
'use strict';
let S=null,Z=null,P=null,E=[],SH=[],DR=[],FX=[],TX=[],TEL=[],shake=0,flash=0,FALL=[],DEAD=[],LTS=[],PLANE=null,night=0,paused=true,build=null,dead=false,hitstop=0;
const IN={x:0,y:0,act:false,roll:false,fix:false};
const idx=(x,y)=>y*Z.w+x, tx=v=>v>>4;
const inZ=(x,y)=>x>=0&&y>=0&&x<Z.w&&y<Z.h;
// Stämme halten Kugeln immer auf, Fels, Sandsack und Barrikade nur unter ihrer Höhe. Wer dahinter kniet, ist sicher.
const KFH={oak:9,pine:9,dead:9,palme:9,eistanne:9,stamm:.6,rock:.95,ore:.95,titanerz:.95,obsid:.95,eisblock:1.1,meteor:1,sandbag:1.05,bchest:.9,locker:1.9,server:1.9,wschr:1.9,herd:1};
function kugelfang(o,s){const h=KFH[o.id];if(!h)return false;const r=8-Math.min(o.inn,5);if(Math.abs((s.x&15)-7.5)>r||Math.abs((s.y+6&15)-7.5)>r)return false;if(h>8)return true;if(s.luft)return false;if(s.tn!=null)return s.ey+s.tn*hyp(s.x-s.px,s.y+6-s.py)/T<h;return s.me?false:!!P.du}
const objAt=(x,y)=>inZ(x,y)?O[Z.o[idx(x,y)]]:null;
const say=(t,c)=>UI.toast(t,c);
const DAY=1500,NWK=.4/* Ein Tag dauert 20 Minuten; NWK: was nachwächst, braucht dieselbe echte Zeit wie früher mit 8 Minuten */; // Sekunden pro Tag
const frac=()=>S.t%1, dayNo=()=>Math.floor(S.t);
const nightNo=()=>frac()>.5?dayNo():dayNo()-1;
const blood=()=>false; // abgeschafft, die Stellen im Bild fragen noch danach
const isNight=()=>{const f=frac();return f>.79||f<.21};

function newState(seed,klein){const over=klein?genWorld(seed):grosseWelt(seed);const s={gid:Math.random().toString(36).slice(2,12),seed,rev:0,t:1.3,play:0,in:0,lvl:1,q:0,over,dun:null,st:{kill:0,wood:0,box:0,town:0,boss:0,died:0,built:{},made:{}},
  p:{x:over.sx,y:over.sy,dir:0,hp:100,food:85,water:85,stam:100,inv:Array(25).fill(null),keys:{},sel:0,arm:null,bed:null}};return s}
// Etagen: Z ist immer die Ebene, auf der gerade gerechnet wird. S.fz = Etage des Spielers (0 = Erdgeschoss)
const zone=f=>f?S.ups[f-1]:S.over;
const onZ=(z,f)=>{const o=Z;Z=z;try{return f()}finally{Z=o}};
const oben=f=>{S.ups=S.ups||[];while(S.ups.length<f)S.ups.push(kLeer(kEbene(S.over.w,S.over.saat)));return S.ups[f-1]};
function enter(fahrt){if(S.in||S.wo||fahrt)pfRaus();if(S.in)S.fz=0;if(!fahrt&&S.raft){if(S.raft.sail){Z=S.over;P=S.p;ankern(1)}TG=[];FI=null}decks();S.fz=S.fz||0;dunTausch();Z=S.in?S.dun:zone(S.fz);P=S.p;zielUmzug();nachbau();postenBau();hoehleBau();schlundBau();klinikBau();autoBau();orteBau();naturBau();schiffBau();schiffSetzen();lavaWege();FLS.length=0;FLOW=flo(0);if(!S.in)for(const z of[S.over,...(S.ups||[])])z.live=onZ(z,buildLights);E=[];SH=[];DR=[];FX=[];TX=[];TEL=[];FALL=[];DEAD=[];LTS=[];PLANE=null;FLOW.t=0;REN.reset();effektWeg();if(S.in){for(const m of Z.mobs)spawn(echtArt(m.k),m.x,m.y,m)}Z.live=buildLights()}
// Was mehr ist als Natur und Ruine (Gebautes, Lichter, Strom, Geschütze, Treppen, Türen): z.bes. So muss auf der großen Karte niemand alle Felder durchsuchen
let BESA=null;const nat=o=>!o.st&&!o.bd&&/^(mondp|hpilz|hkrist)$/.test(o.id),besArt=()=>BESA||(BESA=Uint8Array.from({length:256},(_,k)=>{const o=O[k];return o&&k?(o.lt&&!nat(o)?1:0)|(o.lt&&nat(o)?64:0)|(o.tur?2:0)|(o.el?4:0)|(o.id==='stair'?8:0)|(o.id==='stairo'?16:0)|(o.st||o.bd||o.use==='door'?32:0):0}));
const LISTEN=[[1,'live'],[1,'lf'],[64,'live'],[2,'tur'],[4,'el'],[8,'sta'],[16,'std']];
function buildLights(){const A=besArt(),o=Z.o,l=[],t=[],u=[],w=[],v=[],b=Z.bes=new Set();for(let i=0;i<o.length;i++){const a=A[o[i]];if(!a||a===64)continue;b.add(i);if(a&1)l.push(i);if(a&2)t.push(i);if(a&4)v.push(i);if(a&8)u.push(i);if(a&16)w.push(i)}Z.tur=t;Z.el=v;Z.sta=u;Z.std=w;Z.lf=l;Z.lk=null;return lichtNah(l)}
// Nach dem Bauen nur die Felder F neu einsortieren. Die ganze Insel abzusuchen dauerte bei jedem Teil einen spürbaren Ruck
function listUm(z,F){if(!z.bes||!z.live||!z.lf)return z.live=onZ(z,buildLights);const A=besArt(),f=F instanceof Set?F:new Set(F);for(const k of['live','lf','tur','el','sta','std']){const l=z[k];let n=0;for(let j=0;j<l.length;j++)if(!f.has(l[j]))l[n++]=l[j];l.length=n}
  for(const i of f){if(!(i>=0&&i<z.o.length))continue;const a=A[z.o[i]];for(const[b,k]of LISTEN)if(a&b)z[k].push(i);if(a&~64)z.bes.add(i);else z.bes.delete(i)}return z.live}
// Leuchtende Pflanzen gibt es zu Tausenden: Nur die im Umkreis stehen in z.live
function lichtNah(l){const q=S&&S.p||P;if(!q)return l;const X=tx(q.x),Y=tx(q.y),A=besArt(),n=[],w=Z.w;Z.lk=(X>>3)+','+(Y>>3);for(let y=Math.max(0,Y-40);y<=Math.min(Z.h-1,Y+40);y++)for(let x=Math.max(0,X-40);x<=Math.min(w-1,X+40);x++)if(A[Z.o[y*w+x]]===64)n.push(y*w+x);return n.length?l.concat(n):l.slice()}
function lichtTakt(){const z=Z;if(z&&z.lf&&z.lk!==(tx(P.x)>>3)+','+(tx(P.y)>>3))z.live=lichtNah(z.lf)}
const besL=z=>{if(!z.bes)z.live=onZ(z,buildLights);const l=[];for(const i of z.bes)if(z.o[i])l.push(i);return l};
function setObj(i,id){const A=besArt(),a=A[Z.o[i]];if(!id&&Z.o[i])zerfall(i,O[Z.o[i]]);drT=Math.min(drT,.05);Z.o[i]=id?OID[id]:0;kMerk(Z.o,i,Z.w);if(!Z.bes||!Z.live)Z.live=buildLights();else{const n=A[Z.o[i]];for(const[b,k]of LISTEN){const l=Z[k];if((a|n)&b){const j=l.indexOf(i);if(n&b){if(j<0)l.push(i)}else if(j>=0)l.splice(j,1)}}if(n&~64)Z.bes.add(i);else Z.bes.delete(i)}FLOW.t=0;REN.map=null;REN.lit.clear()}
function setGround(i,g){Z.g[i]=g;kMerk(Z.g,i,Z.w);REN.dirty(i)}

// ---------- Rucksack ----------
const KEYS=['karte','kern','linse','frostk','glutherz'],KEY=i=>KEYS.includes(i); // eigener Platz, geht nie verloren
const cnt=k=>KEY(k)?P.keys[k]||0:P.inv.reduce((s,e)=>s+(e&&e.i===k?e.q:0),0);
const cap=i=>I[i].m||1;
function add(i,q,quiet){if(KEY(i)){P.keys[i]=(P.keys[i]||0)+q;if(!quiet)TX.push({x:P.x,y:P.y-20,t:'+'+mzahl(q,I[i].n),c:RAR[I[i].r],l:2,it:1});UI.dirty=1;return q}let n=q;for(const e of P.inv)if(e&&e.i===i&&e.q<cap(i)){const a=Math.min(n,cap(i)-e.q);e.q+=a;n-=a;if(!n)break}
  // Material zuerst in den Rucksack, Waffen und Essen gern in den Gürtel
  // Granaten und Sprengstoff kommen nie von selbst in die Leiste, die legt man selbst hinein
  const order=[...P.inv.keys()].filter(s=>s>4||I[i].k!=='wurf'&&I[i].k!=='auf');if(I[i].k==='mat')order.sort((a,b)=>(a<5)-(b<5));for(const s of order){if(!n)break;if(!P.inv[s]){const a=Math.min(n,cap(i));P.inv[s]={i,q:a};n-=a}}
  if(q-n&&!quiet)TX.push({x:P.x,y:Math.min(P.y-20,...TX.filter(t=>t.it&&t.l>.6).map(t=>t.y-9)),t:'+'+(q-n)+' '+I[i].n,c:RAR[I[i].r||0],l:1.5,it:1});
  if(n){DR.push({z:S.fz,i,q:n,x:P.x+Math.random()*16-8,y:P.y+8,l:0,wait:3});if(!quiet)say('Rucksack voll')}UI.dirty=1;return q-n}
function take(i,q){if(KEY(i)){P.keys[i]=Math.max(0,(P.keys[i]||0)-q);UI.dirty=1;return}for(let s=P.inv.length-1;s>=0&&q>0;s--){const e=P.inv[s];if(e&&e.i===i){const a=Math.min(q,e.q);e.q-=a;q-=a;if(!e.q)P.inv[s]=null}}UI.dirty=1}
// Beim Aufstellen zählt zuerst der fertige Gegenstand aus dem Rucksack, sonst das Material
const can=c=>AUFST.hat(c)||Object.entries(c).every(([k,n])=>hab(k)>=n), pay=c=>{if(AUFST.hat(c))return AUFST.weg();for(const k in c)zahle(k,c[k])};
const nearObj=(id,d=44)=>{const X=tx(P.x),Y=tx(P.y);for(let y=Y-3;y<=Y+3;y++)for(let x=X-3;x<=X+3;x++){const o=objAt(x,y);if(o&&o.id===id&&hyp(x*T+8-P.x,y*T+8-P.y)<d)return true}return false};
const station=s=>s===0||(s===1||s===3)&&schWerk()||(s===4?nearObj('bench3'):s===3?nearObj('bench2')||nearObj('bench3'):s===1?nearObj('bench')||nearObj('bench2')||nearObj('bench3'):nearObj('fire')||nearObj('kamin',52)||nearObj('herd',52));
function craft(r){if(!gelernt(r)||!station(r.s)||!can(r.c)){SND.fx('no');return false}pay(r.c);add(r.o,r.q||1);S.st.made[r.o]=(S.st.made[r.o]||0)+1;SND.fx('craft');quest();SAVE.now(S);return true}
function useItem(s){const e=P.inv[s];if(!e)return;const d=I[e.i];
  if(d.k==='eat'){if(d.bein&&!P.bein)return say('Dein Bein ist heil');if(d.h>0&&!d.f&&!d.w&&P.hp>=100&&!brauchtHilfe(d))return say('Du bist schon gesund');P.food=clamp(P.food+(d.f||0),0,100);P.water=clamp(P.water+(d.w||0),0,100);if(d.h)P.hp=clamp(P.hp+d.h*(d.h>0&&tal(20,1)?1.5:1),1,100);bewEssen(e.i,d);SND.fx(d.h>0&&!d.f?'heal':d.w>20?'drink':'eat');if(d.h>0)for(let i=0;i<8;i++)part(P.x,P.y-8,'#8ff0a0',20);const i=e.i;e.q--;if(!e.q)P.inv[s]=null;if(d.back)add(d.back,1,1);wirkung(i);mahlEssen(i)}
  else if(d.k==='les'){if(!karteLesen())return;take(e.i,1);if(UI.p)UI.close()}
  else if(d.k==='kl')anziehen(s);
  else if(d.k==='arm'){const o=P.arm;P.arm=e.i;P.inv[s]=o?{i:o,q:1}:null;SND.fx('craft')}
  else if(d.k==='aufs')return say('Im Rucksack antippen und einbauen');
  else if(d.k==='auf'){if(s<5)P.sel=s;AUFST.los(e.i,s)}
  else if(d.k==='bag'){if(P.inv.length>=35)return say('Du trägst schon einen');P.inv[s]=null;while(P.inv.length<35)P.inv.push(null);SND.fx('craft');say('10 Plätze mehr!')}
  else if(s<5)P.sel=s;
  else{const t=P.inv.slice(0,5).findIndex(x=>!x),k=t<0?P.sel:t;[P.inv[k],P.inv[s]]=[P.inv[s],P.inv[k]];P.sel=k;SND.fx('ui')}
  UI.dirty=1}
const best=f=>{let b=null;for(const e of P.inv)if(e&&f(I[e.i])){const w=waffe(e.i);if(!b||w.dmg*(w.pw||1)>b.dmg*(b.pw||1))b=w,b.id=e.i}return b};
const FIST={n:'Faust',dmg:5,cd:.42,rg:18,kb:60,pw:1};
function weapon(){const e=P.inv[P.sel],d=e&&I[e.i];if(d&&(d.k==='wep'||d.k==='tool'||d.k==='gun')){d.id=e.i;const w=waffe(e.i);w.id=e.i;return w}return FIST}
// Geschlagen wird immer nur mit dem, was man in der Hand hält. Nichts wechselt von selbst.
const toolFor=t=>{const w=weapon();return w.k==='tool'&&(w.tool===t||w.tool==='beide')?w:null};
const handDa=()=>{const e=P.inv[P.sel];return e&&IC[e.i]&&['wep','tool','gun','eat','mat','wurf'].includes(I[e.i].k)?e.i:null};
let handHin=0;function handTool(t){const g=toolFor(t);if(g)return g;const w=weapon(),h=P.inv.find(e=>e&&I[e.i].k==='tool'&&(I[e.i].tool===t||I[e.i].tool==='beide'));
  if(S.play>handHin||S.play<handHin-9){handHin=S.play+6;say(h?'Nimm '+I[h.i].n+' in die Hand':t==='axe'?'Dafür brauchst du eine Axt in der Hand':'Dafür brauchst du eine Hacke in der Hand')}
  return w.id&&w.k!=='gun'?{...w,cd:Math.max(.5,w.cd),pw:w.k==='tool'?w.pw*.3:.5}:{id:handDa(),cd:.5,pw:.4}}
// Wie am ersten Tag: Wer gar kein Werkzeug hat, hebt einen Felsbrocken auf
function brockenGeben(){if(S.tp||P.inv.some(e=>e&&e.i!=='fackel'&&(I[e.i].k==='tool'||I[e.i].k==='wep')))return;const f=P.inv.findIndex(e=>!e);if(f>=0){P.inv[f]={i:'brocken',q:1};if(!P.inv[P.sel])P.sel=Math.min(f,4);if(!cnt('fackel'))add('fackel',1,1);UI.dirty=1}}

// ---------- Kollision ----------
function solidAt(px,py,mob){const x=px>>4,y=py>>4;if(!inZ(x,y))return true;const i=idx(x,y),g=Z.g[i];if(g===G.VOID||(g===G.WATER&&!deck(i))||(mob&&g===G.LAVA))return true;const o=O[Z.o[i]];if(mob&&o&&o.offen)return mob!==2;if(!o||!o.so)return false;const n=o.inn||0;if(!n)return true;const a=px&15,b=py&15;return a>=n&&a<16-n&&b>=n&&b<16-n}
const boxHit=(x,y,r,m)=>solidAt(x-r,y-r,m)||solidAt(x+r,y-r,m)||solidAt(x-r,y+r,m)||solidAt(x+r,y+r,m)||solidAt(x,y,m)||(r>7&&(solidAt(x,y-r,m)||solidAt(x,y+r,m)||solidAt(x-r,y,m)||solidAt(x+r,y,m)));
function move(e,dx,dy,r,m){let hit=0;const st=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/3)||1;dx/=st;dy/=st;for(let i=0;i<st;i++){
    if(!boxHit(e.x+dx,e.y,r,m))e.x+=dx;else{hit=1;if(!dy||Math.abs(dx)>Math.abs(dy)*2)for(const s of[-1,1])if(!boxHit(e.x+dx,e.y+s*3,r,m)&&!boxHit(e.x,e.y+s,r,m)){e.y+=s*Math.min(1,Math.abs(dx));break}}
    if(!boxHit(e.x,e.y+dy,r,m))e.y+=dy;else{hit=1;if(!dx||Math.abs(dy)>Math.abs(dx)*2)for(const s of[-1,1])if(!boxHit(e.x+s*3,e.y+dy,r,m)&&!boxHit(e.x+s,e.y,r,m)){e.x+=s*Math.min(1,Math.abs(dy));break}}}
  return hit}
function unstick(e,r){if(!boxHit(e.x,e.y,r))return;for(let d=4;d<200;d+=4)for(let a=0;a<TAU;a+=.4){const x=e.x+Math.cos(a)*d,y=e.y+Math.sin(a)*d;if(!boxHit(x,y,r)){e.x=x;e.y=y;return}}}
function los(ax,ay,bx,by){const n=Math.ceil(hyp(bx-ax,by-ay)/6);for(let i=1;i<n;i++){const x=ax+(bx-ax)*i/n,y=ay+(by-ay)*i/n,o=objAt(x>>4,y>>4);if(o&&o.wall&&o.so&&o.id!=='rwin'&&!o.win)return false}return true}

// ---------- Wegsuche: Entfernung zum Spieler, Bauten kosten extra ----------
const FLS=[],flo=f=>FLS[f]=FLS[f]||{t:0,n:52,d:null,ox:0,oy:0};let FLOW=flo(0);
function flow(){const n=FLOW.n,d=FLOW.d=new Float32Array(n*n).fill(1e9);FLOW.ox=tx(P.x)-(n>>1);FLOW.oy=tx(P.y)-(n>>1);const B=[[ (n>>1)*n+(n>>1) ]];d[B[0][0]]=0;
  for(let c=0;c<B.length&&c<90;c++){const q=B[c];if(!q)continue;for(const i of q){if(d[i]!==c)continue;const x=i%n,y=i/n|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=n||Y>=n)continue;const wx=X+FLOW.ox,wy=Y+FLOW.oy;if(!inZ(wx,wy))continue;const gi=idx(wx,wy),g=Z.g[gi],o=O[Z.o[gi]];if(g===G.VOID||g===G.LAVA||(g===G.WATER&&!deck(gi)))continue;let w=1;if(o&&(o.so||o.offen)){if(!o.st)continue;w=o.use==='door'?(FLOW.m?tuerW(o,gi):o.hp>4000?22:o.hp>1000?14:8):o.id==='wall3'?22:o.id==='wall2'?14:8}const v=c+w,j=Y*n+X;if(v<d[j]){d[j]=v;(B[v]=B[v]||[]).push(j)}}}}}
function flowDir(e){const n=FLOW.n,x=tx(e.x)-FLOW.ox,y=tx(e.y)-FLOW.oy;if(!FLOW.d||x<1||y<1||x>=n-1||y>=n-1)return null;const D=FLOW.d;let b=D[y*n+x],r=null;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const v=D[(y+c)*n+x+a];if(a&&c&&(D[y*n+x+a]>=1e9||D[(y+c)*n+x]>=1e9||D[y*n+x+a]>b+2||D[(y+c)*n+x]>b+2))continue;if(v<b){b=v;r=[a,c]}}if(!r)return null;const wx=x+r[0]+FLOW.ox,wy=y+r[1]+FLOW.oy,o=objAt(wx,wy);return{x:wx*T+8-e.x,y:wy*T+8-e.y,st:o&&o.st&&(o.so||o.offen)?idx(wx,wy):-1}}

// ---------- Effekte ----------
function part(x,y,c,sp=40,l=.5){if(FX.length>160)return;const a=Math.random()*TAU,s=sp*(.4+Math.random());FX.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-sp*.4,c,l:l*(.6+Math.random()*.7),z:Math.random()<.4?2:1})}
const burst=(x,y,cs,n,sp)=>{for(let i=0;i<n;i++)part(x,y,cs[i%cs.length],sp)};
// In der Ego-Sicht schweben keine Zahlen und Ausrufe über Gegnern: Treffer zeigen Kreuz, Ton und Blut
const num=(x,y,t,c)=>EGO.on&&P&&(hyp(x-P.x,y-P.y)>44||/^([-−+]?\d+!?|[!?])$/.test(String(t)))?0:TX.push({x:x+Math.random()*8-4,y,t,c,l:.8});

// ---------- Gegner ----------
function spawn(k,x,y,src){const m=MOB[k],lv=S.in?Z.lvl:1,f=m.prey?1:(1+(lv-1)*.28)*egLeben(k,lv)*gefHP()*weltMod().hp*tpZahl('hp')*tpTief(.05);const e={k,m,x,y,hp:src?.hp||Math.round(m.hp*f),max:Math.round(m.hp*f),dmg:Math.round(m.dmg*(1+(lv-1)*.14)*weltMod().dm),z:0,dir:0,an:Math.random()*4,cd:.5,st:'idle',wa:0,wt:0,kx:0,ky:0,fl:0,src};if(k==='boss')e.next=2.4;gefSpawn(e,src);E.push(e);return e}
function lit(x,y){for(const i of Z.live){const o=O[Z.o[i]];if(o&&o.lt&&(o.id==='fire'||o.id==='torch'||o.id==='lampea'||o.id==='kamin')&&hyp((i%Z.w)*T+8-x,(i/Z.w|0)*T+8-y)<o.lt[0]*.72)return true}return false}
function hurtMob(e,d,kx,ky,burn){if(e.hp<=0)return;const l=!e.m.big&&!e.m.beast&&!e.m.mensch&&lit(e.x,e.y);d=Math.round(panzern(e,d*(l?1.35:1)*(.9+Math.random()*.2),kx,ky));e.hp-=d;e.fl=.12;if(!e.m.big){const w=e.m.hv?.25:1;e.kx+=kx*w;e.ky+=ky*w;if(e.wu>0&&d>9&&!e.m.hv)e.wu=0,e.cd=.5}if(e.st==='idle')e.st='chase';if(burn){e.burn=2.5;e.gift=burn===2}num(e.x,e.y-20,KRIT?d+'!':d,KRIT>1?'#ffb52e':l||e.gelb?'#ffcf5a':e.grau?'#8f979f':'#fff4e0');blutSpritz(e,kx,ky,d);burst(e.x,e.y-8,e.k==='speier'?['#c5dd55','#808e34']:e.k==='spzr'?['#ffe08a','#8f979f']:['#7c2a2a','#4b1f1f','#a8443a'],6,55);SND.fx('hit');
  if(e.hp<=0&&BOD.faellt(e))return;if(e.hp<=0){SND.bei(e,'die');if(!e.m.sea&&e.k!=='spzr')DEAD.push({z:e.z,k:e.k,d:e.dir,x:e.x,y:e.y,l:9,fo:e.m.fo||5,vx:e.kx*.9,vy:e.ky*.9});if(DEAD.length>24)DEAD.shift();burst(e.x,e.y-8,['#6b665c','#8a8478','#4a463e'],14,70);if(!e.m.prey){S.st.kill++;UI.dirty=1;xp(Math.max(3,Math.round(e.m.hp/(e.m.mensch||e.m.beast?9:6))));ortTot(e)}lagerTot(e);nachtTot(e);razTot(e);handelTot(e);hoehleTot(e);tiefeTot(e);erfolgTot(e);kampfTot(e);for(const[i,p,a,b]of e.m.dr)if(Math.random()<p)drop(i,a+Math.floor(Math.random()*(b-a+1)),e.x,e.y);if(e.src)Z.mobs=Z.mobs.filter(m=>m!==e.src);
    if(e.k==='boss'){S.st.boss++;Z.won=1;shake=12;SND.fx('quest');UI.big('Der Wärter ist besiegt','Im Tresor liegt der Funkkern');for(const x of E)if(x!==e&&x.add)x.hp=0;SAVE.now(S)}if(e.k==='koloss')kolossTot(e);pzTot(e);festTot(e);bandeTot(e);gefTot(e);weltTot(e);if(e.k==='fuerst')fuerstTot(e);quest()}}
let DZ=null;
function drop(i,q,x,y){DR.push({i,q,z:DZ??S.fz,x:x+Math.random()*12-6,y:y+Math.random()*8-4,l:0,wait:.35})}
function hurt(d,x,y,src){if(P!==S.p||(S.fz&&src==='der Koloss'))return;if(dead||P.inv0>0||P.roll>0)return;if(faehrt()){const fw=fzg();fw.hp=Math.max(0,fw.hp-d*.35);P.inv0=.3;SND.fx('metal');shake=Math.max(shake,2);if(fw.hp<=0)aussteigen();return}if(reitet())d=pferdTreffer(d);const a=schutzK();d=Math.max(1,Math.round(d*(1-a)*(1-.05*fae('zaeh'))*(1-.15*mahl('zaeh'))*(1-.08*anh('zaeh'))*.92**runeN('haut')*tpZahl('ein')*tpTief(.07)));P.hp-=d;verletzt(d,src);P.inv0=.55;P.fl=.15;shake=Math.max(shake,4);flash=.35;num(P.x,P.y-22,'-'+d,'#ff7a6a');SND.fx('hurt');gefechtWeh();const l=hyp(P.x-x,P.y-y)||1;P.kx=(P.x-x)/l*120;P.ky=(P.y-y)/l*120;UI.dirty=1;if(P.hp<=0&&!zweiterAtem())die(src||'Infizierte')}
// Beim Tod liegt alles, was man bei sich trug, im Rucksack an der Stelle. Nur auf „Ruhig“ bleibt der Gürtel.
const gurtBleibt=()=>!!(S.mod&&S.mod.s===0);
function nachlass(){const l=[],r=gurtBleibt();P.inv.forEach((e,k)=>{if(e&&!(r&&k<5))l.push(k<5?{...e,s:k}:e)});if(!r){for(const k in P.kl||{})if(P.kl[k])l.push({i:P.kl[k],q:1,w:k});if(P.arm)l.push({i:P.arm,q:1,w:'arm'})}
  return l.every(e=>e.i==='brocken'||e.i==='fackel')?[]:l}
// Zurückholen: Kleidung wieder anziehen, Gürtel wie vorher, soweit Platz ist
function nachlassHer(e){if(e.w){if(e.w==='arm'){if(!P.arm){P.arm=e.i;return e.q}}else if(!(P.kl||{})[e.w]){(P.kl=P.kl||{})[e.w]=e.i;return e.q}}
  if(e.s!=null){const h=P.inv[e.s];if(!h||h.i==='brocken'){const r={...e};delete r.s;P.inv[e.s]=r;if(h&&!cnt('brocken')&&P.inv.some(x=>!x))P.inv[P.inv.lastIndexOf(null)]=h;return e.q}}
  return 0}
function die(why){if(S.tp)return tpEnde(why);if(sail())ankern(1);if(S.auto&&S.auto.f){S.auto.f=0;S.auto.v=0}pfRaus();dead=true;P.mahl=null;P.cold=P.blut=P.krank=P.rad=P.nass=P.bein=P.schT=0;FI=null;P.hp=0;S.st.died++;lichtAus();SND.fx('dead');const lost=nachlass();
  if(lost.length){let bx=tx(P.x),by=tx(P.y),ok=0;for(let r=0;r<8&&!ok;r++)for(let y=by-r;y<=by+r&&!ok;y++)for(let x=bx-r;x<=bx+r;x++)if(inZ(x,y)&&!Z.o[idx(x,y)]&&!nass(idx(x,y))&&Z.g[idx(x,y)]!==G.VOID&&Z.g[idx(x,y)]!==G.LAVA&&!(S.raft&&!S.raft.sail&&x===S.raft.x&&y===S.raft.y+1)){const i=idx(x,y);Z.box[i]=lost;setObj(i,'bag');ok=1;(S.graves=S.graves||[]).push([S.in,i,S.fz]);break}
    if(ok){for(let i=gurtBleibt()?5:0;i<P.inv.length;i++)P.inv[i]=null;if(!gurtBleibt()){P.kl={};P.arm=null}}}
  UI.death(why,lost.length);respawnState();SAVE.now(S)}
// Der gespeicherte Stand ist schon der neue Morgen: Neuladen im Todesbild kostet nichts zusätzlich
function respawnState(){S.in=0;const bz=P.bed!=null&&(P.bedw||0)===(S.wo||0)?zone(P.bedz||0):null,b=bz&&[OID.bed,OID.bed2].includes(bz.o[P.bed])?P.bed:null;S.fz=b!=null?P.bedz||0:0;P.x=b!=null?(b%S.over.w)*T+8:S.over.sx;P.y=b!=null?(b/S.over.w|0)*T+8:S.over.sy;if(b==null&&S.wo&&S.raft){/* Immer auf einem freien Feld des Floßes aufwachen, nie im Wasser daneben */const r=S.raft,l=Object.keys(r.t).map(RK).filter(([u,v])=>!O[S.over.o[(r.y+v)*S.over.w+r.x+u]]?.so).sort((u,v)=>hyp(u[0],u[1]-1)-hyp(v[0],v[1]-1))[0]||[0,1];P.x=(r.x+l[0])*T+8;P.y=(r.y+l[1])*T+(l[1]===1&&!l[0]?7:8)}P.hp=70;P.food=Math.max(P.food,45);P.water=Math.max(P.water,45);P.stam=100;P.du=0;delete P.bod;brockenGeben()}
function respawn(){dead=false;enter();unstick(P,4);P.inv0=2;UI.dirty=1;paused=false}

// ---------- Handeln ----------
function face(dx,dy){P.ang=Math.atan2(dy,dx);P.dir=Math.abs(dx)>Math.abs(dy)*.9?(dx>0?2:3):dy>0?0:1}
// Von oben schießt man auch auf Gegner weiter unten
function nearestMob(r,see){let b=null,d=r;for(const e of E){if(e.hp<=0||e.z>S.fz||(!see&&e.z!==S.fz))continue;const q=hyp(e.x-P.x,e.y-P.y)-e.m.r;if(q<d&&(!see||(e.z<S.fz?frei(P.x,P.y-4,e.x,e.y-4):los(P.x,P.y-4,e.x,e.y-4)))){d=q;b=e}}return b}
function harvestTarget(){let b=-1,bd=30;const X=tx(P.x),Y=tx(P.y);for(let y=Y-2;y<=Y+2;y++)for(let x=X-2;x<=X+2;x++){const o=objAt(x,y);if(!o||!o.dr||o.st)continue;const dx=x*T+8-P.x,dy=y*T+8-P.y,d=hyp(dx,dy)-(Math.cos(Math.atan2(dy,dx)-(P.ang||0))*5);if(d<bd){bd=d;b=idx(x,y)}}return b}
function act(){if(P.cd>0||P.roll>0)return;BEW=null;if(faehrt()&&weapon().k!=='gun'&&!wurfDa()){P.cd=.6;return hupen()}{const wf=wurfDa();if(wf&&werfen(wf))return}const w=weapon();if(w.k==='gun'&&cnt(w.am)<=0){P.cd=.45;SND.fx('no');num(P.x,P.y-28,w.am==='pfeil'?'Keine Pfeile!':w.am==='granate'?'Keine Granaten!':'Keine Kugeln!','#ff9a7a');return}
  if(w.k==='gun'&&!laedt(w)){const e=nearestMob(w.rg,1);if(e&&w.gr)return rohr(w,e);if(e){const kr=zielSchuss(e);schussAb(w);const a=Math.atan2(e.y-6-(P.y-6),e.x-P.x);face(Math.cos(a),Math.sin(a));P.ang=a;take(w.am,1);P.cd=w.cd*.9**runeN('hast');P.sw=.16;P.shot=1;const n=w.pel||1;for(let i=0;i<n;i++){const b=a+(n>1?(i-(n-1)/2)*.11:(Math.random()-.5)*(w.spr||.05)*(P.mov?1.4:kr?.2:1)*(P.du?.6:1));SH.push({z:S.fz,hi:e.z<S.fz?1:0,dz:S.fz-e.z,l0:w.rg/w.sp*1.3,pi:w.pierce,x:P.x+Math.cos(a)*9,y:P.y-6+Math.sin(a)*9,vx:Math.cos(b)*w.sp,vy:Math.sin(b)*w.sp,d:w.dmg*adrK()*mahlS()*talFern()*(1+.08*fae('kraft')),l:w.rg/w.sp*1.3,me:1,kr,ar:w.am==='pfeil'})}SND.fx(w.am==='pfeil'?'bow':w.leise?'leise':'shot');if(w.am==='kugel'||w.xpl){schussRauch(a,w);LTS.push({x:P.x+Math.cos(a)*14,y:P.y-6+Math.sin(a)*14,r:95,l:.07,c:'#ffd98a'});shake=Math.max(shake,3);if(!EGO.on)FX.push({x:P.x+Math.cos(a)*14,y:P.y-6+Math.sin(a)*14,vx:0,vy:0,c:'#ffe08a',l:.06,z:6});for(const m of E)if(m.st==='idle'&&hyp(m.x-P.x,m.y-P.y)<(w.leise?55:230))m.st='chase'}waffeLeer(w.am);magNach(w);UI.dirty=1;return}}
  const mw=w.k==='gun'?{...FIST,id:w.id}:w,near=nearestMob(mw.rg+16);
  if(near){const a=Math.atan2(near.y-P.y,near.x-P.x),C=kombo(mw);face(Math.cos(a),Math.sin(a));P.ang=a;P.cd=mw.cd*C.cd*.9**runeN('hast');P.sw=P.sw0=Math.min(.24,mw.cd*.6)*(C.n===3?1.25:1);P.shot=0;P.held=mw.id||handDa();SND.fx('swing');P.kx+=Math.cos(a)*50;P.ky+=Math.sin(a)*50;
    for(const e of E){if(e.hp<=0||e.z!==S.fz)continue;const dx=e.x-P.x,dy=e.y-P.y,d=hyp(dx,dy)-e.m.r;if(d>mw.rg+8)continue;let q=Math.abs(((Math.atan2(dy,dx)-a+Math.PI*3)%TAU)-Math.PI);if(q>(mw.stab?.5:1.15)*C.br&&d>8)continue;if(mw.leech&&!e.m.prey)P.hp=Math.min(100,P.hp+mw.leech),UI.bars=1;nahTreffer(e,mw.dmg*ueberK(e)*adrK()*mahlS()*(1+.08*fae('kraft'))*talNah(),Math.cos(a)*(mw.kb||80),Math.sin(a)*(mw.kb||80),mw.burn,C)}return}
  if(w.k==='gun'&&NLAD&&nearestMob(w.rg,1))return;
  KOM.n=0;const i=harvestTarget();
  if(i>=0){const o=O[Z.o[i]],X=(i%Z.w)*T+8,Y=(i/Z.w|0)*T+8,t=o.tl&&!o.pk&&handTool(o.tl);face(X-P.x,Y-P.y);P.cd=o.pk?.22:t?FARM.takt(t):.46;P.sw=P.sw0=.2;P.shot=0;P.held=t?t.id:handDa();bewHack(o,t,X,Y);hiebAb(i,o,t?t.pw*(1+.5*mahl('abbau')):1,X,Y);return}
  P.cd=mw.cd;P.sw=P.sw0=.2;P.shot=0;P.held=mw.id||handDa();SND.fx('swing')}
const WOB={};
let hiebAb=(...a)=>hitObj(...a);
function hitObj(i,o,pw,X,Y){const h=(Z.hp[i]??o.hp)-pw;WOB[i]=.25;hiebStaub(o,X,Y);const wood=o.tl==='axe',met=['car','barrel','ore','server'].includes(o.id);
  if(!o.pk){SND.fx(wood?'wood':met?'metal':'stone');burst(X,Y-6,wood?['#ad7f52','#7d5535','#50773a']:['#848a92','#535862','#c98443'],5,45)}
  if(o.min&&pw<o.min){if(!(P.mt>S.play)){P.mt=S.play+3;say('Zu hart. Dafür brauchst du eine '+o.mt)}return}
  const h0=Z.hp[i]??o.hp;if(h>0){Z.hp[i]=h;ernteTeil(i,o,h0,h);return}
  delete Z.hp[i];const id=o.id;fell(i,o,P.x);setObj(i,0);if(o.erde)graben(i);if(id==='muschp')perleSuchen(id);if(id==='hei'&&Math.random()<.6&&S.in){const s=spawn('spinne',X,Y);s.st='chase';s.add=1}if(o.re)Z.gone.push([i,id,+(S.t+o.re*NWK).toFixed(2)]);o.dr.forEach(([k,a,b],nr)=>{let q=o.tl&&o.hp?ernteMenge(i,nr,a,b):a+Math.floor(Math.random()*(b-a+1)),schon=o.tl&&o.hp?ernteBisher(i,nr,a,b,1-h0/o.hp):0;{const m=.15*fae('samm')+.2*anh('samm')+.2*mahl('xp')+.1*anh('xp');if(q)q=Math.floor(q*(1+m)+Math.random()*(m?1:0))}q=Math.max(0,q-schon);if(q)add(k,q);ernteZahl(k,q)});if(!o.pk)xp(1);
  SND.fx(o.pk?'pick':'fall');if(!o.pk){shake=Math.max(shake,2);burst(X,Y-10,wood?['#50773a','#3d6031','#ad7f52']:['#848a92','#535862'],16,75)}quest()}

function fell(i,o,fx){if(!['oak','pine','dead'].includes(o.id))return;const x=i%Z.w,y=i/Z.w|0,v=SP[o.id];FALL.push({s:v[Math.floor(hash(x,y,5)*v.length)],x:x*T+8+(hash(x,y,7)*5|0)-2,y:y*T+T,t:0,d:x*T+8>=fx?1:-1})}
let blickWert=(i,d)=>d;
// Steht eine Wand zwischen mir und dem Feld i?
function wandDazwischen(ax,ay,i){const X=(i%Z.w)*T+8,Y=(i/Z.w|0)*T+8,n=Math.ceil(hyp(X-ax,Y-ay)/3),e=idx(tx(ax),tx(ay));let k=0;for(let s=1;s<n;s++){const x=tx(ax+(X-ax)*s/n),y=tx(ay+(Y-ay)*s/n),j=idx(x,y);if(j===i||j===e)continue;const o=objAt(x,y);if(o&&o.wall&&o.so&&++k>1)return true}return false}
// Was liegt vor mir? → Beschriftung für den zweiten Knopf
function context(){if(sail())return{t:'Anker werfen',see:1};if(faehrt())return autoKnopf();{const h=hundHilfe();if(h)return h}if(hundNah())return{t:'Füttern',hu:1};{const h=leutNah();if(h)return{t:'Ansprechen',le:h}}{const h=huhnNah();if(h)return{t:'Fangen',hf:h}}let b=null,bd=25;const X=tx(P.x),Y=tx(P.y);let water=false,wi=0;for(let y=Y-2;y<=Y+2;y++)for(let x=X-2;x<=X+2;x++){if(!inZ(x,y))continue;const i=idx(x,y),dx=x*T+8-P.x,dy=y*T+8-P.y,d=hyp(dx,dy);if(d<27&&nass(i)){water=true;wi=i}const o=O[Z.o[i]];if(!o||!(o.box||o.use)||EGO.on&&!S.in&&(o.use==='up'&&trFrei(S.fz,i)||o.use==='down'&&trFrei(S.fz-1,i))||(o.id==='fwand'&&!cnt('spreng'))||EGO.on&&!S.in&&(o.oben?hoeheP()<EH-.3:SPR.h>1.4))continue;const big=o.id==='bunker'||o.id==='mast'||o.id==='stollen'?12:0;const q=blickWert(i,d-big,big);if(q<bd){bd=q;b={i,o}}}
  {const a=!b&&autoKnopf();if(a)return a;const p=pferdKnopf();if(p&&(!b||p.d<bd))return p}
  if(angelH()&&(water||FI))return{t:FI?angelText():'Angeln',an:1};
  if(b){const o=b.o;if(o.box)return{...b,t:o.box==='grave'?'Aufheben':'Öffnen'};return{...b,t:{schiff:S.sch&&S.sch.f?'Anleger':'Kutter',door:o.tuer?'Tür auf':'Tür zu',fire:'Kochen',koch:'Kochen',bench:'Herstellen',bed:'Schlafen',up:'Hinauf',down:'Hinunter',bunker:'Hinein',stollen:'Hinein',leute:'Ansehen',ladder:'Hinauf',schlund:'Hinunter',tauf:'Hinauf',tzu:'Verschlossen',tab:'Hinunter',runst:'Einschalten',tglock:'Läuten',bdoor:'Tür öffnen',notstrom:'Starten',jeep:'Reparieren',zapf:'Zapfen',pult:'Abschalten',fest:festKnopf(o,b.i),wktor:'Waffenkammer',radio:'Radio',hochs:'Umschauen',brunnen:'Schöpfen',biene:'Honig nehmen',graben:'Graben',kltuer:'Tür öffnen',mast:S.mast&&!cnt('kern')?'Funkmast':'Reparieren',ruder:'Ablegen',destille:'Wasser machen',tonne:o.id==='tonne'?'Noch leer':'Abfüllen',beet:o.id==='beet'?'Säen':o.id==='beetr'||o.id==='beetxr'?'Ernten':'Wächst noch',bench2:'Herstellen',bench3:'Herstellen',verw:'Verwerten',handel:'Handeln',akku:'Strom',tresor:'Sprengen',turm:S.turm&&S.turm.an?'Ansehen':'Einsetzen'}[o.use]}}
  if(S.fz&&!b&&!EGO.on){const a=P.ang||0,x=tx(P.x+Math.cos(a)*15),y=tx(P.y+Math.sin(a)*15);if(inZ(x,y)&&Z.g[idx(x,y)]===G.VOID)return{t:'Springen',j:[x*T+8,y*T+8]}}
  if(water&&salzig(wi))return{t:'Meerwasser',w:3};
  if(water)return cnt('flasche')?{t:'Auffüllen',w:2}:{t:'Trinken',w:1};return hundStreichel()}
function interact(){const c=context();if(!c)return;if(c.au)return autoTun(c.au);if(c.pf)return pferdTun(c);if(c.hv)return hundVerbinden();if(c.hu)return hundFuettern();if(c.hs)return streicheln();if(c.le)return leutTun(c.le);if(c.hf)return huhnFangen(c.hf);if(c.w){bewStart('buck',.55,{});return wasserTun(c.w)}if(c.i!=null&&c.o&&['beet','brunnen','graben','biene','tonne','destille'].includes(c.o.use))bewStart('buck',.45,{});if(c.see)return ankern();if(c.an)return angeln();if(c.j)return springen(c.j);
  if(c.w===2){const n=cnt('flasche');take('flasche',n);add('wasser',n);SND.fx('drink');return}
  if(c.w===1){if(P.water>=98)return say('Kein Durst');P.water=Math.min(100,P.water+22);SND.fx('drink');UI.dirty=1;return}
  const{i,o}=c;
  if(o.box==='grave'){const l=Z.box[i]||[];const left=[];for(const e of l.slice().sort((a,b)=>(a.s==null)-(b.s==null))){if(nachlassHer(e))continue;const g=addOnly(e.i,e.q);if(g<e.q)left.push({...e,q:e.q-g})}if(left.length){Z.box[i]=left;say('Rucksack voll')}else{delete Z.box[i];setObj(i,0);S.graves=(S.graves||[]).filter(g=>!(g[0]===S.in&&g[1]===i&&(g[2]||0)===S.fz));say('Rucksack zurück!')}P.gna=S.play+20;SND.fx('pick');SAVE.now(S);return}
  if(o.box){openBox(i,o);return}
  switch(o.use){
    case'door':if(!o.offen&&fbTuer(i))break;if(o.offen&&E.concat([P]).some(e=>Math.abs(e.x-((i%Z.w)*T+8))<12&&Math.abs(e.y-((i/Z.w|0)*T+8))<12))return say('Da steht jemand');zuTun(o,i);break;
    case'fire':UI.open('craft',2);break;case'koch':UI.open('koch');break;case'bench':UI.open('craft',1);break;case'bench2':UI.open('craft',3);break;case'bench3':UI.open('craft',4);break;case'verw':UI.open('verw',c.i);break;case'handel':UI.open('handel');break;case'akku':netzBau();UI.open('akku',c.i);break;case'tresor':tresorTun(c.i);break;case'notstrom':notstromTun();break;case'jeep':jeepTun(c.i);break;case'zapf':zapfTun();break;case'radio':radioTun(c.i);break;case'pult':pultTun();break;case'fest':festTun(c.i);break;case'wktor':SND.fx('no');say('Verriegelt. Such das Schaltpult im Bunker.');break;case'hochs':hochTun(c.i);break;case'brunnen':brunnenTun(c.i);break;case'biene':bieneTun(c.i);break;case'graben':grabenTun(c.i);break;case'kltuer':SND.fx('no');say('Verriegelt. Im Technikraum steht ein Notstromgerät.');break;
    case'up':if(!S.ups||!S.ups[S.fz]||S.ups[S.fz].o[i]!==OID.stairo)landung(S.fz,i);etage(S.fz+1,i);break;case'down':etage(S.fz-1,i);break;
    case'bed':{P.bed=i;P.bedz=S.fz;P.bedw=S.wo||0;SCHLAF.liste();const f=frac();if(o.id==='bed2'){nachtschlaf();SAVE.now(S);break}if(E.some(e=>!e.m.prey&&!(e.ms!=null&&e.st!=='chase')&&hyp(e.x-P.x,e.y-P.y)<130))say('Zu gefährlich zum Schlafen');else if(f<.22){S.t=Math.floor(S.t)+.2399;P.hp=Math.min(100,P.hp+40);P.food=Math.max(8,P.food-12);P.water=Math.max(8,P.water-15);UI.fade();say('Aufwachpunkt gesetzt. Gut geschlafen!')}else say(f>.72?'Aufwachpunkt gesetzt. Schlafen geht ab Mitternacht.':'Aufwachpunkt gesetzt');SAVE.now(S);break}
    case'bunker':if(!S.dun||S.dun.lvl!==S.lvl)newBunker();S.back=[P.x,P.y+4];S.in=1;S.fz=0;P.x=S.dun.sx;P.y=S.dun.sy;UI.fade();SND.fx('door');enter();unstick(P,4);UI.big('Bunker',bunkerSatz());S.st.bunk=1;quest();SAVE.now(S);break;
    case'leute':pritTun(c.i);break;
    case'stollen':mineHinein();break;
    case'tonne':tonneTun(c.i,o);break;case'beet':beetTun(c.i,o);break;
    case'schiff':UI.open('schiff');break;case'ruder':ablegen();break;case'turm':turmNutzen();break;
    case'destille':if(!cnt('flasche'))say('Du brauchst eine leere Flasche');else if(!cnt('holz'))say('Die Destille braucht Holz');else{const n=Math.min(cnt('flasche'),cnt('holz'),5);take('flasche',n);take('holz',n);add('wasser',n);SND.fx('drink');SAVE.now(S);break}SND.fx('no');break;
    case'ladder':leaveBunker();break;case'schlund':case'tauf':case'tzu':case'tab':case'runst':case'tglock':tiefeTun(o.use,c.i);break;
    case'bdoor':if(!cnt('karte')){say('Die Tür braucht eine Zugangskarte');SND.fx('no');break}take('karte',1);for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const j=i+y*Z.w+x;if(Z.o[j]===OID.ddoor)setObj(j,0)}SND.fx('slam');shake=6;say('Die Panzertür öffnet sich');SAVE.now(S);break;
    case'mast':if(!cnt('kern')&&S.mast){say('Der Funkmast sendet. Ein weiterer Funkkern verstärkt ihn');break}if(!cnt('kern')){say('Der Funkmast braucht einen Funkkern aus dem Bunker');SND.fx('no');break}take('kern',1);S.mast=(S.mast||0)+1;S.lvl++;SND.fx('quest');UI.win(S.mast);quest();SAVE.now(S);break}}
// Neuer Bunker: verlorene Rucksäcke aus dem alten wandern mit
function newBunker(){const old=S.dun,keep=[];if(old)for(const i in old.box)if(old.o[i]===OID.bag)keep.push(...old.box[i]);const d=S.dun=genBunker(S.seed+S.lvl*977,S.lvl);S.graves=(S.graves||[]).filter(g=>g[0]!==1);if(keep.length){const c=d.w*((d.sy>>4)+1)+(d.sx>>4);for(const i of[c,c+1,c-1,c+2])if(!d.o[i]&&d.g[i]===G.DUNG){d.o[i]=OID.bag;d.box[i]=keep;S.graves.push([1,i]);break}}}
function addOnly(i,q){const before=DR.length,n=add(i,q,1);DR.length=before;return n}
function leaveBunker(){Z.mobs=E.filter(e=>e.hp>0&&!e.add&&e.src).map(e=>({k:e.k,x:e.x,y:e.y,hp:e.k==='boss'?undefined:e.hp}));S.in=0;[P.x,P.y]=S.back||[S.over.sx,S.over.sy];UI.fade();enter();unstick(P,4);SAVE.now(S)}
function openBox(i,o){if(o.id==='hnest'&&nestZu()){SND.fx('no');return say('Erst die alte Bärin besiegen')}if(!lagerOffen(i)||S.nl&&S.nl.i===i&&S.nl.n>0&&!S.in&&!S.wo){SND.fx('no');return say(S.nl&&S.nl.i===i?'Erst die Schmuggler besiegen':'Erst die Plünderer besiegen')}let l=Z.box[i];const t=Z.bt[i],own=o.box==='own';if(!l||(!own&&!l.length&&t&&S.t-t>2.5*NWK&&!S.in&&!o.once)){l=Z.box[i]=tiefeBeute(rollLoot(o.box,RNG(S.seed*7+i*31+(S.tp?0:Math.floor(S.t*10))+(Z.tf||0)*977),Z.lvl));if(!own){if(tal(10,1)&&LOOT[o.box]&&Math.random()<.34){const x=rollLoot(o.box,RNG(Math.random()*1e9|0)).find(x=>!l.some(y=>y.i===x.i));if(x)l.push(x)}Z.bt[i]=S.t;S.st.box++;notizFund();if(o.box==='heli')S.st.heli=(S.st.heli||0)+1;if(o.box==='air'){S.st.air=(S.st.air||0)+1;if(S.air)S.air.o=1}if(!S.in){const p=Z.poi.find(p=>p.k==='town');if(p&&hyp(i%Z.w-p.x,(i/Z.w|0)-p.y)<22)S.st.town++}}quest();SAVE.now(S)}SND.fx('open');UI.open('box',i)}

// ---------- Bauen ----------
function ghost(){const a=P.ang||0;let x=build.tx,y=build.ty;if(x==null||hyp(x*T+8-P.x,y*T+8-P.y)>BWEIT){build.tx=null;x=tx(P.x+Math.cos(a)*18);y=tx(P.y-2+Math.sin(a)*18);if(x===tx(P.x)&&y===tx(P.y)){x+=Math.abs(Math.cos(a))>=Math.abs(Math.sin(a))?Math.sign(Math.cos(a)):0;y+=Math.abs(Math.cos(a))<Math.abs(Math.sin(a))?Math.sign(Math.sin(a)):0}}
  if(!inZ(x,y))return null;const i=idx(x,y),o=O[Z.o[i]],g=Z.g[i],r={x,y,i,ok:false,t:'Bauen'},up=S.fz>0;if(up&&build.id!=='floor'&&build.id!=='x'&&g===G.VOID){r.why='Hier fehlt der Boden';return r}
  if(build.id==='x'){r.ok=!!(o&&o.st&&o.id!=='stairo')||(!o&&(up?g===G.WOOD&&i!==idx(tx(P.x),tx(P.y)):deck(i)?!KERN(x-S.raft.x,y-S.raft.y)&&haelt(relK(x,y))&&i!==idx(tx(P.x),tx(P.y)):S.fl&&S.fl[i]!=null));r.t='Abreißen';return r}
  if(build.id==='floor'){if(up){if(g===G.VOID&&!stuetze(S.fz,i))r.why='Zu weit weg von Wänden oder Treppe darunter';r.ok=g===G.VOID&&!r.why&&can(FLOOR.bd);return r}if(g===G.WATER){if(!deck(i)&&!amFloss(x,y)&&stegPruef(x,y,r))return r;if(!amFloss(x,y)||deck(i)){r.why=deck(i)?'Hier ist schon Floß':r.why||'Beginne am Ufer oder direkt am Floß';return r}if(Math.abs(x-S.raft.x)>5||Math.abs(y-S.raft.y)>5){r.why='Größer kann dein Floß nicht werden';return r}r.t='Floß erweitern';r.ok=can(FLOSSB);if(!r.ok)r.why='Ein Floßfeld kostet 5 Holz';return r}r.ok=!o&&g!==G.WOOD&&g!==G.LAVA&&can(FLOOR.bd);return r}
  const d=O[OID[build.id]],sc=S.raft&&!S.raft.sail&&!up&&deck(i);
  if(d.id==='floss'){if(S.raft){r.why='Du hast schon ein Floß';return r}if(S.fz){r.why='Geh hinunter ans Meer';return r}const b=platzFloss();if(!b){r.why='Geh an die Küste. Das Floß braucht offenes Meer.';return r}r.x=b[0];r.y=b[1];r.i=idx(r.x,r.y);r.ok=can(d.bd);return r}
  if(d.fl&&!sc&&!(o&&o.id===d.id)){r.why='Das geht nur auf deinem Floß';return r}if(sc&&d.id==='stair'){r.why='Das Floß trägt keine zweite Etage';return r}if(sc&&x===S.raft.x&&y===S.raft.y+1&&d.so){r.why='Hier steht der Steuermann';return r}
  if(d.id==='brunnenb'&&(S.fz||sc)){r.why='Ein Brunnen braucht festen Boden';return r}
  if(d.id==='stair'&&S.fz>=2){r.why='Höher geht es nicht';return r}if(o&&(o.id===d.id||o.offen===d.id)&&Z.hp[i]!=null){r.t='Reparieren';r.rep=1;r.ok=can(heilK(o,1-Z.hp[i]/o.hp));return r}
  if(o&&(o.use==='door'&&d.tuer&&d.hp>o.hp&&!d.hoch===!/^paltor/.test(o.id)||(o.id==='wall1'||o.id==='wall2')&&d.id==='fenster'||o.id==='fenster'&&/^wall[234]$/.test(d.id)||/^wall\d$/.test(o.id)&&/^wall\d$/.test(d.id)&&d.id>o.id)){r.t=d.win||o.win?'Umbauen':'Verstärken';r.ok=can(d.bd);return r}
  if(autoBlock(x*T+8,y*T+8,6)){r.why='Hier steht dein Wagen';return r}const body=e=>Math.abs(e.x-(x*T+8))<8+(e.m?.r||4)&&Math.abs(e.y-(y*T+8))<8+(e.m?.r||4);r.ok=!o&&!nass(i)&&g!==G.LAVA&&can(d.bd)&&!(d.so&&(body(P)||E.some(body)));if(!r.ok&&!o&&d.so&&body(P))r.why='Du stehst im Weg';else if(!r.ok&&!o&&nass(i))r.why='Auf dem Wasser geht das nicht';return r}
const half=c=>Object.fromEntries(Object.entries(c).map(([k,n])=>[k,Math.ceil(n/2)]));
const bKlang=()=>{if(!build||!build.still)SND.fx('build')};
function doBuild(){if(!build)return;if(S.in&&!(S.in===2&&['torch','x'].includes(build.id))){say('Hier kannst du das nicht bauen');return}const g=ghost();if(!g||!g.ok){SND.fx('no');if(g&&g.why)return say(g.why);const c=build.id==='floor'?FLOOR.bd:build.id!=='x'?O[OID[build.id]].bd:null;if(c&&!can(c))say('Dir fehlt '+fehltT(c));return}
  const X=g.x*T+8,Y=g.y*T+8,o=O[Z.o[g.i]];
  if(build.id==='x'){if(o){if(o.box&&(Z.box[g.i]||[]).length){say('Die Kiste ist nicht leer');return}delete Z.box[g.i];delete Z.hp[g.i];const b=O[OID[tuerZu(o)]].bd;if(AUFST.mit&&I['a_'+tuerZu(o)]){AUFST.mit=0;add('a_'+tuerZu(o),1)}else for(const k in b)add(k,Math.floor(b[k]/2)||1);weg(g.i)}else if(S.fz){Z.g[g.i]=G.VOID;add('holz',1)}else if(deck(g.i)){abFeld(relK(g.x,g.y));add('holz',2)}else{const w=S.fl[g.i]===G.WATER;setGround(g.i,S.fl[g.i]);delete S.fl[g.i];add('holz',w?2:1);if(w)stegNeu()}SND.fx('fall')}
  else if(build.id==='floor'&&S.fz){pay(FLOOR.bd);Z.g[g.i]=G.WOOD;S.st.up=(S.st.up||0)+1;bKlang()}
  else if(g.steg)stegBau(g.i);
  else if(build.id==='floor'&&Z.g[g.i]===G.WATER){pay(FLOSSB);S.raft.t[relK(g.x,g.y)]=1;S.st.feld=Object.keys(S.raft.t).length;decks();FLOW.t=0;bKlang();SND.fx('splash')}
  else if(build.id==='floss'){pay(O[OID.floss].bd);S.st.built.floss=1;bauFloss(g.x,g.y);UI.endBuild();UI.dirty=1;quest();SAVE.now(S);return}
  else if(build.id==='floor'){pay(FLOOR.bd);(S.fl=S.fl||{})[g.i]=Z.g[g.i];setGround(g.i,G.WOOD);bKlang()}
  else{const d=O[OID[build.id]];if(g.rep){pay(heilK(o,1-Z.hp[g.i]/o.hp));delete Z.hp[g.i]}else{pay(d.bd);delete Z.hp[g.i];setObj(g.i,d.id);S.st.built[d.id]=(S.st.built[d.id]||0)+1;if(d.el)stromGebaut(d,g.i);if(d.id==='stair'){if(EGO.on)(Z.tr=Z.tr||{})[g.i]=blickR();else if(Z.tr)delete Z.tr[g.i];landung(S.fz,g.i);say('Lauf hinauf und baue oben weiter')}if(d.id==='bed'||d.id==='bed2'){P.bed=g.i;P.bedz=S.fz;P.bedw=S.wo||0;SCHLAF.liste();say('Hier wachst du nach dem Tod auf')}if(d.id==='chest'||d.id==='regal'||d.id==='turret'||d.id==='ofen'||d.id==='stall')Z.box[g.i]=[];if(d.id==='turret')say('Öffne den Turm und lege Kugeln hinein')}bKlang()}
  build.tx=null;P.ang=Math.atan2(Y-P.y,X-P.x);face(X-P.x,Y-P.y);bewBau();if(build.id!=='x')aufstell(g.i,build.id,build.nr);UI.dirty=1;if(!build.still){quest();SAVE.now(S)}}

// ---------- Ziele ----------
const B=k=>S.st.built[k]||0,M=k=>S.st.made[k]||0;
const Q=[
  ['Sammle 8 Holz und 4 Steine',()=>[Math.min(8,cnt('holz'))+Math.min(4,cnt('stein')),12],'Halte den großen Knopf gedrückt'],
  ['Stelle eine Steinaxt her',()=>[M('axt'),1],'Tippe auf „Herstellen“'],
  ['Baue ein Lagerfeuer',()=>[B('fire'),1],'Tippe auf „Bauen“'],
  ['Baue eine Werkbank',()=>[B('bench'),1],'Fälle Bäume für Holz'],
  ['Baue Schlafsack und Kiste',()=>[Math.min(1,B('bed'))+Math.min(1,B('chest')),2],'Stoff steckt in Büschen und alten Kisten'],
  ['Überlebe die erste Nacht',()=>[S.st.dawn||0,1],'Feuerlicht schwächt Infizierte'],
  ['Durchsuche 3 Behälter in der Altstadt',()=>[S.st.town,3],'Auf der Karte markiert','town'],
  ['Stelle Metallwerkzeug oder eine Machete her',()=>[M('eaxt')+M('ehacke')+M('machete')+cnt('eaxt')+cnt('ehacke')+cnt('machete')>0?1:0,1],'8 Schrott und 6 Holz an deiner Werkbank. Schrott steckt in Fässern, Wracks und Kisten'],
  ['Trage eine Rüstung',()=>[P.arm?1:0,1],'Weste an der Werkbank'],
  ['Finde den Bunker und steige hinab',()=>[S.st.bunk||0,1],'Nimm Verbände mit','bunker'],
  ['Besiege den Wärter im Bunker',()=>[S.st.boss,1],'Die rote Kiste enthält die Zugangskarte','bunker'],
  ['Repariere den Funkmast',()=>[S.mast||0,1],'Setze den Funkkern ein','mast'],
  ['Baue eine Treppe',()=>[B('stair'),1],'Oben geht dein Haus weiter'],
  ['Plündere einen Abwurf',()=>[S.st.air||0,1],'Das Flugzeug kommt jeden zweiten Tag'],
  ['Baue 6 Stahlwände',()=>[B('wall3'),6],'Metall kommt aus dem Ofen'],
  ['Baue einen Geschützturm',()=>[B('turret'),1],'Lege danach Kugeln hinein'],
  ['Überlebe zehn Tage',()=>[S.st.moon?10:Math.min(10,dayNo()),10],'Vorräte, Verbände und ein sicherer Unterschlupf bringen dich durch'],
  ['Knack eine gesicherte Kiste',()=>[Math.min(1,(S.st.zk||0)+(S.st.kol||0)),1],'Ein Hubschrauber wirft sie an jedem zweiten Tag ab. Das Schloss braucht 90 Sekunden und ist laut'],
];
// Kapitel Technik: vor dem Meer
const kapTechnik=[
  ['Baue einen Ofen',()=>[B('ofen'),1],'Erz steckt in Erzbrocken, meist auf braunem Boden'],
  ['Schmelze 10 Metall',()=>[S.st.guss||0,10],'Leg Erz und Holz in den Ofen'],
  ['Baue die Werkbank Stufe 2',()=>[B('bench2'),1],'Dort erforschst du Baupläne'],
  ['Stelle einen Schutzanzug her',()=>[M('schutz'),1],'Für einen gefährlichen Ort'],
  ['Finde das Kraftwerk',()=>[S.kwS?1:0,1],'Zieh vorher den Schutzanzug an','kraft'],
  ['Sprenge den Stahltresor',()=>[S.st.tresor||0,1],'Erforsche den Sprengsatz an der Werkbank Stufe 2','kraft'],
  ['Bring Strom in deine Basis',()=>[Math.min(1,B('akku'))+Math.min(1,B('windrad')+B('solar')),2],'Stromkasten, dazu Windrad oder Solarplatte'],
  ['Baue ein Spulengeschütz',()=>[B('spule'),1],'Es braucht nur Strom, keine Kugeln']];
// Kapitel Meer: kommt direkt nach dem Funkmast
const FLOSSB={holz:5};
const insel=k=>[(S.st.insel||{})[k]?1:0,1],teil=k=>[(cnt(k)||S.turm&&S.turm[k])?1:0,1];
Q.splice(12,0,
  ['Baue ein Floß an der Küste',()=>[B('floss'),1],'„Bauen“ öffnen und ans Meer gehen'],
  ['Segle aufs offene Meer',()=>[S.st.meer||0,1],'Ans Ruder, dann immer geradeaus','see'],
  ['Erreiche die Palmeninsel',()=>insel('palme'),'Sammle unterwegs Treibgut','palme'],
  ['Durchsuche das Schiffswrack',()=>teil('linse'),'Im Rumpf glänzt etwas','palme'],
  ['Vergrößere dein Floß auf 12 Felder',()=>[Math.max(9,S.st.feld||0),12],'Fundament direkt am Floß bauen'],
  ['Erreiche das Frostkap',()=>insel('frost'),'Nimm Holz und Steine für ein Feuer mit','frost'],
  ['Stelle einen Pelzmantel her',()=>[M('mantel'),1],'Robben und Eiswölfe geben Fell','frost'],
  ['Hole das Kühlmittel aus der Station',()=>teil('frostk'),'Er liegt in der Kühlkammer','frost'],
  ['Stelle eine Titanhacke her',()=>[M('thacke'),1],'Titanerz braucht eine Metallhacke','frost'],
  ['Erreiche das Aschehorn',()=>insel('vulkan'),'Tritt nicht in die Lava','vulkan'],
  ['Besiege den Brandmeister',()=>[S.st.fuerst||0,1],'Er wartet mitten im Krater','vulkan'],
  ['Entzünde den Leuchtturm',()=>[S.st.licht||0,1],'Setze Linse, Kühlmittel und Brennerdüse ein','turm']);
Q.push(['Sichere eine Tür mit einem Schloss',()=>[S.st.lock||0,1],'Stell dich an deine Tür und tippe auf „Schloss“']);
Q.push(['Wehre einen Überfall ab',()=>[S.st.raz||0,1],'Andere Überlebende raiden, wenn deine Basis lohnt und sie genug Ausrüstung haben']);
Q.splice(12,0,...kapTechnik);
// Reihenfolge: Leichtes vor Schwerem. Treppe und Turm gehören vor die Technik, Stahl und Abwurf vor das Meer.
{const hol=t=>Q.splice(Q.findIndex(q=>q[0].startsWith(t)),1)[0],a=[hol('Baue eine Treppe'),hol('Baue einen Geschützturm')],b=[hol('Baue 6 Stahlwände'),hol('Plündere')];Q.splice(12,0,...a);Q.splice(Q.findIndex(q=>q[0].startsWith('Baue ein Floß')),0,...b)}
// Fassung 13: Schloss, Handelsposten und Aufträge kommen früh dran. Q12 ist die Reihenfolge davor.
const Q12=Q.slice();
{const nach=t=>Q.findIndex(q=>q[0].startsWith(t))+1,s=Q.splice(Q.findIndex(q=>q[0].startsWith('Sichere eine')),1)[0];Q.splice(nach('Durchsuche 3'),0,s);
Q.splice(nach('Trage eine'),0,['Finde den Handelsposten',()=>[S.poS?1:0,1],'Dort bist du sicher und kannst handeln','post'],['Kauf oder verkauf etwas',()=>[S.st.hand||0,1],'Sprich den Händler an','post'],['Erledige einen Auftrag',()=>[S.st.job||0,1],'Beim Händler unter „Aufträge“']);
Q.splice(nach('Baue die Werkbank Stufe 2'),0,['Bau einen Aufsatz an eine Waffe',()=>[S.st.aufs||0,1],'Vom Händler oder aus der Werkbank Stufe 2'])}
// Offene Ziele der Reihe nach. S.zw: vom Spieler gewähltes Ziel, S.zd: außer der Reihe erledigt
const offenQ=n=>{const l=[];for(let k=S.q;k<Q.length&&l.length<n;k++){if((S.zd||[]).includes(Q[k][0]))continue;const[a,b]=Q[k][1]();if(a<b||k===S.q)l.push(Q[k])}return l};
const wahlQ=()=>S.zw&&Q.find((q,k)=>q[0]===S.zw&&k>=S.q&&!(S.zd||[]).includes(q[0]));
// Fassung 14
const Q13=Q.slice();
{const nach=t=>Q.findIndex(q=>q[0].startsWith(t))+1;Q.splice(nach('Repariere den'),0,['Trag etwas an Kopf, Beinen und Füßen',()=>[S.st.kleid||0,3],'In Schränken, vom Militär oder selbst gemacht'],['Plündere eine Absturzstelle',()=>[S.st.heli||0,1],'Alle vier Tage stürzt ein Hubschrauber ab'])}
// Fassung 15
const Q14=Q.slice();
{const nach=t=>Q.findIndex(q=>q[0].startsWith(t))+1;Q.splice(nach('Erledige einen Auf'),0,['Fang ein Huhn und bau ihm einen Stall',()=>[Math.min(1,S.st.huhn||0)+Math.min(1,B('stall')),2],'Hühner laufen auf Wiesen herum'],['Betritt die alte Mine',()=>[S.st.mine||0,1],'Nimm eine Hacke und Fackeln mit','stollen'],['Baue 10 Kohle ab',()=>[Math.min(10,S.st.kohle||0),10],'Schwarze Adern im Fels der Mine','stollen']);
Q.splice(nach('Plündere eine Abs'),0,['Besiege die alte Bärin',()=>[S.st.brut||0,1],'Sie lebt tief in der Mine','stollen'])}
// Fassung 16
const Q15=Q.slice();
{const nach=t=>Q.findIndex(q=>q[0].startsWith(t))+1;Q.splice(nach('Durchsuche 3'),0,['Finde 2 Notizen',()=>[S.nz||0,2],'Sie liegen in Schränken und Kisten']);
Q.splice(nach('Finde den Handels'),0,['Rette einen Überlebenden',()=>[S.st.rett||0,1],'Achte auf Hilferufe und bau eine Pritsche'])}
// Fassung 20
const Q16=Q.slice();
{const nach=t=>Q.findIndex(q=>q[0].startsWith(t))+1;Q.splice(nach('Schmelze 10'),0,['Öffne die Apotheke im Krankenhaus',()=>[S.st.klinik||0,1],'Bring 2 Elektroteile für den Notstrom mit','klinik'])}
// Fassung 22
const Q17=Q.slice();
{const nach=t=>Q.findIndex(q=>q[0].startsWith(t))+1;Q.splice(nach('Öffne die Apotheke'),0,['Repariere den Geländewagen',()=>[S.st.auto||0,1],'Er steht an der Tankstelle. Bring 12 Metall, 20 Schrott, 3 Elektroteile','gas'])}
// Fassung 23
const Q18=Q.slice();
{const nach=t=>Q.findIndex(q=>q[0].startsWith(t))+1;Q.splice(nach('Finde den Handelsposten'),0,['Entdecke 4 kleine Orte',()=>[Math.min(4,S.st.orte||0),4],'Zelte, Hütten und Hochsitze liegen abseits der Straßen']);
 Q.splice(nach('Baue 10 Kohle ab'),0,['Grab einen Schatz aus',()=>[S.st.schatz||0,1],'Lies eine Schatzkarte. Sie steckt in Koffern, Zelten und Schränken'])}
// Fassung 24
const Q19=Q.slice();
Q.splice(Q.findIndex(q=>q[0].startsWith('Baue eine Treppe'))+1,0,['Mach dein Zuhause gemütlich',()=>[Math.min(4,S.st.gem||0),4],'Boden, Wände, dann Möbel hinein. Jede neue Sorte zählt']);
// Fassung 25
const Q20=Q.slice();
Q.splice(Q.findIndex(q=>q[0].startsWith('Besiege die alte Bärin'))+1,0,['Zerstöre den Spähpanzer',()=>[S.st.panz||0,1],'Er fährt ab Tag 4 am Militärlager Streife. Nimm Granaten mit','camp']);
function curQ(){const w=wahlQ();if(w)return w;if(S.q<Q.length)return Q[S.q];const gz=gefZiel();if(gz)return gz;return['Bunker Stufe '+S.lvl+' räumen und Funkmast verstärken',()=>[cnt('kern')?1:0,2],'Jede Stufe wird härter',cnt('kern')?'mast':'bunker']}
function quest(){UI.dirty=1;if(S.tp)return;let n=0;const w=wahlQ();if(!w)S.zw=null;else if(w!==Q[S.q]){const[a,b]=w[1]();if(a>=b){(S.zd=S.zd||[]).push(w[0]);S.zw=null;SND.fx('quest');UI.done(w[0])}}while(S.q<Q.length&&n++<60){if(S.zd&&S.zd.includes(Q[S.q][0])){S.q++;continue}const[a,b]=Q[S.q][1]();if(a<b)break;S.q++;SND.fx('quest');UI.done(Q[S.q-1][0]);if(S.q<=8)add('verband',1)}kapPruefen()}

// ---------- Takt ----------
let spT=0,svT=0,huT=0,reT=0,grT=0;
function update(dt){if(hitstop>0){hitstop-=dt;return}dt=lupe(dt);S.play+=dt;const f0=frac();S.t+=dt/DAY*(isNight()?2.1:1);const f1=frac();lichtTakt();if(!S.in){onZ(S.over,()=>tagwerk(f0,f1));if(!dead)meerTakt(dt)}if(dead)return;turrets(dt);
  if(f0<.76&&f1>=.76){UI.big('Es wird dunkel',cnt('fackel')&&!FAK.halt()?'Nimm die Handfackel oder bleib am Feuer':'Bleib am Feuer');SND.fx('night')}
  if(f0<.24&&f1>=.24){if(S.t>2){S.st.dawn=(S.st.dawn||0)+1;if((dayNo()-1)%5===0&&dayNo()>1&&!S.in){S.st.moon=(S.st.moon||0)+1;add('medkit',1);add('kugel',12)}}UI.big('Tag '+dayNo(),'Du hast die Nacht überlebt');SND.fx('dawn');quest();SAVE.now(S)}
  night=f1>.72?clamp((f1-.72)/.09,0,1):f1<.28?clamp((.28-f1)/.08,0,1):0;
  // Spieler
  P.cd=Math.max(0,(P.cd||0)-dt);P.sw=Math.max(0,(P.sw||0)-dt);P.inv0=Math.max(0,(P.inv0||0)-dt);P.fl=Math.max(0,(P.fl||0)-dt);P.roll=Math.max(0,(P.roll||0)-dt);P.kx=(P.kx||0)*Math.pow(.002,dt);P.ky=(P.ky||0)*Math.pow(.002,dt);P.stam=Math.min(100,P.stam+dt*22*(1+.4*ausK()+.9*mahl('atem')));
  let mx=IN.x,my=IN.y;const ml=hyp(mx,my);if(ml>1){mx/=ml;my/=ml}P.mov=ml>.12;
  if(IN.roll&&fliegt())IN.roll=false;if(IN.roll&&faehrt()){IN.roll=false;fzg().brems=fzg().aus=1}if(IN.roll&&reitet()){IN.roll=false;sporen()}
  if(IN.roll){IN.roll=false;if(P.bein)say('Mit dem gebrochenen Bein geht das nicht');else if(P.stam>=(tal(5,1)?18:35)&&P.roll<=0){P.stam-=tal(5,1)?18:35;P.roll=.3;P.rx=ml>.12?mx/Math.max(ml,1):Math.cos(P.ang||0);P.ry=ml>.12?my/Math.max(ml,1):Math.sin(P.ang||0);const l=hyp(P.rx,P.ry)||1;P.rx/=l;P.ry/=l;SND.fx('roll');ausweichen();rollStaub();burst(P.x,P.y+2,['#c9b796','#8b7a5c'],6,30)}}
  if(sail())segeln(dt,mx,my);else if(fliegt())heliFlug(dt,mx,my);else if(faehrt())fahren(dt,mx,my);else if(reitet())reiten(dt,mx,my);else if(P.roll>0)move(P,P.rx*185*dt,P.ry*185*dt,4);else if(P.mov){const v=66*(EGO.on?SPR.tk||1:1)*tempoK()*(1+.04*fae('lauf'))*(1+.07*anh('wind'))*(1+.1*mahl('tempo'))*(1+.06*runeN('lauf'))*adrK()*(Z.g[idx(tx(P.x),tx(P.y))]===G.ROAD||aufWeg()?1.12:1)*(P.sw>0?.6:1);move(P,mx*v*dt,my*v*dt,4);if(P.sw<=0)face(mx,my);P.tm=ml;P.an=(P.an||0)+dt*8.5*Math.max(.5,ml);const s=Math.floor(P.an/2);if(s!==P.step){P.step=s;SND.schritt();schrittStaub()}}else P.an=0;
  if(Math.abs(P.kx)+Math.abs(P.ky)>4)move(P,P.kx*dt,P.ky*dt,4);
  if(IN.act&&!build)act();if(IN.fix&&!build)flicken();
  // Hunger und Durst: rund 20 Minuten bis leer
  huT+=dt;if(huT>1){huT=0;{const g=(1-.1*fae('magen'))*gemZehr()*schZehr()*weltMod().hu*(1-.5*mahl('satt'));P.food=Math.max(0,P.food-.048*g);P.water=Math.max(0,P.water-.06*g)}if(P.food<=0||P.water<=0){P.hp-=1.2;if(P.hp<=0)return die(P.food<=0?'Hunger':'Durst')}else if(P.food>45&&P.water>45&&P.hp<100&&!(P.blut>0)&&!(P.krank>0))P.hp=Math.min(100,P.hp+.7*gemHeil());UI.bars=1}
  lebenTakt(dt);if(dead)return;kleidTakt(dt);leuteTakt(dt);klinikTakt(dt);erfolgTakt(dt);ideenTakt(dt);lebendigTakt(dt);kampfTakt(dt);autoTakt(dt);pferdTakt(dt);orteTakt(dt);festTakt(dt);gefTakt(dt);weltTakt(dt);dachTakt(dt);ruinenTakt(dt);weltenTakt(dt);schleichTakt(dt);wohnTakt(dt);kuecheTakt(dt);tiefeTakt(dt);tpTakt(dt);panzerTakt(dt);bunkerTakt(dt);einstiegTakt(dt);technikTakt(dt);if(dead)return;stromTakt(dt);raubTakt(dt);tuerTakt(dt);postenTakt(dt);
  // Wegsuche
  if(S.in){FLOW.t-=dt;if(FLOW.t<=0){FLOW.t=.35;flow()}for(const e of E)mobAI(e,dt)}else{onZ(S.over,()=>S.wo?meerSpawner(dt):spawner(dt));ebenen(dt);if(!dead&&S.fz&&Z.g[idx(tx(P.x),tx(P.y))]===G.VOID)fallen()}E=E.filter(e=>e.hp>0&&!e.gone);
  // Geschosse
  for(const s of SH){s.l-=dt;const n=Math.max(2,Math.ceil(hyp(s.vx,s.vy)*dt/5));for(let k=0;k<n&&s.l>0;k++){s.x+=s.vx*dt/n;s.y+=s.vy*dt/n;if(DOG&&hundSchuss(s)||LEIB.schuss(s)){s.l=0;break}const o=objAt(s.x>>4,(s.y+6)>>4);if(!s.hi&&o&&o.so&&(o.wall||!o.inn)&&o.id!=='rwin'&&(!o.win||o.fest||o.schl&&!s.me&&Math.random()<.35)||o&&!s.hi&&o.inn&&kugelfang(o,s)){s.l=0;burst(s.x,s.y,s.me||s.b?['#c9b796']:['#c5dd55'],4,30);if(s.me||s.b)einschlag(s,o);break}
      if(s.me){if(!s.luft)for(const e of E)if(e.hp>0&&(e.z===s.z||s.hi)&&hyp(e.x-s.x,e.y-8-s.y)<e.m.r+5&&(s.tn==null||ZON.von(e,s))){const v=hyp(s.vx,s.vy);if(s.pi){if(s.hit?.includes(e))continue;(s.hit=s.hit||[]).push(e)}schussTreffer(e,s,v);if(!s.pi){s.l=0;break}}}else if(!s.nur&&(s.z||0)===S.fz&&hyp(P.x-s.x,P.y-8-s.y)<7){if(!(P.roll>0)){hurt(s.d,s.x-s.vx,s.y-s.vy,s.wer?s.wer:s.b?'ein Plünderer':'ein Speier');if(s.b){P.kx*=.15;P.ky*=.15}s.l=0}}}if(!s.me&&!s.b&&Math.random()<.4)part(s.x,s.y,'#c5dd55',6,.3)}SH=SH.filter(s=>s.l>0);for(const l of LTS)l.l-=dt;LTS=LTS.filter(l=>l.l>0);for(const f of FALL){f.t+=dt;if(f.t>.75&&!f.b){f.b=1;baumAuf(f);shake=Math.max(shake,3);for(let i=0;i<14;i++)part(f.x+f.d*(10+Math.random()*36),f.y-2,i%3?'#50773a':'#ad7f52',30,.7)}}FALL=FALL.filter(f=>f.t<1);for(const d of DEAD)d.l-=dt;DEAD=DEAD.filter(d=>d.l>0);if(PLANE){PLANE.x+=PLANE.vx*dt;PLANE.y+=PLANE.vy*dt;PLANE.l-=dt;if(PLANE.l<0)PLANE=null}
  // Beute einsammeln
  for(const d of DR){d.l+=dt;d.wait-=dt;if((d.z||0)!==S.fz||heliHoch())continue;const q=hyp(P.x-d.x,P.y-d.y);if(d.wait<=0&&q<(anDeck()?70:34)){const v=90*dt;d.x+=(P.x-d.x)/(q||1)*Math.min(q,v);d.y+=(P.y-d.y)/(q||1)*Math.min(q,v);if(q<8){const n=addOnly(d.i,d.q);if(n){TX.push({x:P.x,y:Math.min(P.y-22,...TX.filter(t=>t.it&&t.l>.6).map(t=>t.y-9)),t:'+'+mzahl(n,I[d.i].n),c:RAR[I[d.i].r||0],l:1.3,it:1});SND.fx('pick');if(typeof GREIF==='object')GREIF.los(d.i)}d.q-=n;if(d.q>0){d.wait=2;if(!(S.play-(P.rvT??-99)<40&&S.play>=P.rvT)){P.rvT=S.play;say('Rucksack voll. Leg etwas in eine Kiste oder wirf es weg')}}}}}DR=DR.filter(d=>d.q>0&&d.l<240);
  for(const t of TEL){t.l-=dt;if(t.l<=0&&!t.done){t.done=1;t.f()}}TEL=TEL.filter(t=>t.l>-.15);
  for(const p of FX){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(!p.sm)p.vy+=90*dt;p.vx*=.97}FX=FX.filter(p=>p.l>0);effektTakt(dt);schiffTakt(dt);bandeTakt(dt);klangTakt(dt);anfangTakt(dt);gefechtTakt(dt);bewegTakt(dt);for(const t of TX){t.l-=dt;t.y-=dt*13}TX=TX.filter(t=>t.l>0);for(const k in WOB){WOB[k]-=dt;if(WOB[k]<=0)delete WOB[k]}
  shake=Math.max(0,shake-dt*22);flash=Math.max(0,flash-dt*1.4);
  // Natur wächst nach
  reT+=dt;if(reT>3&&!S.in)onZ(S.over,()=>{reT=0;Z.gone=Z.gone.filter(([i,id,t])=>{if(S.t<t)return true;const x=i%Z.w,y=i/Z.w|0;if(hyp(x*T-P.x,y*T-P.y)<260)return true;for(let b=-3;b<4;b++)for(let a=-3;a<4;a++){const o=objAt(x+a,y+b);if(o&&o.st)return true}if(S.fl&&S.fl[i]!=null)return true;if(!Z.o[i])Z.o[i]=OID[id];return false})});
  svT+=dt;if(svT>10){svT=0;SAVE.now(S)}SAVE.push()}
// Große Orte haben eine feste Zahl Wachen (js/frieden.js). Sind sie besiegt, bleibt er gut einen halben Tag ruhig. S.ro={Ort:besiegt}, S.rl={Ort:ruhig bis}
let monT=20;
const ortK=p=>(S.wo||0)+':'+p.x+','+p.y,ortSoll=p=>{const n=ORTW[p.k]||0;return n>1&&dayNo()>9?n+1:n};
function ortRest(p){const k=ortK(p);return S.rl&&S.rl[k]>S.t?0:Math.max(0,ortSoll(p)-(S.ro&&S.ro[k]||0))}
function ortTot(e){if(!e.ort)return;const o=S.ro=S.ro||{},k=e.ort;o[k]=(o[k]||0)+1;if(o[k]>=(e.os||1)){delete o[k];(S.rl=S.rl||{})[k]=+(S.t+.6*NWK).toFixed(3);for(const q in S.rl)if(S.rl[q]<S.t)delete S.rl[q];say('Hier ist es jetzt eine Weile ruhig')}}
// Wer dich lange nicht sieht, verliert die Spur
function spurWeg(e,dt,d){if(!e.lo||e.raz)return;if(d<e.m.see*1.15&&los(e.x,e.y-4,P.x,P.y-4))e.sv=0;else if((e.sv=(e.sv||0)+dt)>10){e.sv=0;e.st='idle';e.wu=0;num(e.x,e.y-26,'?','#c9c4b8')}}
function spawner(dt){if(sail()&&!E.length)return;spT-=dt;if(spT>0||S.in)return;spT=2;monT-=2;const ha=E.filter(e=>e.m.prey&&e.ms==null).length,ni=isNight(),d=dayNo(),bl=blood();const inf=E.filter(e=>INFK(e.k)&&e.ms==null).length,wa=E.filter(e=>e.wache).length,max=nachtMax();let kind='schlurf';const X=tx(P.x),Y=tx(P.y);const poi=Z.poi.find(p=>p.k!=='start'&&hyp(p.x-X,p.y-Y)<p.r+9)||(S.air&&!S.air.o&&hyp(S.air.i%Z.w-X,(S.air.i/Z.w|0)-Y)<16?{k:'camp',x:S.air.i%Z.w,y:S.air.i/Z.w|0}:0);
  for(const e of E)if(!e.sp&&!e.m.sea&&e.k!=='spzr'&&(hyp(e.x-P.x,e.y-P.y)>(EGO.on?520:330)))e.gone=1;
  const pos=()=>{for(let t=0;t<(EGO.on?26:14);t++){const a=Math.random()*TAU,r=EGO.on?200+Math.random()*240:175+Math.random()*70,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(erscheintFrei(x,y)&&inZ(tx(x),tx(y))&&!boxHit(x,y,6)&&!lit(x,y)&&!wsGeb(tx(x),tx(y))&&!(S.fl&&S.fl[idx(tx(x),tx(y))]!=null))return[x,y]}};
  if(poi&&!bl&&wa<ortRest(poi)){const p=pos();if(p){const e=spawn(wachArt(wa),...p);e.lo=1;e.wache=1;e.ort=ortK(poi);e.os=ortSoll(poi)}}
  if(inf<max&&monT<=0){const p=pos();if(p){monT=bl?Math.max(3,9-nightNo()*.4):ni?65+Math.random()*60:90+Math.random()*60;const r=Math.random();if(poi&&(poi.k==='camp'||poi.k==='kraft'||poi.k==='klinik')||d>=3)kind=r<.5?'schlurf':'renner';else if(d>=2||poi)kind=r<.75?'schlurf':'renner';kind=ortArt(kind,poi,...p);const e=spawn(kind,...p);e.nz=1;if(bl)e.st='chase';else{e.lo=1;schlafen(e,poi)}}}
  if(d>=2&&!E.some(e=>e.k==='wolf')&&Z.g[idx(X,Y)]===G.FOREST&&Math.random()<(ni?.008:.004)){const p=pos();if(p){SND.fx('howl');for(let k=0;k<(ni&&d>5?2:1);k++){const x=p[0]+k*9-9,y=p[1]+(k%2)*8;if(!boxHit(x,y,5)){const w=spawn('wolf',x,y);if(ni)w.st='chase'}}}}
  wildSpawn(pos,X,Y);
  if(ha<3&&Math.random()<.3){const p=pos();if(p&&[G.GRASS,G.FOREST].includes(Z.g[idx(tx(p[0]),tx(p[1]))]))spawn(['hirsch','hirsch','huhn','huhn','hase','hase'][Math.random()*6|0],...p)}}

const dx0=e=>P.x-e.x,dy0=e=>P.y-e.y;
function mobKI(e,dt){if(e.hp<=0)return;if(e.k==='hai')return haiAI(e,dt);if(e.k==='spzr')return pzAI(e,dt,dx0(e),dy0(e),hyp(dx0(e),dy0(e)));e.fl=Math.max(0,e.fl-dt);e.cd-=dt;const dx=P.x-e.x,dy=P.y-e.y,d=hyp(dx,dy),m=e.m;
  if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)+dt;part(e.x+Math.random()*8-4,e.y-10,e.gift?'#9ccf5a':'#ffb545',12,.3);if(e.bt>.5){e.bt=0;hurtMob(e,4,0,0);if(e.hp<=0)return}}
  if(Math.abs(e.kx)+Math.abs(e.ky)>3){move(e,e.kx*dt,e.ky*dt,Math.min(m.r,6),1);e.kx*=Math.pow(.004,dt);e.ky*=Math.pow(.004,dt)}
  let vx=0,vy=0,sp=m.sp;
  if(e.m.prey){if(d<m.see||e.flee>0){e.flee=(d<m.see?1.2:e.flee)-dt;vx=-dx/d;vy=-dy/d;const w=Math.sin(S.play*5+e.an)*.7;[vx,vy]=[vx-vy*w,vy+vx*w]}else{sp=22;wander(e,dt);vx=e.wx;vy=e.wy}}
  else if(e.k==='brutm'&&(brutTakt(e),egTakt(e,dt)))return;
  else if(e.k==='heuler'&&heulen(e,dt,d)){}
  else if(e.k==='blaeh'&&blaehen(e,dt,d)){if(e.hp<=0)return}
  else if((e.schl||e.k==='lauer')&&infTakt(e,dt,dx,dy,d))return;
  else if(KR&&gelockt(e,d)){const a=KR.x-e.x,b=KR.y-e.y,l=hyp(a,b);e.wu=0;if(l>14){vx=a/l;vy=b/l}}
  else if(e.k==='boss'||e.k==='hueter')return bossAI(e,dt,dx,dy,d);
  else if(e.raz){razAI(e,dt,dx,dy,d||1);return falle(e)}
  else if(e.k==='koloss')return kolossAI(e,dt,dx,dy,d);
  else if(e.k==='fuerst')return fuerstAI(e,dt,dx,dy,d);
  else if(e.k==='baer'&&baerAI(e,dt,dx,dy,d)||e.k==='keiler'&&keilerAI(e,dt,dx,dy,d||1)){falle(e);return}
  else if((e.k==='wolf'||e.k==='baer')&&!S.in&&lit(e.x,e.y)){vx=-dx/d;vy=-dy/d;e.wu=0}
  else{
    if(dead){e.st='idle'}else if(e.st==='idle'){const see=(e.hz?56:m.see)*sichtK()*(isNight()&&!S.in?1.15:1);if(d<see&&los(e.x,e.y-4,P.x,P.y-4)){e.st='chase';if(Math.random()<.5)SND.fx('growl')}}else if(d>300)e.st='idle';
    if(!S.in&&!m.beast&&!m.mensch&&lit(e.x,e.y))sp*=.62;if(e.wild>0){e.wild-=dt;sp*=1.35}
    if(e.wu>0){e.wu-=dt;if(e.wu<=0){if(e.sti>=0){hitStruct(e)}else if(m.rng&&e.sh){const a=Math.atan2(dy,dx);const v=m.mensch?165:105;SH.push({z:e.z,b:m.mensch,x:e.x,y:e.y-10,vx:Math.cos(a)*v,vy:Math.sin(a)*v,d:e.dmg,l:m.mensch?1.1:1.6});SND.fx(m.mensch?'shot':'spit')}else{{const L=m.beast?190:m.hv?70:130;e.lx=dx/d*L;e.ly=dy/d*L}e.kx+=e.lx;e.ky+=e.ly;e.bite=.16}}return}
    if(e.bite>0){e.bite-=dt;if(d<m.r+(m.beast?22:m.hv?16:10)){hurt(e.dmg,e.x,e.y,(e.k==='brutm'?'eine ':'ein ')+m.n);e.bite=0;gegriffen(e)}}
    if(e.st==='chase')spurWeg(e,dt,d);
    if(e.st==='chase'){
      const see=d<150&&los(e.x,e.y-4,P.x,P.y-4);
      if(P.px&&d<30&&!(e.sti>=0)){vx=dx/d;vy=dy/d}else if(!P.px&&m.rng&&see&&d<m.rng&&d>26){if(e.cd<=0){e.cd=m.atk;e.wu=.45;e.sh=1;e.sti=-1}if(d<46){vx=-dx/d;vy=-dy/d}}
      else if(!P.px&&d<m.r+(m.beast?22:15)&&see){if(e.cd<=0){e.cd=m.atk;e.wu=.32;e.sh=0;e.sti=-1}}
      else{const f=flowDir(e);if(f){const l=hyp(f.x,f.y)||1;vx=f.x/l;vy=f.y/l;if(m.mensch&&f.st>=0&&l<17){const q=tuerMensch(e,f.st,dt);if(q===1){e.mv=0;return}if(q===2)f.st=-1}if(f.st>=0&&l<17&&e.cd<=0){e.cd=m.wall?2.1:1.35;e.wu=m.wall?.7:.3;e.sti=f.st;return}}else if(d>2){vx=dx/d;vy=dy/d}
        if(see&&d<60&&!(f&&f.st>=0)){vx=dx/d;vy=dy/d}}
    }else{sp*=.45;wander(e,dt);vx=e.wx;vy=e.wy}}
  for(const o of E)if(o!==e&&!o.m.prey){const a=e.x-o.x,b=e.y-o.y,q=a*a+b*b;if(q<110&&q>0){const l=Math.sqrt(q);vx+=a/l*.7;vy+=b/l*.7}}
  // Niemand wechselt die Richtung von einem Bild aufs andere: Tempo und Richtung ziehen in gut einer Zehntelsekunde nach
  {const q=1-Math.exp(-dt*11);e.gx=(e.gx||0)+(vx-(e.gx||0))*q;e.gy=(e.gy||0)+(vy-(e.gy||0))*q;if(!vx&&!vy&&hyp(e.gx,e.gy)<.06)e.gx=e.gy=0;vx=e.gx;vy=e.gy}
  if(vx||vy){const l=Math.max(1,hyp(vx,vy));move(e,vx/l*sp*dt,vy/l*sp*dt,m.r>5?5:m.r>4?4:3,m.mensch?2:1);e.an+=dt*sp*.12;e.dir=m.beast||e.k==='hirsch'?(Math.abs(vx)<.15?(e.dir===3?3:2):vx>0?2:3):Math.abs(vx)>Math.abs(vy)*.8?(vx>0?2:3):vy>0?0:1;e.mv=1}else e.mv=0;falle(e)}
function falle(e){const o=objAt(tx(e.x),tx(e.y));if(o&&o.id==='mine'&&!e.m.prey)mine(e);if(o&&o.id==='spike'&&!(e.spk>S.play)){e.spk=S.play+.7;const i=idx(tx(e.x),tx(e.y));hurtMob(e,14,0,0);const h=(Z.hp[i]??o.hp)-6;if(h<=0){delete Z.hp[i];setObj(i,0)}else Z.hp[i]=h}}
function wander(e,dt){if(e.hz){const w=Math.sin(S.play*.7+e.an*2)*.5;e.wx=e.hz[0]-e.hz[1]*w;e.wy=e.hz[1]+e.hz[0]*w;return}e.wt-=dt;if(e.wt<=0){e.wt=1+Math.random()*2.5;if(Math.random()<.5){e.wx=e.wy=0}else{const a=e.lo&&isNight()&&!S.in&&Math.random()<.5?Math.atan2(P.y-e.y,P.x-e.x)+Math.random()*1.6-.8:Math.random()*TAU;e.wx=Math.cos(a);e.wy=Math.sin(a)}}e.wx=e.wx||0;e.wy=e.wy||0}
// Pro Feld zählt nur ein Schlag je Takt: Eine Meute reißt eine Wand nicht in Sekunden ein. Spätere Nächte schlagen schneller.
const HITT={};
function hitStruct(e){const i=e.sti,o=O[Z.o[i]];if(!o||!o.st)return;if(o.id==='ezaun')zaunSchlag(e,i);let dm=e.dmg*(lit(e.x,e.y)?.3:.7);if(e.m.wall){dm=e.dmg*e.m.wall*(o.id==='wall4'?.4:o.id==='wall3'?.55:o.id==='wall2'?.8:1)*(lit(e.x,e.y)?.6:1);shake=Math.max(shake,4)}else if((HITT[i]||0)>S.play&&HITT[i]<S.play+2)dm=0;else HITT[i]=S.play+Math.max(.35,.85-dayNo()*.05);
  if(o.use==='door'&&[i-1,i+1,i-Z.w,i+Z.w].some(j=>/^wall[234]$/.test(O[Z.o[j]]?.id)))dm*=.4;dm*=wsSchutz(i);if(tal(25,1))dm*=.75;if(e.m.mensch&&bandSieg(0))dm*=.75;const h=(Z.hp[i]??o.hp)-dm;WOB[i]=.2;SND.fx(e.m.wall?'slam':/^wall[34]$/.test(o.id)?'metal':o.id==='wall2'?'stone':'wood');const X=(i%Z.w)*T+8,Y=(i/Z.w|0)*T+4;burst(X,Y,['#ad7f52','#7d5535'],5,40);if(h<=0){delete Z.hp[i];const l=Z.box[i];if(l)for(const q of l)DR.push({i:q.i,q:q.q,z:e.z||0,x:X,y:Y,l:-600,wait:1});delete Z.box[i];weg(i);SND.fx('fall')}else Z.hp[i]=h}
function bossAI(e,dt,dx,dy,d){const R=Z.bossRoom,inR=P.x>R[0]*T-8&&P.x<(R[0]+R[2])*T+8&&P.y>R[1]*T-8&&P.y<(R[1]+R[3])*T+8;
  if(!e.on){if(inR&&!dead){e.on=1;SND.fx('roar');shake=8;UI.big(e.m.n,'Weiche den roten Flächen aus')}return}if(!inR||dead){e.wu=e.dash=0;e.next=Math.max(e.next||0,1);const hx=(R[0]+R[2]/2)*T-e.x,hy=(R[1]+4)*T-e.y,l=hyp(hx,hy);e.mv=l>6;if(l>6)move(e,hx/l*40*dt,hy/l*40*dt,10,1);e.away=(e.away||0)+dt;if(e.away>8){e.hp=Math.min(e.max,e.hp+dt*20)}return}e.away=0;if(egTakt(e,dt))return;
  if(e.dash>0){e.dash-=dt;const h=move(e,e.dx*250*dt,e.dy*250*dt,10,1);part(e.x,e.y+4,'#8b7a5c',30);if(d<20)hurt(e.dmg,e.x,e.y,e.m.wer||'der Wärter');if(h){e.dash=0;e.stun=1.3;shake=9;SND.fx('slam')}return}
  if(e.stun>0){e.stun-=dt;e.mv=0;return}if(e.wu>0){e.wu-=dt;e.mv=0;return}
  const rage=e.hp<e.max*.5;if(rage&&!e.sum){e.sum=1;SND.fx('roar');shake=8;for(let k=0;k<2+Math.min(3,Z.lvl);k++){const a=k*2.2,x=e.x+Math.cos(a)*40,y=e.y+Math.sin(a)*40;if(!boxHit(x,y,5)){const s=spawn(e.k==='hueter'?'splitter':k%2?'renner':'schlurf',x,y);s.st='chase';s.add=1}}}
  e.next-=dt*(rage?1.35:1);
  if(e.next<=0){e.next=1.9;if(egAngriff(e,d)||(e.k==='hueter'?kristallMehr:waerterMehr)(e,dx,dy,d))return;if(d>58||Math.random()<.3){const a=Math.atan2(dy,dx);e.dx=Math.cos(a);e.dy=Math.sin(a);e.wu=.75;TEL.push({k:'line',x:e.x,y:e.y,a,len:170,w:20,l:.75,max:.75,f(){if(e.hp>0)e.dash=.75}})}
    else{e.wu=.85;const x=e.x,y=e.y;TEL.push({k:'circ',x,y,r:46,l:.8,max:.8,f(){if(e.hp<=0)return;SND.fx('slam');shake=10;for(let i=0;i<26;i++)part(x+Math.cos(i)*30,y+Math.sin(i)*30,'#8a8478',70);if(hyp(P.x-x,P.y-y)<49)hurt(e.dmg*1.3,x,y,e.m.wer||'der Wärter')}})}return}
  if(d>20){const f=d>70&&flowDir(e);let vx=dx/d,vy=dy/d;if(f){const l=hyp(f.x,f.y)||1;vx=f.x/l;vy=f.y/l}move(e,vx*e.m.sp*(rage?1.3:1)*dt,vy*e.m.sp*(rage?1.3:1)*dt,10,1);e.mv=1;e.an+=dt*5}else{e.mv=0;if(e.cd<=0){e.cd=1.5;hurt(e.dmg*.7,e.x,e.y,e.m.wer||'der Wärter')}}e.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?2:3):dy>0?0:1}

// ---------- Ereignisse ----------
// Jeden zweiten Tag wirft ein Flugzeug eine Kiste ab
function tagwerk(f0,f1){const d=dayNo();if(S.in)return;
  if(!S.wo&&d>=2&&d%2===0&&f1>.4&&f1<.7&&S.airD!==d){S.airD=d;abwurf()}
  const a=S.air;if(a&&(S.t>a.t+1.3||(a.o&&!(Z.box[a.i]||[]).length&&!UI.p))){if(Z.o[a.i]===OID.drop){delete Z.box[a.i];delete Z.bt[a.i];setObj(a.i,0)}S.air=null}}
function abwurf(){for(let t=0;t<300;t++){const a=Math.random()*TAU,r=26+Math.random()*26,x=Math.round(tx(P.x)+Math.cos(a)*r),y=Math.round(tx(P.y)+Math.sin(a)*r);if(!inZ(x,y))continue;const i=idx(x,y);if(Z.o[i]||![G.GRASS,G.DIRT,G.FOREST].includes(Z.g[i])||abseits(x,y,62))continue;
    // nur wo man auch hinkommt: ein paar freie Felder rundherum
    let fr=0;for(const[b,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]])if(!solidAt((x+b)*T+8,(y+c)*T+8))fr++;if(fr<5)continue;
    if(S.air&&Z.o[S.air.i]===OID.drop){delete Z.box[S.air.i];delete Z.bt[S.air.i];setObj(S.air.i,0)}setObj(i,'drop');S.air={i,t:S.t,o:0};const X=x*T-P.x,Y=y*T-P.y,l=hyp(X,Y)||1;PLANE={x:P.x-X/l*330,y:P.y-Y/l*330,vx:X/l*105,vy:Y/l*105,l:8};SND.fx('plane');UI.big('Abwurf','Auf der Karte rot markiert');SAVE.now(S);return}}
let turT=0;const TURC={};
function turrets(dt){turT-=dt;if(turT>0||S.in||!E.length)return;turT=.1;for(const zn of[S.over,...(S.ups||[])])for(const i of zn.tur||[]){if((TURC[i]||0)>S.play&&TURC[i]<S.play+3)continue;const X=(i%Z.w)*T+8,Y=(i/Z.w|0)*T+2;if(Math.abs(X-P.x)>320||Math.abs(Y-P.y)>320)continue;const l=zn.box[i],k=l&&l.find(e=>e.i==='kugel');if(!k)continue;
    let b=null,bd=125;for(const e of E){if(e.hp<=0||e.m.prey||e.gh&&e.sp&&!DUELL.feind(zn,i,e))continue;const d=hyp(e.x-X,e.y-6-Y);if(d<bd&&onZ(S.over,()=>frei(X,Y,e.x,e.y-6))){bd=d;b=e}}if(!b)continue;
    TURC[i]=S.play+.42;if(--k.q<=0)l.splice(l.indexOf(k),1);const a=Math.atan2(b.y-6-Y,b.x-X);WOB[i]=.1;SH.push({x:X+Math.cos(a)*8,y:Y+Math.sin(a)*8,vx:Math.cos(a)*400,vy:Math.sin(a)*400,d:17,l:.42,me:1,hi:1});LTS.push({x:X+Math.cos(a)*10,y:Y+Math.sin(a)*10,r:60,l:.06,c:'#ffd98a'});SND.fx('tur')}}
const frei=(ax,ay,bx,by)=>{const n=Math.ceil(hyp(bx-ax,by-ay)/7);for(let i=1;i<n;i++){const o=objAt((ax+(bx-ax)*i/n)>>4,(ay+6+(by-ay)*i/n)>>4);if(o&&o.wall&&o.so&&!o.st&&o.id!=='rwin')return false}return true};

// ---------- Koloss (Blutmond) ----------
function kolossTot(e){S.st.kol=(S.st.kol||0)+1;S.kolN=nightNo();shake=14;SND.fx('quest');UI.big('Der Koloss ist gefallen','Hol dir seine Beute');for(let k=0;k<40;k++)part(e.x,e.y-14,['#ff7a2e','#ffd24a','#7a3a38'][k%3],110,1);
  const r=Math.random();drop('schrott',18+Math.floor(Math.random()*12),e.x,e.y);drop('kugel',20,e.x,e.y);drop('medkit',1,e.x,e.y);drop(!S.st.blut?(S.st.blut=1,'blutaxt'):r<.3?'blutaxt':r<.5?'gewehr':r<.7?'mp':r<.85?'donner':'waechter',1,e.x,e.y);SAVE.now(S)}
function trample(e){if(!REN.spar)for(const d of[-1,1])wolke(e.x+d*12,e.y+4,'#a89a7c',{vx:d*18,g:.7,l:.5,a:.5});const X=tx(e.x),Y=tx(e.y);for(let y=Y-1;y<=Y+1;y++)for(let x=X-1;x<=X+1;x++){const o=objAt(x,y);if(!o||o.st||!o.dr||!o.so)continue;if(hyp(x*T+8-e.x,y*T+8-e.y)>19)continue;const i=idx(x,y);fell(i,o,e.x);delete Z.hp[i];Z.gone.push([i,o.id,+(S.t+(o.re||2)*NWK).toFixed(2)]);setObj(i,0);burst(x*T+8,y*T+4,['#ad7f52','#50773a','#848a92'],10,60);SND.fx('fall')}}
function smash(x,y,r,dm){const X=tx(x),Y=tx(y),n=Math.ceil(r/T);for(let b=Y-n;b<=Y+n;b++)for(let a=X-n;a<=X+n;a++){const o=objAt(a,b);if(o&&o.st&&hyp(a*T+8-x,b*T+8-y)<r)hitStruct({sti:idx(a,b),dmg:dm*(hyp(a*T+8-x,b*T+8-y)<26?1:.35),x,y,m:{wall:1}})}}
function kolossAI(e,dt,dx,dy,d){const wer=e.k==='koloss'?'der Koloss':'der Brandmeister';
  if(e.k==='koloss'&&!isNight()){e.gone=1;UI.big('Der Koloss zieht ab','Er kommt wieder');return}
  if(dead){e.mv=0;return}trample(e);if(egTakt(e,dt))return;
  if(e.dash>0){e.dash-=dt;const x0=e.x,y0=e.y;move(e,e.dx*215*dt,e.dy*215*dt,6,1);part(e.x,e.y+4,'#8b7a5c',30);if(d<22)hurt(e.dmg,e.x,e.y,wer);if(hyp(e.x-x0,e.y-y0)<215*dt*.4){e.dash=0;e.stun=1.5;shake=11;SND.fx('slam');smash(e.x+e.dx*14,e.y+e.dy*14,24,170)}return}
  if(e.stun>0){e.stun-=dt;e.mv=0;return}if(e.wu>0){e.wu-=dt;e.mv=0;if(e.k==='koloss'&&e.wh-e.hp>Math.max(70,e.max*.05)&&!(e.tri>S.play)){e.tri=S.play+9;e.wu=0;e.stun=1.6;e.next=2;for(const t of TEL)if(t.e===e){t.done=1;t.l=-1}num(e.x,e.y-50,'Aus dem Tritt!','#ffcf5a');SND.fx('slam')}return}
  e.wh=e.hp;const rage=e.hp<e.max*.45;e.next=(e.next??1.5)-dt*(rage?1.4:1);const f=flowDir(e),bl=f&&f.st>=0&&hyp(f.x,f.y)<26;
  if(e.next<=0&&!bl&&d<230&&egAngriff(e,d))return;
  if(e.next<=0&&(d<60||bl)){e.next=2.4;e.wu=.95;const x=e.x,y=e.y;TEL.push({e,k:'circ',x,y,r:54,l:.9,max:.9,f(){if(e.hp<=0||e.gone)return;SND.fx('slam');shake=12;for(let i=0;i<30;i++)part(x+Math.cos(i)*36,y+Math.sin(i)*32,i%3?'#8a8478':'#ff7a2e',80);smash(x,y,46,110);if(hyp(P.x-x,P.y-y)<57)hurt(e.dmg*1.2,x,y,wer)}});return}
  if(e.next<=0&&d<230){e.next=2.6;const a=Math.atan2(dy,dx);e.dx=Math.cos(a);e.dy=Math.sin(a);e.wu=.85;TEL.push({e,k:'line',x:e.x,y:e.y,a,len:180,w:26,l:.85,max:.85,f(){if(e.hp>0&&!e.gone)e.dash=.85}});return}
  let vx=dx/d,vy=dy/d;if(f&&d>50){const l=hyp(f.x,f.y)||1;vx=f.x/l;vy=f.y/l}if(d>24&&!bl){const v=e.m.sp*(rage?1.35:1);move(e,vx*v*dt,vy*v*dt,6,1);e.mv=1;e.an+=dt*4.5}else e.mv=0;e.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?2:3):dy>0?0:1}

// ---------- Etagen ----------
// Tragwerk: Boden oben hält nur, wenn darunter in drei Feldern Umkreis eine Wand, Tür oder Treppe steht
function stuetze(f,i){const z=zone(f-1),X=i%z.w,Y=i/z.w|0;for(let y=Y-3;y<=Y+3;y++)for(let x=X-3;x<=X+3;x++){if(x<0||y<0||x>=z.w||y>=z.h)continue;const o=O[z.o[y*z.w+x]];if(o&&o.st&&(o.wall||o.offen||o.id==='stair'))return true}return false}
// Treppe gebaut: oben entsteht nur die Öffnung, Decken baut man selbst
function landung(f,i){const z=oben(f+1);z.g[i]=G.WOOD;kMerk(z.g,i,z.w);onZ(z,()=>{const l=z.box[i];if(l)beutel(f+1,i,l);setObj(i,'stairo')})}
// Bauteil auf der Ebene Z entfernen, danach prüfen, was darüber noch hält
function weg(i){const f=S.in?-1:Z===S.over?0:S.ups.indexOf(Z)+1,o=O[Z.o[i]];setObj(i,0);if(Z.lock)delete Z.lock[i];if(Z.tr)delete Z.tr[i];if(f<0||!o)return;if(o.id==='stair'&&S.ups&&S.ups[f]&&S.ups[f].o[i]===OID.stairo)onZ(S.ups[f],()=>{delete Z.hp[i];setObj(i,0);Z.g[i]=G.VOID;kMerk(Z.g,i,Z.w)});if(o.id==='stairo'&&f)onZ(zone(f-1),()=>{if(Z.o[i]===OID.stair){delete Z.hp[i];setObj(i,0)}});if(o.wall||o.offen||o.id==='stair')einsturz(f+1,i)}
function einsturz(f,i){const z=S.ups&&S.ups[f-1];if(!z)return;const X=i%z.w,Y=i/z.w|0,l=[];for(let y=Y-3;y<=Y+3;y++)for(let x=X-3;x<=X+3;x++){const j=y*z.w+x;if(x>=0&&y>=0&&x<z.w&&y<z.h&&z.g[j]!==G.VOID&&!stuetze(f,j))l.push(j)}if(!l.length)return;
  for(const j of l){const b=z.box[j];z.g[j]=G.VOID;if(b&&b.length)beutel(f-1,j,b);delete z.box[j];delete z.hp[j];if(Math.random()<.7)burst((j%z.w)*T+8,(j/z.w|0)*T,['#ad7f52','#7d5535','#c9b796'],5,60)}SND.fx('slam');shake=Math.max(shake,6);
  onZ(z,()=>{for(const j of l)if(Z.o[j])weg(j);listUm(Z,l)});for(const e of E)if(e.z===f&&z.g[idx(tx(e.x),tx(e.y))]===G.VOID)e.z=0;for(const d of DR)if(d.z===f&&z.g[idx(tx(d.x),tx(d.y))]===G.VOID)d.z=0}
// Kisteninhalt geht nie verloren: Er landet in einem Beutel auf der nächsten freien Stelle darunter
function beutel(f,i,items){while(f>0&&zone(f).g[i]===G.VOID)f--;const z=zone(f),X=i%z.w,Y=i/z.w|0;for(let r=0;r<12;r++)for(let y=Y-r;y<=Y+r;y++)for(let x=X-r;x<=X+r;x++){const j=y*z.w+x;if(x<0||y<0||x>=z.w||y>=z.h||z.o[j]||(z.g[j]===G.WATER&&!(z===S.over&&RD.has(j)))||z.g[j]===G.VOID)continue;z.box[j]=items.slice();onZ(z,()=>setObj(j,'bag'));(S.graves=S.graves||[]).push([0,j,f]);return}for(const q of items)DR.push({...q,z:f,x:X*T+8,y:Y*T+8,l:-3600,wait:1})}
function etage(f,i){pfRaus();f=clamp(f,0,2);const n=f-S.fz;S.fz=f;Z=zone(f);P.x=(i%Z.w)*T+8;P.y=(i/Z.w|0)*T+8;unstick(P,4);flo(f).t=0;REN.lift=n*20;REN.lit.clear();SND.fx('step');P.inv0=Math.max(P.inv0||0,.4);UI.dirty=1;SAVE.now(S)}
function springen([x,y]){let f=S.fz-1;const i=idx(tx(x),tx(y));while(f>0&&zone(f).g[i]===G.VOID)f--;const h=S.fz-f;S.fz=f;Z=zone(f);P.x=x;P.y=y;unstick(P,4);REN.lift=-20*h;REN.lit.clear();P.hp=Math.max(1,P.hp-5*h*h);beinBruch(.22*h);shake=5;SND.fx('fall');burst(P.x,P.y+3,['#c9b796','#8b7a5c'],10,40);UI.dirty=1;SAVE.now(S)}
function fallen(){say('Der Boden ist weggebrochen!');springen([P.x,P.y])}
// Gegner auf jeder Etage. Auf einer anderen als der Spieler laufen sie zur nächsten Treppe.
function ebenen(dt){const me=S.fz,RP=P,RZ=Z,n=(S.ups||[]).length;try{for(let f=0;f<=n;f++){if(f!==me&&!E.some(e=>e.z===f))continue;Z=zone(f);FLOW=flo(f);let t=null;
    if(f===me)P=RP;else{let bd=1e9;for(const i of(f<me?Z.sta:Z.std)||[]){const x=(i%Z.w)*T+8,y=(i/Z.w|0)*T+8,d=hyp(x-RP.x,y-RP.y);if(d<bd){bd=d;t={x,y}}}P=Object.create(RP,{x:{value:t?t.x:RP.x,writable:true},y:{value:t?t.y:RP.y,writable:true},px:{value:1}})}
    FLOW.t-=dt;if(FLOW.t<=0){FLOW.t=.35;flow()}DZ=f;
    for(const e of E){if(e.z!==f)continue;if(t&&!e.m.big&&!e.m.prey&&!e.m.beast&&e.hp>0){e.sc=(e.sc||0)-dt;if(e.sc<=0&&hyp(e.x-t.x,e.y-t.y)<23){e.sc=1.2;e.z+=f<me?1:-1;Z=zone(e.z);e.x=t.x;e.y=t.y;unstick(e,5);Z=zone(f);continue}}mobAI(e,dt)}}}finally{P=RP;Z=S.in?S.dun:zone(S.fz);FLOW=flo(S.fz);DZ=null}}
// Ist das Haus zu? Vom Spieler aus darf man ohne Einreißen nicht ins Freie kommen
function zu(){const z=S.over;let s=idx(tx(P.x),tx(P.y));if(S.fz){let i=null,bd=1e9;for(const j of S.over.sta||[]){const d=hyp((j%z.w)*T+8-P.x,(j/z.w|0)*T+8-P.y);if(d<bd){bd=d;i=j}}if(i==null)return true;s=i}const q=[s],seen=new Set(q);while(q.length){const i=q.pop();if(seen.size>260)return false;for(const d of[1,-1,z.w,-z.w]){const j=i+d;if(seen.has(j))continue;const o=O[z.o[j]],g=z.g[j];if(g===G.WATER||(o&&o.so&&o.wall&&o.id!=='rwin'))continue;seen.add(j);q.push(j)}}return true}
function nachtschlaf(){const f=frac();if(f>.24&&f<.72)return say('Aufwachpunkt gesetzt. Schlafen kannst du ab dem Abend.');if(E.some(e=>!e.m.prey&&e.z===S.fz&&hyp(e.x-P.x,e.y-P.y)<60))return say('Zu gefährlich, sie sind schon hier');if(!zu())return say('Dein Haus ist offen. Schließe Wände und Tür.');
  S.t=(f>.5?Math.floor(S.t)+1:Math.floor(S.t))+.2395;E=E.filter(e=>e.m.prey);P.bein=P.schT=P.nass=P.cold=0;P.hp=Math.min(100,P.hp+60);P.food=Math.max(10,P.food-14);P.water=Math.max(10,P.water-18);UI.fade();UI.dirty=1;ausschlafen()}

// ---------- Reparieren ----------
// Kosten steigen mit dem Schaden: ganz kaputt = halber Baupreis
const heilK=(o,q0,q=q0*(tal(10,0)?.5:1))=>Object.fromEntries(Object.entries((o.offen?O[OID[o.offen]]:o).bd||{holz:4}).filter(([k])=>k!=='teile'&&!I[k].teil).map(([k,n])=>k==='metall'?['schrott',Math.max(1,Math.ceil(n*q))]:[k,Math.max(1,Math.ceil(n*.5*q))])); // geflickt wird mit Schrott, neu gebaut mit Metall
// Nächstes beschädigtes Bauteil in Reichweite, bevorzugt in Blickrichtung
function schaden(){if(S.in)return null;let b=null,bd=38;const X=tx(P.x),Y=tx(P.y),a=P.ang||0;for(let y=Y-2;y<=Y+2;y++)for(let x=X-2;x<=X+2;x++){if(!inZ(x,y))continue;const i=idx(x,y),o=O[Z.o[i]];if(!o||!o.st||Z.hp[i]==null||Z.hp[i]>=o.hp*.97)continue;const dx=x*T+8-P.x,dy=y*T+8-P.y,d=hyp(dx,dy),w=d-(dx*Math.cos(a)+dy*Math.sin(a))/(d||1)*7;if(d<38&&w<bd){bd=w;b={i,o,q:Z.hp[i]/o.hp}}}return b}
// Ein Hammerschlag heilt ein Drittel. Gedrückt halten arbeitet weiter, auch mitten im Angriff.
function flicken(){if(P.fixT>S.play||P.roll>0)return;const s=schaden();if(!s){IN.fix=false;if(IN.fixN){IN.fixN=0;staerker()}return}IN.fixN=0;P.fixT=S.play+.42;const teil=Math.min(1-s.q,.34),c=heilK(s.o,teil);if(!can(c)){SND.fx('no');say('Zum Reparieren fehlt '+fehltT(c));IN.fix=false;return}
  pay(c);const X=(s.i%Z.w)*T+8,Y=(s.i/Z.w|0)*T+4,h=Z.hp[s.i]+s.o.hp*.34;if(h>=s.o.hp*.97)delete Z.hp[s.i];else Z.hp[s.i]=h;P.ang=Math.atan2(Y-P.y,X-P.x);face(X-P.x,Y-P.y);bewBau();WOB[s.i]=.16;SND.fx(/^wall[34]$/.test(s.o.id)||s.o.id==='turret'?'metal':s.o.id==='wall2'?'stone':'wood');burst(X,Y,['#ffe9b0','#c9b796','#ffffff'],7,55);S.st.fix=(S.st.fix||0)+1;UI.dirty=1}
// Alles in der Nähe auf einmal, über alle Etagen
function schadenListe(){const l=[];if(S.in)return l;for(const z of[S.over,...(S.ups||[])])for(const k in z.hp){const i=+k,o=O[z.o[i]];if(!o||!o.st||z.hp[i]>=o.hp*.97||fbEig(i,z))continue;if(hyp((i%z.w)*T+8-P.x,(i/z.w|0)*T+8-P.y)<260)l.push({z,i,o,q:z.hp[i]/o.hp})}return l.sort((a,b)=>a.q-b.q)}
function schadenKosten(l){const c={};for(const s of l){const k=heilK(s.o,1-s.q);for(const m in k)c[m]=(c[m]||0)+k[m]}return c}
function allesFlicken(){const l=schadenListe();if(!l.length)return say('Alles ist heil');if(E.some(e=>e.hp>0&&!e.m.prey&&hyp(e.x-P.x,e.y-P.y)<130))return say('Erst die Angreifer besiegen. Einzeln reparieren geht immer.');let n=0;const f=new Set;for(const s of l){const c=heilK(s.o,1-s.q);if(can(c)){pay(c);delete s.z.hp[s.i];n++}else for(const k in c)if(cnt(k)<c[k])f.add(I[k].n)}
  if(n){SND.fx('build');S.st.fix=(S.st.fix||0)+n}else SND.fx('no');say(n===l.length?'Alles repariert':n+' von '+l.length+' repariert. Es fehlt '+[...f].join(' und '));UI.dirty=1;SAVE.now(S)}
