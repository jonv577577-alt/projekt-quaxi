// Restlicht: Festung der Plünderer. Der Spieler überfällt selbst eine fremde Basis: Schloss knacken oder Wände sprengen.
// S.fst={x,y (Tor),t,n Nummer,alt:[[Feld,Boden,Objekt]],w:[[Art,x,y]] lebende Wachen,kn Restzeit am Schloss,kt Tor,al Alarm,leer}
'use strict';
const FPLAN=[
['#############','#K.L.K#b.b.R#','#..X..#..2..#','#..T..D.....#','#.....#.....#','#######.#####','#S....1....S#','#..1..A..2..#','#...........#','######D######'],
['#############','#b.b#K.T.K#R#','#...#..X..#.#','#.2.#L....#.#','#...###D###.#','#...........#','#.1...A...1.#','#S.........S#','#..2........#','######D######'],
['#############','#K.K#R....b.#','#.X.#.....b.#','#.T.#..2....#','#.L.D.......#','#...#...1...#','#########.###','#S..1.A..1.S#','#...........#','######D######']];
const FID={'#':'fwand',K:'fkiste',L:'lampr',T:'fturm',D:'ftor',b:'fbett',R:'wschrank',S:'sandbag',A:'lagerf'};
const FTEIL=['fwand','ftor','ftoro','fkiste','lampr','fturm','fbett','wschrank','sandbag','lagerf','ffahne'];
const FKNACK=11,FHP={fwand:300,ftor:420};let fsT=0,fsK=0;const FSC={};
const inFst=(X,Y)=>{const f=S.fst;return f&&!S.wo&&X>f.x-7&&X<f.x+7&&Y>f.y-10&&Y<=f.y};
function festBau(){const z=S.over,W=z.w,mitte=P&&!S.in?[tx(P.x),tx(P.y)]:[80,84],fest_=!!z.kf&&!S.in&&(mitte[0]>=KA||mitte[1]>=KA),fx=fest_?clamp(mitte[0]-80,0,W-164):0,fy=fest_?clamp(mitte[1]-80,0,z.h-164):0,h=onZ(z,()=>fest_?idx(...mitte):idx(80,84));return onZ(z,()=>{let q=0;const st=Math.floor(Math.random()*16104);for(let t=0;t<16104&&q<20;t++){const n0=(st+t*6007)%16104,x=14+n0%132+fx,y=20+(n0/132|0)+fy;if(fest_?abseits(x,y,64):hyp(x-80,y-4-84)<20||hyp(x-80,y-80)>64||hyp(x-mitte[0],y-4-mitte[1])<25)continue;if(z.poi.some(p=>hyp(p.x-x,p.y-(y-4))<p.r+6)||(z.fo||[]).some(p=>hyp(p.x-x,p.y-(y-4))<9))continue;
    let ok=1;for(let b=-10;b<4&&ok;b++)for(let a=-7;a<8;a++){const i=idx(x+a,y+b),o=O[z.o[i]];if(![G.GRASS,G.DIRT,G.FOREST].includes(z.g[i])||(o&&(o.st||o.box||o.use||o.wall))||(S.fl&&S.fl[i]!=null)||(S.ups||[]).some(u=>u.g[i]!==G.VOID)||P&&P.bed===i){ok=0;break}}if(!ok)continue;q++;if(!zuFuss(idx(x,y+2),h))continue;
    const n=S.st.fest||0,pl=FPLAN[(n+S.seed)%3],sp=Math.random()<.5,f=S.fst={x,y,t:S.t,n,alt:[],w:[],kn:0};const weg=new Map(z.gone.map(e=>[e[0],e[1]]));
    const setz=(X,Y,id,g)=>{const i=idx(X,Y);f.alt.push([i,z.g[i],O[z.o[i]]?.id||weg.get(i)||0]);z.o[i]=id?OID[id]:0;delete z.hp[i];delete z.box[i];delete z.bt[i];if(g!=null)z.g[i]=g;REN.dirty(i)};
    for(let r=0;r<10;r++)for(let c=0;c<13;c++){const k=pl[r][sp?12-c:c],X=x-6+c,Y=y-9+r;setz(X,Y,FID[k]||0,k==='#'||r<6?G.WOOD:G.DIRT);if('12X'.includes(k))f.w.push([k==='X'?'chef':k==='1'?'pluend':'schuetze',X,Y])}
    for(let a=-2;a<3;a++)for(let b=1;b<4;b++)setz(x+a,y+b,Math.abs(a)===2&&b===1?'ffahne':0,G.DIRT);
    f.w.push(['pluend',x-4,y+2],['schuetze',x+4,y+2],['pluend',x-4,y-2],['schuetze',x+2,y-1]);if(n>1)f.w.push(['sprenger',x-3,y-2]);if(n>3)f.w.push(['pluend',x+3,y-2],['schuetze',x+4,y-1]);
    const g=new Set(f.alt.map(e=>e[0]));z.gone=z.gone.filter(e=>!g.has(e[0]));z.live=buildLights();FLOW.t=0;REN.map=null;REN.lit.clear();return f}return null})}
