// Restlicht – Grundlagen: Zufall, Rauschen, Gegenstände, Rezepte, Objekte
'use strict';
const T=16, TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, hyp=Math.hypot;
function RNG(s){s=s>>>0||1;const f=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  f.i=(a,b)=>a+Math.floor(f()*(b-a+1));f.p=a=>a[Math.floor(f()*a.length)];return f}
const hash=(x,y,s=0)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),u=x-xi,v=y-yi,a=u*u*(3-2*u),b=v*v*(3-2*v);
  return lerp(lerp(hash(xi,yi,s),hash(xi+1,yi,s),a),lerp(hash(xi,yi+1,s),hash(xi+1,yi+1,s),a),b)}
const fbm=(x,y,s)=>vnoise(x,y,s)*.55+vnoise(x*2.1,y*2.1,s+7)*.3+vnoise(x*4.3,y*4.3,s+13)*.15;

// ---------- Boden ----------
const G={GRASS:0,FOREST:1,DIRT:2,SAND:3,WATER:4,ROAD:5,WOOD:6,CONC:7,DUNG:8,MUD:9,VOID:10,ROCK:11,SNOW:12};

// ---------- Gegenstände ----------  k: Art, m: Stapel, r: Seltenheit
const I={
  holz:{n:'Holz',m:99,k:'mat',d:'Zum Bauen und Herstellen. Schlage Bäume.'},
  stein:{n:'Stein',m:99,k:'mat',d:'Liegt am Boden und steckt in Felsen.'},
  schrott:{n:'Schrott',m:99,k:'mat',d:'Metall aus Wracks, Fässern und Erzbrocken.'},
  stoff:{n:'Stoff',m:99,k:'mat',d:'Aus Schränken, Büschen und von Infizierten.'},
  leder:{n:'Leder',m:99,k:'mat',d:'Von Hasen.'},
  pulver:{n:'Schwarzpulver',m:99,k:'mat',r:1,d:'Für Kugeln. Oft beim Militär und im Bunker.'},
  beere:{n:'Beeren',m:20,k:'eat',f:9,w:5,d:'Ein kleiner Snack.'},
  pilz:{n:'Pilz',m:20,k:'eat',f:7,w:0,d:'Als Suppe viel besser.'},
  fleisch:{n:'Rohes Fleisch',m:20,k:'eat',f:8,w:0,h:-8,d:'Erst am Lagerfeuer braten!'},
  braten:{n:'Braten',m:20,k:'eat',f:38,w:0,h:8,d:'Macht richtig satt.'},
  suppe:{n:'Pilzsuppe',m:20,k:'eat',f:30,w:22,h:10,d:'Warm und lecker.'},
  dose:{n:'Konserve',m:20,k:'eat',f:30,w:8,d:'Lange haltbar.'},
  wasser:{n:'Volle Flasche',m:10,k:'eat',f:0,w:45,back:'flasche',d:'Löscht den Durst.'},
  flasche:{n:'Leere Flasche',m:10,k:'mat',d:'Am Wasser auffüllen.'},
  verband:{n:'Verband',m:20,k:'eat',f:0,w:0,h:35,d:'Heilt 35 Leben.'},
  medkit:{n:'Notfallkoffer',m:5,k:'eat',r:1,f:0,w:0,h:100,d:'Heilt komplett.'},
  axt:{n:'Steinaxt',k:'tool',tool:'axe',pw:2,dmg:9,cd:.5,rg:21,d:'Fällt Bäume doppelt so schnell.'},
  hacke:{n:'Steinhacke',k:'tool',tool:'pick',pw:2,dmg:9,cd:.52,rg:21,d:'Für Felsen und Wracks.'},
  eaxt:{n:'Metallaxt',r:1,k:'tool',tool:'axe',pw:4,dmg:16,cd:.46,rg:22,d:'Fällt Bäume in wenigen Schlägen.'},
  ehacke:{n:'Metallhacke',r:1,k:'tool',tool:'pick',pw:4,dmg:15,cd:.48,rg:22,d:'Bricht Felsen in wenigen Schlägen.'},
  keule:{n:'Nagelkeule',k:'wep',dmg:12,cd:.5,rg:22,kb:130,d:'Schleudert Gegner zurück.'},
  speer:{n:'Speer',k:'wep',dmg:15,cd:.58,rg:32,stab:1,kb:90,d:'Trifft auf Abstand.'},
  machete:{n:'Machete',r:1,k:'wep',dmg:21,cd:.36,rg:24,kb:70,d:'Schnell und scharf.'},
  glut:{n:'Glutklinge',r:3,k:'wep',dmg:34,cd:.36,rg:27,kb:90,burn:1,light:1,d:'Leuchtet und setzt Gegner in Brand.'},
  blutaxt:{n:'Blutaxt',r:3,k:'wep',dmg:42,cd:.5,rg:27,kb:170,leech:3,d:'Vom Koloss. Jeder Treffer heilt dich ein wenig.'},
  gewehr:{n:'Jagdgewehr',r:2,k:'gun',dmg:78,cd:1.05,rg:230,am:'kugel',sp:620,pierce:1,d:'Sehr weit, sehr stark. Durchschlägt mehrere Gegner.'},
  mp:{n:'Ratterbüchse',r:2,k:'gun',dmg:16,cd:.13,rg:125,am:'kugel',sp:440,spr:.16,d:'Schießt rasend schnell. Frisst Kugeln.'},
  bogen:{n:'Bogen',k:'gun',dmg:19,cd:.62,rg:150,am:'pfeil',sp:260,d:'Leise. Braucht Pfeile.'},
  pistole:{n:'Rohrpistole',r:1,k:'gun',dmg:30,cd:.48,rg:165,am:'kugel',sp:420,d:'Selbst gebaut. Braucht Kugeln.'},
  donner:{n:'Donnerbüchse',r:3,k:'gun',dmg:17,cd:.85,rg:105,am:'kugel',sp:380,pel:6,d:'Sechs Geschosse auf einmal.'},
  pfeil:{n:'Pfeile',m:99,k:'mat',d:'Für den Bogen.'},
  kugel:{n:'Kugeln',m:99,k:'mat',r:1,d:'Für Schusswaffen.'},
  weste:{n:'Stoffweste',k:'arm',df:.15,look:1,d:'15 % weniger Schaden.'},
  panzer:{n:'Schrottpanzer',r:1,k:'arm',df:.32,look:2,d:'32 % weniger Schaden.'},
  wolfm:{n:'Wolfsmantel',r:2,k:'arm',df:.26,look:4,fast:1.1,d:'26 % weniger Schaden, und du läufst schneller.'},
  waechter:{n:'Wärterpanzer',r:3,k:'arm',df:.46,look:3,d:'46 % weniger Schaden. Leuchtende Augen.'},
  ruck:{n:'Großer Rucksack',r:1,k:'bag',d:'Benutzen: 10 Plätze mehr.'},
  karte:{n:'Zugangskarte',r:2,m:5,k:'mat',d:'Öffnet die Panzertür im Bunker.'},
  kern:{n:'Funkkern',r:3,m:5,k:'mat',d:'Damit lässt sich der Funkmast reparieren.'},
};
const RAR=['#cfd3c6','#7fc4e8','#d79bf0','#ffb545'];

