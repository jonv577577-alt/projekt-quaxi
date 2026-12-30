// Begegnungen: Wettlauf um den Abwurf, Streit zweier Gruppen, beides ohne dass der Spieler angegriffen wird
process.env.EGO='1';process.env.QUER='1';const {chromium,devices}=require('playwright'),srv=require('./srv'),PO=+process.env.PO||9590;(async()=>{const s=srv(PO),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let bad=0;const T=(n,k,x)=>{if(!k)bad++;console.log((k?'ok   ':'BAD  ')+n,x===undefined?'':JSON.stringify(x))};
const c=await b.newContext({...devices['iPhone 13 landscape'],deviceScaleFactor:1,serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>T('Seitenfehler',0,e.stack.slice(0,500)));await p.goto('http://localhost:'+PO+'/');await p.waitForFunction(()=>!$('go').disabled);await p.evaluate(()=>$('go').click());await p.waitForTimeout(1500);
for(const seed of[1111,42]){const R=await p.evaluate(seed=>{const o=[],t=(n,k,x)=>o.push([seed+' '+n,!!k,x]);$('vor').hidden=true;spawner=()=>{};UI.death=()=>{};
 S=newState(seed);S.an={s:9};S.bew=1;S.t=4.45;S.airD=4;play();paused=true;E.length=0;if(typeof VORH==='object')VORH.ende();
 let weh=0;const h0=hurt;const wer={};hurt=function(...a){weh++;const g=a[3]||'?';wer[g]=(wer[g]||0)+1;return h0(...a)};
 const lauf=(s,f)=>{for(let n=0;n<s*30;n++){hitstop=LUPE=0;P.stam=P.hp=100;P.food=P.water=90;P.cold=0;S.t=Math.min(S.t,Math.floor(S.t)+.7);paused=false;if(E.some(e=>e.ms==null&&!e.m.prey))E=E.filter(e=>e.ms!=null||e.m.prey);update(1/30);if(f&&f())break}paused=true};
 lauf(2);const r0=rollLoot;for(const m of S.ms.l){m.p=2.5;m.st=2}
 // Abwurf, den man zu Fuß erreicht, Spieler rund 600 px daneben
 EVG.pause=0;const wurf=()=>{const x0=P.x,y0=P.y;for(let v=0;v<40;v++){P.x=x0;P.y=y0;abwurf();const i=S.air.i,X=i%Z.w*T+8,Y=(i/Z.w|0)*T+8;let n=0;for(let k=0;k<16;k++)if(BEG.trocken(X+Math.cos(k/16*TAU)*420,Y+Math.sin(k/16*TAU)*420,X,Y))n++;const o=n>7&&BEG.platz(X,Y,560,640,0);if(o){P.x=o[0];P.y=o[1];return}}};
 // 1. Abwurf wird geholt
 wurf();const i=S.air&&S.air.i;t('Abwurf da',i!=null);let kam=0,min=1e9;lauf(200,()=>{for(const e of E)if(e.abw!=null||e.kab){e.kab=1;kam=1;min=Math.min(min,hyp(e.x-(i%Z.w*T+8),e.y-((i/Z.w|0)*T+8)))}return Z.box[i]&&E.some(e=>e.kab&&e.lad.length)});
 t('jemand kommt',kam,{leute:S.ms.l.map(m=>[Math.round(hyp(m.x*T-P.x,m.y*T-P.y)),m.to>S.t?1:0]).sort((a,b)=>a[0]-b[0]).slice(0,4),zeit:+S.t.toFixed(2),weg:S.air?Math.round(hyp(i%Z.w*T-P.x,(i/Z.w|0)*T-P.y)):-1});t('und plündert ihn',Z.box[i]&&E.some(e=>e.kab&&e.lad.length),Math.round(min));const e=E.find(e=>e.kab&&e.lad.length);t('trägt die Beute',e&&e.lad.length,e&&e.lad.map(q=>q.i));t('Spieler bleibt unbehelligt',weh===0,wer);
 if(e){const n=e.lad.map(q=>q.i),d0=S.st.msk||0;hurtMob(e,999,0,0);lauf(.3);t('wer ihn stellt, bekommt die Beute',(S.st.msk||0)>d0)}
 // 2. Ist man schneller, kehren sie um
 for(const q of E)q.gone=1;MS.e.clear();E.length=0;for(const m of S.ms.l){m.to=0;m.gr=0}wurf();BEG.a=null;BEG.t=0;lauf(120,()=>E.some(e=>e.abw!=null));const da=E.filter(e=>e.abw!=null).length;Z.box[S.air.i]=[];lauf(3);t('zu spät: keiner läuft mehr hin',da>0&&!E.some(e=>e.abw!=null),da);
 // 3. Streit
 for(const q of E)q.gone=1;MS.e.clear();E.length=0;S.air=null;for(const m of S.ms.l){m.to=0;m.gr=0;m.p=3.5;m.st=3}weh=0;let g=null;for(let k=0;k<10&&!g;k++)g=BEG.streit();t('Streit entsteht',g);if(g){const v=g.map(e=>e.hp);let sch=0;lauf(60,()=>{sch=g.some((e,k)=>e.hp<v[k]);return g.some(e=>e.hp<=0)||g.every(e=>!e.jagd)});t('sie kämpfen wirklich',sch,g.map(e=>Math.round(e.hp)));t('Spieler wird nicht hineingezogen',weh===0,weh)}
 hurt=h0;S.t=4.45;SAVE.now(S);t('Speichern ohne Reste',!JSON.stringify(S).match(/"(jagd|abw)":/));return o},seed);for(const r of R)T(...r)}
console.log(bad?bad+' FEHLER':'ALLES OK');await b.close();s.close();process.exit(bad?1:0)})()
