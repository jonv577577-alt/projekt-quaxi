// Restlicht: Fische. 16 Arten nach Gewässer, Tageszeit und Wetter, große wehren sich an der Leine, Rekorde im Angelbuch.
// S.fb={Art:[Anzahl, größter in cm]}, S.fbB = abgeholte Belohnungsstufen. Im Rucksack bleibt es beim Gegenstand „fisch“, große geben mehr.
'use strict';
Object.assign(I,{gangel:{n:'Meisterangel',r:3,k:'rod',d:'Beißt doppelt so schnell und lockt größere Fische an.'}});
// o Orte · z Zeit (t Tag, n Nacht, r Regen, b Blutmond) · g Größe cm · w Häufigkeit · c Farben dunkel, mittel, hell, Flosse · f Form · h Hinweis
const FISA={
 barsch:{n:'Flussbarsch',o:['see'],g:[14,38],w:10,c:['#4a5a2c','#7d9444','#c3d07a','#d8583a'],f:0,h:'Im See und im Fluss, fast immer.'},
 forelle:{n:'Bachforelle',o:['see'],g:[20,55],w:5,rw:3,c:['#5a4a34','#a08a58','#e0cf9a','#c8452f'],f:0,p:1,h:'Süßwasser. Bei Regen beißt sie viel öfter.'},
 karpfen:{n:'Karpfen',o:['see'],z:'t',g:[35,95],w:4,c:['#6a4a1e','#a87c34','#e2bd6a','#8a5a24'],f:4,h:'Süßwasser, nur bei Tag. Schwer und stark.'},
 hecht:{n:'Hecht',o:['see'],g:[45,125],w:3,c:['#2f4a34','#5a7f4a','#aac488','#7a8f4a'],f:1,p:1,h:'Süßwasser. Ein langer Räuber, der kämpft.'},
 aal:{n:'Aal',o:['see','kueste'],z:'n',g:[40,110],w:5,c:['#22262c','#444c52','#8a9088','#33383e'],f:2,h:'Am Ufer, nur bei Nacht.'},
 wels:{n:'Wels',o:['see'],z:'n',g:[80,220],w:1.4,c:['#2a2a32','#4c4a58','#8c8698','#3a3844'],f:5,s:1,h:'Süßwasser, nur bei Nacht. Der Riese der Insel.'},
 makrele:{n:'Makrele',o:['kueste','meer','palme','vulkan'],g:[20,48],w:9,c:['#1f4a6a','#3f86a8','#c4e4ea','#2a5f80'],f:0,p:2,h:'Überall im Salzwasser.'},
 scholle:{n:'Scholle',o:['kueste'],g:[22,60],w:5,c:['#5a4630','#8a7048','#c8ac78','#e08a3a'],f:3,p:1,h:'An der Küste der Hauptinsel.'},
 dorsch:{n:'Dorsch',o:['kueste','meer','frost'],g:[35,115],w:4,c:['#4e4c34','#8a8558','#d4cda0','#6a6844'],f:4,p:1,h:'Küste, offenes Meer und Frostkap.'},
 mondf:{n:'Silbermond',o:['kueste','meer'],z:'n',g:[30,80],w:1.2,c:['#6a78a8','#b4c4ec','#f4f8ff','#8fa4e0'],f:3,s:1,h:'Salzwasser, nur bei Nacht. Sehr selten.'},
 thun:{n:'Thunfisch',o:['meer'],g:[80,260],w:3,c:['#1a2c4a','#34588a','#d0dce6','#e8c43a'],f:1,h:'Nur draußen auf dem offenen Meer.'},
 schwert:{n:'Schwertfisch',o:['meer','palme'],z:'t',g:[140,340],w:1,c:['#26304e','#4a5f92','#c4d2e6','#36446c'],f:6,s:1,h:'Offenes Meer und Palmeninsel, nur bei Tag.'},
 papagei:{n:'Papageifisch',o:['palme'],g:[25,70],w:6,c:['#1f7a8a','#38c0b4','#ffe07a','#f0629a'],f:4,h:'Rund um die Palmeninsel.'},
 saibling:{n:'Eissaibling',o:['frost'],g:[30,85],w:7,c:['#4a7a9a','#8ac4dc','#ecfaff','#e88a7a'],f:0,p:1,h:'Im eiskalten Wasser am Frostkap.'},
 glutf:{n:'Glutflosser',o:['vulkan'],g:[30,100],w:4,c:['#3a1a18','#a83a1e','#ffb24a','#ff7a2e'],f:4,p:1,s:1,h:'Wo Lava das Meer am Aschehorn wärmt.'},
 blutf:{n:'Blutflosser',o:['see','kueste','meer'],z:'b',g:[60,180],w:6,c:['#3a0c14','#8f1a26','#ff6a5a','#c8242e'],f:1,s:1,h:'Beißt nur in der Nacht des Blutmonds.'}};
