// Restlicht: Überfälle auf die Basis. Nur wenn der Spieler zu Hause ist, immer mit Vorwarnung.
// S.raz={d,st:'warn'|'on',n,tot,w,a,x,y,g:[Gestohlenes]} · S.vst={i,w} Versteck · S.razN nächster Tag
'use strict';
const RFM=new Map;let razT=0,razWeg=0,razNix=0;
const EIGENE=['chest','bench','bench2','bench3','ofen','ofena','bed','bed2','akku','turret','spule'];
// Mitte der Basis: das eigene Bauteil mit den meisten Wänden im Umkreis
function basis(){const z=S.over,w=[],k=[];if(S.wo)return null;for(const i of besL(z)){const o=O[z.o[i]];if(!o||!o.st||fbEig(i,z))continue;if(o.wall||o.offen)w.push(i);else if(EIGENE.includes(o.id))k.push(i)}let b=null,bn=7;for(const i of k){let n=0;for(const j of w)if(Math.abs(j%z.w-i%z.w)<9&&Math.abs((j/z.w|0)-(i/z.w|0))<9)n++;if(n>bn){bn=n;b=i}}return b==null?null:{x:b%z.w,y:b/z.w|0,n:bn}}
const kisten=()=>{const r=S.raz,z=S.over,l=[];for(const k in z.box){const i=+k,o=O[z.o[i]];if(o&&o.st&&o.box==='own'&&z.box[k].length&&hyp(i%z.w-r.x,(i/z.w|0)-r.y)<13)l.push(i)}return l};
const naechster=d=>{d+=3;while(d%5===0)d++;return d};
function raubTakt(dt){const r=S.raz;versteckTakt(dt);
  if(r&&r.st==='on'){razWeg=hyp(r.x*T+8-P.x,r.y*T+8-P.y)>420||S.in||S.wo?razWeg+dt:0}
  if((razT-=dt)>0)return;razT=.5;const d=dayNo(),f=frac();
  if(S.wo||S.in){if(r&&(r.st==='warn'?f>.68||r.d!==d:razWeg>25))razEnde('Die Plünderer sind abgezogen');return}
  if(!r){if(S.razN==null)S.razN=Math.max(4,d+1);if(d>=S.razN&&f>.29&&f<.36&&d%5){const b=basis();if(!b){S.razN=d+1;return}if(hyp(b.x*T-P.x,b.y*T-P.y)>1100)return;S.raz={d,st:'warn',n:0,tot:0,w:0,a:Math.random()*TAU,x:b.x,y:b.y,g:[]};UI.big('Überfall droht',offeneTuer()?bandName()+' kommen um 12 Uhr. Deine Tür hat kein Schloss!':bandName()+' kommen heute um 12 Uhr zu deiner Basis');if(bandAn())UI.toast('Unter „Ziele“ kannst du dich freikaufen');SND.fx('horn');SAVE.now(S)}return}
  if(r.st==='warn'){if(r.d!==d||f>.66)return razEnde('Die Plünderer sind abgezogen');if(f>=.5&&hyp(r.x*T-P.x,r.y*T-P.y)<330){const b=basis();if(!b)return razEnde('Hier gibt es nichts zu holen');r.x=b.x;r.y=b.y;r.st='on';const g=3+Math.min(8,Math.floor(d/3));r.tot=r.n=g;r.t=S.play;razWeg=0;UI.big('Überfall!',g+' Plünderer greifen deine Basis an');SND.fx('horn');shake=4;SAVE.now(S)}return}
  if(razWeg>25)return razEnde('Die Plünderer sind abgezogen');
  const da=E.filter(e=>e.raz===1);if(r.n<=0)return razEnde();
  // Bei Dämmerung ziehen alle ab
  if(f>.74||f<.45){for(const e of da)e.flieh=1;if(!da.length)return razEnde('Die Plünderer ziehen ab');return}
  // zweite Welle, sobald die erste dünn wird. Der Anführer kommt zuletzt.
  const erste=Math.ceil(r.tot*.55),soll=r.w?r.n:Math.min(r.n,r.n-(r.tot-erste));if(!r.w&&soll<=1){r.w=1;UI.big('Zweite Welle','Der Anführer ist dabei');SND.fx('horn');return}
  if(da.length<Math.min(soll,9))onZ(S.over,()=>{for(let t=0;t<40;t++){const a=r.a+(Math.random()-.5)*1.1,q=(t<28?250:170)+Math.random()*50,x=r.x*T+8+Math.cos(a)*q,y=r.y*T+8+Math.sin(a)*q;if(!inZ(tx(x),tx(y))||nass(idx(tx(x),tx(y)))||boxHit(x,y,6)||hyp(x-P.x,y-P.y)<110||!erreichbar(tx(x),tx(y))){if(t%6===5)r.a+=.7;continue}
      const hat=k=>da.some(e=>e.k===k),m=da.length;let k='pluend';if(r.w&&!r.chef&&!hat('chef')){k='chef'}else if(!hat('sprenger')&&(r.sp||0)<1+Math.floor(r.tot/5)){k='sprenger';r.sp=(r.sp||0)+1}else if(m%3===1)k='schuetze';
      k=raubArt(k,r,da);const e=spawn(k,x,y);e.raz=1;e.st='chase';e.la=k==='sprenger'?2:0;e.dieb=k==='pluend'&&(r.dz=(r.dz||0)+1)%2===1;razNix=0;return}if(++razNix>12)razEnde('Die Plünderer finden keinen Weg')})}
