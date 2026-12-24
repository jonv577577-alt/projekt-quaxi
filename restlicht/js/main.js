// Restlicht – Start
'use strict';
function play(){$('title').hidden=true;$('hud').hidden=false;dead=false;build=null;enter();REN.first=1;unstick(P,4);P.inv0=1.5;P.roll=0;UI.dirty=1;UI.p=null;$('sheet').hidden=true;document.body.classList.remove('panel','bld');$('bb').hidden=true;paused=false;quest();vfN=0;if(!NET.n)abwesend()}
function startNew(fromGame,o){inselStart(o);SAVE.dayKept=null;if(!SAVE.ref||SAVE.cloud==='ok')SAVE.ready=true;if(fromGame&&SAVE.cloud==='ok')SAVE.b=SAVE.b||null;S.fresh=1;S.an={s:0};play();SAVE.now(S);SAVE.now(S);auftakt();const g=S.gid;setTimeout(()=>{if(S&&S.gid===g&&!S.tp)UI.big(S.name,weltMod().n+' · Tag 1. Halte durch.')},4300)}
// Stand laden. Ein geladener alter Stand wird zum neuesten, damit er nicht wieder überschrieben wird.
function loadRec(r,make){const d=unpackState(r);d.rev=Math.max(d.rev||0,r.rev||0,make&&S?S.rev+1:0);S=d;play();if(make)SAVE.now(S);if(!S.tp)setTimeout(()=>{if(S&&!S.tp)tagLohn()},900)}
function describe(r){return`Tag ${+r.day||1}, ${dur(+r.play||0)} gespielt, ${when(+r.at)}`}
async function choose(L,C){let res;await UI.dialog('Zwei Spielstände gefunden',`<p>Mit welchem möchtest du weiterspielen? Der andere bleibt unter „Frühere Stände“ aufgehoben.</p>`,[['Dieses Gerät: '+describe(L),()=>{res='local'}],['Cloud: '+describe(C),()=>{res='cloud'}]]);await SAVE.keep('konflikt',JSON.parse(JSON.stringify(res==='local'?C:L)));return res}
SAVE.onState=()=>UI.saveLine();
SAVE.onConflict=async(k,C)=>{if(k==='newer'){UI.dialog('Neue Fassung verfügbar','<p>Dieses Spiel wurde aktualisiert und dein Stand liegt schon im neuen Format vor. Lade die Seite neu, dann geht es weiter.</p>',[['Neu laden',()=>{location.reload();return true}]]);return}
  const L=SAVE.now(S),r=await choose(L,C);SAVE.accept(C);if(r==='cloud')loadRec(C,1);else{S.rev=Math.max(S.rev,C.rev);SAVE.now(S)}SAVE.push(true)};
