// Restlicht: Fassung 2 der großen Karte, eigener Entwurf. Ein Gebirgszug quer durchs Land, Flüsse mit Quelle und Nebenarmen, Buchten, Seen,
// Häfen und Straßen, die Bergen und Wasser ausweichen. Die alte Insel bleibt Feld für Feld in der Nordwestecke.
// Auch hier gilt: Ist die Fassung einmal veröffentlicht, darf sich ihr Ergebnis NIE mehr ändern.
'use strict';
// Kleinster zuerst: Stapel für die Wegsuche
function kHaufen(){const k=[],v=[];return{leer:()=>!k.length,rein(p,x){let i=k.length;k.push(p);v.push(x);while(i){const j=i-1>>1;if(k[j]<=p)break;k[i]=k[j];v[i]=v[j];i=j}k[i]=p;v[i]=x},raus(){const x=v[0],p=k.pop(),w=v.pop(),n=k.length;if(n){let i=0;for(;;){let j=2*i+1;if(j>=n)break;if(j+1<n&&k[j+1]<k[j])j++;if(k[j]>=p)break;k[i]=k[j];v[i]=v[j];i=j}k[i]=p;v[i]=w}return x}}}
function*genGross2(seed,W){
  const alt=genWorld(seed),z=newZone(W,W,G.WATER),g=z.g,o=z.o,at=(x,y)=>y*W+x,s0=(seed^0x71b5)>>>0,r=RNG(s0);z.kf=2;z.saat=seed;
  const K=8,n=(W/K|0)+2,N=n*n,F=()=>new Float32Array(N),hö=F(),wa=F(),be=F(),kl=F(),st=F();
  // Der Kamm des Gebirges: ein geschwungener Zug von Rand zu Rand, je Saat anders gelegt
  const kx=.3+r()*.16,kd=(r()<.5?-1:1)*(.16+r()*.14),ks=r()*TAU;
  yield;for(let b=0;b<n;b++)for(let a=0;a<n;a++){if(!a&&!(b&3))yield;const x=a*K,y=b*K,i=b*n+a,v=y/W,wx=x+(fbm(x*.004,y*.004,s0+11)-.5)*260,wy=y+(fbm(x*.004,y*.004,s0+12)-.5)*260;
    const rand=Math.min(wx,wy,W-wx,W-wy)/(W*.05)-.7+(fbm(x*.0045,y*.0045,s0+21)-.5)*3.4,e=fbm(x*.014,y*.014,s0),e2=fbm(x*.045,y*.045,s0+3);
    // Förden: schmale Einschnitte, die nur nahe der Küste ins Land greifen
    const fö=Math.abs(fbm(x*.0062,y*.0062,s0+44)-.5)*22-.25,see=(fbm(x*.008,y*.008,s0+33)-.2)*10,ins=(hyp(x-80,y-80)-104)/46;
    hö[i]=Math.min(rand,rand<2.1?Math.max(fö,rand-1.25):9,see,ins,1.2)+(e-.5)*1.1+(e2-.5)*.55-.3;
    const m=kx+kd*(v-.5)*2+Math.sin(v*5.2+ks)*.07,q=Math.abs(wx/W-m)/.085,grat=1-Math.abs(fbm(x*.012,y*.012,s0+77)-.5)*5;
    be[i]=Math.max(1.15-q*q*.75,0)*(.62+grat*.5)+Math.max(0,fbm(x*.0085,y*.0085,s0+78)-.64)*4.5;
    wa[i]=fbm(x*.02,y*.02,s0+50)*.72+fbm(x*.06,y*.06,s0+51)*.28;kl[i]=v+(fbm(x*.006,y*.006,s0+90)-.5)*.42;st[i]=fbm(x*.02,y*.02,s0+61)}
  const E=(f,j)=>{const p=f[j],q=f[j+1],s=f[j+n],t=f[j+n+1];return[p,q-p,s-p,p-q-s+t,Math.max(p,q,s,t)]},A=(e,u,v)=>e[0]+e[1]*u+(e[2]+e[3]*u)*v;
  for(let Y=0;Y<W;Y+=K)for(let X=0;X<W;X+=K){if(!X&&!(Y&31))yield;const j=(Y/K|0)*n+(X/K|0),H=E(hö,j);if(H[4]<-.01)continue;const M=E(be,j),C=E(kl,j),B=E(wa,j),S_=E(st,j);
    for(let y=Math.max(4,Y),y1=Math.min(W-4,Y+K);y<y1;y++)for(let x=Math.max(4,X),x1=Math.min(W-4,X+K);x<x1;x++){const u=(x-X)/K,v=(y-Y)/K,f=(hash(x,y,s0)-.5);let h=A(H,u,v)+f*.02;if(h<0)continue;const i=y*W+x,m=A(M,u,v)+f*.05,k=A(C,u,v)+f*.03,w=A(B,u,v)+f*.03;
      // Strand mal breit, mal schmal, am Fuß der Berge reicht der Fels bis ins Wasser
      if(m<.5&&h<Math.max(.02,(A(S_,u,v)-.34)*.42)){g[i]=G.SAND;continue}
      g[i]=m>.62?(m>1.04||m>.8&&k<.3||k<.16?G.SNOW:G.ROCK):m>.47?(k<.2?G.SNOW:G.DIRT):k<.2?(w>.56?G.FOREST:G.SNOW):k>.8?(w>.55?G.DIRT:w>.44?G.SAND:G.GRASS):w>.535?G.FOREST:G.GRASS}}
  // Flüsse: Von jedem Landstück führt der leichteste Weg ins Meer. Wo Wege zusammenlaufen, wird der Fluss breiter
  const meer=new Uint8Array(N);{const q=[2*n+n-4];meer[q[0]]=1;while(q.length){const j=q.pop();for(const d of[1,-1,n,-n]){const e=j+d,a=e%n,b=e/n|0;if(a>=0&&b>=0&&a<n-1&&b<n-1&&!meer[e]&&(hö[e]<0||a<2||b<2||a>n-4||b>n-4)){meer[e]=1;q.push(e)}}}}
  const nass=j=>meer[j]===1,ko=new Float32Array(N).fill(1e9),hin=new Int32Array(N).fill(-1),zu=new Uint8Array(N),Q=kHaufen(),NB=[1,-1,n,-n,n+1,n-1,-n+1,-n-1];
  yield;for(let b=1;b<n-2;b++)for(let a=1;a<n-2;a++){const j=b*n+a;if(nass(j)){ko[j]=0;Q.rein(0,j)}}
  for(let c=0;!Q.leer();c++){if(!(c&4095))yield;const j=Q.raus(),a=j%n,b=j/n|0;if(zu[j])continue;zu[j]=1;if(nass(j)&&!NB.some(d=>!nass(j+d)))continue;for(let q=0;q<8;q++){const d=NB[q],e=j+d,ea=e%n,eb=e/n|0;if(ea<1||eb<1||ea>n-3||eb>n-3||zu[e]||nass(e))continue;const p=ko[j]+(q<4?1:1.41)*(hö[e]<0?.3:1+be[e]*7+hash(ea,eb,s0+8)*3+st[e]*9);if(p<ko[e]){ko[e]=p;hin[e]=j;Q.rein(p,e)}}}
  const menge=new Uint16Array(N),wege=[];for(let k=0,t=0;k<Math.round(W/130)&&t<9000;t++){const a=r.i(20,n-21),b=r.i(20,n-21),j=b*n+a;if(hö[j]<0||nass(j)||ko[j]<(t<6000?260:140)||t<4500&&be[j]<.5)continue;if(wege.some(w=>hyp(w[0]%n-a,(w[0]/n|0)-b)<20))continue;const w=[];for(let q=j;q>=0;q=hin[q]){w.push(q);if(nass(q))break}if(a*K<KA+60&&b*K<KA+60)continue;wege.push(w);for(const q of w)menge[q]++;k++}
  yield;const furt=(X,Y,B)=>{const c=Math.ceil(B)+2;for(let b=-c;b<=c;b++)for(let a=-c;a<=c;a++){const x=X+a,y=Y+b;if(x<4||y<4||x>W-5||y>W-5||x<KA+4&&y<KA+4)continue;const d=hyp(a,b)+(hash(x>>1,y>>1,s0+9)-.5)*.9,i=at(x,y);if(d<B)g[i]=G.WATER;else if(d<B+1.1&&(g[i]===G.GRASS||g[i]===G.FOREST||g[i]===G.DIRT))g[i]=G.SAND}};
  for(const w of wege){yield;let P0=w.map((q,k)=>[(q%n)*K+(vnoise(k*.31,w[0]%97,s0+5)-.5)*13,(q/n|0)*K+(vnoise(k*.31,w[0]%89,s0+6)-.5)*13,menge[q]]);
    // Zweimal geglättet, damit keine Ecken bleiben; gemeinsame Strecken liegen übereinander
    for(let t=0;t<2;t++){const R=[P0[0]];for(let k=0;k+1<P0.length;k++){const a=P0[k],b=P0[k+1];R.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25,a[2]],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75,b[2]])}P0=R}
    for(let k=0;k+1<P0.length;k++){const a=P0[k],b=P0[k+1],l=Math.ceil(hyp(b[0]-a[0],b[1]-a[1])),B=1.4+Math.min(1.6,k/260)+Math.min(3,(a[2]-1)*.9);for(let t=0;t<l;t++)furt(Math.round(a[0]+(b[0]-a[0])*t/l),Math.round(a[1]+(b[1]-a[1])*t/l),B)}}
  yield;for(let y=0;y<KA;y++)for(let x=0;x<KA;x++){const i=y*KA+x,j=at(x,y);if(x>145&&y>145&&alt.g[i]===G.WATER)continue;g[j]=alt.g[i];o[j]=alt.o[i]}
  z.poi=alt.poi.map(p=>({...p}));z.sx=alt.sx;z.sy=alt.sy;
  // Orte: Städte ans Wasser, Höfe ins Grasland, Lager in die Vorberge
  const land=(x,y,R)=>{for(let a=0;a<12;a++)for(const q of[R,R*.5]){const X=Math.round(x+Math.cos(a/12*TAU)*q),Y=Math.round(y+Math.sin(a/12*TAU)*q);if(X<12||Y<12||X>W-13||Y>W-13||g[at(X,Y)]===G.WATER)return false}return g[at(x,y)]!==G.WATER},
   ufer=(x,y,R)=>{for(let a=0;a<16;a++){const X=Math.round(x+Math.cos(a/16*TAU)*R),Y=Math.round(y+Math.sin(a/16*TAU)*R);if(X>3&&Y>3&&X<W-4&&Y<W-4&&g[at(X,Y)]===G.WATER)return true}return false},
   passt=(art,x,y,R)=>{const h=g[at(x,y)],m=be[(y/K|0)*n+(x/K|0)];return m<.6&&(art==='town'?m<.4&&(ufer(x,y,R+16)||ufer(x,y,R+30)):art==='farm'?h===G.GRASS:art==='camp'?m>.3||h===G.SNOW:m<.45)};
  const quell=[],orte=[],namen=new Set(),ziel=Math.round(W*W/(42000+W*14)),folge=['town','gas','camp','farm','gas','town','farm','gas','camp','farm'];
  for(let k=1;k<5;k++){yield;quell.push(genWorld((s0+k*7919)>>>0))}yield;
  for(let k=0,t=0;k<ziel&&t<ziel*400;t++){if(!(t&1023))yield;const art=folge[k%folge.length],x=r.i(40,W-41),y=r.i(40,W-41);if(x<KA+45&&y<KA+45)continue;const Q=quell[r.i(0,3)],p=Q.poi.find(p=>p.k===art);if(orte.some(q=>hyp(q.x-x,q.y-y)<(t<ziel*200?165:95))||!land(x,y,p.r+5)||t<ziel*320&&!passt(art,x,y,p.r))continue;
    const sx=r()<.5?-1:1,R=p.r+2;for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){if(hyp(a,b)>R+.4)continue;const i=(p.y+b)*KA+p.x+a,j=at(x+a*sx,y+b),h=Q.g[i],d=O[Q.o[i]];if([G.ROAD,G.CONC,G.WOOD,G.MUD].includes(h))g[j]=h;if(d&&d.id!=='oak'&&d.id!=='pine')o[j]=Q.o[i];else if(hyp(a,b)<p.r)o[j]=255}
    let nn;do nn=KVOR[r.i(0,KVOR.length-1)]+r.p(KEND[art]);while(namen.has(nn));namen.add(nn);orte.push({k:art,x,y,r:p.r,n:nn});k++}
  // Straßen: Wegsuche im groben Raster. Berge und Wasser sind teuer, vorhandene Straßen billig, so entstehen Hauptstraßen und Brücken an engen Stellen
  const mast=alt.poi.find(p=>p.k==='mast'),netz=[mast],offen=orte.slice(),strasse=new Uint8Array(N),wasser=new Uint8Array(N);
  yield;for(let b=0;b<n-2;b++)for(let a=0;a<n-2;a++){let c=0;for(let v=1;v<8;v+=2)for(let u=1;u<8;u+=2)if(g[at(a*K+u,b*K+v)]===G.WATER)c++;wasser[b*n+a]=c}
  const D=new Float32Array(N),fest=new Uint8Array(N),vor=new Int32Array(N);
  const such=(p,q)=>{const s=(p.y/K|0)*n+(p.x/K|0),e=(q.y/K|0)*n+(q.x/K|0),ex=e%n,ey=e/n|0,H=kHaufen();D.fill(1e9);vor.fill(-1);fest.fill(0);D[s]=0;H.rein(0,s);let c=0;while(!H.leer()&&c++<60000){const j=H.raus();if(j===e)break;if(fest[j])continue;fest[j]=1;const a=j%n,b=j/n|0;for(let t=0;t<8;t++){const f=j+NB[t],fa=f%n,fb=f/n|0;if(fa<1||fb<1||fa>n-4||fb>n-4||fest[f])continue;const l=t<4?1:1.41,w=wasser[f],k=D[j]+l*(strasse[f]?.45:1+be[f]*3.5+w*(w>12?1.1:.6)+hash(fa,fb,s0+14)*1.1+wa[f]*2.2+st[f]*3.2);if(k<D[f]-1e-4){D[f]=k;vor[f]=j;H.rein(k+hyp(fa-ex,fb-ey)*.44,f)}}}
    if(D[e]>1e8)return null;const w=[];for(let j=e;j>=0;j=vor[j])w.push(j);return w.reverse()};
  const feld=(x,y)=>{const i=at(x,y),d=O[o[i]];if(d&&x<KA&&y<KA&&hyp(x-mast.x,y-mast.y)<mast.r-3)return;if(d&&(d.wall||d.box)&&!(x<KA&&y<KA))return;g[i]=g[i]===G.WATER||g[i]===G.WOOD?G.WOOD:G.ROAD;o[i]=x<KA&&y<KA?0:255};
  const weg=(p,q)=>{const w=such(p,q);if(!w)return false;let L=w.map(j=>[(j%n)*K+4+(vnoise((j%n)*.23,(j/n|0)*.23,s0+15)-.5)*22,(j/n|0)*K+4+(vnoise((j%n)*.23,(j/n|0)*.23,s0+16)-.5)*22]);L[0]=[p.x,p.y];L[L.length-1]=[q.x,q.y];for(const j of w)strasse[j]=1;for(let t=0;t<3;t++){const R=[L[0]];for(let k=0;k+1<L.length;k++){const a=L[k],b=L[k+1];R.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}R.push(L[L.length-1]);L=R}
    for(let k=0;k+1<L.length;k++){const a=L[k],b=L[k+1],l=Math.max(1,Math.ceil(hyp(b[0]-a[0],b[1]-a[1])*1.5));for(let t=0;t<l;t++){const X=Math.round(a[0]+(b[0]-a[0])*t/l),Y=Math.round(a[1]+(b[1]-a[1])*t/l);if(hyp(X-p.x,Y-p.y)<p.r*.5&&p!==mast)continue;
      if(X<KA+70&&Y<KA+70&&hyp(X-80,Y-80)>60)for(let v=-7;v<8;v++)for(let u=-7;u<8;u++){const d=hyp(u,v)+hash(X+u>>1,Y+v>>1,s0)*2.4,i=at(X+u,Y+v);if(g[i]===G.WATER&&!o[i]&&d<7)g[i]=d>5.2?G.SAND:G.GRASS}
      for(let v=-1;v<=0;v++)for(let u=-1;u<=0;u++)feld(X+u,Y+v)}}return true};
  const quer=new Set();while(offen.length){yield;let b=null,bd=1e9;for(const p of offen)for(const q of netz){const d=hyp(p.x-q.x,p.y-q.y);if(d<bd){bd=d;b=[q,p]}}weg(b[0],b[1]);netz.push(b[1]);offen.splice(offen.indexOf(b[1]),1);quer.add(b[0].n+b[1].n)}
  for(const p of orte){const q=orte.filter(q=>q!==p&&!quer.has(p.n+q.n)&&!quer.has(q.n+p.n)).sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y))[0];if(q&&hyp(q.x-p.x,q.y-p.y)<420&&r()<.5){yield;quer.add(p.n+q.n);weg(p,q)}}
  // Häfen: Liegt eine Stadt am Wasser, führt ein Steg hinaus
  for(const p of orte)if(p.k==='town'){let b=null;for(let a=0;a<4;a++){const dx=[1,0,-1,0][a],dy=[0,1,0,-1][a];for(let q=p.r;q<p.r+34;q++){const X=p.x+dx*q,Y=p.y+dy*q;if(X<30||Y<30||X>W-31||Y>W-31)break;if(g[at(X,Y)]===G.WATER){let t=1;while(t<18&&g[at(X+dx*t,Y+dy*t)]===G.WATER)t++;if(t>=18&&(!b||q<b.q))b={q,dx,dy};break}}}
    if(!b)continue;p.haf=1;for(let q=p.r-2;q<b.q+15;q++)for(let c=-1;c<=(q>=b.q?1:0);c++){const X=p.x+b.dx*q+(b.dy?c:0),Y=p.y+b.dy*q+(b.dx?c:0);feld(X,Y)}for(let c=-4;c<5;c++)for(let q=b.q+13;q<b.q+15;q++)feld(p.x+b.dx*q+(b.dy?c:0),p.y+b.dy*q+(b.dx?c:0))}
  yield;// Wracks, Fundorte und Natur
  for(let k=0,m=W*W/16000|0;k<m*14;k++){const x=r.i(170,W-20),y=r.i(20,W-20),i=at(x,y);if(g[i]!==G.ROAD||x<KA+20&&y<KA+20)continue;const q=r();if(q<.35&&!o[i]&&!o[i+1]&&g[i+1]===G.ROAD)o[i]=OID.car;else if(q<.5&&!o[i])o[i]=OID.barrel}
  for(let k=0,t=0,m=W*W/17000|0;k<m&&t<m*30;t++){if(!(t&255))yield;const x=r.i(24,W-25),y=r.i(24,W-25);if(x<KA+14&&y<KA+14)continue;let ok=1;for(let b=-4;b<5&&ok;b++)for(let a=-4;a<5;a++){const i=at(x+a,y+b);if(o[i]||g[i]===G.WATER||g[i]===G.ROAD||g[i]===G.CONC||g[i]===G.WOOD||g[i]===G.MUD){ok=0;break}}if(!ok)continue;
    const F=KFUND[r.i(0,KFUND.length-1)];k++;for(let b=-3;b<4;b++)for(let a=-3;a<4;a++)if(hyp(a,b)<3.6&&!o[at(x+a,y+b)])o[at(x+a,y+b)]=255;
    if(!F){for(let b=-2;b<=2;b++)for(let a=-3;a<=2;a++){const i=at(x+a,y+b),e=a===-3||a===2||b===-2||b===2;g[i]=G.WOOD;o[i]=e?OID[(a===-1||a===0)&&b===-2||b===0&&a!==0?'rwin':'rwall']:255}o[at(x,y+2)]=o[at(x-1,y+2)]=255;o[at(x-2,y-1)]=OID.cabinet;o[at(x+1,y-1)]=OID.koff;o[at(x+1,y+1)]=OID.table;if(r()<.5)o[at(x-2,y+1)]=OID.crate}
    else for(const[a,b,id]of F)o[at(x+a,y+b)]=OID[id]}
  const I={};for(const k of['pine','oak','dead','rock','ore','bush','shroom','twig','pebble','palme','eistanne','farn','minzp','mondp','stamm','kamp','schilf','muschp','treibh'])I[k]=OID[k]||0;
  for(let y=3;y<W-3;y++)for(let x=3;x<W-3;x++){if(x===3&&!(y&31))yield;const i=at(x,y),h=g[i];if(o[i]===255){o[i]=0;continue}if(o[i]||x<KA&&y<KA)continue;if(h===G.WATER||h===G.ROAD||h===G.CONC||h===G.WOOD||h===G.MUD)continue;const q=hash(x,y,s0+1),j=(y/K|0)*n+(x/K|0);let k=0;
    if(h===G.FOREST){const di=clamp((wa[j]-.5)*1.1,.02,.13),nadel=kl[j]<.42||be[j]>.3;k=q<.05+di?(kl[j]<.2?I.eistanne:nadel?I.pine:I.oak):q<.19?0:q<.2?I.dead:q<.213?I.rock:q<.228?I.shroom:q<.253?I.twig:q<.268?I.bush:q<.33?I.farn:q<.338?I.minzp:q<.346?I.mondp:q<.355?I.stamm:0}
    else if(h===G.GRASS)k=q<.016?I.oak:q<.021?I.pine:q<.03?I.rock:q<.043?I.bush:q<.058?I.twig:q<.072?I.pebble:q<.08?I.kamp:q<.083?I.stamm:0;
    else if(h===G.DIRT||h===G.ROCK){const m=h===G.ROCK?.03:0;k=q<.045+m?I.rock:q<.073+m?I.ore:q<.12+m?I.pebble:q<.13+m?I.dead:h===G.DIRT&&q<.145?I.pine:0}
    else if(h===G.SNOW)k=q<.045?I.eistanne:q<.062?I.rock:q<.069?I.ore:q<.08?I.dead:q<.096?I.twig:0;
    else if(h===G.SAND){const nah=g[i-1]===G.WATER||g[i+1]===G.WATER||g[i-W]===G.WATER||g[i+W]===G.WATER;k=nah?(q<.09?I.schilf:q<.17?I.muschp:q<.22?I.treibh:0):q<.006?(kl[j]>.6?I.palme:0):q<.014?I.dead:q<.03?I.rock:q<.034?I.ore:q<.055?I.pebble:q<.068?I.twig:0}
    o[i]=k}
  z.poi.push(...orte);return z}

