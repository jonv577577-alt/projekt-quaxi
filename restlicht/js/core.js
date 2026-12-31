// Restlicht – Grundlagen: Zufall, Rauschen, Gegenstände, Rezepte, Objekte
'use strict';
const T=16, TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, hyp=(a,b,c=0)=>Math.sqrt(a*a+b*b+c*c); // Wurzel statt Math.hypot: überall aufs Bit gleich (große Karte) und schneller
function RNG(s){s=s>>>0||1;const f=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  f.i=(a,b)=>a+Math.floor(f()*(b-a+1));f.p=a=>a[Math.floor(f()*a.length)];return f}
const hash=(x,y,s=0)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),u=x-xi,v=y-yi,a=u*u*(3-2*u),b=v*v*(3-2*v);
  return lerp(lerp(hash(xi,yi,s),hash(xi+1,yi,s),a),lerp(hash(xi,yi+1,s),hash(xi+1,yi+1,s),a),b)}
const fbm=(x,y,s)=>vnoise(x,y,s)*.55+vnoise(x*2.1,y*2.1,s+7)*.3+vnoise(x*4.3,y*4.3,s+13)*.15;

// ---------- Boden ----------
const G={GRASS:0,FOREST:1,DIRT:2,SAND:3,WATER:4,ROAD:5,WOOD:6,CONC:7,DUNG:8,MUD:9,VOID:10,ROCK:11,SNOW:12,LAVA:13,HOEHLE:14,GRUFT:15,MOOS:16,GLUT:17};

