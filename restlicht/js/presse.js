// Restlicht: Der Verwerter braucht Zeit und ist laut. Er steht an den meisten Orten, am Handelsposten gibt er weniger, dafür ist es dort sicher.
// S.vw={[Feld]:{e:[eingelegt],a:[fertig],t Fortschritt in Sekunden,s Ausbeute}}, S.vwo={'x,y':1} Orte, an denen schon einer aufgestellt wurde
'use strict';
const PRS={dau:1.6,l:0,t:0,bT:0,
  // Orte ohne eigene Maschine: Kleinkram, Höhleneingänge und alles unter der Erde
  nicht:new Set(['bunker','stollen','kutter','mast','nest','turm']),
  m(i){return(S.vw=S.vw||{})[i]},
  laeuft(){return S.vw&&!S.wo&&Object.values(S.vw).some(m=>m.e.length)},
  ausb(i){const p=posten();return p&&hyp(i%S.over.w-p.x,(i/S.over.w|0)-p.y)<14?.6:1},
  // Jeder Ort bekommt seine Maschine, sobald man sich nähert: immer an derselben Stelle, nie auf Gebautem
  stell(){const z=S.over;if(!z||!z.poi||S.in||S.wo||S.tp||S.gast||S.fz)return;const o=S.vwo=S.vwo||{};for(const p of z.poi){const k=p.x+','+p.y;if(o[k]||this.nicht.has(p.k))continue;const da=[P,...(NET.n?[...NET.sp.values()].filter(s=>!s.oo&&s.e.tx!==-999).map(s=>s.e):[])].map(q=>hyp(p.x*T-q.x,p.y*T-q.y)),d=Math.min(...da);if(d>1100||d<330)continue;o[k]=1;const r=(p.r||6)+3;let hat=0;
      for(let y=-r;y<=r&&!hat;y++)for(let x=-r;x<=r;x++)if(inZ(p.x+x,p.y+y)&&O[Z.o[idx(p.x+x,p.y+y)]]?.id==='verwerter'){hat=1;break}if(hat)continue;const R=RNG(((p.x*7919)^(p.y*104729)^S.seed)>>>0);
      for(let t=0;t<160;t++){const a=R()*TAU,q=2+R()*(r-3),x=Math.round(p.x+Math.cos(a)*q),y=Math.round(p.y+Math.sin(a)*q);let ok=inZ(x,y);for(let v=-1;v<3&&ok;v++)for(let u=-1;u<2;u++){const i=idx(x+u,y+v);if(!inZ(x+u,y+v)||Z.o[i]&&(O[Z.o[i]].so||v>=0&&!u)||nass(i)||(S.fl&&S.fl[i]!=null)){ok=0;break}}if(!ok||hyp(x*T-P.x,y*T-P.y)<250||NET.n&&[...NET.sp.values()].some(s=>hyp(x*T-s.e.x,y*T-s.e.y)<250))continue;setObj(idx(x,y),'verwerter');break}return}},
  rein(i,s,alle){const e=P.inv[s];if(!e||!verwertbar().some(q=>q.s===s))return false;const m=this.m(i)||(S.vw[i]={e:[],a:[],t:0,s:this.ausb(i)});if(m.e.length>=6&&!m.e.some(q=>q.i===e.i)){SND.fx('no');UI.toast('Die Maschine ist voll');return false}
    const n=alle?e.q:1,q=m.e.find(q=>q.i===e.i);if(q)q.q+=n;else m.e.push({i:e.i,q:n});if((e.q-=n)<=0)P.inv[s]=null;SND.fx('metal');UI.dirty=1;SAVE.now(S);return true},
  raus(i){const m=this.m(i);if(!m)return;let voll=0;m.a=m.a.filter(e=>{let n=e.q;while(n>0){const k=Math.min(n,cap(e.i)),g=addOnly(e.i,k)||0;n-=g;if(g<k){voll=1;break}}e.q=n;return n>0});if(voll){SND.fx('no');UI.toast('Dein Rucksack ist voll. Der Rest bleibt in der Maschine.')}else SND.fx('open');if(!m.e.length&&!m.a.length)delete S.vw[i];UI.dirty=1;SAVE.now(S)},
  // Zurückholen, was noch nicht dran war
  halt(i){const m=this.m(i);if(!m)return;m.a.push(...m.e);m.e=[];m.t=0;this.raus(i)},
  fertig(m){const e=m.e[0],w=wert(e.i);for(const k in w){const g=(m.r=m.r||{}),v=w[k]*m.s+(g[k]||0)+1e-6,n=v|0;g[k]=v-n;if(!n)continue;const q=m.a.find(q=>q.i===k);if(q)q.q+=n;else m.a.push({i:k,q:n})}if(--e.q<=0)m.e.shift();if(!m.e.length)SAVE.now(S)},
  takt(dt){if(!S||!P||S.in||S.wo)return;if((this.t-=dt)<=0){this.t=1.5;this.stell()}if(!S.vw)return;this.l-=dt;let leise=1;for(const k in S.vw){const m=S.vw[k],i=+k;if(!m.e.length)continue;const X=(i%S.over.w)*T+8,Y=(i/S.over.w|0)*T+8,d=hyp(X-P.x,Y-P.y);
      // Wird die Maschine weggesprengt, bleibt der Inhalt liegen
      m.t+=dt;while(m.t>=this.dau&&m.e.length){m.t-=this.dau;this.fertig(m);if(UI.p==='verw'&&UI.arg===i)UI.render()}
      if(d<460&&this.l<=0){leise=0;const o={x:X,y:Y,z:0};SND.bei(o,'metal');if(Math.random()<.45)SND.bei(o,'chain');if(d<330)for(let q=0;q<3;q++)part(X+Math.random()*10-5,Y-18,['#ffcf6a','#8b9198','#6b665c'][q],46,.5)}
      // Der Lärm lockt Infizierte an, und manchmal sieht ein anderer nach, wer da arbeitet
      if((m.lT=(m.lT||0)-dt)<=0){m.lT=1.5;for(const e of E)if(e.hp>0&&e.st==='idle'&&!e.m.prey&&!e.m.mensch&&!e.m.sea&&(e.z||0)===0&&hyp(e.x-X,e.y-Y)<210)e.st='chase'}
      if(m.s===1&&d<420&&typeof BEG!=='undefined'&&MS.da()&&S.t>1.6&&S.play>this.bT){this.bT=S.play+700+Math.random()*600;if(Math.random()<.4)this.gast(X,Y)}}
    if(!leise)this.l=.42},
  gast(X,Y){if(MS.e.size>=MSG)return null;const f=BEG.frei().filter(m=>hyp(m.x*T-X,m.y*T-Y)<T*520);if(!f.length)return null;const o=(BEG.platz(X,Y,380,560)||BEG.platz(X,Y,340,700)||BEG.platz(X,Y,340,820));if(!o)return null;const e=MS.koerper(f[Math.random()*f.length|0],...o);e.weit=1;e.neu=[X,Y,S.play+50];return e},
  html(i){const m=this.m(i)||{e:[],a:[],t:0},l=verwertbar(),s=this.ausb(i),n=m.e.reduce((a,e)=>a+e.q,0);
    return UI.head('Verwerter')+'<div class="list prs">'+(n||m.a.length?`<div class="prm"><p>${n?`Läuft: noch ${Math.ceil(n*this.dau-m.t)} Sekunden`:'Fertig'}</p><div class="prr">${m.e.map(e=>`<em>${pic(e.i)}${e.q}</em>`).join('')||'<em class="dim">leer</em>'}<b class="prp" aria-hidden="true"></b>${m.a.map(e=>`<em>${pic(e.i)}${e.q}</em>`).join('')||'<em class="dim">noch nichts</em>'}</div><div class="row"><button class="go2" data-a="prn"${m.a.length?'':' disabled'}>Fertiges nehmen</button><button data-a="prh"${n?'':' disabled'}>Anhalten und alles nehmen</button></div></div>`:'')+
      `<p>${s<1?'Hier bist du sicher, dafür behält der Posten einen Teil.':'Volle Ausbeute, aber die Maschine ist weit zu hören.'}</p>`+(l.length?l.map(({e,s:k})=>{const w=Object.entries(wert(e.i)).map(([a,q])=>[a,Math.round(q*s*10)/10]);return`<button class="rec" data-a="verw:${k}" style="--r:${RAR[I[e.i].r||0]}">${pic(e.i,'l')}<span><b>${I[e.i].n}${e.q>1?' ×'+e.q:''}</b><small>${e.q>1?'Ergibt je Stück:':'Ergibt:'}</small></span><span class="cost">${w.map(([a,q])=>`<em>${pic(a)}${String(q).replace('.',',')}</em>`).join('')}</span></button>`}).join(''):'<p class="dim">Du hast nichts zum Verwerten dabei. Bauteile stecken in Fässern, Autowracks und Kisten.</p>')+'</div>'}
};
{verwHTML=function(){return PRS.html(UI.arg)};
 const v0=verwerte;verwerte=function(s){if(UI.p==='verw'&&UI.arg!=null)return PRS.rein(UI.arg,s,!!I[P.inv[s]?.i]?.teil);return v0(s)};
 const a0=UI.act;UI.act=function(a){if(a==='prn'||a==='prh'){a==='prn'?PRS.raus(this.arg):PRS.halt(this.arg);if(this.p==='verw')this.render();return}return a0.call(this,a)};
 const u0=update;update=function(dt){u0(dt);if(!dead)PRS.takt(dt)};
 // Neugierige gehen erst zur Maschine und schauen, danach ihrem Alltag nach
 const t0=MS.tick;MS.tick=function(e,dt){if(e.neu&&e.st!=='chase'&&!(e.jagd&&e.jagd.hp>0)&&!(e.schr>S.play)){const[X,Y,z]=e.neu,d=hyp(X-e.x,Y-e.y);if(S.play>z||d<70){if(d<70)this.sag(e,['Ah, hier ist jemand.','Brauchst du noch lange?','Ich hab die Maschine gehört.'][Math.random()*3|0]);e.neu=null}else{e.sw=Math.max(0,(e.sw||0)-dt);e.mv=0;if(!this.fest(e,dt))this.geh(e,X,Y,dt,52);return}}return t0.call(this,e,dt)}}
// Wird die Maschine zerstört, fällt der Inhalt heraus
{const s0=setObj;setObj=function(i,id,...r){if(S&&S.vw&&S.vw[i]&&Z===S.over&&id!=='verwerter'&&Z.o[i]===OID.verwerter){const m=S.vw[i];delete S.vw[i];for(const e of[...m.e,...m.a])if(e.q>0)drop(e.i,e.q,(i%Z.w)*T+8,(i/Z.w|0)*T+18)}return s0.call(this,i,id,...r)}}