const FISK=Object.keys(FISA),FBL=[[4,'40 Schrott und 6 Elektroteile',()=>{fbGib('schrott',40);fbGib('teile',6)}],[8,'die Meisterangel',()=>fbGib('gangel',1)],[12,'2 Perlen und 1 Fähigkeitspunkt',()=>{fbGib('perle',2);S.pkt=(S.pkt||0)+1}],[16,'12 Gold und 2 Fähigkeitspunkte',()=>{fbGib('gold',12);S.pkt=(S.pkt||0)+2}]];
const fbGib=(i,q)=>drop(i,q,P.x,P.y+4),fbN=()=>Object.keys(S.fb||{}).filter(k=>FISA[k]).length,cmT=n=>n>=100?(n/100).toFixed(2).replace('.',',')+' m':n+' cm';
function gewaesser(i){if(!S.wo)return salzig(i)?'kueste':'see';const x=i%S.over.w,y=i/S.over.w|0,q=S.over.poi.find(q=>['palme','frost','vulkan'].includes(q.k)&&hyp(q.x-x,q.y-y)<q.r*1.7);return q?q.k:'meer'}
const fisZeit=z=>!z||(z==='t'?!isNight():z==='n'?isNight():z==='b'?isNight()&&blood():true);
function fischWahl(ort,rnd=Math.random){const m=P.inv[P.sel]&&P.inv[P.sel].i==='gangel',l=FISK.map(k=>[k,FISA[k]]).filter(([,f])=>f.o.includes(ort)&&fisZeit(f.z)).map(([k,f])=>[k,f.w*(f.rw&&rainNow()>.15?f.rw:1)*(f.s&&m?1.6:1)]);let q=rnd()*l.reduce((a,e)=>a+e[1],0);const k=(l.find(e=>(q-=e[1])<=0)||l[0])[0],[a,b]=FISA[k].g,u=Math.pow(rnd(),m?1.3:2);return{k,cm:Math.round(a+(b-a)*u)}}
// ---------- Anbiss, Kampf an der Leine, Fang ----------
let FANG=null;
function anbiss(){const r=Math.random(),x=FI.x,y=FI.y;const spr=()=>{for(let k=0;k<10;k++)part(x,y,'#cfeef2',55);SND.fx('splash')};
  if(r<.13){FI=null;spr();S.st.fisch=(S.st.fisch||0)+1;if(r<.015&&!S.wo&&!S.in){add('skarte',1);say('Eine Flasche mit einer Schatzkarte!')}else if(r<.1)add('schrott',2+Math.floor(Math.random()*4));else{add('leder',2);say('Nur ein alter Stiefel')}SND.fx('pick');quest();return}
  const f=fischWahl(FI.o||(FI.o=gewaesser(idx(tx(x),tx(y)))));spr();if(f.cm<45)return fischFang(f);
  FI.k={...f,p:.3,s:.2,zieht:0,t:.9,kr:clamp((f.cm-40)/200,.05,1),a:0};if(!S.fbH){S.fbH=1;say('Ein Großer! Zieh, wenn er ruhig ist. Warte, wenn er zerrt')}}