function razEnde(t){const r=S.raz;if(!r)return;for(const e of E)if(e.raz)e.flieh=1,e.raz=2;const g=r.g;S.raz=null;S.razN=naechster(dayNo());
  bandeRaub(g);if(g.length)versteck(g,r);if(t){if(r.st==='on'||!S.in)UI.big(t,g.length?'Ihr Versteck ist auf der Karte':'Dein Zuhause ist sicher')}
  else{S.st.raz=(S.st.raz||0)+1;xp(35);SND.fx('quest');UI.big('Überfall abgewehrt',g.length?'Hol dir das Gestohlene aus dem Versteck':'Sie haben nichts bekommen')}quest();SAVE.now(S)}
// Gestohlenes geht nie verloren: Es liegt im Versteck, oder notfalls in einem Beutel an der Basis
function versteck(g,r){onZ(S.over,()=>{if(S.vst&&Z.o[S.vst.i]===OID.versteck){(Z.box[S.vst.i]=Z.box[S.vst.i]||[]).push(...g);S.vst.w=0;return}
    for(let t=0;t<900;t++){const a=Math.random()*TAU,q=22+Math.random()*20,x=Math.round(r.x+Math.cos(a)*q),y=Math.round(r.y+Math.sin(a)*q);if(!inZ(x,y)||abseits(x,y,62))continue;let ok=1;for(let b=-1;b<5&&ok;b++)for(let c=-2;c<3;c++){const i=idx(x+c,y+b);if(!inZ(x+c,y+b)){ok=0;break}if(b>1||Math.abs(c)>1){if(O[Z.o[i]]?.big)ok=0;continue}if(Z.o[i]||![G.GRASS,G.DIRT,G.FOREST].includes(Z.g[i])||(S.fl&&S.fl[i]!=null)){ok=0;break}}if(!ok)continue;
      const i=idx(x,y);if(!zuFuss(i,idx(r.x,r.y)))continue;setObj(i,'versteck');Z.box[i]=g.slice();S.vst={i,w:0};return}
    beutel(0,r.y*Z.w+r.x,g)})}
