// Restlicht: Bedienung beim Bauen. Bauplan und Hammer öffnen je einen Ring, Möbel und Geräte kommen aus „Aufstellen“.
// Eigene Zeichen, eigene Farben; der Ring liegt über dem laufenden Spiel, es wird nicht angehalten.
'use strict';
// Zeichen im Ring, 48 mal 48, als Linien
const RGZ={
 m_fund:'<path d="M5 27 24 18l19 9-19 9z"/><path d="M5 27v6l19 9 19-9v-6M24 36v6"/>',
 m_wand:'<path d="M8 8h32v32H8z"/><path d="M8 40 40 8" opacity=".45"/>',
 m_tuer:'<path d="M8 8h32v32H31V17H17v23H8z"/>',
 m_gar:'<path d="M5 8h38v32h-5V17H10v23H5z"/><path d="M10 22h28M10 27h28M10 32h28" opacity=".55"/>',
 m_fens:'<path d="M8 8h32v32H8zM17 17h14v11H17zM24 17v11"/>',
 m_halb:'<path d="M8 25h32v15H8z"/><path d="M8 40 40 25" opacity=".45"/>',
 m_deck:'<path d="M5 19 24 10l19 9-19 9z"/><path d="M5 19v4l19 9 19-9v-4M12 27v12M36 27v12"/>',
 m_dach:'<path d="M5 27 24 11l19 16M10 24v15h28V24"/><path d="M15 29h18M12 34h24"/>',
 m_trep:'<path d="M7 40V32h9v-7h9v-7h9v-8h8v30z"/>',
 s1:'<path d="M9 9h9v30H9zM19.5 9h9v30h-9zM30 9h9v30h-9z"/><path d="M13 14h1M24 14h1M34 14h1M13 34h1M24 34h1M34 34h1"/>',
 s2:'<path d="M9 14h13v9H9zM24 14h15v9H24zM9 25h19v9H9zM30 25h9v9h-9z"/>',
 s3:'<path d="M9 11h30v26H9zM15 11v26M21 11v26M27 11v26M33 11v26"/>',
 s4:'<path d="M9 11h30v26H9zM9 24h30M24 11v26"/><path d="M13 15h1M34 15h1M13 33h1M34 33h1M19 15h1M28 15h1M19 33h1M28 33h1"/>',
 re:'<path d="m11 37 15-15M28 9l11 11-6 6L22 15zM9 35l4 4"/>',
 dr:'<path d="M37 17A15 15 0 1 0 39 27M38 8v10H28"/>',
 mit:'<path d="M12 26v14h24V26M24 31V8M15 17l9-9 9 9"/>',
 al:'<path d="M7 24 24 9l17 15M11 21v18h26V21"/><path d="M24 35V24M18 29l6-6 6 6"/>',
 ab:'<path d="m13 13 22 22M35 13 13 35"/>'};
const RING={an:0,L:[],z:null,
  // L: [{k,n,c Kosten,geht,akt,t Zusatz}]
  auf(L,titel,tun){if(!L.length)return;this.L=L;this.tun=tun;this.titel=titel;this.w=L.findIndex(q=>q.akt);this.an=1;this.t0=performance.now();IN.act=false;const e=$('ring');e.hidden=false;document.body.classList.add('ringan');this.mal();SND.fx('ui')},
  zu(){if(!this.an)return;this.an=0;$('ring').hidden=true;document.body.classList.remove('ringan')},
  mal(){const L=this.L,n=L.length,R=150,r=62,W=TAU/n,p=(a,q)=>[Math.sin(a)*q,-Math.cos(a)*q].map(v=>v.toFixed(1)).join(' '),lu=n>1?.022:0;let h='';
    L.forEach((q,i)=>{const a=(i-.5)*W+lu,b=(i+.5)*W-lu,m=i*W,g=W>Math.PI?1:0,[x,y]=[Math.sin(m)*112,-Math.cos(m)*112];
      h+=`<g data-r="${i}" class="${q.geht?'':'aus'}${i===this.w?' an':''}${q.k==='ab'?' rot':''}" role="button" aria-label="${q.n}"><path class="f" d="M${p(a,r)}L${p(a,R)}A${R} ${R} 0 ${g} 1 ${p(b,R)}L${p(b,r)}A${r} ${r} 0 ${g} 0 ${p(a,r)}Z"/><g class="z" transform="translate(${(x-18).toFixed(1)} ${(y-(q.kz?36:30)).toFixed(1)}) scale(.75)">${RGZ[q.k]||''}</g><text x="${x.toFixed(1)}" y="${(y+(q.kz?14:20)).toFixed(1)}">${q.n}</text>${q.kz?`<text class="k" x="${x.toFixed(1)}" y="${(y+30).toFixed(1)}">${q.kz}</text>`:''}</g>`});
    $('ring').innerHTML=`<svg viewBox="-154 -154 308 308">${h}<circle class="m" r="56"/></svg><div class="mi"></div><button class="rx" aria-label="Schließen">Zurück</button>`;this.mitte()},
  mitte(){const q=this.L[this.w],e=$('ring').querySelector('.mi');e.innerHTML=q?`<b>${q.n}</b>${q.c?`<span class="cost">${UI.cost(q.c)}</span>`:''}${q.t?`<small>${q.t}</small>`:''}`:`<b>${this.titel}</b>`},
  tipp(e){/* der Tipp, der den Ring öffnet, darf ihn nicht gleich wieder schließen */if(performance.now()-this.t0<260)return;const g=e.target.closest('[data-r]');if(!g){if(e.target.closest('.rx')||!e.target.closest('svg'))this.zu();return}const i=+g.dataset.r,q=this.L[i];this.w=i;if(!q.geht){SND.fx('no');say(q.why||'Das geht hier nicht');this.mal();return}this.zu();this.tun(q)}};
