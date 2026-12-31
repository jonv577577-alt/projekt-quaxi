// Restlicht: alter Schmuck (P.kl.hals) und Trophäen, nur noch zum Verkaufen.
// Dazu der Vergleich im Rucksack: besser oder schlechter als das, was du trägst.
'use strict';
Object.assign(I,{
 zahn:{n:'Wolfszahn',m:20,r:1,k:'mat',d:'Trophäe vom Wolf. Händler zahlen dafür.'},
 kralle:{n:'Bärenkralle',m:20,r:2,k:'mat',d:'Trophäe vom Bären. Händler zahlen gut dafür.'},
 perlk:{n:'Perlenkette',r:2,k:'kl',sl:'hals',anh:'xp',fb:'#f4f0fa',d:'Schmuck aus alten Zeiten. Er nützt dir nichts mehr, aber Händler zahlen dafür.'},
 wolfk:{n:'Wolfszahnkette',r:1,k:'kl',sl:'hals',anh:'kraft',fb:'#f0e6d0',d:'Schmuck aus alten Zeiten. Er nützt dir nichts mehr, aber Händler zahlen dafür.'},
 baerk:{n:'Bärenkralle am Band',r:2,k:'kl',sl:'hals',anh:'zaeh',fb:'#c9a078',d:'Schmuck aus alten Zeiten. Er nützt dir nichts mehr, aber Händler zahlen dafür.'},
 goldk:{n:'Goldene Münze',r:2,k:'kl',sl:'hals',anh:'samm',fb:'#ffcf5a',d:'Schmuck aus alten Zeiten. Er nützt dir nichts mehr, aber Händler zahlen dafür.'},
 mondk:{n:'Silberanhänger',r:3,k:'kl',sl:'hals',anh:'heil',fb:'#9fb8ff',d:'Schmuck aus alten Zeiten. Er nützt dir nichts mehr, aber Händler zahlen dafür.'},
 windk:{n:'Windstein',r:3,k:'kl',sl:'hals',anh:'wind',fb:'#8ff0d8',d:'Schmuck aus alten Zeiten. Er nützt dir nichts mehr, aber Händler zahlen dafür.'}});
// Schmuck mit Zauberwirkung passt nicht in eine echte Welt: Er lässt sich nicht mehr herstellen und wirkt nicht. Wer noch welchen hat, kann ihn verkaufen.
Object.assign(ROHW,{zahn:6,kralle:22});
MOB.wolf.dr.push(['zahn',.35,1,1]);MOB.baer.dr.push(['kralle',1,1,2]);
const anh=()=>0;
function anhTakt(dt){if(anh('heil')&&!dead&&P.hp>0&&P.hp<100&&P.food>10&&P.water>10){P.hp=Math.min(100,P.hp+dt*.45);UI.bars=1}}
// Schmuck auf der Brust, passt sich der Blickrichtung an
function anhMal(X,x,y){const d=P.kl&&P.kl.hals&&I[P.kl.hals];if(!d||P.dir===1||P.roll>0)return;const k=P.dir===2?2:P.dir===3?-3:-1;X.fillStyle='#2a1e1a';X.fillRect(x+k-1,y-18,4,1);X.fillRect(x+k-1,y-17,4,3);X.fillStyle=d.fb;X.fillRect(x+k,y-17,2,2);if(d.r>2&&Math.sin(REN.t*2.4)>.6){X.fillStyle='#ffffff';X.fillRect(x+k,y-17,1,1)}}

