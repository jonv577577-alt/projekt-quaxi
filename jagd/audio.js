/* Quaxi – Musik & Klang
   Eigene Songs, live erzeugt: Melodie, Akkorde, Bass, Arpeggio und Schlagzeug werden pro Song
   aus festen Akkordfolgen und einem festen Zufallssamen gebaut – jeder Song klingt jedes Mal gleich
   (wiedererkennbar), wiederholte Teile bekommen kleine Verzierungen. Die Intensität folgt dem Spiel. */
(function(){
let ctx=null,master,comp,musBus,sfxBus,ambBus,rev,revIn,noiseBuf,L={},on={mus:true,sfx:true};
const mtof=m=>440*Math.pow(2,(m-69)/12);
const SC={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],mix:[0,2,4,5,7,9,10]};
function rng(s){s=s>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function G(v,dst){const g=ctx.createGain();g.gain.value=v;if(dst)g.connect(dst);return g}
function impulse(sec,decay){const n=Math.floor(ctx.sampleRate*sec),b=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++){const t=i/n;d[i]=(Math.random()*2-1)*Math.pow(1-t,decay)*(t<.01?t/.01:1)}}return b}
function init(c){if(ctx)return;ctx=c;
 comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=3.5;comp.attack.value=.006;comp.release.value=.25;comp.connect(ctx.destination);
 master=G(.9,comp);rev=ctx.createConvolver();rev.buffer=impulse(2.6,3.2);revIn=G(1,rev);const revOut=G(.55,master);rev.connect(revOut);
 musBus=G(on.mus?.5:0,master);const ms=G(.28,revIn);musBus.connect(ms);
 sfxBus=G(on.sfx?.85:0,master);const ss=G(.12,revIn);sfxBus.connect(ss);
 ambBus=G(on.sfx?.6:0,master);const as=G(.2,revIn);ambBus.connect(as);
 noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);{const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 for(const k of["mel","chd","bas","arp","drm","fx"])L[k]=G(0,musBus);
 ambInit();if(!c.startRendering){setInterval(tick,25);setInterval(ambTick,250)}}
