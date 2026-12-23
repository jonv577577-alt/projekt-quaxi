// Restlicht: Infizierte je Ort (Soldat, Arbeiter, Patient, Bauer, Polizist), Schläfer, Kriecher und Lauerer.
// Es werden nicht mehr Gegner, sie treten an die Stelle gewöhnlicher Schlurfer und Renner. MOB.x.als: zählt für Aufträge wie diese Art
'use strict';
MOB.zsoldat={n:'Infizierter Soldat',hp:56,dmg:13,sp:26,r:5,atk:1.1,see:115,als:'schlurf',dr:[['kugel',.6,2,5],['schrott',.3,1,3],['verband',.15,1,1]]};
MOB.zpolizist={n:'Infizierter Polizist',hp:42,dmg:11,sp:29,r:5,atk:1,see:120,als:'schlurf',dr:[['kugel',.5,1,3],['stoff',.35,1,2]]};
MOB.zarbeiter={n:'Infizierter Arbeiter',hp:46,dmg:12,sp:25,r:5,atk:1.1,see:110,als:'schlurf',dr:[['schrott',.6,2,5],['kohle',.25,1,3],['teile',.05,1,1]]};
MOB.zpatient={n:'Infizierter Patient',hp:30,dmg:10,sp:33,r:5,atk:.95,see:105,als:'schlurf',dr:[['stoff',.6,1,3],['verband',.25,1,1],['jod',.06,1,1]]};
MOB.zbauer={n:'Infizierter Bauer',hp:40,dmg:12,sp:25,r:5,atk:1.1,see:110,als:'schlurf',dr:[['saat',.45,1,2],['mais',.3,1,2],['stoff',.3,1,2]]};
MOB.kriech={n:'Kriecher',hp:26,dmg:9,sp:19,r:5,atk:1.2,see:80,als:'schlurf',fo:3,dr:[['stoff',.4,1,2],['schrott',.25,1,2]]};
MOB.lauer={n:'Lauerer',hp:46,dmg:15,sp:36,r:5,atk:1.3,see:150,als:'renner',dr:[['leder',.5,1,2],['schrott',.4,2,4],['adren',.06,1,1]]};
const ORTART={camp:'zsoldat',town:'zpolizist',gas:'zarbeiter',kraft:'zarbeiter',stollen:'zarbeiter',mast:'zarbeiter',klinik:'zpatient',farm:'zbauer'},ORTQ={town:.4,mast:.5};
// Art nach Ort und Boden, höchstens ein Kriecher und ein Lauerer zugleich
function ortArt(k,poi,x,y){if(S.wo||!['schlurf','renner'].includes(k))return k;const r=Math.random(),d=dayNo(),da=q=>E.some(e=>e.k===q&&e.hp>0),bl=blood();
  if(!bl&&d>=5&&Z.g[idx(tx(x),tx(y))]===G.FOREST&&!da('lauer')&&r<.3)return'lauer';
  if(!bl&&d>=2&&!da('kriech')&&r>.86)return'kriech';
  const a=poi&&ORTART[poi.k];return a&&k==='schlurf'&&Math.random()<(ORTQ[poi.k]||.8)?a:k}