async function boot(){
  SAVE.init();try{SND.on=localStorage.getItem(LK+'ton')!=='0';SND.musOn=localStorage.getItem(LK+'musik')!=='0'}catch{}
  makeObjects();makeChars();makeIcons();balkenBilder();REN.init($('game'));egoInit();bindInput();egoVorrat();VORRAT.los();titleArt();
  let last=performance.now(),acc=0,seeT=0;const loop=t=>{requestAnimationFrame(loop);let dt=Math.min(.1,(t-last)/1000);last=t;if(!S||!Z){return}
    if(!paused||NET.n&&!dead&&$('title').hidden){if(paused){IN.x=IN.y=0;IN.act=IN.fix=false}acc+=dt;let n=0;while(acc>=1/60&&n++<6){update(1/60);acc-=1/60;if(paused&&!NET.n)break}if(n>=6)acc=0;seeT-=dt;if(seeT<0){seeT=.5;REN.see();SND.tick(musikWahl())}}
    if($('title').hidden){try{REN.draw(paused?0:dt)}catch(e){reportError(e)}UI.hud()}};requestAnimationFrame(loop);
  const L=SAVE.local(),go=$('go'),nw=$('nw'),inf=$('inf');let cloud,late=false;
  const hot=window.claude?.hot;const flush=()=>{if(S&&!dead){SAVE.now(S);SAVE.push(true)}};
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
  if(use){inf.textContent=`Tag ${+use.day||1} · ${dur(+use.play||0)} gespielt`;go.textContent='Weiterspielen';go.onclick=()=>{SND.start();load(use)};nw.hidden=false;nw.onclick=()=>weltenFenster(use)}
  else{inf.textContent=settled||!window.claude?'Dein Fortschritt wird von selbst gespeichert.':'Die Cloud antwortet noch nicht. Falls dort ein Stand liegt, fragt dich das Spiel später.';go.textContent='Spiel starten';go.onclick=()=>{SND.start();startNew()};nw.hidden=false;nw.textContent=ABLAGE.liste().length?'Welten':'Neue Welt';nw.onclick=()=>ABLAGE.liste().length?weltenFenster(null):weltNeuFenster(null)}
  go.disabled=false;tagKnopf();
  const auto=d=>{if(d?.weiter&&use&&!$('title').hidden)load(use)};hot?.ready?hot.ready(auto):auto(hot?.data);
  // Antwort der Cloud kommt erst während des Spiels
  async function lateCloud(c){if(SAVE.cloud!=='ok')return;if(c?.newer)return SAVE.onConflict('newer');if(!c){SAVE.ready=true;return}if(!S){SAVE.accept(c);const p=SAVE.pick(L,c);if(p==='cloud'||p==='ask'){const u=p==='ask'?(await choose(L,c)==='cloud'?c:L):c;go.onclick=()=>{SND.start();load(u)};go.textContent='Weiterspielen';inf.textContent=describe(u)}return}
    const cur=SAVE.now(S),p=SAVE.pick(cur,c);if(p==='local'){SAVE.accept(c);S.rev=Math.max(S.rev,c.rev);SAVE.now(S)}else SAVE.onConflict('ask',c)}
}
// Titelbild: Lagerfeuer am Waldrand, wird gezeichnet statt geladen
function titleArt(){const c=$('art'),x=c.getContext('2d');let W,H;const size=()=>{const a=innerWidth/innerHeight;H=a>1?150:260;W=Math.round(H*a);c.width=W;c.height=H;x.imageSmoothingEnabled=false};size();addEventListener('resize',size);const r=RNG(5),tr=[...Array(60)].map((_,i)=>({x:r(),y:r(),k:r()<.65?'pine':'oak',v:r.i(0,2)})).sort((a,b)=>a.y-b.y),st=[...Array(70)].map(()=>[r(),r()*.45,r()]);
  const sil=(s,col)=>{const o=cv(s.width,s.height);o.x.drawImage(s,0,0);o.x.globalCompositeOperation='source-atop';o.x.fillStyle=col;o.x.fillRect(0,0,s.width,s.height);return o},far={pine:SP.pine.map(s=>sil(s,'#2d3a52')),oak:SP.oak.map(s=>sil(s,'#2d3a52'))},mid={pine:SP.pine.map(s=>sil(s,'rgba(18,26,40,.72)')),oak:SP.oak.map(s=>sil(s,'rgba(18,26,40,.72)'))};
  const f=ms=>{if($('title').hidden)return setTimeout(()=>requestAnimationFrame(f),500);requestAnimationFrame(f);const t=ms/1000,h=(W>H?H*.4:H*.44)|0;const g=['#141b33','#1b2542','#253052','#3a3d5e','#5a4a62','#8a5a5a','#b8705081'];for(let i=0;i<7;i++){x.fillStyle=g[i].slice(0,7);x.fillRect(0,h*i/7|0,W,Math.ceil(h/7)+1)}
    for(const[a,b,q]of st){if(Math.sin(t*1.5+q*20)>-.6){x.fillStyle=q>.7?'#fff4e0':'#9fb0d0';x.fillRect(a*W|0,b*h|0,1,1)}}x.fillStyle='#f2e6c8';REN.disc(x,W*.78,h*.24,9,9);x.fillStyle='#d8c8a4';x.fillRect(W*.78-3|0,h*.24-2|0,3,2);x.fillRect(W*.78+2|0,h*.24+3|0,2,2);
    x.drawImage(sil0(SP.mast[0]),W*.16|0,h-84);x.fillStyle=Math.sin(t*3)>0?'#ff5a4a':'#5a2a30';x.fillRect((W*.16|0)+20,h-84,4,4);
    x.fillStyle='#222c40';x.fillRect(0,h-4,W,H);for(let i=0;i<W;i+=13){const q=tr[i%60];x.drawImage(far[q.k][q.v],i-14,h-44+(q.y*8|0))}x.fillStyle='#1c2a2c';x.fillRect(0,h+6,W,H);for(let i=-6;i<W;i+=25){const q=tr[(i*7+99)%60];x.drawImage(mid[q.k][q.v],i-12,h-34+(q.y*10|0))}
    x.fillStyle='#1d2a28';x.fillRect(0,h+17,W,H);const cx=W*(W>H?.83:.5)|0,cy=h+38,fl=.92+Math.sin(t*9)*.05+Math.sin(t*23)*.03;for(let k=5;k>0;k--){x.fillStyle=['','rgba(255,190,90,.2)','rgba(250,150,70,.16)','rgba(220,120,60,.13)','rgba(170,100,60,.12)','rgba(120,90,60,.12)'][k];REN.disc(x,cx,cy,k*17*fl,k*9*fl)}
    x.drawImage(SP.bed[0],cx+22,cy-10);x.drawImage(SP.chest[0],cx-52,cy-16);x.drawImage(CH.p0[2][0],cx-37,cy-31);x.drawImage(SP.fire[0],cx-11,cy-12);for(let q=0;q<7;q++){const a=(5+Math.sin(t*10+q*2)*3+8-Math.abs(q-3)*2.4);x.fillStyle='#e2562a';x.fillRect(cx-7+q*2,cy-3-a|0,2,a);x.fillStyle='#ffb545';x.fillRect(cx-7+q*2,cy-3-a*.6|0,2,a*.6)}x.fillStyle='#fff0b0';x.fillRect(cx-1,cy-7,2,4);
    for(let k=0;k<9;k++){const q=(t*.35+k/9)%1;x.fillStyle=q<.6?'#ffb545':'#a8553a';x.fillRect(cx+Math.sin(k*9+t*2)*7|0,cy-10-q*52|0,1,1)}
    for(let i=0;i<4;i++){const a=(i*.27+.05)*W|0,b=Math.sin(t*.4+i*2)>.2;if(b){x.fillStyle='#f3e27a';x.fillRect(a,h+4,1,1);x.fillRect(a+3,h+4,1,1)}}
    for(const[a,k,v]of[[-.06,'pine',0],[.04,'oak',1],[.95,'pine',2],[1.05,'oak',0]]){const s=SP[k][v];x.drawImage(mid[k][v],W*a-s.width/2|0,H-s.height*1.5|0,s.width*2,s.height*2)}};let m0;const sil0=s=>m0||(m0=sil(s,'#39425f'));requestAnimationFrame(f)}
// Start erfolgt in web.js
