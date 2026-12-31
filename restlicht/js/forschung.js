// Restlicht: Forschungstisch. Was man findet, legt man hinein und lernt für Schrott, wie man es selbst baut.
// Das Stück ist danach weg. Dafür braucht man weder die passende Werkbank noch den Vorgänger im Techtree. S.fo={k Gegenstand, t Restzeit, d Dauer}
'use strict';
ob('forsch',{n:'Forschungstisch',so:1,inn:1,hp:200,bd:{metall:20,schrott:40},st:1,use:'forsch',d:'Leg ein gefundenes Stück hinein und lerne für Schrott, wie man es baut. Das Stück ist danach weg.'});
BUILDS.splice(BUILDS.indexOf('bench3')+1,0,'forsch');{const g=BGRUPPEN.find(g=>g[1].includes('bench3'))[1];g.splice(g.indexOf('bench3')+1,0,'forsch')}
const FOT={
 rez:k=>REC.find(r=>r.o===k&&r.bp>0),
 preis(k){const n=TECHK.get(k),r=this.rez(k);return n?techPreis(n,1):Math.ceil(r.bp/2)},
 geht(k){const r=this.rez(k);return !!(r&&I[k]&&!gelernt(r)&&!['kugel','sprmun'].includes(k))},
 liste(){const s=new Set();P.inv.forEach(e=>{if(e&&this.geht(e.i))s.add(e.i)});return[...s]},
 los(k){if(S.fo||!this.geht(k)||!cnt(k))return SND.fx('no');const p=this.preis(k);if(hab('schrott')<p){SND.fx('no');return UI.toast('Dir fehlt Schrott')}take(k,1);zahle('schrott',p);const d=6+Math.min(14,p*.1);S.fo={k,t:d,d};SND.fx('metal');UI.dirty=1;SAVE.now(S)},
 takt(dt){const f=S.fo;if(!f||dead)return;if((f.t-=dt)>0){const u=UI.p==='forsch'&&$('fou');if(u){u.style.transform=`scaleX(${clamp(1-f.t/f.d,0,1).toFixed(3)})`;const t=Math.ceil(f.t)+' s';if($('fot').textContent!==t)$('fot').textContent=t}return}
  delete S.fo;(S.bp=S.bp||{})[f.k]=1;S.st.tech=(S.st.tech||0)+1;SND.fx('quest');xp(10);UI.big('Bauplan gelernt',I[f.k].n+' kannst du jetzt selbst bauen');UI.dirty=1;quest();SAVE.now(S);if(UI.p==='forsch')UI.render()},
 html(){const f=S.fo,l=this.liste();let h=UI.head('Forschungstisch')+'<div class="list prs">';
  if(f)h+=`<div class="prm fom">${pic(f.k,'l')}<div><p>${I[f.k].n} wird erforscht <b id="fot">${Math.ceil(f.t)} s</b></p><i class="fob"><u id="fou" style="transform:scaleX(${clamp(1-f.t/f.d,0,1).toFixed(3)})"></u></i></div></div>`;
  h+=`<p>Du lernst den Bauplan, das Stück selbst wird dabei zerlegt. Du hast ${pic('schrott')} ${hab('schrott')} Schrott.</p>`;
  return h+(l.length?l.map(k=>{const p=this.preis(k),ok=!f&&hab('schrott')>=p;return`<button class="rec${ok?'':' off'}" data-a="fo:${k}" style="--r:${RAR[I[k].r||0]}">${pic(k,'l')}<span><b>${I[k].n}</b><small>${f?'Warte, bis der Tisch frei ist':ok?'Bauplan lernen':'Dir fehlt Schrott'}</small></span><span class="cost"><em>${pic('schrott')}${p}</em></span></button>`}).join(''):'<p class="dim">Du hast nichts dabei, was du noch erforschen könntest. Waffen, Aufsätze und Sprengstoff findest du in Kisten an den großen Orten.</p>')+'</div>'}
};
MOEBB.forsch=o=>{// Stahltisch mit Holzplatte, Lupenlampe, Schraubstock, Bauplan und Schubladen
 for(const s of[-1,1])for(const t of[-1,1])o.m(s*.46-.028,0,t*.25-.028,s*.46+.028,.7,t*.25+.028,'#4a4c49',.006);o.m(-.49,.12,-.26,.49,.15,.26,'#4a4c49',.004);o.platte(.54,.7,.32,.05,'#a87748');o.m(-.555,.69,.315,.555,.755,.345,'#5a5c58',.004);
 o.m(.1,.3,-.24,.47,.69,.26,'#5d6b58',.012);for(let i=0;i<3;i++){o.m(.125,.325+i*.12,.258,.445,.425+i*.12,.272,'#6b7a65',.006);o.r([.23,.375+i*.12,.29],[.34,.375+i*.12,.29],.008,.008,'#b8bcb8',6)}
 // Bauplan mit Linien, zwei Gewichte darauf
 o.m(-.44,.75,-.12,.06,.754,.24,'#2f5f86',.001);for(let i=1;i<5;i++)o.m(-.43,.7545,-.12+i*.07,.05,.7553,-.1185+i*.07,'#5d8fb5',.0004);for(let i=1;i<6;i++)o.m(-.44+i*.083,.7545,-.11,-.4385+i*.083,.7553,.23,'#5d8fb5',.0004);o.m(-.33,.7555,.0,-.09,.757,.012,'#e8f1f6',.0005);o.m(-.33,.7555,.09,-.16,.757,.1,'#e8f1f6',.0005);o.m(-.33,.7555,.0,-.32,.757,.1,'#e8f1f6',.0005);o.m(-.1,.7555,-.03,-.09,.757,.06,'#e8f1f6',.0005);o.r([-.4,.754,.2],[-.4,.775,.2],.024,.024,'#8b9198',14);
 // Lupenlampe am Gelenkarm
 o.r([-.42,.75,-.24],[-.42,.78,-.24],.055,.05,'#2f3336',16);o.r([-.42,.78,-.24],[-.36,1.08,-.2],.011,.011,'#8b9198',8);o.r([-.36,1.08,-.2],[-.36,1.08,-.18],.02,.02,'#2f3336',10);o.r([-.36,1.08,-.19],[-.16,1.17,.02],.011,.011,'#8b9198',8);o.r([-.16,1.12,.04],[-.16,1.165,.02],.1,.1,'#2f3336',22);o.r([-.16,1.115,.042],[-.16,1.12,.04],.078,.078,'#cfe6ee',22);
 // Schraubstock und ein Kasten mit Kleinteilen
 o.m(.2,.75,.08,.38,.78,.24,'#7a2f22',.008);o.m(.22,.78,.1,.28,.87,.22,'#7a2f22',.008);o.m(.31,.78,.1,.36,.87,.22,'#7a2f22',.008);o.r([.36,.815,.16],[.47,.815,.16],.011,.011,'#b8bcb8',8);o.r([.46,.77,.16],[.46,.86,.16],.007,.007,'#b8bcb8',6);
 o.m(.12,.75,-.26,.5,.98,-.12,'#4d5259',.008);for(let y=0;y<2;y++)for(let x=0;x<4;x++){o.m(.13+x*.092,.765+y*.105,-.125,.212+x*.092,.86+y*.105,-.108,['#c98a3a','#8d9aa3','#a8452f','#6f8a52'][(x+y*3)%4],.004);o.r([.171+x*.092,.81+y*.105,-.11],[.171+x*.092,.81+y*.105,-.095],.007,.007,'#e6e2d6',6)}};
