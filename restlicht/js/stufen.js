// Restlicht: Ausbaustufen. Holz, Stein, Metall, Hochwertiges Metall für Wände, halbe Wände, Fenster, Treppen, Böden; Dächer folgen den Wänden.
// Wände wechseln das Objekt (wall1 bis wall4). Alles andere merkt sich die Stufe: z.bs[Feld]=Stufe des Objekts, z.sf[Feld]=Stufe des Bodens (2 bis 4, sonst Holz).
'use strict';
ob('wall4',{n:'Panzerwand',so:1,wall:1,hp:6400,bd:{hqm:4,metall:4},st:1,d:'Die stärkste Wand. Acht C4 oder fünfzehn Raketen braucht es, bis sie fällt.'});
{const i=BUILDS.indexOf('wall3');BUILDS.splice(i+1,0,'wall4');const g=BGRUPPEN.find(g=>g[0]==='Haus')[1];g.splice(g.indexOf('wall3')+1,0,'wall4')}
HOEHER.wall3='wall4';
const STN=['','Holz','Stein','Metall','HQ-Metall'],STKO={stair:[0,0,{stein:10},{metall:8},{hqm:4}],fenster:[0,0,{stein:6},{metall:5},{hqm:3}],halb:[0,0,{stein:4,holz:1},{metall:3},{hqm:2}],boden:[0,0,{stein:4},{metall:3},{hqm:2}],dach:[0,0,{stein:5},{metall:4},{hqm:2}]},STH=[1,1,2.2,5,10];
// Wie stark ist das Bauteil auf diesem Feld? 0 heißt: Hier gibt es keine Stufen.
const stufArt=o=>!o?'':/^wall\d$/.test(o.id)?'wand':o.id==='stair'||o.id==='fenster'?o.id:o.id==='halbw'||o.id==='halbs'?'halb':'';
function stufeB(z,i,boden){if(boden===2)return z.ds&&z.ds[i]||1;if(boden)return z.sf&&z.sf[i]||1;const o=O[z.o[i]],a=stufArt(o);return!a?0:a==='wand'?+o.id[4]:z.bs&&z.bs[i]||(o.id==='halbs'?2:1)}
const wandRang=(z,i,o)=>{const s=stufeB(z,i);return s?Math.min(3,s-1):o.id==='stuer'?2:o.id==='gtor'||o.id==='btuer'?1:0};
const eigenBoden=(z,i)=>z===S.over?!!(S.fl&&S.fl[i]!=null&&z.g[i]===G.WOOD):z.g[i]===G.WOOD&&!/^(stairo|lukeo?)$/.test(O[z.o[i]]?.id);
const stufKost=(z,i,t,boden)=>{const a=boden===2?'dach':boden?'boden':stufArt(O[z.o[i]]);return a==='wand'?O[OID['wall'+t]].bd:(STKO[a]||[])[t]};
function hebe(z,i,t,boden,still=0){const s=stufeB(z,i,boden),c=s&&s<t&&t<5&&stufKost(z,i,t,boden);if(!c||!can(c))return 0;pay(c);
  if(boden===2)(z.ds=z.ds||{})[i]=t;else if(boden)(z.sf=z.sf||{})[i]=t;else{const a=stufArt(O[z.o[i]]);delete z.hp[i];if(a==='wand'){onZ(z,()=>setObj(i,'wall'+t));S.st.built['wall'+t]=(S.st.built['wall'+t]||0)+1}else{if(O[z.o[i]].id==='halbw')onZ(z,()=>setObj(i,'halbs'));if(t>2||a!=='halb')(z.bs=z.bs||{})[i]=t}}
  if(z===Z)POP.push({x:(i%Z.w)*T+8,y:(i/Z.w|0)*T+8,z:S.fz,t:REN.t+still*.02,i,b:boden?1:0});if(still<5)burst((i%z.w)*T+8,(i/z.w|0)*T+4,[['#c9b796','#8a8883','#8f9ba4','#5b6b78'][t-1],'#e8e2d2'],10,45);S.st.ausb=(S.st.ausb||0)+1;return 1}
// Alles, was auf dieser Etage zusammenhängt: Wände, Fenster, Treppen und Böden
function stufHaus(z,i){const W=z.w,da=new Set([i]),q=[i],l=[],bau=j=>{const o=O[z.o[j]];return eigenBoden(z,j)||!!o&&o.st&&!!(o.wall||o.win||o.brst||o.use==='door'||o.offen||o.id==='stair')};if(!bau(i))return l;
  for(let n=0;n<q.length&&q.length<900;n++){const j=q[n];if(stufeB(z,j))l.push([j,0]);if(eigenBoden(z,j))l.push([j,1]);for(const d of[1,-1,W,-W]){const k=j+d;if(k<0||k>=z.o.length||da.has(k)||!bau(k))continue;da.add(k);q.push(k)}}return l}
