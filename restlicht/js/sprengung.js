// Restlicht: Raiden. C4, Sprengsätze, Raketen und Sprengmunition. Wie viele Treffer ein Bauteil aushält, steht in RAID.
// S.spl=[{k,x,y,h,f,i,a,t}]: Ladungen, die gerade ticken. Sie bleiben im Spielstand.
'use strict';
Object.assign(I,{
  c4:{n:'C4',r:3,m:10,k:'wurf',haft:1,d:'Klebt an Wänden und Türen und geht nach zehn Sekunden hoch. Zwei Stück öffnen eine Steinwand, vier eine Stahlwand.'},
  rakete:{n:'Rakete',r:3,m:6,k:'mat',d:'Munition für den Raketenwerfer. Reißt auch die Teile neben dem Einschlag mit.'},
  raketw:{n:'Raketenwerfer',r:3,k:'gun',gr:1,rk:1,dmg:120,cd:1.1,rg:520,am:'rakete',sp:350,d:'Verschießt Raketen. Halte Abstand und achte auf den Rückstrahl.'},
  sprmun:{n:'Sprengmunition',r:2,m:128,k:'mat',d:'Für Karabiner und Jagdgewehr. Beschädigt Wände und Türen. Zum Wechseln den Nachladeknopf gedrückt halten.'}});
