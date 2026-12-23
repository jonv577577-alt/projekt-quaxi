// Restlicht: Banden ab Tag 8. Überfall, Festung, Lager und Schmuggler hängen zusammen: Jeder Sieg schwächt die Bande,
// am Ende steht ihr Hauptquartier mit dem Anführer. Danach kommt die nächste mit anderen Mitteln.
// S.bd={n Nummer,m Stärke,x Höchststärke,z:[Zählerstände],hq:1 Hauptquartier fällig,p Friede bis Tag,s:[besiegte Arten],f Tag der letzten Forderung}
'use strict';
const BANDEN=[
 {n:'Rostkrähen',c:'Krähe',k:'ramme',f:'#d0703a',m:'Ihr Rammbock bricht Wände. Von vorn schützt ihn der Schild, triff ihn von hinten.',v:'Feste Mauern',vt:'Menschen richten an deinen Wänden ein Viertel weniger Schaden an.'},
 {n:'Aschebrüder',c:'Ruß',k:'brenner',f:'#ff7a3a',m:'Sie werfen Brandflaschen. Lauf aus den roten Kreisen.',v:'Feuerfest',vt:'Flammen am Boden verletzen dich nur halb so stark.'},
 {n:'Nebelfalter',c:'Motte',k:'nebler',f:'#b9cf4a',m:'Sie treiben dich mit Giftgas aus der Deckung.',v:'Filter',vt:'Giftgas verletzt dich nur halb so stark.'},
 {n:'Eiserne Faust',c:'Hammer',k:'',f:'#a8b1bb',m:'Rammbock, Feuer und Gas zugleich. Bring gute Ausrüstung mit.',v:'Kopfgeld',vt:'Besiegte Plünderer lassen zusätzlich Schrott fallen.'}];
MOB.ramme={n:'Rammbock',hp:150,dmg:15,sp:24,r:6,atk:1.6,see:120,mensch:1,hv:1,wall:1.5,dr:[['metall',1,3,6],['schrott',1,5,9]]};
MOB.brenner={n:'Brandstifter',hp:54,dmg:9,sp:34,r:5,atk:1.4,see:150,mensch:1,dr:[['molo',.5,1,1],['pulver',.8,2,4],['stoff',.5,1,3]]};
MOB.nebler={n:'Nebelwerfer',hp:54,dmg:9,sp:34,r:5,atk:1.4,see:150,mensch:1,dr:[['jod',.35,1,1],['pulver',.8,2,4],['teile',.2,1,1]]};
const bandArt=()=>BANDEN[S.bd.n%4],bandAn=()=>!!(S.bd&&S.bd.m>=0&&!(S.bd.p>dayNo())&&!S.wo),bandSieg=k=>!!(S.bd&&(S.bd.s||[]).includes(k));
const bandName=()=>bandAn()?'Die '+bandArt().n:'Plünderer',bandHQ=()=>!!(S.fst&&S.fst.hq&&!S.fst.leer);
const BZW=[[()=>S.st.raz||0,3,'Überfall abwehren'],[()=>S.st.fest||0,3,'Festung ausrauben'],[()=>S.st.lager||0,1,'Lager räumen'],[()=>S.st.schm||0,1,'Schmuggler ausnehmen']];
let bdT=0;
function neueBande(n){const b=S.bd=S.bd||{s:[]};b.n=n;b.x=b.m=Math.min(10,6+n);b.z=BZW.map(q=>q[0]());b.hq=0;b.p=0;const a=bandArt();UI.big('Eine Bande ist auf der Insel','Die '+a.n+' unter „'+a.c+'“');UI.big('Mach sie schwächer',a.m);SND.fx('horn');UI.dirty=1;SAVE.now(S)}
function bandeTakt(dt){if(S.tp)return;if(E.length)bandeKampf(dt);
  if((bdT-=dt)>0)return;bdT=.7;if(S.wo||S.in||dead)return;const b=S.bd,d=dayNo();
  if(!b||b.p&&d>=b.p){if((b||d>=8)&&frac()>.27&&frac()<.7&&!S.raz&&!UI.p)neueBande(b?b.n+1:0);return}
  if(b.p)return;
  // Siege zählen, egal wo sie passieren
  let q=0;BZW.forEach((w,k)=>{const n=w[0]();if(n>b.z[k])q+=(n-b.z[k])*w[1];b.z[k]=n});
  if(q&&b.m>0){b.m=Math.max(0,b.m-q);const a=bandArt();if(b.m<=0){b.hq=1;S.fsN=0;UI.big('Die '+a.n+' sind am Ende','„'+a.c+'“ verschanzt sich in einem Hauptquartier')}else UI.toast('Die '+a.n+' werden schwächer: noch '+b.m+' von '+b.x);UI.dirty=1;SAVE.now(S)}
  // Die nächste Festung wird zum Hauptquartier
  const f=S.fst;if(b.hq&&f&&!f.hq&&!f.leer&&f.w.some(w=>w[0]==='chef')&&!E.some(e=>e.fst)){f.hq=1;f.t=S.t;UI.big('Hauptquartier entdeckt','Besiege „'+bandArt().c+'“, dann ist die Bande zerschlagen');SND.fx('horn');SAVE.now(S)}
  if(b.hq&&f&&f.leer&&hyp(f.x*T-P.x,(f.y-4)*T-P.y)>400)f.t=Math.min(f.t,S.t-1.1);if(b.hq&&!f&&S.fsN>d+1)S.fsN=d+1}
