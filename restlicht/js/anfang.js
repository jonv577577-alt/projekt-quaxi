// Restlicht: Der erste Tag. Kurzer Auftakt, dann eine frische Spur im Wald: Rauch, ein verlassenes Lager, ein Zettel, vier Wände vor der Nacht.
// S.an = {s:Schritt, i:Koffer, f:Feuer, t:Spielzeit des Schritts}. Nur neue Inseln haben es, alte Stände bleiben unberührt.
'use strict';
const ANW=()=>{const b=S.st.built;return Math.min(4,(b.wall1||0)+(b.wall2||0)+(b.wall3||0))+Math.min(1,(b.door||0)+(b.door2||0))};
const ANF=[null,
  ['Folge dem Rauch',()=>[0,1],'Der weiße Pfeil zeigt dir den Weg'],
  ['Öffne den Koffer im Lager',()=>[0,1],'Wer hier war, ist noch nicht lange weg'],
  ['Baue 4 Wände und eine Tür',()=>[ANW(),5],'Am besten um deinen Schlafsack herum'],
  ['Entdecke 3 Orte in der Nähe',()=>[(S.st.orte||0)-(S.an.o??(S.st.orte||0)),3],'Folge dem Pfeil. Vor der Dunkelheit wieder daheim sein!'],
  ['Überlebe die erste Nacht',()=>[S.st.dawn||0,1],'Ab Mitternacht kannst du im Schlafsack bis zum Morgen schlafen']];
// Was oben links steht: solange die erste Nacht das Ziel ist, führt der erste Tag
function anZiel(q){const a=S.an;return a&&a.s>0&&!S.wo&&!S.in&&q&&q[0].startsWith('Überlebe die erste')?ANF[a.s]||q:q}
// Nächster kleiner Ort, den man noch nicht kennt
const anOrt=()=>(S.over.fo||[]).filter(f=>!f.s).sort((a,b)=>hyp(a.x*T-P.x,a.y*T-P.y)-hyp(b.x*T-P.x,b.y*T-P.y))[0];
const anPfeil=()=>S.an&&!S.wo&&!S.in&&S.an.s===4&&anO?[{x:anO.x*T+8,y:anO.y*T+8,c:'#ffffff',n:FO[anO.k].n}]:S.an&&!S.wo&&!S.in&&(S.an.s===1||S.an.s===2)?[{x:S.an.i%S.over.w*T+8,y:(S.an.i/S.over.w|0)*T+8,c:'#ffffff',n:'Rauch'}]:[];
function anSchritt(s){S.an.s=s;S.an.t=S.play;UI.dirty=1;SAVE.now(S)}
function anLager(){return onZ(S.over,()=>{const px=tx(P.x),py=tx(P.y);for(let t=0;t<700;t++){const a=Math.random()*TAU,r=17+Math.random()*(t<350?8:16),x=Math.round(px+Math.cos(a)*r),y=Math.round(py+Math.sin(a)*r);if(x<8||y<8||x>Z.w-9||y>Z.h-9||Z.poi.some(p=>p.k!=='start'&&hyp(p.x-x,p.y-y)<p.r+5)||(Z.fo||[]).some(p=>hyp(p.x-x,p.y-y)<11))continue;
  if(t<450){let f=1;for(let k=1;k<r&&f;k++){const i=idx(Math.round(px+(x-px)*k/r),Math.round(py+(y-py)*k/r)),o=O[Z.o[i]];if(Z.g[i]===G.WATER||o&&o.so&&o.inn===undefined&&!o.big)f=0}if(!f)continue}
  let ok=1;for(let b=-2;b<3&&ok;b++)for(let c=-2;c<3;c++){const i=idx(x+c,y+b),o=O[Z.o[i]];if(o&&(o.st||o.box||o.use||o.wall)||![G.GRASS,G.DIRT,G.FOREST].includes(Z.g[i])||S.fl&&S.fl[i]!=null){ok=0;break}}
  if(!ok||!zuFussIn(Z,idx(x,y+2),idx(px,py)))continue;
  const leg=(c,b,id)=>{const i=idx(x+c,y+b);Z.o[i]=id?OID[id]:0;delete Z.hp[i];delete Z.box[i];return i};for(let b=-2;b<3;b++)for(let c=-2;c<3;c++){leg(c,b,0);if(Math.abs(b)+Math.abs(c)<4)setGround(idx(x+c,y+b),G.DIRT)}
  for(let b=3;b<6;b++)for(let c=-2;c<3;c++){const o=O[Z.o[idx(x+c,y+b)]];if(o&&o.big&&!o.st&&!o.box&&!o.use)leg(c,b,0)}
  Z.gone=Z.gone.filter(e=>Math.abs(e[0]%Z.w-x)>2||(e[0]/Z.w|0)<y-2||(e[0]/Z.w|0)>y+5);
  leg(-1,-1,'kzelt');const f=leg(0,1,'lagerf'),i=leg(1,-1,'koff');Z.box[i]=[{i:'bogen',q:1},{i:'pfeil',q:16},{i:'verband',q:2},{i:'dose',q:2},{i:'holz',q:16}];setObj(f,'lagerf');
  S.an.i=i;S.an.f=f;return 1}return 0})}
