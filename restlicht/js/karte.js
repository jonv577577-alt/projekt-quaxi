// Restlicht: Die große Karte. Die alte Insel (genWorld, 160 × 160) liegt unverändert in der Nordwestecke, alle ihre Orte behalten also x und y.
// Südöstlich schließt das Festland an. Gleiche Saat und gleiche Fassung ergeben IMMER dieselbe Karte: gespeichert werden nur Abweichungen davon.
// Deshalb gilt: genGross für eine bestehende Fassung (z.kf) NIE ändern. Neues nur als weitere Fassung.
'use strict';
const KA=160, KW=3072, KF1=1, KF2=2; // Kante der alten Insel, Kante der großen Karte, Fassung des Erzeugers
// Kleine Fundorte (gehören zu Fassung 1, nie ändern). 0 = Waldhütte
const KFUND=[[[-1,-1,'kzelt'],[2,-1,'kzelt'],[0,1,'asche'],[-2,1,'koff'],[2,1,'twig']],[[-2,-1,'car'],[2,0,'car'],[0,2,'koff'],[-1,1,'koff'],[3,2,'barrel']],[[0,-1,'hochs'],[1,1,'koff'],[-2,1,'pebble']],[[0,0,'brunnen'],[-2,-1,'fence'],[2,-1,'fence'],[2,1,'crate'],[-2,1,'bush']],0,[[-1,-1,'kzelt'],[1,0,'asche'],[2,-1,'fence'],[-2,1,'crate'],[2,2,'dead']],[[-1,0,'sandbag'],[0,0,'sandbag'],[1,0,'sandbag'],[0,2,'mil'],[-2,1,'barrel']],0,[[0,0,'jeep'],[2,2,'koff'],[-2,1,'barrel']]];
// Sinus und Co. runden je nach Browser in der letzten Stelle anders. Für die Karte rechnen sie nur mit + − × ÷, das ist überall aufs Bit gleich.
const kSin=x=>{x-=Math.floor(x/TAU+.5)*TAU;if(x>Math.PI/2)x=Math.PI-x;else if(x<-Math.PI/2)x=-Math.PI-x;const q=x*x;return x*(1+q*(-1/6+q*(1/120+q*(-1/5040+q*(1/362880+q*(-1/39916800+q/6227020800))))))};
const kAtan=t=>{let o=0;if(t>.42){o=Math.PI/4;t=(t-1)/(t+1)}const q=t*t;let s=0;for(let k=23;k>0;k-=2)s=1/k-q*s;return o+t*s};
const kAtan2=(y,x)=>{const a=Math.abs(x),b=Math.abs(y);if(!a&&!b)return 0;let w=a>=b?kAtan(b/a):Math.PI/2-kAtan(a/b);if(x<0)w=Math.PI-w;return y<0?-w:w};
function genau(f){const{sin,cos,atan2}=Math;Math.sin=kSin;Math.cos=x=>kSin(x+Math.PI/2);Math.atan2=kAtan2;try{return f()}finally{Object.assign(Math,{sin,cos,atan2})}}
const KVOR=['Raben','Kalten','Stein','Linden','Eisen','Moor','Birken','Krähen','Winter','Sand','Mühlen','Fichten','Wolfs','Nebel','Hoch','Tiefen','Schwarz','Weiden','Ahorn','Falken','Dachs','Otter','Rost','Asch','Salz','Kupfer','Erlen','Bären','Hirsch','Dorn','Grau','Silber','Buchen','Luchs','Heide','Ginster','Kies','Torf','Reiher','Marder'],
 KEND={town:['feld','bruch','furt','stadt','au','tal'],gas:[' Tankhof',' Rasthof',' Zapfe'],camp:[' Kaserne',' Vorposten',' Depot'],farm:['hof','gut','scheune']};
