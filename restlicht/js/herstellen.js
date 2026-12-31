// Restlicht: Herstellen im Querformat. Links Gruppen, in der Mitte alle Gegenstände als Raster, rechts Einzelheiten mit Menge und Knopf, unten die Aufträge.
// Die Reihenfolge steht fest, solange das Fenster offen ist, damit unter dem Finger nichts verrutscht.
'use strict';
const HRS={k:null,n:1,l:null,f:null,ST:['Von Hand','Werkbank','Lagerfeuer, Kamin oder Herd','Werkbank Stufe 2','Werkbank Stufe 3'],
 max(r){return Math.max(1,Math.min(20,...Object.entries(r.c).map(([k,n])=>Math.floor(hab(k)/n))))},
 geht:r=>gelernt(r)&&!!station(r.s)&&can(r.c),
 liste(){const w=r=>(UI.arg&&r.s===UI.arg?0:4)+(zielK('craft')===r.o?-9:0)+(this.geht(r)?0:gelernt(r)?1:2);return REC.map((r,i)=>[i,r]).filter(([,r])=>cGut(r,!!station(r.s))).map(([i,r])=>[i,w(r)]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]).map(q=>q[0])},
 html(ui){const f=filt.craft+'|'+(ui.arg||'');if(!this.l||this.f!==f){this.l=this.liste();this.f=f}else if(filt.craft!=='ja'){/* Neu Bekanntes kommt hinten dazu */const da=new Set(this.l);for(const i of this.liste())if(!da.has(i))this.l.push(i)}
  let i=this.l.find(i=>REC[i].o===this.k);if(i===undefined){i=this.l[0];this.n=1;this.k=i===undefined?null:REC[i].o}const r=REC[i];
  const gr=CFI.map(([k,n])=>`<button data-a="fil:${k}" class="${filt.craft===k?'on':''}">${n}</button>`).join('')+'<button data-a="tbauf" class="tt">Techtree</button>';
  const z=this.l.map(j=>{const q=REC[j],g=gelernt(q);return`<button class="hz${j===i?' on':''}${!g?' zu':this.geht(q)?'':' off'}" data-a="hk:${j}" style="--r:${RAR[I[q.o].r||0]}">${pic(q.o,'l')}<small>${trennN(I[q.o].n)}</small>${q.q?`<b>×${q.q}</b>`:''}</button>`}).join('');
  return ui.tabs()+`<div class="hf"><div class="hgr">${gr}</div><div class="hzg">${z||leerText('craft')}${ideenRest('craft')}</div><div class="hd">${r?this.einzel(r,i):''}</div></div>${this.auf()}`},
 einzel(r,i){const e=I[r.o],g=gelernt(r),st=!!station(r.s),m=this.max(r),n=this.n=clamp(this.n,1,m),ok=st&&can(r.c);
  const c=Object.entries(r.c).map(([k,q])=>{const h=hab(k),b=q*n;return`<li class="${h<b?'no':cnt(k)<b?'la':''}">${pic(k,'s')}<span>${I[k].n}</span><em>${Math.min(h,9999)} / ${b}</em></li>`}).join('');
  const kn=!g?`<button class="go" data-a="bp:${i}">Bauplan erforschen<small>${r.bp} Schrott</small></button>`:`<div class="hq"><button data-a="hq:-1" aria-label="Weniger"${n<2?' disabled':''}>−</button><b>${n*(r.q||1)}</b><button data-a="hq:1" aria-label="Mehr"${n>=m||!ok?' disabled':''}>+</button><button data-a="hq:99"${!ok||m<2?' disabled':''}>Alle</button></div><button class="go${ok?'':' off'}" data-a="craft:${i}">${ok?'Herstellen':!st?'Werkbank fehlt':'Material fehlt'}</button>`;
  return`<div class="hk1">${pic(r.o,'l')}<div><b>${e.n}</b><small>${this.ST[r.s]}${g?' · '+this.zeit(WERK.dauer(r)/WERK.tempo(r)*n):''}</small></div></div><ul>${c}</ul><p>${e.d||''}</p><div class="hkn">${r.s===2&&!st&&g?kn.replace('Werkbank fehlt','Feuer fehlt'):kn}</div>`},
 zeit:s=>s<60?Math.ceil(s)+' s':Math.floor(s/60)+' min '+Math.ceil(s%60)+' s',
 auf(){const l=S.wq||[];return`<div class="wq hw">${l.length?l.map((e,n)=>`<button class="slot" data-a="wq:${n}" aria-label="${I[e.o].n} abbrechen">${pic(e.o,'l')}<i>${e.k*e.n>1?e.k*e.n:''}</i><u></u><em>${Math.ceil(e.t+(e.k-1)*e.d)} s</em></button>`).join('')+'<small>Antippen bricht ab,<br>Material kommt zurück</small>':'<small>Hier siehst du, was gerade in Arbeit ist. Es läuft weiter, wenn du das Fenster schließt.</small>'}</div>`}};
{const r0=UI.render;UI.render=function(...a){const s=$('sheet'),q=s.querySelector('.hzg'),t=q?q.scrollTop:0,d=s.querySelector('.hd'),u=d?d.scrollTop:0;const r=r0.apply(this,a);if(this.p!=='craft')return r;s.innerHTML=HRS.html(this);s.dataset.p='craft';const n=s.querySelector('.hzg');if(n)n.scrollTop=HRS.ob?0:t;const e=s.querySelector('.hd');if(e&&!HRS.ob)e.scrollTop=u;HRS.ob=0;return r};
 const o0=UI.open;UI.open=function(p,...a){if(p==='craft'){HRS.l=null;HRS.ob=1;HRS.n=1;const z=zielK('craft');if(z)HRS.k=z}return o0.call(this,p,...a)};
 const a0=UI.act;UI.act=function(a){if(a.startsWith('hk:')){const r=REC[+a.slice(3)];if(!r)return;if(HRS.k!==r.o){HRS.k=r.o;HRS.n=1;SND.fx('ui')}return this.render()}
  if(a.startsWith('hq:')){const v=+a.slice(3);HRS.n=v===99?99:HRS.n+v;SND.fx('ui');return this.render()}
  if(a.startsWith('fil:')){HRS.ob=1;HRS.n=1}
  if(a.startsWith('craft:')&&this.p==='craft'){const r=REC[+a.slice(6)],n=r&&r.o===HRS.k?HRS.n:1;HRS.n=1;for(let i=1;i<n;i++)if(WERK.los(r)<=0)break}
  return a0.call(this,a)}}
