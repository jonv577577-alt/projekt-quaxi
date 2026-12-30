// Restlicht: Techtree mit drei Werkbänken. Mit Schrott erforscht man Baupläne, jeder braucht den davor.
// Rezepte stehen gelernt in S.bp[id], Bauteile in S.bp['b_'+id]. Ältere Welten ohne S.tbv behalten alles, was früher frei war.
'use strict';
ob('bench3',{n:'Werkbank Stufe 3',so:1,inn:1,hp:400,bd:{metall:30,hqm:6,schrott:60,teile:5},st:1,use:'bench3',d:'Hier erforschst und baust du Sturmgewehr, Raketen und C4. Kann auch alles, was die kleineren Werkbänke können.'});
REC.push({o:'mp',c:{metall:14,teile:3,holz:4},s:3,bp:75},{o:'gewehr',c:{metall:22,teile:4,holz:10,hqm:2},s:4,bp:200},{o:'werfer',c:{metall:26,teile:7,hqm:4},s:4,bp:250});
// k Gegenstand oder Bauteil (b:1) · t Werkbank · c Schrott · x,y Platz im Baum · v Vorgänger
const TECH=[];{const z=(t,y,x0,...l)=>{let v=null;l.forEach(([k,c,b],n)=>{TECH.push({k,c,b:b||0,t,x:x0+n,y,v});v=k});return z};
 z(1,0,0,['btuer',20,1],['paltor',30,1]);z(1,1,0,['pistole',20],['panzer',30]);z(1,2,0,['molo',15],['krach',15],['spreng',40]);z(1,3,0,['turret',60,1]);
 z(2,0,0,['gtor',75,1],['mine',40,1]);z(2,1,0,['mp',75],['lauf',40],['schnell',40]);z(2,2,0,['holo',30],['fern8',60],['laser',40]);z(2,3,0,['lampe',20],['magazin',40],['bremse',35],['daempf',30]);
 z(2,4,0,['mhelm',35],['visier',30],['platten',60]);z(2,5,0,['jod',15],['medkit',30],['adren',30]);z(2,6,0,['kugel',30],['granate',25],['raketw',125]);z(2,7,1,['benzin',15]);TECH[TECH.length-1].v='kugel';
 z(3,0,0,['karab',125],['gewehr',200],['werfer',250]);z(3,1,0,['sprmun',75],['rakete',125],['c4',250]);z(3,2,0,['stuer',125,1],['spule',100,1])}
const TECHK=new Map(TECH.map(n=>[(n.b?'b_':'')+n.k,n])),techR=n=>n.b?null:REC.find(r=>r.o===n.k&&(r.bp||n.k!=='kugel'));
// Preise im Baum gelten überall. Was früher ohne Bauplan ging, bekommt das Zeichen „frei“
for(const n of TECH){const r=techR(n);if(!r)continue;if(!r.bp)r.frei=1;r.bp=n.c}
{const r=REC.find(r=>r.o==='spreng');if(r)r.s=1}
const techDa=n=>n.b?bauFrei(n.k):gelernt(techR(n)),techName=n=>n.b?O[OID[n.k]].n:I[n.k].n,techBank=n=>station([0,1,3,4][n.t]),techBankN=t=>['','eine Werkbank','die Werkbank Stufe 2','die Werkbank Stufe 3'][t];
function bauFrei(k){return!TECHK.has('b_'+k)||!!S.tp||!S.tbv||!!(S.bp&&S.bp['b_'+k])}
const techVor=n=>{const v=n.v&&TECH.find(q=>q.k===n.v);return v&&!techDa(v)?v:null};
// Wer das Stück schon besitzt, zerlegt es: halber Preis und kein Vorgänger nötig
const techMuster=n=>!n.b&&!['kugel','sprmun'].includes(n.k)&&P.inv.some(e=>e&&e.i===n.k);
const techFehlt=(n,m)=>techDa(n)?'Schon gelernt':!techBank(n)?'Dafür brauchst du '+techBankN(n.t)+' in der Nähe':!m&&techVor(n)?'Zuerst: '+techName(techVor(n)):hab('schrott')<techPreis(n,m)?'Dir fehlt Schrott':'';
const techPreis=(n,m)=>m?Math.ceil(n.c/2):n.c;
function techLern(k,m){const n=TECHK.get(k);if(!n)return false;const w=techFehlt(n,m)||(m&&!techMuster(n)?'Das Stück fehlt':'');if(w){SND.fx('no');UI.toast(w);return false}
  if(m)take(n.k,1);zahle('schrott',techPreis(n,m));(S.bp=S.bp||{})[k]=1;S.st.tech=(S.st.tech||0)+1;SND.fx('quest');xp(10);UI.toast('Bauplan gelernt: '+techName(n));UI.dirty=1;quest();SAVE.now(S);return true}