Object.assign(I.spreng,{k:'wurf',haft:1,m:10,d:'Billig und laut. An eine Wand oder Tür setzen, acht Sekunden warten. Eine Holztür schafft er mit zwei Stück.'});
MAGA.raketw=[1,2.6];
REC.push({o:'sprmun',q:10,c:{metall:3,pulver:5},s:4,bp:75},{o:'c4',c:{pulver:36,metall:10,teile:4,stoff:4},s:4,bp:250},{o:'rakete',c:{pulver:22,metall:8},s:4,bp:125},{o:'raketw',c:{metall:24,teile:8,hqm:4},s:3,bp:125});
for(const[t,l]of[['fest',[['c4',1,1,.7],['rakete',1,2,.8],['sprmun',10,20,.9],['raketw',1,1,.25]]],['panzer',[['c4',1,2,.8],['rakete',2,4,1.2],['raketw',1,1,.7]]],['phub',[['c4',1,2,1],['rakete',1,3,1],['sprmun',12,24,1],['raketw',1,1,.6]]],['phk',[['rakete',1,1,.7],['sprmun',8,16,1]]],['schatz',[['c4',1,1,.4]]]])if(LOOT[t])LOOT[t][2].push(...l);
const RAIDN={c4:0,rakete:1,spreng:2,sprmun:3},XPLW=['karab','gewehr'];
const RAID={wand1:[1,2,3,48],wand2:[2,4,10,185],wand3:[4,8,23,400],wand4:[8,15,46,799],door:[1,1,2,18],btuer:[1,2,4,63],gtor:[2,3,9,150],stuer:[3,5,15,250],luke:[1,2,4,63],palis:[2,3,6,98],palist:[2,4,10,185],paltor:[2,3,6,98],wschr:[1,1,1,10],turret:[2,4,4,100],fwand:[1,1,1,48],ftor:[1,1,1,63],fturm:[1,2,3,100]};
const SPG={R:[],D:[],W:[],B:new Map(),N3:0,
  // Wie viele Treffer hält das Bauteil aus?
  zahl(k,o,z,i){const n=RAIDN[k],b=o.offen?o.offen:o.id,a=stufArt(o),s=a?stufeB(z,i):0;return(RAID[b]||(s?RAID['wand'+s]:null)||[1,1,1,10])[n]},
  rest(k,o,z,i){return Math.max(1,Math.ceil((z.hp[i]??o.hp??FHP[o.id])/(this.hpM(o)/this.zahl(k,o,z,i))-.02))},
  hpM:o=>FHP[o.id]||o.hp||100,
  ziel_:o=>!!o&&(!!o.st||!!FHP[o.id]||o.id==='fturm'),
  // Was steht an diesem Punkt? Höhe in Metern
  feld(x,y,h){const X=x>>4,Y=y>>4;if(!inZ(X,Y))return{i:-1,f:0,o:null};const i=idx(X,Y);if(!S.in&&h>EH&&h<3.3){const o=O[S.over.o[i]];if(o&&o.hoch)return{i,f:0,o,z:S.over}}
    const f=S.in?0:clamp(Math.floor((h+.02)/EH),0,etagen()),z=S.in?Z:zone(f),o=O[z.o[i]];if(!o||!o.so||o.offen)return null;const u=h-f*EH;return u<(o.wall||o.win||o.use==='door'||o.hoch||o.big||o.tl==='axe'?EH:niedrig(o)?.6:1.1)?{i,f,o,z}:null},
  // Blickstrahl bis m Meter: getroffenes Bauteil und der letzte freie Punkt davor
  blick(m){const a=EGO.yaw,n=EGO.nick,c=Math.cos(n)*T,s=Math.sin(n),h0=ZON.auge();let x=P.x,y=P.y,h=h0;for(let d=.1;d<=m;d+=.04){const nx=P.x+Math.cos(a)*c*d,ny=P.y+Math.sin(a)*c*d,nh=h0+s*d,q=this.feld(nx,ny,nh);if(q)return q.o?{...q,x,y,h,d}:null;const b=S.in?0:flaecheAn(nx,ny,h+.2);if(nh<=b)return{boden:1,x:nx,y:ny,h:b,d,f:S.fz};x=nx;y=ny;h=nh}return null},
  lege(e){const k=e.i,q=this.blick(k==='c4'?2.4:3);P.cd=.35;
    if(q&&q.o&&q.o.id==='stahlt'){if(k!=='spreng'){SND.fx('no');say('Für den Tresor reicht ein Sprengsatz');return false}if(S.spl&&S.spl.some(l=>l.i===q.i)||TEL.some(t=>t.tr))return false;P.sw=P.sw0=.24;P.held=k;tresorTun(q.i);return true}
    if(S.in){SND.fx('no');say('Hier unten stürzt sonst alles ein');return false}
    // Nichts in Reichweite: Die Ladung fliegt dorthin, wohin man schaut, und bleibt haften, wo sie auftrifft
    if(!q||!q.boden&&!this.ziel_(q.o)){const a=EGO.yaw,n=clamp(EGO.nick+.12,-1.3,1.35),c=Math.cos(n),v=12;face(Math.cos(a),Math.sin(a));P.ang=a;P.cd=.7;P.sw=P.sw0=.24;P.shot=0;P.held=k;SND.fx('swing');take(k,1);UI.dirty=1;this.W.push({k,x:P.x,y:P.y,h:ZON.auge()-.1,vx:Math.cos(a)*c*v,vy:Math.sin(a)*c*v,vh:Math.sin(n)*v,a,t:0});return true}
    P.sw=P.sw0=.24;P.shot=0;P.held=k;take(k,1);return this.haft(k,q,EGO.yaw)},
  haft(k,q,yaw){SND.fx('build');SND.fx('piep');UI.dirty=1;if(!q.boden&&q.i>=0&&(q.o.wall||q.o.win||q.o.use==='door')){const mx=(q.i%q.z.w+.5)*T,my=((q.i/q.z.w|0)+.5)*T,w=(q.o.use==='door'?.1:.27)*T;if(Math.abs(q.x-mx)>Math.abs(q.y-my))q.x=mx+Math.sign(q.x-mx)*w;else q.y=my+Math.sign(q.y-my)*w}
    (S.spl=S.spl||[]).push({k,x:q.x,y:q.y,h:q.boden?q.h:Math.max(q.h,q.f*EH+.15),f:q.f||0,i:q.boden||!this.ziel_(q.o)?-1:q.i,a:yaw,t:k==='c4'?10:8});
    if(!S.st.gelegt)say('Weg hier! Gleich knallt es.');S.st.gelegt=(S.st.gelegt||0)+1;if(q.i!=null&&!q.boden&&FHP[q.o.id])festAlarm();SAVE.now(S);return true},
  // Schaden an einem Bauteil als Anteil der Treffer, die es aushält
  schaden(z,i,k,teil=1){const o=O[z.o[i]];if(!this.ziel_(o))return 0;const m=this.hpM(o),h=(z.hp[i]??m)-m/this.zahl(k,o,z,i)*teil;const x=i%z.w*T+8,y=(i/z.w|0)*T+8;if(h>m/this.zahl(k,o,z,i)*.05){z.hp[i]=Math.round(h*100)/100;WOB[i]=.2;return 1}
    if(FHP[o.id]||o.id==='fturm'){if(o.id==='fturm'){delete z.hp[i];onZ(z,()=>setObj(i,0));drop('teile',2,x,y);drop('schrott',8,x,y)}else onZ(z,()=>{delete Z.hp[i];setObj(i,0)});festAlarm()}
    else onZ(z,()=>{delete Z.hp[i];const l=(Z.box=Z.box||{})[i],f=Z===S.over?0:(S.ups||[]).indexOf(Z)+1;if(l)for(const q of l)if(q)DR.push({i:q.i,q:q.q,z:f,x:x+Math.random()*8-4,y:y+Math.random()*8-4,l:-600,wait:1});delete Z.box[i];if(Z.bt)delete Z.bt[i];weg(i)});
    this.truemmer(x,y,z===S.over?0:(S.ups||[]).indexOf(z)+1,o);S.st.raidw=(S.st.raidw||0)+1;EGO.neu=1;UI.dirty=1;if(typeof drT==='number')drT=0;return 2},
  // Splitter, die wirklich durch die Luft fliegen
  truemmer(x,y,f,o){const b=o.bd||{},c=b.hqm?['#46535f','#2f3a44','#8f9ba4']:b.metall||/tuer|tor/.test(o.id)&&o.id!=='door'?['#707c86','#525c65','#8a5a3a']:b.stein?['#9b978f','#86827b','#6f6b65']:['#8a5f3a','#a87748','#5a3f28'];for(let k=0;k<(REN.spar?12:22)&&this.D.length<70;k++){const a=Math.random()*TAU,v=1.5+Math.random()*4.5;this.D.push({x:x+Math.random()*12-6,y:y+Math.random()*12-6,h:f*EH+.2+Math.random()*1.9,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:1.5+Math.random()*4,a:Math.random()*6,va:(Math.random()-.5)*14,s:.06+Math.random()*.2,q:.3+Math.random()*.7,c:c[k%3],l:2.2+Math.random()*2})}},
  rauch(x,y,h,c,o={}){const n=WO.length,f=(S.fz||0)*EH;wolke(x,y-(h-f-.35)*T,c,o);if(WO.length>n)WO[WO.length-1].g0=y},
  bum(k,x,y,h,f,ziel){const C4=k==='c4',R9=k==='rakete',r=C4?70:R9?60:52,d=C4?420:R9?230:170;if(f===S.fz&&!dead&&hyp(P.x-x,P.y-y)<r*.55)hurt(C4?90:65,x,y,C4?'das eigene C4':R9?'die eigene Rakete':'die eigene Sprengung');
    this.ruhe=1;try{knall(x,y,r,f,d,C4?'das eigene C4':R9?'die eigene Rakete':'die eigene Sprengung')}finally{this.ruhe=0}
    if(!S.in){const z=zone(f),X=x>>4,Y=y>>4;let zi=-1;if(ziel>=0){zi=ziel;this.schaden(z,ziel,k)}const nah=R9?1.7:C4?1.6:1.3,an=R9?.5:.2;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){if(!inZ(X+a,Y+b))continue;const i=(Y+b)*z.w+X+a;if(i===zi)continue;const q=hyp((X+a+.5)*T-x,(Y+b+.5)*T-y)/T;if(q<nah)this.schaden(z,i,k,ziel>=0?an:an*1.5)}}
    LTS.push({x,y,r:C4?260:210,l:.45,c:'#ffb060'});flash=Math.max(flash,hyp(P.x-x,P.y-y)<120?.25:0);
    for(let n=0;n<(REN.spar?6:11);n++){const a=n*2.4,q=Math.random()*14;this.rauch(x+Math.cos(a)*q,y+Math.sin(a)*q,h+Math.random()*1.4,n<4?'#ffb050':n<7?'#5a5048':'#3c3937',{vx:Math.cos(a)*26,vy:-6-Math.random()*10,g:1+Math.random()*.9,l:n<4?.35:1.9,w:n<4?0:.05})}
    this.B.set(this.N3++,{x,y,h,t:0,r:r/T});laerm(x,y)},
  // Rakete: startet am Auge, beschleunigt und sackt kaum ab
  start(w){const a=EGO.yaw+(Math.random()-.5)*(P.mov?.05:.012),n=EGO.nick+.012,v=13,c=Math.cos(n);face(Math.cos(a),Math.sin(a));P.ang=a;schussAb(w);take(w.am,1);P.cd=w.cd;P.sw=.16;P.shot=1;SND.fx('rakete');shake=Math.max(shake,5);const h=ZON.auge()-.06;this.R.push({x:P.x+Math.cos(a)*7,y:P.y+Math.sin(a)*7,h,vx:Math.cos(a)*c*v,vy:Math.sin(a)*c*v,vh:Math.sin(n)*v,a,t:0,ra:0});
    for(let k=0;k<6;k++)this.rauch(P.x-Math.cos(a)*(14+k*5),P.y-Math.sin(a)*(14+k*5),h,'#cfcac0',{vx:-Math.cos(a)*(50-k*5),vy:-Math.sin(a)*(50-k*5),g:.5+k*.13,l:.8});
    // Der Rückstrahl verbrennt, wer dicht dahinter steht
    for(const e of E)if(e.hp>0&&e.z===S.fz){const dx=e.x-P.x,dy=e.y-P.y,q=hyp(dx,dy);if(q<36&&(dx*Math.cos(a)+dy*Math.sin(a))/(q||1)<-.8)hurtMob(e,30,dx*4,dy*4,1)}
    LTS.push({x:P.x+Math.cos(a)*14,y:P.y+Math.sin(a)*14,r:110,l:.12,c:'#ffd98a'});for(const m of E)if(m.st==='idle'&&!m.m.mensch&&hyp(m.x-P.x,m.y-P.y)<260)m.st='chase';waffeLeer(w.am);magNach(w);UI.dirty=1;S.st.raketen=(S.st.raketen||0)+1},
  flug(g,dt){for(let r=dt;r>1e-6&&!g.weg;r-=1/160){const d=Math.min(r,1/160),v=Math.hypot(g.vx,g.vy,g.vh),b=1+Math.max(0,(24-v)/24)*d*2.2;g.t+=d;g.vx*=b;g.vy*=b;g.vh=g.vh*b-1.1*d;const x0=g.x,y0=g.y;g.x+=g.vx*d*T;g.y+=g.vy*d*T;g.h+=g.vh*d-RL.st(x0,y0,g.x,g.y);const q=this.feld(g.x,g.y,g.h),f=S.in?S.fz:clamp(Math.floor((g.h+.05)/EH),0,etagen());
      if(q){g.weg=1;if(!q.o){break}this.bum('rakete',x0,y0,g.h,q.f,!S.in&&this.ziel_(q.o)?q.i:-1);break}
      const bo=S.in?0:flaecheAn(g.x,g.y,g.h+.3);if(g.h<=bo+.03){g.weg=1;this.bum('rakete',x0,y0,bo+.1,f,-1);break}
      const e=g.t>.03&&E.find(e=>e.hp>0&&e.z===f&&hyp(e.x-g.x,e.y-g.y)<e.m.r+4&&g.h-f*EH<(e.m.big?3.2:2));if(e){g.weg=1;hurtMob(e,e.m.big?160:220,g.vx*6,g.vy*6);this.bum('rakete',g.x,g.y,g.h,f,-1);break}
      if(g.t>5)g.weg=1}
    if(!g.weg&&(g.ra-=dt)<=0){g.ra=.022;this.rauch(g.x-g.vx*.35,g.y-g.vy*.35,g.h,'#d3cec4',{vx:0,vy:-2,g:.3,l:1.1})}},
  wurfflug(g,dt){for(let r=dt;r>1e-6&&!g.weg;r-=1/120){const d=Math.min(r,1/120);g.t+=d;g.vh-=13*d;const nx=g.x+g.vx*d*T,ny=g.y+g.vy*d*T,nh=g.h+g.vh*d-RL.st(g.x,g.y,nx,ny),q=this.feld(nx,ny,nh);
      if(q){g.weg=1;this.haft(g.k,q.o?{...q,x:g.x,y:g.y,h:g.h}:{boden:1,x:g.x,y:g.y,h:flaecheAn(g.x,g.y,g.h+.2),f:g.f||0},g.a);break}
      const b=flaecheAn(nx,ny,g.h+.25);g.x=nx;g.y=ny;g.h=nh;if(nh<=b+.03||g.t>6){g.weg=1;this.haft(g.k,{boden:1,x:nx,y:ny,h:b,f:clamp(Math.floor((b+.3)/EH),0,etagen())},g.a)}}},
  takt(dt){for(const g of this.W)this.wurfflug(g,dt);if(this.W.some(g=>g.weg))this.W=this.W.filter(g=>!g.weg);for(const g of this.R)this.flug(g,dt);if(this.R.some(g=>g.weg))this.R=this.R.filter(g=>!g.weg);
    if(S.spl&&S.spl.length&&!S.in&&!S.wo){for(const l of S.spl){const v=l.t;l.t-=dt;if(l.k==='c4'){const p=l.t>4?1:l.t>1.5?.5:.2;if(Math.floor(v/p)!==Math.floor(l.t/p))SND.bei({x:l.x,y:l.y},'piep')}else if(Math.random()<dt*14)part(l.x+Math.random()*3,l.y-6,'#ffcf5a',14,.3);
        if(l.t<=0){l.weg=1;const o=l.i>=0&&O[zone(l.f)?.o[l.i]];this.bum(l.k,l.x,l.y,l.h,Math.min(l.f,etagen()),this.ziel_(o)?l.i:-1)}}
      if(S.spl.some(l=>l.weg)){S.spl=S.spl.filter(l=>!l.weg);if(!S.spl.length)delete S.spl;SAVE.now(S)}}
    for(const t of this.D){t.l-=dt;if(t.ru)continue;t.vh-=13*dt;t.x+=t.vx*dt*T;t.y+=t.vy*dt*T;t.h+=t.vh*dt;t.a+=t.va*dt;if(t.vh<0){const b=S.in?0:flaecheAn(t.x,t.y,t.h+.3)+t.s*.35;if(t.h<b){t.h=b;if(t.vh<-2){t.vh*=-.3;t.vx*=.5;t.vy*=.5;t.va*=.4}else t.ru=1}}}
    if(this.D.length)this.D=this.D.filter(t=>t.l>0);for(const[k,b]of this.B)if((b.t+=dt)>.45)this.B.delete(k)},
  // Sprengmunition eingelegt?
  mun:w=>!!(w&&w.am==='kugel'&&XPLW.includes(w.id)&&P.mun&&P.mun[w.id]&&cnt('sprmun')>0),
  wechsel(){const w=weapon();if(!w||!XPLW.includes(w.id))return false;const an=w.xpl;if(!an&&!cnt('sprmun')){if(gelernt(REC.find(r=>r.o==='sprmun'))){SND.fx('no');say('Du hast keine Sprengmunition')}return true}(P.mun=P.mun||{})[w.id]=an?0:1;NLAD=null;(P.mg=P.mg||{})[w.id]=0;const n=weapon();if(cnt(n.am)>0)nachladen(n);say(an?'Normale Kugeln':'Sprengmunition');SND.fx('ui');UI.dirty=1;return true}};
