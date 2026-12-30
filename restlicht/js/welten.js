// Restlicht: Mehrere Welten mit Namen, Schwierigkeit und Erbstück.
// Die aktive Welt liegt wie immer in den Fächern a/b. Jede andere liegt gepackt unter LK+'welt:'+gid.
// Regel: Erst ablegen und zurücklesen, dann wechseln. Gelöscht wird nur, wenn der Spieler es bestätigt.
'use strict';
const STUFE=[
 {n:'Ruhig',t:'Schwächere Gegner, weniger Hunger. Gut zum Bauen.',hp:.75,dm:.6,hu:.65,xp:.9,c:'#8fd6a0'},
 {n:'Normal',t:'So ist das Spiel gedacht.',hp:1,dm:1,hu:1,xp:1,c:'#ffe3ad'},
 {n:'Hart',t:'Zähere Gegner, mehr Hunger.',hp:1.22,dm:1.25,hu:1.25,xp:1.25,c:'#ff9f5a'},
 {n:'Letztes Licht',t:'Wie Hart, aber du hast nur ein Leben. Stirbst du, zählt dein Rekord und die Welt geht auf „Hart“ weiter.',hp:1.22,dm:1.25,hu:1.25,xp:1.4,c:'#ff6a5a'}];
const weltMod=()=>STUFE[S&&S.mod?S.mod.s:1]||STUFE[1];
const NAME1=['Krähen','Nebel','Salz','Sturm','Asche','Moos','Raben','Silber','Kiefern','Donner','Fuchs','Glut','Wolfs','Dornen','Treib','Mond'],NAME2=['bucht','fels','horn','riff','sand','hafen','holm','kap','grund','ufer','heide','wacht'];
const nameNeu=()=>NAME1[Math.random()*NAME1.length|0]+NAME2[Math.random()*NAME2.length|0];
const ESC=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const nameSaat=n=>parseInt(sum('insel '+n.trim().toLowerCase().replace(/\s+/g,' ')),36)%2147483646+1;
const weltName=()=>S&&S.name||'Meine Insel';
// ---------- Erbstück: Was in einer Welt geschafft wurde, hilft in der nächsten ----------
const ERBE=[
 {n:'Nichts',k:0,l:[],t:'Nur du und der Strand.'},
 {n:'Werkzeugtasche',k:1,l:[['axt',1],['hacke',1],['stoff',6]],t:'Steinaxt, Steinhacke und Stoff.'},
 {n:'Vorratskiste',k:3,l:[['dose',6],['wasser',5],['verband',5],['medkit',1]],t:'Essen, Wasser und Verbände für die ersten Tage.'},
 {n:'Alte Pistole',k:5,l:[['pistole',1],['kugel',30],['weste',1]],t:'Rohrpistole, 30 Kugeln und eine Stoffweste.'},
 {n:'Startgeld',k:7,l:[['schrott',90],['metall',8]],t:'90 Schrott und Metall für die ersten Baupläne.'},
 {n:'Baupläne',k:9,bp:1,l:[['schrott',40]],t:'Alle Baupläne, die du schon einmal erforscht hast, und 40 Schrott.'}];