// ---------- Bauplan ----------
function planRing(){MOD.zt=0;RING.auf(Object.entries(MODK).map(([k,m])=>{const c=m.k[0],n=Math.floor(hab('holz')/c.holz);return{k,n:{m_fens:'Fenster',m_halb:'Halbe Wand',m_gar:'Garage'}[k]||m.n,c,geht:1,akt:build&&build.id===k,kz:n?c.holz+' Holz':'fehlt '+(c.holz-hab('holz'))+' Holz',t:MODT[k]}}),'Bauplan',q=>{MOD.dreh=0;UI.startBuild(q.k)})}
const MODT={m_fund:'Der Anfang. Weitere rasten an.',m_wand:'Auf die Kante schauen.',m_tuer:'Danach eine Tür einsetzen.',m_gar:'Breit genug fürs Auto.',m_fens:'Du siehst und schießt hinaus.',m_halb:'Deckung bis zur Hüfte.',m_deck:'Nach oben schauen.',m_dach:'Hält den Regen ab.',m_trep:'Führt eine Etage höher.'};
// ---------- Hammer ----------
function hamListe(){const t=MOD.hamBlick(),L=[];if(t){const e=MOD.teil(t),k=MOD.art(t),q=MOD.zustand(t);for(let s=1;s<5;s++){if(s<=e.s)continue;const c=MODK[k].k[s];L.push({k:'s'+s,n:MODS[s],c,geht:can(c),why:'Dafür fehlt '+fehltT(c),t:MODK[k].n,s,kz:Object.values(c).join('+')+' '+MODS[s].replace('HQ-Metall','HQ')})}{const h=MOD.hausZiel(t);if(h.L.length>1)L.push({k:'al',n:'Ganzes Haus',geht:h.L.some(q=>can(MODK[MOD.art(q)].k[h.s])),why:'Dafür fehlt '+fehltT(MODK[k].k[h.s]),kz:'zu '+MODS[h.s],t:h.L.length+' Teile'})}if(q<.97){const c=MOD.repK(t);L.push({k:'re',n:'Reparieren',c,geht:can(c),why:'Dafür fehlt '+fehltT(c),t:Math.round(q*100)+' % heil'})}if(t.a==='x')L.push({k:'dr',n:'Drehen',geht:1});L.push({k:'ab',n:'Abreißen',geht:1,t:MOD.frisch(t)?'Die Hälfte kommt zurück.':'Nach zehn Minuten kommt nichts mehr zurück.'});return{t,L,n:MODK[k].n+', '+MODS[e.s]}}
  const f=hamFeld(),z=hamZiel(),g=ghost(),tr=MOD.tuer;if(tr&&MOD.teil(tr)){/* Tür im Rahmen: auch der Rahmen lässt sich ausbauen */const e=MOD.teil(tr),w=e.s+1;if(w<5){const c=MODK.m_tuer.k[w];L.push({k:'s'+w,n:'Rahmen',c,geht:can(c),why:'Dafür fehlt '+fehltT(c),s:w,rah:tr,kz:'zu '+MODS[w]})}}if(f)for(let s=2;s<5;s++)if(s>f.s){const c=stufKost(f.z||Z,f.i,s,f.b);if(c)L.push({k:'s'+s,n:MODS[s],c,geht:can(c),why:'Dafür fehlt '+fehltT(c),alt:'u'+s,kz:Object.values(c).join('+')})}if(z){const q=Z.hp[z.i]==null?1:Z.hp[z.i]/z.o.hp;if(q<.97){const c=heilK(z.o,1-q);L.push({k:'re',n:'Reparieren',c,geht:can(c),why:'Dafür fehlt '+fehltT(c),alt:'re',t:Math.round(q*100)+' % heil'})}}
  if(z&&mitGeht(z.o)){const q=Z.hp[z.i]==null?1:Z.hp[z.i]/z.o.hp,voll=(Z.box[z.i]||[]).length;L.unshift({k:'mit',n:'Mitnehmen',geht:!voll&&q>=.97,why:voll?'Räum es erst aus':'Repariere es erst',alt:'mit',t:Z.lock&&Z.lock[z.i]?'Kommt in den Rucksack, nur das Schloss nicht.':'Kommt in den Rucksack. Stell es wieder auf, wo du willst.'})}
  if(g&&g.ok)L.push({k:'ab',n:z&&z.o.box?'Abbauen':'Abreißen',geht:1,alt:'ab',t:'Die Hälfte kommt zurück.'});return{L,n:z?z.o.n:g&&g.dk?g.n:g&&g.ok?'Boden':''}}