// Die Karte entsteht in kleinen Schritten: im Titelbild nebenbei, und wer schneller tippt, wartet nur noch auf den Rest. Das Ergebnis ist immer dasselbe.
const KVORAB={saat:null,g:null,z:null};
const kErz=(seed,W,kf)=>kf===KF2?genGross2(seed,W):genGross1(seed,W);
function genGross(seed,W,kf=KF1){const v=KVORAB;if(v.saat===seed&&v.kf===kf&&W===KW){const z=v.z||genau(()=>{let q;do q=v.g.next();while(!q.done);return q.value});v.saat=v.g=v.z=null;return z}return genau(()=>{const g=kErz(seed,W,kf);let q;do q=g.next();while(!q.done);return q.value})}
function kVorab(seed){const v=KVORAB;if(v.saat===seed||KBAS.some(b=>b.saat===seed&&b.w===KW&&b.kf===KF2))return;v.saat=seed;v.kf=KF2;v.z=null;v.g=kErz(seed,KW,KF2);const n=()=>{if(v.saat!==seed||!v.g||v.z)return;const e=performance.now()+7;genau(()=>{do{const q=v.g.next();if(q.done){v.z=q.value;return}}while(performance.now()<e)});setTimeout(n,4)};setTimeout(n,60)}
function*genGross1(seed,W){
  const alt=genWorld(seed),z=newZone(W,W,G.WATER),g=z.g,o=z.o,at=(x,y)=>y*W+x,s0=(seed^0x3c6e)>>>0,r=RNG(s0);z.kf=1;z.saat=seed;
  // Grobes Raster (alle 8 Felder), dazwischen gerade verbunden: Höhe über dem Meer, Wald, Fels, Klima
  const K=8,n=(W/K|0)+2,hö=new Float32Array(n*n),wa=new Float32Array(n*n),fe=new Float32Array(n*n),kl=new Float32Array(n*n);
  yield;for(let b=0;b<n;b++)for(let a=0;a<n;a++){if(!a&&!(b&7))yield;const x=a*K,y=b*K,i=b*n+a,rand=Math.min(x,y,W-x,W-y)/(W*.055)+(fbm(x*.0042,y*.0042,s0+21)-.5)*2.6*Math.min(1,W/1500),see=(fbm(x*.0075,y*.0075,s0+33)-.27)*9,e=fbm(x*.011,y*.011,s0),e2=fbm(x*.03,y*.03,s0+3);
    const ins=(hyp(x-80,y-80)-104)/46; // Meer rund um die alte Insel
    hö[i]=Math.min(rand,ins,see,1.15)+(e-.5)*1.3+(e2-.5)*.45-.42;wa[i]=fbm(x*.021,y*.021,s0+50);fe[i]=fbm(x*.017,y*.017,s0+77);kl[i]=(x-y)/W+(fbm(x*.008,y*.008,s0+90)-.5)*.5}
  const A=(f,i,u,v)=>{const p=f[i],q=f[i+1],s=f[i+n],t=f[i+n+1];return p+(q-p)*u+(s-p+(p-q-s+t)*u)*v};
  // Ganze Blöcke im Meer überspringen, das Streukorn nur an den Grenzen würfeln: gleiches Ergebnis, viel weniger Arbeit
  const EB=(f,j)=>{const p=f[j],q=f[j+1],s=f[j+n],t=f[j+n+1];return[p,q-p,s-p,p-q-s+t,Math.max(p,q,s,t),Math.min(p,q,s,t)]},AB=(e,u,v)=>e[0]+e[1]*u+(e[2]+e[3]*u)*v;
  for(let Y=0;Y<W;Y+=K)for(let X=0;X<W;X+=K){if(!X&&!(Y&31))yield;const j=(Y/K|0)*n+(X/K|0),H=EB(hö,j);if(H[4]<-.0061)continue;const[hp,hq,hs,ht]=H,C=EB(kl,j),B=EB(wa,j),F=EB(fe,j),kalt=C[4]>.4199,heiß=C[5]<-.4199,fels=F[4]>.6199;
    for(let y=Math.max(1,Y),y1=Math.min(W-1,Y+K);y<y1;y++)for(let x=Math.max(1,X),x1=Math.min(W-1,X+K);x<x1;x++){const i=y*W+x,u=(x-X)/K,v=(y-Y)/K;let h=hp+hq*u+(hs+ht*u)*v;if(h<-.0061)continue;if(h<.0612)h+=(hash(x,y,s0)-.5)*.012;if(h<0)continue;
      if(h<.055){g[i]=G.SAND;continue}const k=kalt||heiß?AB(C,u,v):0,f=fels?AB(F,u,v):0;
      g[i]=k>.42?(f>.63?G.ROCK:G.SNOW):k<-.42?(f>.62?G.ROCK:AB(B,u,v)>.6?G.DIRT:G.SAND):f>.69?G.DIRT:AB(B,u,v)>.54?G.FOREST:G.GRASS}}
  // Flüsse: von innen zur nächsten Küste, in weiten Bögen
  for(let k=0,m=Math.round(W/300);k<m;k++){let x=r.i(W*.3|0,W*.7|0),y=r.i(W*.3|0,W*.7|0),zi=null,zd=1e9;if(g[at(x,y)]===G.WATER)continue;
    for(let a=0;a<24;a++)for(let q=60;q<zd;q+=12){const X=Math.round(x+Math.cos(a/24*TAU)*q),Y=Math.round(y+Math.sin(a/24*TAU)*q);if(X<9||Y<9||X>W-9||Y>W-9||g[at(X,Y)]===G.WATER){if(q>W*.12){zd=q;zi=a/24*TAU}break}}
    if(zi===null)continue;const br=1.8+r()*1.6;let nass=0;for(let t=0;t<zd*2.4&&nass<14;t++){const a=zi+(vnoise(t*.017,k*9,s0+5)-.5)*3.2+(vnoise(t*.06,k*9+4,s0+6)-.5)*.9;x+=Math.cos(a);y+=Math.sin(a);if(x<9||y<9||x>W-9||y>W-9)break;const da=g[at(x|0,y|0)];nass=da===G.WATER?nass+1:0;const B=br+Math.min(2,t/250);for(let b=-6;b<7;b++)for(let c=-6;c<7;c++){const q=hyp(b,c),i=at((x|0)+c,(y|0)+b);if(q<B&&g[i]!==G.WATER)g[i]=254;else if(q<B+1&&g[i]<2)g[i]=G.SAND}}
  }
  for(let i=0;i<g.length;i++)if(g[i]===254)g[i]=G.WATER;
  yield;// Die alte Insel, Feld für Feld
  for(let y=0;y<KA;y++)for(let x=0;x<KA;x++){const i=y*KA+x,j=at(x,y);if(x>145&&y>145&&alt.g[i]===G.WATER)continue;g[j]=alt.g[i];o[j]=alt.o[i]}
  z.poi=alt.poi.map(p=>({...p}));z.sx=alt.sx;z.sy=alt.sy;
  // Große Orte: Abdrücke aus anderen Inseln, gespiegelt und mit eigenem Namen
  const land=(x,y,R)=>{for(let a=0;a<12;a++)for(const q of[R,R*.5]){const X=Math.round(x+Math.cos(a/12*TAU)*q),Y=Math.round(y+Math.sin(a/12*TAU)*q);if(X<12||Y<12||X>W-13||Y>W-13||g[at(X,Y)]===G.WATER)return false}return g[at(x,y)]!==G.WATER};
  const quell=[],orte=[],namen=new Set(),ziel=Math.round(W*W/(42000+W*14)),folge=['town','gas','camp','farm','gas','town','farm','gas','camp','farm'];
  for(let k=1;k<5;k++){yield;quell.push(genWorld((s0+k*7919)>>>0))}yield;
  for(let k=0,t=0;k<ziel&&t<ziel*160;t++){const art=folge[k%folge.length],x=r.i(40,W-41),y=r.i(40,W-41);if(x<KA+45&&y<KA+45)continue;const Q=quell[r.i(0,3)],p=Q.poi.find(p=>p.k===art);if(orte.some(q=>hyp(q.x-x,q.y-y)<(t<ziel*80?150:90))||!land(x,y,p.r+5))continue;
    const sx=r()<.5?-1:1,R=p.r+2;for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){if(hyp(a,b)>R+.4)continue;const i=(p.y+b)*KA+p.x+a,j=at(x+a*sx,y+b),h=Q.g[i],d=O[Q.o[i]];if([G.ROAD,G.CONC,G.WOOD,G.MUD].includes(h))g[j]=h;if(d&&d.id!=='oak'&&d.id!=='pine')o[j]=Q.o[i];else if(hyp(a,b)<p.r)o[j]=255}
    let nn;do nn=KVOR[r.i(0,KVOR.length-1)]+r.p(KEND[art]);while(namen.has(nn));namen.add(nn);orte.push({k:art,x,y,r:p.r,n:nn});k++}
  // Straßen: jeder Ort an den nächsten schon verbundenen, der erste an den Funkmast der alten Insel
  const mast=alt.poi.find(p=>p.k==='mast'),netz=[mast],offen=orte.slice();
  const weg=(a,b)=>{let x=a.x,y=a.y,m=0;const bg=r()*TAU;while(hyp(x-b.x,y-b.y)>1&&m++<W*2){const d=hyp(x-b.x,y-b.y),an=Math.atan2(b.y-y,b.x-x)+Math.sin(m*.035+bg)*.5*Math.min(1,d/30)*Math.min(1,m/20);x+=Math.cos(an);y+=Math.sin(an);const X=Math.round(x),Y=Math.round(y);if(hyp(X-a.x,Y-a.y)<a.r*.5&&a!==mast)continue;
      const damm=X<KA+70&&Y<KA+70&&hyp(X-80,Y-80)>60;if(damm)for(let v=-7;v<8;v++)for(let u=-7;u<8;u++){const q=hyp(u,v)+hash(X+u>>1,Y+v>>1,s0)*2.4,i=at(X+u,Y+v);if(g[i]===G.WATER&&!o[i]&&q<7)g[i]=q>5.2?G.SAND:G.GRASS}
      for(let v=-1;v<=0;v++)for(let u=-1;u<=0;u++){const i=at(X+u,Y+v),d=O[o[i]];if(d&&X<KA&&Y<KA&&hyp(X-mast.x,Y-mast.y)<mast.r-3)continue;if(d&&(d.wall||d.box)&&!(X<KA&&Y<KA))continue;g[i]=g[i]===G.WATER||g[i]===G.WOOD?G.WOOD:G.ROAD;o[i]=X<KA&&Y<KA?0:255}}};
  const quer=[];while(offen.length){let b=null,bd=1e9;for(const p of offen)for(const q of netz){const d=hyp(p.x-q.x,p.y-q.y);if(d<bd){bd=d;b=[q,p]}}weg(b[0],b[1]);netz.push(b[1]);offen.splice(offen.indexOf(b[1]),1);quer.push(b[0].n+b[1].n)}
  for(const p of orte){const q=orte.filter(q=>q!==p&&!quer.includes(p.n+q.n)&&!quer.includes(q.n+p.n)).sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y))[0];if(q&&hyp(q.x-p.x,q.y-p.y)<330&&r()<.45){quer.push(p.n+q.n);weg(p,q)}}
  yield;// Wracks am Straßenrand
  for(let k=0,m=W*W/16000|0;k<m*14;k++){const x=r.i(170,W-20),y=r.i(20,W-20),i=at(x,y);if(g[i]!==G.ROAD||x<KA+20&&y<KA+20)continue;const q=r();if(q<.35&&!o[i]&&!o[i+1]&&g[i+1]===G.ROAD)o[i]=OID.car;else if(q<.5&&!o[i])o[i]=OID.barrel}
  // Kleine Fundorte: Lager, Unfallstellen, Hochsitze, Brunnen, Hütten
  for(let k=0,t=0,m=W*W/17000|0;k<m&&t<m*30;t++){const x=r.i(24,W-25),y=r.i(24,W-25);if(x<KA+14&&y<KA+14)continue;let ok=1;for(let b=-4;b<5&&ok;b++)for(let a=-4;a<5;a++){const i=at(x+a,y+b);if(o[i]||g[i]===G.WATER||g[i]===G.ROAD||g[i]===G.CONC||g[i]===G.WOOD||g[i]===G.MUD){ok=0;break}}if(!ok)continue;
    const F=KFUND[r.i(0,KFUND.length-1)];k++;for(let b=-3;b<4;b++)for(let a=-3;a<4;a++)if(hyp(a,b)<3.6&&!o[at(x+a,y+b)])o[at(x+a,y+b)]=255;
    if(!F){for(let b=-2;b<=2;b++)for(let a=-3;a<=2;a++){const i=at(x+a,y+b),e=a===-3||a===2||b===-2||b===2;g[i]=G.WOOD;o[i]=e?OID[(a===-1||a===0)&&b===-2||b===0&&a!==0?'rwin':'rwall']:255}o[at(x,y+2)]=o[at(x-1,y+2)]=255;o[at(x-2,y-1)]=OID.cabinet;o[at(x+1,y-1)]=OID.koff;o[at(x+1,y+1)]=OID.table;if(r()<.5)o[at(x-2,y+1)]=OID.crate}
    else for(const[a,b,id]of F)o[at(x+a,y+b)]=OID[id]}
  // Natur auf dem Festland
  const I0={};for(const k of['pine','oak','dead','rock','ore','bush','shroom','twig','pebble','palme','eistanne','farn','minzp','mondp','stamm','kamp','schilf','muschp','treibh'])I0[k]=OID[k]||0;
  for(let y=3;y<W-3;y++)for(let x=3;x<W-3;x++){if(x===3&&!(y&31))yield;const i=at(x,y),h=g[i];if(o[i]===255){o[i]=0;continue}if(o[i]||x<KA&&y<KA)continue;if(h===G.WATER||h===G.ROAD||h===G.CONC||h===G.WOOD||h===G.MUD)continue;const q=hash(x,y,s0+1);let k=0;
    if(h===G.FOREST)k=q<.13?(A(wa,(y/K|0)*n+(x/K|0),0,0)>.6?I0.pine:I0.oak):q<.14?I0.dead:q<.153?I0.rock:q<.17?I0.shroom:q<.195?I0.twig:q<.208?I0.bush:q<.27?I0.farn:q<.278?I0.minzp:q<.286?I0.mondp:q<.294?I0.stamm:0;
    else if(h===G.GRASS)k=q<.02?I0.oak:q<.025?I0.pine:q<.034?I0.rock:q<.047?I0.bush:q<.062?I0.twig:q<.076?I0.pebble:q<.084?I0.kamp:q<.087?I0.stamm:0;
    else if(h===G.DIRT||h===G.ROCK)k=q<.05?I0.rock:q<.078?I0.ore:q<.12?I0.pebble:q<.13?I0.dead:0;
    else if(h===G.SNOW)k=q<.055?I0.eistanne:q<.066?I0.rock:q<.071?I0.ore:q<.082?I0.dead:q<.098?I0.twig:0;
    else if(h===G.SAND){const nah=g[i-1]===G.WATER||g[i+1]===G.WATER||g[i-W]===G.WATER||g[i+W]===G.WATER;k=nah?(q<.09?I0.schilf:q<.17?I0.muschp:q<.22?I0.treibh:0):q<.006?I0.palme:q<.014?I0.dead:q<.03?I0.rock:q<.034?I0.ore:q<.055?I0.pebble:q<.068?I0.twig:0}
    o[i]=k}
  z.poi.push(...orte);return z}

