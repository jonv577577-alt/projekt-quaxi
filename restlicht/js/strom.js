// Restlicht: Strom für die Basis. Alles im Umkreis von 9 Feldern hängt von selbst am nächsten Stromkasten.
'use strict';
const NETZW=9,VOLL=100;let stT=null,stTick=0,spTick=0,BLITZ=[],NETZ=[],NMAP=new Map;
const stockw=()=>[S.over,...(S.ups||[])];
const wind=()=>clamp(.6+.3*Math.sin(S.t*11)+.15*Math.sin(S.t*37+2),.15,1);
function netzBau(){NETZ=[];NMAP=new Map;const zs=stockw(),ge=[];zs.forEach((z,f)=>{for(const i of z.el||[]){const id=O[z.o[i]].id,n={z,f,i,id,x:i%z.w,y:i/z.w|0};if(id==='akku'){z.akku=z.akku||{};z.akku[i]=z.akku[i]||0;n.g=[];n.rein=n.raus=0;NETZ.push(n)}else ge.push(n)}
    for(const k in z.akku||{})if(O[z.o[k]]?.id!=='akku')delete z.akku[k]});
  for(const n of ge){let b=null,bd=NETZW+.5;for(const a of NETZ){const d=hyp(a.x-n.x,a.y-n.y);if(d<bd){bd=d;b=a}}if(b){b.g.push(n);NMAP.set(n.f*1e5+n.i,b)}}}
const an=(f,i,k)=>{const b=NMAP.get(f*1e5+i);if(!b||(b.z.akku[b.i]||0)<k)return false;b.z.akku[b.i]-=k;return b};
const sonne=()=>1-night;
function stromTakt(dt){for(const b of BLITZ)b.l-=dt;if(BLITZ.length)BLITZ=BLITZ.filter(b=>b.l>0);SP.windrad[0]=WRAD[Math.floor(S.play*(2+wind()*9))%WRAD.length];
  if((stTick-=dt)<=0){stTick=.5;const d=stT==null?0:S.t-stT;stT=S.t;if(!S.in){netzBau();const s=d>0&&d<3?d*DAY:0,lang=s>30;
    for(const b of NETZ){let r=0,v=0;for(const n of b.g){if(n.id==='windrad')r+=.55*(lang?.6:wind());else if(n.id==='solar')r+=.8*(lang?.5:sonne());else if(n.id==='lampea')v+=.05}b.rein=r;b.raus=v;let q=(b.z.akku[b.i]||0)+(r-v)*s;b.z.akku[b.i]=clamp(q,0,VOLL)}
    // Lampen gehen im Dunkeln von selbst an
    const um=[];stockw().forEach((z,f)=>{for(const i of z.el||[]){const id=O[z.o[i]].id;if(id!=='lampe'&&id!=='lampea')continue;const b=NMAP.get(f*1e5+i),soll=b&&b.z.akku[b.i]>.3&&night>.2?'lampea':'lampe';if(soll!==id)um.push([z,i,soll])}});for(const[z,i,id]of um)onZ(z,()=>setObj(i,id));if(um.length)netzBau();
    if(UI.p==='akku')UI.render()}}
  if((spTick-=dt)<=0){spTick=.1;if(!S.in&&E.length)spulen()}}
function blitz(x,y,X,Y,l=.16){BLITZ.push({x,y,X,Y,l,s:Math.random()*99});LTS.push({x:X,y:Y,r:70,l:.12,c:'#8fdcff'})}
function spulen(){stockw().forEach((z,f)=>{for(const i of z.el||[]){if(O[z.o[i]].id!=='spule'||((TURC['s'+f+'_'+i]||0)>S.play&&TURC['s'+f+'_'+i]<S.play+3))continue;const X=(i%z.w)*T+8,Y=(i/z.w|0)*T-14;if(Math.abs(X-P.x)>320||Math.abs(Y-P.y)>320)continue;
    let b=null,bd=108;for(const e of E){if(e.hp<=0||e.m.prey||e.gone)continue;const d=hyp(e.x-X,e.y-Y-14);if(d<bd&&onZ(S.over,()=>frei(X,Y+12,e.x,e.y-6))){bd=d;b=e}}if(!b||!an(f,i,1.2))continue;
    TURC['s'+f+'_'+i]=S.play+.9;blitz(X,Y,b.x,b.y-8);SND.fx('strom');hurtMob(b,24,(b.x-X)*.6,(b.y-Y)*.6);let c=null,cd=46;for(const e of E){if(e===b||e.hp<=0||e.m.prey||e.gone)continue;const d=hyp(e.x-b.x,e.y-b.y);if(d<cd){cd=d;c=e}}if(c){blitz(b.x,b.y-8,c.x,c.y-8);hurtMob(c,13,0,0)}}})}
