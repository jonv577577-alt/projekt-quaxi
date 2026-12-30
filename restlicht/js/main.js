// Restlicht – Start
'use strict';
function play(){$('title').hidden=true;$('hud').hidden=false;dead=false;build=null;enter();REN.first=1;unstick(P,4);P.inv0=1.5;P.roll=0;UI.dirty=1;UI.p=null;$('sheet').hidden=true;document.body.classList.remove('panel','bld');$('bb').hidden=true;paused=false;quest();vfN=0;if(!NET.n)abwesend()}
function startNew(fromGame,o){inselStart(o);SAVE.dayKept=null;if(!SAVE.ref||SAVE.cloud==='ok')SAVE.ready=true;if(fromGame&&SAVE.cloud==='ok')SAVE.b=SAVE.b||null;S.fresh=1;S.an={s:0};play();brockenGeben();SAVE.now(S);SAVE.now(S);auftakt();const g=S.gid;setTimeout(()=>{if(S&&S.gid===g&&!S.tp)UI.big(S.name,weltMod().n+' · Tag 1. Halte durch.')},4300)}
// Stand laden. Ein geladener alter Stand wird zum neuesten, damit er nicht wieder überschrieben wird.
function loadRec(r,make){const d=unpackState(r);d.rev=Math.max(d.rev||0,r.rev||0,make&&S?S.rev+1:0);S=d;play();if(make)SAVE.now(S);if(!S.tp)setTimeout(()=>{if(S&&!S.tp)tagLohn()},900)}
function describe(r){return`Tag ${+r.day||1}, ${dur(+r.play||0)} gespielt, ${when(+r.at)}`}
async function choose(L,C){let res;await UI.dialog('Zwei Spielstände gefunden',`<p>Mit welchem möchtest du weiterspielen? Der andere bleibt unter „Frühere Stände“ aufgehoben.</p>`,[['Dieses Gerät: '+describe(L),()=>{res='local'}],['Cloud: '+describe(C),()=>{res='cloud'}]]);await SAVE.keep('konflikt',JSON.parse(JSON.stringify(res==='local'?C:L)));return res}
SAVE.onState=()=>UI.saveLine();
SAVE.onConflict=async(k,C)=>{if(k==='newer'){UI.dialog('Neue Fassung verfügbar','<p>Dieses Spiel wurde aktualisiert und dein Stand liegt schon im neuen Format vor. Lade die Seite neu, dann geht es weiter.</p>',[['Neu laden',()=>{location.reload();return true}]]);return}
  const L=SAVE.now(S),r=await choose(L,C);SAVE.accept(C);if(r==='cloud')loadRec(C,1);else{S.rev=Math.max(S.rev,C.rev);SAVE.now(S)}SAVE.push(true)};