function erbe(){let e=null;try{e=JSON.parse(localStorage.getItem(LK+'erbe'))}catch{}return Object.assign({k:0,rek:0,bp:{}},e)}
function erbeMerken(){if(!S||S.tp)return;const e=erbe(),v=JSON.stringify(e);e.k=Math.max(e.k,S.kap||0);Object.assign(e.bp,S.bp||{});if(S.mod&&S.mod.s===3)e.rek=Math.max(e.rek,dayNo());const n=JSON.stringify(e);if(n!==v)try{localStorage.setItem(LK+'erbe',n)}catch{}}
let weltT=5;function weltenTakt(dt){if((weltT-=dt)<=0){weltT=20;erbeMerken();if(S.mod&&S.mod.s===3)S.st.licht=Math.max(S.st.licht||0,dayNo())}}
// ---------- Kleine Karte ----------
const KF={0:'#5f9440',1:'#3a6b38',2:'#8a6a48',3:'#d8b878',5:'#6a6870',6:'#a0714a',7:'#8d8a90',11:'#77727c',12:'#e4eef6',13:'#e0622a'};
function kartenZeile(z){let s='';const n=40,f=z.w/n;for(let y=0;y<n;y++)for(let x=0;x<n;x++)s+=String.fromCharCode(48+z.g[(y*f|0)*z.w+(x*f|0)]);return s}
function kartenMal(c,s){if(!s)return;const x=c.getContext('2d');c.width=c.height=40;for(let i=0;i<1600;i++){const g=s.charCodeAt(i)-48;x.fillStyle=g===4?((i%40+(i/40|0))%2?'#1f5a72':'#235f78'):KF[g]||'#5f9440';x.fillRect(i%40,i/40|0,1,1)}}
// ---------- Ablage ----------
const WELT=LK+'welt:',WMAX=7;
const ABLAGE={
  lies(gid){try{const e=JSON.parse(localStorage.getItem(WELT+gid));return e&&(e.code||e.roh)?e:null}catch{return null}},
  liste(ohne){const l=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(WELT)){const g=k.slice(WELT.length),e=g!==ohne&&this.lies(g);if(e)l.push(e)}}}catch{}return l.sort((a,b)=>b.at-a.at)},
  async stand(e){if(e.roh){if(!valid(e.roh))throw Error('Diese Welt ist beschädigt.');return e.roh}return SAVE.decode(e.code)},
  // true nur, wenn die Welt nachweislich wieder lesbar in der Ablage liegt
  async rein(r){if(!r)return true;const da=this.lies(r.gid);if(!da&&this.liste().length>=WMAX)return false;let d;try{d=unpackState(r)}catch{return false}
    const e={gid:r.gid,name:d.name||'Meine Insel',s:d.mod?d.mod.s:1,at:r.at,day:r.day,play:r.play,kap:d.kap||0,karte:kartenZeile(d.wo&&d.far?d.far.over:d.over)};
    try{e.code=await SAVE.code(r)}catch{e.roh=r}
    const alt=localStorage.getItem(WELT+r.gid);try{localStorage.setItem(WELT+r.gid,JSON.stringify(e));const q=this.lies(r.gid);if((await this.stand(q)).c!==r.c)throw 0;return true}catch{try{if(alt)localStorage.setItem(WELT+r.gid,alt);else localStorage.removeItem(WELT+r.gid)}catch{}return false}},
  weg(gid){localStorage.removeItem(WELT+gid)},
  // Ein früher aufgehobener Stand einer anderen Welt wird einmal zu einer eigenen Welt
  async altesHolen(cur){try{const k=SAVE.get('konflikt');if(k&&k.v<=SAVE_V&&cur&&k.gid!==cur.gid&&!this.lies(k.gid)&&localStorage.getItem(LK+'umzug')!==k.gid&&await this.rein(k))localStorage.setItem(LK+'umzug',k.gid)}catch{}}};
const VOLLW=`Es ist kein Platz für eine weitere Welt. Lösche erst eine, die du nicht mehr brauchst. Es wurde nichts verändert.`;
// Welt wechseln: aktive ablegen, prüfen, dann laden
async function weltWechsel(e,cur){let r;try{r=await ABLAGE.stand(e);unpackState(r)}catch{UI.toast('Diese Welt lässt sich nicht öffnen. Sie wurde nicht verändert.');return false}
  if(cur&&!await ABLAGE.rein(cur)){UI.toast(VOLLW);return false}
  loadRec(r,1);SAVE.dayKept=null;SAVE.now(S);if(!SAVE.ref||SAVE.cloud==='ok')SAVE.ready=true;UI.big(weltName(),'Tag '+dayNo()+' · '+weltMod().n);return true}
async function weltNeu(cur,o){if(cur&&!await ABLAGE.rein(cur)){UI.toast(VOLLW);return false}if(cur)await SAVE.keep('konflikt',cur);
  startNew(cur?1:0,o);return true}
