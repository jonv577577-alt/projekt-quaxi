// Restlicht: Tagesprüfung. Jeden Tag ein Schlund, der für alle Spieler gleich ist: gleiche Ebenen, gleiche Ausrüstung, gleiche Regel. Es zählen Punkte.
// Eigener Spielzustand S mit S.tp={d Datum, p Punkte, k besiegt, e Ebene, z Sekunden auf der Ebene}. Er wird NIE in die Fächer a/b der echten Welt geschrieben (SAVE.now prüft das).
// LK+'pruefrun' = angefangener Lauf, LK+'pruefung' = {b:{Datum:{p,e,k,n Versuche}}} · Belohnung merkt sich die echte Welt in S.tpH={d,s}
'use strict';
const TKIT=[{n:'Machete und Pistole',l:[['machete',1],['pistole',1],['verband',5],['medkit',1],['kugel',40]],a:'weste'},
 {n:'Speer und Bogen',l:[['speer',1],['bogen',1],['verband',6],['granate',2],['pfeil',40]],a:'tarn'},
 {n:'Metallaxt und Brandflaschen',l:[['eaxt',1],['molo',4],['verband',5],['adren',1],['granate',2]],a:'panzer'},
 {n:'Harpune und Ratterbüchse',l:[['harpune',1],['mp',1],['verband',5],['medkit',1],['kugel',90]],a:'weste'},
 {n:'Nagelkeule und Donnerbüchse',l:[['keule',1],['donner',1],['verband',5],['medkit',1],['kugel',45]],a:'lederh'},
 {n:'Obsidianklinge, sonst nichts',l:[['obsk',1],['verband',4],['adren',2]],a:null}];
const TREG=[{n:'Doppeltes Risiko',t:'Du teilst 60 % mehr Schaden aus und steckst 60 % mehr ein.',c:'#ff8a5a',aus:1.6,ein:1.6},
 {n:'Finsternis',t:'Du siehst kaum die Hand vor Augen. Jede Ebene zählt dafür mehr.',c:'#9a8cff',dunkel:1,eb:1.4},
 {n:'Schwarm',t:'Viel mehr Gegner, aber sie halten weniger aus.',c:'#8fe07a',viel:2,hp:.6},
 {n:'Zähe Brut',t:'Gegner halten mehr aus und zählen doppelt.',c:'#ffcf5a',hp:1.35,kp:2},
 {n:'Eile',t:'Wer eine Ebene schnell schafft, bekommt den doppelten Zeitbonus.',c:'#7fc8ff',zeit:2},
 {n:'Goldrausch',t:'Jedes Goldstück zählt dreifach.',c:'#ffe08a',gold:3}];
const TSTU=[[3,[['gold',6],['medkit',1]]],[6,[['gold',10],['titan',3],['teile',3]]],[10,[['gold',18],['serum',1],['kristall',3]]]];
const tagKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const tagHeute=(k=tagKey())=>{const r=RNG(parseInt(sum('pruefung '+k),36)%2147483646+1);for(let i=0;i<3;i++)r();const[y,m,d]=k.split('-').map(Number),n=Math.floor(Date.UTC(y,m-1,d)/864e5);return{k,saat:r.i(1,2**30),kit:TKIT[(n*5+(n/6|0))%6],reg:TREG[n%6]}};
const tagText=k=>{const[,m,d]=k.split('-');return+d+'.'+ +m+'.'};
const tpZahl=(k,o=1)=>{const r=S&&S.tp&&TPR;return r&&r[k]||o};
// Nach unten wird es schneller schwer, damit ein Lauf etwa 10 bis 15 Minuten dauert
const tpTief=k=>S&&S.tp&&Z&&Z.tf?1+k*(Z.tf-1):1;
let TPR=null;
const tagBuch=()=>{try{const b=JSON.parse(localStorage.getItem(LK+'pruefung'));if(b&&b.b)return b}catch{}return{b:{}}};
const tagLauf=()=>{try{const r=JSON.parse(localStorage.getItem(LK+'pruefrun'));return valid(r)&&r.tag===tagKey()?r:null}catch{return null}};
// Aufruf aus SAVE.now: Der Prüfungslauf liegt in einem eigenen Schlüssel
function tagSichern(S){const d=packState(S),r={app:'restlicht',v:SAVE_V,gid:S.gid,rev:0,at:Date.now(),c:sum(d),d,tag:S.tp.d};try{if(!S.tp.aus)localStorage.setItem(LK+'pruefrun',JSON.stringify(r))}catch{}}
const tpSaat=n=>(tagHeute(S.tp.d).saat+n*7919)%2147483646+1;
function tagStart(){const alt=tagLauf();if(S&&!S.tp&&!dead)SAVE.now(S);const h=tagHeute(),r=alt&&(()=>{try{return unpackState(alt)}catch{return null}})();TPR=h.reg;UI.p=null;
  if(r&&r.tp){S=r;play();UI.big('Weiter geht’s','Ebene '+Z.tf+' · '+S.tp.p+' Punkte');return}
  const b=tagBuch(),q=b.b[h.k]=b.b[h.k]||{p:0,e:0,k:0,n:0};q.n++;tagBuchSichern(b);
  S=newState(h.saat,1);S.name='Tagesprüfung';S.mod={s:1};S.bew=1;S.t=4.5;S.tp={d:h.k,p:0,k:0,e:1,z:0};S.p.inv.fill(null);for(const[i,n]of h.kit.l)gibStart(i,n);if(h.kit.a&&I[h.kit.a].k==='kl')(S.p.kl=S.p.kl||{})[I[h.kit.a].sl]=h.kit.a;else S.p.arm=h.kit.a;S.p.hp=S.p.food=S.p.water=100;P=S.p;
  S.tf={m:1,r:{},f:{tklinge:1,tkrone:1,tpanz:1}};S.tie=genTiefe(1,tpSaat(1));S.in=3;P.x=S.tie.sx;P.y=S.tie.sy;play();UI.mq=[];UI.big(h.reg.n,h.reg.t);SND.fx('door');SAVE.now(S)}
