// Restlicht: Abwechslung im Bunker. z.bx={art, tor:[Felder der Waffenkammertür], pult, la:[Lampen bei Stromausfall], n: Restzeit am Schaltpult, aus:1}
'use strict';
const BART={normal:['',''],dunkel:['Stromausfall','Das Schaltpult macht wieder Licht'],gas:['Gasleck','Halte dich von den grünen Wolken fern'],brut:['Hundemeute','Verwilderte Hunde streunen herum'],alarm:['Hochsicherheit','Überall Wachgeschütze']};
const BZEIT=9;
function bunkerMehr(z,{cells,E,boss,start,key,gate,lvl,seed,lane}){const W=z.w,H=z.h,r=RNG((seed^0x6b1d)>>>0),at=(x,y)=>y*W+x;
  const art=lvl<2?'normal':['dunkel','gas','brut','alarm'][(((seed-lvl*976)%4)+4)%4],bx=z.bx={art};
  const frei=(c,x,y)=>!z.o[at(x,y)]&&z.g[at(x,y)]===G.DUNG&&!lane(c,x,y)&&!z.mobs.some(m=>m.x>>4===x&&m.y>>4===y);
  const setz=(c,id,n)=>{const l=[];for(let t=0;t<90&&n>0;t++){const x=c.x+r.i(0,c.w-1),y=c.y+r.i(0,c.h-1);if(frei(c,x,y)){z.o[at(x,y)]=OID[id];l.push(at(x,y));n--}}return l};
  const innen=(c,i)=>{const x=i%W,y=i/W|0;return x>=c.x&&x<c.x+c.w&&y>=c.y&&y<c.y+c.h};
  // Waffenkammer: ein Raum am Ende eines Gangs
  const grad=c=>E.filter(e=>e[0]===c||e[1]===c),end=cells.filter(c=>![boss,start,gate,key].includes(c)&&grad(c).length===1&&grad(c)[0].every(d=>d!==boss));
  const wk=end.length?end[r.i(0,end.length-1)]:null;
  if(wk){const e=grad(wk)[0],v=e[0]===wk?e[1]:e[0],dx=Math.sign(v.mx-wk.mx),dy=Math.sign(v.my-wk.my),x=dx?(dx>0?wk.x+wk.w:wk.x-1):wk.mx,y=dy?(dy>0?wk.y+wk.h:wk.y-1):wk.my;bx.tor=[at(x,y),at(x+(dy?1:0),y+(dx?1:0))];
    for(const i of bx.tor)z.o[i]=OID.wktor;for(let y=0;y<wk.h;y++)for(let x=0;x<wk.w;x++)z.o[at(wk.x+x,wk.y+y)]=0;z.mobs=z.mobs.filter(m=>!innen(wk,at(m.x>>4,m.y>>4)));setz(wk,'wschrank',3+(lvl>2?1:0));setz(wk,'lampg',2)}
  else{// kein Raum am Ende: eine Nische über einem Raum
    const l=cells.filter(c=>c!==boss&&c.y>=5&&c.mx-c.x>=4&&!z.o[at(c.x+1,c.y)]);const c=l.length&&l[r.i(0,l.length-1)];if(c){const x0=c.x,x1=c.mx-2,y0=c.y-3;for(let y=y0-1;y<=y0+2;y++)for(let x=x0-1;x<=x1+1;x++){const in_=y>=y0&&y<=y0+1&&x>=x0&&x<=x1;if(in_){z.g[at(x,y)]=G.DUNG;z.o[at(x,y)]=0}else if(z.g[at(x,y)]!==G.DUNG)z.o[at(x,y)]=OID.dwall}
      const t=at(x0+1,c.y-1);z.g[t]=G.DUNG;z.o[t]=OID.wktor;bx.tor=[t];for(let x=x0,n=0;x<=x1&&n<3;x++)if(x!==x0+1||x1-x0<3){z.o[at(x,y0)]=OID.wschrank;n++}bx.frei=at(x0+1,c.y)}}
  const rest=cells.filter(c=>![boss,start,wk].includes(c));
  // Schaltpult: an der Oberkante eines Raums, davor muss Platz sein
  for(let t=0;t<200&&bx.pult==null;t++){const c=rest[r.i(0,rest.length-1)],x=c.x+r.i(1,c.w-2),y=c.y;if(c===key&&t<120||c===gate&&t<60||c.d<2&&t<60||!frei(c,x,y)||z.o[at(x,y+1)]||z.o[at(x-1,y+1)]||z.o[at(x+1,y+1)]||z.g[at(x,y-1)]===G.DUNG||bx.frei===at(x,y)||bx.tor&&hyp(x-bx.tor[0]%W,y-(bx.tor[0]/W|0))<3)continue;z.o[at(x,y)]=OID.pult;bx.pult=at(x,y)}
  // Räume bekommen einen Zweck
  for(const c of rest){const k=r();if(k<.3)setz(c,'probe',r.i(2,3));else if(k<.55)setz(c,'etagb',r.i(2,3))}
  // Flammendüsen in den Durchgängen
  const st=rest.filter(c=>c!==key);let n=lvl<2?2:4;for(let t=0;t<80&&n>0;t++){const c=st[r.i(0,st.length-1)],q=r()<.5,x=q?c.mx+r.i(0,1):c.x+r.i(0,c.w-1),y=q?c.y+r.i(0,c.h-1):c.my+r.i(0,1),i=at(x,y);if(z.o[i]||z.g[i]!==G.DUNG||bx.pult!=null&&hyp(x-bx.pult%W,y-(bx.pult/W|0))<4)continue;z.o[i]=OID.duese;n--}
  n=art==='alarm'?5:lvl<2?1:2;for(let t=0;t<40&&n>0;t++){const c=st[r.i(0,st.length-1)];if(c.gs||c.d<2&&lvl<2)continue;if(setz(c,'wgesch',1).length){c.gs=1;n--}}
  if(art==='gas')for(let k=0;k<4;k++){const c=st[r.i(0,st.length-1)];setz(c,'leck',1)}
  if(art==='brut'){for(const m of z.mobs)if((m.k==='schlurf'||m.k==='renner')&&r()<.65)m.k='spinne';for(let k=0;k<4;k++)setz(st[r.i(0,st.length-1)],'hei',2)}
  // Alles Wichtige muss erreichbar sein: sonst wird im betroffenen Raum aufgeräumt
  if(bx.frei!=null)z.o[bx.frei]=0;
  const weg=()=>{const s=new Uint8Array(W*H),q=[at(z.sx>>4,z.sy>>4)];s[q[0]]=1;while(q.length){const i=q.pop();for(const j of[i-1,i+1,i-W,i+W]){if(s[j]||z.g[j]===G.VOID)continue;s[j]=1;const o=O[z.o[j]];if(o&&o.so&&o.id!=='wktor'&&o.id!=='ddoor')continue;q.push(j)}}return s};
  for(let t=0;t<6;t++){const s=weg();let ok=1;for(let i=0;i<z.o.length;i++){const o=O[z.o[i]];if(!o||s[i]||!['pult','kcrate','bchest','wschrank','wktor'].includes(o.id))continue;ok=0;const c=cells.find(c=>innen(c,i));if(!c||t>3){if(o.id==='wschrank')z.o[i]=0;continue}for(let y=c.y;y<c.y+c.h;y++)for(let x=c.x;x<c.x+c.w;x++)if(['probe','etagb','barrel','table','wgesch','server','lampg','lampr','hei'].includes((O[z.o[at(x,y)]]||{}).id))z.o[at(x,y)]=0}if(ok)break}
  if(art==='dunkel'){bx.la=[];for(let i=0;i<z.o.length;i++){const o=O[z.o[i]];if(o&&(o.id==='lampg'||o.id==='lampr')&&!innen(boss,i)&&!(wk&&innen(wk,i))){bx.la.push([i,o.id]);z.o[i]=0}}}
  return z}