// Wurf und Anführer: eigene Uhr, das Laufen bleibt, wie es ist
function bandeKampf(dt){for(const e of E){if(e.hp<=0||e.flieh)continue;
    if(e.k==='chef'&&e.fst&&bandHQ()&&!e.bdc){e.bdc=1;e.hp=e.max=Math.round(e.max*(1.25+Math.min(6,S.bd.n)*.15));e.wt=2.5}
    const a=e.bdc?bandArt().k:e.k;if(!e.bdc&&a!=='brenner'&&a!=='nebler')continue;if(e.st!=='chase'||dead||(e.z||0)!==S.fz)continue;e.wt=(e.wt??1.5+Math.random()*1.5)-dt;if(e.wt>0)continue;
    const d=hyp(P.x-e.x,P.y-e.y);if(d>150||d<34&&!e.bdc||!los(e.x,e.y-4,P.x,P.y-4)&&d>90){e.wt=.5;continue}
    e.wt=(e.bdc?4.4:5.2)+Math.random()*1.4;const w=a==='ramme'?'stoss':a==='brenner'?'feuer':a==='nebler'?'gas':['feuer','gas','stoss'][(e.bw=(e.bw||0)+1)%3];
    if(w==='stoss'){const g=Math.atan2(P.y-e.y,P.x-e.x);for(let k=-1;k<2;k++)TEL.push({k:'line',x:e.x,y:e.y,a:g+k*.42,len:120,w:13,l:.95,max:.95,f(){if(e.hp<=0)return;SND.fx('slam');shake=Math.max(shake,6);const vx=Math.cos(this.a),vy=Math.sin(this.a),x=P.x-this.x,y=P.y-this.y,l=x*vx+y*vy;for(let i=10;i<120;i+=14)wolke(this.x+vx*i,this.y+vy*i,'#a89a7c',{g:.9,l:.5,a:.5});if(l>0&&l<124&&Math.abs(x*vy-y*vx)<12)hurt(20,this.x,this.y,'„'+bandArt().c+'“')}});num(e.x,e.y-38,'!','#ff7a4a');continue}
    const n=e.bdc?2:1;for(let k=0;k<n;k++)wurfAuf(e,P.x+(k?(Math.random()-.5)*90:(P.vx||0)*.3),P.y+(k?(Math.random()-.5)*70:0),w)}}
// Bogenwurf mit Vorwarnkreis
function wurfAuf(e,x,y,w){const z=e.z||0,t=1.05,o={k:'circ',x,y,r:32,l:t,max:t,x0:e.x,y0:e.y-14,wf:w,f(){if(w==='feuer'){SND.fx('glas');FEU.push({x,y,r:30,l:4.5,t:.12,z});for(let k=0;k<18;k++)part(x,y,['#ffd24a','#ff7a2e','#e2562a'][k%3],80,.6)}else{SND.fx('open');GAS.push({x,y,r:36,l:5,t:.35,z})}}};TEL.push(o);SND.fx('swing')}
function malWurf(X,ox,oy,t){for(const o of TEL){if(!o.wf||o.l<0)continue;const q=clamp(1-o.l/o.max,0,1),x=lerp(o.x0,o.x,q)-ox|0,y=lerp(o.y0,o.y,q)-oy-Math.sin(q*Math.PI)*46|0;X.fillStyle='#15141a';X.fillRect(x-2,y-3,5,7);X.fillStyle=o.wf==='gas'?'#808e34':'#b87a3a';X.fillRect(x-1,y-2,3,5);X.fillStyle=o.wf==='gas'?'#d8f060':(t*20|0)%2?'#ffe08a':'#ff7a2e';X.fillRect(x,y-5,2,2)}
  for(const e of E)if(e.bdc&&e.hp>0&&(e.z||0)===S.fz){const b=e.x-ox-15|0,y=e.y-oy-44|0;X.fillStyle='#15141a';X.fillRect(b,y,30,5);X.fillStyle=bandArt().f;X.fillRect(b+1,y+1,28*clamp(e.hp/e.max,0,1),3)}}