// ---------- Umbau: Eine Welt der Fassung 1 bekommt die neue Landschaft. Feldnummern bleiben gleich. Um alles Gebaute, um die Figur, Fahrzeuge
// und Gräber bleibt das alte Gelände stehen, mit weichem Rand. Ohne feste Verbindung entsteht ein Damm zum Festland ----------
const KSCH=20;
function kUmbau(d){if(!d||d.tp)return d;const H=d.wo?d.far:d,a=H&&H.over;if(!a||a.kf!==KF1||a.w!==KW)return d;
  const W=KW,A1=kBasis(a.saat,W,KF1),Z2=grosseWelt(a.saat,KF2),K=8,n=(W/K|0)+2,ab=new Float32Array(n*n).fill(99),saat=(a.saat^0x2f1d)>>>0,ups=H.ups||[];
  // Abstand jedes Rasterpunkts zum nächsten geschützten Feld
  const da=new Set(),schutz=(x,y)=>{if(!(x>=0&&y>=0&&x<W&&y<W)||x<KA&&y<KA)return;const s=(y>>1)*W+(x>>1);if(da.has(s))return;da.add(s);const c=x/K|0,e=y/K|0;for(let b=Math.max(0,e-4);b<=Math.min(n-1,e+5);b++)for(let q=Math.max(0,c-4);q<=Math.min(n-1,c+5);q++){const t=hyp(q*K-x,b*K-y),j=b*n+q;if(t<ab[j])ab[j]=t}};
  const eigen=(z,b)=>kWort(z.o,b.o,i=>{const o=O[z.o[i]];if(o&&(o.st||FHP[o.id]||o.bd||z.box&&z.box[i]))schutz(i%W,i/W|0)});
  eigen(a,A1);kWort(a.g,A1.g,i=>schutz(i%W,i/W|0));for(const u of ups){kWort(u.g,kBasis(u.saat,W,-1).g,i=>schutz(i%W,i/W|0));for(let i=0;i<u.o.length;i++)if(u.o[i])schutz(i%W,i/W|0)}
  for(const k of['da','ds','lock','ow','oz'])for(const i in a[k]||{})schutz(+i%W,+i/W|0);
  // Alles mit einem Ort im Spielstand: Figur, Fahrzeuge, Hund, Gräber, abgelegte Dinge
  const geh=(q,t)=>{if(!q||typeof q!=='object'||t>5||ArrayBuffer.isView(q))return;if(q.x>=0&&q.y>=0&&Number.isFinite(q.x)&&Number.isFinite(q.y))schutz(q.x/T|0,q.y/T|0);for(const k in q)if(k!=='over'&&k!=='ups'&&k!=='far'&&k!=='seen')geh(q[k],t+1)};geh(H,0);if(H!==d)geh({...d,p:0,over:0},0);else geh(d.p,0);
  for(const g of H.graves||[])if(!g[0]&&g[1]>=0)schutz(g[1]%W,g[1]/W|0);const p=d.p||{};for(const i of[p.bed,...(p.sb||[]).map(e=>e[2]?null:e[0])])if(i>=0&&i!=null)schutz(i%W,i/W|0);
  const bleibt=i=>{const x=i%W,y=i/W|0;if(x<KA&&y<KA)return true;const c=x/K|0,e=y/K|0,j=e*n+c,u=(x%K)/K,v=(y%K)/K,q=(ab[j]*(1-u)+ab[j+1]*u)*(1-v)+(ab[j+n]*(1-u)+ab[j+n+1]*u)*v;return q<90&&q+(hash(x>>1,y>>1,saat)-.5)*5<KSCH};
  for(let b=0;b<n-2;b++)for(let c=0;c<n-2;c++){const j=b*n+c;if((c+1)*K>KA||(b+1)*K>KA)if(Math.min(ab[j],ab[j+1],ab[j+n],ab[j+n+1])>KSCH+4)continue;for(let y=b*K;y<Math.min(W,b*K+K);y++)for(let x=c*K;x<Math.min(W,c*K+K);x++){const i=y*W+x;if(bleibt(i)){Z2.g[i]=a.g[i];Z2.o[i]=a.o[i]}}}
  for(const k in a){if(['w','h','g','o','poi','gone','mobs','kf','saat','sx','sy','chunks','live','tur','sta','std','el','pr','bes','lf','lk'].includes(k))continue;if(KFELD.includes(k)){const q={};for(const i in a[k])if(bleibt(+i))q[i]=a[k][i];Z2[k]=q}else Z2[k]=a[k]}
  Z2.gone=(a.gone||[]).filter(e=>bleibt(e[0]));Z2.mobs=[];
  const mitte=q=>bleibt(q.y*W+q.x),b1=new Set(A1.z.poi.filter(q=>q.x>=KA||q.y>=KA).map(q=>q.x+','+q.y));Z2.poi=[...a.poi.filter(q=>!b1.has(q.x+','+q.y)||mitte(q)),...Z2.poi.filter(q=>(q.x>=KA||q.y>=KA)&&!mitte(q))];
  kDamm(Z2,A1,ab,n,K);H.over=Z2;setTimeout(()=>{const i=KBAS.indexOf(A1);if(i>=0)KBAS.splice(i,1)},60e3);return d}