// Wer auf den Elektrozaun schlägt, bekommt selbst eine gewischt
function zaunSchlag(e,i){const f=Math.max(0,stockw().indexOf(Z));if(!(e.hp>0)||!an(f,i,1.5))return;blitz((i%Z.w)*T+8,(i/Z.w|0)*T+4,e.x,e.y-8);SND.fx('strom');hurtMob(e,18,(e.x-(i%Z.w)*T-8)*7,(e.y-(i/Z.w|0)*T-8)*7);if(!e.m.big)e.cd=Math.max(e.cd||0,1.1)}
function stromGebaut(d,i){netzBau();if(d.id==='akku')return;if(!NMAP.has(S.fz*1e5+i))UI.toast('Noch kein Strom: Bau einen Stromkasten, höchstens '+NETZW+' Felder entfernt')}
function stromHTML(i){const b=NETZ.find(n=>n.z===Z&&n.i===i);if(!b)return UI.head('Stromkasten')+'<p>Wird angeschlossen …</p>';const q=Math.round(b.z.akku[i]||0),z=k=>b.g.filter(n=>k.includes(n.id)).length,r=b.rein-b.raus;
  const zeile=(k,n,t)=>`<div class="rec"><i class="px l" style="background-image:url(${ICU['b_'+k]})"></i><span><b>${O[OID[k]].n}: ${n}</b><small>${t}</small></span></div>`;
  return UI.head('Stromkasten')+`<p>Ladung ${q} %</p><div class="akku"><i style="width:${q}%"></i></div><p class="dim">${q>=VOLL?'Voll geladen.':r>.02?'Lädt gerade.':b.rein?'Der Verbrauch ist gerade höher als der Nachschub.':'Es kommt kein Strom an. Bau ein Windrad oder eine Solarplatte in die Nähe.'}</p><div class="list">${zeile('windrad',z(['windrad']),'Läuft Tag und Nacht, je nach Wind')}${zeile('solar',z(['solar']),'Stark am Tag, nachts aus')}${zeile('lampe',z(['lampe','lampea']),'Braucht sehr wenig')}${zeile('spule',z(['spule']),'Braucht Strom für jeden Blitz')}${zeile('ezaun',z(['ezaun']),'Braucht nur Strom, wenn jemand draufschlägt')}</div>`}
// Kabel und Blitze
function malStrom(X,ox,oy){if(S.in)return;const hell=1-night*.6,vw=REN.vw,vh=REN.vh,H={akku:20,windrad:10,solar:9,lampe:21,lampea:21,spule:16,ezaun:12};
  X.fillStyle=`rgba(${20*hell|0},${19*hell|0},${28*hell|0},.72)`;for(const b of NETZ){if(b.f!==S.fz)continue;const x0=b.x*T+8-ox,y0=b.y*T+15-H.akku-oy;if(x0<-160||y0<-160||x0>vw+160||y0>vh+160)continue;for(const n of b.g){if(n.f!==b.f)continue;const x1=n.x*T+8-ox,y1=n.y*T+15-H[n.id]-oy,l=hyp(x1-x0,y1-y0),m=Math.ceil(l/1.4);for(let k=0;k<=m;k++){const t=k/m;X.fillRect(Math.round(x0+(x1-x0)*t),Math.round(y0+(y1-y0)*t+Math.sin(t*Math.PI)*Math.min(7,l*.08)),1,1)}}}
  for(const b of BLITZ){const n=7;let px=b.x-ox,py=b.y-oy;for(let k=1;k<=n;k++){const t=k/n,j=k<n?1:0,x=b.x+(b.X-b.x)*t-ox+(hash(k,Math.floor(REN.t*30),b.s)-.5)*13*j,y=b.y+(b.Y-b.y)*t-oy+(hash(k+9,Math.floor(REN.t*30),b.s)-.5)*13*j,m=Math.ceil(hyp(x-px,y-py))||1;for(let q=0;q<=m;q++){const X1=Math.round(px+(x-px)*q/m),Y1=Math.round(py+(y-py)*q/m);X.fillStyle='rgba(88,200,255,.55)';X.fillRect(X1-1,Y1-1,3,3);X.fillStyle='#effcff';X.fillRect(X1,Y1,1,1)}px=x;py=y}}}