// Möbel, Geräte und Türen umstellen: unversehrt und leer kommt alles zurück, die Vorschau folgt sofort
const mitGeht=o=>!!(o&&o.st&&o.id!=='floor'&&(o.use==='door'||!o.wall&&!o.win)&&!MAUFW.has(o.id)&&O[OID[tuerZu(o)]]?.bd&&!/^(wall|fwand|halb|rahmen|decke|dachs|gittb|stair)/.test(o.id));
function mitnehmen(){const z=hamZiel();if(!z||!mitGeht(z.o))return;const id=tuerZu(z.o),b=O[OID[id]].bd,vor=Z.o[z.i];AUFST.mit=1;doBuild();const ding=!AUFST.mit;AUFST.mit=0;if(Z.o[z.i]===vor)return;if(!ding)for(const k in b){const n=b[k]-(Math.floor(b[k]/2)||1);if(n>0)add(k,n)}if(build){MOD.dreh=0;UI.startBuild(id);if(ding)AUFST.id=id}UI.dirty=1;SAVE.now(S)}
// Ein Tipp genügt: Beschädigtes wird repariert, sonst kommt die nächste Stufe. Alles andere liegt hinter „Mehr“
function hamWas(t){if(!t){const r=MOD.tuer;if(!r||!MOD.teil(r)||MOD.teil(r).s>3)return null;const s=MOD.teil(r).s+1;return{t:r,s,c:MODK.m_tuer.k[s],n:'Rahmen zu '+MODS[s]}}if(MOD.zustand(t)<.97)return{t,re:1,c:MOD.repK(t),n:'Reparieren'};const s=MOD.teil(t).s+1;return s>4?{t,voll:1,n:'Fertig'}:{t,s,c:MODK[MOD.art(t)].k[s],n:'Zu '+MODS[s]}}
function hamSagt(t){const w=hamWas(t),r=[],h=hamHalt(t);if(w.voll)r.push('Stärker geht es nicht');else if(can(w.c))r.push(w.n+': '+Object.entries(w.c).map(([k,n])=>n+' '+I[k].n).join(', '));else r.push(w.n+': dir fehlt '+fehltT(w.c));if(h<45)r.push('Wackelt: eine Wand darunter gibt Halt');return r}
let hamKn='';function hamKnopf(w){const t=w?w.n.replace('HQ-Metall','HQ'):'Mehr',k=t+(w&&w.c&&!can(w.c)?'-':'');if(k===hamKn)return;hamKn=k;const a=$('act');a.dataset.ham=t;a.classList.toggle('hamno',k.endsWith('-'))}
function hamTipp(){const t=MOD.hamBlick(),w=hamWas(t);if(!w||w.voll)return hamRing();if(w.re)MOD.repar(w.t);else if(!MOD.ausbau(w.t,w.s))return;EGO.hz=0;EGO.hd3=.3;EGO.hs3=0;UI.buildBar()}
function hamRing(){const h=hamListe();if(!h.L.length){SND.fx('no');return say('Schau auf ein Bauteil von dir')}const t=h.t;RING.auf(h.L,h.n,q=>{if(!build||build.id!=='x')return;if(q.alt==='mit')return mitnehmen();if(q.rah)return MOD.ausbau(q.rah,q.s);if(q.alt)return hamTun(q.alt);if(!MOD.teil(t))return;if(q.k==='al')return MOD.hausAus(t);if(q.s)MOD.ausbau(t,q.s);else if(q.k==='re')MOD.repar(t);else if(q.k==='dr')MOD.drehen(t);else MOD.abriss(t);EGO.hz=0;EGO.hd3=.3;EGO.hs3=0})}
// ---------- Aufstellen: alles, was kein Teil des Hauses ist ----------
const MAUFW=new Set(['wall1','wall2','wall3','wall4','fenster','stair','floor','decke','dachs','gittb','rahmen','halbw','halbs',...Object.keys(TRF),/* passt nicht in dieses Spiel */'kweg','zaunh','blumb','laternb','brunnenb','topf','troph','teppb','kerze','segel','netz','floss']),
 MAUFG=[['Grundlagen',['fire','bench','bed','bed2','chest','wschr','door','ofen']],['Türen',['door','btuer','stuer','gtor','luke','wleiter','gittw','glasw','gittf','fscha','flade']],['Werkstatt',['fire','bench','bench2','bench3','forsch','ofen','herd','tonne','destille','beet']],['Lager und Möbel',['chest','wschr','regal','bed','bed2','tisch','stuhl','sofa','teppr','kamin','radio','pritsche']],['Verteidigung',null],['Strom',null],['Sonstiges',null]];
