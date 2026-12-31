// Restlicht: Ein Server für alle, Teams entstehen im Spiel. Wer im Team ist, sieht die anderen immer auf der Karte, teilt Türen und Baugebiet
// und kann sie trotzdem verletzen. Der Gastgeber führt die Liste: S.tms={Kennung:Teamnummer}, sie bleibt mit der Welt gespeichert.
// Nachrichten: te Einladung, tj angenommen, tl verlassen, tm neue Liste vom Gastgeber
'use strict';
const TEAM={l:new Map(),k:{},ein:new Set(),fr:null,
  kenn(id){if(id===1)return'h';const v=[...NET.V.values()].find(v=>v.id===id);return v&&v.k||''},
  ich(){return this.l.get(NET.id)||0},
  im(id){const t=this.ich();return !!t&&id!==NET.id&&this.l.get(id)===t},
  gehoert(k){if(k===NET.wer())return true;const t=this.k[NET.wer()];return !!t&&this.k[k]===t},
  // ---------- Beim Gastgeber ----------
  lade(von,an){if(von===an||!this.kenn(an)||!this.kenn(von))return;const t=S.tms||{},a=t[this.kenn(von)];if(a&&t[this.kenn(an)]===a)return;this.ein.add(von+'>'+an);if(an===1)this.frage(von);else NET.zu(an,{a:'te',w:von})},
  bei(wer,von){if(!this.ein.delete(von+'>'+wer))return;const t=S.tms=S.tms||{},a=this.kenn(von),b=this.kenn(wer);if(!a||!b)return;if(!t[a])t[a]=1+Math.max(0,...Object.values(t));const alt=t[b];t[b]=t[a];this.rest(alt);this.sende()},
  raus(id){const t=S.tms||{},k=this.kenn(id),a=t[k];if(!a)return;delete t[k];this.rest(a);this.sende()},
  // Einer allein ist kein Team
  rest(a){const t=S.tms||{},l=Object.keys(t).filter(k=>t[k]===a);if(a&&l.length<2)for(const k of l)delete t[k]},
  sende(){const t=S.tms||{},l=NET.liste().map(([id])=>[id,t[this.kenn(id)]||0]),m={a:'tm',l,k:t};NET.an(m);this.setz(m);SAVE.now(S)},
  // ---------- Bei allen ----------
  setz(m){const vor=new Set([...NET.sp.keys()].filter(id=>this.im(id))),t0=this.ich();this.l=new Map((Array.isArray(m.l)?m.l:[]).map(q=>[q[0]|0,q[1]|0]));this.k={...m.k};for(const[id,s]of NET.sp){const j=this.im(id);if(j&&!vor.has(id)){UI.toast(s.name+' ist in deinem Team');SND.fx('quest')}else if(!j&&vor.has(id)&&this.ich())UI.toast(s.name+' hat das Team verlassen')}if(t0&&!this.ich())UI.toast('Du bist in keinem Team mehr');this.liste()},
  einladen(id){const s=NET.sp.get(id);if(!s||this.im(id))return;/* Er hat mich schon eingeladen: annehmen */if(this.fr&&this.fr.von===id)return this.antwort(1);if(NET.rolle==='host')this.lade(1,id);else NET.an({a:'te',an:id});UI.toast('Einladung an '+s.name+' geschickt');SND.fx('beep')},
  verlassen(){if(NET.rolle==='host')this.raus(1);else NET.an({a:'tl'})},
  frage(von){const s=NET.sp.get(von);if(!s)return;this.fr={von,t:performance.now()+30000};$('teit').textContent=s.name+' lädt dich ins Team ein';$('tei').hidden=false;SND.fx('quest')},
  antwort(ja){const f=this.fr;this.fr=null;$('tei').hidden=true;if(!f||!ja||!NET.n)return;if(NET.rolle==='host')this.bei(1,f.von);else NET.an({a:'tj',von:f.von})},
  leer(){this.l=new Map();this.k={};this.ein.clear();this.fr=null;$('tei').hidden=true},
  // Wen man gerade anschaut
  blick(){if(!NET.n||S.in||S.wo||dead||build||!EGO.on||fliegt())return null;let b=null,bd=62;for(const e of E){if(!e.sp||!e.gh||e.weg||e.hp<=0||e.bod>0||this.im(e.id)||(e.z||0)!==S.fz)continue;const d=hyp(e.x-P.x,e.y-P.y);if(d<bd&&EGO.winkel(e.x,e.y)<.3){bd=d;b=e}}return b},
  // Spielerliste im Server-Fenster
  zeilen(){return [...NET.sp.values()].map(s=>`<div class="tz"><b>${ESC(s.name)}</b>${this.im(s.id)?'<span>Im Team</span>':`<button data-te="${+s.id}">Ins Team einladen</button>`}</div>`).join('')||'<p>Noch ist niemand da.</p>'},
  liste(){const q=$('tliste');if(!q||!NET.n)return;q.innerHTML=this.zeilen()+(this.ich()?'<button id="tweg">Team verlassen</button>':'');q.querySelectorAll('[data-te]').forEach(b=>b.onclick=()=>{this.einladen(+b.dataset.te);b.textContent='Eingeladen';b.disabled=true});const w=$('tweg');if(w)w.onclick=()=>this.verlassen()}};
{const d=document.createElement('div');d.id='tei';d.hidden=true;d.setAttribute('role','status');d.innerHTML='<b id="teit"></b><button id="teij" class="go">Annehmen</button><button id="tein">Ablehnen</button>';$('hud').append(d);$('teij').onclick=()=>TEAM.antwort(1);$('tein').onclick=()=>TEAM.antwort(0);
 setInterval(()=>{if(TEAM.fr&&(performance.now()>TEAM.fr.t||!NET.n||!NET.sp.has(TEAM.fr.von)))TEAM.antwort(0)},1000);
 const r0=NET.rein;NET.rein=function(m,v){if(!m||!/^t[emjl]$/.test(m.a))return r0.call(this,m,v);if(this.rolle==='host'){if(!v.da)return;if(m.a==='te')TEAM.lade(v.id,m.an|0);else if(m.a==='tj')TEAM.bei(v.id,m.von|0);else if(m.a==='tl')TEAM.raus(v.id);return}if(m.a==='te')TEAM.frage(m.w|0);else if(m.a==='tm')TEAM.setz(m)};
 const h0=NET.hallo;NET.hallo=function(m,v){const k=nSauber(m.k,12);v.k=k&&k!=='h'?k:'';const r=h0.call(this,m,v);if(v.da){if(!v.k)v.k='g'+v.id;TEAM.sende()}return r};
 const b0=NET.beginn;NET.beginn=function(...a){TEAM.leer();return b0.apply(this,a)};const e0=NET.ende;NET.ende=function(...a){const r=e0.apply(this,a);TEAM.leer();return r};
 const f0=NET.fort;NET.fort=function(id){f0.call(this,id);for(const x of[...TEAM.ein])if(x.split('>').includes(String(id)))TEAM.ein.delete(x);TEAM.l.delete(id);TEAM.liste()};const d0=NET.dazu;NET.dazu=function(...a){d0.apply(this,a);TEAM.liste()};
 const c0=context;context=function(){const c=c0();if(c||P.bod)return c;const e=TEAM.blick();return e?{t:'Einladen',te:e}:c};
 const i0=interact;interact=function(...a){const c=NET.n&&!P.bod?context():null;if(c&&c.te)return TEAM.einladen(c.te.id);return i0.apply(this,a)}}
 
