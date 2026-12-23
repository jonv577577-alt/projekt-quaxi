// Restlicht: Der Schlund. Endloser Dungeon unter dem Nest der Brutmutter (S.in=3), jede Ebene neu gewürfelt.
// S.tie = aktuelle Ebene, wenn man nicht darin steht. S.tf={m: tiefste erreichte Ebene, r:{Rune:Anzahl}, a:[Auswahl], f:{gefundene Einzelstücke}}
// Zone: tf=Ebene, za=Aufgabe, tor=Feld des Tors, auf=1 offen, rs=aktive Steine, hz=Restzeit beim Aushalten
'use strict';
const TART=[{n:'Die Gruft',g:'GRUFT',w:'twand1',l:'tfack1',f:'#7fc8ff',am:[52,58,92],m:['schlurf','kumpel','kumpel','splitter','heuler']},
 {n:'Die Wurzelhallen',g:'MOOS',w:'twand2',l:'tfack2',f:'#8fe07a',am:[44,66,58],m:['spinne','kumpel','speier','spinne','blaeh']},
 {n:'Die Glutkammern',g:'GLUT',w:'twand3',l:'tfack3',f:'#ff9a42',am:[84,54,56],m:['glutling','kumpel','schild','splitter','glutling']}];
const tArt=n=>TART[((n-1)/5|0)%3];
const RUNEN={kraft:['Rune der Kraft','12 % mehr Schaden'],haut:['Rune der Haut','8 % weniger Schaden'],lauf:['Rune des Windes','6 % schneller laufen'],blut:['Rune des Blutes','Jeder besiegte Gegner heilt 4 Leben'],hast:['Rune der Hast','10 % schneller angreifen'],funke:['Rune des Funkens','Besiegte Gegner explodieren und treffen andere'],licht:['Rune des Lichts','Du siehst weiter'],glueck:['Rune des Goldes','Mehr Gold in jeder Truhe']};
const TZIEL={runen:['Drei Runensteine wecken','Jeder Stein ruft Gegner herbei'],jagd:['Den Obersteiger besiegen','Er trägt den Schlüssel zum Tor'],halt:['Die Glocke läuten','Halte danach 25 Sekunden durch'],hueter:['Den Kristallhüter besiegen','Er bewacht das Tor und einen Schatz']};
const runeN=k=>S&&S.in===3&&S.tf&&S.tf.r&&S.tf.r[k]||0;
const tfS=()=>S.tf=S.tf||{m:1,r:{},f:{}};
// Welche Zone gehört zu welchem Ort: 'bun' Bunker, 'hoe' Mine, 'tie' Schlund. Der betretene liegt immer in S.dun
function dunTausch(){const soll=S.in===2?'hoe':S.in===3?'tie':'bun',ist=S.dun?S.dun.tf?'tie':S.dun.hoe?'hoe':'bun':null;if(ist===soll)return;if(!ist&&!S[soll]){if(S.in>1)S.in=0;return}if(ist)S[ist]=S.dun;S.dun=S[soll]||null;S[soll]=null;if(!S.dun&&S.in)S.in=0}
// ---------- Ebene erzeugen ----------
function genTiefe(n,seed){const A=tArt(n),W=47,H=47,z=newZone(W,H,G.VOID),r=RNG(seed),at=(x,y)=>y*W+x,gr=G[A.g],boss=n%5===0,C=15;z.lvl=+(1+(n-1)*.3+Math.max(0,n-5)*.13).toFixed(2);z.tf=n;z.rs=0;
  const raum=(x,y,w,h)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++)z.g[at(x+a,y+b)]=gr},res=new Set();
  const mob=(k,x,y,q)=>z.mobs.push({k,x:x*T+8,y:y*T+8,...q});
  if(boss){raum(19,35,9,8);raum(22,26,3,10);raum(14,12,19,14);z.o[at(21,36)]=OID.tleiter;z.sx=21*T+8;z.sy=37*T+10;z.bossRoom=[14,12,19,14];z.tor=at(23,12);z.o[z.tor]=OID.ttor;for(const[x,y]of[[15,13],[31,13],[15,24],[31,24],[20,41],[26,36]])z.o[at(x,y)]=OID[A.l];z.o[at(26,41)]=OID.tkrug;z.o[at(19,41)]=OID.tkrug;z.za='hueter';mob('hueter',23,17)}
  else{const cells=[];for(let y=0;y<3;y++)for(let x=0;x<3;x++)cells.push({cx:x,cy:y,i:cells.length});const adj=c=>cells.filter(d=>Math.abs(d.cx-c.cx)+Math.abs(d.cy-c.cy)===1),st=[cells[r.i(0,8)]],start=st[0],seen=new Set([start.i]),E=[];start.d=0;
    while(st.length){const c=st[st.length-1],l=adj(c).filter(d=>!seen.has(d.i));if(!l.length){st.pop();continue}const d=r.p(l);seen.add(d.i);d.d=c.d+1;E.push([c,d]);st.push(d)}
    for(let k=0;k<2;k++){const c=r.p(cells),d=r.p(adj(c));if(!E.some(e=>e.includes(c)&&e.includes(d)))E.push([c,d])}
    for(const c of cells){const w=r.i(7,12),h=r.i(6,11);c.w=w;c.h=h;c.x=c.cx*C+1+((C-w)>>1);c.y=c.cy*C+1+((C-h)>>1);c.mx=c.cx*C+8;c.my=c.cy*C+8;raum(c.x,c.y,w,h)}
    for(const[a,b]of E){let x=a.mx,y=a.my;const dx=Math.sign(b.mx-x),dy=Math.sign(b.my-y);while(x!==b.mx||y!==b.my){z.g[at(x,y)]=z.g[at(x+(dy?1:0),y+(dx?1:0))]=gr;x+=dx;y+=dy}}
    const lane=(c,x,y)=>x===c.mx||x===c.mx+1||y===c.my||y===c.my+1,D=new Map([[start,0]]),q=[start];for(const c of q)for(const e of E)if(e.includes(c)){const d=e[0]===c?e[1]:e[0];if(!D.has(d)){D.set(d,D.get(c)+1);q.push(d)}}
    const ende=q[q.length-1],mitte=q.slice(1,-1),frei=(c,x,y)=>!z.o[at(x,y)]&&z.g[at(x,y)]===gr&&!lane(c,x,y)&&!res.has(at(x,y));
    const setz=(c,id,k)=>{for(let t=0;t<90&&k>0;t++){const x=c.x+r.i(0,c.w-1),y=c.y+r.i(0,c.h-1);if(frei(c,x,y)){z.o[at(x,y)]=OID[id];k--}}return!k};
    // Vor allem Wichtigen bleibt der Weg bis zum Gang frei
    const wand=(c,id,x)=>{const i=at(x,c.y);z.o[i]=OID[id];for(let y=c.y+1;y<=c.my;y++){res.add(at(x,y));if(z.o[at(x,y)])z.o[at(x,y)]=0}return i};
    wand(start,'tleiter',start.mx-2);z.sx=(start.mx-2)*T+8;z.sy=(start.y+1)*T+10;z.tor=wand(ende,'ttor',ende.mx-2);
    z.za=['runen','jagd','halt'][(n+(seed%3))%3];if(n===1)z.za='runen';
    if(z.za==='runen'){const l=mitte.slice();for(let k=0;k<3;k++){const c=l.splice(r.i(0,l.length-1),1)[0];wand(c,'runst',c.mx-2)}}
    else if(z.za==='halt')wand(mitte[mitte.length-1],'tglock',mitte[mitte.length-1].mx-2);
    const pack=(c,k)=>{for(let t=0;t<50&&k>0;t++){const x=c.x+r.i(0,c.w-1),y=c.y+r.i(0,c.h-1);if(!z.o[at(x,y)]){mob(r.p(A.m),x,y);k--}}};
    for(const c of cells){setz(c,A.l,2);if(c===start){setz(c,'tkrug',2);continue}setz(c,'tkrug',r.i(0,3));if(r()<(c===ende?1:.42))setz(c,'tkiste',1);if(r()<.5)for(let k=0,m=r.i(2,4);k<m;k++){const w=r()<.5,x=w?c.mx+r.i(0,1):c.x+r.i(0,c.w-1),y=w?c.y+r.i(0,c.h-1):c.my+r.i(0,1),i=at(x,y);if(!z.o[i]&&!res.has(i))z.o[i]=OID.tdorn}pack(c,(n<4?1:2)+Math.min(2,n/7|0)+(r()<.5?1:0)+(S.tp?tpZahl('viel',0):0))}
    if(z.za==='jagd')mob('steiger',ende.mx,ende.my,{tk:1})}
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){if(z.g[at(x,y)]!==G.VOID)continue;let k=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(z.g[at(x+a,y+b)]===gr)k=1;if(k)z.o[at(x,y)]=OID[A.w]}
  // Zugestellte Truhen verschwinden
  {const s=new Uint8Array(W*H),q=[at(z.sx>>4,z.sy>>4)];s[q[0]]=1;while(q.length){const i=q.pop();for(const j of[i+1,i-1,i+W,i-W])if(!s[j]&&z.g[j]!==G.VOID){s[j]=1;if(!O[z.o[j]]?.so)q.push(j)}}for(let i=0;i<s.length;i++)if(!s[i]&&z.o[i]===OID.tkiste)z.o[i]=0}
  return z}