const kostSumme=(z,l,t)=>{const c={};let n=0;for(const[i,b]of l)if(stufeB(z,i,b)<t){n++;const k=stufKost(z,i,t,b);for(const x in k)c[x]=(c[x]||0)+k[x]}return[c,n]};
// ---------- Aufräumen ----------
{const s0=setObj;setObj=function(i,id,...r){const a=stufArt(O[Z.o[i]]),e=s0.call(this,i,id,...r);if(Z.bs&&Z.bs[i]&&stufArt(O[Z.o[i]])!==a)delete Z.bs[i];return e};
 const d0=doBuild;doBuild=function(){const g=build&&build.id==='x'&&ghost(),z=Z,i=g&&g.ok?g.i:-1;d0();if(i>=0&&z.sf&&z.sf[i]&&!eigenBoden(z,i))delete z.sf[i]};
 // Stärkere Stufen halten auch Schlägen länger stand
 const h0=hitStruct;hitStruct=function(e){const a=stufArt(O[Z.o[e.sti]]),s=a&&a!=='wand'?stufeB(Z,e.sti):1,f=a==='halb'?(s>2?STH[s]/STH[2]:1):STH[s]||1;if(f===1)return h0(e);const d=e.dmg;e.dmg=d/f;try{return h0(e)}finally{e.dmg=d}}}
// ---------- Bilder ----------
const STF={2:['#9b978f','#86827b','#6f6b65'],3:['#87939c','#707c86','#525c65'],4:['#56636f','#465360','#2f3a44']};
for(const t of[2,3,4])MOEBB['stair'+t]=o=>{const[a,b,c]=STF[t],n=8;for(let k=0;k<n;k++){const z=.5-(k+1)/n,y=(k+1)*EH/n;if(t===2)o.m(-.45,Math.max(0,y-.42),z-.01,.45,y,z+1/n+.01,k%2?a:b,.02);else{o.m(-.43,y-.045,z-.02,.43,y,z+1/n+.02,k%2?a:b,.008);for(let j=0;j<5;j++)o.m(-.36+j*.17,y,z+.01,-.33+j*.17,y+.008,z+1/n-.01,c,.002)}}
  if(t>2)for(const s of[-1,1]){for(let k=0;k<n;k++){const z=.5-(k+1)/n,y=(k+1)*EH/n;o.m(s*.45-.03,Math.max(0,y-.34),z-.006,s*.45+.03,y+.03,z+1/n+.006,c,.004)}if(t===4)for(let k=1;k<n;k+=2){const z=.5-(k+.5)/n,y=(k+1)*EH/n;o.m(s*.485-.008,y-.2,z-.02,s*.485+.008,y-.16,z+.02,'#b9c4cc',.004)}}};