// Große zusammenhängende Landflächen im Achterraster, danach Dämme von abgeschnittenen Schutzflächen dorthin
function kDamm(z,A1,ab,n,K){const W=z.w,N=n*n,m=n-2,fl=g=>{const t=new Int32Array(N).fill(-1),gr=[];const L=j=>{const x=j%n,y=j/n|0;return x<m&&y<m&&g[(y*K+4)*W+x*K+4]!==G.WATER};for(let j=0;j<N;j++){if(t[j]>=0||!L(j))continue;const q=[j],c=gr.length;t[j]=c;for(let k=0;k<q.length;k++)for(const d of[1,-1,n,-n]){const e=q[k]+d;if(e>=0&&e<N&&t[e]<0&&L(e)){t[e]=c;q.push(e)}}gr.push(q.length)}return{t,gr}};
  const neu=fl(z.g),alt=fl(A1.g),groß=(f,j)=>f.t[j]>=0&&f.gr[f.t[j]]>1500,fertig=new Set();
  for(let j=0;j<N;j++){const c=neu.t[j];if(ab[j]>6||c<0||groß(neu,j)||fertig.has(c)||!groß(alt,j))continue;fertig.add(c);const D=new Int32Array(N).fill(-1),q=[j];D[j]=j;let ziel=-1;for(let k=0;k<q.length&&ziel<0;k++)for(const d of[1,-1,n,-n]){const e=q[k]+d,x=e%n,y=e/n|0;if(x<1||y<1||x>=m-1||y>=m-1||D[e]>=0)continue;D[e]=q[k];if(groß(neu,e)){ziel=e;break}q.push(e)}
    if(ziel<0)continue;const w=[];for(let e=ziel;;e=D[e]){w.push([(e%n)*K+4,(e/n|0)*K+4]);if(D[e]===e)break}for(let k=0;k+1<w.length;k++)for(let t=0;t<K;t++){const X=Math.round(w[k][0]+(w[k+1][0]-w[k][0])*t/K+Math.sin((k*K+t)*.12)*3),Y=Math.round(w[k][1]+(w[k+1][1]-w[k][1])*t/K+Math.cos((k*K+t)*.1)*3);for(let b=-5;b<6;b++)for(let a=-5;a<6;a++){const r=hyp(a,b)+hash(X+a>>1,Y+b>>1,7)*1.6,i=(Y+b)*W+X+a;if(r<5&&X+a>3&&Y+b>3&&X+a<W-4&&Y+b<W-4&&z.g[i]===G.WATER&&!z.o[i])z.g[i]=r>3.4?G.SAND:G.GRASS}}}}