// ---------- Auf der Karte ----------
{const ort=e=>`left:${(e.x/T/S.over.w*100).toFixed(3)}%;top:${(e.y/T/S.over.h*100).toFixed(3)}%`,da=s=>TEAM.im(s.id)&&!s.oo&&s.e.tx!==-999&&s.e.hp>0;
 const k0=karteFenster;karteFenster=function(){let h=k0();if(!NET.n||!wpDa())return h;const l=[...NET.sp.values()].filter(da).map(s=>`<b class="tm${s.e.bod>0?' bo':''}" data-tm="${s.id}" style="${ort(s.e)}"><i></i>${ESC(s.name)}</b>`).join('');return h.replace('<i class="me"',l+'<i class="me"')};
 // Die Punkte laufen mit, solange die Karte offen ist
 setInterval(()=>{if(!NET.n||UI.p!=='map'||!S)return;for(const b of document.querySelectorAll('[data-tm]')){const s=NET.sp.get(+b.dataset.tm);if(!s||!da(s)){b.hidden=true;continue}b.hidden=false;b.style.left=(s.e.x/T/S.over.w*100).toFixed(3)+'%';b.style.top=(s.e.y/T/S.over.h*100).toFixed(3)+'%';b.classList.toggle('bo',s.e.bod>0)}},300)}