// ---------- Eingang in der Mine, auch in alten Ständen ----------
function schlundBau(){const z=S.in===2?S.dun:null;if(!z||z.sl!=null||!z.nest)return;const[nx,ny]=z.nest,W=z.w;for(let R=0;R<6;R++)for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const x=nx+3+a,y=ny-3+b,i=y*W+x;if(x<2||y<2||x>=W-2||y>=z.h-2)continue;let ok=1;for(const j of[i,i+W,i+W-1,i+W+1,i-1,i+1])if(z.g[j]!==G.HOEHLE||z.o[j])ok=0;if(!ok||hyp(x*T+8-P.x,y*T+8-P.y)<30)continue;z.o[i]=OID.schlund;z.sl=i;return}z.sl=-1}
// ---------- Hinein, tiefer, hinauf ----------
const tGrab=()=>(S.graves||[]).find(g=>g[0]===3);
function ebene(n){const alt=S.in===3?S.dun:S.tie,mit=[];if(alt)for(const i in alt.box)if(alt.o[i]===OID.bag)mit.push(...alt.box[i]);S.graves=(S.graves||[]).filter(g=>g[0]!==3);
  const t=tfS(),z=genTiefe(n,S.tp?tpSaat(n):Math.random()*1e9|0);if(S.tp)tpEbene(n-1);if(mit.length){const s=(z.sy>>4)*z.w+(z.sx>>4);for(const i of[s+z.w,s+1,s-1,s+z.w+1])if(!z.o[i]&&z.g[i]!==G.VOID){z.o[i]=OID.bag;z.box[i]=mit;S.graves.push([3,i,0]);break}}
  if(S.in===3)S.dun=z;else{if(S.in===2)S.tb=[P.x,P.y+3];S.tie=z}t.m=Math.max(t.m||1,n);t.a=null;S.st.tief=Math.max(S.st.tief||0,n);tiefHin(z,n)}