// Lautes Geschehen lockt Leute an, aber nie eine Horde
function laerm(x,y){for(const e of E)if(e.st==='idle'&&!e.m.mensch&&hyp(e.x-x,e.y-y)<330)e.st='chase'}
{const w0=weapon;weapon=function(){const w=w0();return SPG.mun(w)?{...w,am:'sprmun',xpl:1,leise:0}:w};
 const s0=smash;smash=function(...a){if(!SPG.ruhe)return s0(...a)};
 const f0=festTreffer;festTreffer=function(...a){if(!SPG.ruhe)return f0(...a)};
 const wf0=GRA.wirf;GRA.wirf=function(){const e=wurfDa();if(!e||!I[e.i].haft)return wf0.call(this);this.an=0;return this.darf()?SPG.lege(e):false};
 const wz0=werfen;werfen=function(e){return I[e.i].haft?(EGO.on?false:(SND.fx('no'),true)):wz0(e)};
 const a0=act;act=function(){if(EGO.on&&GRA.waffe()==='raketw'&&!(P.cd>0||P.roll>0)&&!fliegt()&&!schwimmt()&&!build){const w=weapon();if(cnt(w.am)<=0){P.cd=.45;P.shot=1;SND.fx('no');num(P.x,P.y-28,'Keine Raketen!','#ff9a7a');return}if(laedt(w))return;return SPG.start(w)}const n=SH.length,w=EGO.on?weapon():null;a0();if(w&&w.xpl)for(let i=n;i<SH.length;i++)if(SH[i].me)SH[i].xpl=1};
 const e0=einschlag;einschlag=function(s,o){e0(s,o);if(!s.xpl)return;const X=s.x>>4,Y=(s.y+6)>>4;part(s.x,s.y,'#ffcf5a',60,.25);LTS.push({x:s.x,y:s.y,r:60,l:.08,c:'#ffb060'});SND.bei({x:s.x,y:s.y},'xpl');if(inZ(X,Y)&&!S.in&&SPG.ziel_(o))SPG.schaden(zone(s.z||0),Y*Z.w+X,'sprmun')};
 const t0=schussTreffer;schussTreffer=function(e,s,v){t0(e,s,v);if(s.xpl){LTS.push({x:s.x,y:s.y,r:60,l:.08,c:'#ffb060'});SND.bei(e,'xpl');if(e.hp>0)hurtMob(e,10,0,0)}};
 const u0=update;update=function(dt){u0(dt);if(S&&P===S.p)SPG.takt(dt)};
 const en0=enter;enter=function(...a){if(S&&P&&!dead)for(const g of SPG.W)add(g.k,1,1);SPG.W=[];SPG.R=[];SPG.D=[];SPG.B.clear();return en0.apply(this,a)};
 const x0=SND.fx;SND.fx=function(k,...a){if(k==='piep'){this.tone(1950,.07,{v:.16,t:'square'});return}if(k==='xpl'){this.noise(.16,700,{v:.4,to:120,t:'lowpass'});this.tone(110,.12,{v:.2,to:50});return}if(k==='rakete'){this.noise(1.1,1500,{v:.55,to:260,t:'lowpass'});this.noise(.12,3000,{v:.5,to:500});this.tone(90,.5,{v:.3,to:38});return}return x0.call(this,k,...a)}}