function zuFuss(a,b){const q=[a],s=new Set(q);while(q.length&&s.size<9000){const i=q.pop();if(hyp(i%Z.w-b%Z.w,(i/Z.w|0)-(b/Z.w|0))<12)return true;for(const d of[1,-1,Z.w,-Z.w]){const j=i+d;if(s.has(j)||j<0||j>=Z.o.length||nass(j))continue;const o=O[Z.o[j]];if(o&&o.so&&!(o.inn>=4))continue;s.add(j);q.push(j)}}return false}
function versteckTakt(){const v=S.vst;if(!v||S.wo||S.in)return;const z=S.over;if(z.o[v.i]!==OID.versteck){S.vst=null;return}if(!(z.box[v.i]||[]).length&&!UI.p){delete z.box[v.i];onZ(z,()=>setObj(v.i,0));S.vst=null;UI.toast('Alles zurückgeholt');return}
  const X=(v.i%z.w)*T+8,Y=(v.i/z.w|0)*T+8;if(!v.w&&hyp(X-P.x,Y-P.y)<210){v.w=1;onZ(z,()=>{for(let k=0;k<2;k++){const e=spawn(k?'schuetze':'pluend',X+(k?22:-22),Y+14);unstick(e,5)}})}}

// ---------- Verhalten ----------
// Wegekarte je Ziel, höchstens alle 0,6 Sekunden neu
function karteZu(X,Y){const k=X*1e3+Y;let f=RFM.get(k);if(!f){if(RFM.size>5)RFM.clear();RFM.set(k,f={n:52,d:null,ox:0,oy:0,l:-9})}if(S.play-f.l>.6||S.play<f.l){const m=FLOW,p=P;try{FLOW=f;f.m=1;P={x:X*T+8,y:Y*T+8};flow();f.l=S.play}finally{FLOW=m;P=p}}return f}
function razWegK(e,X,Y){const m=FLOW;try{FLOW=karteZu(X,Y);return flowDir(e)}finally{FLOW=m}}
const erreichbar=(x,y)=>{const f=karteZu(S.raz.x,S.raz.y),X=x-f.ox,Y=y-f.oy;return X>=0&&Y>=0&&X<f.n&&Y<f.n&&f.d[Y*f.n+X]<1e9};
function razAI(e,dt,dx,dy,d){const r=S.raz,m=e.m;let vx=0,vy=0,sp=m.sp;
  if(e.wu>0){e.wu-=dt;e.mv=0;if(e.wu<=0){if(e.sti>=0){hitStruct(e)}else if(e.sh){const a=Math.atan2(dy,dx),n=e.k==='chef'?3:1;for(let k=0;k<n;k++){const b=a+(k-(n-1)/2)*.2;SH.push({z:e.z,b:1,x:e.x,y:e.y-10,vx:Math.cos(b)*165,vy:Math.sin(b)*165,d:e.dmg,l:1.1})}SND.fx('shot')}else e.bite=.16}return}
  if(e.bite>0){e.bite-=dt;if(d<m.r+11){hurt(e.dmg,e.x,e.y,'ein Plünderer');e.bite=0}}
  if(e.flieh||!r){// weg mit der Beute
    const bx=(r?r.x:tx(P.x))*T+8,by=(r?r.y:tx(P.y))*T+8,a=e.fw??(e.fw=Math.atan2(e.y-by,e.x-bx)),q=hyp(e.x-bx,e.y-by);e.ft=(e.ft||0)+dt;if(q>300||e.ft>16){e.gone=1;if(r&&e.raz===1){r.n--;if(e.hat){e.hat=null;UI.big('Beute gestohlen','Ein Plünderer ist damit entkommen');SND.fx('no')}}return}
    vx=Math.cos(a);vy=Math.sin(a);sp*=1.12;const x=e.x,y=e.y;if(e.fx!=null&&hyp(x-e.fx,y-e.fy)<sp*dt*.3)e.fw+=.5;e.fx=x;e.fy=y}
  else{const see=!dead&&los(e.x,e.y-4,P.x,P.y-4)&&e.z===S.fz,l=e.k==='sprenger'?null:kisten();
    let z=e.zi;if(z==null||!(S.over.box[z]||[]).length||!O[S.over.o[z]]?.st){z=null;if(l&&l.length){let b=1e9;for(const i of l){const q=hyp((i%S.over.w)*T+8-e.x,(i/S.over.w|0)*T+8-e.y);if(q<b){b=q;z=i}}}e.zi=z}
    const klau=e.dieb&&z!=null;const Zx=z!=null?z%S.over.w:r.x,Zy=z!=null?z/S.over.w|0:r.y,q=hyp(Zx*T+8-e.x,Zy*T+8-e.y);
    // Hängt einer zu lange auf der Stelle, geht er erst einmal weiter, ohne zu schießen
    if((e.ht=(e.ht||0)+dt)>6){if(hyp(e.x-(e.hx??-99),e.y-(e.hy??-99))<14&&!(e.rt>0))e.eil=4;e.hx=e.x;e.hy=e.y;e.ht=0}if(e.eil>0)e.eil-=dt;
    if(m.rng&&see&&d<m.rng&&d>24&&!(e.eil>0)){if(e.cd<=0){e.cd=m.atk;e.wu=.5;e.sh=1;e.sti=-1;return}if(d<50&&!klau){vx=-dx/d;vy=-dy/d}else if(e.k==='schuetze')return stehen(e,dx,dy)}
    // Steht der Spieler im Weg, schlägt auch der Dieb zu und schiebt sich dann seitlich vorbei
    if(klau&&see&&d<m.r+16&&q>=22&&!(e.lauf>0)){if(e.cd<=0){e.cd=m.atk;e.wu=.32;e.sh=0;e.sti=-1;e.vs=e.vs===1?-1:1;return}const u=e.vs||1;vx=-dy/d*u-dx/d*.25;vy=dx/d*u-dy/d*.25}
    if(!klau&&see&&d<m.r+15){if(e.cd<=0){e.cd=m.atk;e.wu=.32;e.sh=0;e.sti=-1}return stehen(e,dx,dy)}
    if(!vx&&!vy&&!(e.lauf>0)){if(!klau&&see&&d<64&&e.k!=='sprenger'&&e.k!=='ramme'){vx=dx/d;vy=dy/d}
      else if(z!=null&&q<22){// Kiste ausräumen
        e.mv=0;e.rt=(e.rt||0)+dt;if(Math.random()<dt*6)part(Zx*T+8,Zy*T,'#c9b796',30);if(e.rt>2.6){e.rt=0;stiehl(e,z)}return}
      else{const f=razWegK(e,z!=null?Zx:r.x,z!=null?Zy:r.y);if(f){const L=hyp(f.x,f.y)||1;vx=f.x/L;vy=f.y/L;const tm=f.st>=0&&L<18?tuerMensch(e,f.st,dt):0;if(tm===1)return stehen(e,vx,vy);if(tm===2)f.st=-1;if(f.st>=0&&L<18&&!(f.st===z)){if((e.k==='sprenger'||e.spg)&&e.la>0){lege(e,f.st);return}if(e.cd<=0){e.cd=1.2;e.wu=.3;e.sti=f.st}return stehen(e,vx,vy)}}
        else if(q>20){vx=(Zx*T+8-e.x)/q;vy=(Zy*T+8-e.y)/q}else return stehen(e,dx,dy)}}
    if(e.lauf>0){e.lauf-=dt;vx=-Math.cos(e.la0);vy=-Math.sin(e.la0)}}
  for(const o of E)if(o!==e&&!o.m.prey){const a=e.x-o.x,b=e.y-o.y,w=a*a+b*b;if(w<110&&w>0){const k=Math.sqrt(w);vx+=a/k*.7;vy+=b/k*.7}}
  if(vx||vy){const k=Math.max(1,hyp(vx,vy));move(e,vx/k*sp*dt,vy/k*sp*dt,4,2);e.an+=dt*sp*.12;e.mv=1;e.dir=Math.abs(vx)>Math.abs(vy)*.8?(vx>0?2:3):vy>0?0:1}else e.mv=0}