const stufTeile=(id,t)=>id==='stair'?M3['stS'+t]||(M3['stS'+t]=moebelM('stair'+t)):null;
const BSTOFF=t=>M3['bst'+t]||(M3['bst'+t]=stoff(glattT(t===2?steinB(128,128,64,[128,126,122],[168,164,156],{s:12}):blechB(128,128,t===3?{rost:.22,pw:64,ph:64,s:14}:{rost:0,pw:128,ph:128,A:[62,72,82],B:[98,110,122],s:23}))));
EGO.bodenSt=function(t,a,b,x,y0,y,dreh){this.rein(this.topf('bst'+t+(a<-.2?'g':'e'),()=>new Netz().box(-.5,a,-.5,.5,b,.5,{a:[0,0,1,(b-a)*1],o:[0,0,1,1],u:[0,0,1,1]}).fertig(),()=>BSTOFF(t),{st:1,max:128}),dreh(0,x+.5,y0,y+.5))};
// Halbe Wände aus Metall: Platten vor dem Kern
for(const t of[3,4])MOEBB['halbk'+t]=o=>{const[a,b,c]=STF[t];o.m(-.505,.02,-.235,.505,HWH+.02,.235,b,.012);for(const s of[-1,1])for(const x of[-.42,0,.42])for(const y of[.14,HWH-.1])o.m(x-.018,y-.018,s*.24-.012,x+.018,y+.018,s*.24+.012,'#c3ccd2',.006);o.m(-.51,HWH-.02,-.26,.51,HWH+.05,.26,c,.012)};
{const d0=EGO.ding;EGO.ding=function(o,z,i,x,y,y0,d,neu,f){const t=!S.in&&o.id==='halbs'&&z.bs&&z.bs[i];if(!(t>2))return d0.call(this,o,z,i,x,y,y0,d,neu,f);const F=hwForm(z,i),L=M3['hbk'+t]||(M3['hbk'+t]=moebelM('halbk'+t)),rein=(a,k)=>L.forEach((q,j)=>this.rein(this.topf('hbk'+t+j,q.g,q.s,{st:1,max:48}),this.dreh(a,x+.5,y0,y+.5)));if(F[0]||F[1])rein(0);if(F[2]||F[3])rein(Math.PI/2)}}
{const b0=gartenBilder;gartenBilder=function(){b0();const s=SP.wall3[0],c=cv(s.width,s.height);c.x.drawImage(s,0,0);c.x.globalCompositeOperation='source-atop';c.x.fillStyle='rgba(28,40,54,.42)';c.x.fillRect(0,0,s.width,s.height);SP.wall4=[c]}}
// ---------- Hammer: jede höhere Stufe direkt wählen, ein Teil oder die ganze Etage ----------
let hamGanz=0;
let hamFeld=()=>{if(!build||build.id!=='x'||dead||S.in)return null;const g=ghost();if(!g||g.dk||fbEig(g.i))return null;const o=O[Z.o[g.i]],s=stufeB(Z,g.i);if(s)return{i:g.i,b:0,s};return eigenBoden(Z,g.i)&&(!o||o.st)?{i:g.i,b:1,s:stufeB(Z,g.i,1),neben:!!o}:null};
{const z0=hamZiel;hamZiel=function(){const r=z0();if(r)return r;const f=hamFeld();return f&&f.b?{i:f.i,o:{id:'floor',n:'Fundament',hp:1,st:1},b:1}:null};
 const t0=hamTun;hamTun=function(k){const m=/^u([234])$/.exec(k);if(k==='ganz'){hamGanz=hamGanz?0:1;hamV='';SND.fx('ui');hamLeiste();return}if(!m)return t0(k);const t=+m[1],f=hamFeld();if(!f){SND.fx('no');return say('Schau auf etwas, das du gebaut hast')}
   const Q=f.z||Z,l=hamGanz?f.z?dkFlaeche(f):stufHaus(Z,f.i):[[f.i,f.b]];l.sort((a,b)=>hyp(a[0]%Z.w*T-P.x,(a[0]/Z.w|0)*T-P.y)-hyp(b[0]%Z.w*T-P.x,(b[0]/Z.w|0)*T-P.y));let n=0,soll=0;for(const[i,b]of l){if(stufeB(Q,i,b)>=t)continue;soll++;n+=hebe(Q,i,t,b,n)}
   if(!n){SND.fx('no');return say(soll?'Dafür fehlt '+fehltT(stufKost(Q,f.i,t,f.b)||kostSumme(Q,l,t)[0]):'Hier ist schon alles so stark')}if(n<soll)say(n+' von '+soll+' Teilen ausgebaut. Für den Rest fehlt Material.');xp(Math.min(25,2*n));SND.fx(t===2?'stone':'metal');SND.fx('build');shake=Math.max(shake,1.5);EGO.neu=1;UI.dirty=1;drT=0;quest();SAVE.now(S);hamV='';UI.buildBar()};
 const l0=hamLeiste;hamLeiste=function(){l0();const e=$('ble'),f=hamFeld();let a=e.querySelector('[data-stf]');const key=f?[f.i,f.b,f.s,hamGanz,cnt('holz'),cnt('stein'),cnt('metall'),cnt('hqm')].join():'';if(a&&a.dataset.stf===key||!a&&!f)return;for(const x of e.querySelectorAll('.stf,[data-stf]'))x.remove();if(!f)return;
   const ref=e.querySelector('[data-h=ab]'),Q=f.z||Z,L=hamGanz?f.z?dkFlaeche(f):stufHaus(Z,f.i):null;let h=`<i data-stf="${key}" hidden></i><button data-h="ganz" class="hk stf gz${hamGanz?' on':''}"><b>${hamGanz?f.z?'Fläche':'Etage':'Einzeln'}</b><span>${hamGanz?L.length+' Teile':f.z?f.b===2?'Dach':'Decke':f.b?'Boden':O[Z.o[f.i]].n}</span></button>`;
   for(let t=2;t<5;t++){let c=stufKost(Q,f.i,t,f.b),n=1;if(L)[c,n]=kostSumme(Q,L,t);const da=L?n===0:f.s>=t;if(da)continue;h+=`<button data-h="u${t}" class="hk stf st${t}${(L?Object.keys(c).some(k=>cnt(k)>0):can(c))?'':' off'}"><b>${t===4?'HQ':STN[t]}</b><span class="kk">${Object.entries(c).map(([k,n])=>`<em class="${cnt(k)<n?'no':''}">${pic(k)}${n}</em>`).join('')}</span></button>`}
   ref?ref.insertAdjacentHTML('afterend',h):e.insertAdjacentHTML('afterbegin',h);e.querySelector('[data-h=st]')?.classList.add('alt')}}
