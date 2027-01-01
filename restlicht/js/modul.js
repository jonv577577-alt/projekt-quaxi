// Restlicht: Bauen mit ganzen Teilen. Ein Fundament ist 4 mal 4 Felder groß, Wände, Rahmen, Decken, Dächer und Treppen rasten an seinen Kanten ein.
// Alles beginnt als billiges Gerüst aus Ästen (Stufe 0) und wird mit dem Hammer zu Holz, Stein, Metall oder HQ-Metall ausgebaut.
// Gespeichert je Etage: z.mb[Mitte]={s,t} Böden, z.mw[Mitte]={k,q,s,t} Wände (q=1 läuft von oben nach unten), z.mr[Mitte] Dächer, z.mx[Mitte]={s,d,t} Treppen.
// Darunter liegen weiter gewöhnliche Felder (Wandobjekte, Böden, Dachfelder). Kollision, Schüsse, Gegner und Speichern gelten dadurch von allein.
'use strict';
ob('gerw',{n:'Zweigwand',so:1,wall:1,hp:24,bd:{holz:2},st:1,d:'Aus Zweigen geflochten. Hält fast nichts aus, bis du sie ausbaust.'});
RAID.gerw=[1,1,1,3];
const MODK={
 m_fund:{n:'Fundament',a:'b',k:[{holz:8},{holz:20},{stein:24},{metall:14},{hqm:5}]},
 m_wand:{n:'Wand',a:'w',v:'w',k:[{holz:6},{holz:16},{stein:18},{metall:12},{hqm:4}]},
 m_tuer:{n:'Türrahmen',a:'w',v:'t',k:[{holz:5},{holz:12},{stein:14},{metall:9},{hqm:3}]},
 m_gar:{n:'Garagenwand',a:'w',v:'g',k:[{holz:5},{holz:12},{stein:14},{metall:9},{hqm:3}]},
 m_fens:{n:'Fensterwand',a:'w',v:'f',k:[{holz:5},{holz:12},{stein:14},{metall:9},{hqm:3}]},
 m_halb:{n:'Niedrige Wand',a:'w',v:'h',k:[{holz:4},{holz:8},{stein:9},{metall:6},{hqm:2}]},
 m_deck:{n:'Decke',a:'d',k:[{holz:5},{holz:12},{stein:14},{metall:9},{hqm:3}]},
 m_dach:{n:'Dach',a:'r',k:[{holz:5},{holz:12},{stein:14},{metall:9},{hqm:3}]},
 m_trep:{n:'Treppe',a:'x',k:[{holz:8},{holz:18},{stein:20},{metall:12},{hqm:4}]}};