function stehen(e,x,y){e.mv=0;e.dir=Math.abs(x)>Math.abs(y)*.8?(x>0?2:3):y>0?0:1}
function stiehl(e,i){const l=S.over.box[i];if(!l||!l.length)return;// das Wertvollste zuerst, höchstens 40 Stück
  let k=0;for(let j=1;j<l.length;j++)if((I[l[j].i].r||0)>(I[l[k].i].r||0))k=j;const q=l[k],n=Math.min(40,q.q),b={i:q.i,q:n};q.q-=n;if(q.q<=0)l.splice(k,1);S.raz.g.push(b);e.hat=b;e.flieh=1;SND.fx('open');num(e.x,e.y-24,'−'+n+' '+I[b.i].n,'#ff7a6a');if(UI.p==='box'&&UI.arg===i)UI.render();SAVE.now(S)}
function lege(e,i){e.la--;const x=(i%Z.w)*T+8,y=(i/Z.w|0)*T+10,z=Z;e.lauf=2.4;e.la0=Math.atan2(y-e.y,x-e.x);SND.fx('chain');num(x,y-18,'Sprengsatz!','#ff7a6a');
  TEL.push({k:'circ',x,y,r:44,l:2.6,max:2.6,f(){onZ(z,()=>{SND.fx('thunder');SND.fx('slam');shake=12;for(let k=0;k<40;k++)part(x+Math.random()*30-15,y+Math.random()*20-10,['#ffe08a','#ff7a2e','#6b665c'][k%3],110,.8);LTS.push({x,y,r:150,l:.3,c:'#ffb060'});smash(x,y,34,620)});if(S.fz===0&&hyp(P.x-x,P.y-y)<46)hurt(34,x,y,'ein Sprengsatz');for(const q of E)if(q.hp>0&&hyp(q.x-x,q.y-y)<40)hurtMob(q,40,0,0)}})}
