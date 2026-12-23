// Restlicht: Werkzeugschrank und Hammer.
// Der Schrank schützt alles im Umkreis: Er flickt Schäden mit dem Material, das in ihm liegt, und einmal am Tag kostet er Unterhalt. Ist er leer, passiert nichts Schlimmes, nur der Schutz ruht.
// S.wsT={Feld:{d Tag bezahlt, ok}}. Der Hammer verstärkt, flickt und reißt ab, was man ansieht.
'use strict';
ob('wschr',{n:'Werkzeugschrank',so:1,inn:1,hp:320,bd:{holz:30,stein:10},st:1,box:'own',d:'Lege Holz, Stein und Schrott hinein. Er repariert dein Haus von allein und macht es widerstandsfähiger.'});
BUILDS.push('wschr');{const g=BGRUPPEN.find(g=>g[0]==='Verteidigung');if(g)g[1].push('wschr')}
MOEBB.wschr=o=>{o.schrank('#6d7a58','#7d8b66','#c9cdd2',{x:.44,z:.26,h:1.45});o.m(-.4,.02,-.22,.4,.05,.22,'#2a2e34',.01);o.r([-.2,.86,.262],[-.2,1.2,.262],.016,.016,'#8a5f3a',6);o.m(-.28,1.17,.25,-.12,1.25,.3,'#aeb9c2',.012);o.r([.2,.84,.262],[.2,1.2,.262],.014,.014,'#8d3a2c',6);o.m(.16,1.18,.25,.24,1.27,.29,'#7d868e',.01);o.w(-.38,1.45,-.2,.1,1.5,.18,'#a87748');o.m(.16,1.45,-.12,.36,1.58,.1,'#8d3a2c',.02)};
const WSR=12;let wsT=0;
const schraenke=()=>{const l=[];if(!S||!S.over||S.wo)return l;[S.over,...(S.ups||[])].forEach((z,f)=>{for(const k in z.box)if(O[z.o[k]]?.id==='wschr')l.push({z,f,i:+k,x:+k%z.w,y:+k/z.w|0,l:z.box[k]})});return l};
const wsTag=(w)=>S.wsT&&S.wsT[w.f+':'+w.i];
const wsNah=(i,W)=>schraenke().find(w=>hyp(w.x-i%W,w.y-(i/W|0))<=WSR);
const wsHat=(w,c)=>Object.entries(c).every(([k,n])=>w.l.reduce((a,q)=>a+(q.i===k?q.q:0),0)>=n);
function wsNimm(w,c){for(const k in c){let n=c[k];for(const q of w.l)if(q.i===k&&n>0){const m=Math.min(n,q.q);q.q-=m;n-=m}}w.z.box[w.i]=w.l=w.l.filter(q=>q.q>0)}
// Unterhalt je Tag: nach Zahl der Wände, Türen und Fenster
function wsKosten(w){let h=0,s=0,m=0;for(const z of[S.over,...(S.ups||[])])for(let y=w.y-WSR;y<=w.y+WSR;y++)for(let x=w.x-WSR;x<=w.x+WSR;x++){if(x<0||y<0||x>=z.w||y>=z.h||hyp(x-w.x,y-w.y)>WSR)continue;const o=O[z.o[y*z.w+x]];if(!o||!o.st||!(o.wall||o.win||o.use==='door'||o.offen))continue;const b=(o.offen?O[OID[o.offen]]:o).bd||{};if(b.metall||b.teile)m++;else if(b.stein)s++;else h++}const c={};if(h)c.holz=Math.ceil(h/6);if(s)c.stein=Math.ceil(s/6);if(m)c.schrott=Math.ceil(m/8);return c}
function schrankTakt(dt){if((wsT-=dt)>0)return;wsT=2.5;if(S.in||S.wo||S.tp||S.gast)return;const d=dayNo();for(const w of schraenke()){const k=w.f+':'+w.i,a=(S.wsT=S.wsT||{})[k];
    if(!a||a.d!==d||!a.ok){const c=wsKosten(w),ok=!Object.keys(c).length||wsHat(w,c);if(ok){wsNimm(w,c);S.wsT[k]={d,ok:1};if(a&&!a.ok)UI.toast('Der Werkzeugschrank schützt dein Haus')}else{if(a&&a.ok)UI.toast('Im Werkzeugschrank fehlt Material. Der Schutz ruht.');S.wsT[k]={d,ok:0}}UI.dirty=1}
    if(!S.wsT[k].ok||E.some(e=>e.hp>0&&!e.m.prey&&hyp(e.x-w.x*T,e.y-w.y*T)<150))continue;
    let b=null;for(const z of[S.over,...(S.ups||[])])for(const j in z.hp){const o=O[z.o[j]];if(!o||!o.st||!(z.hp[j]<o.hp*.97)||hyp(j%z.w-w.x,(j/z.w|0)-w.y)>WSR)continue;const q=z.hp[j]/o.hp;if(!b||q<b.q)b={z,j,o,q}}
    if(!b)continue;const t=Math.min(.25,1-b.q),c=heilK(b.o,t);if(!wsHat(w,c))continue;wsNimm(w,c);const h=b.z.hp[b.j]+b.o.hp*.25;if(h>=b.o.hp*.97)delete b.z.hp[b.j];else b.z.hp[b.j]=h;if(EGO.on)EGO.neu=1;if(hyp((b.j%b.z.w)*T-P.x,(b.j/b.z.w|0)*T-P.y)<130)SND.fx('wood')}
  for(const k in S.wsT){const[f,i]=k.split(':'),z=+f?(S.ups||[])[f-1]:S.over;if(!z||O[z.o[i]]?.id!=='wschr')delete S.wsT[k]}}
