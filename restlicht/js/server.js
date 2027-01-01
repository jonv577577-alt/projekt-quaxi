// Restlicht: Server-Fenster. Erstellen und Beitreten nebeneinander, alles ohne Rollen im Querformat sichtbar; auch vom Startbildschirm aus.
// Der Gastgeber bleibt unter seinem Code erreichbar, auch wenn er kurz in eine andere App wechselt.
'use strict';
let srvLos=0;
const srvName=()=>{const f=$('fn');NET.name=nSauber((f?f.value:nName()).trim())||'Überlebender';try{localStorage.setItem(LK+'spname',NET.name)}catch{}};
const srvMeld=(t,rot)=>{const q=$('fm');if(q){q.textContent=t;q.classList.toggle('rot',!!rot)}};
async function srvTeilen(){const text='Komm auf meinen Server in Restlicht. Code '+NET.code;try{if(navigator.share)await navigator.share({text,url:nLink()});else{await navigator.clipboard.writeText(text+' '+nLink());srvMeld('Einladung kopiert. Füge sie in eine Nachricht ein.')}}catch(e){if(e&&e.name!=='AbortError')srvMeld('Teilen ging nicht. Sag deinem Freund den Code.',1)}}
// Vom Startbildschirm: erst die eigene Welt laden, dann öffnen
async function srvWelt(){if(S&&$('title').hidden)return;$('go').click();for(let k=0;k<60&&!(S&&$('title').hidden);k++)await new Promise(r=>setTimeout(r,100));if(!S||!$('title').hidden)throw new Error('Deine Welt konnte nicht geladen werden')}
async function srvAuf(){if(srvLos)return;srvLos=1;srvName();SND.start();srvMeld('Server wird erstellt …');const k=$('srva');if(k)k.disabled=true;
  try{await srvWelt();if(S.tp||S.gast)throw new Error('Das geht nur in deiner eigenen Welt');if(S.wo||S.in)throw new Error('Geh erst nach draußen auf deine Heimatinsel, dann geht es');await NET.host();freundeFenster()}
  catch(e){if(!$('dlg').open)freundeFenster();srvMeld(e.message||'Das hat nicht geklappt',1)}finally{srvLos=0;const q=$('srva');if(q)q.disabled=false}}
