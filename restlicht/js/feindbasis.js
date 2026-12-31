// Restlicht: Baugebiet um den Werkzeugschrank und fremde Basen zum Raiden.
// Eine fremde Basis besteht aus denselben Teilen wie die eigene. Schlösser halten, also braucht es Sprengstoff. Ist ihr Werkzeugschrank zerstört, darf man dort bauen und sie übernehmen.
// S.fba={x,y Mitte, n Nummer, t, ci Schrank, k:[Kisten], alt:[[Feld,Boden,Objekt vorher,Objekt gesetzt]], w:[[Art,x,y]] lebende Wachen, g entdeckt, tc Schrank zerstört, leer}
'use strict';
const FBP=[
 ['WWWWWWWWW','WKK.W..CW','WK..d..2W','WWWWWWdWW','WR..W...W','WO..d.1.W','Wb..WWDWW','W.L.W...W','WWWWWWDWW'],
 ['WWWWWWWWW','WC.WK.K.W','W..W..3.W','WW.WW.WWW','WWdWWdWWW','W...1...W','WR.L..b.W','WO..WWDWW','WWWWWWDWW'],
 ['WWWWWWWWW','WK.K.W.CW','W..3.d..W','WW.WW.WWW','WR....2.W','WO.WWWWWW','WWdW....W','W..D..1.W','WDWWWWWWW']];
const FBR=14,FBC={s:null,m:null};let fbT=0;
const fbSet=()=>{const f=S&&S.fba;if(!f)return null;if(FBC.s!==f){FBC.s=f;FBC.m=new Set(f.alt.filter(a=>a[3]).map(a=>a[0]))}return FBC.m};
// Gehört das Feld (noch) den anderen?
function fbEig(i,z=Z){const m=fbSet();return!!m&&z===S.over&&m.has(i)&&!S.in&&!S.wo}
const fbGebiet=(x,y)=>S.fba&&!S.fba.tc&&!S.in&&!S.wo&&hyp(S.fba.x-x,S.fba.y-y)<=FBR;
// Eigenes, bezahltes Baugebiet: Dort taucht nichts aus dem Nichts auf
function wsGeb(x,y){if(!S||S.in||S.wo)return false;for(const w of schraenke())if(hyp(w.x-x,w.y-y)<=WSR){const a=wsTag(w);if(a&&a.ok)return true}return false}
function fbTuer(i){if(!fbEig(i))return false;SND.fx('lock');say('Codeschloss. Hier hilft nur Sprengstoff.');fbAlarm();return true}
function fbAlarm(){const f=S.fba;if(!f||f.al)return;f.al=1;for(const e of E)if(e.fbw)e.st='chase'}
const FBID=(k,n)=>({W:n>5?'wall4':n>1?'wall3':'wall2',D:n>2?'stuer':'btuer',d:n>4?'stuer':n>0?'btuer':'door',K:'chest',C:'wschr',R:'ofen',O:'bench2',b:'fbett',L:'lampr',T:'fturm'})[k];
function fbBau(px=tx(P.x),py=tx(P.y)){const z=S.over,W=z.w;if(S.fba||!z.kf||S.in||S.wo)return null;return onZ(z,()=>{const eigen=[];for(const i of besL(z))if(O[z.o[i]]?.st)eigen.push([i%W,i/W|0]);
  for(let t=0;t<1600;t++){const a=Math.random()*TAU,r=48+Math.random()*(62+t*.12),x=Math.round(px+Math.cos(a)*r),y=Math.round(py+Math.sin(a)*r);if(x<30||y<30||x>W-30||y>z.h-30)continue;if(z.poi.some(p=>hyp(p.x-x,p.y-y)<p.r+10)||S.fst&&hyp(S.fst.x-x,S.fst.y-y)<30||eigen.some(e=>hyp(e[0]-x,e[1]-y)<28))continue;
    let ok=1;for(let b=-6;b<7&&ok;b++)for(let c=-6;c<7;c++){const i=idx(x+c,y+b),o=O[z.o[i]];if(![G.GRASS,G.DIRT,G.FOREST,G.SAND].includes(z.g[i])||o&&(o.st||o.box||o.use||o.wall)||S.fl&&S.fl[i]!=null){ok=0;break}}if(!ok||!zuFuss(idx(x,y+6),idx(px,py))&&t<1200)continue;
    const n=S.st.fbraid||0,pl=FBP[(n+S.seed)%FBP.length],sp=Math.random()<.5,f={x,y,n,t:S.t,ci:-1,k:[],alt:[],w:[]},weg=new Map((z.gone||[]).map(e=>[e[0],e[1]]));
    const setz=(X,Y,id,g)=>{const i=idx(X,Y);f.alt.push([i,z.g[i],O[z.o[i]]?.id||weg.get(i)||0,id||0]);z.o[i]=id?OID[id]:0;delete z.hp[i];delete z.box[i];delete z.bt[i];if(g!=null)z.g[i]=g;REN.dirty(i);return i};
    for(let b=-6;b<7;b++)for(let c=-6;c<7;c++)if(Math.max(Math.abs(b),Math.abs(c))>4)setz(x+c,y+b,0,Math.random()<.55?G.DIRT:null);
    for(let b=0;b<9;b++)for(let c=0;c<9;c++){const k=pl[b][sp?8-c:c],X=x-4+c,Y=y-4+b,id=FBID(k,n),i=setz(X,Y,id,G.WOOD);if(k==='C'){f.ci=i;z.box[i]=[{i:'holz',q:40+n*15},{i:'stein',q:40+n*20},{i:'schrott',q:15+n*6}];if(n>1)z.box[i].push({i:'hqm',q:2+n})}else if(k==='K')f.k.push(i);else if(k==='R'||k==='O')z.box[i]=k==='R'?[{i:'metall',q:6+n*3}]:z.box[i];if('123'.includes(k))f.w.push([['pluend','schuetze','chef'][k-1],X,Y])}
    f.k.forEach((i,j)=>z.box[i]=rollLoot(j===0?'fest':'waffk',RNG(Math.random()*2**31|0)));
    const T_=(c,b)=>setz(x+c,y+b,'fturm');T_(-6,6);if(n>1)T_(6,-6);if(n>3)T_(6,6);f.w.push(['pluend',x-2,y+6],['schuetze',x+3,y+6]);if(n>2)f.w.push(['schuetze',x,y-6]);if(n>4)f.w.push(['pluend',x-6,y]);
    const g=new Set(f.alt.map(e=>e[0]));z.gone=(z.gone||[]).filter(e=>!g.has(e[0]));S.fba=f;z.live=buildLights();FLOW.t=0;REN.map=null;REN.lit.clear();drT=0;return f}return null})}
