// Restlicht: Handelsposten (sichere Zone), Händler mit Tagesangeboten und Aufträgen, Waffenaufsätze
// S.hd={d Tag, a:[{i,q,p,n}] Angebote, j:[Aufträge], rk letzter Verkauf} · S.aufs={Waffe:[Aufsätze]}
'use strict';
// ---------- Posten nachträglich in jede Welt setzen, auch in alte Stände ----------
function postenBau(){if(S.wo||!S.over||S.over.hd)return;const z=S.over,W=z.w,r=RNG((S.seed^0x7a31)>>>0),HX=8,HY=7,at=(x,y)=>y*W+x;let ort=null;
  const tabu=new Set((S.graves||[]).filter(g=>!g[0]).map(g=>g[1]));if(S.air)tabu.add(S.air.i);if(S.lag){tabu.add(S.lag.i);tabu.add(S.lag.f)}if(S.vst)tabu.add(S.vst.i);if(P&&P.bed!=null)tabu.add(P.bed);
  for(let t=0;t<12000&&!ort;t++){const eng=t<6000?8:3,x=r.i(24,136),y=r.i(24,136),d=hyp(x-80,y-84);if(d<20||d>(t<4000?46:75)||hyp(x-80,y-80)>62||z.poi.some(p=>hyp(p.x-x,p.y-y)<p.r+eng))continue;if(!S.in&&P&&Math.abs(P.x/T-x)<HX+3&&Math.abs(P.y/T-y)<HY+3)continue;let ok=1;
    for(let b=-HY;b<=HY&&ok;b++)for(let a=-HX;a<=HX;a++){const i=at(x+a,y+b),g=z.g[i],o=O[z.o[i]];if(g===G.WATER||(g===G.ROAD&&t<9000)||g===G.CONC||g===G.WOOD||(o&&(o.st||o.box||o.use||o.wall))||(S.fl&&S.fl[i]!=null)||tabu.has(i)||(S.ups||[]).some(u=>u.g[i]!==G.VOID)){ok=0;break}}
    if(ok&&!zuFussIn(z,at(x,y+HY),at(80,84)))ok=0;if(ok)ort=[x,y]}
  z.hd=ort?1:2;if(!ort)return;const[X,Y]=ort,put=(a,b,id)=>{z.o[at(X+a,Y+b)]=id?OID[id]:0};
  z.gone=z.gone.filter(e=>Math.abs(e[0]%W-X)>HX||Math.abs((e[0]/W|0)-Y)>HY);
  for(let b=-HY;b<=HY;b++)for(let a=-HX;a<=HX;a++){const i=at(X+a,Y+b),q=Math.max(Math.abs(a)/HX,Math.abs(b)/HY);delete z.hp[i];if(q<.9||r()<.6)z.o[i]=0;if(q<.72||(q<.9&&r()<.5))z.g[i]=r()<.2?G.GRASS:G.DIRT}
  for(let b=-1;b<=1;b++)for(let a=-4;a<=4;a++)z.g[at(X+a,Y+b-2)]=G.WOOD;
  for(let a=-7;a<=7;a++)for(const b of[-6,6])if(!(b>0&&Math.abs(a)<2))put(a,b,Math.abs(a)===7?'wache':'fence');for(let b=-5;b<=5;b++)for(const a of[-7,7])if(Math.abs(b)>1||a>0)put(a,b,'fence');
  put(-2,6,'wache');put(2,6,'wache');put(-7,-2,'wache');put(-7,2,'wache');put(0,-3,'haendler');for(const a of[-3,-2,2,3])put(a,-3,'ware');put(0,1,'lagerf');put(-5,-4,'zelt');put(5,-4,'zelt');put(-5,3,'barrel');put(5,3,'ware');put(-6,4,'laterne');put(6,4,'laterne');put(-4,-1,'laterne');put(4,-1,'laterne');
  z.poi.push({k:'post',x:X,y:Y,r:8,n:'Handelsposten'})}
