// Restlicht: Kochherd. Bis zu vier Zutaten in den Topf, neue Gerichte entdecken, jedes gibt für ein paar Minuten einen Vorteil.
// P.mahl={k:Wirkung,g:Gericht,t:Sekunden}, S.kb={Gericht:1} entdeckt. Im Topf Liegendes bleibt bis zum Kochen im Rucksack.
'use strict';
const MAHL={kraft:'20 % mehr Schaden',tempo:'10 % schneller laufen',atem:'Ausdauer kommt viel schneller zurück',zaeh:'15 % weniger Schaden',heil:'Heilt laufend',xp:'25 % mehr Erfahrung',warm:'Hält auch in Nässe und Schnee warm',satt:'Halb so schnell hungrig und durstig',abbau:'50 % schneller abbauen',nacht:'Du siehst nachts weiter',see:'Schneller und länger bei Atem',fest:'Von allem etwas'};
const GER=[
 ['omel','Pilzomelett',{ei:2,pilz:1},'tempo',36,4,10,'Aus dem Hühnerstall, dazu etwas aus dem Wald.'],
 ['maisb','Maisbrot',{mais:2,weizen:2},'satt',55,0,6,'Alles vom Feld, zu gleichen Teilen.'],
 ['honigb','Honigbraten',{fleisch:2,honig:1},'zaeh',52,0,16,'Viel Fleisch und etwas Süßes.'],
 ['beerb','Beerengrütze',{beere:3,honig:1},'heil',34,14,12,'Drei Handvoll vom Strauch, eine von den Bienen.'],
 ['fischs','Fischsuppe',{fisch:2,pilz:1,wasser:1},'atem',44,30,12,'Zwei aus dem Wasser, dazu Wasser und ein Hut aus dem Wald.'],
 ['jagdt','Jägertopf',{fleisch:2,pilz:1,mais:1},'kraft',62,6,14,'Beute, Wald und Feld in einem Topf.'],
 ['nachtt','Nachttrunk',{wasser:1,beere:2,honig:1},'nacht',10,55,6,'Ein süßes Getränk mit Beeren.'],
 ['pfannk','Pfannkuchen',{weizen:2,ei:1,beere:1},'xp',50,4,10,'Mehl, Ei und Obst.'],
 ['bergp','Bergmannspastete',{weizen:2,fleisch:1,pilz:1},'abbau',62,0,10,'Teig, gefüllt mit Fleisch und Pilz.'],
 ['wintt','Wintereintopf',{fleisch:1,mais:1,weizen:1,wasser:1},'warm',60,24,14,'Fleisch, beide Sorten vom Feld und Wasser.'],
 ['kokosf','Kokosfisch',{fisch:2,kokos:1},'see',48,18,12,'Nur auf der Palmeninsel zu Hause.'],
 ['muscht','Muscheltopf',{muschel:2,minze:1,wasser:1},'zaeh',46,26,14,'Zwei vom Strand, ein grünes Kraut und Wasser.'],
 ['kraeutp','Kräuterpfanne',{ei:2,pilz:1,minze:1},'heil',44,8,16,'Wie ein Omelett, nur mit etwas Grünem dazu.'],
 ['festm','Festmahl',{fleisch:1,fisch:1,ei:1,honig:1},'fest',85,20,40,'Aus Wald, Meer, Stall und Bienenstock je das Beste.']];