MLACK.add('forsch');
{const b0=technikBilder;technikBilder=function(...a){const r=b0.apply(this,a);SP.forsch=[SP.bench2[0]];return r};
 const r0=UI.render;UI.render=function(...a){if(this.p!=='forsch')return r0.apply(this,a);const s=$('sheet'),y=s.scrollTop;s.innerHTML=FOT.html();s.dataset.p='forsch';s.scrollTop=y};
 const a0=UI.act;UI.act=function(a){if(!a.startsWith('fo:'))return a0.call(this,a);FOT.los(a.slice(3));this.render()};
 const c0=context;context=function(){const c=c0();if(c&&c.o&&c.o.use==='forsch')c.t='Erforschen';return c};
 const i0=interact;interact=function(...a){const c=context();if(c&&c.o&&c.o.use==='forsch'){UI.open('forsch');return}return i0.apply(this,a)};
 const u0=update;update=function(dt){u0(dt);if(S&&P)FOT.takt(dt)};
 // Zum ersten Mal ein Stück in der Hand, das man erforschen kann: einmal sagen, wofür es gut ist
 const d0=add;add=function(i,...r){const w=d0.call(this,i,...r);if(S&&P&&!S.tp&&!S.foh&&S.fund&&FOT.geht(i)&&!paused&&(S.st.built||{}).bench){S.foh=1;UI.toast(I[i].n+' gefunden. Am Forschungstisch lernst du, wie man das baut')}return w}}