// ---------- Gegenstände ----------  k: Art, m: Stapel, r: Seltenheit
const I={
  holz:{n:'Holz',m:99,k:'mat',d:'Zum Bauen und Herstellen. Schlage Bäume.'},
  stein:{n:'Stein',m:99,k:'mat',d:'Liegt am Boden und steckt in Felsen.'},
  erz:{n:'Metallerz',m:99,k:'mat',d:'Aus rötlich gesprenkelten Erzbrocken. Im Ofen wird daraus Metall.'},
  metall:{n:'Metall',m:99,k:'mat',r:1,d:'Geschmolzen im Ofen. Für die besten Sachen.'},
  hqm:{n:'HQ-Metall',r:2,m:99,k:'mat',d:'Hochwertiges Metall. Aus HQ-Erz geschmolzen oder in Militärkisten. Für die stärkste Ausbaustufe und Werkbank Stufe 3.'},
  spreng:{n:'Sprengsatz',m:5,k:'mat',r:2,d:'Öffnet den Stahltresor im Kraftwerk. Danach schnell weg!'},
  jod:{n:'Jodtabletten',m:10,k:'eat',r:1,f:0,w:0,jod:1,d:'Senken die Strahlung in deinem Körper stark.'},
  karab:{n:'Karabiner',r:2,k:'gun',dmg:30,cd:.2,rg:260,am:'kugel',sp:560,spr:.06,d:'Schnell, genau und stark. Das beste Gewehr zum Selberbauen.'},
  schutz:{n:'Schutzanzug',r:1,k:'arm',df:.12,look:8,rad:.88,d:'Hält fast alle Strahlung ab. 12 % weniger Schaden.'},
  platten:{n:'Plattenrüstung',r:2,k:'arm',df:.44,look:9,fast:.94,d:'44 % weniger Schaden, aber etwas langsamer.'},
  teile:{n:'Elektroteile',m:99,k:'mat',r:1,d:'Aus Schaltschränken, Laboren und Militärkisten. Für alles mit Strom.'},
  schrott:{n:'Schrott',m:99,k:'mat',d:'Metall aus Wracks, Fässern und Erzbrocken.'},
  stoff:{n:'Stoff',m:99,k:'mat',d:'Aus Schränken, Büschen und von Infizierten.'},
  leder:{n:'Leder',m:99,k:'mat',d:'Von Hasen.'},
  pulver:{n:'Schwarzpulver',m:99,k:'mat',r:1,d:'Aus Schwefel und Kohle gemischt, für Kugeln und Sprengstoff. Liegt auch beim Militär.'},
  beere:{n:'Beeren',m:20,k:'eat',f:9,w:5,d:'Ein kleiner Snack.'},
  pilz:{n:'Pilz',m:20,k:'eat',f:7,w:0,d:'Als Suppe viel besser.'},
  fleisch:{roh:.3,n:'Rohes Fleisch',m:20,k:'eat',f:8,w:0,h:-8,d:'Erst am Lagerfeuer braten!'},
  braten:{n:'Braten',m:20,k:'eat',f:38,w:0,h:8,d:'Macht richtig satt.'},
  suppe:{n:'Pilzsuppe',m:20,k:'eat',f:30,w:22,h:10,d:'Warm und lecker.'},
  dose:{n:'Konserve',m:20,k:'eat',f:30,w:8,d:'Lange haltbar.'},
  rohw:{n:'Ungekochtes Wasser',m:10,k:'eat',f:0,w:38,roh:.35,back:'flasche',d:'Aus See oder Fluss. Kann krank machen, koch es erst ab.'},
  tee:{n:'Kräutertee',m:10,k:'eat',f:0,w:40,h:12,kur:1,back:'flasche',d:'Heilt Krankheit.'},
  mais:{n:'Mais',m:20,k:'eat',f:10,w:2,d:'Aus deinem Beet. Gebraten macht er richtig satt.'},
  gmais:{n:'Gebratener Mais',m:20,k:'eat',f:30,w:2,h:6,d:'Süß und knusprig.'},
  wasser:{n:'Trinkwasser',m:10,k:'eat',f:0,w:45,back:'flasche',d:'Löscht den Durst.'},
  honig:{n:'Honig',m:10,k:'eat',f:18,w:4,h:12,d:'Macht satt und heilt etwas. Wird nie schlecht.'},
  skarte:{n:'Schatzkarte',r:2,m:3,k:'les',d:'Lesen, die Stelle auf der Karte suchen und mit einer Hacke graben. Der Lärm lockt sie an.'},
  benzin:{n:'Benzinkanister',r:1,m:5,k:'mat',d:'Füllt den halben Tank des Geländewagens. Gibt es an der Zapfsäule, in Kisten oder aus Kohle.'},
  flasche:{n:'Leere Flasche',m:10,k:'mat',d:'Am Wasser auffüllen.'},
  verband:{n:'Verband',m:20,k:'eat',f:0,w:0,h:35,d:'Heilt 35 Leben.'},
  adren:{n:'Adrenalin',m:3,k:'eat',r:2,f:0,w:0,d:'25 Sekunden lang schneller, stärker und nie außer Atem. Danach bist du erschöpft.'},
  serum:{n:'Serum',m:3,k:'eat',r:3,f:0,w:0,d:'Drei Minuten lang heilst du von selbst, blutest nicht und wirst nicht krank.'},
  medkit:{kur:1,n:'Notfallkoffer',m:5,k:'eat',r:1,f:0,w:0,h:100,d:'Heilt komplett.'},
  brocken:{n:'Felsbrocken',k:'tool',tool:'beide',pw:1,dmg:8,cd:.46,rg:19,d:'Schlägt Holz und Stein, nur langsam. Stell dir bald eine Axt und eine Hacke her.'},
  axt:{n:'Steinaxt',k:'tool',tool:'axe',pw:2,dmg:9,cd:.5,rg:21,d:'Fällt Bäume doppelt so schnell.'},
  hacke:{n:'Steinhacke',k:'tool',tool:'pick',pw:2,dmg:9,cd:.52,rg:21,d:'Für Felsen und Wracks.'},
  eaxt:{n:'Metallaxt',r:1,k:'tool',tool:'axe',pw:4,dmg:16,cd:.46,rg:22,d:'Fällt Bäume in wenigen Schlägen.'},
  ehacke:{n:'Metallhacke',r:1,k:'tool',tool:'pick',pw:4,dmg:15,cd:.48,rg:22,d:'Bricht Felsen in wenigen Schlägen.'},
  fackel:{n:'Handfackel',m:5,k:'wep',dmg:9,pw:.5,cd:.55,rg:20,kb:70,d:'In der Hand macht sie die Nacht hell. Eine Fackel brennt fünf Minuten.'},
  keule:{n:'Nagelkeule',k:'wep',dmg:12,cd:.5,rg:22,kb:130,d:'Schleudert Gegner zurück.'},
  speer:{n:'Speer',k:'wep',dmg:15,cd:.58,rg:32,stab:1,kb:90,d:'Trifft auf Abstand.'},
  machete:{n:'Machete',r:1,k:'wep',dmg:21,cd:.36,rg:24,kb:70,d:'Schnell und scharf.'},
  glut:{n:'Glutklinge',r:3,k:'wep',dmg:44,cd:.36,rg:27,kb:90,burn:1,light:1,d:'Leuchtet und setzt Gegner in Brand.'},
  blutaxt:{n:'Blutaxt',r:3,k:'wep',dmg:59,cd:.5,rg:27,kb:170,leech:3,d:'Vom Koloss. Jeder Treffer heilt dich ein wenig.'},
  gewehr:{n:'Jagdgewehr',r:2,k:'gun',dmg:78,cd:1.05,rg:340,am:'kugel',sp:620,pierce:1,d:'Sehr weit, sehr stark. Durchschlägt mehrere Gegner.'},
  mp:{n:'Blechmaschinenpistole',r:2,k:'gun',dmg:16,cd:.13,rg:175,am:'kugel',sp:440,spr:.16,d:'Schießt rasend schnell. Frisst Kugeln.'},
  bogen:{n:'Bogen',k:'gun',dmg:19,cd:.62,rg:190,am:'pfeil',sp:260,d:'Halten spannt, Loslassen schießt. Leise, braucht Pfeile.'},
  pistole:{n:'Rohrpistole',r:1,k:'gun',dmg:30,cd:.48,rg:205,am:'kugel',sp:420,d:'Selbst gebaut. Braucht Kugeln.'},
  werfer:{n:'Granatwerfer',r:3,k:'gun',gr:1,dmg:120,cd:1.15,rg:190,am:'granate',sp:500,d:'Verschießt Granaten weit und genau. Halte Abstand zum Einschlag!'},
  donner:{n:'Donnerbüchse',r:3,k:'gun',dmg:23,cd:.85,rg:105,am:'kugel',sp:380,pel:6,d:'Sechs Geschosse auf einmal.'},
  pfeil:{n:'Pfeile',m:99,k:'mat',d:'Für den Bogen.'},
  kugel:{n:'Kugeln',m:99,k:'mat',r:1,d:'Für Schusswaffen.'},
  weste:{n:'Stoffweste',k:'arm',df:.15,look:1,d:'15 % weniger Schaden.'},
  panzer:{n:'Schrottpanzer',r:1,k:'arm',df:.32,look:2,d:'32 % weniger Schaden.'},
  wmantel:{n:'Weißer Mantel',r:3,k:'arm',df:.36,look:11,fast:1.1,warm:1,nass:.5,d:'36 % weniger Schaden, warm, und du läufst schneller. Aus dem Fell des weißen Hirschs.'},
  tarn:{n:'Tarnanzug',r:2,k:'arm',df:.2,look:12,d:'20 % weniger Schaden. Auf Gras und im Wald sehen dich Gegner erst, wenn du ganz nah bist.'},
  wolfm:{n:'Wolfsmantel',r:2,k:'arm',df:.26,look:4,fast:1.1,d:'26 % weniger Schaden, und du läufst schneller.'},
  waechter:{n:'Wärterpanzer',r:3,k:'arm',df:.48,look:3,d:'48 % weniger Schaden. Leuchtende Augen.'},
  ruck:{n:'Großer Rucksack',r:1,k:'bag',d:'Benutzen: 10 Plätze mehr.'},
  kokos:{n:'Kokosnuss',m:20,k:'eat',f:12,w:22,d:'Essen und Trinken in einem.'},
  fisch:{roh:.3,n:'Roher Fisch',m:20,k:'eat',f:7,w:0,h:-4,d:'Erst am Lagerfeuer braten!'},
  bfisch:{n:'Gebratener Fisch',m:20,k:'eat',f:32,w:4,h:10,d:'Knusprig und nahrhaft.'},
  fell:{n:'Fell',m:99,k:'mat',r:1,d:'Von Robben am Frostkap. Hält warm.'},
  titan:{n:'Titan',m:99,k:'mat',r:1,d:'Vom Frostkap. Braucht eine Metallhacke.'},
  obsidian:{n:'Obsidian',m:99,k:'mat',r:2,d:'Vom Aschehorn. Braucht eine Titanhacke.'},
  angel:{n:'Angel',k:'rod',d:'In die Hand nehmen, am Wasser auswerfen und ziehen, wenn es zappelt.'},
  harpune:{n:'Harpune',r:1,k:'wep',dmg:27,cd:.55,rg:44,stab:1,kb:110,d:'Große Reichweite. Gut gegen Haie.'},
  taxt:{n:'Titanaxt',r:2,k:'tool',tool:'axe',pw:8,dmg:26,cd:.42,rg:24,d:'Fällt Bäume mit zwei Schlägen.'},
  thacke:{n:'Titanhacke',r:2,k:'tool',tool:'pick',pw:8,dmg:24,cd:.44,rg:24,d:'Bricht sogar Obsidian.'},
  obsk:{n:'Obsidianklinge',r:2,k:'wep',dmg:36,cd:.32,rg:26,kb:70,d:'Schärfer als jeder Stahl.'},
  asche:{n:'Ascheschwert',r:3,k:'wep',dmg:60,cd:.44,rg:30,kb:140,burn:1,light:1,d:'Vom Brandmeister. Setzt alles in Brand.'},
  mantel:{n:'Pelzmantel',r:1,k:'arm',df:.24,look:5,warm:1,d:'24 % weniger Schaden. Schützt ganz vor Kälte.'},
  titanp:{n:'Titanpanzer',r:2,k:'arm',df:.52,look:6,warm:.5,d:'52 % weniger Schaden. Hält etwas warm.'},
  leucht:{n:'Leuchtpanzer',r:3,k:'arm',df:.58,look:7,warm:1,fast:1.08,d:'58 % weniger Schaden, warm und schnell. Der Lohn des Leuchtturms.'},
  regen:{n:'Regenjacke',k:'arm',df:.08,nass:.75,warm:.1,look:10,d:'Hält Regen ab. 8 % weniger Schaden.'},
  muetze:{n:'Wollmütze',k:'kl',sl:'kopf',df:.01,warm:.3,pal:{beanie:'#a8352b',beanie2:'#7a2620',beanie3:'#d8604f'},d:'Kopf. Hält schön warm.'},
  fellm:{n:'Fellmütze',r:1,k:'kl',sl:'kopf',df:.03,warm:.45,pal:{beanie:'#a06c40',beanie2:'#e2e9ef',beanie3:'#c98f5c'},d:'Kopf. Sehr warm.'},
  bauh:{n:'Bauhelm',k:'kl',sl:'kopf',df:.06,nass:.1,pal:{helm:'#e0b23c',helm2:'#a67c1f',helm3:'#ffe08a'},d:'Kopf. 6 % weniger Schaden.'},
  mhelm:{n:'Militärhelm',r:2,k:'kl',sl:'kopf',df:.12,warm:.05,nass:.1,pal:{helm:'#5a6a42',helm2:'#3a4530',helm3:'#8a9c6a'},d:'Kopf. 12 % weniger Schaden.'},
  jeans:{n:'Arbeitshose',k:'kl',sl:'beine',df:.03,warm:.12,pal:{pants:'#4a6a94',pants2:'#34507a'},d:'Beine. 3 % weniger Schaden.'},
  lederh:{n:'Lederhose',r:1,k:'kl',sl:'beine',df:.06,warm:.15,nass:.15,pal:{pants:'#7a4a2c',pants2:'#5a3420'},d:'Beine. 6 % weniger Schaden, etwas Regenschutz.'},
  kampfh:{n:'Kampfhose',r:2,k:'kl',sl:'beine',df:.1,warm:.18,nass:.1,pal:{pants:'#5a6a42',pants2:'#42502f'},d:'Beine. 10 % weniger Schaden.'},
  turnsch:{n:'Turnschuhe',k:'kl',sl:'fuss',df:0,fast:1.05,pal:{boot:'#c8452f'},d:'Füße. Du läufst 5 % schneller.'},
  stiefel:{n:'Lederstiefel',r:1,k:'kl',sl:'fuss',df:.03,warm:.1,nass:.15,halt:1,fast:1.02,pal:{boot:'#7a4a2c'},d:'Füße. Schützen vor Beinbrüchen.'},
  kampfst:{n:'Kampfstiefel',r:2,k:'kl',sl:'fuss',df:.05,warm:.12,nass:.15,halt:1,fast:1.05,pal:{boot:'#2b2d33'},d:'Füße. Schnell, warm und fest.'},
  schiene:{n:'Beinschiene',m:5,k:'eat',f:0,w:0,bein:1,d:'Für ein gebrochenes Bein.'},
  kohle:{n:'Kohle',m:99,k:'mat',d:'Aus der Mine, oder als Rest von verbranntem Holz im Ofen. Ein Stück heizt den Ofen für 4 Barren.'},
  gold:{n:'Gold',m:99,k:'mat',r:2,d:'Tief in der Mine. Der Händler zahlt gut dafür.'},
  kristall:{n:'Kristall',m:99,k:'mat',r:2,d:'Leuchtet von selbst. Für die Stirnlampe.'},
  stirn:{n:'Stirnlampe',r:2,k:'kl',sl:'kopf',df:.04,licht:1,pal:{helm:'#4f565f',helm2:'#33373e',helm3:'#a9b0b8'},d:'Kopf. Leuchtet im Dunkeln viel weiter.'},
  stachel:{n:'Giftstachel',r:3,k:'wep',dmg:58,cd:.4,rg:27,kb:70,stab:1,burn:2,d:'Von der alten Bärin. Vergiftet Gegner.'},
  huhn:{n:'Huhn',m:8,k:'mat',d:'Lebendig! Setz es in einen Hühnerstall.'},
  saat:{n:'Weizensaat',m:99,k:'mat',d:'Säe sie in ein Beet. Oft in Büschen.'},
  weizen:{n:'Weizen',m:99,k:'mat',d:'Für Brot und Kuchen. Hühner mögen ihn auch.'},
  ei:{n:'Ei',m:20,k:'eat',f:6,w:2,roh:.1,d:'Roh nicht immer bekömmlich.'},
  spiegel:{n:'Spiegelei',m:20,k:'eat',f:26,w:2,h:6,d:'Frisch aus der Pfanne.'},
  brot:{n:'Brot',m:20,k:'eat',f:38,w:0,h:5,d:'Macht lange satt.'},
  kuchen:{n:'Beerenkuchen',m:5,k:'eat',r:1,f:70,w:15,h:30,d:'Das beste Essen im ganzen Ödland.'},
  molo:{n:'Brandflasche',r:1,m:5,k:'wurf',d:'Zum Werfen. Setzt den Boden sieben Sekunden in Brand. Feuer geht durch jede Rüstung.'},
  granate:{n:'Granate',r:2,m:5,k:'wurf',d:'Zum Werfen. Trifft alles im Umkreis und sprengt Rüstungen ab. Halte Abstand!'},
  krach:{n:'Krachmacher',r:1,m:5,k:'wurf',d:'Zum Werfen. Lockt Infizierte neun Sekunden lang von dir weg.'},
  visier:{n:'Zielfernrohr',r:2,m:5,k:'aufs',d:'Waffenaufsatz: 25 % mehr Reichweite und genauer.'},
  lauf:{n:'Schwerer Lauf',r:2,m:5,k:'aufs',d:'Waffenaufsatz: 18 % mehr Schaden.'},
  schnell:{n:'Schnellabzug',r:2,m:5,k:'aufs',d:'Waffenaufsatz: schießt 20 % schneller.'},
  daempf:{n:'Schalldämpfer',r:2,m:5,k:'aufs',d:'Waffenaufsatz: Schüsse locken kaum noch jemanden an.'},
  linse:{n:'Leuchtturm-Linse',r:3,m:5,k:'mat',d:'Gehört in den Leuchtturm.'},
  frostk:{n:'Frostkristall',r:3,m:5,k:'mat',d:'Gehört in den Leuchtturm.'},
  glutherz:{n:'Glutherz',r:3,m:5,k:'mat',d:'Gehört in den Leuchtturm.'},
  karte:{n:'Zugangskarte',r:2,m:5,k:'mat',d:'Öffnet die Panzertür im Bunker.'},
  wfell:{n:'Weißes Fell',r:3,m:9,k:'mat',d:'Vom weißen Hirsch. Daraus wird ein besonderer Mantel. Der Händler zahlt viel dafür.'},
  leg:{n:'Speziallegierung',r:2,m:99,k:'mat',d:'Seltenes Metall aus früheren Tagen. Der Händler zahlt gut dafür.'},
  kern:{n:'Funkkern',r:3,m:5,k:'mat',d:'Damit lässt sich der Funkmast reparieren.'},
};
const RAR=['#cfd3c6','#7fc4e8','#d79bf0','#ffb545'];

