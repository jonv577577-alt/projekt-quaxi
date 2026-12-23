// Restlicht: Bedrohungsstufen am Funkmast (S.gf), Anführer der Infizierten und Veredeln von Ausrüstung (S.ver)
// S.gf={s eingestellt, m höchste offene Stufe, p:[Fortschritt], z:[letzte Zählerstände], w Endstand gesehen} · S.ver={Gegenstand:0..5}
'use strict';
const GMAX=10,VMAX=5,VKOST=[[1,6,0],[2,10,0],[3,14,3],[5,20,6],[8,30,10]],VFA=['','#cfd3c6','#7fc4e8','#7fc4e8','#d79bf0','#ffb545'];
const GAUF=[['Besiege den Koloss','kol',1,'Er kommt nur beim Blutmond',''],['Besiege den Wärter','boss',1,'Tief im Bunker','bunker'],['Besiege die Brutmutter','brut',1,'Sie lebt tief in der Mine','stollen'],['Raube eine Festung aus','fest',1,'Achte auf die Karte',''],['Zerstöre einen Spähpanzer','panz',1,'Er fährt am Militärlager','camp'],['Wehre einen Überfall ab','raz',1,'Plünderer kommen zu deiner Basis',''],['Überstehe einen Blutmond','moon',1,'Er kommt jede fünfte Nacht',''],['Erledige 2 Aufträge','job',2,'Beim Händler','post'],['Plündere einen Abwurf','air',1,'Er landet nach dem Signal','']];
const gefS=()=>S&&S.gf?S.gf.s:0,gefBereit=()=>!!(S.mast&&S.st.kol);
const gefHP=()=>1+.14*gefS(),gefDM=()=>1+.07*gefS();
// Drei Aufgaben je Stufe: eine Jagd und zwei wechselnde
const gefAuf=(n=S.gf?S.gf.m:1)=>{const a=(S.seed+n*4)%GAUF.length,b=(a+3+n%3)%GAUF.length;return[['Besiege '+(40+n*10)+' Gegner','kill',40+n*10,'Nachts sind es am meisten',''],GAUF[a],GAUF[b]]};
function gefWahl(n){const g=S.gf=S.gf||{s:0,m:1,p:[0,0,0],z:null};if(n<0||n>g.m||n>GMAX)return;g.s=n;g.z=null;SND.fx(n?'horn':'ui');UI.toast(n?'Bedrohung '+n+' ist aktiv':'Ruhige Welt eingestellt');for(const e of E)if(!e.m.big&&!e.m.prey&&!e.src&&!e.fst&&!e.raz&&hyp(e.x-P.x,e.y-P.y)>200)e.gone=1;UI.dirty=1;quest();SAVE.now(S)}
let gfT=0;
function gefTakt(dt){
  for(const e of E)if(e.el&&e.hp>0){if(Math.random()<dt*7)FX.push({x:e.x+Math.random()*12-6,y:e.y-4-Math.random()*14,vx:0,vy:-16,c:Math.random()<.5?'#ffb545':'#ff5a3a',l:.7,z:3});if((e.ell=(e.ell||0)-dt)<=0){e.ell=.1;LTS.push({x:e.x,y:e.y-6,r:46,l:.14,c:'#ff7a3a'})}}
  const h=P.held&&P.sw>0?verS(P.held):0;if(h>2&&Math.random()<dt*50){const a=P.ang||0;FX.push({x:P.x+Math.cos(a)*(10+Math.random()*9),y:P.y-7+Math.sin(a)*(10+Math.random()*9),vx:Math.random()*20-10,vy:-18,c:VFA[h],l:.4,z:5})}
  if((gfT-=dt)>0)return;gfT=.7;const g=S.gf;
  if(!g){if(gefBereit()&&!S.gfH){S.gfH=1;UI.big('Der Funkmast rauscht','Dort stellst du ein, wie gefährlich die Insel ist');SND.fx('quest');quest()}return}
  if(g.s!==g.m||g.m>GMAX){g.z=null;return}
  const l=gefAuf(),z=l.map(a=>ZA(a[1]));if(g.z)l.forEach((a,k)=>{const d=z[k]-g.z[k];if(d>0&&g.p[k]<a[2]){g.p[k]=Math.min(a[2],g.p[k]+d);UI.dirty=1;if(g.p[k]>=a[2]){UI.done(a[0]);SND.fx('quest')}}});g.z=z;
  if(l.every((a,k)=>g.p[k]>=a[2]))gefFertig()}
