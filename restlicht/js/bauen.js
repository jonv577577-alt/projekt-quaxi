// Restlicht: Bauen mit dem Finger. Tippen setzt ein Teil, Ziehen eine Reihe oder ein ganzes Rechteck. Der Stick hat dabei seinen festen Platz.
'use strict';
const REIHE=new Set(['wall1','wall2','wall3','wall4','fenster','floor','spike','ezaun','zaunh','kweg','teppr','teppb','torch','mine','blumb']),BWEIT=128;
const BSTR=['wall1','door','floor','fenster','stair','wall2','wall3','wall4','btuer','gtor','stuer'];
let bau=null,bForm=0,RUECK=[],POP=[];
const bKost=id=>id==='x'?null:id[1]==='_'&&MODK[id]?MODK[id].k[0]:id==='floor'?FLOOR.bd:O[OID[id]].bd;
// Holzboden auf dem Wasser vergrößert das Floß und kostet mehr
const bKostAuf=(id,i)=>id==='floor'&&!S.fz&&Z.g[i]===G.WATER?FLOSSB:bKost(id);
// Felder zwischen Start und Ende: gerade Reihe, mit Rechteck der Umriss (Boden, Wege und Teppiche füllen die Fläche)
function bauFelder(id,a,b){if(id==='x'||!REIHE.has(id))return[b];const[ax,ay]=a,[bx,by]=b,L=[];
  if(bForm){const x0=Math.min(ax,bx),x1=Math.max(ax,bx),y0=Math.min(ay,by),y1=Math.max(ay,by),voll=id==='floor'||!!DKT[id]||id==='kweg'||id==='teppr'||id==='teppb';for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(voll||x===x0||x===x1||y===y0||y===y1)L.push([x,y]);return L}
  const w=Math.abs(bx-ax)>=Math.abs(by-ay),n=w?bx-ax:by-ay,d=Math.sign(n);for(let k=0;k<=Math.abs(n);k++)L.push(w?[ax+k*d,ay]:[ax,ay+k*d]);return L}
const bNah=(x,y)=>hyp(x*T+8-P.x,y*T+8-P.y)<=BWEIT;
function pruef(x,y){const a=build.tx,b=build.ty;build.tx=x;build.ty=y;const g=ghost();build.tx=a;build.ty=b;return g}
// Vorschau: welche Felder gehen, reicht das Material?
function bauPlan(){if(!bau)return null;const v=bau.a+'|'+bau.b+'|'+bForm+'|'+build.id+'|'+S.fz;if(bau.v===v&&bau.pz>REN.t)return bau.pl;const c=bKost(build.id);let k=build.id==='x'||!c?999:99;if(c)for(const m in c)k=Math.min(k,Math.floor(hab(m)/c[m]));const pl=[];let n=0;for(const[x,y]of bauFelder(build.id,bau.a,bau.b)){if(!inZ(x,y))continue;const g=bNah(x,y)?pruef(x,y):{ok:false,why:'Zu weit weg. Geh näher heran.'};const ok=!!g&&g.ok&&(g.rep||n<k);if(ok&&!g.rep)n++;pl.push({x,y,ok,g})}bau.v=v;bau.pz=REN.t+.25;pl.n=n;return bau.pl=pl}
function bauSetzen(){const id=build.id,pl=bauPlan(),L=pl.slice(),nr=(RUECK.length?RUECK[RUECK.length-1].nr:0)+1;let n=0,why=null,weiter=1;
  // Mehrere Durchgänge: Oben und auf dem Floß trägt ein Feld erst das nächste
  while(weiter&&L.length&&build){weiter=0;for(let q=0;q<L.length&&build;q++){const{x,y}=L[q];if(!bNah(x,y)){why=why||'Zu weit weg. Geh näher heran.';continue}const g=pruef(x,y);if(!g||!g.ok){if(g&&g.why)why=why||g.why;continue}
      const i=g.i,vor=Z.o[i],grund=Z.g[i],hpv=Z.hp[i],bed=[P.bed,P.bedz,P.bedw],kost=bKostAuf(id,i);build.tx=x;build.ty=y;build.still=n>0;build.nr=n;doBuild();if(!build){n++;break}build.still=build.nr=0;L.splice(q--,1);n++;weiter=1;
      POP.push({x:x*T+8,y:y*T+8,z:S.fz,t:REN.t+n*.035,i,b:id==='x'});if(id!=='x'&&!g.rep&&id!=='floss')RUECK.push({nr,i,id,vor,grund,hpv,bed,kost,z:S.fz,wo:S.wo||0,g:S.gid,t:S.play})}if(id==='x')break}
  if(build){build.tx=null;build.still=0}if(RUECK.length>120)RUECK=RUECK.slice(-120);
  if(!n){SND.fx('no');const c=bKost(id);say(why||(c&&!can(c)?'Dir fehlt '+fehltT(c):id==='x'?'Hier steht nichts von dir':'Hier ist kein Platz'))}else{for(let k=1;k<Math.min(n,8);k++)SND.tone(170+k*22,.07,{v:.12,w:k*.045});S.bh=Math.min(9,(S.bh||0)+1);SAVE.now(S)}UI.dirty=1;return n}
