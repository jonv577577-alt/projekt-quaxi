// Restlicht: Lebendige Welt. Spiegelungen, Vögel, Schmetterlinge, springende Fische, Blitzeinschläge
// und Überraschungen: Meteorit, Polarlicht, wandernde Horde, weißer Hirsch.
// S.we={m:{i,t,g} Meteorit, mN letzte Nacht, hD letzter Hordentag, wD letzter Hirschtag, pN Polarlicht angesagt, ho:{n,t} Horde}
'use strict';
const WE=()=>S.we=S.we||{};
const nordl=()=>!!S&&!S.in&&night>.05&&nightNo()>=2&&!blood()&&hash(nightNo(),(S.seed&1023)+5)<.24&&rainNow()<.3;
let VOG=[],vogT=2,FSP=[],fspT=3,BRAND=[],METE=null,weT=0,nlA=0;
function weltReset(){VOG=[];FSP=[];BRAND=[];METE=null;nlA=0}
let weG=null;
function weltTakt(dt){
  if(weG!==S.gid){weG=S.gid;weltReset()}
  const draus=!S.in&&!S.wo&&!sail();
  // Brennende Bäume nach einem Blitz
  for(let k=BRAND.length-1;k>=0;k--){const b=BRAND[k],o=Z===S.over&&O[Z.o[b.i]];b.t-=dt;const x=b.i%S.over.w*T+8,y=(b.i/S.over.w|0)*T+8;if(Z!==S.over)continue;if(!o||o.id!==b.id){BRAND.splice(k,1);continue}
    for(let q=0;q<2;q++)if(Math.random()<dt*26)FX.push({x:x+Math.random()*18-9,y:y-8-Math.random()*26,vx:Math.random()*10-5,vy:-30,c:['#ffe08a','#ff9a2e','#e2562a','#3a3438'][Math.random()*4|0],l:.8,z:2+(Math.random()*2|0),sm:Math.random()<.2?1:0});
    if((b.l=(b.l||0)-dt)<=0){b.l=.1;LTS.push({x,y:y-14,r:78+Math.random()*12,l:.14,c:'#ff9a42'})}
    if(b.t<=0){BRAND.splice(k,1);fell(b.i,o,x-4);delete Z.hp[b.i];Z.gone.push([b.i,o.id,+(S.t+(o.re||2)*NWK).toFixed(2)]);setObj(b.i,0);SND.fx('fall');drop('kohle',2+Math.floor(Math.random()*3),x,y);drop('holz',5,x+7,y+4)}}
  if(METE&&draus){const m=METE;m.t+=dt;if(m.t<1.5){LTS.push({x:P.x,y:P.y,r:230,l:.05,c:'#9fd8ff'})}else{METE=null;meteorEin(m)}}
  if((weT-=dt)>0)return;weT=.6;if(!draus)return;const w=WE(),d=dayNo(),n=nightNo(),f=frac();
  // Meteorit: alle vier Nächte
  if(0&&!w.m&&!METE&&n>=3&&n%4===3&&f>.8&&f<.93&&w.mN!==n&&!blood()&&!UI.p){w.mN=n;const i=meteorPlatz();if(i>=0){METE={i,t:0,s:Math.random()<.5?1:-1};SND.fx('plane');SND.fx('thunder')}}
  if(w.m){const x=w.m.i%S.over.w*T+8,y=(w.m.i/S.over.w|0)*T+8,q=hyp(x-P.x,y-P.y);
    if(Z.o[w.m.i]!==OID.meteor){Z.gone=Z.gone.filter(g=>g[0]!==w.m.i);w.m=null;S.st.meteor=(S.st.meteor||0)+1;xp(40);quest()}
    else if(q<210&&!w.m.g){w.m.g=1;if(isNight())for(let k=0;k<2;k++){const a=k*1.7+1,X=x+Math.cos(a)*34,Y=y+Math.sin(a)*28;if(!boxHit(X,Y,6)&&!nass(idx(tx(X),tx(Y))))spawn(k%3===2?'renner':'schlurf',X,Y).nz=1}}
    else if(S.t>w.m.t+2&&q>330){setObj(w.m.i,0);w.m=null}
    else if(q<260)for(let k=0;k<3;k++)FX.push({x:x+Math.random()*16-8,y:y-6,vx:Math.random()*8-4,vy:-20,c:['#9fd8ff','#e2fbff','#55525a'][k],l:1.2,z:2,sm:k===2?1:0})}
  // Polarlicht
  if(nordl()&&f>.8&&w.pN!==n){w.pN=n;UI.big('Polarlicht','Heute Nacht sind viel weniger Infizierte unterwegs')}
  // Wandernde Horde am Tag
  if(0&&d>=4&&d%6===4&&f>.36&&f<.6&&w.hD!==d&&!UI.p&&!S.raz&&!E.some(e=>!e.m.prey)){w.hD=d;horde(d)}
  if(w.ho&&!E.some(e=>e.hz))w.ho=null;
  // Weißer Hirsch
  if(d>=5&&d%4===1&&f>.4&&f<.68&&w.wD!==d&&!UI.p){for(let t=0;t<40;t++){const a=Math.random()*TAU,x=P.x+Math.cos(a)*200,y=P.y+Math.sin(a)*190;if(!inZ(tx(x),tx(y))||boxHit(x,y,6)||![G.GRASS,G.FOREST].includes(Z.g[idx(tx(x),tx(y))]))continue;w.wD=d;spawn('whirsch',x,y);UI.big('Ein weißer Hirsch','Er ist scheu und sehr selten. Auf der Karte weiß markiert');break}}}