function gefFertig(){const g=S.gf,n=g.m,q=3+n;g.m++;g.p=[0,0,0];g.z=null;S.pkt=(S.pkt||0)+1;for(const[i,k]of[['leg',q],['gold',4+n]]){const r=k-addOnly(i,k);if(r>0)drop(i,r,P.x,P.y+8)}xp(60+n*20);SND.fx('quest');const f=FARB.find(f=>f[3]===n);
  UI.big('Bedrohung '+n+' bezwungen',q+' Speziallegierung, '+(4+n)+' Gold, 1 Fähigkeitspunkt'+(f?', Jacke „'+f[0]+'“':''));UI.big(n>=GMAX?'Legende der Insel':'Bedrohung '+(n+1)+' ist frei',n>=GMAX?'Schlimmer wird es nicht mehr':'Stell sie am Funkmast ein');quest();SAVE.now(S)}
// Ziel oben links, wenn alle Kapitel geschafft sind
function gefZiel(){if(!gefBereit())return null;const g=S.gf;if(!g||(g.s<g.m&&g.m<=GMAX))return['Stell am Funkmast Bedrohung '+(g?g.m:1)+' ein',()=>[0,1],'Stärkere Gegner, bessere Beute. Du kannst jederzeit zurück','mast'];if(g.m>GMAX)return null;const k=gefAuf().findIndex((a,k)=>g.p[k]<a[2]);if(k<0)return null;const a=gefAuf()[k];return[a[0],()=>[g.p[k],a[2]],'Bedrohung '+g.m+'. '+a[3],a[4]||undefined]}
function gefHTML(){const g=S.gf||{s:0,m:1,p:[0,0,0]};let h=UI.head('Funkmast');
  if(!gefBereit())return h+'<p>Das Signal steht. Besiege den Koloss, dann kannst du hier einstellen, wie gefährlich die Insel sein soll.</p>';
  h+=`<p class="dim">Dein Signal lockt an, was sich sonst versteckt. Je höher die Bedrohung, desto stärker die Gegner und desto mehr Speziallegierung lassen Anführer und Endgegner fallen.</p>`;
  if(g.m<=GMAX)h+=`<div class="kapi"><p>${g.s===g.m?'Aufgaben für':'Stell sie ein, dann zählt es:'} Bedrohung ${g.m}</p>${gefAuf(g.m).map((a,k)=>`<p>${g.p[k]>=a[2]?'✓ ':''}${a[0]}${a[2]>1?' '+g.p[k]+'/'+a[2]:''}</p>`).join('')}<div class="cost"><span>${pic('leg','s')}${3+g.m}</span><span>${pic('gold','s')}${4+g.m}</span><span>1 Fähigkeitspunkt</span></div></div>`;
  return h+'<div class="list">'+Array.from({length:Math.min(GMAX,g.m)+1},(_,n)=>n).reverse().map(n=>`<button class="rec erf${n===g.s?' an':''}" data-a="gef:${n}"><i class="fb" style="background:${n?`hsl(${40-n*4} 75% ${56-n*3}%)`:'#5f8f56'};border-color:#1b1a1f"></i><span><b>${n?'Bedrohung '+n:'Ruhige Welt'}</b><small>${n?`Gegner: ${n*14} % mehr Leben, ${n*7} % mehr Schaden. Beute: ${n*30} % mehr Legierung`:'So, wie du die Insel kennst'}${n===g.s?'. Gerade aktiv':n<g.m&&n?'. Geschafft':''}</small></span></button>`).join('')+'</div>'}
