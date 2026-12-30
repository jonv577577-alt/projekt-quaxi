// Restlicht: Der Kutter „Heimkehr“, das große Lebensprojekt. Er liegt gestrandet an der Küste und wird in sechs Stufen wieder aufgebaut.
// S.sch={x,y Ort · n fertige Stufen · a abgegeben je Stoff · g entdeckt · h Hinweis kam · r Tag der letzten Rast · k Tag des letzten Funkspruchs · f Fahrt {z,b} · l Fracht}
'use strict';
ob('kutter',{n:'Der Kutter',so:1,big:1,br:76,use:'schiff'});
ob('kutterr',{n:'Der Kutter',so:1,use:'schiff'});
const SCHN='Heimkehr',SCHIFF=[
 {n:'Rumpf flicken',c:{holz:120,metall:15,stoff:10},v:'Kajüte',vt:'Einmal am Tag ausruhen: volles Leben, warm und satt.',t:'Der Rumpf ist dicht. In der Kajüte steht noch ein Bett.'},
 {n:'Maschine einbauen',c:{metall:35,teile:8,kohle:30,leder:8},v:'Bordwerkstatt',vt:'Der Kutter zählt als Werkbank Stufe 1 und 2.',t:'Der Kessel faucht, zum ersten Mal seit Jahren steigt Rauch auf. Das hat man weit gehört.',lock:1},
 {n:'Strom und Funk',c:{teile:20,schrott:80,gold:4},v:'Funkraum',vt:'Einmal am Tag einen Abwurf anfordern.',t:'Die Fenster leuchten. Aus dem Lautsprecher kommt eine leise Stimme.'},
 {n:'Mast und Segel',c:{holz:80,stoff:50,leder:20},v:'Segelmacher',vt:'Auch dein Floß segelt ab jetzt ein Viertel schneller.',t:'Das Segel hängt. Von weitem sieht er wieder aus wie ein richtiges Schiff.',lock:1},
 {n:'Proviant laden',c:{wasser:12,dose:12,medkit:3,kugel:80},v:'Kombüse',vt:'Du wirst ab jetzt langsamer hungrig und durstig.',t:'Die Vorratskammer ist voll. Fehlt nur noch, wer mitfährt.'},
 {n:'Mannschaft an Bord',c:{titan:10},v:'Fahrten',vt:'Schick den Kutter los. Er kommt mit Fracht zurück.',t:'',mann:3,licht:1}];