function tiefHin(z,n){S.in=3;S.fz=0;P.x=z.sx;P.y=z.sy;UI.fade();SND.fx('door');enter();unstick(P,4);P.inv0=1.2;UI.big('Ebene '+n+': '+tArt(n).n,TZIEL[z.za][0]+'. '+TZIEL[z.za][1]);UI.dirty=1;SAVE.now(S)}
function tHinauf(){if(S.tp)return;S.in=2;S.fz=0;const b=S.tb||[S.hoe.sx,S.hoe.sy];tfS().r={};P.x=b[0];P.y=b[1];UI.fade();SND.fx('door');enter();unstick(P,4);SAVE.now(S)}
function tOffen(){const z=Z;if(z.auf)return;z.auf=1;z.hz=0;setObj(z.tor,'ttoro');SND.fx('quest');SND.fx('metal');shake=8;LTS.push({x:z.tor%z.w*T+8,y:(z.tor/z.w|0)*T+8,r:170,l:.6,c:tArt(z.tf).f});xp(15+z.tf*3);UI.big('Das Tor ist offen','Der Pfeil zeigt dir den Weg nach unten');UI.dirty=1;SAVE.now(S)}
function rufWelle(n,X,Y){const A=tArt(Z.tf);for(let k=0,t=0;k<n&&t<60;t++){const a=Math.random()*TAU,q=54+Math.random()*50,x=X+Math.cos(a)*q,y=Y+Math.sin(a)*q;if(!inZ(tx(x),tx(y))||Z.g[idx(tx(x),tx(y))]===G.VOID||boxHit(x,y,5)||!los(x,y-4,X,Y+10)&&t<40)continue;const e=spawn(A.m[Math.random()*A.m.length|0],x,y);e.st='chase';e.add=1;for(let i=0;i<10;i++)part(x+Math.random()*12-6,y-Math.random()*16,A.f,24,.7);k++}}
function tiefeTun(u,i){const z=Z,X=i%z.w*T+8,Y=(i/z.w|0)*T+8;
  if(u==='schlund'){if(nestZu()){SND.fx('no');return say('Erst die Brutmutter besiegen')}UI.open('schlund')}
  else if(u==='tauf')UI.open('tauf');
  else if(u==='tzu'){SND.fx('no');say(TZIEL[z.za][0]+', dann öffnet sich das Tor')}
  else if(u==='tab'){const t=tfS();if(!t.a){const k=Object.keys(RUNEN);t.a=[];const r=S.tp?RNG(tpSaat(Z.tf)+5):Math.random;while(t.a.length<3)t.a.push(k.splice(r()*k.length|0,1)[0])}UI.open('rune')}
  else if(u==='runst'){setObj(i,'runsta');z.rs++;SND.fx('chain');shake=4;LTS.push({x:X,y:Y,r:120,l:.5,c:tArt(z.tf).f});num(X,Y-26,z.rs+' von 3',tArt(z.tf).f);rufWelle(2+Math.min(3,z.tf/6|0),X,Y+12);if(z.rs>=3)tOffen();UI.dirty=1}
  else if(u==='tglock'){if(z.auf)return say('Sie ist verstummt');if(z.hz>0)return say('Halte durch!');z.hz=25;z.hw=0;SND.tone(196,2.2,{v:.25});SND.tone(294,1.8,{v:.14});shake=6;UI.big('Die Glocke läutet','Halte 25 Sekunden durch');UI.dirty=1}}
function tiefeUI(k,v){if(k==='tstart'){tfS().r={};UI.close();ebene(+v)}else if(k==='trueck'){tfS().r={};UI.close();S.tb=[P.x,P.y+3];tiefHin(S.tie,S.tie.tf)}else if(k==='thoch'){UI.close();tHinauf()}
  else if(k==='rwahl'){const t=tfS();if(!Z.auf||!t.a||!t.a.includes(v))return;t.r[v]=(t.r[v]||0)+1;SND.fx('quest');UI.close();ebene(Z.tf+1)}}
const runHTML=()=>{const r=tfS().r,k=Object.keys(r).filter(q=>r[q]);return k.length?`<p class="dim">Deine Runen:</p><div class="cost">${k.map(q=>`<span>${pic('r_'+q)}${r[q]}</span>`).join('')}</div>`:''};
function tiefeHTML(p){const t=tfS();if(p==='schlund'){const st=[1];for(let n=6;n<=t.m;n+=5)st.push(n);const g=tGrab()&&S.tie;return UI.head('Der Schlund')+`<div class="kapi"><p>Ein Schacht ohne Boden. Jede Ebene ist anders, und nach jeder wählst du eine Rune, die dich bis zum Ende des Abstiegs stärker macht.</p><p class="dim">Tiefste Ebene: ${S.st.tief||0}. Alle fünf Ebenen wartet ein Kristallhüter mit einem Schatz. Danach kannst du von dort aus starten.</p></div><div class="list">${g?`<button class="rec" data-a="trueck" style="--r:#ffcf5a">${pic('ruck','l')}<span><b>Zu deinem Rucksack</b><small>Er liegt auf Ebene ${S.tie.tf}.</small></span></button>`:''}${st.reverse().map(n=>`<button class="rec" data-a="tstart:${n}">${pic('r_licht','l')}<span><b>Ab Ebene ${n}</b><small>${tArt(n).n}</small></span></button>`).join('')}</div>`}
  if(p==='tauf'&&S.tp)return UI.head('Prüfung beenden?')+`<div class="kapi"><p>Dein Ergebnis zählt: ${S.tp.p} Punkte, dazu dein Gold.</p><div class="row"><button class="go" data-a="tagaus">Beenden</button><button data-a="close">Weiter hinab</button></div></div>`;
  if(p==='tauf')return UI.head('Zurück in die Mine?')+`<div class="kapi"><p>Deine Beute behältst du. Die Runen verlöschen, und der nächste Abstieg beginnt auf einer neuen Ebene.</p>${runHTML()}<div class="row"><button class="go" data-a="thoch">Hinauf</button><button data-a="close">Hier bleiben</button></div></div>`;
  const n=Z.tf+1;return UI.head('Wähle eine Rune')+`<div class="list runen">${(t.a||[]).map(k=>`<button class="rec" data-a="rwahl:${k}" style="--r:${tArt(Z.tf).f}">${pic('r_'+k,'l')}<span><b>${RUNEN[k][0]}</b><small>${RUNEN[k][1]}${t.r[k]?' · du hast '+t.r[k]:''}</small></span></button>`).join('')}</div><p class="dim">Danach geht es hinab auf Ebene ${n}${n%5===0?'. Dort wartet ein Kristallhüter!':n%5===1?': '+tArt(n).n+'.':'.'}</p>${runHTML()}`}