// ---------- Bilder ----------
let WRAD=[];
function stromBilder(){
  WRAD=[0,1,2,3].map(f=>{const c=cv(34,54);R(c,15,20,4,30,'#7f8893');R(c,15,20,1,30,'#b9c2ca');R(c,18,20,1,30,'#4b525b');R(c,11,47,12,4,'#4b525b');R(c,11,47,12,1,'#7f8893');for(let y=26;y<46;y+=6)R(c,15,y,4,1,'#5d6570');
    for(let k=0;k<3;k++){const a=(k/3+f/12)*TAU-.4,s=a+.22;for(let r=3;r<15;r++){const w=r<6?2:3,x=16.5+Math.cos(a)*r,y=17+Math.sin(a)*r;R(c,Math.round(x-w/2),Math.round(y-w/2),w,w,r>11?'#c8452f':'#ddd3ba');R(c,Math.round(16.5+Math.cos(s)*r-.5),Math.round(17+Math.sin(s)*r-.5),1,1,r>11?'#7c2a1e':'#a39a82')}}
    R(c,14,14,6,6,'#5d6570');R(c,15,15,3,3,'#a8b1bb');return withShadow(outline(c),8,2)});SP.windrad=[WRAD[0]];
  SP.solar=[(()=>{const c=cv(26,24);R(c,12,14,3,7,'#4b525b');R(c,8,20,11,2,'#4b525b');for(let y=0;y<11;y++)for(let x=0;x<21;x++){const g=x%7===6||y%5===4;R(c,2+x+(y>5?0:1),3+y,1,1,g?'#8fa3b4':(x+y*2)%9<2?'#5f93d6':'#24427c')}R(c,2,14,22,1,'#b9c2ca');return withShadow(outline(c),10,2)})()];
  SP.akku=[(()=>{const c=cv(22,30);R(c,10,1,2,8,'#6b4424');R(c,6,2,10,1,'#6b4424');R(c,6,1,1,2,'#d5d8d4');R(c,15,1,1,2,'#d5d8d4');R(c,3,8,16,18,'#5d6570');R(c,3,8,16,2,'#a8b1bb');R(c,3,8,2,18,'#7f8893');R(c,17,8,2,18,'#383e47');R(c,6,12,10,6,'#1b1a1f');for(let k=0;k<4;k++)R(c,7+k*2,13,1,4,k<3?'#8ff0a0':'#e8c45a');R(c,6,20,10,4,'#e8c45a');for(let k=0;k<5;k++)R(c,6+k*2,20+k%2*2,1,2,'#22252b');return withShadow(outline(c),9,2)})()];
  const la=v=>{const c=cv(16,32);R(c,7,8,2,20,'#6d7279');R(c,7,8,1,20,'#a8b1bb');R(c,4,27,8,2,'#4b525b');R(c,3,2,10,7,'#383e47');R(c,3,2,10,1,'#7f8893');R(c,4,4,8,4,v?'#fff6d0':'#8d99a5');if(v){R(c,5,5,6,2,'#ffffff');R(c,4,9,8,1,'#ffe39a')}return withShadow(outline(c),5,2)};SP.lampe=[la(0)];SP.lampea=[la(1)];
  SP.spule=[(()=>{const c=cv(24,36);R(c,4,28,16,5,'#4b525b');R(c,4,28,16,1,'#8b9198');R(c,8,12,8,16,'#7c3f1e');for(let y=12;y<28;y+=2){R(c,8,y,8,1,'#e09a55');R(c,8,y,2,1,'#ffc98a');R(c,14,y,2,1,'#9a5527')}blobs(c,[[12,8,8,4]],['#4b525b','#7f8893','#b9c2ca','#eaf2f6'],9,.15);R(c,11,2,2,3,'#58c8ff');R(c,11,1,2,1,'#dff6ff');return withShadow(outline(c),10,2)})()];
  SP.ezaun=[(()=>{const c=cv(18,24);for(const x of[1,14]){R(c,x,4,3,17,'#5d6570');R(c,x,4,1,17,'#a8b1bb');R(c,x,2,3,2,'#58c8ff');R(c,x,2,1,1,'#dff6ff')}for(const y of[7,12,17]){R(c,4,y,10,1,'#c0c7cd');for(const x of[6,11]){R(c,x,y-1,1,3,'#7f8893')}}R(c,7,9,4,4,'#e8c45a');R(c,9,9,1,2,'#22252b');R(c,8,11,1,2,'#22252b');return withShadow(outline(c),8,2)})()]}
function stromSymbole(mk){mk('teile',c=>{R(c,2,3,12,10,'#2f7a4a');R(c,2,3,12,1,'#5fb37a');R(c,5,6,5,4,'#1b1a1f');R(c,6,7,1,1,'#7f8893');for(const x of[5,7,9]){R(c,x,5,1,1,'#e0c25a');R(c,x,10,1,1,'#e0c25a')}R(c,11,5,2,2,'#c8452f');R(c,11,9,2,3,'#58c8ff');line(c,1,6,3,6,'#e0c25a',1);line(c,1,10,3,10,'#e0c25a',1)})}