// Anführer: selten, größer im Leben, glühen und lassen immer Legierung fallen
function gefSpawn(e,src){const s=gefS();if(!s||e.m.prey)return;e.dmg=Math.round(e.dmg*gefDM());if(!src&&!e.m.big&&!e.m.sea&&e.k!=='spzr'&&e.k!=='brutm'&&Math.random()<.03+.009*s){e.el=1;e.hp=e.max=Math.round(e.max*2.3);e.dmg=Math.round(e.dmg*1.25)}}
const LEGD={boss:2,koloss:3,brutm:2,spzr:2,fuerst:4,chef:1,yeti:1};
function gefTot(e){let n=(LEGD[e.k]||0)*(1+.3*gefS());n=Math.floor(n)+(Math.random()<n%1?1:0)+(e.el?1:0);if(n)drop('leg',n,e.x+6,e.y+4);if(e.el){xp(25);S.st.elite=(S.st.elite||0)+1;SND.fx('quest')}}
function malAnf(X,e,y,ox){const x=Math.round(e.x-ox);X.fillStyle='#1b1a1f';X.fillRect(x-5,y-12,11,7);X.fillStyle='#ffb545';X.fillRect(x-4,y-8,9,2);for(const k of[-4,0,4])X.fillRect(x+k,y-11,1,3);X.fillStyle='#ff5a3a';X.fillRect(x,y-8,1,1)}
// ---------- Veredeln: gilt für den Gegenstand selbst und geht beim Sterben nicht verloren ----------
const verS=id=>(S&&S.ver||{})[id]||0,verGeht=id=>{const d=I[id];return!!d&&(['wep','gun','tool'].includes(d.k)&&d.dmg>0||(d.k==='arm'||d.k==='kl')&&d.df>0)};
const ARMV={};function verArm(id){const n=verS(id);if(!n||!(I[id].df>0))return I[id];return ARMV[id+n]=ARMV[id+n]||Object.assign({},I[id],{df:1-(1-I[id].df)*(1-.045*n)})}
const verKost=n=>{const[a,b,c]=VKOST[n],o={leg:a,metall:b};if(c)o.titan=c;return o};
function verHTML(e){if(!verGeht(e.i))return'';const n=verS(e.i);if(!n&&!cnt('leg')&&!(S.fund||{}).leg)return'';const arm=I[e.i].df>0&&!I[e.i].dmg,w=k=>arm?`Lässt ${(k*4.5).toFixed(1).replace('.',',').replace(',0','')} % weniger Schaden durch`:`Schaden +${k*10} %`+(k>2?', '+(k===5?12:6)+' % schneller':'');
  if(n>=VMAX)return`<p style="color:${VFA[5]}">Meisterstück +5: ${w(5)}</p>`;const k=verKost(n);
  return`<div class="kapi"><p>${n?`Veredelt +${n}: ${w(n)}`:'Noch nicht veredelt'}</p><p class="dim">Nächste Stufe: ${w(n+1)}</p><div class="cost">${UI.cost(k)}</div>${station(3)?`<div class="row"><button class="${can(k)?'go':''}" data-a="ver:${e.i}">Veredeln auf +${n+1}</button></div>`:'<p class="dim">Geht an der Werkbank Stufe 2.</p>'}</div>`}
function verTun(id){const n=verS(id);if(!verGeht(id)||n>=VMAX)return;if(!station(3))return UI.toast('Dafür brauchst du die Werkbank Stufe 2');const k=verKost(n);if(!can(k))return UI.toast('Dir fehlt '+Object.keys(k).filter(i=>cnt(i)<k[i]).map(i=>I[i].n).join(' und '));pay(k);(S.ver=S.ver||{})[id]=n+1;S.st.ver=(S.st.ver||0)+1;SND.fx('metal');SND.fx('quest');flash=.2;burst(P.x,P.y-10,['#ffb545','#fff0b0',VFA[n+1]],26,90);UI.toast(I[id].n+' +'+(n+1));UI.dirty=1;SAVE.now(S)}
function gefSymbol(mk){mk('leg',c=>{for(const[x,y,a,b,d]of[[1,8,'#6f7fa8','#a9b8e0','#46527a'],[7,8,'#7a6fb0','#b9aef0','#4d4580'],[4,3,'#8f8fd0','#d6d6ff','#5a5a98']]){R(c,x,y+1,8,4,a);R(c,x+1,y,6,1,b);R(c,x,y+1,8,1,b);R(c,x,y+4,8,1,d);R(c,x+2,y+2,2,1,'#ffffff')}})}
