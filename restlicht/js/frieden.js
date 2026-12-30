// Restlicht: Tagsüber gehört die Insel Menschen und Tieren. Infizierte kommen nur bei Dunkelheit heraus, und es sind wenige.
// An großen Orten stehen dafür ein paar Wachen. Sie bleiben bei ihrem Ort und kommen nach einem Sieg gut einen halben Tag nicht wieder.
'use strict';
const INFK=k=>{const m=MOB[k];return!!m&&!m.mensch&&!m.prey&&!m.beast&&!m.sea&&(!!m.als||['schlurf','renner','brecher','heuler','blaeh','schild','koloss'].includes(k))};
const ORTW={camp:2,kraft:2,klinik:2,stollen:1,turm:2,palme:1,frost:2,vulkan:2};
const wachArt=k=>k%2?'schuetze':'pluend';
// So viele Infizierte dürfen nachts höchstens unterwegs sein
const nachtMax=()=>blood()?Math.min(1+nightNo()*.35,7):isNight()?Math.min(1+Math.floor((dayNo()-1)/4),3,nordl()?1:3):0;
// Morgens verschwinden sie: wer nicht zu sehen ist, sofort, der Rest bricht nach ein paar Sekunden im Licht zusammen
let friT=0;
function friedTakt(dt){if(!S||S.in||isNight()||blood()||(friT-=dt)>0)return;friT=.5;for(const e of E){if(!e.nz||e.hp<=0||e.gone)continue;const d=hyp(e.x-P.x,e.y-P.y);if(d>120&&erscheintFrei(e.x,e.y)){e.gone=1;continue}if((e.nzt=(e.nzt||0)+.5)<5)continue;e.hp=0;SND.bei(e,'die');DEAD.push({z:e.z,k:e.k,d:e.dir,x:e.x,y:e.y,l:9,fo:e.m.fo||5,vx:0,vy:0})}}
{const u0=update;update=function(dt){u0(dt);if(P===S?.p)friedTakt(dt)}}
// Wachen und Plünderer an Fundorten warnen erst. Sie greifen an, wenn man trotzdem näher kommt, zu lange bleibt oder zuerst schießt,
// und verfolgen niemanden weit weg von ihrem Platz.
const WARN={nah:78,sicht:175,frist:7,leine:250,ruf:['Stehen bleiben!','Hau ab hier!','Das gehört uns!','Keinen Schritt weiter!'],los:['Selbst schuld!','Schnapp ihn dir!','Feuer!'],
  ist:e=>!!(e.wache||e.sold||e.not)&&e.ms==null&&!!e.m.mensch,
  zorn(e){for(const o of E)if(o.hp>0&&!o.zo&&this.ist(o)&&hyp(o.x-e.x,o.y-e.y)<200){o.zo=1;o.heim=0;o.st='chase';o.sv=0;o.cd=Math.max(o.cd,.9+Math.random()*.6)}MS.sag(e,this.los[Math.random()*this.los.length|0])},
  // true: die Wache handelt hier, das normale Angreifen bleibt aus
  takt(e,dt){e.hx??=e.x;e.hy??=e.y;const dx=P.x-e.x,dy=P.y-e.y,d=hyp(dx,dy),h=hyp(e.hx-e.x,e.hy-e.y);
    if(e.zo){if(h>this.leine||dead){e.zo=0;e.heim=1;e.wz=0;e.whp=e.hp;e.st='idle'}else{if(e.st==='idle'&&e.zw){e.zo=0;e.heim=1;e.wz=0;e.whp=e.hp}e.zw=e.st==='chase';return false}}
    if(e.hp<(e.whp??e.max)){e.whp=e.hp;this.zorn(e);return false}
    if(Math.abs(e.kx)+Math.abs(e.ky)>3)return false;
    e.fl=Math.max(0,e.fl-dt);e.cd=Math.max(0,e.cd-dt);const see=!dead&&(e.z||0)===S.fz&&d<this.sicht*(P.du?.6:1)&&los(e.x,e.y-4,P.x,P.y-4);
    if(see){e.wz=(e.wz||0)+dt;if(!(e.wr>S.play)){e.wr=S.play+5;if(e.wz<1||d<130)MS.sag(e,this.ruf[Math.random()*this.ruf.length|0])}
      if(d<this.nah&&e.wz>1.4||e.wz>this.frist&&d<130){this.zorn(e);return false}
      e.st='idle';e.mv=0;e.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?2:3):dy>0?0:1;return true}
    e.wz=Math.max(0,(e.wz||0)-dt*.5);e.st='idle';
    if(h>60)e.heim=1;if(h<24)e.heim=0;let vx=0,vy=0,v=0;if(e.heim){vx=(e.hx-e.x)/(h||1);vy=(e.hy-e.y)/(h||1);v=e.m.sp*.7}else{wander(e,dt);const l=hyp(e.wx,e.wy);if(l>.1){vx=e.wx/l;vy=e.wy/l;v=16}}
    e.mv=v>0?1:0;if(v){move(e,vx*v*dt,vy*v*dt,4,1);e.an+=dt*v*.12;e.dir=Math.abs(vx)>Math.abs(vy)?(vx>0?2:3):vy>0?0:1}return true}};
{const k0=mobKI;mobKI=function(e,dt){return WARN.ist(e)&&e.hp>0&&!(e.burn>0)&&!e.gh&&WARN.takt(e,dt)?true:k0.call(this,e,dt)}}