function zuFussIn(z,a,b){const W=z.w,q=[a],s=new Uint8Array(z.o.length);s[a]=1;for(let n=0;n<q.length;n++){const i=q[n];if(hyp(i%W-b%W,(i/W|0)-(b/W|0))<4)return true;for(const d of[1,-1,W,-W]){const j=i+d;if(j<0||j>=s.length||s[j]||z.g[j]===G.WATER)continue;const o=O[z.o[j]];if(o&&o.so&&!o.st&&!(o.inn>=4))continue;s[j]=1;q.push(j)}}return false}
const posten=()=>!S.wo&&!S.in&&S.over.poi.find(p=>p.k==='post');
// Wächter schießen auf alles, was sich nähert
let wacT=0;
function postenTakt(dt){if((wacT-=dt)>0)return;wacT=.35;const p=posten();if(!p||hyp(p.x*T-P.x,p.y*T-P.y)>420)return;if(!S.poS&&hyp(p.x*T-P.x,p.y*T-P.y)<130){S.poS=1;UI.big('Handelsposten','Hier bist du sicher. Schrott ist die Währung.');quest();SAVE.now(S)}
  for(const[a,b]of[[-7,6],[7,6],[-2,6],[2,6],[-7,-2],[-7,2],[-7,-6],[7,-6]]){const X=(p.x+a)*T+8,Y=(p.y+b)*T-2;let m=null,bd=150;for(const e of E){if(e.hp<=0||e.m.prey||e.z)continue;const d=hyp(e.x-X,e.y-6-Y);if(d<bd){bd=d;m=e}}if(!m)continue;const q=Math.atan2(m.y-6-Y,m.x-X);SH.push({z:0,x:X+Math.cos(q)*9,y:Y+Math.sin(q)*9,vx:Math.cos(q)*430,vy:Math.sin(q)*430,d:24,l:.4,me:1,hi:1});LTS.push({x:X,y:Y,r:60,l:.06,c:'#ffd98a'});SND.fx('tur')}}

