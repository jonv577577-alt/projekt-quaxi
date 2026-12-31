// Restlicht: Auf dem Server bleiben. Stockt die Leitung, wartet das Spiel; reißt sie, verbindet es sich von selbst neu.
// Beim Gastgeber ersetzt der Wiederkommer seine alte, tote Leitung. Der Bildschirm bleibt an, solange der Server läuft.
'use strict';
const DRAN={W:8000,TOT:26000,LANG:300000,rx:0,art:'',ab:0,n:0,lauf:0,wl:null,
 text(t){const q=$('dbt');if(q)q.textContent=t},
 zeig(art,titel,t){this.art=art;UI.dialog(titel,`<p id="dbt" role="status">${t}</p><div class="dbr"></div>`,[[art==='still'?'Server verlassen':'Auf meine Insel',()=>{const a=this.art;this.art='';this.ab=1;DRANM.weg();if(a==='still')setTimeout(()=>NET.ende(''),30)}]])},
 zu(){this.art='';const d=$('dlg');if(d.open)d.close();if(S&&!dead&&!UI.p)paused=false},
 // Gast: Hört man noch etwas vom Gastgeber?
 schau(){const t=performance.now();/* Figuren ohne Leitung haben hier nichts mehr verloren */if(E.some(e=>e.sp&&e.gh&&NET.sp.get(e.id)?.e!==e))E=E.filter(e=>!(e.sp&&e.gh&&NET.sp.get(e.id)?.e!==e));if(NET.n&&NET.rolle==='gast'&&!document.hidden){const s=t-this.rx;if(this.art==='still'){if(s<1500)this.zu();else if(s>this.TOT)NET.ende('Die Verbindung zum Server ist weg.')}else if(s>this.W&&!$('dlg').open&&!this.art)this.zeig('still','Kurz warten',`${ESC((NET.sp.get(1)||{}).name||'Der Gastgeber')} ist gerade nicht erreichbar. Sobald das Spiel dort wieder offen ist, geht es weiter.`)}
  this.wach()},
 async neu(code){if(this.lauf)return;this.lauf=1;this.ab=0;this.n=0;const von=performance.now();
  try{while(!this.ab&&!NET.n&&performance.now()-von<this.LANG){if(document.hidden){await this.warte(500);continue}
    if(!$('dbt'))this.zeig('neu','Verbindung unterbrochen','');this.n++;this.text(this.n<2?'Ich verbinde dich neu …':'Ich verbinde dich neu. Versuch '+this.n+'. Dein Freund muss das Spiel offen haben.');
    try{await NET.bei(code);if(this.ab){NET.ende('');return}this.art='';if(S&&!dead&&!UI.p&&!$('dlg').open)paused=false;UI.toast('Du bist wieder da');return}
    catch(e){if(/Fassungen|voll/.test(e.message||'')){this.text(e.message);return}}
    if(!this.ab)await this.warte(2600)}
   if(!this.ab&&!NET.n){this.zu();freundeFenster(code);srvMeld('Der Server ist gerade nicht offen. Versuch es später mit „Beitreten“.',1)}}finally{this.lauf=0}},
 warte:ms=>new Promise(r=>setTimeout(r,ms)),
 // Bildschirm anlassen, solange man zusammen spielt
 async wach(){if(!NET.n||document.hidden){if(!NET.n&&this.wl){try{this.wl.release()}catch{}this.wl=null}return}if(this.wl||!navigator.wakeLock||this.wz)return;this.wz=1;try{this.wl=await navigator.wakeLock.request('screen');this.wl.addEventListener('release',()=>{this.wl=null})}catch{}setTimeout(()=>{this.wz=0},8000)}};
setInterval(()=>DRAN.schau(),700);document.addEventListener('visibilitychange',()=>{if(!document.hidden)DRAN.rx=performance.now()});
{const r0=NET.rein;NET.rein=function(m,v){DRAN.rx=performance.now();return r0.call(this,m,v)};const b0=NET.beginn;NET.beginn=function(...a){DRAN.rx=performance.now();return b0.apply(this,a)};
 // Alte Leitung desselben Spielers weicht der neuen, sonst zählt er doppelt
 const h0=NET.hallo;NET.hallo=function(m,v){const k=nSauber(m.k,12);if(k)for(const[i,q]of[...this.V])if(q!==v&&q.da&&q.k===k){this.V.delete(i);const t0=UI.toast;UI.toast=()=>{};try{this.fort(q.id)}finally{UI.toast=t0}this.an({a:'weg',id:q.id});try{q.c.weg=null;q.c.close()}catch{}}return h0.call(this,m,v)}}
// ---------- Seite neu geladen ----------
// Das Handy beendet die Seite im Hintergrund gern ganz. Beim nächsten Start geht der Server unter demselben Code wieder auf, und der Gast kehrt zurück.
const DRANM={K:LK+'srvan',H:1800000,
 les(){try{const m=JSON.parse(localStorage.getItem(this.K));return m&&Date.now()-m.t<this.H?m:null}catch{return null}},
 merk(){if(NET.n&&(this.z=(this.z||0)+1)%7===1)try{localStorage.setItem(this.K,JSON.stringify({r:NET.rolle,c:NET.code,g:NET.S0&&NET.S0.gid||S.gid,t:Date.now()}))}catch{}},
 weg(){this.z=0;try{localStorage.removeItem(this.K)}catch{}},
 async start(){const m=this.les();if(!m||NET.n)return;if(m.r==='gast')return DRAN.neu(m.c);if(m.g!==S.gid)return;
  UI.toast('Dein Server startet wieder …');for(let k=0;k<40&&!NET.n;k++){if(!this.les())return;try{if(!S.tp&&!S.gast&&!S.wo&&!S.in&&!dead){NET.name=nName()||'Überlebender';await NET.host(1)}}catch(e){}if(NET.n){UI.toast('Dein Server läuft wieder. Code '+NET.code);return}await DRAN.warte(3000)}}};
{let an=0;setInterval(()=>{DRANM.merk();if(!an&&S&&$('title').hidden&&$('vor').hidden&&!UI.p){an=1;DRANM.start()}},700);
 const e0=NET.ende;NET.ende=function(t){if(this.n&&!/Verbindung/.test(t||''))DRANM.weg();return e0.call(this,t)}}