const bunkerSatz=()=>{const b=S.dun.bx,a=b&&!b.aus&&BART[b.art];return'Stufe '+S.dun.lvl+(a&&a[0]?': '+a[0]+'. '+a[1]:'')};
const imBunker=()=>S.in===1&&Z.bx;
// ---------- Schaltpult ----------
function pultTun(){const b=Z.bx;if(!b)return;if(b.aus){SND.fx('no');return say('Hier ist schon alles ausgeschaltet')}if(b.n>0)return say('Das Pult arbeitet noch. Bleib in der Nähe!');b.n=BZEIT;b.w=0;SND.fx('chain');shake=4;UI.big('Alarm!','Bleib am Pult, bis die Sicherung aus ist');welle(2+Math.min(3,Z.lvl))}
function welle(n){const b=Z.bx,x=b.pult%Z.w,y=b.pult/Z.w|0,W=Z.w,s=(y+1)*W+x,q=[s],d=new Map([[s,0]]),l=[];for(let k=0;k<q.length;k++){const i=q[k],e=d.get(i);if(e>=9)l.push(i);if(e>14)continue;for(const j of[i+1,i-1,i+W,i-W])if(!d.has(j)&&Z.g[j]===G.DUNG&&!(O[Z.o[j]]||{}).so){d.set(j,e+1);q.push(j)}}
  for(let k=0;k<n&&l.length;k++){const i=l[Math.random()*l.length|0],X=i%W*T+8,Y=(i/W|0)*T+8;if(hyp(X-P.x,Y-P.y)<90)continue;const e=spawn(b.art==='brut'?'spinne':k%3===2?'renner':'schlurf',X,Y);e.st='chase';e.add=1}}
