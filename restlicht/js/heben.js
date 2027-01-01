// Restlicht: Nichts wandert mehr von selbst in den Rucksack. Wer bei etwas steht, das am Boden liegt, sieht eine kurze Liste und tippt an, was er haben will.
'use strict';
const HEB={R:42,t:0,sig:'',g:[],
 // Was beim Aufschlagen auf den Boden fällt, statt gleich im Rucksack zu landen
 faellt:id=>id==='barrel',
 // Gleiches zusammengefasst, das Nächste zuerst
 liste(){if(!P||dead||P.bod||heliHoch())return[];const R=anDeck()?74:this.R,m=new Map();for(const d of DR){if((d.z||0)!==S.fz||!(d.q>0))continue;const q=hyp(P.x-d.x,P.y-d.y);if(q>R)continue;const g=m.get(d.i);if(g){g.q+=d.q;g.l.push(d);g.d=Math.min(g.d,q)}else m.set(d.i,{i:d.i,q:d.q,d:q,l:[d]})}return[...m.values()].sort((a,b)=>a.d-b.d)},
 nimm(g){let k=0;for(const d of g.l){if(!(d.q>0)||!DR.includes(d))continue;const n=addOnly(d.i,d.q);d.q-=n;k+=n;if(d.q>0)break}
  if(k){TX.push({x:P.x,y:Math.min(P.y-22,...TX.filter(t=>t.it&&t.l>.6).map(t=>t.y-9)),t:'+'+mzahl(k,I[g.i].n),c:RAR[I[g.i].r||0],l:1.3,it:1});SND.fx('pick');if(typeof GREIF==='object')GREIF.los(g.i);DR=DR.filter(d=>d.q>0);UI.dirty=1}else say('Rucksack voll. Leg etwas in eine Kiste oder wirf es weg');
  this.zeig();return k},
 alles(){let k=0,voll=0;for(const g of this.liste()){const r=g.q,n=this.nimm(g);k+=n;if(n<r)voll=1}if(voll&&k)say('Der Rest passt nicht mehr in den Rucksack');return k},
 takt(dt){if((this.t-=dt)>0)return;this.t=.12;this.zeig()},
 zeig(){const e=$('heb');if(!e)return;const aus=build||faehrt()||sail()||UI.p||(typeof ZIELN==='object'&&ZIELN.q>.5),L=aus?[]:this.liste(),sig=L.map(g=>g.i+g.q).join();this.g=L;if(sig===this.sig)return;this.sig=sig;e.hidden=!L.length;
  e.innerHTML=(L.length>1?`<button class="al" data-h="*"><span>Alles nehmen</span><b>${L.length}</b></button>`:'')+L.slice(0,4).map(g=>`<button data-h="${g.i}" style="--r:${RAR[I[g.i].r||0]}" aria-label="${I[g.i].n} aufheben">${pic(g.i)}<span>${I[g.i].n}</span>${g.q>1?`<b>${g.q}</b>`:''}</button>`).join('');
  if(L.length&&!S.hebT){S.hebT=1;say('Tippe an, was du aufheben willst')}}};
$('heb').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();e.stopPropagation();if(paused||dead)return;if(b.dataset.h==='*')return void HEB.alles();const g=HEB.liste().find(g=>g.i===b.dataset.h);if(g)HEB.nimm(g)});
// Tastatur und Knopf: Ist sonst nichts zu tun, hebt dieselbe Taste das Nächste auf
{const i0=interact;interact=function(...a){if(!context()){const g=HEB.liste()[0];if(g)return HEB.nimm(g)}return i0.apply(this,a)}}