function pan(dst,p){if(!ctx.createStereoPanner)return dst;const s=ctx.createStereoPanner();s.pan.value=p;s.connect(dst);return s}
function env(g,t,a,peak,d,sus){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(Math.max(.0001,sus||.0001),t+a+d)}
function osc(type,f,t,stop,dst){const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(dst);o.start(t);o.stop(stop);return o}
function noise(t,dur,dst){const s=ctx.createBufferSource();s.buffer=noiseBuf;s.connect(dst);s.start(t,Math.random()*1.5,dur+.05);return s}
// ---------- Instrumente ----------
const INS={
 marimba(t,m,v,d,dst){const f=mtof(m),p=pan(dst,(Math.random()-.5)*.5);const g=G(0,p);env(g,t,.004,.5*v,.9);osc("sine",f,t,t+1.1,g);const g2=G(0,p);env(g2,t,.002,.18*v,.12);osc("sine",f*3.93,t,t+.2,g2);const g3=G(0,p);env(g3,t,.002,.08*v,.05);osc("sine",f*9.2,t,t+.1,g3)},
 kalimba(t,m,v,d,dst){const f=mtof(m),p=pan(dst,(Math.random()-.5)*.7);const g=G(0,p);env(g,t,.003,.38*v,1.3);osc("sine",f,t,t+1.5,g);const g2=G(0,p);env(g2,t,.002,.12*v,.25);osc("sine",f*5.4,t,t+.3,g2);const g3=G(0,p);env(g3,t,.001,.06*v,.04);osc("triangle",f*2,t,t+.1,g3)},
 bell(t,m,v,d,dst){const f=mtof(m),p=pan(dst,(Math.random()-.5)*.6);[[1,.3,2.2],[2.76,.12,1.1],[5.4,.07,.5],[8.9,.03,.25]].forEach(([r,a,dd])=>{if(f*r>19000)return;const g=G(0,p);env(g,t,.003,a*v,dd);osc("sine",f*r,t,t+dd+.1,g)})},
 epiano(t,m,v,d,dst){const f=mtof(m),p=pan(dst,(Math.random()-.5)*.4);const g=G(0,p);env(g,t,.006,.22*v,Math.max(.6,d*1.2));const c=osc("sine",f,t,t+d*1.3+.4,g);const mo=ctx.createOscillator(),mg=G(0);mo.frequency.value=f;mg.gain.setValueAtTime(f*1.6,t);mg.gain.exponentialRampToValueAtTime(f*.15,t+.4);mo.connect(mg);mg.connect(c.frequency);mo.start(t);mo.stop(t+d*1.3+.4)},
 pluck(t,m,v,d,dst){const f=mtof(m),fl=ctx.createBiquadFilter();fl.type="lowpass";fl.Q.value=2;fl.frequency.setValueAtTime(4200,t);fl.frequency.exponentialRampToValueAtTime(500,t+.35);const g=G(0,pan(dst,(Math.random()-.5)*.6));fl.connect(g);env(g,t,.003,.16*v,.45);osc("sawtooth",f,t,t+.55,fl);osc("square",f*1.005,t,t+.55,fl)},
 whistle(t,m,v,d,dst){const f=mtof(m),g=G(0,dst);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.13*v,t+.05);g.gain.setValueAtTime(.13*v,t+Math.max(.06,d-.08));g.gain.exponentialRampToValueAtTime(.0001,t+d+.12);const o=osc("sine",f,t,t+d+.15,g);const lf=ctx.createOscillator(),lg=G(0);lf.frequency.value=5.3;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.012,t+Math.min(.35,d));lf.connect(lg);lg.connect(o.frequency);lf.start(t);lf.stop(t+d+.15);const g2=G(0,dst);env(g2,t,.02,.025*v,d);osc("triangle",f*2,t,t+d+.1,g2)},
 pad(t,notes,v,d,dst){const fl=ctx.createBiquadFilter();fl.type="lowpass";fl.frequency.value=1400;fl.Q.value=.6;const g=G(0,dst);fl.connect(g);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05*v,t+Math.min(1.2,d*.4));g.gain.setValueAtTime(.05*v,t+d*.85);g.gain.exponentialRampToValueAtTime(.0001,t+d+.6);
  for(const m of notes)for(const dt of[-7,6]){const o=osc("sawtooth",mtof(m),t,t+d+.7,pan(fl,dt>0?.35:-.35));o.detune.value=dt}},
 bass(t,m,v,d,dst){const f=mtof(m),fl=ctx.createBiquadFilter();fl.type="lowpass";fl.frequency.value=520;const g=G(0,dst);fl.connect(g);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.2*v,t+.012);g.gain.exponentialRampToValueAtTime(.11*v,t+.18);g.gain.setValueAtTime(.11*v,t+Math.max(.05,d-.06));g.gain.exponentialRampToValueAtTime(.0001,t+d+.08);osc("sine",f,t,t+d+.1,fl);const t2=G(.35,fl);osc("triangle",f,t,t+d+.1,t2)},
 kick(t,v,dst){const g=G(0,dst);env(g,t,.002,.5*v,.26);const o=osc("sine",150,t,t+.4,g);o.frequency.exponentialRampToValueAtTime(42,t+.13)},
 snare(t,v,dst){const bp=ctx.createBiquadFilter();bp.type="bandpass";bp.frequency.value=1900;bp.Q.value=.8;const g=G(0,dst);bp.connect(g);env(g,t,.002,.35*v,.16);noise(t,.2,bp);const g2=G(0,dst);env(g2,t,.002,.25*v,.08);osc("triangle",190,t,t+.1,g2)},
 hat(t,v,dst,open){const hp=ctx.createBiquadFilter();hp.type="highpass";hp.frequency.value=7200;const g=G(0,pan(dst,.25));hp.connect(g);env(g,t,.001,.2*v,open?.22:.045);noise(t,open?.3:.08,hp)},
 shaker(t,v,dst){const bp=ctx.createBiquadFilter();bp.type="bandpass";bp.frequency.value=5200;bp.Q.value=1.2;const g=G(0,pan(dst,-.3));bp.connect(g);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.11*v,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.09);noise(t,.12,bp)},
 clap(t,v,dst){const bp=ctx.createBiquadFilter();bp.type="bandpass";bp.frequency.value=1300;bp.Q.value=1.4;const g=G(0,dst);bp.connect(g);for(const o of[0,.012,.024]){g.gain.setValueAtTime(.3*v,t+o);g.gain.exponentialRampToValueAtTime(.02,t+o+.01)}g.gain.exponentialRampToValueAtTime(.0001,t+.2);noise(t,.22,bp)},
 crackle(t,dst){const g=G(0,dst);g.gain.setValueAtTime(.05*Math.random(),t);g.gain.exponentialRampToValueAtTime(.0001,t+.01);const hp=ctx.createBiquadFilter();hp.type="highpass";hp.frequency.value=2500;hp.connect(g);noise(t,.015,hp)}
};
// ---------- Songs ----------
// prog: Akkorde als Stufe (0=I) + Art; Teile A/B mit je 8 Takten (pro Akkord 1 Takt, Folge wird wiederholt)
const SONGS=[
 {n:"Quaxis Morgen",bpm:92,root:60,sc:"maj",seed:11,mel:"marimba",arp:"kalimba",chd:"pad",drums:"soft",swing:0,
  A:[0,5,3,4],B:[3,4,2,5],form:["A","A","B","A"],rh:[[0,4,6,8,12],[0,2,4,8,10,12],[0,6,8,14],[0,4,8]]},
 {n:"Fliegenfieber",bpm:114,root:57,sc:"dor",seed:23,mel:"whistle",arp:"pluck",chd:"epiano",drums:"groove",swing:0,
  A:[0,3,6,4],B:[5,6,0,4],form:["A","B","A","B"],rh:[[0,3,6,8,11,14],[0,2,4,6,10,12],[0,4,7,10],[2,4,8,11,12]]},
 {n:"Sumpf-Lofi",bpm:78,root:53,sc:"maj",seed:37,mel:"epiano",arp:"bell",chd:"pad",drums:"lofi",swing:.17,
  A:[0,2,1,4],B:[3,2,5,4],form:["A","A","B","A"],rh:[[0,6,8,10],[0,4,10,12],[2,6,8],[0,3,8,11]]},
 {n:"Glühwürmchen-Tanz",bpm:104,root:62,sc:"mix",seed:51,mel:"bell",arp:"kalimba",chd:"epiano",drums:"groove",swing:.08,
  A:[0,6,3,0],B:[3,4,6,0],form:["A","A","B","B"],rh:[[0,4,6,10,12],[0,2,8,12,14],[0,6,8,12],[4,6,8,10,12]]},
 {n:"Dunkelwald-Geheimnis",bpm:72,root:57,sc:"min",seed:67,mel:"kalimba",arp:"bell",chd:"pad",drums:"soft",swing:.1,
  A:[0,5,3,4],B:[5,3,0,4],form:["A","B","A","B"],rh:[[0,6,8,14],[0,4,8],[2,6,10,12],[0,8,12]]},
 {n:"Wolkenflug",bpm:96,root:64,sc:"maj",seed:79,mel:"bell",arp:"kalimba",chd:"pad",drums:"soft",swing:.06,
  A:[0,4,5,3],B:[1,4,0,4],form:["A","A","B","A"],rh:[[0,4,8,12],[0,6,8,10,14],[0,8,10],[2,4,8,12]]},
 {n:"Klippensprung",bpm:124,root:55,sc:"dor",seed:91,mel:"whistle",arp:"pluck",chd:"epiano",drums:"groove",swing:0,
  A:[0,6,3,4],B:[3,0,6,4],form:["A","A","B","A"],rh:[[0,2,4,8,10,12],[0,3,6,8,12,14],[0,4,6,10],[0,2,8,10,12]]},
 // nur auf Anforderung (Boss-Kampf): wird beim normalen Weiterschalten übersprungen
 {n:"Storchenalarm",bpm:142,root:52,sc:"min",seed:113,mel:"pluck",arp:"pluck",chd:"epiano",drums:"groove",swing:0,solo:1,
  A:[0,5,6,0],B:[3,4,5,6],form:["A","A","B","A"],rh:[[0,2,3,6,8,10,11,14],[0,3,6,8,12],[0,2,4,6,8,12,14],[0,3,6,10,12]]}
];
function nextSong(i){const n=SONGS.length;i=((i%n)+n)%n;for(let k=0;k<n&&SONGS[i].solo;k++)i=(i+1)%n;return i}
function chordNotes(S,deg,seventh){const sc=SC[S.sc],n=[];for(const k of seventh?[0,2,4,6]:[0,2,4]){const d=deg+k,oct=Math.floor(d/7);n.push(S.root+sc[((d%7)+7)%7]+12*oct)}return n}
function scaleNote(S,step){const sc=SC[S.sc],oct=Math.floor(step/7);return S.root+12+sc[((step%7)+7)%7]+12*oct}
// Melodie eines Teils fest aus dem Samen bauen (Motiv – Antwort – Motiv – Kadenz)
function buildPart(S,part,ver){const prog=S[part],r=rng(S.seed*97+(part==="A"?1:2)),out=[];let cur=2;const motif=[];
 for(let bar=0;bar<8;bar++){const deg=prog[bar%prog.length];const ct=[0,2,4].map(k=>deg+k);let rh;
  if(bar===2||bar===6)rh=motif[0].rh;else if(bar===3)rh=motif[1]?motif[1].rh:S.rh[1];else if(bar===7)rh=[0,4,8];else rh=S.rh[(r()*S.rh.length)|0];
  const notes=[];for(let i=0;i<rh.length;i++){const st=rh[i],strong=st%8===0;let target;
   if(bar===7&&i===rh.length-1)target=deg+7*Math.round((cur-deg)/7);
   else if(strong||r()<.45){let best=null,bd=99;for(const c of ct)for(const o of[-7,0,7]){const x=c+o,dd=Math.abs(x-cur)+(r()*1.2);if(dd<bd&&x>-2&&x<10){bd=dd;best=x}}target=best}
   else target=cur+(r()<.5?1:-1)*(r()<.8?1:2);
   target=Math.max(-2,Math.min(10,target));const len=(i<rh.length-1?rh[i+1]:16)-st;notes.push([st,Math.min(len,bar===7&&i===rh.length-1?16:len),target]);cur=target}
  if(bar===0||bar===1)motif.push({rh});
  // Verzierung bei Wiederholung
  if(ver&&bar%2===1&&notes.length<6){const extra=[];for(const nn of notes){if(nn[1]>=4&&r()<.5){extra.push([nn[0]+2,2,nn[2]+1]);nn[1]=2}}notes.push(...extra);notes.sort((a,b)=>a[0]-b[0])}
  out.push({deg,notes})}return out}
