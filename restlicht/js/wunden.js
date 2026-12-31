// Restlicht: Wunden bei Tieren. Wer ein Tier trifft, verletzt es wirklich: Es lahmt, zieht eine Blutspur und bricht zusammen, auch wenn es noch flieht.
'use strict';
const WUND={
 // Gilt für alle Tiere der eigenen Welt; Geister anderer Spieler rechnet deren Gerät
 tier:e=>!e.gh&&!e.sp&&e.ms==null&&(KADZ[e.k]>0||e.k==='spinne'||e.k==='krabbe'||e.k==='splitter')&&e.k!=='brutm',
 lahm(e){const v=e.hp/(e.max||e.m.hp),s=v<.4?.5:v<.7?.74:1;if(e.wuS!==s){e.wuS=s;const m=e.m0||(e.m0=e.m);e.m=s<1?Object.create(m,{sp:{value:m.sp*s,enumerable:true}}):m}},
 tropf(x,y,z,n=2){if((z||0)===(S.fz||0)&&hyp(x-P.x,y-P.y)<260)brocken(x+Math.random()*6-3,y+2,['#8a1b20','#5e1115'],n,5,{h:9,auf:4,l:16,klein:1})},
 takt(dt){if((this.t=(this.t||0)-dt)>0)return;this.t=.5;if(!S||!P||dead)return;
  for(const e of E){if(!(e.blu>0)||e.hp<=0||e.gh)continue;const g=e.max||e.m.hp,v=e.hp/g;if(v>=.4)e.blu-=.5;this.tropf(e.x,e.y,e.z);const d=g*(v<.4?.03:.0125);if(e.hp-d<=0){e.hp=.5;const q=e.wer;hurtMob(e,3,0,0)}else e.hp-=d;this.lahm(e)}
  if(S.in||S.wo)return;if(PW)for(const e of [...PW]){if(!(e.w.blu>0))continue;const g=PFA[e.w.v].hp,v=e.w.hp/g;if(v>=.4)e.w.blu-=.5;this.tropf(e.x,e.y,0,3);e.w.hp-=g*(v<.4?.025:.01);if(e.w.hp<=0){e.w.hp=.1;LEIB.wild(e,1,'blut',0,0)}}
  const f=S.pf;if(f&&f.blu>0){f.blu-=.5;this.tropf(f.x,f.y,0,3);const g=pfMax(f);if(f.hp>g*.2)f.hp-=g*.006}}
};
// Große Tiere sind fest: Man geht um sie herum, nicht durch sie hindurch
WUND.platz=function(){if(!S||S.in||S.wo||S.fz||dead||P.bod||faehrt()||reitet()||SPR.h>1.2)return;const pr=(e,l,b,vor)=>{const dx=P.x-e.x,dy=P.y-e.y;if(dx*dx+dy*dy>900)return;const q=typeof VIEH3!=='undefined'&&VIEH3.Z.get(e),ga=q?q.ga:0,c=Math.sin(ga),s=Math.cos(ga),u=dx*c+dy*s-vor,v=dy*c-dx*s;if(Math.abs(u)>=l||Math.abs(v)>=b)return;const a=l-Math.abs(u),w=b-Math.abs(v),x0=P.x,y0=P.y;let ox,oy;if(w<=a){const k=(v<0?-1:1)*w;ox=-s*k;oy=c*k}else{const k=(u<0?-1:1)*a;ox=c*k;oy=s*k}move(P,ox,oy,4);if(hyp(P.x-x0,P.y-y0)<hyp(ox,oy)*.4)move(e,-ox*.6,-oy*.6,6)};
 if(PW&&PWO===S.over)for(const e of PW)pr(e,22,10,3);const f=S.pf;if(f&&!f.r)pr(f,22,10,3);if(NET.n)for(const s of NET.sp.values())if(s.pf&&!s.pf.r&&!s.oo)pr(s.pf,22,10,3)};
{const h0=hurtMob;hurtMob=function(e,d,...a){const h=e.hp,r=h0.call(this,e,d,...a);if(e.hp>0&&e.hp<h&&WUND.tier(e)){WUND.lahm(e);if(e.hp<(e.max||e.m.hp)*.75)e.blu=Math.max(e.blu||0,10)}return r};
 const w0=LEIB.wild;LEIB.wild=function(e,d,von,a,b){w0.call(this,e,von==='blut'||von==='biss'?d:d*1.7,von,a,b);if(e.w.hp>0&&von!=='blut')e.w.blu=12};
 const e0=LEIB.eigen;LEIB.eigen=function(d,von,a,b){const f=S.pf;e0.call(this,von==='biss'?d:d*1.5,von,a,b);if(f&&f===S.pf&&d>8)f.blu=10};
 const u0=update;update=function(dt){u0(dt);if(P===S?.p){WUND.takt(dt);WUND.platz()}}}