const FAHRT={kueste:{n:'Die Küste entlang',d:1,t:'Baustoffe',l:[['metall',18,30],['schrott',40,70],['kohle',12,24],['stoff',10,20]]},hafen:{n:'Zum alten Hafen',d:1.5,t:'Waffen und Technik',l:[['kugel',40,70],['teile',8,14],['granate',2,4],['medkit',2,4],['pulver',10,18]]},eis:{n:'Ins Eismeer',d:2.5,t:'Seltenes Metall',l:[['titan',8,14],['gold',6,10],['hqm',6,12],['adren',1,3]]}},FKOST={kohle:10,dose:2};
const schN=()=>S&&S.sch&&S.sch.x?S.sch.n:0,schDa=()=>!!(S.sch&&S.sch.x&&!S.sch.f),schNah=(d=5.8)=>!S.in&&!S.wo&&!S.tp&&S.sch&&S.sch.x&&!S.fz&&Math.abs(P.x/T-S.sch.x-.5)<d&&Math.abs(P.y/T-S.sch.y-.5)<d*.6;
const schWerk=()=>schN()>=2&&schDa()&&schNah(),schZehr=()=>schN()>=5?.82:1,schSegel=()=>schN()>=4?1.25:1;
// ---------- Platz an der Küste ----------
function schiffBau(){if(S.wo||S.tp||!S.over||S.sch)return;const z=S.over,W=z.w,at=(x,y)=>y*W+x,r=RNG((S.seed^0x2e7b)>>>0);let ort=null;
  const tabu=new Set((S.graves||[]).filter(g=>!g[0]).map(g=>g[1]));for(const q of[S.air,S.vst,S.sm,S.nl])if(q)tabu.add(q.i);if(S.lag){tabu.add(S.lag.i);tabu.add(S.lag.f)}if(S.ab)for(const i of S.ab.l)tabu.add(i);if(P&&P.bed!=null)tabu.add(P.bed);
  const frei=i=>{const g=z.g[i],o=O[z.o[i]];return!(g===G.CONC||g===G.WOOD||g===G.ROAD||(o&&(o.st||o.box||o.use||o.wall))||(S.fl&&S.fl[i]!=null)||tabu.has(i)||(S.raft&&g===G.WATER&&hyp(S.raft.x-i%W,S.raft.y-(i/W|0))<9)||(S.ups||[]).some(u=>u.g[i]!==G.VOID))};
  for(let t=0;t<30000&&!ort;t++){const a=r()*TAU,q=34+r()*42,x=Math.round(80+Math.cos(a)*q),y=Math.round(80+Math.sin(a)*q);if(x<8||y<8||x>W-9||y>z.h-8||hyp(x-80,y-84)<24||z.poi.some(p=>hyp(p.x-x,p.y-y)<p.r+6)||(z.fo||[]).some(p=>hyp(p.x-x,p.y-y)<9))continue;if(!S.in&&P&&Math.abs(P.x/T-x)<8&&Math.abs(P.y/T-y)<6)continue;
    let ok=1,w=0,sand=0;for(let b=-4;b<=3&&ok;b++)for(let c=-5;c<=5;c++){const i=at(x+c,y+b),g=z.g[i];if(b>-3&&!frei(i)){ok=0;break}if(g===G.WATER){if(b>0||b===0&&Math.abs(c)<3){ok=0;break}w++}else if(g===G.SAND)sand++}
    if(!ok||w<(t<14000?12:t<24000?6:1)||t<20000&&sand<14||!zuFussIn(z,at(x,y+2),at(80,84)))continue;ort=[x,y]}
  S.sch={n:0,a:{}};if(!ort)return;const[X,Y]=ort;S.sch.x=X;S.sch.y=Y;z.gone=z.gone.filter(e=>Math.abs(e[0]%W-X)>5||Math.abs((e[0]/W|0)-Y)>3);
  for(let b=-2;b<=3;b++)for(let c=-5;c<=5;c++){const i=at(X+c,Y+b);z.o[i]=0;delete z.hp[i];if(b>=0&&z.g[i]!==G.WATER&&(b<3||r()<.5))z.g[i]=G.SAND}
  for(let c=-4;c<=4;c++)for(const b of[-1,0])z.o[at(X+c,Y+b)]=OID[c||b?'kutterr':'kutter'];for(const[c,b,id]of[[-5,2,'twig'],[5,1,'barrel'],[4,3,'twig'],[-3,3,'pebble']])z.o[at(X+c,Y+b)]=OID[id];
  z.poi.push({k:'kutter',x:X,y:Y,r:6,n:'Alter Kutter'})}
function schiffSetzen(){if(SCHB)SP.kutter=[SCHB[S.sch&&S.sch.f?7:schN()]]}
// ---------- Ablauf ----------
let scT=0,scR=null;
function schiffTakt(dt){if(scR){scR.t-=dt;if(scR.t<=0){const n=scR.n;scR=null;schiffLocken(n)}}
  if((scT-=dt)>0)return;scT=.7;const c=S.sch;if(!c||!c.x||S.tp)return;
  if(!c.g&&schNah(9)){c.g=1;S.seen=S.seen||{};SND.fx('quest');UI.big('Ein gestrandeter Kutter','Ihn wieder flott zu machen dauert Tage. Aber es lohnt sich');xp(15);SAVE.now(S)}
  if(!c.g&&!c.h&&dayNo()>=3&&!isNight()&&!S.in&&!S.wo){c.h=1;say('Am Strand soll ein altes Schiff liegen. Auf der Karte ist es markiert.')}
  if(c.f&&S.t>=c.f.b){const f=FAHRT[c.f.z]||FAHRT.kueste,r=Math.random;c.l=[...(c.l||[]),...f.l.map(([i,a,b])=>({i,q:a+Math.floor(r()*(b-a+1))}))];c.f=null;S.st.fahrt=(S.st.fahrt||0)+1;schiffSetzen();REN.first=1;SND.fx('horn');UI.big('Die „'+SCHN+'“ ist zurück','Fracht an Bord: '+f.t);xp(40);SAVE.now(S)}}