const TBV={t:1,k:null};
function techAuf(k){const n=TECHK.get(k);if(n){TBV.t=n.t;TBV.k=k}else{TBV.t=station(4)?3:station(3)?2:1;TBV.k=null}UI.open('tech');techZeig()}
function techZeig(){const e=$('sheet').querySelector('.tbn.on'),b=$('sheet').querySelector('.tb');if(e&&b){b.scrollTop=Math.max(0,e.offsetTop-60);b.scrollLeft=Math.max(0,e.offsetLeft-120)}}
function techHTML(){const B=132,H=74,l=TECH.filter(n=>n.t===TBV.t),id=n=>(n.b?'b_':'')+n.k;let w=l.find(n=>id(n)===TBV.k);if(!w){w=l.find(n=>!techDa(n)&&!techVor(n))||l[0];TBV.k=id(w)}
  const br=Math.max(...l.map(n=>n.x))*B+116,ho=Math.max(...l.map(n=>n.y))*H+66;let li='';for(const n of l){const v=n.v&&l.find(q=>q.k===n.v);if(!v)continue;const x0=v.x*B+112,y0=v.y*H+32,x1=n.x*B+2,y1=n.y*H+32,m=(x0+x1)/2-(y0===y1?0:4);li+=`<path class="${techDa(v)?'an':''}" d="${y0===y1?`M${x0} ${y0}H${x1}`:`M${v.x*B+56} ${v.y*H+64}V${y1}H${x1}`}"/>`}
  const kn=l.map(n=>{const da=techDa(n),zu=!da&&techVor(n);return`<button class="tbn${da?' da':zu?' zu':''}${id(n)===TBV.k?' on':''}" data-a="tb:${id(n)}" style="left:${n.x*B}px;top:${n.y*H}px">${pic(id(n))}<span>${techName(n)}</span><b>${da?'✓':n.c}</b></button>`}).join('');
  const da=techDa(w),f=techFehlt(w),m=!da&&techMuster(w),d=w.b?O[OID[w.k]]:I[w.k],k=w.b?d.bd:techR(w).c;
  return UI.head('Techtree')+`<div class="row tbt">${[1,2,3].map(t=>`<button data-a="tbt:${t}" class="${TBV.t===t?'on':''}">Werkbank ${t}</button>`).join('')}<em class="tbs">${pic('schrott')}${hab('schrott')}</em></div><div class="tbw"><div class="tb"><div style="width:${br}px;height:${ho}px"><svg width="${br}" height="${ho}" aria-hidden="true">${li}</svg>${kn}</div></div><div class="tbd"><h3>${pic(TBV.k,'l')}${techName(w)}</h3><p>${d.d||''}</p><p class="cost">Herstellen: ${UI.cost(k)}</p>${da?'<p class="gut">Bauplan gelernt</p>':`<button class="go${f?' off':''}" data-a="tbl:${TBV.k}">Erforschen für ${w.c} Schrott</button>${f?`<p class="no">${f}</p>`:''}${m?`<button data-a="tbm:${TBV.k}">${techName(w)} zerlegen und für ${techPreis(w,1)} Schrott lernen</button>`:''}`}</div></div>`}
{const r0=UI.render;UI.render=function(...a){if(this.p!=='tech')return r0.apply(this,a);const s=$('sheet'),b=s.querySelector('.tb'),x=b&&s.dataset.p==='tech'?[b.scrollLeft,b.scrollTop]:null;s.innerHTML=techHTML();s.dataset.p='tech';const n=s.querySelector('.tb');if(x)[n.scrollLeft,n.scrollTop]=x;this.saveLine()};
 const a0=UI.act;UI.act=function(a){const i=a.indexOf(':'),k=i<0?a:a.slice(0,i),v=a.slice(i+1);if(!['tbauf','tb','tbt','tbl','tbm'].includes(k))return a0.call(this,a);if(k==='tbauf')return techAuf();if(k==='tb'){TBV.k=v;SND.fx('ui')}else if(k==='tbt'){TBV.t=+v;TBV.k=null;SND.fx('ui')}else techLern(v,k==='tbm');this.render();if(k==='tbt')$('sheet').querySelector('.tb').scrollTop=0};
 // Gesperrtes Bauteil gewählt: gleich zeigen, wo man es lernt
 const b0=UI.startBuild;UI.startBuild=function(id){if(id&&!bauFrei(id)){SND.fx('no');techAuf('b_'+id);UI.toast('Erst den Bauplan erforschen');return}return b0.call(this,id)};
 const d0=doBuild;doBuild=function(){if(build&&!bauFrei(build.id)){const k=build.id;UI.endBuild();return techAuf('b_'+k)}return d0.apply(this,arguments)};
 const h0=hamHeb;hamHeb=function(i,still){const n=HOEHER[O[Z.o[i]]?.id];return n&&!bauFrei(n)?0:h0(i,still)}}