// ---------- Herstellen ----------  s: 0 Hand, 1 Werkbank, 2 Feuer
const REC=[{o:'fackel',c:{holz:2,stoff:1},s:0},
  {o:'axt',c:{holz:5,stein:3},s:0},{o:'hacke',c:{holz:5,stein:4},s:0},{o:'keule',c:{holz:9},s:0},{o:'speer',c:{holz:7,stein:4},s:0},{o:'verband',c:{stoff:3},s:0},
  {o:'braten',c:{fleisch:1},s:2},{o:'suppe',c:{pilz:3},s:2},{o:'wasser',c:{rohw:1},s:2},{o:'tee',c:{rohw:1,pilz:1,beere:2},s:2},{o:'gmais',c:{mais:1},s:2},
  {o:'bogen',c:{holz:12,stoff:4},s:1},{o:'pfeil',q:8,c:{holz:4,stein:2},s:1},{o:'eaxt',c:{schrott:8,holz:6},s:1},{o:'ehacke',c:{schrott:8,holz:6},s:1},
  {o:'machete',c:{schrott:12,holz:4,leder:1},s:1},{o:'weste',c:{stoff:12},s:1},{o:'panzer',c:{schrott:20,stoff:8,leder:4},s:1},
  {o:'molo',c:{flasche:1,stoff:1,pulver:2},s:1},{o:'krach',q:2,c:{schrott:4,pulver:1},s:1},{o:'pistole',c:{schrott:18,holz:6},s:1},{o:'kugel',q:6,c:{schrott:3,pulver:2},s:1},{o:'ruck',c:{stoff:14,leder:5},s:1},{o:'wolfm',c:{leder:16,stoff:10},s:1},{o:'medkit',c:{verband:3,stoff:4,pilz:2},s:1},
  {o:'angel',c:{holz:8,stoff:3},s:0},{o:'bfisch',c:{fisch:1},s:2},{o:'harpune',c:{schrott:14,holz:8,leder:2},s:1},{o:'mantel',c:{fell:8,stoff:10},s:1},{o:'tarn',c:{stoff:16,leder:6,holz:10},s:1},{o:'wmantel',c:{wfell:1,leder:10,stoff:10,gold:3},s:3},
  {o:'thacke',c:{titan:8,holz:6},s:1},{o:'taxt',c:{titan:8,holz:6},s:1},{o:'titanp',c:{titan:18,fell:4,stoff:8},s:1},{o:'obsk',c:{obsidian:10,titan:4,leder:2},s:1},
  {o:'schutz',c:{stoff:16,leder:3,schrott:10},s:1},
  {o:'benzin',c:{kohle:8,flasche:1},s:3,bp:15},{o:'adren',c:{jod:1,pilz:4,pulver:2},s:3,bp:30},{o:'granate',q:2,c:{metall:3,pulver:5},s:3,bp:25},{o:'spreng',c:{pulver:10,metall:6,stoff:3},s:3,bp:25},{o:'jod',q:2,c:{pilz:3,schrott:2},s:3,bp:15},{o:'karab',c:{metall:18,holz:8,leder:2},s:3,bp:60},{o:'platten',c:{metall:24,leder:4,stoff:6},s:3,bp:60},{o:'kugel',q:14,c:{metall:2,pulver:3},s:3,bp:30},{o:'medkit',q:2,c:{verband:3,stoff:4,pilz:3},s:3,bp:30},
  {o:'spiegel',c:{ei:2},s:2},{o:'brot',c:{weizen:3},s:2},{o:'kuchen',c:{weizen:4,ei:2,beere:4},s:2},{o:'stirn',c:{kristall:2,metall:4,leder:2},s:1},{o:'teile',c:{gold:2,metall:2},s:3},
  {o:'schiene',c:{holz:4,stoff:3},s:0},{o:'jeans',c:{stoff:9},s:1},{o:'muetze',c:{stoff:6},s:1},{o:'regen',c:{stoff:12,leder:3},s:1},{o:'lederh',c:{leder:8,stoff:4},s:1},{o:'stiefel',c:{leder:6,stoff:2},s:1},{o:'fellm',c:{fell:4,stoff:2},s:1},{o:'mhelm',c:{metall:8,stoff:4,leder:2},s:3,bp:35},{o:'visier',c:{metall:8,teile:2,flasche:2},s:3,bp:30},{o:'lauf',c:{metall:16,schrott:10},s:3,bp:40},{o:'schnell',c:{metall:8,teile:3},s:3,bp:40},{o:'daempf',c:{metall:8,stoff:6,schrott:8},s:3,bp:30}
];

