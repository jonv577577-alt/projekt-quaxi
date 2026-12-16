/* Quaxi – Ereignis-Effekte: Fanfare, große Einblendung, Musikwechsel, leuchtender Bildrand und schönere Ereignis-Leiste.
   Hört auf das Fenster-Ereignis "qxev" ({id,on}) aus der Spiel-Logik. */
(function(){
const COL={waage:["#ffd54a","#ff9a3c"],ei:["#fff2d2","#9fe0ff"],xp:["#b088ff","#ff86a8"]};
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