async function srvRein(){if(srvLos)return;const c=$('fc').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==5)return srvMeld('Der Code hat fünf Zeichen',1);srvLos=1;srvName();SND.start();srvMeld('Verbinde …');$('srvb').disabled=true;$('fc').blur();
  try{for(let k=1;;k++)try{await NET.bei(c);break}catch(e){if(k>2||!/zustande|antwortet nicht|Keine Antwort/.test(e.message||''))throw e;srvMeld('Noch ein Versuch …');await new Promise(r=>setTimeout(r,900))}const d=$('dlg');if(d.open)d.close();if(S&&!dead&&!UI.p)paused=false}catch(e){srvMeld(e.message||'Das hat nicht geklappt',1)}finally{srvLos=0;const q=$('srvb');if(q)q.disabled=false}}
{const d0=UI.dialog;UI.dialog=function(t,h,b){$('dlg').classList.toggle('srvd',h.includes('class="srv'));const r=d0.call(this,t,h,b);if(h.includes('class="srv')){const x=$('dlg').querySelector('.btns button');x.textContent='✕';x.className='zu';x.setAttribute('aria-label','Schließen')}return r}}
freundeFenster=function(code){
  if(NET.n){const h=NET.rolle==='host';
    UI.dialog(h?'Dein Server läuft':'Du bist auf einem Server',`<div class="srv an"><section><p class="ncode">${ESC(NET.code)}</p><div id="tliste"></div></section><section>${h?'<button id="srvt" class="go">Einladung schicken</button>':''}<button id="srvw">Weiterspielen</button><div class="zwei"><button id="srvv">Sprachchat</button><button id="srvr">Kurz rufen</button></div><button id="srvz">${h?'Server schließen':'Server verlassen'}</button></section></div><p id="fm" role="status">${h?'Der Server läuft, solange dein Spiel offen ist. Auch im Team könnt ihr euch treffen.':'Deine Figur hier wird von selbst gesichert.'}</p>`,[['Schließen']]);
    TEAM.liste();const zu=()=>$('dlg').querySelector('.btns button').click();if(h)$('srvt').onclick=srvTeilen;$('srvw').onclick=zu;$('srvv').onclick=()=>REDEN.fenster();$('srvr').onclick=()=>UI.dialog('Rufen','',NRUF.map((t,i)=>[t,()=>{NET.an({a:'rf',w:NET.id,i})}]));$('srvz').onclick=()=>{zu();setTimeout(()=>NET.ende(h?'Dein Server ist geschlossen':''),30)};return}
  const kann=!(S&&(S.tp||S.gast));
  UI.dialog('Zusammen spielen',`<label class="nf snm">Dein Name<input id="fn" maxlength="14" autocomplete="off" value="${ESC(nName()||'')}" placeholder="Name im Spiel"></label><div class="srv"><section><h3>Server erstellen</h3><p class="klein">Bis zu vier Leute auf deiner Insel. Der Server läuft, solange dein Spiel offen ist.</p><button id="srva" class="go"${kann?'':' disabled'}>Server erstellen</button></section><section><h3>Server beitreten</h3><input id="fc" maxlength="5" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="Code des Servers" value="${ESC(code||'')}" placeholder="Code, 5 Zeichen"><button id="srvb" class="go">Beitreten</button></section></div><p id="fm" role="status"></p><p class="klein">Jeder kann jeden treffen. Im Spiel ladet ihr euch ins Team ein und seht euch dann auf der Karte. Eure Handys verbinden sich direkt und sehen dabei gegenseitig ihre Internetadresse. Spiel nur mit Leuten, die du kennst.</p>`,[['Schließen']]);
  $('srva').onclick=srvAuf;$('srvb').onclick=srvRein;$('fc').onkeydown=e=>{if(e.key==='Enter')srvRein()};document.activeElement?.blur?.();if(code)srvMeld('Tippe auf „Beitreten“.')};
{const k0=tagKnopf;tagKnopf=function(){k0();$('frb').textContent='Server'}}
// ---------- Erreichbar bleiben ----------
// Beim Wechsel in eine andere App kappt das Handy die Anmeldung. Danach meldet sich der Gastgeber unter demselben Code neu an.
let srvWeg=0,srvU=0;
function srvWach(neu){const q=NET.pe&&NET.pe.p;if(!NET.n||NET.rolle!=='host'||!q)return;if(q.destroyed){if(srvU)return;srvU=1;NET.oeffnen(NPRE+NET.code,v=>NET.klopf(v)).catch(()=>{}).finally(()=>{srvU=0});return}try{if(neu&&!q.disconnected)q.disconnect();if(q.disconnected)q.reconnect()}catch{}}
setInterval(()=>srvWach(),3000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)srvWeg=Date.now();else if(srvWeg&&Date.now()-srvWeg>4000)srvWach(1)});addEventListener('online',()=>srvWach(1));
// Reißt die Leitung beim Gast ab, steht der Code zum Wiederkommen schon da
{const e0=NET.ende;NET.ende=function(t){const c=this.n&&this.rolle==='gast'&&/Verbindung/.test(t||'')?this.code:'',r=e0.call(this,t);if(c)setTimeout(()=>{if(!NET.n)DRAN.neu(c)},600);return r}}
// Wer neu dazukommt, landet beim ersten Mal in der Nähe des Gastgebers, damit man sich auf der großen Insel findet; nie genau in einer anderen Figur und nie in einem Haus
function srvPlatz(x,y){const X=x>>4,Y=y>>4,gut=(a,b)=>inZ(a,b)&&![G.WOOD,G.CONC,G.LAVA].includes(Z.g[idx(a,b)])&&!Z.o[idx(a,b)]&&[[2,2],[14,2],[2,14],[14,14]].every(([u,v])=>!solidAt(a*T+u,b*T+v));
  for(let r=2;r<22;r++)for(let k=0;k<r*6;k++){const w=k/(r*6)*TAU,a=X+Math.round(Math.cos(w)*r),b=Y+Math.round(Math.sin(w)*r);if(gut(a,b))return[a*T+8,b*T+8]}return null}
{const h0=NET.hallo;NET.hallo=function(m,v){const a0=this.an,q=this;this.an=function(o,c){if(o&&o.a==='welt'){const im=S.in||S.wo,x=im?S.back&&S.back[0]:P.x,y=im?S.back&&S.back[1]:P.y;if(Number.isFinite(x)&&Number.isFinite(y)&&!S.wo)o.hin=[Math.round(x),Math.round(y)]}return a0.call(q,o,c)};try{return h0.call(this,m,v)}finally{this.an=a0}};
 const b0=NET.betreten;NET.betreten=function(m){let neu=1;try{neu=!localStorage.getItem(LK+'gast:'+nSauber(m.gid,20))}catch{}b0.call(this,m);if(!neu)return;const h=Array.isArray(m.hin)&&m.hin.every(Number.isFinite)?m.hin:[P.x,P.y],p=srvPlatz(h[0],h[1])||srvPlatz(P.x,P.y);if(p){P.x=p[0];P.y=p[1];if(EGO.on)EGO.yaw=Math.atan2(h[1]-P.y,h[0]-P.x)}gastSichern(S)}}
// ---------- Schaden untereinander ----------
// Jeder kann jeden treffen, auch im Team. Aber nur, wer wirklich im Fadenkreuz ist, nicht aus Versehen beim Holzhacken.
{const n0=nearestMob;nearestMob=function(r,see){if(!NET.n||!E.some(e=>e.sp))return n0(r,see);const alle=E;E=E.filter(e=>!e.sp||(EGO.on?EGO.winkel(e.x,e.y)<Math.atan2(e.m.r+4,hyp(e.x-P.x,e.y-P.y)):hyp(e.x-P.x,e.y-P.y)<r));try{return n0(r,see)}finally{E=alle}}}
// ---------- Ganzer Bildschirm ----------
// Nach dem Eintippen des Codes lässt die iPhone-Tastatur die Seite verschoben zurück: gerade rücken. Android spielt im echten Vollbild; das iPhone kann das nur als App vom Home-Bildschirm.
const VBILD={tippt:()=>/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||''),
  gerade(){if(this.tippt())return;const v=window.visualViewport;if(scrollY||scrollX||document.body.scrollTop||document.documentElement.scrollTop||(v&&v.scale===1&&(v.offsetTop>1||v.offsetLeft>1))){scrollTo(0,0);document.body.scrollTop=document.documentElement.scrollTop=0;dispatchEvent(new Event('resize'))}},
  an(){const d=document.documentElement;if(WEB.app||WEB.ios||document.fullscreenElement||!d.requestFullscreen||!matchMedia('(pointer:coarse)').matches||this.tippt())return;try{d.requestFullscreen({navigationUI:'hide'}).then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch{}}).catch(()=>{})}catch{}}};
addEventListener('focusout',()=>{for(const t of[50,300,800,1500])setTimeout(()=>VBILD.gerade(),t)});setInterval(()=>VBILD.gerade(),1500);
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#go,#nw,#srva,#srvb,#srvw,#bmen'))VBILD.an()},true);