const wsSchutz=i=>{const w=wsNah(i,Z.w),a=w&&wsTag(w);return a&&a.ok?.7:1};
{const u0=update;update=function(dt){u0(dt);if(!dead)schrankTakt(dt)};
 const d0=doBuild;doBuild=function(){const g=build&&build.id==='wschr'&&ghost(),i=g&&g.ok&&!g.rep?g.i:-1;d0();if(i>=0&&O[Z.o[i]]?.id==='wschr'){Z.box[i]=Z.box[i]||[];say('Lege Holz und Stein hinein, dann hält er dein Haus instand')}};
 const g0=ghost;ghost=function(){const r=g0();if(r&&r.ok&&build){if(build.id==='wschr'&&!r.rep&&schraenke().some(w=>hyp(w.x-r.x,w.y-r.y)<=WSR)){r.ok=false;r.why='Hier steht schon ein Werkzeugschrank in der Nähe'}else if(S.gast&&NET.modus==='gegen'&&wsNah(r.i,Z.w)&&((Z.ow||{})[wsNah(r.i,Z.w).i]||'h')!==NET.wer()){r.ok=false;r.why='Dieses Gebiet gehört jemand anderem'}}return r};
 const r0=UI.render;UI.render=function(...a){const r=r0.apply(this,a);if(this.p==='box'&&O[Z.o[this.arg]]?.id==='wschr'){const w=schraenke().find(w=>w.z===Z&&w.i===this.arg);if(w){const c=wsKosten(w),an=wsTag(w),e=document.createElement('p');e.className='dim wst';e.innerHTML=`${an&&an.ok?'<b class="gut">Dein Haus ist geschützt.</b>':'<b class="no">Kein Schutz: Es fehlt Material.</b>'} Unterhalt am Tag: <span class="cost">${Object.keys(c).length?Object.entries(c).map(([k,n])=>`<em>${pic(k)}${n}</em>`).join(''):'nichts'}</span>`;const s=$('sheet').querySelector('.bag section');if(s)s.prepend(e)}}return r}}
