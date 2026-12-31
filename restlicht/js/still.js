// Restlicht: eine ruhige Insel. Kein Patrouillenhubschrauber, kein Spähpanzer, keine Bosse.
// Wer auf jemanden schießt, bekommt es mit ihm zu tun und höchstens mit einem direkt daneben, nicht mit allen.
'use strict';
const STL={
  // Was früher ein Boss war: im Bunker steht jetzt ein gewöhnlicher Bewaffneter, der Rest fehlt ganz
  STATT:{boss:'schuetze',brutm:null,hueter:null,steiger:null,koloss:null,fuerst:null,arzt:null,yeti:null},
  // Alte Stände: Bosse aus gespeicherten Räumen nehmen, verschlossene Tore öffnen
  // Erst nach dem Betreten ist der neue Raum geladen
  raum(){if(!Z||!Z.mobs)return;Z.mobs=Z.mobs.filter(m=>this.STATT[m.k]!==null);const alt=E.filter(e=>e.k in this.STATT);E=E.filter(e=>!(e.k in this.STATT));
    for(const m of Z.mobs)if(this.STATT[m.k]){m.k=this.STATT[m.k];delete m.hp}for(const e of alt)if(this.STATT[e.k])spawn(this.STATT[e.k],e.x,e.y,e.src)},
  tor(){if(S.in===3&&Z.tf&&!Z.auf&&(Z.za==='hueter'||Z.za==='jagd'))tOffen()},
  // Der Nächste, der es wirklich mitbekommt: nah dran und mit freiem Blick auf den Getroffenen
  helfer(e,ok,r=90){let b=null,bd=r;for(const o of E){if(o===e||o.hp<=0||(o.z||0)!==(e.z||0)||!ok(o))continue;const d=hyp(o.x-e.x,o.y-e.y);if(d<bd&&los(o.x,o.y-4,e.x,e.y-4)){bd=d;b=o}}return b},
  kampf(e){return E.filter(o=>o!==e&&o.hp>0&&o.zo&&hyp(o.x-e.x,o.y-e.y)<320).length}};
// ---------- Hubschrauber und Panzer ----------
patrTakt=function(){PHB=null};panzerTakt=function(){for(const e of E)if(e.k==='spzr')e.gone=1};
{const e0=enter;enter=function(...a){const r=e0.apply(this,a);try{STL.raum();STL.tor()}catch(e){reportError(e)}return r}}
// ---------- Ereignisse: selten und einzeln ----------
EVG.pause=420;horde=function(){WE().hD=dayNo()};
{const n0=notruf;notruf=function(...a){const v=S.not;if(!v&&dayNo()<5&&!EVG.helf)return;n0.apply(this,a);if(!v&&S.not){S.not.q=1;S.notN=dayNo()+7}}}
{const s0=BEG.streit;BEG.streit=function(...a){if(S.t<4)return null;const r=s0.apply(this,a);this.k=1100+Math.random()*700;return r};
 const t0=FERNK.ueberfall;FERNK.ueberfall=function(...a){const r=t0.apply(this,a);this.t=1300+Math.random()*900;return r}}
// ---------- Wachen: jeder kämpft für sich ----------
{const ruf=WARN.los;WARN.zorn=function(e){const los1=o=>{o.zo=1;o.heim=0;o.st='chase';o.sv=0;o.cd=Math.max(o.cd,.9+Math.random()*.6)};const allein=!STL.kampf(e);los1(e);
   if(allein){const h=STL.helfer(e,o=>this.ist(o)&&!o.zo);if(h)los1(h)}MS.sag(e,ruf[Math.random()*ruf.length|0])};
 // Sind schon zwei im Gefecht, bleibt der Rest auf seinem Posten, solange ihn niemand trifft
 const z0=WARN.zorn;WARN.zorn=function(e){if(!e.zo&&!e.tr&&e.hp>=e.max&&STL.kampf(e)>=2){e.wz=0;return}e.tr=0;z0.call(this,e)};
 const t0=WARN.takt;WARN.takt=function(e,dt){if(e.hp<(e.whp??e.max))e.tr=1;const r=t0.call(this,e,dt);if(!r&&!e.zo&&!(Math.abs(e.kx)+Math.abs(e.ky)>3)){e.st='idle';return true}return r}}
