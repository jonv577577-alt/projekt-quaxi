// Restlicht: Erfolge (S.erf: abgeholte Stufen), Sammelbuch (S.fund) und Jackenfarben (S.farb)
'use strict';
const ZA=k=>S.st[k]||0,TK=k=>(S.tk||{})[k]||0;
const ERF=[
 ['kill','machete','Aufräumer','Infizierte und andere Gegner besiegt',()=>ZA('kill'),[25,100,400]],
 ['nacht','stirn','Durchgehalten','Nächte überlebt',()=>ZA('dawn'),[3,10,30]],
 ['kiste','schrott','Plünderer','Kisten durchsucht',()=>ZA('box'),[10,60,200]],
 ['holz','holz','Holzfäller','Holz geschlagen',()=>ZA('wood'),[100,800,3000]],
 ['bau','stein','Baumeister','Wände gebaut',()=>['wall1','wall2','wall3','wall4'].reduce((a,k)=>a+((S.st.built||{})[k]||0),0),[10,40,120]],
 ['blut','medkit','Blutmond','Blutmonde überstanden',()=>ZA('moon'),[1,3,8]],
 ['kol','fleisch','Riesentöter','Kolosse besiegt',()=>ZA('kol'),[1,3,8]],
 ['panz','werfer','Panzerknacker','Spähpanzer zerstört',()=>ZA('panz'),[1,3,8]],
 ['phub','fern8','Luftabwehr','Patrouillenhubschrauber abgeschossen',()=>ZA('phub'),[1,3,8]],
 ['raub','pistole','Festung','Überfälle abgewehrt',()=>ZA('raz'),[1,4,10]],
 ['bunk','karte','Tief unten','Bunkerstufen geschafft',()=>S.mast||0,[1,3,6]],
 ['brut','stachel','Kammerjäger','Brutmütter besiegt',()=>ZA('brut'),[1,3,8]],
 ['fisch','fisch','Angler','Fische geangelt',()=>ZA('fisch'),[5,25,80]],
 ['fart','gangel','Angelbuch','Fischarten gefangen',()=>ZA('fart'),[4,10,16]],
 ['ernte','mais','Bauernhof','Felder geerntet',()=>ZA('ernte'),[5,25,80]],
 ['koch','kuchen','Meisterkoch','Gerichte entdeckt',()=>ZA('koch'),[2,6,12]],
 ['ritt','sattel','Reiter','km geritten',()=>Math.floor(ZA('ritt')/1000),[2,10,40]],
 ['tagp','tkrone','Prüfling','Tagesprüfungen bestanden',()=>ZA('tagp'),[1,7,30]],
 ['tief','r_licht','Tiefenforscher','tiefste Ebene im Schlund',()=>ZA('tief'),[3,10,20]],
 ['job','teile','Geschäftspartner','Aufträge erledigt',()=>ZA('job'),[2,10,30]],
 ['rett','verband','Schutzengel','Überlebende gerettet',()=>ZA('rett'),[1,2,4]],
 ['heli','karab','Bergung','Abwürfe und Absturzstellen geplündert',()=>ZA('air')+ZA('heli'),[2,8,25]],
 ['orte','skarte','Entdecker','kleine Orte entdeckt',()=>ZA('orte'),[4,10,16]],
 ['wunder','leg','Augenzeuge','Meteorite, Horden und weiße Hirsche',()=>ZA('meteor')+ZA('horde')+ZA('whirsch'),[1,4,10]],
 ['licht','glutherz','Letztes Licht','Tage überlebt mit nur einem Leben',()=>ZA('licht'),[5,10,20]],
 ['vered','leg','Meisterschmied','Mal Ausrüstung veredelt',()=>ZA('ver'),[1,10,30]],
 ['gefa','kern','Legende','Bedrohungsstufen bezwungen',()=>S.gf?S.gf.m-1:0,[1,5,10]],
 ['buch','stoff','Sammler','verschiedene Dinge gefunden',()=>fundN(),[30,60,90]]];
