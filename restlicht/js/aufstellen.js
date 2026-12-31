// Restlicht: Kisten, Betten, Türen, Öfen und Geräte sind Gegenstände. Man stellt sie her, trägt sie im Rucksack und stellt sie auf.
// Mit dem Hammer mitgenommen kommen sie als Gegenstand zurück. Kennung: 'a_' + Kennung des Bauteils.
'use strict';
const AUFST={mit:0,
  // Gegenstand, der gerade aufgestellt wird (Bauteil-Kennung), und der letzte Blick auf die Leiste
  id:null,leiste:0,w:undefined,
  hat(c){if(!build||build.id==='x'||!P||!O[OID[build.id]]||O[OID[build.id]].bd!==c)return false;const k='a_'+build.id;return!!I[k]&&P.inv.some(e=>e&&e.i===k)},
  weg(){this.id=build.id;take('a_'+build.id,1)},
  darf(){if(S.in){say('Hier kannst du nichts aufstellen');return false}return EGO.on&&!dead&&!P.bod&&!faehrt()&&!reitet()},
  los(i,s){const k=i.slice(2);if(!this.darf())return SND.fx('no');MOD.dreh=0;SND.fx('ui');UI.startBuild(k);this.id=k;this.leiste=s<5?1:0;this.w=this.jetzt()},
  jetzt(){const e=P.inv[P.sel];return P.sel+'|'+(e&&I[e.i].k==='auf'?e.i:'')},
  takt(){if(!S||!P||P!==S.p)return;if(this.id&&(!build||build.id!==this.id)){this.id=null;this.leiste=0}
    // Nichts mehr davon da: zurück ins Spiel, statt still Material zu nehmen
    if(this.id&&!cnt('a_'+this.id)){this.id=null;this.leiste=0;this.w=this.jetzt();UI.endBuild();return}
    if(UI.p||dead)return;const w=this.jetzt();if(this.w===undefined||this.s!==S){this.s=S;this.w=w;return}if(w===this.w)return;this.w=w;const k=w.split('|')[1];
    // In der Leiste gewählt: Die Vorschau folgt der Hand, beim Wechsel verschwindet sie
    if(k){if(!build||this.id){if(this.darf())this.los(k,P.sel)}}else if(this.id&&this.leiste){this.id=null;this.leiste=0;UI.endBuild()}}};
// Kleinkram ist schnell gebaut, Großes dauert
for(const k of BUILDS){const o=OID[k]!=null&&O[OID[k]];if(!o||MAUFW.has(k)||!o.bd||I['a_'+k])continue;const n=Object.values(o.bd).reduce((a,b)=>a+b,0);
  I['a_'+k]={n:o.n,k:'auf',m:o.use==='door'||n<12?5:3,r:0,d:(o.d||'Zum Aufstellen in deiner Basis.')+(/aufstell/i.test(o.d||'')?'':' Zum Aufstellen antippen.')};REC.push({o:'a_'+k,c:o.bd,s:0,auf:k});WERK.DAUER['a_'+k]=clamp(Math.round(2+n/9),2,15)}
// Auf dem Boden liegt es als Bündel aus Holz
{const d0=dingM;dingM=function(k){return d0.call(this,k[0]==='a'&&k[1]==='_'?'holz':k)};
 const u0=update;update=function(dt){u0(dt);AUFST.takt()};
 const b0=UI.buildBar;UI.buildBar=function(...q){const v=b0.apply(this,q);if(build&&build.id!=='x'&&!MOD.an()&&I['a_'+build.id]){const n=cnt('a_'+build.id);if(n)$('bbt').innerHTML=`<b>${O[OID[build.id]].n}</b><span>${n>1?n+' im Rucksack':'Aus dem Rucksack'}</span>`}return v}}
