// Restlicht: Warnt rechtzeitig vor Durst, Hunger, Strahlung und Kälte, immer mit dem, was gerade hilft. Nach dem Tod steht da, was beim nächsten Mal hilft.
'use strict';
const MAHN={t:0,s:{},
 // Nächstes trinkbares Wasser als Himmelsrichtung. Ringe von innen nach außen, jedes zweite Feld reicht
 bach(){if(S.in||S.wo)return'';const z=S.over,X=tx(P.x),Y=tx(P.y),ist=(x,y)=>x>=0&&y>=0&&x<z.w&&y<z.o.length/z.w&&z.g[y*z.w+x]===G.WATER&&!salzig(y*z.w+x);
  for(let r=2;r<=140;r+=2)for(let k=-r;k<=r;k+=2)for(const[a,b]of[[k,-r],[k,r],[-r,k],[r,k]])if(ist(X+a,Y+b))return r<8?'Süßwasser ist gleich nebenan':'Süßwasser findest du im '+FBH[Math.round(Math.atan2(b,a)/(Math.PI/4))+8&7];return''},
 hat(k){return P.inv.some(e=>e&&I[e.i].k==='eat'&&I[e.i][k]>0&&!I[e.i].roh&&!(I[e.i].h<0))},
 durst(){if(this.hat('w'))return'Trink etwas, du hast noch was dabei.';if(cnt('rohw'))return'Koch dein Wasser am Lagerfeuer ab, dann ist es sicher.';const b=this.bach();return b?b+'.':'Durchsuche Kisten nach Wasser oder iss Beeren.'},
 hunger(){if(this.hat('f'))return'Iss etwas, du hast noch was dabei.';if(cnt('fleisch'))return'Brate dein Fleisch am Lagerfeuer.';return'Pflück Beeren, jag ein Tier oder durchsuche Kisten.'},
 // Stufe 0 gut, 1 bald, 2 gefährlich. Gemeldet wird nur, wenn es schlimmer wird
 stufe(k,v,a,b,luft){const s=this.s,n=v>=b?2:v>=a?1:0,o=s[k]||0;if(n>o){s[k]=n;return n}if(n<o&&v<(o>1?b:a)-luft)s[k]=n;return 0},
 takt(dt){if((this.t-=dt)>0)return;this.t=1;if(!S||dead||S.tp)return;if(this.g!==S.gid){this.g=S.gid;this.s={}}
  let n;
  if(n=this.stufe('w',100-P.water,75,92,6))return UI.toast((n>1?'Du verdurstest! ':'Du hast Durst. ')+this.durst());
  if(n=this.stufe('f',100-P.food,75,92,6))return UI.toast((n>1?'Du verhungerst! ':'Du hast Hunger. ')+this.hunger());
  if(n=this.stufe('r',P.rad||0,28,42,10))return UI.toast((n>1?'Die Strahlung verletzt dich! ':'Die Strahlung steigt. ')+(cnt('jod')?'Nimm eine Jodtablette'+(STRL.an>0?' und geh nach '+STRL.raus()+' vom Kraftwerk weg.':'.'):STRL.an>0?'Geh nach '+STRL.raus()+', weg vom Kraftwerk, dann lässt sie nach.':'Bleib weg vom Kraftwerk, dann lässt sie nach.'));
  if(S.t>1.6&&S.kn!==dayNo()&&frac()>.69&&frac()<.76&&!S.in&&!S.wo&&dayNo()%5){S.kn=dayNo();if((P.nass||0)>20||waermeK()<.3)return UI.toast((P.nass||0)>20?'Die Nacht wird kalt und du bist nass. Trockne dich am Feuer oder unter einem Dach.':'Die Nacht wird kalt. Bleib trocken und nah am Feuer. Kleidung aus Stoff hält warm.')}
  n=this.stufe('k',P.cold||0,46,85,12);if(n===1&&P.nass>30)return UI.toast('Du kühlst aus, weil du nass bist. '+(cnt('holz')>5?'Mach ein Feuer oder geh unter ein Dach.':'Geh unter ein Dach oder ans Feuer.'));if(n>1)return UI.toast('Du erfrierst! '+(P.nass>30?'Du bist nass. ':'')+'Mach Feuer, zieh dich warm an oder geh in ein Haus.')},
 RAT:{Durst:'Nimm auf jede Tour Wasser mit. Aus Bächen und Seen kannst du trinken, abgekocht ist es sicher.',Hunger:'Beeren und gebratenes Fleisch reichen für den Anfang. Leg dir in der Kiste einen Vorrat an.','Kälte':'Nachts und in Nässe kühlst du aus. Feuer, warme Kleidung oder ein Dach halten dich am Leben.',Strahlung:'Am Kraftwerk hältst du es ohne Schutzanzug nur kurz aus. Jodtabletten senken die Strahlung.',Verblutet:'Hab immer einen Verband dabei. Er stoppt die Blutung sofort.',Giftgas:'Lauf aus der gelben Wolke, statt darin zu kämpfen.',Ertrinken:'Tauch auf, bevor die Luft ausgeht.',Sturz:'Spring nicht von hohen Dächern. Eine Leiter oder ein Fallschirm bringt dich sicher runter.'},
 /* Zweimal kurz nacheinander am selben Gegner: nicht wieder zum Rucksack schicken */
 tote(w){const l=this.l;this.dop=!!l&&l.g===S.gid&&l.w===w&&S.play-l.t<240;this.l={w,t:S.play,g:S.gid};if(w===pzWer&&S.pz){/* Er zieht weiter: Zeit, den Rucksack zu holen */S.pz.fr=+(S.t+1).toFixed(3);for(const e of E)if(e.k==='spzr')e.gone=1}if(typeof PHB==='object'&&PHB&&w===PHN&&PHB.st!=='sturz')phWeg(PHB)},
 rat(w){return this.dop?'Lass den Rucksack erst einmal liegen. Mach dir neue Werkzeuge und komm besser vorbereitet wieder.':this.RAT[w]||(/^(ein|eine|der|die|das) /i.test(w)?'Du musst nicht jeden Kampf annehmen: Weglaufen, eine Tür dazwischen bringen oder aus der Ferne angreifen.':'')}};
{const u0=update;update=function(dt){u0(dt);MAHN.takt(dt)};
 const d0=UI.dialog;UI.dialog=function(t,h,...r){if(t==='Du bist gestorben'&&MAHN.w){const q=MAHN.rat(MAHN.w);MAHN.w='';if(q)h=h.replace('</p>','</p><p><b>Beim nächsten Mal:</b> '+q+'</p>')}return d0.call(this,t,h,...r)};
 const e0=UI.death;UI.death=function(w,n){MAHN.w=String(w);MAHN.s={};MAHN.tote(MAHN.w);return e0.call(this,w,n)}}