const DR={
 soft:{k:[0,8],s:[],h:[],sh:[0,2,4,6,8,10,12,14],acc:[2,6,10,14]},
 groove:{k:[0,6,8,11],s:[4,12],h:[0,2,4,6,8,10,12,14],gh:[3,7,15],o:[14]},
 lofi:{k:[0,7,10],s:[4,12],h:[0,2,4,6,8,10,12,14],crk:true}};
// ---------- Ablauf ----------
const M={pool:null,song:0,part:0,bar:0,step:0,next:0,parts:null,int:0,target:0,running:false,cycles:0,switchAt:0,fade:1,menu:true,rep:0};
function startSong(i,t){M.song=i%SONGS.length;const S=SONGS[M.song];M.parts={A:[buildPart(S,"A",0),buildPart(S,"A",1)],B:[buildPart(S,"B",0),buildPart(S,"B",1)]};M.part=0;M.bar=0;M.step=0;M.rep=0;M.next=Math.max(t||ctx.currentTime+.1,ctx.currentTime+.05);M.cycles=0}
function layers(){const i=M.int;const T=ctx.currentTime;const set=(k,v)=>L[k].gain.setTargetAtTime(v*M.fade,T,.8);
 set("mel",.9);set("chd",i>=0?.8:0);set("arp",i>=1?.55:.25);set("bas",i>=1?.7:0);set("drm",i>=2?.9:i>=1?.42:0)}