function meteorPlatz(){for(let t=0;t<400;t++){const a=Math.random()*TAU,r=24+Math.random()*20,x=Math.round(tx(P.x)+Math.cos(a)*r),y=Math.round(tx(P.y)+Math.sin(a)*r);if(!inZ(x,y)||abseits(x,y,62)||Z.poi.some(p=>hyp(p.x-x,p.y-y)<p.r+3)||S.fst&&hyp(S.fst.x-x,S.fst.y-4-y)<13)continue;let ok=1;
    for(let b=-3;b<4&&ok;b++)for(let c=-3;c<4;c++){const i=idx(x+c,y+b),o=O[Z.o[i]];if(![G.GRASS,G.DIRT,G.FOREST].includes(Z.g[i])||S.fl&&S.fl[i]!=null||o&&(o.st||o.box||o.use||o.wall||o.big&&Math.abs(b)<2&&Math.abs(c)<2)){ok=0;break}}if(ok&&!Z.o[idx(x,y)])return idx(x,y)}return-1}
function meteorEin(m){const x=m.i%S.over.w*T+8,y=(m.i/S.over.w|0)*T+8;setObj(m.i,'meteor');WE().m={i:m.i,t:+S.t.toFixed(2)};SND.fx('thunder');SND.fx('slam');shake=Math.max(shake,13);flash=0;REN.bolt=.3;for(let k=0;k<30;k++)part(x,y,['#9fd8ff','#6b665c','#e2fbff'][k%3],90,1);UI.big('Meteoriteneinschlag','Darin steckt seltenes Metall. Auf der Karte blau markiert');SAVE.now(S)}
function horde(d){for(let v=0;v<10;v++)if(hordeAb(d))return;WE().hD=0;weT=20}
function hordeAb(d){const a=Math.random()*TAU,s=Math.random()<.5?1:-1,hx=Math.cos(a),hy=Math.sin(a),cx=P.x-hx*250-hy*s*140,cy=P.y-hy*250+hx*s*140;let n=0;const soll=7+Math.min(4,d>>2);for(let t=0;t<120&&n<soll;t++){const u=Math.random()*90-60,v=Math.random()*60-30,x=cx+hx*u-hy*v,y=cy+hy*u+hx*v;if(!inZ(tx(x),tx(y))||boxHit(x,y,6)||nass(idx(tx(x),tx(y))))continue;const e=spawn(n%6===5?'renner':n===4&&d>6?'schild':'schlurf',x,y);e.hz=[hx,hy];n++}
  if(n<7){E=E.filter(e=>!e.hz);return false}WE().ho={n,t:n};UI.big('Eine Horde zieht vorbei','Bleib ruhig und halte Abstand. Schüsse locken alle an');SND.fx('growl');return true}
