// Restlicht: Ofen, Metall, Werkbank Stufe 2 mit Bauplänen, Verwerter, verstrahltes Kraftwerk, Stahltresor
'use strict';
// ---------- Kraftwerk nachträglich in jede Welt setzen, auch in alte Stände ----------
// Sucht einen freien Platz, an dem nichts Gebautes, kein Wasser, keine Straße und kein anderer Ort liegt.
function nachbau(){if(S.wo||!S.over||S.over.kw)return;const z=S.over,W=z.w,r=RNG((S.seed^0x4b57)>>>0),HX=10,HY=9;let ort=null;
  const tabu=new Set((S.graves||[]).filter(g=>!g[0]).map(g=>g[1]));if(S.air)tabu.add(S.air.i);if(S.lag){tabu.add(S.lag.i);tabu.add(S.lag.f)}if(P&&P.bed!=null)tabu.add(P.bed);
  for(let t=0;t<9000&&!ort;t++){const eng=t<5000?12:4,x=r.i(22,138),y=r.i(22,138),d=hyp(x-80,y-84);if(d<24||hyp(x-80,y-80)>64||z.poi.some(p=>hyp(p.x-x,p.y-y)<p.r+eng))continue;if(!S.wo&&!S.in&&P&&Math.abs(P.x/T-x)<HX+3&&Math.abs(P.y/T-y)<HY+3)continue;let ok=1;
    for(let b=-HY;b<=HY&&ok;b++)for(let a=-HX;a<=HX;a++){const i=(y+b)*W+x+a,g=z.g[i],o=O[z.o[i]];if(g===G.WATER||(g===G.ROAD&&t<7000)||g===G.CONC||g===G.WOOD||(o&&(o.st||o.box||o.use||o.wall))||(S.fl&&S.fl[i]!=null)||tabu.has(i)||(S.ups||[]).some(u=>u.g[i]!==G.VOID)){ok=0;break}}
    if(ok)ort=[x,y]}
  z.kw=ort?1:2;const at=(x,y)=>y*W+x,frei=(x,y,id)=>{const i=at(x,y);if(!z.o[i]&&z.g[i]!==G.WATER){z.o[i]=OID[id];return true}return false};
  // Verwerter an der Tankstelle, dort ist es nicht verstrahlt
  const ga=z.poi.find(p=>p.k==='gas');if(ga){let f=0;for(let k=0;k<200&&!f;k++){const x=ga.x+r.i(-5,7),y=ga.y+r.i(1,5);if([0,1,-1].every(a=>!z.o[at(x+a,y)]&&!z.o[at(x+a,y+1)]))f=frei(x,y,'verwerter')}}
  if(!ort)return;const[X,Y]=ort,put=(a,b,id)=>{z.o[at(X+a,Y+b)]=id?OID[id]:0};
  z.gone=z.gone.filter(e=>Math.abs(e[0]%W-X)>HX||Math.abs((e[0]/W|0)-Y)>HY);
  for(let b=-HY;b<=HY;b++)for(let a=-HX;a<=HX;a++){const i=at(X+a,Y+b),rand=Math.max(Math.abs(a)/HX,Math.abs(b)/HY);delete z.hp[i];if(rand<.82)z.o[i]=0;else if(r()<.6)z.o[i]=0;if(rand<.86||r()<.4)z.g[i]=r()<.12?G.DIRT:G.CONC}
  // Zaun mit breiten Lücken, damit man überall hineinkommt
  for(let a=-9;a<=9;a++)for(const b of[-8,8])if(Math.abs(a)>2&&r()>.3)put(a,b,'fence');for(let b=-7;b<=7;b++)for(const a of[-9,9])if(Math.abs(b)>2&&r()>.3)put(a,b,'fence');
  // Halle links mit Stahltresor
  for(let b=-6;b<=1;b++)for(let a=-8;a<=0;a++){const ra=a===-8||a===0||b===-6||b===1;if(ra)put(a,b,r()<.18?'rwin':'rwall')}
  for(const[a,b]of[[-4,1],[-3,1],[0,-2],[0,-3]])put(a,b,0);
  put(-6,-5,'stahlt');put(-3,-5,'server');put(-2,-5,'server');put(-7,-2,'labor');put(-7,-1,'labor');put(-5,-2,'strahlf');put(-1,-5,'labor');
  // Kühltürme rechts: ein großes Bild, drum herum unsichtbar fest
  for(const[a,b]of[[4,-2],[7,2]]){for(let q=-1;q<=1;q++){put(a+q,b,'sperr');put(a+q,b-1,'sperr')}put(a,b,'kuehlturm')}
  for(const[a,b]of[[2,4],[-6,4],[5,5],[-1,6],[3,-6]])put(a,b,'strahlf');for(const[a,b]of[[-7,6],[7,6],[1,-7]])put(a,b,'mil');put(-3,4,'car');put(5,7,'barrel');put(-5,6,'sandbag');put(-4,6,'sandbag');put(0,3,'sign');
  z.poi.push({k:'kraft',x:X,y:Y,r:11,n:'Kraftwerk'})}