// ---------- Speichern: nur, was von der erzeugten Karte abweicht. Die alte Insel steht immer ganz im Spielstand ----------
const KBAS=[]; // zuletzt gebrauchte Urkarten
function kBasis(saat,W,kf){let b=KBAS.find(b=>b.saat===saat&&b.w===W&&b.kf===kf);if(!b){if(kf===-1)b={saat,w:W,kf,g:new Uint8Array(W*W).fill(G.VOID),o:new Uint8Array(W*W)};else{if(kf!==KF1&&kf!==KF2)throw Error('Unbekannte Kartenfassung');const z=genGross(saat,W,kf);b={saat,w:W,kf,g:z.g,o:z.o,z}}if(KBAS.length>2)KBAS.splice(KBAS.findIndex(b=>b.kf!==-1),1);KBAS.push(b)}return b}
function grosseWelt(saat,kf=KF2){const b=kBasis(saat,KW,kf);return{...b.z,g:b.g.slice(),o:b.o.slice(),hp:{},box:{},bt:{},gone:[],mobs:[],poi:b.z.poi.map(p=>({...p}))}}
// Rasch speichern: Die Karte hat Millionen Felder, jedes Teil am Haus löst ein Speichern aus. Deshalb merkt sich KST je Karte, in welchen Streifen
// (16 Zeilen) etwas von der Urkarte abweicht. Verglichen werden diese, die Umgebung der Figur und ein weiterwandernder Rest. Beim ersten Mal, beim Laden
// und beim Verlassen des Spiels wird immer alles verglichen.
const KST=new WeakMap(),KSP={rasch:0,voll:0,n:0};
function kGleich(a,b,v,e){const A=new Uint32Array(a.buffer,a.byteOffset+v,e-v>>2),B=new Uint32Array(b.buffer,b.byteOffset+v,e-v>>2),N=A.length;for(let w=0;w+8<=N;w+=8)if((A[w]^B[w])|(A[w+1]^B[w+1])|(A[w+2]^B[w+2])|(A[w+3]^B[w+3])|(A[w+4]^B[w+4])|(A[w+5]^B[w+5])|(A[w+6]^B[w+6])|(A[w+7]^B[w+7]))return false;return true}
function kStreif(a,b,W,k){const q=16*W,f=KST.get(a);f.f[k]=kGleich(a,b,k*q,Math.min(a.length,(k+1)*q))?0:1}
function kStreifen(a,b,W){const n=Math.ceil(a.length/(16*W));if(a.length%(16*W)||W%32)return null;let e=KST.get(a);const neu=!e||e.b!==b;if(neu)KST.set(a,e={f:new Uint8Array(n),b,r:0});
  if(neu||!KSP.rasch||KSP.voll){for(let k=0;k<n;k++)kStreif(a,b,W,k);return e.f}
  const m=P?P.y>>8:0;for(let k=Math.max(0,m-3);k<=Math.min(n-1,m+3);k++)kStreif(a,b,W,k);return e.f}