function tagBuchSichern(b){const k=Object.keys(b.b).sort();while(k.length>30)delete b.b[k.shift()];try{localStorage.setItem(LK+'pruefung',JSON.stringify(b))}catch{}}
const tpPlus=(n,x,y,t)=>{if(!S.tp)return;n=Math.round(n);S.tp.p+=n;if(x!=null)num(x,y,(t||'')+'+'+n,'#ffe08a')};
function tpEbene(n){const g=S.tp,bo=Math.max(0,100-Math.floor(g.z))*tpZahl('zeit'),e=100+(n-1)*20;tpPlus(e*tpZahl('eb')+bo);UI.toast('Ebene '+n+' geschafft'+(bo?', Zeitbonus '+bo:''));g.e=n+1;g.z=0}
function tpTot(e){if(!S.tp)return;S.tp.k++;tpPlus((e.k==='hueter'?300:e.src&&e.src.tk?80:e.add?4:8)*tpZahl('kp'),e.x-6,e.y-e.m.r*3-16)}
function tpTakt(dt){if(!S.tp)return;S.tp.z+=dt;P.food=Math.max(P.food,60);P.water=Math.max(P.water,60)}
function tpEnde(why){const g=S.tp;if(!g||g.aus)return;g.aus=1;dead=true;paused=true;resetIn();P.hp=Math.max(0,P.hp);SND.fx('dead');const gold=cnt('gold')*5*tpZahl('gold');g.p+=gold;try{localStorage.removeItem(LK+'pruefrun')}catch{}
  const b=tagBuch(),q=b.b[g.d]=b.b[g.d]||{p:0,e:0,k:0,n:1},neu=g.p>q.p,alt=q.p;if(neu){q.p=g.p;q.k=g.k}q.e=Math.max(q.e,g.e);tagBuchSichern(b);if(UI.p)UI.close();const h=tagHeute(g.d),erg={d:g.d,p:g.p,e:g.e,k:g.k};
  setTimeout(()=>UI.dialog(neu&&alt?'Neuer Bestwert!':'Prüfung beendet',`<div class="erg"><p class="gr">${g.p.toLocaleString('de-DE')}</p><p>Punkte</p><div class="cost"><span>Ebene ${g.e}</span><span>${g.k} besiegt</span>${gold?`<span>Gold +${gold}</span>`:''}</div><p class="klein">${why?'Ende: '+ESC(why)+'. ':''}${neu?'Dein bester Lauf heute.':'Dein Bestwert heute: '+q.p.toLocaleString('de-DE')+'.'}</p></div>`,[['Ergebnis teilen',async()=>{await tagTeilen(erg);return true}],['Noch einmal',()=>{setTimeout(tagStart,30)}],[SAVE.local()?'Zurück zur Insel':'Zum Startbild',()=>{setTimeout(tagHeim,30)}]]),600)}