// ---------- Vergleich ----------
const dps=id=>{const w=waffe(id);return w.dmg*(w.n2||w.pel||1)/(w.cd||.4)};
const vZ=(n,e='')=>Math.abs(n)<.5?'<i class="vg">gleich</i>':`<i class="vg ${n>0?'gu':'sl'}">${n>0?'+':'−'}${Math.round(Math.abs(n))}${e}</i>`;
const trag=d=>d.k==='arm'?P.arm:d.k==='kl'?P.kl&&P.kl[d.sl]:null;
function beste(id){const g=I[id].k;let b=null;P.inv.forEach(e=>{if(e&&e.i!==id&&I[e.i].k===g&&(g!=='tool'||I[e.i].tool===I[id].tool)&&(!b||dps(e.i)>dps(b)))b=e.i});return b}
function vglHTML(e){const d=I[e.i];if(d.k==='wep'||d.k==='gun'){const b=beste(e.i),w=dps(e.i);return`<p>Schaden pro Sekunde ${Math.round(w)}${b?` ${vZ(w-dps(b))} zu ${I[b].n}`:''}</p>`}
  if(d.k==='tool'){const b=beste(e.i);return b&&I[b].pw!==d.pw?`<p>Abbauen ${vZ((d.pw/I[b].pw-1)*100,' %')} zu ${I[b].n}</p>`:''}
  if(d.k==='arm'||d.k==='kl'&&d.sl!=='hals'){const t=trag(d),a=verArm(e.i),b=t?verArm(t):{},z=[['Schutz','df'],['Wärme','warm'],['Regenschutz','nass']].map(([n,k])=>(a[k]||b[k])?`${n} ${Math.round((a[k]||0)*100)} % ${t===e.i?'':vZ(((a[k]||0)-(b[k]||0))*100)}`:'').filter(Boolean);return`<p>${z.join('<br>')}${t&&t!==e.i?`<br><small>im Vergleich zu ${I[t].n}</small>`:''}</p>`}
  if(d.sl==='hals'){const t=trag(d);return t&&t!==e.i?`<p><small>Du trägst: ${I[t].n}. ${I[t].d.replace('Hals. ','')}</small></p>`:''}return''}
// Grüner Pfeil: schützt besser als das, was du trägst
const besser=id=>{const d=I[id];if(d.k!=='arm'&&d.k!=='kl')return false;const t=trag(d);if(d.sl==='hals')return!t;return(verArm(id).df||0)>(t?verArm(t).df||0:0)+.004};

function anhSymbole(mk){const band=(c,f)=>{line(c,3,2,6,8,'#7d5535');line(c,12,2,9,8,'#7d5535');line(c,3,2,4,4,'#a77a50');f(c)};
 mk('zahn',c=>{blobs(c,[[6,5,3,2.6]],['#a87c70','#d9a89a'],1,.2);line(c,6,6,10,13,'#e8dcc0',3);line(c,6,6,9,12,'#fffaf0')});
 mk('kralle',c=>{blobs(c,[[5,5,3.4,3]],['#3a2418','#5a3a26','#7a5236'],1,.4);line(c,7,6,12,9,'#2a2226',3);line(c,12,9,11,13,'#2a2226',2);line(c,7,6,11,8,'#6b5f68')});
 mk('wolfk',c=>band(c,()=>{for(const x of[4,7,10]){R(c,x,7+(x===7?1:0),2,3,'#f0e6d0');R(c,x,10+(x===7?1:0),1,2,'#c9b48e')}}));
 mk('perlk',c=>{for(const[x,y]of[[2,3],[3,6],[5,9],[8,10],[10,8],[12,5],[12,2]]){R(c,x,y,3,3,'#d5d0e6');R(c,x,y,2,1,'#fff');R(c,x+2,y+2,1,1,'#a9a4c0')}});
 mk('baerk',c=>band(c,()=>{line(c,7,8,9,14,'#2a2226',3);line(c,7,8,8,12,'#6b5f68');R(c,6,7,4,2,'#c9a078')}));
 mk('goldk',c=>band(c,()=>{blobs(c,[[8,11,3.6,3.4]],['#9a6f1c','#d9a83f','#ffcf5a','#fff0b0'],1,0);R(c,7,10,2,3,'#9a6f1c')}));
 mk('mondk',c=>band(c,()=>{blobs(c,[[8,11,3.6,3.4]],['#4f62b0','#86a8f5','#c9d8ff','#ffffff'],1,0);R(c,8,9,3,3,'#4f62b0')}));
 mk('windk',c=>band(c,()=>{R(c,6,8,4,6,'#3fae94');R(c,5,9,6,4,'#5fd6b8');R(c,6,9,2,2,'#dffff6');R(c,8,12,2,1,'#2a7f6b')}))}