// Neue Ziele kommen vor dem Meer. Wer schon weiter ist, springt einmal zurück, und Erledigtes wird still übersprungen.
// Umbenannte Ziele: Erledigtes und Gewähltes steht mit dem alten Namen im Spielstand
const ZNEU={'Besiege die Brutmutter':'Besiege die alte Bärin','Hole den Frostkristall aus der Station':'Hole das Kühlmittel aus der Station','Besiege den Aschefürsten':'Besiege den Brandmeister'};
function zielUmzug(){if(S.zd&&S.zd.some(n=>ZNEU[n]))S.zd=S.zd.map(n=>ZNEU[n]||n);if(ZNEU[S.zw])S.zw=ZNEU[S.zw];if((S.qv||0)>=15)return;if((S.qv||0)<3&&(S.q>12||(S.qv>=1&&S.q>=12))){S.q=12;while(S.q<Q12.length){const[a,b]=Q12[S.q][1]();if(a<b)break;S.q++}}
  // Erledigtes nach Namen merken, vorn anfangen und still überspringen
  const alt=(S.qv||0)<4?Q12:S.qv<5?Q13:S.qv<6?Q14:S.qv<7?Q15:S.qv<8?Q16:S.qv<9?Q17:S.qv<10?Q18:S.qv<11?Q19:S.qv<12?Q20:S.qv<13?Q21:S.qv<14?Q22:Q23;if(S.q>6){const z=S.zd=[...new Set([...(S.zd||[]),...alt.slice(0,S.q).map(q=>q[0])])];S.q=0;while(S.q<Q.length){if(!z.includes(Q[S.q][0])){const[a,b]=Q[S.q][1]();if(a<b)break}S.q++}}S.qv=15}

// ---------- Strahlung ----------
let radT=0;
function strahlung(dt){P.rad=P.rad||0;const p=!S.wo&&!S.in&&S.over.poi.find(p=>p.k==='kraft'),d=p?hyp(p.x*T+8-P.x,p.y*T+8-P.y)/T:99,an=p&&d<p.r+1?clamp((p.r+1-d)/6,.25,1):0,s=P.arm&&I[P.arm].rad||0;
  if(an>0){if(!S.kwS){S.kwS=1;UI.big('Kraftwerk','Strahlung! Ohne Schutzanzug kannst du nur kurz bleiben')}P.rad=Math.min(100,P.rad+an*3.2*(1-s)*dt);if((radT-=dt)<=0){radT=lerp(.9,.12,Math.min(1,an*(1-s*.7)))*(.6+Math.random()*.8);SND.fx('geiger')}}
  else P.rad=Math.max(0,P.rad-1.6*dt);
  if(P.rad>40){P.hp-=(P.rad-40)*.045*dt;UI.bars=1;if(P.hp<=0){P.rad=0;die('Strahlung')}}}