const kMerk=(a,i,W)=>{const e=a&&KST.get(a);if(e)e.f[i/(16*W)|0]=1};
// Der wandernde Rest: alle halbe Sekunde ein paar Streifen, nach etwa einer halben Minute ist die ganze Karte einmal durch
function kWander(){if(typeof S==='undefined'||!S||!S.over||!S.over.kf)return;for(const z of[S.over,...(S.ups||[])])if(z.kf)for(const a of[z.g,z.o]){const e=KST.get(a);if(e)for(let j=0;j<3;j++){kStreif(a,e.b,z.w,e.r);e.r=(e.r+1)%e.f.length}}}
setInterval(kWander,500);
// „Abstand.Art.Anzahl;“ im Dreißigersystem, Art als Nummer in der Namensliste p
function kDiff(a,b,name,W){const st=W?kStreifen(a,b,W):null,sq=W?4*W:1<<16;const n=a.length,A=new Uint32Array(a.buffer,a.byteOffset,n>>2),B=new Uint32Array(b.buffer,b.byteOffset,n>>2),pal=[],ix={},s=[];let z=0,i=0;const N=A.length;
  for(let q=0;q<N;q+=sq){if(st&&!st[q/sq])continue;const Q=Math.min(N,q+sq);for(let w=q;w<Q;w++){while(w+8<=Q&&!((A[w]^B[w])|(A[w+1]^B[w+1])|(A[w+2]^B[w+2])|(A[w+3]^B[w+3])|(A[w+4]^B[w+4])|(A[w+5]^B[w+5])|(A[w+6]^B[w+6])|(A[w+7]^B[w+7])))w+=8;if(w>=Q)break;if(A[w]===B[w])continue;i=Math.max(i,w<<2);const e=(w<<2)+4;while(i<e){if(a[i]===b[i]){i++;continue}const v=a[i];let k=1;while(i+k<n&&a[i+k]===v&&a[i+k]!==b[i+k])k++;if(!(v in ix)){ix[v]=pal.length;pal.push(name(v))}s.push((i-z).toString(36)+'.'+ix[v].toString(36)+(k>1?'.'+k.toString(36):''));i+=k;z=i}}}
  return{p:pal,s:s.join(';'),n}}