function schlafen(e,poi){if(e.k==='kriech'){e.schl=1;return}if(blood()||isNight()||!(e.m.als==='schlurf'||e.k==='schlurf')||Math.random()>(poi?.6:.4))return;e.schl=1;if(Math.random()<.5)e.dir=[0,2,3][Math.random()*3|0]}
// ---------- Verhalten ----------
function wecken(e){if(!e.schl)return;e.schl=0;e.st='chase';e.cd=Math.max(e.cd,.45);num(e.x,e.y-(e.k==='kriech'?12:32),'!','#ff7a4a');if(hyp(e.x-P.x,e.y-P.y)<220)SND.bei(e,'growl');for(const o of E)if(o!==e&&o.schl&&o.k!=='kriech'&&hyp(o.x-e.x,o.y-e.y)<34)o.st='chase'}
// Wie weit dich ein Schläfer hört: rennen weit, stehen kaum, schleichen fast gar nicht
const hoerK=()=>P.roll>0?80:P.leis?13:P.mov?64:20;
function infTakt(e,dt,dx,dy,d){
  if(e.schl){if(e.st==='chase'||KR&&gelockt(e,d)){wecken(e);return false}e.mv=0;
    if(e.k==='kriech'){if(!dead&&d<30&&(e.z||0)===S.fz)wecken(e);return true}
    const h=hoerK()*(tal(5,0)?.75:1)*(rainNow()>.5?.7:1);e.hm=clamp((e.hm||0)+(!dead&&d<h&&(e.z||0)===S.fz?dt*(d<h*.5?2.6:1.3):-dt*.5),0,1);
    if(d<95&&!S.st.schlT&&!dead){S.st.schlT=1;say('Der schläft. Schieb den Stick nur leicht an, dann schleichst du vorbei oder überraschst ihn.')}
    if(e.hm>=1)wecken(e);else if(e.hm>.35&&!(e.hz2>0)){e.hz2=1.4;num(e.x,e.y-32,'?','#e8dcc0')}e.hz2=(e.hz2||0)-dt;return true}
  if(e.k!=='lauer')return false;
  // Lauerer: duckt sich, zeigt seine Bahn und springt. Geht der Sprung ins Leere, liegt er kurz offen
  if(e.dash>0){e.dash-=dt;const a=e.x,b=e.y;move(e,e.ljx*285*dt,e.ljy*285*dt,4,1);e.an+=dt*7;e.mv=1;e.hoch=Math.sin(clamp(e.dash/.4,0,1)*Math.PI)*9;if(Math.random()<.4)wolke(e.x,e.y+2,'#a89a7c',{g:.6,l:.35,a:.4});
    if(d<14&&(e.z||0)===S.fz&&!dead){const v=P.hp;hurt(e.dmg,e.x-e.ljx*8,e.y-e.ljy*8,'ein Lauerer');if(P.hp<v){e.dash=0;e.tr=1}}
    if(hyp(e.x-a,e.y-b)<285*dt*.3)e.dash=0;if(e.dash<=0){e.dash=0;e.hoch=0;e.cd=1.1;if(!e.tr){betaeube(e,1.1);e.ls=0;num(e.x,e.y-32,'Verfehlt!','#ffcf5a')}e.tr=0}return true}
  if(e.duk>0){if(!(e.hp<e.dh-9)){e.duk-=dt;e.mv=0;if(e.duk<=0){e.dash=.4;SND.bei(e,'growl');SND.fx('swing')}return true}e.duk=0;e.ls=1.6;for(const t of TEL)if(t.le===e)t.l=-1;num(e.x,e.y-32,'Gestört!','#ffcf5a');betaeube(e,.6);return true}
  e.ls=(e.ls??.4)-dt;
  if(e.st==='chase'&&!dead&&!(e.wu>0)&&e.ls<=0&&d>42&&d<108&&(e.z||0)===S.fz&&los(e.x,e.y-4,P.x,P.y-4)){e.duk=.62;e.dh=e.hp;e.ls=3.4;e.ljx=dx/d;e.ljy=dy/d;e.dir=Math.abs(dx)>Math.abs(dy)*.8?(dx>0?2:3):dy>0?0:1;TEL.push({le:e,k:'line',x:e.x,y:e.y,a:Math.atan2(dy,dx),len:112,w:13,l:.62,max:.62,f(){}});SND.bei(e,'luft');return true}
  return false}
// Der Kriecher packt dein Bein. Ausweichen reißt dich sofort los
function gegriffen(e){if(e.k!=='kriech'||P.inv0<.5||dead)return;P.halt=S.play+1.3;num(P.x,P.y-34,'Festgehalten!','#ff7a6a');if(!S.st.halT){S.st.halT=1;say('Ein Kriecher hält dein Bein fest. Weich aus, dann bist du frei.')}}
const haltK=()=>P.halt>S.play&&P.halt<S.play+3?(P.roll>0?(P.halt=0,1):.38):1;
// ---------- Bilder ----------
Object.assign(PAL,{
  zsoldat:{...PAL.schlurf,coat:'#5b6a42',coat2:'#424e30',coat3:'#7a8a58',pants:'#4a5238',pants2:'#363d2a',belt:'#2a2620',boot:'#1f1c18',helm:'#5f6e44',helm2:'#414c2f',helm3:'#85965f',plate:'#4c5638',plate3:'#73815a'},
  zpolizist:{...PAL.schlurf,skin:'#9aa886',skin2:'#74825f',coat:'#2f4266',coat2:'#21304c',coat3:'#486192',pants:'#262c3a',pants2:'#1b202b',belt:'#15161c',boot:'#17181d',cap:'#2a3a5c',cap2:'#15161c',cap3:'#4a6498'},
  zarbeiter:{...PAL.schlurf,coat:'#d9762a',coat2:'#a4541a',coat3:'#f0994a',pants:'#3f5068',pants2:'#2e3b4e',belt:'#3a2a1c',helm:'#e8bf38',helm2:'#ab8420',helm3:'#ffe27a',plate:'#d8d2a0',plate3:'#fff6c0'},
  zpatient:{...PAL.schlurf,skin:'#b9bfae',skin2:'#8d957f',hair:'#6a6258',hair3:'#857b6e',coat:'#a9c9c4',coat2:'#7fa29c',coat3:'#cfe6e1',belt:'#8fb0aa',scarf:'#7fa29c',pants:'#b9bfae',pants2:'#8d957f',boot:'#8d957f'},
  zbauer:{...PAL.schlurf,skin:'#a3a06c',skin2:'#7c7a4c',coat:'#a8483a',coat2:'#7a3228',coat3:'#c96a58',pants:'#3f5f86',pants2:'#2d4664',belt:'#3f5f86',cap:'#d8b866',cap2:'#a3853e',cap3:'#f0d890',plate:'#3f5f86',plate3:'#5f83b0'},
  lauer:{...PAL.renner,skin:'#8b93a0',skin2:'#626a78',eye:'#ff4a3a',coat:'#2b3a34',coat2:'#1d2925',coat3:'#40564d',beanie:'#25332e',beanie2:'#1a2521',beanie3:'#3a4f47',pants:'#2a2d33',pants2:'#1d2024',boot:'#626a78',scarf:'#1d2925',belt:'#15191a'}});
