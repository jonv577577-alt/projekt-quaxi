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

// Der Koloss: ein infizierter Hüne vom Schrottplatz. Vergittertes Gesicht, Kotflügel als Schulterpanzer, Joch und Ketten statt Hörnern
Object.assign(BOSS3.W.koloss,{rt:[.98,.84,.74],gl:[1,.3,.1,0],t:[['k5.kaefig',4],['k5.joch',3],['k5.blech',5],['k5.blech',8,1],['k5.platte',2],['koloss.kette',6],['koloss.kette',9,1]],g:['k5.blick',4]});
// Der Brandmeister: verkohlter Hitzeschutzanzug, Gasflaschen auf dem Rücken, Flammenlanze
Object.assign(BOSS3.W.fuerst,{set:'jacke',rt:[.62,.6,.58],gl:[1.6,.5,.1,.07],t:[['k5.haube',4],['k5.polster',5],['k5.polster',8,1],['k5.flaschen',2],['boss.gurt',0]],g:['k5.scheibe',4],wf:'k5.lanze'});
PAL.fuerst=Object.assign({},PAL.fuerst||PAL.boss||{},{coat:'#8b8980',coat2:'#5f5d56',coat3:'#a9a69a',belt:'#3a2b1e',pants:'#6b6962',pants2:'#4a4842',boot:'#1c1a18'});
{const R1='#6e3d24',ST='#5b5f61',DU='#3c3f41';Object.assign(WAF.M,{
  'k5.kaefig':({rohr,umr,kug})=>{const y0=-.07,y1=.19;for(const[y,r]of[[y1-.02,.115],[.09,.142],[-.01,.142],[y0,.125]])for(let i=0;i<14;i++){const a=i/14*TAU,b=(i+1)/14*TAU;rohr([Math.cos(a)*r*.92,y,Math.sin(a)*r+.012],[Math.cos(b)*r*.92,y,Math.sin(b)*r+.012],.0085,.0085,1,i%4?DU:R1,8)}
   for(let i=0;i<7;i++){const a=.35+i/6*(Math.PI-.7),c=Math.cos(a),s=Math.sin(a);rohr([c*.115,y0,s*.125+.012],[c*.131,.03,s*.143+.012],.0075,.0075,1,i%3?ST:R1,7);rohr([c*.131,.03,s*.143+.012],[c*.106,y1-.02,s*.115+.012],.0075,.0075,1,i%3?ST:R1,7)}
   umr([[-.13,.2],[.09,.2],[.12,.175],[.1,.165],[-.13,.165],[-.16,.1],[-.17,.1]],-.09,.09,1,DU,.008);umr([[-.15,.17],[-.165,-.06],[-.145,-.06],[-.13,.17]],-.1,.1,1,R1,.008);for(const s of[-1,1])rohr([s*.12,.05,.0],[s*.15,.05,.0],.022,.018,2,'#8a857c',10)},
  'k5.joch':({rohr,umr})=>{rohr([0,-.07,0],[0,.0,.01],.172,.158,1,DU,24);rohr([0,-.075,0],[0,-.06,0],.18,.18,2,'#77736b',24);rohr([0,-.004,.01],[0,.008,.01],.164,.164,2,'#77736b',24);for(const s of[-1,1]){umr([[-.03,-.06],[.03,-.06],[.03,-.0],[-.03,-.0]],s*.165-.02,s*.165+.02,1,R1,.006);rohr([s*.19,-.03,0],[s*.215,-.03,0],.016,.016,2,'#9a948a',8)}rohr([.02,-.045,.17],[.02,-.045,.2],.026,.026,2,'#8a7a4a',14)},
  'k5.blech':({umr,rohr})=>{const L=[[-.17,-.13],[-.165,-.02,.04],[-.1,.075,.05],[.0,.105,.05],[.1,.075,.05],[.165,-.02,.04],[.17,-.13],[.15,-.13],[.145,-.02,.04],[.088,.057,.05],[0,.085,.05],[-.088,.057,.05],[-.145,-.02,.04],[-.15,-.13]];umr(L,-.045,.135,4,'#7d2a20',.006);umr(L.map(q=>[q[0]*1.03,q[1]*1.03-.003,...q.slice(2)]),.118,.142,1,R1,.004);umr(L.map(q=>[q[0]*1.02,q[1]*1.02,...q.slice(2)]),-.05,-.032,1,ST,.004);for(const[x,y]of[[-.1,.09],[.1,.09],[0,.115]])for(const z of[-.02,.1])rohr([z,y-.03,x],[z,y+.012,x],.009,.007,2,'#aab0b5',7);rohr([.09,-.05,.15],[.09,-.05,.172],.034,.036,2,'#c9c4b4',16);rohr([.09,-.05,.17],[.09,-.05,.176],.03,.03,1,'#c98a2c',16)},
  'k5.platte':({umr,rohr,band})=>{umr([[.16,-.14],[.235,-.1,.03],[.262,.06,.05],[.22,.2,.03],[.16,.2],[.2,.06],[.18,-.08]],-.15,.17,1,ST,.01,{s:5});umr([[.17,.02],[.268,.02],[.27,.045],[.172,.045]],-.155,.175,1,R1,.004);for(const s of[-1,1]){for(const y of[-.08,.15])rohr([s*.125,y,.18],[s*.125,y,.258-(y>0?.022:.0)],.011,.009,2,'#aab0b5',8);band([[.19,.2],[.1,.31],[-.05,.32],[-.19,.22]],.045,.012,3,'#3a2c22')}for(let i=0;i<9;i++)rohr([-.13+i*.034,.028+(i%2)*.012,.262],[-.112+i*.034,.036-(i%2)*.012,.268],.007,.007,2,'#8a8278',6)},
  'k5.blick':({kug})=>{for(const s of[-1,1])kug([s*.034,.055,.112],[.008,.0065,.008],1,'#b8a25a',undefined,8)},
  'k5.haube':({kug,umr,rohr})=>{kug([0,.075,.0],[.135,.16,.15],3,'#8f8d84',(a,h)=>1+Math.sin(a*6+h*7)*.018+Math.sin(a*3-h*9)*.014,26);rohr([0,-.11,.0],[0,-.03,.0],.165,.135,3,'#6d6b63',24);umr([[.1,.155],[.152,.14,.02],[.165,.08,.03],[.155,.0,.02],[.1,-.02]],-.1,.1,1,'#2b2a28',.012);for(const y of[-.045,-.02])rohr([0,y,.12],[0,y,.168],.03-.004*(y>-.03?1:0),.03,3,'#24211f',14);rohr([0,-.035,.16],[0,-.035,.19],.036,.034,1,'#3c3f41',16);rohr([.02,-.05,.17],[.12,-.16,.13],.016,.016,3,'#24211f',10);rohr([.12,-.16,.13],[.15,-.26,-.02],.016,.016,3,'#24211f',10)},
  'k5.scheibe':({umr})=>{umr([[.16,.128],[.1685,.122],[.1705,.08],[.1655,.03],[.158,.03]],-.082,.082,1,'#4a3008',.003);umr([[.1665,.118],[.1705,.11],[.1695,.1],[.166,.104]],-.07,.02,1,'#a87a2a',.001)},
  'k5.polster':({kug,umr,rohr})=>{kug([.03,.0,0],[.125,.105,.125],3,'#8b8980',(a,h)=>1+Math.sin(a*5+h*8)*.03,20);for(let i=0;i<3;i++){const y=.07-i*.045;rohr([.03,y,0],[.03,y+.014,0],.112+i*.012,.11+i*.012,3,i===1?'#b8892c':'#5f5d56',20)}},
  'k5.flaschen':({rohr,kug,umr})=>{for(const s of[-1,1]){const x=s*.085,z=-.25;rohr([x,-.2,z],[x,.2,z],.074,.074,4,s>0?'#8a2a1e':'#7a251b',20);kug([x,.2,z],[.074,.05,.074],4,'#8a2a1e',undefined,18);kug([x,-.2,z],[.074,.035,.074],4,'#5c1c14',undefined,18);rohr([x,.24,z],[x,.285,z],.018,.018,2,'#a8a294',10);rohr([x-.035,.285,z],[x+.035,.285,z],.013,.013,2,'#8a857c',8);for(const y of[-.1,.1])rohr([x,y,z],[x,y+.026,z],.0775,.0775,1,'#2b2a28',20)}umr([[-.19,-.16],[-.175,-.16],[-.175,.2],[-.19,.2]],-.12,.12,1,DU,.004);rohr([.085,.285,-.25],[.16,.2,-.16],.012,.012,3,'#1c1a18',8);rohr([.16,.2,-.16],[.215,.0,-.02],.012,.012,3,'#1c1a18',8)},
  'k5.lanze':({rohr,umr,kug})=>{rohr([0,-.36,0],[0,.62,0],.021,.021,1,'#4a4d4f',14);rohr([0,-.12,0],[0,.06,0],.03,.03,3,'#2b2622',14);rohr([0,.28,0],[0,.44,0],.032,.032,3,'#3a2c22',14);rohr([0,.62,0],[0,.8,0],.034,.05,1,'#2f3133',18);for(let i=0;i<4;i++)rohr([0,.65+i*.036,0],[0,.662+i*.036,0],.046+i*.003,.046+i*.003,2,'#6e6a62',18);rohr([0,.8,0],[0,.812,0],.052,.044,1,'#17120e',18);rohr([.05,.4,0],[.05,.78,0],.008,.008,2,'#a8752c',8);rohr([0,.4,0],[.05,.4,0],.009,.009,2,'#a8752c',8);umr([[.02,-.08],[.075,-.13],[.085,-.1],[.03,-.03]],-.012,.012,1,'#4a4d4f',.004);rohr([0,-.36,0],[-.03,-.52,.06],.014,.014,3,'#1c1a18',8)}})}