// ---------- Ofen: arbeitet mit der Spielzeit weiter, auch im Schlaf und wenn du weg bist ----------
let ofenS=null,ofT=0;const SEK=5; // Sekunden je Barren
function ofenTakt(dt){if((ofT+=dt)<1)return;ofT=0;const d=ofenS==null?0:S.t-ofenS;ofenS=S.t;if(!(d>0)||d>3||S.in)return;for(const z of[S.over,...(S.ups||[])])onZ(z,()=>{for(const k in z.box){const i=+k,id=O[z.o[i]]&&O[z.o[i]].id;if(id!=='ofen'&&id!=='ofena')continue;const l=z.box[i],e=l.find(q=>q.i==='erz'),h=l.find(q=>q.i==='holz'),kl=l.find(q=>q.i==='kohle'),ks=S.ok=S.ok||{},kr=()=>ks[k]||0;
    if(e&&(h||kl||kr()>0)){S.of=S.of||{};let n=(S.of[k]||0)+d*DAY/SEK;const br=kr()+(kl?kl.q*4:0),m=Math.min(Math.floor(n),e.q,br||h?.q||0);n=Math.min(1,n-m);S.of[k]=n;if(m){e.q-=m;if(br){let r=kr()-m;while(r<0){kl.q--;r+=4}ks[k]=r}else h.q-=m;z.box[i]=l.filter(q=>q.q>0);let rest=m;for(const q of z.box[i])if(q.i==='metall'&&q.q<99){const a=Math.min(rest,99-q.q);q.q+=a;rest-=a}if(rest)z.box[i].push({i:'metall',q:rest});S.st.guss=(S.st.guss||0)+m;quest();if(UI.p==='box'&&UI.arg===i&&Z===z)UI.render()}}
    const an=z.box[i].some(q=>q.i==='erz')&&(kr()>0||z.box[i].some(q=>q.i==='holz'||q.i==='kohle'));if(an!==(id==='ofena'))setObj(i,an?'ofena':'ofen')}})}
const istOfen=i=>['ofen','ofena'].includes(O[Z.o[i]]?.id);
function ofenFuellen(i){const l=Z.box[i];let n=0;for(const[k,w]of[['erz',99],cnt('kohle')?['kohle',40]:['holz',99]]){const da=l.filter(q=>q.i===k).reduce((a,q)=>a+q.q,0),q=Math.min(w-da,cnt(k));if(q>0){take(k,q);const e=l.find(o=>o.i===k);if(e)e.q+=q;else l.push({i:k,q});n+=q}}UI.toast(n?'Eingelegt. Der Ofen schmilzt von selbst weiter.':'Du brauchst Erz und dazu Holz oder Kohle')}

// ---------- Baupläne: Stufe-2-Rezepte erst erforschen ----------
// r.frei: Baupläne, die es in älteren Ständen noch nicht gab. Dort bleiben sie frei, nur neue Welten (S.tbv) erforschen sie
const gelernt=r=>r.auf?bauFrei(r.auf):!r.bp||!!(S.bp&&S.bp[r.o])||!!r.frei&&(!!S.tp||!S.tbv);
function erforsche(r){return techLern(r.o)}

// ---------- Verwerter ----------
const KEINWERT=['brocken','fackel','axt','hacke','keule','speer'];
function wert(id){if(KEINWERT.includes(id))return{schrott:1};const r=REC.find(r=>r.o===id),w={};if(r){for(const k in r.c)if(['schrott','metall','titan','leder','stoff','obsidian'].includes(k)){const n=Math.floor(r.c[k]*.4);if(n)w[k]=n}}else{const s=I[id].r||0;w.schrott=8+s*8;if(s>1)w.metall=s*3;if(s&&I[id].k==='gun')w.teile=s}if(!Object.keys(w).length)w.schrott=2;return w}
let verwertbar=()=>P.inv.map((e,s)=>({e,s})).filter(({e})=>e&&['wep','gun','tool','arm','kl'].includes(I[e.i].k));
function verwHTML(){const l=verwertbar();return UI.head('Verwerter')+'<div class="list"><p>Zerlegt Waffen, Werkzeug und Rüstung in Rohstoffe.</p>'+(l.length?l.map(({e,s})=>`<button class="rec" data-a="verw:${s}" style="--r:${RAR[I[e.i].r||0]}">${pic(e.i,'l')}<span><b>${I[e.i].n}</b><small>Zerlegen gibt:</small></span><span class="cost">${Object.entries(wert(e.i)).map(([k,n])=>`<em>${pic(k)}${n}</em>`).join('')}</span></button>`).join(''):'<p>Du hast nichts zum Zerlegen dabei.</p>')+'</div>'}
function verwerte(s){const e=P.inv[s];if(!e||!['wep','gun','tool','arm','kl'].includes(I[e.i].k))return;const w=wert(e.i);if(--e.q<=0)P.inv[s]=null;for(const k in w)add(k,w[k]);SND.fx('metal');UI.toast(I[e.i].n+' zerlegt');SAVE.now(S)}