// Nachladeknopf gedrückt halten wechselt die Munition
{const b=$('nal');let z=0;const aus=()=>{clearTimeout(z);z=0};b.addEventListener('pointerdown',()=>{aus();z=setTimeout(()=>{if(S&&!dead)SPG.wechsel()},420)});for(const k of['pointerup','pointercancel','pointerleave'])b.addEventListener(k,aus);
 const n0=nalKnopf;nalKnopf=function(){n0();if(!b.hidden){const w=weapon();b.classList.toggle('xpl',!!(w&&w.xpl))}}}
// ---------- Bilder ----------
Object.assign(SACHEN,{
  hqm:o=>barren(o,'#5f7f9c'),
  c4:o=>{/* drei Blöcke in Folie, Enden gefaltet, mit Gewebeband umwickelt, darauf ein altes Funkgerät als Zünder */const F=['#6e6a4c','#777251','#68654a'];
    [-.275,0,.275].forEach((x,i)=>{o._('plast',F[i]).kiste(x-.128,-.4,-.13,x+.128,.4,.1,.022);for(const y of[-1,1]){o._('plast','#59563e').kiste(x-.118,y>0?.395:-.425,-.115,x+.118,y>0?.425:-.395,.085,.012);o._('plast','#4d4a35').rohr([[x-.1,y*.428,-.1],[x,y*.43,-.015],[x+.1,y*.428,-.1]],.007,6)}o._('plast','#2c2a1c').kiste(x-.085,.3,.098,x+.085,.306,.103,.001);o._('plast','#2c2a1c').kiste(x-.085,-.312,.098,x+.02,-.306,.103,.001);o._('blech','#8d2f22').kiste(x-.128,-.365,-.131,x+.128,-.34,.103,.004)});
    for(const y of[-.215,.215])for(let k=0;k<3;k++)o._('leder',['#2a2b2b','#323332','#262727'][k]).kiste(-.415-k*.004,y-.05+k*.017,-.138-k*.003,.415+k*.004,y-.012+k*.036,.108+k*.004,.006);
    o._('metall','#4b4f50').kiste(-.215,-.16,.1,.215,.175,.185,.018);o._('plast','#1d1f1f').kiste(-.2,-.147,.18,.2,.162,.2,.012);for(const x of[-.18,.18])for(const y of[-.128,.143])o._('metall','#8b8c88').rohr([[x,y,.195],[x,y,.207]],.012,8);
    o._('glasb','#0c1a12').kiste(-.15,.035,.196,.09,.135,.206,.004);for(const x of[-.115,-.07,.01,.055])for(const[a,b,c,d]of[[0,.028,.003,.05],[.022,.028,.025,.05],[0,.052,.025,.055],[0,.075,.025,.078],[.022,.052,.025,.078]])o._('licht','#e2372a').kiste(x+a-.012,.022+b,.205,x+c-.012,.022+d,.209,.001);for(const y of[.072,.092])o._('licht','#e2372a').kiste(-.031,y,.205,-.026,y+.005,.209,.001);
    for(let i=0;i<12;i++)o._('plast',i%4===3?'#7a3a30':'#5b5d5b').kiste(-.145+(i%4)*.06,-.115+(i/4|0)*.044,.198,-.1+(i%4)*.06,-.083+(i/4|0)*.044,.213,.006);o._('metall','#77766f').rohr([[.14,.085,.196],[.14,.085,.222]],.024,14);o._('licht','#ff4a3a').ku([.14,-.03,.205],.014,null,10);
    o._('metall','#2b2d2d').rohr([[.175,.17,.15],[.175,.52,.15]],.011,8);o._('plast','#1d1f1f').ku([.175,.53,.15],.018,null,10);
    for(const[c,s,z]of[['#8c2a20',1,.0],['#27476f',-1,.02],['#a08a3c',-1,.045]])o._('plast',c).rohr([[s*.21,.06-z*2,.145],[s*.3,.09-z,.165],[s*(.335-z),.24,.125],[s*(.29-z),.4,.1],[s*(.24-z),.445,.02],[s*(.22-z),.42,-.05]],.0095,7);for(const s of[-1,1])o._('metall','#a5a49c').rohr([[s*.235,.4,-.02],[s*.235,.46,-.02]],.017,10)},
  rakete:o=>{o.an([0,0,0],[0,0,-Math.PI/2],1,()=>{o._('metall','#5f6d47').dreh([[0,-.36],[.1,-.36],[.1,-.36],[.1,.2],[.1,.2],[.125,.24],[.125,.36],[.09,.5],[.045,.6],[0,.62]],24);o._('metall','#d8b13a').dreh([[.103,.1],[.103,.14]],24);o._('metall','#2c3036').dreh([[0,-.44],[.06,-.44],[.08,-.36],[0,-.36]],18);for(let i=0;i<4;i++)o.an([0,0,0],[0,i*Math.PI/2,0],1,()=>o._('metall','#7d868e').um([[.09,-.4],[.24,-.44],[.24,-.32],[.09,-.16]],-.008,.008,.003))})},
  sprmun:o=>{const R=(x,z)=>o.an([x,-.1,z],[0,0,0],1,()=>{o._('gold','#c9943a').dreh([[0,-.45],[.13,-.45],[.13,-.42],[.105,-.4],[.105,-.37],[.13,-.35],[.128,.12],[.095,.21],[.095,.27]],22);o._('metall','#b06a42').dreh([[.094,.25],[.09,.38]],20);o._('matt','#c8372d').dreh([[.09,.38],[.06,.52],[.02,.62],[0,.63]],20)});R(-.3,.05);R(0,-.12);R(.3,.05);R(-.14,.28);R(.16,.28)}});
