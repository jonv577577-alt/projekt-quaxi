// Restlicht im Web (ohne Server): Umzug auf den Homebildschirm, Selbst-Aktualisierung, ohne Netz spielbar.
// iPhones trennen den Speicher von Safari und Homebildschirm. Darum steht der Stand in Safari
// immer auch in der Adresse (#rl=…). „Zum Home-Bildschirm“ nimmt ihn so mit.
'use strict';
const WEB={ios:/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),app:!!(navigator.standalone||matchMedia('(display-mode:standalone)').matches),
  // Vor dem Start: mitgebrachten Stand übernehmen, wenn hier noch keiner liegt. Ein vorhandener bleibt immer unangetastet.
  async before(){const m=location.hash.match(/^#rl=(.+)$/);if(!m)return;try{const r=await SAVE.decode('RL1.'+m[1].replace(/-/g,'+').replace(/_/g,'/'));const L=SAVE.local();if(!L){SAVE.put('a',r);this.moved=1}else if(L.gid!==r.gid&&!SAVE.get('konflikt'))SAVE.put('konflikt',r)}catch{}},
  async url(){if(this.app)return;const r=SAVE.cur||SAVE.local();if(!r||r.c===this.last)return;try{const c=(await SAVE.code(r)).slice(4).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');if(c.length>60000)return;history.replaceState(null,'','#rl='+c);this.last=r.c}catch{}},
  start(){const V=document.documentElement.dataset.v;navigator.serviceWorker?.register('sw.js').catch(()=>{});navigator.storage?.persist?.().catch(()=>{});
    let busy=false,noch=0;const check=async()=>{if(busy){noch=1;return}if(document.hidden||$('dlg').open||dead||NET.n)return;busy=true;noch=0;const ab=new AbortController(),uhr=setTimeout(()=>ab.abort(),9000);try{const r=await fetch('version.txt?t='+Date.now(),{cache:'no-store',signal:ab.signal}),v=r.ok?(await r.text()).trim():'';if(/^\d+$/.test(v)&&+v>+V){let last='';try{last=sessionStorage.getItem('rl-v')||''}catch{}if(last!==v){if(S)SAVE.now(S);try{sessionStorage.setItem('rl-v',v)}catch{}location.reload()}}}catch{}finally{clearTimeout(uhr);busy=false;if(noch)setTimeout(check,600)}};
    setTimeout(check,1500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(check,400);else this.url()});addEventListener('online',()=>setTimeout(check,800));setInterval(check,10*60e3);setInterval(()=>this.url(),15e3);this.url();
    if(!this.app){const p=document.createElement('p');p.id='tip';p.textContent=this.ios?'Als App: unten auf „Teilen“, dann „Zum Home-Bildschirm“.':'Als App: im Browser-Menü „Zum Startbildschirm hinzufügen“.';document.querySelector('#title div').append(p)}
    if(this.moved)UI.toast('Dein Spielstand ist mit umgezogen')}};
WEB.before().then(()=>{boot();WEB.start()});

// Die Bauvorschau darf nie das ganze Bild anhalten: Bei einem Fehler wird sie weggelegt, das Spiel läuft weiter
{const g0=EGO.geist;let n=0;EGO.geist=function(...a){try{return g0.apply(this,a)}catch(e){REN.g=null;for(const k in this.gm||{})this.gm[k].visible=false;if(++n<4)reportError(e);if(build&&n>30){n=0;UI.endBuild()}}}}