function pultFertig(){const b=Z.bx;b.n=0;b.aus=1;if(b.tor)for(const i of b.tor)if(Z.o[i]===OID.wktor)setObj(i,0);if(b.la){for(const[i,id]of b.la)if(!Z.o[i])Z.o[i]=OID[id];Z.live=buildLights();b.la=null;REN.lit.clear()}for(const t of TEL)if(t.gs){t.done=1;t.l=-1}SND.fx('metal');SND.fx('quest');shake=6;S.st.pult=(S.st.pult||0)+1;xp(30);UI.big('Sicherung aus',b.tor?'Die Waffenkammer ist offen':'Fallen und Geschütze sind still');SAVE.now(S)}
// ---------- Takt ----------
const dPhase=i=>(S.play+i*.37)%4.4;// bis 1.1 Vorwarnung, bis 2.3 Flamme
let bkT=0;const GSC={};
function bunkerTakt(dt){if(!imBunker()||dead)return;const b=Z.bx,W=Z.w,X=tx(P.x),Y=tx(P.y);
  if(b.n>0){const px=b.pult%W*T+8,py=(b.pult/W|0)*T+8;if(hyp(px-P.x,py-P.y)>92){b.n=0;SND.fx('no');say('Abgebrochen. Starte das Pult noch einmal.')}else{b.n-=dt;if((b.w=(b.w||0)-dt)<=0){b.w=.9;SND.tone(740,.16,{v:.09,t:'square'});SND.tone(560,.16,{v:.07,t:'square'});LTS.push({x:px,y:py,r:120,l:.4,c:'#ff5a4a'})}if(b.n<BZEIT/2&&!b.w2){b.w2=1;welle(1+Math.min(3,Z.lvl))}if(b.n<=0){b.w2=0;pultFertig()}}}
  if(b.aus){return}
  for(let y=Y-11;y<=Y+11;y++)for(let x=X-13;x<=X+13;x++){if(!inZ(x,y))continue;const i=y*W+x,o=O[Z.o[i]];if(!o)continue;const cx=x*T+8,cy=y*T+8;
    if(o.id==='duese'){const p=dPhase(i);if(p>1.1&&p<2.3){if(Math.random()<dt*20)part(cx+Math.random()*8-4,cy-Math.random()*14,['#ffd24a','#ff7a2e'][Math.random()*2|0],26,.5);if(Math.random()<dt*9)LTS.push({x:cx,y:cy-8,r:74,l:.16,c:'#ff9a42'});if(!GSC[i]||GSC[i]<S.play||GSC[i]>S.play+9){GSC[i]=S.play+.4;if(hyp(P.x-cx,(P.y-cy)*1.1)<13&&P.roll<=0)hurt(7+Z.lvl,cx,cy,'eine Flammendüse');for(const e of[...E])if(e.hp>0&&!e.m.big&&hyp(e.x-cx,e.y-cy)<13)hurtMob(e,9,0,0,1)}}else if(p<.05&&hyp(P.x-cx,P.y-cy)<90)SND.fx('luft')}
    else if(o.id==='leck'){const p=(S.play+i*.61)%8;if(p<dt*1.5){GAS.push({x:cx,y:cy,r:34,l:3.8,t:.9,z:0});SND.fx('luft')}}
    else if(o.id==='wgesch'){const g=GSC[i]=GSC[i]&&GSC[i].n!=null&&GSC[i].g===S.gid+Z.lvl?GSC[i]:{n:1.2,g:S.gid+Z.lvl,a:1.57};const dx=P.x-cx,dy=P.y-6-(cy-8),d=hyp(dx,dy),see=d<150&&frei(cx,cy-2,P.x,P.y-4);if(g.s>0){if((g.t-=dt)<=0){g.t=.13;g.s--;const a=g.a+(Math.random()-.5)*.12;SH.push({z:0,b:1,wer:'ein Wachgeschütz',x:cx+Math.cos(a)*9,y:cy-9+Math.sin(a)*9,vx:Math.cos(a)*175,vy:Math.sin(a)*175,d:7+Z.lvl*2,l:1});LTS.push({x:cx+Math.cos(a)*9,y:cy-9,r:55,l:.06,c:'#ffd98a'});SND.fx('tur')}}else if(!(g.w>0)&&see){const q=((Math.atan2(dy,dx)-g.a+Math.PI*5)%TAU)-Math.PI;g.a+=clamp(q,-dt*2.4,dt*2.4);if(Math.abs(q)<.2&&(g.n-=dt)<=0){g.n=2.5;g.w=.6;const a=g.a;TEL.push({gs:1,k:'line',x:cx,y:cy-4,a,len:150,w:9,l:.58,max:.58,f(){if(Z.o[i]===OID.wgesch&&!Z.bx?.aus){g.s=4;g.t=0}}})}}if(g.w>0)g.w-=dt}}}