for(const[k,o]of Object.entries({m_fund:'decke',m_wand:'wall1',m_tuer:'rahmen',m_gar:'rahmen',m_fens:'fenster',m_halb:'halbw',m_deck:'decke',m_dach:'dachs',m_trep:'stair'}))OID[k]=OID[o];
const MODS=['Zweige','Holz','Stein','Metall','HQ-Metall'],MODW=['gerw','wall1','wall2','wall3','wall4'],MODR=7.2,MODD=['mb','mw','mr','mx'];
NDICT.push(...MODD);
const MOD={v:0,im:0,c:new WeakMap(),hp:new Map(),dreh:0,akt:[],zt:0,z:null,
  an(){return!!build&&!!MODK[build.id]},
  zs(){return[S.over,...(S.ups||[])]},
  // ---------- Felder ----------
  fl(z,i,r=2){const l=[];for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)l.push(i+x+y*z.w);return l},
  mid(z,i,q){const d=q?z.w:1;return[i-d,i,i+d]},
  eck(z,i,q){const d=q?z.w:1;return[i-2*d,i+2*d]},
  // Welches Teil liegt auf welchem Feld? Wird nach jeder Änderung neu angelegt
  karte(z){let c=this.c.get(z);const n=MODD.reduce((a,k)=>a+(z[k]?Object.keys(z[k]).length*(k==='mw'?1009:k==='mr'?31:1):0),0);if(c&&c.v===this.v&&c.n===n)return c;c={v:this.v,n,m:new Map(),e:new Map(),b:new Map(),r:new Map(),x:new Map()};const p=(m,j,i)=>{const l=m.get(j);if(l)l.push(i);else m.set(j,[i])};
    for(const k in z.mw){const i=+k,w=z.mw[k];for(const j of this.mid(z,i,w.q))c.m.set(j,i);for(const j of this.eck(z,i,w.q))p(c.e,j,i)}for(const k in z.mb)for(const j of this.fl(z,+k))p(c.b,j,+k);for(const k in z.mr)for(const j of this.fl(z,+k))p(c.r,j,+k);for(const k in z.mx)for(const j of this.fl(z,+k,1))c.x.set(j,+k);this.c.set(z,c);return c},
  neu(){this.v++;this.zt=0;dkNeu();stegNeu();EGO.neu=1;EGO.warte=1},
  // ---------- Teile auf die Felder schreiben ----------
  setze(z,j,id){const o=O[z.o[j]];if((o&&o.id)!==id){onZ(z,()=>{delete Z.hp[j];if(Z.lock)delete Z.lock[j];setObj(j,id)})}},
  ecke(z,j){const l=this.karte(z).e.get(j)||[];let s=-1,h=-1;for(const i of l){const w=z.mw[i];if(!w)continue;if(w.k==='h')h=Math.max(h,w.s);else s=Math.max(s,w.s)}const o=O[z.o[j]],ist=o&&(MODW.includes(o.id)||/^halb[ws]$/.test(o.id));if(o&&!ist)return;if(s<0&&h<0){if(ist)this.setze(z,j,0);return}this.setze(z,j,s>=0?MODW[s]:h<2?'halbw':'halbs');if(s<0&&h>2)(z.bs=z.bs||{})[j]=h},
  // Garagenwand: drei Felder breit offen, ein Rolltor füllt immer alle drei. Liefert die Mitte, sonst -1
  gar(z,i){if(!z||!z.mw)return-1;const m=this.karte(z).m.get(i);return m!=null&&z.mw[m]&&z.mw[m].k==='g'?m:-1},
  istTor:o=>!!o&&(o.id==='gtor'||o.id==='gtoro'),
  wandAn(z,i){const w=z.mw[i],M=this.mid(z,i,w.q),tor=w.k==='g'&&M.map(j=>O[z.o[j]]).find(this.istTor);for(const j of M){const o=O[z.o[j]];let id=MODW[w.s];if(w.k==='g')id=tor?tor.id:'rahmen';else if(w.k==='h')id=w.s<2?'halbw':'halbs';else if(j===i&&w.k==='t')id=o&&o.id!=='rahmen'&&(o.use==='door'||o.offen||BTR.has(o.id))?o.id:'rahmen';else if(j===i&&w.k==='f')id=o&&(BTF.has(o.id)||o.id==='fladeo')?o.id:'fenster';this.setze(z,j,id);if((id==='fenster'&&w.s>1||id==='halbs'&&w.s>2))(z.bs=z.bs||{})[j]=w.s;else if(z.bs)delete z.bs[j]}for(const j of this.eck(z,i,w.q))this.ecke(z,j)},
  sf(z,j,L){let s=0;for(const i of L||[])if(z.mb[i])s=Math.max(s,z.mb[i].s);if(s>1)(z.sf=z.sf||{})[j]=s;else if(z.sf)delete z.sf[j]},
  bodenAn(z,f,i){const c=this.karte(z).b;for(const j of this.fl(z,i)){if(!f){if(S.fl==null)S.fl={};if(z.g[j]!==G.WOOD||S.fl[j]==null)S.fl[j]=S.fl[j]??z.g[j];const o=O[z.o[j]];if(o&&!o.st&&!o.so)onZ(z,()=>setObj(j,0));if(z.g[j]!==G.WOOD)onZ(z,()=>setGround(j,G.WOOD))}else if(z.g[j]!==G.WOOD){z.g[j]=G.WOOD;kMerk(z.g,j,z.w)}this.sf(z,j,c.get(j))}},
  dachAn(z,i){const c=this.karte(z).r;z.da=z.da||{};z.ds=z.ds||{};for(const j of this.fl(z,i)){z.da[j]=1;z.ds[j]=Math.max(1,...(c.get(j)||[]).map(k=>z.mr[k].s))}},
  treppeAn(z,f,i){const t=z.mx[i];for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const j=i+x+y*z.w;this.setze(z,j,'stair');(z.tr=z.tr||{})[j]=t.d;(z.ts=z.ts||{})[j]=5+x+1+(y+1)*3;landung(f,j)}},
  // ---------- Teile wieder wegnehmen ----------
  weg(f,a,i,laut){const z=this.zs()[f],d={b:'mb',w:'mw',r:'mr',x:'mx'}[a],t=z&&z[d]&&z[d][i];if(!t)return false;this.im++;try{
    const C=this.karte(z),E=a==='w'?this.eck(z,i,t.q):[],M=a==='w'?this.mid(z,i,t.q):a==='x'?this.fl(z,i,1):this.fl(z,i);delete z[d][i];this.v++;const N=this.karte(z);
    if(a==='w'){for(const j of M)if(z.o[j]&&!N.m.has(j)){const o=O[z.o[j]];if(o.wall||o.use==='door'||o.offen||o.brst)this.setze(z,j,0)}for(const j of E)this.ecke(z,j);if(!S.in)onZ(z,()=>einsturz(f+1,i))}
    else if(a==='r'){for(const j of M)if(!N.r.has(j)){if(z.da)delete z.da[j];if(z.ds)delete z.ds[j];if(z.dh)delete z.dh[j]}else z.ds[j]=Math.max(1,...N.r.get(j).map(k=>z.mr[k].s))}
    else if(a==='x')for(const j of M)onZ(z,()=>{if(O[Z.o[j]]?.id==='stair'){delete Z.hp[j];weg(j)}});
    else for(const j of M){const L=N.b.get(j);if(L){this.sf(z,j,L);continue}if(z.sf)delete z.sf[j];
      if(!f){if(S.fl&&S.fl[j]!=null){const g=S.fl[j];onZ(z,()=>setGround(j,g));delete S.fl[j]}}
      else{const b=z.box&&z.box[j];z.g[j]=G.VOID;kMerk(z.g,j,z.w);if(b&&b.length)beutel(f-1,j,b);if(z.box)delete z.box[j];if(z.o[j])onZ(z,()=>{delete Z.hp[j];setObj(j,0)})}}
    if(a==='b'&&f){for(const e of E_())if(e.z===f&&z.g[idx(tx(e.x),tx(e.y))]===G.VOID)e.z=f-1;for(const q of DR)if(q.z===f&&z.g[idx(tx(q.x),tx(q.y))]===G.VOID)q.z=f-1}
    if(laut){const X=i%z.w*T+8,Y=(i/z.w|0)*T+8;SPG.truemmer(X,Y,f,{id:'decke',bd:t.s===4?{hqm:1}:t.s===3?{metall:1}:t.s===2?{stein:1}:{}});if(hyp(X-P.x,Y-P.y)<260){SND.fx('slam');shake=Math.max(shake,4)}}
  }finally{this.im--}this.neu();return true},
  // ---------- Tragwerk ----------
  // Fundamente tragen voll. Jede Wand gibt etwas weniger weiter, frei hängende Decken verlieren schnell an Halt.
  kante:[[0,-2,0],[0,2,0],[-2,0,1],[2,0,1]],
  halt(){const L=[];this.zs().forEach((z,f)=>{const W=z.w,h={b:new Map(),w:new Map(),r:new Map()},u=L[f-1],wd=(H,i)=>{let m=0;for(const[x,y]of this.kante)m=Math.max(m,H.get(i+x+y*W)||0);return m},nb=(H,l,q)=>{for(let n=0;n<4;n++)for(const k of l){let m=H.get(k)||0;for(const d of[4,-4,4*W,-4*W])m=Math.max(m,(H.get(k+d)||0)*q);H.set(k,m)}};
      const B=Object.keys(z.mb||{}).map(Number);if(!f)for(const i of B)h.b.set(i,1);else{for(const i of B)h.b.set(i,u?wd(u.w,i)*.88:0);nb(h.b,B,.6)}
      for(const k in z.mw){const i=+k,q=z.mw[k].q,d=q?2:2*W;h.w.set(i,Math.max((h.b.get(i+d)||0)*.94,(h.b.get(i-d)||0)*.94,u?(u.w.get(i)||0)*.9:0))}
      const R=Object.keys(z.mr||{}).map(Number);for(const i of R)h.r.set(i,wd(h.w,i)*.88);nb(h.r,R,.6);h.m=z;L.push(h)});return L},
  MIN:.25,
  pruefe(){if(this.im||S.in||S.wo)return 0;let n=0;for(let k=0;k<24;k++){const L=this.halt();let was=0;L.forEach((h,f)=>{const z=h.m;for(const[a,d]of[['w','mw'],['b','mb'],['r','mr']])for(const i in z[d]||{})if((h[a].get(+i)||0)<this.MIN){was=1;n++;this.weg(f,a,+i,n<7)}for(const i in z.mx||{})if(!(z.mb||{})[i]){was=1;n++;this.weg(f,'x',+i,n<7)}});if(!was)break}return n},
  // Fehlt ein Stück (Sprengung, Zerfall, Gegner), fällt das ganze Teil. Schäden gelten für das ganze Teil
  pflege(){if(this.im||!S||S.in||S.wo||NET.rolle==='gast')return;let n=0;this.zs().forEach((z,f)=>{for(const k in z.mw||{}){const i=+k,w=z.mw[k],M=this.mid(z,i,w.q);if(M.some(j=>{const o=O[z.o[j]];return!o||!(o.wall||o.use==='door'||o.offen||o.brst)})){n+=this.weg(f,'w',i,1);continue}this.schaden(z,f,i,M)}
      for(const k in z.mb||{})if(this.fl(z,+k).some(j=>z.g[j]!==G.WOOD))n+=this.weg(f,'b',+k,1);for(const k in z.mr||{})if(this.fl(z,+k).some(j=>!(z.da&&z.da[j])&&!dkBoden(f,j)))n+=this.weg(f,'r',+k,1);for(const k in z.mx||{})if(this.fl(z,+k,1).some(j=>O[z.o[j]]?.id!=='stair'))n+=this.weg(f,'x',+k,1)});if(n)this.pruefe()},
  teilHp(z,j){const o=O[z.o[j]];return!o||z.hp[j]==null?1:z.hp[j]/o.hp},
  schaden(z,f,i,M){const w=z.mw[i],L=M.filter(j=>j!==i||w.k==='g'||w.k==='w'||w.k==='h'||/^(rahmen|fenster)$/.test(O[z.o[j]].id)),K=f+':'+i,alt=this.hp.get(K)??1,v=L.map(j=>this.teilHp(z,j)),mi=Math.min(...v),ma=Math.max(...v);let q=mi<alt-.004?mi:ma>alt+.004?ma:alt;if(mi===ma)q=mi;if(q>=.995){q=1;this.hp.delete(K)}else this.hp.set(K,q);for(const j of L){const o=O[z.o[j]];if(Math.abs(this.teilHp(z,j)-q)<.004)continue;if(q===1)delete z.hp[j];else z.hp[j]=Math.round(o.hp*q*10)/10}},
  zust(z,f,i){return this.teilHp(z,i-(z.mw[i].q?z.w:1))},
  // ---------- Zielen ----------
  blick(){const n=EGO.nick,c=Math.cos(EGO.yaw),s=Math.sin(EGO.yaw),d=n<-.02||RL.da()?RL.strecke(P.x/T,P.y/T,EGO.yaw,n,EGO.augen,.9,5.2):5.2;return{x:P.x/T,y:P.y/T,c,s,n,d,X:P.x/T+c*d,Y:P.y/T+s*d}},
  xy:(z,i)=>[i%z.w+.5,(i/z.w|0)+.5],
  fremd(i){const z=S.over,x=i%z.w,y=i/z.w|0,b=build,f=S.fz;let r='';try{build={id:'torch',tx:x,ty:y};const Z0=Z;Z=z;S.fz=0;try{const g=ghost();if(g&&/ebiet|gehört/.test(g.why||''))r=g.why}finally{Z=Z0;S.fz=f}}finally{build=b}return r},
  sperre(z,L,o={}){for(const j of L){const q=O[z.o[j]];if(!q)continue;if(!q.st&&!q.so)continue;if(o.boden&&q.st&&eigenBoden(z,j))continue;return q.big&&q.tl==='axe'?'Ein Baum steht im Weg. Fälle ihn zuerst.':q.st?'Hier steht schon etwas':/fels|rock|ore|stein|Fels|Erz/.test(q.id+q.n)?'Ein Felsen ist im Weg. Bau ihn zuerst ab.':'Hier ist etwas im Weg'}for(const j of L){const x=j%z.w*T+8,y=(j/z.w|0)*T+8;if(!o.boden&&E_().some(e=>e.z===(o.f||0)&&e.hp>0&&Math.abs(e.x-x)<12&&Math.abs(e.y-y)<12))return'Da steht jemand';if(z===S.over&&autoBlock(x,y,6))return'Hier steht dein Wagen'}return''},
  // Das beste Ziel für das gewählte Teil: {f,i,q,d,ok,why}
  such(){const m=MODK[build.id],b=this.blick(),f=S.fz||0,z=zone(f);if(S.in||S.wo||!z)return{ok:false,why:'Hier kannst du das nicht bauen'};let r;
    if(m.a==='b')r=this.suchB(b,f,z);else if(m.a==='w')r=this.suchW(b,f,z,m);else if(m.a==='x')r=this.suchX(b,f,z);else r=this.suchD(b,f,z,m.a==='r');
    r.a=m.a;r.id=build.id;if(!r.why&&r.i!=null){const w=this.fremd(r.i);if(w)r.why=w;else if(!can(m.k[0]))r.why='Dir fehlt '+fehltT(m.k[0])}r.ok=!r.why&&r.i!=null;return r},
  // Liegt ein Platz im Blickfeld? Ist der angesehene belegt, rückt die Vorschau auf den nächsten freien
  vorn(b,x,y){const d=hyp(x-b.x,y-b.y);return((x-b.x)*b.c+(y-b.y)*b.s)>d*.45},
  // Nachbarn teilen sich die Kante: Liegt j nur am Rand des Platzes i?
  rand(z,i,j){return Math.abs(j%z.w-i%z.w)===2||Math.abs((j/z.w|0)-(i/z.w|0))===2},
  suchB(b,f,z){const W=z.w;if(f)return{f:0,why:'Fundamente gehören auf den Boden. Hier oben brauchst du eine Decke.'};let g=null,m=1e9,g2=null,m2=1e9;
    /* Der nächste freie Platz neben dem Gebauten: erst genau dort, wohin man schaut, sonst in Blickrichtung, zuletzt der nächste überhaupt. So geht es immer weiter, auch mitten auf einer großen Plattform */
    for(const k in z.mb||{}){const[kx,ky]=this.xy(z,+k);if(Math.abs(kx-b.x)>16||Math.abs(ky-b.y)>16)continue;for(const d of[4,-4,4*W,-4*W]){const i=+k+d;if(z.mb[i])continue;const[x,y]=this.xy(z,i),e=hyp(x-b.x,y-b.y);if(e>=11)continue;const l=hyp(x-b.X,y-b.Y);if(e<MODR&&l<m&&l<3.4){m=l;g=i}const c=e>.1?((x-b.x)*b.c+(y-b.y)*b.s)/e:0,w=c>.8?l:c>.45?l+6:e<MODR?l+20+(1-c)*6:1e9;if(w<m2&&!this.fl(z,i).some(j=>this.karte(z).b.has(j)&&!this.rand(z,i,j))){m2=w;g2=i}}}
    let frei=0;if(g==null){const l=Math.max(b.d,2.6),x=Math.floor(b.x+b.c*l),y=Math.floor(b.y+b.s*l);if(x<4||y<4||x>z.w-5||y>z.h-5)return{f:0,why:'Hier ist die Welt zu Ende'};g=y*W+x;frei=1;if(g2!=null&&(m2<9&&grundG(z,g)===G.WATER||this.fl(z,g).some(j=>this.karte(z).b.has(j)))){g=g2;frei=0}}
    const r={f:0,i:g},L=this.fl(z,g);
    if(frei&&L.some(j=>this.karte(z).b.has(j)))r.why='Hier ist alles belegt. Geh näher an den Rand, dort geht es weiter.';
    else if(L.some(j=>z.g[j]===G.LAVA))r.why='Der Boden ist zu heiß';else if(S.raft&&L.some(j=>deck(j)))r.why='Hier liegt dein Floß';else{const eig=L.some(j=>{const o=O[z.o[j]];return z.g[j]===G.WOOD&&!this.karte(z).b.has(j)||o&&o.st&&!this.karte(z).b.has(j)});r.why=eig?'Hier steht schon etwas':this.sperre(z,L.filter(j=>!this.karte(z).b.has(j)),{boden:1})}return r},
  suchW(b,f,z,m){const W=z.w;let g=null,mi=1e9,g2=null,m2=1e9,voll=0;for(const k in z.mb||{}){const[cx,cy]=this.xy(z,+k);if(hyp(cx-b.x,cy-b.y)>MODR+1)continue;for(const[dx,dy,q]of this.kante){const i=+k+dx+dy*W,x=cx+dx,y=cy+dy;
      // Strecke von (x,y) aus 2 m nach beiden Seiten
      const px=q?0:clamp(b.X-x,-2,2),py=q?clamp(b.Y-y,-2,2):0;let s=hyp(b.X-x-px,b.Y-y-py)+hyp(px,py)*.12;const t=q?(x-b.x)/(b.c||1e-6):(y-b.y)/(b.s||1e-6);if(t>.25&&t<6.5){const u=q?b.y+b.s*t-y:b.x+b.c*t-x;if(Math.abs(u)<=2.05)s=Math.min(s,.12*Math.abs(Math.min(t,b.d+1.5))+.25*Math.max(0,t-b.d-1.2)+Math.abs(u)*.04)}
      const be=z.mw&&z.mw[i];if(!be&&s<m2&&hyp(x-b.x,y-b.y)<MODR&&this.vorn(b,x,y)){m2=s;g2=[i,q]}if(s>1.7)continue;if(be){voll=1;continue}if(s<mi){mi=s;g=[i,q]}}}
    if(!g&&voll)g=g2;if(!g)return{f,why:voll?'Hier steht schon eine Wand':Object.keys(z.mb||{}).length?'Schau auf die Kante eines Fundaments oder einer Decke':'Setze zuerst ein Fundament'};
    const[i,q]=g,r={f,i,q,v:m.v},M=this.mid(z,i,q),E=this.eck(z,i,q).filter(j=>!this.karte(z).e.has(j));r.why=this.sperre(z,[...M,...E],{f});return r},
  suchD(b,f,z,dach){const W=z.w,n=b.n,auf=n<-.32&&f>0&&!dach,F=auf?f:f+1,l=auf?b.d:n>.05?clamp((EH-EGO.augen)/Math.tan(n),.2,5):4,X=b.x+b.c*l,Y=b.y+b.s*l;if(F>2&&!dach)return{f:F,why:'Höher geht es nicht. Setze hier ein Dach.'};
    const u=dach?z:(S.ups||[])[F-1],un=dach?z:zone(F-1),da=i=>dach?z.mr&&z.mr[i]:u&&u.mb&&u.mb[i],H=this.halt(),L=new Set(),K=(x,k)=>{for(const q in x||{})for(const d of k)L.add(+q+d)};K(un&&un.mb,[0]);K(dach?z.mr:u&&u.mb,[4,-4,4*W,-4*W]);
    let g=null,mi=1e9,g2=null,m2=1e9,zu=0;for(const i of L){const[x,y]=this.xy(z,i);let s=hyp(x-X,y-Y);if(hyp(x-b.x,y-b.y)>MODR)continue;if(da(i)){if(s<1.4)zu=1;continue}if(s>2.9){if(s<m2&&this.vorn(b,x,y)&&this.kante.some(([p,q])=>H[dach?f:F-1]?.w.get(i+p+q*W))){m2=s;g2=i}continue}/* Lieber der Platz, der auch hält */if(!this.kante.some(([p,q])=>H[dach?f:F-1]?.w.get(i+p+q*W)))s+=1.3;if(s<mi){mi=s;g=i}}
    if(g==null&&zu)g=g2;if(g==null)return{f:dach?f:F,why:zu?dach?'Hier liegt schon ein Dach':'Hier liegt schon eine Decke':'Schau nach oben auf einen Raum mit Wänden'};
    const r={f:dach?f:F,i:g};let h=0;for(const[x,y]of this.kante)h=Math.max(h,(H[dach?f:F-1]?.w.get(g+x+y*W)||0)*.88);for(const d of[4,-4,4*W,-4*W])h=Math.max(h,((dach?H[f].r:H[F]?.b)?.get(g+d)||0)*.6);r.h=h;
    if(!dach&&z.mx&&un.mx&&un.mx[g])r.why='Hier führt die Treppe hinauf';else if(dach&&un.mx&&un.mx[g])r.why='Hier führt die Treppe hinauf';else if(dach&&this.fl(z,g,1).some(j=>dkBoden(f,j)))r.why='Darüber liegt schon eine Decke';else if(!dach&&un.mr&&un.mr[g])r.why='Reiß hier erst das Dach ab';else if(h<this.MIN)r.why=h?'Zu weit von der nächsten Wand, das hält nicht':'Darunter fehlt eine Wand';return r},
  suchX(b,f,z){let g=null,mi=1e9;for(const k in z.mb||{}){const[x,y]=this.xy(z,+k),s=hyp(x-b.X,y-b.Y);if(s<mi&&s<3.2&&hyp(x-b.x,y-b.y)<MODR){mi=s;g=+k}}if(g==null)return{f,why:Object.keys(z.mb||{}).length?'Schau auf ein Fundament oder eine Decke':'Setze zuerst ein Fundament'};
    const r={f,i:g,d:(blickR()+this.dreh)&3},u=(S.ups||[])[f];if(f>=2)r.why='Höher geht es nicht';else if(z.mx&&z.mx[g])r.why='Hier steht schon eine Treppe';else if(u&&u.mb&&u.mb[g]||u&&this.fl(z,g,1).some(j=>u.g[j]!==G.VOID))r.why='Darüber liegt eine Decke. Die Treppe braucht dort ein offenes Feld.';else if(z.mr&&z.mr[g])r.why='Darüber liegt ein Dach. Reiß es zuerst ab.';else r.why=this.sperre(z,this.fl(z,g,1),{f});return r},
  ziel(){if(this.zt>REN.t&&this.z&&this.zid===build.id+this.dreh+S.fz)return this.z;this.zt=REN.t+.09;this.zid=build.id+this.dreh+S.fz;return this.z=this.such()},
  // ---------- Setzen ----------
  setz(){this.zt=0;const g=this.ziel(),m=MODK[build.id];if(!g.ok){SND.fx('no');if(!build.still)say(g.why);return 0}pay(m.k[0]);const f=g.f,z=f?oben(f):S.over,i=g.i,t=Math.round(S.play),D=k=>z[k]=z[k]||{};this.im++;try{
      if(g.a==='b'||g.a==='d'){D('mb')[i]={s:0,t};this.v++;this.bodenAn(z,f,i);g.a='b'}
      else if(g.a==='w'){D('mw')[i]={k:g.v,q:g.q,s:0,t};this.v++;this.wandAn(z,i);this.raus()}
      else if(g.a==='r'){D('mr')[i]={s:0,t};this.v++;this.dachAn(z,i)}
      else{D('mx')[i]={s:0,d:g.d,t};this.v++;this.treppeAn(z,f,i);this.raus()}
    }finally{this.im--}this.neu();{const F=[],W=z.w;for(let y=-5;y<6;y++)for(let x=-5;x<6;x++)F.push(i+x+y*W);for(const q of g.a==='x'&&this.zs()[f+1]?[z,this.zs()[f+1]]:[z])listUm(q,F)}Z=zone(S.fz)||Z;
    const B=S.st.built;B[build.id]=(B[build.id]||0)+1;if(g.a==='x')B.stair=(B.stair||0)+1;if(g.a==='w'&&g.v!=='h')B.wall1=(B.wall1||0)+1;S.bh=Math.min(9,(S.bh||0)+1);this.akt.push({f,a:g.a,i,t:S.play,k:m.k[0],g:S.gid});if(this.akt.length>40)this.akt.shift();
    POP.push({x:i%z.w*T+8,y:(i/z.w|0)*T+8,z:f,t:REN.t,i});SND.fx('wood');SND.tone(150,.08,{v:.14});burst(i%z.w*T+8,(i/z.w|0)*T+6,['#b98a5a','#7d5a38'],8,45);UI.dirty=1;quest();SAVE.now(S);return 1},
  // Wer in der neuen Wand steht, rückt sanft zur Seite
  raus(){const s=SPR.wer;SPR.wer=P;try{if(!boxHit(P.x,P.y,4))return}finally{SPR.wer=s}freiRuecken()},
  // ---------- Ausbauen, Reparieren, Abreißen ----------
  teil(t){const z=this.zs()[t.f],e=z&&z[{b:'mb',w:'mw',r:'mr',x:'mx'}[t.a]];return e&&e[t.i]},
  art(t){const e=this.teil(t);return t.a==='w'?Object.keys(MODK).find(k=>MODK[k].v===e.k):t.a==='x'?'m_trep':t.a==='r'?'m_dach':t.f?'m_deck':'m_fund'},
  zustand(t){const z=this.zs()[t.f];return t.a==='w'?this.zust(z,t.f,t.i):1},
  ausbau(t,s,st){const e=this.teil(t),z=this.zs()[t.f];if(!e||s<=e.s)return 0;const c=MODK[this.art(t)].k[s],vor=e.s;if(!can(c)){if(!st){SND.fx('no');say('Dafür fehlt '+fehltT(c))}return 0}pay(c);e.s=s;this.v++;this.im++;try{if(t.a==='w'){this.hp.delete(t.f+':'+t.i);for(const j of this.mid(z,t.i,e.q))if(e.k==='g'?O[z.o[j]].id==='rahmen':j!==t.i||e.k==='w'||e.k==='h'||/^(rahmen|fenster)$/.test(O[z.o[j]].id))delete z.hp[j];this.wandAn(z,t.i)}else if(t.a==='b'){for(const j of this.fl(z,t.i))this.sf(z,j,this.karte(z).b.get(j));if(t.f){const u=zone(t.f-1);if(u.dh)for(const j of this.fl(z,t.i))delete u.dh[j]}}else if(t.a==='r')this.dachAn(z,t.i)}finally{this.im--}
    this.neu();EGO.neu=1;const B=S.st.built;if(t.a==='w'&&e.k!=='h')B['wall'+s]=(B['wall'+s]||0)+(vor?1:2);S.st.ausb=(S.st.ausb||0)+1;if(st)return 1;const X=t.i%z.w*T+8,Y=(t.i/z.w|0)*T+6;burst(X,Y,[['','#c9a06e','#9a9890','#9aa7b0','#5b6b78'][s],'#e8e2d2'],16,60);POP.push({x:X,y:Y,z:t.f,t:REN.t,i:t.i});SND.fx(s>2?'metal':s===2?'stone':'build');P.sw=P.sw0=.24;shake=Math.max(shake,1.5);UI.dirty=1;quest();SAVE.now(S);return 1},
  // Alle Teile, die mit diesem ein Haus bilden, über alle Etagen
  haus(t){const Zs=this.zs(),W=S.over.w,da=new Set(),auf=[],kn=[4,-4,4*W,-4*W],hat=i=>Zs.some(z=>z.mb&&z.mb[i]&&!z.mb[i].n||z.mr&&z.mr[i]&&!z.mr[i].n),zu=i=>{if(!da.has(i)&&hat(i)){da.add(i);auf.push(i)}};
    if(t.a==='w')for(const[x,y]of this.kante)zu(t.i+x+y*W);else zu(t.i);while(auf.length&&da.size<400){const i=auf.pop();for(const d of kn)zu(i+d)}
    const L=[];Zs.forEach((z,f)=>{for(const i of da){for(const[k,a]of[['mb','b'],['mr','r'],['mx','x']]){const e=z[k]&&z[k][i];if(e&&!e.n)L.push({f,a,i})}}const g=new Set;for(const i of da)for(const[x,y]of this.kante){const j=i+x+y*W,e=z.mw&&z.mw[j];if(e&&!e.n&&!g.has(j)){g.add(j);L.push({f,a:'w',i:j})}}});return L},
  // Worauf „Ganzes Haus“ zielt: die Stufe des angesehenen Teils oder eine höher
  hausZiel(t){const L=this.haus(t),lo=Math.min(...L.map(q=>this.teil(q).s)),e=this.teil(t),s=e.s>lo?e.s:e.s+1;return{s,L:s>4?[]:L.filter(q=>this.teil(q).s<s)}},
  hausAus(t){const{s,L}=this.hausZiel(t);if(!L.length)return 0;const d=q=>hyp(q.i%S.over.w*T-P.x,(q.i/S.over.w|0)*T-P.y)+q.f*40;L.sort((a,b)=>d(a)-d(b));let n=0;for(const q of L)n+=this.ausbau(q,s,1);
    if(!n){SND.fx('no');say('Dafür fehlt '+fehltT(MODK[this.art(L[0])].k[s]));return 0}EGO.neu=1;P.sw=P.sw0=.24;shake=Math.max(shake,1.5);SND.fx(s>2?'metal':s===2?'stone':'build');UI.toast(n<L.length?n+' von '+L.length+' Teilen sind jetzt aus '+MODS[s]+'. Für den Rest fehlt Material.':'Das ganze Haus ist jetzt aus '+MODS[s]);UI.dirty=1;quest();SAVE.now(S);return n},
  repK(t){const e=this.teil(t),c=MODK[this.art(t)].k[e.s],q=(1-this.zustand(t))*.6;return Object.fromEntries(Object.entries(c).map(([k,n])=>[k,Math.max(1,Math.ceil(n*q))]))},
  repar(t){const e=this.teil(t),z=this.zs()[t.f],c=this.repK(t);if(!can(c)){SND.fx('no');return say('Zum Reparieren fehlt '+fehltT(c))}pay(c);this.hp.delete(t.f+':'+t.i);for(const j of this.mid(z,t.i,e.q))delete z.hp[j];S.st.fix=(S.st.fix||0)+1;P.sw=P.sw0=.24;SND.fx('build');EGO.neu=1;UI.dirty=1;SAVE.now(S)},
  frisch(t){const e=this.teil(t);return e&&S.play-e.t<600},
  abriss(t){const e=this.teil(t);if(!e)return;const z=this.zs()[t.f],c=MODK[this.art(t)].k[e.s],fr=this.frisch(t);if(t.a==='b'&&!t.f&&this.fl(z,t.i,1).some(j=>O[z.o[j]]?.st&&!(z.mx&&z.mx[t.i]))){SND.fx('no');return say('Räum zuerst alles vom Fundament')}if(t.a==='w'){const o=O[z.o[t.i]];if(o&&!/^(rahmen|fenster|gerw|wall\d|halb[ws])$/.test(o.id)){const b=(O[OID[tuerZu(o)]]||o).bd;for(const k in b)add(k,Math.floor(b[k]/2)||1)}}
    if(fr)for(const k in c)add(k,Math.max(1,Math.floor(c[k]/2)));this.weg(t.f,t.a,t.i,1);const n=this.pruefe();if(n)UI.toast(n===1?'Ein Teil hatte keinen Halt mehr':n+' Teile hatten keinen Halt mehr');UI.dirty=1;SAVE.now(S)},
  drehen(t){const e=this.teil(t),z=this.zs()[t.f];e.d=(e.d+1)&3;for(const j of this.fl(z,t.i,1))(z.tr=z.tr||{})[j]=e.d;SND.fx('ui');this.neu();SAVE.now(S)},
  // Der letzte Zug, solange er noch ein Gerüst ist: ganz zurück, mit allem Material
  rueckGeht(){const l=this.akt[this.akt.length-1];return!!l&&l.g===S.gid&&S.play-l.t<90&&this.teil(l)?.s===0},
  zurueck(){const l=this.akt.pop();if(l.a==='b'&&!l.f&&this.fl(S.over,l.i,1).some(j=>S.over.o[j])){this.akt.push(l);SND.fx('no');return say('Räum zuerst alles vom Fundament')}this.weg(l.f,l.a,l.i,0);for(const k in l.k)addOnly(k,l.k[k]);SND.fx('pick');this.pruefe();UI.dirty=1;SAVE.now(S)},
  // Was sieht der Hammer? Erstes Teil im Blick
  // Wer durch einen Türrahmen oder ein Fenster schaut, meint den Rahmen. this.tuer: eine Tür im Rahmen steht im Blick
  // Liegt über diesem Feld eine große Decke?
  deckUeber(i){const u=(S.ups||[])[S.fz||0];return!!(u&&u.mb&&this.karte(u).b.has(i))},
  hamBlick(){this.tuer=null;let loch=null;const r=this.hamStrahl(q=>loch=loch||q);return loch||r},
  hamStrahl(merk){if(S.in||S.wo)return null;const b=this.blick(),f=S.fz||0,z=zone(f),t=Math.tan(b.n),C=this.karte(z);if(!z)return null;for(let d=.15;d<6.4;d+=.06){const h=EGO.augen+t*d,X=Math.floor(b.x+b.c*d),Y=Math.floor(b.y+b.s*d);if(!inZ(X,Y))return null;const i=idx(X,Y);
      if(h<=.03){const l=C.b.get(i);return l?{f,a:'b',i:this.nah(z,l,b.x+b.c*d,b.y+b.s*d)}:null}
      if(h>=EH-.06){const u=(S.ups||[])[f],l=u&&this.karte(u).b.get(i),r=C.r.get(i),x=b.x+b.c*d,y=b.y+b.s*d;return l?{f:f+1,a:'b',i:this.nah(u,l,x,y)}:r?{f,a:'r',i:this.nah(z,r,x,y)}:null}
      const o=O[z.o[i]];if(!o)continue;if(C.x.has(i)){const m=C.x.get(i);if(h<=mTrH(z,m,(b.x+b.c*d)*T,(b.y+b.s*d)*T)*EH+.1)return{f,a:'x',i:m};continue}
      const m=C.m.get(i)??this.nah(z,C.e.get(i),b.x+b.c*d,b.y+b.s*d);if(m==null){if(o.st&&h<(o.wall||o.use==='door'?EH:1.15))return null;continue}
      const w=z.mw[m],quer=w.q?Math.abs(b.x+b.c*d-(m%z.w+.5)):Math.abs(b.y+b.s*d-((m/z.w|0)+.5));if(quer>.2)continue;if(w.k==='h'&&h>1)continue;if(i===m&&w.k==='t'||w.k==='g'&&h<2.2){if(o.id==='rahmen'&&(h<2.05||w.k==='g')){if(d>.5)merk({f,a:'w',i:m});continue}if(o.id!=='rahmen'){this.tuer={f,a:'w',i:m};return null}}if(i===m&&w.k==='f'&&o.id==='fenster'&&h>.82&&h<1.78){merk({f,a:'w',i:m});continue}return{f,a:'w',i:m}}return null},
  nah(z,l,x,y){if(!l)return null;let b=null,m=1e9;for(const i of l){const[a,c]=this.xy(z,i),d=hyp(a-x,c-y);if(d<m){m=d;b=i}}return b}};