const schiffPfeil=()=>{const c=S.sch;return c&&c.x&&!S.wo&&!S.in&&!S.tp&&(c.h&&!c.g||(c.l||[]).length)?[{x:c.x*T+8,y:c.y*T+20,c:'#8fc8ff',n:c.g?SCHN:'Altes Schiff'}]:[]};
// Lärm lockt eine Handvoll Plünderer an, keine Masse
function schiffLocken(n){if(S.in||S.wo||S.fz||!schNah(14))return;const c=S.sch,X=c.x*T+8,Y=(c.y+2)*T;let da=0;for(let k=0;k<70&&da<n;k++){const a=Math.random()*TAU,x=X+Math.cos(a)*170,y=Y+Math.sin(a)*150;if(!inZ(tx(x),tx(y))||solidAt(x,y,1)||Z.g[idx(tx(x),tx(y))]===G.WATER||!zuFussIn(Z,idx(tx(x),tx(y)),idx(c.x,c.y+2)))continue;const e=spawn(da%3===1?'schuetze':'pluend',x,y);if(e){e.st='chase';e.on=1;da++}}if(da){SND.fx('horn');UI.big('Plünderer!','Der Lärm hat '+da+' von ihnen angelockt')}}
const schMann=()=>(S.le||[]).filter(s=>s.b).length;
const schRest=()=>{const c=S.sch,s=SCHIFF[c.n],l=[];if(!s)return l;for(const k in s.c)if((c.a[k]||0)<s.c[k])l.push(k);if(s.mann&&schMann()<s.mann)l.push('_mann');if(s.licht&&!S.st.licht)l.push('_licht');return l};
function schiffTun(k,v){const c=S.sch,s=SCHIFF[c.n];
  if(k==='sfa'){let n=0;for(const i in s.c){const q=Math.min(cnt(i),s.c[i]-(c.a[i]||0));if(q>0){take(i,q);c.a[i]=(c.a[i]||0)+q;n+=q}}if(n){SND.fx('build');xp(Math.min(12,Math.ceil(n/8)))}if(!schRest().length)return schiffStufe();if(!n){SND.fx('no');UI.toast('Du hast nichts Passendes dabei')}else UI.toast(n+' Teile verladen');SAVE.now(S)}
  if(k==='sfr'){if(c.r===dayNo()||c.n<1)return;c.r=dayNo();P.hp=100;P.food=Math.max(P.food,70);P.water=Math.max(P.water,70);P.blut=P.cold=P.nass=P.schT=0;P.stam=100;UI.close();UI.fade();SND.fx('heal');say('Du hast dich in der Kajüte ausgeruht');SAVE.now(S)}
  if(k==='sff'){if(c.k===dayNo()||c.n<3)return;c.k=dayNo();UI.close();SND.fx('ziel');EVG.ruf=1;abwurf();EVG.ruf=0;SAVE.now(S)}
  if(k==='sfw'){UI.close();return UI.open('craft',3)}
  if(k==='sfl'){const l=c.l||[];for(let i=l.length-1;i>=0;i--){l[i].q-=addOnly(l[i].i,l[i].q);if(!l[i].q)l.splice(i,1)}SND.fx('pick');if(l.length)UI.toast('Rucksack voll');SAVE.now(S)}
  if(k==='sfg'){const f=FAHRT[v];if(!f||c.f||c.n<6)return;if((c.l||[]).length)return UI.toast('Lade erst die Fracht aus');if(!can(FKOST)){SND.fx('no');return UI.toast('Dir fehlt '+fehltT(FKOST))}pay(FKOST);c.f={z:v,b:+(S.t+f.d).toFixed(3)};UI.close();schiffAus();SAVE.now(S)}
  UI.dirty=1}