function schedStep(t){const S=SONGS[M.song],sp=60/S.bpm/4;const partName=S.form[M.part],pv=M.parts[partName][M.rep%2],bar=pv[M.bar],st=M.step;
 const sw=(st%2===1)?S.swing*sp*2:0,tt=t+sw;const deg=bar.deg,chord=chordNotes(S,deg,S.chd==="epiano"),barLen=sp*16;
 if(st===0){if(S.chd==="pad")INS.pad(t,chord.map(n=>n),1,barLen,L.chd);else{INS.epiano(t,chord[0],.7,barLen*.45,L.chd);for(const n of chord.slice(1))INS.epiano(t+.01,n,.55,barLen*.45,L.chd)}}
 if(S.chd==="epiano"&&st===10){for(const n of chord)INS.epiano(tt,n,.45,sp*5,L.chd)}
 // Bass
 const bRoot=chordNotes(S,deg,false)[0]-24;const bpat=S.drums==="groove"?[0,3,6,8,10,14]:S.drums==="lofi"?[0,7,10]:[0,8];
 if(bpat.includes(st))INS.bass(tt,st===14||st===10?bRoot+(st===14?7:12):bRoot,st===0?1:.75,sp*(st===0?3:2),L.bas);
 // Arpeggio
 if(st%2===0){const seq=[0,1,2,1,0,2,1,2],k=seq[(st/2)%8];INS[S.arp](tt,chord[k%chord.length]+12,.55+(st%8===0?.2:0),sp*2,L.arp)}
 // Melodie
 for(const nn of bar.notes)if(nn[0]===st)INS[S.mel](tt,scaleNote(S,nn[2]),.9,nn[1]*sp,L.mel);
 // Schlagzeug
 const D=DR[S.drums];const last=M.bar===7;
 if(D.k&&D.k.includes(st))INS.kick(t,st===0?1:.75,L.drm);
 if(D.s&&D.s.includes(st))(S.drums==="lofi"?INS.clap:INS.snare)(tt,1,L.drm);
 if(D.h&&D.h.includes(st))INS.hat(tt,st%4===0?.8:.55,L.drm,D.o&&D.o.includes(st));
 if(D.gh&&D.gh.includes(st))INS.hat(tt,.3,L.drm);
 if(D.sh&&D.sh.includes(st))INS.shaker(tt,D.acc&&D.acc.includes(st)?1:.6,L.drm);
 if(last&&st>=12&&S.drums!=="soft")INS.snare(tt,.35+(st-12)*.15,L.drm);
 if(D.crk&&Math.random()<.5)INS.crackle(t+Math.random()*sp,L.drm);
 // weiter
 M.step++;if(M.step>=16){M.step=0;M.bar++;if(M.bar>=8){M.bar=0;M.part++;if(M.part>=S.form.length){M.part=0;M.rep++;M.cycles++}}}}
function tick(){if(!ctx||!M.running||ctx.state!=="running")return;const S=SONGS[M.song],sp=60/S.bpm/4;
 // Intensität sanft anpassen
 if(M.int!==M.target){M.int=M.target;layers()}
 if(M.next<ctx.currentTime-.5)M.next=ctx.currentTime+.05; // nach Hänger/Hintergrund nicht nachholen
 while(M.next<ctx.currentTime+.14){
  // Songwechsel nach zwei Durchläufen, immer am Taktanfang
  if(M.step===0&&M.bar===0&&M.part===0&&M.cycles>=2){M.fade=0;layers();const nt=M.next+.6;startSong(M.pool?M.pool[(M.pool.indexOf(M.song)+1)%M.pool.length]:nextSong(M.song+1),nt);setTimeout(()=>{M.fade=1;layers()},700);continue}
  schedStep(M.next);M.next+=sp}}