// ---------- Hammer ----------
const hamZiel=()=>{if(!build||build.id!=='x'||dead)return null;const g=ghost();if(!g)return null;const o=O[Z.o[g.i]];return o&&o.st?{i:g.i,o}:null};
function hamHeb(i,still){const o=O[Z.o[i]],n=o&&HOEHER[o.id];if(!n||!can(O[OID[n]].bd))return 0;pay(O[OID[n]].bd);delete Z.hp[i];setObj(i,n);S.st.built[n]=(S.st.built[n]||0)+1;POP.push({x:(i%Z.w)*T+8,y:(i/Z.w|0)*T+8,z:S.fz,t:REN.t+still*.05,i});if(!still||still<5){burst((i%Z.w)*T+8,(i/Z.w|0)*T+4,['#c9b796','#848a92'],12,45)}return 1}
// Alle gleichen Wände, die zusammenhängen, auch über Türen und Fenster hinweg
function hamGleich(i){const id=O[Z.o[i]].id,q=[i],da=new Set(q),l=[];while(q.length&&da.size<400){const j=q.shift(),o=O[Z.o[j]];if(o.id===id)l.push(j);for(const d of[1,-1,Z.w,-Z.w]){const k=j+d,p=O[Z.o[k]];if(da.has(k)||!p||!p.st||!(p.wall||p.win||p.use==='door'||p.offen))continue;da.add(k);q.push(k)}}return l}
function hamTun(k){const z=hamZiel();if(!z){SND.fx('no');return say('Schau auf etwas, das du gebaut hast')}const n=HOEHER[z.o.id];let m=0;
  if(k==='re'){const q=Z.hp[z.i]==null?1:Z.hp[z.i]/z.o.hp,c=heilK(z.o,1-q);if(q>=1)return;if(!can(c)){SND.fx('no');return say('Zum Reparieren fehlt '+fehltT(c))}pay(c);delete Z.hp[z.i];S.st.fix=(S.st.fix||0)+1;WOB[z.i]=.16;m=1}
  else if(n){const l=k==='al'?hamGleich(z.i):[z.i];for(const j of l){if(!hamHeb(j,m))break;m++}if(!m){SND.fx('no');return say('Dafür fehlt '+fehltT(O[OID[n]].bd))}if(m<l.length)say(m+' von '+l.length+' Wänden verstärkt. Für den Rest fehlt Material.');xp(Math.min(20,2*m))}
  if(!m)return;SND.fx('build');shake=Math.max(shake,1.5);EGO.neu=1;UI.dirty=1;quest();SAVE.now(S);hamV='';UI.buildBar()}
let hamV='';
function hamLeiste(){const z=hamZiel(),e=$('ble');let h,v='';if(!z){v='leer';h='<p class="ham">Schau auf ein Bauteil von dir.</p>'}else{const n=HOEHER[z.o.id],q=Z.hp[z.i]==null?1:clamp(Z.hp[z.i]/z.o.hp,0,1),l=n?hamGleich(z.i).length:0,k=(id,t,c,g=c)=>`<button data-h="${id}" class="hk${can(g)?'':' off'}"><b>${t}</b><span class="cost">${UI.cost(c)}</span></button>`;
    v=z.i+z.o.id+q.toFixed(2)+l+Object.keys({holz:1,stein:1,metall:1,schrott:1}).map(k=>cnt(k)).join();if(v!==hamV){h='';if(n)h+=k('st','Verstärken: '+O[OID[n]].n,O[OID[n]].bd);if(l>1){const b=O[OID[n]].bd;h+=k('al','Alle '+l+' Wände',Object.fromEntries(Object.entries(b).map(([m,x])=>[m,x*l])),b)}if(q<.97)h+=k('re','Reparieren',heilK(z.o,1-q));h=h||`<p class="ham">${z.o.n}: ${n===undefined&&z.o.wall?'beste Stufe':'in Ordnung'}.</p>`}}
  if(v===hamV)return;hamV=v;const sx=e.v==='ham'?e.scrollLeft:0;e.v='ham';e.innerHTML=h+[...new Set([...BSTR,...BUILDS])].filter(k=>(k==='floor'||OID[k])&&kenntB(k)).map(k=>`<button data-b="${k}" class="${can(bKost(k))?'':'off'}" aria-label="${k==='floor'?FLOOR.n:O[OID[k]].n}">${pic('b_'+k)}</button>`).join('');e.scrollLeft=sx}
{const l0=bauLeiste;bauLeiste=function(){document.body.classList.toggle('ham',!!build&&build.id==='x');if(build&&build.id==='x'&&!S.in){hamV='';hamLeiste();$('bform').disabled=true;$('bdel').classList.add('on');$('bund').disabled=!rGeht(RUECK[RUECK.length-1]);return}return l0()};
 $('ble').addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(b){SND.start();hamTun(b.dataset.h)}});
 const o0=EGO.oben;let t=0;EGO.oben=function(dt){o0.call(this,dt);if(build&&build.id==='x'&&!S.in&&!UI.p&&(t-=dt)<=0){t=.12;hamLeiste()}}}
{const b0=gartenBilder;gartenBilder=function(){b0();const c=cv(20,28);R(c,2,3,16,23,'#6d7a58');R(c,2,3,16,2,'#8f9d7b');R(c,2,24,16,2,'#454e38');R(c,9,5,2,19,'#4d573f');for(const x of[4,12]){R(c,x,7,4,1,'#454e38');R(c,x,9,4,1,'#454e38')}R(c,8,13,1,3,'#c9cdd2');R(c,11,13,1,3,'#c9cdd2');R(c,4,0,9,3,'#a87748');SP.wschr=[withShadow(outline(c),9,2)]}}