const tiefeChip=()=>{if(S.in!==3||!Z.tf||E.some(e=>e.k==='hueter'&&e.on&&e.hp>0))return'';const z=Z;return`<i>Ebene ${z.tf}</i>`+(z.auf?'<i class="g">Tor offen</i>':z.za==='runen'?`<i class="y">Runensteine ${z.rs}/3</i>`:z.hz>0?`<i class="r">Noch ${Math.ceil(z.hz)} s</i>`:`<i class="y">${{jagd:'Besiege den Obersteiger',halt:'Finde die Glocke',hueter:'Besiege den Hüter'}[z.za]}</i>`)};
// ---------- Takt, Fallen, Tode ----------
const dornP=i=>(S.play+i*.41)%3.4;// bis 1.7 unten, bis 2.2 Vorwarnung, danach oben
// Licht, das Gegner im Schlund selbst abgeben
const tiefeLicht=put=>{let n=0;for(const e of E){if(e.hp<=0)continue;if(e.k==='hueter')put(e.x,e.y-26,84,'#7fdcff',.85);else if(n<7&&e.k==='kumpel'){n++;put(e.x,e.y-16,24,'#ffd890',.55)}else if(n<7&&e.k==='splitter'){n++;put(e.x,e.y-6,20,'#7fdcff',.6)}}};
let tdT=0;const DORN=new Map();
function tiefeTakt(dt){if(S.in!==3||!Z.tf||dead)return;const z=Z;
  if(z.hz>0){z.hz-=dt;if((z.hw-=dt)<=0){z.hw=3.4;rufWelle(1+Math.min(3,z.tf/5|0)+(E.length<4?1:0),P.x,P.y);SND.tone(196,1.6,{v:.14})}if(z.hz<=0){for(const e of E)if(e.add&&e.hp>0){e.hp=0;burst(e.x,e.y-8,[tArt(z.tf).f,'#fff4e0'],14,70)}tOffen()}}
  if((tdT-=dt)<=0){tdT=.08;const auf=(x,y)=>{const i=idx(tx(x),tx(y));return Z.o[i]===OID.tdorn&&dornP(i)>2.2?i:-1};if(P.roll<=0&&!(P.inv0>0)&&auf(P.x,P.y)>=0){hurt(8+z.lvl*2,P.x-(P.kx||1),P.y,'eine Stachelfalle')}
    for(const e of[...E])if(e.hp>0&&!e.m.big&&auf(e.x,e.y)>=0&&!((DORN.get(e)||0)>S.play)){DORN.clear();DORN.set(e,S.play+.9);hurtMob(e,16,0,0)}}}
function tiefeTot(e){if(S.in!==3||!Z.tf)return;tpTot(e);const b=runeN('blut'),f=runeN('funke');if(b&&P.hp>0){P.hp=Math.min(100,P.hp+4*b);UI.bars=1}
  if(f&&!e.fk){for(let k=0;k<16;k++)part(e.x+Math.cos(k)*8,e.y-6+Math.sin(k)*6,['#ffe08a','#7fc8ff'][k%2],110,.4);LTS.push({x:e.x,y:e.y-6,r:90,l:.16,c:'#bfe4ff'});for(const o of[...E])if(o!==e&&o.hp>0&&hyp(o.x-e.x,o.y-e.y)<46){o.fk=1;hurtMob(o,14*f*Z.lvl**.5,(o.x-e.x)*2,(o.y-e.y)*2);o.fk=0}}
  if(e.src&&e.src.tk){UI.big('Obersteiger besiegt','Sein Schlüssel passt ins Tor');tOffen()}
  if(e.k==='hueter'){S.st.hueter=(S.st.hueter||0)+1;shake=14;for(const x of E)if(x!==e&&x.add)x.hp=0;const R=Z.bossRoom,i=(R[1]+2)*Z.w+R[0]+(R[2]>>1)+2;setObj(i,'tschatz');xp(60+Z.tf*4);tOffen();UI.big('Kristallhüter besiegt','Sein Schatz gehört dir. Der Weg nach unten ist frei.')}}