const E_=()=>E;
// ---------- Treppenhaus: links hinauf, oben auf dem Absatz wenden, rechts hinauf ----------
function mTrUV(z,m,px,py){const d=(z.mx&&z.mx[m]||{d:0}).d,[a,b]=TRI[d],x=px/T-(m%z.w+.5),y=py/T-((m/z.w|0)+.5);return[-x*b+y*a,x*a+y*b]}
function mTrH(z,m,px,py){const[u,v]=mTrUV(z,m,px,py);if(v>.5)return.5;return u<0?clamp((v+1.5)/2,0,1)*.5:.5+clamp((.5-v)/2,0,1)*.5}
const mTrM=(z,i)=>{const t=z.ts&&z.ts[i];return t>4?i-((t-5)%3-1)-(((t-5)/3|0)-1)*z.w:-1};
{const t0=trT;trT=function(d,i,W,px,py,z){const m=z?mTrM(z,i):-1;return m<0?t0(d,i,W,px,py,z):mTrH(z,m,px,py)};
 const f0=trFrei;trFrei=function(f,i){const z=zone(f);return z&&mTrM(z,i)>=0?true:f0(f,i)}}
// ---------- Anschluss an die vorhandenen Regeln ----------
{const s0=stuetze;stuetze=function(f,i){const z=(S.ups||[])[f-1];return z&&z.mb&&MOD.karte(z).b.has(i)||f>0&&zone(f-1)?.mr&&MOD.karte(zone(f-1)).r.has(i)?true:s0(f,i)};
 // Fällt ein Feld, fällt das Teil. Eine Tür im Rahmen fällt allein und lässt den Rahmen stehen
 const w0=weg;weg=function(i){const z=Z,f=S.in||S.wo?-1:MOD.zs().indexOf(z);if(MOD.im||f<0||!(z.mw||z.mx||z.mb))return w0.apply(this,arguments);const C=MOD.karte(z),m=C.m.get(i),o=O[z.o[i]],e=C.e.get(i),x=C.x.get(i);
   if(m!=null&&z.mw[m].k==='g'&&MOD.istTor(o)){MOD.im++;try{w0.apply(this,arguments);if(z.lock)delete z.lock[m];for(const j of MOD.mid(z,m,z.mw[m].q)){delete z.hp[j];setObj(j,0)}MOD.hp.delete(f+':'+m);MOD.wandAn(z,m)}finally{MOD.im--}MOD.neu();return}
   if(m!=null&&m===i&&o&&(z.mw[m].k==='t'&&o.id!=='rahmen'||z.mw[m].k==='f'&&o.id!=='fenster')){MOD.im++;try{w0.apply(this,arguments)}finally{MOD.im--}MOD.wandAn(z,m);MOD.neu();return}
   if(m==null&&!e&&x==null)return w0.apply(this,arguments);if(x!=null)MOD.weg(f,'x',x,1);else if(m!=null)MOD.weg(f,'w',m,1);else for(const k of e.slice())if(z.mw[k])MOD.weg(f,'w',k,1);MOD.pruefe()};
 const d0=dkWeg;dkWeg=function(f,i,art){if(MOD.im)return d0(f,i,art);const z=zone(f),u=dkOben(f),l=art==='dachs'?z.mr&&MOD.karte(z).r.get(i):u&&u.mb&&MOD.karte(u).b.get(i);if(!l||!l.length)return d0(f,i,art);for(const k of l.slice())MOD.weg(art==='dachs'?f:f+1,art==='dachs'?'r':'b',k,1);MOD.pruefe();return true};
 // Rahmen und Fenster halten so viel aus wie ihre Stufe
 const z0=SPG.zahl;SPG.zahl=function(k,o,z,i){const w=z&&z.mw&&z.mw[MOD.karte(z).m.get(i)];return w&&/^(rahmen|fenster|halb[ws])$/.test(o.id)?(w.s?RAID['wand'+w.s]:RAID.gerw)[RAIDN[k]]:z0.call(this,k,o,z,i)};
 const g0=ghost;ghost=function(){if(MOD.an()){const g=MOD.ziel(),W=S.over.w;return{x:g.i!=null?g.i%W:tx(P.x),y:g.i!=null?g.i/W|0:tx(P.y),i:g.i??0,ok:g.ok,why:g.why||'',t:'Bauen',mod:g}}if(build&&build.id==='x'){const t=MOD.hz=MOD.hamBlick();if(t)return{x:t.i%S.over.w,y:t.i/S.over.w|0,i:t.i,ok:true,t:'Abreißen',teil:t};/* Zu weit weg: nie einen schmalen Streifen aus einer großen Wand greifen */const r=g0.apply(this,arguments);if(r&&r.ok&&!S.in&&!S.wo&&!MOD.tuer){const C=MOD.karte(zone(S.fz||0));if(C&&(C.m.has(r.i)&&/^(gerw|wall\d|halb[ws]|rahmen|fenster)$/.test(O[Z.o[r.i]]?.id)||C.e.has(r.i)&&O[Z.o[r.i]]?.wall||r.dk&&!Z.o[r.i]&&(C.r.has(r.i)||MOD.deckUeber(r.i)))){r.ok=false;r.why='Geh näher heran'}}return r}return g0.apply(this,arguments)};
 const g1=ghost;ghost=function(){const r=g1.apply(this,arguments);if(r&&r.ok&&build&&!MOD.an()&&build.id!=='x'&&build.id!=='gtor'&&!S.in&&!S.wo&&Z&&Z.mw&&MOD.gar(Z,r.i)>=0){r.ok=false;r.why='Hier passt nur ein Garagentor'}return r};
 // Das Rolltor bewegt sich immer als Ganzes, egal welches Feld man antippt
 const t0=setObj;setObj=function(i,id,...r){const k=typeof id==='number'?O[id]?.id:id,m=!MOD.im&&S&&!S.in&&!S.wo&&Z&&Z.mw&&(k==='gtor'||k==='gtoro')?MOD.gar(Z,i):-1;if(m<0)return t0.call(this,i,id,...r);const h=Z.hp[i],neu=!MOD.istTor(O[Z.o[i]]);let a;for(const j of MOD.mid(Z,m,Z.mw[m].q)){a=t0.call(this,j,id,...r);if(neu||h==null)delete Z.hp[j];else Z.hp[j]=h}if(neu)MOD.hp.delete(MOD.zs().indexOf(Z)+':'+m);if(k==='gtor'&&neu)MOD.raus();MOD.neu();return a};
 const b0=doBuild;doBuild=function(){if(MOD.an())return MOD.setz();if(build&&build.id==='x'){const t=MOD.hamBlick();if(t)return MOD.abriss(t)}return b0.apply(this,arguments)};
 const h0=hamFeld;hamFeld=function(){return MOD.hamBlick()?null:h0.apply(this,arguments)};const j0=hamZiel;hamZiel=function(){return MOD.hamBlick()?null:j0.apply(this,arguments)};
 let pt=0;const u0=update;update=function(dt){u0(dt);if((pt-=dt)<=0){pt=.7;if(!dead)MOD.pflege()}};
 const n0=NET.welt;NET.welt=function(m,...r){const a=n0.call(this,m,...r);MOD.v++;return a};const y0=NET.zone;NET.zone=function(...r){const a=y0.apply(this,r);MOD.v++;return a};
 const e0=enter;enter=function(...a){MOD.v++;MOD.akt.length=0;MOD.hp.clear();return e0.apply(this,a)};
 const q0=bauZurueck;bauZurueck=function(){if(MOD.rueckGeht()&&!(rGeht(RUECK[RUECK.length-1])&&RUECK[RUECK.length-1].t>MOD.akt[MOD.akt.length-1].t))return MOD.zurueck();return q0.apply(this,arguments)};
 // Türen und Einsätze suchen sich den nächsten Rahmen im Blick
 const f0=EGO.zielFeld;EGO.zielFeld=function(){if(MOD.an()){const g=MOD.ziel();return g.i!=null?[g.i%S.over.w,g.i/S.over.w|0]:[tx(P.x),tx(P.y)]}const id=build&&build.id;if((BTR.has(id)||BTF.has(id))&&!S.in&&Z.mw){const b=MOD.blick();let g=null,m=1e9;for(const k in Z.mw){const w=Z.mw[k],o=O[Z.o[k]];if(!(w.k==='t'&&BTR.has(id)||w.k==='g'&&id==='gtor'||w.k==='f'&&BTF.has(id))||!o||!(o.id==='rahmen'||o.id==='fenster'||o.use==='door'&&o.id!==id))continue;const[x,y]=MOD.xy(Z,+k),d=hyp(x-b.x,y-b.y);if(d>5)continue;const v=(x-b.x)*b.c+(y-b.y)*b.s,s=Math.abs(-(x-b.x)*b.s+(y-b.y)*b.c);if(v<.2||s>(w.k==='g'?2:1.3))continue;if(d+s*2<m){m=d+s*2;g=+k}}if(g!=null)return[g%Z.w,g/Z.w|0]}return f0.apply(this,arguments)}}