const GERI=Object.fromEntries(GER.map(g=>[g[0],g])),ZUT=['fleisch','fisch','ei','pilz','beere','mais','weizen','honig','kokos','minze','muschel','wasser'],ZF={fleisch:16,fisch:14,ei:12,pilz:9,beere:8,mais:12,weizen:9,honig:14,kokos:12,minze:5,muschel:10,wasser:1};
GER.forEach(([k,n,,b,f,w,h],i)=>{I[k]={n,m:5,k:'eat',r:k==='festm'?3:i>6?2:1,f,w,h,mahl:b,d:MAHL[b]+(b==='fest'?', sieben Minuten lang.':', fünf Minuten lang.')}});
I.allerl={n:'Allerlei',m:5,k:'eat',f:30,w:10,h:4,d:'Sieht komisch aus, macht aber satt.'};
ob('herd',{n:'Kochherd',so:1,inn:1,hp:220,bd:{stein:16,schrott:12,metall:2},st:1,use:'koch',big:1,lt:[74,'#ff9a42'],d:'Vier Zutaten in den Topf: Jedes entdeckte Gericht gibt dir fünf Minuten lang einen Vorteil.'});
let TOPF=[],topfT=0,mhT=0;
const mahl=k=>P&&P.mahl&&P.mahl.t>0&&(P.mahl.k===k||P.mahl.k==='fest'||P.mahl.k==='see'&&(k==='tempo'||k==='atem'))?P.mahl.k==='fest'?.6:1:0;
const mahlS=()=>(1+.2*mahl('kraft'))*(1+.1*anh('kraft'))*(1+.12*runeN('kraft'))*tpZahl('aus');
const kocht=()=>{const c={};for(const z of TOPF)c[z]=(c[z]||0)+1;const n=Object.keys(c);return GER.find(g=>{const m=g[2],k=Object.keys(m);return k.length===n.length&&k.every(z=>m[z]===c[z])})||null};
const topfDa=()=>{const c={};for(const z of TOPF)c[z]=(c[z]||0)+1;return Object.keys(c).every(z=>hab(z)>=c[z])};
function kochen(){if(TOPF.length<2)return UI.toast('Leg mindestens zwei Zutaten in den Topf');if(!topfDa()){TOPF=[];return UI.toast('Dir fehlen Zutaten')}
  const g=kocht(),id=g?g[0]:'allerl';let fl=0;for(const z of TOPF){zahle(z,1);if(z==='wasser')fl++}if(fl)add('flasche',fl);add(id,1);TOPF=[];S.st.made[id]=(S.st.made[id]||0)+1;S.st.topf=(S.st.topf||0)+1;topfT=1.2;SND.fx('craft');SND.fx('eat');
  if(g&&!(S.kb=S.kb||{})[id]){S.kb[id]=1;S.st.koch=Object.keys(S.kb).length;SND.fx('quest');UI.big('Neues Gericht: '+g[1],MAHL[g[3]]);xp(20)}else UI.toast(I[id].n+' ist fertig');quest();SAVE.now(S)}
function topfRein(z){if(TOPF.length>=4)return UI.toast('Der Topf ist voll');if(hab(z)<=TOPF.filter(q=>q===z).length)return UI.toast('Mehr hast du nicht');TOPF.push(z)}
function kochTun(k,v){if(k==='kin')topfRein(v);else if(k==='kout')TOPF.splice(+v,1);else if(k==='kgo')kochen();else if(k==='krez'){const m=GERI[v][2];TOPF=[];for(const z in m)for(let n=0;n<m[z];n++)if(hab(z)>TOPF.filter(q=>q===z).length)TOPF.push(z);const n=Object.values(m).reduce((a,b)=>a+b,0);if(TOPF.length<n)UI.toast('Es fehlt noch '+Object.keys(m).filter(z=>hab(z)<m[z]).map(z=>I[z].n).join(' und '));$('sheet').scrollTop=0}}
function kochHTML(){TOPF=TOPF.filter((z,i)=>hab(z)>TOPF.slice(0,i).filter(q=>q===z).length);const g=kocht(),kb=S.kb||{},da=ZUT.filter(z=>hab(z)>0),voll=TOPF.length>1;
  return UI.head('Kochherd')+`<div class="koch"><section><div class="topf">${[0,1,2,3].map(i=>TOPF[i]?`<button class="slot" data-a="kout:${i}" aria-label="${I[TOPF[i]].n} herausnehmen">${pic(TOPF[i])}</button>`:'<span class="slot leer"></span>').join('')}<b>→</b><span class="slot erg"${g&&kb[g[0]]?` style="--r:${RAR[I[g[0]].r]}"`:''}>${g&&kb[g[0]]?pic(g[0]):`<i>${voll?'?':''}</i>`}</span></div>
  <p>${!TOPF.length?'Tippe unten auf Zutaten.':g&&kb[g[0]]?`<b>${g[1]}:</b> ${I[g[0]].d}`:voll?'Mal sehen, was daraus wird.':'Noch mindestens eine Zutat.'}</p><button class="go" data-a="kgo"${voll?'':' disabled'}>Kochen</button><button data-a="kfeu">Braten und abkochen</button>
  <h3>Zutaten</h3><div class="grid zut">${da.length?da.map(z=>`<button class="slot" data-a="kin:${z}" aria-label="${I[z].n}">${pic(z)}<b>${hab(z)-TOPF.filter(q=>q===z).length}</b></button>`).join(''):'<p>Du hast nichts zum Kochen dabei. Jage, angle, sammle Beeren und Pilze oder baue etwas an.</p>'}</div></section>
  <section><h3>Kochbuch <small>${Object.keys(kb).length} von ${GER.length}</small></h3><div class="list">${GER.map(q=>kb[q[0]]?`<button class="rec${Object.keys(q[2]).every(z=>hab(z)>=q[2][z])?'':' off'}" data-a="krez:${q[0]}" style="--r:${RAR[I[q[0]].r]}">${pic(q[0],'l')}<span><b>${q[1]}</b><small>${MAHL[q[3]]}</small></span><span class="cost">${UI.cost(q[2])}</span></button>`:`<div class="rec unb">${pic(q[0],'l dunkel')}<span><b>???</b><small>${q[7]}</small></span></div>`).join('')}</div></section></div>`}