const MAUFS={an:0,g:0,
  geht(k){return OID[k]!=null&&!MAUFW.has(k)&&kenntB(k)},
  gruppen(){const da=new Set(),R=[],dab=BUILDS.filter(k=>I['a_'+k]&&cnt('a_'+k));if(dab.length)R.push(['Dabei',dab]);for(const[n,L]of MAUFG){let l=L;if(!l)l=n==='Sonstiges'?BUILDS:(BGRUPPEN.find(g=>g[0]===n)||[0,[]])[1];l=[...new Set(l)].filter(k=>this.geht(k)&&(n!=='Sonstiges'||!da.has(k)));if(n==='Sonstiges')for(const k of['floss','kweg','zaunh'])if(zielK('build')===k&&OID[k]!=null)l.unshift(k);l.forEach(k=>da.add(k));if(l.length)R.push([n,l])}return R},
  auf(){RING.zu();this.an=1;$('auf').hidden=false;document.body.classList.add('ringan');IN.act=false;this.mal();SND.fx('ui')},
  zu(){if(!this.an)return;this.an=0;$('auf').hidden=true;document.body.classList.remove('ringan')},
  mal(){const G1=this.gruppen();this.g=Math.min(this.g,G1.length-1);const L=G1[this.g][1];$('auf').innerHTML=`<div class="kopf"><b>Aufstellen</b><button data-z aria-label="Schließen">Zurück</button></div><nav>${G1.map((g,i)=>`<button data-g="${i}" class="${i===this.g?'on':''}">${g[0]}</button>`).join('')}</nav><div class="kk">${L.map(k=>{const c=bKost(k),f=bauFrei(k),da=cnt('a_'+k);return`<button data-k="${k}" class="${da||f&&can(c)?'':'off'}${f||da?'':' zu'}${da?' da':''}">${pic('b_'+k,'l')}<b>${O[OID[k]].n}</b><span class="cost">${da?da+' im Rucksack':f?UI.cost(c):'Erst erforschen'}</span></button>`}).join('')}</div>`},
  tipp(e){const g=e.target.closest('[data-g]'),k=e.target.closest('[data-k]');if(e.target.closest('[data-z]')||e.target.id==='auf')return this.zu();if(g){this.g=+g.dataset.g;SND.fx('ui');return this.mal()}if(k){this.zu();SND.fx('ui');UI.startBuild(k.dataset.k)}}};