// ---------- Soundkulisse ----------
const AMB={};
function loopNoise(dst){const s=ctx.createBufferSource();s.buffer=noiseBuf;s.loop=true;s.connect(dst);s.start();return s}
function ambInit(){
 // Wind
 const wf=ctx.createBiquadFilter();wf.type="bandpass";wf.frequency.value=420;wf.Q.value=.5;AMB.wg=G(.0001,pan(ambBus,0));wf.connect(AMB.wg);loopNoise(wf);AMB.wf=wf;
 // Fliegen am Berg
 const bf=ctx.createBiquadFilter();bf.type="bandpass";bf.frequency.value=700;bf.Q.value=1.2;AMB.fg=G(.0001,ambBus);bf.connect(AMB.fg);
 for(const f of[188,203,231,176]){const o=ctx.createOscillator();o.type="sawtooth";o.frequency.value=f;const am=G(.5,bf);const lf=ctx.createOscillator(),lg=G(.5);lf.frequency.value=5+Math.random()*9;lf.connect(lg);lg.connect(am.gain);o.connect(am);o.start();lf.start();const dr=ctx.createOscillator(),dg=G(f*.03);dr.frequency.value=.3+Math.random()*.5;dr.connect(dg);dg.connect(o.frequency);dr.start()}
 // Wasser
 const wa=ctx.createBiquadFilter();wa.type="lowpass";wa.frequency.value=900;AMB.wa=wa;AMB.wag=G(.0001,ambBus);wa.connect(AMB.wag);loopNoise(wa);
 // Wasserfall
 const fl1=ctx.createBiquadFilter();fl1.type="lowpass";fl1.frequency.value=1600;const fh1=ctx.createBiquadFilter();fh1.type="highpass";fh1.frequency.value=160;fl1.connect(fh1);AMB.fall=G(.0001,ambBus);fh1.connect(AMB.fall);loopNoise(fl1);
 // Bienen
 const bb=ctx.createBiquadFilter();bb.type="bandpass";bb.frequency.value=1100;bb.Q.value=2;AMB.bee=G(.0001,pan(ambBus,.3));bb.connect(AMB.bee);
 for(const f of[226,241,258]){const o=ctx.createOscillator();o.type="sawtooth";o.frequency.value=f;const am=G(.4,bb);const lf=ctx.createOscillator(),lg=G(.4);lf.frequency.value=3+Math.random()*4;lf.connect(lg);lg.connect(am.gain);o.connect(am);o.start();lf.start()}
 // Brandung (Meer)
 const sf=ctx.createBiquadFilter();sf.type="lowpass";sf.frequency.value=600;AMB.sf=sf;AMB.surf=G(.0001,ambBus);sf.connect(AMB.surf);loopNoise(sf);
 // Lava-Grollen
 const lf2=ctx.createBiquadFilter();lf2.type="lowpass";lf2.frequency.value=140;AMB.lava=G(.0001,ambBus);lf2.connect(AMB.lava);loopNoise(lf2);
 // Magisches Summen (Pilzhain, Kristall)
 AMB.hum=G(.0001,ambBus);const hl=ctx.createBiquadFilter();hl.type="lowpass";hl.frequency.value=900;hl.connect(AMB.hum);for(const f of[220,277.2,329.6,440.5]){const o=ctx.createOscillator();o.type="triangle";o.frequency.value=f;const g=G(.25,hl);const lf=ctx.createOscillator(),lg=G(.2);lf.frequency.value=.1+Math.random()*.2;lf.connect(lg);lg.connect(g.gain);o.connect(g);o.start();lf.start()}
 AMB.birdT=2;AMB.frogT=6;AMB.crT=1;AMB.dripT=1;AMB.chimeT=2;AMB.ps={heap:0,pond:0,wind:.5,night:0,birds:1,frogs:1,fall:0,bees:0,drip:0,chime:0,surf:0,gull:0,lava:0,rustle:0,hum:0};AMB.gullT=3;AMB.rusT=1;AMB.popT=1}
function drip(t){const p=pan(ambBus,(Math.random()-.5)*1.6),g=G(0,p);env(g,t,.002,.05,.09);const o=osc("sine",900+Math.random()*500,t,t+.12,g);o.frequency.exponentialRampToValueAtTime(2400+Math.random()*800,t+.06)}
function chime(t){const k=SONGS[M.song].root+24,sc=[0,2,4,7,9,12,14];for(let i=0;i<2+(Math.random()*3|0);i++)INS.bell(t+i*(.12+Math.random()*.2),k+sc[(Math.random()*sc.length)|0],.25,.4,pan(ambBus,(Math.random()-.5)*1.4))}
function bird(t){const kind=(Math.random()*4)|0,p=pan(ambBus,(Math.random()-.5)*1.6),v=.04+Math.random()*.05;const n=kind===0?3+(Math.random()*4|0):kind===1?2:kind===2?6:4;let tt=t;
 for(let i=0;i<n;i++){const g=G(0,p);const f0=kind===0?2600+Math.random()*600:kind===1?1900:kind===2?3800:3000,f1=kind===1?2900:f0*(1.2+Math.random()*.4),d=kind===2?.05:kind===1?.22:.09;
  g.gain.setValueAtTime(.0001,tt);g.gain.exponentialRampToValueAtTime(v,tt+.015);g.gain.exponentialRampToValueAtTime(.0001,tt+d);const o=osc("sine",f0,tt,tt+d+.02,g);o.frequency.exponentialRampToValueAtTime(f1,tt+d*.8);tt+=d+(kind===2?.03:.06+Math.random()*.08)}}
