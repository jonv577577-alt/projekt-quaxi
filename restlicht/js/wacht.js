// Restlicht: Selbstrettung. Was auch schiefgeht, das Spiel darf nie stehen bleiben.
// Fehler in der Berechnung, verlorene Grafik, verlorener Finger, Pause ohne Fenster, Feststecken.
'use strict';
const WACHT={f:0,weg:0,pa:0,tot:0,st:0,x:0,y:0,gut:null,
  merk(m){try{localStorage.setItem(LK+'fehler',JSON.stringify({v:document.documentElement.dataset.v,at:Date.now(),m:String(m).slice(0,260)}))}catch{}},
  // Fehler beim Rechnen: Vergängliches wegräumen, damit er nicht jedes Bild wiederkommt
  fehler(e){reportError(e);this.f++;if(this.f===3){TEL=[];SH=[];FX=[];FALL=[];BEW=null}if(this.f===20){E=E.filter(e=>isFinite(e.x+e.y+e.hp));SEIL.an=null;LEI.an=0;DOG=null}},
  zahl(){for(const k of['kx','ky','roll','cd','sw','inv0','fl'])if(!isFinite(P[k]))P[k]=0;for(const k of['stam','food','water'])if(!isFinite(P[k]))P[k]=60;if(!isFinite(P.hp))P.hp=50;for(const k of['h','v','vx','vy','vl','luft','s','ox','oy'])if(SPR[k]!=null&&!isFinite(SPR[k]))SPR[k]=0;if(!isFinite(EGO.yaw))EGO.yaw=0;if(!isFinite(EGO.nick))EGO.nick=0;if(!(hitstop<.5))hitstop=0;
    if(!isFinite(P.x+P.y)){const g=this.gut;P.x=g?g.x:S.over.sx;P.y=g?g.y:S.over.sy;unstick(P,4)}},
  neu(){let l=0;try{l=+sessionStorage.getItem('rl-bild')||0;sessionStorage.setItem('rl-bild',Date.now())}catch{}if(!dead)SAVE.now(S);const los=()=>{try{sessionStorage.setItem('rl-weiter','1')}catch{}location.reload()};
    if(Date.now()-l>9e4)return los();UI.dialog('Das Bild ist stehen geblieben','<p>Dein Stand ist gesichert. Schließ am besten andere offene Apps, dann geht es hier weiter.</p>',[['Weiter',()=>{los();return true}]])},
  takt(){const jetzt=performance.now(),lag=jetzt-(this.lt||jetzt);this.lt=jetzt;if(!S||!P||!$('title').hidden||document.hidden){this.weg=0;this.lt=0;return}
    if(lag>6000&&lag<6e4)this.merk('Stillstand '+(lag/1000).toFixed(1)+' s, '+E.length+' Figuren, '+(S.in?'innen':S.wo?'andere Insel':'draußen'));
    this.zahl();
    if(EGO.on&&EGO.weg){if(++this.weg===6){this.merk('Grafik verloren');this.neu()}return}this.weg=0;
    const zu=!UI.p&&!$('dlg').open;this.pa=paused&&zu&&!dead&&$('vor').hidden?this.pa+1:0;this.tot=dead&&zu&&!S.tp?this.tot+1:0;
    if(paused||dead)return this.st=0;
    const w=hyp(P.x-this.x,P.y-this.y),will=Math.abs(EGO.on?EGO.sx:IN.x)+Math.abs(EGO.on?EGO.sy:IN.y)>.4;this.x=P.x;this.y=P.y;
    if(w>2&&!boxHit(P.x,P.y,4))this.gut={x:P.x,y:P.y};
    if(!will||w>1||build||faehrt()||reitet()||sail()||SEIL.an)return this.st=0;
    if(++this.st>=4&&boxHit(P.x,P.y,3)){this.st=0;unstick(P,4);this.merk('Steckte fest')}},
  // Antippen, obwohl nichts offen ist: Dann soll es auch weitergehen
  tipp(){if(!S||!P||!$('title').hidden)return;if(this.pa>2){this.pa=0;paused=false;this.merk('Pause ohne Fenster')}if(this.tot>4){this.tot=0;UI.dialog('Du bist gestorben','<p>Weiter geht es an deinem Bett oder am Strand.</p>',[['Aufwachen',()=>{respawn()}]])}}};
setInterval(()=>{try{WACHT.takt()}catch(e){reportError(e)}},500);
addEventListener('error',e=>WACHT.merk((e.message||'')+' '+String(e.error?.stack||'').split('\n').slice(1,4).join(' ').replace(/https?:\/\/[^ ]*\//g,'')));
addEventListener('unhandledrejection',e=>WACHT.merk(e.reason?.message||e.reason));
// Der erste Finger auf dem Glas: Was vorher war, kann nur noch hängen geblieben sein
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&e.isPrimary){EGO.sk=EGO.bl=null;EGO.sx=EGO.sy=0;stick=null;IN.x=IN.y=0;IN.act=IN.fix=false}WACHT.tipp()},true);
// Letzten Fehler im Menü zeigen, damit man ihn weitergeben kann
{const r0=UI.render;UI.render=function(){r0.call(this);if(this.p!=='menu')return;let f;try{f=JSON.parse(localStorage.getItem(LK+'fehler')||'null')}catch{}if(!f||Date.now()-f.at>7*864e5)return;const p=document.createElement('p');p.className='klein dim';p.textContent=`Letzter Fehler (Fassung ${f.v}, ${when(f.at)}): ${f.m}`;$('sheet').append(p)}}