// ---------- Herstellen ----------  s: 0 Hand, 1 Werkbank, 2 Feuer
const REC=[
  {o:'axt',c:{holz:5,stein:3},s:0},{o:'hacke',c:{holz:5,stein:4},s:0},{o:'keule',c:{holz:9},s:0},{o:'speer',c:{holz:7,stein:4},s:0},{o:'verband',c:{stoff:3},s:0},
  {o:'braten',c:{fleisch:1},s:2},{o:'suppe',c:{pilz:3},s:2},
  {o:'bogen',c:{holz:12,stoff:4},s:1},{o:'pfeil',q:8,c:{holz:4,stein:2},s:1},{o:'eaxt',c:{schrott:8,holz:6},s:1},{o:'ehacke',c:{schrott:8,holz:6},s:1},
  {o:'machete',c:{schrott:12,holz:4,leder:1},s:1},{o:'weste',c:{stoff:12},s:1},{o:'panzer',c:{schrott:20,stoff:8,leder:4},s:1},
  {o:'pistole',c:{schrott:18,holz:6},s:1},{o:'kugel',q:6,c:{schrott:3,pulver:2},s:1},{o:'ruck',c:{stoff:14,leder:5},s:1},{o:'wolfm',c:{leder:16,stoff:10},s:1},{o:'medkit',c:{verband:3,stoff:4,pilz:2},s:1},
];