function schiffStufe(){const c=S.sch,s=SCHIFF[c.n];c.n++;c.a={};UI.close();schiffSetzen();REN.first=1;const X=c.x*T+8,Y=c.y*T+12;shake=7;SND.fx('quest');SND.fx('slam');for(let k=0;k<22;k++)wolke(X-70+k*6.6,Y+Math.random()*8-4,'#d8cba4',{vx:Math.random()*30-15,vy:-8,g:1.5,l:.9});brocken(X,Y,['#ad7f52','#8f979f','#d8cba4'],26,90,{h:50,auf:70});ring(X,Y+4,90,.6,'#ffe9b0');xp(50+c.n*20);S.st.kutter=c.n;
  if(s.lock)scR={t:14,n:3+(c.n>2?1:0)};quest();SAVE.now(S);if(c.n>=6){for(let b=-1;b<=0;b++)for(let q=-4;q<=4;q++)setGround(idx(c.x+q,c.y+b),G.WATER);SAVE.now(S);return schiffFinale()}UI.big(s.n+': geschafft',s.v+'. '+s.vt);say(s.t)}
function schiffAus(){schiffSetzen();REN.first=1;SND.fx('horn');SND.fx('splash');const c=S.sch,X=c.x*T+8,Y=c.y*T;for(let k=0;k<26;k++)part(X-70+k*5.4,Y+6,'#cfeef2',60);UI.big('Leinen los!','Die „'+SCHN+'“ ist in '+tageT(c.f.b-S.t)+' zurück')}
const tageT=d=>d<=1.05?'einem Tag':d<1.8?'anderthalb Tagen':String(Math.round(d*2)/2).replace('.',',')+' Tagen';
function schiffFinale(){const n=(S.le||[]).filter(s=>s.b).slice(0,3).map(s=>s.n);SND.fx('horn');return UI.dialog('Die „'+SCHN+'“ fährt wieder',`<img class="kutter" alt="" src="${schBild(6)}"><p>${n.length?ESC(n.join(', ').replace(/, ([^,]*)$/,' und $1'))+' stehen an der Reling.':'Deine Mannschaft steht an der Reling.'} Weit draußen brennt das Licht, das du angezündet hast. Es zeigt den Weg hinaus, und es zeigt den Weg zurück.</p><p>An Tag 1 lag hier ein Wrack. Heute ist Tag ${dayNo()}. Du hast ${dur(S.play)} überlebt, ${S.st.kill} Gegner besiegt und ein Schiff gebaut.</p><p>Du könntest fortgehen. Aber diese Insel ist längst dein Zuhause. Also fährt der Kutter für dich hinaus und bringt mit, was ihr zum Leben braucht.</p>`,[['Weiter']])}
// ---------- Fenster ----------
const SCHU=[];const schBild=n=>SCHU[n]=SCHU[n]||SCHB[n].toDataURL();
const schBalken=(i,a,b,t)=>`<div class="schz${a>=b?' ok':''}">${i}<span>${t}</span><div class="bar x"><u style="width:${Math.min(100,a/b*100)}%"></u></div><b>${a>=b?'✓':a+'/'+b}</b></div>`;
function schiffHTML(){const c=S.sch,s=SCHIFF[c.n];let h=UI.head('Kutter „'+SCHN+'“');h+=`<img class="kutter" alt="" src="${schBild(c.f?7:c.n)}">`;
  if(c.f)return h+`<p>Auf Fahrt: ${FAHRT[c.f.z].n}. Zurück in ${tageT(Math.max(.1,c.f.b-S.t))}.</p>`;
  if((c.l||[]).length)h+=`<div class="kapi"><p>Fracht an Bord</p><div class="cost">${c.l.map(e=>`<span>${pic(e.i,'s')}${e.q}</span>`).join('')}</div><div class="row"><button class="go" data-a="sfl">Ausladen</button></div></div>`;
  const kn=(a,t,an)=>`<button data-a="${a}"${an?'':' disabled'}>${t}</button>`,b=[];if(c.n>=1)b.push(kn('sfr',c.r===dayNo()?'Morgen wieder ausruhen':'Ausruhen',c.r!==dayNo()));if(c.n>=2)b.push(kn('sfw','Werkstatt',1));if(c.n>=3)b.push(kn('sff',c.k===dayNo()?'Morgen wieder funken':'Abwurf anfordern',c.k!==dayNo()));if(b.length)h+=`<div class="row">${b.join('')}</div>`;
  if(s){h+=`<div class="kapi"><p>Stufe ${c.n+1} von 6: ${s.n}</p>`+Object.entries(s.c).map(([k,n])=>schBalken(pic(k,'s'),c.a[k]||0,n,I[k].n+(cnt(k)&&(c.a[k]||0)<n?` <small>(${cnt(k)} dabei)</small>`:''))).join('')+(s.mann?schBalken(pic('verband','s'),Math.min(s.mann,schMann()),s.mann,'Überlebende mit Bett'):'')+(s.licht?schBalken(pic('linse','s'),S.st.licht?1:0,1,'Leuchtturm brennt'):'')+`<p class="dim">Dafür bekommst du: <b>${s.v}</b>. ${s.vt}</p><div class="row"><button class="go" data-a="sfa">Material abgeben</button></div></div>`}
  else h+=`<h3>Wohin soll die Fahrt gehen?</h3><p class="dim">Jede Fahrt kostet:</p><div class="cost">${UI.cost(FKOST)}</div><div class="list">${Object.entries(FAHRT).map(([k,f])=>`<button class="rec" data-a="sfg:${k}">${pic(f.l[0][0],'l')}<span><b>${f.n}</b><small>${f.t}. Zurück in ${tageT(f.d)}</small></span></button>`).join('')}</div>`;
  return h+(c.n?`<h3>Das hast du schon</h3><div class="list">${SCHIFF.slice(0,c.n).map(q=>`<p class="schv"><b>${q.v}</b> ${q.vt}</p>`).join('')}</div>`:'<p class="dim">Du kannst das Material nach und nach bringen. Was abgegeben ist, bleibt sicher an Bord.</p>')}
