// Restlicht: Chat auf dem Server. Schnelle Sprüche oder eigener Text, an alle oder nur ans Team. Das Spiel läuft dabei weiter.
// Nachricht: ct {x Text, t nur Team}. Der Gastgeber reicht weiter und bremst, wer zu schnell schreibt.
'use strict';
const CHAT={z:[],team:0,spr:['Komm zu mir','Achtung, da ist wer!','Ich brauche Hilfe','Frieden?','Danke!','Ich habe Beute','Lass uns bauen','Rückzug!'],
 sauber:t=>nSauber(String(t||'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' '),120).replace(/\s+/g,' ').trim().slice(0,90),
 zeile(n,t,te,ich){this.z.push({n,t,te:te?1:0,ich:ich?1:0,z:performance.now()});if(this.z.length>30)this.z.shift();this.mal()},
 mal(){const q=$('chl');if(!q)return;const auf=!$('chf').hidden,j=performance.now(),l=this.z.filter(z=>auf||j-z.z<9000).slice(auf?-5:-3);q.replaceChildren(...l.map(z=>{const d=document.createElement('div'),b=document.createElement('b');b.textContent=(z.te?'[Team] ':'')+z.n+': ';if(z.te)b.className='te';d.append(b,z.t);return d}))},
 sende(t){t=this.sauber(t);if(!t||!NET.n)return false;const j=performance.now();this.v=(this.v||[]).filter(z=>j-z<6000);if(this.v.length>=5){UI.toast('Kurz warten');return false}this.v.push(j);const te=this.team&&TEAM.ich()?1:0,m={a:'ct',x:t,t:te};
  if(NET.rolle==='host')this.weiter({...m,w:1},1);else NET.an(m);this.zeile(NET.name||'Ich',t,te,1);return true},
 // Beim Gastgeber: ans Team nur an die, die wirklich drin sind
 weiter(m,von){const t=TEAM.l.get(von)||0;for(const v of NET.V.values())if(v.da&&v.id!==von&&(!m.t||t&&TEAM.l.get(v.id)===t))NET.an(m,v.c)},
 kommt(m){const s=NET.sp.get(m.w|0||1),x=this.sauber(m.x);if(!s||!x)return;this.zeile(s.name,x,m.t);s.ruf=performance.now()+5000;s.wort=x.length>28?x.slice(0,27)+'…':x;SND.fx('ui')},
 auf(v){const f=$('chf');if(!v===f.hidden)return;f.hidden=!v;document.body.classList.toggle('chat',!!v);if(v){IN.act=false;this.knopf();clearInterval(this.u);this.u=0}else{$('cht').blur();scrollTo(0,0)}this.mal()},
 knopf(){const t=!!TEAM.ich();if(!t)this.team=0;$('chw').hidden=!t;$('chw').textContent=this.team?'Nur Team':'An alle';$('chw').classList.toggle('te',!!this.team)}};
{const h=$('hud'),b=document.createElement('button'),l=document.createElement('div'),f=document.createElement('form');b.id='chb';b.type='button';b.setAttribute('aria-label','Chat');b.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>';l.id='chl';l.setAttribute('role','log');f.id='chf';f.hidden=true;f.noValidate=true;
 f.innerHTML='<div class="chr"><button type="button" id="chw">An alle</button><input id="cht" maxlength="90" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="Nachricht schreiben" aria-label="Nachricht"><button class="go" id="chs">Senden</button><button type="button" id="chx" aria-label="Schließen">✕</button></div><div class="chs"></div>';h.append(b,l,f);
 for(const t of CHAT.spr){const k=document.createElement('button');k.type='button';k.textContent=t;k.onclick=()=>{if(CHAT.sende(t))CHAT.auf(0)};f.querySelector(".chs").append(k)}
 for(const q of[b,f])for(const e of['pointerdown','touchstart'])q.addEventListener(e,x=>x.stopPropagation());
 b.onclick=()=>{SND.start();CHAT.auf($('chf').hidden)};$('chx').onclick=()=>CHAT.auf(0);$('chw').onclick=()=>{CHAT.team=CHAT.team?0:1;CHAT.knopf()};
 f.onsubmit=e=>{e.preventDefault();const q=$('cht');if(CHAT.sende(q.value)){q.value='';CHAT.auf(0)}};
 for(const e of['keydown','keyup'])$('cht').addEventListener(e,x=>{x.stopPropagation();if(e==='keydown'&&x.key==='Escape')CHAT.auf(0)});
 setInterval(()=>{if(CHAT.z.length&&$('chf').hidden)CHAT.mal()},1000);
 const r0=NET.rein;NET.rein=function(m,v){if(!m||m.a!=='ct')return r0.call(this,m,v);if(this.rolle==='host'){if(!v.da)return;const j=performance.now();v.ct=(v.ct||[]).filter(z=>j-z<6000);if(v.ct.length>=6)return;v.ct.push(j);const q={a:'ct',x:CHAT.sauber(m.x),t:m.t?1:0,w:v.id};if(!q.x)return;CHAT.weiter(q,v.id);if(q.t&&!(TEAM.ich()&&TEAM.l.get(v.id)===TEAM.ich()))return;return CHAT.kommt(q)}CHAT.kommt(m)};
 const b0=NET.beginn;NET.beginn=function(...a){CHAT.z=[];CHAT.team=0;CHAT.auf(0);return b0.apply(this,a)};const e0=NET.ende;NET.ende=function(...a){const r=e0.apply(this,a);CHAT.z=[];CHAT.auf(0);CHAT.mal();return r};
 const o0=UI.open;UI.open=function(...a){CHAT.auf(0);return o0.apply(this,a)}}