function weltTot(e){if(e.k==='whirsch'){S.st.whirsch=(S.st.whirsch||0)+1;SND.fx('quest');UI.big('Weißer Hirsch erlegt','Aus seinem Fell wird ein besonderer Mantel')}
  const h=e.hz&&S.we&&S.we.ho;if(h&&--h.n<=Math.floor(h.t*.15)){S.we.ho=null;for(const o of E)delete o.hz;S.st.horde=(S.st.horde||0)+1;xp(50);SND.fx('quest');UI.big('Horde ausgelöscht','Sie hatten einiges dabei');for(const[i,q]of[['leg',1],['medkit',1],['kugel',16],['schrott',14],['stoff',6]])drop(i,q,e.x+Math.random()*24-12,e.y+Math.random()*16-8)}}
// Blitz bei starkem Regen: trifft einen Baum in Sichtweite, nie neben Gebautem
function blitzBaum(){if(S.in||S.fz||Z!==S.over||BRAND.length>1)return;for(let t=0;t<50;t++){const x=tx(P.x+(Math.random()-.5)*REN.vw*.9),y=tx(P.y+(Math.random()-.5)*REN.vh*.8);if(!inZ(x,y)||hyp(x*T-P.x,y*T-P.y)<56)continue;const i=idx(x,y),o=O[Z.o[i]];if(!o||!['oak','pine'].includes(o.id))continue;let ok=1;for(let b=-4;b<5&&ok;b++)for(let a=-4;a<5;a++){const q=objAt(x+a,y+b);if(q&&q.st){ok=0;break}}if(!ok)continue;BRAND.push({i,id:o.id,t:7});BRAND.z={x:x*T+8,y:y*T,t:.22};shake=Math.max(shake,6);return}}
// ---------- Zeichnen ----------
// Spiegelbilder von Bäumen und Figur im Wasser
const spWas=(i)=>Z.g[i]===G.WATER;
function spiegel(X,ox,oy,x0,x1,y0,y1){if(REN.spar>1)return;let n=0;const l=[];
  for(let y=Math.max(1,y0-1);y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*Z.w+x;if(spWas(i))continue;const o=O[Z.o[i]];if(!o||!(o.so||o.big)||o.flat||!(spWas(i+Z.w)||spWas(i+2*Z.w)&&!O[Z.o[i+Z.w]]))continue;const v=SP[o.id];if(!v||!v.length||l.length>26)continue;const s=v[v.length>1?Math.floor(hash(x,y,5)*v.length):0];if(!s||!s.width)continue;l.push([s,x*16+8-(s.width>>1)-ox,y*16+15-oy])}
  const fig=!dead&&!S.fz&&[1,2,3].some(k=>{const Y=tx(P.y)+k-1;return inZ(tx(P.x),Y)&&spWas(idx(tx(P.x),Y))});if(!l.length&&!fig)return;
  X.save();X.beginPath();for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(spWas(y*Z.w+x)){let e=x;while(e<x1&&spWas(y*Z.w+e+1))e++;X.rect(x*16-ox,y*16-oy+(spWas((y-1)*Z.w+x)?0:3),(e-x+1)*16,16);x=e;n++}
  if(n){X.clip();const wob=Math.sin(REN.t*1.7);for(const[s,x,y]of l){X.globalAlpha=.26;X.save();X.translate(x+(wob>.5?1:wob<-.5?-1:0),y);X.scale(1,-.82);X.drawImage(s,0,-s.height);X.restore()}
    if(fig){const c=CH[figur()],s=c&&c[P.dir]&&c[P.dir][P.mov?bild(c,P.an):0];if(s){X.globalAlpha=.36;X.save();X.translate(Math.round(P.x-ox)-14+(wob>.3?1:0),Math.round(P.y-oy)+2);X.scale(1,-.85);X.drawImage(s,0,-34);X.restore()}}}
  X.restore();X.globalAlpha=1}