// Der Rammbock trägt vorn einen Schild
function rammSchild(e,d,kx,ky){if(EXPL||!kx&&!ky||e.stun>0||e.tau>0)return d;const v=[[0,1],[0,-1],[1,0],[-1,0]][e.dir];if(kx*v[0]+ky*v[1]>-Math.hypot(kx,ky)*.35)return d*1.25;burst(e.x+v[0]*8,e.y-10,['#d5dce2','#ffe08a'],4,60);if(!(e.rs>S.play)){e.rs=S.play+1.6;num(e.x,e.y-36,'Von hinten!','#a8b1bb');SND.fx('metal')}return d*.25}
// Wer kommt beim Überfall? Sonderleute ersetzen Plünderer, es werden nicht mehr
function raubArt(k,r,da){if(k==='chef'||!bandAn())return k;const a=bandArt().k,l=a?[a]:['ramme','brenner','nebler'];r.bs=r.bs||0;const max=Math.min(3,1+(r.tot/5|0));if(r.bs>=max||k==='sprenger')return k;const q=l[r.bs%l.length];if(da.some(e=>e.k===q)||da.length<1)return k;r.bs++;return q}
function bandeRaub(g){const b=S.bd;if(bandAn()&&g.length&&b.m>0&&b.m<b.x){b.m++;UI.toast('Die Beute macht die '+bandArt().n+' stärker')}}
function bandeTot(e){const b=S.bd;if(!b)return;if(e.m.mensch&&bandSieg(3)&&(e.raz||e.fst||e.lag))drop('schrott',4,e.x,e.y);if(!e.bdc)return;
  const a=bandArt(),n=b.n,neu=!bandSieg(n%4);if(neu)b.s.push(n%4);b.hq=0;b.m=-1;b.p=dayNo()+3;S.razN=Math.max(S.razN||0,dayNo()+3);if(S.razN%5===0)S.razN++;S.st.bande=(S.st.bande||0)+1;S.pkt=(S.pkt||0)+2;S.raz=null;
  for(const[i,q]of[['gold',6+Math.min(8,n*2)],['leg',4+Math.min(8,n)],['teile',6],['metall',20]])drop(i,q,e.x,e.y);xp(120+n*30);shake=10;SND.fx('quest');
  UI.big('Die '+a.n+' sind zerschlagen','„'+a.c+'“ ist besiegt. Drei Tage Ruhe und 2 Fähigkeitspunkte');if(neu)UI.big('Neuer Vorteil: '+a.v,a.vt);UI.dirty=1;quest();SAVE.now(S)}
// ---------- Fenster ----------
const bandPreis=()=>({schrott:30+Math.min(6,S.bd.n)*12+(S.bd.x-Math.max(0,S.bd.m))*2,gold:2+Math.min(6,S.bd.n)});
const bandHat=()=>Object.entries(bandPreis()).every(([k,n])=>cnt(k)>=n);
function bandeKarte(){const b=S.bd;if(!b||S.tp)return'';const a=bandArt(),v=(b.s||[]).map(k=>`<p class="schv"><b>${BANDEN[k].v}</b> ${BANDEN[k].vt}</p>`).join('');
  if(b.p)return`<div class="kapi" style="border-color:#8fd08a"><p>Ruhe auf der Insel</p><p class="dim">Die ${a.n} sind zerschlagen. Ab Tag ${b.p} kann eine neue Bande kommen.</p></div>${v}`;
  const w=S.raz&&S.raz.st==='warn';let h=`<div class="kapi" style="border-color:${a.f}"><p>Bande: ${a.n}</p><div class="bar x"><u style="width:${b.m/b.x*100}%;background:${a.f}"></u></div><p class="dim">${b.hq?`Am Ende. ${bandHQ()?`Stürme das Hauptquartier und besiege „${a.c}“.`:`„${a.c}“ baut am nächsten Vormittag ein Hauptquartier.`}`:`Stärke ${b.m} von ${b.x}. ${a.m}`}</p>`;
  if(!b.hq)h+=`<div class="cost">${BZW.map(q=>`<span>${q[2]} −${q[1]}</span>`).join('')}</div>`;
  if(w)h+=`<p>Sie kommen heute um 12 Uhr. Du kannst dich freikaufen, dann werden sie aber stärker.</p><div class="cost">${UI.cost(bandPreis())}</div><div class="row"><button data-a="bdz"${bandHat()?'':' disabled'}>Freikaufen</button></div>`;
  else if(!b.hq&&!S.raz&&!S.wo&&!S.in)h+=`<div class="row"><button data-a="bdh"${S.razN===bandMorgen()?' disabled':''}>${S.razN===bandMorgen()?'Sie kommen an Tag '+S.razN:'Zum Kampf herausfordern'}</button></div>`;
  return h+'</div>'+v}