// Abbau, wenn niemand hinsieht. Was der Spieler dort selbst hingestellt hat, bleibt stehen
function fbWeg(){const f=S.fba,z=S.over;if(!f)return;onZ(z,()=>{for(const[i,g,o,id]of[...f.alt].reverse()){const d=O[z.o[i]];if(S.fl&&S.fl[i]!=null||d&&d.st&&d.id!==id&&d.offen!==id&&!(id==='ofen'&&d.id==='ofena'))continue;z.g[i]=g;z.o[i]=o&&OID[o]?OID[o]:0;for(const k of['hp','box','bt'])delete z[k][i];REN.dirty(i)}S.fba=null;z.live=buildLights();FLOW.t=0;REN.map=null;REN.lit.clear();drT=0});for(const e of E)if(e.fbw)e.gone=1}
const FBH=['Osten','Südosten','Süden','Südwesten','Westen','Nordwesten','Norden','Nordosten'];
function fbTakt(dt){if(S.in||S.wo||S.tp||S.gast||NET.n)return;const f=S.fba;if(f&&!S.fz)festNah2(f,dt);if((fbT-=dt)>0)return;fbT=.9;const d=dayNo();
  if(!f){if(!S.over.kf&&d>=4&&d>=(S.fbaN||0)&&frac()>.3&&frac()<.66){const b=fbBau();if(b){UI.big('Jemand baut in der Nähe',`Im ${FBH[Math.round(Math.atan2(b.y*T-P.y,b.x*T-P.x)/TAU*8+8)%8]} steht eine fremde Basis`);SND.fx('horn');SAVE.now(S)}else S.fbaN=d+1}return}
  const z=S.over,q=hyp(f.x*T-P.x,f.y*T-P.y);
  if(!f.tc&&O[z.o[f.ci]]?.id!=='wschr'){f.tc=1;f.t=S.t;UI.big('Werkzeugschrank zerstört','Das Gebiet ist frei. Stell deinen eigenen auf, dann gehört die Basis dir');SND.fx('quest');xp(30);SAVE.now(S)}
  // Eigener Schrank im Haus: übernommen, alles darin zählt jetzt als selbst gebaut
  if(f.tc&&schraenkeRoh(f)){for(const e of E)if(e.fbw)e.fbw=null;for(const[i,,,id]of f.alt)if(id&&z.g[i]===G.WOOD)(S.fl=S.fl||{})[i]??=G.GRASS;S.fba=null;S.fbaN=d+3;S.st.fbmein=(S.st.fbmein||0)+1;UI.big('Basis übernommen','Sie gehört jetzt dir');xp(60);drT=0;SAVE.now(S);return}
  if(!f.leer&&f.k.every(i=>O[z.o[i]]?.id!=='chest'||!(z.box[i]||[]).length)){f.leer=1;f.t=S.t;S.st.fbraid=(S.st.fbraid||0)+1;xp(90);SND.fx('quest');UI.big('Basis geraidet','Die Beute gehört dir');quest();SAVE.now(S)}
  if(q>640&&!UI.p&&S.t>f.t+(f.leer?1.5:7)){fbWeg();S.fbaN=d+(f.leer?3:2);SAVE.now(S);return}
  if(q<290&&!f.g){f.g=1;UI.big('Fremde Basis',cnt('c4')||cnt('spreng')||cnt('rakete')?'Such die schwächste Stelle bis zum Schrank':'Türen und Wände brauchen Sprengstoff');SAVE.now(S)}
  if(q<270&&f.w.length&&!E.some(e=>e.fbw))for(const w of f.w){const e=spawn(w[0],w[1]*T+8,w[2]*T+8);e.fbw=w;e.hp=e.max=Math.round(e.max*(1.3+Math.min(6,f.n)*.12));if(f.al)e.st='chase'}}
