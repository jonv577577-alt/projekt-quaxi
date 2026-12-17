/* Quaxi – Ereignis-Effekte: Fanfare, große Einblendung, Musikwechsel, leuchtender Bildrand und schönere Ereignis-Leiste.
   Hört auf das Fenster-Ereignis "qxev" ({id,on}) aus der Spiel-Logik. */
(function(){
const COL={waage:["#ffd54a","#ff9a3c"],ei:["#fff2d2","#9fe0ff"],xp:["#b088ff","#ff86a8"],relikt:["#7ae8ff","#c88aff"],glitzer:["#ffffff","#ff9ae6"]};
const st=document.createElement("style");st.textContent=`
#evBar{background:linear-gradient(90deg,#4a2a8a,#8a3a9a)!important;border:2.5px solid #ffd54a!important;border-radius:16px!important;padding:5px 14px!important;font:700 14px Fredoka,Nunito,sans-serif!important;box-shadow:0 3px 0 #2a1a0e,0 0 18px rgba(255,213,74,.55)!important;animation:evPulse 1.6s ease-in-out infinite}
@keyframes evPulse{0%,100%{box-shadow:0 3px 0 #2a1a0e,0 0 10px rgba(255,213,74,.35)}50%{box-shadow:0 3px 0 #2a1a0e,0 0 26px rgba(255,213,74,.85)}}
#evGlow{position:fixed;inset:0;pointer-events:none;z-index:2;opacity:0;transition:opacity .8s;animation:evGlow 2.4s ease-in-out infinite}
@keyframes evGlow{0%,100%{filter:brightness(1)}50%{filter:brightness(1.6)}}
#evBan{position:fixed;left:50%;top:32%;z-index:60;pointer-events:none;text-align:center;transform:translate(-50%,-50%) scale(.3);opacity:0;font:700 clamp(26px,7vw,46px)/1.05 Fredoka,Nunito,sans-serif;color:#fff2d2;text-shadow:0 4px 0 #2a1a0e,0 0 24px rgba(255,213,74,.8);white-space:nowrap}
#evBan small{display:block;font-size:.42em;color:#ffd54a;margin-top:6px;letter-spacing:1px}
#evBan.on{animation:evIn 2.6s cubic-bezier(.2,1.4,.4,1) forwards}
@keyframes evIn{0%{opacity:0;transform:translate(-50%,-50%) scale(.3) rotate(-8deg)}14%{opacity:1;transform:translate(-50%,-50%) scale(1.08) rotate(2deg)}24%{transform:translate(-50%,-50%) scale(1) rotate(0)}80%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-90%) scale(.9)}}`;
document.head.appendChild(st);
const glow=document.createElement("div");glow.id="evGlow";document.body.appendChild(glow);
const ban=document.createElement("div");ban.id="evBan";document.body.appendChild(ban);
addEventListener("qxev",e=>{const d=e.detail||{},c=COL[d.id]||COL.waage;
 if(d.on){const info=(window.QXJ&&QXJ.EV&&QXJ.EV[d.id])||null;ban.innerHTML=(info?info[0]+" "+info[1]:"Ereignis!")+"<small>"+(info?info[2]:"")+"</small>";ban.classList.remove("on");void ban.offsetWidth;ban.classList.add("on");try{QXI.deco&&QXI.deco(ban)}catch(_){}
  glow.style.boxShadow=`inset 0 0 60px 10px ${c[0]}88, inset 0 0 140px 30px ${c[1]}44`;glow.style.opacity=1;
  try{if(window.QXA&&QXA.ready){QXA.FX.level();setTimeout(()=>QXA.FX.treasure(),380);QXA.pool&&QXA.pool([1])}}catch(_){}
  try{if(typeof burst==="function"&&typeof frog!=="undefined"){const p=frog.position.clone();p.y+=2;burst(p,parseInt(c[0].slice(1),16),70);setTimeout(()=>burst(p,parseInt(c[1].slice(1),16),50),250)}}catch(_){}}
 else{glow.style.opacity=0;try{window.QXA&&QXA.pool&&QXA.pool(null)}catch(_){}}});
// Falls ein Ereignis beim Laden schon läuft: Rand leuchten lassen
setTimeout(()=>{try{if(window.QXJ&&QXJ.evOn){for(const k in (QXJ.EV||{}))if(QXJ.evOn(k)){const c=COL[k]||COL.waage;glow.style.boxShadow=`inset 0 0 60px 10px ${c[0]}88, inset 0 0 140px 30px ${c[1]}44`;glow.style.opacity=1;window.QXA&&QXA.pool&&QXA.pool([1])}}}catch(_){}},2000);
})();