function schiffKarte(){const c=S.sch;if(!c||!c.g||S.tp)return'';const s=SCHIFF[c.n];if(!s)return`<div class="kapi" style="border-color:#8fc8ff"><p>Dein Schiff „${SCHN}“</p><p class="dim">${c.f?'Auf Fahrt, zurück in '+tageT(Math.max(.1,c.f.b-S.t)):(c.l||[]).length?'Fracht wartet an Bord':'Bereit für die nächste Fahrt'}</p></div>`;let a=0,b=0;for(const k in s.c){b+=1;a+=(c.a[k]||0)/s.c[k]}return`<div class="kapi" style="border-color:#8fc8ff"><p>Großes Projekt: der Kutter</p><div class="bar x"><u style="width:${(c.n+a/b)/6*100}%"></u></div><p class="dim">Stufe ${c.n+1} von 6: ${s.n}. Es fehlt noch:</p><div class="cost">${Object.keys(s.c).filter(k=>(c.a[k]||0)<s.c[k]).map(k=>`<span>${pic(k,'s')}${s.c[k]-(c.a[k]||0)}</span>`).join('')||'<span>nur noch die Mannschaft</span>'}</div></div>`}
// ---------- Bilder ----------
let SCHB=null;
function schiffMalen(n){const c=cv(164,116),x0=8,x1=150,H=(x)=>{const u=(x-x0)/(x1-x0);return 66-Math.pow(u,3)*15-Math.pow(1-u,4)*6},B=x=>x>116?101-Math.pow((x-116)/34,2)*36:x<15?101-(15-x)*2.2:101,alt=n===0,far=(a,i)=>hex(a[clamp(i,0,a.length-1)]);
  const blau=alt?['#39424a','#46525a','#55626a','#66757c']:['#24405c','#2f5274','#3d678e','#5583aa'],rot=alt?['#4a2a24','#5b342b','#6d4034','#7d4d3e']:['#6b2620','#84322a','#9c4034','#b45444'],rost=['#6b3a20','#8a4c28','#a8622f'];
  // Rumpf
  const im=c.x.createImageData(164,116);for(let x=x0;x<=x1;x++)for(let y=Math.round(H(x));y<=B(x);y++){const t=(y-H(x))/(101-H(x)),d=(BAY[(y&3)*4+(x&3)]/16-.5)*.8,tief=y>86-Math.pow(Math.max(0,(x-116)/34),2)*8;let C=far(tief?rot:blau,Math.floor(3.4-t*3.2+d+(x>116?-.6:0)));const ro=fbm(x*.09,y*.13,5+7);if(ro>(alt?.5:n<4?.66:.74))C=far(rost,Math.floor((ro-.5)*14+d));if(!tief&&t>.2&&t<.28&&!(alt&&hash(x>>2,1,3)>.6))C=hex('#e8e0cc');if(Math.round(y-H(x))%7===0&&!tief)C=C.map(v=>v*.86);if(x%23===0&&!tief)C=C.map(v=>v*.88);s4(im.data,(y*164+x)*4,C[0],C[1],C[2],255)}c.x.putImageData(im,0,0);
  for(let x=x0;x<=x1;x++){const y=Math.round(H(x));R(c,x,y-1,1,2,alt?'#5b4030':'#c9b796');R(c,x,y+1,1,1,'#1f2a34')}
  // Löcher, später Flicken
  for(const[a,b,w,h]of[[40,82,17,12],[92,78,13,11],[121,72,9,8]]){if(alt){for(let y=-h>>1;y<h>>1;y++)for(let x=-w>>1;x<w>>1;x++)if((x/w*2)**2+(y/h*2)**2<.9+hash(x,y,a)*.35)R(c,a+x,b+y,1,1,'#14131a');for(let k=-w/2+2;k<w/2-1;k+=4)R(c,a+k|0,b-(h>>1)+1,1,h-2,'#6b4c39')}else{R(c,a-w/2|0,b-(h>>1),w,h,n<2?'#8f979f':'#4a6c8c');R(c,a-w/2|0,b-(h>>1),w,1,'#b9c4cc');R(c,a-w/2|0,b+(h>>1)-1,w,1,'#39434c');for(const q of[1,w-2])for(const u of[1,h-2])R(c,(a-w/2|0)+q,b-(h>>1)+u,1,1,'#e3e9ec')}}
  // Aufbau mit Brücke
  const wd=alt?['#8f866e','#6f6856','#aaa186']:['#ddd2b4','#b3a787','#f4ecd2'];R(c,26,40,42,24,wd[0]);R(c,26,40,42,2,wd[2]);R(c,64,42,4,22,wd[1]);R(c,26,60,42,3,wd[1]);R(c,34,24,28,16,wd[0]);R(c,34,24,28,1,wd[2]);R(c,59,25,3,15,wd[1]);R(c,31,21,34,4,alt?'#5b3a30':'#a8483a');R(c,31,21,34,1,alt?'#7a5244':'#d06a54');R(c,23,38,48,3,alt?'#5b3a30':'#a8483a');R(c,23,38,48,1,alt?'#7a5244':'#d06a54');
  const fe=n>=3?'#ffe08a':alt?'#1d2026':'#54788c',fe2=n>=3?'#fff4c8':alt?'#33383e':'#8fb4c4';for(const x of[37,44,51]){R(c,x,28,6,7,'#1b1a1f');if(alt&&x===44){line(c,x,28,x+5,34,'#7d5535',2);line(c,x+5,28,x,34,'#7d5535')}else{R(c,x+1,29,4,5,fe);R(c,x+1,29,2,2,fe2)}}for(const x of[31,53]){R(c,x,46,8,8,'#1b1a1f');R(c,x+1,47,6,6,fe);R(c,x+1,47,3,2,fe2)}R(c,42,46,8,17,'#5b3e28');R(c,43,47,6,16,alt?'#46301f':'#8a5a35');R(c,47,55,1,2,'#ffcf5a');
  if(alt){for(let k=0;k<26;k++)R(c,26+hash(k,1,9)*40|0,38+hash(k,2,9)*22|0,2,2,k%2?'#4f6a3a':'#6f8a4a');R(c,54,21,9,4,'#14131a');R(c,28,38,6,2,'#14131a')}
  // Schornstein
  if(n>=2){R(c,72,30,12,34,'#a8483a');R(c,72,30,3,34,'#d06a54');R(c,81,30,3,34,'#7d3128');R(c,71,28,14,6,'#26232a');R(c,71,28,14,1,'#5b5660');R(c,72,40,12,4,'#f0e6cc')}else{R(c,72,50,12,14,alt?'#5b3a30':'#7d5a4a');R(c,72,50,3,14,'#8a5f4c');for(let k=0;k<6;k++)R(c,72+k*2,48+(hash(k,4,4)*4|0),2,4,'#4a3028')}
  // Mast
  const mx=108;if(n>=4){R(c,mx,6,3,56,'#8a5a35');R(c,mx,6,1,56,'#b98a54');line(c,mx+1,8,x1+6,46,'#3a332e');line(c,mx+1,8,66,24,'#3a332e');line(c,mx+1,20,88,60,'#3a332e');R(c,mx-18,14,38,2,'#6b4c39');const S0=n>=4?1:0;for(let y=0;y<34;y++){const w=17-Math.abs(y-20)*.12,bu=Math.sin(y/34*Math.PI)*4;for(let x=-w;x<=w;x++){const k=(x+w)/(2*w),l=k<.2?'#fff8e4':k<.65?'#efe4c8':'#d3c5a2';R(c,mx+1+x+bu|0,16+y,1,1,(y%11===10)?'#c2b48f':l)}}R(c,mx-7,24,3,14,'#c8452f');R(c,mx+10,24,3,14,'#c8452f');R(c,mx-3,29,12,3,'#c8452f');R(c,mx,2,3,5,'#ffcf5a')}else{line(c,mx+1,60,mx-3,n?36:44,'#7d5535',3);line(c,mx,60,mx-4,n?36:44,'#a47a48');if(alt)line(c,mx-2,46,mx+20,57,'#6b4c39',2)}
  // Reling
  if(n>=1)for(let x=88;x<148;x+=7){const y=Math.round(H(x));R(c,x,y-7,1,6,'#e3e9ec');for(let k=0;k<7&&x+k<148;k++)R(c,x+k,Math.round(H(x+k))-7,1,1,'#c2cbd0')}
  // Funk
  if(n>=3){R(c,40,8,1,14,'#c2cbd0');R(c,56,4,1,18,'#c2cbd0');line(c,40,9,56,5,'#8f979f');R(c,55,3,3,2,'#ff5a4a');R(c,24,34,4,4,'#ffcf5a')}
  // Ladung
  if(n>=5){for(const[a,b,w]of[[88,53,10],[97,55,9],[90,45,9]]){R(c,a,b,w,8,'#8a6238');R(c,a,b,w,1,'#c9a26a');R(c,a,b+4,w,1,'#5b4030');R(c,a+(w>>1),b,1,8,'#5b4030')}R(c,118,47,7,9,'#4a7a8a');R(c,118,47,7,1,'#8fc0cc');R(c,118,51,7,1,'#2c4c58')}
  if(n>=6){for(const[a,b,j,h]of[[130,37,'#c8452f','#5b3a24'],[138,33,'#3f7a6a','#a85a2a'],[78,16,'#0000','#0000']]){if(j==='#0000')continue;R(c,a,b,6,8,j);R(c,a+1,b-5,5,5,'#e9b48c');R(c,a+1,b-6,5,2,h);R(c,a+2,b-3,1,1,'#1b1a1f');R(c,a+4,b-3,1,1,'#1b1a1f')}for(let k=0;k<9;k++){const u=k/9,X=66+u*42,Y=24-u*16+Math.sin(u*Math.PI)*5;R(c,X|0,Y|0,4,4,['#ffcf5a','#c8452f','#7fc4e8','#8fd67a'][k%4])}}
  outline(c);
  // Stützen, solange er an Land liegt
  if(n<6)for(const x of[26,58,104]){line(c,x,96,x-6,109,'#5b4030',3);line(c,x,96,x-6,108,'#8a6236')}else for(let x=6;x<146;x++){const y=103+Math.sin(x*.5)*1.2|0;R(c,x,y,1,2,x%3?'#cfeef2':'#8fcad2')}
  // Bullaugen, Anker
  for(const x of[64,76,110]){R(c,x,75,5,5,'#1b1a1f');R(c,x+1,76,3,3,n>=3?'#ffe08a':alt?'#26232a':'#6f9cb0')}line(c,134,62,134,74,'#26232a');R(c,131,74,7,2,'#26232a');R(c,130,72,2,3,'#26232a');R(c,137,72,2,3,'#26232a');
  if(alt){for(let k=0;k<70;k++){const x=20+k*1.8,y=101+hash(k,7,2)*7;R(c,x|0,y|0,5,3,k%3?'#c5aa74':'#d0b782')}for(let k=0;k<40;k++){const x=x0+hash(k,1,31)*130|0;R(c,x,Math.round(H(x))+hash(k,2,31)*12|0,1,2+hash(k,3,31)*5|0,k%2?'#4f6a3a':'#6f8a4a')}}
  return c}
