// Quaxi – Online-Sicherung für das Abenteuer (2D-Welt).
// Nutzt denselben Speicher-Code wie die Fliegenjagd (localStorage "quaxijagd1_cloud").
// Wird in beiden Spielen geladen: so wandert der Abenteuer-Spielstand mit, sobald
// auf einem neuen Gerät (oder in der Home-Bildschirm-App) der Code eingegeben ist.
(function(){
const WK="quaxiabenteuer1",CK="quaxijagd1_cloud",EP="https://textdb.dev/api/data/quaxiwelt-";
const cid=c=>String(c||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
const LS={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}}};
function code(){return LS.get(CK)||""}
function ok(o){return o&&typeof o==="object"&&typeof o.coins==="number"&&isFinite(o.coins)&&typeof o.flies==="number"}
function readLocal(){let a=null,b=null;try{a=JSON.parse(LS.get(WK)||"null")}catch(e){}try{b=JSON.parse(LS.get(WK+"_b")||"null")}catch(e){}
 if(!ok(a))a=null;if(!ok(b))b=null;if(a&&b)return(b.ts||0)>(a.ts||0)?b:a;return a||b}
const n=o=>o&&typeof o==="object"?Object.keys(o).length:0;
// Fortschritt (Münzen zählen nicht – die sinken beim Einkaufen)
function score(o){if(!ok(o))return -1;return(o.xp|0)+(o.flies|0)+40*n(o.mis)+25*n(o.sec)+25*n(o.chest)+20*n(o.zones)+15*n(o.arm)+30*n(o.jw)+(o.arB|0)*5+(o.dgB|0)*8}
function newCode(){const a="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",r=new Uint8Array(20);crypto.getRandomValues(r);let s="";for(let i=0;i<20;i++){s+=a[r[i]%32];if(i%5===4&&i<19)s+="-"}return s}
async function pull(c){c=c||code();if(!c)return null;try{const r=await fetch(EP+cid(c)+"?_="+Date.now(),{cache:"no-store"});if(!r.ok)return null;const t=await r.text();if(!t)return null;const j=JSON.parse(t);if(!j||!j.s)return null;const o=JSON.parse(j.s);return ok(o)?{o,t:j.t||0,sc:score(o)}:null}catch(e){return null}}
let busy=0,lastOk=0,state="",safe=0;
async function push(force,keep){const c=code();if(!c||busy)return false;const o=readLocal();if(!o)return false;const sc=score(o),sig=c+"|"+(o.ts||0);
 if(!force&&LS.get(WK+"_csig")===sig)return true;busy=1;
 try{if(keep&&!safe)return false;if(!keep){const x=await pull(c);if(x&&x.sc>sc){state="newer";safe=0;return false}safe=1}
  const body=JSON.stringify({v:1,t:Date.now(),sc,s:JSON.stringify(o)});
  const r=await fetch(EP+cid(c),{method:"POST",headers:{"content-type":"text/plain"},body,keepalive:!!keep&&body.length<60000});
  if(r.ok){LS.set(WK+"_csig",sig);lastOk=Date.now();state="ok";return true}}catch(e){}finally{busy=0}state="err";return false}
// Spielstand aus der Cloud übernehmen (nur auf der Abenteuer-Seite sinnvoll: lädt neu)
function apply(o){const j=JSON.stringify(Object.assign({},o,{ts:Date.now()}));window.QSYNC_LOCK=1;LS.set(WK+"_pre",LS.get(WK)||"");LS.set(WK,j);LS.set(WK+"_b",j);LS.set(WK+"_csig","");LS.set(WK+"_rst","1");setTimeout(()=>location.reload(),60)}
async function check(ask){const c=code();if(!c)return"none";const x=await pull(c),o=readLocal(),sc=score(o);
 if(x&&x.sc>sc){if(sc<60||!ask||ask(x,o))apply(x.o);return"applied"}
 await push(true);return"pushed"}
function setCode(c){c=cid(c);if(c.length<16)return false;LS.set(CK,c.replace(/(.{5})(?=.)/g,"$1-"));return true}
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
window.QSYNC={get safe(){return safe},code,setCode,newCode,pull,push,check,score,readLocal,apply,get state(){return state},get lastOk(){return lastOk}};
if(/\/welt\//.test(location.pathname)){setInterval(()=>{if(!document.hidden&&safe)push()},60000)}
// In der Fliegenjagd: Abenteuer-Stand im Hintergrund mit hochladen (ohne Abenteuer öffnen zu müssen)
if(!/\/welt\//.test(location.pathname)){
 setTimeout(()=>push(),6000);setInterval(()=>{if(!document.hidden)push()},180000);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)push(false,true)});}
})();
