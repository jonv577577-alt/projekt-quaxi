// Restlicht: Musik. Eigene kleine Stücke je Ort und Lage, dazu Trommeln, sobald es ernst wird, und Schritte je Untergrund.
'use strict';
const TL={dur:[0,2,4,5,7,9,11],moll:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],phr:[0,1,3,5,7,8,10],pent:[0,3,5,7,10,12,15],verm:[0,2,3,6,7,8,11]};
// t: Sekunden je Achtel, g: Grundton, l: Tonleiter, ak: Akkorde je Takt, m: Melodien (ein Zeichen je Achtel, Stufe 0 bis e, - ist Pause), b: Bass, w: Klang, pz: Pause nach den Teilen in Takten
const LIED={
  tag:{t:.31,g:146.8,l:'dur',ak:[0,5,3,4,0,2,3,3],m:['4--5--7-5---4---3--4--5-4---2---','2--4--7-9---7---5--4--5-7-------','9-7-5-4-5---2---4-5-3-1-0-------'],b:'0---4---',w:'zupf',arp:'02412414',pz:6,f:'aab-cab-'},
  nacht:{t:.42,g:110,l:'moll',ak:[0,5,2,6,0,3,5,4],m:['7-----9-8---7---','4---5---4-2-----','b---9---7---8-7-'],b:'0-------',w:'glas',arp:'0-4-2-4-',pz:8,f:'a-b-ca--'},
  bunker:{t:.46,g:73.4,l:'phr',ak:[0,0,1,0,0,5,1,0],m:['7-------8-7-----','----4---5---4---','a---8---7-------'],b:'0--0--0-',w:'dumpf',pz:6,f:'a--b-c--',puls:1},
  hoehle:{t:.5,g:87.3,l:'dor',ak:[0,3,0,6],m:['7---9---b-------','8-7-4-----------','b-a-9-7---------'],b:'0-------',w:'glas',pz:10,f:'a--b--c-'},
  boss:{t:.17,g:73.4,l:'moll',ak:[0,0,5,6,0,0,3,4],m:['7-7-9-8-7---4---','b---a-9-8-9-7---','e-d-b-9-a-9-8-7-'],b:'00700070',w:'saege',tr:3,pz:0,f:'abacabcc'},
  blut:{t:.21,g:65.4,l:'phr',ak:[0,1,0,6],m:['7---8-7-5---4---','b---a---8---7---'],b:'0-0-0-01',w:'saege',tr:2,pz:2,f:'a-ba-bb-'},
  meer:{t:.27,g:164.8,l:'dur',ak:[0,3,0,4,5,3,4,0],m:['4-57--9-75----4-','2-45--7-54----2-','7-9b--9-79----7-'],b:'0--4--0-',w:'zupf',arp:'0-24-240',pz:5,f:'aabcab--'},
  frost:{t:.44,g:123.5,l:'moll',ak:[0,2,5,4],m:['b---e---d-b-----','9---b---7-------'],b:'0-------',w:'glas',arp:'0-4-7-4-',pz:8,f:'a-b--ab-'},
  klinik:{t:.4,g:98,l:'verm',ak:[0,0,3,4],m:['7-9-b-9-a-9-7---','b-a-9-8-7-4-----'],b:'0---0---',w:'dose',pz:6,f:'a--b-a--'},
  kraft:{t:.5,g:61.7,l:'phr',ak:[0,1],m:['----8---7-------','4-------5-------'],b:'0-0-----',w:'dumpf',pz:8,f:'a---b---',puls:1},
  post:{t:.29,g:130.8,l:'dor',ak:[0,3,0,3,5,3,4,0],m:['4-7-9-7-5-4-2-4-','7-9-b-9-7---5---','5-4-2-0-2-4-----'],b:'0--0-4--',w:'zupf',arp:'-2-4-2-4',tr:1,pz:3,f:'abacab--'}};
