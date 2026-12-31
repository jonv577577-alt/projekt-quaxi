// Restlicht: Wurfwaffen (Brandflasche, Granate, Krachmacher) und drei besondere Infizierte (Heuler, Aufgeblähter, Gepanzerter)
'use strict';
let WU=[],FEU=[],GAS=[],KR=null,EXPL=0,kaZ=null;
const wurfDa=()=>{const e=P.inv[P.sel];return e&&I[e.i].k==='wurf'?e:null};
function wurfZiel(){let b=null,bd=185;for(const e of E){if(e.hp<=0||e.m.prey||e.z!==S.fz||e.m.sea)continue;const d=hyp(e.x-P.x,e.y-P.y);if(d<bd&&(frei(P.x,P.y-4,e.x,e.y-4)||e.st==='chase')){bd=d;b=e}}return b}
// Gibt true zurück, wenn geworfen wurde. Ohne Gegner arbeitet der große Knopf ganz normal weiter.
function werfen(e){const z=wurfZiel();if(!z)return false;let dx=z.x-P.x,dy=z.y-P.y,d=hyp(dx,dy)||1;const w=clamp(d,58,170);dx/=d;dy/=d;face(dx,dy);P.cd=1;P.sw=P.sw0=.24;P.shot=0;P.held=null;SND.fx('swing');WU.push({k:e.i,x0:P.x,y0:P.y-10,x1:P.x+dx*w,y1:P.y+dy*w,t:0,T:.28+w/420,z:S.fz});if(--e.q<=0){P.inv[P.inv.indexOf(e)]=null}UI.dirty=1;S.st.wurf=(S.st.wurf||0)+1;return true}
function landen(w){const{x1:x,y1:y,z}=w,i=inZ(tx(x),tx(y))?idx(tx(x),tx(y)):-1,wasser=i>=0&&zone(z)&&Z.g[i]===G.WATER&&!RD.has(i);
  if(wasser){SND.fx('splash');for(let k=0;k<10;k++)part(x,y,'#8fd0d8',60);return}
  if(w.k==='molo'){SND.fx('glas');SND.fx('fall');FEU.push({x,y,r:34,l:7,t:0,z});for(let k=0;k<24;k++)part(x,y,['#ffd24a','#ff7a2e','#e2562a'][k%3],90,.7)}
  if(w.k==='granate')TEL.push({k:'circ',x,y,r:54,l:.55,max:.55,f(){knall(x,y,54,z,120,'die eigene Granate')}});
  if(w.k==='rohr')knall(x,y,50,z,120,'die eigene Granate');
  if(w.k==='krach'){KR={x,y,l:9,t:0,z};SND.fx('piep')}}
