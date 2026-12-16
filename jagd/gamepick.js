// Spielauswahl im Startmenü: Quaxis Abenteuer gut sichtbar unter "Spielen"
(function(){
const st=document.getElementById("mStart"),free=document.getElementById("mFree");if(!st||!free)return;
let info="Offene 2D-Welt · 12 Gebiete · Talente · Geheimnisse",lv=0;
try{const s=JSON.parse(localStorage.getItem("quaxiabenteuer1")||"null");if(s&&typeof s.coins==="number"){let xp=s.xp|0,L=1;while(L<60&&xp>=Math.round(14*Math.pow(L,1.45))){xp-=Math.round(14*Math.pow(L,1.45));L++}lv=L;
 const z=Object.keys(s.zones||{}).length;info="Froschstufe "+L+" · "+z+" von 12 Gebieten · "+s.coins+" Münzen"}}catch(e){}
const css=document.createElement("style");css.textContent=`
.gpick{width:min(320px,86vw);font:600 12px Fredoka,sans-serif;color:rgba(255,255,255,.8);letter-spacing:.08em;text-transform:uppercase;display:flex;align-items:center;gap:8px;margin-bottom:-2px}
.gpick::before,.gpick::after{content:"";flex:1;height:2px;border-radius:1px;background:rgba(255,255,255,.25)}
#mAdv{width:min(320px,86vw);display:flex;align-items:center;gap:12px;padding:8px 12px 8px 8px;border-radius:18px;border:3px solid #1b2a1f;box-shadow:0 6px 0 #1b2a1f;background:linear-gradient(180deg,#8ee07a,#4fb85a);color:#13301f;font-family:Fredoka,sans-serif;text-align:left;cursor:pointer;position:relative;transition:transform .12s}
#mAdv:active{transform:translateY(3px);box-shadow:0 3px 0 #1b2a1f}
#mAdv svg{flex:0 0 74px;width:74px;height:58px;border-radius:12px;border:2.5px solid #1b2a1f;background:#7cc04a}
#mAdv b{display:block;font-size:18px;font-weight:700;line-height:1.1}#mAdv small{display:block;font-size:12px;font-weight:500;opacity:.85;margin-top:2px;line-height:1.25}
#mAdv .go{margin-left:auto;font-size:22px;font-weight:700}
#mAdv .nw{position:absolute;top:-9px;right:12px;background:#ff5a8a;color:#fff;border:2px solid #1b2a1f;border-radius:999px;font-size:11px;font-weight:700;padding:1px 8px;animation:gpb 1.6s ease-in-out infinite}
@keyframes gpb{50%{transform:scale(1.08)}}
@media (orientation:landscape) and (max-height:520px){#mAdv{padding:5px 10px 5px 5px}#mAdv svg{width:60px;height:46px;flex-basis:60px}#mAdv b{font-size:16px}#mAdv small{display:none}.gpick{display:none}#menu{align-items:flex-start}#menu>*{margin-top:auto;margin-bottom:auto}}`;
document.head.appendChild(css);
const head=document.createElement("div");head.className="gpick";head.textContent="oder";
const b=document.createElement("button");b.id="mAdv";b.setAttribute("aria-label","Quaxis Abenteuer spielen");
b.innerHTML=`<svg viewBox="0 0 74 58"><rect width="74" height="58" fill="#86c850"/><path d="M0 40 Q20 34 30 44 T74 40 V58 H0Z" fill="#4aa2d8"/><path d="M0 40 Q20 34 30 44 T74 40" fill="none" stroke="#d9c78e" stroke-width="3"/>
<path d="M36 0 Q32 20 40 30 T46 58" fill="none" stroke="#d8b878" stroke-width="5" opacity=".9"/>
<g stroke="#1b2a1f" stroke-width="1.6"><circle cx="12" cy="14" r="8" fill="#e0782a"/><circle cx="20" cy="10" r="6" fill="#f4a04a"/><path d="M58 22 l4 -12 l4 12z" fill="#b48cff"/><path d="M64 24 l3 -8 l3 8z" fill="#6adcff"/>
<ellipse cx="54" cy="44" rx="9" ry="3" fill="#7cc04a"/><circle cx="50" cy="30" r="7" fill="#e86a8a"/><rect x="49" y="30" width="3" height="8" fill="#f0e4c8"/>
<ellipse cx="34" cy="26" rx="8" ry="6.5" fill="#6cc04a"/><circle cx="30.5" cy="21" r="3" fill="#fff"/><circle cx="37.5" cy="21" r="3" fill="#fff"/><circle cx="31" cy="21.4" r="1.3" fill="#1b2a1f" stroke="none"/><circle cx="37" cy="21.4" r="1.3" fill="#1b2a1f" stroke="none"/></g></svg>
<span><b>Quaxis Abenteuer</b><small>${info}</small></span><span class="go">›</span>${lv?"":`<span class="nw">NEU</span>`}`;
b.onclick=()=>free.click();
st.insertAdjacentElement("afterend",b);b.insertAdjacentElement("beforebegin",head);
})();