const schraenkeRoh=f=>{const z=S.over;for(let b=-6;b<7;b++)for(let a=-6;a<7;a++){const i=(f.y+b)*z.w+f.x+a;if(O[z.o[i]]?.id==='wschr')return true}return false};
// Geschütze der fremden Basis schießen wie die der Festung
function festNah2(f,dt){const s=S.fst;S.fst=f;const k=f.kn;f.kn=0;f.y+=4;try{festNah(f,dt)}finally{f.y-=4;f.kn=k;S.fst=s}}
{const u0=update;update=function(dt){u0(dt);if(!dead)fbTakt(dt)};
 const t0=festTot;festTot=function(e){const f=S.fba;if(e.fbw&&f){f.w=f.w.filter(w=>w!==e.fbw);fbAlarm();if(!f.w.length)UI.toast('Alle Verteidiger besiegt')}return t0(e)};
 const g0=ghost;ghost=function(){const r=g0();if(r&&build&&!S.in&&!S.wo){if(build.id==='x'){if(fbEig(r.i)){r.ok=false;r.why='Das gehört dir nicht'}}else if(fbGebiet(r.x,r.y)){r.ok=false;r.why='Fremdes Baugebiet'}}return r};
 const h0=hamZiel;hamZiel=function(){const r=h0();return r&&fbEig(r.i)?null:r};
 const p0=weltPfeile;weltPfeile=function(l){p0(l);if(!Z.lvl&&!S.wo&&S.fba&&S.fba.g&&!S.fba.leer)l.push({x:S.fba.x*16+8,y:S.fba.y*16+8,c:'#ff9a5a',n:'Fremde Basis'})};
 const k0=SPG.bum;SPG.bum=function(k,x,y,...r){if(S.fba&&hyp(S.fba.x*T-x,S.fba.y*T-y)<180)fbAlarm();return k0.call(this,k,x,y,...r)};
 // Beim Bauen zeigen Pfosten am Boden, wo das eigene Gebiet endet: grün geschützt, rot fremd
 const e0=EGO.geist;EGO.geist=function(...a){const r=e0.apply(this,a);this.gebiet();return r};EGO.gebiet=function(){if(build&&!S.in&&!S.wo&&!S.fz){const K=(x,y,R,c)=>{const n=Math.round(R*5);for(let k=0;k<n;k++){const w=k/n*TAU,X=x+.5+Math.cos(w)*R,Y=y+.5+Math.sin(w)*R;if(hyp(X-P.x/T,Y-P.y/T)<22)this.wuerfel(X,.03,Y,.05,.06,.62,-w,c,'wl')}};
   for(const w of schraenke()){const t=wsTag(w);if(!w.f&&hyp(w.x-P.x/T,w.y-P.y/T)<30)K(w.x,w.y,WSR,t&&t.ok?'#8fe06a':'#ffcf5a')}if(S.fba&&!S.fba.tc&&hyp(S.fba.x-P.x/T,S.fba.y-P.y/T)<34)K(S.fba.x,S.fba.y,FBR,'#ff6a4a')}}}