function infFiguren(tier){for(const k of['zsoldat','zpolizist','zarbeiter','zpatient','zbauer','lauer'])makeSet(k,PAL[k],1);
  // Schlafend hängen die Arme herunter
  for(const k of['schlurf','zsoldat','zpolizist','zarbeiter','zpatient','zbauer']){const r=[0,1,2].map(d=>human(PAL[k],d,0,0));r[3]=flip(r[2]);CH[k].ruhe=r}
  tier('kriech',f=>{const c=cv(36,19),a=[0,2,3,1][f],b=[3,1,0,2][f];
    R(c,1,12,5,3,'#7d2323');R(c,0,13,3,2,'#5a1a1a');line(c,2,15,6,14,'#a8443a');                       // Blutspur, wo die Beine waren
    R(c,5,10,7,5,'#4a4238');R(c,5,10,7,1,'#655b4e');R(c,5,14,7,1,'#3a342c');                             // Hüfte
    R(c,11,8,11,7,'#6a5a52');R(c,11,8,11,2,'#85736a');R(c,11,13,11,2,'#4c403a');R(c,14,10,3,3,'#8fa36f');R(c,15,11,2,1,'#6b1d1d');
    line(c,19,14,22+b,16,'#4c403a',2);R(c,22+b,15,3,2,'#6c7f52');                                        // hinterer Arm
    R(c,21,5,8,8,'#8fa36f');R(c,21,5,8,2,'#3d3b34');R(c,20,5,2,5,'#3d3b34');R(c,22,11,7,2,'#6c7f52');R(c,26,7,2,2,'#f3e27a');R(c,26,7,1,1,'#fffbd8');R(c,26,10,3,2,'#4b1f1f');R(c,27,10,1,1,'#d9d0a8');
    line(c,20,11,26+a,14,'#85736a',3);R(c,26+a,13,4,3,'#8fa36f');R(c,26+a,13,4,1,'#a9bd86');R(c,30+a,14,1,2,'#6c7f52');return outline(c)})}
Object.assign(STIMME,{zsoldat:[74,1.1,560,300],zpolizist:[88,1,640,340],zarbeiter:[78,1.2,560,300],zpatient:[118,1.2,760,420],zbauer:[80,1.1,600,320],kriech:[64,1.4,420,260],lauer:[150,.7,900,560]});
// Atemzeichen über Schläfern, damit man sie auf dem Handy erkennt
function malSchlaf(X,ox,oy,t){for(const e of E){if(!e.schl||e.k==='kriech'||e.hp<=0||(e.z||0)!==S.fz)continue;for(let k=0;k<2;k++){const q=(t*.45+k*.5+e.x*.01)%1,x=Math.round(e.x-ox+6+q*12+Math.sin(q*6)*1.5),y=Math.round(e.y-oy-30-q*18),s=q>.45?5:4;X.globalAlpha=Math.min(1,Math.sin(q*Math.PI)*1.6);for(const[c,v]of[['#15141a',1],['#eaf0ff',0]]){X.fillStyle=c;X.fillRect(x+v,y+v,s,1);X.fillRect(x+v,y+s-1+v,s,1);for(let i=1;i<s-1;i++)X.fillRect(x+s-1-i+v,y+i+v,1,1)}}
    if(e.hm>.05){X.globalAlpha=1;X.fillStyle='#15141a';X.fillRect(e.x-ox-8|0,e.y-oy-37|0,16,3);X.fillStyle=e.hm>.6?'#ff7a4a':'#ffcf5a';X.fillRect(e.x-ox-7|0,e.y-oy-36|0,14*e.hm|0,1)}}X.globalAlpha=1}
