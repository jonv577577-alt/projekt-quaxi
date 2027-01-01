// Restlicht: Türen, Schlösser, Codes. Z.lock[i]={k:'key'|'code',c:'1234',z:1 Türschließer}
// Ohne Schloss macht jeder Mensch die Tür einfach auf. Infizierte können keine Türen öffnen.
'use strict';
const SCHLOSS={key:{n:'Schlüsselschloss',bd:{schrott:6},d:'Hält auf, lässt sich aber nach einer Weile knacken.'},code:{n:'Codeschloss',bd:{schrott:15,metall:2},d:'Vier Ziffern. Mit einem guten Code hilft nur noch Gewalt.'},zu:{n:'Türschließer',bd:{schrott:5},d:'Macht die Tür hinter dir von selbst zu.'}};
const TUEREN=['door','btuer','gtor','stuer'];
const tuerZu=o=>o.offen||o.id,torI=i=>{const m=S.in||S.wo?-1:MOD.gar(Z,i);return m<0?i:m},lockVon=i=>(Z.lock||{})[torI(i)],zuTun=(o,i)=>{setObj(i,o.offen||o.auf);SND.fx(o.id.startsWith('gtor')?'chain':/^(door|pal)/.test(o.id)?'door':'metal')};
// 0000, 1234, 9876, 1212: Solche Codes probieren Plünderer zuerst
function schwach(c){const d=[1,2,3].map(k=>(+c[k]- +c[k-1]+10)%10);return d.every(x=>x===d[0]&&(x===0||x===1||x===9))||c.slice(0,2)===c.slice(2)}
const sicher=i=>{const l=lockVon(i);return!!l&&(l.k==='key'||l.k==='code')};
// Wegekosten für Menschen: offene und schlosslose Türen sind der beste Weg hinein
function tuerW(o,i){const l=lockVon(i);if(o.offen||!l||!l.k)return 2;return l.k==='key'||schwach(l.c)?5:o.hp>4000?26:o.hp>2000?16:o.hp>1000?12:8}
// Ein Mensch steht vor der Tür. Liefert 1, solange er damit beschäftigt ist oder hindurchgeht.
function tuerMensch(e,i,dt){const o=O[Z.o[i]];if(!o||o.use!=='door')return 0;if(o.offen)return 2;const l=lockVon(i),raz=e.raz===1&&S.raz;
  if(l&&l.k&&!(l.k==='key'||schwach(l.c)))return 0;if(l&&l.k&&(e.k==='sprenger'||E.some(x=>x!==e&&x.kn===i&&x.hp>0&&x.knT>S.play)))return 0;
  const X=(i%Z.w)*T+8,Y=(i/Z.w|0)*T;if(e.kn!==i){e.kn=i;e.kt=0}e.knT=S.play+.6;e.kt+=dt;const n=!l||!l.k?.45:l.k==='key'?10:7;
  if(l&&l.k&&(e.ks||0)<S.play){e.ks=S.play+1.6;SND.fx(l.k==='key'?'lock':'beep');num(X,Y-22,l.k==='key'?'knackt das Schloss':'rät den Code','#ffcf5a')}
  if(e.kt>=n){e.kt=0;e.kn=-1;zuTun(o,i);if(raz&&!raz.tu){raz.tu=1;UI.big('Sie sind drin!',!l||!l.k?'Deine Tür hat kein Schloss':l.k==='key'?'Das Schlüsselschloss ist geknackt':'Dein Code war zu leicht: '+l.c)}}
  return 1}
const offeneTuer=()=>{const b=basis();if(!b)return false;for(const i of besL(Z)){const o=O[Z.o[i]];if(o&&o.use==='door'&&!sicher(i)&&hyp(i%Z.w-b.x,(i/Z.w|0)-b.y)<12)return true}return false};
// Türschließer
let tzT=0;
function tuerTakt(dt){if((tzT-=dt)>0)return;tzT=.4;if(S.in||!Z.lock)return;for(const k in Z.lock){const i=+k,o=O[Z.o[i]];if(!o||o.use!=='door'){delete Z.lock[k];continue}if(!Z.lock[k].z||!o.offen)continue;const X=(i%Z.w)*T+8,Y=(i/Z.w|0)*T+8;const wb=MOD.gar(Z,i)<0?0:18;if(hyp(P.x-X,P.y-Y)<21+wb||E.some(e=>e.z===S.fz&&hyp(e.x-X,e.y-Y)<15+wb)||wb&&S.auto&&hyp(S.auto.x-X,S.auto.y-Y)<48)continue;zuTun(o,i)}}