// ---------- Objekte auf der Karte ----------
// so: fest, hp, tl: Werkzeug, dr: Beute, inn: Rand (px), bd: baubar, lt: Licht
const O=[null], OID={};
function ob(id,o){o.id=id;OID[id]=O.length;O.push(o)}
ob('pine',{n:'Kiefer',so:1,hp:12,tl:'axe',inn:4,dr:[['holz',9,12]],re:1.6,big:1});
ob('oak',{n:'Eiche',so:1,hp:14,tl:'axe',inn:4,dr:[['holz',10,14]],re:1.6,big:1});
ob('dead',{n:'Toter Baum',so:1,hp:8,tl:'axe',inn:4,dr:[['holz',6,8]],re:1.6,big:1});
ob('rock',{n:'Felsen',so:1,hp:14,tl:'pick',inn:1,dr:[['stein',8,12]],re:1.6});
ob('ore',{n:'Erzbrocken',so:1,hp:16,tl:'pick',inn:1,dr:[['stein',3,5],['schrott',5,8]],re:2});
ob('bush',{n:'Beerenbusch',hp:1,pk:1,dr:[['beere',2,4],['stoff',0,1]],re:1});
ob('shroom',{n:'Pilze',hp:1,pk:1,dr:[['pilz',1,3]],re:1});
ob('twig',{n:'Äste',hp:1,pk:1,dr:[['holz',2,3]],re:.8});
ob('pebble',{n:'Steine',hp:1,pk:1,dr:[['stein',2,3]],re:.8});
ob('car',{n:'Autowrack',so:1,hp:22,tl:'pick',inn:0,dr:[['schrott',9,14],['stoff',1,3]],re:3});
ob('barrel',{n:'Fass',so:1,hp:8,tl:'pick',inn:3,dr:[['schrott',3,5],['pulver',0,1]],re:2});
ob('rwall',{n:'Ruinenwand',so:1,wall:1,opq:1});
ob('rwin',{n:'Fenster',so:1,wall:1});
ob('cabinet',{n:'Schrank',so:1,inn:1,box:'home'});
ob('crate',{n:'Vorratskiste',so:1,inn:1,box:'crate'});
ob('mil',{n:'Militärkiste',so:1,inn:1,box:'mil'});
ob('table',{n:'Tisch',so:1,hp:6,tl:'axe',inn:2,dr:[['holz',3,5]],re:3});
ob('bunker',{n:'Bunker',so:1,use:'bunker'});
ob('mast',{n:'Funkmast',so:1,use:'mast',big:1});
ob('sign',{n:'Schild',so:1,inn:5,hp:5,tl:'axe',dr:[['holz',2,3]]});
ob('fence',{n:'Zaun',so:1,hp:6,tl:'axe',inn:3,dr:[['holz',2,4]],re:4});
ob('sandbag',{n:'Sandsäcke',so:1,inn:2,hp:12,tl:'pick',dr:[['stoff',1,3]],re:4});
// gebaut
ob('wall1',{n:'Holzwand',so:1,wall:1,hp:450,bd:{holz:6},st:1,d:'Hält Infizierte auf.'});
ob('door',{n:'Holztür',so:1,wall:1,hp:500,bd:{holz:8},st:1,use:'door',d:'Nur du kannst sie öffnen.'});
ob('dooro',{n:'Holztür',hp:500,st:1,use:'door',flat:0});
ob('wall2',{n:'Steinwand',so:1,wall:1,hp:1300,bd:{stein:8,holz:2},st:1,d:'Dreimal so stabil wie Holz. Macht auch Türen daneben viel stabiler.'});
ob('spike',{n:'Stachelfalle',hp:90,bd:{holz:8},st:1,flat:1,d:'Verletzt Infizierte, die darüberlaufen.'});
ob('fire',{n:'Lagerfeuer',so:1,inn:3,hp:50,bd:{holz:8,stein:4},st:1,use:'fire',lt:[92,'#ff9a42'],d:'Kochen. Im Licht sind Infizierte schwach und reißen kaum Wände ein.'});
ob('torch',{n:'Fackel',so:1,inn:6,hp:25,bd:{holz:2,stoff:1},st:1,lt:[62,'#ffb055'],d:'Licht schwächt Infizierte.'});
ob('bench',{n:'Werkbank',so:1,inn:1,hp:80,bd:{holz:20,stein:8},st:1,use:'bench',d:'Für bessere Waffen und Werkzeuge.'});
ob('chest',{n:'Kiste',so:1,inn:1,hp:120,bd:{holz:14},st:1,box:'own',d:'Was hier liegt, verlierst du nie.'});
ob('bed',{n:'Schlafsack',hp:60,bd:{stoff:8},st:1,use:'bed',flat:1,d:'Hier wachst du auf, wenn du stirbst.'});
// Bunker
ob('dwall',{n:'Betonwand',so:1,wall:1,opq:1});
ob('ddoor',{n:'Panzertür',so:1,wall:1,opq:1,use:'bdoor'});
ob('ladder',{n:'Leiter',so:1,use:'ladder',inn:2,lt:[70,'#a8d8ff']});
ob('lampg',{n:'Lampe',so:1,inn:5,lt:[70,'#6dffa0'],flick:1});
ob('lampr',{n:'Warnlampe',so:1,inn:5,lt:[64,'#ff5a4a'],pulse:1});
ob('locker',{n:'Spind',so:1,inn:1,box:'mil'});
ob('dcrate',{n:'Bunkerkiste',so:1,inn:1,box:'bunker'});
ob('kcrate',{n:'Wachraum-Kiste',so:1,inn:1,box:'key'});
ob('bchest',{n:'Tresor',so:1,inn:1,box:'boss',lt:[50,'#ffcf5a']});
ob('server',{n:'Schaltschrank',so:1,inn:1,hp:18,tl:'pick',dr:[['schrott',7,11]],lt:[34,'#58c8ff']});
const BUILDS=['fire','bench','chest','wall1','door','torch','spike','bed','wall2','wall3','turret','stair','bed2','floor'];
const FLOOR={id:'floor',n:'Holzboden',bd:{holz:2},d:'Oben: Boden für die nächste Etage. Braucht Wände oder Treppe in der Nähe darunter.'};