// ---------- Leiste unten ----------
{const r=document.createElement('div');r.id='ring';r.hidden=true;const a=document.createElement('div');a.id='auf';a.hidden=true;$('bb').after(r,a);
 const kn=(id,t,vor)=>{const b=document.createElement('button');b.id=id;b.textContent=t;$('bb').insertBefore(b,$(vor));return b},au=kn('bauf','Aufstellen','bdel'),dr=kn('bdrh','Drehen','bdel');
 au.addEventListener('click',()=>{SND.start();MAUFS.auf()});dr.addEventListener('click',()=>{MOD.dreh=MOD.dreh+1&3;MOD.zt=0;SND.fx('ui')});
 const sperr=e=>{e.stopPropagation()};for(const e of[r,a]){e.addEventListener('pointerdown',sperr);e.addEventListener('touchstart',sperr,{passive:true})}
 r.addEventListener('click',e=>{SND.start();RING.tipp(e)});a.addEventListener('click',e=>{SND.start();MAUFS.tipp(e)});
 $('blist').addEventListener('click',e=>{if(!EGO.on||S.in)return;e.stopImmediatePropagation();SND.start();if(build&&build.id==='x')hamRing();else planRing()},true);
 $('bdel').addEventListener('click',e=>{if(!EGO.on||S.in||!build)return;e.stopImmediatePropagation();SND.start();if(build.id==='x')UI.startBuild(MODK[UI.lastB]?UI.lastB:'m_fund');else{UI.startBuild('x')}},true);
 BFA.an=()=>false;
 const b0=UI.buildBar;UI.buildBar=function(...q){const v=b0.apply(this,q),m=MOD.an(),x=build.id==='x',neu=EGO.on&&!S.in;document.body.classList.toggle('mbau',neu);if(!neu)return v;
   $('blist').textContent=x?'Mehr':'Teile';$('bdel').textContent=x?'Bauplan':'Hammer';$('bdrh').hidden=!m||MODK[build.id].a!=='x';$('bhut').hidden=$('bform').hidden=true;$('bund').disabled=!(MOD.rueckGeht()||rGeht(RUECK[RUECK.length-1]));if(m){const d=MODK[build.id];$('bbt').innerHTML=`<b>${d.n}</b><span>${UI.cost(d.k[0])}</span>`}return v};
 const i0=UI.startBuild;UI.startBuild=function(id){if(MODK[id])UI.lastB=id;return i0.apply(this,arguments)};
 const n0=UI.endBuild;UI.endBuild=function(...q){RING.zu();MAUFS.zu();document.body.classList.remove('mbau');return n0.apply(this,q)};
 const o0=UI.open;UI.open=function(...q){RING.zu();MAUFS.zu();return o0.apply(this,q)};
 // Es gibt nur noch einen Weg zu bauen: Der Reiter „Bauen“ gibt den Bauplan in die Hand, und die alten schmalen Einzelteile werden zu großen
 const GROSS={wall1:'m_wand',wall2:'m_wand',wall3:'m_wand',wall4:'m_wand',fenster:'m_fens',rahmen:'m_tuer',halbw:'m_halb',halbs:'m_halb',stair:'m_trep',floor:'m_fund',decke:'m_deck',dachs:'m_dach'};
 const t0=UI.act;UI.act=function(a,...q){if(EGO.on&&!S.in&&!S.wo&&!dead&&!faehrt()&&!reitet()&&typeof a==='string'){if(a==='tab:build'){this.close();planAuf();return}if(a.startsWith('build:')&&GROSS[a.slice(6)]){this.startBuild(GROSS[a.slice(6)]);return}}return t0.call(this,a,...q)};
 const w0=BFA.warum;BFA.warum=function(){if(MOD.an()){const g=REN.g,t=g&&!g.ok?g.why:'';if(t!==this.grund){this.grund=t;$('bwa').textContent=t}return}return w0.apply(this,arguments)};
 // Was der Hammer sieht, steht neben dem Fadenkreuz
 let ht=0,hv='';const e0=EGO.oben;EGO.oben=function(dt){e0.call(this,dt);if(!build||build.id!=='x'||UI.p||S.in||dead||RING.an)return;const X=this.x2;if((ht-=dt)<=0){ht=.12;const t=MOD.hamBlick();hv=t?[MODK[MOD.art(t)].n+' aus '+(MODS[MOD.teil(t).s]==='Zweige'?'Zweigen':MODS[MOD.teil(t).s]),...hamSagt(t)]:'';hamKnopf(hamWas(t))}if(!hv)return;const x=innerWidth/2,y=innerHeight/2+44;X.textAlign='center';X.lineWidth=4;X.strokeStyle='#15141acc';hv.forEach((t,i)=>{X.font=i?'500 15px "Barlow Semi Condensed",sans-serif':'19px "Kopf",sans-serif';X.strokeText(t,x,y+i*19);X.fillStyle=i?'#d9d2c2':'#fff6e4';X.fillText(t,x,y+i*19)})};
 // Setzen-Knopf
 const s0=EGO.setz;EGO.setz=()=>{if(!build||RING.an||MAUFS.an)return;if(MOD.an()){const n=MOD.setz();EGO.neu=1;EGO.zv=null;if(n){EGO.hz=0;EGO.hd3=.3;EGO.hs3=0;shake=Math.max(shake,1.2);UI.buildBar()}return}if(build.id==='x'&&!S.in){IN.act=false;return hamTipp()}return s0()}}