function weltLuft(X,ox,oy,dt){if(Z.lvl)return;const vw=REN.vw,vh=REN.vh,t=REN.t,tag=night<.35&&REN.rn<.35;
  // Vögel: picken am Boden und fliegen auf, wenn jemand kommt. Auch vor Infizierten.
  if((vogT-=dt)<=0){vogT=4+Math.random()*5;if(tag&&!S.wo&&VOG.length<9&&!S.fz){const a=Math.random()*TAU,x=P.x+Math.cos(a)*(110+Math.random()*50),y=P.y+Math.sin(a)*(110+Math.random()*50),i=inZ(tx(x),tx(y))?idx(tx(x),tx(y)):-1;if(i>=0&&!Z.o[i]&&[G.GRASS,G.DIRT,G.FOREST,G.SAND].includes(Z.g[i])){const n=3+Math.random()*4|0,c=Math.random()*3|0;for(let k=0;k<n;k++)VOG.push({x:x+Math.random()*30-15,y:y+Math.random()*20-10,h:0,c,p:Math.random()*9,f:0,s:Math.random()<.5?1:-1})}}}
  for(let k=VOG.length-1;k>=0;k--){const v=VOG[k];if(!v.f){let q=hyp(v.x-P.x,v.y-P.y)<(P.mov?46:26)?P:null;if(!q&&(v.p*7+t*4|0)%3===0)q=E.find(e=>!e.m.prey&&hyp(e.x-v.x,e.y-v.y)<50);if(q||!tag){for(const o of VOG)if(!o.f&&hyp(o.x-v.x,o.y-v.y)<44){const a=Math.atan2(v.y-(q||P).y,v.x-(q||P).x)+Math.random()*.9-.45;o.f=1;o.vx=Math.cos(a)*(70+Math.random()*30);o.vy=Math.sin(a)*(50+Math.random()*24);o.s=o.vx>0?1:-1}if(v.x>ox&&v.x<ox+vw&&v.y>oy&&v.y<oy+vh)SND.fx('flatter')}}
    else{v.x+=v.vx*dt;v.y+=v.vy*dt;v.h+=dt*42}if(v.h>150||hyp(v.x-P.x,v.y-P.y)>330){VOG.splice(k,1);continue}
    const x=Math.round(v.x-ox),y=Math.round(v.y-oy-v.h),[a,b]=[['#3a3d48','#5f6474'],['#7a5232','#b98a5c'],['#e4e8ea','#a9b1b8']][v.c];if(v.f){X.fillStyle='rgba(10,12,20,.22)';X.fillRect(x-2,Math.round(v.y-oy),4,1);X.fillStyle=a;X.fillRect(x-1,y,3,2);X.fillRect(x+v.s*2,y-1,1,2);X.fillStyle=b;const w=Math.sin(t*26+v.p)>0;if(w){X.fillRect(x-3,y-3,2,3);X.fillRect(x+2,y-3,2,3)}else{X.fillRect(x-4,y+1,3,1);X.fillRect(x+2,y+1,3,1)}}
    else{const pk=Math.sin(t*5+v.p)>.55,hp=Math.sin(t*1.3+v.p*3)>.96?1:0;X.fillStyle='rgba(10,12,20,.25)';X.fillRect(x-2,y+1,5,1);X.fillStyle=a;X.fillRect(x-2,y-2-hp,4,2);X.fillRect(x-v.s*3,y-2-hp,1,1);X.fillStyle=b;X.fillRect(x-1,y-1-hp,3,1);X.fillStyle=a;X.fillRect(x+v.s*2,y-(pk?1:3)-hp,2,2);X.fillStyle='#ffb545';X.fillRect(x+v.s*(v.s>0?4:3),y-(pk?0:2)-hp,1,1)}}
  // Schmetterlinge über Gras
  if(tag&&!S.wo)for(let k=0;k<6;k++){const z=t*.09+hash(k,31),q=z%1,m=Math.floor(z),x=((hash(k+m*7,32)*999+Math.sin(t*.9+k*2)*26+q*40-ox)%vw+vw)%vw,y=((hash(k+m*5,33)*999+Math.cos(t*1.3+k)*14-ox*0-oy)%vh+vh)%vh,wx=x+ox>>4,wy=y+oy>>4;if(q<.06||q>.94||!inZ(wx,wy)||Z.g[idx(wx,wy)]!==G.GRASS)continue;X.fillStyle=['#f5d76a','#e98ac0','#8fc8f0'][k%3];const w=Math.sin(t*17+k)>0?2:1;X.fillRect((x|0)-w,y|0,w,2);X.fillRect((x|0)+1,y|0,w,2);X.fillStyle='#2b2024';X.fillRect(x|0,y|0,1,2)}
  // Springende Fische
  if((fspT-=dt)<=0){fspT=2.5+Math.random()*4;for(let k=0;k<12;k++){const x=ox+Math.random()*vw,y=oy+Math.random()*vh,a=tx(x),b=tx(y);if(inZ(a-1,b-1)&&inZ(a+1,b+1)&&[0,1,-1,Z.w,-Z.w].every(q=>spWas(idx(a,b)+q))){FSP.push({x,y,t:0,s:Math.random()<.5?1:-1});if(hyp(x-P.x,y-P.y)<110)SND.fx('platsch');break}}}
  for(let k=FSP.length-1;k>=0;k--){const f=FSP[k];f.t+=dt;if(f.t>1.5){FSP.splice(k,1);continue}const q=f.t/.6,x=f.x-ox,y=f.y-oy;if(q<1){const X0=x+f.s*(q*18-9)|0,Y0=y-Math.sin(q*Math.PI)*13|0;X.fillStyle='#8fb0c4';X.fillRect(X0-2,Y0,5,2);X.fillStyle='#e2eef2';X.fillRect(X0-1,Y0+1,3,1);X.fillStyle='#5f8096';X.fillRect(X0-f.s*3,Y0+(q<.5?1:-1),1,2)}
    for(const[r0,X0]of[[0,x-f.s*9],[.6,x+f.s*9]]){const z=f.t-r0;if(z<0||z>.8)continue;X.strokeStyle=`rgba(214,236,244,${.7*(1-z/.8)})`;X.lineWidth=1;X.beginPath();X.ellipse(X0|0,y+2|0,2+z*12,1+z*6,0,0,TAU);X.stroke()}}}