// ---------- Preise in Schrott ----------
const ROHW={leg:45,wfell:130,holz:.3,stein:.4,erz:1.2,metall:4,schrott:1,stoff:1.5,leder:4,pulver:3,teile:12,fell:6,titan:9,obsidian:15,beere:.5,pilz:.8,fleisch:2,mais:1.5,kokos:2,fisch:3,rohw:.5,dose:5,flasche:1,gewehr:190,mp:170,donner:330,glut:340,blutaxt:360,waechter:300,asche:420,leucht:460,visier:70,lauf:90,schnell:80,daempf:60,kampfh:70,kampfst:75,turnsch:25,bauh:25,kohle:1,gold:14,kristall:18,weizen:1.5,ei:2,huhn:8,saat:.5,serum:85,stachel:380};
const WERT={};function wertVon(id){if(WERT[id]!=null)return WERT[id];if(ROHW[id]!=null)return WERT[id]=ROHW[id];const r=REC.find(r=>r.o===id);if(!r)return WERT[id]=5+(I[id].r||0)*40;WERT[id]=0;let s=0;for(const k in r.c)s+=wertVon(k)*r.c[k];return WERT[id]=s*1.1/(r.q||1)}
const kaufP=(id,q=1,rab=1)=>Math.max(1,Math.ceil(wertVon(id)*q*1.3*rab)),verkP=(id,q=1)=>Math.floor(wertVon(id)*q*.4+1e-6);
const STAMM=[['kugel',12],['pfeil',16],['verband',3],['dose',2],['wasser',2],['stoff',10],['pulver',5],['metall',5]];
const EXTRA=[['visier',1],['lauf',1],['schnell',1],['daempf',1],['gewehr',1],['mp',1],['karab',1],['platten',1],['medkit',2],['teile',4],['titan',6],['spreng',1],['adren',2],['serum',1],['benzin',2],['granate',2],['molo',2],['krach',3],['jod',3],['ruck',1],['panzer',1],['leder',8],['kugel',40],['fell',6],['regen',1],['muetze',1],['mhelm',1],['kampfh',1],['kampfst',1],['stiefel',1],['huhn',2],['saat',6]];
// Aufträge: bringen oder besiegen
const JOBS=[{t:'b',i:'holz',q:40},{t:'b',i:'fleisch',q:5},{t:'b',i:'braten',q:4},{t:'b',i:'leder',q:6},{t:'b',i:'stein',q:40},{t:'b',i:'erz',q:15},{t:'b',i:'verband',q:5},{t:'b',i:'suppe',q:3},{t:'b',i:'metall',q:10,v:6},{t:'b',i:'gmais',q:4,v:5},{t:'b',i:'fisch',q:3},{t:'k',m:'schlurf',q:12},{t:'k',m:'renner',q:7},{t:'k',m:'speier',q:4},{t:'k',m:'wolf',q:3},{t:'k',m:'brecher',q:2,v:5},{t:'k',m:'heuler',q:2,v:5},{t:'k',m:'schild',q:3,v:6},{t:'k',m:'blaeh',q:3,v:6},{t:'k',m:'pluend',q:4,v:4},{t:'k',m:'schuetze',q:3,v:4}];
const jobN=j=>j.t==='b'?`Bring ${j.q}× ${I[j.i].n}`:`Besiege ${j.q} ${MOB[j.m].n==='Plünderer'?(j.m==='schuetze'?'Plünderer mit Gewehr':'Plünderer'):MOB[j.m].n.replace(/wolf$/,'wölfe')}`;
function jobNeu(r,d,l){const f=JOBS.filter(j=>(j.v||0)<=d&&!l.some(x=>x&&(x.i||x.m)===(j.i||j.m)));const j={...r.p(f),h:0};const w=j.t==='b'?wertVon(j.i)*j.q*.9+10:MOB[j.m].hp*j.q*.13+8;j.l=Math.round(w/5)*5+5;if(r()<.35)j.x=r.p([['teile',2],['pulver',6],['verband',3],['kugel',12]]);return j}
function handelTag(){const d=dayNo(),h=S.hd=S.hd||{d:0,a:[],j:[]};if(h.d===d)return h;const r=RNG((S.seed*31+d*7919)>>>0);h.d=d;h.a=[];h.rk=null;const l=EXTRA.filter(e=>d>=4||!['karab','platten','spreng'].includes(e[0]));while(h.a.length<4&&l.length){const[e]=l.splice(Math.floor(r()*l.length),1);if(e[0]==='ruck'&&P.inv.length>=35)continue;const rab=.75+r()*.35;h.a.push({i:e[0],q:e[1],p:kaufP(e[0],e[1],rab),n:1,rab:rab<.86?1:0})}
  for(let k=0;k<3;k++)if(!h.j[k]||h.j[k].f)h.j[k]=jobNeu(r,d,h.j.filter(j=>j&&!j.f));return h}