function kDiffAuf(b,d,val){if(d.n!==b.length)throw Error('Karte unvollständig');const a=b.slice(),p=d.p.map(val);let i=0;if(d.s)for(const t of d.s.split(';')){const q=t.split('.'),v=p[parseInt(q[1],36)],k=q[2]?parseInt(q[2],36):1;i+=parseInt(q[0],36);if(!(i>=0&&i+k<=a.length)||v===undefined)throw Error('Karte beschädigt');a.fill(v,i,i+k);i+=k}return a}
const kEck=(a,W)=>{const e=new Uint8Array(KA*KA);for(let y=0;y<KA;y++)e.set(a.subarray(y*W,y*W+KA),y*KA);return e};
{const p0=packZone,u0=unpackZone;
 packZone=function(z){if(!z.kf)return p0(z);const b=kBasis(z.saat,z.w,z.kf),{g,o,...r}=z,gn=v=>GN[v],on=v=>v?O[v].id:'';for(const k of['chunks','live','tur','sta','std','el','pr','bes','lf','lk'])delete r[k];
  return z.kf===-1?{...r,dg:kDiff(g,b.g,gn,z.w),do:kDiff(o,b.o,on,z.w)}:{...r,dg:kDiff(g,b.g,gn,z.w),do:kDiff(o,b.o,on,z.w),eg:packArr(kEck(g,z.w),gn),eo:packArr(kEck(o,z.w),on)}};
 unpackZone=function(r){if(!r.kf)return u0(r);const{dg,do:dO,eg,eo,...z}=r,b=kBasis(r.saat,r.w,r.kf),gv=k=>G[k]??G.GRASS,ov=k=>k?OID[k]||0:0;z.g=kDiffAuf(b.g,dg,gv);z.o=kDiffAuf(b.o,dO,ov);
  if(eg){const a=unpackArr(eg,KA*KA,gv),c=unpackArr(eo,KA*KA,ov);for(let y=0;y<KA;y++){z.g.set(a.subarray(y*KA,y*KA+KA),y*z.w);z.o.set(c.subarray(y*KA,y*KA+KA),y*z.w)}}
  for(const k in z.box)z.box[k]=okItems(z.box[k]).filter(Boolean);z.gone=(z.gone||[]).filter(e=>OID[e[1]]);z.mobs=(z.mobs||[]).filter(m=>MOB[m.k]);return z}}