// ---------- Objekte auf der Karte ----------
// so: fest, hp, tl: Werkzeug, dr: Beute, inn: Rand (px), bd: baubar, lt: Licht
const O=[null], OID={};
function ob(id,o){o.id=id;OID[id]=O.length;O.push(o)}
ob('pine',{n:'Kiefer',so:1,hp:12,tl:'axe',inn:4,dr:[['holz',9,12]],re:1.6,big:1});
ob('oak',{n:'Eiche',so:1,hp:14,tl:'axe',inn:4,dr:[['holz',10,14]],re:1.6,big:1});
ob('dead',{n:'Toter Baum',so:1,hp:8,tl:'axe',inn:4,dr:[['holz',6,8]],re:1.6,big:1});
ob('rock',{n:'Felsen',so:1,hp:14,tl:'pick',inn:1,dr:[['stein',8,12]],re:1.6});
ob('ore',{n:'Erzbrocken',so:1,hp:16,tl:'pick',inn:1,dr:[['erz',5,8],['stein',2,4],['schrott',2,4],['hqm',0,1]],re:2});
ob('bush',{n:'Beerenbusch',hp:1,pk:1,dr:[['beere',2,4],['stoff',0,1],['saat',0,1]],re:1});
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
ob('door',{n:'Holztür',so:1,wall:1,hp:500,bd:{holz:8},st:1,use:'door',tuer:1,auf:'dooro',d:'Billig. Ohne Schloss kann sie jeder Mensch öffnen.'});
ob('dooro',{n:'Holztür',hp:500,st:1,use:'door',offen:'door',flat:0});
ob('wall2',{n:'Steinwand',so:1,wall:1,hp:1300,bd:{stein:8,holz:2},st:1,d:'Dreimal so stabil wie Holz. Macht auch Türen daneben viel stabiler.'});
ob('spike',{n:'Stachelfalle',hp:90,bd:{holz:8},st:1,flat:1,d:'Verletzt Infizierte, die darüberlaufen.'});
ob('fire',{n:'Lagerfeuer',so:1,inn:3,hp:50,bd:{holz:8,stein:4},st:1,use:'fire',lt:[92,'#ff9a42'],d:'Kochen. Im Licht sind Infizierte schwach und reißen kaum Wände ein.'});
ob('torch',{n:'Fackel',so:1,inn:6,hp:25,bd:{holz:2,stoff:1},st:1,lt:[62,'#ffb055'],d:'Licht schwächt Infizierte.'});
ob('bench',{n:'Werkbank',so:1,inn:1,hp:80,bd:{holz:20,stein:8},st:1,use:'bench',d:'Für bessere Waffen und Werkzeuge.'});
ob('chest',{n:'Kiste',so:1,inn:1,hp:120,bd:{holz:14},st:1,box:'own',d:'Was hier liegt, bleibt dir, auch wenn du stirbst. Nur wer deine Basis raidet, kann es stehlen.'});
ob('bed',{n:'Schlafsack',hp:60,bd:{stoff:6},st:1,use:'bed',flat:1,d:'Nach dem Tod wachst du direkt hier auf. Hast du mehrere, wählst du den Ort aus.'});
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
ob('server',{n:'Schaltschrank',so:1,inn:1,hp:18,tl:'pick',dr:[['schrott',7,11],['teile',2,4]],lt:[34,'#58c8ff']});
for(const[k,n,hp,bd,d]of[['btuer','Blechtür',1500,{schrott:8,metall:3},'Dreimal so stabil wie Holz.'],['gtor','Garagentor',2600,{schrott:10,metall:8},'Rollt nach oben auf und hält viel aus.'],['stuer','Stahltür',4500,{metall:18,teile:3},'Die stärkste Tür. Selbst ein Sprengsatz reicht nicht.']]){ob(k,{n,so:1,wall:1,hp,bd,st:1,use:'door',tuer:1,auf:k+'o',d});ob(k+'o',{n,hp,st:1,use:'door',offen:k,flat:0})}
// Handelsposten
ob('haendler',{n:'Händler',so:1,inn:3,use:'handel',npc:1,lt:[40,'#ffd98a']});
ob('wache',{n:'Wächter',so:1,inn:4,npc:1});
ob('ware',{n:'Warentisch',so:1,inn:1});
ob('zelt',{n:'Zelt',so:1,big:1});
ob('laterne',{n:'Laterne',so:1,inn:5,lt:[74,'#ffcf7a']});
ob('heli',{n:'Hubschrauberwrack',so:1,big:1,lt:[56,'#ff8a3a'],flick:1});
ob('heliki',{n:'Militärkiste',so:1,inn:1,box:'heli',once:1});
ob('stollen',{n:'Alte Mine',so:1,use:'stollen',big:1,lt:[56,'#ffcf7a']});
ob('hwall',{n:'Fels',so:1,wall:1,opq:1,hp:8,tl:'pick',dr:[['stein',1,3]],erde:1});
ob('hhart',{n:'Urgestein',so:1,wall:1,opq:1});
ob('hkohle',{n:'Kohleader',so:1,wall:1,opq:1,hp:12,tl:'pick',dr:[['kohle',3,5]],erde:1});
ob('herz',{n:'Erzader',so:1,wall:1,opq:1,hp:14,tl:'pick',dr:[['erz',4,6]],erde:1});
ob('hgold',{n:'Goldader',so:1,wall:1,opq:1,hp:20,tl:'pick',min:4,mt:'Metallhacke',dr:[['gold',2,4]],erde:1});
ob('hkrist',{n:'Kristalle',so:1,inn:2,hp:16,tl:'pick',min:4,mt:'Metallhacke',dr:[['kristall',1,2]]});
ob('hpilz',{n:'Höhlenpilze',hp:1,pk:1,dr:[['pilz',1,3]]});
ob('hstal',{n:'Tropfstein',so:1,inn:4,hp:6,tl:'pick',dr:[['stein',2,4]]});
ob('hkiste',{n:'Kiste der Bergleute',so:1,inn:1,box:'hoehle'});
ob('hei',{n:'Lumpenhaufen',so:1,inn:3,hp:8,tl:'axe',dr:[['stoff',2,4]]});
ob('hnest',{n:'Rucksack eines Bergmanns',so:1,inn:1,box:'hnest',lt:[50,'#ffcf5a']});
ob('stall',{n:'Hühnerstall',so:1,inn:1,hp:160,bd:{holz:18,stoff:4},st:1,box:'own',d:'Für bis zu 8 Hühner. Mit Mais, Weizen oder Saatgut legen sie Eier.'});
ob('beetx',{n:'Beet',hp:60,bd:{holz:8},st:1,flat:1,use:'beet'});
ob('beetxr',{n:'Beet',hp:60,bd:{holz:8},st:1,flat:1,use:'beet'});
ob('pritsche',{n:'Pritsche',so:1,inn:2,hp:140,bd:{holz:12,stoff:8},st:1,use:'leute',d:'Schlafplatz für einen Überlebenden. Wer hier wohnt, arbeitet für deine Basis.'});
const BGRUPPEN=[['Leben und Herstellen',['fire','herd','bench','ofen','bench2','bench3','chest','bed','bed2','tonne','beet','stall']],['Überlebende',['pritsche']],['Haus',['wall1','wall2','wall3','fenster','stair','floor']],['Möbel und Deko',['tisch','stuhl','sofa','regal','teppr','teppb','topf','kerze','kamin','troph','radio']],['Draußen',['kweg','zaunh','blumb','laternb','brunnenb']],['Türen',['door','btuer','gtor','stuer']],['Verteidigung',['torch','spike','mine','turret']],['Strom',['akku','windrad','solar','lampe','ezaun','spule']],['Floß und Meer',['floss','segel','netz','destille']]];
const BUILDS=BGRUPPEN.flatMap(g=>g[1]);
const FLOOR={id:'floor',n:'Fundament',bd:{holz:2},d:'Boden aus Holz. Oben braucht er Wände oder eine Treppe in der Nähe. Im flachen Wasser steht er auf Pfählen, vom Ufer aus bis 6 Felder weit (5 Holz je Feld). Am Floß vergrößert er dein Floß.'};