function handelTot(e){const h=S.hd;if(!h)return;for(const j of h.j)if(j&&!j.f&&j.t==='k'&&(j.m===e.k||j.m===e.m.als)&&j.h<j.q){j.h++;UI.toast(jobN(j)+': '+j.h+'/'+j.q)}}
let hdT=0;
function handelHTML(){const h=handelTag(),g=cnt('schrott'),tab=(k,n)=>`<button data-a="hdt:${k}" class="${hdT===k?'on':''}">${n}</button>`,preis=p=>`<em class="${g>=p?'':'no'}">${pic('schrott')}${p}</em>`;
  const zeile=(a,i,q,p,off,z)=>`<button class="rec${off?' off':''}" data-a="${a}" style="--r:${RAR[I[i].r||0]}">${pic(i,'l')}<span><b>${I[i].n}${q>1?' ×'+q:''}</b><small>${z||I[i].d}</small></span><span class="cost">${p}</span></button>`;
  let s=UI.head('Händler')+`<div class="tabs hdt">${tab(0,'Kaufen')}${tab(1,'Verkaufen')}${tab(2,'Aufträge')}</div><p class="geld">${pic('schrott')} Du hast ${g} Schrott</p><div class="list">`;
  if(hdT===0){s+='<h3>Heute im Angebot</h3>'+h.a.map((a,n)=>a.n?zeile('hdk:a'+n,a.i,a.q,preis(a.p),g<a.p,(a.rab?'Heute günstig. ':'')+I[a.i].d):`<div class="rec off">${pic(a.i,'l')}<span><b>${I[a.i].n}</b><small>Ausverkauft. Morgen kommt neue Ware.</small></span></div>`).join('')+'<h3>Immer da</h3>'+STAMM.map(([i,q],n)=>zeile('hdk:s'+n,i,q,preis(kaufP(i,q)),g<kaufP(i,q))).join('')}
  if(hdT===1){const l=P.inv.map((e,n)=>({e,n})).filter(({e})=>e&&e.i!=='schrott'&&!KEY(e.i)&&verkP(e.i,e.q)>0);if(h.rk)s+=zeile('hdr:0',h.rk.i,h.rk.q,preis(h.rk.p),g<h.rk.p,'Letzten Verkauf rückgängig machen');s+=l.length?l.map(({e,n})=>zeile('hdv:'+n,e.i,e.q,`<em>+${verkP(e.i,e.q)}</em>`,0,n<5?'Liegt in deinem Gürtel':'')).join(''):'<p>Du hast nichts dabei, was er haben will. Fell, Titan, Elektroteile und Waffen bringen am meisten.</p>'}
  if(hdT===2)s+=h.j.map((j,n)=>{const v=j.t==='b'?Math.min(j.q,cnt(j.i)):j.h,ok=v>=j.q;return j.f?`<div class="rec off"><span><b>Erledigt</b><small>Morgen gibt es einen neuen Auftrag.</small></span></div>`:`<button class="rec${ok?'':' off'}" data-a="hdj:${n}">${pic(j.t==='b'?j.i:'machete','l')}<span><b>${jobN(j)}</b><small>${ok?'Fertig. Tippe zum Abgeben.':v+' von '+j.q+(j.t==='k'?' besiegt':' dabei')}</small></span><span class="cost"><em>${pic('schrott')}+${j.l}</em>${j.x?`<em>${pic(j.x[0])}+${j.x[1]}</em>`:''}</span></button>`}).join('')+'<p class="dim">Aufträge verfallen nicht. Für jeden erledigten kommt am nächsten Tag ein neuer.</p>';
  return s+'</div>'}
const platzDa=(i,q)=>{let n=0;const m=cap(i);for(const e of P.inv)n+=!e?m:e.i===i?m-e.q:0;return n>=q};
function handelTun(k,v){const h=handelTag(),n=+v.slice(v[0]==='a'||v[0]==='s'?1:0);
  if(k==='hdt'){hdT=+v;return}
  if(k==='hdk'||k==='hdr'){const a=k==='hdr'?h.rk:v[0]==='a'?h.a[n]:STAMM[n]&&{i:STAMM[n][0],q:STAMM[n][1],p:kaufP(...STAMM[n]),n:9};if(!a||(k==='hdk'&&!a.n))return;if(cnt('schrott')<a.p){SND.fx('no');return UI.toast('Dir fehlt Schrott')}if(!platzDa(a.i,a.q)){SND.fx('no');return UI.toast('Rucksack voll')}take('schrott',a.p);add(a.i,a.q,1);if(k==='hdr')h.rk=null;else{if(v[0]==='a')a.n=0;S.st.hand=(S.st.hand||0)+1}SND.fx('craft')}
  if(k==='hdv'){const e=P.inv[n];if(!e||KEY(e.i)||e.i==='schrott')return;const p=verkP(e.i,e.q);if(!p)return;P.inv[n]=null;add('schrott',p);h.rk={i:e.i,q:e.q,p};S.st.hand=(S.st.hand||0)+1;SND.fx('coin')}
  if(k==='hdj'){const j=h.j[n];if(!j||j.f)return;if((j.t==='b'?cnt(j.i):j.h)<j.q){SND.fx('no');return UI.toast('Noch nicht fertig')}if(j.t==='b')take(j.i,j.q);j.f=1;add('schrott',j.l);if(j.x)add(j.x[0],j.x[1]);S.st.job=(S.st.job||0)+1;xp(20);SND.fx('quest');UI.toast('Auftrag erledigt: '+j.l+' Schrott')}
  UI.dirty=1;quest();SAVE.now(S)}