// Kristallhüter: Splitterfächer und Kristalle, die aus dem Boden brechen
function kristallMehr(e,dx,dy,d){const n=e.an2=(e.an2||0)+1,c='#7fe0ff';
  if(n%3===1){e.wu=.8;const a=Math.atan2(dy,dx),m=Z.tf>=10?3:2;for(let k=-m;k<=m;k++){const w=a+k*.34;TEL.push({e,k:'line',x:e.x,y:e.y-4,a:w,len:180,w:9,l:.75,max:.75,f(){if(e.hp<=0)return;SND.fx('shot');SH.push({z:0,b:1,wer:'der Kristallhüter',x:e.x+Math.cos(w)*14,y:e.y-10+Math.sin(w)*14,vx:Math.cos(w)*185,vy:Math.sin(w)*185,d:Math.round(e.dmg*.55),l:1.2})}})}return true}
  if(n%3===2){e.wu=.9;SND.fx('roar');const R=Z.bossRoom;for(let k=0;k<5+Math.min(5,Z.tf/5|0);k++){const x=k?clamp(P.x+Math.random()*150-75,R[0]*T+10,(R[0]+R[2])*T-10):P.x,y=k?clamp(P.y+Math.random()*120-60,R[1]*T+10,(R[1]+R[3])*T-10):P.y,l=.85+k*.13;TEL.push({e,k:'circ',x,y,r:21,l,max:l,f(){if(e.hp<=0)return;SND.fx('stone');shake=Math.max(shake,4);for(let i=0;i<14;i++)part(x+Math.random()*20-10,y-Math.random()*18,i%2?c:'#e6fbff',40,.6);LTS.push({x,y,r:70,l:.25,c});if(hyp(P.x-x,(P.y-y)*1.15)<23)hurt(e.dmg*.85,x,y,'der Kristallhüter')}})}return true}
  return false}
// ---------- Beute ----------
const TEINZ=['tklinge','tkrone','tpanz'];
function schatzBeute(rnd,add){const t=tfS(),n=Z.tf||5;t.f=t.f||{};let k=TEINZ.findIndex((q,i)=>!t.f[q]&&n>=(i+1)*5);if(k>=0){add(TEINZ[k],1);t.f[TEINZ[k]]=1}else if(rnd()<.22)add(['glut','blutaxt','donner',...TEINZ][Math.floor(rnd()*6)],1);add('gold',rnd.i(5,8)+Math.min(14,n>>1));add('kristall',rnd.i(2,4));add('medkit',rnd.i(1,2))}
function tiefeBeute(l){if(S.in===3&&runeN('glueck')){const g=l.find(e=>e.i==='gold');if(g)g.q+=2*runeN('glueck');else l.push({i:'gold',q:2*runeN('glueck')})}return l}
LOOT.tiefe=[2,3,[['gold',1,3,2.2],['metall',4,9,4],['schrott',8,16,4],['kugel',8,18,4],['pulver',4,8,3],['kohle',5,10,2],['verband',1,3,2.2],['medkit',1,1,.8],['teile',1,3,2.4],['kristall',1,2,1.6],['dose',1,3,2.4],['wasser',1,2,2.4],['adren',1,1,.8],['granate',1,2,1.6],['titan',1,3,.9],['serum',1,1,.25]]];
LOOT.tschatz=[2,3,[['titan',3,6,3],['teile',3,6,3],['metall',10,18,3],['kugel',18,34,3],['granate',2,4,2],['serum',1,2,1.5],['adren',1,2,2]]];
Object.assign(MOB,{kumpel:{n:'Verschütteter',hp:54,dmg:13,sp:33,r:5,atk:1.1,see:118,dr:[['kohle',.35,1,3],['schrott',.3,1,3],['verband',.08,1,1]]},
 steiger:{n:'Obersteiger',hp:270,dmg:19,sp:37,r:7,atk:1.35,see:170,hv:1,dr:[['gold',1,2,4],['metall',1,4,8],['medkit',.6,1,1]]},
 splitter:{n:'Kristallkäfer',hp:26,dmg:9,sp:76,r:4,atk:1,see:128,beast:1,fo:4,dr:[['kristall',.12,1,1]]},
 hueter:{n:'Der Kristallhüter',wer:'der Kristallhüter',hp:1500,dmg:22,sp:33,r:12,atk:1.6,see:400,hv:1,big:1,fo:5,dr:[]}});
Object.assign(I,{tklinge:{n:'Runenklinge',r:3,k:'wep',dmg:52,cd:.36,rg:29,kb:90,leech:1,light:1,d:'Aus dem Schlund. Lange Klinge, jeder Treffer heilt dich ein wenig.'},
 tkrone:{n:'Krone der Tiefe',r:3,k:'kl',sl:'kopf',df:.15,warm:.1,licht:1,pal:{helm:'#e0b23c',helm2:'#9a6f1c',helm3:'#ffe08a',visor:'#7fe0ff'},d:'Kopf. 15 % weniger Schaden, und ihr Kristall leuchtet dir den Weg.'},
 tpanz:{n:'Runenpanzer',r:3,k:'arm',df:.62,look:13,d:'62 % weniger Schaden. Die Runen darin glimmen noch.'}});