const EST=['Bronze','Silber','Gold'],ELO=[15,40,90],EFA=['#c98a52','#c9d2da','#ffcf5a'];
const erfStufe=e=>{const n=e[4]();return e[5].filter(z=>n>=z).length};
const erfOffen=()=>ERF.reduce((a,e)=>a+Math.max(0,erfStufe(e)-((S.erf||{})[e[0]]||0)),0);
const erfSum=()=>ERF.reduce((a,e)=>a+((S.erf||{})[e[0]]||0),0);
// Farben für Jacke und Schal, freigeschaltet durch abgeholte Erfolge
const FARB=[['Rot',0,null],['Waldgrün',3,['#4f7f46','#375c31','#74a867','#e8dcc0']],['Meerblau',7,['#3a6ea8','#28507d','#5f95d0','#f2f2ee']],['Sonnengelb',12,['#d9a22e','#a4761c','#f5c95a','#4a3a5a']],['Violett',18,['#7d4fa0','#59367a','#a578c8','#8fe0c8']],['Nachtschwarz',26,['#33333d','#212128','#50505e','#e0483a']],['Schneeweiß',34,['#dfe3e6','#aab2ba','#ffffff','#3a6ea8']],['Gold',44,['#f0b93a','#b07d18','#ffe58a','#fff6d8']],
 ['Glutrot',99,['#8a2018','#4e100e','#ff6a2e','#ffcf5a'],3],['Polarlicht',99,['#1f8f80','#1a4f6e','#7af0c0','#c58cff'],6],['Sternennacht',99,['#1c2350','#10142f','#5f78d8','#fff0b0'],10]];