// ---------- Waffenaufsätze: gelten für jede Waffe dieser Art, gehen beim Sterben nicht verloren ----------
const AUFS={visier:'Reichweite +25 %, trifft genauer',lauf:'Schaden +18 %',schnell:'Schießt 20 % schneller',daempf:'Schüsse locken kaum noch jemanden an'},WMOD={};
function waffe(id){const a=I[id].k==='gun'&&(S.aufs||{})[id]||[],b=I[id],v=verS(id);if(!a.length&&!v)return b;const k=id+':'+a+':'+v;if(WMOD[k])return WMOD[k];const w=Object.assign({},b),h=x=>a.includes(x);if(h('visier')){w.rg=Math.round(b.rg*1.25);w.sp=b.sp*1.12;w.spr=(b.spr||.05)*.45}if(h('lauf'))w.dmg=b.dmg*1.18;if(h('schnell'))w.cd=b.cd*.8;if(v){w.dmg*=1+.1*v;w.cd*=v>4?.88:v>2?.94:1;w.id=id}if(h('daempf'))w.leise=1;return WMOD[k]=w}
const passtAuf=(a,id)=>I[id].k==='gun'&&(I[id].am==='kugel'||a==='visier'||a==='schnell');
function aufsHTML(e){const d=I[e.i];if(d.k==='aufs'){const l=[...new Set(P.inv.filter(x=>x&&passtAuf(e.i,x.i)).map(x=>x.i))];return l.length?'<div class="row">'+l.map(w=>`<button class="go" data-a="auf:${w}">An ${I[w].n}</button>`).join('')+'</div>':'<p class="dim">Du hast gerade keine passende Waffe dabei.</p>'}
  if(d.k!=='gun')return'';const a=(S.aufs||{})[e.i]||[];return`<p>Aufsätze ${a.length} von 2${a.length?'':': Kauf sie beim Händler oder bau sie an der Werkbank Stufe 2.'}</p>`+a.map(x=>`<div class="rec">${pic(x,'l')}<span><b>${I[x].n}</b><small>${AUFS[x]}</small></span><button data-a="ab:${x}">Abnehmen</button></div>`).join('')}
function aufsTun(w){const s=UI.sel,e=P.inv[s];if(!e||I[e.i].k!=='aufs')return;S.aufs=S.aufs||{};const l=S.aufs[w]=S.aufs[w]||[];if(l.includes(e.i))return UI.toast('Den hat diese Waffe schon');if(l.length>=2)return UI.toast('Zwei Aufsätze sind das Höchste');l.push(e.i);UI.toast(I[e.i].n+' eingebaut');if(--e.q<=0)P.inv[s]=null;UI.sel=null;S.st.aufs=(S.st.aufs||0)+1;SND.fx('metal');UI.dirty=1;quest();SAVE.now(S)}
function aufsAb(x){const e=P.inv[UI.sel],l=e&&(S.aufs||{})[e.i];if(!l||!l.includes(x))return;if(!platzDa(x,1))return UI.toast('Rucksack voll');l.splice(l.indexOf(x),1);add(x,1,1);SND.fx('metal');UI.dirty=1;SAVE.now(S)}

