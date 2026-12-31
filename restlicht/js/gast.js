// Restlicht: Gäste und die Überlebenden der Insel. Gerechnet wird beim Gastgeber; der Gast sieht Namen und Sprechblasen, kann handeln
// und steht vor denselben verschlossenen Türen. Nachrichten: gb Basen der Überlebenden, gh Handel öffnen, gw Waren, gt tauschen, go Antwort
'use strict';
const GMS={b:[],set:new Map(),w:null,v:-1,t:0,weg:new Map(),
  da:()=>!!(NET.n&&NET.rolle==='gast'&&S&&S.gast&&!S.in&&!S.wo),
  // ---------- Gastgeber ----------
  basen(){return S.ms?S.ms.l.filter(m=>m.b).map(m=>({n:m.n,x:m.b.x,y:m.b.y,g:m.b.g,tc:m.b.tc?1:0,l:m.b.alt.filter(a=>a[3]).map(a=>a[0])})):[]},
  schick(c){NET.an({a:'gb',l:this.basen()},c)},
  liste(m){const k=dayNo()+':'+m.id;let w=this.weg.get(k);if(!w){this.weg.set(k,w={l:m.gr>2?[]:MS.waren(m)});if(this.weg.size>40)this.weg.delete(this.weg.keys().next().value)}return w},
  offen(id,v){const m=S.ms&&S.ms.l[id];if(!m||!MS.da())return;const w=this.liste(m),b=MS.bande(m).filter(q=>q!==m);NET.zu(v.id,{a:'gw',m:id,n:m.n,z:m.gr>2?2:m.ve>1?1:0,b:b.map(q=>q.n),l:w.l.map(a=>({i:a.i,q:a.q,g:a.g,p:a.p,f:a.f?1:0}))})},
  tausch(id,n,v){const m=S.ms&&S.ms.l[id];if(!m||!MS.da())return;const w=this.liste(m),a=w.l[n];let ok=0;if(a&&!a.f&&m.gr<=2&&MS.hat(m,a.i)>=a.q){MS.nimm(m,a.i,a.q);MS.geb(m,a.g,a.p);ok=1;for(const q of MS.bande(m))q.ve=Math.min(10,(q.ve||0)+1);SAVE.now(S)}if(a)a.f=1;NET.zu(v.id,{a:'go',m:id,k:n,ok})},
  takt(dt){if(!NET.n||NET.rolle!=='host'||(this.t-=dt)>0)return;this.t=3;const v=MS.sn+':'+(S.ms?S.ms.l.map(m=>m.b?m.b.x+'.'+(m.b.tc?1:0)+'.'+m.b.alt.length:'').join():'');if(v!==this.v){this.v=v;this.schick()}},
  // ---------- Gast ----------
  setz(l){this.b=(Array.isArray(l)?l:[]).filter(m=>m&&Array.isArray(m.l));this.set=new Map;for(const m of this.b){m.n=nSauber(m.n);for(const i of m.l)this.set.set(i|0,m)}},
  eig(i){return this.da()&&Z===S.over&&this.set.get(i)||null},
  gebiet(x,y){return this.da()&&this.b.find(m=>!m.tc&&hyp(m.x-x,m.y-y)<=m.g+6)||null},
  nah(){if(!this.da()||S.fz)return null;for(const e of E)if(e.gh&&!e.sp&&e.nm&&e.hp>0&&e.st!=='chase'&&!(e.bod>0)&&hyp(e.x-P.x,e.y-P.y)<34)return e;return null},
  waren(m){const w=this.w=m;w.n=nSauber(w.n);w.b=(w.b||[]).map(n=>nSauber(n));w.l=(w.l||[]).filter(a=>I[a.i]&&I[a.g]&&a.q>0&&a.p>0);UI.open('gmitsp',w.m)},
  html(){const w=this.w;if(!w)return'';return UI.head(ESC(w.n))+`<p>${['Friedlich','Kennt euch','Misstraut euch'][w.z]||''}.${w.b.length?' Spielt mit '+w.b.map(ESC).join(' und ')+'.':''}</p>`+(w.z===2?'<p class="dim">Mit euch wird hier niemand handeln. Lasst sie eine Weile in Ruhe.</p>':w.l.length?'<h3>Tauschen</h3><div class="list">'+w.l.map((a,n)=>`<button class="rec${a.f||cnt(a.g)<a.p?' off':''}" data-a="gsh:${n}" style="--r:${RAR[I[a.i].r||0]}">${pic(a.i,'l')}<span><b>${I[a.i].n}${a.q>1?' ×'+a.q:''}</b><small>${a.f?'Getauscht':I[a.i].d}</small></span><span class="cost">${a.f?'':`<em class="${cnt(a.g)>=a.p?'':'no'}">${pic(a.g)}${cnt(a.g)}/${a.p}</em>`}</span></button>`).join('')+'</div>':'<p class="dim">Hat gerade nichts übrig.</p>')},
  will(n){const w=this.w,a=w&&w.l[n];if(!a||a.f||a.wt)return;if(cnt(a.g)<a.p){SND.fx('no');return UI.toast('Dir fehlt '+I[a.g].n)}if(!platzDa(a.i,a.q)){SND.fx('no');return UI.toast('Rucksack voll')}a.wt=1;NET.zu(1,{a:'gt',m:w.m,k:n})},
  antwort(m){const w=this.w,a=w&&w.m===m.m&&w.l[m.k];if(!a||!a.wt)return;a.wt=0;a.f=1;if(m.ok&&cnt(a.g)>=a.p){take(a.g,a.p);add(a.i,a.q,1);S.st.mst=(S.st.mst||0)+1;SND.fx('coin');xp(5);SAVE.now(S)}else UI.toast('Schon weg');UI.dirty=1;if(UI.p==='gmitsp')UI.render()}};
{// Name und Sprechblase reisen mit den Gegnern mit
 const g0=NET.eigene;NET.eigene=function(){const l=g0.call(this);if(!S.ms)return l;const M=new Map(E.filter(e=>e.nid&&!e.gh&&(e.ms!=null||e.blase)).map(e=>[e.nid,e]));for(const q of l){const e=M.get(q[0]);if(!e)continue;const x=q[11]=q[11]||{};if(e.ms!=null){x.ms=e.ms;x.nm=e.name}if(e.blase)x.sb=e.blase.s;if(e.hw)x.hw=e.hw}return l};
 const h0=NET.geister;NET.geister=function(l,w){h0.call(this,l,w);if(S.in||S.wo)return;const M=new Map(E.filter(e=>e.gh===w&&!e.sp).map(e=>[e.nid,e]));for(const q of l){const e=M.get(q[0]),x=q[11];if(!e)continue;e.gm=x&&Number.isInteger(x.ms)?x.ms:null;e.nm=x&&x.nm?nSauber(x.nm):'';e.sb=x&&x.sb?nSauber(x.sb,60):'';if(x&&I[x.hw])e.hat=x.hw}};
 const o0=EGO.oben;EGO.oben=function(dt){o0.call(this,dt);if(!GMS.da()||UI.p)return;const X=this.x2;X.textAlign='center';for(const e of E){if(!e.gh||e.sp||!e.nm&&!e.sb||e.hp<=0||(e.z||0)!==S.fz)continue;const d=hyp(e.x-P.x,e.y-P.y)/T;if(d>13||!los(e.x,e.y-4,P.x,P.y-4))continue;const p=this.punkt(e.x,e.y,(e.z||0)*EH+(e.bod>0?.95:2.15));if(!p||p[0]<0||p[0]>innerWidth)continue;X.lineWidth=4;X.strokeStyle='rgba(12,14,18,.85)';X.font='16px "Kopf",sans-serif';X.fillStyle=e.st==='chase'?'#ff8a6a':'#f2efe6';if(e.nm){X.strokeText(e.nm,p[0],p[1]);X.fillText(e.nm,p[0],p[1])}if(e.sb){X.font='15px "Kopf",sans-serif';X.fillStyle='#ffe9b0';X.strokeText(e.sb,p[0],p[1]-20);X.fillText(e.sb,p[0],p[1]-20)}}};
 const n0=leutNah;leutNah=()=>n0()||GMS.nah();const t0=leutTun;leutTun=function(e){if(e&&e.gh&&e.gm!=null)return NET.zu(1,{a:'gh',m:e.gm});return t0(e)};
 const r0=UI.render;UI.render=function(...a){if(this.p!=='gmitsp')return r0.apply(this,a);const s=$('sheet');s.innerHTML=GMS.html();s.dataset.p='mitsp';this.saveLine()};
 const a0=UI.act;UI.act=function(a){if(!a.startsWith('gsh:'))return a0.call(this,a);GMS.will(+a.slice(4))};
 const f0=fbTuer;fbTuer=function(i){const m=GMS.eig(i);if(!m)return f0(i);SND.fx('lock');say(m.tc?'Verschlossen. Hier hilft nur Sprengstoff.':'Codeschloss. Es gehört '+m.n);return true};
 const b0=ghost;ghost=function(){const r=b0();if(r&&build&&GMS.da()){if(build.id!=='x'&&GMS.gebiet(r.x,r.y)){r.ok=false;r.why='Fremdes Baugebiet'}else if(build.id==='x'&&GMS.eig(r.i)){r.ok=false;r.why='Das gehört dir nicht'}}return r};
 const u0=update;update=function(dt){u0(dt);if(S&&P&&NET.n)GMS.takt(dt)};
 const c0=NET.hallo;NET.hallo=function(m,v){const r=c0.call(this,m,v);if(v.da)GMS.schick(v.c);return r};const s0=NET.beginn;NET.beginn=function(...a){GMS.v=-1;GMS.w=null;GMS.setz([]);return s0.apply(this,a)};
 const x0=NET.rein;NET.rein=function(m,v){if(!m||!/^g[bhwto]$/.test(m.a))return x0.call(this,m,v);if(this.rolle==='host'){if(!v.da)return;if(m.a==='gh')GMS.offen(m.m|0,v);else if(m.a==='gt')GMS.tausch(m.m|0,m.k|0,v);return}if(m.a==='gb')GMS.setz(m.l);else if(m.a==='gw'&&!UI.p&&!dead)GMS.waren(m);else if(m.a==='go')GMS.antwort(m)}}