const stufe=(L,n)=>{const l=TL[L.l],k=((n%7)+7)%7;return L.g*2**(l[k]/12+Math.floor(n/7))};
const ton=ch=>ch==='-'||ch==null?null:parseInt(ch,16);
// Was klingt beim Achtel k? Reine Rechnung, deshalb ohne Ton prüfbar. z: Lage (0 ruhig bis 1 Kampf)
function noten(mode,k,z=0){const L=LIED[mode]||LIED.tag,takt=k>>3,s=k&7,form=L.f.length*2+L.pz,tt=takt%form,ruhe=tt>=L.f.length*2,runde=Math.floor(takt/form),ak=L.ak[takt%L.ak.length],n=[];
  if(!ruhe||z>.3){
    if(s===0&&!L.tr)for(const a of[0,2,4])n.push({k:'flaeche',f:stufe(L,ak+a),d:L.t*9,v:.026});
    const b=ton(L.b[s]);if(b!=null&&(tt>1||L.tr))n.push({k:'bass',f:stufe(L,ak+b-(b===7?0:0))*.5,d:L.t*(L.tr>1?.9:2.4),v:L.tr>1?.13:.1});
    if(L.arp){const a=ton(L.arp[(s+runde)%8]);if(a!=null&&tt>=2&&!ruhe)n.push({k:'zupf',f:stufe(L,ak+a),d:.7,v:.034})}
    const teil=L.f[(tt>>1)%L.f.length];if(!ruhe&&teil!=='-'){const m=L.m[(teil.charCodeAt(0)-97+(runde%2&&L.m.length>2&&teil!=='a'?1:0))%L.m.length],a=ton(m[k%(m.length)]);if(a!=null)n.push({k:L.w,f:stufe(L,a)*(L.g>120||L.w==='glas'?1:2),d:L.t*(L.w==='saege'?1.6:4),v:L.w==='saege'?.05:L.w==='dumpf'?.085:.075,e:1,mel:1})}
    if(L.puls&&s===0)n.push({k:'puls',f:L.g*.5,d:L.t*3,v:.12})}
  const tr=Math.max(L.tr||0,z>.75?3:z>.3?2:0);
  if(tr===1&&(s===0||s===4))n.push({k:'holz',f:s?620:420,d:.05,v:.05});
  if(tr>=2){if(s===0||(tr>2&&s===5)||s===3)n.push({k:'tief',f:92,d:.24,v:.2});if(s===4)n.push({k:'fell',f:190,d:.15,v:.13});if(tr>2&&s%2)n.push({k:'zisch',d:.04,v:.04})}
  return n}