// ---------- Bilder ----------
function handelBilder(){const fig=(p,d)=>{const c=cv(28,39);c.x.drawImage(human(p,d,0,1),0,0);return withShadow(c,7,2)};
  const H=Object.assign({},PAL.pluend,{coat:'#3f6a5c',coat2:'#2a483f',coat3:'#639684',scarf:'#e0b23c',cap:'#8a5f3b',cap2:'#65432a',cap3:'#b98a5c',pack:'#8a6a3c',pack2:'#6b502b',pack3:'#ad8850'}),W=Object.assign({},PAL.pluend,{coat:'#4a5a78',coat2:'#323e56',coat3:'#7189b0',scarf:'#d9d5c8',cap:0,helm:'#56657f',helm2:'#38445a',helm3:'#8ba0c4',plate:'#5d6a80',plate3:'#94a7c7'});
  FPAL.haendlerk=H;FPAL.wachek=W;SP.haendler=[fig(H,0)];SP.wache=[fig(W,0)];
  SP.ware=[0,1,2].map(v=>{const c=cv(20,24);R(c,1,9,18,3,'#ad7f52');R(c,1,9,18,1,'#d0a273');R(c,2,12,16,8,'#7d5535');for(const x of[2,7,12,17])R(c,x,12,1,8,'#5b3d26');if(v===0){R(c,3,4,5,5,'#c8452f');R(c,3,4,5,1,'#ef6a58');R(c,10,5,3,4,'#4aa3d8');R(c,14,3,3,6,'#8a9a5b')}else if(v===1){for(const x of[3,6,9])R(c,x,5,2,4,'#e0b23c');R(c,12,3,5,6,'#6d7279');R(c,12,3,5,1,'#b9bec4')}else{R(c,3,6,7,3,'#d5c9a8');R(c,4,4,5,2,'#efe5c8');R(c,12,6,5,3,'#4f5a34');R(c,13,4,2,2,'#d8483a')}return withShadow(outline(c),9,2)});
  SP.zelt=[(()=>{const c=cv(44,38);for(let y=0;y<28;y++){const w=4+y*.62|0;for(let x=-w;x<=w;x++){const st=((x+40)/5|0)%2;R(c,22+x,5+y,1,1,x<-w+2?'#f2e4c0':st?mul('#c25a3a',1-y*.008):mul('#e2cfa0',1-y*.008))}}for(let y=10;y<28;y++){const w=(y-9)*.32|0;R(c,22-w,5+y,w*2+1,1,'#2b2024')}R(c,21,1,2,5,'#7d5535');R(c,23,1,6,3,'#e0b23c');return withShadow(outline(c),19,3)})()];
  SP.laterne=[(()=>{const c=cv(12,30);R(c,5,8,2,19,'#5b4030');R(c,5,8,1,19,'#8a5f3b');R(c,3,2,6,7,'#3b414c');R(c,4,3,4,5,'#ffd98a');R(c,5,4,2,3,'#fff6d8');R(c,3,1,6,1,'#6d7279');return withShadow(outline(c),5,2)})()]}
function handelSymbole(mk){
  mk('visier',c=>{R(c,2,6,12,4,'#3b414c');R(c,2,6,12,1,'#6d7279');R(c,1,5,3,6,'#2b2f38');R(c,12,5,3,6,'#2b2f38');R(c,13,6,1,4,'#7fc4e8');R(c,2,6,1,4,'#7fc4e8');R(c,7,3,2,3,'#6d7279');R(c,5,10,6,2,'#5d6570')});
  mk('lauf',c=>{line(c,2,12,13,3,'#6d7279',3);line(c,2,11,13,2,'#c0c7cd');R(c,11,2,4,4,'#3b414c');R(c,1,11,4,3,'#c98443')});
  mk('schnell',c=>{R(c,3,3,10,3,'#8b9198');R(c,3,3,10,1,'#c9ced2');line(c,7,6,6,12,'#e0b23c',2);line(c,6,12,9,13,'#e0b23c',2);R(c,11,6,2,5,'#5d6570');R(c,3,6,2,4,'#5d6570')});
  mk('daempf',c=>{R(c,2,5,12,6,'#2b2f38');R(c,2,5,12,1,'#5d6570');for(const x of[4,7,10])R(c,x,5,1,6,'#454c55');R(c,1,6,1,4,'#8b9198');R(c,14,7,1,2,'#15141a')})}