// Explosionen zerstören Wachgeschütze
function bunkerKnall(x,y,r){if(!imBunker())return;const X=tx(x),Y=tx(y),n=Math.ceil(r/T);for(let b=Y-n;b<=Y+n;b++)for(let a=X-n;a<=X+n;a++)if(inZ(a,b)&&Z.o[idx(a,b)]===OID.wgesch&&hyp(a*T+8-x,b*T+8-y)<r+6){setObj(idx(a,b),0);drop('teile',2,a*T+8,b*T+8);drop('schrott',5,a*T+8,b*T+8);burst(a*T+8,b*T,['#ffe08a','#8f979f'],16,80)}}
// ---------- Neue Angriffe des Wärters ab Stufe 2 ----------
function waerterMehr(e,dx,dy,d){if(!(Z.lvl>=2))return false;const n=e.an2=(e.an2||0)+1;
  if(n%3===0){e.wu=.85;const a=Math.atan2(dy,dx),m=Z.lvl>=3?2:1;for(let k=-m;k<=m;k++){const w=a+k*.42;TEL.push({e,k:'line',x:e.x,y:e.y-4,a:w,len:190,w:11,l:.8,max:.8,f(){if(e.hp<=0)return;SND.fx('shot');for(let s=0;s<2;s++)SH.push({z:0,b:1,wer:'der Wärter',x:e.x+Math.cos(w)*14,y:e.y-10+Math.sin(w)*14,vx:Math.cos(w)*(170+s*45),vy:Math.sin(w)*(170+s*45),d:Math.round(e.dmg*.5),l:1.2})}})}return true}
  if(Z.lvl>=3&&n%5===0){e.wu=1;SND.fx('roar');const R=Z.bossRoom;for(let k=0;k<4+Math.min(3,Z.lvl-3);k++){const x=k?clamp(P.x+Math.random()*130-65,R[0]*T+10,(R[0]+R[2])*T-10):P.x,y=k?clamp(P.y+Math.random()*110-55,R[1]*T+10,(R[1]+R[3])*T-10):P.y,l=.9+k*.16;TEL.push({e,k:'circ',x,y,r:26,l,max:l,f(){if(e.hp<=0)return;SND.fx('slam');shake=Math.max(shake,5);for(let i=0;i<12;i++)part(x+Math.cos(i)*14,y+Math.sin(i)*11,['#8a8478','#6b665c'][i%2],70);if(hyp(P.x-x,(P.y-y)*1.1)<28)hurt(e.dmg*.9,x,y,'der Wärter')}})}return true}
  return false}