ob('schlund',{n:'Schlund',so:1,inn:0,use:'schlund',big:1,lt:[78,'#7fc8ff'],pulse:1});
ob('tleiter',{n:'Leiter nach oben',so:1,inn:2,use:'tauf',big:1,lt:[46,'#ffe0a8']});
ob('ttor',{n:'Verschlossenes Tor',so:1,inn:0,use:'tzu',big:1});
ob('ttoro',{n:'Tor in die Tiefe',so:1,inn:0,use:'tab',big:1,lt:[84,'#bfe4ff'],pulse:1});
ob('runst',{n:'Runenstein',so:1,inn:2,use:'runst',big:1,lt:[34,'#8f8aff'],pulse:1});
ob('runsta',{n:'Wacher Runenstein',so:1,inn:2,big:1,lt:[76,'#8fd8ff']});
ob('tglock',{n:'Totenglocke',so:1,inn:1,use:'tglock',big:1,lt:[44,'#ffcf5a']});
ob('tkiste',{n:'Alte Truhe',so:1,inn:1,box:'tiefe',once:1});
ob('tschatz',{n:'Schatz des Hüters',so:1,inn:1,box:'tschatz',once:1,lt:[64,'#ffcf5a'],pulse:1});
ob('tkrug',{n:'Urne',so:1,inn:4,hp:2,tl:'axe',dr:[['schrott',1,3]]});
ob('tdorn',{n:'Stachelfalle',flat:1});
TART.forEach((a,k)=>{ob(a.w,{n:'Mauer',so:1,wall:1,opq:1});ob(a.l,{n:'Runenlicht',so:1,inn:4,lt:[78,a.f]})});
// ---------- Bilder ----------
const TFM={tdorn:1,schlund:1,ttoro:1,runst:1,runsta:1,tglock:1,tfack1:1,tfack2:1,tfack3:1};
function malTiefe(X,o,i,x,y,ox,oy,t){const cx=x*16+8-ox,b=y*16+16-oy,F=(c,a,d,w,h)=>{X.fillStyle=c;X.fillRect(Math.round(a),Math.round(d),w,h)};
  if(o.id==='tdorn'){const p=dornP(i),h=p<1.7?0:p<2.2?2:Math.min(1,(p-2.2)*12,(3.4-p)*8)*11|0;if(h)for(const[a,c]of[[-5,-9],[2,-9],[-2,-5],[-6,-2],[4,-3]]){F('#4a505c',cx+a,b+c-h,3,h+1);F('#d5dce2',cx+a,b+c-h,1,h);F('#fff',cx+a+1,b+c-h-1,1,1)}}
  else if(o.id==='schlund')for(let k=0;k<7;k++){const q=(t*.35+k/7)%1;F(k%2?'#bfe4ff':'#5f9fe0',cx+Math.sin(k*2.4+t*.8)*9*(1-q*.5),b-6-q*26,q<.7?2:1,q<.7?2:1)}
  else if(o.id==='ttoro')for(let k=0;k<6;k++){const q=(t*.5+k/6)%1;F(k%2?'#fff4e0':'#8fd8ff',cx-8+((k*37)%16),b-3-q*18,1,2)}
  else if(o.id==='runst'||o.id==='runsta'){const an=o.id==='runsta',c=an?'#c8f4ff':Math.sin(t*3+i)>0?'#a8a0ff':'#6a62c8';F(c,cx-1,b-21,2,9);F(c,cx-4,b-19,3,1);F(c,cx+1,b-16,3,1);F(c,cx-3,b-12,6,1);if(an)for(let k=0;k<4;k++){const q=(t*.6+k/4)%1;F('#8fd8ff',cx+Math.sin(k*2+t)*8,b-8-q*22,1,1)}}
  else if(o.id==='tglock'){const s=Z.hz>0?Math.round(Math.sin(t*9)*2):0;F('#8a6414',cx-5+s,b-19,10,8);F('#e0b23c',cx-4+s,b-21,8,9);F('#ffe08a',cx-3+s,b-20,2,7);F('#8a6414',cx-6+s,b-12,12,2);F('#4a3220',cx-1-s,b-10,2,2)}
  else{const c=TART[+o.id.slice(5)-1].f;for(let k=0;k<4;k++){const h=4+Math.sin(t*9+k*2+i)*2-Math.abs(k-1.5);F(c,cx-3+k*2-1,b-15-h,2,h+1)}F('#fff8e0',cx-1,b-17,2,2)}}
