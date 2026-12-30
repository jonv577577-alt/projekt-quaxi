// Restlicht: Dächer über geschlossenen Räumen des Spielers, Schornstein mit Rauch, Schleichen und Tarnanzug.
// Nichts davon wird gespeichert: Räume werden aus Wänden und Türen berechnet.
'use strict';
let DR_=[],drT=0,drN=0;const DACHB=new Map();
const dZu=o=>!!o&&(o.wall&&o.so||o.use==='door');
function dachRaeume(){DR_=[];if(S.in||S.wo||!S.over)return;const W=S.over.w;
  for(let f=0;f<=(S.ups||[]).length;f++){const z=zone(f),oben=(S.ups||[])[f],seen=new Set();if(!z)continue;
    for(const i of besL(z)){if(i<W||i>=z.o.length-W)continue;const t=O[z.o[i]];if(!t||!t.st||!(t.use==='door'||t.id==='stair'||t.id==='stairo'))continue;
      for(const s of t.use==='door'?[i-1,i+1,i-W,i+W]:[i]){if(seen.has(s)||dZu(O[z.o[s]]))continue;const q=[s],reg=new Set(q);let ok=1;
        for(let n=0;n<q.length&&ok;n++){const j=q[n],x=j%W;if(q.length>150||x<2||x>W-3||j<W*2||j>=z.o.length-W*2||z.g[j]===G.VOID||z.g[j]===G.WATER||f===0&&RD.has(j)){ok=0;break}const o=O[z.o[j]];if(o&&(o.id==='windrad'||o.id==='solar'||o.big&&!o.st)){ok=0;break}
          for(const d of[1,-1,W,-W]){const k=j+d;if(reg.has(k)||dZu(O[z.o[k]]))continue;reg.add(k);q.push(k)}}
        for(const j of reg)seen.add(j);if(!ok||reg.size<2)continue;
        const all=new Set(reg);let eigen=0,w=[0,0,0,0];for(const j of reg)for(const d of[1,-1,W,-W,W+1,W-1,-W+1,-W-1]){const o=O[z.o[j+d]];if(!reg.has(j+d)&&dZu(o)&&!all.has(j+d)){all.add(j+d);if(o.st)eigen++;w[wandRang(z,j+d,o)]++}}
        if(eigen<all.size-reg.size)continue;
        const T_=[...all].filter(j=>!oben||oben.g[j]===G.VOID);if(T_.length<all.size*.6)continue;
        let x0=1e9,x1=0,y0=1e9,y1=0;for(const j of T_){const x=j%W,y=j/W|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
        const m_=Math.max(...w),art=m_===w[0]?0:m_===w[1]?1:m_===w[2]?2:4,feu=[...reg].find(j=>['fire','kamin','herd','ofen','ofena'].includes(O[z.o[j]]?.id));
        DR_.push({f,s,reg,all,T:new Set(T_),x0,x1,y0,y1,art,feu,a:dachA.get(f+':'+Math.min(...reg))??1,k:f+':'+Math.min(...reg),key:art+'|'+(x1-x0)+'|'+(feu!=null?feu%W-x0+','+((feu/W|0)-y0):'')+'|'+T_.map(j=>((j/W|0)-y0)*64+j%W-x0).sort((a,b)=>a-b).join()})}}}}
const dachA=new Map();
function dachTakt(dt){if((drT-=dt)<=0){drT=1.2;dachRaeume()}
  if(S.in)return;const i=idx(tx(P.x),tx(P.y));
  for(const r of DR_){let z=1;const X=tx(P.x),Y=tx(P.y);
    if(r.f===S.fz&&(r.all.has(i)||dZu(O[Z.o[i]])))z=0;else if(S.fz>r.f)z=0;else if(build||S.raz&&S.raz.st==='on')z=0;
    else if(X>=r.x0-1&&X<=r.x1+1&&Y<r.y0&&Y>r.y0-4)z=.35;
    else{for(const e of E)if(e.hp>0&&!e.m.prey&&(e.z||0)===r.f&&r.reg.has(idx(tx(e.x),tx(e.y)))){z=.15;break}}
    r.a+=(z-r.a)*Math.min(1,dt*7);if(Math.abs(z-r.a)<.02)r.a=z;dachA.set(r.k,r.a);
    // Rauch aus dem Schornstein, wenn drinnen Feuer brennt
    if(r.a>.5&&r.feu!=null&&O[zone(r.f).o[r.feu]]?.id!=='ofen'&&Math.random()<dt*5)FX.push({x:r.feu%S.over.w*T+9+Math.random()*3,y:(r.feu/S.over.w|0)*T-34-20*(r.f-S.fz),vx:5+Math.random()*7,vy:-16,c:['#8a8784','#a9a6a2','#6d6a69'][Math.random()*3|0],l:2,z:3,sm:1})}
  if(dachA.size>60)dachA.clear()}
const DFARB=[[[158,82,56],[126,62,44]],[[92,104,122],[70,80,98]],[[124,138,150],[96,109,122]],[[124,138,150],[96,109,122]],[[70,82,94],[50,60,70]]];
// Ein Dach je Grundriss: Satteldach, das zur Mitte hin ansteigt
function dachBild(r){let c=DACHB.get(r.key);if(c)return c;const w=(r.x1-r.x0+1)*16+4,H=24,h=(r.y1-r.y0+1)*16+H+8;c=cv(w,h);const W=S.over.w,has=(x,y)=>r.T.has(y*W+x),[A,B]=DFARB[r.art];
  const px=(x,y,C,m)=>{if(x<0||y<0||x>=w||y>=h)return;const k=(y*w+x)*4,q=im.data;q[k]=C[0]*m;q[k+1]=C[1]*m;q[k+2]=C[2]*m;q[k+3]=255},im=c.x.createImageData(w,h),sh=[];
  for(let x=r.x0;x<=r.x1;x++)for(let y=r.y0;y<=r.y1;y++){if(!has(x,y)||has(x,y-1))continue;let b=y;while(has(x,b+1))b++;const n=(b-y+1)*16,mitte=n/2,st=Math.min(16,mitte*.5),li=!has(x-1,y)&&!has(x-1,b),re=!has(x+1,y)&&!has(x+1,b),X0=(x-r.x0)*16+2,Y0=(y-r.y0)*16+H;
    let vor=-99;for(let q=0;q<=n+1;q++){const u=q<mitte?q/mitte:(n-q)/mitte,yy=Math.round(Y0+q-st*Math.max(0,u));if(q<mitte&&q>0&&yy===vor)continue;const von=vor<0?yy:Math.min(vor+1,yy);for(let Y=von;Y<=yy;Y++)for(let k=li?-2:0;k<(re?18:16);k++){const gx=(x-r.x0)*16+k+32,reihe=r.art>1?0:(q/5|0),nord=q<mitte,C=nord?A:B;let m;
        if(r.art>1){const s=((gx%5)+5)%5;m=s===0?.72:s===1?1.2:1;if(q%22===3)m*=.8;if(hash(gx>>2,q>>3,5)>.93)m*=.84}
        else{const br=r.art===1?7:8,v=(gx+(reihe%2)*(br>>1))%br,t=q%5;m=(t===4?.62:v===0?.7:t===0?1.2:1)*(.88+hash((gx+(reihe%2)*(br>>1))/br|0,reihe,9)*.24)}
        m*=nord?1.12:1;if(k<0||k>15)m*=.62;px(X0+k,Y,C,m)}vor=yy}
    // First, Traufe und Schatten darunter
    const fy=Math.round(Y0+mitte-st);for(let k=li?-2:0;k<(re?18:16);k++){px(X0+k,fy,A,1.5);px(X0+k,fy+1,A,1.22);px(X0+k,fy+2,B,.6);px(X0+k,Y0+n+1,[122,86,56],1.05);px(X0+k,Y0+n+2,[92,62,40],1);sh.push([X0+k,Y0+n+3])}}
  c.x.putImageData(im,0,0);c.x.fillStyle='rgba(8,10,24,.4)';for(const[x,y]of sh)c.x.fillRect(x,y,1,3);
  if(r.feu!=null&&r.T.has(r.feu)){const X=(r.feu%W-r.x0)*16+6,Y=((r.feu/W|0)-r.y0)*16+H-14;R(c,X,Y,9,14,'#5a4038');R(c,X+1,Y+1,7,13,'#8a5d4c');for(let k=0;k<4;k++){R(c,X+1,Y+4+k*3,7,1,'#5a4038');R(c,X+(k%2?3:6),Y+2+k*3,1,2,'#5a4038')}R(c,X-1,Y-1,11,3,'#9d8f86');R(c,X-1,Y-1,11,1,'#c9bcb0');R(c,X+2,Y,5,1,'#1b1519');c.x.fillStyle='rgba(8,10,24,.35)';c.x.fillRect(X+9,Y+8,5,6)}
  if(DACHB.size>64)DACHB.delete(DACHB.keys().next().value);DACHB.set(r.key,c);return c}
function dachMal(L,ox,oy,me){for(const r of DR_){if(r.a<=.01||me>0)continue;const x=r.x0*16-2-ox,y=r.y0*16-24-oy-20*(r.f+1);const c=dachBild(r);if(x>REN.vw||y>REN.vh||x+c.width<0||y+c.height<0)continue;L.push([r.y1*16+15.6+r.f*.1,12,c,x,y,r.a*(r.f>0?REN.ua:1)])}}
const imRaum=()=>!S.in&&DR_.some(r=>r.f===S.fz&&r.reg.has(idx(tx(P.x),tx(P.y))));
// ---------- Schleichen: langsam gehen (Stick nur halb), stehen bleiben oder Tarnanzug tragen ----------
let leiT=0;
function schleichTakt(dt){const ml=hyp(IN.x,IN.y),l=P.mov&&ml<.62;leiT=l?Math.min(1,leiT+dt*3):Math.max(0,leiT-dt*4);P.leis=(leiT>.5||P.du)&&!faehrt()}
const sichtK=()=>(tal(5,0)?.7:1)*(P.leis?.55:P.mov?1:.85)*(P.arm==='tarn'?!S.in&&Z.g[idx(tx(P.x),tx(P.y))]<2?.5:.75:1);
// Wer dich noch nicht bemerkt hat, bekommt den ersten Hieb voll ab
function ueberK(e){if(e.st!=='idle'||e.m.big||e.m.prey||e.m.sea||e.on||e.raz||e.k==='spzr'||e.k==='brutm')return 1;TX.push({x:e.x,y:e.y-30,t:'Überrascht!',c:'#8ff0a0',l:1.1});S.st.ueber=(S.st.ueber||0)+1;SND.fx('slam');return 2.4}
function dachFigur(){makeSet('p12',Object.assign({},PAL.p0,{coat:'#62753c',coat2:'#44542a',coat3:'#8ba055',scarf:'#8a7a44',cap:'#62753c',cap2:'#44542a',cap3:'#9db566',pack:'#55623a',pack2:'#3c4728',pack3:'#76874d',pants:'#5a5b36',pants2:'#434526',boot:'#33301f',hair:'#4f6030',hair3:'#7f9350'}))}
function dachSymbol(mk){mk('tarn',c=>{R(c,4,3,8,11,'#62753c');R(c,2,4,3,7,'#44542a');R(c,11,4,3,7,'#44542a');for(const[x,y,k]of[[5,4,0],[9,5,1],[6,8,1],[10,9,0],[4,11,1],[8,12,0],[2,6,1],[12,7,0],[7,6,2],[9,11,2]])R(c,x,y,2,2,['#8ba055','#3a4824','#a98d4e'][k]);R(c,6,2,4,2,'#44542a')})}