// Schaden am eigenen Körper: direkt daneben fast tödlich, am Rand der Wolke nur noch ein Schlag
function knallWeh(d,q){return Math.max(20,Math.min(95,(d||60)*.66)*(1-.68*clamp(q,0,1)))}
function knall(x,y,r,z,d,wer){if((z||0)===(S.fz||0))knallWolke(x,y,r),SND.taub(x,y);SND.fx('thunder');SND.fx('slam');shake=Math.max(shake,12);for(let k=0;k<44;k++)part(x+Math.random()*30-15,y+Math.random()*20-10,['#ffe08a','#ff7a2e','#6b665c'][k%3],115,.8);LTS.push({x,y,r:170,l:.3,c:'#ffb060'});EXPL=1;for(const e of[...E])if(e.hp>0&&e.z===z){const q=hyp(e.x-x,e.y-y);if(q<r+e.m.r)hurtMob(e,d*(1-.45*q/(r+e.m.r)),(e.x-x)*3,(e.y-y)*3)}EXPL=0;if(DOG&&DOG.z===z)hundKnall(x,y,r,d*.6);bunkerKnall(x,y,r);if(z===0)festTreffer(x,y,r*.6,d*.7);if(z===S.fz&&!S.in)smash(x,y,r*.6,d*.7);if(z===S.fz&&hyp(P.x-x,P.y-y)<r)hurt(knallWeh(d,hyp(P.x-x,P.y-y)/r)*((FAL.los||los)(x,y-4,P.x,P.y-4)?1:.35),x,y,wer);for(const e of E)if(e.st==='idle'&&hyp(e.x-x,e.y-y)<260)e.st='chase'}
function kampfTakt(dt){const ort=S.gid+S.in+(S.wo||0)+S.lvl;if(kaZ!==ort){kaZ=ort;WU=[];FEU=[];GAS=[];KR=null}
  for(const w of WU){w.t+=dt;if(w.t>=w.T&&!w.d){w.d=1;landen(w)}}WU=WU.filter(w=>!w.d);
  for(const f of FEU){f.l-=dt*(1+(S.in?0:rainNow()*2));f.t-=dt;if(Math.random()<dt*26){const a=Math.random()*TAU,q=Math.sqrt(Math.random())*f.r;part(f.x+Math.cos(a)*q,f.y+Math.sin(a)*q*.8,['#ffd24a','#ff7a2e','#e2562a','#4a4038'][Math.random()*4|0],22,.7)}
    if(f.t<=0){f.t=.45;LTS.push({x:f.x,y:f.y,r:95,l:.5,c:'#ff9a42'});for(const e of[...E])if(e.hp>0&&e.z===f.z&&hyp(e.x-f.x,(e.y-f.y)*1.2)<f.r+e.m.r){hurtMob(e,11,0,0,1);if(!e.m.big&&!e.m.prey)e.st='chase'}if(f.z===S.fz&&hyp(P.x-f.x,(P.y-f.y)*1.2)<f.r-3)hurt(bandSieg(1)?2.5:5,f.x,f.y,'die Flammen')}}
  FEU=FEU.filter(f=>f.l>0);
  for(const g of GAS){g.l-=dt;g.t-=dt;if(Math.random()<dt*22){const a=Math.random()*TAU,q=Math.sqrt(Math.random())*g.r;part(g.x+Math.cos(a)*q,g.y+Math.sin(a)*q*.8,['#b9cf4a','#808e34','#d8f060'][Math.random()*3|0],10,1.1)}if(g.t<=0){g.t=.6;if(g.z===S.fz&&hyp(P.x-g.x,(P.y-g.y)*1.2)<g.r)hurt(bandSieg(2)?3:6,g.x,g.y,'Giftgas');for(const e of E)if(e.hp>0&&e.m.mensch&&e.z===g.z&&hyp(e.x-g.x,e.y-g.y)<g.r)hurtMob(e,9,0,0)}}
  GAS=GAS.filter(g=>g.l>0);
  if(KR){KR.l-=dt;KR.t-=dt;if(KR.t<=0){KR.t=.5;SND.fx('piep');LTS.push({x:KR.x,y:KR.y,r:40,l:.2,c:'#ff5a4a'})}if(KR.l<=0){const k=KR;KR=null;for(let n=0;n<8;n++)part(k.x,k.y,'#6b665c',40)}}}
const gelockt=(e,d)=>KR&&KR.z===e.z&&!e.m.mensch&&!e.m.beast&&!e.m.big&&d>26&&hyp(KR.x-e.x,KR.y-e.y)<210;
// Heuler: ruft andere herbei. Ein Treffer beim Luftholen bringt ihn zum Schweigen.
function heulen(e,dt,d){if(e.hw>0){e.hw-=dt;if(e.hh-e.hp>6){e.hw=0;e.hc=7;num(e.x,e.y-34,'Verstummt!','#ffcf5a');return false}if(e.hw<=0){e.hc=11;SND.fx('schrei');shake=Math.max(shake,5);LTS.push({x:e.x,y:e.y-10,r:120,l:.3,c:'#e8d8ff'});for(let k=0;k<26;k++)part(e.x+Math.cos(k)*12,e.y-22+Math.sin(k)*8,'#e8d8ff',110,.5);for(const q of E)if(q!==e&&!q.m.prey&&!q.m.big&&!q.m.mensch&&hyp(q.x-e.x,q.y-e.y)<280){q.st='chase';q.wild=5}
      if(!S.in){let n=0;for(let t=0;t<30&&n<(blood()?2:1);t++){const a=Math.random()*TAU,x=P.x+Math.cos(a)*190,y=P.y+Math.sin(a)*190;if(!inZ(tx(x),tx(y))||boxHit(x,y,6)||lit(x,y))continue;spawn(n?'renner':'schlurf',x,y).st='chase';n++}}}return true}
  e.hc=(e.hc??1.5)-dt;if(e.st==='chase'&&!dead&&d<150&&d>20&&e.hc<=0&&frei(e.x,e.y-4,P.x,P.y-4)){e.hw=1.15;e.hh=e.hp;SND.fx('luft');return true}return false}