// Zurück: nimmt den letzten Zug ganz zurück, solange dort nichts beschädigt oder eingelagert ist
const rGeht=r=>r&&r.g===S.gid&&r.wo===(S.wo||0)&&r.z===S.fz&&!S.in&&S.play-r.t<90;
function bauZurueck(){const l=RUECK[RUECK.length-1];if(!rGeht(l)){SND.fx('no');return say('Es gibt nichts, was du zurücknehmen kannst')}let n=0,zu=0;
  while(RUECK.length&&RUECK[RUECK.length-1].nr===l.nr){const r=RUECK.pop(),i=r.i;if(DKT[r.id]){if(!dkWeg(r.z,i,r.id==='gittb'?'decke':r.id)){zu++;continue}}else if(r.id==='floor'){if(Z.g[i]!==G.WOOD&&!deck(i)||Z.o[i]){zu++;continue}if(r.z){Z.g[i]=G.VOID;FLOW.t=0;REN.map=null}else if(r.grund===G.WATER&&!(S.fl&&S.fl[i]===G.WATER)){const k=relK(i%Z.w,i/Z.w|0);if(!haelt(k)||i===idx(tx(P.x),tx(P.y))){zu++;continue}abFeld(k)}else{setGround(i,S.fl[i]);delete S.fl[i];stegNeu()}}
    else{const o=O[Z.o[i]];if(!o||o.id!==trBasis(r.id)&&o.offen!==r.id||Z.hp[i]!=null||(Z.box[i]||[]).length||Z.lock&&Z.lock[i]){zu++;continue}delete Z.box[i];if(r.vor&&O[r.vor].st){setObj(i,O[r.vor].id);if(r.hpv!=null)Z.hp[i]=r.hpv}else weg(i);if(r.id==='bed'||r.id==='bed2')[P.bed,P.bedz,P.bedw]=r.bed;if(S.st.built[r.id]>0)S.st.built[r.id]--}
    for(const k in r.kost)addOnly(k,r.kost[k]);n++;POP.push({x:(i%Z.w)*T+8,y:(i/Z.w|0)*T+8,z:r.z,t:REN.t,b:1})}
  if(n){SND.fx('pick');if(zu)say(zu+' Teile bleiben stehen')}else{SND.fx('no');say('Das lässt sich nicht mehr zurücknehmen. Du kannst es abreißen.')}UI.dirty=1;SAVE.now(S)}
// ---------- Zeichnen ----------
function malPlan(X,ox,oy){if(!build){REN.g=null;return}const t=REN.t,id=build.id;
  // Raster zeigt, wie weit man reicht
  if(!S.in||S.in===2){const R0=BWEIT/T|0,cx=tx(P.x),cy=tx(P.y);X.fillStyle='rgba(244,234,214,.2)';for(let y=cy-R0;y<=cy+R0+1;y++)for(let x=cx-R0;x<=cx+R0+1;x++)if(hyp(x*T-P.x,y*T-P.y)<BWEIT)X.fillRect(x*T-ox,y*T-oy,1,1)}
  const zeig=(g,ok,schw)=>{const x=g.x*T-ox,y=g.y*T-oy;X.fillStyle=ok?'rgba(150,240,150,.35)':'rgba(240,90,70,.4)';X.fillRect(x,y,16,16);if(id==='floss'){if(g.g?.ok||!S.raft&&!g.g?.why){X.globalAlpha=.75;X.drawImage(SP.floss[0],x-17,y-17);X.globalAlpha=1}}else if(id==='floor'){if(ok){X.fillStyle='rgba(173,127,82,.75)';X.fillRect(x+1,y+1,14,14);X.fillStyle='rgba(60,40,28,.6)';for(const k of[5,10])X.fillRect(x+1,y+k,14,1)}}else if(id!=='x'&&ok){X.globalAlpha=schw||.8;const s=SP[id][0];X.drawImage(s,x+8-(s.width>>1),y+16-s.height+(O[OID[id]].wall?0:2));X.globalAlpha=1}X.strokeStyle=ok?'#b8ffb0':'#ff8a70';X.lineWidth=1;X.strokeRect(x+.5,y+.5,15,15)};
  if(bau){const pl=bauPlan().slice().sort((a,b)=>a.y-b.y);for(const p of pl){const g=p.g||p;zeig({x:id==='floss'?g.x??p.x:p.x,y:id==='floss'?g.y??p.y:p.y,g},p.ok)}REN.g=pl[0]&&pl[0].g}
  else if(!REN.fin||build.tx!=null){const g=ghost();REN.g=g;if(g)zeig({x:g.x,y:g.y,g},g.ok,.6)}}