// ---------- Stahltresor: nur mit Sprengsatz ----------
function tresorTun(i){if(!cnt('spreng')){SND.fx('no');return say('Dicker Stahl. Dafür brauchst du einen Sprengsatz.')}if(TEL.some(t=>t.tr))return;take('spreng',1);const x=(i%Z.w)*T+8,y=(i/Z.w|0)*T+10,z=Z;say('Zündschnur brennt. Weg hier!');SND.fx('chain');
  TEL.push({tr:1,k:'circ',x,y,r:58,l:3.2,max:3.2,f(){if(Z!==z||Z.o[i]!==OID.stahlt)return;SND.fx('thunder');SND.fx('slam');shake=16;for(let k=0;k<60;k++)part(x+Math.random()*40-20,y+Math.random()*30-15,['#ffe08a','#ff7a2e','#6b665c'][k%3],120,.9);LTS.push({x,y,r:190,l:.35,c:'#ffb060'});hundKnall(x,y,64,160);for(const e of E)if(hyp(e.x-x,e.y-y)<64)hurtMob(e,160,(e.x-x)*3,(e.y-y)*3);if(hyp(P.x-x,P.y-y)<58)hurt(70,x,y,'die eigene Sprengung');setObj(i,'stahlo');delete Z.box[i];delete Z.bt[i];S.kwT=S.t;S.kwI=i;S.st.tresor=(S.st.tresor||0)+1;for(const e of E)e.st='chase';UI.big('Tresor offen','Der Knall lockt alles in der Nähe an');xp(40);quest();SAVE.now(S)}})}
// Nach vier Tagen ist der Tresor wieder verschlossen und neu gefüllt
function tresorTakt(){if(S.kwT!=null&&!S.wo&&!S.in&&S.t-S.kwT>4&&!UI.p&&S.over.o[S.kwI]===OID.stahlo&&hyp((S.kwI%S.over.w)*T-P.x,(S.kwI/S.over.w|0)*T-P.y)>330){onZ(S.over,()=>{delete Z.box[S.kwI];delete Z.bt[S.kwI];setObj(S.kwI,'stahlt')});S.kwT=null}}
// Landmine
function mine(e){const i=idx(tx(e.x),tx(e.y));if(Z.o[i]!==OID.mine)return;const x=(i%Z.w)*T+8,y=(i/Z.w|0)*T+8;delete Z.hp[i];setObj(i,0);SND.fx('slam');shake=Math.max(shake,8);LTS.push({x,y,r:110,l:.18,c:'#ffb060'});for(let k=0;k<26;k++)part(x,y,['#ffe08a','#ff7a2e','#6b665c'][k%3],90,.7);for(const q of E)if(q.hp>0&&!q.m.prey&&hyp(q.x-x,q.y-y)<44)hurtMob(q,110,(q.x-x)*4,(q.y-y)*4)}
function technikTakt(dt){strahlung(dt);if(dead)return;ofenTakt(dt);tresorTakt()}