// Aufgeblähter: platzt beim Sterben, oder kurz nachdem er dich erreicht hat
function blaehen(e,dt,d){if(e.pl>0){e.pl-=dt;if(e.pl<=0)hurtMob(e,9999,0,0);return true}if(d<24&&e.st==='chase'&&e.z===S.fz){e.pl=.75;e.fl=.7;TEL.push({e,k:'circ',x:e.x,y:e.y,r:44,l:.75,max:.75,f(){}});SND.fx('luft');return true}return false}
function platzen(e){const x=e.x,y=e.y,z=e.z;SND.fx('platz');shake=Math.max(shake,6);for(let k=0;k<30;k++)part(x,y-10,['#b9cf4a','#7c2a2a','#d8f060'][k%3],110,.8);for(const t of TEL)if(t.e===e){t.done=1;t.l=-1}GAS.push({x,y,r:40,l:5.5,t:.5,z});if(z===S.fz&&hyp(P.x-x,P.y-y)<40)hurt(18,x,y,'ein Aufgeblähter');EXPL=1;for(const q of[...E])if(q!==e&&q.hp>0&&q.z===z&&hyp(q.x-x,q.y-y)<44)hurtMob(q,45,(q.x-x)*3,(q.y-y)*3);EXPL=0}
// Gepanzerter: Die Rüstung hält Schläge und Kugeln ab, bis sie bricht. Feuer geht hindurch, Explosionen sprengen sie ab.
function panzern(e,d,kx,ky){if(EG[e.k])return endSchaden(e,d);if(e.k==='spzr')return pzSchaden(e,d,kx,ky);if(e.k==='ramme')return rammSchild(e,d,kx,ky);if(e.k!=='schild')return d;if(e.pz==null)e.pz=70;if(e.pz<=0||(!kx&&!ky))return d;e.pz-=EXPL?999:d;if(e.pz<=0){SND.fx('metal');num(e.x,e.y-36,'Rüstung kaputt!','#ffcf5a');burst(e.x,e.y-12,['#a8b1bb','#5d6570'],16,90);return EXPL?d:d*.4}burst(e.x,e.y-12,['#d5dce2','#ffe08a'],4,60);return d*.25}
const kampfTot=e=>{if(e.k==='blaeh')platzen(e)};
// Welche Infizierten kommen? Neue Arten erscheinen nach und nach
const artWahl=k=>k; // Sonderarten (Heuler, Aufgeblähter, Schildträger) gibt es nicht mehr
// ---------- Bilder ----------
function kampfFiguren(){makeSet('heuler',{z:1,skin:'#d8d2cc',skin2:'#a59c98',hair:'#e8e4dc',hair3:'#ffffff',eye:'#c04a5a',mouth:'#3a0f14',coat:'#6a4a72',coat2:'#4b3452',coat3:'#8a6694',scarf:'#4b3a3a',belt:'#38253c',pants:'#4a3a50',pants2:'#36293b',boot:'#231a26'},1);
  makeSet('schild',{z:1,skin:'#8fa36f',skin2:'#6c7f52',hair:'#2a2c33',hair3:'#3f434b',eye:'#f3e27a',mouth:'#4b1f1f',coat:'#34445c',coat2:'#243044',coat3:'#4d6280',scarf:'#243044',belt:'#15181f',pants:'#2b3444',pants2:'#1f2632',boot:'#14161c',helm:'#3f5270',helm2:'#2a384e',helm3:'#6f88ac',visor:'#c5dd55',plate:'#4f6484',plate3:'#8fa6c8'},1);
  const p={skin:'#a9b84f',skin2:'#7d8a34',coat:'#8a8a4a',coat2:'#66682f',coat3:'#aeb062',belt:'#d8f060',pants:'#4a4530',pants2:'#393524',boot:'#2a2622',eye:'#fff2a0',hair:'#5f6d2c'};FPAL.blaeh=p;faul(CH,'blaeh',()=>{const s=[0,1,2].map(d=>[0,1,2,3].map(f=>brute(p,d,f,.74)));s[3]=s[2].map(flip);return faulW(s)})}