function malPop(X,ox,oy){if(!POP.length)return;POP=POP.filter(p=>REN.t-p.t<.32&&p.t-REN.t<2);for(const p of POP){const q=(REN.t-p.t)/.3;if(q<0||q>1||p.z!==(S.fz||0))continue;const r=8+q*7|0,x=p.x-ox|0,y=p.y-oy|0;X.globalAlpha=1-q;X.strokeStyle=p.b?'#ff9a70':'#fff0b8';X.lineWidth=q<.4?2:1;X.strokeRect(x-r+.5,y-r+.5,r*2-1,r*2-1);X.globalAlpha=1}}
// ---------- Leiste ----------
function bauLeiste(){const e=$('ble'),L=[...new Set([...BSTR,...BUILDS])].filter(k=>(k==='floor'||OID[k])&&(S.in===2?k==='torch':kenntB(k)&&(bauFrei(k)||build.id===k||zielK('build')===k)));const v=build.id+L.map(k=>k+(can(bKost(k))?1:0)).join();if(e.v!==v){const neu=e.b!==build.id;e.v=v;e.b=build.id;const sx=e.scrollLeft;e.innerHTML=L.map(k=>`<button data-b="${k}" class="${build.id===k?'on':''}${can(bKost(k))?'':' off'}" aria-label="${k==='floor'?FLOOR.n:O[OID[k]].n}">${pic('b_'+k)}</button>`).join('');e.scrollLeft=sx;if(neu){const b=e.querySelector('.on');if(b)e.scrollLeft=clamp(sx,b.offsetLeft+b.offsetWidth-e.clientWidth+30,b.offsetLeft-30)}}
  $('bform').textContent=bForm?'Rechteck':'Reihe';$('bform').classList.toggle('on',!!bForm);$('bform').disabled=!REIHE.has(build.id);$('bdel').classList.toggle('on',build.id==='x');$('bund').disabled=!rGeht(RUECK[RUECK.length-1])}
function bauText(){const pl=bau&&bauPlan();if(pl&&pl.length>1){const c=bKost(build.id),k={};for(const m in c)k[m]=c[m]*pl.n;const f=pl.filter(p=>p.g&&(p.ok||p.g.ok)).length>pl.filter(p=>p.ok).length;return`<b>${pl.n} Stück</b><span>${pl.n?UI.cost(k):''}${f?' <em class="no">Material reicht nicht für alle</em>':''}</span>`}return null}
// ---------- Finger ----------
function stickOrt(){const h=innerHeight,q=innerWidth>h,s=getComputedStyle(document.documentElement),b=$('bb').getBoundingClientRect(),i=parseFloat(getComputedStyle($('stk')).getPropertyValue('--sl'))||0;return q?{x:92+i,y:h-88}:{x:78+i,y:b.top-74}}
function stickHin(){const s=$('stk');if(!build||S.in&&S.in!==2){s.classList.remove('fest');return}const o=stickOrt();s.style.left=o.x+'px';s.style.top=o.y+'px';if(!stick)s.firstElementChild.style.transform='';s.classList.add('fest');return o}
const feldBei=e=>{const[x,y]=REN.toWorld(e.clientX,e.clientY);return[x>>4,y>>4]};
function bauAb(e){REN.fin=e.pointerType!=='mouse';if(bau)return;const f=feldBei(e);bau={id:e.pointerId,a:f,b:f};UI.dirty=1;SND.fx('ui')}
function bauZieh(e){if(!bau||e.pointerId!==bau.id)return false;const q=$('bb').getBoundingClientRect();if(e.clientY>q.top&&e.clientX>q.left)return true;const f=feldBei(e);if(f[0]!==bau.b[0]||f[1]!==bau.b[1]){bau.b=f;if(!REIHE.has(build.id))bau.a=f;UI.dirty=1}return true}
function bauAuf(e,ab){if(!bau||e.pointerId!==bau.id)return false;if(build&&!ab&&!paused&&!dead){try{bauSetzen()}finally{bau=null}}bau=null;UI.dirty=1;return true}
function bauInit(){try{new ResizeObserver(()=>{const h=$('bb').offsetHeight;if(h)document.documentElement.style.setProperty('--bbh',h+'px')}).observe($('bb'))}catch{}REN.fin=matchMedia('(pointer:coarse)').matches;$('ble').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b){SND.fx('ui');build={id:b.dataset.b};bau=null;UI.buildBar()}});$('bform').addEventListener('click',()=>{SND.fx('ui');bForm=1-bForm;UI.buildBar()});$('bund').addEventListener('click',()=>{SND.start();bauZurueck();UI.buildBar()});addEventListener('resize',()=>setTimeout(stickHin,60))}