const hamHalt=t=>{const h=MOD.halt()[t.f],m=t.a==='x'?h.b:h[t.a];return Math.round(clamp(m.get(t.i)||0,0,1)*100)};
// Was der Bauplan zuerst in die Hand gibt
planTeil=function(){const a=typeof HI!=='undefined'&&HI&&HI.ok&&HI.t==='build'&&(HI.b||HI.id||HI.k),z=S.over;let nah=0,rah=0;for(const k in z.mb||{}){if(z.mb[k].n)continue;const[x,y]=MOD.xy(z,+k);if(hyp(x*T-P.x,y*T-P.y)<200)nah++}for(const k in z.mw||{})if(z.mw[k].k==='t'&&!z.mw[k].n&&O[z.o[k]]?.id==='rahmen'&&hyp((k%z.w)*T-P.x,(k/z.w|0)*T-P.y)<160)rah=1;
  if(a==='door'&&rah)return'door';if(a&&a!=='x'&&OID[a]!=null&&!MAUFW.has(a)&&a!=='door')return a;if(!nah)return'm_fund';return MODK[PLANT]?PLANT:'m_wand'};

// ---------- Der erste Unterschlupf, Schritt für Schritt ----------
const HAUS={
 stand(){const z=S.over,r={f:0,w:0,g:0,t:0,d:0,ra:0},n=i=>hyp((i%z.w+.5)*T-P.x,((i/z.w|0)+.5)*T-P.y)<420;for(const k in z.mb||{})if(!z.mb[k].n&&n(+k))r.f++;for(const k in z.mw||{})if(!z.mw[k].n&&n(+k)){const w=z.mw[k];if(w.k==='h')continue;r.w++;if(!w.s)r.g++;if(w.k==='t'){r.ra++;if(O[z.o[k]]?.id!=='rahmen')r.t++}}for(const k in z.mr||{})if(!z.mr[k].n&&n(+k))r.d++;for(const k in S.ups&&S.ups[0]&&S.ups[0].mb||{})if(n(+k))r.d++;return r},
 teil(){const r=this.stand();return!r.f?'m_fund':r.w<3?'m_wand':!r.ra?'m_tuer':!r.t?'door':!r.d?'m_dach':'m_wand'},
 text(){const r=this.stand(),h=cnt('holz'),b=n=>h<n?' Holz '+h+'/'+n+'.':'';
  if(!r.f)return h<30?'Schritt 1 von 5: Sammle Holz '+h+'/30. Gefällte Bäume geben am meisten':'Schritt 1 von 5: Tippe auf „Bauen“ und setz ein Fundament';
  if(r.w<3||!r.ra)return'Schritt 2 von 5: Setz rundum Wände und einen Türrahmen. Noch '+Math.max(4-r.w,r.ra?0:1)+'.'+b(6);
  if(!r.t)return'Schritt 3 von 5: Hol dir unter „Aufstellen“ die Holztür und schau auf den Rahmen.'+b(8);
  if(!r.d)return'Schritt 4 von 5: Wähle „Dach“ und schau im Raum nach oben.'+b(5);
  if(r.g)return'Schritt 5 von 5: Nimm den Hammer, schau auf ein Teil und tippe auf „Zu Holz“. Unter „Mehr“ geht das ganze Haus.'+b(16);return''}};
{const h0=SRT.huette;SRT.huette=function(){const B0=k=>S.st.built[k]||0;if(!NBH.mein('mb').length&&['wall1','wall2','wall3','wall4'].reduce((a,k)=>a+B0(k),0)>0)return h0.call(this);return HAUS.text()}}
// Das erste Haus aus großen Teilen hat vier Wände: So steht es auch in der Zielzeile
{const v0=anZiel;anZiel=function(q){const r=v0(q);if(!r||!r[0].startsWith('Verstärke 6 W')||r[1]()[1]!==4)return r;const n=r.slice();n[0]='Verstärke 4 Wände zu Stein';return n}}