// Wer einen Dieb erwischt, bekommt alles sofort zurück
function razTot(e){if(!e.raz)return;const r=S.raz;if(e.hat&&r){const k=r.g.indexOf(e.hat);if(k>=0)r.g.splice(k,1);drop(e.hat.i,e.hat.q,e.x,e.y);e.hat=null}
  if(e.k==='chef'){if(r)r.chef=1;const w=['gewehr','mp','karab','platten','titan','medkit'][Math.floor(Math.random()*6)];drop(w,w==='titan'?6:w==='medkit'?3:1,e.x,e.y);drop('metall',10+Math.floor(Math.random()*8),e.x,e.y);drop('teile',3+Math.floor(Math.random()*3),e.x,e.y)}
  if(r&&e.raz===1)r.n--}
function raubFiguren(){PAL.sprenger=Object.assign({},PAL.pluend,{coat:'#8a3a22',coat2:'#5f2616',coat3:'#b65a38',scarf:'#e8c45a',cap:'#2b2d26',cap2:'#1b1c18',cap3:'#4a4d41',pack:'#c8452f',pack2:'#8f2a2a',pack3:'#ef6a58'});
  PAL.chef=Object.assign({},PAL.pluend,{coat:'#2a2530',coat2:'#1b1820',coat3:'#4d4458',scarf:'#d8483a',cap:0,helm:'#6d7279',helm2:'#454c55',helm3:'#b9bec4',visor:'#ff5a4a',plate:'#5d6570',plate3:'#a8b1bb'});for(const k of['sprenger','chef'])makeSet(k,PAL[k],1)}
function raubBilder(){SP.versteck=[(()=>{const c=cv(24,22);blobs(c,[[8,14,6,5],[16,14,6,5],[12,10,6,5]],['#4a3a26','#6b502b','#8a6a3c','#ad8850'],4,.3);R(c,7,8,3,2,'#c8452f');R(c,14,7,3,2,'#c8452f');R(c,10,14,5,4,'#4f5a34');R(c,10,14,5,1,'#7f8d58');R(c,12,15,1,2,'#e0b23c');return withShadow(outline(c),10,2)})()]}