// Die nächste Insel steht schon fest, damit sie im Titelbild vorbereitet werden kann
let saatV=null;function neueSaat(weg){const s=saatV??(Math.random()*2**31|0);saatV=weg?null:s;return s}
function inselStart(o){const n=(o&&o.name||'').trim().slice(0,18)||nameNeu();S=newState(o&&o.name?nameSaat(n):neueSaat(1));S.name=n;S.tbv=1;S.mod={s:o?.s??1};const b=ERBE[o?.erbe||0]||ERBE[0],e=erbe();if(b.k<=e.k){for(const[i,q]of b.l)gibStart(i,q);if(b.pkt)S.pkt=(S.pkt||0)+b.pkt;if(b.bp)S.bp=Object.assign({},e.bp)}}
function gibStart(i,q){const v=S.p.inv,m=I[i].m||1;while(q>0){const k=v.indexOf(null);if(k<0)return;const n=Math.min(m,q);v[k]={i,q:n};q-=n}}
// ---------- Ein Leben ----------
function lichtAus(){if(!S.mod||S.mod.s!==3)return;S.st.licht=Math.max(S.st.licht||0,dayNo());erbeMerken();S.mod.s=2;S.mod.aus=dayNo()}
const lichtText=()=>S.mod&&S.mod.aus===dayNo()&&S.mod.s===2?`<p><b>Dein letztes Licht ist erloschen.</b> Du hast ${S.mod.aus} Tage geschafft, dein Rekord sind ${erbe().rek}. Diese Welt läuft jetzt als „Hart“ weiter.</p>`:'';
// ---------- Fenster ----------
const karteHTML=(e,aktiv)=>`<button class="welt${aktiv?' akt':''}" data-w="${ESC(e.gid)}"><canvas></canvas><span><b>${ESC(e.name)}</b><small>Tag ${+e.day||1} · ${dur(+e.play||0)}</small><small><i style="color:${(STUFE[e.s]||STUFE[1]).c}">${(STUFE[e.s]||STUFE[1]).n}</i>${e.kap?` · Kapitel ${Math.min(9,+e.kap)} geschafft`:''}</small></span>${aktiv?'<em>Hier bist du</em>':''}</button>`;
async function weltenFenster(cur){await ABLAGE.altesHolen(cur);const l=ABLAGE.liste(cur&&cur.gid);let a=null;if(cur)try{const d=unpackState(cur);a={gid:cur.gid,name:d.name||'Meine Insel',s:d.mod?d.mod.s:1,day:cur.day,play:cur.play,kap:d.kap||0,karte:kartenZeile(d.wo&&d.far?d.far.over:d.over)}}catch{}
  const p=UI.dialog('Welten',`<p>Jede Welt wird für sich gespeichert. Du kannst jederzeit wechseln.</p><div class="welten">${a?karteHTML(a,1):''}${l.map(e=>karteHTML(e)).join('')}</div>`,[['Neue Welt',()=>{weltNeuFenster(cur);return true}],['Schließen']]);
  const d=$('dlg');d.scrollTop=0;const m=[...(a?[a]:[]),...l];d.querySelectorAll('.welt').forEach((b,i)=>{kartenMal(b.querySelector('canvas'),m[i].karte);b.onclick=()=>{if(a&&i===0){d.querySelector('.btns button:last-child').click();if(!S)$('go').click();return}weltFenster(m[i],cur)}});return p}
function weltFenster(e,cur){UI.dialog(e.name,`<p>Tag ${+e.day||1}, ${dur(+e.play||0)} gespielt, zuletzt ${when(+e.at)}. Schwierigkeit: ${(STUFE[e.s]||STUFE[1]).n}.</p>${cur?'<p>Deine jetzige Welt wird vorher gespeichert.</p>':''}`,[['Hier weiterspielen',async()=>{SND.start();return!await weltWechsel(e,cur)}],['Welt löschen',()=>{UI.dialog('Welt löschen?',`<p>„${ESC(e.name)}“ mit ${dur(+e.play||0)} Spielzeit wird für immer gelöscht.</p>`,[['Behalten',()=>{weltFenster(e,cur);return true}],['Endgültig löschen',()=>{ABLAGE.weg(e.gid);weltenFenster(cur);return true}]]);return true}],['Zurück',()=>{weltenFenster(cur);return true}]])}
function weltNeuFenster(cur){const e=erbe();let s=1,h=0;const p=UI.dialog('Neue Welt',`<label class="wn">Name der Insel<input id="wname" maxlength="18" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="${nameNeu()}"></label><p class="klein">Der Name bestimmt die Insel. Gleicher Name, gleiche Karte: So könnt ihr zu zweit dieselbe Insel erkunden, jeder auf seinem Handy.</p><h3>Schwierigkeit</h3><div class="wahl" id="wst">${STUFE.map((q,i)=>`<button data-i="${i}" style="--c:${q.c}">${q.n}</button>`).join('')}</div><p id="wst_"></p><h3>Erbstück</h3><div class="wahl" id="wer">${ERBE.map((q,i)=>`<button data-i="${i}"${q.k>e.k?' disabled':''}>${q.k>e.k?'Kapitel '+q.k:q.n}</button>`).join('')}</div><p id="wer_"></p>${cur?'<p class="klein">Deine jetzige Welt bleibt gespeichert.</p>':''}`,[['Insel betreten',async()=>{SND.start();const n=$('wname');return!await weltNeu(cur,{name:n.value.trim()||n.placeholder,s,erbe:h})}],['Zurück',()=>{if(cur||ABLAGE.liste().length){weltenFenster(cur);return true}}]]);
  $('dlg').scrollTop=0;const zeig=()=>{$('wst').querySelectorAll('button').forEach((b,i)=>b.classList.toggle('an',i===s));$('wer').querySelectorAll('button').forEach((b,i)=>b.classList.toggle('an',i===h));$('wst_').textContent=STUFE[s].t+(s===3&&e.rek?` Rekord: ${e.rek} Tage.`:'');$('wer_').textContent=ERBE[h].t+(e.k<9&&!h?' Geschaffte Kapitel schalten weitere Erbstücke frei.':'')};
  $('wst').onclick=q=>{const b=q.target.closest('button');if(b){s=+b.dataset.i;zeig()}};$('wer').onclick=q=>{const b=q.target.closest('button');if(b&&!b.disabled){h=+b.dataset.i;zeig()}};$('wname').onkeydown=q=>{if(q.key==='Enter'){q.preventDefault();q.target.blur()}};zeig();return p}