// ---------- Türmenü ----------
let tuerCode=null;
function tuerHTML(i){const o=O[Z.o[i]];if(!o||o.use!=='door')return UI.head('Tür')+'<p>Die Tür ist weg.</p>';const l=lockVon(i)||{},z=tuerZu(o),d=O[OID[z]],hp=Math.round((Z.hp[i]??d.hp)/d.hp*100);
  const kn=(k,x,n,t,c)=>`<button class="rec${!c||can(c)?'':' off'}" data-a="tuer:${k}">${pic(x,'l')}<span><b>${n}</b><small>${t}</small></span>${c?`<span class="cost">${UI.cost(c)}</span>`:''}</button>`;
  if(tuerCode!=null)return UI.head(l.k==='code'?'Code ändern':'Code festlegen')+`<div class="code"><p class="cd" id="cd">${[0,1,2,3].map(k=>`<i>${tuerCode[k]||''}</i>`).join('')}</p><div class="num">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-a="ziffer:${n}">${n}</button>`).join('')}<button data-a="ziffer:z" aria-label="Zurück">←</button><button data-a="ziffer:0">0</button><button data-a="ziffer:a">Abbruch</button></div>${S.code?`<button data-a="ziffer:s">Meinen Code ${S.code} nehmen</button>`:''}<p class="dim">Du selbst musst den Code nie eintippen, die Tür kennt dich. Leichte Codes wie 1234 erraten Plünderer.</p></div>`;
  let h=UI.head(d.n)+`<p>Zustand ${hp} %</p><div class="akku tz"><i style="width:${hp}%"></i></div>`;
  h+=l.k?`<p>${l.k==='key'?'Schlüsselschloss: hält Fremde etwa zehn Sekunden auf.':'Codeschloss '+l.c+(schwach(l.c)?': Dieser Code ist zu leicht, Fremde erraten ihn.':': Hier hilft nur Gewalt.')}</p>`:'<p class="warn">Kein Schloss. Fremde machen diese Tür einfach auf.</p>';
  h+='<div class="list"><h3>Schloss</h3>';if(l.k==='code')h+=kn('neu','schloss_code','Code ändern','Kostet nichts');else{if(!l.k)h+=kn('key','schloss_key',SCHLOSS.key.n,SCHLOSS.key.d,SCHLOSS.key.bd);h+=kn('code','schloss_code',SCHLOSS.code.n,SCHLOSS.code.d,SCHLOSS.code.bd)}
  h+=l.z?`<div class="rec">${pic('schloss_zu','l')}<span><b>Türschließer</b><small>Eingebaut. Die Tür fällt hinter dir zu.</small></span></div>`:kn('zu','schloss_zu',SCHLOSS.zu.n,SCHLOSS.zu.d,SCHLOSS.zu.bd);if(l.k)h+=kn('ab','schloss_'+l.k,'Schloss ausbauen','Du bekommst die Hälfte zurück');
  const b=MOD.gar(Z,i)<0&&TUEREN.includes(z)?TUEREN.slice(TUEREN.indexOf(z)+1):[];if(b.length)h+='<h3>Bessere Tür einbauen</h3>'+b.map(k=>kn('t_'+k,'b_'+k,O[OID[k]].n,O[OID[k]].d,O[OID[k]].bd)).join('');return h+'</div>'}
const fehlt=c=>{SND.fx('no');UI.toast('Dir fehlt '+fehltT(c))};
function setzLock(i,x){i=torI(i);Z.lock=Z.lock||{};const l=Object.assign(Z.lock[i]||{},x);if(!l.k&&!l.z)delete Z.lock[i];else Z.lock[i]=l;REN.lit.clear()}
function tuerTun(v){const i=UI.arg,o=O[Z.o[i]];if(!o||o.use!=='door')return UI.close();const l=lockVon(i)||{};
  if(v==='neu'||v==='code'){if(v==='code'&&!can(SCHLOSS.code.bd))return fehlt(SCHLOSS.code.bd);tuerCode='';return}
  if(v==='ab'){const c=half(SCHLOSS[l.k].bd);for(const k in c)add(k,Math.floor(SCHLOSS[l.k].bd[k]/2)||1);setzLock(i,{k:null,c:null});SND.fx('lock')}
  else if(v.startsWith('t_')){const d=O[OID[v.slice(2)]];if(!can(d.bd))return fehlt(d.bd);pay(d.bd);delete Z.hp[i];setObj(i,o.offen?d.auf:d.id);S.st.built[d.id]=(S.st.built[d.id]||0)+1;SND.fx('build')}
  else{const c=SCHLOSS[v].bd;if(!can(c))return fehlt(c);pay(c);setzLock(i,v==='zu'?{z:1}:{k:v});if(v!=='zu')S.st.lock=(S.st.lock||0)+1;SND.fx('lock')}
  UI.dirty=1;quest();SAVE.now(S)}
function zifferTun(v){const i=UI.arg,o=O[Z.o[i]];if(!o||o.use!=='door'){tuerCode=null;return UI.close()}if(tuerCode==null)return;SND.fx('beep');if(v==='a'){tuerCode=null;return}if(v==='z'){tuerCode=tuerCode.slice(0,-1);return}tuerCode=v==='s'?S.code:tuerCode+v;if(tuerCode.length<4)return;
  const l=lockVon(i)||{},c=tuerCode;tuerCode=null;if(l.k!=='code'){if(!can(SCHLOSS.code.bd))return fehlt(SCHLOSS.code.bd);if(l.k==='key')add('schrott',3);pay(SCHLOSS.code.bd);S.st.lock=(S.st.lock||0)+1}setzLock(i,{k:'code',c});S.code=c;SND.fx('lock');UI.toast(schwach(c)?'Gespeichert, aber leicht zu erraten':'Code '+c+' ist eingestellt');UI.dirty=1;quest();SAVE.now(S)}

// ---------- Bilder ----------
function tuerBilder(){
  // Blechtür: Wellblech, mit Winkeln verstärkt
  {const c=cv(16,26);c.x.drawImage(SP.wall1[0],0,0);R(c,1,1,14,25,'#33383f');for(let x=2;x<14;x++)R(c,x,2,1,24,x%3===0?'#9aa5ab':x%3===1?'#77838a':'#59646c');R(c,2,2,12,1,'#c2cbd0');for(const y of[6,18]){R(c,2,y,12,3,'#4a535b');R(c,2,y,12,1,'#8d989f');for(const x of[3,12])R(c,x,y+1,1,1,'#d5dcdf')}for(const[x,y,w,h]of[[4,10,2,3],[9,22,3,2],[11,4,2,1]])R(c,x,y,w,h,'#8a5a3a');R(c,11,13,2,3,'#e0b23c');SP.btuer=[c];
   const d=cv(16,26);R(d,0,0,2,26,'#59646c');R(d,14,0,2,26,'#4a535b');R(d,2,3,3,23,'#77838a');R(d,2,3,1,23,'#b4bec4');R(d,2,8,3,2,'#4a535b');R(d,2,19,3,2,'#4a535b');SP.btuero=[d]}
  // Garagentor: Lamellen, unten Warnstreifen
  {const c=cv(16,26);R(c,0,0,16,26,'#2f343b');for(let y=2;y<22;y+=4){R(c,1,y,14,4,'#7a858d');R(c,1,y,14,1,'#aab4ba');R(c,1,y+3,14,1,'#525c64')}R(c,1,22,14,4,'#e0b23c');for(let x=1;x<15;x+=4){R(c,x,22,2,2,'#22242a');R(c,x+1,24,2,2,'#22242a')}R(c,6,19,4,1,'#22242a');SP.gtor=[c];
   const d=cv(16,26);R(d,0,0,16,5,'#525c64');R(d,0,0,16,1,'#aab4ba');R(d,0,3,16,1,'#7a858d');R(d,0,5,2,21,'#59646c');R(d,14,5,2,21,'#4a535b');for(let x=2;x<14;x+=4)R(d,x,4,2,2,'#e0b23c');SP.gtoro=[d]}
  // Stahltür: genietete Platten mit Handrad und Sehschlitz
  {const c=cv(16,26);R(c,0,0,16,26,'#22262d');R(c,1,1,14,25,'#5b6671');R(c,1,1,14,1,'#a3afb8');R(c,1,1,1,25,'#8593a0');R(c,14,1,1,25,'#3b444d');R(c,4,5,8,3,'#15181d');R(c,5,6,6,1,'#c8452f');for(const y of[3,11,24])for(const x of[2,5,10,13])R(c,x,y,1,1,'#b9c4cc');R(c,5,14,6,6,'#2b3138');R(c,6,13,4,8,'#a3afb8');R(c,7,14,2,6,'#2b3138');R(c,4,16,8,2,'#a3afb8');R(c,7,16,2,2,'#e4ebef');SP.stuer=[c];
   const d=cv(16,26);R(d,0,0,2,26,'#3b444d');R(d,14,0,2,26,'#2b3138');R(d,2,2,4,24,'#5b6671');R(d,2,2,1,24,'#a3afb8');for(const y of[4,12,22])R(d,4,y,1,1,'#b9c4cc');R(d,5,14,2,5,'#a3afb8');SP.stuero=[d]}}
function lockMal(X,l,x,y,ox,oy,t){if(!l.k)return;const px=x*16+10-ox,py=y*16+2-oy;if(l.k==='key'){X.fillStyle='#15141a';X.fillRect(px-1,py-4,6,9);X.fillStyle='#c9ced2';X.fillRect(px,py-3,4,1);X.fillRect(px,py-3,1,3);X.fillRect(px+3,py-3,1,3);X.fillStyle='#e0b23c';X.fillRect(px,py,4,4);X.fillStyle='#8a6420';X.fillRect(px+1,py+1,2,2)}
  else{X.fillStyle='#15141a';X.fillRect(px-1,py-4,6,9);X.fillStyle='#4a535b';X.fillRect(px,py-3,4,7);X.fillStyle=t%2<1.7?'#6dffa0':'#2f7a4c';X.fillRect(px,py-3,4,2);X.fillStyle='#d5dcdf';for(const[a,b]of[[0,0],[2,0],[0,2],[2,2]])X.fillRect(px+a,py+b,1,1)}}