function tagHeim(){TPR=null;const r=SAVE.local();S=null;Z=null;if(!r){location.reload();return}loadRec(r);dead=false;tagLohn()}
// Belohnung in der echten Welt, je Stufe einmal am Tag
function tagLohn(){if(!S||S.tp)return;const k=tagKey(),q=tagBuch().b[k];if(!q||!q.e)return;if(!S.tpH||S.tpH.d!==k)S.tpH={d:k,s:0};const l=[];while(S.tpH.s<TSTU.length&&q.e>=TSTU[S.tpH.s][0]){if(!S.tpH.s)S.st.tagp=(S.st.tagp||0)+1;l.push(...TSTU[S.tpH.s++][1])}if(!l.length)return;for(const[i,n]of l){const g=addOnly(i,n);if(g<n)drop(i,n-g,P.x+10,P.y+6)}SND.fx('quest');UI.big('Lohn der Tagesprüfung',l.map(([i,n])=>n+' '+I[i].n).join(', '));UI.dirty=1;SAVE.now(S)}
const tagAdresse=()=>location.origin+location.pathname;
async function tagTeilen(e){const h=tagHeute(e.d),t=`Restlicht, Tagesprüfung vom ${tagText(e.d)}\n${e.p.toLocaleString('de-DE')} Punkte, Ebene ${e.e}, ${e.k} besiegt\nRegel: ${h.reg.n}\nSchaffst du mehr? ${tagAdresse()}`;try{if(navigator.share){await navigator.share({text:t});return}}catch(x){if(x&&x.name==='AbortError')return}try{await navigator.clipboard.writeText(t);UI.toast('Ergebnis kopiert')}catch{UI.toast('Teilen geht hier nicht')}}
// ---------- Fenster ----------
function tagFenster(){const h=tagHeute(),b=tagBuch(),q=b.b[h.k],lauf=tagLauf(),alt=Object.keys(b.b).filter(k=>k!==h.k&&b.b[k].p).sort().reverse().slice(0,5),st=S&&!S.tp&&S.tpH&&S.tpH.d===h.k?S.tpH.s:0;
  UI.dialog('Tagesprüfung',`<p>Heute steigen alle in denselben Schlund: gleiche Ebenen, gleiche Ausrüstung. Wer schafft die meisten Punkte?</p><div class="tagk" style="--c:${h.reg.c}"><small>Regel vom ${tagText(h.k)}</small><b>${h.reg.n}</b><span>${h.reg.t}</span><div class="cost">${[...h.kit.l,...(h.kit.a?[[h.kit.a,1]]:[])].map(([i,n])=>`<span>${pic(i,'s')}${n>1?n:''}</span>`).join('')}</div></div>${q&&q.p?`<p>Dein Bestwert heute: <b>${q.p.toLocaleString('de-DE')}</b> Punkte, Ebene ${q.e}, ${q.n} ${q.n===1?'Versuch':'Versuche'}.</p>`:''}<h3>Belohnung für deine Insel</h3><div class="tags">${TSTU.map(([e,l],i)=>`<div class="${(q&&q.e>=e)?'ja':''}"><b>Ebene ${e}</b><div class="cost">${l.map(([i,n])=>`<span>${pic(i,'s')}${n}</span>`).join('')}</div></div>`).join('')}</div>${alt.length?`<h3>Letzte Tage</h3><p class="klein">${alt.map(k=>`${tagText(k)} ${b.b[k].p.toLocaleString('de-DE')} Punkte, Ebene ${b.b[k].e}`).join('<br>')}</p>`:''}<p class="klein">Deine Insel wird vorher gespeichert, dort kann dir dabei nichts passieren.</p>`,[[lauf?'Weiterspielen':q&&q.n?'Noch ein Versuch':'Hinab',()=>{SND.start();setTimeout(tagStart,30)}],...(q&&q.p?[['Bestwert teilen',async()=>{await tagTeilen({d:h.k,p:q.p,e:q.e,k:q.k});return true}]]:[]),['Zurück']]);$('dlg').scrollTop=0}
const tagMenu=()=>UI.head('Tagesprüfung')+`<div class="menu"><p class="sv"><b style="color:${TPR.c}">${TPR.n}</b> · Ebene ${S.tp.e} · ${S.tp.p.toLocaleString('de-DE')} Punkte</p><p class="sv">${TPR.t}</p><button data-a="close" class="go">Weiterspielen</button><button data-a="snd">Ton: ${SND.on?'an':'aus'}</button><button data-a="mus">Musik: ${SND.musOn?'an':'aus'}</button><button data-a="tagheim">Später weiterspielen</button><button data-a="tagaus">Prüfung beenden</button></div>`;
function tagUI(k){if(k==='tag'){UI.close();tagFenster()}else if(k==='tagaus'){UI.close();tpEnde('selbst beendet')}else if(k==='tagheim'){SAVE.now(S);UI.close();tagHeim()}}
const tagChip=()=>S.tp?`<i class="y">${S.tp.p.toLocaleString('de-DE')} Punkte</i>`:'';
function tagKnopf(){const b=document.createElement('button');b.id='tgb';b.textContent='Tagesprüfung';b.onclick=()=>tagFenster();$('nw').after(b)}