function tiefeBilder(wall,tall){SP.twand1=[tall(wall('#363b54','#59617f','#2b2f45','#434a66','#1f2236','stone'))];SP.twand2=[(()=>{const w=wall('#38483c','#5c7058','#2b382f','#46594a','#1e2a22','stone');for(const[x,y,h]of[[2,2,9],[7,0,6],[12,3,12]]){R(w,x,y,2,h,'#5f8f3f');R(w,x,y,1,h,'#8fc05a')}return tall(w)})()];SP.twand3=[(()=>{const w=wall('#4a3034','#6f474a','#382226','#573a3e','#27161a','stone');line(w,3,24,6,18,'#ff7a2e');line(w,6,18,11,15,'#ff7a2e');R(w,6,18,1,1,'#ffd76a');return tall(w)})()];
  SP.schlund=[(()=>{const c=cv(46,38);blobs(c,[[23,22,20,13]],['#2a2830','#443f4a','#5f5966','#837c8c'],7,.8);for(let k=0;k<6;k++){c.x.fillStyle=['#1c1a28','#16182c','#101430','#0a0e24','#060818','#02030a'][k];c.x.beginPath();c.x.ellipse(23,23+k*.5,14-k*1.6,8-k,0,0,TAU);c.x.fill()}for(const[a,b]of[[8,12],[35,12]]){R(c,a,b-8,3,18,'#7d5535');R(c,a,b-8,1,18,'#b98a5c')}R(c,6,4,34,3,'#8f6644');R(c,6,4,34,1,'#c99a6a');R(c,22,7,2,14,'#c9b796');R(c,22,9,1,1,'#7d5535');R(c,22,13,1,1,'#7d5535');return withShadow(outline(c),18,3)})()];
  SP.tleiter=[(()=>{const c=cv(20,42);R(c,2,0,16,38,'rgba(255,236,190,.16)');R(c,5,2,2,37,'#b98a5c');R(c,13,2,2,37,'#8a5c38');for(let y=5;y<38;y+=5){R(c,6,y,8,2,'#c99a6a');R(c,6,y+1,8,1,'#7d5535')}return withShadow(outline(c),7,2)})()];
  const tor=auf=>{const c=cv(34,40);R(c,1,4,32,34,'#4b5064');R(c,1,4,32,2,'#8a90aa');R(c,1,4,2,34,'#6d738c');R(c,31,4,2,34,'#2f3344');for(const y of[12,20,28])R(c,1,y,32,1,'#343848');R(c,6,10,22,28,'#14151f');if(auf){for(let k=0;k<6;k++)R(c,8+k,36-k*4,18-k*2,4,['#3c4a78','#304068','#263458','#1c2848','#141c36','#0c1226'][k]);R(c,6,10,22,3,'#0a0c18')}else{R(c,7,11,20,27,'#5b4334');for(const x of[11,16,21])R(c,x,11,1,27,'#3a281e');R(c,7,16,20,3,'#8b9198');R(c,7,29,20,3,'#8b9198');R(c,7,16,20,1,'#c9ccd0');R(c,7,29,20,1,'#c9ccd0');R(c,14,20,6,8,'#e0b23c');R(c,14,20,6,1,'#ffe08a');R(c,16,23,2,3,'#3a281e')}for(const x of[4,28]){R(c,x,0,3,6,'#8a90aa');R(c,x,0,1,6,'#c4cae0')}R(c,14,1,6,5,auf?'#bfe4ff':'#6a62c8');R(c,15,2,2,2,'#fff');return withShadow(outline(c),14,3)};SP.ttor=[tor(0)];SP.ttoro=[tor(1)];
  const st=an=>{const c=cv(20,32);blobs(c,[[10,26,8,4]],['#3a3a4c','#4b4c62','#63647e'],3,.4);R(c,4,5,12,20,an?'#4a6484':'#4b4c62');R(c,5,2,10,4,an?'#5f86ac':'#63647e');R(c,4,5,2,20,an?'#8fc8ec':'#7d7e98');R(c,14,5,2,20,'#33344a');return withShadow(outline(c),8,2)};SP.runst=[st(0)];SP.runsta=[st(1)];
  SP.tglock=[(()=>{const c=cv(28,34);for(const x of[3,22]){R(c,x,4,3,27,'#7d5535');R(c,x,4,1,27,'#b98a5c')}R(c,1,2,26,4,'#8f6644');R(c,1,2,26,1,'#c99a6a');R(c,13,6,2,5,'#8b9198');R(c,2,29,24,3,'#5b4030');return withShadow(outline(c),12,2)})()];
  const kis=(a,b,d,e)=>{const c=cv(24,22);R(c,2,7,20,13,a);R(c,2,5,20,5,b);R(c,3,4,18,2,d);R(c,2,11,20,1,'#1c1418');for(const x of[4,18]){R(c,x,4,2,16,e);R(c,x,4,1,16,'#fff4d0')}R(c,10,9,4,6,e);R(c,11,11,2,2,'#2a1a14');return withShadow(outline(c),10,2)};SP.tkiste=[kis('#4a3a52','#6a5474','#93789e','#b8bcc8')];SP.tschatz=[kis('#7a2a34','#a83c44','#d86a5c','#ffcf5a')];
  SP.tkrug=['#7a5a8a','#4f7a8a','#9a6a4a'].map(f=>{const c=cv(14,17);blobs(c,[[7,10,5,5]],[mul(f,.65),f,mul(f,1.3)],2,.2);R(c,4,2,6,2,mul(f,1.35));R(c,5,4,4,2,mul(f,.8));R(c,3,10,8,1,mul(f,1.5));return withShadow(outline(c),5,2)});
  SP.tdorn=[(()=>{const c=cv(16,16);R(c,1,1,14,14,'#2a2d38');R(c,1,1,14,1,'#5a5f70');for(const[x,y]of[[3,5],[10,5],[6,9],[2,12],[12,11]]){R(c,x,y,3,2,'#0e0f16')}return c})()];
  TART.forEach(a=>{SP[a.l]=[(()=>{const c=cv(14,22);R(c,5,8,4,11,'#4b5064');R(c,5,8,1,11,'#8a90aa');R(c,3,18,8,2,'#343848');R(c,2,5,10,4,'#6d738c');R(c,2,5,10,1,'#a8aec8');return withShadow(outline(c),4,1)})()]})}