const kEbene=(W,saat)=>{const z=newZone(W,W,G.VOID);if(W>KA){z.kf=-1;z.saat=saat;}return z};
// Eine frisch angelegte, leere Etage muss niemand durchsuchen: Ihre Listen sind leer, und sie gleicht der leeren Urkarte.
// Nur für neue Etagen! Der Umzug alter Inseln füllt seine Etagen selbst und wird weiter ganz verglichen
function kLeer(z){const W=z.w;if(z.kf===-1&&!(W%32)){const b=kBasis(z.saat,W,-1),n=Math.ceil(W/16);for(const a of['g','o'])KST.set(z[a],{f:new Uint8Array(n),b:b[a],r:0})}for(const k of['live','lf','tur','el','sta','std'])z[k]=[];z.lk=null;z.bes=new Set;return z}

// ---------- Umzug: Eine Insel aus der Zeit vor der großen Karte wird deren Nordwestecke. x und y bleiben, nur Feldnummern ändern sich ----------
const kUm=i=>i==null||!(i>=0)?i:(i/KA|0)*KW+i%KA;
const KFELD=['hp','box','bt','lock','ow','oz','tr','ts','da','ds','dh','akku'];
function kUmzug(d){if(!d||d.tp)return d;const H=d.wo?d.far:d;if(!H||!H.over||H.over.kf||H.over.w!==KA)return d;
  const wb=q=>{if(!q)return q;const n={};for(const k in q)n[kUm(+k)]=q[k];return n},a=H.over,Z1=grosseWelt(d.seed,KF1),um=(v,z)=>{for(const k in v){if(['w','h','g','o','poi','mobs','gone','kf','saat','sx','sy','live','tur','sta','std','el','pr','bes','lf','lk'].includes(k))continue;z[k]=KFELD.includes(k)?wb(v[k]):v[k]}z.gone=(v.gone||[]).map(e=>[kUm(e[0]),...e.slice(1)]);z.mobs=v.mobs||[]};
  um(a,Z1);const da=new Set(a.poi.map(p=>p.x+','+p.y));Z1.poi=[...a.poi,...Z1.poi.filter(p=>!da.has(p.x+','+p.y)&&!(p.x<KA&&p.y<KA))];
  for(let y=0;y<KA;y++)for(let x=0;x<KA;x++){const i=y*KA+x,j=y*KW+x;if(a.g[i]===G.WATER&&!a.o[i]&&Z1.g[j]!==G.WATER&&hyp(x-80,y-80)>60&&!(H.fl&&H.fl[i]!=null))continue;Z1.g[j]=a.g[i];Z1.o[j]=a.o[i]}
  H.over=Z1;H.ups=(H.ups||[]).map(u=>{const z=kEbene(KW,d.seed);um(u,z);z.poi=u.poi||[];for(let y=0;y<KA;y++){z.g.set(u.g.subarray(y*KA,y*KA+KA),y*KW);z.o.set(u.o.subarray(y*KA,y*KA+KA),y*KW)}return z});
  if(H.fl)H.fl=wb(H.fl);if(H.air&&H.air.i!=null)H.air.i=kUm(H.air.i);if(H.graves)H.graves=H.graves.map(g=>g[0]?g:[g[0],kUm(g[1]),...g.slice(2)]);if(H.seen){const s={};for(const k in H.seen)s[(k/20|0)*(KW>>3)+k%20]=H.seen[k];H.seen=s}
  for(const[k,l]of[['vst',['i']],['lag',['i','f']],['nl',['i','f']],['sm',['i']],['an',['i','f']],['ab',['i']],['fst',['kt']]])if(d[k])for(const f of l)if(d[k][f]!=null)d[k][f]=kUm(d[k][f]);
  if(d.ab&&d.ab.l)d.ab.l=d.ab.l.map(kUm);if(d.fst&&d.fst.alt)d.fst.alt=d.fst.alt.map(e=>[kUm(e[0]),...e.slice(1)]);if(d.kwI!=null)d.kwI=kUm(d.kwI);if(d.we&&d.we.m&&d.we.m.i!=null)d.we.m.i=kUm(d.we.m.i);if(d.ph&&d.ph.w)d.ph.w=d.ph.w.map(kUm);if(d.rad&&!d.rad.w)d.rad.i=kUm(d.rad.i);if(d.pz)for(const f of['w','w0'])if(d.pz[f]!=null)d.pz[f]=kUm(d.pz[f]);
  for(const s of d.le||[])if(s.b){const[f,i]=s.b.split(':');s.b=f+':'+kUm(+i)}
  for(const k of['wsT','of'])if(d[k]){const n={};for(const q in d[k]){const m=q.split(':'),i=m.pop();n[[...m,kUm(+i)].join(':')]=d[k][q]}d[k]=n}
  const p=d.p;if(p){if(p.bed!=null&&!p.bedw)p.bed=kUm(p.bed);if(p.sb)p.sb=p.sb.map(e=>e[2]?e:[kUm(e[0]),...e.slice(1)])}return d}