// Aussehen: schwere Bank mit Drehbank, Bildschirm und Rohrgestell
MOEBB.bench3=o=>{for(const s of[-.5,.5])o.m(s-.05,0,-.3,s+.05,.72,.3,'#3d3d3a',.01);o.m(-.5,.12,-.27,.5,.17,.27,'#4a4a46',.008);o.m(-.58,.72,-.35,.58,.8,.35,'#6b6a64',.012);o.m(-.58,.8,-.35,.58,1.5,-.3,'#363d44',.01);
 o.m(-.5,1.02,-.29,-.1,1.38,-.22,'#1b2026',.012);o.m(-.47,1.05,-.225,-.13,1.35,-.215,'#4fb4c9',.002);for(let k=0;k<4;k++)o.m(-.44,1.1+k*.06,-.216,-.3+k%2*.1,1.115+k*.06,-.212,'#d6f4f7',.001);
 o.m(.02,.8,-.16,.5,.88,.06,'#8b5a2c',.01);o.r([.06,.98,-.05],[.46,.98,-.05],.05,.05,'#aeb9c2',10);o.m(.02,.88,-.13,.12,1.08,.03,'#747e87',.01);o.m(.42,.88,-.11,.5,1.05,.01,'#747e87',.01);o.r([.3,.88,.08],[.3,.95,.16],.02,.02,'#b9402c',8);
 for(let k=0;k<4;k++)o.r([.05+k*.13,1.18,-.27],[.05+k*.13,1.42,-.27],.014,.014,k%2?'#b9402c':'#aeb9c2',6);o.m(-.45,.8,.08,-.2,.93,.28,'#4d5a33',.01);o.m(-.46,.92,.07,-.19,.95,.29,'#5e6d3f',.006);o.m(-.36,.17,-.2,.0,.5,.2,'#6d4a2b',.012);o.r([.25,.17,0],[.25,.52,0],.13,.13,'#7d2f22',12)};
{const b0=technikBilder;technikBilder=function(){b0();const s=SP.bench2[0],c=cv(s.width,s.height);c.x.drawImage(s,0,0);c.x.globalCompositeOperation='source-atop';c.x.fillStyle='rgba(120,40,24,.35)';c.x.fillRect(0,0,s.width,s.height);SP.bench3=[c]}}