// ---------- Überlebende: nur der Angegriffene, bei einem Raid die Leute aus dieser Basis ----------
MS.wut=function(m,n=1,ruf){const e0=this.e.get(m.id),raid=!!ruf||n>=2;for(const q of this.bande(m)){const e=this.e.get(q.id),da=e&&e.hp>0,ich=q===m;
    const mit=ich||raid&&da&&hyp(e.x-P.x,e.y-P.y)<330||da&&e0&&e0!==e&&hyp(e.x-e0.x,e.y-e0.y)<90&&los(e.x,e.y-4,e0.x,e0.y-4);
    if(mit||raid){q.gr=Math.min(9,q.gr+n);q.ve=Math.max(0,q.ve-3)}if(mit&&da)this.boese(e)}
  if(ruf&&!(this.rT>S.play)){this.rT=S.play+8;UI.toast(ruf)}};
// ---------- Lärm lockt Tiere und Infizierte, aber keine Menschentraube ----------
KUG.ruft=function(w){const r=this.LAUT[w.id];if(!r||w.leise)return;for(const e of E)if(e.st==='idle'&&e.hp>0&&e.ms==null&&!e.m.prey&&!e.m.mensch){const d=hyp(e.x-P.x,e.y-P.y);if(d>=230&&d<r&&Math.random()<.35)e.st='chase'}};
laerm=function(x,y){const l=E.filter(e=>e.st==='idle'&&e.hp>0&&e.ms==null&&!e.m.prey&&!e.m.sea).map(e=>[hyp(e.x-x,e.y-y),e]).filter(q=>q[0]<260).sort((a,b)=>a[0]-b[0]);for(const[,e]of l.slice(0,2))e.st='chase'};
// ---------- Ziele, Aufträge und Abzeichen ohne Bosse. Die Zähler bleiben, Erledigtes bleibt erledigt ----------
{const NEU=[['Besiege den Wärter im Bunker','Öffne den Tresor im Bunker','Die rote Kiste enthält die Zugangskarte'],
  ['Besiege den Brandmeister','Hole die Brennerdüse aus dem Krater','Sie liegt bei der alten Löschausrüstung mitten im Krater'],
  ['Besiege die alte Bärin','Finde den Rucksack des Bergmanns','Er liegt tief in der Mine'],
  ['Zerstöre den Spähpanzer','Räume einen bewachten Ort leer','Sechs Bewaffnete insgesamt. Einer nach dem anderen, aus der Deckung']];
 for(const[a,n,h]of NEU){ZNEU[a]=n;for(const q of Q)if(q[0]===a){q[0]=n;q[2]=h;if(a.includes('Spähpanzer'))q[1]=()=>S.st.panz?[1,1]:[Math.min(6,S.st.wach||0),6]}}
 for(const k in ZNEU)for(let n=0;n<5&&ZNEU[ZNEU[k]];n++)ZNEU[k]=ZNEU[ZNEU[k]];
 for(const k of KAP)k.z=k.q.map(q=>q[0]);BOGZ.alt=BOGZ.alt.map(n=>ZNEU[n]||n);
 for(const q of GAUF){if(q[1]==='boss'){q[0]='Öffne den Tresor im Bunker'}else if(q[1]==='brut'){q[0]='Finde den Rucksack des Bergmanns';q[3]='Tief in der Mine'}else if(q[1]==='panz'){q[0]='Besiege 3 Bewaffnete';q[1]='wach';q[2]=3;q[3]='An bewachten Orten';q[4]=''}}
 const T={panz:['Raider','fremde Basen geraidet',()=>Math.max(ZA('panz'),ZA('fbraid'))],phub:['Gefechtserfahren','Bewaffnete besiegt',()=>Math.max(ZA('phub'),Math.floor(ZA('wach')/5))],brut:['Bergmann','Rucksäcke in der Mine gefunden',()=>ZA('brut')]};
 for(const e of ERF)if(T[e[0]])[e[2],e[3],e[4]]=T[e[0]]}
// Tresor und Rucksack zählen beim ersten Öffnen, wie früher der Sieg
{const b0=openBox;openBox=function(i,o){const neu=o.id==='bchest'&&S.in===1&&!Z.won||o.id==='hnest'&&!Z.brO;const r=b0(i,o);if(neu&&UI.p==='box'){if(o.id==='bchest'){Z.won=1;S.st.boss=(S.st.boss||0)+1}else{Z.brO=1;S.st.brut=(S.st.brut||0)+1}quest();SAVE.now(S)}return r}}
// ---------- Namen und Texte ohne Bosse ----------
Object.assign(I.waechter||{},{n:'Bunkerweste'});Object.assign(I.stachel||{},{d:'Aus dem Rucksack eines Bergmanns. Das Gift wirkt nach.'});
Object.assign(I.tkrone||{},{n:'Steigerhelm',d:'Kopf. 15 % weniger Schaden, und die Lampe leuchtet dir den Weg.'});O[OID.tschatz].n='Kiste der Bergrettung';