// Abbau, wenn niemand hinsieht. Was der Spieler dort hingestellt oder verloren hat, bleibt.
function festWeg(){const f=S.fst,z=S.over;if(!f)return;onZ(z,()=>{for(const[i,g,o]of f.alt){const d=O[z.o[i]];if(d&&!FTEIL.includes(d.id))continue;if(S.fl&&S.fl[i]!=null)continue;z.g[i]=g;z.o[i]=o&&OID[o]?OID[o]:0;delete z.hp[i];delete z.box[i];delete z.bt[i];REN.dirty(i)}z.live=buildLights();FLOW.t=0;REN.map=null;REN.lit.clear()});for(const e of E)if(e.fst)e.gone=1;S.fst=null}
function festTakt(dt){const f=S.fst;if(S.in||S.wo)return;
  if(f&&!S.fz)festNah(f,dt);
  if((fsT-=dt)>0)return;fsT=.8;const d=dayNo();
  if(!f){if(d>=5&&d>=(S.fsN||0)&&frac()>.32&&frac()<.6){if(festBau()){UI.big('Eine Festung wurde gebaut','Plünderer lagern dort ihre Beute. Hol sie dir!');SND.fx('horn');SAVE.now(S)}else S.fsN=d+1}return}
  const q=hyp(f.x*T-P.x,(f.y-4)*T-P.y);if(q>400&&!UI.p&&S.t>f.t+(f.leer?1:4)){festWeg();S.fsN=d+(f.leer?2:1);SAVE.now(S);return}
  if(q<270&&f.w.length&&!E.some(e=>e.fst)){if(!f.g){f.g=1;UI.big('Festung der Plünderer',cnt('spreng')?'Sprengsätze öffnen Tor und Wände':'Knack das Schloss oder komm mit Sprengsätzen')}for(const w of f.w){const e=spawn(w[0],w[1]*T+8,w[2]*T+8);e.fst=w;e.hp=e.max=Math.round(e.max*(1.45+Math.min(6,f.n)*.12));e.dmg=Math.round(e.dmg*1.15);if(f.al)e.st='chase'}}
  // Beute geholt: Die Festung ist ausgeraubt
  if(!f.leer){const z=S.over,k=f.alt.map(a=>a[0]).filter(i=>z.o[i]===OID.fkiste);if(k.length&&k.every(i=>z.box[i])){f.leer=1;S.st.fest=(S.st.fest||0)+1;xp(80);SND.fx('quest');S.razN=Math.min(S.razN||99,d+1);UI.big('Festung ausgeraubt','Pass auf: Sie wollen sich rächen');quest();SAVE.now(S)}}}
function festNah(f,dt){const W=S.over.w;
  if(f.kn>0){const X=f.kt%W*T+8,Y=(f.kt/W|0)*T+8;if(O[S.over.o[f.kt]]?.id!=='ftor'){f.kn=0}else if(hyp(P.x-X,P.y-Y)>30||P.roll>0){f.kn=0;SND.fx('no');say('Zu weit weg. Bleib beim Schloss!')}else{f.kn-=dt*(1+.12*fae('samm'));if((fsK-=dt)<=0){fsK=1.3;SND.fx('lock')}if(f.kn<=0){f.kn=0;festAuf(f.kt);say('Das Schloss ist offen!')}}}
  if(hyp(f.x*T-P.x,(f.y-4)*T-P.y)>300)return;
  for(const[i]of f.alt)if(S.over.o[i]===OID.fturm){const cx=i%W*T+8,cy=(i/W|0)*T+8,g=FSC[i]=FSC[i]||{n:1.4,a:1.57,w:0,s:0};const dx=P.x-cx,dy=P.y-6-(cy-8);if(g.s>0){if((g.t-=dt)<=0){g.t=.14;g.s--;const a=g.a+(Math.random()-.5)*.12;SH.push({z:0,b:1,wer:'ein Geschütz',x:cx+Math.cos(a)*9,y:cy-9+Math.sin(a)*9,vx:Math.cos(a)*180,vy:Math.sin(a)*180,d:9+Math.min(8,f.n*2),l:1});LTS.push({x:cx+Math.cos(a)*9,y:cy-9,r:55,l:.06,c:'#ffd98a'});SND.fx('tur')}}
    else if(g.w>0)g.w-=dt;else if(!dead&&hyp(dx,dy)<135&&los(cx,cy-2,P.x,P.y-4)){const q=((Math.atan2(dy,dx)-g.a+Math.PI*5)%TAU)-Math.PI;g.a+=clamp(q,-dt*2.4,dt*2.4);if(Math.abs(q)<.2&&(g.n-=dt)<=0){g.n=2.3;g.w=.7;const a=g.a;TEL.push({k:'line',x:cx,y:cy-4,a,len:140,w:9,l:.6,max:.6,f(){if(S.over.o[i]===OID.fturm){g.s=4;g.t=0}}})}}}}