// ===== Funkel-Feuerwerk für Splitter-Funde und Wiedergeburt =====
(function(){
let cv=null,cx=null,P=[],run=false;
function ensure(){if(cv)return;cv=document.createElement("canvas");cv.id="qxSpark";cv.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9990";document.body.appendChild(cv);cx=cv.getContext("2d")}
function size(){const d=Math.min(2,devicePixelRatio||1);const w=Math.round(innerWidth*d),h=Math.round(innerHeight*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}cx.setTransform(d,0,0,d,0,0)}
function star(x,y,r,a){cx.beginPath();for(let i=0;i<8;i++){const rr=i%2?r*.38:r,an=a+i*Math.PI/4;cx.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr)}cx.closePath();cx.fill()}
function loop(){size();cx.clearRect(0,0,innerWidth,innerHeight);const now=performance.now();P=P.filter(p=>now<p.e);
 for(const p of P){const t=(now-p.s)/1000;if(t<0)continue;const k=1-(now-p.s)/(p.e-p.s);const x=p.x+p.vx*t,y=p.y+p.vy*t+p.g*t*t;cx.globalAlpha=Math.max(0,Math.min(1,k*1.6))*(.6+.4*Math.sin(t*20+p.ph));cx.fillStyle=p.c;
  if(p.k==="leaf"){cx.save();cx.translate(x+Math.sin(t*3+p.ph)*18,y);cx.rotate(t*2+p.ph);cx.beginPath();cx.ellipse(0,0,p.r,p.r*.45,0,0,Math.PI*2);cx.fill();cx.restore()}
  else if(p.k==="ring"){cx.strokeStyle=p.c;cx.lineWidth=4*k;cx.beginPath();cx.arc(p.x,p.y,p.r+t*520,0,Math.PI*2);cx.stroke()}
  else if(p.k==="heart"){const r=p.r*(.7+.3*k);cx.save();cx.translate(x+Math.sin(t*4+p.ph)*8,y);cx.beginPath();cx.moveTo(0,r*.35);cx.bezierCurveTo(-r*1.1,-r*.4,-r*.45,-r*1.15,0,-r*.45);cx.bezierCurveTo(r*.45,-r*1.15,r*1.1,-r*.4,0,r*.35);cx.fill();cx.strokeStyle="rgba(60,10,30,.55)";cx.lineWidth=1.5;cx.stroke();cx.restore()}
  else star(x,y,p.r*(.6+.4*k),t*3+p.ph)}
 cx.globalAlpha=1;if(P.length)requestAnimationFrame(loop);else{run=false;cx.clearRect(0,0,innerWidth,innerHeight)}}
function go(){if(!run){run=true;requestAnimationFrame(loop)}}
function burst(cols,n,o){ensure();const now=performance.now(),x=o&&o.x!=null?o.x:innerWidth/2,y=o&&o.y!=null?o.y:innerHeight*.42;
 if(!o||!o.noRing)P.push({k:"ring",x,y,r:10,c:cols[0],s:now,e:now+700});
 for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,sp=(o&&o.sp||260)*(.35+Math.random()*.75),dl=(o&&o.delay||0)*Math.random();
  P.push({k:o&&o.k||"star",x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(o&&o.up||80),g:o&&o.g!=null?o.g:240,r:(o&&o.r||7)*(.5+Math.random()*.8),c:cols[i%cols.length],ph:Math.random()*6,s:now+dl,e:now+dl+(o&&o.life||1300)*(.7+Math.random()*.5)})}
 go()}
const fx=n=>{try{if(window.QXA&&QXA.ready&&QXA.FX[n])QXA.FX[n]()}catch(_){}};
function bloom(col){const d=document.createElement("div");d.style.cssText=`position:fixed;inset:0;pointer-events:none;z-index:9989;background:radial-gradient(circle at 50% 45%,${col} 0%,transparent 65%);opacity:0;transition:opacity .25s`;document.body.appendChild(d);requestAnimationFrame(()=>{d.style.opacity=1;setTimeout(()=>{d.style.transition="opacity 1.1s";d.style.opacity=0;setTimeout(()=>d.remove(),1200)},260)})}
function cosmos(){ensure();const d=document.createElement("div");d.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:9988;opacity:0;transition:opacity .5s;background:radial-gradient(ellipse at 50% 45%,rgba(122,240,255,.35) 0%,rgba(120,70,200,.45) 28%,rgba(10,12,40,.88) 62%,rgba(4,5,20,.94) 100%)";document.body.appendChild(d);requestAnimationFrame(()=>{d.style.opacity=1});setTimeout(()=>{d.style.transition="opacity 1.4s";d.style.opacity=0;setTimeout(()=>d.remove(),1500)},2600);
 const now=performance.now(),W=innerWidth,H=innerHeight,cx0=W/2,cy0=H*.45,C=["#ffffff","#7af0ff","#c8a8ff","#fff1a8","#bfe8ff"];
 for(let i=0;i<140;i++){const dl=Math.random()*700;P.push({k:"star",x:Math.random()*W,y:Math.random()*H,vx:0,vy:0,g:0,r:1.5+Math.random()*3.5,c:C[i%5],ph:Math.random()*6,s:now+dl,e:now+dl+2400+Math.random()*900})}
 for(let i=0;i<120;i++){const arm=i%3,t=i/120,a=arm*2.094+t*5.2,rr=12+t*Math.min(W,H)*.42,sp=.35;P.push({k:"star",x:cx0+Math.cos(a)*rr,y:cy0+Math.sin(a)*rr*.55,vx:-Math.sin(a)*rr*sp,vy:Math.cos(a)*rr*.55*sp,g:0,r:2+Math.random()*3*(1-t),c:C[(i+arm)%5],ph:Math.random()*6,s:now+t*500,e:now+t*500+2300})}
 for(let i=0;i<4;i++)setTimeout(()=>{const x=Math.random()*W*.7,y=Math.random()*H*.3,n2=performance.now();for(let j=0;j<10;j++)P.push({k:"star",x:x-j*9,y:y-j*5,vx:520,vy:290,g:0,r:4-j*.3,c:j?"#9ff6ff":"#ffffff",ph:0,s:n2+j*14,e:n2+j*14+700})},500+i*450);
 burst(["#7af0ff","#ffffff","#c8a8ff"],60,{sp:300,r:7,life:1600,g:0,up:0});go()}
function bigText(t,sub,c){const b=document.getElementById("evBan");if(!b)return;b.style.zIndex=9991;b.style.color=c||"";b.innerHTML=t+"<small>"+(sub||"")+"</small>";b.classList.remove("on");void b.offsetWidth;b.classList.add("on");setTimeout(()=>{b.style.color=""},2700)}
// Toast beobachten: ✨ = Glitzer-Splitter, 🏅 = Gold-Splitter, 🌱 = Wiedergeburt
let lastT="";function onToast(t){if(!t||t===lastT)return;lastT=t;setTimeout(()=>{lastT=""},1500);
 if(/^✨ (Glitzer-)?Splitter|Glitzer-Splitter gefunden/.test(t)){burst(["#ffffff","#bfe8ff","#e6d4ff","#9fe0ff"],46,{sp:240,r:7});bloom("rgba(190,232,255,.35)");fx("coins");setTimeout(()=>fx("level"),120)}
 else if(/^🏅 Ein GOLD-Splitter|Gold-Splitter!/.test(t)){burst(["#ffd54a","#fff1a8","#ff9a3c","#ffffff"],90,{sp:340,r:9,life:1700});setTimeout(()=>burst(["#ffd54a","#fff1a8"],50,{sp:200,r:6,noRing:1}),300);bloom("rgba(255,213,74,.45)");bigText("Gold-Splitter!","Ein ganz seltener Fund","#fff1a8");fx("treasure");setTimeout(()=>fx("fanfare"),250)}
 else if(/^🏆 Relikt-Set komplett/.test(t)){const nm=(t.split(":")[1]||"").trim().split(/[·–(]/)[0].trim();burst(["#7ae8ff","#c88aff","#ffd54a","#ffffff"],110,{sp:360,r:9,life:1900});setTimeout(()=>burst(["#c88aff","#ffffff","#7ae8ff"],60,{sp:220,r:7,noRing:1}),280);setTimeout(()=>burst(["#ffd54a","#fff1a8"],40,{sp:160,r:6,noRing:1}),560);bloom("rgba(200,138,255,.45)");bigText("Set komplett!",nm||"Alle Relikte vereint","#e6d4ff");fx("treasure");setTimeout(()=>fx("fanfare"),250)}
 else if(/^🌟 GLANZ-RELIKT/.test(t)){burst(["#fff6c8","#ffd54a","#ffffff","#ffe9a0"],100,{sp:320,r:9,life:1800});for(let i=1;i<4;i++)setTimeout(()=>burst(["#ffffff","#fff1a8"],26,{x:innerWidth*(.2+.6*Math.random()),y:innerHeight*(.25+.35*Math.random()),sp:120,r:6,noRing:1,g:40}),i*260);bloom("rgba(255,236,150,.5)");bigText("Glanz-Relikt!","Es funkelt wie Sonnenlicht","#fff6c8");fx("treasure");setTimeout(()=>fx("level"),200)}
 else if(/KOSMISCH!/.test(t)){cosmos();bigText("KOSMISCH!","Ein Stück vom Sternenhimmel","#9ff6ff");fx("treasure");setTimeout(()=>fx("fanfare"),300)}
 else if(/^🍪/.test(t)&&/Leckerli/.test(t)){let x=innerWidth/2,y=innerHeight*.5;try{const pt=window.QXPET&&QXPET.pet;if(pt&&typeof cam!=="undefined"){const v=new THREE.Vector3();pt.g.getWorldPosition(v);v.y+=.6;v.project(cam);if(v.z<1){x=(v.x+1)/2*innerWidth;y=(1-v.y)/2*innerHeight}}}catch(_){}
  burst(["#e0a75e","#c8823a","#5a3418","#f4d29a"],22,{k:"leaf",x,y,sp:120,up:120,g:420,r:6,life:900,noRing:1});burst(["#ff9ac0","#ff6a9a"],6,{k:"heart",x,y:y-20,sp:40,up:90,g:-20,r:9,life:1300,noRing:1});fx("coins")}
 else if(/^💞 Freundschaft/.test(t)){let x=innerWidth/2,y=innerHeight*.5;try{const pt=window.QXPET&&QXPET.pet;if(pt&&typeof cam!=="undefined"){const v=new THREE.Vector3();(pt.g||pt).getWorldPosition(v);v.y+=1;v.project(cam);if(v.z<1){x=(v.x+1)/2*innerWidth;y=(1-v.y)/2*innerHeight}}}catch(_){}
  burst(["#ff6a9a","#ff9ac0","#ffd0e0","#ff4d7a"],26,{k:"heart",x,y,sp:90,up:150,g:-30,r:11,life:1800,noRing:1});setTimeout(()=>burst(["#ff6a9a","#ffffff"],14,{k:"heart",x,y,sp:60,up:110,g:-20,r:8,life:1500,noRing:1}),350);bloom("rgba(255,120,170,.25)");fx("level")}
 else if(/^⏱️ Neue Bestzeit/.test(t)){const tm=((t.split(": ")[1]||"").split(" (")[0]||"").trim();burst(["#7ae8ff","#ffd54a","#ffffff"],70,{sp:300,r:8,life:1500});setTimeout(()=>burst(["#ffd54a","#fff1a8"],30,{sp:180,r:6,noRing:1}),250);bloom("rgba(122,232,255,.35)");bigText("Neue Bestzeit!",tm||"Schneller als je zuvor","#bff4ff");fx("fanfare")}
 else if(/^🌱|Wiedergeburt!/.test(t)){try{sessionStorage.setItem("qxRb",String(Date.now()))}catch(_){}burst(["#7ad64a","#c8f77e","#ffd54a","#ffffff"],70,{k:"leaf",sp:280,r:11,g:60,up:120,life:1800});bloom("rgba(140,230,120,.45)");fx("level")}}
function hook(){const e=document.getElementById("toast");if(!e){setTimeout(hook,500);return}if(typeof window.toast==="function"&&!window.toast._qx){const o=window.toast;window.toast=function(t){try{onToast(String(t))}catch(_){}return o.apply(this,arguments)};window.toast._qx=1}new MutationObserver(()=>onToast((e.textContent||"").trim())).observe(e,{childList:true,characterData:true,subtree:true})}
hook();
// Nach dem Neustart der Wiedergeburt: Blätterregen und Willkommens-Einblendung
try{const t=+sessionStorage.getItem("qxRb")||0;if(t&&Date.now()-t<20000){sessionStorage.removeItem("qxRb");setTimeout(()=>{let n=0;try{n=(window.QXJ&&QXJ.G&&QXJ.G.rbp)|0}catch(_){}
 for(let i=0;i<6;i++)setTimeout(()=>burst(["#7ad64a","#c8f77e","#5fb03a","#ffd54a"],22,{k:"leaf",x:innerWidth*(.1+.8*Math.random()),y:-20,sp:60,g:160,up:-40,r:12,life:2600,noRing:1}),i*220);
 bloom("rgba(255,240,170,.4)");bigText("Neues Leben!",n?n+" Froschperlen leuchten":"Quaxi startet frisch durch","#d8ffb8");fx("fanfare")},1600)}}catch(_){}
window.QXSPARK={burst,bloom};
})();