// ---------- Bild ----------
function malBunker(X,o,i,x,y,ox,oy,t){const cx=x*16+8-ox,b=y*16+16-oy,bx=Z.bx||{};
  if(o.id==='duese'){if(bx.aus)return;const p=dPhase(i);if(p<1.1){if(Math.sin(t*22)>0){X.fillStyle='#ff9a42';X.fillRect(cx-3,b-9,6,2)}}else if(p<2.3){const h=Math.min(1,(p-1.1)*6,(2.3-p)*6)*26;for(let k=0;k<5;k++){const q=h*(.7+Math.sin(t*19+k*2.3)*.25)-Math.abs(k-2)*4;if(q<2)continue;X.fillStyle='#e2562a';X.fillRect(cx-7+k*3|0,b-7-q|0,3,q|0);X.fillStyle='#ffb545';X.fillRect(cx-6+k*3|0,b-7-q*.75|0,2,q*.75|0);X.fillStyle='#fff0b0';X.fillRect(cx-6+k*3|0,b-7-q*.4|0,1,q*.4|0)}}}
  else if(o.id==='pult'){X.fillStyle=bx.aus?'#7af0b0':bx.n>0?(Math.sin(t*14)>0?'#ff5a4a':'#7a2a24'):'#ffcf5a';X.fillRect(cx-4,b-19,8,3);if(bx.n>0){X.fillStyle='#1b1a1f';X.fillRect(cx-13,b-34,26,5);X.fillStyle='#7af0b0';X.fillRect(cx-12,b-33,24*(1-bx.n/BZEIT)|0,3)}}
  else if(o.id==='wgesch'){const g=GSC[i],a=g&&g.a!=null?g.a:1.57,aus=bx.aus;for(let k=0;k<11;k++){X.fillStyle=k>8?'#1b1a1f':'#8f979f';X.fillRect(Math.round(cx+Math.cos(a)*k)-1,Math.round(b-17+Math.sin(a)*k*.8+(aus?k*.35:0))-1,3,3)}X.fillStyle=aus?'#33363d':g&&g.w>0?'#fff0b0':'#ff5a4a';X.fillRect(cx-1,b-19,2,2)}
  else if(o.id==='probe'&&Math.sin(t*2+i)>.6){X.fillStyle='rgba(220,255,230,.7)';X.fillRect(cx-2+(i%4),b-8-((t*9+i*3)%13)|0,1,1)}}