function drillZug(){const k=FI.k;if(k.zieht){k.s+=.36+.12*k.kr;SND.noise(.07,2400,{v:.12,q:5});shake=Math.max(shake,1.5)}else{k.p+=.088-.046*k.kr;k.s+=.06;SND.tone(300+k.p*260,.06,{v:.07})}drillEnde()}
function drillEnde(){const k=FI&&FI.k;if(!k)return;if(k.s>=1){FI=null;SND.fx('no');say(FISA[k.k].n+' hat die Leine zerrissen');return}if(k.p>=1){for(let q=0;q<16;q++)part(FI.x,FI.y,'#cfeef2',70);SND.fx('splash');fischFang(k);return}if(k.p<=0){FI=null;say('Der Fisch ist weg')}}
function drill(dt){const k=FI.k;k.a+=dt;k.t-=dt;if(k.t<=0){k.zieht=k.zieht?0:1;k.t=k.zieht?.65+Math.random()*(.4+.6*k.kr):.95+Math.random()*(1.3-.55*k.kr);if(k.zieht){SND.fx('splash');num(FI.x-4,FI.y-14,'!','#ff7a5a')}}
  k.s=Math.max(0,k.s-dt*.34);k.p-=dt*(k.zieht?.07+.07*k.kr:.015);const v=k.zieht?30:12;FI.fx=(FI.fx||0)+Math.cos(k.a*(k.zieht?3.4:1.5))*v*dt;FI.fy=(FI.fy||0)+Math.sin(k.a*2.1)*v*.4*dt;if(k.zieht&&Math.random()<dt*22)part(FI.x+FI.fx,FI.y+FI.fy,'#cfeef2',42);drillEnde()}
function fischFang(f){FI=null;const d=FISA[f.k],b=(S.fb=S.fb||{})[f.k],neu=!b,rek=b&&f.cm>b[1],q=1+(f.cm>=45?1:0)+(f.cm>=90?2:0)+(f.cm>=180?3:0);S.fb[f.k]=[(b?b[0]:0)+1,Math.max(b?b[1]:0,f.cm)];S.st.fisch=(S.st.fisch||0)+1;S.st.fart=fbN();add('fisch',q);FANG={k:f.k,t:2.2,x:P.x,y:P.y};SND.fx('pick');xp(neu?14:f.cm>=90?6:2);
  if(neu){SND.fx('quest');UI.big(d.n+', '+cmT(f.cm),'Neu im Angelbuch: '+fbN()+' von '+FISK.length)}else if(rek){SND.fx('craft');say(`Neuer Rekord: ${d.n}, ${cmT(f.cm)}`)}else say(`${d.n}, ${cmT(f.cm)}`);
  const n=fbN();FBL.forEach(([z,t,g],i)=>{if(n>=z&&(S.fbB||0)<=i){S.fbB=i+1;g();UI.done('Angelbuch: '+t)}});quest();UI.dirty=1;if(neu)SAVE.now(S)}
const angelText=()=>FI.k?FI.k.zieht?'Warten!':'Ziehen!':FI.b?'Ziehen!':'Warten …';
function malDrill(X,ox,oy,dt){if(FI&&FI.k){const k=FI.k,x=Math.round(FI.x+(FI.fx||0)-ox),y=Math.round(FI.y+(FI.fy||0)-oy),l=Math.round(clamp(k.cm/11,7,24)),r=Math.cos(k.a*(k.zieht?3.4:1.5))>0?1:-1;X.fillStyle='rgba(10,24,40,.5)';for(let q=0;q<l;q++){const h=Math.round(Math.sin(q/l*Math.PI)*l*.22+1),w=Math.sin(REN.t*(k.zieht?18:7)+q*.5)*1.4;X.fillRect(x+r*(q-(l>>1)),Math.round(y+7+w-h/2),1,h)}
    const bx=Math.round(P.x-ox)-19,by=Math.round(P.y-oy)-47,bar=(Y,v,c)=>{X.fillStyle='#15141a';X.fillRect(bx-1,Y-1,40,6);X.fillStyle='#3a323a';X.fillRect(bx,Y,38,4);X.fillStyle=c;X.fillRect(bx,Y,Math.round(38*clamp(v,0,1)),4);X.fillStyle='rgba(255,255,255,.35)';X.fillRect(bx,Y,Math.round(38*clamp(v,0,1)),1)};bar(by,k.p,'#6fd07a');bar(by+7,k.s,k.s>.7?'#ff5a4a':k.s>.4?'#ffb545':'#8fa4b8')}
  if(FANG){FANG.t-=paused?0:dt;const c=FBI[FANG.k];if(FANG.t<=0||!c)FANG=null;else{const u=2.2-FANG.t,h=Math.min(1,u*4)*14;X.globalAlpha=Math.min(1,FANG.t*3);X.save();X.translate(Math.round(P.x-ox),Math.round(P.y-oy-34-h));X.rotate(Math.sin(u*14)*Math.max(0,.35-u*.2));X.drawImage(c,-(c.width>>1),-(c.height>>1));X.restore();X.globalAlpha=1}}}