function tiefeFiguren(tier){makeSet('kumpel',{z:1,skin:'#8d9aa0',skin2:'#66737c',hair:'#2f3038',hair3:'#454650',eye:'#8fe8ff',mouth:'#24303c',coat:'#6a5a3c',coat2:'#4c4029',coat3:'#8c7850',scarf:'#3d3a34',belt:'#2a2620',pants:'#3d4048',pants2:'#2d3036',boot:'#1b1a1e',helm:'#d0a02e',helm2:'#8f6a18',helm3:'#ffd76a'},1);
  makeSet('steiger',{z:1,skin:'#7f8c98',skin2:'#586572',hair:'#22232a',hair3:'#3a3b44',eye:'#ff6ad0',mouth:'#2a1a30',coat:'#4a2f5c',coat2:'#332042',coat3:'#6c4a84',scarf:'#e0b23c',belt:'#e0b23c',pants:'#2b2c36',pants2:'#1f2028',boot:'#15151a',helm:'#7a4a9a',helm2:'#4c2c64',helm3:'#b98ae0',plate:'#8a90aa',plate3:'#c4cae0'},1);
  makeSet('p13',Object.assign({},look(2),{coat:'#2c3350',coat2:'#1c2138',coat3:'#4a5688',helm:'#39426a',helm2:'#1f2542',helm3:'#6f7fc0',plate:'#4a5688',plate3:'#8fe8ff',scarf:'#8fe8ff',visor:'#8fe8ff'}));
  tier('splitter',f=>{const c=cv(24,18),y=f%2;for(let i=0;i<3;i++){const g=(f+i)%2;line(c,7+i*4,11+y,4+i*5+g*2,16,'#2b3a58');line(c,8+i*4,10+y,6+i*5-g,15,'#1f2a44')}blobs(c,[[11,10+y,7,4.5]],['#24406c','#3a6aa8','#6fb0e8'],5,.2);for(const[x,h]of[[6,5],[10,8],[14,5]]){R(c,x,7-h+y+2,3,h,'#5fc0f0');R(c,x,7-h+y+2,1,h,'#d8f8ff');R(c,x+1,6-h+y+2,1,1,'#fff')}R(c,17,9+y,4,4,'#2b3a58');R(c,19,10+y,1,1,'#ff5a8a');R(c,21,12+y,2,1,'#d8f8ff');return outline(c)});
  tier('hueter',f=>{const c=cv(62,60),y=[0,1,0,1][f],s=[0,2,0,-2][f];for(const[x,k]of[[20,s],[34,-s]]){R(c,x+k,43,10,14,'#2f3650');R(c,x+k,43,3,14,'#4a5578');R(c,x+k-1,54,13,4,'#1f2438')}
    blobs(c,[[31,30+y,18,15],[31,20+y,14,9]],['#262c44','#363f60','#4c587f','#6a78a4'],9,.6);for(const[x,k]of[[6,-s],[46,s]]){blobs(c,[[x+5,26+y,8,7],[x+4,39+y+k,7,8]],['#262c44','#3b4568','#5a688f'],6,.5);R(c,x+1,44+y+k,9,3,'#7fe0ff')}
    for(const[x,h,w]of[[15,15,5],[22,20,6],[30,24,6],[38,18,6],[45,12,4]]){const b=20+y;R(c,x,b-h,w,h,'#3f9ad8');R(c,x,b-h,2,h,'#c8f4ff');R(c,x+w-1,b-h+2,1,h-2,'#2468a0');R(c,x+1,b-h-2,w-2,2,'#e6fbff')}
    R(c,24,20+y,16,9,'#1a1e30');R(c,27,23+y,3,3,'#ff5a8a');R(c,35,23+y,3,3,'#ff5a8a');R(c,28,23+y,1,1,'#fff');R(c,36,23+y,1,1,'#fff');R(c,28,33+y,8,8,'#7fe0ff');R(c,30,35+y,4,4,'#fff');R(c,30,30+y,4,3,'#3f9ad8');R(c,30,41+y,4,3,'#3f9ad8');return outline(c)})}
function tiefeSymbole(mk){mk('tklinge',c=>{line(c,2,13,5,10,'#2c3350',3);R(c,3,8,5,3,'#e0b23c');line(c,6,9,13,2,'#4a6ab8',4);line(c,6,8,12,2,'#bfe4ff',2);R(c,8,7,1,1,'#fff');R(c,10,5,1,1,'#fff');R(c,13,1,1,2,'#fff')});
  mk('tkrone',c=>{R(c,2,7,12,6,'#e0b23c');R(c,2,7,12,1,'#ffe08a');R(c,2,12,12,1,'#9a6f1c');for(const x of[2,7,12]){R(c,x,3,2,5,'#e0b23c');R(c,x,3,1,5,'#ffe08a')}R(c,7,8,2,3,'#7fe0ff');R(c,7,8,1,1,'#fff');R(c,4,9,1,1,'#ff5a8a');R(c,11,9,1,1,'#ff5a8a')});
  mk('tpanz',c=>{R(c,4,3,8,11,'#39426a');R(c,2,3,3,6,'#4a5688');R(c,11,3,3,6,'#2c3350');R(c,4,3,3,11,'#5f6fa8');R(c,6,2,4,2,'#1c2138');R(c,7,6,2,5,'#8fe8ff');R(c,6,8,4,1,'#8fe8ff');R(c,3,5,1,2,'#8fe8ff');R(c,12,5,1,2,'#8fe8ff')});
  const ru=(k,f,z)=>mk('r_'+k,c=>{blobs(c,[[8,8,6,6]],['#33344a','#4b4c62','#6d6e88'],4,.3);z((x,y,w,h)=>R(c,x,y,w,h,f))});ru('kraft','#ff7a5a',r=>{r(7,3,2,9);r(5,5,6,1);r(6,4,4,1)});ru('haut','#8fb0d8',r=>{r(5,4,6,5);r(6,9,4,2);r(7,11,2,1)});ru('lauf','#8fe0a0',r=>{r(4,5,7,1);r(5,8,7,1);r(4,11,5,1);r(11,4,1,2)});ru('blut','#ff4a5a',r=>{r(7,3,2,3);r(6,6,4,4);r(7,10,2,1)});ru('hast','#ffe08a',r=>{r(8,3,2,3);r(5,6,5,2);r(6,8,2,4)});ru('funke','#ffb545',r=>{r(7,3,2,10);r(3,7,10,2);r(5,5,1,1);r(10,5,1,1);r(5,10,1,1);r(10,10,1,1)});ru('licht','#fff6b0',r=>{r(6,6,4,4);r(7,3,2,1);r(7,12,2,1);r(3,7,1,2);r(12,7,1,2)});ru('glueck','#ffcf5a',r=>{r(5,4,6,8);r(4,6,8,4)})}