const BKM={duese:1,pult:1,wgesch:1,probe:1};
function bunkerBilder(boxs){
  {const c=cv(16,26);R(c,0,0,16,26,'#2f3a32');R(c,1,1,14,24,'#4d5f50');R(c,1,1,14,1,'#7d927f');R(c,3,4,10,18,'#415243');R(c,3,4,10,1,'#6a806c');R(c,1,11,14,3,'#d8483a');R(c,1,11,14,1,'#f08a72');R(c,5,14,6,6,'#22242a');R(c,6,15,4,4,'#8f979f');R(c,7,16,2,2,'#22242a');SP.wktor=[c]}
  SP.wschrank=[boxs(16,20,'#4b5a45','#74886a','#303b2c',(c,x,y)=>{R(c,x+2,y+3,12,11,'#20251d');for(const k of[3,7,11]){R(c,x+k,y+4,2,9,'#6d7279');R(c,x+k,y+4,1,9,'#a8b1bb');R(c,x+k,y+10,2,3,'#7d4a2c')}R(c,x+2,y+16,12,2,'#c8b23a')})];
  SP.pult=[(()=>{const c=cv(24,26);R(c,2,9,18,12,'#3b4452');R(c,2,9,18,3,'#5f6c7e');R(c,4,1,14,8,'#262c36');R(c,5,2,12,6,'#12301f');R(c,6,3,7,1,'#7af0b0');R(c,6,5,9,1,'#4fae7d');for(let k=0;k<5;k++)R(c,4+k*3,10,2,1,['#ff5a4a','#ffcf5a','#7af0b0','#58c8ff','#e8e4d4'][k]);R(c,4,15,14,1,'#262c36');R(c,3,21,3,2,'#22262e');R(c,16,21,3,2,'#22262e');return withShadow(outline(c),10,3)})()];
  SP.wgesch=[(()=>{const c=cv(18,26);R(c,3,17,10,4,'#4b525b');R(c,3,17,10,1,'#8b9198');R(c,6,11,4,7,'#5d6570');R(c,3,5,10,8,'#59646c');R(c,3,5,10,2,'#8f9da6');R(c,3,11,10,2,'#3b444c');R(c,4,8,2,2,'#e0b23c');return withShadow(outline(c),6,2)})()];
  SP.duese=[(()=>{const c=cv(16,16);R(c,2,4,12,9,'#2b2d33');R(c,2,4,12,1,'#55585f');for(let k=0;k<4;k++)R(c,3+k*3,6,2,5,'#121317');R(c,2,12,12,1,'#5d4030');R(c,5,3,6,1,'#7d4a2c');return c})()];
  SP.leck=[(()=>{const c=cv(16,16);R(c,1,6,14,5,'#5d6a5a');R(c,1,6,14,1,'#8a9a84');R(c,1,10,14,1,'#3b4538');R(c,6,5,4,7,'#3b4538');R(c,7,7,2,2,'#b9cf4a');for(const[x,y]of[[4,12],[9,13],[12,4],[6,3]])R(c,x,y,1,1,'#b9cf4a');return c})()];
  SP.etagb=[(()=>{const c=cv(20,34);for(const x of[1,14])R(c,x,2,2,27,'#59646c');for(const y of[6,18]){R(c,2,y,13,8,'#d8d2c0');R(c,2,y,13,1,'#f2efe4');R(c,2,y+3,13,5,y<9?'#5a6b52':'#6b5a52');R(c,2,y+3,13,1,'#8a9a84');R(c,1,y+8,15,2,'#454c55')}R(c,3,20,5,2,'#7c2a2a');return withShadow(outline(c),7,2)})()];
  SP.probe=[(()=>{const c=cv(18,30);R(c,2,3,12,3,'#59646c');R(c,2,3,12,1,'#a8b1bb');R(c,3,6,10,15,'#2f7a5a');R(c,4,6,3,15,'#4fae7d');R(c,4,6,1,15,'#c8ffe0');R(c,8,9,3,3,'#1c4a38');R(c,8,12,4,5,'#1c4a38');R(c,7,14,1,4,'#1c4a38');R(c,2,21,12,4,'#454c55');R(c,2,21,12,1,'#8f9da6');R(c,5,23,2,1,'#7af0b0');return withShadow(outline(c),6,2)})()]}