function cricket(t,n){const p=pan(ambBus,(Math.random()-.5)*1.8),f=4200+Math.random()*900,v=.012*n;for(let k=0;k<3+(Math.random()*3|0);k++){const tt=t+k*.07,g=G(0,p);env(g,tt,.004,v,.035);osc("sine",f,tt,tt+.05,g)}}
function owl(t){const p=pan(ambBus,(Math.random()-.5)*1.4);[[0,.35],[.5,.6]].forEach(([d,l])=>{const tt=t+d,g=G(0,p);g.gain.setValueAtTime(.0001,tt);g.gain.exponentialRampToValueAtTime(.035,tt+.06);g.gain.exponentialRampToValueAtTime(.0001,tt+l);const o=osc("sine",380,tt,tt+l+.05,g);o.frequency.exponentialRampToValueAtTime(330,tt+l)})}
function farFrog(t){const p=pan(ambBus,(Math.random()-.5)*1.8);for(let k=0;k<2+(Math.random()*2|0);k++){const tt=t+k*.32,g=G(0,p),fl=ctx.createBiquadFilter();fl.type="lowpass";fl.frequency.value=700;fl.connect(g);env(g,tt,.02,.035,.16);const o=osc("sawtooth",130+Math.random()*30,tt,tt+.2,fl);o.frequency.exponentialRampToValueAtTime(95,tt+.15)}}
function gull(t){const p=pan(ambBus,(Math.random()-.5)*1.6),n=1+(Math.random()*3|0);for(let i=0;i<n;i++){const tt=t+i*(.28+Math.random()*.15),g=G(0,p),f=1500+Math.random()*350,fl=ctx.createBiquadFilter();fl.type="bandpass";fl.frequency.value=2200;fl.Q.value=1.5;fl.connect(g);g.gain.setValueAtTime(.0001,tt);g.gain.exponentialRampToValueAtTime(.05,tt+.04);g.gain.exponentialRampToValueAtTime(.0001,tt+.32);const o=osc("sawtooth",f,tt,tt+.35,fl);o.frequency.setValueAtTime(f,tt);o.frequency.exponentialRampToValueAtTime(f*1.25,tt+.06);o.frequency.exponentialRampToValueAtTime(f*.62,tt+.3)}}
function rustle(t,v){const p=pan(ambBus,(Math.random()-.5)*1.8);for(let k=0;k<3+(Math.random()*4|0);k++){const tt=t+k*(.04+Math.random()*.06),hp=ctx.createBiquadFilter();hp.type="bandpass";hp.frequency.value=3000+Math.random()*2500;hp.Q.value=.8;const g=G(0,p);hp.connect(g);env(g,tt,.005,.06*Math.min(1.2,v),.05+Math.random()*.08);noise(tt,.14,hp)}}
function lavaPop(t){const p=pan(ambBus,(Math.random()-.5)*1.6),g=G(0,p);env(g,t,.004,.06,.18);const o=osc("sine",140+Math.random()*80,t,t+.22,g);o.frequency.exponentialRampToValueAtTime(55,t+.18)}
function ambTick(){if(!ctx||ctx.state!=="running")return;const T=ctx.currentTime,P=AMB.ps;
 AMB.wg.gain.setTargetAtTime(.035+.03*Math.sin(T*.13)*Math.sin(T*.07)+.02*P.wind,T,1.2);AMB.wf.frequency.setTargetAtTime(380+160*Math.sin(T*.11),T,1.5);
 AMB.fg.gain.setTargetAtTime(.0001+.05*P.heap,T,.4);AMB.wag.gain.setTargetAtTime(.0001+.05*P.pond,T,.5);AMB.wa.frequency.setTargetAtTime(700+Math.random()*700,T,.1);
 AMB.fall.gain.setTargetAtTime(.0001+.11*P.fall,T,.6);AMB.bee.gain.setTargetAtTime(.0001+.03*P.bees*(.4+.6*Math.max(0,Math.sin(T*.4)*Math.sin(T*.23))),T,.5);
 if(P.drip>0){AMB.dripT-=.25;if(AMB.dripT<=0){AMB.dripT=(.4+Math.random()*2.2)/P.drip;drip(T+.02)}}
 if(P.chime>0){AMB.chimeT-=.25;if(AMB.chimeT<=0){AMB.chimeT=(4+Math.random()*7)/P.chime;chime(T+.02)}}
 AMB.birdT-=.25;if(AMB.birdT<=0){const bf=P.birds==null?1:P.birds;AMB.birdT=(2+Math.random()*7)/Math.max(.15,bf);if(Math.random()>P.night){if(bf>.05)bird(T+.05)}else if(Math.random()<.18)owl(T+.05)}
 if(P.night>.3){AMB.crT-=.25;if(AMB.crT<=0){AMB.crT=.5+Math.random()*1.5;cricket(T+.02,P.night)}}
 {const sw=.5+.5*Math.sin(T*.85)*Math.sin(T*.31+1);AMB.surf.gain.setTargetAtTime(.0001+.09*(P.surf||0)*(.25+.75*sw),T,.6);AMB.sf.frequency.setTargetAtTime(350+500*sw,T,.6);
  AMB.lava.gain.setTargetAtTime(.0001+.12*(P.lava||0),T,.8);AMB.hum.gain.setTargetAtTime(.0001+.022*(P.hum||0)*(.6+.4*Math.sin(T*.2)),T,1)}
 if(P.gull>0){AMB.gullT-=.25;if(AMB.gullT<=0){AMB.gullT=(3+Math.random()*8)/P.gull;gull(T+.05)}}
 if(P.rustle>0){AMB.rusT-=.25;if(AMB.rusT<=0){AMB.rusT=(.8+Math.random()*2.5)/P.rustle;rustle(T+.02,P.rustle)}}
 if(P.lava>0){AMB.popT-=.25;if(AMB.popT<=0){AMB.popT=(.4+Math.random()*1.6)/P.lava;lavaPop(T+.02)}}
 AMB.frogT-=.25;if(AMB.frogT<=0){const ff=P.frogs==null?1:P.frogs;AMB.frogT=(6+Math.random()*12)/Math.max(.1,ff);if(ff>.05)farFrog(T+.05)}}