const bandMorgen=()=>{const d=dayNo()+1;return d%5?d:d+1};
function bandeTun(k){if(!bandAn())return;if(k==='bdz'){if(!S.raz||S.raz.st!=='warn'||!bandHat())return;for(const[i,n]of Object.entries(bandPreis()))take(i,n);S.raz=null;S.razN=naechster(dayNo());if(S.bd.m>0)S.bd.m=Math.min(S.bd.x,S.bd.m+2);SND.fx('craft');UI.toast('Freigekauft. Heute kommt niemand.')}
  else if(!S.raz){S.razN=bandMorgen();SND.fx('horn');UI.toast('Die '+bandArt().n+' kommen an Tag '+S.razN+'. Bereite deine Basis vor!')}UI.dirty=1;SAVE.now(S)}
// ---------- Bilder ----------
function bandeFiguren(){const v=PAL.pluend;PAL.brenner={...v,coat:'#5a2a20',coat2:'#3d1a14',coat3:'#8a4232',scarf:'#ff9a3a',helm:'#4a3a34',helm2:'#2f2420',helm3:'#75594c',visor:'#ffb545',pack:'#c8452f',pack2:'#8f2a2a',pack3:'#ef6a58'};
  PAL.nebler={...v,coat:'#4a5434',coat2:'#333b24',coat3:'#6d7a4c',scarf:'#2a2d22',helm:'#3a4030',helm2:'#262a1f',helm3:'#5c6549',visor:'#d8f060',pack:'#a9b84f',pack2:'#7d8a34',pack3:'#d8f060'};PAL.ramme={...v,coat:'#6a4a32',coat2:'#4a3322',coat3:'#8f6646',scarf:'#2a2420',cap:0,helm:'#7a4a2a',helm2:'#54321c',helm3:'#b0703f',plate:'#77838a',plate3:'#b9bec4'};
  for(const k of['brenner','nebler'])makeSet(k,PAL[k],1);makeSet('ramme',PAL.ramme,1);
  // Schild mit Rammdorn vor dem Körper
  const s=CH.ramme;for(let d=0;d<3;d++)s[d]=s[d].map((c,f)=>{const n=cv(c.width+8,c.height),g=n.x||n.getContext('2d'),y=f%2;g.drawImage(c,4,0);const w=n.width;
      if(d===1)return n;if(d===0){R(n,8,17+y,20,15,'#15141a');R(n,9,18+y,18,13,'#77838a');R(n,9,18+y,18,2,'#b9bec4');R(n,9,29+y,18,2,'#4a5358');R(n,14,18+y,1,13,'#4a5358');R(n,21,18+y,1,13,'#4a5358');R(n,16,22+y,4,5,'#a8622f');R(n,17,23+y,2,3,'#e0905a');R(n,10,21+y,1,1,'#e2e6ea');R(n,25,21+y,1,1,'#e2e6ea')}
      else{R(n,w-11,14+y,6,20,'#15141a');R(n,w-10,15+y,4,18,'#77838a');R(n,w-10,15+y,1,18,'#4a5358');R(n,w-7,15+y,1,18,'#b9bec4');R(n,w-6,22+y,5,4,'#15141a');R(n,w-6,23+y,4,2,'#a8622f')}return n});s[3]=s[2].map(flip);s.w=s.slice(0,4).map(a=>a.map(white))}
Object.assign(STIMME,{ramme:[70,.9,480,260]});