Object.assign(WAF.M,{raketw:({umr,rohr,ring,band,niete,wickel})=>{const G='#5c5f45',S1='#4d4b46',S2='#77746c',H='#6a472e',DU='#2b2a28',R=.0465,Y=.1;
    // Rohr aus drei Schüssen, dazwischen Schweißnähte; vorn Mündungsring, hinten ein genieteter Trichter
    rohr([0,Y,.2],[0,Y,-.33],R,R,4,G,30);rohr([0,Y,-.33],[0,Y,-.5],R*1.015,R*1.015,4,'#54573f',30,.88);rohr([0,Y,.42],[0,Y,.2],R*1.01,R*1.01,1,S1,30);for(const z of[-.33,.2]){ring(z,Y,R*1.045,.0075,2,'#6b675f',30);ring(z+.006,Y,R*1.03,.004,1,S1,30)}
    rohr([0,Y,.42],[0,Y,.455],R,R*1.2,1,S1,30);rohr([0,Y,.455],[0,Y,.53],R*1.2,R*1.72,1,'#45433f',30,.93);ring(.527,Y,R*1.75,.007,2,S2,30);for(let i=0;i<10;i++){const a=i*TAU/10;rohr([Math.cos(a)*R*1.02,Y+Math.sin(a)*R*1.02,.413],[Math.cos(a)*R*1.09,Y+Math.sin(a)*R*1.09,.413],.0034,.0026,2,S2,8)}
    ring(-.492,Y,R*1.1,.02,1,S1,30);ring(-.478,Y,R*1.13,.004,2,S2,30);
    // Hitzeschutz: Holzlatten um das Rohr, von zwei Schellen gehalten
    for(let i=0;i<14;i++){const a=i*TAU/14,c=Math.cos(a),q=Math.sin(a),r0=R+.0012;rohr([c*r0,Y+q*r0,.17],[c*r0,Y+q*r0,-.014],.0101,.0101,0,i%3?'#6a472e':'#5b3b26',8)}
    for(const z of[.148,.01]){ring(z,Y,R+.0132,.013,1,S1,30);umr([[z-.0055,Y+R+.012],[z+.0055,Y+R+.012],[z+.0055,Y+R+.029],[z-.0055,Y+R+.029]],-.0075,-.0025,1,S1,.001);umr([[z-.0055,Y+R+.012],[z+.0055,Y+R+.012],[z+.0055,Y+R+.029],[z-.0055,Y+R+.029]],.0025,.0075,1,S1,.001);rohr([-.0125,Y+R+.0225,z],[.0125,Y+R+.0225,z],.0025,.0025,2,S2,8);niete(.0125,Y+R+.0225,z,.0044,2,S2);niete(-.0125,Y+R+.0225,z,.0044,2,S2)}
    // Schulterstütze mit Lederpolster
    umr([[.215,.058],[.385,.058],[.385,.046],[.215,.046]],-.017,.017,1,S1,.0016);umr([[.235,.048],[.37,.048],[.378,.018,.018],[.302,-.006,.05],[.23,.02,.018]],-.0225,.0225,3,'#4a3222',.006);
    // Abzugskasten aus Blech, Griff mit Rillen, Sicherung, Abzug
    umr([[.004,.058],[-.128,.058],[-.135,.03,.006],[-.006,.026,.006]],-.0165,.0165,1,S1,.002);for(const z of[-.012,-.072,-.118])for(const x of[-1,1])niete(x*.0178,.045,z,.0032,2,S2);rohr([.0165,.045,-.044],[.0205,.045,-.044],.0052,.0052,1,DU,12);umr([[-.04,.043],[-.062,.0465],[-.062,.0425],[-.04,.0405]],.0195,.0225,2,S2,.0008);
    umr([[-.048,.032],[-.092,.032],[-.083,-.03,.01],[-.062,-.104,.012],[-.022,-.096,.012],[-.034,-.03,.02]],-.0165,.0165,0,H,.0055);for(let i=0;i<6;i++){const y=-.012-i*.0125,z=-.058+i*.0042;for(const x of[-1,1])umr([[z-.014,y],[z+.012,y+.0035],[z+.012,y+.001],[z-.014,y-.0025]],x>0?.0158:-.0172,x>0?.0172:-.0158,3,'#23150c',.0003)}for(const x of[-1,1])niete(x*.0172,.012,-.063,.0038,2,S2);
    band([[-.09,.03],[-.103,.002],[-.13,-.007],[-.152,.003],[-.157,.05]],.01,.003,1,S2);band([[-.112,.03],[-.12,.014],[-.1135,.001]],.007,.0045,2,'#8a867c');
    // Vordergriff, gedrechselt, an einer Schelle
    ring(-.358,Y,R*1.09,.034,1,S1,30);umr([[-.34,.056],[-.376,.056],[-.372,.036],[-.344,.036]],-.012,.012,1,S1,.0016);for(const x of[-1,1])niete(x*.0135,.0465,-.358,.0036,2,S2);let y0=.037;for(const[l,a,b]of[[.008,.0155,.0175],[.03,.0165,.0185],[.032,.0185,.0165],[.026,.0165,.0185],[.012,.0185,.014]]){rohr([0,y0,-.358],[0,y0-l,-.358],a,b,0,H,18);y0-=l}rohr([0,y0,-.358],[0,y0-.004,-.358],.0095,.0085,2,S2,14);for(const y of[.012,-.018,-.046])rohr([0,y,-.358],[0,y-.0022,-.358],.0191,.0191,3,'#23150c',18);
    // Zündkabel in Schellen, Lederriemen mit Ösen
    rohr([-R-.004,Y-.02,.40],[-R-.004,Y-.02,.185],.0032,.0032,3,'#1c1b1a',8);rohr([-R-.004,Y-.02,-.03],[-R-.004,Y-.02,-.1],.0032,.0032,3,'#1c1b1a',8);rohr([-R-.004,Y-.02,-.1],[-.017,.045,-.1],.0032,.0032,3,'#1c1b1a',8);for(const z of[.36,.24,-.06])umr([[z-.004,Y-.028],[z+.004,Y-.028],[z+.004,Y-.012],[z-.004,Y-.012]],-R-.0085,-R+.002,2,S2,.0008);
    for(const z of[-.43,.31]){ring(z,Y,R*1.06,.012,1,S1,30);band([[z-.009,Y-R-.002],[z-.007,Y-R-.015],[z+.007,Y-R-.015],[z+.009,Y-R-.002]],.004,.003,2,S2)}
    // Klappvisier: Rahmen mit Querstäben auf einem Fuß, vorn ein Korn
    umr([[-.176,.148],[-.248,.148],[-.248,.141],[-.176,.141]],-.05,.016,1,S1,.0012);for(const x of[-.047,.007])umr([[-.206,.146],[-.216,.146],[-.216,.222,.003],[-.206,.222,.003]],x,x+.006,1,S1,.0012);for(const y of[.2165,.158])umr([[-.207,y],[-.215,y],[-.215,y+.0055],[-.207,y+.0055]],-.043,.009,1,S1,.001);for(const y of[.178,.196])umr([[-.2095,y],[-.2125,y],[-.2125,y+.0016],[-.2095,y+.0016]],-.042,.008,2,S2,.0003);rohr([-.054,.15,-.211],[.02,.15,-.211],.0042,.0042,2,S2,12);for(const x of[-.0555,.0215])niete(x,.15,-.211,.0056,2,S2);
    umr([[-.476,Y+R+.004],[-.488,Y+R+.004],[-.486,.172],[-.479,.172]],-.0215,-.0185,2,S2,.0008)},
  'raketw.mag':({rohr,ring,umr})=>{const Y=.1;rohr([0,Y,-.4],[0,Y,-.535],.0385,.0385,4,'#6d7a50',26);ring(-.512,Y,.0394,.012,4,'#a08038',26);rohr([0,Y,-.535],[0,Y,-.565],.0385,.036,4,'#6d7a50',26);rohr([0,Y,-.565],[0,Y,-.612],.036,.0215,4,'#6d7a50',26);rohr([0,Y,-.612],[0,Y,-.624],.0215,.0205,2,'#77746c',22);rohr([0,Y,-.624],[0,Y,-.652],.0165,.007,2,'#8d8b85',18);rohr([0,Y,-.652],[0,Y,-.658],.007,.0045,1,'#4d4b46',12)}});