function festAlarm(){const f=S.fst;if(!f)return;if(!f.al){f.al=1;UI.big('Alarm!','Die Wachen haben dich bemerkt');SND.fx('horn')}for(const e of E)if(e.fst)e.st='chase'}
function festAuf(i){setObj(i,'ftoro');delete Z.hp[i];SND.fx('chain');shake=Math.max(shake,3);festAlarm();SAVE.now(S)}
// Knopf am Tor oder an der Wand
const festKnopf=(o,i)=>o.id==='ftor'?(S.fst&&S.fst.kn>0?'Knackt …':cnt('spreng')?'Sprengen':'Knacken'):'Sprengen';
function festTun(i){const f=S.fst;if(!f)return;if(cnt('spreng'))return festSprengen(i);if(O[Z.o[i]].id!=='ftor')return;if(f.kn>0)return say('Gleich offen. Bleib hier!');f.kn=FKNACK;f.kt=i;fsK=0;say('Das dauert etwas. Bleib beim Schloss!');festAlarm();
  const da=E.filter(e=>e.fst&&!inFst(tx(e.x),tx(e.y))).length;for(let k=da;k<2+Math.min(2,f.n);k++){const a=Math.random()*Math.PI,x=f.x*T+Math.cos(a)*110,y=f.y*T+30+Math.sin(a)*70;if(!boxHit(x,y,6)&&!nass(idx(tx(x),tx(y)))){const e=spawn(k%2?'schuetze':'pluend',x,y);e.st='chase'}}}
function festSprengen(i){if(TEL.some(t=>t.fs===i))return;take('spreng',1);UI.dirty=1;const x=i%Z.w*T+8,y=(i/Z.w|0)*T+10,z=Z;say('Zündschnur brennt. Weg hier!');SND.fx('chain');TEL.push({fs:i,k:'circ',x,y,r:52,l:2.8,max:2.8,f(){if(Z!==S.over)return;onZ(z,()=>festTreffer(x,y,30,999));knall(x,y,52,0,170,'die eigene Sprengung');festAlarm()}})}
// Explosionen reißen Löcher in die Festung
function festTreffer(x,y,r,d){const f=S.fst;if(!f||S.wo||S.in)return;for(const[i]of f.alt){const o=O[S.over.o[i]];if(!o)continue;const X=i%S.over.w*T+8,Y=(i/S.over.w|0)*T+8,q=hyp(X-x,Y-y);if(q>r)continue;if(o.id==='fturm'){onZ(S.over,()=>setObj(i,0));drop('teile',2,X,Y);drop('schrott',8,X,Y);burst(X,Y-6,['#ffe08a','#8f979f'],16,80);continue}
    const m=FHP[o.id];if(!m)continue;const h=(S.over.hp[i]??m)-d*(1-.4*q/r);if(h>0){S.over.hp[i]=Math.round(h);continue}onZ(S.over,()=>{delete Z.hp[i];setObj(i,o.id==='ftor'?'ftoro':0)});for(let k=0;k<14;k++)part(X,Y-8,['#8a5a3a','#77838a','#4a3220'][k%3],95,.8)}}
function festTot(e){const f=S.fst;if(!e.fst||!f)return;f.w=f.w.filter(w=>w!==e.fst);if(!f.al)festAlarm();if(!f.w.length){UI.big('Alle Wachen besiegt','Die Beutekammer gehört dir');SND.fx('quest');xp(30);SAVE.now(S)}}
function malFest(X,o,i,x,y,ox,oy,t){const cx=x*16+8-ox,b=y*16+16-oy;
  if(o.id==='fturm'){const g=FSC[i],a=g?g.a:1.57;for(let k=0;k<11;k++){X.fillStyle=k>8?'#1b1a1f':'#8f979f';X.fillRect(Math.round(cx+Math.cos(a)*k)-1,Math.round(b-17+Math.sin(a)*k*.8)-1,3,3)}X.fillStyle=g&&g.w>0?'#fff0b0':'#ff5a4a';X.fillRect(cx-1,b-19,2,2)}
  else if(o.id==='ffahne'){for(let k=0;k<11;k++){const h=Math.round(Math.sin(t*4+k*.6+i)*1.4);X.fillStyle=k%4===3?'#7c2a2a':'#b8483a';X.fillRect(cx+2+k,b-33+h,1,8);if(k>3&&k<8){X.fillStyle='#1b1a1f';X.fillRect(cx+2+k,b-31+h,1,k===4||k===7?2:4)}}}
  else if(o.id==='ftor'&&S.fst&&S.fst.kn>0&&S.fst.kt===i){X.fillStyle='#1b1a1f';X.fillRect(cx-13,b-44,26,5);X.fillStyle='#ffcf5a';X.fillRect(cx-12,b-43,24*(1-S.fst.kn/FKNACK)|0,3)}}