const LOOT={
  home:[2,3,[['stoff',2,5,5],['dose',1,2,4],['wasser',1,1,4],['verband',1,1,3],['schrott',2,4,3],['holz',3,6,2],['flasche',1,1,1]]],
  crate:[2,3,[['schrott',3,7,5],['stein',4,8,2],['holz',5,9,2],['dose',1,2,3],['pulver',1,3,2],['stoff',2,4,3],['pfeil',4,8,2]]],
  mil:[2,4,[['schrott',4,9,5],['pulver',2,5,5],['kugel',4,9,4],['verband',1,2,4],['medkit',1,1,1.2],['machete',1,1,.5],['pistole',1,1,.35],['gewehr',1,1,.12],['dose',1,2,2]]],
  air:[4,5,[['schrott',12,20,5],['kugel',14,26,5],['pulver',5,9,3],['medkit',1,2,4],['stoff',6,10,3],['dose',2,4,3],['gewehr',1,1,1.5],['mp',1,1,1.5],['panzer',1,1,1]]],
  bunker:[3,4,[['schrott',6,12,5],['pulver',3,6,4],['kugel',5,12,4],['medkit',1,1,2],['stoff',4,7,3],['dose',1,3,3],['pistole',1,1,.6],['panzer',1,1,.35]]],
};
function rollLoot(kind,rnd,lvl=1){
  const out=[],add=(i,q)=>out.push({i,q});
  if(kind==='own')return out;
  if(kind==='key'){add('karte',1);kind='mil'}
  if(kind==='boss'){add('kern',1);add('schrott',rnd.i(12,20)+lvl*3);add('medkit',1);add('kugel',rnd.i(10,18));
    const x=rnd();add(x<.34?'glut':x<.6?'donner':x<.84?'waechter':'panzer',1);return out}
  const [a,b,t]=LOOT[kind],n=rnd.i(a,b),sum=t.reduce((s,e)=>s+e[3],0),seen={};
  for(let k=0;k<n;k++){let r=rnd()*sum,e=t[0];for(const c of t){r-=c[3];if(r<=0){e=c;break}}if(seen[e[0]])continue;seen[e[0]]=1;add(e[0],rnd.i(e[1],e[2]))}
  return out}