// Himmelslichter: Polarlicht, Meteor, Blitzstrahl. Kommen nach der Lichtstimmung.
function weltHimmel(X,ox,oy,dt){const vw=REN.vw,vh=REN.vh,t=REN.t;const b=BRAND.z;if(b&&b.t>0){b.t-=dt;let x=b.x-ox,y=b.y-oy-20;X.fillStyle='#f4faff';for(let k=0;y>0&&k<60;k++){const s=hash(k,Math.floor(b.t*22))*16-8;const n=Math.abs(s)|0;X.fillRect(Math.min(x,x+s)|0,y|0,n+2,2);x+=s;X.fillRect(x|0,y-8|0,k%3?2:3,9);y-=8}}
  if(Z.lvl)return;const z=nordl()?clamp((night-.3)*2,0,1):0;nlA+=(z-nlA)*Math.min(1,dt*.5);
  if(nlA>.02){if(!weltHimmel.s)weltHimmel.s=[['#5dffb0','#2a8fd8'],['#7af0ff','#7a5cff'],['#b6ff8a','#2fc8a0']].map(([a,c])=>{const q=cv(4,96),g=q.x.createLinearGradient(0,0,0,96);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.25,c+'55');g.addColorStop(.72,a);g.addColorStop(.86,a+'99');g.addColorStop(1,'rgba(0,0,0,0)');q.x.fillStyle=g;q.x.fillRect(0,0,4,96);return q});
    X.globalCompositeOperation='lighter';for(let r=0;r<3;r++){const s=weltHimmel.s[r],y0=vh*(.08+r*.27)-(oy*.12)%40;for(let x=0;x<vw;x+=4){const u=(x+ox*.35)*.013+r*2.1,y=y0+Math.sin(u*2+t*.22)*26+Math.sin(u*5.3-t*.35)*9,a=.5+.5*Math.sin(u*3.7+t*.6+r)*Math.sin(u*9.1-t*.9);X.globalAlpha=nlA*(.07+.2*a);X.drawImage(s,x,y|0,4,96+a*34|0)}}X.globalAlpha=1;X.globalCompositeOperation='source-over'}
  if(METE){const q=METE.t/1.5,s=METE.s,x=vw/2-s*vw*.75+s*q*vw*1.5,y=-20+q*vh*.75;X.globalCompositeOperation='lighter';for(let k=26;k>=0;k--){X.globalAlpha=(1-k/27)*.9;X.fillStyle=k<4?'#ffffff':k<12?'#9fe4ff':'#ff9a5a';const r=Math.max(1,7-k*.24);X.fillRect(x-s*k*7-r/2|0,y-k*4.2-r/2|0,r|0||1,r|0||1)}X.globalAlpha=.8;X.drawImage(glow('#9fe4ff'),x-60|0,y-60|0,120,120);X.globalAlpha=1;X.globalCompositeOperation='source-over'}}