let anT=0,anR=0,anO=null;
function anfangTakt(dt){const a=S.an;if(!a||S.tp||S.wo||a.s>5)return;
  // Rauchsäule über dem Lager, solange es niemand gefunden hat und auch danach, wenn man in der Nähe ist
  if(a.f&&a.s<4&&!S.in&&(anR-=dt)<=0){anR=.22;const x=a.f%S.over.w*T+8,y=(a.f/S.over.w|0)*T+2;if(hyp(x-P.x,y-P.y)<240)wolke(x+Math.random()*4-2,y,'#c9c4ba',{vx:7+Math.random()*5,vy:-62,g:1+Math.random()*.5,l:3,a:.55})}
  if((anT-=dt)>0||dead)return;anT=.4;
  if(S.st.dawn){anSchritt(6);return}
  if(a.s===4){anO=!S.in&&!S.fz?anOrt():null;if(a.o==null)a.o=S.st.orte||0;if((S.st.orte||0)-a.o>=3)add('stoff',4);if((S.st.orte||0)-a.o>=3||isNight()||!anOrt())anSchritt(5);else UI.dirty=1;return}
  if(a.s===0){if(S.in||S.fz||isNight()||!(S.q>=5||S.play>200))return;if(!anLager()){anSchritt(3);return}anSchritt(1);UI.big('Rauch über den Bäumen','Da hat jemand ein Feuer gemacht');SND.fx('dawn');return}
  if(a.s===1&&!S.in&&hyp(a.i%S.over.w*T+8-P.x,(a.i/S.over.w|0)*T+8-P.y)<62){anSchritt(2);say('Das Feuer brennt noch. Niemand da.');
    onZ(S.over,()=>{for(const[c,b]of[[4,1],[-4,2],[4,-3],[-4,-3]]){const i=idx(a.i%Z.w+c,(a.i/Z.w|0)+b);if(!Z.o[i]&&Z.g[i]!==G.WATER){const e=spawn('schlurf',i%Z.w*T+8,(i/Z.w|0)*T+8);e.schl=0;break}}})}
  if((a.s===1||a.s===2)&&isNight()){anSchritt(5);return}
  if(a.s===3){if(ANW()>=5){add('verband',2);add('stoff',4);xp(12);SND.fx('quest');UI.done('Baue 4 Wände und eine Tür');anSchritt(4)}else if(isNight())anSchritt(5)}}
{const o0=openBox;openBox=function(i,o){o0(i,o);const a=S.an;if(a&&a.i===i&&(a.s===1||a.s===2)&&!S.in&&!S.wo){anSchritt(3);SND.fx('quest');setTimeout(()=>{if(S&&S.an===a&&!dead)UI.big('Ein Zettel','„Sie kommen, wenn es dunkel wird. Bau dir Wände.“')},UI.p?60:0)}}}
// Auftakt: drei Zeilen auf Schwarz, dann schlägt man die Augen auf. Steuern geht sofort.
function auftakt(){const d=$('vor');if(!d)return;d.hidden=false;d.classList.remove('an');void d.offsetWidth;d.classList.add('an');clearTimeout(auftakt.t);auftakt.t=setTimeout(()=>{d.hidden=true},6200)}