Object.assign(SND,{mus:null,musOn:true,z:0,lied:'',
  busse(c){this.mus=c.createGain();this.mus.gain.value=this.musOn?1:0;this.muf=c.createBiquadFilter();this.muf.type='lowpass';this.muf.frequency.value=5200;this.mus.connect(this.muf);this.muf.connect(this.out);const d=c.createDelay(1),f=c.createGain(),w=c.createGain();d.delayTime.value=.34;f.gain.value=.34;w.gain.value=.32;this.ech=d;d.connect(f);f.connect(d);d.connect(w);w.connect(this.mus)},
  spiele(n,at){const c=this.ctx,g=c.createGain(),e=at+n.d,hull=(a,v=n.v)=>{g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+a);g.gain.exponentialRampToValueAtTime(.0006,e)},os=(t,f,x=g,det=0)=>{const o=c.createOscillator();o.type=t;o.frequency.setValueAtTime(f,at);o.detune.value=det;o.connect(x);o.start(at);o.stop(e+.05);return o},teilton=(f,v,d)=>{const q=c.createGain();q.gain.setValueAtTime(v,at);q.gain.exponentialRampToValueAtTime(.0006,at+d);q.connect(g);os('sine',f,q)},filt=(f0,f1)=>{const b=c.createBiquadFilter();b.type='lowpass';b.frequency.setValueAtTime(f0,at);b.frequency.exponentialRampToValueAtTime(f1,e);b.connect(g);return b},rausch=(typ,f,q)=>{const s=c.createBufferSource(),b=c.createBiquadFilter();s.buffer=this.nb;b.type=typ;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(g);s.start(at,Math.random());s.stop(e+.02)};
    switch(n.k){
      case'flaeche':{const b=filt(620,340);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(n.v,at+n.d*.4);g.gain.linearRampToValueAtTime(0,e);os('sawtooth',n.f,b,-6);os('sawtooth',n.f,b,7);break}
      case'bass':hull(.012);os('triangle',n.f);break;
      case'zupf':{const b=filt(2600,420);hull(.004);os('triangle',n.f,b);os('square',n.f,b,4).frequency.setValueAtTime(n.f,at);break}
      case'glas':hull(.006);os('sine',n.f);teilton(n.f*2.76,.22,n.d*.35);teilton(n.f*5.4,.1,n.d*.16);break;
      case'dose':hull(.003);os('sine',n.f*2);teilton(n.f*6.1,.3,.12);teilton(n.f*4,.24,n.d*.4);break;
      case'dumpf':{const b=filt(900,260);hull(.09);os('triangle',n.f,b);os('sine',n.f*1.005,b);break}
      case'saege':{const b=filt(1700,500);hull(.01);os('sawtooth',n.f,b,-5);os('square',n.f*.5,b,5);break}
      case'puls':hull(.05);os('sine',n.f);os('sine',n.f*1.012);break;
      case'tief':hull(.003);os('sine',n.f).frequency.exponentialRampToValueAtTime(42,at+n.d*.7);break;
      case'fell':hull(.002);os('triangle',n.f).frequency.exponentialRampToValueAtTime(110,at+n.d);rausch('bandpass',1500,.8);break;
      case'holz':hull(.002);os('sine',n.f);break;
      case'zisch':hull(.002);rausch('highpass',6500,.5);break}
    g.connect(this.mus);if(n.e&&this.ech)g.connect(this.ech)},
  musik(mode,t){if(!this.mus)this.busse(this.ctx);if(mode!==this.lied){const erst=!this.lied;this.lied=mode;this.st=0;if(!erst){this.mus.gain.cancelScheduledValues(t);this.mus.gain.setTargetAtTime(0,t,.35);this.mus.gain.setTargetAtTime(this.musOn?1:0,t+1.5,.25)}this.nx=t+(erst?.6:LIED[mode].tr>1?1.5:2.4)}
    if(this.nx<t)this.nx=t+.05;const L=LIED[mode];while(this.nx<t+1.15){if(this.musOn)for(const n of noten(mode,this.st,this.z))this.spiele(n,this.nx+(L.tr?0:(this.st&1)*L.t*.07));this.st++;this.nx+=L.t}},
  musikAn(on){this.musOn=on;if(this.mus)this.mus.gain.setTargetAtTime(on?1:0,this.ctx.currentTime,.15)},
  // Umgebung: Vögel, Grillen, Tropfen, Knarren, je nach Ort
  umgebung(mode){const R=Math.random;if(mode==='tag'||mode==='post'){if(R()<.16&&REN.rn<.4){const f=1700+R()*1500,n=2+R()*4|0,v=.012+R()*.016;for(let i=0;i<n;i++)this.tone(f*(1+(i%2)*.12),.07,{w:i*.11,v,t:'sine',to:f*(R()<.5?1.3:.8)})}}
    if((mode==='nacht'||mode==='blut')&&REN.rn<.4&&R()<.55)for(let i=0;i<4;i++)this.tone(4000+R()*200,.03,{w:i*.055,v:.011,t:'sine'});if(mode==='nacht'&&R()<.03)for(const w of[0,.32,.5])this.tone(410,.26,{w,v:.03,to:370,t:'sine',a:.05,e:1});
    if(mode==='hoehle'&&R()<.3){const f=1100+R()*900;for(let i=0;i<4;i++)this.tone(f,.09,{w:i*.24,v:.05*.5**i,t:'sine',to:f*1.5})}
    if((mode==='bunker'||mode==='klinik'||mode==='kraft')&&R()<.1){if(R()<.5)this.tone(120+R()*60,1.1,{v:.035,to:90+R()*90,t:'sawtooth',a:.3,e:1});else this.noise(.05,3000+R()*1500,{v:.07,q:8})}
    if(mode==='frost'&&R()<.12)this.noise(2.6,500,{v:.1,to:1300,q:2})},
  // Schritte je Untergrund
  schritt(){const i=idx(tx(P.x),tx(P.y)),g=Z.g[i],r=.88+Math.random()*.24,nass=REN.rn>.3&&!dach()?1:0;if(nass)this.noise(.08,2400*r,{v:.05,to:900});
    if(g===G.WOOD||S.fz)this.tone(135*r,.05,{v:.07,to:90});else if(g===G.ROAD||g===G.CONC)this.noise(.03,2300*r,{v:.075,q:1.5});else if(g===G.SAND)this.noise(.09,1500*r,{v:.045,to:800});else if(g===G.ROCK||S.in)this.noise(.035,1500*r,{v:.09,q:2});else if(G.SNOW!=null&&g===G.SNOW)this.noise(.1,900*r,{v:.09,to:1900,q:1.5});else this.noise(.055,700*r,{v:.06,to:1100})}});