const LOOT={
  fest:[4,6,[['hqm',6,12,4],['fern8',1,1,.5],['laser',1,1,.6],['hqm',4,8,4],['metall',14,26,5],['schrott',18,34,5],['kugel',20,40,4],['teile',4,8,4],['pulver',6,12,3],['titan',3,7,3],['gold',3,7,3],['medkit',1,3,3],['granate',2,4,2.5],['spreng',1,1,1.6],['karab',1,1,.8],['mp',1,1,.8],['gewehr',1,1,.8],['platten',1,1,.8],['donner',1,1,.35],['visier',1,1,.8],['lauf',1,1,.7],['schnell',1,1,.7],['daempf',1,1,.7],['glut',1,1,.3]]],
  waffk:[2,3,[['hqm',2,4,2],['kugel',14,26,5],['granate',1,3,3],['pulver',4,8,3],['metall',5,10,3],['teile',2,4,3],['molo',1,3,2],['mp',1,1,.8],['gewehr',1,1,.6],['karab',1,1,.4],['platten',1,1,.4],['visier',1,1,.6],['lauf',1,1,.6],['schnell',1,1,.6],['daempf',1,1,.5],['holo',1,1,.6],['laser',1,1,.5],['lampe',1,1,.8],['magazin',1,1,.5],['bremse',1,1,.5],['fern8',1,1,.2]]],
  panzer:[5,6,[['hqm',8,14,4],['fern8',1,1,.5],['holo',1,1,.7],['magazin',1,1,.7],['granate',3,6,5],['metall',18,30,5],['teile',5,9,5],['kugel',25,45,4],['titan',5,9,3],['medkit',2,3,3],['spreng',1,2,2],['karab',1,1,1.2],['gewehr',1,1,1],['platten',1,1,1.2],['lauf',1,1,1],['schnell',1,1,1]]],
  fund:[2,3,[['skarte',1,1,.55],['dose',1,2,4],['stoff',2,5,4],['schrott',3,8,5],['wasser',1,1,2.5],['verband',1,2,3],['pfeil',4,9,2],['leder',1,3,2],['pulver',1,3,2],['kugel',3,8,1.6],['jod',1,1,1],['benzin',1,1,.7],['molo',1,1,.8],['krach',1,1,.8],['muetze',1,1,.5],['bauh',1,1,.4],['teile',1,1,.8],['saat',2,4,1]]],
  schatz:[5,6,[['hqm',3,6,2],['fern8',1,1,.4],['gold',4,9,5],['teile',3,6,4],['kugel',16,30,4],['medkit',1,3,4],['metall',8,16,4],['schrott',14,26,4],['granate',2,3,2.5],['titan',3,6,2],['adren',1,2,2],['spreng',1,1,1],['visier',1,1,.8],['schnell',1,1,.7],['gewehr',1,1,.8],['mp',1,1,.7],['karab',1,1,.5],['platten',1,1,.45],['glut',1,1,.25],['blutaxt',1,1,.2]]],
  klinik:[2,3,[['verband',2,4,5],['medkit',1,1,2],['stoff',3,6,4],['jod',1,2,2],['wasser',1,2,2],['adren',1,1,.7],['schrott',3,6,2],['teile',1,1,.8]]],
  apotheke:[4,5,[['serum',1,2,5],['adren',2,3,5],['medkit',2,3,4],['jod',2,4,3],['teile',3,5,2],['verband',5,8,3]]],
  hoehle:[2,3,[['kohle',5,10,4],['schrott',6,12,4],['pulver',3,7,3],['gold',2,4,1.4],['verband',1,2,2],['ehacke',1,1,.5],['bauh',1,1,.8],['dose',1,2,2],['teile',1,2,1]]],
  hnest:[4,5,[['gold',6,12,5],['kristall',3,6,4],['titan',4,8,2],['medkit',1,2,3],['teile',3,6,3],['stachel',1,1,1.2]]],
  heli:[3,5,[['hqm',4,9,3],['granate',2,3,2.5],['mhelm',1,1,3],['kampfh',1,1,3],['kampfst',1,1,3],['kugel',18,34,5],['medkit',1,2,4],['pulver',5,9,3],['teile',2,5,3],['karab',1,1,.5],['gewehr',1,1,.6],['mp',1,1,.6],['visier',1,1,.8],['lauf',1,1,.6],['daempf',1,1,.7],['schnell',1,1,.6],['platten',1,1,.35]]],
  home:[2,3,[['skarte',1,1,.25],['saat',2,4,1.2],['jeans',1,1,1],['turnsch',1,1,.8],['muetze',1,1,.9],['bauh',1,1,.5],['regen',1,1,.5],['stoff',2,5,5],['dose',1,2,4],['wasser',1,1,4],['verband',1,1,3],['schrott',2,4,3],['holz',3,6,2],['flasche',1,1,1]]],
  crate:[2,3,[['benzin',1,1,.8],['schrott',3,7,5],['stein',4,8,2],['holz',5,9,2],['dose',1,2,3],['pulver',1,3,2],['stoff',2,4,3],['pfeil',4,8,2]]],
  labor:[2,3,[['hqm',1,3,2],['teile',2,4,5],['jod',1,3,4],['metall',4,9,4],['pulver',3,6,4],['medkit',1,1,3],['schrott',8,14,4],['stoff',5,9,2],['kugel',8,16,3]]],
  stahl:[4,5,[['hqm',6,12,4],['hqm',4,8,2.5],['teile',5,9,5],['metall',20,34,5],['kugel',25,45,5],['medkit',2,3,4],['titan',4,8,2],['karab',1,1,1.2],['platten',1,1,1.2],['mp',1,1,1],['gewehr',1,1,1],['donner',1,1,.35],['glut',1,1,.35]]],
  lager:[4,5,[['granate',1,3,2],['molo',2,3,2.5],['schrott',10,18,5],['kugel',10,20,5],['pulver',4,8,4],['medkit',1,2,3],['leder',3,6,3],['stoff',6,10,3],['gewehr',1,1,.5],['mp',1,1,.4],['panzer',1,1,.6]]],
  mil:[2,4,[['hqm',1,3,2.2],['lampe',1,1,.4],['holo',1,1,.25],['bremse',1,1,.2],['benzin',1,1,1],['granate',1,2,.9],['molo',1,2,1.2],['krach',1,2,1.2],['mhelm',1,1,.35],['kampfh',1,1,.4],['kampfst',1,1,.4],['teile',1,2,2.5],['schrott',4,9,5],['pulver',2,5,5],['kugel',4,9,4],['verband',1,2,4],['medkit',1,1,1.2],['machete',1,1,.5],['pistole',1,1,.35],['gewehr',1,1,.12],['dose',1,2,2]]],
  air:[4,5,[['hqm',4,8,3],['benzin',1,2,2],['granate',2,4,2.5],['teile',3,6,3],['schrott',12,20,5],['kugel',14,26,5],['pulver',5,9,3],['medkit',1,2,4],['stoff',6,10,3],['dose',2,4,3],['gewehr',1,1,1.5],['mp',1,1,1.5],['panzer',1,1,1]]],
  bunker:[3,4,[['hqm',1,3,1.5],['molo',1,2,1.2],['krach',1,2,1],['teile',1,3,3],['schrott',6,12,5],['pulver',3,6,4],['kugel',5,12,4],['medkit',1,1,2],['stoff',4,7,3],['dose',1,3,3],['pistole',1,1,.6],['panzer',1,1,.35]]],
};
function rollLoot(kind,rnd,lvl=1){
  const out=[],add=(i,q)=>out.push({i,q});
  if(kind==='own')return out;
  if(kind==='key'){add('karte',1);kind='mil'}
  if(kind==='wrack'){add('linse',1);add('stoff',8);kind='mil'}
  if(kind==='eis'){add('frostk',1);kind='air'}
  if(kind==='boss'){add('kern',1);add('schrott',rnd.i(12,20)+lvl*3);add('medkit',1);add('kugel',rnd.i(10,18));
    const x=rnd();add(x<.34?'glut':x<.6?'donner':x<.84?'waechter':'panzer',1);return out}
  if(kind==='tschatz')schatzBeute(rnd,add);
  if(!LOOT[kind])return out;
  const [a,b,t]=LOOT[kind],n=rnd.i(a,b),sum=t.reduce((s,e)=>s+e[3],0),seen={};
  for(let k=0;k<n;k++){let r=rnd()*sum,e=t[0];for(const c of t){r-=c[3];if(r<=0){e=c;break}}if(seen[e[0]])continue;seen[e[0]]=1;add(e[0],rnd.i(e[1],e[2]))}
  return out}