// ---------- Gegner ----------
const MOB={
  schlurf:{n:'Schlurfer',hp:32,dmg:9,sp:25,r:5,atk:1.1,see:92,dr:[['stoff',.28,1,2],['dose',.05,1,1]]},
  renner:{n:'Renner',hp:24,dmg:8,sp:60,r:5,atk:.8,see:125,dr:[['stoff',.25,1,2],['schrott',.25,1,3]]},
  speier:{n:'Speier',hp:38,dmg:10,sp:28,r:6,atk:2.1,see:125,rng:88,dr:[['pulver',.5,1,2],['verband',.15,1,1]]},
  wolf:{n:'Wolf',hp:26,dmg:9,sp:74,r:5,atk:1.2,see:135,beast:1,fo:4,dr:[['leder',1,1,2],['fleisch',.8,1,2]]},
  brecher:{n:'Brecher',hp:190,dmg:20,sp:21,r:8,atk:1.9,see:130,hv:1,fo:4,wall:7,dr:[['schrott',1,5,9],['pulver',.7,2,4],['medkit',.25,1,1]]},
  koloss:{n:'Der Koloss',hp:1100,dmg:26,sp:30,r:11,atk:1.8,see:900,hv:1,big:1,fo:7,dr:[]},
  hirsch:{n:'Hirsch',hp:20,dmg:0,sp:72,r:5,see:78,prey:1,fo:4,dr:[['fleisch',1,3,4],['leder',1,2,3]]},
  hase:{n:'Hase',hp:6,dmg:0,sp:66,r:3,see:46,prey:1,fo:3,dr:[['fleisch',1,1,2],['leder',1,1,2]]},
  boss:{n:'Der Wärter',hp:950,dmg:24,sp:34,r:12,atk:1.6,see:400,hv:1,big:1,fo:5,dr:[]},
};
ob('bag',{n:'Dein Rucksack',box:'grave',flat:0,lt:[30,'#ffd98a']});
ob('wall3',{n:'Stahlwand',so:1,wall:1,hp:3200,bd:{schrott:10,stein:4},st:1,d:'Hält selbst Brecher lange auf.'});
ob('turret',{n:'Geschützturm',so:1,inn:3,hp:220,bd:{schrott:24,holz:10,pulver:4},st:1,box:'own',tur:1,d:'Lege Kugeln hinein. Schießt von selbst, auch über deine Wände.'});
ob('drop',{n:'Abwurf',so:1,inn:1,box:'air',lt:[60,'#ff6a4a'],pulse:1});
ob('stair',{n:'Treppe',so:1,inn:1,hp:700,bd:{holz:16},st:1,use:'up',d:'Führt eine Etage höher. Oben baust du mit Holzboden und Wänden weiter, bis zu drei Stockwerke.'});
ob('stairo',{n:'Treppe nach unten',so:1,inn:2,hp:700,st:1,use:'down'});
ob('bed2',{n:'Bett',so:1,inn:2,hp:140,bd:{holz:16,stoff:12,leder:2},st:1,use:'bed',d:'Überspringt die ganze Nacht, wenn dein Haus rundum zu ist. Nicht beim Blutmond.'});