GRIFFE.raketw={r:[0,-.02,-.058,.12,.94],l:[0,-.022,-.358,.1,.94]};SCHW.raketw={r:3.4,p:6,k:1.4,f:.5,m:[0,.1,-.52],s:.14};RSTM.raketw={h:.045,m:[.5,-.5],z:.9};
{const b0=gartenBilder;gartenBilder=function(){b0();const mk=(k,f)=>{const c=cv(16,16);f(c);IC[k]=IC[k]||outline(c);ICU[k]=IC[k].toDataURL()};
  mk('hqm',c=>{for(const[x,y]of[[1,9],[7,9],[4,4]]){R(c,x,y,8,4,'#4f6c88');R(c,x+1,y-1,7,2,'#a9cbe6');R(c,x,y+3,8,1,'#2f4356')}});
  mk('c4',c=>{for(const x of[3,7,11]){R(c,x-1,3,3,10,'#b9a878');R(c,x-1,3,1,10,'#d8c893')}R(c,2,5,12,2,'#26282b');R(c,2,10,12,2,'#26282b');R(c,5,6,6,4,'#33383d');R(c,6,7,4,1,'#ff4a3a')});
  mk('rakete',c=>{line(c,3,13,11,5,'#5f6d47',4);line(c,11,5,13,3,'#8b9a68',3);R(c,1,12,3,3,'#7d868e')});
  mk('sprmun',c=>{for(const x of[4,8,12]){R(c,x-1,7,3,7,'#c9943a');R(c,x-1,3,3,4,'#c8372d')}});
  mk('raketw',c=>{line(c,1,12,14,4,'#59653f',4);R(c,1,11,3,4,'#4b5158');R(c,6,10,2,4,'#82532f')})}}
{const g0=EGO.geist;EGO.geist=function(...a){const r=g0.apply(this,a),L=(k,w,x,y,h,s)=>{const D=dingM(k);this.rein(this.topf('d:'+k,D.g,D.s,{max:12}),this.dreh(w,x/T,h,y/T,s))};
   for(const g of SPG.W)L(g.k,g.t*9,g.x,g.y,g.h,g.k==='c4'?.42:.36);
   if(S.spl&&!S.in&&!S.wo)for(const l of S.spl){L(l.k,-l.a-Math.PI/2,l.x-Math.cos(l.a)*.6,l.y-Math.sin(l.a)*.6,l.i<0?l.h+.12:l.h,l.k==='c4'?.42:.36);if(l.k==='c4'&&l.t%(l.t>4?1:l.t>1.5?.5:.2)<.09)this.wuerfel(l.x/T-Math.cos(l.a)*.13,l.h+.02,l.y/T-Math.sin(l.a)*.13,.05,.05,.05,0,'#ff6a4a','wl')}
   for(const g of SPG.R){L('rakete',-g.a,g.x,g.y,g.h,.55);const q=.12+Math.random()*.1;this.wuerfel(g.x/T-Math.cos(g.a)*.38,g.h,g.y/T-Math.sin(g.a)*.38,.3+q,q,q,g.a,'#ffb040','wl')}
   for(const t of SPG.D)this.wuerfel(t.x/T,t.h,t.y/T,t.s*1.6,t.s*.5,t.s*t.q*1.6,t.a,t.c);return r};
 // Beim Zielen auf eine Wand zeigt die Ladung, wie viele es noch braucht
 const o0=EGO.oben;let t=0,txt=null;EGO.oben=function(dt){o0.call(this,dt);if(!S||dead||UI.p||build||S.in||S.wo)return;const e=P.inv[P.sel],w=e&&I[e.i],k=!w?null:w.haft?e.i:w.rk?'rakete':null;if(!k)return;if((t-=dt)<=0){t=.15;const q=SPG.blick(w.rk?16:2.9);txt=q&&q.o&&!q.boden&&SPG.ziel_(q.o)?[q.o.use==='door'?'':q.o.n,'noch '+SPG.rest(k,q.o,q.z,q.i)+' × '+I[k].n]:null}if(!txt)return;const X=this.x2,x=innerWidth/2,y=innerHeight/2+44;X.save();X.textAlign='center';X.lineWidth=4;X.lineJoin='round';X.strokeStyle='rgba(12,12,14,.8)';X.font='17px "Kopf",sans-serif';for(const[i,s]of txt.entries()){X.fillStyle=i?'#ffb35c':'#f2ece0';X.strokeText(s,x,y+i*18);X.fillText(s,x,y+i*18)}X.restore()}}
