// Restlicht: Bodenständig. Wo früher Fabelwesen und Zauberklingen waren, stehen jetzt Tiere, Menschen und echtes Werkzeug.
// Die Kennungen bleiben, damit alte Spielstände weiter gelten. Wirkungen, die es nicht geben kann, werden zu mehr Schaden.
'use strict';
{const um=(k,q,weg)=>{const o=I[k];if(!o)return;Object.assign(o,q);for(const w of weg||[])delete o[w]};
um('glut',{n:'Säbel',dmg:52,d:'Schwerer Reitersäbel. Schnell und mit viel Schwung.'},['burn','light']);
um('asche',{n:'Stoßdegen',dmg:70,d:'Lang und schmal. Aus der Waffenkammer im Vulkangebiet.'},['burn','light']);
um('tklinge',{n:'Langes Katana',dmg:62,d:'Aus der Tiefe der Mine. Die schärfste Klinge der Insel.'},['leech','light']);
um('obsk',{n:'Katana'});
um('stachel',{n:'Vergifteter Dolch',d:'Aus dem Lager der alten Bärin. Das Gift wirkt nach.'});
um('blutaxt',{n:'Brandaxt',dmg:70,d:'Schwere rote Feuerwehraxt. Wirft Gegner weit zurück.'},['leech']);
um('donner',{n:'Schrotflinte'});
um('leucht',{n:'Schwere Schutzweste',d:'58 % weniger Schaden, warm und leicht. Der Lohn des Leuchtturms.'});
um('waechter',{n:'Wärterrüstung',d:'48 % weniger Schaden. Die Schutzkleidung der Bunkerwache.'});
um('tpanz',{n:'Bergrettungspanzer',d:'62 % weniger Schaden. Stahlplatten auf dickem Leder.'});
um('tkrone',{n:'Grubenwart-Helm'});um('glutherz',{n:'Brennerdüse'});um('frostk',{n:'Kühlmittel'});
um('mondb',{n:'Schafgarbe',d:'Heilpflanze aus dem Wald. Für die Heiltinktur.'});um('msud',{n:'Heiltinktur'});
um('mondk',{n:'Glücksbringer'});um('windk',{n:'Laufmedaille'});um('kristall',{n:'Quarz',d:'Klarer Bergkristall. Für die Linse der Stirnlampe.'})}
// Der Grubenwart: ein schwerer Mann in Schutzkleidung statt eines Kristallwesens
RIESEN.hueter=['pg','helm',1.2];
BOSS3.W.hueter={set:'latz',b:[.04,.046,.036,.036],w:1.18,rt:[.92,.72,.5],gl:[1,.4,.1,0],t:[['boss.helm',4],['boss.schulter',5],['boss.schulter',8,1],['boss.gurt',0],['koloss.kette',6]],g:['boss.auge',4],wf:'brecher.keule'};
PAL.hueter=Object.assign({},PAL.boss||{},{coat:'#7a5a34',coat2:'#543c22',coat3:'#9a7848',belt:'#d8a22a'});
