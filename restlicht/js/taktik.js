// Restlicht: Taktik. Menschliche Gegner mit Schusswaffe suchen Deckung, laden dort nach, verbinden sich und kommen seitlich wieder heraus.
// Sie rufen, was sie tun. Wer aufpasst, rückt genau dann vor.
// e.tkM Schuss im Magazin, e.tkL Ladezeit, e.tkO Deckung {x,y}, e.tkD hockt, e.tkV Verbände, e.tkH Leben bei der letzten Entscheidung
const TAKT={
  MAG:{pistole:8,mp:7,karab:6,gewehr:8,donner:4,werfer:4,bogen:3},
  schutz(x,y){const o=objAt(x,y);return !!(o&&o.so&&(KFH[o.id]>=1.05||o.wall||!o.inn)&&!o.win&&o.id!=='rwin')},
  // Nächster Platz, an dem ein festes Ding zwischen ihm und dem Spieler steht
  deckung(e){const ex=tx(e.x),ey=tx(e.y);let b=null,bw=1e9;for(let y=ey-8;y<=ey+8;y++)for(let x=ex-8;x<=ex+8;x++){if(!this.schutz(x,y)||e.tkX&&e.tkX.includes(y*Z.w+x))continue;const cx=x*T+8,cy=y*T+8,a=cx-P.x,c=cy-P.y,l=hyp(a,c);if(l<48||l>260)continue;const X=cx+a/l*13,Y=cy+c/l*13;if(!inZ(tx(X),tx(Y))||boxHit(X,Y,4)||nass(idx(tx(X),tx(Y))))continue;const w=hyp(X-e.x,Y-e.y);
    // nicht am Spieler vorbei laufen
    const q=((X-e.x)*(P.x-e.x)+(Y-e.y)*(P.y-e.y))/((w||1)*(hyp(P.x-e.x,P.y-e.y)||1)),g=w+(q>.6?90:0)+Math.abs(l-120)*.2;if(g<bw){bw=g;b={x:X,y:Y,ix:x,iy:y}}}return b},
  // true: Er ist mit Deckung beschäftigt
  tun(e,m,dt,dx,dy,d,see){const mag=this.MAG[e.hw]||6;if(e.tkM==null){e.tkM=mag;e.tkV=2;e.tkH=e.hp}
    const verletzt=e.hp<e.max*.45&&e.tkV>0;
    if(!e.tkW){if(e.tkM<=0){e.tkW='laden';e.tkL=2.4+Math.random()*.8;MS.sag(e,['Ich lade nach!','Magazin leer!','Gebt mir Deckung!'][Math.random()*3|0]);SND.bei(e,'lade1')}
      else if(verletzt){e.tkW='verband';e.tkL=3.4;e.tkV--;MS.sag(e,['Ich bin getroffen!','Ich brauch einen Verband!'][Math.random()*2|0])}
      else if(e.tkH-e.hp>25&&see){e.tkW='ducken';e.tkL=1.1+Math.random()*.9}
      else return false;e.tkH=e.hp;e.zielT=0;e.tkO=this.deckung(e);e.tkZ=S.play+5}
    // Der Spieler hat ihn umgangen: neue Deckung
    if(e.tkO&&see&&hyp(e.x-e.tkO.x,e.y-e.tkO.y)<8&&!(e.tkN>S.play)){e.tkN=S.play+1.2;const a=this.frei(e);if(a){e.tkO=this.deckung(e);e.tkZ=S.play+3}}
    // Nicht angekommen (Weg versperrt): einmal eine andere Deckung, sonst in Bewegung bleiben statt im Freien zu hocken
    if(e.tkO&&S.play>=e.tkZ&&hyp(e.x-e.tkO.x,e.y-e.tkO.y)>6){(e.tkX=e.tkX||[]).push(e.tkO.iy*Z.w+e.tkO.ix);if(e.tkX.length>6)e.tkX.shift();e.tkO=e.tkX.length%2?this.deckung(e):null;e.tkZ=S.play+4}
    const o=e.tkO,w=o?hyp(e.x-o.x,e.y-o.y):0;e.tkD=0;
    /* Erst wenn er wirklich verdeckt ist, bleibt er stehen: sonst geht er weiter bis genau hinter die Deckung */if(o&&w>(w<=6&&this.frei(e)?2.5:6)&&S.play<e.tkZ){MS.geh(e,o.x,o.y,dt,66);if(e.tkW==='laden')e.tkL-=dt*.5}
    else{if(!o&&d<170)MS.geh(e,e.x-dx-dy*.5,e.y-dy+dx*.5,dt,44);else e.tkD=1;MS.dreh(e,dx,dy,dt);e.tkL-=dt}
    if(e.tkL<=0){if(e.tkW==='laden'){e.tkM=mag;SND.bei(e,'lade1')}else if(e.tkW==='verband'){e.hp=Math.min(e.max,e.hp+35);num(e.x,e.y-24,'+35','#8fe06a')}e.tkW=0;e.tkD=0;e.tkH=e.hp;e.cd=Math.max(e.cd,.35)}
    return true},
  // Wer sich lange verschanzt, bekommt eine Granate: Zuruf, Flug, dann 1,2 s zum Weglaufen. Gebäude bleiben heil, unter einem Dach ist man sicher
  granate(e,m,d,see){if(see||e.tkS==null){e.tkS=S.play;return}const w=S.play-e.tkS;if(w<5||w>14||m.st<2||d<70||d>190||S.fz||dach()||S.play<(this.gZ||0))return;const f=E.some(q=>q!==e&&q.hp>0&&hyp(q.x-P.x,q.y-P.y)<44);if(f)return;
    this.gZ=S.play+28;e.tkS=S.play;const x=P.x+(Math.random()-.5)*22,y=P.y+(Math.random()-.5)*22,T1=.9;MS.sag(e,'Granate!');MS.schlag(e);SND.bei(e,'swing');WU.push({k:'mgran',x0:e.x,y0:e.y-8,x1:x,y1:y,t:0,T:T1,z:S.fz});
    TEL.push({k:'circ',x,y,r:38,l:T1+1.2,max:T1+1.2,f(){knallWolke(x,y,38);SND.fx('thunder');shake=Math.max(shake,9);LTS.push({x,y,r:150,l:.25,c:'#ffb060'});for(let k=0;k<24;k++)part(x+Math.random()*24-12,y+Math.random()*16-8,['#ffe08a','#ff7a2e','#6b665c'][k%3],110,.8);for(const q of[...E])if(q.hp>0&&!q.z&&q.ms==null&&hyp(q.x-x,q.y-y)<38)hurtMob(q,45,(q.x-x)*3,(q.y-y)*3);const l=hyp(P.x-x,P.y-y);if(!dead&&!S.in&&!S.fz&&l<38&&!dach())hurt(Math.round(38*(1-.5*l/38)),x,y,m.n)}})},
  // Kommt eine Kugel vom Spieler durch?
  frei(e){const n=Math.ceil(hyp(P.x-e.x,P.y-e.y)/3);for(let i=1;i<n;i++){const x=e.x+(P.x-e.x)*i/n,y=e.y+(P.y-e.y)*i/n,o=objAt(tx(x),tx(y));if(!o||!this.schutz(tx(x),tx(y)))continue;const r=8-Math.min(o.inn||0,5);if(Math.abs((x&15)-7.5)<=r&&Math.abs((y&15)-7.5)<=r)return false}return true}};
{const k0=MS.kampf;MS.kampf=function(e,m,dt,dx,dy,d){const gun=I[e.hw].k==='gun';
  if(gun&&!dead&&S.play<=e.bo&&d<=620&&S.fz===e.z){const see=d<270&&los(e.x,e.y-4,P.x,P.y-4);TAKT.granate(e,m,d,see&&TAKT.frei(e));if(see)e.bo=Math.max(e.bo,S.play+12);if(d<320&&TAKT.tun(e,m,dt,dx,dy,d,see))return;e.verb=1;
    // Hinter dem Stamm hervor: erst zur Seite, dann schießen
    if(see&&d<150&&!(e.zielT>0)&&!TAKT.frei(e)){const s=e.ms%2?1:-1;MS.geh(e,e.x-dy/d*s*40,e.y+dx/d*s*40,dt,50);MS.dreh(e,dx,dy,dt*2);return}}
  const n=SH.length;k0.call(this,e,m,dt,dx,dy,d);if(gun&&SH.length>n&&e.tkM!=null)e.tkM--}}
{const r0=MS.ruhig;MS.ruhig=function(e){r0.call(this,e);e.tkW=0;e.tkD=0;e.tkM=null;e.tkS=null}}
// Hinter der Deckung hockt er
{const m0=EGO.mensch;EGO.mensch=function(k,x,y,z,ga,o){const e=o&&o.e;if(e&&e.tkD&&!o.tot){o.duck=1.15;o.neig=.35;o.ziel=0;o.geh=0;o.la=-.9+Math.sin(REN.t*9)*.18;o.ra=-.8}return m0.call(this,k,x,y,z,ga,o)}}