// ---------- Effekte (passen zur Tonart des laufenden Songs) ----------
function key(){return SONGS[M.song].root}
const FX={
 thunder(near){if(!ctx)return;const t=ctx.currentTime,v=near?.5:.28;
  const bp=ctx.createBiquadFilter();bp.type="bandpass";bp.frequency.value=near?1800:900;bp.Q.value=.7;const g0=G(0,sfxBus);bp.connect(g0);env(g0,t,.004,v*.7,near?.35:.2);noise(t,.4,bp);
  const lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.setValueAtTime(near?520:320,t);lp.frequency.exponentialRampToValueAtTime(90,t+2.6);const g=G(0,sfxBus);lp.connect(g);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.12);g.gain.exponentialRampToValueAtTime(v*.55,t+.7);g.gain.exponentialRampToValueAtTime(v*.7,t+1.1);g.gain.exponentialRampToValueAtTime(.0001,t+3);
  for(let i=0;i<3;i++)noise(t+i*.95,1,lp);const g2=G(0,sfxBus);env(g2,t+.05,.08,v*.6,2.2);const o=osc("sine",52,t+.05,t+2.4,g2);o.frequency.exponentialRampToValueAtTime(34,t+2.3)},
 tone(f,d,type,vol){if(!ctx)return;const t=ctx.currentTime,g=G(0,sfxBus);let dst=g;if(type==="square"||type==="sawtooth"){const fl=ctx.createBiquadFilter();fl.type="lowpass";fl.frequency.value=Math.min(6000,f*4);fl.connect(g);dst=fl}
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.001,(vol||.12)*1.1),t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d+.05);const o=osc(type||"sine",f,t,t+d+.08,dst);o.frequency.exponentialRampToValueAtTime(f*1.18,t+d)},
 slurp(){if(!ctx)return;const t=ctx.currentTime;const bp=ctx.createBiquadFilter();bp.type="bandpass";bp.Q.value=3;bp.frequency.setValueAtTime(700,t);bp.frequency.exponentialRampToValueAtTime(2600,t+.09);const g=G(0,sfxBus);bp.connect(g);env(g,t,.005,.22,.1);noise(t,.14,bp);
  const g2=G(0,sfxBus);env(g2,t+.07,.004,.2,.09);const o=osc("sine",520,t+.07,t+.2,g2);o.frequency.exponentialRampToValueAtTime(180,t+.16)},
 chomp(){if(!ctx)return;const t=ctx.currentTime;const lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=1400;const g=G(0,sfxBus);lp.connect(g);env(g,t,.003,.26,.07);noise(t,.1,lp);const g2=G(0,sfxBus);env(g2,t,.003,.25,.12);const o=osc("sine",160,t,t+.15,g2);o.frequency.exponentialRampToValueAtTime(70,t+.12)},
 gulp(r){if(!ctx)return;const t=ctx.currentTime;const g=G(0,sfxBus);env(g,t,.004,.25,.12);const o=osc("sine",340,t,t+.16,g);o.frequency.exponentialRampToValueAtTime(130,t+.12);if(r>=1)INS.bell(t+.06,key()+24+[0,4,7,12][Math.min(3,r)],.5,.3,sfxBus)},
 coins(n){if(!ctx)return;const t=ctx.currentTime,k=key()+24,sc=[0,4,7,12,16];for(let i=0;i<Math.min(5,n||3);i++)INS.bell(t+i*.06,k+sc[i],.55,.3,sfxBus)},
 level(){if(!ctx)return;const t=ctx.currentTime,k=key()+12;[0,4,7,12].forEach((s,i)=>INS.marimba(t+i*.09,k+s,1,.3,sfxBus));INS.bell(t+.38,k+24,.8,.6,sfxBus);INS.bell(t+.38,k+19,.6,.6,sfxBus);for(let i=0;i<8;i++)INS.bell(t+.45+i*.04,k+12+[0,2,4,7,9,12,14,16][i],.25,.2,sfxBus)},
 treasure(){if(!ctx)return;const t=ctx.currentTime,k=key()+12;[0,7,12,16,19,24].forEach((s,i)=>INS.kalimba(t+i*.07,k+s,.9,.3,sfxBus))},
 thud(){if(!ctx)return;INS.kick(ctx.currentTime,.7,sfxBus)},
 whoosh(){if(!ctx)return;const t=ctx.currentTime,bp=ctx.createBiquadFilter();bp.type="bandpass";bp.Q.value=1.5;bp.frequency.setValueAtTime(300,t);bp.frequency.exponentialRampToValueAtTime(2400,t+.25);const g=G(0,sfxBus);bp.connect(g);env(g,t,.06,.18,.25);noise(t,.35,bp)},
 dbl(){if(!ctx)return;const t=ctx.currentTime,g=G(0,sfxBus);env(g,t,.004,.12,.16);const o=osc("triangle",520,t,t+.2,g);o.frequency.exponentialRampToValueAtTime(1300,t+.14);const k=key()+24;INS.bell(t+.05,k+7,.35,.3,sfxBus)},
 land(v){if(!ctx)return;const t=ctx.currentTime,lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=380;const g=G(0,sfxBus);lp.connect(g);env(g,t,.003,.12*(v||1),.09);noise(t,.1,lp);const g2=G(0,sfxBus);env(g2,t,.002,.1*(v||1),.08);const o=osc("sine",120,t,t+.12,g2);o.frequency.exponentialRampToValueAtTime(55,t+.08)},
 step(k){if(!ctx)return;const t=ctx.currentTime,bp=ctx.createBiquadFilter();bp.type="bandpass";bp.frequency.value=k==="stone"?2400:k==="cloud"?600:k==="wood"?900:1500;bp.Q.value=k==="wood"?4:1;const g=G(0,pan(sfxBus,(Math.random()-.5)*.3));bp.connect(g);env(g,t,.002,k==="cloud"?.035:.08,.04);noise(t,.06,bp)},
 splash(){if(!ctx)return;const t=ctx.currentTime,lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.setValueAtTime(3500,t);lp.frequency.exponentialRampToValueAtTime(400,t+.35);const g=G(0,sfxBus);lp.connect(g);env(g,t,.005,.22,.35);noise(t,.4,lp);for(let i=0;i<4;i++){const tt=t+.05+Math.random()*.25,g2=G(0,sfxBus);env(g2,tt,.002,.04,.05);const o=osc("sine",700+Math.random()*900,tt,tt+.08,g2);o.frequency.exponentialRampToValueAtTime(1800+Math.random()*900,tt+.05)}},
 swing(){if(!ctx)return;const t=ctx.currentTime,bp=ctx.createBiquadFilter();bp.type="bandpass";bp.Q.value=2;bp.frequency.setValueAtTime(500,t);bp.frequency.exponentialRampToValueAtTime(1600,t+.18);bp.frequency.exponentialRampToValueAtTime(400,t+.36);const g=G(0,sfxBus);bp.connect(g);env(g,t,.06,.16,.3);noise(t,.4,bp)},
 combo(n){if(!ctx)return;const t=ctx.currentTime,k=key()+12,sc=[0,2,4,5,7,9,11,12,14,16,17,19,21,23,24];const m=k+sc[Math.min(sc.length-1,n)];INS.marimba(t,m,.8,.3,sfxBus);INS.bell(t+.02,m+12,.35,.3,sfxBus)},
 hurt(){if(!ctx)return;const t=ctx.currentTime,g=G(0,sfxBus);env(g,t,.004,.16,.22);const o=osc("square",330,t,t+.26,g);o.frequency.exponentialRampToValueAtTime(110,t+.22);const lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=900;const g2=G(0,sfxBus);lp.connect(g2);env(g2,t,.002,.2,.12);noise(t,.14,lp)},
 clack(){if(!ctx)return;const t=ctx.currentTime;for(let i=0;i<9;i++){const bp=ctx.createBiquadFilter();bp.type="bandpass";bp.frequency.value=1400+(i%2)*600;bp.Q.value=5;const g=G(0,sfxBus);bp.connect(g);const tt=t+i*.055;g.gain.setValueAtTime(.0001,tt);g.gain.exponentialRampToValueAtTime(.45,tt+.004);g.gain.exponentialRampToValueAtTime(.0001,tt+.045);noise(tt,.05,bp)}},
 beep(hi){if(!ctx)return;const t=ctx.currentTime,g=G(0,sfxBus);env(g,t,.004,hi?.12:.09,hi?.45:.16);osc("triangle",hi?1046:659,t,t+(hi?.5:.2),g);if(hi){const g2=G(0,sfxBus);env(g2,t,.004,.06,.45);osc("triangle",1318,t,t+.5,g2)}},
 bossHit(){if(!ctx)return;const t=ctx.currentTime;INS.kick(t,.9,sfxBus);const g=G(0,sfxBus);env(g,t,.004,.13,.32);const o=osc("triangle",760,t,t+.36,g);o.frequency.exponentialRampToValueAtTime(230,t+.32)},
 fanfare(){if(!ctx)return;const t=ctx.currentTime,k=key()+12;[[0,0],[.14,4],[.28,7],[.46,12]].forEach(([d,s])=>{INS.marimba(t+d,k+s,1,.4,sfxBus);INS.bell(t+d,k+s+12,.5,.4,sfxBus)});[0,4,7,12].forEach(s=>INS.kalimba(t+.7,k+s,.8,.8,sfxBus))},
 croak(){if(!ctx)return;const t=ctx.currentTime;for(const [d,f] of[[0,170],[.16,150]]){const fl=ctx.createBiquadFilter();fl.type="lowpass";fl.frequency.value=900;const g=G(0,sfxBus);fl.connect(g);env(g,t+d,.02,.12,.13);const o=osc("sawtooth",f,t+d,t+d+.17,fl);o.frequency.exponentialRampToValueAtTime(f*.7,t+d+.14)}}
};
window.QXA={init,FX,SONGS,M,_step:t=>schedStep(t),_start:(i,t)=>startSong(i,t),_layers:()=>layers(),
 play(){if(!ctx)return;if(!M.running){M.running=true;if(M.pool&&!M.pool.includes(M.song))M.song=M.pool[0];startSong(M.song,ctx.currentTime+.15);layers()}},
 intensity(v){M.target=v},
 setMusic(b){on.mus=!!b;if(musBus)musBus.gain.setTargetAtTime(b?.5:0,ctx.currentTime,.3)},
 setSfx(b){on.sfx=!!b;if(sfxBus){sfxBus.gain.setTargetAtTime(b?.85:0,ctx.currentTime,.1);ambBus.gain.setTargetAtTime(b?.6:0,ctx.currentTime,.3)}},
 amb(o){if(AMB.ps)Object.assign(AMB.ps,o)},
 next(){if(!ctx)return;startSong(nextSong(M.song+1),ctx.currentTime+.2)},
 // Song-Auswahl für ein Gebiet: wechselt weich, wenn der laufende Song nicht in der Auswahl ist
 pool(arr){M.pool=arr&&arr.length?arr.slice():null;if(!ctx||!M.running||!M.pool||M.pool.includes(M.song))return;M.fade=0;layers();const nt=ctx.currentTime+.9;setTimeout(()=>{startSong(M.pool[0],Math.max(nt,ctx.currentTime+.05));M.fade=1;layers()},850)},
 get song(){return SONGS[M.song].n},get ready(){return !!ctx}};
})();