// ---------- Bilder ----------
function technikBilder(){
  const of=v=>{const c=cv(22,30);blobs(c,[[11,18,9,10],[11,9,6,6]],['#4a4540','#6b645c','#8b8378','#aaa294'],7,.35);R(c,8,2,6,5,'#4a4540');R(c,9,1,4,2,'#2b2723');for(const[x,y]of[[4,14],[13,12],[6,22],[15,20],[9,10]])R(c,x,y,4,1,'#3d3833');R(c,6,18,10,8,'#2b2024');R(c,7,17,8,1,'#2b2024');if(v){R(c,7,20,8,6,'#e2562a');R(c,8,21,6,5,'#ffb545');R(c,10,22,2,4,'#fff0b0')}else R(c,7,24,8,2,'#4b3a34');return withShadow(outline(c),9,2)};
  SP.ofen=[of(0)];SP.ofena=[of(1)];
  SP.bench2=[(()=>{const c=cv(24,28);R(c,2,12,20,5,'#6d7279');R(c,2,12,20,1,'#b9bec4');R(c,3,17,3,9,'#454c55');R(c,18,17,3,9,'#454c55');R(c,7,20,10,3,'#5d6570');R(c,3,4,18,6,'#2f4a5a');R(c,3,4,18,1,'#58c8ff');for(let k=0;k<5;k++)R(c,5+k*3,6+k%2*2,2,1,'#9fe4ff');R(c,4,9,4,4,'#8b9198');R(c,15,8,5,5,'#c98443');R(c,16,9,3,1,'#ffcf5a');line(c,10,11,14,8,'#e0b23c',1);return withShadow(outline(c),11,2)})()];
  SP.verwerter=[(()=>{const c=cv(28,32);R(c,3,10,22,18,'#4f6a55');R(c,3,10,22,2,'#7f9a80');R(c,3,10,2,18,'#6d8a70');R(c,23,10,2,18,'#37493b');R(c,6,3,16,8,'#3a4048');R(c,5,2,18,2,'#6d7279');for(let k=0;k<5;k++)R(c,7+k*3,5,2,5,k%2?'#a9aeb2':'#6d7279');R(c,7,15,10,7,'#1b1a1f');for(let k=0;k<3;k++)R(c,8,16+k*2,8,1,'#58c8ff');R(c,19,15,3,3,'#d8483a');R(c,19,20,3,3,'#8ff0a0');R(c,7,24,14,3,'#2b3a30');for(let k=0;k<5;k++)R(c,7+k*3,24,2,1,'#e8c45a');return withShadow(outline(c),12,2)})()];
  SP.strahlf=[(()=>{const c=cv(18,22);R(c,4,4,10,15,'#c9a42e');R(c,5,4,2,15,'#f0d060');R(c,12,4,2,15,'#8f7220');R(c,4,8,10,1,'#8f7220');R(c,4,14,10,1,'#8f7220');R(c,4,3,10,3,'#8fe05a');R(c,6,3,5,1,'#e2ffb0');R(c,8,10,2,2,'#1b1a1f');R(c,6,9,2,1,'#1b1a1f');R(c,10,9,2,1,'#1b1a1f');R(c,8,12,2,1,'#1b1a1f');R(c,13,6,1,8,'#8fe05a');return withShadow(outline(c),7,2)})()];
  SP.kuehlturm=[(()=>{const c=cv(66,92);for(let y=0;y<84;y++){const q=y/83,w=20+Math.pow(Math.abs(q-.32)*1.45,2)*13|0;for(let x=-w;x<=w;x++){const l=1-(x+w)/(w*2)*.62+(hash(x+33,y>>1,61)-.5)*.07,st=((y+60)%14===0?.86:1)*(y<4?1.12:1);let k=mul('#b4b0a6',l*st);if(y>58&&y<70){k=mul((x+90)%16<8?'#b8442f':'#d8d2c2',l)}if(hash(x>>1,0,62)>.86&&y>6&&y<12+hash(x>>1,1,62)*34)k=mul('#7d7468',l);R(c,33+x,3+y,1,1,k)}}for(let x=-23;x<=23;x++)for(let y=-3;y<=3;y++)if((x/23)**2+(y/3.2)**2<1)R(c,33+x,5+y,1,1,y<0?'#2b2a2e':'#45434a');for(let k=0;k<5;k++)R(c,13+k*9,82,5,6,'#2b2a2e');return withShadow(outline(c),29,4)})()];
  const tr=v=>{const c=cv(24,28);R(c,2,4,20,21,'#5d6570');R(c,2,4,20,2,'#a8b1bb');R(c,2,4,2,21,'#7f8893');R(c,20,4,2,21,'#383e47');if(v){R(c,5,8,14,14,'#15141a');R(c,6,17,5,4,'#e0b23c');R(c,12,18,5,3,'#58c8ff');R(c,3,7,3,3,'#2b2024');R(c,17,5,4,3,'#2b2024')}else{R(c,5,8,14,14,'#7d8793');R(c,5,8,14,1,'#c0c7cd');for(let a=0;a<16;a++){const q=a/16*TAU;R(c,11.5+Math.cos(q)*4|0,14.5+Math.sin(q)*4|0,1,1,'#383e47')}line(c,8,15,15,15,'#e0b23c',1);line(c,11,11,11,18,'#e0b23c',1);R(c,17,10,1,3,'#383e47');R(c,17,17,1,3,'#383e47')}return withShadow(outline(c),10,2)};
  SP.stahlt=[tr(0)];SP.stahlo=[tr(1)];
  SP.labor=[(()=>{const c=cv(20,24);R(c,2,5,16,16,'#d5d8d4');R(c,2,5,16,2,'#ffffff');R(c,16,5,2,16,'#9aa3a8');R(c,2,12,16,1,'#8b9198');R(c,8,8,4,2,'#6d7279');R(c,8,15,4,2,'#6d7279');R(c,4,1,3,4,'#8fe05a');R(c,5,1,1,3,'#e2ffb0');R(c,11,2,4,3,'#58c8ff');return withShadow(outline(c),8,2)})()];
  SP.mine=[(()=>{const c=cv(16,14);blobs(c,[[8,8,6,4]],['#33392a','#4f5a34','#6f7c4a'],3,.2);R(c,7,5,3,2,'#d8483a');R(c,7,5,1,1,'#ff9a8a');return outline(c)})()]}
