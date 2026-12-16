/* Quaxi – Flüssig-Paket (wird als allererstes Skript geladen).
   1) Bildrate auf 60 begrenzen: Handys mit 90/120 Hz zeichnen sonst doppelt so oft,
      werden heiß und drosseln sich nach ein paar Minuten (= Ruckeln). Alle Animations-
      schleifen laufen gebündelt im selben Takt, so bleiben Schatten & Co. im Gleichschritt.
   2) Nach dem Laden alle Shader vorab übersetzen, damit beim ersten Sichtbarwerden
      eines Ortes, der Nacht usw. kein Hänger entsteht. */
(function(){
const raf=window.requestAnimationFrame.bind(window),caf=window.cancelAnimationFrame.bind(window);
let q=new Map(),id=0,pending=false,last=0,acc=0;const FRAME=1000/60;
function tick(now){pending=false;const d=last?now-last:FRAME;last=now;acc=Math.min(acc+d,FRAME*2.5);
 if(acc<FRAME*.9&&q.size){pending=true;raf(tick);return}acc=Math.max(0,acc-FRAME);
 const c=q;q=new Map();for(const f of c.values()){try{f(now)}catch(e){console.error(e)}}}
window.requestAnimationFrame=function(cb){const i=++id;q.set(i,cb);if(!pending){pending=true;raf(tick)}return i};
window.cancelAnimationFrame=function(i){q.delete(i)};
document.addEventListener("visibilitychange",()=>{last=0;acc=0});
// Shader vorab übersetzen
function precompile(){try{if(typeof R==="undefined"||typeof scene==="undefined"||typeof cam==="undefined")return;const hid=[];
 scene.traverse(o=>{if(!o.visible){hid.push(o);o.visible=true}});R.compile(scene,cam);for(const o of hid)o.visible=false}catch(e){console.warn(e)}}
window.addEventListener("load",()=>setTimeout(precompile,300));
window.QXPERF={precompile,get skipAcc(){return acc}};
})();