// Vor dem ersten Umzug wird der alte Stand unverändert aufgehoben (ein Fach je Welt)
{const u0=unpackState;unpackState=function(rec){const d=u0(rec),alt=!d.tp&&(d.wo&&d.far?d.far.over:d.over).w===KA;if(alt&&rec.gid&&valid(rec))try{const k=LK+'vorkarte:'+rec.gid,q=SAVE.get('vorkarte:'+rec.gid);if(!q||q.rev<rec.rev)localStorage.setItem(k,JSON.stringify(rec))}catch{}const n=kUmzug(d);if(!alt&&rec.gid&&(!n.tp)&&(n.wo&&n.far?n.far.over:n.over).kf===KF1&&valid(rec))try{const k='vorland:'+rec.gid,q=SAVE.get(k);if(!q||q.rev<rec.rev)localStorage.setItem(LK+k,JSON.stringify(rec))}catch{}return kUmbau(n)};
 const l0=SAVE.list;SAVE.list=async function(){const out=await l0.call(this);try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);const vk=k.startsWith(LK+'vorkarte:'),vl=k.startsWith(LK+'vorland:');if(!vk&&!vl)continue;const r=this.get(k.slice(LK.length));if(r&&!out.some(e=>e[1].c===r.c))out.push([vk?'Vor der großen Karte':'Vor der neuen Landschaft',r])}}catch{}return out.sort((a,b)=>b[1].at-a[1].at)}}

// Zu nah am Meer oder am Kartenrand für ein Ereignis? Auf der alten Insel gilt weiter der Kreis um ihre Mitte
function abseits(x,y,r){if(!Z.kf||x<KA&&y<KA)return hyp(x-80,y-80)>r;if(x<20||y<20||x>Z.w-21||y>Z.h-21)return true;for(const[a,b]of[[9,0],[-9,0],[0,9],[0,-9],[6,6],[-6,6],[6,-6],[-6,-6]])if(Z.g[(y+b)*Z.w+x+a]===G.WATER)return true;return false}
// Unterschiede zweier Kopien, vier Felder auf einmal verglichen
function kWort(a,b,f){const A=new Uint32Array(a.buffer,a.byteOffset,a.length>>2),B=new Uint32Array(b.buffer,b.byteOffset,b.length>>2);for(let w=0;w<A.length;w++)if(A[w]!==B[w])for(let i=w<<2,e=i+4;i<e;i++)if(a[i]!==b[i])f(i);for(let i=A.length<<2;i<a.length;i++)if(a[i]!==b[i])f(i)}