// Wirkung beim Essen und Ablauf
function mahlEssen(i){const d=I[i];if(!d.mahl)return;P.mahl={k:d.mahl,g:i,t:d.mahl==='fest'?420:300};SND.fx('heal');num(P.x,P.y-24,d.n,'#ffcf5a');say(MAHL[d.mahl])}
function kuecheTakt(dt){anhTakt(dt);if(P.mahl){P.mahl.t-=dt;if(P.mahl.t<=0){say('Die Wirkung vom Essen ist vorbei');P.mahl=null}else if(mahl('heil')&&P.hp>0&&P.hp<100){P.hp=Math.min(100,P.hp+dt*1.3*mahl('heil'));UI.bars=1}}
  topfT=Math.max(0,topfT-dt);if((mhT-=dt)<=0){mhT=.28;for(const i of Z.live||[])if(Z.o[i]===OID.herd){const x=i%Z.w*T+8,y=(i/Z.w|0)*T;if(Math.abs(x-P.x)<200&&Math.abs(y-P.y)<200)FX.push({x:x-3+Math.random()*7,y:y-17,vx:Math.random()*4-2,vy:-11,c:['#e8eef0','#c9d3d6','#aeb9bd'][Math.random()*3|0],l:1.1+topfT,z:2,sm:1})}}}
const mahlChip=()=>P.mahl&&P.mahl.t>0?`<i class="y">${I[P.mahl.g].n} ${Math.floor(P.mahl.t/60)}:${String(Math.floor(P.mahl.t%60)).padStart(2,'0')}</i>`:'';
// ---------- Bilder ----------
function kuecheBilder(){SP.herd=[(()=>{const c=cv(26,36);R(c,3,17,20,15,'#3c4048');R(c,3,17,20,2,'#7d8590');R(c,3,19,20,1,'#555c66');R(c,3,31,20,1,'#1e2025');R(c,5,32,3,2,'#26282e');R(c,18,32,3,2,'#26282e');R(c,6,21,14,8,'#22242a');R(c,7,22,12,6,'#c9481f');R(c,8,24,10,4,'#ff9a2e');R(c,10,25,6,3,'#ffd76a');for(const x of[9,12,15])R(c,x,22,1,6,'#22242a');R(c,20,20,2,2,'#ffb545');
  R(c,20,2,4,15,'#4b505a');R(c,20,2,1,15,'#6d7580');R(c,19,1,6,2,'#7d8590');
  R(c,4,9,14,8,'#8a5236');R(c,4,9,2,8,'#b87850');R(c,16,9,2,8,'#633622');R(c,3,8,16,2,'#d3946a');R(c,5,8,12,1,'#c98a3a');R(c,7,8,2,1,'#e8c060');R(c,12,8,2,1,'#7fb04c');R(c,2,11,2,2,'#55301f');R(c,18,11,2,2,'#55301f');return withShadow(outline(c),10,3)})()]}