const FMAL={fturm:1,ffahne:1,ftor:1};
function festBilder(boxs,tall){
  // Wand aus Pfählen und Schrottblech, drei Arten
  SP.fwand=[0,1,2].map(n=>{const c=cv(16,26);R(c,0,0,16,26,'#2a1d14');for(let k=0;k<4;k++){const x=k*4,h=[1,0,2,0,1][(k+n)%5];R(c,x,h,4,26-h,['#6d4a2e','#7b5636'][(k+n)%2]);R(c,x,h,1,26-h,'#9a7048');R(c,x+3,h,1,26-h,'#432c1a');R(c,x+1,h,2,1,'#c29a68');R(c,x+1,6+(k*5+n*3)%14,1,3,'#4f351f')}
    if(n<2){const y=n?13:7;R(c,1,y,14,9,'#5d6b73');for(let x=2;x<14;x+=3)R(c,x,y,1,9,'#8fa0a8');R(c,1,y,14,1,'#b4c2c8');R(c,1,y+8,14,1,'#39444a');R(c,n?9:4,y+3,4,5,'#8a5a3a');R(c,n?10:5,y+4,2,2,'#b0714a');for(const x of[2,13])R(c,x,y+1,1,1,'#e4ebef')}else{line(c,1,10,14,20,'#8f979f',2);line(c,14,10,1,20,'#6d7279',2)}
    R(c,0,3,16,1,'#432c1a');return tall(c)});
  {const c=cv(16,26);R(c,0,0,16,26,'#1f2126');R(c,1,1,14,25,'#6a4030');for(let x=1;x<15;x+=2)R(c,x,1,1,25,'#8a553d');R(c,1,1,14,2,'#b0714a');for(const y of[6,19]){R(c,1,y,14,3,'#454c55');R(c,1,y,14,1,'#8f979f');for(const x of[2,7,13])R(c,x,y+1,1,1,'#d5dcdf')}line(c,2,18,13,9,'#5d6570',2);R(c,9,11,5,6,'#22242a');R(c,10,12,3,2,'#ff5a4a');for(const x of[10,12])R(c,x,15,1,1,'#d5dcdf');SP.ftor=[tall(c,1)];
   const d=cv(16,26);R(d,0,0,2,26,'#454c55');R(d,14,0,2,26,'#33383f');R(d,2,2,3,24,'#6a4030');R(d,2,2,1,24,'#b0714a');for(const y of[6,19])R(d,2,y,4,3,'#454c55');SP.ftoro=[tall(d,1)]}
  SP.fkiste=[boxs(18,14,'#5a3b2a','#7d5438','#37231a',(c,x,y,w,h)=>{for(const k of[2,w-4]){R(c,x+k,y,2,h,'#8f979f');R(c,x+k,y,1,h,'#c9d1d6')}R(c,x,y+5,w,1,'#37231a');R(c,x+7,y+4,4,5,'#e0b23c');R(c,x+8,y+6,2,2,'#5c3d12');R(c,x+5,y+1,2,2,'#b8483a');R(c,x+11,y+1,2,2,'#b8483a')})];
  SP.fturm=[(()=>{const c=cv(20,26);R(c,2,16,14,5,'#a08e65');R(c,2,16,14,1,'#c6b485');R(c,6,16,1,5,'#77694a');R(c,11,16,1,5,'#77694a');R(c,7,11,4,6,'#5d6570');R(c,4,5,10,8,'#6a4030');R(c,4,5,10,2,'#b0714a');R(c,4,11,10,2,'#432418');R(c,5,8,2,2,'#e0b23c');return withShadow(outline(c),7,2)})()];
  SP.fbett=[(()=>{const c=cv(18,20);R(c,3,3,12,15,'#5a4a3a');R(c,3,3,12,1,'#8a7458');R(c,4,4,10,4,'#a89a78');R(c,3,9,12,8,'#6b3a3a');R(c,3,9,12,1,'#8f5450');R(c,5,12,3,2,'#4f2a2c');R(c,10,14,4,2,'#7d4744');return outline(c)})()];
  SP.ffahne=[(()=>{const c=cv(14,40);R(c,6,3,2,34,'#6b4424');R(c,6,3,1,34,'#a47a48');R(c,5,1,4,3,'#e8dcc0');R(c,6,2,1,1,'#1b1a1f');R(c,8,2,1,1,'#1b1a1f');R(c,4,35,6,3,'#575d66');return withShadow(outline(c),4,1)})()]}