function angelbuchHTML(){const f=S.fb||{},n=fbN(),b=FBL.find(z=>n<z[0]);return`<p class="dim">${n} von ${FISK.length} Arten gefangen.${b?` Mit ${b[0]} Arten bekommst du ${b[1]}.`:' Das Angelbuch ist voll!'}</p><div class="list fibu">`+FISK.map(k=>{const d=FISA[k],e=f[k];return`<div class="rec fi${e?'':' zu'}"><i style="background-image:url(${FBU[k]})"></i><span><b>${e?d.n:'???'}</b><small>${e?`Größter ${cmT(e[1])} · ${e[0]}× gefangen`:d.h}</small></span></div>`}).join('')+'</div>'}

// ---------- Bilder ----------
const FBI={},FBU={};
function fischBilder(){for(const k of FISK){const{c:[a,m,h,fl],f,p}=FISA[k],c=cv(48,24),
  schw=(x,s)=>{for(let i=0;i<s;i++){R(c,x-i,12-i,1,2,fl);R(c,x-i,11+i,1,2,fl)}R(c,x-s+1,12-s+1,1,s*2-1,fl)};
  const leib=(x0,x1,H,y=12)=>{for(let x=x0;x<=x1;x++){const u=(x-x0)/(x1-x0),v=Math.pow(Math.sin(Math.PI*Math.min(1,u*.86+.07)),.72),q=Math.max(1,Math.round(H*v));R(c,x,y-q,1,q*2,m);R(c,x,y-q,1,Math.max(1,Math.round(q*.62)),a);R(c,x,y+Math.round(q*.3),1,Math.max(1,Math.round(q*.7)),h)}};
  const auge=(x,y)=>{R(c,x,y,3,3,'#f4f0dc');R(c,x+1,y+1,2,2,'#101014')};
  if(f===2){for(let x=3;x<45;x++){const y=12+Math.sin(x*.27)*3,q=x>38?3:2;R(c,x,Math.round(y-q),1,q*2,m);R(c,x,Math.round(y-q),1,2,a);R(c,x,Math.round(y+q-1),1,1,h);if(x<36)R(c,x,Math.round(y-q-1),1,1,fl)}auge(41,Math.round(10+Math.sin(42*.27)*3))}
  else if(f===3){leib(8,40,9);for(let x=11;x<37;x+=1){R(c,x,2+Math.round(Math.abs(x-24)*.24),1,2,fl);R(c,x,20-Math.round(Math.abs(x-24)*.24),1,2,fl)}schw(9,5);auge(34,8)}
  else{const[x0,x1,H]={0:[11,43,6],1:[9,45,5],4:[11,42,8],5:[8,43,7],6:[8,36,5]}[f];schw(x0+1,f===4?7:f===5?4:6);if(f!==5){for(let i=0;i<9;i++)R(c,21+i,12-H-3+(i>>1)-(f===4?1:0),1,4,fl)}else R(c,16,18,16,2,fl);leib(x0,x1,H);R(c,27,14,5,3,fl);R(c,28,15,5,2,a);R(c,20,12+H-1,4,3,fl);auge(x1-7,f===4?8:9);R(c,x1-2,13,3,1,'#101014');R(c,x1-10,9,1,6,a);
    if(f===5){line(c,x1-1,14,46,20,a);line(c,x1-3,15,41,21,a);line(c,x1,11,47,8,a)}if(f===6){line(c,36,12,47,11,a,2);R(c,37,11,9,1,h);for(let i=0;i<7;i++)R(c,20+i,2+(i>>1),1,6,fl)}}
  if(p===1){const r=RNG(k.length*31+7);for(let i=0;i<13;i++){const x=14+r()*20|0,y=8+r()*7|0;R(c,x,y,2,1,i%3?fl:h)}}if(p===2)for(let x=15;x<35;x+=3)line(c,x,7,x+1,10,'#12304a');
  FBI[k]=outline(c,'#14161c');FBU[k]=c.toDataURL()}}
function fischSymbole(mk){fischBilder();mk('gangel',c=>{line(c,2,14,11,2,'#a67c1f',2);line(c,3,13,11,2,'#ffe08a');line(c,12,2,13,9,'#ffffff');R(c,12,10,2,2,'#58e0ff');R(c,12,12,2,1,'#ffffff');R(c,4,10,3,3,'#e0b23c');R(c,5,11,1,1,'#fff6c8')})}