function weltPfeile(l){if(Z.lvl||S.wo)return;const w=S.we;if(S.nl)l.push({x:S.nl.i%S.over.w*16+8,y:(S.nl.i/S.over.w|0)*16+8,c:'#ffd070',n:'Schmuggler'});if(w&&w.m)l.push({x:w.m.i%S.over.w*16+8,y:(w.m.i/S.over.w|0)*16+8,c:'#8fd0ff',n:'Einschlag'});const h=E.find(e=>e.k==='whirsch'&&e.hp>0);if(h)l.push({x:h.x,y:h.y,c:'#ffffff',n:'Weißer Hirsch'})}
// ---------- Bilder ----------
function weltBilder(){const c=cv(44,34);for(let y=0;y<34;y++)for(let x=0;x<44;x++){const q=Math.hypot((x-22)/21,(y-22)/11.5);if(q<1){const z=q+hash(x>>1,y>>1,3)*.16;R(c,x,y,1,1,z>.93?'#7a6248':z>.8?'#5b4636':z>.6?'#3f3029':'#2a2024')}}
  blobs(c,[[22,18,9,8],[16,20,5,5],[28,20,5,4]],['#1f2430','#2f3748','#465268','#647490','#9fb4d0'],311,.6);for(const[x,y]of[[18,14],[24,12],[21,19],[27,18],[15,19],[23,23]]){R(c,x,y,2,1,'#9fe4ff');R(c,x+(x%3)-1,y+1,2,1,'#5fc0f0');R(c,x,y,1,1,'#ffffff')}SP.meteor=[c]}
function weltFigur(tier,bein){
  tier('whirsch',f=>{const c=cv(36,38),y=f%2;bein(c,f,[9,11,22,24],25,10,'#c9cfd8','#a3abb8');R(c,8,16+y,18,9,'#e8ecf1');R(c,8,16+y,18,2,'#ffffff');R(c,9,23+y,15,2,'#c3cad6');R(c,7,17+y,3,4,'#ffffff');line(c,24,18+y,28,11+y,'#e8ecf1',5);R(c,26,8+y,7,5,'#f4f7fa');R(c,32,10+y,2,3,'#c58a8a');R(c,29,9+y,1,1,'#2a3f6a');R(c,24,8+y,3,2,'#ffffff');for(const[a,b,d,e]of[[28,8,25,1],[26,4,21,2],[29,8,33,1],[31,4,35,3],[25,2,22,-1],[33,2,35,-1]])line(c,a,b+y+1,d,e+y+1,'#ffe9a8');return outline(c)});
  makeSet('p11',Object.assign({},PAL.p0,{coat:'#eef1f5',coat2:'#bcc5d2',coat3:'#ffffff',scarf:'#d9a83f',cap:'#f6f9fc',cap2:'#bcc5d2',cap3:'#ffffff',pack:'#6b5038',pack2:'#4a3424',pack3:'#93714f',plate:0}))}
function weltSymbol(mk){mk('wfell',c=>{blobs(c,[[8,8,6,5]],['#b9c2d0','#dfe5ec','#f6f9fc','#ffffff'],6,1.2);for(const[x,y]of[[2,3],[12,3],[2,12],[12,12]])R(c,x,y,3,2,'#dfe5ec');R(c,7,7,2,2,'#ffe9a8')});
  mk('wmantel',c=>{R(c,4,3,8,11,'#eef1f5');R(c,2,4,3,6,'#bcc5d2');R(c,11,4,3,6,'#bcc5d2');R(c,4,3,8,2,'#ffffff');R(c,7,5,2,9,'#bcc5d2');R(c,6,5,4,1,'#d9a83f');R(c,4,12,8,2,'#ffffff');R(c,2,9,3,2,'#ffffff');R(c,11,9,3,2,'#ffffff');R(c,7,8,2,1,'#d9a83f')})}