function technikSymbole(mk){
  mk('erz',c=>{blobs(c,[[8,9,6,5]],['#3f434b','#5d626c','#838994'],5,.5);for(const[x,y]of[[5,7],[9,6],[11,10],[7,11]]){R(c,x,y,2,2,'#c97a3a');R(c,x,y,1,1,'#ffb878')}});
  mk('metall',c=>{for(const[x,y]of[[1,9],[7,9],[4,4]]){R(c,x,y,8,4,'#8f979f');R(c,x+1,y-1,7,2,'#d5dce2');R(c,x,y+3,8,1,'#5d6570')}});
  mk('spreng',c=>{for(const x of[3,7,11]){R(c,x,5,3,9,'#c8452f');R(c,x,5,1,9,'#ef6a58');R(c,x,5,3,1,'#f0d0a0')}R(c,3,8,11,2,'#2b2024');line(c,8,4,12,1,'#c9b796',1);R(c,12,0,2,2,'#ffcf5a')});
  mk('jod',c=>{R(c,5,2,6,3,'#f4efe2');R(c,4,5,8,9,'#c98434');R(c,5,5,2,9,'#eaa85a');R(c,4,8,8,4,'#f4efe2');R(c,7,9,2,2,'#1b1a1f')});
  mk('karab',c=>{line(c,2,13,6,10,'#6b4424',3);line(c,6,10,14,3,'#454c55',2);line(c,6,9,13,3,'#8f979f',1);R(c,8,9,2,4,'#2b2f38');R(c,9,5,2,2,'#c98443')});
  const arm=(a,b,d,e)=>c=>{R(c,4,3,8,10,a);R(c,2,3,3,6,a);R(c,11,3,3,6,b);R(c,4,3,2,10,d);R(c,6,3,4,2,'#22252b');R(c,5,9,6,1,b);R(c,6,6,4,2,e)};mk('schutz',arm('#e0b23c','#a67c1f','#ffe08a','#1b1a1f'));mk('platten',arm('#5d6570','#383e47','#a8b1bb','#c98443'))}
function technikFiguren(){for(const[n,q]of[[8,{coat:'#e0b23c',coat2:'#a67c1f',coat3:'#ffe08a',cap:0,helm:'#e0b23c',helm2:'#a67c1f',helm3:'#ffe08a',visor:'#58e0ff',scarf:'#1b1a1f',pants:'#c99a2e',pants2:'#94701f',boot:'#22252b',plate:'#d2a434',plate3:'#ffe9a8'}],[9,{coat:'#4a4f57',coat2:'#33373e',coat3:'#6d7580',cap:0,helm:'#7d8590',helm2:'#4b525b',helm3:'#c0c7cd',visor:'#ff9a42',scarf:'#8a4f2c',plate:'#8f979f',plate3:'#dfe5ea'}]])makeSet('p'+n,Object.assign({},PAL.p0,q))}