function kuecheSymbole(mk){const sch=(a,b,f)=>c=>{R(c,1,7,14,2,'#e8dcc4');R(c,2,9,12,3,'#c9b48e');R(c,4,12,8,2,'#a48c64');R(c,2,6,12,2,a);R(c,3,5,10,1,b);f(c)},te=f=>c=>{R(c,1,11,14,2,'#f0ece2');R(c,3,13,10,1,'#b9b2a4');f(c)};
  mk('omel',te(c=>{R(c,3,7,11,4,'#f2c33c');R(c,3,7,11,1,'#ffe48a');R(c,2,8,1,3,'#d99a24');for(const[x,y]of[[5,8],[9,9],[12,8]]){R(c,x,y,2,1,'#a4643c');R(c,x,y-1,1,1,'#e8c4a0')}}));
  mk('maisb',c=>{R(c,2,6,12,7,'#c98434');R(c,2,5,12,3,'#eab54a');R(c,3,4,10,1,'#ffd97a');for(const x of[4,8,11])R(c,x,5,1,3,'#a8621f');R(c,2,12,12,1,'#8a4f1c')});
  mk('honigb',te(c=>{R(c,3,5,9,6,'#a0502a');R(c,4,4,7,2,'#d07a3a');R(c,12,7,3,2,'#f3ead8');R(c,14,6,1,4,'#f3ead8');R(c,4,5,5,1,'#ffc23c');R(c,5,6,1,3,'#ffc23c');R(c,8,6,1,2,'#ffc23c')}));
  mk('beerb',sch('#a32a4a','#d0486a',c=>{R(c,4,5,2,2,'#e8385a');R(c,8,4,2,2,'#5a4ac0');R(c,11,5,2,2,'#e8385a');R(c,4,5,1,1,'#ffb0c0');R(c,8,4,1,1,'#b0a8ff')}));
  mk('fischs',sch('#7ab0b8','#a8d4d6',c=>{R(c,4,4,5,2,'#8aa4c8');R(c,9,3,2,3,'#6a84a8');R(c,5,4,1,1,'#1b1a1f');R(c,12,5,2,1,'#7fb04c')}));
  mk('jagdt',sch('#8a4a24','#b06a34',c=>{R(c,4,4,3,2,'#d08a54');R(c,8,4,2,2,'#ffcf5a');R(c,11,5,2,1,'#7fb04c');R(c,4,4,1,1,'#ffc49a')}));
  mk('nachtt',c=>{R(c,4,4,8,10,'#5a4ac0');R(c,5,5,2,8,'#8a7af0');R(c,4,3,8,1,'#c9d3f0');R(c,12,6,2,4,'#c9d3f0');R(c,8,7,2,2,'#ffe08a');R(c,9,10,1,1,'#ffe08a');R(c,6,1,1,2,'#c9d3f0')});
  mk('pfannk',te(c=>{for(const[y,k]of[[9,0],[7,1],[5,2]]){R(c,3,y,10,2,'#d99a4a');R(c,3,y,10,1,'#f4c47a')}R(c,6,3,4,2,'#ffc23c');R(c,7,2,2,1,'#e8385a');R(c,11,5,1,4,'#ffc23c')}));
  mk('bergp',c=>{R(c,1,8,14,5,'#b5702c');R(c,3,5,10,4,'#e0a04a');R(c,4,4,8,1,'#f6c878');for(let x=2;x<14;x+=3)R(c,x,9,2,1,'#f0b860');R(c,6,6,1,2,'#7a3f1c');R(c,9,6,1,2,'#7a3f1c')});
  mk('wintt',sch('#c98a2a','#e8b04a',c=>{R(c,4,4,3,2,'#a0502a');R(c,8,4,2,2,'#ff9a42');R(c,11,5,2,1,'#fff0b8');R(c,5,1,1,2,'#e8eef0');R(c,9,0,1,3,'#e8eef0')}));
  mk('kokosf',c=>{R(c,1,7,14,6,'#6b4128');R(c,2,12,12,2,'#4a2c1a');R(c,2,6,12,2,'#fff6ea');R(c,5,4,6,2,'#8fb4d8');R(c,10,3,2,4,'#6a90b8');R(c,6,4,1,1,'#1b1a1f')});
  mk('festm',te(c=>{R(c,2,5,6,6,'#b5602c');R(c,3,4,4,2,'#e08a4a');R(c,1,6,2,1,'#f3ead8');R(c,9,7,5,4,'#7fb04c');R(c,9,6,3,2,'#e8385a');R(c,12,5,2,3,'#ffcf5a');R(c,7,1,1,3,'#ffe08a');R(c,6,2,3,1,'#ffe08a')}));
  mk('allerl',sch('#7a7048','#9a8f5c',c=>{R(c,5,4,2,2,'#b0a060');R(c,9,5,3,1,'#5f5838')}))}