// Welches Stück passt gerade?
function musikWahl(ohne){if(S.in===3)return Z.za==='hueter'&&E.some(e=>e.k==='hueter'&&e.on)?'boss':['hoehle','klinik','kraft'][((Z.tf-1)/5|0)%3];if(S.in===2)return E.some(e=>e.k==='brutm'&&e.st==='chase')?'boss':'hoehle';if(S.in)return E.some(e=>e.k==='boss'&&e.on)?'boss':'bunker';if(E.some(e=>e.k==='fuerst'||e.k==='koloss'||e.k==='spzr'&&e.on)||S.kl&&S.kl.n>0)return'boss';if(blood()||S.raz&&S.raz.st==='on')return'blut';if(!ohne){const r=radioLied();if(r)return r}
  if(!S.wo){const p=S.over.poi.find(p=>(p.k==='klinik'||p.k==='kraft'||p.k==='post')&&hyp(p.x*T-P.x,p.y*T-P.y)<(p.r+(SND.lied===p.k?5:1))*T);if(p)return p.k}
  if(night>(SND.lied==='nacht'?.4:.6))return'nacht';return S.wo?(P.y>70*16&&P.x>88*16&&!anDeck()?'frost':'meer'):'tag'}
// Lage: wie viele sind hinter dir her? Steigt schnell, sinkt langsam, damit die Trommeln nicht flattern.
function musikLage(){let n=0;for(const e of E)if(e.hp>0&&!e.m.prey&&e.st==='chase'&&(e.z||0)===(S.fz||0)&&hyp(e.x-P.x,e.y-P.y)<190)n+=e.m.big||e.m.hv?1.5:1;const w=clamp(n/5,0,1);SND.z+=(w-SND.z)*(w>SND.z?.5:.12);return SND.z}
// ---------- Morgennebel: manche Morgen, gleich nach jedem Laden ----------
function nebelJetzt(){if(!S||S.in||S.wo||blood())return 0;const f=frac(),d=Math.floor(S.t);if(d<1||hash(d,S.seed&1023,88)<.68)return 0;return clamp(1-Math.abs(f-.3)/.09,0,1)}
function malNebel(X,ox,oy){const n=nebelJetzt();if(n<=0)return;if(!malNebel.b){const c=malNebel.b=cv(256,256),im=c.x.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const u=x<128?x:255-x,v=y<128?y:255-y,q=fbm(u*.03,v*.055,919);s4(im.data,(y*256+x)*4,222,230,236,Math.max(0,Math.min(5,Math.floor((q-.36)*16+BAY[(y&3)*4+(x&3)]/16)))*30)}c.x.putImageData(im,0,0)}
  const vw=REN.vw,vh=REN.vh,t=REN.t;for(const[sp,a,k]of[[5,.55,1],[-3,.35,1.25]]){const w=512,A=((ox*k+t*sp)%w+w)%w,B=((oy*k+t*sp*.3)%w+w)%w;X.globalAlpha=n*a;for(let y=-B;y<vh;y+=w)for(let x=-A;x<vw;x+=w)X.drawImage(malNebel.b,x|0,y|0,w,w)}X.globalAlpha=1}