function kampfSymbole(mk){
  mk('molo',c=>{R(c,5,6,6,8,'#7a4a24');R(c,5,6,2,8,'#b87a3a');R(c,6,3,4,3,'#7a4a24');R(c,6,8,4,3,'#e8dcc0');R(c,6,1,4,2,'#f4efe2');R(c,8,0,3,2,'#ff7a2e');R(c,9,0,1,1,'#ffe08a')});
  mk('granate',c=>{blobs(c,[[8,10,5,5]],['#33402a','#4f6238','#728a50'],3,.2);R(c,6,3,4,3,'#8f979f');R(c,6,3,4,1,'#d5dce2');line(c,10,4,13,8,'#d5dce2',1);R(c,3,3,3,1,'#ffcf5a');R(c,3,3,1,3,'#ffcf5a');R(c,3,9,10,1,'#33402a');R(c,8,6,1,8,'#33402a')});
  mk('krach',c=>{R(c,3,5,10,8,'#5d6570');R(c,3,5,10,1,'#a8b1bb');R(c,5,7,3,4,'#15141a');R(c,9,7,3,1,'#c9b796');R(c,9,9,2,2,'#ff5a4a');R(c,9,9,1,1,'#ffb0a0');line(c,11,4,13,1,'#a8b1bb',1);R(c,4,13,2,1,'#2b2927');R(c,10,13,2,1,'#2b2927')})}
function malKampfUnten(X,ox,oy,t){for(const f of FEU)if(f.z===S.fz){const a=Math.min(1,f.l/1.5);X.fillStyle=`rgba(40,22,16,${.5*a})`;REN.disc(X,f.x-ox,f.y-oy,f.r,f.r*.8);X.fillStyle=`rgba(255,122,46,${.35*a})`;REN.disc(X,f.x-ox,f.y-oy,f.r*(.72+Math.sin(t*9)*.05),f.r*.56)}for(const g of GAS)if(g.z===S.fz){const a=Math.min(1,g.l/1.5);X.fillStyle=`rgba(185,207,74,${.2*a})`;REN.disc(X,g.x-ox,g.y-oy,g.r,g.r*.8);REN.disc(X,g.x-ox+Math.sin(t)*6,g.y-oy-4,g.r*.7,g.r*.55)}}
function malKampfOben(X,ox,oy,t){for(const f of FEU)if(f.z===S.fz)for(let k=0;k<11;k++){const a=k*2.4,q=Math.sqrt(k/11)*f.r*.85,x=Math.round(f.x-ox+Math.cos(a)*q),y=Math.round(f.y-oy+Math.sin(a)*q*.8),h=Math.round((6+Math.sin(t*11+k*1.9)*4+(k%3)*2)*Math.min(1,f.l/1.2));if(h<2)continue;X.fillStyle='#e2562a';X.fillRect(x-3,y-h,6,h);X.fillStyle='#ff9a42';X.fillRect(x-2,y-h+1,4,h-1);X.fillStyle='#ffe08a';X.fillRect(x-1,y-Math.ceil(h*.5),2,Math.ceil(h*.5))}
  if(KR&&KR.z===S.fz)X.drawImage(IC.krach,Math.round(KR.x-ox-8),Math.round(KR.y-oy-12+(KR.t>.35?-1:0)));
  for(const w of WU){const q=w.t/w.T,x=lerp(w.x0,w.x1,q),y=lerp(w.y0,w.y1,q)-Math.sin(q*Math.PI)*34;X.save();X.translate(Math.round(x-ox),Math.round(y-oy));X.rotate(Math.round(q*8)*.8);X.drawImage(IC[w.k]||IC.granate,-8,-8);X.restore()}
  for(const e of E)if(e.k==='heuler'&&e.hw>0&&e.z===S.fz){const r=8+(1.15-e.hw)*16;X.strokeStyle='#e8d8ff';X.lineWidth=2;X.beginPath();X.arc(e.x-ox,e.y-oy-26,r,0,TAU);X.stroke()}}