// ---------- Gegner ----------
const MOB={
  heuler:{n:'Heuler',hp:36,dmg:8,sp:36,r:5,atk:1.2,see:150,dr:[['stoff',.6,1,2],['verband',.3,1,1]]},
  blaeh:{n:'Aufgeblähter',hp:85,dmg:12,sp:23,r:7,atk:1.6,see:120,hv:1,dr:[['pulver',.8,2,4]]},
  schild:{n:'Gepanzerter',hp:62,dmg:14,sp:27,r:6,atk:1.3,see:125,hv:1,dr:[['metall',.5,1,2],['schrott',1,3,6],['kugel',.5,3,6]]},
  arzt:{n:'Oberarzt',hp:240,dmg:13,sp:26,r:6,atk:1.7,see:260,rng:100,hv:1,dr:[['serum',1,1,1],['medkit',1,1,1],['stoff',1,3,6]]},
  schlurf:{n:'Schlurfer',hp:36,dmg:11,sp:25,r:5,atk:1.1,see:92,dr:[['stoff',.28,1,2],['dose',.05,1,1]]},
  renner:{n:'Renner',hp:28,dmg:10,sp:60,r:5,atk:.8,see:125,dr:[['stoff',.25,1,2],['schrott',.25,1,3]]},
  speier:{n:'Speier',hp:38,dmg:10,sp:28,r:6,atk:2.1,see:125,rng:88,dr:[['pulver',.5,1,2],['verband',.15,1,1]]},
  wolf:{n:'Wolf',hp:26,dmg:9,sp:74,r:5,atk:1.2,see:135,beast:1,fo:4,dr:[['leder',1,1,2],['fleisch',.8,1,2]]},
  brecher:{n:'Brecher',hp:190,dmg:20,sp:21,r:8,atk:1.9,see:130,hv:1,fo:4,wall:3,dr:[['schrott',1,5,9],['pulver',.7,2,4],['medkit',.25,1,1]]},
  koloss:{n:'Der Koloss',hp:1100,dmg:26,sp:30,r:11,atk:1.8,see:900,hv:1,big:1,fo:7,dr:[]},
  whirsch:{n:'Weißer Hirsch',hp:36,dmg:0,sp:82,r:5,see:112,prey:1,fo:4,dr:[['wfell',1,1,1],['fleisch',1,3,5],['leder',1,2,3]]},
  hirsch:{n:'Hirsch',hp:20,dmg:0,sp:72,r:5,see:78,prey:1,fo:4,dr:[['fleisch',1,3,4],['leder',1,2,3]]},
  spinne:{n:'Verwilderter Hund',hp:34,dmg:10,sp:62,r:5,atk:1.1,see:120,beast:1,fo:4,dr:[['stoff',.6,1,3],['kohle',.2,1,2]]},
  brutm:{n:'Alte Bärin',hp:640,dmg:27,sp:40,r:11,atk:1.25,see:150,beast:1,hv:1,fo:5,dr:[['kristall',1,2,4],['gold',1,4,8]]},
  huhn:{n:'Huhn',hp:5,dmg:0,sp:44,r:3,see:26,prey:1,beast:1,fo:3,dr:[['fleisch',1,1,1]]},
  hase:{n:'Hase',hp:6,dmg:0,sp:66,r:3,see:46,prey:1,fo:3,dr:[['fleisch',1,1,2],['leder',1,1,2]]},
  pluend:{n:'Plünderer',hp:58,dmg:13,sp:46,r:5,atk:1,see:130,mensch:1,dr:[['stoff',.5,1,3],['dose',.35,1,1],['schrott',.4,2,4],['verband',.25,1,1]]},
  schuetze:{n:'Plünderer',hp:44,dmg:9,sp:36,r:5,atk:1.9,see:165,rng:125,mensch:1,dr:[['kugel',.9,3,7],['pulver',.5,1,2],['verband',.2,1,1]]},
  hund:{n:'Hund',hp:60,dmg:0,sp:90,r:4,see:0,prey:1,beast:1,fo:4,dr:[]},
  krabbe:{n:'Strandkrabbe',hp:44,dmg:10,sp:38,r:6,atk:1.3,see:85,beast:1,fo:4,dr:[['fleisch',1,1,2],['schrott',.2,1,2]]},
  frostling:{n:'Frostling',hp:52,dmg:13,sp:29,r:5,atk:1.2,see:110,dr:[['stoff',.5,1,3],['titan',.35,1,2]]},
  eiswolf:{n:'Eiswolf',hp:38,dmg:12,sp:80,r:5,atk:1.1,see:140,beast:1,fo:4,dr:[['fell',.8,1,2],['fleisch',.7,1,2]]},
  yeti:{n:'Yeti',hp:300,dmg:24,sp:30,r:8,atk:1.8,see:140,hv:1,fo:4,wall:2.5,dr:[['fell',1,4,6],['titan',1,4,7]]},
  glutling:{n:'Glutling',hp:46,dmg:14,sp:58,r:5,atk:.9,see:130,dr:[['pulver',.6,1,3],['obsidian',.3,1,1]]},
  robbe:{n:'Robbe',hp:26,dmg:0,sp:34,r:5,see:55,prey:1,fo:4,dr:[['fell',1,2,3],['fleisch',1,1,2]]},
  hai:{n:'Hai',hp:85,dmg:16,sp:0,r:9,see:0,sea:1,beast:1,fo:4,dr:[['fleisch',1,3,5],['leder',1,2,4]]},
  fuerst:{n:'Der Brandmeister',hp:760,dmg:30,sp:34,r:12,atk:1.7,see:900,hv:1,big:1,fo:7,dr:[]},
  boss:{n:'Der Wärter',hp:560,dmg:24,sp:34,r:12,atk:1.6,see:400,hv:1,big:1,fo:5,dr:[]},
};
ob('bag',{n:'Dein Rucksack',box:'grave',flat:0,lt:[30,'#ffd98a']});
ob('wall3',{n:'Stahlwand',so:1,wall:1,hp:3200,bd:{metall:5,stein:4},st:1,d:'Hält Werkzeug und Kugeln lange stand.'});
ob('turret',{n:'Geschützturm',so:1,inn:3,hp:220,bd:{schrott:24,holz:10,pulver:4},st:1,box:'own',tur:1,d:'Lege Kugeln hinein. Schießt von selbst, auch über deine Wände.'});
ob('drop',{n:'Abwurf',so:1,inn:1,box:'air',lt:[60,'#ff6a4a'],pulse:1});
ob('stair',{n:'Treppe',so:1,inn:1,hp:700,bd:{holz:16},st:1,use:'up',d:'Führt eine Etage höher. Decken setzt du selbst, bis zu drei Stockwerke.'});
ob('stairo',{n:'Treppe nach unten',so:1,inn:2,hp:700,st:1,use:'down'});
ob('bed2',{n:'Bett',so:1,inn:2,hp:140,bd:{holz:16,stoff:12,leder:2},st:1,use:'bed',d:'Überspringt die ganze Nacht, wenn dein Haus rundum zu ist. '});
// Meer und Inseln
ob('floss',{n:'Floß',bd:{holz:36,stoff:8,schrott:4},d:'Für die Küste. Damit segelst du zu neuen Inseln. Treibgut sammelst du unterwegs ein.'});
ob('ruder',{n:'Ruder',so:1,inn:4,use:'ruder'});
ob('segel',{n:'Segel',so:1,inn:5,hp:160,bd:{holz:14,stoff:12},st:1,big:1,fl:1,d:'Nur auf dem Floß. Du segelst viel schneller.'});
ob('netz',{n:'Fangnetz',hp:80,bd:{holz:8,stoff:8},st:1,flat:1,fl:1,d:'Nur auf dem Floß. Fängt Treibgut aus viel größerer Entfernung.'});
ob('destille',{n:'Destille',so:1,inn:2,hp:90,bd:{schrott:10,holz:4},st:1,use:'destille',lt:[30,'#ff9a42'],d:'Macht aus Meerwasser Trinkwasser. Braucht je 1 Holz und eine leere Flasche.'});
ob('palme',{n:'Palme',so:1,hp:10,tl:'axe',inn:5,dr:[['holz',6,9],['kokos',1,3]],re:1.4,big:1});
ob('eistanne',{n:'Schneetanne',so:1,hp:14,tl:'axe',inn:4,dr:[['holz',9,13]],re:1.6,big:1});
ob('titanerz',{n:'Titanerz',so:1,hp:24,tl:'pick',inn:1,min:4,mt:'Metallhacke',dr:[['titan',3,5],['stein',2,4],['hqm',1,2]],re:2.4});
ob('obsid',{n:'Obsidian',so:1,hp:40,tl:'pick',inn:1,min:8,mt:'Titanhacke',dr:[['obsidian',3,5]],re:2.4});
ob('eisblock',{n:'Eisblock',so:1,hp:12,tl:'pick',inn:1,dr:[['stein',2,5]],re:1.6});
ob('eiskiste',{n:'Kühlkammer',so:1,inn:1,box:'eis',once:1,lt:[52,'#58c8ff']});
ob('wrack',{n:'Schiffswrack',so:1,box:'wrack',once:1});
ob('turm',{n:'Leuchtturm',so:1,use:'turm'});
ob('sperr',{n:'',so:1});
// Leben
ob('tonne',{n:'Regentonne',so:1,inn:2,hp:90,bd:{holz:10,schrott:3},st:1,use:'tonne',d:'Sammelt Regen. Voll gibt sie sauberes Trinkwasser für 4 Flaschen.'});
ob('tonnev',{n:'Regentonne',so:1,inn:2,hp:90,bd:{holz:10,schrott:3},st:1,use:'tonne'});
ob('beet',{n:'Beet',hp:60,bd:{holz:8},st:1,flat:1,use:'beet',d:'Säe Weizensaat oder 2 Beeren. Nach etwa einem Tag erntest du.'});
ob('beetw',{n:'Beet',hp:60,bd:{holz:8},st:1,flat:1,use:'beet'});
ob('beetr',{n:'Beet',hp:60,bd:{holz:8},st:1,flat:1,use:'beet'});
ob('lagerk',{n:'Beute der Plünderer',so:1,inn:1,box:'lager',once:1});
ob('lagerf',{n:'Lagerfeuer',so:1,inn:3,lt:[80,'#ff9a42']});
// Technik
ob('ofen',{n:'Ofen',so:1,inn:1,hp:260,bd:{stein:22,holz:10,schrott:4},st:1,box:'own',d:'Schmilzt Metallerz mit Holz zu Metall. Arbeitet weiter, wenn du weg bist oder schläfst.'});
ob('ofena',{n:'Ofen',so:1,inn:1,hp:260,bd:{stein:22,holz:10,schrott:4},st:1,box:'own',lt:[76,'#ff9a42']});
ob('bench2',{n:'Werkbank Stufe 2',so:1,inn:1,hp:200,bd:{holz:20,schrott:16,metall:8},st:1,use:'bench2',d:'Hier erforschst du Baupläne und baust die stärksten Sachen. Kann auch alles, was die einfache Werkbank kann.'});
ob('kwand',{n:'Krankenhauswand',so:1,wall:1,opq:1});
ob('kltuer',{n:'Apothekentür',so:1,wall:1,opq:1,use:'kltuer'});
ob('medsch',{n:'Medizinschrank',so:1,inn:1,box:'klinik'});
ob('apoth',{n:'Apotheke',so:1,inn:0,box:'apotheke',once:1,lt:[44,'#5fe0d0']});
ob('kbett',{n:'Krankenbett',so:1,inn:1,hp:10,tl:'pick',dr:[['stoff',2,4],['schrott',1,3]],re:4});
ob('notstrom',{n:'Notstromgerät',so:1,inn:0,use:'notstrom'});
ob('notstroma',{n:'Notstromgerät',so:1,inn:0,use:'notstrom',lt:[60,'#ffcf7a']});
ob('neon',{n:'Lampe',so:1,inn:5});
ob('neona',{n:'Lampe',so:1,inn:5,lt:[96,'#d8fbff']});
ob('krankenw',{n:'Krankenwagen',so:1,big:1});
ob('jeep',{n:'Alter Geländewagen',so:1,inn:0,use:'jeep'});
ob('zapf',{n:'Zapfsäule',so:1,inn:1,use:'zapf'});
ob('koffer',{n:'Kofferraum',box:'own'});
ob('kzelt',{n:'Altes Zelt',so:1,inn:0,box:'fund'});
ob('asche',{n:'Kalte Feuerstelle',flat:1});
ob('koff',{n:'Koffer',so:1,inn:2,box:'fund'});
ob('hochs',{n:'Hochsitz',so:1,inn:2,big:1,use:'hochs'});
ob('brunnen',{n:'Brunnen',so:1,inn:1,use:'brunnen'});
ob('biene',{n:'Bienenstock',so:1,inn:2,use:'biene'});
ob('heu',{n:'Heuballen',so:1,inn:1,hp:7,tl:'axe',dr:[['saat',1,3]],re:4});
ob('vogels',{n:'Vogelscheuche',so:1,inn:5,hp:6,tl:'axe',dr:[['holz',2,3],['stoff',1,3]],re:4});
ob('xstelle',{n:'Kreuz am Boden',flat:1,use:'graben'});
ob('schatzk',{n:'Vergrabener Schatz',so:1,inn:1,box:'schatz',once:1,lt:[46,'#ffcf5a']});
ob('fenster',{n:'Fensterwand',so:1,wall:1,win:1,hp:380,bd:{holz:8,schrott:2},st:1,d:'Lässt Licht herein. Du kannst hindurchschießen, Gegner aber auch.'});
ob('tisch',{n:'Esstisch',so:1,inn:1,hp:80,bd:{holz:10},st:1,d:'Macht dein Zuhause gemütlicher.'});
ob('stuhl',{n:'Stuhl',so:1,inn:4,hp:50,bd:{holz:6,stoff:1},st:1,d:'Gehört an den Tisch.'});
ob('sofa',{n:'Sofa',so:1,inn:1,hp:120,bd:{holz:12,stoff:12,leder:2},st:1,d:'Zählt doppelt für die Gemütlichkeit.'});
ob('regal',{n:'Bücherregal',so:1,inn:1,hp:120,bd:{holz:16},st:1,box:'own',d:'Lagert so viel wie eine Kiste und sieht besser aus.'});
ob('teppr',{n:'Roter Teppich',hp:40,bd:{stoff:4},st:1,flat:1,tepp:1,d:'Mehrere nebeneinander werden ein großer Teppich.'});
ob('teppb',{n:'Blauer Teppich',hp:40,bd:{stoff:4},st:1,flat:1,tepp:1,d:'Mehrere nebeneinander werden ein großer Teppich.'});
ob('topf',{n:'Topfpflanze',so:1,inn:4,hp:30,bd:{stein:3,beere:3},st:1,d:'Etwas Grün für drinnen.'});
ob('kerze',{n:'Kerzenständer',so:1,inn:5,hp:30,bd:{schrott:2,stoff:1},st:1,lt:[54,'#ffc46a'],d:'Warmes Licht für drinnen.'});
ob('kamin',{n:'Kamin',so:1,inn:0,hp:320,bd:{stein:30,metall:3},st:1,use:'fire',big:1,lt:[116,'#ff9a42'],d:'Wärmt, kocht und schwächt Infizierte im Licht. Zählt doppelt.'});
ob('troph',{n:'Hirschtrophäe',so:1,inn:3,hp:60,bd:{holz:6,leder:6,fell:2},st:1,d:'Für erfolgreiche Jäger. Zählt doppelt.'});
ob('radio',{n:'Radio',so:1,inn:1,hp:60,bd:{schrott:10,teile:2,holz:4},st:1,use:'radio',d:'Vier Lieder zur Auswahl. Zählt doppelt.'});
ob('mine',{n:'Landmine',hp:30,bd:{metall:2,pulver:3},st:1,flat:1,d:'Explodiert unter dem ersten Gegner und trifft alle rundherum. Dir tut sie nichts.'});
ob('verwerter',{n:'Verwerter',so:1,inn:0,use:'verw'});
ob('strahlf',{n:'Strahlendes Fass',so:1,inn:3,lt:[46,'#8fe05a'],pulse:1});
ob('kuehlturm',{n:'Kühlturm',so:1,big:1});
ob('labor',{n:'Laborschrank',so:1,inn:1,box:'labor'});
ob('stahlt',{n:'Stahltresor',so:1,inn:0,use:'tresor',lt:[34,'#ff5a4a'],pulse:1});
ob('wktor',{n:'Waffenkammer',so:1,wall:1,opq:1,use:'wktor'});
ob('wschrank',{n:'Waffenschrank',so:1,inn:1,box:'waffk',once:1});
ob('pult',{n:'Schaltpult',so:1,inn:1,use:'pult',lt:[60,'#8affc0']});
ob('wgesch',{n:'Wachgeschütz',so:1,inn:3,hp:16,tl:'pick',dr:[['teile',1,3],['schrott',4,8]],lt:[26,'#ff5a4a']});
ob('duese',{n:'Flammendüse',flat:1});
ob('leck',{n:'Gasleitung',flat:1});
ob('etagb',{n:'Etagenbett',so:1,inn:1,hp:6,tl:'axe',dr:[['stoff',2,4],['holz',1,3]]});
ob('probe',{n:'Probenbehälter',so:1,inn:2,hp:4,tl:'pick',dr:[['flasche',1,2],['schrott',1,3]],lt:[44,'#6dffa0']});
// Festung der Plünderer. Immer nur anhängen
ob('fwand',{n:'Festungswand',so:1,wall:1,opq:1,use:'fest',fw:1,hp:300});
ob('ftor',{n:'Festungstor',so:1,wall:1,opq:1,use:'fest',fw:1,hp:420});
ob('ftoro',{n:'Offenes Tor'});
ob('fkiste',{n:'Beutekiste',so:1,inn:1,box:'fest',once:1,lt:[24,'#ffcf5a']});
ob('fturm',{n:'Geschütz der Plünderer',so:1,inn:3,hp:18,tl:'pick',dr:[['teile',1,3],['schrott',6,10]],lt:[26,'#ff5a4a']});
ob('fbett',{n:'Feldbett',flat:1});
ob('ffahne',{n:'Fahne der Plünderer',so:1,inn:6});
ob('meteor',{n:'Meteorit',so:1,inn:1,hp:46,tl:'pick',dr:[['leg',2,3],['titan',3,6],['gold',2,4]],re:9e5,lt:[52,'#8fd0ff'],pulse:1});
ob('pzwrack',{n:'Panzerwrack',so:1,inn:0,big:1,box:'panzer',once:1});
ob('stahlo',{n:'Aufgesprengter Tresor',so:1,inn:0,box:'stahl',once:1});
// Strom
ob('akku',{n:'Stromkasten',so:1,inn:1,hp:260,bd:{metall:6,teile:3},st:1,el:1,use:'akku',d:'Speichert Strom und versorgt alles im Umkreis von 9 Feldern. Bau ihn zuerst.'});
ob('windrad',{n:'Windrad',so:1,inn:4,hp:240,bd:{metall:8,holz:10,stoff:6},st:1,el:1,big:1,d:'Macht Tag und Nacht Strom, je nach Wind.'});
ob('solar',{n:'Solarplatte',so:1,inn:2,hp:140,bd:{metall:6,teile:3},st:1,el:1,d:'Macht am Tag viel Strom, nachts keinen.'});
ob('lampe',{n:'Lampe',so:1,inn:6,hp:80,bd:{metall:2,teile:1},st:1,el:1,d:'Geht nachts von selbst an. Leuchtet weiter als ein Feuer und schwächt Infizierte.'});
ob('lampea',{n:'Lampe',so:1,inn:6,hp:80,bd:{metall:2,teile:1},st:1,el:1,lt:[128,'#fff0c4']});
ob('spule',{n:'Spulengeschütz',so:1,inn:3,hp:260,bd:{metall:14,teile:5},st:1,el:1,d:'Schießt Blitze, die auf einen zweiten Gegner überspringen. Braucht keine Kugeln, nur Strom.'});
ob('ezaun',{n:'Elektrozaun',so:1,inn:1,hp:600,bd:{metall:3,teile:1},st:1,el:1,d:'Wer daraufschlägt, bekommt einen Stromschlag.'});
// Überfälle
MOB.spzr={n:'Spähpanzer',hp:900,dmg:26,sp:44,r:14,see:235,hv:1,big:1,fo:4,dr:[['schrott',1,16,26]]};
MOB.sprenger={n:'Sprenger',hp:52,dmg:9,sp:40,r:5,atk:1.2,see:130,mensch:1,dr:[['pulver',1,3,5],['spreng',.3,1,1],['stoff',.5,1,3]]};
MOB.chef={n:'Anführer',hp:260,dmg:11,sp:34,r:6,atk:2.2,see:165,rng:115,mensch:1,hv:1,dr:[['kugel',1,14,22],['medkit',1,1,1]]};
ob('versteck',{n:'Versteck der Plünderer',so:1,inn:1,box:'own',lt:[40,'#ff9a42']});
// Anzahl mit richtiger Mehrzahl: „1 Verband“, „3 Verbände“; Stoffe wie Holz bleiben gleich
function mzahl(q,n){return q+' '+(q===1?n:({Verband:'Verbände',Granate:'Granaten',Pfeil:'Pfeile',Rakete:'Raketen',Hacke:'Hacken',Axt:'Äxte',Pistole:'Pistolen',Schlafsack:'Schlafsäcke'}[n]||n))}