// Der Knopf antwortet sofort, erst danach beginnt die Arbeit. Ein zweites Tippen startet nicht noch einmal.
function losGeht(f){return()=>{const go=$('go');if(go.lauf)return;go.lauf=1;const t=go.textContent;SND.start();go.textContent='Welt wird geladen …';go.classList.add('laedt');requestAnimationFrame(()=>setTimeout(()=>{try{f()}finally{go.lauf=0;go.textContent=t;go.classList.remove('laedt')}},0))}}
async function boot(){
  SAVE.init();try{SND.on=localStorage.getItem(LK+'ton')!=='0';SND.musOn=localStorage.getItem(LK+'musik')!=='0'}catch{}
  makeObjects();makeChars();makeIcons();balkenBilder();REN.init($('game'));egoInit();bindInput();egoVorrat();VORRAT.los();titleArt();
  let last=performance.now(),acc=0,seeT=0;const loop=t=>{requestAnimationFrame(loop);let dt=Math.min(.1,(t-last)/1000);last=t;if(!S||!Z){return}
    if(!VORH.an&&(!paused||NET.n&&!dead&&$('title').hidden)){if(paused){IN.x=IN.y=0;IN.act=IN.fix=false}acc+=dt;let n=0;while(acc>=1/60&&n++<6){acc-=1/60;try{update(1/60)}catch(e){WACHT.fehler(e);break}if(paused&&!NET.n)break}if(n>=6)acc=0;seeT-=dt;if(seeT<0){seeT=.5;try{REN.see();SND.tick(musikWahl())}catch(e){reportError(e)}}}
    if($('title').hidden){try{REN.draw(paused?0:dt)}catch(e){reportError(e)}try{UI.hud()}catch(e){reportError(e)}}};requestAnimationFrame(loop);
  const L=SAVE.local(),go=$('go'),nw=$('nw'),inf=$('inf');let cloud,late=false;
  const hot=window.claude?.hot;const flush=()=>{if(S&&!dead){KSP.voll=1;try{SAVE.now(S)}finally{KSP.voll=0}SAVE.push(true)}};
  hot?.snapshot?.(()=>{if(S&&!dead)SAVE.now(S);return{weiter:1}});
  addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden){flush();resetIn();SND.ctx?.suspend?.()}else SND.ctx?.resume?.().catch?.(()=>{})});
  addEventListener('online',()=>SAVE.push(true));
  inf.textContent=L?'Suche nach neuerem Stand in der Cloud …':'Suche nach deinem Spielstand …';
  const cp=SAVE.cloudInit().then(c=>{cloud=c;if(late)lateCloud(c);return c});
  await Promise.race([cp,new Promise(r=>setTimeout(r,9000))]);
  const settled=SAVE.cloud!=='wait';late=!settled;
  if(cloud?.newer){SAVE.onConflict('newer');return}
  let use=L;
  if(settled&&SAVE.cloud==='ok'){const p=SAVE.pick(L,cloud);if(p==='ask')use=await choose(L,cloud)==='cloud'?cloud:L;else if(p==='cloud')use=cloud;if(cloud)SAVE.accept(cloud);else SAVE.ready=true;if(use&&cloud&&use!==cloud)use.rev=Math.max(use.rev,cloud.rev)}
  const load=r=>{try{loadRec(r)}catch(e){console.error(e);const o=[SAVE.get('a'),SAVE.get('b'),SAVE.get('tag'),cloud].filter(x=>x&&valid(x)&&x!==r).sort((a,b)=>b.at-a.at);for(const x of o)try{loadRec(x,1);UI.toast('Letzter Stand war beschädigt, Sicherung geladen');return}catch{}UI.dialog('Stand nicht lesbar','<p>Der Spielstand lässt sich nicht öffnen. Er wurde nicht gelöscht. Lade die Seite neu oder nutze deinen Sicherungs-Code.</p>',[['Verstanden']])}};
  if(use){inf.textContent=`Tag ${+use.day||1} · ${dur(+use.play||0)} gespielt`;go.textContent='Weiterspielen';go.onclick=losGeht(()=>load(use));nw.hidden=false;nw.onclick=()=>weltenFenster(use)}
  else{inf.textContent=settled||!window.claude?'Dein Fortschritt wird von selbst gespeichert.':'Die Cloud antwortet noch nicht. Falls dort ein Stand liegt, fragt dich das Spiel später.';go.textContent='Spiel starten';go.onclick=losGeht(()=>startNew());nw.hidden=false;nw.textContent=ABLAGE.liste().length?'Welten':'Neue Welt';nw.onclick=()=>ABLAGE.liste().length?weltenFenster(null):weltNeuFenster(null)}
  go.disabled=false;tagKnopf();{const z=use&&(use.wo&&use.far?use.far.over:use.over);kVorab(use?z&&z.kf&&z.w===KW?z.saat:null:neueSaat())}
  const auto=d=>{if(d?.weiter&&use&&!$('title').hidden)load(use)};hot?.ready?hot.ready(auto):auto(hot?.data);try{if(sessionStorage.getItem('rl-weiter')){sessionStorage.removeItem('rl-weiter');auto({weiter:1})}}catch(e){reportError(e)}
  // Antwort der Cloud kommt erst während des Spiels
  async function lateCloud(c){if(SAVE.cloud!=='ok')return;if(c?.newer)return SAVE.onConflict('newer');if(!c){SAVE.ready=true;return}if(!S){SAVE.accept(c);const p=SAVE.pick(L,c);if(p==='cloud'||p==='ask'){const u=p==='ask'?(await choose(L,c)==='cloud'?c:L):c;go.onclick=losGeht(()=>load(u));go.textContent='Weiterspielen';inf.textContent=describe(u)}return}
    const cur=SAVE.now(S),p=SAVE.pick(cur,c);if(p==='local'){SAVE.accept(c);S.rev=Math.max(S.rev,c.rev);SAVE.now(S)}else SAVE.onConflict('ask',c)}
}
// Titelbild: Lagerfeuer am Waldrand, wird gezeichnet statt geladen
// Titelbild: Aufnahme aus dem Spiel, darüber Funken vom Feuer
function titleArt(){const c=$('art'),x=c.getContext('2d');let W,H,B,X,Y;const size=()=>{W=c.width=innerWidth;H=c.height=innerHeight;const q=W>H;B=q?W*1.18:H*1.22;X=(q?0:(W-B)*.5)+B*.432;Y=(H-B)*(q?.58:1)+B*.5};size();addEventListener('resize',size);const F=[...Array(16)].map((_,i)=>({t:i/16,s:Math.random(),v:.75+Math.random()*.6}));let alt=0;
  const f=ms=>{if($('title').hidden)return setTimeout(()=>requestAnimationFrame(f),500);requestAnimationFrame(f);if(ms-alt<32)return;const dt=Math.min(.1,(ms-alt)/1000);alt=ms;x.clearRect(0,0,W,H);const fl=.5+.22*Math.sin(ms*.011)+.14*Math.sin(ms*.027)+.1*Math.sin(ms*.0043),g=x.createRadialGradient(X,Y,0,X,Y,B*.2);g.addColorStop(0,`rgba(255,170,80,${(.26*fl).toFixed(3)})`);g.addColorStop(1,'rgba(255,140,60,0)');x.fillStyle=g;x.fillRect(X-B*.2,Y-B*.2,B*.4,B*.4);
    for(const q of F){q.t+=dt*.3*q.v;if(q.t>1){q.t=0;q.s=Math.random()}const a=q.t,u=X+(q.s-.5)*B*.03+Math.sin(ms*.0015*q.v+q.s*9)*B*.022*a,v=Y-a*B*.24;x.globalAlpha=(1-a)*.95;x.fillStyle=a<.4?'#ffd890':'#ff9a4a';x.beginPath();x.arc(u,v,1.7*(1-a*.5),0,7);x.fill()}x.globalAlpha=1};requestAnimationFrame(f)}
// Start erfolgt in web.js