function schiffBilder(){SCHB=[0,1,2,3,4,5,6].map(schiffMalen);const w=cv(164,116);for(const x of[14,46,78,110,142]){R(w,x,84,5,22,'#5b4030');R(w,x,84,2,22,'#8a6236');R(w,x-1,82,7,3,'#a47a48');R(w,x-2,104,9,2,'#cfeef2')}line(w,16,88,48,92,'#c9b796');line(w,48,92,80,88,'#c9b796');SCHB.push(outline(w));SP.kutter=[SCHB[0]]}
// Rauch, Licht und Fahnen: lebt mit
function schiffLeben(X,x,y,ox,oy,t){const c=S.sch;if(!c||c.f||c.n<2)return;const a=x*16+8-82+78,b=y*16+20-116+28;if(!paused&&Math.random()<.1)wolke(a+Math.random()*4,b,'#6d6a72',{vx:7+Math.random()*5,vy:-16,g:1.7,l:1.7,a:.45});if(c.n>=3&&Math.sin(t*3)>0){X.fillStyle='#ff5a4a';X.fillRect(x*16+8-82+55-ox|0,y*16+20-116+3-oy|0,3,2)}}
function schiffLicht(put,glu,d){const c=S.sch;if(!c||!c.x||c.f||c.n<3)return;const x=c.x*16+8-82,y=c.y*16+20-116;for(const[a,b,r]of[[47,32,58],[36,50,46],[57,50,46],[78,78,34]]){put(x+a,y+b,r,'#ffd98a',.8*d);glu.push([x+a,y+b,r*.4,'#ffd98a',.22*d])}}
ERF.splice(ERF.length-1,0,['fahrt','teile','Kapitän','Fahrten der „'+SCHN+'“',()=>ZA('fahrt'),[1,5,15]]);