const farbDa=f=>f[3]?!!S.gf&&S.gf.m>f[3]:erfSum()>=f[1];
function farbPal(p,base){const f=FARB[S&&S.farb||0];if(!f||!f[2])return p;const[c,c2,c3,s]=f[2];Object.assign(p,{scarf:s});if(base==='p0')Object.assign(p,{coat:c,coat2:c2,coat3:c3});return p}
// Sammelbuch
const BUCH=()=>Object.keys(I).filter(k=>I[k].n&&ICU[k]);
function fundTakt(){const f=S.fund=S.fund||{};const nim=e=>{if(e&&I[e.i]&&!f[e.i]){f[e.i]=1;UI.dirty=1}};P.inv.forEach(nim);if(P.arm)f[P.arm]=1;for(const k in P.kl||{})if(P.kl[k])f[P.kl[k]]=1}
const fundN=()=>Object.keys(S.fund||{}).filter(k=>I[k]&&ICU[k]).length;
let erT=0,erN=-1,erG=null;
function erfolgTakt(dt){if(S.tp)return;if((erT-=dt)>0)return;erT=1;fundTakt();const n=erfOffen();if(erG!==S.gid){erG=S.gid;erN=n;if(n)UI.toast(n+(n>1?' Erfolge warten':' Erfolg wartet')+' im Menü')}else if(n>erN){const e=ERF.find(e=>erfStufe(e)>((S.erf||{})[e[0]]||0)&&!(S.erfM||{})[e[0]+erfStufe(e)]);UI.done('Erfolg: '+(e?e[2]:'neu'));SND.fx('quest')}for(const e of ERF){const s=erfStufe(e);if(s)(S.erfM=S.erfM||{})[e[0]+s]=1}erN=n;$('bmen').classList.toggle('neu',n>0||!!S.nzN)}
function erfolgTot(e){if(!e.m.prey){const t=S.tk=S.tk||{};t[e.k]=(t[e.k]||0)+1}}
let erfT=0;const GB={};
function gegBild(k){if(!GB[k]){const c=CH[k]&&CH[k][0]&&CH[k][0][0];GB[k]=c&&c.toDataURL?c.toDataURL():''}return GB[k]}
function erfolgHTML(){const tab=(k,n)=>`<button data-a="ert:${k}" class="${erfT===k?'on':''}">${n}</button>`;let h=UI.head('Erfolge')+`<div class="tabs hdt vier">${tab(0,'Medaillen')}${tab(1,'Dinge')}${tab(2,'Gegner')}${tab(4,'Fische')}${tab(3,'Farben')}</div>`;
  if(erfT===0)h+=`<p class="dim">${erfSum()} von ${ERF.length*3} abgeholt. Bronze gibt 15 Schrott, Silber 40, Gold 90 und einen Fähigkeitspunkt.</p><div class="list">`+ERF.map((e,n)=>({e,n,o:erfStufe(e)>((S.erf||{})[e[0]]||0)})).sort((a,b)=>b.o-a.o).map(({e,n,o})=>{const g=(S.erf||{})[e[0]]||0,w=e[4](),z=e[5][Math.min(g,2)],v=g>2;return`<button class="rec erf${o?' an':''}" data-a="erh:${n}" ${o?'':'disabled'}>${pic(ICU[e[1]]?e[1]:'schrott','l')}<span><b>${e[2]}</b><small>${v?w+' '+e[3]:Math.min(w,z)+' von '+z+' '+e[3]}</small><i class="lst"><u style="width:${v?100:Math.min(100,w/z*100)}%;background:${EFA[Math.min(g,2)]}"></u></i></span><span class="med">${[0,1,2].map(k=>`<i style="background:${k<g?EFA[k]:'#1a171d'}"></i>`).join('')}${o?'<em>Abholen</em>':''}</span></button>`}).join('')+'</div>';
  if(erfT===1){const b=BUCH(),f=S.fund||{};h+=`<p class="dim">${fundN()} von ${b.length} Dingen gefunden.</p><div class="grid buch">`+b.map(k=>`<button class="slot${f[k]?'':' zu'}" ${f[k]?`data-a="erb:${k}" style="--r:${RAR[I[k].r||0]}"`:'disabled'} aria-label="${f[k]?I[k].n:'Noch nicht gefunden'}">${pic(k)}</button>`).join('')+'</div>'}
  if(erfT===2){const l=Object.entries(S.tk||{}).filter(([k])=>MOB[k]).sort((a,b)=>b[1]-a[1]);h+=l.length?'<div class="list">'+l.map(([k,n])=>`<div class="rec geg"><i class="mb" style="background-image:url(${gegBild(k)})"></i><span><b>${MOB[k].n}</b><small>${MOB[k].hp} Leben</small></span><span class="cost"><em>${n} besiegt</em></span></div>`).join('')+'</div>':'<p>Noch keine Gegner besiegt. Gezählt wird ab jetzt.</p>'}
  if(erfT===3){const n=erfSum();h+=`<p class="dim">Hol Erfolge ab, um neue Farben für Jacke und Schal zu bekommen. Trägst du eine Rüstung, siehst du nur den Schal.</p><div class="list">`+FARB.map((fa,k)=>{const[t,z,c]=fa,nd=!farbDa(fa);return`<button class="rec${(S.farb||0)===k?' an':nd?' off':''}" data-a="erf:${k}" ${nd?'disabled':''}><i class="fb" style="background:${c?c[0]:'#c8452f'};border-color:${c?c[3]:'#f0c25a'}"></i><span><b>${t}</b><small>${nd?fa[3]?`Bezwinge Bedrohung ${fa[3]}`:`Noch ${z-n} Erfolge abholen`:(S.farb||0)===k?'Trägst du gerade':'Tippe zum Anziehen'}</small></span></button>`}).join('')+'</div>'}
  if(erfT===4)h+=angelbuchHTML();
  return h}
function erfolgTun(k,v){if(k==='ert')erfT=+v;
  if(k==='erb')return UI.toast(I[v].n+': '+I[v].d);
  if(k==='erh'){const e=ERF[+v],g=(S.erf||{})[e[0]]||0;if(!e||erfStufe(e)<=g)return;(S.erf=S.erf||{})[e[0]]=g+1;add('schrott',ELO[g]);if(g===2)S.pkt=(S.pkt||0)+1;const f=FARB.find(f=>f[1]===erfSum());UI.toast(f?'Neue Farbe: '+f[0]:`${EST[g]}: ${ELO[g]} Schrott`+(g===2?' und 1 Fähigkeitspunkt':''));erN=erfOffen();SND.fx('quest')}
  if(k==='erf'){const f=FARB[+v];if(!f||!farbDa(f))return;S.farb=+v;SND.fx('craft')}
  UI.dirty=1;SAVE.now(S)}
