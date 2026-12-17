// Quaxis Abenteuer – offene Welt in Draufsicht (Canvas 2D)
(()=>{"use strict";
const $=id=>document.getElementById(id);
const cvs=$("c");let X=cvs.getContext("2d");
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,sst=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function hash(n){n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n)}
function h2(x,y){const n=Math.sin(x*127.1+y*311.7+.123)*43758.5453;return n-Math.floor(n)}
function noise1(x){const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(hash(i),hash(i+1),u)}
function noise2(x,y){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);return lerp(lerp(h2(ix,iy),h2(ix+1,iy),ux),lerp(h2(ix,iy+1),h2(ix+1,iy+1),ux),uy)}
function fbm(x,y){return noise2(x,y)*.55+noise2(x*2.13+7.1,y*2.13+3.3)*.3+noise2(x*4.37+1.7,y*4.37+9.2)*.15}
const IC=n=>window.QXI?QXI.ic(n==="map"?"scroll":n):"";
const INK="#2a1a0e";
function hexRGB(h){const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]}
function hexA(h,a){const c=hexRGB(h);return`rgba(${c[0]},${c[1]},${c[2]},${a})`}
function mixHex(a,b,k){const A=hexRGB(a),B=hexRGB(b);return"#"+((1<<24)|(Math.round(lerp(A[0],B[0],k))<<16)|(Math.round(lerp(A[1],B[1],k))<<8)|Math.round(lerp(A[2],B[2],k))).toString(16).slice(1)}
const today=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
// ================= Spielstand (doppelt gesichert) =================
const KEY="quaxiabenteuer1";
const DEF={v:2,x:2600,y:3075,coins:0,flies:0,cnt:{},up:{},hats:{},hat:"",mis:{},mp:{},gold:{},chest:{},frag:{},sec:{},dig:{},deco:{},tad:{},zones:{},br:{},por:{dorf:1},day:"",streak:0,inv:{},it:{},snd:1,mus:1,bw:0,bday:"",tt:{},tday:"",lamp:0,wish:0,hint:{},fog:"",tod:.3,t0:Date.now()};
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const dec=t=>JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g,"+").replace(/_/g,"/")))));
function okSave(o){return o&&typeof o==="object"&&typeof o.coins==="number"&&isFinite(o.coins)&&typeof o.flies==="number"}
function readKey(k){try{const o=JSON.parse(localStorage.getItem(k)||"null");return okSave(o)?o:null}catch(e){return null}}
function migrate(o){if(!o||(o.v|0)>=2)return o;try{if(!localStorage.getItem(KEY+"_v1"))localStorage.setItem(KEY+"_v1",JSON.stringify(o))}catch(e){}
 const n={};for(const k of["coins","flies","cnt","up","hats","hat","deco","day","streak","inv","snd","mus","bw","bday","t0","seen","lsv","lsvR"])if(o[k]!==undefined)n[k]=o[k];n.v=2;n.mig=1;return n}
let S;{const a=readKey(KEY),b=readKey(KEY+"_b");let best=a&&b?((b.ts||0)>(a.ts||0)?b:a):(a||b);
 const m=/[#&]qw=([A-Za-z0-9_-]+)/.exec(location.hash);if(m){try{const o=dec(m[1]);if(okSave(o)&&(!best||o.flies>=(best.flies|0)||confirm("Der Link hat weniger Fortschritt als dieses Gerät. Trotzdem übernehmen?")))best=o}catch(e){}history.replaceState(null,"",location.pathname)}
 best=migrate(best);S=Object.assign(JSON.parse(JSON.stringify(DEF)),best||{});for(const k in DEF)if(DEF[k]&&typeof DEF[k]==="object"&&(!S[k]||typeof S[k]!=="object"))S[k]=JSON.parse(JSON.stringify(DEF[k]))}
let saveT=0,bakT=0;function save(){if(window.QSYNC_LOCK)return;S.ts=Date.now();try{const j=JSON.stringify(S);localStorage.setItem(KEY,j);if(Date.now()-bakT>20000){bakT=Date.now();localStorage.setItem(KEY+"_b",j)}}catch(e){}}
save();
function saveLink(){save();return location.origin+location.pathname+"#qw="+enc(S)}

// ================= Welt =================
const W=9000,H=9000;
const BIO={dorf:{n:"Seerosendorf",x:2600,y:2740,f:1.55,g:["#80c44c","#6cb03f","#94d25c"]},
 wiese:{n:"Blumenwiese",x:3950,y:2950,f:1,g:["#8ed250","#78bd42","#a8de64"]},
 wald:{n:"Dunkelwald",x:1100,y:2450,f:1,g:["#3f7c40","#2e6334","#4c8c48"]},
 teich:{n:"Großer Teich",x:2600,y:4200,f:1.08,g:["#74ba4c","#62a640","#88ca5a"]},
 klippen:{n:"Wasserfall-Klippen",x:2400,y:650,f:1,g:["#86a86a","#73946a","#98b47a"]},
 gipfel:{n:"Wolkengipfel",x:4350,y:750,f:1,g:["#e6eef6","#cfdbe8","#bcd8b0"]},
 sumpf:{n:"Nebelsumpf",x:1050,y:4300,f:1,g:["#5c7c4a","#4a6a46","#6c8c56"]},
 herbst:{n:"Herbstwald",x:6200,y:3400,f:1,g:["#b8a04a","#a48a3c","#cdb45c"]},
 kristall:{n:"Kristallhöhen",x:6300,y:900,f:1,g:["#b4bfe2","#a0acd6","#c8d2f0"]},
 pilzhain:{n:"Leuchtpilz-Hain",x:1100,y:6250,f:1,g:["#4f7a6a","#41665c","#5f8c78"]},
 strand:{n:"Sonnenstrand",x:3800,y:6150,f:1,g:["#e8d6a0","#dac68a","#f2e4b6"]},
 glut:{n:"Glutberg",x:6250,y:6050,f:1,g:["#6a5550","#594644","#7a625a"]},
 frost:{n:"Frostfjord",x:8100,y:1200,f:1,g:["#e4eef8","#ccdcec","#f2f8ff"]},bluete:{n:"Blütental",x:8150,y:4000,f:1,g:["#9cd47c","#88c46a","#b6e494"]},
 wueste:{n:"Sonnenwüste",x:8000,y:6900,f:1,g:["#e6c584","#d6b06c","#f0d698"]},kueste:{n:"Korallenküste",x:6200,y:8350,f:1,g:["#eed6a8","#e0c690","#f6e6c0"]},ruinen:{n:"Alte Ruinen",x:1500,y:8150,f:1,g:["#8c9c6c","#7a8a5e","#a0ae7e"]}};
const BK=Object.keys(BIO);
function biomeW(x,y){const wx=x+(noise2(x*.0011,y*.0011)-.5)*700,wy=y+(noise2(x*.0011+50,y*.0011+50)-.5)*700;
 let b1=BK[0],d1=1e18,b2=BK[1],d2=1e18;for(const k of BK){const b=BIO[k],d=Math.hypot(wx-b.x,wy-b.y)*b.f;if(d<d1){d2=d1;b2=b1;d1=d;b1=k}else if(d<d2){d2=d;b2=k}}
 // Fluss und Klippe trennen den Norden klar ab
 return[b1,b2,.5*(1-sst(0,240,d2-d1)),d2-d1]}
const biomeAt=(x,y)=>biomeW(x,y)[0];
// --- Wasserformen ---
function blob(cx,cy,R,amp,seed){const p=[hash(seed)*TAU,hash(seed+1)*TAU,hash(seed+2)*TAU,hash(seed+3)*TAU],n=72,rs=[],pts=[];
 for(let i=0;i<n;i++){const a=i/n*TAU,r=R*(1+amp*(.6*Math.sin(3*a+p[0])+.32*Math.sin(5*a+p[1])+.2*Math.sin(9*a+p[2])+.1*Math.sin(14*a+p[3])));rs.push(r);pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}
 const M=R*(1+amp*1.25);return{cx,cy,R,rs,pts,n,x0:cx-M,x1:cx+M,y0:cy-M,y1:cy+M}}
function blobR(b,x,y){let a=Math.atan2(y-b.cy,x-b.cx);if(a<0)a+=TAU;const f=a/TAU*b.n,i=Math.floor(f)%b.n,t=f-Math.floor(f);return lerp(b.rs[i],b.rs[(i+1)%b.n],t)}
function inBlob(b,x,y,m){if(x<b.x0-(m||0)||x>b.x1+(m||0)||y<b.y0-(m||0)||y>b.y1+(m||0))return false;return Math.hypot(x-b.cx,y-b.cy)<blobR(b,x,y)+(m||0)}
const LAKES=[blob(2600,4180,560,.15,1),blob(2330,3000,150,.12,2),blob(2350,1140,85,.08,3),blob(4380,760,170,.13,4),blob(2330,880,110,.12,5),
 blob(780,4000,115,.2,6),blob(1260,4470,150,.2,7),blob(880,4680,95,.2,8),blob(1480,4120,85,.2,9),blob(620,4400,80,.2,10)];
LAKES[0].big=1;LAKES[2].basin=1;for(let i=5;i<LAKES.length;i++)LAKES[i].bog=1;
// Neue Gebiete: Meer, Herbstsee, Pilz-Tümpel
const SEA=blob(3700,7720,1260,.05,30);SEA.sea=1;LAKES.push(SEA);LAKES.push(blob(8350,700,190,.15,50));{const k=blob(8350,4350,170,.14,51);k.koi=1;LAKES.push(k)}LAKES.push(blob(7750,7500,120,.18,52));{const r=blob(1150,8550,140,.2,53);r.bog=1;LAKES.push(r)}LAKES.push(blob(5850,3860,190,.14,31));{const p=blob(1520,6520,120,.2,32);p.bog=1;LAKES.push(p)}
const ISLE=[blob(2810,4230,92,.1,11),blob(3560,6930,96,.12,33)];
// Lava-Seen am Glutberg (heiß, nicht betretbar)
const LAVA=[blob(6320,5760,120,.22,40),blob(6680,6180,95,.22,41),blob(5980,6320,82,.22,42),blob(6900,5700,70,.2,43)];
const lavaAt=(x,y)=>{for(const l of LAVA)if(inBlob(l,x,y))return l;return null};
const VOLC={x:6620,y:5330,r:150};
const LILYBIG={x:2440,y:4300,r:46};
// --- Linien (Fluss, Bach, Wege, Klippe, Schlucht) ---
function smoothLine(pts,seg,wob,seed){const out=[];for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];const L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),n=Math.max(1,Math.ceil(L/seg));
 for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;let x=.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),y=.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3);
  if(wob){x+=(noise1(out.length*.3+seed)-.5)*wob;y+=(noise1(out.length*.3+seed+40)-.5)*wob}out.push([x,y])}}out.push(pts[pts.length-1]);return out}
function mkLine(pts,w,kind,seg,wob,seed){const p=smoothLine(pts,seg||28,wob||0,seed||0);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of p){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}return{p,w,kind,x0:x0-w,x1:x1+w,y0:y0-w,y1:y1+w}}
const RIVER=mkLine([[2350,1150],[2420,1420],[2700,1650],[3100,1760],[3500,1720],[3900,1830],[4300,2000],[4800,2150],[5320,2240],[5800,2330],[6300,2290],[6800,2400],[7320,2460],[7900,2560],[8500,2500],[9150,2580]],84,"river",26,14,3);
const CREEK=mkLine([[2420,3130],[2470,3330],[2560,3640]],32,"creek",22,8,5);
const PATHS=[mkLine([[2600,2640],[2640,2300],[2720,1950],[2765,1700],[2760,1560],[2700,1350],[2840,1210]],38,"path",30,10,11),
 mkLine([[2720,2740],[3100,2780],[3500,2720],[3900,2880],[4160,3150]],36,"path",30,10,12),
 mkLine([[2480,2740],[2150,2680],[1800,2760],[1450,2640],[1050,2520],[760,2300]],34,"path",30,12,13),
 mkLine([[2600,2840],[2630,3150],[2590,3560]],34,"path",30,8,14),
 mkLine([[2060,3850],[1700,3980],[1350,4200],[1100,4280]],30,"path",30,12,15),
 mkLine([[2840,1210],[2600,900],[2200,700],[1900,620]],30,"path",30,12,16),
 mkLine([[3000,1500],[3250,1300],[3420,1150]],28,"path",30,10,17),
 mkLine([[3540,1150],[3900,1000],[4200,900]],28,"path",30,10,18),
 mkLine([[4160,3150],[4700,3000],[5300,3150],[5800,3300],[6200,3420]],32,"path",30,12,19),
 mkLine([[4200,900],[4800,820],[5400,960],[6000,960],[6300,1060]],28,"path",30,12,23),
 mkLine([[3200,3700],[3330,4300],[3480,4900],[3650,5500],[3800,6000]],30,"path",30,12,24),
 mkLine([[1100,4280],[1000,4800],[1060,5400],[1120,6000]],30,"path",30,12,25),
 mkLine([[3800,6000],[4400,6100],[5100,6000],[5650,5900]],30,"path",30,12,26),
 mkLine([[6200,3420],[6150,4100],[6050,4800],[5900,5500],[5750,5800]],30,"path",30,12,27),
 mkLine([[6300,1060],[6900,1150],[7500,1200],[8000,1280]],28,"path",30,12,40),mkLine([[6200,3420],[6800,3600],[7400,3800],[8000,4000]],30,"path",30,12,41),
 mkLine([[5650,5900],[6000,6750],[6800,7050],[7500,7000],[7950,6980]],30,"path",30,12,42),mkLine([[7950,6980],[7400,7750],[6800,8200],[6300,8250]],28,"path",30,12,43),mkLine([[1120,6000],[1200,6700],[1350,7400],[1500,8000]],28,"path",30,12,44)];
const PLAZA={x:2600,y:2740,r:150};
const CLIFF=mkLine([[-60,1160],[500,1110],[1000,1170],[1500,1090],[1950,1140],[2300,1070],[2385,1060]],60,"cliff",30,10,21);
const CHASM=mkLine([[3400,-80],[3440,450],[3380,950],[3470,1400],[3480,1790]],110,"chasm",30,16,22);
const LINES=[RIVER,CREEK,CLIFF,CHASM,...PATHS];
// Segment-Raster für schnelle Abstandsabfragen
const GR=200,SEG=new Map();
for(const L of LINES)for(let i=0;i<L.p.length-1;i++){const a=L.p[i],b=L.p[i+1];const pad=L.w/2+60;const gx0=Math.floor((Math.min(a[0],b[0])-pad)/GR),gx1=Math.floor((Math.max(a[0],b[0])+pad)/GR),gy0=Math.floor((Math.min(a[1],b[1])-pad)/GR),gy1=Math.floor((Math.max(a[1],b[1])+pad)/GR);
 for(let gx=gx0;gx<=gx1;gx++)for(let gy=gy0;gy<=gy1;gy++){const k=gx+","+gy;if(!SEG.has(k))SEG.set(k,[]);SEG.get(k).push([L,a,b])}}
function segD(px,py,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1;const t=clamp(((px-a[0])*dx+(py-a[1])*dy)/L2,0,1);return[Math.hypot(px-a[0]-dx*t,py-a[1]-dy*t),t,dx,dy]}
function lineNear(x,y,kind){const s=SEG.get(Math.floor(x/GR)+","+Math.floor(y/GR));let best=null;if(!s)return null;for(const[L,a,b]of s){if(kind&&L.kind!==kind)continue;const r=segD(x,y,a,b);if(!best||r[0]-L.w/2<best.e){best={d:r[0],e:r[0]-L.w/2,L,dx:r[2],dy:r[3]}}}return best}
// --- Brücken ---
function mkBridge(id,L,x,y){let bi=0,bd=1e9;for(let i=0;i<L.p.length-1;i++){const d=Math.hypot(L.p[i][0]-x,L.p[i][1]-y);if(d<bd){bd=d;bi=i}}const a=L.p[bi],b=L.p[bi+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);return{id,x:a[0],y:a[1],ux:dx/l,uy:dy/l,half:L.w/2+34,wid:30}}
const BRIDGES=[mkBridge("nord",RIVER,2765,1700),mkBridge("steg",CREEK,2470,3330)];
function onBridge(x,y){for(const b of BRIDGES){if(b.id==="nord"&&!S.br.nord)continue;const rx=x-b.x,ry=y-b.y,al=rx*b.ux+ry*b.uy,pe=-rx*b.uy+ry*b.ux;if(Math.abs(al)<b.wid&&Math.abs(pe)<b.half)return b}return null}
// Wasser: 0 trocken, 1 ruhig (schwimmbar), 2 reißender Fluss
function waterAt(x,y){if(Math.hypot(x-LILYBIG.x,y-LILYBIG.y)<LILYBIG.r)return 0;
 for(const l of LAKES)if(inBlob(l,x,y)){for(const i of ISLE)if(inBlob(i,x,y))return 0;return l.basin?2:1}
 let r=lineNear(x,y,"river");if(r&&r.e<0)return onBridge(x,y)?0:2;r=lineNear(x,y,"creek");if(r&&r.e<0)return onBridge(x,y)?0:1;return 0}
function pathAt(x,y){if(Math.hypot(x-PLAZA.x,y-PLAZA.y)<PLAZA.r)return 2;const r=lineNear(x,y,"path");return r&&r.e<0?1:0}

// ================= Orte, Geheimnisse =================
const BLD=[{id:"heim",x:2400,y:2575,n:"Quaxis Hütte",ic:"frog",fw:200},{id:"schule",x:2835,y:2560,n:"Sprungschule",ic:"leg",fw:190},{id:"brett",x:2820,y:2950,n:"Missionsbrett",ic:"scroll",fw:190},
 {id:"laden",x:3080,y:2650,n:"Hutmacher",ic:"tophat",fw:190},{id:"kinder",x:2110,y:2870,n:"Kinderstube",ic:"rheart",fw:190},{id:"schreiner",x:3720,y:2640,n:"Schreinerei",ic:"hammer",fw:190},
 {id:"pilz",x:1800,y:2870,n:"Pilz-Händler",ic:"shroom",fw:180},{id:"stern",x:2980,y:1170,n:"Sternwarte",ic:"planet",fw:130},{id:"biber",x:2930,y:1880,n:"Biberbau",ic:"tools",fw:150},
 {id:"kontor",x:4000,y:6020,n:"Kisten-Kontor",ic:"chest",fw:200},{id:"schmiede",x:5860,y:5560,n:"Glut-Schmiede",ic:"fire",fw:190},{id:"orakel",x:6150,y:1180,n:"Kristall-Orakel",ic:"diam",fw:150},{id:"arena",x:3040,y:2330,n:"Arena",ic:"fist",fw:230},{id:"runen",x:2250,y:2330,n:"Runenturm",ic:"wand",fw:140},{id:"verlies",x:1760,y:7930,n:"Gruft der Ahnen",ic:"key",fw:220},{id:"altar",x:2653,y:2269,n:"Seerosen-Altar",ic:"diam",fw:200,st:1},{id:"w_wald",x:1321,y:2537,n:"Schrein: Moosbart",ic:"fist",fw:170,st:1},{id:"w_sumpf",x:908,y:4389,n:"Schrein: Nebelmutter",ic:"fist",fw:170,st:1},{id:"w_herbst",x:6200,y:3400,n:"Schrein: Laubkönig Rasch",ic:"fist",fw:170,st:1},{id:"w_pilzhain",x:1157,y:6323,n:"Schrein: Sporenfürstin",ic:"fist",fw:170,st:1},{id:"w_strand",x:3800,y:6319,n:"Schrein: Kneifzange",ic:"fist",fw:170,st:1},{id:"w_kristall",x:6440,y:1022,n:"Schrein: Spiegelwyrm",ic:"fist",fw:170,st:1},{id:"w_glut",x:6250,y:6050,n:"Schrein: Glutzahn",ic:"fist",fw:170,st:1}];
const bld=id=>BLD.find(b=>b.id===id);
const PORT=[{id:"dorf",x:2600,y:3010,n:"Seerosendorf"},{id:"wiese",x:4000,y:3000,n:"Blumenwiese"},{id:"wald",x:1000,y:2620,n:"Dunkelwald"},{id:"teich",x:2720,y:3580,n:"Großer Teich"},
 {id:"klippen",x:2700,y:1420,n:"Wasserfall-Klippen"},{id:"gipfel",x:4100,y:990,n:"Wolkengipfel"},{id:"sumpf",x:1200,y:4230,n:"Nebelsumpf"},
 {id:"herbst",x:5900,y:3250,n:"Herbstwald"},{id:"kristall",x:5900,y:1000,n:"Kristallhöhen"},{id:"pilzhain",x:1250,y:6000,n:"Leuchtpilz-Hain"},{id:"strand",x:3560,y:6080,n:"Sonnenstrand"},{id:"glut",x:5600,y:5900,n:"Glutberg"},
 {id:"frost",x:8000,y:1380,n:"Frostfjord"},{id:"bluete",x:8000,y:4100,n:"Blütental"},{id:"wueste",x:7950,y:7080,n:"Sonnenwüste"},{id:"kueste",x:6300,y:8330,n:"Korallenküste"},{id:"ruinen",x:1500,y:8100,n:"Alte Ruinen"}];
const WELL={x:PLAZA.x,y:PLAZA.y,r:34};
const ARENA={x:4380,y:3420,r:270,nest:{x:4380,y:3190}};
const GOLD=[[2430,2520],[4950,3700],[520,3050],[1500,4820],[2985,1060],[4100,330],[2600,4020],[6820,2820],[6980,420],[2500,6560],[430,6780],[6880,6720],[8650,420],[8750,4750],[8650,7700],[5300,8750],[650,8750]].map(([x,y],i)=>({id:"g"+(i<7?i:i+1),x,y}));GOLD.push({id:"g7",x:0,y:0,cave:1});
const CHESTS=[{id:"c1",x:2830,y:4215,n:"Insel-Truhe"},{id:"c2",cave:1,n:"Höhlen-Truhe"},{id:"c3",x:620,y:2150,n:"Waldtruhe"},{id:"c4",x:4700,y:620,n:"Gipfel-Truhe"},{id:"c5",x:860,y:4520,n:"Sumpftruhe"},{id:"c6",x:3350,y:4750,n:"Der Kronschatz",dig:1},
 {id:"c7",x:6680,y:3980,n:"Herbsttruhe"},{id:"c8",x:5760,y:430,n:"Kristalltruhe"},{id:"c9",x:3560,y:6920,n:"Schiffbruch-Truhe"},{id:"c10",x:6470,y:5980,n:"Glutschatz"}];
const FRAGS=[{id:"f1",x:780,y:2800},{id:"f2",x:2000,y:520},{id:"f3",x:4600,y:3150},{id:"f4",x:4800,y:1250}];
const SPEC=[{id:"echo",n:"Echo-Felsen",x:1950,y:780},{id:"mond",n:"Mondkreis",x:880,y:2300},{id:"thron",n:"Froschkönig-Thron",x:4550,y:430},{id:"hoehle",n:"Höhle hinter dem Wasserfall"},{id:"lily",n:"Riesenseerose"},{id:"brunnen",n:"Wunschbrunnen"},
 {id:"glocke",n:"Singende Kristalle",x:6700,y:780},{id:"feen",n:"Feenring",x:760,y:6020},{id:"flasche",n:"Flaschenpost",x:4320,y:6560},{id:"krater",n:"Herz des Vulkans",x:VOLC.x,y:VOLC.y+120},{id:"nuss",n:"Die goldene Nuss"},{id:"feder",n:"Möwenfeder"},{id:"irrtanz",n:"Tanz der Irrlichter"},{id:"hase",n:"Freund der Schneehasen"},{id:"salam",n:"Funke des Salamanders"}];
const DIGS0=[[3300,3100],[4600,2500],[1300,2950],[700,2600],[2000,4300],[3100,4700],[2600,1450],[3000,800],[4000,1300],[1400,3700],[6450,3100],[5600,3700],[6500,1500],[900,5600],[1700,6200],[4600,6350],[3000,6300],[6100,5000]].map(([x,y],i)=>({id:"d"+i,x,y}));const DIGS=DIGS0;
const TAD=[[950,4150],[4400,2650],[3330,3950]].map(([x,y],i)=>({id:"t"+i,x,y,hx:x,hy:y,fol:false}));
const SECRETS=[...GOLD.map(g=>({k:"gold",id:g.id})),...CHESTS.map(c=>({k:"chest",id:c.id})),...SPEC.map(s=>({k:"sec",id:s.id}))];
const secCount=()=>Object.keys(S.gold).length+Object.keys(S.chest).length+Object.keys(S.sec).length;
const HINTS={g13:"Ganz im Nordosten, wo der Frost am kältesten ist.",g14:"Im Blütental, ganz am östlichen Rand hinter den Kirschbäumen.",g15:"Am Ostrand der Sonnenwüste, bei den Kakteen.",g16:"An der Korallenküste, ganz unten am Meer.",g17:"In der Südwest-Ecke bei den Alten Ruinen.",g0:"Eine goldene Fliege versteckt sich hinter Quaxis eigener Hütte.",g1:"Ganz im Südosten, wo die Blumenwiese endet, glitzert etwas.",g2:"Tief im Westen des Dunkelwaldes summt es golden.",g3:"Am südlichen Rand des Nebelsumpfs schwirrt ein Goldstück.",g4:"Hinter der Sternwarte, wo keiner hinschaut.",g5:"Ganz oben im Norden des Wolkengipfels.",g6:"Mitten über dem Großen Teich – schwimm hin!",g7:"In der Höhle hinter dem Wasserfall.",
 c1:"Auf der kleinen Insel im Großen Teich steht eine Truhe.",c2:"Schwimm im Becken unter dem Wasserfall direkt gegen das fallende Wasser.",c3:"Im Nordwesten des Dunkelwaldes, zwischen den dichtesten Bäumen.",c4:"Am Bergsee des Wolkengipfels, etwas weiter östlich.",c5:"Zwischen den Tümpeln im Süden des Nebelsumpfs.",c6:"Sammle alle vier Schatzkarten-Stücke – dann zeigt die Karte ein X.",
 echo:"Bleib bei einem großen Felsen im Westen der Klippen still sitzen.",mond:"Im Dunkelwald steht ein Steinkreis. Geh nachts hinein.",thron:"Auf dem Wolkengipfel wartet ein Thron auf einen König.",hoehle:"Hinter fallendem Wasser verbirgt sich mehr.",lily:"Im Großen Teich gibt es eine Seerose, auf der ein Frosch stehen kann.",brunnen:"Wirf eine Münze in den Brunnen auf dem Dorfplatz.",
 g8:"Im Osten des Herbstwaldes, kurz vor dem Fluss.",g9:"Ganz im Nordosten, hinter den letzten Kristallen.",g10:"Am westlichen Ende des Sonnenstrandes.",g11:"In der Südwest-Ecke des Leuchtpilz-Hains.",g12:"Im äußersten Südosten, hinter dem Glutberg.",
 c7:"Am Südufer des Herbstsees steht eine Truhe.",c8:"Im Westen der Kristallhöhen, nah am Gipfel.",c9:"Auf der kleinen Insel vor dem Sonnenstrand – schwimm hin!",c10:"Zwischen den Lava-Seen am Glutberg glüht etwas.",
 glocke:"Ein Kreis aus Kristallen in den Kristallhöhen. Bleib still in der Mitte stehen.",feen:"Im Leuchtpilz-Hain wachsen Pilze im Kreis. Geh nachts hinein.",flasche:"Am Ufer des Sonnenstrandes ist etwas angespült worden.",krater:"Geh ganz nah an den Fuß des Vulkans – aber erst, wenn du 5 Glutfunken gefangen hast."};
// Rennen
const RACES=[{id:"wiese",n:"Wiesen-Ringlauf",sx:3560,sy:3010,rings:[[3800,3250],[4050,3620],[4500,3740],[4820,3400],[4720,3000],[4420,2720],[4050,2600],[3760,2840]],med:[28,21,17],rw:1},
 {id:"teich",n:"Teich-Schwimmrennen",sx:2860,sy:3650,rings:[[2450,3820],[2250,4060],[2300,4400],[2600,4620],[2960,4460],[3060,4100],[2860,3800]],med:[22,16,13],rw:1.5}];
// ================= Objekte (Bäume, Felsen, Büsche …) =================
const OBJ=[],OG=new Map(),OGR=200;
function addObj(o){OBJ.push(o);const k=Math.floor(o.x/OGR)+","+Math.floor(o.y/OGR);if(!OG.has(k))OG.set(k,[]);OG.get(k).push(o);return o}
function objsNear(x,y,r){const out=[];const gx0=Math.floor((x-r)/OGR),gx1=Math.floor((x+r)/OGR),gy0=Math.floor((y-r)/OGR),gy1=Math.floor((y+r)/OGR);for(let gx=gx0;gx<=gx1;gx++)for(let gy=gy0;gy<=gy1;gy++){const a=OG.get(gx+","+gy);if(a)for(const o of a)out.push(o)}return out}
const KEEP=[];// Freiflächen um wichtige Punkte
function keep(x,y,r){KEEP.push([x,y,r])}
for(const b of BLD)keep(b.x,b.y-30,130);for(const p of PORT)keep(p.x,p.y,80);keep(WELL.x,WELL.y,PLAZA.r+40);keep(ARENA.x,ARENA.y,ARENA.r+40);keep(ARENA.nest.x,ARENA.nest.y,60);
for(const g of GOLD)if(!g.cave)keep(g.x,g.y,60);for(const c of CHESTS)if(!c.cave)keep(c.x,c.y,70);for(const f of FRAGS)keep(f.x,f.y,50);for(const s of SPEC)if(s.x)keep(s.x,s.y,s.id==="mond"?130:70);for(const d of DIGS)keep(d.x,d.y,50);for(const t of TAD)keep(t.x,t.y,50);
for(const r of RACES){keep(r.sx,r.sy,90);for(const q of r.rings)keep(q[0],q[1],70)}keep(2350,1100,140);keep(VOLC.x,VOLC.y,VOLC.r+60);for(const l of LAVA)keep(l.cx,l.cy,l.R*1.5);
function freeAt(x,y,m){for(const k of KEEP)if(Math.hypot(x-k[0],y-k[1])<k[2])return false;const r=lineNear(x,y);if(r&&r.e<(m||0))return false;return true}
const LAMPS=[],LILY=[];
const DECO=[{id:"laterne",n:"Laternenpfahl",c:60,x:2300,y:2665},{id:"beet",n:"Blumenbeet",c:90,x:2400,y:2790},{id:"bank",n:"Holzbank",c:120,x:2290,y:2805},{id:"pilzl",n:"Pilzlampen",c:160,x:2190,y:2630},{id:"matte",n:"Hängematte",c:220,x:2170,y:2545},{id:"brunnen",n:"Froschbrunnen",c:380,x:2190,y:2790},{id:"muehle",n:"Windrad",c:600,x:2265,y:2515},{id:"statue",n:"Goldene Quaxi-Statue",c:1000,x:2470,y:2870}];
for(const d of DECO)keep(d.x,d.y,55);
const NPC=[{b:"schule",dx:92},{b:"laden",dx:-96},{b:"brett",dx:92},{b:"kinder",dx:-92},{b:"schreiner",dx:96},{b:"pilz",dx:-104},{b:"stern",dx:88},{b:"biber",dx:-90}].map(n=>{const b=bld(n.b);return Object.assign(n,{x:b.x+n.dx,y:b.y+26})});
for(const n of NPC)keep(n.x,n.y,40);
(function genObjects(){const G=58;
 const T_={dorf:[["oak",.13],["bush",.1],["flowers",.12],["rock",.02]],wiese:[["oak",.08],["birch",.05],["bush",.08],["flowers",.3],["thorn",.025],["rock",.02]],wald:[["dark",.2],["pine",.07],["bush",.07],["mush",.06],["stump",.03],["thorn",.015],["flowers",.02]],
  teich:[["willow",.08],["oak",.05],["bush",.08],["flowers",.08],["rock",.02]],klippen:[["pine",.12],["rock",.14],["bush",.05],["flowers",.03]],gipfel:[["snowpine",.1],["rock",.1],["flowers",.04]],sumpf:[["willow",.12],["mush",.12],["dark",.08],["reed",.08],["stump",.05]],
  herbst:[["autumn",.17],["birch",.03],["leafpile",.06],["mush",.03],["stump",.03],["bush",.04]],kristall:[["crystal",.1],["snowpine",.04],["rock",.06],["glowcry",.04]],pilzhain:[["gmush",.12],["mush",.18],["dark",.04],["reed",.03],["stump",.03]],
  strand:[["palm",.07],["shell",.05],["rock",.02],["dune",.05]],glut:[["deadtree",.05],["lavarock",.09],["rock",.04],["ember",.03]],
  frost:[["snowpine",.13],["iceblock",.05],["rock",.04],["snowman",.006]],bluete:[["sakura",.12],["bamboo",.07],["flowers",.2],["bush",.04],["rock",.02]],
  wueste:[["cactus",.06],["dune",.06],["rock",.04],["deadtree",.015]],kueste:[["palm",.06],["coral",.05],["shell",.06],["rock",.02],["dune",.03]],ruinen:[["ruin",.07],["pine",.05],["bush",.06],["rock",.04],["flowers",.05],["stump",.02]]};
 for(let gx=0;gx*G<W;gx++)for(let gy=0;gy*G<H;gy++){const x=gx*G+h2(gx,gy)*G,y=gy*G+h2(gy+.5,gx+.5)*G;const r=h2(gx*1.7,gy*2.3);
  const border=Math.min(x,y,W-x,H-y);if(border<170){if(r<.75&&!waterAt(x,y)&&!lavaAt(x,y)){const bb=biomeAt(x,y);addObj({x,y,t:bb==="glut"?"lavarock":bb==="strand"?"palm":bb==="herbst"?"autumn":bb==="pilzhain"?"gmush":bb==="kristall"?"crystal":y<1100||x>3500&&y<2000?"snowpine":"pine",s:(gx*7+gy)%5,r:16})}continue}
  const ww=waterAt(x,y);if(ww||lavaAt(x,y))continue
  // Schilf am Ufer
  let shore=false;for(const l of LAKES)if(!l.basin&&inBlob(l,x,y,26)){shore=true;break}
  if(!freeAt(x,y,22)||pathAt(x,y))continue;
  if(shore){if(r<.45)addObj({x,y,t:"reed",s:(gx+gy)%4,r:0});continue}
  const vd=Math.hypot(x-PLAZA.x,(y-PLAZA.y)*1.1);if(vd<620){if(r>.16||vd<420&&r>.07)continue;addObj({x,y,t:r<.1?"flowers":"bush",s:(gx*3+gy*5)%6,r:r<.1?0:13,low:1});continue}
  const b=biomeAt(x,y);if(b!=="dorf"&&noise2(x*.0045+9,y*.0045+3)<.32&&r>.03)continue;
  let acc=0;for(const[t,p]of T_[b]){acc+=p;if(r<acc){const o={x,y,t,s:(gx*3+gy*5)%6,r:0};
    if(t==="oak"||t==="birch")o.r=15;else if(t==="pine"||t==="snowpine")o.r=13;else if(t==="dark")o.r=17;else if(t==="willow")o.r=16;else if(t==="rock"){o.big=h2(gx,gy*3)<.45;o.r=o.big?22:0;o.low=1}else if(t==="bush"){o.r=13;o.low=1}else if(t==="stump"){o.r=12;o.low=1}else if(t==="thorn"){o.r=15;o.low=1;o.hurt=1}else if(t==="autumn")o.r=15;else if(t==="gmush")o.r=18;else if(t==="palm")o.r=10;else if(t==="deadtree")o.r=12;else if(t==="crystal"){o.r=14;o.low=1}else if(t==="lavarock"){o.r=16;o.low=1}else if(t==="sakura")o.r=16;else if(t==="bamboo")o.r=14;else if(t==="cactus"){o.r=13;o.hurt=1}else if(t==="iceblock"){o.r=22;o.low=1}else if(t==="snowman"){o.r=16;o.low=1}else if(t==="ruin")o.r=20;else if(t==="coral"){o.r=12;o.low=1}
    addObj(o);break}}}
 // Laternen entlang der Dorfwege
 for(const L of PATHS)for(let i=0;i<L.p.length;i+=7){const q=L.p[i];if(Math.hypot(q[0]-PLAZA.x,q[1]-PLAZA.y)>900)continue;const a=L.p[Math.min(L.p.length-1,i+1)],dx=a[0]-q[0],dy=a[1]-q[1],l=Math.hypot(dx,dy)||1,s=i%14?1:-1;const x=q[0]-dy/l*(L.w/2+18)*s,y=q[1]+dx/l*(L.w/2+18)*s;if(waterAt(x,y))continue;LAMPS.push(addObj({x,y,t:"lantern",r:6}))}
 for(let i=0;i<10;i++){const a=i/10*TAU;LAMPS.push(addObj({x:PLAZA.x+Math.cos(a)*(PLAZA.r+12),y:PLAZA.y+Math.sin(a)*(PLAZA.r+12),t:"lantern",r:6}))}
 // Steinkreis im Wald, Echo-Felsen, Thron
 const mo=SPEC[1];for(let i=0;i<7;i++){const a=i/7*TAU;addObj({x:mo.x+Math.cos(a)*95,y:mo.y+Math.sin(a)*70,t:"stone",r:12,s:i})}
 addObj({x:SPEC[0].x,y:SPEC[0].y-40,t:"bigrock",r:40});addObj({x:SPEC[2].x,y:SPEC[2].y-30,t:"throne",r:24});
 // Steinring der Storch-Arena
 for(let i=0;i<14;i++){const a=i/14*TAU;if(Math.abs(Math.sin(a/2-Math.PI*.36))<.12)continue;addObj({x:ARENA.x+Math.cos(a)*(ARENA.r+30),y:ARENA.y+Math.sin(a)*(ARENA.r+30)*.8,t:"stone",r:0,s:i})}
 addObj({x:ARENA.nest.x,y:ARENA.nest.y,t:"nesttree",r:18});
 {const g=SPEC.find(s=>s.id==="glocke");for(let i=0;i<8;i++){const a=i/8*TAU;addObj({x:g.x+Math.cos(a)*110,y:g.y+Math.sin(a)*80,t:"crystal",r:12,s:i,low:1})}
  const f=SPEC.find(s=>s.id==="feen");for(let i=0;i<10;i++){const a=i/10*TAU;addObj({x:f.x+Math.cos(a)*100,y:f.y+Math.sin(a)*74,t:"mush",r:0,s:i})}
  addObj({x:VOLC.x,y:VOLC.y,t:"volcano",r:0});addObj({x:SPEC.find(s=>s.id==="flasche").x,y:SPEC.find(s=>s.id==="flasche").y,t:"bottle",r:0,low:1})}
 // Seerosen
 for(const l of LAKES){if(l.basin||l.sea)continue;const n=l.big?40:l.bog?5:7;for(let i=0;i<n;i++){const a=hash(i*3.1+l.cx)*TAU,d=Math.sqrt(hash(i*7.7+l.cy))*l.R*.85;const x=l.cx+Math.cos(a)*d,y=l.cy+Math.sin(a)*d;if(waterAt(x,y)===1)LILY.push({x,y,r:16+hash(i)*10,rot:hash(i+5)*TAU,fl:hash(i+9)<.3})}}
})();
function blocked(x,y,air){if(x<90||y<90||x>W-90||y>H-90)return"edge";
 if(lavaAt(x,y))return"lava";
 if(Math.hypot(x-VOLC.x,(y-VOLC.y+20)*2.2)<VOLC.r+50)return"obj";
 for(const o of objsNear(x,y,60)){if(!o.r||(air&&(o.low||F.z>30)))continue;const dx=x-o.x,dy=(y-o.y)*1.4,rr=o.r*.85+6;if(dx*dx+dy*dy<rr*rr)return o.hurt?"thorn":"obj"}
 for(const b of BLD)if(Math.abs(x-b.x)<b.fw/2&&y>b.y-46&&y<b.y+8)return"bld";
 if(Math.hypot(x-WELL.x,(y-WELL.y)*1.3)<WELL.r+8)return"well";
 const c=lineNear(x,y,"cliff");if(c&&c.e<14)return"cliff";
 const ch=lineNear(x,y,"chasm");if(ch&&ch.e<-6&&!(air&&U("jump")>=2))return"chasm";
 if(waterAt(x,y)===2&&!U("swim"))return"river";
 if(!S.lamp&&x<1640&&biomeAt(x,y)==="wald")return"dark";
 if(BOSS.on&&Math.hypot(x-ARENA.x,(y-ARENA.y)*1.25)>ARENA.r)return"arena";
 return null}

// ================= Zeichnungen (Sprites) =================
const SPR={};function spr(key,w,h,draw){if(SPR[key])return SPR[key];const c=document.createElement("canvas"),s=2;c.width=w*s;c.height=h*s;const x=c.getContext("2d");x.scale(s,s);x.lineJoin="round";x.lineCap="round";draw(x,w,h);SPR[key]={c,w,h};return SPR[key]}
function blit(s,x,y,ax,ay,sc){sc=sc||1;X.drawImage(s.c,x-s.w*(ax==null?.5:ax)*sc,y-s.h*(ay==null?1:ay)*sc,s.w*sc,s.h*sc)}
function ink(lw){X.lineWidth=lw||3;X.strokeStyle=INK;X.lineJoin="round";X.lineCap="round"}
function shadow(x,cx,cy,rx,ry,a){x.fillStyle=`rgba(20,30,10,${a||.22})`;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,TAU);x.fill()}
function blobs(x,list,c0,c1,lw){x.strokeStyle=INK;x.lineWidth=lw||3;for(const[bx,by,r]of list){x.fillStyle=c0;x.beginPath();x.arc(bx,by,r,0,TAU);x.fill();x.stroke()}for(const[bx,by,r]of list){x.fillStyle=c0;x.beginPath();x.arc(bx,by,r-1.6,0,TAU);x.fill()}for(const[bx,by,r]of list){x.fillStyle=c1;x.beginPath();x.arc(bx-r*.22,by-r*.26,r*.6,0,TAU);x.fill()}}
function trunk(x,cx,base,h,w,col){x.fillStyle=col||"#6b4a2e";x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.moveTo(cx-w,base);x.quadraticCurveTo(cx-w*.5,base-h*.5,cx-w*.7,base-h);x.lineTo(cx+w*.7,base-h);x.quadraticCurveTo(cx+w*.5,base-h*.5,cx+w,base);x.closePath();x.fill();x.stroke();x.strokeStyle="rgba(0,0,0,.25)";x.lineWidth=1.5;x.beginPath();x.moveTo(cx-w*.2,base-4);x.lineTo(cx-w*.3,base-h*.8);x.stroke()}
const TREES={
 oak:s=>spr("oak"+s,190,230,(x,w,h)=>{const r=n=>hash(s*13+n),b=h-10;shadow(x,w/2+16,b,62,17);trunk(x,w/2,b,80,12);const L=[[0,-120,50],[-38,-100,38],[40,-102,40],[-16,-150,36],[22,-146,38]].map(([dx,dy,rr])=>[w/2+dx,b+dy,rr*(.9+r(dx+dy)*.2)]);blobs(x,L,["#4f9a3e","#57a040","#4a9238"][s%3],["#6ab64c","#74c052","#64b048"][s%3]);
  x.fillStyle="rgba(255,255,255,.2)";x.beginPath();x.arc(w/2-26,b-156,11,0,TAU);x.fill();if(r(5)<.45){x.fillStyle=r(6)<.5?"#e8463c":"#ffb43a";x.strokeStyle=INK;x.lineWidth=1.5;for(let k=0;k<5;k++){x.beginPath();x.arc(w/2-44+r(k+9)*88,b-160+r(k+3)*90,4.5,0,TAU);x.fill();x.stroke()}}}),
 birch:s=>spr("birch"+s,150,230,(x,w,h)=>{const b=h-10;shadow(x,w/2+12,b,44,13);x.fillStyle="#f2efe4";x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.moveTo(w/2-8,b);x.lineTo(w/2-6,b-120);x.lineTo(w/2+6,b-120);x.lineTo(w/2+8,b);x.closePath();x.fill();x.stroke();x.fillStyle=INK;for(let k=0;k<6;k++){x.fillRect(w/2-6+(k%2)*5,b-20-k*17,6,2.5)}
  blobs(x,[[w/2,b-150,34],[w/2-28,b-128,26],[w/2+28,b-130,27],[w/2,b-178,24]],"#8cc850","#aedc6a")}),
 dark:s=>spr("dark"+s,230,290,(x,w,h)=>{const b=h-10;shadow(x,w/2+20,b,80,22,.3);trunk(x,w/2,b,110,17,"#4a3424");x.fillStyle="#3a281a";x.beginPath();x.moveTo(w/2-17,b);x.quadraticCurveTo(w/2-34,b+2,w/2-40,b-2);x.lineTo(w/2-14,b-14);x.fill();x.beginPath();x.moveTo(w/2+17,b);x.quadraticCurveTo(w/2+34,b+2,w/2+40,b-2);x.lineTo(w/2+14,b-14);x.fill();
  const L=[[0,-170,62],[-50,-140,46],[52,-142,48],[-22,-214,44],[30,-206,44],[-64,-186,30],[66,-184,32]].map(([dx,dy,rr])=>[w/2+dx,b+dy,rr]);blobs(x,L,"#2c5a36","#3a6e42",3.2);x.fillStyle="rgba(120,200,140,.12)";x.beginPath();x.arc(w/2-30,b-220,16,0,TAU);x.fill()}),
 pine:s=>spr("pine"+s,150,240,(x,w,h)=>{const b=h-10;shadow(x,w/2+14,b,46,13);x.fillStyle="#5a3a22";x.strokeStyle=INK;x.lineWidth=3;x.fillRect(w/2-7,b-40,14,40);x.strokeRect(w/2-7,b-40,14,40);const cs=["#2f7a4a","#3a8a52"];for(let k=0;k<4;k++){const y=b-30-k*42,ww=62-k*12;x.fillStyle=cs[k%2];x.beginPath();x.moveTo(w/2-ww,y);x.quadraticCurveTo(w/2,y-14,w/2+ww,y);x.lineTo(w/2,y-70);x.closePath();x.fill();x.stroke();x.fillStyle="rgba(255,255,255,.12)";x.beginPath();x.moveTo(w/2-4,y-62);x.lineTo(w/2-ww*.5,y-6);x.lineTo(w/2-ww*.3,y-4);x.closePath();x.fill()}}),
 snowpine:s=>spr("spine"+s,150,240,(x,w,h)=>{const b=h-10;shadow(x,w/2+14,b,46,13);x.fillStyle="#5a3a22";x.strokeStyle=INK;x.lineWidth=3;x.fillRect(w/2-7,b-40,14,40);x.strokeRect(w/2-7,b-40,14,40);for(let k=0;k<4;k++){const y=b-30-k*42,ww=62-k*12;x.fillStyle=k%2?"#2f6a52":"#3a7a5c";x.beginPath();x.moveTo(w/2-ww,y);x.quadraticCurveTo(w/2,y-14,w/2+ww,y);x.lineTo(w/2,y-70);x.closePath();x.fill();x.stroke();
  x.fillStyle="#f4f8ff";x.beginPath();x.moveTo(w/2,y-70);x.lineTo(w/2-ww*.42,y-28);x.quadraticCurveTo(w/2-ww*.2,y-20,w/2-ww*.05,y-30);x.quadraticCurveTo(w/2+ww*.15,y-18,w/2+ww*.42,y-28);x.closePath();x.fill();x.lineWidth=2;x.stroke();x.lineWidth=3}}),
 willow:s=>spr("willow"+s,210,230,(x,w,h)=>{const b=h-10;shadow(x,w/2+16,b,70,18);trunk(x,w/2,b,86,13,"#5e4632");blobs(x,[[w/2,b-130,56],[w/2-46,b-110,40],[w/2+46,b-112,42]],"#5a9a4a","#78b860");x.strokeStyle="#4a8a3e";x.lineWidth=3;for(let k=0;k<16;k++){const xx=w/2-80+k*10.6,top=b-118+Math.abs(k-7.5)*3;x.beginPath();x.moveTo(xx,top);x.quadraticCurveTo(xx+4,top+40,xx-2,top+70+hash(k+s)*24);x.stroke()}x.strokeStyle="#88c068";x.lineWidth=1.6;for(let k=0;k<16;k+=2){const xx=w/2-78+k*10.6,top=b-116+Math.abs(k-7.5)*3;x.beginPath();x.moveTo(xx,top);x.quadraticCurveTo(xx+4,top+36,xx,top+60);x.stroke()}}),
 bush:s=>spr("bush"+s,110,80,(x,w,h)=>{const b=h-6;shadow(x,w/2+8,b,46,10);blobs(x,[[w/2-26,b-20,22],[w/2,b-32,27],[w/2+26,b-20,22]],s%2?"#4f9a3e":"#3f8a40",s%2?"#68b84c":"#58a850");if(s%3===0){x.fillStyle="#e2463c";x.strokeStyle=INK;x.lineWidth=1.3;for(let k=0;k<6;k++){x.beginPath();x.arc(w/2-30+hash(k+s)*60,b-38+hash(k*3+s)*26,3.5,0,TAU);x.fill();x.stroke()}}}),
 thorn:s=>spr("thorn"+s,100,80,(x,w,h)=>{const b=h-6;shadow(x,w/2+6,b,40,9);x.fillStyle="#5a8a3a";x.strokeStyle=INK;x.lineWidth=2.6;x.beginPath();for(let k=0;k<=14;k++){const a=Math.PI+k/14*Math.PI,r=k%2?34:22;x.lineTo(w/2+Math.cos(a)*r*1.1,b-8+Math.sin(a)*r)}x.closePath();x.fill();x.stroke();for(const[dx,dy]of[[-16,-36],[2,-44],[18,-34]]){x.fillStyle="#9a6ae0";x.beginPath();x.arc(w/2+dx,b+dy,7,0,TAU);x.fill();x.stroke();x.fillStyle="#c8a0ff";x.beginPath();x.arc(w/2+dx-2,b+dy-2,2.5,0,TAU);x.fill()}}),
 rock:(s,big,snow)=>spr("rock"+s+(big?"b":"")+(snow?"s":""),big?120:70,big?90:50,(x,w,h)=>{const b=h-6,R=big?46:24;shadow(x,w/2+8,b,R*1.05,R*.3);const g=x.createLinearGradient(0,b-R*1.5,0,b);g.addColorStop(0,"#b8b4a8");g.addColorStop(1,"#7a7468");x.fillStyle=g;x.strokeStyle=INK;x.lineWidth=3;x.beginPath();
  for(let k=0;k<=10;k++){const a=Math.PI+k/10*Math.PI,r=R*(.85+hash(k+s*5)*.3);x.lineTo(w/2+Math.cos(a)*r,b-4+Math.sin(a)*r*.9)}x.closePath();x.fill();x.stroke();x.fillStyle="rgba(255,255,255,.25)";x.beginPath();x.ellipse(w/2-R*.35,b-R*.65,R*.3,R*.14,-.4,0,TAU);x.fill();
  if(snow){x.fillStyle="#f4f8ff";x.beginPath();x.ellipse(w/2-2,b-R*.82,R*.62,R*.22,0,0,TAU);x.fill();x.lineWidth=2;x.stroke()}else if(s%2){x.fillStyle="#6a9a4a";x.beginPath();x.ellipse(w/2+R*.25,b-R*.78,R*.32,R*.12,.2,0,TAU);x.fill()}}),
 flowers:s=>spr("fl"+s,64,46,(x,w,h)=>{const b=h-4,cols=[["#ff6a8a","#ffd75a"],["#ffffff","#ffd75a"],["#b088ff","#fff2d2"],["#ffb43a","#e2463c"],["#6ab8ff","#ffffff"],["#ff86a8","#fff"]][s%6];x.strokeStyle="#3f8f2e";x.lineWidth=2;for(let k=0;k<6;k++){const fx=8+k*9+hash(k+s)*4,fy=b-12-hash(k*3+s)*18;x.beginPath();x.moveTo(fx,b);x.quadraticCurveTo(fx-3,(b+fy)/2,fx,fy);x.stroke()}
  for(let k=0;k<6;k++){const fx=8+k*9+hash(k+s)*4,fy=b-12-hash(k*3+s)*18;x.fillStyle=cols[0];for(let p=0;p<5;p++){const a=p/5*TAU;x.beginPath();x.arc(fx+Math.cos(a)*3.6,fy+Math.sin(a)*3.6,2.8,0,TAU);x.fill()}x.fillStyle=cols[1];x.beginPath();x.arc(fx,fy,2,0,TAU);x.fill()}}),
 reed:s=>spr("reed"+s,60,80,(x,w,h)=>{const b=h-4;for(let k=0;k<5;k++){const fx=10+k*10,top=b-40-hash(k+s)*30,sw=(hash(k*2+s)-.5)*10;x.strokeStyle="#4f8a3a";x.lineWidth=3;x.beginPath();x.moveTo(fx,b);x.quadraticCurveTo(fx+sw*.4,(b+top)/2,fx+sw,top);x.stroke();if(k%2===0){x.fillStyle="#6b4a2e";x.strokeStyle=INK;x.lineWidth=1.5;x.beginPath();x.ellipse(fx+sw,top+8,3.5,9,0,0,TAU);x.fill();x.stroke()}}}),
 mush:s=>spr("mush"+s,70,56,(x,w,h)=>{const b=h-4;for(const[dx,sz,c]of[[-14,1,"#7ae8ff"],[6,.75,s%2?"#b088ff":"#8be06a"],[20,.55,"#7ae8ff"]]){x.fillStyle="#f3e6c8";x.strokeStyle=INK;x.lineWidth=2;x.fillRect(w/2+dx-3,b-20*sz,6,20*sz);x.strokeRect(w/2+dx-3,b-20*sz,6,20*sz);x.fillStyle=c;x.beginPath();x.ellipse(w/2+dx,b-20*sz,14*sz,9*sz,0,Math.PI,0);x.closePath();x.fill();x.stroke();x.fillStyle="rgba(255,255,255,.6)";x.beginPath();x.arc(w/2+dx-4*sz,b-25*sz,2.4*sz,0,TAU);x.fill()}}),
 stump:s=>spr("stump"+s,70,56,(x,w,h)=>{const b=h-6;shadow(x,w/2+6,b,26,7);x.fillStyle="#7a5234";x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.moveTo(w/2-22,b);x.lineTo(w/2-19,b-24);x.lineTo(w/2+19,b-24);x.lineTo(w/2+22,b);x.closePath();x.fill();x.stroke();x.fillStyle="#c8925a";x.beginPath();x.ellipse(w/2,b-24,19,7,0,0,TAU);x.fill();x.stroke();x.strokeStyle="rgba(90,50,20,.5)";x.lineWidth=1.5;x.beginPath();x.ellipse(w/2,b-24,10,3.5,0,0,TAU);x.stroke()}),
 lantern:()=>spr("lantern",40,110,(x,w,h)=>{const b=h-4;shadow(x,w/2+5,b,10,3.5);x.fillStyle="#3a2a1e";x.strokeStyle=INK;x.lineWidth=2.5;x.fillRect(w/2-3,b-80,6,80);x.strokeRect(w/2-3,b-80,6,80);x.fillStyle="#2a1e14";x.beginPath();x.moveTo(w/2-11,b-82);x.lineTo(w/2+11,b-82);x.lineTo(w/2+7,b-90);x.lineTo(w/2-7,b-90);x.closePath();x.fill();x.stroke();x.fillStyle="#ffd75a";x.beginPath();x.moveTo(w/2-9,b-80);x.lineTo(w/2+9,b-80);x.lineTo(w/2+7,b-64);x.lineTo(w/2-7,b-64);x.closePath();x.fill();x.stroke();x.fillStyle="#fff6c0";x.fillRect(w/2-3,b-77,6,10)}),
 stone:s=>spr("stone"+s,60,90,(x,w,h)=>{const b=h-4;shadow(x,w/2+6,b,20,6);const g=x.createLinearGradient(w/2-16,0,w/2+16,0);g.addColorStop(0,"#9a96a0");g.addColorStop(1,"#6a6670");x.fillStyle=g;x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.moveTo(w/2-16,b);x.lineTo(w/2-14,b-56-hash(s)*14);x.quadraticCurveTo(w/2,b-72-hash(s)*14,w/2+14,b-58-hash(s)*14);x.lineTo(w/2+17,b);x.closePath();x.fill();x.stroke();x.strokeStyle="rgba(140,220,255,.55)";x.lineWidth=2;x.beginPath();x.moveTo(w/2-5,b-40);x.lineTo(w/2+4,b-30);x.lineTo(w/2-3,b-20);x.stroke()}),
 bigrock:()=>spr("bigrock",190,140,(x,w,h)=>{const b=h-8;shadow(x,w/2+10,b,84,18);const g=x.createLinearGradient(0,b-120,0,b);g.addColorStop(0,"#c0bcb0");g.addColorStop(1,"#77716a");x.fillStyle=g;x.strokeStyle=INK;x.lineWidth=3.5;x.beginPath();x.moveTo(w/2-82,b);x.quadraticCurveTo(w/2-90,b-70,w/2-40,b-112);x.quadraticCurveTo(w/2+20,b-138,w/2+66,b-90);x.quadraticCurveTo(w/2+94,b-40,w/2+80,b);x.closePath();x.fill();x.stroke();x.strokeStyle="rgba(60,50,40,.35)";x.lineWidth=2;x.beginPath();x.moveTo(w/2-30,b-100);x.lineTo(w/2-10,b-60);x.lineTo(w/2-24,b-20);x.moveTo(w/2+40,b-80);x.lineTo(w/2+30,b-40);x.stroke();x.fillStyle="rgba(255,255,255,.22)";x.beginPath();x.ellipse(w/2-30,b-96,24,9,-.4,0,TAU);x.fill()}),
 throne:()=>spr("throne",120,150,(x,w,h)=>{const b=h-6;shadow(x,w/2+8,b,48,11);x.fillStyle="#a8a4b8";x.strokeStyle=INK;x.lineWidth=3;x.fillRect(w/2-44,b-50,88,50);x.strokeRect(w/2-44,b-50,88,50);x.beginPath();x.moveTo(w/2-38,b-50);x.lineTo(w/2-38,b-118);x.quadraticCurveTo(w/2,b-140,w/2+38,b-118);x.lineTo(w/2+38,b-50);x.closePath();x.fill();x.stroke();x.fillStyle="#c84a6a";x.fillRect(w/2-30,b-66,60,16);x.strokeRect(w/2-30,b-66,60,16);
  x.fillStyle="#ffc93c";x.beginPath();x.moveTo(w/2-16,b-96);x.lineTo(w/2-18,b-114);x.lineTo(w/2-8,b-104);x.lineTo(w/2,b-120);x.lineTo(w/2+8,b-104);x.lineTo(w/2+18,b-114);x.lineTo(w/2+16,b-96);x.closePath();x.fill();x.stroke()}),
 nesttree:()=>spr("nesttree",150,200,(x,w,h)=>{const b=h-8;shadow(x,w/2+10,b,40,10);trunk(x,w/2,b,120,14,"#6a4a32");x.strokeStyle=INK;x.lineWidth=7;x.beginPath();x.moveTo(w/2+4,b-80);x.quadraticCurveTo(w/2+36,b-96,w/2+54,b-128);x.moveTo(w/2-4,b-60);x.quadraticCurveTo(w/2-36,b-74,w/2-52,b-104);x.stroke();x.strokeStyle="#6a4a32";x.lineWidth=4;x.stroke();
  x.fillStyle="#9a6a3a";x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.ellipse(w/2,b-124,46,14,0,0,TAU);x.fill();x.stroke();x.strokeStyle="#6a4422";x.lineWidth=2;for(let k=0;k<9;k++){x.beginPath();x.moveTo(w/2-42+k*10,b-122+(k%2?-4:6));x.lineTo(w/2-32+k*10,b-122+(k%2?8:-6));x.stroke()}}),
 lodge:()=>spr("lodge",200,130,(x,w,h)=>{const b=h-8;shadow(x,w/2+10,b,88,16);x.strokeStyle=INK;x.lineWidth=3;x.fillStyle="#8a6038";x.beginPath();x.moveTo(w/2-90,b);x.quadraticCurveTo(w/2-70,b-110,w/2,b-112);x.quadraticCurveTo(w/2+70,b-110,w/2+90,b);x.closePath();x.fill();x.stroke();x.strokeStyle="#5a3a20";x.lineWidth=4;for(let k=0;k<22;k++){const a=hash(k*3)*Math.PI,r=30+hash(k)*50;const cx=w/2+Math.cos(Math.PI+a)*r,cy=b-10-Math.sin(a)*r*1.1;x.beginPath();x.moveTo(cx-14,cy+3);x.lineTo(cx+14,cy-3);x.stroke()}
  x.fillStyle="#2a1a10";x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.ellipse(w/2,b-4,22,26,0,Math.PI,0);x.closePath();x.fill();x.stroke()})};
function bSpr(id){if(id.startsWith("w_"))return shrineSpr(id.slice(2));if(id==="altar")return altarSpr();if(id==="heim")return heimSpr();if(id==="pilz")return pilzSpr();if(id==="stern")return sternSpr();if(id==="biber")return TREES.lodge();if(id==="kontor")return kontorSpr();if(id==="schmiede")return schmiedeSpr();if(id==="orakel")return orakelSpr();if(id==="arena")return arenaSpr();if(id==="runen")return runenSpr();if(id==="verlies")return verliesSpr();return hutSpr(id)}

// ================= Neue Gebiete: Zeichnungen =================
function lavaGrad(x,cx,cy,r){const g=x.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,"#fff3a0");g.addColorStop(.35,"#ffb23a");g.addColorStop(.75,"#ff6a1e");g.addColorStop(1,"#c8321a");return g}
Object.assign(TREES,{
 autumn:s=>spr("aut"+s,190,230,(x,w,h)=>{const r=n=>hash(s*17+n),b=h-10;shadow(x,w/2+16,b,62,17);trunk(x,w/2,b,82,12,"#6a4630");const P=[["#e0782a","#f4a04a"],["#d4482e","#ee6e48"],["#e8b830","#f8d860"],["#c86a2a","#e8904a"],["#b84030","#d86448"]][s%5];
  const L=[[0,-120,50],[-38,-100,38],[40,-102,40],[-16,-150,36],[22,-146,38]].map(([dx,dy,rr])=>[w/2+dx,b+dy,rr*(.9+r(dx+dy)*.2)]);blobs(x,L,P[0],P[1]);
  x.fillStyle="rgba(255,255,255,.2)";x.beginPath();x.arc(w/2-26,b-156,11,0,TAU);x.fill();
  for(let k=0;k<7;k++){x.fillStyle=k%2?P[1]:"#f6c050";x.save();x.translate(w/2-60+r(k+30)*120,b-4+r(k+40)*6);x.rotate(r(k)*3);x.beginPath();x.ellipse(0,0,6,3,0,0,TAU);x.fill();x.restore()}}),
 leafpile:s=>spr("lp"+s,90,44,(x,w,h)=>{const b=h-4;shadow(x,w/2+4,b,38,8,.15);const C=["#e0782a","#d4482e","#e8b830","#c86a2a"];for(let k=0;k<22;k++){const a=hash(k+s*9)*Math.PI,rr=hash(k*3+s)*30;x.fillStyle=C[k%4];x.strokeStyle="rgba(60,30,10,.5)";x.lineWidth=1;x.save();x.translate(w/2+Math.cos(a)*rr*1.2,b-6-Math.sin(a)*rr*.45);x.rotate(hash(k*5)*6);x.beginPath();x.ellipse(0,0,7,3.6,0,0,TAU);x.fill();x.stroke();x.restore()}}),
 crystal:s=>spr("cry"+s,96,120,(x,w,h)=>{const b=h-6;shadow(x,w/2+6,b,34,9,.2);const P=[["#b48cff","#e2d0ff","#7a54d8"],["#6adcff","#d2f6ff","#2e9ad0"],["#ff8ad0","#ffd4ef","#d0509a"]][s%3];
  const pr=(cx,hh,ww,lean)=>{x.save();x.translate(cx,b);x.rotate(lean);x.fillStyle=P[0];x.strokeStyle=INK;x.lineWidth=2.6;x.beginPath();x.moveTo(-ww,0);x.lineTo(-ww,-hh);x.lineTo(0,-hh-ww*1.4);x.lineTo(ww,-hh);x.lineTo(ww,0);x.closePath();x.fill();x.stroke();
   x.fillStyle=P[2];x.beginPath();x.moveTo(ww*.15,0);x.lineTo(ww*.15,-hh);x.lineTo(0,-hh-ww*1.4);x.lineTo(ww,-hh);x.lineTo(ww,0);x.closePath();x.fill();x.fillStyle=P[1];x.globalAlpha=.8;x.beginPath();x.moveTo(-ww*.7,-4);x.lineTo(-ww*.7,-hh+4);x.lineTo(-ww*.35,-hh+2);x.lineTo(-ww*.35,-6);x.closePath();x.fill();x.globalAlpha=1;x.strokeStyle=INK;x.lineWidth=2.6;x.beginPath();x.moveTo(-ww,0);x.lineTo(-ww,-hh);x.lineTo(0,-hh-ww*1.4);x.lineTo(ww,-hh);x.lineTo(ww,0);x.stroke();x.restore()};
  pr(w/2-20,40+hash(s)*14,9,-.32);pr(w/2+22,34+hash(s+1)*12,8,.36);pr(w/2,62+hash(s+2)*18,12,.02);x.fillStyle="#fff";x.globalAlpha=.9;x.beginPath();x.arc(w/2-4,b-70,2.5,0,TAU);x.fill();x.globalAlpha=1}),
 glowcry:s=>spr("gcry"+s,80,96,(x,w,h)=>{const b=h-6;const g=x.createRadialGradient(w/2,b-36,2,w/2,b-36,40);g.addColorStop(0,"rgba(190,240,255,.7)");g.addColorStop(1,"rgba(190,240,255,0)");x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle="#bff4ff";x.strokeStyle=INK;x.lineWidth=2.5;x.beginPath();x.moveTo(w/2-10,b);x.lineTo(w/2-12,b-46);x.lineTo(w/2,b-70);x.lineTo(w/2+12,b-46);x.lineTo(w/2+10,b);x.closePath();x.fill();x.stroke();x.fillStyle="#7ad8f8";x.beginPath();x.moveTo(w/2+1,b);x.lineTo(w/2+1,b-60);x.lineTo(w/2+12,b-46);x.lineTo(w/2+10,b);x.closePath();x.fill();x.fillStyle="#fff";x.fillRect(w/2-7,b-44,3,30)}),
 gmush:s=>spr("gm"+s,190,220,(x,w,h)=>{const b=h-8;shadow(x,w/2+14,b,56,15,.28);const P=[["#3ac0b0","#7ae8d8","#1e7a74"],["#9a6ae0","#c8a0ff","#5e3a9a"],["#e86a8a","#ff9ab4","#a43a5a"]][s%3];
  x.fillStyle="#f0e4c8";x.strokeStyle=INK;x.lineWidth=3.2;x.beginPath();x.moveTo(w/2-20,b);x.quadraticCurveTo(w/2-10,b-60,w/2-14,b-120);x.lineTo(w/2+14,b-120);x.quadraticCurveTo(w/2+10,b-60,w/2+22,b);x.closePath();x.fill();x.stroke();x.fillStyle="rgba(150,120,80,.25)";x.fillRect(w/2+2,b-118,8,112);
  // Lamellen leuchten
  x.fillStyle=P[1];x.globalAlpha=.85;x.beginPath();x.ellipse(w/2,b-122,76,16,0,0,TAU);x.fill();x.globalAlpha=1;x.strokeStyle=P[2];x.lineWidth=1.5;for(let k=-6;k<=6;k++){x.beginPath();x.moveTo(w/2,b-120);x.lineTo(w/2+k*11,b-112+Math.abs(k));x.stroke()}
  x.fillStyle=P[0];x.strokeStyle=INK;x.lineWidth=3.4;x.beginPath();x.moveTo(w/2-84,b-122);x.bezierCurveTo(w/2-86,b-214,w/2+86,b-214,w/2+84,b-122);x.quadraticCurveTo(w/2,b-108,w/2-84,b-122);x.closePath();x.fill();x.stroke();
  x.fillStyle="rgba(255,255,255,.25)";x.beginPath();x.ellipse(w/2-30,b-178,24,9,-.4,0,TAU);x.fill();x.fillStyle="#fff8e8";x.lineWidth=2;for(const[dx,dy,r]of[[-52,-142,8],[-14,-176,10],[30,-162,8],[58,-138,6],[8,-140,5]]){x.beginPath();x.arc(w/2+dx,b+dy,r,0,TAU);x.fill();x.stroke()}
  for(const[dx,sz]of[[-46,.5],[42,.42]]){x.fillStyle="#f0e4c8";x.fillRect(w/2+dx-3,b-16*sz*2,6,16*sz*2);x.strokeRect(w/2+dx-3,b-16*sz*2,6,16*sz*2);x.fillStyle=P[0];x.beginPath();x.ellipse(w/2+dx,b-32*sz,20*sz,13*sz,0,Math.PI,0);x.closePath();x.fill();x.stroke()}}),
 palm:s=>spr("palm"+s,190,260,(x,w,h)=>{const b=h-8,lean=(s%2?1:-1)*(16+hash(s)*14);shadow(x,w/2+30,b,48,12,.2);
  const tx=w/2+lean,ty=b-170;for(let k=0;k<9;k++){const t0=k/9,t1=(k+1)/9;const p=t=>[w/2+lean*t*t,b-170*t];const[a0,b0]=p(t0),[a1,b1]=p(t1);x.fillStyle=k%2?"#a87a4a":"#946a3e";x.strokeStyle=INK;x.lineWidth=2.6;x.beginPath();x.moveTo(a0-11+k*.5,b0);x.lineTo(a1-10+k*.5,b1+2);x.lineTo(a1+10-k*.5,b1+2);x.lineTo(a0+11-k*.5,b0);x.closePath();x.fill();x.stroke()}
  x.fillStyle="#6a4a2a";for(const[dx,dy]of[[-8,6],[8,8],[0,12]]){x.beginPath();x.arc(tx+dx,ty+dy,8,0,TAU);x.fill();x.stroke()}
  const fr=[[-1.1,70],[-.5,78],[.15,74],[.8,76],[1.5,66],[2.6,58],[-2.3,58]];for(const[a,L]of fr){const ex=tx+Math.cos(a-Math.PI/2)*L,ey=ty+Math.sin(a-Math.PI/2)*L*.6+26;x.fillStyle=a>2||a<-2?"#3f8a3e":"#56a848";x.strokeStyle=INK;x.lineWidth=2.6;x.beginPath();x.moveTo(tx,ty);x.quadraticCurveTo((tx+ex)/2+Math.sin(a)*8,(ty+ey)/2-26,ex,ey);x.quadraticCurveTo((tx+ex)/2-Math.sin(a)*6,(ty+ey)/2-4,tx,ty);x.closePath();x.fill();x.stroke();x.strokeStyle="rgba(20,60,20,.5)";x.lineWidth=1.4;x.beginPath();x.moveTo(tx,ty);x.quadraticCurveTo((tx+ex)/2,(ty+ey)/2-15,ex,ey);x.stroke()}}),
 shell:s=>spr("sh"+s,56,38,(x,w,h)=>{const b=h-6;x.strokeStyle=INK;x.lineWidth=2;if(s%2){x.fillStyle=["#ff9a7a","#ffd0a0","#f6e0c8"][s%3];x.beginPath();x.moveTo(w/2-14,b);x.quadraticCurveTo(w/2-16,b-20,w/2,b-22);x.quadraticCurveTo(w/2+16,b-20,w/2+14,b);x.closePath();x.fill();x.stroke();x.strokeStyle="rgba(140,70,50,.6)";x.lineWidth=1.3;for(let k=-2;k<=2;k++){x.beginPath();x.moveTo(w/2,b-1);x.lineTo(w/2+k*6,b-19+Math.abs(k)*2);x.stroke()}}
  else{x.fillStyle="#ff8a5a";x.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k/10*TAU,r=k%2?5:13;x.lineTo(w/2+Math.cos(a)*r,b-10+Math.sin(a)*r*.75)}x.closePath();x.fill();x.stroke();x.fillStyle="#ffd0a0";for(let k=0;k<5;k++){const a=-Math.PI/2+k/5*TAU;x.beginPath();x.arc(w/2+Math.cos(a)*6,b-10+Math.sin(a)*4.5,1.4,0,TAU);x.fill()}}}),
 dune:s=>spr("dn"+s,120,54,(x,w,h)=>{const b=h-4;x.fillStyle="#d8c084";x.beginPath();x.ellipse(w/2,b-4,54,14,0,Math.PI,0);x.fill();x.fillStyle="#efdcaa";x.beginPath();x.ellipse(w/2-10,b-8,36,8,0,Math.PI,0);x.fill();x.strokeStyle="#8aa04a";x.lineWidth=2;for(let k=0;k<7;k++){const fx=w/2-30+k*10+hash(k+s)*4,hh=12+hash(k*2+s)*16;x.beginPath();x.moveTo(fx,b-10);x.quadraticCurveTo(fx+3,b-10-hh*.6,fx+(k%2?6:-5),b-10-hh);x.stroke()}}),
 deadtree:s=>spr("dt"+s,150,210,(x,w,h)=>{const b=h-8;shadow(x,w/2+10,b,40,10,.25);x.strokeStyle=INK;x.lineCap="round";const br=(x0,y0,a,L,wd,d)=>{const x1=x0+Math.cos(a)*L,y1=y0+Math.sin(a)*L;x.strokeStyle=INK;x.lineWidth=wd+3;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.strokeStyle="#3a2c28";x.lineWidth=wd;x.stroke();if(d>0){br(x1,y1,a-.5-hash(d+s)*.2,L*.62,wd*.6,d-1);br(x1,y1,a+.45+hash(d*3+s)*.2,L*.58,wd*.6,d-1)}else{x.fillStyle="#ff8a3a";x.beginPath();x.arc(x1,y1,2.2,0,TAU);x.fill()}};
  br(w/2,b,-Math.PI/2,82,14,3);x.fillStyle="rgba(255,120,40,.85)";for(let k=0;k<4;k++){x.beginPath();x.ellipse(w/2-4+hash(k+s)*8,b-12-k*18,2,4,0,0,TAU);x.fill()}}),
 lavarock:s=>spr("lr"+s,100,76,(x,w,h)=>{const b=h-6,R=30+hash(s)*8;shadow(x,w/2+6,b,R*1.05,R*.3,.3);const g=x.createLinearGradient(0,b-R*1.5,0,b);g.addColorStop(0,"#5a4a4c");g.addColorStop(1,"#2c2226");x.fillStyle=g;x.strokeStyle=INK;x.lineWidth=3;x.beginPath();
  for(let k=0;k<=10;k++){const a=Math.PI+k/10*Math.PI,r=R*(.8+hash(k+s*5)*.35);x.lineTo(w/2+Math.cos(a)*r,b-4+Math.sin(a)*r*.85)}x.closePath();x.fill();x.stroke();x.strokeStyle="#ff7a2a";x.lineWidth=2.4;x.beginPath();x.moveTo(w/2-R*.5,b-R*.5);x.lineTo(w/2-R*.15,b-R*.25);x.lineTo(w/2-R*.2,b-6);x.moveTo(w/2+R*.1,b-R*.75);x.lineTo(w/2+R*.35,b-R*.4);x.stroke();x.strokeStyle="#ffe08a";x.lineWidth=1;x.stroke();x.fillStyle="rgba(255,255,255,.14)";x.beginPath();x.ellipse(w/2-R*.35,b-R*.62,R*.28,R*.1,-.4,0,TAU);x.fill()}),
 ember:s=>spr("em"+s,70,44,(x,w,h)=>{const b=h-6;const g=x.createRadialGradient(w/2,b-6,1,w/2,b-6,26);g.addColorStop(0,"rgba(255,170,60,.7)");g.addColorStop(1,"rgba(255,90,30,0)");x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle="#2c2226";x.strokeStyle=INK;x.lineWidth=2.4;x.beginPath();x.ellipse(w/2,b-4,22,9,0,0,TAU);x.fill();x.stroke();x.fillStyle=lavaGrad(x,w/2,b-5,14);x.beginPath();x.ellipse(w/2,b-5,13,5,0,0,TAU);x.fill()}),
 bottle:()=>spr("bottle",70,46,(x,w,h)=>{const b=h-6;shadow(x,w/2+4,b,24,6,.2);x.save();x.translate(w/2,b-10);x.rotate(-.35);x.fillStyle="rgba(120,200,170,.85)";x.strokeStyle=INK;x.lineWidth=2.4;x.beginPath();x.roundRect?x.roundRect(-20,-9,32,18,7):x.rect(-20,-9,32,18);x.fill();x.stroke();x.fillRect(12,-4,10,8);x.strokeRect(12,-4,10,8);x.fillStyle="#a8743f";x.fillRect(21,-4,5,8);x.strokeRect(21,-4,5,8);x.fillStyle="#fff6dc";x.fillRect(-14,-5,20,10);x.strokeStyle="#c0392b";x.lineWidth=1.5;x.beginPath();x.moveTo(-4,-5);x.lineTo(-4,5);x.stroke();x.fillStyle="rgba(255,255,255,.55)";x.fillRect(-16,-7,26,3);x.restore()}),
 volcano:()=>spr("volcano",460,380,(x,w,h)=>{const b=h-16;shadow(x,w/2+20,b,210,40,.3);x.strokeStyle=INK;x.lineWidth=4;
  const g=x.createLinearGradient(w/2-200,0,w/2+200,0);g.addColorStop(0,"#4a3a3a");g.addColorStop(.45,"#6e5856");g.addColorStop(1,"#3a2c2c");x.fillStyle=g;x.beginPath();x.moveTo(w/2-210,b);x.bezierCurveTo(w/2-140,b-60,w/2-90,b-220,w/2-62,b-292);x.quadraticCurveTo(w/2,b-306,w/2+62,b-292);x.bezierCurveTo(w/2+90,b-220,w/2+140,b-60,w/2+210,b);x.quadraticCurveTo(w/2,b+20,w/2-210,b);x.closePath();x.fill();x.stroke();
  // Grate
  x.strokeStyle="rgba(20,10,10,.35)";x.lineWidth=3;for(const dx of[-120,-60,40,110]){x.beginPath();x.moveTo(w/2+dx*.35,b-270);x.quadraticCurveTo(w/2+dx*.7,b-150,w/2+dx*1.25,b-10);x.stroke()}
  // Lavaströme
  for(const[dx,c]of[[-28,1],[34,.8]]){x.strokeStyle=INK;x.lineWidth=16;x.beginPath();x.moveTo(w/2+dx*.4,b-292);x.bezierCurveTo(w/2+dx*1.4,b-220,w/2+dx*.6,b-140,w/2+dx*2.6,b-40);x.stroke();x.strokeStyle="#ff6a1e";x.lineWidth=11;x.stroke();x.strokeStyle="#ffc04a";x.lineWidth=4;x.stroke()}
  // Krater
  x.fillStyle="#2a1e1e";x.strokeStyle=INK;x.lineWidth=4;x.beginPath();x.ellipse(w/2,b-294,64,17,0,0,TAU);x.fill();x.stroke();x.fillStyle=lavaGrad(x,w/2,b-292,56);x.beginPath();x.ellipse(w/2,b-292,52,11,0,0,TAU);x.fill();
  x.fillStyle="rgba(255,255,255,.1)";x.beginPath();x.ellipse(w/2-70,b-200,26,80,.25,0,TAU);x.fill();
  for(const[dx,r]of[[-180,22],[-150,14],[170,20],[140,12],[-60,10],[80,12]]){x.fillStyle="#3a2c2c";x.strokeStyle=INK;x.lineWidth=2.5;x.beginPath();x.ellipse(w/2+dx,b-r*.4,r,r*.7,0,Math.PI,0);x.closePath();x.fill();x.stroke()}})});
// ---------- Gebäude der neuen Gebiete ----------
function kontorSpr(){return spr("kontor",260,250,(x,w,h)=>{const b=h-6;shadow(x,w/2+14,b,120,20,.25);x.strokeStyle=INK;x.lineWidth=3.5;x.lineJoin="round";
 // Pfähle und Holzwand
 x.fillStyle="#b88a58";x.fillRect(w/2-96,b-130,192,128);x.strokeRect(w/2-96,b-130,192,128);x.strokeStyle="rgba(90,50,20,.45)";x.lineWidth=2;for(let k=1;k<8;k++){x.beginPath();x.moveTo(w/2-96,b-130+k*16);x.lineTo(w/2+96,b-130+k*16);x.stroke()}x.strokeStyle=INK;x.lineWidth=3.5;
 // Tresen-Öffnung
 x.fillStyle="#3a2414";x.fillRect(w/2-60,b-104,120,52);x.strokeRect(w/2-60,b-104,120,52);const lg=x.createLinearGradient(0,b-104,0,b-52);lg.addColorStop(0,"#ffcf7a");lg.addColorStop(1,"#a8622a");x.fillStyle=lg;x.globalAlpha=.55;x.fillRect(w/2-56,b-100,112,44);x.globalAlpha=1;
 x.fillStyle="#8a5a30";x.fillRect(w/2-70,b-56,140,12);x.strokeRect(w/2-70,b-56,140,12);
 // Strohdach
 x.fillStyle="#e2c060";x.beginPath();x.moveTo(w/2-122,b-122);x.lineTo(w/2,b-214);x.lineTo(w/2+122,b-122);x.quadraticCurveTo(w/2,b-108,w/2-122,b-122);x.closePath();x.fill();x.stroke();x.strokeStyle="rgba(140,100,30,.6)";x.lineWidth=2;for(let k=-10;k<=10;k++){x.beginPath();x.moveTo(w/2+k*3,b-208);x.lineTo(w/2+k*11.5,b-122+Math.abs(k)*.6);x.stroke()}
 x.strokeStyle=INK;x.lineWidth=3.5;x.fillStyle="#f2d478";x.beginPath();for(let k=0;k<=12;k++)x.lineTo(w/2-122+k*20.3,b-121+(k%2?8:0));x.lineTo(w/2+122,b-126);x.lineTo(w/2-122,b-126);x.closePath();x.fill();
 // Kisten davor
 const crate=(cx,cy,s,c1,c2)=>{x.fillStyle=c1;x.strokeStyle=INK;x.lineWidth=3;x.fillRect(cx-s,cy-s*1.4,s*2,s*1.4);x.strokeRect(cx-s,cy-s*1.4,s*2,s*1.4);x.fillStyle=c2;x.fillRect(cx-s,cy-s*.9,s*2,s*.3);x.strokeRect(cx-s,cy-s*.9,s*2,s*.3);x.fillStyle="#ffe08a";x.beginPath();x.arc(cx,cy-s*.75,s*.22,0,TAU);x.fill();x.stroke()};
 crate(w/2-104,b,18,"#a8743f","#6a4428");crate(w/2-74,b,16,"#b8c4d0","#6a7a8a");crate(w/2-92,b-25,14,"#ffd75a","#c08a1a");crate(w/2+98,b,19,"#9ad8f0","#4a8ab0");crate(w/2+80,b-27,13,"#ff8ad0","#a83a7a");
 // Schild
 x.fillStyle="#f6e6c0";x.fillRect(w/2-44,b-158,88,26);x.strokeRect(w/2-44,b-158,88,26);x.fillStyle="#6a4428";x.font="700 15px Fredoka, sans-serif";x.textAlign="center";x.fillText("KISTEN",w/2,b-140);
 // Laterne
 x.strokeStyle=INK;x.lineWidth=2;x.beginPath();x.moveTo(w/2+70,b-128);x.lineTo(w/2+70,b-112);x.stroke();x.fillStyle="#ffd75a";x.fillRect(w/2+64,b-112,12,14);x.strokeRect(w/2+64,b-112,12,14)})}
function schmiedeSpr(){return spr("schmiede",250,260,(x,w,h)=>{const b=h-6;shadow(x,w/2+14,b,116,20,.3);x.strokeStyle=INK;x.lineWidth=3.5;x.lineJoin="round";
 // Steinmauer
 x.fillStyle="#7a6e6a";x.fillRect(w/2-100,b-140,200,138);x.strokeRect(w/2-100,b-140,200,138);x.lineWidth=1.8;x.strokeStyle="rgba(30,20,20,.4)";for(let r=0;r<7;r++)for(let c=0;c<7;c++){const ox=(r%2)*14;x.strokeRect(w/2-100+c*28+ox-14,b-140+r*20,28,20)}x.strokeStyle=INK;x.lineWidth=3.5;x.strokeRect(w/2-100,b-140,200,138);
 // Esse mit Glut
 x.fillStyle="#2a1a16";x.beginPath();x.moveTo(w/2-46,b-2);x.lineTo(w/2-46,b-70);x.quadraticCurveTo(w/2,b-112,w/2+46,b-70);x.lineTo(w/2+46,b-2);x.closePath();x.fill();x.stroke();x.fillStyle=lavaGrad(x,w/2,b-30,50);x.beginPath();x.moveTo(w/2-36,b-4);x.lineTo(w/2-36,b-62);x.quadraticCurveTo(w/2,b-96,w/2+36,b-62);x.lineTo(w/2+36,b-4);x.closePath();x.fill();
 x.fillStyle="#2a1a16";for(let k=0;k<5;k++){x.beginPath();x.arc(w/2-24+k*12,b-8,6,0,TAU);x.fill()}
 // Schieferdach
 x.fillStyle="#3e3a48";x.beginPath();x.moveTo(w/2-118,b-134);x.lineTo(w/2-70,b-196);x.lineTo(w/2+70,b-196);x.lineTo(w/2+118,b-134);x.closePath();x.fill();x.stroke();x.strokeStyle="rgba(255,255,255,.12)";x.lineWidth=2;for(let k=1;k<4;k++){x.beginPath();x.moveTo(w/2-118+k*12,b-134-k*15.5);x.lineTo(w/2+118-k*12,b-134-k*15.5);x.stroke()}x.strokeStyle=INK;x.lineWidth=3.5;
 // Schornstein
 x.fillStyle="#6a5e5a";x.fillRect(w/2+40,b-238,32,52);x.strokeRect(w/2+40,b-238,32,52);x.fillStyle="#4a3e3a";x.fillRect(w/2+36,b-246,40,10);x.strokeRect(w/2+36,b-246,40,10);
 // Amboss
 x.fillStyle="#4a4a56";x.beginPath();x.moveTo(w/2+66,b-4);x.lineTo(w/2+72,b-24);x.lineTo(w/2+58,b-30);x.lineTo(w/2+58,b-40);x.lineTo(w/2+112,b-40);x.quadraticCurveTo(w/2+126,b-38,w/2+128,b-32);x.lineTo(w/2+100,b-30);x.lineTo(w/2+96,b-24);x.lineTo(w/2+102,b-4);x.closePath();x.fill();x.stroke();x.fillStyle="rgba(255,255,255,.25)";x.fillRect(w/2+62,b-39,40,3);
 // Schild mit Flamme
 x.fillStyle="#2a1a16";x.beginPath();x.arc(w/2-80,b-160,20,0,TAU);x.fill();x.stroke();x.fillStyle="#ff8a2a";x.beginPath();x.moveTo(w/2-80,b-174);x.quadraticCurveTo(w/2-66,b-158,w/2-74,b-148);x.quadraticCurveTo(w/2-80,b-152,w/2-86,b-148);x.quadraticCurveTo(w/2-94,b-160,w/2-80,b-174);x.fill();x.fillStyle="#ffe08a";x.beginPath();x.ellipse(w/2-80,b-154,4,6,0,0,TAU);x.fill()})}
function orakelSpr(){return spr("orakel",200,290,(x,w,h)=>{const b=h-6;shadow(x,w/2+10,b,80,16,.25);x.strokeStyle=INK;x.lineWidth=3.5;x.lineJoin="round";
 // Stufen
 for(let k=0;k<3;k++){x.fillStyle=k%2?"#a8a4b8":"#bcb8cc";x.fillRect(w/2-80+k*12,b-14-k*14,160-k*24,14);x.strokeRect(w/2-80+k*12,b-14-k*14,160-k*24,14)}
 // Säulen und Bogen
 x.fillStyle="#d4d0e4";for(const dx of[-46,34]){x.fillRect(w/2+dx,b-150,12,108);x.strokeRect(w/2+dx,b-150,12,108)}x.beginPath();x.moveTo(w/2-54,b-148);x.quadraticCurveTo(w/2,b-196,w/2+54,b-148);x.lineTo(w/2+54,b-140);x.quadraticCurveTo(w/2,b-184,w/2-54,b-140);x.closePath();x.fill();x.stroke();
 // schwebender Kristall
 const g=x.createRadialGradient(w/2,b-104,4,w/2,b-104,70);g.addColorStop(0,"rgba(200,170,255,.75)");g.addColorStop(1,"rgba(200,170,255,0)");x.fillStyle=g;x.fillRect(0,b-180,w,150);
 x.fillStyle="#b48cff";x.beginPath();x.moveTo(w/2,b-150);x.lineTo(w/2+22,b-108);x.lineTo(w/2,b-62);x.lineTo(w/2-22,b-108);x.closePath();x.fill();x.stroke();x.fillStyle="#7a54d8";x.beginPath();x.moveTo(w/2,b-150);x.lineTo(w/2+22,b-108);x.lineTo(w/2,b-62);x.closePath();x.fill();x.stroke();x.fillStyle="#efe4ff";x.beginPath();x.moveTo(w/2-4,b-138);x.lineTo(w/2-14,b-108);x.lineTo(w/2-8,b-106);x.closePath();x.fill();
 // Spitze
 x.fillStyle="#9a6ae0";x.beginPath();x.moveTo(w/2,b-262);x.lineTo(w/2+16,b-190);x.lineTo(w/2-16,b-190);x.closePath();x.fill();x.stroke();x.fillStyle="#6adcff";for(const[dx,dy]of[[-40,-176],[42,-172]]){x.beginPath();x.moveTo(w/2+dx,b+dy-22);x.lineTo(w/2+dx+7,b+dy);x.lineTo(w/2+dx-7,b+dy);x.closePath();x.fill();x.stroke()}})}

// ================= Neue Gebiete im Osten und Süden: Zeichnungen =================
Object.assign(TREES,{
 sakura:s=>spr("sak"+s,200,240,(x,w,h)=>{const r=n=>hash(s*23+n),b=h-10;shadow(x,w/2+16,b,64,17);
  // knorriger Stamm mit Ästen
  x.fillStyle="#5a3a34";x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.moveTo(w/2-12,b);x.quadraticCurveTo(w/2-2,b-50,w/2-16,b-90);x.lineTo(w/2-30,b-118);x.lineTo(w/2-20,b-122);x.lineTo(w/2-4,b-96);x.lineTo(w/2+18,b-124);x.lineTo(w/2+26,b-116);x.lineTo(w/2+6,b-84);x.quadraticCurveTo(w/2+10,b-40,w/2+12,b);x.closePath();x.fill();x.stroke();
  const P=[["#f4a8c8","#ffd0e4"],["#f8b8d0","#ffe4ee"],["#ec98bc","#ffc8de"]][s%3];const L=[[0,-140,48],[-44,-120,36],[46,-122,38],[-20,-170,34],[26,-166,36],[-56,-150,24],[60,-152,24]].map(([dx,dy,rr])=>[w/2+dx,b+dy,rr*(.88+r(dx-dy)*.24)]);blobs(x,L,P[0],P[1]);
  x.fillStyle="#fff";for(let k=0;k<26;k++){const px=w/2-70+r(k)*140,py=b-196+r(k+40)*110;x.globalAlpha=.6+r(k+7)*.4;x.beginPath();for(let p=0;p<5;p++){const a=p/5*TAU;x.ellipse(px+Math.cos(a)*2.6,py+Math.sin(a)*2.6,2.2,1.4,a,0,TAU)}x.fill()}x.globalAlpha=1;
  x.fillStyle="#f8b8d0";for(let k=0;k<8;k++){x.beginPath();x.ellipse(w/2-60+r(k+90)*130,b-4+r(k+60)*6,4,2.2,r(k)*3,0,TAU);x.fill()}}),
 bamboo:s=>spr("bam"+s,110,250,(x,w,h)=>{const b=h-8;shadow(x,w/2+8,b,36,10,.2);const n=3+s%2;for(let i=0;i<n;i++){const bx=w/2-22+i*(44/(n-1||1)),hh=170+hash(s*7+i)*60,lean=(hash(s+i*3)-.5)*14;
   x.strokeStyle=INK;x.lineWidth=3;const g=x.createLinearGradient(bx-6,0,bx+6,0);g.addColorStop(0,"#6aa83a");g.addColorStop(.5,"#9cd85a");g.addColorStop(1,"#5a9030");x.fillStyle=g;x.beginPath();x.moveTo(bx-6,b);x.lineTo(bx-6+lean,b-hh);x.lineTo(bx+6+lean,b-hh);x.lineTo(bx+6,b);x.closePath();x.fill();x.stroke();
   for(let y=b-26;y>b-hh+10;y-=30){const k=(b-y)/hh;x.strokeStyle="#3a6a20";x.lineWidth=2.4;x.beginPath();x.moveTo(bx-7+lean*k,y);x.lineTo(bx+7+lean*k,y);x.stroke();if(hash(y+i)<.45){const sd=hash(y*3+i)<.5?-1:1;x.fillStyle="#7cc04a";x.strokeStyle=INK;x.lineWidth=1.8;x.beginPath();x.moveTo(bx+lean*k,y);x.quadraticCurveTo(bx+sd*20+lean*k,y-14,bx+sd*36+lean*k,y-6);x.quadraticCurveTo(bx+sd*18+lean*k,y-2,bx+lean*k,y);x.fill();x.stroke()}}}}),
 cactus:s=>spr("cac"+s,120,170,(x,w,h)=>{const b=h-8,c=w/2;shadow(x,c+8,b,34,9,.22);x.strokeStyle=INK;x.lineWidth=3;const g=x.createLinearGradient(c-18,0,c+18,0);g.addColorStop(0,"#4a9a4a");g.addColorStop(.45,"#7cc86a");g.addColorStop(1,"#3a7a3a");x.fillStyle=g;
  const arm=(sx,y0,len,up)=>{x.beginPath();x.moveTo(c+sx*14,y0);x.lineTo(c+sx*(14+len),y0);x.quadraticCurveTo(c+sx*(26+len),y0,c+sx*(26+len),y0-12);x.lineTo(c+sx*(26+len),y0-up);x.arc(c+sx*(18+len),y0-up,8,0,Math.PI,true);x.lineTo(c+sx*(10+len),y0-12);x.lineTo(c+sx*14,y0-12);x.closePath();x.fill();x.stroke()};
  if(s%3!==2)arm(-1,b-60,4,40);if(s%3!==1)arm(1,b-80,2,30);x.beginPath();x.moveTo(c-16,b);x.lineTo(c-16,b-120);x.arc(c,b-120,16,Math.PI,0);x.lineTo(c+16,b);x.closePath();x.fill();x.stroke();
  x.strokeStyle="rgba(30,70,30,.55)";x.lineWidth=2;for(const dx of[-7,0,7]){x.beginPath();x.moveTo(c+dx,b-4);x.lineTo(c+dx,b-126+Math.abs(dx));x.stroke()}x.strokeStyle="#fff6d0";x.lineWidth=1.4;for(let k=0;k<16;k++){const px=c-14+hash(s+k)*28,py=b-130+hash(k*3+s)*124;x.beginPath();x.moveTo(px,py);x.lineTo(px+(hash(k)-.5)*8,py-4);x.stroke()}
  if(s%2===0){x.fillStyle="#ff6aa0";x.strokeStyle=INK;x.lineWidth=1.8;for(let p=0;p<5;p++){const a=p/5*TAU;x.beginPath();x.ellipse(c+Math.cos(a)*5,b-138+Math.sin(a)*4,4,2.6,a,0,TAU);x.fill();x.stroke()}x.fillStyle="#ffe14a";x.beginPath();x.arc(c,b-138,3,0,TAU);x.fill()}}),
 iceblock:s=>spr("ice"+s,130,120,(x,w,h)=>{const b=h-8,c=w/2;shadow(x,c+6,b,48,12,.18);x.strokeStyle=INK;x.lineWidth=3;const g=x.createLinearGradient(0,b-90,0,b);g.addColorStop(0,"#f4fdff");g.addColorStop(.5,"#b8e6fa");g.addColorStop(1,"#7cc4e8");x.fillStyle=g;
  const pts=[[c-44,b-4],[c-50,b-40],[c-28,b-78-s*3],[c+4,b-92],[c+34,b-70],[c+48,b-30],[c+40,b-2]];x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill();x.stroke();
  x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=2.4;x.beginPath();x.moveTo(c-30,b-66);x.lineTo(c-6,b-40);x.lineTo(c+2,b-84);x.moveTo(c+18,b-56);x.lineTo(c+34,b-30);x.stroke();x.fillStyle="rgba(255,255,255,.7)";x.beginPath();x.moveTo(c-24,b-70);x.lineTo(c-36,b-48);x.lineTo(c-30,b-46);x.closePath();x.fill()}),
 snowman:s=>spr("snm"+s,110,150,(x,w,h)=>{const b=h-8,c=w/2;shadow(x,c+6,b,38,10,.2);x.strokeStyle=INK;x.lineWidth=3;x.fillStyle="#fbfdff";for(const[y,r]of[[b-28,28],[b-74,21],[b-108,15]]){x.beginPath();x.arc(c,y,r,0,TAU);x.fill();x.stroke()}
  x.fillStyle="#ff8a2a";x.beginPath();x.moveTo(c+2,b-106);x.lineTo(c+22,b-102);x.lineTo(c+2,b-100);x.closePath();x.fill();x.stroke();x.fillStyle=INK;for(const[dx,dy]of[[-5,-114],[6,-114],[0,-80],[0,-68],[0,-56]]){x.beginPath();x.arc(c+dx,b+dy,2.6,0,TAU);x.fill()}
  x.fillStyle="#d83a4a";x.fillRect(c-20,b-96,40,7);x.strokeRect(c-20,b-96,40,7);x.fillRect(c+8,b-96,9,22);x.strokeRect(c+8,b-96,9,22);x.strokeStyle="#6a4630";x.lineWidth=3;x.beginPath();x.moveTo(c-18,b-78);x.lineTo(c-42,b-96);x.moveTo(c+18,b-78);x.lineTo(c+40,b-92);x.stroke()}),
 ruin:s=>spr("ruin"+s,150,200,(x,w,h)=>{const b=h-8,c=w/2;shadow(x,c+10,b,52,13,.24);x.strokeStyle=INK;x.lineWidth=3;const hh=[150,96,120,60][s%4];
  x.fillStyle="#a8a294";x.fillRect(c-34,b-14,68,14);x.strokeRect(c-34,b-14,68,14);const g=x.createLinearGradient(c-22,0,c+22,0);g.addColorStop(0,"#c4bcac");g.addColorStop(.5,"#e2dccc");g.addColorStop(1,"#a49c8c");x.fillStyle=g;
  x.beginPath();x.moveTo(c-22,b-14);x.lineTo(c-22,b-14-hh);x.lineTo(c-8,b-20-hh+(s%2?10:0));x.lineTo(c+4,b-12-hh);x.lineTo(c+22,b-16-hh-(s%3)*6);x.lineTo(c+22,b-14);x.closePath();x.fill();x.stroke();
  x.strokeStyle="rgba(80,70,60,.45)";x.lineWidth=2;for(const dx of[-11,0,11]){x.beginPath();x.moveTo(c+dx,b-16);x.lineTo(c+dx,b-10-hh);x.stroke()}x.beginPath();x.moveTo(c-22,b-60);x.lineTo(c-6,b-70);x.lineTo(c+2,b-58);x.stroke();
  x.fillStyle="#6a9a4a";x.strokeStyle=INK;x.lineWidth=2;for(let k=0;k<5;k++){x.beginPath();x.arc(c-18+hash(s+k)*36,b-20-hash(k+s*2)*hh*.8,5+hash(k)*5,0,TAU);x.fill();x.stroke()}
  if(s%4===3){x.fillStyle="#b4ac9c";x.strokeStyle=INK;x.lineWidth=3;x.save();x.translate(c+40,b-10);x.rotate(.3);x.fillRect(-30,-14,60,24);x.strokeRect(-30,-14,60,24);x.restore()}}),
 coral:s=>spr("cor"+s,110,110,(x,w,h)=>{const b=h-8,c=w/2;shadow(x,c+4,b,36,9,.18);const col=["#ff7a8a","#ff9a4a","#c88aff","#ff6ad5"][s%4];x.strokeStyle=INK;x.lineWidth=3;x.lineCap="round";
  const br=(x0,y0,a,L,d)=>{if(d>3)return;const x1=x0+Math.cos(a)*L,y1=y0+Math.sin(a)*L;x.strokeStyle=INK;x.lineWidth=11-d*2.2;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.strokeStyle=col;x.lineWidth=7-d*1.8;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();br(x1,y1,a-.5,L*.72,d+1);br(x1,y1,a+.45,L*.7,d+1)};
  br(c,b,-Math.PI/2+(hash(s)-.5)*.3,34,0);x.fillStyle="rgba(255,255,255,.6)";for(let k=0;k<6;k++){x.beginPath();x.arc(c-26+hash(k+s)*52,b-20-hash(k*2+s)*60,2,0,TAU);x.fill()}})});

function hutSpr(kind){return spr("hut"+kind,240,250,(x,w,h)=>{x.strokeStyle=INK;x.lineWidth=3.5;x.lineJoin="round";const wood="#a8743f";
 // Stelzen
 x.fillStyle="#6e4a2b";for(const sx of[-70,-20,30,70]){x.fillRect(w/2+sx-6,h-70,12,70);x.strokeRect(w/2+sx-6,h-70,12,70)}
 x.fillStyle="#8a5a32";x.fillRect(w/2-100,h-78,200,14);x.strokeRect(w/2-100,h-78,200,14);
 // Wand
 const col={schule:"#e9c07a",brett:"#d9a35e",laden:"#f0d0a0",kinder:"#c8e0f0",schreiner:"#e0b884"}[kind]||"#e9c07a";x.fillStyle=col;x.beginPath();x.roundRect?x.roundRect(w/2-80,h-178,160,102,10):x.rect(w/2-80,h-178,160,102);x.fill();x.stroke();
 x.strokeStyle="rgba(80,50,20,.25)";x.lineWidth=2;for(let y=h-168;y<h-80;y+=14){x.beginPath();x.moveTo(w/2-76,y);x.lineTo(w/2+76,y);x.stroke()}x.strokeStyle=INK;x.lineWidth=3.5;
 // Tür und Fenster
 x.fillStyle="#5a3a22";x.beginPath();x.moveTo(w/2-20,h-78);x.lineTo(w/2-20,h-126);x.arc(w/2,h-126,20,Math.PI,0);x.lineTo(w/2+20,h-78);x.closePath();x.fill();x.stroke();x.fillStyle="#ffd75a";x.beginPath();x.arc(w/2+12,h-104,3,0,TAU);x.fill();
 for(const sx of[-52,52]){x.fillStyle="#ffe8a0";x.beginPath();x.arc(w/2+sx,h-136,15,0,TAU);x.fill();x.stroke();x.beginPath();x.moveTo(w/2+sx-15,h-136);x.lineTo(w/2+sx+15,h-136);x.moveTo(w/2+sx,h-151);x.lineTo(w/2+sx,h-121);x.stroke()}
 // Dach (Schilf)
 const rc={schule:"#c0603a",brett:"#9a7a3a",laden:"#7a4ab8",kinder:"#3a8ad8",schreiner:"#4a8a3a"}[kind]||"#c0603a";x.fillStyle=rc;x.beginPath();x.moveTo(w/2-110,h-170);x.quadraticCurveTo(w/2,h-268,w/2+110,h-170);x.quadraticCurveTo(w/2,h-190,w/2-110,h-170);x.closePath();x.fill();x.stroke();
 x.strokeStyle="rgba(0,0,0,.25)";x.lineWidth=2;for(let k=-90;k<=90;k+=14){x.beginPath();x.moveTo(w/2+k,h-176-(1-Math.abs(k)/110)*30);x.lineTo(w/2+k*.7,h-236+Math.abs(k)*.4);x.stroke()}
 x.strokeStyle=INK;x.lineWidth=3;x.fillStyle="#fff2d2";x.beginPath();x.arc(w/2,h-236,4,0,TAU);x.fill()})}
function heimSpr(){return spr("heim",240,270,(x,w,h)=>{x.strokeStyle=INK;x.lineWidth=3.5;x.lineJoin="round";
 // Stiel-Haus
 const g=x.createLinearGradient(w/2-62,0,w/2+62,0);g.addColorStop(0,"#e8d8b4");g.addColorStop(.5,"#fff4dc");g.addColorStop(1,"#d8c49c");x.fillStyle=g;x.beginPath();x.moveTo(w/2-58,h);x.quadraticCurveTo(w/2-68,h-80,w/2-54,h-150);x.lineTo(w/2+54,h-150);x.quadraticCurveTo(w/2+68,h-80,w/2+58,h);x.closePath();x.fill();x.stroke();
 x.fillStyle="#6a4428";x.beginPath();x.moveTo(w/2-22,h);x.lineTo(w/2-22,h-58);x.arc(w/2,h-58,22,Math.PI,0);x.lineTo(w/2+22,h);x.closePath();x.fill();x.stroke();x.strokeStyle="rgba(0,0,0,.3)";x.lineWidth=2;for(const dx of[-11,0,11]){x.beginPath();x.moveTo(w/2+dx,h-4);x.lineTo(w/2+dx,h-70+Math.abs(dx));x.stroke()}x.strokeStyle=INK;x.lineWidth=3;
 x.fillStyle="#ffd75a";x.beginPath();x.arc(w/2+13,h-34,3.2,0,TAU);x.fill();
 x.fillStyle="#ffe8a0";x.beginPath();x.arc(w/2-38,h-104,13,0,TAU);x.fill();x.stroke();x.beginPath();x.moveTo(w/2-51,h-104);x.lineTo(w/2-25,h-104);x.moveTo(w/2-38,h-117);x.lineTo(w/2-38,h-91);x.stroke();
 x.fillStyle="#ffe8a0";x.beginPath();x.ellipse(w/2+38,h-110,11,15,0,0,TAU);x.fill();x.stroke();
 // Pilzhut-Dach
 x.fillStyle="#e2463c";x.lineWidth=4;x.beginPath();x.moveTo(w/2-112,h-140);x.bezierCurveTo(w/2-110,h-262,w/2+110,h-262,w/2+112,h-140);x.quadraticCurveTo(w/2,h-122,w/2-112,h-140);x.closePath();x.fill();x.stroke();
 x.fillStyle="rgba(255,255,255,.22)";x.beginPath();x.ellipse(w/2-40,h-212,34,14,-.35,0,TAU);x.fill();
 x.fillStyle="#fff6e6";x.lineWidth=2.5;for(const[dx,dy,r]of[[-70,-165,13],[-20,-205,16],[38,-190,12],[78,-160,10],[-2,-160,9],[60,-222,8],[-62,-212,8]]){x.beginPath();x.arc(w/2+dx,h+dy,r,0,TAU);x.fill();x.stroke()}
 // Schornstein
 x.fillStyle="#8a6a5a";x.fillRect(w/2+60,h-268,16,36);x.strokeRect(w/2+60,h-268,16,36);
 // Briefkasten
 x.fillStyle="#6a4428";x.fillRect(w/2+84,h-46,5,46);x.fillStyle="#3a8ad8";x.beginPath();x.roundRect?x.roundRect(w/2+74,h-62,26,18,6):x.rect(w/2+74,h-62,26,18);x.fill();x.stroke()})}
function pilzSpr(){return spr("pilz",240,250,(x,w,h)=>{x.strokeStyle=INK;x.lineWidth=3.5;x.lineJoin="round";
 // hohler Baumstumpf
 const g=x.createLinearGradient(w/2-90,0,w/2+90,0);g.addColorStop(0,"#4a3020");g.addColorStop(.5,"#7a5234");g.addColorStop(1,"#3e281a");x.fillStyle=g;x.beginPath();x.moveTo(w/2-96,h);x.quadraticCurveTo(w/2-80,h-40,w/2-78,h-170);x.lineTo(w/2+78,h-170);x.quadraticCurveTo(w/2+80,h-40,w/2+96,h);x.closePath();x.fill();x.stroke();
 x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=2.5;for(const dx of[-60,-34,40,64]){x.beginPath();x.moveTo(w/2+dx,h-6);x.quadraticCurveTo(w/2+dx+6,h-90,w/2+dx-2,h-160);x.stroke()}x.strokeStyle=INK;x.lineWidth=3.5;
 x.fillStyle="#c8925a";x.beginPath();x.ellipse(w/2,h-170,78,16,0,0,TAU);x.fill();x.stroke();x.strokeStyle="rgba(90,50,20,.5)";x.lineWidth=2;for(const r of[60,40,20]){x.beginPath();x.ellipse(w/2,h-170,r,r*.2,0,0,TAU);x.stroke()}x.strokeStyle=INK;x.lineWidth=3.5;
 // Moos
 x.fillStyle="#4f9a3e";x.beginPath();x.moveTo(w/2-80,h-170);for(let k=0;k<=10;k++)x.lineTo(w/2-80+k*16,h-170+(k%2?14:4));x.lineTo(w/2+80,h-176);x.lineTo(w/2-80,h-176);x.closePath();x.fill();
 // warmes Fenster/Tresen
 const lg=x.createRadialGradient(w/2,h-80,4,w/2,h-80,60);lg.addColorStop(0,"#fff0a0");lg.addColorStop(1,"#e0902a");x.fillStyle=lg;x.beginPath();x.moveTo(w/2-44,h-40);x.lineTo(w/2-44,h-100);x.quadraticCurveTo(w/2,h-140,w/2+44,h-100);x.lineTo(w/2+44,h-40);x.closePath();x.fill();x.stroke();
 x.fillStyle="#6a4428";x.fillRect(w/2-54,h-44,108,12);x.strokeRect(w/2-54,h-44,108,12);
 const cols=["#e2463c","#6ab8ff","#8be06a","#b088ff","#ffd75a"];for(let k=0;k<5;k++){const bx=w/2-34+k*17;x.fillStyle=cols[k];x.beginPath();x.moveTo(bx-5,h-46);x.lineTo(bx-5,h-58);x.lineTo(bx-2,h-62);x.lineTo(bx-2,h-68);x.lineTo(bx+2,h-68);x.lineTo(bx+2,h-62);x.lineTo(bx+5,h-58);x.lineTo(bx+5,h-46);x.closePath();x.fill();x.lineWidth=2;x.stroke()}x.lineWidth=3;
 // leuchtende Pilze
 for(const[dx,sz,c]of[[-92,1,"#7ae8ff"],[-74,.7,"#b088ff"],[86,1.1,"#7ae8ff"],[104,.75,"#8be06a"]]){const bx=w/2+dx,by=h;x.fillStyle="rgba(150,240,255,.25)";x.beginPath();x.arc(bx,by-22*sz,26*sz,0,TAU);x.fill();x.fillStyle="#f3e6c8";x.fillRect(bx-3*sz,by-22*sz,6*sz,22*sz);x.fillStyle=c;x.beginPath();x.ellipse(bx,by-22*sz,15*sz,10*sz,0,Math.PI,0);x.closePath();x.fill();x.stroke()}})}
function sternSpr(){return spr("stern",240,320,(x,w,h)=>{x.strokeStyle=INK;x.lineWidth=3.5;x.lineJoin="round";
 const g=x.createLinearGradient(w/2-60,0,w/2+60,0);g.addColorStop(0,"#8a8aa0");g.addColorStop(.5,"#c4c4d8");g.addColorStop(1,"#7a7a90");x.fillStyle=g;x.beginPath();x.moveTo(w/2-66,h);x.lineTo(w/2-54,h-190);x.lineTo(w/2+54,h-190);x.lineTo(w/2+66,h);x.closePath();x.fill();x.stroke();
 x.strokeStyle="rgba(40,40,70,.35)";x.lineWidth=2;for(let r=0;r<9;r++){const y=h-12-r*21;x.beginPath();x.moveTo(w/2-64+r*1.3,y);x.lineTo(w/2+64-r*1.3,y);x.stroke();for(let k=0;k<4;k++){const xx=w/2-50+k*32+(r%2)*16;x.beginPath();x.moveTo(xx,y);x.lineTo(xx,y-21);x.stroke()}}x.strokeStyle=INK;x.lineWidth=3.5;
 x.fillStyle="#3a2a5a";x.beginPath();x.moveTo(w/2-18,h);x.lineTo(w/2-18,h-44);x.arc(w/2,h-44,18,Math.PI,0);x.lineTo(w/2+18,h);x.closePath();x.fill();x.stroke();
 x.fillStyle="#ffe8a0";x.beginPath();x.arc(w/2,h-120,14,0,TAU);x.fill();x.stroke();
 // Kuppel
 const dg=x.createLinearGradient(0,h-280,0,h-190);dg.addColorStop(0,"#5a4ab8");dg.addColorStop(1,"#2a2a7a");x.fillStyle=dg;x.beginPath();x.moveTo(w/2-70,h-188);x.arc(w/2,h-188,70,Math.PI,0);x.closePath();x.fill();x.stroke();
 x.fillStyle="#ffe14a";for(const[dx,dy,r]of[[-40,-215,5],[30,-240,6],[45,-205,4],[-15,-245,3.5],[-50,-195,3]]){star2(x,w/2+dx,h+dy,r,r*.45)}
 x.fillStyle="#1a1a3a";x.beginPath();x.moveTo(w/2+4,h-188);x.lineTo(w/2+16,h-256);x.lineTo(w/2+30,h-250);x.lineTo(w/2+22,h-188);x.closePath();x.fill();
 // Fernrohr
 x.save();x.translate(w/2+22,h-236);x.rotate(-.75);x.fillStyle="#c8a040";x.fillRect(-6,-9,74,18);x.strokeRect(-6,-9,74,18);x.fillStyle="#e8c060";x.fillRect(60,-12,14,24);x.strokeRect(60,-12,14,24);x.restore()})}
function star2(x,cx,cy,R,r){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r:R;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}x.closePath();x.fill()}
function eyeP(x,y,r,blink){X.fillStyle="#fff";X.beginPath();X.arc(x,y,r,0,TAU);X.fill();ink(2);X.stroke();if(blink){X.beginPath();X.moveTo(x-r*.7,y);X.lineTo(x+r*.7,y);X.stroke()}else{const lx=clamp((F.x-x)/300,-1,1)*r*.35;X.fillStyle=INK;X.beginPath();X.arc(x+lx,y,r*.45,0,TAU);X.fill()}}
// ================= Boden (in Kacheln vorgezeichnet) =================
const CH=256,CHUNK=new Map();let chMax=0;let chRes=1,chGen=0;
function groundCol(x,y){const[b1,b2,t,dd]=biomeW(x,y);const A=BIO[b1].g,B=BIO[b2].g;const n=fbm(x*.0045,y*.0045),m=noise2(x*.021,y*.021);
 const ca=mixHex(mixHex(A[1],A[0],sst(.3,.7,n)),A[2],sst(.62,.85,m)*.7),cb=mixHex(mixHex(B[1],B[0],sst(.3,.7,n)),B[2],sst(.62,.85,m)*.7);let c=mixHex(ca,cb,t);
 if(b1==="klippen"&&fbm(x*.006+30,y*.006)>.58)c=mixHex(c,"#a29c90",sst(.58,.66,fbm(x*.006+30,y*.006))*.85);
 if(b1==="gipfel"&&fbm(x*.005+60,y*.005)>.62)c=mixHex(c,"#a6b0bc",.5);
 return c}
const LOW=document.createElement("canvas");LOW.width=LOW.height=33;const LX=LOW.getContext("2d");
function genChunk(cx,cy){const c=document.createElement("canvas");c.width=c.height=Math.ceil(CH*chRes);const x=c.getContext("2d");const x0=cx*CH,y0=cy*CH;
 // 1) weicher Grund
 const id=LX.createImageData(33,33);for(let j=0;j<33;j++)for(let i=0;i<33;i++){const col=hexRGB(groundCol(x0+i*8,y0+j*8));const k=(j*33+i)*4;id.data[k]=col[0];id.data[k+1]=col[1];id.data[k+2]=col[2];id.data[k+3]=255}LX.putImageData(id,0,0);
 x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";x.drawImage(LOW,0,0,32.5,32.5,0,0,c.width,c.height);
 x.scale(chRes,chRes);x.translate(-x0,-y0);x.lineJoin="round";x.lineCap="round";
 // 2a) weiche Farbflecken für lebendigeren Grund
 for(let k=0;k<7;k++){const px=x0+h2(cx*7+k,cy*3+1)*CH,py=y0+h2(cy*5+k,cx*9+2)*CH;if(waterAt(px,py))continue;const b=biomeAt(px,py),g=BIO[b].g,r=20+h2(k,cx*cy+3)*38;
  x.fillStyle=hexA(k%2?mixHex(g[0],"#1e3a14",.3):mixHex(g[2],"#fff6c0",.25),.16);x.beginPath();x.ellipse(px,py,r,r*.62,h2(k,7)*3,0,TAU);x.fill()}
 // 2) Gras, Blüten, Kiesel
 for(let k=0;k<170;k++){const px=x0+h2(cx*31+k,cy*17)*CH,py=y0+h2(cy*29+k*1.3,cx*13)*CH;if(waterAt(px,py))continue;const b=biomeAt(px,py),r=h2(k,cx+cy);
  if(b==="klippen"&&r<.3||(b==="gipfel"||b==="frost")&&r<.35){x.fillStyle=b==="gipfel"||b==="frost"?"rgba(255,255,255,.7)":"rgba(90,84,76,.5)";x.beginPath();x.ellipse(px,py,3+r*6,2+r*3,0,0,TAU);x.fill();continue}
  const base=BIO[b].g,dark=mixHex(base[1],"#1e3a14",.35),lite=mixHex(base[2],"#ffffff",.15);const hh=5+r*5,lean=(h2(k,cy)-.5)*3;x.strokeStyle=r<.5?dark:lite;x.lineWidth=1.5;x.beginPath();x.moveTo(px-3,py);x.quadraticCurveTo(px-4,py-hh*.5,px-6+lean,py-hh*.8);x.moveTo(px,py);x.quadraticCurveTo(px,py-hh*.6,px+lean,py-hh);x.moveTo(px+3,py);x.quadraticCurveTo(px+4,py-hh*.5,px+6+lean,py-hh*.75);x.stroke();if(r>.65){x.strokeStyle=lite;x.lineWidth=1;x.beginPath();x.moveTo(px+1,py);x.quadraticCurveTo(px+2,py-hh*.5,px+2+lean,py-hh*.85);x.stroke()}
  if((b==="wiese"||b==="dorf")&&r>.82){x.fillStyle=["#ffffff","#ffd75a","#ff86a8","#b088ff"][k%4];x.beginPath();x.arc(px+6,py-3,2.4,0,TAU);x.fill()}
  if(b==="wald"&&r>.8){x.fillStyle=["#a8642a","#c8842a","#7a4a22"][k%3];x.beginPath();x.ellipse(px,py,4,2.2,k,0,TAU);x.fill()}
  if(b==="sumpf"&&r>.75){x.fillStyle="rgba(60,90,50,.5)";x.beginPath();x.ellipse(px,py,7,3,0,0,TAU);x.fill()}}
 const inC=L=>L.x1>x0-20&&L.x0<x0+CH+20&&L.y1>y0-20&&L.y0<y0+CH+20;
 const strokeLine=(L,w,col)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();L.p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.stroke()};
 // 3) Klippe (Felswand nach Süden)
 if(inC({x0:CLIFF.x0,x1:CLIFF.x1,y0:CLIFF.y0,y1:CLIFF.y1+90})){const P=CLIFF.p;x.beginPath();P.forEach((q,i)=>i?x.lineTo(q[0],q[1]-8):x.moveTo(q[0],q[1]-8));for(let i=P.length-1;i>=0;i--)x.lineTo(P[i][0],P[i][1]+62);x.closePath();
  const g=x.createLinearGradient(0,1040,0,1240);g.addColorStop(0,"#9a9284");g.addColorStop(1,"#5e574e");x.fillStyle=g;x.fill();x.strokeStyle=INK;x.lineWidth=3;x.stroke();
  x.strokeStyle="rgba(40,30,20,.35)";x.lineWidth=2;for(let i=0;i<P.length;i+=2){const q=P[i];x.beginPath();x.moveTo(q[0],q[1]+4);x.lineTo(q[0]+(h2(i,3)-.5)*20,q[1]+50);x.stroke()}
  x.strokeStyle="rgba(255,255,255,.18)";x.lineWidth=3;x.beginPath();P.forEach((q,i)=>i?x.lineTo(q[0],q[1]+20):x.moveTo(q[0],q[1]+20));x.stroke();
  x.strokeStyle="#6aa04a";x.lineWidth=10;x.beginPath();P.forEach((q,i)=>i?x.lineTo(q[0],q[1]-10):x.moveTo(q[0],q[1]-10));x.stroke();x.strokeStyle=INK;x.lineWidth=2.5;x.beginPath();P.forEach((q,i)=>i?x.lineTo(q[0],q[1]-5):x.moveTo(q[0],q[1]-5));x.stroke()}
 // 4) Schlucht
 if(inC(CHASM)){strokeLine(CHASM,CHASM.w+16,"#7a7468");strokeLine(CHASM,CHASM.w+8,INK);strokeLine(CHASM,CHASM.w,"#2a2420");strokeLine(CHASM,CHASM.w*.55,"#161210");x.setLineDash([6,22]);strokeLine(CHASM,CHASM.w*.8,"rgba(255,255,255,.08)");x.setLineDash([])}
 // 5) Wege und Dorfplatz
 for(const L of PATHS)if(inC(L)){strokeLine(L,L.w+8,"#8a6a42");strokeLine(L,L.w,"#cdaa6e");strokeLine(L,L.w*.45,"rgba(232,204,150,.55)")}
 for(const L of PATHS)if(inC(L))for(let i=0;i<L.p.length;i++){const q=L.p[i];if(q[0]<x0-40||q[0]>x0+CH+40||q[1]<y0-40||q[1]>y0+CH+40)continue;const a=L.p[Math.min(L.p.length-1,i+1)],b0=L.p[Math.max(0,i-1)],dx=a[0]-b0[0],dy=a[1]-b0[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
  for(const sd of[-1,1]){const t=h2(i*3+sd,L.w);if(t<.25)continue;const ex=q[0]+nx*sd*(L.w/2+2),ey=q[1]+ny*sd*(L.w/2+2);if(waterAt(ex,ey))continue;const bb=BIO[biomeAt(ex,ey)].g;x.strokeStyle=mixHex(bb[1],"#1e3a14",.25);x.lineWidth=1.6;x.beginPath();for(let m=-1;m<=1;m++){x.moveTo(ex+m*3,ey+2);x.quadraticCurveTo(ex+m*4,ey-3,ex+m*5+(t-.5)*3,ey-7-t*3)}x.stroke();
   if(t>.8){x.fillStyle="#a29a8a";x.beginPath();x.ellipse(ex-nx*sd*6,ey-ny*sd*4,4,2.8,t*3,0,TAU);x.fill();x.strokeStyle="rgba(42,26,14,.55)";x.lineWidth=1.2;x.stroke()}}}
 for(const L of PATHS)if(inC(L))for(let i=0;i<L.p.length;i++){const q=L.p[i];if(q[0]<x0-20||q[0]>x0+CH+20||q[1]<y0-20||q[1]>y0+CH+20)continue;x.fillStyle="rgba(120,90,50,.45)";x.beginPath();x.ellipse(q[0]+(h2(i,7)-.5)*L.w*.7,q[1]+(h2(7,i)-.5)*L.w*.5,2.5,1.8,0,0,TAU);x.fill()}
 if(Math.abs(PLAZA.x-x0-CH/2)<CH/2+PLAZA.r+20&&Math.abs(PLAZA.y-y0-CH/2)<CH/2+PLAZA.r+20){x.fillStyle="#8a7458";x.beginPath();x.ellipse(PLAZA.x,PLAZA.y,PLAZA.r+8,PLAZA.r*.82+8,0,0,TAU);x.fill();x.fillStyle="#d2bc94";x.beginPath();x.ellipse(PLAZA.x,PLAZA.y,PLAZA.r,PLAZA.r*.82,0,0,TAU);x.fill();
  x.strokeStyle="rgba(120,96,64,.45)";x.lineWidth=1.5;for(let r=30;r<PLAZA.r;r+=26){x.beginPath();x.ellipse(PLAZA.x,PLAZA.y,r,r*.82,0,0,TAU);x.stroke();const n=Math.floor(r/8);for(let k=0;k<n;k++){const a=k/n*TAU+r;x.beginPath();x.moveTo(PLAZA.x+Math.cos(a)*r,PLAZA.y+Math.sin(a)*r*.82);x.lineTo(PLAZA.x+Math.cos(a)*(r+26),PLAZA.y+Math.sin(a)*(r+26)*.82);x.stroke()}}
  x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.ellipse(PLAZA.x,PLAZA.y,PLAZA.r+8,PLAZA.r*.82+8,0,0,TAU);x.stroke()}
 // 6) Wasser
 const blobPath=(l,grow)=>{x.beginPath();l.pts.forEach((q,i)=>{const dx=q[0]-l.cx,dy=q[1]-l.cy,d=Math.hypot(dx,dy)||1,px=q[0]+dx/d*grow,py=q[1]+dy/d*grow;i?x.lineTo(px,py):x.moveTo(px,py)});x.closePath()};
 for(const l of LAKES){if(l.x1+40<x0||l.x0-40>x0+CH||l.y1+40<y0||l.y0-40>y0+CH)continue;blobPath(l,16);x.fillStyle=l.bog?"#5a5034":"#d9c78e";x.fill();blobPath(l,9);x.fillStyle=l.bog?"#4a4228":"#bfa970";x.fill();blobPath(l,3);x.fillStyle=INK;x.fill();
  blobPath(l,0);const g=x.createRadialGradient(l.cx,l.cy,l.R*.1,l.cx,l.cy,l.R*1.1);if(l.bog){g.addColorStop(0,"#3a5a4a");g.addColorStop(1,"#5a7a5a")}else{g.addColorStop(0,"#2f7fc0");g.addColorStop(.7,"#4aa2d8");g.addColorStop(1,"#7cc8e6")}x.fillStyle=g;x.fill();
  x.save();blobPath(l,0);x.clip();blobPath(l,-6);x.strokeStyle=l.bog?"rgba(120,150,100,.35)":"rgba(150,225,245,.45)";x.lineWidth=22;x.stroke();blobPath(l,-8);x.strokeStyle="rgba(255,255,255,.35)";x.lineWidth=5;x.stroke();
  if(!l.bog){x.strokeStyle="rgba(255,255,255,.13)";x.lineWidth=2;for(let k=0;k<14;k++){const px=x0+h2(k*1.7+cx,cy*2.1)*CH,py=y0+h2(cy+k*2.3,cx*1.3)*CH;if(waterAt(px,py)!==1&&waterAt(px,py)!==2)continue;x.beginPath();x.moveTo(px-12,py);x.quadraticCurveTo(px-6,py-4,px,py);x.quadraticCurveTo(px+6,py+4,px+12,py);x.stroke()}}
  x.restore();
  for(let i=0;i<l.pts.length;i+=3){const q=l.pts[i];if(q[0]<x0-20||q[0]>x0+CH+20||q[1]<y0-20||q[1]>y0+CH+20)continue;const t=h2(i,l.cx);if(t<.55)continue;const dx=q[0]-l.cx,dy=q[1]-l.cy,d=Math.hypot(dx,dy)||1,px=q[0]+dx/d*10,py=q[1]+dy/d*10;x.fillStyle=t>.8?"#8e877a":"#a8a090";x.beginPath();x.ellipse(px,py,4+t*4,3+t*2,t*4,0,TAU);x.fill();x.strokeStyle="rgba(42,26,14,.6)";x.lineWidth=1.5;x.stroke();x.fillStyle="rgba(255,255,255,.25)";x.beginPath();x.ellipse(px-1.5,py-1.2,1.8,1,0,0,TAU);x.fill()}}
 for(const l of LAVA){if(l.x1+60<x0||l.x0-60>x0+CH||l.y1+60<y0||l.y0-60>y0+CH)continue;blobPath(l,26);x.fillStyle="#3a2c2c";x.fill();blobPath(l,12);x.fillStyle="#241a1a";x.fill();blobPath(l,3);x.fillStyle=INK;x.fill();
  blobPath(l,0);x.fillStyle=lavaGrad(x,l.cx,l.cy,l.R*1.05);x.fill();x.save();blobPath(l,0);x.clip();x.fillStyle="rgba(60,20,10,.55)";x.strokeStyle="rgba(255,230,140,.8)";x.lineWidth=2;
  for(let k=0;k<7;k++){const a=hash(k+l.cx)*TAU,d=hash(k*3+l.cy)*l.R*.75,px=l.cx+Math.cos(a)*d,py=l.cy+Math.sin(a)*d,r=8+hash(k*7)*14;x.beginPath();for(let q=0;q<6;q++){const aa=q/6*TAU+k;x.lineTo(px+Math.cos(aa)*r*(.8+hash(q+k)*.4),py+Math.sin(aa)*r*.7)}x.closePath();x.fill();x.stroke()}
  blobPath(l,-6);x.strokeStyle="rgba(255,250,200,.6)";x.lineWidth=3;x.stroke();x.restore();
  for(let k=0;k<10;k++){const a=k/10*TAU+hash(k+l.cy),rr=blobR(l,l.cx+Math.cos(a)*10,l.cy+Math.sin(a)*10)+18;const px=l.cx+Math.cos(a)*rr,py=l.cy+Math.sin(a)*rr;x.fillStyle="#2c2226";x.strokeStyle=INK;x.lineWidth=2;x.beginPath();x.ellipse(px,py,7+hash(k)*6,5+hash(k*2)*4,0,0,TAU);x.fill();x.stroke()}}
 for(const i of ISLE){if(i.x1+40<x0||i.x0-40>x0+CH||i.y1+40<y0||i.y0-40>y0+CH)continue;blobPath(i,6);x.fillStyle=INK;x.fill();blobPath(i,3);x.fillStyle="#d9c78e";x.fill();blobPath(i,-8);x.fillStyle="#7cc04a";x.fill()}
 for(const L of[CREEK,RIVER])if(inC(L)){strokeLine(L,L.w+24,"#d9c78e");strokeLine(L,L.w+6,INK);strokeLine(L,L.w,L===RIVER?"#3f92cc":"#5aaee0");strokeLine(L,L.w*.45,"rgba(150,215,240,.45)");if(L===RIVER){x.setLineDash([16,40]);strokeLine(L,L.w*.7,"rgba(255,255,255,.25)");x.setLineDash([])}}
 // Riesenseerose
 if(Math.abs(LILYBIG.x-x0-CH/2)<CH/2+60&&Math.abs(LILYBIG.y-y0-CH/2)<CH/2+60){x.fillStyle="#4f9a3e";x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.moveTo(LILYBIG.x,LILYBIG.y);x.arc(LILYBIG.x,LILYBIG.y,LILYBIG.r,.3,TAU-.1);x.closePath();x.fill();x.stroke();x.strokeStyle="rgba(30,80,20,.4)";x.lineWidth=2;for(let k=0;k<8;k++){const a=.3+k/8*(TAU-.4);x.beginPath();x.moveTo(LILYBIG.x,LILYBIG.y);x.lineTo(LILYBIG.x+Math.cos(a)*LILYBIG.r*.9,LILYBIG.y+Math.sin(a)*LILYBIG.r*.9);x.stroke()}}
 return c}
function chunk(cx,cy,force){const k=cx+","+cy;let e=CHUNK.get(k);if(e){e.u=chGen;return e.c}if(!force)return null;e={c:genChunk(cx,cy),u:chGen};CHUNK.set(k,e);
 if(CHUNK.size>56){let old=null;for(const[kk,v]of CHUNK)if(!old||v.u<old[1].u)old=[kk,v];CHUNK.delete(old[0])}return e.c}

// ================= Spielzustand =================
const U=k=>S.up[k]|0,maxHp=()=>3+U("hp")+jwHp()+(S.it.kherz?1:0)+(S.it.glutherz?1:0)+TL("herz")+relHp(),RUN=230,JV=()=>(440+U("jump")*45)*(S.it.wolke?1.12:1)*(1+TL("feder")*.05)*(1+armStat("jmp")/100),TR=()=>(170+U("tng")*45)*wpTR()*relTR();
let VW=800,VH=600,SC=1,DPR=1,camX=0,camY=0,shake=0,T=0,scene="world";
const F={x:S.x,y:S.y,vx:0,vy:0,z:0,vz:0,air:false,dir:"d",face:1,hp:3,inv:0,swim:false,tng:null,blink:2,hop:0,land:0,sac:0,idleT:0,stepT:0,jumps:0,stretch:0};
const IN={ax:0,ay:0,l:0,r:0,u:0,d:0,j:0,jp:0,t:0};
const CAVE={x:6000,y:600,rx:300,ry:190,exit:{x:6000,y:770},molch:{x:5880,y:640},chest:{x:6170,y:560},gold:{x:5790,y:520}};
GOLD[7].x=CAVE.gold.x;GOLD[7].y=CAVE.gold.y;CHESTS[1].x=CAVE.chest.x;CHESTS[1].y=CAVE.chest.y;
if(!S.cpx){S.cpx=PORT[0].x;S.cpy=PORT[0].y+40}
function blockedSpawn(x,y){return x<100||y<100||x>W-100||y>H-100||waterAt(x,y)||blocked(x,y,false)}
// Tageszeit: 0 Mitternacht, .5 Mittag
const nightK=()=>{const t=S.tod;return clamp(sst(.78,.86,t)+(1-sst(.14,.22,t)),0,1)};
let AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();if(window.QXA){QXA.init(AC);QXA.setSfx(!!S.snd);QXA.setMusic(!!S.mus)}}catch(e){}}if(AC&&AC.state==="suspended")AC.resume();return AC}
document.addEventListener("visibilitychange",()=>{if(AC){if(document.hidden)AC.suspend();else AC.resume()}});
// ---------- Partikel, Texte ----------
const PT=[];function pop(x,y,c,n,sp){for(let i=0;i<(n||10);i++){const a=Math.random()*TAU,s=(sp||200)*(.4+Math.random()*.8);PT.push({x,y,z:0,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.6,vz:120+Math.random()*160,t:.6+Math.random()*.5,c,r:2+Math.random()*3})}}
function splash(x,y,big){fxSplash(x,y,big);RIP.push({x,y,t:0});sfx("splash")}
const RIP=[];const FTX=[];function floatTxt(x,y,t,c){FTX.push({x,y,t,c:c||"#ffd75a",life:1.2})}
let combo=0,comboT=0;
// ---------- Fliegen ----------
const FLY=[];
function flyType(x,y){const b=biomeAt(x,y),n=nightK(),r=Math.random();if(r<.025*(1+TL("selten")*.4))return"regenbogen";
 if(b==="wiese")return r<.4?"libelle":"fliege";if(b==="teich")return r<.45?"libelle":"fliege";if(b==="wald"||b==="sumpf"){if(n>.5&&b==="wald"&&r<.16)return"mondmotte";return r<.4+n*.4?"gluehw":"fliege"}
 if(b==="klippen")return r<.25?"libelle":"fliege";if(b==="gipfel"){if(r<.12)return"wolkenfalter";return r<.6?"stern":"fliege"}
 if(b==="glut")return r<.45?"funke":"fliege";if(b==="kristall"){if(r<.3)return"kristall";return r<.5?"stern":"fliege"}if(b==="herbst"){if(n>.5&&r<.4)return"gluehw";return r<.3?"libelle":"fliege"}
 if(b==="pilzhain"){if(n>.5&&r<.1)return"mondmotte";return r<.45+n*.3?"gluehw":"fliege"}if(b==="strand"||b==="kueste"){if(r<.06)return"regenbogen";return r<.4?"libelle":"fliege"}
 if(b==="frost"){if(r<.15)return"wolkenfalter";return r<.5?"stern":"fliege"}if(b==="bluete"){if(r<.08)return"regenbogen";return r<.5?"libelle":"fliege"}if(b==="wueste")return r<.35?"funke":"fliege";if(b==="ruinen"){if(n>.5&&r<.2)return"mondmotte";return r<.3+n*.3?"gluehw":"fliege"}return n>.5&&r<.5?"gluehw":"fliege"}
function spawnFly(near){for(let k=0;k<8;k++){const a=Math.random()*TAU,d=near?60+Math.random()*300:380+Math.random()*420;const x=F.x+Math.cos(a)*d,y=F.y+Math.sin(a)*d;if(x<120||y<120||x>W-120||y>H-120)continue;const c=lineNear(x,y,"cliff");if(c&&c.e<40)continue;
  const t=flyType(x,y);FLY.push({x,y,hx:x,hy:y,t,ph:Math.random()*9,dead:0});return}}
function flyStep(dt){if(scene!=="world")return;for(let i=FLY.length-1;i>=0;i--){const f=FLY[i];if(f.gone||Math.hypot(f.hx-F.x,f.hy-F.y)>1150&&!f.tmp){if(!(F.tng&&F.tng.carry===f))FLY.splice(i,1);continue}}
 let n=0;for(const f of FLY)if(!f.tmp)n++;const want=BIO&&biomeAt(F.x,F.y)==="dorf"?16:24;if(n<want&&Math.random()<.5)spawnFly(n<6);
 for(const f of FLY){if(F.tng&&F.tng.carry===f)continue;if(f.tmp){f.hx+=f.vx*dt;f.hy+=f.vy*dt}const ft=FT[f.t];f.ph+=dt*ft.sp;f.x=f.hx+Math.sin(f.ph*1.3)*40*ft.sp+Math.sin(f.ph*3.1)*8;f.y=f.hy+Math.cos(f.ph*1.1)*30*ft.sp+Math.sin(f.ph*4.3)*5}
 const mg=TL("magnet");if(mg){const R=70+mg*25,sp=60+mg*20;for(const f of FLY){if(f.dead>0||f.gone||F.tng&&F.tng.carry===f)continue;const dx=F.x-f.x,dy=F.y-30-f.y,d=Math.hypot(dx,dy);if(d<R&&d>24){f.hx+=dx/d*sp*dt;f.hy+=dy/d*sp*dt}}}}
// ---------- Golden Schwarm (Ereignis) ----------
const EV={on:false,t:0,next:80,left:0,n:0};
function evStart(){EV.on=true;EV.t=30;EV.n=14;EV.left=EV.n;const a0=Math.random()*TAU;for(let i=0;i<EV.n;i++){const a=a0+(Math.random()-.5)*1.2,d=240+Math.random()*260;const x=clamp(F.x+Math.cos(a)*d,150,W-150),y=clamp(F.y+Math.sin(a)*d,150,H-150);FLY.push({x,y,hx:x,hy:y,t:"schwarm",ph:Math.random()*9,dead:0,tmp:1,vx:(Math.random()-.5)*50,vy:(Math.random()-.5)*50})}
 toast("Ein goldener Schwarm zieht vorbei! Fang so viele du kannst!");sfx("treasure");if(window.QXA&&QXA.pool)QXA.pool([1]);bufDraw()}
function evEnd(){EV.on=false;EV.next=(170+Math.random()*130)*(TL("schwarm")?.6:1);for(const f of FLY)if(f.tmp)f.gone=1;musicZone(true);bufDraw()}
// ---------- Zunge ----------
function mouth(){const z=F.z+(F.swim?-12:0);if(F.dir==="l"||F.dir==="r")return{x:F.x+F.face*22,y:F.y-z-31};if(F.dir==="u")return{x:F.x,y:F.y-z-39};return{x:F.x,y:F.y-z-28}}
function tTargets(){const out=[];for(const f of FLY)if(f.dead<=0&&!f.gone)out.push({x:f.x,y:f.y,fly:f});if(scene==="world"||scene==="cave")for(const g of GOLD)if(!S.gold[g.id]&&(scene==="cave")===!!g.cave)out.push({x:g.x,y:g.y-20,gold:g});if(bossVuln()){const h=sHead();out.push({x:h.x,y:h.y,boss:1})}
 if(scene==="arena")for(const m of AR.mobs)if(m.hp>0&&m.ent<=0)out.push({x:m.x,y:m.y-m.z-m.r*.3,mob:m});
 if(scene==="world"){waterTargets(out);wmTargets(out);for(const w of WASP)if(w.stun<=0&&Math.abs(w.x-F.x)<500&&Math.abs(w.y-F.y)<500)out.push({x:w.x,y:w.y-w.z,wasp:w});for(const p of PIKE)if(p.st==="jump"&&p.z>20)out.push({x:p.x,y:p.y-p.z,pike:p})}return out}
function tongueAt(tx,ty,pre){if(F.tng)return;const m=mouth();let best=pre||null,bd=80;if(!best)for(const o of tTargets()){const d=Math.hypot(o.x-tx,o.y-ty);if(d<bd&&Math.hypot(o.x-m.x,o.y-m.y)<(o.wasp||o.pike||o.mob||o.shark||o.fish?ENR():TR()+40)){bd=d;best=o}}
 if(best&&!pre){tx=best.x;ty=best.y}let dx=tx-m.x,dy=ty-m.y;const L=Math.hypot(dx,dy)||1;setDir(dx,dy);F.tng={dx:dx/L,dy:dy/L,len:0,max:Math.min(TR()+(best?(best.wasp||best.pike||best.mob||best.shark||best.fish?150:40):0),best?L+(best.wasp||best.mob||best.shark?20:0):TR()),st:1,tgt:best,carry:null};sfx("tongue")}
const ENR=()=>TR()+150;function autoBest(){const m=mouth();let best=null,bd=1e9;for(const o of tTargets()){const d=Math.hypot(o.x-m.x,o.y-m.y);const fd=o.shark?d*.25:o.fish?d*.7:o.mob?d*(o.mob.d.boss?.6:o.mob.st==="chase"?.5:.9):o.boss?d*.4:o.wasp?(o.wasp.st==="chase"?d-1e6:d*1.3):o.pike?d*.3:d;if(d<(o.wasp||o.pike||o.mob||o.shark||o.fish?ENR():o.boss?TR()+70:TR()+30)&&fd<bd){bd=fd;best=o}}return best}
function tongueAuto(hold){if(F.tng)return false;const m=mouth(),best=autoBest();if(hold&&!best)return false;
 if(best){const w=best.wasp;let ax=best.x,ay=best.y;if(w&&w.st==="chase"){const dx=F.x-w.x,dy=F.y-w.y,dd=Math.hypot(dx,dy)||1,lead=Math.min(40,dd*.15);ax+=dx/dd*lead;ay+=dy/dd*lead}tongueAt(ax,ay,best)}else{const v={r:[1,0],l:[-1,0],u:[0,-1],d:[0,1]}[F.dir];tongueAt(m.x+v[0]*TR(),m.y+v[1]*TR())}return true}
function tongueStep(dt){const t=F.tng;if(!t)return;const m=mouth();
 if(t.st===1){const tf=t.tgt&&t.tgt.fly;if(tf&&tf.dead<=0){const ddx=tf.x-m.x,ddy=tf.y-m.y,dd=Math.hypot(ddx,ddy)||1;if(dd<TR()+50){t.dx=ddx/dd;t.dy=ddy/dd;t.max=dd}}
  const tw=t.tgt&&(t.tgt.wasp||t.tgt.pike||t.tgt.mob||t.tgt.shark||t.tgt.fish);if(tw&&!(tw.stun>0)&&!(tw.hp<=0)){const ddx=tw.x-m.x,ddy=tw.y-tw.z-(tw.r?tw.r*.3:0)-m.y,dd=Math.hypot(ddx,ddy)||1;if(dd<ENR()+20){t.dx=ddx/dd;t.dy=ddy/dd;t.max=dd+6}}t.len=Math.min(t.len+dt*1600*(1+TL("zspeed")*.1),t.max);const tx=m.x+t.dx*t.len,ty=m.y+t.dy*t.len;
  const foe=t.tgt&&(t.tgt.wasp||t.tgt.pike||t.tgt.boss||t.tgt.mob||t.tgt.shark||t.tgt.fish);if(!foe)for(const f of FLY){if(f.dead>0||f.gone)continue;if(Math.hypot(f.x-tx,f.y-ty)<24){t.carry=f;f.dead=1;t.st=2;if(TL("doppel")){let b2=null,bd=120;for(const g of FLY){if(g===f||g.dead>0||g.gone)continue;const d=Math.hypot(g.x-tx,g.y-ty);if(d<bd){bd=d;b2=g}}if(b2){b2.dead=1;pop(b2.x,b2.y,"#ffffff",8,90);setTimeout(()=>{if(!b2.gone)eat(b2)},140)}}break}}
  for(const g of GOLD){if(S.gold[g.id]||(scene==="cave")!==!!g.cave)continue;if(Math.hypot(g.x-tx,g.y-20-ty)<28){S.gold[g.id]=1;t.st=2;S.coins+=30;floatTxt(g.x,g.y-40,"+30 Goldfliege!");sfx("treasure");pop(g.x,g.y-20,"#ffd75a",24);secFound("Goldene Fliege");misCheck();save()}}
  if(t.st===1&&scene==="arena")arHit(t,tx,ty);
  if(t.st===1&&scene==="world"&&!waterHit(t,tx,ty))wmHit(t,tx,ty);
  if(t.st===1&&scene==="world")for(const w of WASP){if(w.stun>0)continue;if(Math.hypot(w.x-tx,w.y-w.z-ty)<36){w.stun=6+TL("wespen")*2;S.wk=(S.wk|0)+1;wpHit(w);w.st="pat";t.st=2;xpAdd(2);S.coins+=3+TL("wespen")*2;floatTxt(w.x,w.y-w.z-30,"+"+(3+TL("wespen")*2),"#ffd75a");sfx("bossHit");pop(w.x,w.y,"#ffc93c",10);coinDraw();break}}
  if(t.st===1&&scene==="world")for(const p of PIKE){if(p.st!=="jump")continue;if(Math.hypot(p.x-tx,p.y-p.z-ty)<40){p.vz=Math.min(p.vz,-300);p.jx*=-.4;p.jy*=-.4;p.t=4;t.st=2;S.coins+=5;S.pk=(S.pk|0)+1;floatTxt(p.x,p.y-p.z-30,"+5","#ffd75a");sfx("bossHit");splash(p.x,p.y);coinDraw();break}}
  if(bossVuln()){const h=sHead();if(Math.hypot(h.x-tx,h.y-ty)<38){t.st=2;bossHitIt()}}
  if(t.len>=t.max)t.st=2}
 else{t.len-=dt*1900*(1+TL("zspeed")*.1);if(t.carry){t.carry.x=m.x+t.dx*t.len;t.carry.y=m.y+t.dy*t.len}if(t.len<=0){if(t.carry)eat(t.carry);F.tng=null}}}
function eat(f){f.gone=1;if(f.lucky)luckEat(f);if(f.tmp){EV.left--;if(EV.on&&EV.left<=0){const bon=Math.round((60+decoN()*5)*(TL("schwarm")?1.5:1));S.coins+=bon;toast("Ganzer Schwarm gefangen! Bonus +"+bon+" Münzen");sfx("treasure");pop(F.x,F.y-40,"#ffd75a",40);evEnd()}}
 const ft=FT[f.t];combo=comboT>0?combo+1:1;comboT=2.8+TL("combo")*.6;const mult=(1+Math.min(4,Math.floor(combo/5))*.5)*(BUF.gold>0?2:1)*(S.it.klee?1.25:1)*(S.it.eichel?1.1:1)*relCoin();let v=Math.round(ft.v*mult*(WE()==="stern"?2:1)*(1+TL("gluck")*.05));if(Math.random()<TL("krit")*.04){v*=3;floatTxt(F.x,F.y-F.z-120,"Glückstreffer!","#ff6a5a");pop(F.x,F.y-F.z-40,"#ff6a5a",14)}S.coins+=v;S.flies++;const neu=!S.cnt[f.t];S.cnt[f.t]=(S.cnt[f.t]|0)+1;
 floatTxt(F.x,F.y-F.z-64,"+"+v,mult>1?"#ff9a3c":"#ffd75a");fxCatch(f,combo);if(combo>=2)sfx("combo",Math.min(14,combo-1));if(combo>=5&&combo%5===0){floatTxt(F.x,F.y-F.z-96,"Combo "+combo+"!  ×"+(1+Math.min(4,Math.floor(combo/5))*.5).toString().replace(".",","),"#ff86a8");sfx("coin")}
 for(const m of misActive())if(m.k==="combo"&&combo>(S.mp[m.id]|0))S.mp[m.id]=combo;if(neu&&ft.rare){toast("Neu im Fliegen-Album: "+ft.n+"!");sfx("treasure");pop(F.x,F.y-30,ft.c,26)}
 sfx("eat",ft.v>2?2:0);xpAdd(ft.v);misAdd(f.t,1);misCheck();coinDraw();saveT=1}
// ---------- Bewegung ----------
function setDir(dx,dy){if(Math.abs(dx)>Math.abs(dy)*1.1){F.dir=dx<0?"l":"r";F.face=dx<0?-1:1}else if(Math.abs(dy)>Math.abs(dx)*.9)F.dir=dy<0?"u":"d"}
let blockMsgT=0;function blockMsg(why){if(T<blockMsgT)return;blockMsgT=T+3.5;const m={river:"Der Fluss ist zu reißend! Mit Schwimmflossen (Sprungschule) oder über eine Brücke kommst du rüber.",dark:"Viel zu dunkel da drin! Ohne Laterne traut sich Quaxi nicht in den Dunkelwald. (Pilz-Händler)",chasm:"Die Schlucht ist zu breit! Mit Sprungkraft 2 (Sprungschule) schaffst du den Sprung.",arena:"Die Dornen lassen dich nicht raus – erst der Storch!",lava:"Autsch, viel zu heiß! Um die Lava musst du herumgehen."}[why];if(m)toast(m)}
function hurt(dx,dy){if(F.inv>0)return;armThorn();if(armBlock(dx,dy))return;F.hp--;F.inv=1.4+TL("zaeh")*.4+armStat("inv");const L=Math.hypot(dx,dy)||1;F.vx=dx/L*340;F.vy=dy/L*340;F.tng=null;sfx("hurt");shake=8;hpDraw();fxHurt();
 if(F.hp<=0&&scene==="arena"){F.hp=0;hpDraw();arEnd("dead");return}
 if(F.hp<=0){if((S.inv.tee|0)>0){S.inv.tee--;F.hp=maxHp();F.inv=2;hpDraw();toast("Der Rettungstee wirkt – alle Herzen zurück!");pop(F.x,F.y-30,"#8be06a",24);sfx("level");save();bufDraw();return}toast("Uff! Zurück zum letzten Portal.");setTimeout(respawn,700)}}
function respawn(){if(BOSS.on)bossEnd(false);if(RACE.on)raceStop("Rennen vorbei – versuch's nochmal!");scene="world";F.x=S.cpx;F.y=S.cpy;F.vx=F.vy=F.z=F.vz=0;F.air=false;F.hp=maxHp();F.inv=1.5;F.tng=null;hpDraw();camX=F.x-VW/2;camY=F.y-VH/2}
function onLily(){if(Math.hypot(F.x-LILYBIG.x,F.y-LILYBIG.y)<LILYBIG.r)return true;for(const l of LILY)if(Math.hypot(F.x-l.x,(F.y-l.y)*1.3)<l.r)return true;return false}
function moveFrog(dt){const ax=IN.ax||((IN.r?1:0)-(IN.l?1:0)),ay=IN.ay||((IN.d?1:0)-(IN.u?1:0));const mag=Math.min(1,Math.hypot(ax,ay));const nx=mag?ax/Math.hypot(ax,ay)*mag:0,ny=mag?ay/Math.hypot(ax,ay)*mag:0;
 const w=scene==="world"?waterAt(F.x,F.y):0;const lily=w&&onLily();F.swim=!!w&&!F.air&&!lily;
 const sp=F.swim?(U("swim")?205:130)*(S.it.perle?1.3:1)*(1+TL("schwimm")*.1)*(1+armStat("swim")/100):RUN*(1+TL("tempo")*.04)*relSpd()*(BUF.feder>0?1.15:1);const k=F.air?3:F.swim?5:mag?14:18;
 F.vx+=(nx*sp-F.vx)*clamp(k*dt,0,1);F.vy+=(ny*sp-F.vy)*clamp(k*dt,0,1);if(mag>.15&&!F.tng)setDir(nx,ny);
 if(w===2&&F.swim){const r=lineNear(F.x,F.y,"river");if(r){const l=Math.hypot(r.dx,r.dy)||1;F.x+=r.dx/l*110*dt;F.y+=r.dy/l*110*dt}}
 // Sprung
 if(IN.jp){IN.jp=0;if(!F.air){F.air=true;F.vz=JV()*(F.swim?.85:1);F.jumps=1;F.stretch=.25;S.jmp=(S.jmp|0)+1;const v=Math.hypot(F.vx,F.vy);if(v>40){const b=Math.max(v*1.3,300)/v;F.vx*=b;F.vy*=b}if(F.swim)splash(F.x,F.y);else pop(F.x,F.y,"#d8c8a0",6,80);sfx("jump")}
  else if(U("dbl")&&F.jumps<(TL("triple")?3:2)){F.vz=JV()*.85;F.jumps++;F.flip=.45;sfx("dbl");pop(F.x,F.y-F.z,"#ffffff",10,120)}}
 if(F.air){F.vz-=(BUF.feder>0&&F.vz<0?700:1500)*dt;F.z+=F.vz*dt;if(F.z<=0){F.z=0;F.air=false;F.vz=0;F.land=.18;if(TL("welle")&&scene==="world"&&F.jumps>=1){for(const w of WASP)if(w.stun<=0&&Math.hypot(w.x-F.x,w.y-F.y)<160){w.stun=4;w.st="pat";pop(w.x,w.y-w.z,"#ffffff",8)}RIP.push({x:F.x,y:F.y,t:0});RIP.push({x:F.x,y:F.y,t:.15})}const ww=scene==="world"?waterAt(F.x,F.y):0;if(ww&&!onLily())splash(F.x,F.y);else{sfx("land",.8);pop(F.x,F.y,"#c8b48c",5,70)}
   const ch=scene==="world"&&lineNear(F.x,F.y,"chasm");if(ch&&ch.e<-10){toast("Hui – in die Schlucht gefallen!");F.inv=0;hurt(0,1);if(F.hp>0){F.x=S.cpx;F.y=S.cpy}}}}
 // Kollision getrennt nach Achsen (Gleiten an Wänden)
 const air=F.air&&F.z>14;let nx2=F.x+F.vx*dt,ny2=F.y+F.vy*dt;const wv=Math.hypot(F.vx,F.vy)*dt,wa=Math.atan2(F.vy,F.vx);
 const chk=(x,y)=>scene==="arena"?(arIn(x,y,18)?null:"cave"):scene==="cave"?((x-CAVE.x)**2/(CAVE.rx-20)**2+(y-CAVE.y)**2/(CAVE.ry-20)**2>1?"cave":null):blocked(x,y,air);
 let b=chk(nx2,F.y);if(b){if(b==="thorn")hurt(F.x-nx2,0);else blockMsg(b);F.vx*=.2;nx2=F.x}b=chk(nx2,ny2);if(b){if(b==="thorn")hurt(0,F.y-ny2);else blockMsg(b);F.vy*=.2;ny2=F.y}
 // an Stämmen seitlich vorbeirutschen statt hängenzubleiben
 if(wv>.4&&Math.hypot(nx2-F.x,ny2-F.y)<wv*.35){for(const da of[.55,-.55,1.05,-1.05,1.45,-1.45]){const tx=F.x+Math.cos(wa+da)*wv*.85,ty=F.y+Math.sin(wa+da)*wv*.85;if(!chk(tx,ty)){nx2=tx;ny2=ty;break}}}
 F.x=nx2;F.y=ny2;
 // Hüpf-Gang
 const v=Math.hypot(F.vx,F.vy);if(v>30&&!F.air&&!F.swim){F.hop+=dt*v/RUN*11}else F.hop=lerp(F.hop,Math.round(F.hop/Math.PI)*Math.PI,clamp(dt*10,0,1));
 if(v>60&&!F.air){F.stepT-=dt*v/RUN;if(F.stepT<=0){F.stepT=.28;if(F.swim)sfx("swimst");else{const p=pathAt(F.x,F.y),b2=scene!=="world"?"klippen":biomeAt(F.x,F.y);sfx("step",onBridge(F.x,F.y)?"wood":p===2?"stone":b2==="klippen"||b2==="gipfel"?"stone":"grass")}}}}

// ================= Gegner =================
const WASP=[];for(const[x,y]of[[3700,3150],[4150,2780],[4500,3000],[4750,3600],[3900,3550],[4650,2550],[1300,4500],[800,4250],[3300,2650],[6100,3100],[6500,3600],[5600,3350],[6000,5800],[6500,6500],[1300,6350],[800,6600],[4300,6200],[6450,700],[5600,1050]])WASP.push({hx:x,hy:y,x,y,z:30,ph:Math.random()*9,st:"pat",t:0,stun:0,face:1});
const PIKE=[0,1].map(i=>({x:LAKES[0].cx+(i?200:-200),y:LAKES[0].cy,z:0,vz:0,st:"lurk",t:2+i*2,face:1,ang:0}));
function enemyStep(dt){if(scene!=="world")return;waterLifeStep(dt);wmStep(dt);
 for(const w of WASP){if(Math.abs(w.x-F.x)>1100||Math.abs(w.y-F.y)>900)continue;w.ph+=dt;if(w.stun>0){w.stun-=dt;w.z=Math.max(0,w.z-dt*80);if(w.stun<=0)w.z=30;continue}
  const d=Math.hypot(F.x-w.x,F.y-w.y);if(w.st==="pat"){const a=w.ph*.7;const tx=w.hx+Math.cos(a)*110,ty=w.hy+Math.sin(a*1.3)*70;w.x+=(tx-w.x)*dt*1.5;w.y+=(ty-w.y)*dt*1.5;w.face=Math.cos(a)<0?1:-1;if(d<210&&F.inv<=0&&!F.swim){w.st="chase";w.t=4;sfx("beep",0)}}
  else{w.t-=dt;const sp=150;w.x+=(F.x-w.x)/(d||1)*sp*dt;w.y+=(F.y-w.y)/(d||1)*sp*dt;w.face=F.x<w.x?-1:1;if(w.t<=0||d>420||F.swim)w.st="pat"}
  w.z=30+Math.sin(w.ph*5)*8;if(d<26&&F.z<50)hurt(F.x-w.x,F.y-w.y)}
 const big=LAKES[0];for(const p of PIKE){p.t-=dt;const inL=F.swim&&inBlob(big,F.x,F.y);
  if(p.st==="lurk"){const tx=inL?F.x:big.cx+Math.cos(T*.3+p.face*3)*260,ty=inL?F.y:big.cy+Math.sin(T*.3+p.face*3)*200;const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy)||1;const sp=inL?115:60;let nx=p.x+dx/d*sp*dt,ny=p.y+dy/d*sp*dt;if(inBlob(big,nx,ny,-30)){p.x=nx;p.y=ny}p.ang=Math.atan2(dy,dx);
   if(inL&&d<95&&p.t<=0){p.st="jump";p.vz=520;p.z=0;p.jx=dx/d*260;p.jy=dy/d*260;splash(p.x,p.y)}}
  else{p.vz-=1500*dt;p.z+=p.vz*dt;const nx=p.x+p.jx*dt,ny=p.y+p.jy*dt;if(inBlob(big,nx,ny,-10)){p.x=nx;p.y=ny}if(Math.hypot(F.x-p.x,F.y-p.y)<34&&Math.abs(F.z-p.z)<50)hurt(F.x-p.x,F.y-p.y);if(p.z<=0&&p.vz<0){p.z=0;p.st="lurk";p.t=2.5+Math.random()*2;splash(p.x,p.y)}}}}
// ================= Storch Klapperschnabel (Draufsicht) =================
const BOSS={on:false,hp:10,max:10,x:ARENA.nest.x,y:ARENA.nest.y,z:118,face:-1,st:"idle",t:0,bend:0,air:true,inv:0,flyCd:5,tx:0,ty:0,flap:0,waves:[],wall:0,hitFl:0,stabs:0};
const bossPh=()=>BOSS.hp>6?1:BOSS.hp>3?2:3;
function sHeadL(k){if(k>=0)return[lerp(30,98,k),lerp(-160,-46,k)];return[30+k*40,-160+k*14]}
function sHead(){const b=BOSS,[lx,ly]=sHeadL(b.air?.45:b.bend);return{x:b.x+b.face*lx,y:b.y-b.z+ly,gx:b.x+b.face*lx,gy:b.y}}
const bossVuln=()=>BOSS.on&&(BOSS.st==="stuck"||BOSS.st==="crash")&&BOSS.inv<=0;
const ARENA_SPOT={x:ARENA.x+Math.cos(Math.PI*.72)*(ARENA.r+40),y:ARENA.y+Math.sin(Math.PI*.72)*(ARENA.r+40)*.8};
function inArena(x,y,m){return Math.hypot(x-ARENA.x,(y-ARENA.y)*1.25)<ARENA.r-(m||0)}
function fightCls(){document.body.classList.toggle("fight",BOSS.on||RACE.on||AR.on);document.body.classList.toggle("arena",AR.on)}
function bossBar(){fightCls();let e=$("bossb");if(!e){e=document.createElement("div");e.id="bossb";e.className="pan";document.body.appendChild(e)}
 if(!BOSS.on){e.style.display="none";return}e.style.display="flex";const h=`${IC("fist")}<div><div class="bn">Storch Klapperschnabel</div><div class="bh"><i style="width:${BOSS.hp/BOSS.max*100}%"></i></div></div>`;if(e._h!==h){e._h=h;e.innerHTML=h}}
function bossStart(){if(BOSS.on||RACE.on)return;const b=BOSS;b.on=true;b.hp=b.max;b.st="intro";b.t=1.6;b.x=ARENA.nest.x;b.y=ARENA.nest.y;b.z=118;b.air=true;b.face=-1;b.waves=[];b.flyCd=5;b.stabs=0;b.wall=0;
 F.x=ARENA.x-60;F.y=ARENA.y+150;F.vx=F.vy=0;F.hp=maxHp();hpDraw();F.tng=null;
 toast("Storch Klapperschnabel hat Hunger! Triff seinen Kopf, wenn der Schnabel im Boden steckt.");sfx("clack");shake=6;bossBar();musicPool([7]);nearSet(null)}
function bossEnd(win){const b=BOSS;if(!b.on)return;b.on=false;b.waves=[];bossBar();musicZone(true);
 if(!win){b.st="home";toast("Der Storch klappert schadenfroh. Versuch's gleich nochmal!");return}
 b.st="flee";b.t=3;b.air=true;const first=!(S.bw|0);S.bw=(S.bw|0)+1;let r;if(first)r=300;else if(S.bday!==today())r=100;else r=20;S.bday=today();S.coins+=r;
 sfx("fanfare");shake=10;for(let i=0;i<40;i++){const a=Math.random()*TAU;PT.push({x:b.x,y:b.y,z:80,vx:Math.cos(a)*260,vy:Math.sin(a)*160,vz:200+Math.random()*200,t:1.2+Math.random()*.6,c:i%3?"#ffd75a":"#ffffff",r:3+Math.random()*3})}
 floatTxt(F.x,F.y-90,"+"+r+" Münzen!");toast(first?"Geschafft! Der Storch fliegt davon – +"+r+" Münzen!":"Wieder gewonnen! +"+r+" Münzen"+(r<=20?" (der große Tagespreis ist schon abgeholt)":""));misCheck();coinDraw();save()}
function bossHitIt(){const b=BOSS;b.hp-=WE()==="drache"?2:1;b.inv=.9;b.hitFl=.5;sfx("bossHit");shake=9;const h=sHead();for(let i=0;i<16;i++){const a=Math.random()*TAU;PT.push({x:h.gx,y:h.gy,z:-(h.y-h.gy),vx:Math.cos(a)*220,vy:Math.sin(a)*120,vz:150,t:.9,c:i%4?"#ffffff":"#2a2a2a",r:3+Math.random()*3})}
 floatTxt(h.x,h.y-40,b.hp>0?"Treffer!":"K.O.!","#ff86a8");bossBar();if(b.hp<=0){bossEnd(true);return}
 if(b.hp===5||b.hp===2){toast(b.hp===5?"Der Storch wird wütend – jetzt fliegt er auch!":"Letzte Runde! Spring über die Stoßwellen!");sfx("clack")}
 b.st="hop";b.t=.7;b.air=true;b.vz=420;b.face=F.x<b.x?-1:1;const d=Math.hypot(F.x-b.x,F.y-b.y)||1;b.hx=-(F.x-b.x)/d*240;b.hy=-(F.y-b.y)/d*240;b.bend=0}
function bossStep(dt){const b=BOSS;b.flap+=dt*(b.air?14:3);b.inv=Math.max(0,b.inv-dt);b.hitFl=Math.max(0,b.hitFl-dt);b.wall=b.on?Math.min(1,b.wall+dt*2):Math.max(0,b.wall-dt*2);
 if(!b.on){if(b.st==="flee"){b.t-=dt;b.x+=160*dt;b.y-=120*dt;b.z+=80*dt;if(b.t<=0){b.st="away";b.t=10}}else if(b.st==="away"){b.t-=dt;if(b.t<=0&&Math.hypot(F.x-ARENA.x,F.y-ARENA.y)>900){b.st="idle"}}
  else if(b.st==="home"){const dx=ARENA.nest.x-b.x,dy=ARENA.nest.y-b.y,d=Math.hypot(dx,dy);b.air=true;b.z+=(118-b.z)*dt*3;if(d>8){b.x+=dx/d*Math.min(d,220*dt);b.y+=dy/d*Math.min(d,220*dt);b.face=dx<0?-1:1}else b.st="idle"}
  if(b.st==="idle"){b.x=ARENA.nest.x;b.y=ARENA.nest.y;b.z=118;b.air=false;b.face=F.x<b.x?-1:1;b.bend=Math.max(0,Math.sin(T*.7))*.18}return}
 const ph=bossPh(),dx=F.x-b.x,dy=F.y-b.y,d=Math.hypot(dx,dy)||1;b.t-=dt;const turn=()=>{if(Math.abs(dx)>10)b.face=dx<0?-1:1};
 const clampA=()=>{const k=Math.hypot(b.x-ARENA.x,(b.y-ARENA.y)*1.25);if(k>ARENA.r-50){const s=(ARENA.r-50)/k;b.x=ARENA.x+(b.x-ARENA.x)*s;b.y=ARENA.y+(b.y-ARENA.y)*s}};
 switch(b.st){
  case"intro":{const tx=ARENA.x+60,ty=ARENA.y-40;b.x+=(tx-b.x)*dt*1.8;b.y+=(ty-b.y)*dt*1.8;b.z=Math.max(0,b.z-dt*80);b.air=b.z>0;if(b.t<=0){b.z=0;b.air=false;shake=8;sfx("land",1.2);pop(b.x,b.y,"#c8b48c",14,160);b.st="walk";b.t=.6}break}
  case"walk":{turn();const sp=[0,80,105,135][ph];if(d>130){b.x+=dx/d*sp*dt;b.y+=dy/d*sp*dt;clampA()}b.bend+=(0-b.bend)*dt*6;b.flyCd-=dt;
   if(ph>=2&&b.flyCd<=0){b.st="rise";b.t=.8;b.air=true;sfx("swing");break}
   if(d<230&&b.t<=0){b.st="wind";b.t=[0,.75,.55,.42][ph];b.tx=F.x;b.ty=F.y;sfx("clack")}break}
  case"wind":b.bend+=(-.4-b.bend)*dt*8;b.tx+=(F.x-b.tx)*dt*2;b.ty+=(F.y-b.ty)*dt*2;b.face=b.tx<b.x?-1:1;if(b.t<=0){b.st="stab";b.t=.16;b.sx=b.x;b.sy=b.y}break;
  case"stab":{b.bend=Math.min(1,b.bend+dt*9);const k=1-b.t/.16;b.x=lerp(b.sx,b.tx-b.face*112,clamp(k,0,1));b.y=lerp(b.sy,b.ty,clamp(k,0,1));if(b.bend>.55&&Math.hypot(F.x-b.tx,F.y-b.ty)<40&&F.z<30)hurt(F.x-b.tx||b.face,F.y-b.ty);
   if(b.t<=0){b.x=b.tx-b.face*112;b.y=b.ty;b.bend=1;b.st="stuck";b.t=[0,1.65,1.3,1.05][ph];shake=5;sfx("land",1);pop(b.tx,b.ty,"#a07850",12,140);b.stabs++}break}
  case"stuck":b.bend=1;if(b.t<=0){b.st="pull";b.t=.35}break;
  case"pull":b.bend=Math.max(0,b.bend-dt*3);if(b.t<=0){b.st="walk";b.t=.5;b.bend=0;clampA()}break;
  case"rise":b.z+=(170-b.z)*dt*3;b.x+=(ARENA.x-b.x)*dt;b.y+=(ARENA.y-60-b.y)*dt;turn();if(b.t<=0){b.st="hover";b.t=[0,0,1,.75][ph];b.tx=F.x;b.ty=F.y;sfx("clack")}break;
  case"hover":b.z=170+Math.sin(T*8)*8;b.tx+=(F.x-b.tx)*dt*3;b.ty+=(F.y-b.ty)*dt*3;b.x+=(b.tx-b.face*112-b.x)*dt*1.2;b.y+=(b.ty-b.y)*dt*1.2;b.face=b.tx<b.x+b.face*112?-1:1;if(b.t<=0){b.st="swoop";b.sx=b.x;b.sy=b.y;b.sz=b.z;b.t=.38;sfx("whoosh")}break;
  case"swoop":{const k=1-b.t/.38;b.x=lerp(b.sx,b.tx-b.face*112,k);b.y=lerp(b.sy,b.ty,k);b.z=lerp(b.sz,0,k*k);if(Math.hypot(F.x-b.tx,F.y-b.ty)<48&&F.z<40&&k>.7)hurt(F.x-b.tx||1,F.y-b.ty);
   if(b.t<=0){b.z=0;b.air=false;b.st="crash";b.t=[0,0,1.5,1.2][ph];b.bend=1;b.flyCd=[0,0,7,5.5][ph];shake=12;sfx("bossHit");pop(b.tx,b.ty,"#c8b48c",18,200);if(ph>=2)b.waves.push({x:b.tx,y:b.ty,r:10})}break}
  case"crash":b.bend=1;if(b.t<=0){b.st="pull";b.t=.35}break;
  case"hop":b.vz-=1400*dt;b.z+=b.vz*dt;b.x+=b.hx*dt;b.y+=b.hy*dt;clampA();b.bend=Math.max(0,b.bend-dt*4);if(b.z<=0&&b.vz<0){b.z=0;b.air=false;b.st="walk";b.t=.9;sfx("land",1)}break}
 if(bossVuln()){const h=sHead();if(F.air&&F.vz<0&&F.z>4&&F.z<90&&Math.hypot(F.x-h.gx,F.y-h.gy)<44){F.vz=520;F.jumps=1;bossHitIt();return}}
 else if(b.st!=="hop"&&b.inv<=0&&!b.air){if(Math.hypot(F.x-b.x,F.y-b.y)<36&&F.z<70&&b.st!=="stuck"&&b.st!=="crash")hurt(F.x-b.x||1,F.y-b.y)}
 for(let i=b.waves.length-1;i>=0;i--){const w=b.waves[i];w.r+=300*dt;if(w.r>ARENA.r*1.2){b.waves.splice(i,1);continue}const dd=Math.hypot(F.x-w.x,(F.y-w.y)*1.25);if(Math.abs(dd-w.r)<16&&F.z<12)hurt(F.x-w.x||1,F.y-w.y)}
 if(Math.floor(T*3)!==Math.floor((T-dt)*3))bossBar()}
// ================= Rennen (Ringe in der offenen Welt) =================
const MEDC=["#888","#cd7f32","#c6ced8","#ffc93c"],MEDN=["–","Bronze","Silber","Gold"];
const RACE={on:false,r:null,t:0,i:0,rec:[],recT:0,gh:null,beep:0};
const fmtT=t=>{t=Math.max(0,t);const m=Math.floor(t/60),s=t-m*60;return(m?m+":"+(s<10?"0":""):"")+s.toFixed(1).replace(".",",")};
function ghostLoad(id){try{const a=JSON.parse(localStorage.getItem(KEY+"_g2_"+id)||"null");return Array.isArray(a)?a:null}catch(e){return null}}
function raceBar(){fightCls();let e=$("raceb");if(!e){e=document.createElement("div");e.id="raceb";e.className="pan";document.body.appendChild(e)}
 if(!RACE.on){e.style.display="none";return}e.style.display="flex";const r=RACE.r,t=RACE.t,b=(S.tt[r.id]||{}).b;let nxt=3;while(nxt>1&&t>r.med[nxt-1])nxt--;
 const tgt=t<=r.med[0]?`<span class="rm" style="color:${MEDC[nxt]}">${MEDN[nxt]} ${fmtT(r.med[nxt-1])}</span>`:`<span class="rm" style="opacity:.6">keine Medaille mehr</span>`;
 const h=t<0?`<b class="rc">${Math.ceil(-t)}</b>`:`${IC("clock")}<b class="rt">${fmtT(t)}</b><span class="rm">Ring ${Math.min(RACE.i+1,r.rings.length)}/${r.rings.length}</span>${tgt}${b?`<span class="rb">Bestzeit ${fmtT(b)}</span>`:""}`;if(e._h!==h){e._h=h;e.innerHTML=h}}
function raceStart(r){if(RACE.on||BOSS.on)return;Object.assign(RACE,{on:true,r,t:-3,i:0,rec:[],recT:0,gh:ghostLoad(r.id),beep:4});
 F.x=r.sx;F.y=r.sy;F.vx=F.vy=0;F.tng=null;F.hp=maxHp();hpDraw();musicPool([1]);nearSet(null);raceBar()}
function raceStop(msg){if(!RACE.on)return;RACE.on=false;raceBar();musicZone(true);if(msg)toast(msg)}
function raceFinish(){const r=RACE.r,t=RACE.t,rec=RACE.rec;raceStop();const m=t<=r.med[2]?3:t<=r.med[1]?2:t<=r.med[0]?1:0;const pr=S.tt[r.id]||{b:0,m:0};const best=!pr.b||t<pr.b;
 let rw=0;for(let k=pr.m+1;k<=m;k++)rw+=Math.round([0,40,80,150][k]*r.rw);if(!rw&&m&&S.tday!==today()){rw=Math.round(15*r.rw);S.tday=today()}
 S.tt[r.id]={b:best?Math.round(t*10)/10:pr.b,m:Math.max(pr.m,m)};S.coins+=rw;if(best){try{localStorage.setItem(KEY+"_g2_"+r.id,JSON.stringify(rec))}catch(e){}}
 sfx(m?"fanfare":"level");pop(F.x,F.y,MEDC[Math.max(1,m)],36);misCheck();coinDraw();save();
 openOv(`<h2>${IC("flag")} ${r.n}</h2><div class="res">${medSvg(m,64)}<div><div class="rtime">${fmtT(t)}</div><div class="sub" style="margin:0">${m?MEDN[m]+"-Medaille!":"Keine Medaille – knapp daneben!"}${best?" · Neue Bestzeit!":" · Bestzeit "+fmtT(pr.b)}</div></div></div>
 <div class="card"><div class="ic">${IC("medal")}</div><div class="b"><div class="t">Zeiten für Medaillen</div><div class="d">${[1,2,3].map(k=>`<span style="color:${MEDC[k]}">${MEDN[k]} ≤ ${fmtT(r.med[k-1])}</span>`).join(" · ")}</div></div></div>
 ${rw?`<div class="card"><div class="ic">${IC("coin")}</div><div class="b"><div class="t">Belohnung: +${rw} Münzen</div><div class="d">Für jede neue Medaille gibt es einen Preis, danach einmal am Tag einen kleinen.</div></div></div>`:""}
 <div class="card"><div class="ic">${IC("eyes")}</div><div class="b"><div class="t">Geister-Quaxi</div><div class="d">Beim nächsten Rennen läuft deine Bestzeit als durchsichtiger Frosch mit.</div></div></div>
 <div style="display:flex;gap:8px;justify-content:center;margin-top:6px"><button class="buy" id="rAg">${IC("swirl")} Nochmal</button></div>`);
 $("rAg").onclick=()=>{closeOv();raceStart(r)}}
function raceStep(dt){if(!RACE.on)return;const r=RACE.r;
 if(RACE.t<0){RACE.t+=dt;F.x=r.sx;F.y=r.sy;F.vx=F.vy=0;const n=Math.ceil(-RACE.t);if(n<RACE.beep){RACE.beep=n;sfx("beep",n<=0)}if(RACE.t>=0){RACE.t=0;sfx("beep",true);floatTxt(F.x,F.y-80,"LOS!","#8be06a")}raceBar();return}
 RACE.t+=dt;RACE.recT-=dt;if(RACE.recT<=0){RACE.recT=.1;if(RACE.rec.length<2400)RACE.rec.push([F.x|0,F.y|0,F.z|0,F.dir])}
 const q=r.rings[RACE.i]||[r.sx,r.sy];if(Math.hypot(F.x-q[0],F.y-q[1])<50){RACE.i++;sfx("coin");pop(q[0],q[1],"#ffd75a",14);if(RACE.i>r.rings.length){raceFinish();return}}
 if(RACE.t>300){raceStop("Zeit abgelaufen – das Rennen ist vorbei.");return}
 if(Math.floor(RACE.t*10)!==Math.floor((RACE.t-dt)*10))raceBar()}
function medSvg(m,sz){return`<svg viewBox="0 0 40 48" width="${sz||34}" height="${(sz||34)*1.2}"><path d="M12 2h7l4 14h-7zM28 2h-7l-4 14h7z" fill="${m?"#d84a4a":"#666"}" stroke="#2a1a0e" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="30" r="14" fill="${MEDC[m]}" stroke="#2a1a0e" stroke-width="2.5"/><circle cx="20" cy="30" r="9" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/><path d="M20 23l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" fill="${m?"rgba(255,255,255,.75)":"#999"}"/></svg>`}

// ================= Daten: Fliegen, Läden, Missionen =================
const FT={fliege:{n:"Fliege",c:"#2b2b2b",v:1,sp:1},libelle:{n:"Libelle",c:"#3fb8e8",v:3,sp:1.8},gluehw:{n:"Glühwürmchen",c:"#e8ff6a",v:2,sp:.9,glow:1},stern:{n:"Sternfliege",c:"#ffe14a",v:5,sp:1.3,glow:1},
 regenbogen:{n:"Regenbogenfliege",c:"#ff5ad0",v:15,sp:1.7,rare:1},mondmotte:{n:"Mondmotte",c:"#c8b8ff",v:8,sp:.8,glow:1,rare:1},wolkenfalter:{n:"Wolkenfalter",c:"#9fe8ff",v:10,sp:1.1,glow:1,rare:1},funke:{n:"Glutfunke",c:"#ff7a2a",v:6,sp:1.5,glow:1},kristall:{n:"Kristallfalter",c:"#d49aff",v:7,sp:1.1,glow:1,rare:1},schwarm:{n:"Goldschwarm-Fliege",c:"#ffc93c",v:6,sp:2.2,glow:1,ev:1}};
function hsl2hex(h){const sa=.9,l=.6,a=sa*Math.min(l,1-l);const f=n=>{const k=(n+h/30)%12;const c=l-a*Math.max(-1,Math.min(k-3,9-k,1));return Math.round(c*255).toString(16).padStart(2,"0")};return"#"+f(0)+f(8)+f(4)}
const decoN=()=>DECO.filter(d=>S.deco[d.id]).length;
const SHOP2=[{id:"lamp",n:"Glühpilz-Laterne",d:"Leuchtet dir den Weg – ohne sie traut sich Quaxi nicht in den Dunkelwald.",c:150,ic:"candle",once:1},{id:"gold",n:"Glückspilz",d:"60 Sekunden doppelte Münzen",c:60,ic:"shroom"},{id:"feder",n:"Federpilz",d:"60 Sekunden schneller laufen und länger schweben",c:45,ic:"wing"},{id:"tee",n:"Rettungstee",d:"Rettet dich einmal, wenn alle Herzen weg sind (höchstens 3)",c:35,ic:"rheart"}];
const BUF={gold:0,feder:0};
const UPS=[{id:"jump",ic:"leg",n:"Sprungkraft",d:"Höher und weiter springen. Ab Stufe 2 schaffst du den Sprung über die Schlucht.",max:3,c:[40,120,300]},{id:"dbl",ic:"wing",n:"Doppelsprung",d:"Ein zweiter Sprung in der Luft",max:1,c:[220]},{id:"tng",ic:"tongue",n:"Lange Zunge",d:"Zunge reicht weiter",max:3,c:[50,150,320]},{id:"swim",ic:"wave",n:"Schwimmflossen",d:"Schneller schwimmen – und stark genug für den reißenden Fluss",max:1,c:[80]},{id:"hp",ic:"rheart",n:"Extra-Herz",d:"Ein Herz mehr",max:2,c:[100,260]}];
const HATS=[{id:"stroh",n:"Strohhut",c:60},{id:"blume",n:"Blütenkranz",c:90},{id:"pirat",n:"Piratenhut",c:180},{id:"zylinder",n:"Zylinder",c:260},{id:"krone",n:"Froschkönig-Krone",c:0,only:1,how:"Ein Geheimnis auf dem Wolkengipfel"},{id:"mond",n:"Mondschleier",c:0,only:1,how:"Ein Geheimnis im Dunkelwald – nachts"},{id:"schatz",n:"Schatzsucher-Hut",c:0,only:1,how:"Der Kronschatz"},{id:"gaertner",n:"Gärtnerhut",c:0,only:1,how:"Mission „Prachtvolles Heim“"},{id:"feder",n:"Storchenfeder",c:0,only:1,how:"Mission „Storchenschreck“"},{id:"helm",n:"Rennhelm",c:0,only:1,how:"Mission „Goldläufer“"},{id:"sonne",n:"Sonnenkrone",c:0,only:1,how:"7 Tage Tagesaufgaben in Folge"}];
const ITEMS={perle:{n:"Perlenflossen",d:"Du schwimmst viel schneller.",ic:"drops"},kherz:{n:"Kristallherz",d:"Ein zusätzliches Herz – für immer.",ic:"rheart"},glutherz:{n:"Glutherz",d:"Noch ein zusätzliches Herz – für immer.",ic:"rheart"},eichel:{n:"Glückseichel",d:"Gefangene Fliegen bringen 10 % mehr Münzen.",ic:"coin"},kompass:{n:"Eulen-Kompass",d:"Die Karte zeigt unentdeckte Geheimnisse als Fragezeichen.",ic:"pin"},wolke:{n:"Wolkenschuhe",d:"Du springst höher und weiter.",ic:"cloud"},klee:{n:"Glücksklee",d:"Jede Fliege bringt ein Viertel mehr Münzen.",ic:"blossom"}};
const CHEST_R={c1:{c:150,it:"perle"},c2:{c:120,it:"kherz"},c3:{c:150,it:"kompass"},c4:{c:200,it:"wolke"},c5:{c:150,it:"klee"},c6:{c:1000,hat:"schatz"},c7:{c:250,it:"eichel"},c8:{c:300,sp:["frost",2]},c9:{c:400,sp:["blitz",1]},c10:{c:500,it:"glutherz"}};
const DIG_R=[30,"tee",45,60,"gold",35,"tee",80,50,100];
const MIS=[
 {id:"q1",ic:"fly",n:"Erste Happen",d:"Fang 10 Fliegen mit der Zunge.",g:10,k:"any",r:30},
 {id:"q2",ic:"swirl",n:"Weltenbummler",d:"Entdecke 3 Portale. Lauf einfach an ihnen vorbei.",g:3,k:"por",r:50},
 {id:"q3",ic:"rheart",n:"Kinderstube",d:"Drei Kaulquappen sind ausgebüxt. Lauf zu ihnen und führ sie zur Kinderstube im Dorf.",g:3,k:"tad",r:90},
 {id:"q4",ic:"mosq",n:"Libellen-Jagd",d:"Fang 8 Libellen – am Teich und auf der Wiese.",g:8,k:"libelle",r:60},
 {id:"q5",ic:"tools",n:"Über den Fluss",d:"Lass den Biber die Nordbrücke reparieren oder kauf Schwimmflossen.",g:1,k:"north",r:60},
 {id:"q6",ic:"chest",n:"Schatzsucher",d:"Öffne eine Schatztruhe. Eine steht auf der Insel im Großen Teich.",g:1,k:"chest",r:80},
 {id:"q7",ic:"hammer",n:"Buddelfrosch",d:"Grab an 3 Stellen, wo die Erde aufgewühlt ist.",g:3,k:"dig",r:70},
 {id:"q8",ic:"bulb",n:"Laternen-Licht",d:"Kauf die Laterne beim Pilz-Händler und fang 12 Glühwürmchen.",g:12,k:"gluehw",r:100},
 {id:"q9",ic:"medal",n:"Auf die Plätze!",d:"Lauf ein Ringrennen und hol eine Medaille.",g:1,k:"medal",r:80},
 {id:"q10",ic:"glowstar",n:"Goldsucher",d:"Finde 4 versteckte goldene Fliegen.",g:4,k:"gold",r:160},
 {id:"q11",ic:"frog",n:"Ein eigenes Zuhause",d:"Kauf beim Schreiner 2 Dinge für Quaxis Hütte.",g:2,k:"deco",r:120},
 {id:"q12",ic:"bolt",n:"Combo-Künstler",d:"Fang 15 Fliegen kurz hintereinander (Combo 15).",g:15,k:"combo",r:120},
 {id:"q13",ic:"fist",n:"Storchenschreck",d:"Besiege Storch Klapperschnabel in der Arena auf der Wiese. Triff seinen Kopf mit der Zunge oder spring drauf, wenn der Schnabel im Boden steckt!",g:1,k:"boss",r:250,hat:"feder"},
 {id:"q14",ic:"map",n:"Kartenleser",d:"Finde die 4 Stücke der Schatzkarte.",g:4,k:"frag",r:150},
 {id:"q15",ic:"star",n:"Sternenstaub",d:"Fang 6 Sternfliegen am Wolkengipfel.",g:6,k:"stern",r:150},
 {id:"q16",ic:"key",n:"Geheimniskrämer",d:"Entdecke 8 Geheimnisse. Der Molch kennt Tipps …",g:8,k:"sec",r:200},
 {id:"q28",ic:"globe",n:"Neue Horizonte",d:"Die Welt ist groß! Entdecke 9 verschiedene Gebiete – im Osten und Süden warten neue.",g:9,k:"zones",r:250},
 {id:"q17",ic:"rainbow",n:"Ein seltener Fang",d:"Fang eine schillernde Regenbogenfliege – sie taucht überall ganz selten auf.",g:1,k:"regenbogen",r:200},
 {id:"q18",ic:"moon",n:"Nachtfalter",d:"Fang 3 Mondmotten. Sie fliegen nur nachts im Dunkelwald.",g:3,k:"mondmotte",r:180},
 {id:"q19",ic:"cloud",n:"Wolkenfänger",d:"Fang 3 Wolkenfalter am Wolkengipfel.",g:3,k:"wolkenfalter",r:220},
 {id:"q29",ic:"fire",n:"Glutfänger",d:"Fang 8 Glutfunken am Glutberg im Südosten. Vorsicht vor der Lava!",g:8,k:"funke",r:260},
 {id:"q30",ic:"diam",n:"Kristallklar",d:"Fang 5 Kristallfalter in den Kristallhöhen ganz im Nordosten.",g:5,k:"kristall",r:320},
 {id:"q20",ic:"trophy",n:"Teichmeister",d:"Fang insgesamt 150 Fliegen.",g:150,k:"total",r:250},
 {id:"q21",ic:"medal",n:"Goldläufer",d:"Hol Gold in beiden Ringrennen.",g:2,k:"gold3",r:400,hat:"helm"},
 {id:"q22",ic:"planet",n:"Fliegen-Forscher",d:"Fang 7 verschiedene Fliegenarten. Das Album liegt in der Sternwarte.",g:7,k:"album",r:400},
 {id:"q31",ic:"chest",n:"Schätze der Fremde",d:"Öffne die 4 Truhen der neuen Gebiete: Herbstwald, Kristallhöhen, Sonneninsel und Glutberg.",g:4,k:"newchest",r:500},
 {id:"q32",ic:"fire",n:"Meisterschmied",d:"Lass in der Glut-Schmiede einen Waffen-Splitter schmieden.",g:1,k:"forge",r:300},
 {id:"q23",ic:"crown",n:"Der Kronschatz",d:"Die vollständige Schatzkarte zeigt ein X. Grab dort!",g:1,k:"c6",r:300},
 {id:"q24",ic:"bolt",n:"Combo-Meister",d:"Schaff eine Combo von 40.",g:40,k:"combo",r:300},
 {id:"q25",ic:"trophy",n:"Fliegen-Legende",d:"Fang insgesamt 600 Fliegen.",g:600,k:"total",r:600},
 {id:"q26",ic:"crown",n:"Prachtvolles Heim",d:"Stell alle 8 Deko-Stücke ins Dorf.",g:8,k:"deco",r:800,hat:"gaertner"},
 {id:"q27",ic:"key",n:"Hüter aller Geheimnisse",d:"Entdecke alle "+SECRETS.length+" Geheimnisse der Welt.",g:SECRETS.length,k:"sec",r:1500}];
const misActive=()=>{const out=[];for(const m of MIS){if(S.mis[m.id])continue;out.push(m);if(out.length>=3)break}return out};
function misProg(m){switch(m.k){case"total":return S.flies;case"gold":return Object.keys(S.gold).length;case"tad":return Object.keys(S.tad).length;case"deco":return decoN();case"medal":return Object.values(S.tt).reduce((a,o)=>a+(o.m|0),0);
 case"gold3":return Object.values(S.tt).filter(o=>o.m>=3).length;case"boss":return S.bw|0;case"album":return Object.keys(FT).filter(k=>!FT[k].ev&&S.cnt[k]).length;case"por":return Object.keys(S.por).length;case"chest":return Object.keys(S.chest).length;
 case"dig":return Object.keys(S.dig).length;case"frag":return Object.keys(S.frag).length;case"sec":return secCount();case"north":return S.br.nord||U("swim")?1:0;case"c6":return S.chest.c6?1:0;case"zones":return Object.keys(S.zones).length;case"newchest":return["c7","c8","c9","c10"].filter(k=>S.chest[k]).length}return S.mp[m.id]|0}
function misAdd(k,n){let ch=0;for(const m of misActive()){if(m.k===k||(m.k==="any"&&FT[k])){S.mp[m.id]=(S.mp[m.id]|0)+(n||1);ch=1}}if(ch)misCheck()}
let misBusy=0;function misCheck(){if(misBusy)return;misBusy=1;for(let g=0;g<5;g++){let any=0;for(const m of misActive()){if(misProg(m)>=m.g&&!S.mis[m.id]){S.mis[m.id]=1;any=1;S.coins+=m.r;xpAdd(m.r/4);if(m.hat)S.hats[m.hat]=1;banner("Mission geschafft",m.n+" · +"+m.r+" Münzen"+(m.hat?" · neuer Hut!":""),m.ic);sfx("level");pop(F.x,F.y,"#ffd75a",30);save()}}if(!any)break}misBusy=0;trkDraw()}
// ================= Geheimnisse, Schätze =================
function secFound(label){xpAdd(40);const n=secCount();banner("Geheimnis entdeckt!",label+" · "+n+" von "+SECRETS.length,"key");misCheck()}
function specGet(id,coins,extra){if(S.sec[id])return;S.sec[id]=1;const s=SPEC.find(o=>o.id===id);S.coins+=coins;floatTxt(F.x,F.y-F.z-90,"+"+coins,"#ffd75a");sfx("treasure");pop(F.x,F.y,"#ffd75a",30);if(extra)extra();secFound(s.n);coinDraw();save()}
function openChest(c){if(S.chest[c.id])return;chestAnim(c);const r=CHEST_R[c.id];S.chest[c.id]=1;S.coins+=r.c;xpAdd(60);let txt="+"+r.c+" Münzen";if(r.it){S.it[r.it]=1;txt+=" · "+ITEMS[r.it].n+"!";if(r.it==="kherz"||r.it==="glutherz"){F.hp=maxHp();hpDraw()}}if(r.sp){S.wp=S.wp||{};S.wp[r.sp[0]]=(S.wp[r.sp[0]]|0)+r.sp[1];txt+=" · "+r.sp[1]+"× "+WPN.find(w=>w.id===r.sp[0]).n.replace("zunge","-Splitter")+"!";setTimeout(wpCheck,900)}if(r.hat){S.hats[r.hat]=1;S.hat=r.hat;txt+=" · Schatzsucher-Hut!"}
 sfx("treasure");setTimeout(()=>sfx("fanfare"),350);shake=6;for(let i=0;i<46;i++){const a=Math.random()*TAU;PT.push({x:c.x||F.x,y:(c.y||F.y)+2,z:20,vx:Math.cos(a)*160,vy:Math.sin(a)*90,vz:260+Math.random()*220,t:1.1+Math.random()*.6,c:i%3?"#ffd75a":i%2?"#fff":"#8cdcff",r:2.5+Math.random()*3})}
 floatTxt(F.x,F.y-110,c.n+"!","#fff2d2");banner(c.n,txt,"chest");secFound(c.n);coinDraw();save();
 if(r.it)setTimeout(()=>openOv(`<h2>${IC("chest")} ${c.n}</h2><div class="sub">In der Truhe glänzt etwas …</div><div class="card"><div class="ic">${IC(ITEMS[r.it].ic)}</div><div class="b"><div class="t">${ITEMS[r.it].n}</div><div class="d">${ITEMS[r.it].d}</div></div></div><div class="card"><div class="ic">${IC("coin")}</div><div class="b"><div class="t">+${r.c} Münzen</div></div></div>`),1800)}
function doDig(d){if(S.dig[d.id])return;S.dig[d.id]=1;const i=DIGS.indexOf(d),r=DIG_R[i%DIG_R.length];sfx("thud");pop(d.x,d.y,"#8a6a42",16,140);shake=3;
 if(r==="tee"){if((S.inv.tee|0)<3){S.inv.tee=(S.inv.tee|0)+1;banner("Ausgegraben!","Ein Rettungstee! ("+S.inv.tee+"/3)","rheart")}else{S.coins+=40;banner("Ausgegraben!","+40 Münzen","coin")}}
 else if(r==="gold"){BUF.gold=Math.max(BUF.gold,0)+60;banner("Ausgegraben!","Ein Glückspilz – 60 Sekunden doppelte Münzen!","shroom")}else{const r2=Math.round(r*(1+TL("nase")*.3));S.coins+=r2;floatTxt(d.x,d.y-60,"+"+r2);banner("Ausgegraben!","+"+r2+" Münzen","coin")}xpAdd(25);
 sfx("coin");misCheck();coinDraw();bufDraw();save()}
let echoT=0,wishCd=0;
function wishToss(){if(S.coins<5){toast("Du brauchst 5 Münzen für einen Wunsch.");return}if(wishCd>0)return;wishCd=1.2;S.coins-=5;S.wish=(S.wish|0)+1;sfx("coin");PT.push({x:F.x,y:F.y,z:40,vx:(WELL.x-F.x)*1.6,vy:(WELL.y-F.y)*1.6,vz:300,t:.65,c:"#ffd75a",r:4});
 setTimeout(()=>{splash(WELL.x,WELL.y);let msg;const r=Math.random();if(S.wday!==today()){S.wday=today();const g=30+Math.floor(Math.random()*31);S.coins+=g;msg="Der erste Wunsch des Tages: +"+g+" Münzen!";sfx("treasure")}
  else if(r<.5)msg="Plopp … die Münze versinkt. Vielleicht beim nächsten Mal!";else if(r<.8){const g=8+Math.floor(Math.random()*8);S.coins+=g;msg="Der Brunnen gluckst: +"+g+" Münzen";sfx("coin")}else if(r<.92){BUF.gold=Math.max(0,BUF.gold)+30;msg="Ein goldener Schimmer – 30 Sekunden doppelte Münzen!";sfx("level")}else{S.coins+=50;msg="Dein Wunsch wird wahr: +50 Münzen!";sfx("treasure")}
  toast(msg);if(!S.sec.brunnen)specGet("brunnen",10);coinDraw();bufDraw();save()},650)}
// ================= Kontext-Aktionen =================
let nearB=null;function nearSet(o){if(o===nearB||(o&&nearB&&o.key===nearB.key))return;nearB=o;const a=$("act");if(o){a.innerHTML=IC(o.ic)+"<span>"+o.n+"</span>";a.style.display="flex"}else a.style.display="none"}
function findAct(){if(BOSS.on||RACE.on||F.air||scene==="arena")return null;const x=F.x,y=F.y;
 if(scene==="cave"){if(Math.hypot(x-CAVE.molch.x,y-CAVE.molch.y)<80)return{key:"molch",n:"Molch fragen (20)",ic:"eyes"};const c=CHESTS[1];if(!S.chest.c2&&Math.hypot(x-c.x,y-c.y)<60)return{key:"chest",n:"Truhe öffnen",ic:"chest",c};return null}
 for(const b of BLD)if(Math.abs(x-b.x)<b.fw/2&&y>b.y-6&&y<b.y+80)return{key:"b"+b.id,id:b.id,n:b.n,ic:b.ic};
 for(const p of PORT)if(S.por[p.id]&&Math.hypot(x-p.x,y-p.y)<58)return{key:"p"+p.id,id:"portal",n:"Portal: Schnellreise",ic:"swirl",p};
 if(Math.hypot(x-WELL.x,(y-WELL.y)*1.3)<WELL.r+48)return{key:"well",n:"Münze werfen (5)",ic:"coin"};
 const th=SPEC[2];if(Math.hypot(x-th.x,y-th.y)<70)return{key:"thron",n:S.sec.thron?"Auf dem Thron sitzen":"Platz nehmen",ic:"crown"};
 for(const c of CHESTS){if(c.cave||S.chest[c.id])continue;if(c.dig&&Object.keys(S.frag).length<4)continue;if(Math.hypot(x-c.x,y-c.y)<58)return{key:"c"+c.id,n:c.dig?"Hier graben!":"Truhe öffnen",ic:c.dig?"hammer":"chest",c}}
 for(const d of DIGS)if(!S.dig[d.id]&&Math.hypot(x-d.x,y-d.y)<46)return{key:"d"+d.id,n:"Graben",ic:"hammer",d};
 if(BOSS.st==="idle"&&Math.hypot(x-ARENA_SPOT.x,y-ARENA_SPOT.y)<80)return{key:"boss",n:"Storch herausfordern",ic:"fist"};
 for(const r of RACES)if(Math.hypot(x-r.sx,y-r.sy)<64)return{key:"r"+r.id,n:r.n+" starten",ic:"flag",r};
 return null}
function doAct(){const o=nearB;if(!o)return;const k=o.key;
 if(k==="molch")showMolch();else if(k==="chest"||k[0]==="c"&&o.c){openChest(o.c);nearSet(null)}else if(k[0]==="d"&&o.d){doDig(o.d);nearSet(null)}else if(k==="well")wishToss();
 else if(k==="thron"){F.x=SPEC[2].x;F.y=SPEC[2].y-6;F.dir="d";F.sit=2.5;sfx("croak");if(!S.sec.thron)specGet("thron",100,()=>{S.hats.krone=1;S.hat="krone";toast("Die Krone passt wie angegossen! Du bist der Froschkönig.")})}
 else if(k==="boss")bossStart();else if(o.r)raceStart(o.r);else if(o.id==="portal")showMap();else if(o.id)openBld(o.id)}
// ================= Spielschleife =================
let last=performance.now(),started=false,ovOpen=false;const paused=()=>ovOpen||!started;
let zoneShown="",zoneT=0,actT=0,fogDirty=0,rainT=200+Math.random()*200,rain=0,rainOn=false,storm=0,boltT=0,boltAt=-9,boltS=null,rbowT=-999;
const FOGN=90,FOG=new Uint8Array(FOGN*FOGN);if(S.fog&&S.fog.length===FOGN*FOGN)for(let i=0;i<FOG.length;i++)FOG[i]=S.fog.charCodeAt(i)===49?1:0;else if(S.fog&&S.fog.length===52*52)for(let j=0;j<52;j++)for(let i=0;i<52;i++)FOG[j*FOGN+i]=S.fog.charCodeAt(j*52+i)===49?1:0;else if(S.fog&&S.fog.length===72*72)for(let j=0;j<72;j++)for(let i=0;i<72;i++)FOG[j*FOGN+i]=S.fog.charCodeAt(j*72+i)===49?1:0;
let fogCell=-1;function fogReveal(){const cx=Math.floor(F.x/100),cy=Math.floor(F.y/100),c=cy*FOGN+cx;if(c===fogCell)return;fogCell=c;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){if(i*i+j*j>18)continue;const x=cx+i,y=cy+j;if(x<0||y<0||x>=FOGN||y>=FOGN)continue;if(!FOG[y*FOGN+x]){FOG[y*FOGN+x]=1;fogDirty=1}}}
function fogPack(){let s="";for(let i=0;i<FOG.length;i++)s+=FOG[i]?"1":"0";S.fog=s}
const ZMUS={dorf:[0,2],wiese:[3,1],wald:[4],teich:[2,0],klippen:[6,1],gipfel:[5],sumpf:[4,2],cave:[4],herbst:[3,0],kristall:[5,6],pilzhain:[4,2],strand:[1,3],glut:[6,7],frost:[5,6],bluete:[3,0],wueste:[6,1],kueste:[1,3],ruinen:[4,6]};
const ZAMB={dorf:{pond:.2,wind:.3,night:0,birds:1,frogs:1,bees:.2,drip:0,chime:0},teich:{pond:.6,wind:.3,night:0,birds:.6,frogs:1.8,bees:0,drip:0,chime:0},wiese:{pond:0,wind:.45,night:0,birds:1.4,frogs:.3,bees:1,drip:0,chime:0},
 wald:{pond:0,wind:.15,night:.9,birds:.1,frogs:.6,bees:0,drip:1,chime:0},klippen:{pond:0,wind:.9,night:0,birds:.5,frogs:0,bees:0,drip:.3,chime:0},gipfel:{pond:0,wind:1.3,night:0,birds:.15,frogs:0,bees:0,drip:0,chime:1},sumpf:{pond:.35,wind:.1,night:.8,birds:0,frogs:1.6,bees:0,drip:.6,chime:0},cave:{pond:.2,wind:0,night:0,birds:0,frogs:0,bees:0,drip:1.4,chime:.5},
 herbst:{pond:.1,wind:.7,night:.2,birds:.9,frogs:.3,bees:.1,drip:0,chime:0,rustle:1},kristall:{pond:0,wind:.7,night:0,birds:0,frogs:0,bees:0,drip:.2,chime:1.6,hum:.5},pilzhain:{pond:.2,wind:.1,night:.9,birds:0,frogs:1,bees:0,drip:.8,chime:.3,hum:1},strand:{pond:.4,wind:.8,night:0,birds:.3,frogs:0,bees:0,drip:0,chime:0,surf:1,gull:1},glut:{pond:0,wind:1.1,night:.2,birds:0,frogs:0,bees:0,drip:0,chime:0,lava:1},
 frost:{pond:0,wind:1.4,night:0,birds:.1,frogs:0,bees:0,drip:0,chime:.9},bluete:{pond:.3,wind:.3,night:0,birds:1.2,frogs:.4,bees:.8,drip:0,chime:.5},wueste:{pond:0,wind:1.3,night:.3,birds:0,frogs:0,bees:0,drip:0,chime:0,rustle:.3},kueste:{pond:.5,wind:.8,night:0,birds:.4,frogs:0,bees:0,drip:0,chime:0,surf:1,gull:.8},ruinen:{pond:.1,wind:.5,night:.6,birds:.3,frogs:.4,bees:0,drip:.4,chime:.3}};
let curPool="";function musicPool(p){const k=p.join(",");if(k===curPool)return;curPool=k;if(window.QXA&&QXA.pool)QXA.pool(p)}
function musicZone(force){if(force)curPool="";if(BOSS.on||AR.on){musicPool([7]);return}if(RACE.on||EV.on){musicPool([1]);return}const z=scene==="cave"?"cave":biomeAt(F.x,F.y);musicPool(nightK()>.6&&z!=="cave"?[4,5]:ZMUS[z])}
function enterCave(){scene="cave";F.x=CAVE.exit.x;F.y=CAVE.exit.y-60;F.vx=F.vy=0;F.z=0;F.air=false;F.dir="u";camX=F.x-VW/2;camY=F.y-VH/2;sfx("splash");musicZone(true);toast("Eine Höhle hinter dem Wasserfall!");if(!S.sec.hoehle)setTimeout(()=>specGet("hoehle",60),500)}
function leaveCave(){scene="world";F.x=2215;F.y=1175;F.vx=F.vy=0;F.dir="d";camX=F.x-VW/2;camY=F.y-VH/2;musicZone(true)}
let holdT=0;function step(dt){T+=dt;chestFxStep(dt);critStep(dt);
 if(!BOSS.on&&!RACE.on&&scene==="world")S.tod=(S.tod+dt/480)%1;
 if(F.sit>0){F.sit-=dt;IN.jp=0}else moveFrog(dt);
 dqStep(dt);tutStep(dt);luckStep(dt);spkStep();vilStep(dt);rwStep();bossStep(dt);raceStep(dt);arStep(dt);armStep(dt);tongueStep(dt);flyStep(dt);enemyStep(dt);atmStep(dt);
 if(EV.on){EV.t-=dt;if(EV.t<=0){toast("Der Schwarm ist weitergezogen.");evEnd()}}else if(scene==="world"&&!BOSS.on&&!RACE.on){EV.next-=dt;if(EV.next<=0)evStart()}
 // Regen kommt und geht
 rainT-=dt;if(rainT<=0){rainOn=!rainOn;rainT=rainOn?50+Math.random()*40:240+Math.random()*260;if(rainOn){storm=Math.random()<.35?1:0;boltT=6+Math.random()*6}else if(rain>.5&&scene==="world")rbowT=T;if(rainOn&&scene==="world")toast(storm?"Ein Gewitter zieht auf – Blitz und Donner!":"Es fängt an zu regnen – jetzt schwirren mehr Fliegen herum!")}weatherStep(dt);rain+=((rainOn&&scene==="world"?1:0)-rain)*dt*.4;
 if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
 holdT-=dt;if(IN.t&&!F.tng&&holdT<=0){if(tongueAuto(true))holdT=.12;else holdT=.05}
 for(const k in BUF)if(BUF[k]>0){BUF[k]-=dt;if(BUF[k]<=0){BUF[k]=0;bufDraw()}}if(Math.floor(T)!==Math.floor(T-dt))bufDraw();
 F.inv=Math.max(0,F.inv-dt);F.land=Math.max(0,F.land-dt);F.stretch=Math.max(0,F.stretch-dt*1.6);F.flip=Math.max(0,(F.flip||0)-dt);F.sac=Math.max(0,F.sac-dt);wishCd=Math.max(0,wishCd-dt);
 F.blink-=dt;if(F.blink<-.12)F.blink=2+Math.random()*3;
 const still=Math.hypot(F.vx,F.vy)<12&&!F.air&&!F.tng;if(still){F.idleT+=dt;if(F.idleT>6){F.idleT=-Math.random()*3;F.sac=.7;if(Math.random()<.6)sfx("croak")}}else F.idleT=0;
 if(scene==="world"){
  // Kaulquappen
  for(const t of TAD){if(S.tad[t.id])continue;if(!t.fol&&Math.hypot(F.x-t.x,F.y-t.y)<60){t.fol=true;toast("Eine Kaulquappe folgt dir! Bring sie zur Kinderstube im Dorf.");sfx("croak")}
   if(t.fol){const k=TAD.filter(o=>o.fol&&!S.tad[o.id]).indexOf(t);const v={r:[-1,0],l:[1,0],u:[0,1],d:[0,-1]}[F.dir];const tx=F.x+v[0]*(44+k*30),ty=F.y+v[1]*(30+k*24);t.x+=(tx-t.x)*Math.min(1,dt*4);t.y+=(ty-t.y)*Math.min(1,dt*4);
    const kb=bld("kinder");if(Math.hypot(F.x-kb.x,F.y-kb.y-30)<140){S.tad[t.id]=1;t.fol=false;banner("Kaulquappe gerettet!",Object.keys(S.tad).length+" von 3 sind zu Hause","rheart");sfx("treasure");pop(t.x,t.y,"#9fe0ff",16);misCheck();save()}}}
  // Kartenstücke
  for(const f of FRAGS)if(!S.frag[f.id]&&Math.hypot(F.x-f.x,F.y-f.y)<44){S.frag[f.id]=1;const n=Object.keys(S.frag).length;banner("Schatzkarten-Stück!",n+" von 4"+(n===4?" – die Karte zeigt jetzt ein X!":""),"map");sfx("treasure");pop(f.x,f.y,"#f2d9a0",22);misCheck();save()}
  // Portale entdecken
  for(const p of PORT)if(!S.por[p.id]&&Math.hypot(F.x-p.x,F.y-p.y)<90){S.por[p.id]=1;banner("Portal entdeckt",p.n+" – Schnellreise über die Karte","swirl");sfx("treasure");misCheck();save()}
  if(!S.cpx||Math.hypot(F.x-S.cpx,F.y-S.cpy)>60)for(const p of PORT)if(Math.hypot(F.x-p.x,F.y-p.y)<70&&S.por[p.id]){S.cpx=p.x;S.cpy=p.y+50}
  // Geheimnisse
  if(still&&Math.hypot(F.x-SPEC[0].x,F.y-SPEC[0].y)<130){echoT+=dt;if(echoT>3&&!S.sec.echo){echoT=-99;sfx("croak");setTimeout(()=>sfx("croak"),450);setTimeout(()=>sfx("croak"),900);toast("Quak … quak … quak … der Felsen antwortet!");specGet("echo",50)}}else echoT=Math.max(0,echoT);
  if(!S.sec.mond&&nightK()>.6&&Math.hypot(F.x-SPEC[1].x,(F.y-SPEC[1].y)*1.3)<70)specGet("mond",80,()=>{S.hats.mond=1;toast("Mondlicht fällt in den Steinkreis … ein Mondschleier für dich!")});
  if(!S.sec.lily&&!F.air&&Math.hypot(F.x-LILYBIG.x,F.y-LILYBIG.y)<LILYBIG.r-6)specGet("lily",40,()=>{F.hp=maxHp();hpDraw();toast("Ein herrlicher Platz zum Sonnen. Alle Herzen voll!")});
  if(F.swim&&inBlob(LAKES[2],F.x,F.y)&&F.y<LAKES[2].cy-10)enterCave();
  newAreaStep(dt,still);
  // Gebiete
  const b=biomeAt(F.x,F.y);if(b!==zoneShown){zoneShown=b;const e=$("zone");e.textContent=BIO[b].n;e.style.opacity=1;clearTimeout(e._t);e._t=setTimeout(()=>e.style.opacity=0,2600);if(!S.zones[b]){S.zones[b]=1;if(Object.keys(S.zones).length>1){S.coins+=20;banner("Neues Gebiet!",BIO[b].n+" · +20 Münzen","globe");sfx("treasure");coinDraw()}save()}musicZone()}
  fogReveal()}
 else{ // Höhle
  if(F.y>CAVE.exit.y-14&&Math.abs(F.x-CAVE.exit.x)<60)leaveCave()}
 zoneT-=dt;if(zoneT<=0){zoneT=1;musicZone()}
 actT-=dt;if(actT<=0){actT=.12;nearSet(paused()?null:findAct())}
 // Partikel
 for(let i=PT.length-1;i>=0;i--){const p=PT[i];p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.vz!==undefined){if(p.fl){p.vz*=.97;p.vx*=.96;p.vy*=.96}else p.vz-=900*dt;p.z+=p.vz*dt;if(p.z<0&&!p.fl){p.z=0;p.vz*=-.3;p.vx*=.6;p.vy*=.6}}else p.vy+=600*dt;if(p.t<=0)PT.splice(i,1)}
 for(let i=FTX.length-1;i>=0;i--){const t=FTX[i];t.life-=dt;t.y-=40*dt;if(t.life<=0)FTX.splice(i,1)}
 for(let i=RIP.length-1;i>=0;i--){RIP[i].t+=dt;if(RIP[i].t>1.4)RIP.splice(i,1)}
 // Kamera
 let tx=F.x-VW/2+F.vx*.22,ty=F.y-F.z*.3-VH*.54+F.vy*.18;if(BOSS.on){tx=lerp(tx,ARENA.x-VW/2,.5);ty=lerp(ty,ARENA.y-VH/2,.5)}
 camX+=(tx-camX)*Math.min(1,dt*4.5);camY+=(ty-camY)*Math.min(1,dt*4.5);if(scene==="world"){camX=clamp(camX,0,W-VW);camY=clamp(camY,0,H-VH)}
 shake=Math.max(0,shake-dt*30);
 if(scene==="world"){S.x=F.x;S.y=F.y}if(saveT>0){saveT-=dt;if(saveT<=0)save()}
 if(window.QXA&&QXA.ready){QXA.intensity(BOSS.on||AR.on||RACE.on||EV.on||F.tng||Math.hypot(F.vx,F.vy)>150?2:1);const z=scene!=="world"?"cave":biomeAt(F.x,F.y),A=ZAMB[z],n=nightK();let wn=0;if(scene==="world")for(const[ox,oy]of[[0,0],[160,0],[-160,0],[0,160],[0,-160]])if(waterAt(F.x+ox,F.y+oy))wn+=.25;
  const fd=Math.hypot(F.x-2350,F.y-1080);QXA.amb({heap:0,pond:Math.min(1.2,wn+A.pond),wind:A.wind+rain*.5,night:A.night+n*1.1,birds:A.birds*(1-n*.85)*(1-rain*.7),frogs:A.frogs+n*.8+rain*.6,bees:A.bees*(1-n)*(1-rain),drip:A.drip+rain*1.5,chime:A.chime,surf:(A.surf||0),gull:(A.gull||0)*(1-n*.9)*(1-rain*.6),lava:(A.lava||0),rustle:(A.rustle||0)*(1+rain*.5),hum:(A.hum||0)*(.6+n*.6),fall:scene==="world"?Math.max(0,1-fd/800):0})}}

// ================= Tagesaufgaben mit Serie =================
const DQP=[{k:"flies",n:"Fliegen futtern",ic:"fly",g:[15,25,40],r:[25,35,50]},{k:"wk",n:"Wespen betäuben",ic:"star",g:[2,3,5],r:[30,40,60]},{k:"dist",n:"Weit wandern",ic:"leg",g:[300,500,800],u:"m",r:[25,35,50]},
 {k:"earn",n:"Münzen verdienen",ic:"coin",g:[60,100,160],r:[25,35,50]},{k:"swd",n:"Schwimmen",ic:"globe",g:[60,120,200],u:"m",r:[25,35,50]},{k:"jmp",n:"Hüpfen",ic:"leg",g:[25,40,60],r:[20,30,40]}];
function dqVal(k){return k==="flies"?S.flies|0:Math.floor(S[k]||0)}
function dqInit(){const d=today();if(S.dq&&S.dq.d===d)return;let seed=0;for(const c of d)seed=seed*31+c.charCodeAt(0)|0;const rnd=()=>{seed=seed*1103515245+12345|0;return((seed>>>8)&65535)/65536};
 const pool=DQP.slice(),l=[];for(let i=0;i<3;i++){const t=pool.splice(Math.floor(rnd()*pool.length),1)[0],lv=Math.min(2,Math.floor(rnd()*3));l.push({k:t.k,g:t.g[lv],r:t.r[lv],b:dqVal(t.k),done:0})}S.dq={d,l,all:0}}
function dqProg(q){return Math.max(0,Math.min(q.g,dqVal(q.k)-q.b))}
let dqT=0,dqLC=-1;
function dqStep(dt){if(!S.dq||S.dq.d!==today()){dqInit();trkDraw()}
 if(dqLC<0)dqLC=S.coins;if(S.coins>dqLC)S.earn=(S.earn||0)+(S.coins-dqLC);dqLC=S.coins;
 const sp=Math.hypot(F.vx,F.vy);if(scene==="world"&&sp>20){if(F.swim)S.swd=(S.swd||0)+sp*dt/10;else S.dist=(S.dist||0)+sp*dt/10}
 dqT-=dt;if(dqT>0)return;dqT=.5;let ch=false;
 for(const q of S.dq.l){if(!q.done&&dqProg(q)>=q.g){q.done=1;ch=true;const t=DQP.find(o=>o.k===q.k);S.coins+=q.r;dqLC=S.coins;sfx("coin");banner("Tagesaufgabe geschafft!",t.n+" · +"+q.r+" Münzen","okbox")}}
 if(!S.dq.all&&S.dq.l.every(q=>q.done)){S.dq.all=1;ch=true;const y=new Date(Date.now()-864e5),ys=y.getFullYear()+"-"+(y.getMonth()+1)+"-"+y.getDate();S.dqs=S.dqLast===ys?(S.dqs|0)+1:1;S.dqLast=today();
  const bonus=Math.round(80*(1+Math.min(6,S.dqs-1)*.2));S.coins+=bonus;dqLC=S.coins;sfx("treasure");pop(F.x,F.y-40,"#ffd75a",30,260);
  let extra="";if(S.dqs>=7&&!S.hats.sonne){S.hats.sonne=1;extra=" · Sonnenkrone!"}else if(S.dqs===3){S.inv.tee=(S.inv.tee|0)+2;extra=" · 2 Kräutertee"}
  setTimeout(()=>banner("Alle Tagesaufgaben!","Serie "+S.dqs+(S.dqs>1?" Tage":" Tag")+" · +"+bonus+" Münzen"+extra,"glowstar"),2700);bufDraw&&bufDraw()}
 if(ch){coinDraw();trkDraw();save()}else if(S.dq.l.some(q=>!q.done))trkDraw()}

// ================= Neue Gebiete: Logik =================
let glockeT=0,kraterMsg=0,volSmk=0;
function newAreaStep(dt,still){
 const gl=SPEC.find(s=>s.id==="glocke");if(!S.sec.glocke&&still&&Math.hypot(F.x-gl.x,(F.y-gl.y)*1.3)<70){glockeT+=dt;if(glockeT>3){glockeT=-99;[0,250,500,750].forEach((d,i)=>setTimeout(()=>sfx("beep"),d));
   specGet("glocke",120,()=>{S.wp=S.wp||{};S.wp.frost=(S.wp.frost|0)+1;toast("Die Kristalle singen … ein Frost-Splitter löst sich!");wpCheck();for(let i=0;i<30;i++){const a=Math.random()*TAU;PT.push({x:gl.x,y:gl.y,z:10,vx:Math.cos(a)*120,vy:Math.sin(a)*70,vz:200+Math.random()*200,t:1.2,c:i%2?"#d2f6ff":"#b48cff",r:2.5})}})}}else glockeT=Math.max(0,glockeT);
 const fe=SPEC.find(s=>s.id==="feen");if(!S.sec.feen&&nightK()>.6&&Math.hypot(F.x-fe.x,(F.y-fe.y)*1.3)<70)specGet("feen",100,()=>{S.hats.pilzkappe=1;toast("Die Pilze leuchten auf und tanzen … die Feen schenken dir eine Pilzkappe!")});
 const fl=SPEC.find(s=>s.id==="flasche");if(!S.sec.flasche&&Math.hypot(F.x-fl.x,F.y-fl.y)<56)specGet("flasche",60,()=>{for(let j=52;j<72;j++)for(let i=0;i<72;i++)FOG[j*FOGN+i]=1;fogDirty=1;toast("In der Flasche steckt eine alte Seekarte – der ganze Süden ist jetzt auf deiner Karte!")});
 const kr=SPEC.find(s=>s.id==="krater");if(!S.sec.krater&&Math.hypot(F.x-kr.x,F.y-kr.y)<110){if((S.cnt.funke|0)>=5)specGet("krater",200,()=>{S.wp=S.wp||{};S.wp.drache=(S.wp.drache|0)+1;shake=12;sfx("bossHit");toast("Der Vulkan grollt und spuckt einen glühenden Drachen-Splitter aus!");wpCheck()});else if(T>kraterMsg){kraterMsg=T+8;toast("Der Vulkan grollt … Bring ihm erst 5 Glutfunken.")}}
 if(inView(VOLC.x,VOLC.y-300,300)){volSmk-=dt;if(volSmk<=0){volSmk=.32;SMK.push({x:VOLC.x+(Math.random()-.5)*50,y:VOLC.y-300,t:0})}}}
// Lava: pulsierendes Glühen und Blasen
const LBUB=[];
function drawLavaFx(){let any=0;for(const l of LAVA){if(!inView(l.cx,l.cy,l.R+120))continue;any=1;const p=.5+.5*Math.sin(T*1.6+l.cx);X.save();X.globalCompositeOperation="lighter";X.globalAlpha=.35+.25*p;const r=l.R*1.9;X.drawImage(glowSpr("#ff8a3a"),l.cx-r,l.cy-r,r*2,r*2);X.restore();
  if(Math.random()<.12)LBUB.push({x:l.cx+(Math.random()-.5)*l.R*1.1,y:l.cy+(Math.random()-.5)*l.R*.8,t:0})}
 for(let i=LBUB.length-1;i>=0;i--){const b=LBUB[i];b.t+=1/60;if(b.t>.9||!lavaAt(b.x,b.y)){LBUB.splice(i,1);continue}const k=b.t/.9;X.strokeStyle=`rgba(255,240,170,${1-k})`;X.lineWidth=2;X.beginPath();X.arc(b.x,b.y,3+k*9,0,TAU);X.stroke();if(k>.7){X.fillStyle="#ffd060";X.beginPath();X.arc(b.x,b.y-(k-.7)*60,2,0,TAU);X.fill()}}
 if(any&&inView(VOLC.x,VOLC.y-300,200)){X.save();X.globalCompositeOperation="lighter";X.globalAlpha=.4+.2*Math.sin(T*2);X.drawImage(glowSpr("#ff8a3a"),VOLC.x-110,VOLC.y-410,220,220);X.restore()}}
// Glut-Schmiede
const funkeN=()=>Math.max(0,(S.cnt.funke|0)-(S.fkU|0));
function showSchmiede(){const done=S.smD===today();let h=`<h2>${IC("fire")} Glut-Schmiede</h2><div class="sub">Meisterin Funkenkröte schmiedet aus Glutfunken und Münzen echte Waffen-Splitter – aber nur einen am Tag. Glutfunken fängst du am Glutberg.</div>
 <div class="card"><div class="ic">${IC("fire")}</div><div class="b"><div class="t">Deine Glutfunken: ${funkeN()}</div><div class="d">Jeder Splitter kostet 8 Glutfunken und 700 Münzen.</div></div></div>`;
 for(const w of WPN){if(w.id==="stern")continue;const lock=w.cond&&!w.cond(),own=wpOwn(w.id),n=(S.wp||{})[w.id]|0,ok=!done&&!lock&&!own&&funkeN()>=8&&S.coins>=700;
  h+=`<div class="card ${own?"done":""}"><div class="ic">${IC(w.ic)}</div><div class="b"><div class="t">${w.n.replace("zunge","-Splitter")}</div><div class="d">${own?"Waffe gehört dir schon":lock?"Die Meisterin traut sich noch nicht – "+(w.how||"erst mehr Erfahrung"):n+" / "+w.need+" Splitter"}</div></div>${own?IC("okbox"):`<button class="buy ${ok?"":"dis"}" data-sm="${w.id}">${done?"Morgen":"Schmieden"}</button>`}</div>`}
 h+=`<button class="buy" id="smArm" style="width:100%;margin-top:8px">Rüstungsschmiede: schmieden & verbessern</button>`;openOv(h);$("smArm").onclick=showForge;$("ovB").querySelectorAll("[data-sm]").forEach(b=>b.onclick=()=>{if(S.smD===today()||funkeN()<8||S.coins<700)return;const w=WPN.find(o=>o.id===b.dataset.sm);if(w.cond&&!w.cond())return;S.coins-=700;S.fkU=(S.fkU|0)+8;S.smD=today();S.wp=S.wp||{};S.wp[w.id]=(S.wp[w.id]|0)+1;sfx("bossHit");setTimeout(()=>sfx("fanfare"),300);shake=6;misAdd("forge",1);wpCheck();coinDraw();save();showSchmiede();banner("Geschmiedet!",w.n.replace("zunge","-Splitter")+" · "+S.wp[w.id]+"/"+w.need,"fire")})}
// Kristall-Orakel: ein Hinweis pro Tag gratis
function showOrakel(){const open=SECRETS.filter(s=>!(s.k==="gold"?S.gold[s.id]:s.k==="chest"?S.chest[s.id]:S.sec[s.id])&&HINTS[s.id]);const free=S.orD!==today();
 let h=`<h2>${IC("diam")} Kristall-Orakel</h2><div class="sub">Der schwebende Kristall weiß, wo sich die Geheimnisse der Welt verstecken. Einmal am Tag flüstert er dir einen Hinweis zu.</div>
 <div class="card"><div class="ic">${IC("key")}</div><div class="b"><div class="t">Geheimnisse: ${secCount()} / ${SECRETS.length}</div><div class="prog"><i style="width:${secCount()/SECRETS.length*100}%"></i></div></div></div>`;
 if(S.orH&&HINTS[S.orH])h+=`<div class="card"><div class="ic">${IC("eyes")}</div><div class="b"><div class="t">Das Orakel flüstert …</div><div class="d">${HINTS[S.orH]}</div></div></div>`;
 h+=open.length?`<button class="buy ${free||S.coins>=80?"":"dis"}" id="orB" style="width:100%;margin-top:8px">${free?"Neuen Hinweis hören (gratis)":"Noch ein Hinweis · 80 "+IC("coin")}</button>`:`<div class="sub">Du hast alle Geheimnisse gefunden!</div>`;
 openOv(h);const b=$("orB");if(b)b.onclick=()=>{if(!free){if(S.coins<80)return;S.coins-=80}S.orD=today();const c=open.filter(s=>s.id!==S.orH),p=(c.length?c:open)[Math.floor(Math.random()*(c.length||open.length))];S.orH=p.id;sfx("beep");coinDraw();save();showOrakel()}}

// ================= Zeichnen: Hilfen =================
const SBASE={oak:10,birch:10,dark:10,pine:10,snowpine:10,willow:10,bush:6,thorn:6,rock:6,flowers:4,reed:4,mush:4,stump:6,lantern:4,stone:4,bigrock:8,throne:6,nesttree:8,lodge:8,autumn:10,leafpile:3,crystal:6,glowcry:5,gmush:10,palm:10,shell:2,dune:3,deadtree:8,lavarock:6,ember:3,bottle:3,volcano:16};
const SWAY={reed:.06,flowers:.05,bush:.02,willow:.025,oak:.012,birch:.018,dark:.008,pine:.01,snowpine:.01,thorn:.02,mush:.02,autumn:.012,palm:.02,gmush:.006,dune:.04};
function objSpr(o){const f=TREES[o.t];if(o.t==="rock")return f(o.s,o.big,biomeAt(o.x,o.y)==="gipfel");return f(o.s||0)}
function star(x,y,R,r){X.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r:R;X.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}X.closePath()}
function flyDraw(x,y,c,s,glow){if(glow){X.fillStyle=hexA(c,.25+.15*Math.sin(T*6+x));X.beginPath();X.arc(x,y,12*s,0,TAU);X.fill()}const fl=Math.sin(T*50+x)*.5+.5;X.fillStyle="rgba(230,245,255,.75)";X.beginPath();X.ellipse(x-3*s,y-5*s-fl*2,6*s,3*s,-.5,0,TAU);X.ellipse(x+3*s,y-5*s-fl*2,6*s,3*s,.5,0,TAU);X.fill();X.fillStyle=c;X.beginPath();X.ellipse(x,y,6*s,4.2*s,0,0,TAU);X.fill();X.strokeStyle=INK;X.lineWidth=1.5;X.stroke();X.fillStyle="#b02a2a";X.beginPath();X.arc(x+5*s,y-1*s,2*s,0,TAU);X.fill()}
function gshadow(x,y,rx,ry,a){X.fillStyle=`rgba(20,32,12,${a})`;X.beginPath();X.ellipse(x,y,rx,ry,0,0,TAU);X.fill()}

// Feste Sprites für Orte
const PORTSPR=()=>spr("portal",120,170,(x,w,h)=>{const b=h-8;shadow(x,w/2+8,b,52,12);x.strokeStyle=INK;x.lineWidth=3.5;const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,"#8a8698");g.addColorStop(.5,"#b8b4c4");g.addColorStop(1,"#77738a");x.fillStyle=g;
 x.beginPath();x.moveTo(w/2-48,b);x.lineTo(w/2-40,b-104);x.quadraticCurveTo(w/2,b-150,w/2+40,b-104);x.lineTo(w/2+48,b);x.lineTo(w/2+28,b);x.lineTo(w/2+24,b-96);x.quadraticCurveTo(w/2,b-124,w/2-24,b-96);x.lineTo(w/2-28,b);x.closePath();x.fill();x.stroke();
 x.strokeStyle="rgba(40,30,60,.35)";x.lineWidth=2;for(let k=0;k<5;k++){x.beginPath();x.moveTo(w/2-46+k*2,b-14-k*20);x.lineTo(w/2-28+k*1.2,b-14-k*20);x.moveTo(w/2+46-k*2,b-14-k*20);x.lineTo(w/2+28-k*1.2,b-14-k*20);x.stroke()}
 x.fillStyle="#6a9a4a";x.beginPath();x.ellipse(w/2-36,b-60,8,14,.3,0,TAU);x.ellipse(w/2+30,b-110,10,6,-.4,0,TAU);x.fill();
 x.fillStyle="#8cdcff";x.strokeStyle=INK;x.lineWidth=2.5;x.beginPath();x.arc(w/2,b-128,8,0,TAU);x.fill();x.stroke()});
const WELLSPR=()=>spr("well",130,150,(x,w,h)=>{const b=h-10;shadow(x,w/2+8,b,58,14);x.strokeStyle=INK;x.lineWidth=3.5;x.fillStyle="#9a96a6";x.beginPath();x.ellipse(w/2,b-30,52,18,0,0,TAU);x.fill();x.stroke();x.fillRect(w/2-52,b-30,104,28);x.beginPath();x.moveTo(w/2-52,b-30);x.lineTo(w/2-52,b-2);x.quadraticCurveTo(w/2,b+16,w/2+52,b-2);x.lineTo(w/2+52,b-30);x.stroke();
 x.strokeStyle="rgba(50,40,70,.35)";x.lineWidth=2;for(let k=0;k<7;k++){x.beginPath();x.moveTo(w/2-48+k*16,b-28);x.lineTo(w/2-48+k*16,b-4+Math.sin(k)*3);x.stroke()}x.strokeStyle=INK;x.lineWidth=3;
 x.fillStyle="#2a6aa0";x.beginPath();x.ellipse(w/2,b-30,42,12,0,0,TAU);x.fill();x.stroke();x.fillStyle="rgba(255,255,255,.3)";x.beginPath();x.ellipse(w/2-14,b-33,12,3,0,0,TAU);x.fill();
 x.fillStyle="#6a4428";x.fillRect(w/2-46,b-112,8,82);x.strokeRect(w/2-46,b-112,8,82);x.fillRect(w/2+38,b-112,8,82);x.strokeRect(w/2+38,b-112,8,82);
 x.fillStyle="#c0603a";x.beginPath();x.moveTo(w/2-62,b-104);x.lineTo(w/2,b-140);x.lineTo(w/2+62,b-104);x.lineTo(w/2+54,b-98);x.lineTo(w/2,b-128);x.lineTo(w/2-54,b-98);x.closePath();x.fill();x.stroke();
 x.strokeStyle="#6a4428";x.lineWidth=3;x.beginPath();x.moveTo(w/2,b-118);x.lineTo(w/2,b-62);x.stroke();x.fillStyle="#8a5a32";x.strokeStyle=INK;x.fillRect(w/2-9,b-64,18,16);x.strokeRect(w/2-9,b-64,18,16)});
const CHESTSPR=open=>spr("chest"+(open?1:0),80,70,(x,w,h)=>{const b=h-6;shadow(x,w/2+5,b,32,8);x.strokeStyle=INK;x.lineWidth=3;x.fillStyle="#9a5a2a";x.fillRect(w/2-28,b-28,56,28);x.strokeRect(w/2-28,b-28,56,28);
 x.fillStyle="#ffc93c";x.fillRect(w/2-28,b-16,56,5);x.strokeRect(w/2-28,b-16,56,5);
 if(open){x.fillStyle="#7a4422";x.beginPath();x.moveTo(w/2-28,b-28);x.lineTo(w/2-24,b-50);x.lineTo(w/2+24,b-50);x.lineTo(w/2+28,b-28);x.closePath();x.fill();x.stroke();x.fillStyle="#2a1a10";x.fillRect(w/2-25,b-31,50,5)}
 else{x.fillStyle="#b06a32";x.beginPath();x.moveTo(w/2-30,b-28);x.quadraticCurveTo(w/2,b-50,w/2+30,b-28);x.closePath();x.fill();x.stroke();x.fillStyle="#ffc93c";x.fillRect(w/2-6,b-34,12,12);x.strokeRect(w/2-6,b-34,12,12);x.fillStyle=INK;x.fillRect(w/2-1.5,b-30,3,5)}});
function bigLeaf(x,y,r,rot,fl){X.save();X.translate(x,y);X.scale(1,.62);X.rotate(rot);X.fillStyle="#4f9a3e";X.beginPath();X.moveTo(0,0);X.arc(0,0,r,.35,TAU-.05);X.closePath();X.fill();ink(2.2);X.stroke();X.strokeStyle="rgba(30,80,20,.4)";X.lineWidth=1.5;for(let k=1;k<6;k++){const a=.35+k/6*(TAU-.4);X.beginPath();X.moveTo(0,0);X.lineTo(Math.cos(a)*r*.85,Math.sin(a)*r*.85);X.stroke()}
 X.fillStyle="rgba(255,255,255,.18)";X.beginPath();X.ellipse(-r*.3,-r*.3,r*.3,r*.15,-.6,0,TAU);X.fill();X.restore();if(fl){X.fillStyle="#ff9ac0";X.strokeStyle=INK;X.lineWidth=1.6;for(let k=0;k<6;k++){const a=k/6*TAU+rot;X.beginPath();X.ellipse(x+Math.cos(a)*5,y-6+Math.sin(a)*3,5,3,a,0,TAU);X.fill();X.stroke()}X.fillStyle="#ffd75a";X.beginPath();X.arc(x,y-7,3,0,TAU);X.fill()}}
// ================= Quaxi =================
function frogLook(){let lx=0,ly=0,best=null,bd=300;for(const f of FLY){if(f.dead>0)continue;const d=Math.abs(f.x-F.x)+Math.abs(f.y-F.y);if(d<bd){bd=d;best=f}}if(F.tng){lx=F.tng.dx;ly=F.tng.dy}else if(best){const dx=best.x-F.x,dy=best.y-(F.y-40),L=Math.hypot(dx,dy)||1;lx=dx/L;ly=dy/L}return[lx,ly]}
function drawHat(h){ink(2.5);
 if(h==="zauber"){X.fillStyle="#4a3ab0";X.beginPath();X.ellipse(6,-48,24,6,0,0,TAU);X.fill();X.stroke();X.beginPath();X.moveTo(-10,-50);X.quadraticCurveTo(4,-74,22,-100);X.quadraticCurveTo(16,-74,22,-50);X.closePath();X.fill();X.stroke();X.fillStyle="#ffd75a";star(10,-66,5,2.2);X.fill();star(14,-82,3.5,1.5);X.fill();return}
 if(h==="pilzkappe"){X.fillStyle="#e8483c";X.beginPath();X.ellipse(6,-50,26,16,0,Math.PI,0);X.closePath();X.fill();X.stroke();X.fillStyle="#fff";for(const[a,b,r]of[[-6,-58,4],[8,-62,5],[20,-55,3.5],[0,-52,2.5]]){X.beginPath();X.arc(a,b,r,0,TAU);X.fill()}return}
 if(h==="wikinger"){X.fillStyle="#f2ead8";for(const s of[-1,1]){X.beginPath();X.moveTo(6+s*14,-56);X.quadraticCurveTo(6+s*34,-60,6+s*30,-84);X.quadraticCurveTo(6+s*24,-64,6+s*10,-62);X.closePath();X.fill();X.stroke()}X.fillStyle="#9aa4b0";X.beginPath();X.ellipse(6,-52,20,14,0,Math.PI,0);X.closePath();X.fill();X.stroke();X.fillStyle="#c8a04a";X.fillRect(-14,-54,40,5);X.strokeRect(-14,-54,40,5);return}
 if(h==="kristall"){const g=X.createLinearGradient(-10,-80,20,-48);g.addColorStop(0,"#e6dcff");g.addColorStop(1,"#8a6ae8");X.fillStyle=g;X.beginPath();X.moveTo(-12,-48);X.lineTo(-8,-62);X.lineTo(-2,-54);X.lineTo(6,-76);X.lineTo(14,-54);X.lineTo(20,-62);X.lineTo(24,-48);X.closePath();X.fill();X.stroke();X.fillStyle="rgba(255,255,255,.8)";X.beginPath();X.moveTo(4,-70);X.lineTo(6,-60);X.lineTo(2,-58);X.closePath();X.fill();return}
 if(h==="heilig"){const y=-70+Math.sin(T*2.5)*2;X.save();X.globalAlpha=.4;X.strokeStyle="#fff6b0";X.lineWidth=10;X.beginPath();X.ellipse(6,y,20,6,0,0,TAU);X.stroke();X.restore();X.strokeStyle="#ffd75a";X.lineWidth=4;X.beginPath();X.ellipse(6,y,18,5,0,0,TAU);X.stroke();X.strokeStyle=INK;X.lineWidth=1.5;X.beginPath();X.ellipse(6,y,20.5,7,0,0,TAU);X.stroke();return}if(h==="sonne"){X.fillStyle="rgba(255,220,90,.35)";X.beginPath();X.arc(6,-50,30,Math.PI,0);X.fill();X.lineWidth=2;for(let k=0;k<9;k++){const a=Math.PI+k/8*Math.PI,r1=12,r2=25+(k%2)*6;X.fillStyle=k%2?"#ffb43c":"#ffd75a";X.beginPath();X.moveTo(6+Math.cos(a-.17)*r1,-46+Math.sin(a-.17)*r1);X.lineTo(6+Math.cos(a)*r2,-46+Math.sin(a)*r2);X.lineTo(6+Math.cos(a+.17)*r1,-46+Math.sin(a+.17)*r1);X.closePath();X.fill();X.stroke()}X.lineWidth=2.5;X.fillStyle="#ffd75a";X.beginPath();X.ellipse(6,-47,17,7,0,0,TAU);X.fill();X.stroke();X.fillStyle="#ff7a3c";X.beginPath();X.arc(6,-51,4.5,0,TAU);X.fill();X.stroke();X.fillStyle="#fff";X.beginPath();X.arc(4.8,-52.5,1.5,0,TAU);X.fill();return}if(h==="stroh"){X.fillStyle="#e8c878";X.beginPath();X.ellipse(6,-50,24,6,0,0,TAU);X.fill();X.stroke();X.beginPath();X.ellipse(6,-56,12,9,0,Math.PI,0);X.fill();X.stroke();X.fillStyle="#c0392b";X.fillRect(-6,-55,24,4)}
 else if(h==="blume"){for(let k=0;k<7;k++){X.fillStyle=["#ff6a8a","#ffd75a","#ffffff","#b088ff"][k%4];X.beginPath();X.arc(-14+k*5,-52-Math.sin(k/6*Math.PI)*6,5,0,TAU);X.fill();X.stroke()}}
 else if(h==="pirat"){X.fillStyle="#222";X.beginPath();X.moveTo(-18,-48);X.quadraticCurveTo(6,-80,30,-48);X.quadraticCurveTo(6,-56,-18,-48);X.fill();X.stroke();X.fillStyle="#fff";X.beginPath();X.arc(6,-60,4,0,TAU);X.fill()}
 else if(h==="zylinder"){X.fillStyle="#2a2a3a";X.beginPath();X.ellipse(6,-50,20,5,0,0,TAU);X.fill();X.stroke();X.fillRect(-6,-78,24,28);X.strokeRect(-6,-78,24,28);X.fillStyle="#c0392b";X.fillRect(-6,-56,24,5)}
 else if(h==="gaertner"){X.fillStyle="#7ab84a";X.beginPath();X.ellipse(6,-50,26,7,0,0,TAU);X.fill();X.stroke();X.beginPath();X.ellipse(6,-57,13,10,0,Math.PI,0);X.fill();X.stroke();X.fillStyle="#ff6a8a";X.beginPath();X.arc(16,-58,4.5,0,TAU);X.fill();X.stroke();X.fillStyle="#ffd75a";X.beginPath();X.arc(16,-58,1.8,0,TAU);X.fill()}
 else if(h==="feder"){X.fillStyle="#3a6ad0";X.beginPath();X.ellipse(6,-50,18,5,0,0,TAU);X.fill();X.stroke();X.fillStyle="#fbfbf6";X.beginPath();X.moveTo(14,-52);X.quadraticCurveTo(10,-84,-12,-98);X.quadraticCurveTo(0,-78,4,-52);X.closePath();X.fill();X.stroke();X.fillStyle="#1e1e26";X.beginPath();X.moveTo(-12,-98);X.quadraticCurveTo(-4,-90,0,-82);X.lineTo(-6,-84);X.closePath();X.fill()}
 else if(h==="helm"){X.fillStyle="#e2463c";X.beginPath();X.ellipse(6,-48,22,19,0,Math.PI,0);X.closePath();X.fill();X.stroke();X.fillStyle="#fff";X.beginPath();X.moveTo(2,-67);X.quadraticCurveTo(4,-58,3,-48);X.lineTo(9,-48);X.quadraticCurveTo(10,-58,8,-67);X.closePath();X.fill();X.fillStyle="rgba(255,255,255,.5)";X.beginPath();X.ellipse(-4,-60,5,3,-.6,0,TAU);X.fill()}
 else if(h==="krone"){X.fillStyle="#ffc93c";X.beginPath();X.moveTo(-8,-48);X.lineTo(-10,-64);X.lineTo(-2,-56);X.lineTo(6,-68);X.lineTo(14,-56);X.lineTo(22,-64);X.lineTo(20,-48);X.closePath();X.fill();X.stroke();X.fillStyle="#e2463c";X.beginPath();X.arc(6,-54,3,0,TAU);X.fill();X.fillStyle="#6ab8ff";X.beginPath();X.arc(-6,-52,2,0,TAU);X.arc(18,-52,2,0,TAU);X.fill()}
 else if(h==="mond"){X.fillStyle="#3a3a7a";X.beginPath();X.moveTo(-14,-48);X.quadraticCurveTo(0,-90,30,-80);X.quadraticCurveTo(14,-72,26,-48);X.closePath();X.fill();X.stroke();X.fillStyle="#fff6c0";X.beginPath();X.arc(30,-80,6,0,TAU);X.fill();X.stroke();X.fillStyle="#ffe14a";star(2,-62,4,1.8);X.fill();star(14,-56,3,1.3);X.fill()}
 else if(h==="schatz"){X.fillStyle="#3a2a1a";X.beginPath();X.moveTo(-20,-48);X.quadraticCurveTo(6,-84,32,-48);X.quadraticCurveTo(6,-56,-20,-48);X.fill();X.stroke();X.fillStyle="#ffc93c";X.beginPath();X.moveTo(-20,-48);X.quadraticCurveTo(6,-56,32,-48);X.lineTo(30,-52);X.quadraticCurveTo(6,-60,-18,-52);X.closePath();X.fill();X.fillStyle="#fff";X.beginPath();X.arc(6,-64,5,0,TAU);X.fill();X.stroke();X.fillStyle=INK;X.fillRect(3,-65,2,2);X.fillRect(7,-65,2,2)}}
function frogSide(o){const{air,run,rp,swim,face,legK,look,blink,mouthOpen,happy,sac}=o;
 armCape(0);ink(3);X.fillStyle="#4a9230";X.beginPath();X.ellipse(-13,-10+legK*3,13,9,-.3-legK*.5,0,TAU);X.fill();X.stroke();
 const fx=-24-legK*16,fy=1+legK*12;X.fillStyle="#3f8a2a";X.beginPath();X.moveTo(-17-legK*5,-3+legK*6);X.quadraticCurveTo(-24-legK*10,2+legK*8,fx,fy);X.lineTo(fx-6,fy+3);X.lineTo(fx-2,fy-2);X.lineTo(fx-7,fy-3);X.lineTo(-14-legK*8,0+legK*6);X.closePath();X.fill();X.stroke();
 const g=X.createRadialGradient(-6,-32,3,0,-20,32);g.addColorStop(0,"#c8f77e");g.addColorStop(.55,"#7ad64a");g.addColorStop(1,"#3f8f26");X.fillStyle=g;X.beginPath();X.ellipse(0,-20,24,20,0,0,TAU);X.fill();X.stroke();
 X.fillStyle="#f6f2c0";X.beginPath();X.ellipse(9,-13,13,10.5,.25,0,TAU);X.fill();X.fillStyle="rgba(255,255,255,.35)";X.beginPath();X.ellipse(-8,-33,8,4,-.4,0,TAU);X.fill();
 X.fillStyle="rgba(40,100,20,.45)";for(const[px,py,r]of[[-12,-27,4],[-3,-35,2.6],[-17,-17,3],[-6,-14,2.2]]){X.beginPath();X.arc(px,py,r,0,TAU);X.fill()}
 armChest(0);armHelmB(0);if(sac>0){const k=Math.sin(Math.min(1,sac/.7)*Math.PI);X.fillStyle="rgba(255,250,200,.95)";X.beginPath();X.arc(15,-15,3+k*10,0,TAU);X.fill();ink(2.5);X.stroke()}
 const fa=run?Math.sin(rp+Math.PI)*.5:swim?Math.sin(T*9+1)*.4:air?-.5:0;X.save();X.translate(9,-9);X.rotate(fa);X.fillStyle="#4a9230";ink(3);X.beginPath();X.ellipse(2,5,5,8,.3,0,TAU);X.fill();X.stroke();X.fillStyle="#3f8a2a";X.beginPath();X.ellipse(5,12,5,2.5,0,0,TAU);X.fill();X.stroke();X.restore();
 const lx=look[0]*face*3,ly=look[1]*3;for(const[ex,er]of[[-2,10],[14,11]]){X.fillStyle="#74c64c";X.beginPath();X.arc(ex,-38,er,0,TAU);X.fill();ink(3);X.stroke();X.fillStyle="#fff";X.beginPath();X.arc(ex+1,-39,er*.72,0,TAU);X.fill();
  if(blink){X.strokeStyle=INK;X.lineWidth=2.5;X.beginPath();X.moveTo(ex-er*.62,-39);X.quadraticCurveTo(ex+1,-36,ex+er*.72,-39);X.stroke()}else{X.fillStyle=INK;X.beginPath();X.arc(ex+1+lx,-39+ly,er*.36,0,TAU);X.fill();X.fillStyle="#fff";X.beginPath();X.arc(ex+2.5+lx,-41+ly,er*.13,0,TAU);X.fill()}}
 X.strokeStyle=INK;X.lineWidth=2.5;X.beginPath();if(mouthOpen){X.fillStyle="#7a2a3a";X.ellipse(17,-24,6,4.5,0,0,TAU);X.fill();X.stroke()}else if(happy){X.fillStyle="#7a2a3a";X.moveTo(5,-25);X.quadraticCurveTo(14,-15,23,-26);X.closePath();X.fill();X.stroke()}else{X.moveTo(4,-25);X.quadraticCurveTo(13,-20,22,-26);X.stroke()}
 X.fillStyle="rgba(255,120,140,.5)";X.beginPath();X.ellipse(-4,-26,5,3,0,0,TAU);X.fill();armHelmT(0)}
function frogFront(o,back){const{air,run,rp,swim,legK,look,blink,mouthOpen,happy,sac}=o;const sw=run?Math.sin(rp)*.5:0;if(!back)armCape(1);
 // Hinterbeine mit Schwimmfüßen
 for(const s of[-1,1]){const k=air?legK:run?Math.max(0,Math.sin(rp+(s>0?Math.PI:0))):0;ink(3);X.fillStyle="#4a9230";X.beginPath();X.ellipse(s*19,-9+k*4,11,10,s*.3,0,TAU);X.fill();X.stroke();
  const fx=s*(26+k*4),fy=2+k*10;X.fillStyle="#3f8a2a";X.beginPath();X.moveTo(fx-s*8,fy-4);X.lineTo(fx+s*6,fy+2);X.lineTo(fx+s*2,fy+5);X.lineTo(fx-s*3,fy+3);X.lineTo(fx-s*8,fy+5);X.closePath();X.fill();X.stroke()}
 const g=X.createRadialGradient(-6,-32,3,0,-20,34);g.addColorStop(0,back?"#a6e470":"#c8f77e");g.addColorStop(.55,back?"#62bc3c":"#7ad64a");g.addColorStop(1,"#3f8f26");X.fillStyle=g;ink(3);X.beginPath();X.ellipse(0,-20,25,20,0,0,TAU);X.fill();X.stroke();
 if(back){X.fillStyle="rgba(40,100,20,.5)";for(const[px,py,r]of[[-9,-24,4.5],[8,-28,3.5],[2,-14,3],[-14,-12,2.6],[14,-14,2.8]]){X.beginPath();X.arc(px,py,r,0,TAU);X.fill()}X.strokeStyle="rgba(30,80,20,.35)";X.lineWidth=2;X.beginPath();X.moveTo(0,-36);X.lineTo(0,-8);X.stroke();armChest(2);armCape(2);armHelmB(2)}
 else{X.fillStyle="#f6f2c0";X.beginPath();X.ellipse(0,-12,15,10,0,0,TAU);X.fill();X.fillStyle="rgba(255,255,255,.35)";X.beginPath();X.ellipse(-10,-32,8,4,-.4,0,TAU);X.fill();
  armChest(1);armHelmB(1);if(sac>0){const k=Math.sin(Math.min(1,sac/.7)*Math.PI);X.fillStyle="rgba(255,250,200,.95)";X.beginPath();X.arc(0,-16,3+k*11,0,TAU);X.fill();ink(2.5);X.stroke()}
  for(const s of[-1,1]){const fa=run?Math.sin(rp+(s>0?0:Math.PI))*2:swim?Math.sin(T*9+s)*2:0;X.fillStyle="#4a9230";ink(3);X.beginPath();X.ellipse(s*10,-6+fa,5,7,0,0,TAU);X.fill();X.stroke();X.fillStyle="#3f8a2a";X.beginPath();X.ellipse(s*11,1+fa,5.5,2.6,0,0,TAU);X.fill();X.stroke()}}
 // Augen
 for(const s of[-1,1]){const ex=s*11;X.fillStyle=back?"#62b83e":"#74c64c";X.beginPath();X.arc(ex,-37,10.5,0,TAU);X.fill();ink(3);X.stroke();
  if(back){X.fillStyle="rgba(255,255,255,.3)";X.beginPath();X.arc(ex-3,-41,3,0,TAU);X.fill();continue}
  X.fillStyle="#fff";X.beginPath();X.arc(ex,-37.5,7.6,0,TAU);X.fill();if(blink){X.strokeStyle=INK;X.lineWidth=2.5;X.beginPath();X.moveTo(ex-6,-37);X.quadraticCurveTo(ex,-34,ex+6,-37);X.stroke()}else{const lx=look[0]*2.6,ly=look[1]*2.6;X.fillStyle=INK;X.beginPath();X.arc(ex+lx,-37.5+ly,3.8,0,TAU);X.fill();X.fillStyle="#fff";X.beginPath();X.arc(ex+lx+1.4,-39+ly,1.4,0,TAU);X.fill()}}
 if(!back){X.strokeStyle=INK;X.lineWidth=2.5;X.beginPath();if(mouthOpen){X.fillStyle="#7a2a3a";X.ellipse(0,-23,7,5,0,0,TAU);X.fill();X.stroke()}else if(happy){X.fillStyle="#7a2a3a";X.moveTo(-11,-25);X.quadraticCurveTo(0,-14,11,-25);X.closePath();X.fill();X.stroke()}else{X.moveTo(-12,-25);X.quadraticCurveTo(0,-19,12,-25);X.stroke()}
  X.fillStyle="rgba(255,120,140,.5)";X.beginPath();X.ellipse(-17,-25,4.5,3,0,0,TAU);X.ellipse(17,-25,4.5,3,0,0,TAU);X.fill()}armHelmT(back?2:1)}
function drawFrogAt(x,y,z,dir,face,st){// st: Zustand für Animationen
 AVW=st.arm||null;if(AVW){AVW.run=st.run;AVW.air=st.air}const air=st.air,swim=st.swim,run=st.run,rp=st.rp;let syy=1,sxx=1;if(st.land>0){const k=Math.min(1,st.land/.18);syy=1-k*.26;sxx=1+k*.22}else if(st.stretch>0){syy=1+st.stretch*.7;sxx=1-st.stretch*.4}else if(air){const v=clamp(st.vz/700,-.6,.6);syy=1+v*.14;sxx=1-v*.08}else if(!run&&!swim){const b=Math.sin(T*2.4)*.022;syy=1+b;sxx=1-b*.8}
 const hop=run?Math.abs(Math.sin(rp))*7:0;X.save();X.translate(x,y-z-hop+(swim?14+Math.sin(T*3)*2:0));X.scale(FSC,FSC);
 if(swim){X.beginPath();X.rect(-60,-120,120,108);X.clip()}
 if(st.flip>0){X.translate(0,-22);X.rotate((dir==="l"?-1:1)*(1-st.flip/.45)*TAU);X.translate(0,22)}
 const o={air,run,rp,swim,face,legK:air?(st.vz>0?1:.55):swim?.5+.5*Math.sin(T*9):run?Math.max(0,Math.sin(rp)):0,look:st.look||[0,0],blink:st.blink,mouthOpen:st.mo,happy:st.happy,sac:st.sac||0};
 if(dir==="l"||dir==="r"){X.scale(face*sxx,syy);frogSide(o);if(st.hat&&!(AVW&&AVW.k))drawHat(st.hat)}else{X.scale(sxx,syy);frogFront(o,dir==="u");if(st.hat&&!(AVW&&AVW.k)){X.translate(-6,dir==="u"?1:0);drawHat(st.hat)}}
 X.restore();if(swim){X.strokeStyle="rgba(255,255,255,.7)";X.lineWidth=2.5;const k=(T*1.4)%1;X.beginPath();X.ellipse(x,y+6,26+k*14,8+k*4,0,0,TAU);X.globalAlpha=1-k;X.stroke();X.globalAlpha=1;X.strokeStyle="rgba(255,255,255,.9)";X.beginPath();X.ellipse(x,y+6,24,7,0,0,TAU);X.stroke()}}
// Quaxi wird in ein eigenes Bild gezeichnet und bekommt einen hellen Rand, damit man ihn überall sofort sieht
const FSC=1.3,FBW=180,FBH=210,FOY=150;let FCv=null,FCx=null,FSil=null,FSx=null,frogOcc=false;
function frogImg(st){const R=DPR*SC;if(!FCv){FCv=document.createElement("canvas");FCx=FCv.getContext("2d");FSil=document.createElement("canvas");FSx=FSil.getContext("2d")}
 const pw=Math.ceil(FBW*R),ph=Math.ceil(FBH*R);if(FCv.width!==pw||FCv.height!==ph){FCv.width=FSil.width=pw;FCv.height=FSil.height=ph}
 FCx.setTransform(1,0,0,1,0,0);FCx.clearRect(0,0,pw,ph);FCx.setTransform(R,0,0,R,FBW/2*R,FOY*R);FCx.lineJoin="round";FCx.lineCap="round";
 const keep=X;X=FCx;try{drawFrogAt(0,0,0,F.dir,F.face,st)}finally{X=keep}
 FSx.globalCompositeOperation="source-over";FSx.clearRect(0,0,pw,ph);const dd=2.6*R;for(let i=0;i<8;i++){const an=i/8*TAU;FSx.drawImage(FCv,Math.cos(an)*dd,Math.sin(an)*dd)}FSx.globalCompositeOperation="source-in";FSx.fillStyle="#fffbe8";FSx.fillRect(0,0,pw,ph);FSx.globalCompositeOperation="source-over"}
function frogBlit(flash){const x=F.x-FBW/2,y=F.y-F.z-FOY;X.globalAlpha=.95;X.drawImage(FSil,x,y,FBW,FBH);X.globalAlpha=1;X.drawImage(FCv,x,y,FBW,FBH);if(flash){X.globalAlpha=.6;X.drawImage(FSil,x,y,FBW,FBH);X.globalAlpha=1}}
function frogXray(){if(!frogOcc||!FCv)return;const x=F.x-FBW/2,y=F.y-F.z-FOY;X.globalAlpha=.62;X.drawImage(FCv,x,y,FBW,FBH);X.globalAlpha=1}
function drawFrog(){const run=!F.air&&!F.swim&&Math.hypot(F.vx,F.vy)>30;const fl=F.inv>0&&Math.floor(T*14)%2;
 frogImg({air:F.air,swim:F.swim,run,rp:F.hop,land:F.land,stretch:F.stretch,vz:F.vz,flip:F.flip,look:frogLook(),blink:F.blink<0,mo:!!F.tng,happy:combo>=5&&comboT>0||F.sit>0,sac:F.sac,hat:S.hat,arm:armLooks()});frogBlit(fl);
 if(F.tng){const m=mouth(),t=F.tng,tx=m.x+t.dx*t.len,ty=m.y+t.dy*t.len,wob=Math.sin(T*40)*2*(t.st===1?1:0);const wq=WPN.find(w=>w.id===WE());if(wq){X.save();X.globalAlpha=.35;X.strokeStyle=wq.col;X.lineWidth=18;X.beginPath();X.moveTo(m.x,m.y);X.lineTo(tx,ty);X.stroke();X.restore();if(Math.random()<.6)PT.push({x:tx+(Math.random()-.5)*14,y:ty+14,z:14,vx:(Math.random()-.5)*60,vy:0,vz:40,t:.5,c:wq.col2,r:2.5})}X.strokeStyle=wq?wq.col:"#c2456a";X.lineWidth=8;X.beginPath();X.moveTo(m.x,m.y);X.quadraticCurveTo((m.x+tx)/2-t.dy*wob,(m.y+ty)/2+t.dx*wob,tx,ty);X.stroke();X.strokeStyle=wq?wq.col2:"#ff86a8";X.lineWidth=5;X.stroke();X.fillStyle=wq?wq.col2:"#ff86a8";X.beginPath();X.arc(tx,ty,wq?10:8,0,TAU);X.fill();ink(2.5);X.stroke();X.fillStyle="rgba(255,255,255,.6)";X.beginPath();X.arc(tx-2,ty-3,2.5,0,TAU);X.fill()}}

function drawNPC(list){for(const n of list){const x=n.x;const y=n.y,bl=((T+x*.01)%4)<.12,face=F.x<x?-1:1;X.save();X.translate(x,y);X.scale(1.3,1.3);
 if(n.b==="schule"){// alter Sprungmeister hüpft auf der Stelle
  const h=Math.max(0,Math.sin(T*3))*14;X.fillStyle="rgba(0,0,0,.15)";X.beginPath();X.ellipse(0,0,18,4,0,0,TAU);X.fill();X.translate(0,-h);X.scale(face,1);X.fillStyle="#7a9a5a";ink(2.5);X.beginPath();X.ellipse(0,-16,18,16,0,0,TAU);X.fill();X.stroke();X.fillStyle="#e8e4c0";X.beginPath();X.ellipse(6,-11,9,8,0,0,TAU);X.fill();
  X.fillStyle="#e2463c";X.fillRect(-14,-32,26,5);X.strokeRect(-14,-32,26,5);X.beginPath();X.moveTo(-14,-30);X.lineTo(-24,-24+Math.sin(T*8)*3);X.lineTo(-22,-31);X.fill();eyeP(-2,-30,6,bl);eyeP(9,-30,6,bl);X.strokeStyle="#fff";X.lineWidth=2;X.beginPath();X.moveTo(2,-21);X.quadraticCurveTo(10,-16,16,-21);X.stroke()}
 else if(n.b==="laden"){// Schnecke mit Zylinder
  X.scale(face,1);const st=Math.sin(T*1.5)*3;X.fillStyle="#f0c48a";ink(2.5);X.beginPath();X.moveTo(-26,0);X.quadraticCurveTo(-26,-8,-10,-8);X.lineTo(14,-8);X.quadraticCurveTo(22,-10,22,-24+st*.3);X.quadraticCurveTo(28,-22,26,-4);X.lineTo(26,0);X.closePath();X.fill();X.stroke();
  X.fillStyle="#e08a3a";X.beginPath();X.arc(-4,-20,15,0,TAU);X.fill();X.stroke();X.strokeStyle="#a85a1a";X.lineWidth=2;X.beginPath();X.arc(-4,-20,9,0,Math.PI*1.6);X.stroke();X.beginPath();X.arc(-4,-20,4,0,Math.PI*1.5);X.stroke();
  ink(2);for(const k of[0,1]){X.beginPath();X.moveTo(20+k*4,-22);X.lineTo(19+k*8,-34+st*(k?1:-1));X.stroke();eyeP(19+k*8,-36+st*(k?1:-1),3.2,bl)}X.fillStyle="#2a2a3a";X.fillRect(14,-26,14,4);X.fillRect(17,-34,8,9)}
 else if(n.b==="brett"){// Postspatz pickt
  X.scale(face,1);const pk=Math.max(0,Math.sin(T*5))>.7?1:0;X.fillStyle="#a8743f";ink(2.5);X.beginPath();X.ellipse(0,-14,13,11,0,0,TAU);X.fill();X.stroke();X.fillStyle="#f0dcb4";X.beginPath();X.ellipse(4,-11,7,6,0,0,TAU);X.fill();
  X.save();X.translate(8,-22);X.rotate(pk*.6);X.fillStyle="#a8743f";X.beginPath();X.arc(0,0,8,0,TAU);X.fill();X.stroke();X.fillStyle="#ffb43a";X.beginPath();X.moveTo(7,-2);X.lineTo(14,1);X.lineTo(7,3);X.closePath();X.fill();X.stroke();eyeP(3,-2,2.6,bl);X.restore();
  X.strokeStyle=INK;X.beginPath();X.moveTo(-3,-3);X.lineTo(-4,0);X.moveTo(3,-3);X.lineTo(4,0);X.stroke();X.fillStyle="#3a8ad8";X.fillRect(-14,-16,9,10);X.strokeRect(-14,-16,9,10)}
 else if(n.b==="kinder"){// Mama Frosch mit Schürze winkt
  X.scale(face,1);X.fillStyle="#5fae3a";ink(2.5);X.beginPath();X.ellipse(0,-18,17,18,0,0,TAU);X.fill();X.stroke();X.fillStyle="#fff";X.beginPath();X.moveTo(-8,-22);X.lineTo(10,-22);X.lineTo(12,-2);X.lineTo(-10,-2);X.closePath();X.fill();X.stroke();X.fillStyle="#ff86a8";X.fillRect(-6,-16,14,3);
  const wv=Math.sin(T*6)*.6;X.save();X.translate(12,-24);X.rotate(-1.2+wv);X.fillStyle="#5fae3a";X.beginPath();X.ellipse(0,-8,4,9,0,0,TAU);X.fill();X.stroke();X.restore();eyeP(-3,-36,6,bl);eyeP(9,-36,6,bl);X.fillStyle="#ff6a8a";X.beginPath();X.arc(3,-44,4,0,TAU);X.fill();X.stroke()}
 else if(n.b==="schreiner"){// Käfer Holzwurm hämmert
  X.scale(face,1);X.fillStyle="#8a5a32";ink(2.5);X.fillRect(10,-12,30,8);X.strokeRect(10,-12,30,8);X.fillStyle="#3a5a8a";X.beginPath();X.ellipse(-4,-18,15,17,0,0,TAU);X.fill();X.stroke();X.strokeStyle=INK;X.beginPath();X.moveTo(-4,-34);X.lineTo(-4,-2);X.stroke();
  X.fillStyle="#2a2a3a";X.beginPath();X.arc(6,-32,8,0,TAU);X.fill();X.stroke();eyeP(9,-33,3.2,bl);const hm=Math.pow(Math.max(0,Math.sin(T*5)),3);X.save();X.translate(10,-22);X.rotate(-1.4+hm*1.5);X.fillStyle="#8a5a32";X.fillRect(-2,0,4,20);X.strokeRect(-2,0,4,20);X.fillStyle="#9a9aaa";X.fillRect(-7,18,14,7);X.strokeRect(-7,18,14,7);X.restore();
  if(hm>.95&&Math.random()<.3)PT.push({x:x+face*30,y:y-14,vx:(Math.random()-.5)*80,vy:-120,t:.4,c:"#e8c080",r:2})}
 else if(n.b==="pilz"){// Kröte Morchel rührt im Kessel
  X.scale(face,1);X.fillStyle="#2a2a2a";ink(2.5);X.beginPath();X.ellipse(24,-12,15,12,0,0,TAU);X.fill();X.stroke();X.fillStyle="#8be06a";X.beginPath();X.ellipse(24,-21,12,4,0,0,TAU);X.fill();for(let k=0;k<2;k++){const ph=(T*.8+k*.5)%1;X.fillStyle=`rgba(180,255,160,${.7-ph*.7})`;X.beginPath();X.arc(22+k*6+Math.sin(T*3+k)*3,-24-ph*30,3+ph*5,0,TAU);X.fill()}
  X.fillStyle="#8a7a4a";X.beginPath();X.ellipse(-4,-16,18,16,0,0,TAU);X.fill();X.stroke();X.fillStyle="rgba(90,70,30,.5)";for(const[a,b]of[[-10,-20],[0,-26],[-12,-10]]){X.beginPath();X.arc(a,b,3,0,TAU);X.fill()}eyeP(-6,-30,5,bl);eyeP(5,-30,5,bl);
  const st=Math.sin(T*3);X.strokeStyle="#6a4428";X.lineWidth=3;X.beginPath();X.moveTo(10,-16);X.lineTo(22+st*5,-30);X.stroke();X.fillStyle="#b088ff";X.beginPath();X.moveTo(-18,-28);X.lineTo(-4,-50);X.lineTo(10,-28);X.closePath();X.fill();ink(2);X.stroke()}
 else if(n.b==="stern"){// Professor Uhu auf der Stange
  X.fillStyle="#6a4428";X.fillRect(-2,-34,4,34);X.fillRect(-14,-36,28,4);ink(2);X.strokeRect(-14,-36,28,4);X.translate(0,-36);X.rotate(Math.sin(T*.7)*.12);X.fillStyle="#a8865a";ink(2.5);X.beginPath();X.ellipse(0,-16,13,17,0,0,TAU);X.fill();X.stroke();X.fillStyle="#e8d8b4";X.beginPath();X.ellipse(0,-11,8,10,0,0,TAU);X.fill();
  X.fillStyle="#a8865a";X.beginPath();X.moveTo(-11,-26);X.lineTo(-8,-36);X.lineTo(-3,-28);X.moveTo(11,-26);X.lineTo(8,-36);X.lineTo(3,-28);X.fill();X.stroke();eyeP(-5,-22,4.5,bl||Math.sin(T*.5)>.97);eyeP(5,-22,4.5,bl);X.fillStyle="#ffb43a";X.beginPath();X.moveTo(-2,-18);X.lineTo(2,-18);X.lineTo(0,-13);X.closePath();X.fill();
  X.strokeStyle="#c8a040";X.lineWidth=1.5;X.beginPath();X.arc(-5,-22,5.5,0,TAU);X.arc(5,-22,5.5,0,TAU);X.stroke()}
 X.restore()}}
function drawDeco(list){for(const d of list){if(!S.deco[d.id])continue;const x=d.x,y=d.y;ink(3);
 if(d.id==="laterne"){X.fillStyle="#3a2a1e";X.fillRect(x-3,y-90,6,90);X.strokeRect(x-3,y-90,6,90);X.beginPath();X.moveTo(x,y-90);X.quadraticCurveTo(x+14,y-96,x+20,y-84);X.stroke();const gl=X.createRadialGradient(x+20,y-72,2,x+20,y-72,40);gl.addColorStop(0,"rgba(255,230,140,.55)");gl.addColorStop(1,"rgba(255,230,140,0)");X.fillStyle=gl;X.fillRect(x-20,y-112,80,80);X.fillStyle="#ffd75a";X.beginPath();X.moveTo(x+12,y-82);X.lineTo(x+28,y-82);X.lineTo(x+25,y-62);X.lineTo(x+15,y-62);X.closePath();X.fill();X.stroke()}
 else if(d.id==="beet"){X.fillStyle="#7a4a2a";X.beginPath();X.ellipse(x,y-4,44,10,0,0,TAU);X.fill();X.stroke();for(let k=0;k<7;k++){const fx=x-36+k*12,sw=Math.sin(T*2+k)*2;X.strokeStyle="#3f8f2e";X.lineWidth=2;X.beginPath();X.moveTo(fx,y-6);X.lineTo(fx+sw,y-24-(k%2)*6);X.stroke();X.fillStyle=["#ff6a8a","#ffd75a","#b088ff","#ffffff"][k%4];X.beginPath();X.arc(fx+sw,y-26-(k%2)*6,5,0,TAU);X.fill();ink(1.5);X.stroke()}}
 else if(d.id==="bank"){X.fillStyle="#a8743f";X.fillRect(x-34,y-26,68,8);X.strokeRect(x-34,y-26,68,8);X.fillRect(x-34,y-44,68,8);X.strokeRect(x-34,y-44,68,8);X.fillStyle="#6e4a2b";for(const dx of[-28,24]){X.fillRect(x+dx,y-26,6,26);X.strokeRect(x+dx,y-26,6,26)}X.fillRect(x-30,y-44,5,18);X.fillRect(x+25,y-44,5,18)}
 else if(d.id==="pilzl"){for(const[dx,sz]of[[-14,1],[6,.75],[22,.55]]){const g=.6+.4*Math.sin(T*2+dx);X.fillStyle=`rgba(120,240,255,${.18*g})`;X.beginPath();X.arc(x+dx,y-20*sz,26*sz,0,TAU);X.fill();X.fillStyle="#f3e6c8";X.fillRect(x+dx-3,y-20*sz,6,20*sz);X.fillStyle=`rgb(${100+60*g|0},230,255)`;X.beginPath();X.ellipse(x+dx,y-20*sz,13*sz,9*sz,0,Math.PI,0);X.closePath();X.fill();ink(2);X.stroke()}}
 else if(d.id==="matte"){X.fillStyle="#6e4a2b";X.fillRect(x-46,y-70,7,70);X.strokeRect(x-46,y-70,7,70);X.fillRect(x+39,y-70,7,70);X.strokeRect(x+39,y-70,7,70);const sw=Math.sin(T*1.5)*4;X.fillStyle="#e86a4a";X.beginPath();X.moveTo(x-40,y-62);X.quadraticCurveTo(x+sw,y-18,x+40,y-62);X.quadraticCurveTo(x+sw,y-30,x-40,y-62);X.fill();X.stroke();X.strokeStyle="#ffd75a";X.lineWidth=2;X.beginPath();X.moveTo(x-30,y-52);X.quadraticCurveTo(x+sw,y-24,x+30,y-52);X.stroke()}
 else if(d.id==="brunnen"){X.fillStyle="#9a9aaa";X.beginPath();X.ellipse(x,y-14,34,12,0,0,TAU);X.fill();X.stroke();X.fillRect(x-34,y-14,68,12);X.beginPath();X.moveTo(x-34,y-14);X.lineTo(x-34,y-2);X.moveTo(x+34,y-14);X.lineTo(x+34,y-2);X.stroke();X.fillStyle="#6ab8e8";X.beginPath();X.ellipse(x,y-16,28,8,0,0,TAU);X.fill();
  X.fillStyle="#6fbf4a";X.beginPath();X.ellipse(x,y-34,14,12,0,0,TAU);X.fill();ink(2.5);X.stroke();X.fillStyle="#fff";X.beginPath();X.arc(x-5,y-44,4,0,TAU);X.arc(x+5,y-44,4,0,TAU);X.fill();X.stroke();X.fillStyle=INK;X.beginPath();X.arc(x-5,y-44,1.6,0,TAU);X.arc(x+5,y-44,1.6,0,TAU);X.fill();
  X.strokeStyle="rgba(200,240,255,.9)";X.lineWidth=3;for(const s of[-1,1]){X.beginPath();X.moveTo(x+s*6,y-32);X.quadraticCurveTo(x+s*22,y-58-Math.sin(T*6)*3,x+s*26,y-18);X.stroke()}}
 else if(d.id==="muehle"){X.fillStyle="#d8c49c";X.beginPath();X.moveTo(x-12,y);X.lineTo(x-6,y-70);X.lineTo(x+6,y-70);X.lineTo(x+12,y);X.closePath();X.fill();X.stroke();X.save();X.translate(x,y-70);X.rotate(T*1.6);for(let k=0;k<4;k++){X.rotate(Math.PI/2);X.fillStyle=k%2?"#ff6a8a":"#fff2d2";X.beginPath();X.moveTo(0,0);X.lineTo(6,-36);X.lineTo(-6,-36);X.closePath();X.fill();ink(2);X.stroke()}X.restore();X.fillStyle="#ffd75a";X.beginPath();X.arc(x,y-70,5,0,TAU);X.fill();X.stroke()}
 else if(d.id==="statue"){X.fillStyle="#8a8a96";X.fillRect(x-28,y-40,56,40);X.strokeRect(x-28,y-40,56,40);const g=X.createLinearGradient(x-26,0,x+26,0);g.addColorStop(0,"#c8962a");g.addColorStop(.5,"#ffe27a");g.addColorStop(1,"#b8861a");X.fillStyle=g;X.beginPath();X.ellipse(x,y-62,26,22,0,0,TAU);X.fill();X.stroke();for(const dx of[-10,10]){X.beginPath();X.arc(x+dx,y-84,10,0,TAU);X.fill();X.stroke()}X.fillStyle="#fff8d0";X.beginPath();X.arc(x-6+Math.sin(T)*0,y-92,3,0,TAU);X.fill();if(Math.sin(T*2)>.9){X.fillStyle="#fff";X.beginPath();star(x+18,y-96,7,2.5);X.fill()}X.fillStyle=INK;X.font="700 10px Fredoka";X.textAlign="center";X.fillText("QUAXI",x,y-16)}}}
function drawStork(){const b=BOSS;if(b.st==="away"||b.x<camX-220||b.x>camX+VW+220)return;
 const fly=b.air;const k=fly?.45:b.bend;X.save();X.translate(b.x,b.y-b.z);X.scale(b.face,1);if(b.hitFl>0&&Math.floor(T*22)%2)X.globalAlpha=.5;
 
 const wp=b.st==="walk"?T*9:0,bob=b.st==="walk"?Math.abs(Math.sin(wp))*-4:0,hy=-70+bob;
 // Beine
 const leg=(fx,fy,kx,ky)=>{X.strokeStyle=INK;X.lineWidth=8;X.beginPath();X.moveTo(0,hy);X.lineTo(kx,ky);X.lineTo(fx,fy);X.stroke();X.strokeStyle="#e8622e";X.lineWidth=4.5;X.stroke();if(!fly){X.strokeStyle=INK;X.lineWidth=3;X.beginPath();X.moveTo(fx-6,fy);X.lineTo(fx+14,fy);X.moveTo(fx,fy);X.lineTo(fx+8,fy-5);X.stroke()}};
 if(fly){leg(-66,-44,-36,-56);leg(-60,-56,-32,-64)}else for(const s of[0,1]){const a=Math.sin(wp+s*Math.PI),fx=a*20+(s?4:-4),lift=Math.max(0,Math.cos(wp+s*Math.PI))*(b.st==="walk"?10:0);leg(fx,-lift,(fx)*.5-10,-36-lift*.5)}
 // Schwanz + Körper
 X.fillStyle="#1e1e26";X.beginPath();X.moveTo(-30,hy-34);X.lineTo(-70,hy-22);X.lineTo(-62,hy-14);X.lineTo(-30,hy-12);X.fill();ink(2.5);X.stroke();
 X.fillStyle="#fbfbf6";X.beginPath();X.ellipse(-4,hy-22,42,24,-.12,0,TAU);X.fill();ink(3.2);X.stroke();
 X.fillStyle="rgba(180,190,210,.35)";X.beginPath();X.ellipse(-2,hy-12,34,10,-.12,0,Math.PI);X.fill();
 if(fly){const fa=Math.sin(b.flap),ty=hy-30-fa*92,tx=-36+Math.abs(fa)*-6;X.fillStyle="#fbfbf6";X.beginPath();X.moveTo(-26,hy-32);X.lineTo(12,hy-34);X.quadraticCurveTo(tx+30,ty+(fa>0?20:-20),tx,ty);X.quadraticCurveTo(tx-30,(ty+hy-32)/2,-26,hy-32);X.fill();ink(3);X.stroke();
  X.fillStyle="#1e1e26";X.beginPath();const mx=lerp(-20,tx,.55),my=lerp(hy-33,ty,.55);X.moveTo(mx+14,my);X.lineTo(tx+6,ty);X.lineTo(tx-16,ty+(fa>0?10:-10));X.lineTo(mx-14,my);X.fill();X.stroke()}
 else{X.fillStyle="#1e1e26";X.beginPath();X.moveTo(18,hy-40);X.quadraticCurveTo(-20,hy-52,-52,hy-30);X.quadraticCurveTo(-30,hy-10,8,hy-18);X.closePath();X.fill();ink(2.5);X.stroke();X.strokeStyle="rgba(255,255,255,.35)";X.lineWidth=1.5;for(let i=0;i<4;i++){X.beginPath();X.moveTo(-40+i*12,hy-30-i);X.lineTo(-30+i*12,hy-20);X.stroke()}}
 // Hals + Kopf
 const [lx,ly0]=sHeadL(k),ly=ly0+(k<.2?bob:0);const sx=22,sy=hy-36;X.strokeStyle=INK;X.lineWidth=15;X.lineCap="round";X.beginPath();X.moveTo(sx,sy);X.quadraticCurveTo(sx+18,(sy+ly)/2-12*(1-k),lx,ly);X.stroke();X.strokeStyle="#fbfbf6";X.lineWidth=9.5;X.stroke();
 X.fillStyle="#fbfbf6";X.beginPath();X.arc(lx,ly,12.5,0,TAU);X.fill();ink(3);X.stroke();X.fillStyle="#e23a3a";X.beginPath();X.arc(lx+3,ly+6,4,0,TAU);X.fill();
 // Schnabel
 const kk=clamp(k,0,1);let dx=lerp(1,.28,kk),dy=lerp(.1,1,kk);if(fly){dx=1;dy=.35}if(k<0){dx=1;dy=-.15}const dl=Math.hypot(dx,dy);dx/=dl;dy/=dl;const px=-dy,py=dx,L=56,open=b.st==="wind"?Math.abs(Math.sin(T*34))*.32:b.st==="idle"&&Math.sin(T*1.3)>.92?.2:0;
 const bx=lx+dx*8,by=ly+dy*8;X.save();if(!fly){X.beginPath();X.rect(-300,-400,600,401);X.clip()}for(const s of[-1,1]){const a=open*s,cx=Math.cos(a),sn=Math.sin(a),ex=dx*cx-dy*sn,ey=dx*sn+dy*cx;X.fillStyle=s<0?"#ff7a3a":"#e8562a";X.beginPath();X.moveTo(bx+px*5.5*s,by+py*5.5*s);X.lineTo(bx+ex*L,by+ey*L);X.lineTo(bx,by);X.closePath();X.fill();ink(2.2);X.stroke()}X.restore();
 // Auge mit böser Braue
 const ex=lx+4,ey=ly-3;X.fillStyle="#fff";X.beginPath();X.arc(ex,ey,5,0,TAU);X.fill();ink(1.8);X.stroke();X.fillStyle=INK;X.beginPath();X.arc(ex+1.5,ey+.5,2.6,0,TAU);X.fill();X.lineWidth=3;X.beginPath();X.moveTo(ex-6,ey-9);X.lineTo(ex+7,ey-5);X.stroke();
 if(b.st==="stuck"||b.st==="crash"){X.fillStyle="#8a6a44";X.beginPath();X.ellipse(bx+dx*L*.9,1,17,8,0,Math.PI,0);X.fill();ink(2);X.stroke()}
 X.restore();
 const h=sHead();
 if(b.st==="wind"){X.font="700 34px Fredoka, sans-serif";X.textAlign="center";X.lineWidth=6;X.strokeStyle=INK;X.strokeText("!",h.x,h.y-30);X.fillStyle="#ff5a4a";X.fillText("!",h.x,h.y-30)}
 if(bossVuln()){const r=26+Math.sin(T*10)*4;X.strokeStyle=`rgba(255,134,168,${.6+.3*Math.sin(T*10)})`;X.lineWidth=4;X.beginPath();X.arc(h.x,h.y,r,0,TAU);X.stroke();for(let i=0;i<3;i++){const a=T*5+i*TAU/3;X.fillStyle="#ffd75a";star(h.x+Math.cos(a)*22,h.y-26+Math.sin(a)*6,6,2.6);X.fill();ink(1.2);X.stroke()}}
 if(b.st==="hover"){const gx=b.tx,gyy=b.ty;X.strokeStyle=`rgba(255,90,74,${.5+.4*Math.sin(T*16)})`;X.lineWidth=3;X.beginPath();X.ellipse(gx,gyy-2,26,7,0,0,TAU);X.stroke()}}
// ================= Zeichnen: Welt =================
let QMAX=2;function resize(){DPR=Math.min(QMAX,window.devicePixelRatio||1);cvs.width=Math.round(innerWidth*DPR);cvs.height=Math.round(innerHeight*DPR);SC=clamp(Math.min(innerWidth,innerHeight)/540,.6,1.45);VW=innerWidth/SC;VH=innerHeight/SC;
 const r=clamp(Math.round(DPR*SC*4)/4,1,2);if(r!==chRes){chRes=r;CHUNK.clear()}LCv=null}
addEventListener("resize",resize);
let chBudget=0;
function drawGround(){chGen++;chBudget=3;const cx0=Math.floor(camX/CH),cx1=Math.floor((camX+VW)/CH),cy0=Math.floor(camY/CH),cy1=Math.floor((camY+VH)/CH);chMax=Math.ceil((cx1-cx0+3)*(cy1-cy0+3)*1.3);
 for(let cy=cy0;cy<=cy1;cy++)for(let cx=cx0;cx<=cx1;cx++){if(cx<0||cy<0||cx*CH>=W||cy*CH>=H)continue;let c=chunk(cx,cy,false);if(!c&&chBudget>0){chBudget--;c=chunk(cx,cy,true)}
  if(c)X.drawImage(c,cx*CH,cy*CH,CH+.75,CH+.75);else{X.fillStyle=groundCol(cx*CH+CH/2,cy*CH+CH/2);X.fillRect(cx*CH,cy*CH,CH+1,CH+1)}}
 // vorladen
 if(chBudget>0){outer:for(let cy=cy0-1;cy<=cy1+1;cy++)for(let cx=cx0-1;cx<=cx1+1;cx++){if(cx<0||cy<0||cx*CH>=W||cy*CH>=H)continue;if(!chunk(cx,cy,false)){chunk(cx,cy,true);break outer}}}}
function inView(x,y,m){return x>camX-m&&x<camX+VW+m&&y>camY-m&&y<camY+VH+m}
function drawWaterFx(){// Strömung im Fluss
 X.save();X.setLineDash([18,46]);X.lineDashOffset=-T*70;X.strokeStyle="rgba(255,255,255,.32)";X.lineWidth=3;for(const L of[RIVER,CREEK]){if(L.x1<camX||L.x0>camX+VW||L.y1<camY||L.y0>camY+VH)continue;for(const off of[-.22,.18]){X.beginPath();let on=false;for(let i=0;i<L.p.length-1;i++){const a=L.p[i],b=L.p[i+1];if(!inView(a[0],a[1],120)){on=false;continue}const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*L.w*off,ny=dx/l*L.w*off;if(!on){X.moveTo(a[0]+nx,a[1]+ny);on=true}X.lineTo(b[0]+nx,b[1]+ny)}X.stroke()}}X.restore();
 // Uferwellen: zwei weiche Linien, die zum Ufer hin und zurück laufen
 X.save();X.lineCap="round";for(const L of LAKES){if(L.bog||L.x1<camX||L.x0>camX+VW||L.y1<camY||L.y0>camY+VH)continue;const sp=L.sea?.9:1.3;
  for(let w=0;w<2;w++){const ph=(T*sp*.25+w*.5)%1,ins=(L.sea?46:18)*(1-ph)+4,al=Math.sin(ph*Math.PI)*(L.sea?.55:.42);X.strokeStyle=`rgba(255,255,255,${al})`;X.lineWidth=L.sea?3:2.2;X.setLineDash(L.sea?[26,18]:[14,12]);X.lineDashOffset=-T*(L.sea?12:8)+w*20;X.beginPath();let on=false;
   for(let i=0;i<=L.n;i++){const k=i%L.n,pt=L.pts[k];if(!inView(pt[0],pt[1],80)){on=false;continue}const a=k/L.n*TAU,r=L.rs[k]-ins-Math.sin(a*6+T*1.2+w)*3;const x=L.cx+Math.cos(a)*r,y=L.cy+Math.sin(a)*r;if(!on){X.moveTo(x,y);on=true}else X.lineTo(x,y)}X.stroke()}
  // heller Uferrand
  X.setLineDash([]);X.strokeStyle=`rgba(255,255,255,${L.sea?.35:.22})`;X.lineWidth=L.sea?5:3;X.beginPath();let on=false;for(let i=0;i<=L.n;i++){const k=i%L.n,pt=L.pts[k];if(!inView(pt[0],pt[1],80)){on=false;continue}const a=k/L.n*TAU,r=L.rs[k]-3;const x=L.cx+Math.cos(a)*r,y=L.cy+Math.sin(a)*r;if(!on){X.moveTo(x,y);on=true}else X.lineTo(x,y)}X.stroke()}
 X.restore();
 // Sonnenglanz auf großen Wasserflächen (tagsüber)
 {const dk=1-nightK();if(dk>.2)for(const L of LAKES){if(L.bog||L.R<140||L.x1<camX||L.x0>camX+VW||L.y1<camY||L.y0>camY+VH)continue;const gx=L.cx-L.R*.25,gy=L.cy-L.R*.3;if(!inView(gx,gy,120))continue;X.save();X.globalAlpha=.5*dk;for(let j=0;j<7;j++){const ox=Math.sin(T*.7+j*1.9)*L.R*.18,oy=j*7-20,w=(18+hash(j+L.R)*30)*(0.6+.4*Math.sin(T*2.3+j));X.fillStyle="rgba(255,255,240,.55)";X.beginPath();X.ellipse(gx+ox,gy+oy,w,1.6,0,0,TAU);X.fill()}X.restore()}}
 for(const r of RIP){if(!inView(r.x,r.y,40))continue;const k=r.t/1.4;if(r.g){X.globalAlpha=Math.sin(k*Math.PI);X.fillStyle="#fff";star(r.x,r.y,4+k*3,1.2);X.fill();X.globalAlpha=1;continue}X.strokeStyle=`rgba(255,255,255,${.6*(1-k)})`;X.lineWidth=2;X.beginPath();X.ellipse(r.x,r.y,6+k*30,3+k*12,0,0,TAU);X.stroke()}
 for(const l of LILY){if(!inView(l.x,l.y,40))continue;const b=Math.sin(T*1.6+l.x)*1.5;bigLeaf(l.x,l.y+b,l.r,l.rot+Math.sin(T*.4+l.y)*.06,l.fl)}
 // Wasserfall
 if(inView(2350,1020,200)){const x0=2306,x1=2394,top=930,bot=1108;const g=X.createLinearGradient(x0,0,x1,0);g.addColorStop(0,"rgba(190,236,255,.75)");g.addColorStop(.5,"rgba(245,253,255,.95)");g.addColorStop(1,"rgba(190,236,255,.75)");X.fillStyle=g;X.beginPath();X.moveTo(x0+8,top);X.lineTo(x1-8,top);X.lineTo(x1,bot);X.lineTo(x0,bot);X.closePath();X.fill();ink(2.5);X.stroke();
  X.strokeStyle="rgba(120,200,240,.7)";X.lineWidth=2.5;for(let k=0;k<9;k++){const xx=x0+8+k*9.5,off=(T*260+k*53)%90;for(let yy=top+off;yy<bot;yy+=90){X.beginPath();X.moveTo(xx,yy);X.lineTo(xx+(k-4)*.4,Math.min(bot,yy+34));X.stroke()}}
  for(let k=0;k<7;k++){const a=T*3+k;X.fillStyle="rgba(255,255,255,.75)";X.beginPath();X.arc(x0+6+k*13+Math.sin(a)*3,bot+4+Math.cos(a*1.3)*3,9+Math.sin(a*2)*2,0,TAU);X.fill()}}
 // Brücken
 for(const b of BRIDGES){if(!inView(b.x,b.y,140))continue;const ok=b.id!=="nord"||S.br.nord;X.save();X.translate(b.x,b.y);X.rotate(Math.atan2(b.uy,b.ux)+Math.PI/2);const L=b.half,wd=b.wid;
  gshadow(4,6,wd+6,L,.2);for(let k=-L+6;k<L-4;k+=13){if(!ok&&(Math.abs(k)<L*.45&&(k/13|0)%2===0||Math.abs(k)<14))continue;X.fillStyle=(k/13|0)%2?"#b07a44":"#a06c3a";X.fillRect(-wd,k,wd*2,11);ink(2);X.strokeRect(-wd,k,wd*2,11)}
  X.fillStyle="#6a4428";for(const s of[-1,1])for(const e of[-1,1]){X.fillRect(s*wd-4,e*(L-4)-5,8,10);ink(2);X.strokeRect(s*wd-4,e*(L-4)-5,8,10)}if(ok){X.strokeStyle="#6a4428";X.lineWidth=4;for(const s of[-1,1]){X.beginPath();X.moveTo(s*wd,-L+4);X.lineTo(s*wd,L-4);X.stroke()}}X.restore()}}
function drawGroundFx(){
 // Arena
 if(inView(ARENA.x,ARENA.y,ARENA.r+200)){X.fillStyle="rgba(160,120,70,.35)";X.beginPath();X.ellipse(ARENA.x,ARENA.y,ARENA.r,ARENA.r*.8,0,0,TAU);X.fill();X.strokeStyle="rgba(110,80,40,.35)";X.lineWidth=3;X.setLineDash([10,14]);X.beginPath();X.ellipse(ARENA.x,ARENA.y,ARENA.r-30,(ARENA.r-30)*.8,0,0,TAU);X.stroke();X.setLineDash([]);
  if(BOSS.wall>0){const n=40;for(let i=0;i<n;i++){const a=i/n*TAU,x=ARENA.x+Math.cos(a)*ARENA.r,y=ARENA.y+Math.sin(a)*ARENA.r*.8,h=(18+(i%3)*8)*BOSS.wall;X.fillStyle=i%2?"#2f5420":"#3f6a2a";X.beginPath();X.moveTo(x-12,y);X.lineTo(x,y-h);X.lineTo(x+12,y);X.closePath();X.fill();ink(2);X.stroke();if(i%5===0){X.fillStyle="#b088ff";X.beginPath();X.arc(x,y-h*.6,5,0,TAU);X.fill();X.stroke()}}}
  const b=BOSS;for(const w of b.waves){X.strokeStyle="rgba(190,150,90,.85)";X.lineWidth=12;X.beginPath();X.ellipse(w.x,w.y,w.r,w.r*.8,0,0,TAU);X.stroke();X.strokeStyle=INK;X.lineWidth=2;X.stroke()}
  if(b.on&&(b.st==="wind"||b.st==="hover"||b.st==="swoop")){const p=.5+.4*Math.sin(T*16);X.strokeStyle=`rgba(255,70,60,${p})`;X.lineWidth=4;X.beginPath();X.ellipse(b.tx,b.ty,40,24,0,0,TAU);X.stroke();X.beginPath();X.moveTo(b.tx-12,b.ty);X.lineTo(b.tx+12,b.ty);X.moveTo(b.tx,b.ty-8);X.lineTo(b.tx,b.ty+8);X.stroke()}
  if(b.st!=="away"&&(b.air||b.z>0)&&b.st!=="idle")gshadow(b.x,b.y,46*(1-Math.min(.5,b.z/400)),12,.25)}
 // Grabstellen, Kartenstücke, X
 for(const d of DIGS){if(!inView(d.x,d.y,40))continue;if(S.dig[d.id]){X.fillStyle="#4a3420";X.beginPath();X.ellipse(d.x,d.y,16,7,0,0,TAU);X.fill();X.fillStyle="rgba(120,90,50,.6)";X.beginPath();X.ellipse(d.x+14,d.y-3,10,5,0,0,TAU);X.fill();continue}
  X.fillStyle="#8a6a42";X.beginPath();X.ellipse(d.x,d.y,20,9,0,0,TAU);X.fill();X.fillStyle="#a8865a";X.beginPath();X.ellipse(d.x-3,d.y-3,13,5,0,0,TAU);X.fill();X.strokeStyle="#5a3a1a";X.lineWidth=2.5;X.beginPath();X.moveTo(d.x-7,d.y-4);X.lineTo(d.x+7,d.y+3);X.moveTo(d.x+7,d.y-4);X.lineTo(d.x-7,d.y+3);X.stroke();
  if(Math.sin(T*2+d.x)>.92){X.fillStyle="#fff";star(d.x+8,d.y-8,4,1.4);X.fill()}}
 const c6=CHESTS[5];if(Object.keys(S.frag).length>=4&&!S.chest.c6&&inView(c6.x,c6.y,60)){X.strokeStyle="#c0392b";X.lineWidth=7;X.beginPath();X.moveTo(c6.x-16,c6.y-10);X.lineTo(c6.x+16,c6.y+10);X.moveTo(c6.x+16,c6.y-10);X.lineTo(c6.x-16,c6.y+10);X.stroke()}
 // Rennen: Ringe am Boden und in der Luft
 if(RACE.on){const r=RACE.r;r.rings.forEach((q,i)=>{if(!inView(q[0],q[1],80))return;const cur=i===RACE.i,done=i<RACE.i;X.fillStyle=done?"rgba(139,224,106,.25)":cur?`rgba(255,215,90,${.35+.2*Math.sin(T*8)})`:"rgba(255,255,255,.18)";X.beginPath();X.ellipse(q[0],q[1],46,20,0,0,TAU);X.fill()});
  const q=r.rings[RACE.i]||[r.sx,r.sy],dx=q[0]-F.x,dy=q[1]-F.y,d=Math.hypot(dx,dy);if(d>120){const ux=dx/d,uy=dy/d,ax=F.x+ux*70,ay=F.y+uy*70;X.fillStyle="rgba(255,215,90,.9)";X.beginPath();X.moveTo(ax+ux*16,ay+uy*16);X.lineTo(ax-uy*10,ay+ux*10);X.lineTo(ax+uy*10,ay-ux*10);X.closePath();X.fill();ink(2);X.stroke()}}
 // Schatten
 {const k=1-Math.min(.45,F.z/300);gshadow(F.x,F.y+2,29*k,8*k,F.swim?0:.26);if(!F.swim&&scene==="world"){const p=.5+.5*Math.sin(T*3);X.strokeStyle=`rgba(255,250,215,${.4+.2*p})`;X.lineWidth=2.5;X.beginPath();X.ellipse(F.x,F.y+3,(34+p*3)*k,(11+p)*k,0,0,TAU);X.stroke()}}
 for(const w of WASP)if(inView(w.x,w.y,60))gshadow(w.x,w.y+4,12,4,.16);
 for(const p of PIKE){if(!inView(p.x,p.y,80))continue;if(p.st==="lurk"){X.save();X.translate(p.x,p.y);X.rotate(p.ang);X.fillStyle="rgba(20,40,60,.35)";X.beginPath();X.ellipse(0,0,30,11,0,0,TAU);X.moveTo(-26,0);X.lineTo(-42,-10);X.lineTo(-42,10);X.closePath();X.fill();X.restore()}else gshadow(p.x,p.y,24,7,.25)}}
// ---------- Tiefensortierung ----------
const DL=[];let DLn=0;function dl(y,k,o){let e=DL[DLn];if(!e)e=DL[DLn]={y:0,k:"",o:null};e.y=y;e.k=k;e.o=o;DLn++}
const SIGNS=[];function drawSigns(){X.font="600 19px Fredoka, sans-serif";X.textAlign="center";for(const o of SIGNS){const w=X.measureText(o.n).width+24,sy=o.y+26;X.fillStyle="#6a4428";X.fillRect(o.x-2,sy-8,4,10);X.fillStyle="#e9c07a";X.beginPath();X.roundRect?X.roundRect(o.x-w/2,sy,w,28,8):X.rect(o.x-w/2,sy,w,28);X.fill();ink(2.5);X.stroke();X.fillStyle=INK;X.fillText(o.n,o.x,sy+20)}SIGNS.length=0}
function drawSorted(){DLn=0;const m=160;
 for(const o of objsNear(camX+VW/2,camY+VH/2+120,Math.max(VW,VH)/2+260)){if(o.y<camY-30||o.y>camY+VH+300)continue;const s=objSpr(o),hw=s.w*.5+12;if(o.x<camX-hw||o.x>camX+VW+hw||o.y-s.h>camY+VH+4)continue;dl(o.y,"o",o)}
 for(const b of BLD)if(inView(b.x,b.y,300))dl(b.y,"b",b);for(const c of CRT)if(inView(c.x,c.y-c.z,90))dl(c.y,"cr",c);for(const n of NPC)if(inView(n.x,n.y,m))dl(n.y,"n",n);for(const d of DECO)if(S.deco[d.id]&&inView(d.x,d.y,m))dl(d.y,"d",d);
 for(const p of PORT)if(inView(p.x,p.y,200))dl(p.y,"p",p);if(inView(WELL.x,WELL.y,200))dl(WELL.y+12,"w",WELL);
 for(const c of CHESTS){if(c.cave||!inView(c.x,c.y,m))continue;if(c.dig&&!S.chest.c6)continue;dl(c.y,"c",c)}
 for(const t of TAD)if(!S.tad[t.id]&&inView(t.x,t.y,m))dl(t.y,"t",t);for(const g of GOLD)if(!g.cave&&!S.gold[g.id]&&inView(g.x,g.y,m))dl(g.y,"g",g);for(const f of FRAGS)if(!S.frag[f.id]&&inView(f.x,f.y,m))dl(f.y,"f",f);
 for(const w of WASP)if(inView(w.x,w.y,m))dl(w.y,"x",w);for(const p of PIKE)if(p.st==="jump"&&inView(p.x,p.y,m))dl(p.y,"k",p);for(const o of WM)if(o.hp>0&&inView(o.x,o.y,m))dl(o.y,"m",o);
 if(BOSS.st!=="away"&&inView(BOSS.x,BOSS.y,400))dl(BOSS.st==="idle"||BOSS.st==="home"?ARENA.nest.y+2:BOSS.y,"s",BOSS);
 for(const r of RACES)if(inView(r.sx,r.sy,200))dl(r.sy-30,"r",r);if(RACE.on)RACE.r.rings.forEach((q,i)=>{if(i>=RACE.i&&inView(q[0],q[1],140))dl(q[1],"q",{q,i})});if(RACE.on&&RACE.gh&&RACE.t>0)dl(ghostPos()[1],"h",null);
 if(BOSS.st==="idle"&&inView(ARENA_SPOT.x,ARENA_SPOT.y,200))dl(ARENA_SPOT.y-40,"a",null);
 dl(F.y,"F",null);
 const A=DL.slice(0,DLn).sort((a,b)=>a.y-b.y);let fDone=false;frogOcc=false;
 for(const e of A){const o=e.o;if(fDone&&!frogOcc&&(e.k==="o"||e.k==="b")){const s=e.k==="o"?objSpr(o):bSpr(o.id);if(s.h>50&&Math.abs(o.x-F.x)<s.w*.4+20&&o.y-s.h*.92<F.y-F.z-10&&o.y-10>F.y-F.z-70)frogOcc=true}if(e.k==="F")fDone=true;switch(e.k){
  case"o":{const s=objSpr(o);const tall=s.h>120&&o.r>0;let al=1;if(tall&&F.y<o.y-4&&F.y>o.y-s.h*.85&&Math.abs(F.x-o.x)<s.w*.36)al=.45;const sw=SWAY[o.t];
   if(sw){const k=Math.sin(T*1.7+o.x*.013+o.y*.007)*sw*(1+rain);X.save();X.globalAlpha=al;X.transform(1,0,k,1,-k*(o.y+(SBASE[o.t]||0)),0);blit(s,o.x,o.y+(SBASE[o.t]||0),.5,1);X.restore()}else{if(al<1)X.globalAlpha=al;blit(s,o.x,o.y+(SBASE[o.t]||0),.5,1);X.globalAlpha=1}
   if(o.t==="lantern"){const n=nightK();if(n>.2){X.fillStyle=`rgba(255,220,120,${.25*n})`;X.beginPath();X.arc(o.x,o.y-75,22,0,TAU);X.fill()}}break}
  case"b":{if(o.id==="arena")drawArenaGlow(o);else if(o.id==="runen"||o.id==="verlies")drawBldGlow(o);const s=bSpr(o.id);let al=1;if(F.y<o.y-4&&F.y>o.y-s.h*.8&&Math.abs(F.x-o.x)<s.w*.42)al=.5;X.globalAlpha=al;blit(s,o.x,o.y+6,.5,1);X.globalAlpha=1;vWinDraw(o);if(o.st)stOver(o);
   SIGNS.push(o);
   if(o.id==="brett"&&misActive().some(m=>misProg(m)>=m.g)||o.id==="heim"&&S.day!==today()){X.font="700 30px Fredoka, sans-serif";X.fillStyle="#ffd75a";X.strokeStyle=INK;X.lineWidth=5;const yy=o.y-s.h-10+Math.sin(T*4)*5;X.strokeText("!",o.x,yy);X.fillText("!",o.x,yy)}break}
  case"n":if(o.b==="biber")drawBiber(o.x,o.y);else drawNPC([o]);break;
  case"d":drawDeco([o]);break;
  case"p":{blit(PORTSPR(),o.x,o.y+8,.5,1);const on=S.por[o.id];X.fillStyle=on?`rgba(140,220,255,${.55+.3*Math.sin(T*3)})`:"rgba(40,40,60,.85)";X.beginPath();X.ellipse(o.x,o.y-50,20,40,0,0,TAU);X.fill();ink(2.5);X.stroke();
   if(on){X.save();X.beginPath();X.ellipse(o.x,o.y-50,20,40,0,0,TAU);X.clip();X.strokeStyle="rgba(255,255,255,.7)";X.lineWidth=2.5;for(let k=0;k<3;k++){X.beginPath();X.ellipse(o.x,o.y-50,6+k*6+Math.sin(T*3+k)*2,14+k*10,0,T*2+k,T*2+k+3.5);X.stroke()}X.restore();if(Math.random()<.12)pk({x:o.x+(Math.random()-.5)*34,y:o.y,z:15+Math.random()*70,vx:(Math.random()-.5)*20,vy:0,vz:30,t:1,c:Math.random()<.4?"#ffffff":"#bff0ff",r:2.5,k:"st",fl:1})}
   X.font="600 13px Fredoka, sans-serif";X.textAlign="center";X.lineWidth=4;X.strokeStyle=INK;const t=on?o.n:"???";X.strokeText(t,o.x,o.y+26);X.fillStyle="#dff6ff";X.fillText(t,o.x,o.y+26);break}
  case"w":blit(WELLSPR(),o.x,o.y+20,.5,1);break;
  case"c":drawChestAt(o,o.x,o.y);if(!S.chest[o.id]&&Math.sin(T*3+o.x)>.6){X.fillStyle="#fff";star(o.x+30,o.y-62,5,1.6);X.fill()}break;
  case"t":{const sw=Math.sin(T*10+o.x)*6;X.fillStyle="#3a3a5a";X.beginPath();X.ellipse(o.x,o.y-8,11,9,0,0,TAU);X.fill();ink(2);X.stroke();X.beginPath();X.moveTo(o.x-10,o.y-8);X.quadraticCurveTo(o.x-20,o.y-8+sw,o.x-28,o.y-8);X.stroke();X.fillStyle="#fff";X.beginPath();X.arc(o.x+5,o.y-11,3,0,TAU);X.fill();X.fillStyle=INK;X.beginPath();X.arc(o.x+6,o.y-11,1.4,0,TAU);X.fill();
   if(!o.fol){X.font="700 20px Fredoka";X.fillStyle="#ffd75a";X.textAlign="center";X.lineWidth=4;X.strokeStyle=INK;X.strokeText("?",o.x,o.y-28+Math.sin(T*3)*3);X.fillText("?",o.x,o.y-28+Math.sin(T*3)*3)}break}
  case"g":{const y=o.y-34+Math.sin(T*2+o.x)*6,s=1+Math.sin(T*4)*.1;gshadow(o.x,o.y,12,4,.18);X.fillStyle=`rgba(255,215,90,${.25+.15*Math.sin(T*3)})`;X.beginPath();X.arc(o.x,y,26,0,TAU);X.fill();flyDraw(o.x,y,"#ffc93c",1.5*s,1);if(Math.random()<.1)PT.push({x:o.x,y:o.y,z:34,vx:(Math.random()-.5)*30,vy:0,vz:30,t:.8,c:"#ffe27a",r:2});break}
  case"f":{const y=o.y-6+Math.sin(T*3+o.x)*2;X.save();X.translate(o.x,y);X.rotate(-.2);X.fillStyle="#f2d9a0";X.fillRect(-14,-10,28,20);ink(2);X.strokeRect(-14,-10,28,20);X.strokeStyle="#c0392b";X.lineWidth=1.5;X.setLineDash([3,3]);X.beginPath();X.moveTo(-10,4);X.quadraticCurveTo(0,-8,10,2);X.stroke();X.setLineDash([]);X.fillStyle="#a8743f";X.fillRect(-17,-11,5,22);X.fillRect(12,-11,5,22);X.restore();if(Math.sin(T*4+o.y)>.7){X.fillStyle="#fff";star(o.x+12,o.y-20,4,1.4);X.fill()}break}
  case"m":drawWM(o);break;
  case"x":drawWasp(o);waspMark(o);break;
  case"k":{X.save();X.translate(o.x,o.y-o.z);X.rotate(clamp(-o.vz/900,-.8,.8)*(o.jx<0?-1:1));X.scale(o.jx<0?-1:1,1);X.fillStyle="#4a7a5a";X.beginPath();X.ellipse(0,0,30,13,0,0,TAU);X.fill();ink(3);X.stroke();X.fillStyle="#d8e8a0";X.beginPath();X.ellipse(4,5,18,5,0,0,TAU);X.fill();X.fillStyle="#4a7a5a";X.beginPath();X.moveTo(-26,0);X.lineTo(-42,-13);X.lineTo(-40,12);X.closePath();X.fill();X.stroke();
   X.fillStyle="#fff";X.beginPath();X.arc(18,-4,5,0,TAU);X.fill();X.fillStyle=INK;X.beginPath();X.arc(19,-4,2.5,0,TAU);X.fill();X.strokeStyle=INK;X.lineWidth=2;X.beginPath();X.moveTo(20,5);X.lineTo(31,3);X.stroke();X.fillStyle="#fff";for(let k=0;k<3;k++){X.beginPath();X.moveTo(22+k*3,4);X.lineTo(23.5+k*3,7);X.lineTo(25+k*3,4);X.fill()}X.restore();break}
  case"s":drawStork();if(BOSS.st==="idle")nestRim();break;
  case"r":gate(o.sx,o.sy-30,"START",o.n,(S.tt[o.id]||{}).m|0);break;
  case"q":{const[x,y]=o.q,cur=o.i===RACE.i;X.strokeStyle=cur?"#ffd75a":"rgba(255,215,90,.45)";X.lineWidth=cur?8:5;X.beginPath();X.ellipse(x,y-40,26,40,0,0,TAU);X.stroke();ink(2);X.beginPath();X.ellipse(x,y-40,31,45,0,0,TAU);X.stroke();if(cur){X.fillStyle="rgba(255,240,180,.25)";X.beginPath();X.ellipse(x,y-40,24,38,0,0,TAU);X.fill()}break}
  case"h":{const[x,y,z,d]=ghostPos();X.globalAlpha=.42;drawFrogAt(x,y,z,d,d==="l"?-1:1,{air:z>2,swim:false,run:false,rp:0,look:[0,0]});X.globalAlpha=.8;X.font="600 12px Fredoka, sans-serif";X.textAlign="center";X.fillStyle="#dff6ff";X.fillText("Bestzeit",x,y-z-66);X.globalAlpha=1;break}
  case"a":{const sx=ARENA_SPOT.x,sy=ARENA_SPOT.y-40;ink(3);X.fillStyle="#8a5a32";X.fillRect(sx-4,sy-74,8,74);X.strokeRect(sx-4,sy-74,8,74);X.save();X.translate(sx,sy-92);X.rotate(-.05);X.fillStyle="#f2d9a0";X.beginPath();X.roundRect?X.roundRect(-58,-26,116,46,8):X.rect(-58,-26,116,46);X.fill();ink(3);X.stroke();X.fillStyle="#c0392b";X.font="700 14px Fredoka, sans-serif";X.textAlign="center";X.fillText("ACHTUNG",0,-8);X.fillStyle=INK;X.font="600 12px Fredoka, sans-serif";X.fillText("Storchennest!",8,11);X.restore();break}
  case"cr":drawCrit(o);break;case"F":drawFrog();break}}frogXray();drawZap(1/60);drawChestCoins();drawCritAir()}
function ghostPos(){const g=RACE.gh,i=Math.min(g.length-1,Math.floor(RACE.t*10)),j=Math.min(g.length-1,i+1),f=RACE.t*10-Math.floor(RACE.t*10);return[lerp(g[i][0],g[j][0],f),lerp(g[i][1],g[j][1],f),lerp(g[i][2]||0,g[j][2]||0,f),g[i][3]||"d"]}
function chk(x,y,w,h){const n=6,cw=w/n,ch=h/3;for(let i=0;i<n;i++)for(let j=0;j<3;j++){X.fillStyle=(i+j)%2?"#fff":INK;X.fillRect(x+i*cw,y+j*ch+Math.sin(T*4+i*.6)*2,cw+.5,ch+.5)}ink(2);X.strokeRect(x,y,w,h)}
function gate(x,y,lbl,name,med){ink(3);for(const s of[-1,1]){X.fillStyle="#a8743f";X.fillRect(x+s*52-5,y-130,10,130);X.strokeRect(x+s*52-5,y-130,10,130);X.fillStyle="#ffd75a";X.beginPath();X.arc(x+s*52,y-134,7,0,TAU);X.fill();X.stroke()}
 const w=104,h=30,yy=y-128;X.save();X.beginPath();X.moveTo(x-w/2,yy);for(let i=0;i<=10;i++)X.lineTo(x-w/2+i*w/10,yy+Math.sin(T*3+i*.7)*2);X.lineTo(x+w/2,yy+h);X.lineTo(x-w/2,yy+h);X.closePath();X.fillStyle="#e2463c";X.fill();X.restore();ink(2.5);X.strokeRect(x-w/2,yy,w,h);
 X.font="700 18px Fredoka, sans-serif";X.textAlign="center";X.lineWidth=4;X.strokeStyle=INK;X.strokeText(lbl,x,yy+22);X.fillStyle="#fff2d2";X.fillText(lbl,x,yy+22);
 if(name){X.font="600 13px Fredoka, sans-serif";X.lineWidth=4;X.strokeText(name,x,yy-10);X.fillStyle="#fff2d2";X.fillText(name,x,yy-10);if(med){X.fillStyle=MEDC[med];X.beginPath();X.arc(x+66,yy-14,8,0,TAU);X.fill();ink(2);X.stroke()}}}
function drawWasp(w){X.save();X.translate(w.x,w.y-w.z);X.scale(w.face,1);if(w.stun>0){X.rotate(Math.PI*.9)}X.fillStyle="rgba(255,255,255,.7)";const fl=w.stun>0?0:Math.sin(T*60)*6;X.beginPath();X.ellipse(-2,-12-fl*.3,9,5,-.5,0,TAU);X.fill();X.fillStyle="#ffc93c";X.beginPath();X.ellipse(0,0,16,10,0,0,TAU);X.fill();ink(2.5);X.stroke();X.fillStyle=INK;X.fillRect(-6,-9,4,18);X.fillRect(3,-9,4,18);X.beginPath();X.arc(15,-2,7,0,TAU);X.fill();X.fillStyle=w.st==="chase"?"#ff5a4a":"#fff";X.beginPath();X.arc(17,-4,2.5,0,TAU);X.fill();X.beginPath();X.moveTo(-16,0);X.lineTo(-24,3);X.lineTo(-16,4);X.fillStyle=INK;X.fill();X.restore();
 if(w.stun>0){for(let k=0;k<3;k++){const a=T*5+k*2.1;X.fillStyle="#ffd75a";star(w.x+Math.cos(a)*14,w.y-w.z-20+Math.sin(a)*5,4,1.6);X.fill()}}}
function nestRim(){const nx=ARENA.nest.x,ny=ARENA.nest.y-118;X.fillStyle="#9a6a3a";X.beginPath();X.ellipse(nx,ny+4,48,14,0,0,TAU);X.fill();ink(3);X.stroke();X.strokeStyle="#6a4422";X.lineWidth=2;for(let k=0;k<9;k++){X.beginPath();X.moveTo(nx-44+k*11,ny+(k%2?-2:8));X.lineTo(nx-34+k*11,ny+(k%2?10:-4));X.stroke()}}
function drawBiber(x,y){const bl=((T+x*.01)%4)<.12,face=F.x<x?-1:1,ch=Math.sin(T*6)>.3?1:0;X.save();X.translate(x,y);X.scale(1.3*face,1.3);gshadow(0,0,20,5,.18);
 X.fillStyle="#6a4a2a";ink(2.5);X.save();X.translate(-16,-4);X.rotate(.3+Math.sin(T*2)*.1);X.beginPath();X.ellipse(0,0,13,6,0,0,TAU);X.fill();X.stroke();X.strokeStyle="rgba(0,0,0,.3)";X.lineWidth=1;for(let k=-8;k<10;k+=4){X.beginPath();X.moveTo(k,-5);X.lineTo(k,5);X.stroke()}X.restore();
 X.fillStyle="#9a6a3a";ink(2.5);X.beginPath();X.ellipse(0,-16,15,16,0,0,TAU);X.fill();X.stroke();X.fillStyle="#c89a6a";X.beginPath();X.ellipse(4,-12,8,9,0,0,TAU);X.fill();
 X.fillStyle="#9a6a3a";X.beginPath();X.arc(6,-32,11,0,TAU);X.fill();X.stroke();X.beginPath();X.arc(-2,-41,4,0,TAU);X.arc(12,-41,4,0,TAU);X.fill();X.stroke();eyeP(3,-34,3.4,bl);eyeP(11,-34,3.4,bl);X.fillStyle=INK;X.beginPath();X.arc(15,-29,2.2,0,TAU);X.fill();X.fillStyle="#fff";X.fillRect(12,-26+ch,3,5);X.fillRect(15,-26+ch,3,5);
 X.fillStyle="#8a5a32";X.save();X.translate(16,-14);X.rotate(-.6+Math.sin(T*6)*.3);X.fillRect(-2,-14,4,16);X.strokeRect(-2,-14,4,16);X.restore();X.restore()}
function drawMolch(x,y){const bl=((T+3)%4)<.12;X.save();X.translate(x,y);X.scale(1.4,1.4);gshadow(0,0,26,5,.2);X.fillStyle="#e8784a";ink(2.5);X.beginPath();X.moveTo(-30,-4);X.quadraticCurveTo(-20,-14+Math.sin(T*3)*3,-6,-10);X.lineTo(-6,-2);X.closePath();X.fill();X.stroke();X.beginPath();X.ellipse(4,-10,16,9,0,0,TAU);X.fill();X.stroke();
 X.fillStyle="#2a1a0e";for(const dx of[-4,4,12])X.beginPath(),X.arc(dx,-14,2,0,TAU),X.fill();X.fillStyle="#e8784a";X.beginPath();X.arc(18,-16,8,0,TAU);X.fill();X.stroke();eyeP(18,-19,3.2,bl);X.strokeStyle=INK;X.lineWidth=2;X.beginPath();X.moveTo(15,-12);X.quadraticCurveTo(20,-10,24,-13);X.stroke();
 X.strokeStyle="#c8a040";X.lineWidth=1.5;X.beginPath();X.arc(18,-19,4.5,0,TAU);X.stroke();X.restore();X.font="600 12px Fredoka";X.textAlign="center";X.fillStyle="rgba(255,240,200,.85)";X.fillText("Molch Weise",x,y+22)}

// Hinweis über angreifenden Wespen und Zielring, wenn die Zunge sie erreicht
function waspMark(w){const y=w.y-w.z-30;if(w.stun<=0)w.frz=0;if(w.stun>0&&w.frz){X.fillStyle="rgba(170,230,255,.55)";X.strokeStyle="#e6fbff";X.lineWidth=2;X.beginPath();for(let k=0;k<6;k++){const a=k/6*TAU,r=k%2?16:24;X.lineTo(w.x+Math.cos(a)*r,w.y-w.z+Math.sin(a)*r)}X.closePath();X.fill();X.stroke()}if(w.stun>0){for(let k=0;k<3;k++){const a=T*4+k*TAU/3;X.fillStyle="#ffe27a";star(w.x+Math.cos(a)*14,y+6+Math.sin(a)*5,4,1.8);X.fill()}return}
 if(w.st!=="chase")return;const b=Math.sin(T*10)*2;X.fillStyle="#e84a4a";X.strokeStyle=INK;X.lineWidth=2.5;X.beginPath();X.arc(w.x,y-6+b,10,0,TAU);X.fill();X.stroke();X.fillStyle="#fff";X.font="700 15px Fredoka, sans-serif";X.textAlign="center";X.fillText("!",w.x,y-1+b);
 const m=mouth();if(Math.hypot(w.x-m.x,w.y-w.z-m.y)<ENR()){const r=22+Math.sin(T*8)*3;X.strokeStyle="rgba(255,90,90,.85)";X.lineWidth=2.5;X.beginPath();X.arc(w.x,w.y-w.z,r,0,TAU);X.stroke();for(let k=0;k<4;k++){const a=k*Math.PI/2+T;X.beginPath();X.moveTo(w.x+Math.cos(a)*(r-6),w.y-w.z+Math.sin(a)*(r-6));X.lineTo(w.x+Math.cos(a)*(r+6),w.y-w.z+Math.sin(a)*(r+6));X.stroke()}}}

// ================= Stimmung: Teilchen, Wolken, Regen, Licht =================
const ATM=[];for(let i=0;i<40;i++)ATM.push({x:0,y:0,vx:0,vy:0,ph:Math.random()*9,s:.6+Math.random()*.8,k:""});
const SMK=[];let smkT=0,glintT=0;
const atmKind=()=>{if(scene==="cave")return"drip";const b=biomeAt(camX+VW/2,camY+VH/2);return b==="glut"?"ember":b==="kristall"?"glint":b==="herbst"?"aleaf":b==="pilzhain"?"spore":b==="wiese"?"petal":b==="wald"?"leaf":b==="klippen"?"mist":b==="gipfel"?"snow":b==="sumpf"?"spore":b==="frost"?"snow":b==="bluete"?"petal":b==="ruinen"?"leaf":"pollen"};
// Glühwürmchen-Schwärme in der Dämmerung und Nacht
const FFL=[];for(let i=0;i<30;i++)FFL.push({x:0,y:0,ph:Math.random()*99,sp:.6+Math.random()*.8,s:.7+Math.random()*.6,o:-1});
function ffStep(dt){const n=nightK();if(n<.2||scene!=="world")return;const b=biomeAt(camX+VW/2,camY+VH/2);if(b==="glut"||b==="gipfel"||b==="kristall")return;
 for(const f of FFL){if(f.o<0||f.x<camX-60||f.x>camX+VW+60||f.y<camY-60||f.y>camY+VH+60){const cxw=camX+Math.random()*VW,cyw=camY+Math.random()*VH;f.hx=cxw;f.hy=cyw;f.x=cxw;f.y=cyw;f.o=0}
  f.ph+=dt*f.sp;f.x=f.hx+Math.sin(f.ph*.9)*40+Math.sin(f.ph*2.3)*12;f.y=f.hy+Math.cos(f.ph*.7)*28+Math.sin(f.ph*1.9)*10;f.hx+=Math.sin(f.ph*.21)*8*dt;f.hy+=Math.cos(f.ph*.17)*6*dt;
  const d=Math.hypot(f.x-F.x,f.y-F.y);if(d<90){const k=(90-d)/90*60*dt;f.hx+=(f.x-F.x)/d*k;f.hy+=(f.y-F.y)/d*k}}}
function drawFireflies(n){if(n<.2||scene!=="world")return;const b=biomeAt(camX+VW/2,camY+VH/2);if(b==="glut"||b==="gipfel"||b==="kristall")return;const k=Math.min(1,(n-.2)/.4);
 X.save();X.globalCompositeOperation="lighter";for(const f of FFL){if(f.o<0)continue;const bl=Math.max(0,Math.sin(f.ph*2.6+f.s*9));const a=k*(.15+.85*bl*bl);if(a<.04)continue;const r=22*f.s*(.6+.4*bl);X.globalAlpha=a*.9;X.drawImage(glowSpr("#d8ff6a"),f.x-r,f.y-r,r*2,r*2);X.globalAlpha=a;X.fillStyle="#f6ffc0";X.beginPath();X.arc(f.x,f.y,2.6*f.s,0,TAU);X.fill()}X.restore()}
function atmStep(dt){ffStep(dt);const kind=atmKind();
 for(const a of ATM){if(a.k!==kind||a.x<camX-80||a.x>camX+VW+80||a.y<camY-80||a.y>camY+VH+80){a.k=kind;a.x=camX+Math.random()*VW;a.y=camY+Math.random()*VH;
   a.vx=kind==="ember"?(Math.random()-.5)*20:kind==="aleaf"?24+Math.random()*24:kind==="glint"?0:kind==="petal"?40+Math.random()*30:kind==="leaf"?18+Math.random()*20:kind==="mist"?22:kind==="snow"?10+Math.random()*10:(Math.random()-.5)*16;a.vy=kind==="ember"?-40-Math.random()*40:kind==="aleaf"?30+Math.random()*20:kind==="glint"?0:kind==="petal"?18+Math.random()*16:kind==="leaf"?26+Math.random()*20:kind==="snow"?34+Math.random()*20:kind==="spore"?-8-Math.random()*8:kind==="mist"?-4:(Math.random()-.5)*8}
  a.ph+=dt;a.x+=(a.vx+Math.sin(a.ph*1.7)*18)*dt;a.y+=a.vy*dt}
 if(scene!=="world")return;
 const hb=bld("heim");if(inView(hb.x,hb.y,300)){smkT-=dt;if(smkT<=0){smkT=.45;SMK.push({x:hb.x+68,y:hb.y+6-262,t:0})}}
 for(let i=SMK.length-1;i>=0;i--){const s=SMK[i];s.t+=dt;s.y-=26*dt;s.x+=(14+Math.sin(s.t*2)*8)*dt;if(s.t>3.2)SMK.splice(i,1)}
 glintT-=dt;if(glintT<=0){glintT=.06;for(let k=0;k<2;k++){const x=camX+Math.random()*VW,y=camY+Math.random()*VH;const w=waterAt(x,y);if(w)RIP.push({x,y,t:0,g:Math.random()<.7||rain<.3?1:0})}if(rain>.3)for(let k=0;k<3;k++){const x=camX+Math.random()*VW,y=camY+Math.random()*VH;if(waterAt(x,y))RIP.push({x,y,t:.5,g:0})}}}
function drawAtm(){for(const s of SMK){X.fillStyle=s.d?`rgba(90,84,92,${.55*(1-s.t/3.2)})`:`rgba(235,235,240,${.5*(1-s.t/3.2)})`;X.beginPath();X.arc(s.x,s.y,6+s.t*7,0,TAU);X.fill()}
 for(const a of ATM){const x=a.x,y=a.y;switch(a.k){
  case"petal":X.save();X.translate(x,y);X.rotate(a.ph*2);X.fillStyle="rgba(255,150,190,.85)";X.beginPath();X.ellipse(0,0,5*a.s,3*a.s,0,0,TAU);X.fill();X.restore();break;
  case"leaf":X.save();X.translate(x,y);X.rotate(Math.sin(a.ph*2)*1.2);X.fillStyle=a.s>1?"rgba(190,120,50,.85)":"rgba(120,160,60,.8)";X.beginPath();X.ellipse(0,0,7*a.s,3.5*a.s,0,0,TAU);X.fill();X.restore();break;
  case"aleaf":X.save();X.translate(x,y);X.rotate(Math.sin(a.ph*2)*1.4);X.fillStyle=["rgba(230,120,40,.9)","rgba(210,70,46,.85)","rgba(232,184,48,.9)"][Math.floor(a.s*3)%3];X.beginPath();X.ellipse(0,0,7*a.s,3.5*a.s,0,0,TAU);X.fill();X.restore();break;
  case"ember":{const tw=.5+.5*Math.sin(a.ph*6);X.fillStyle=`rgba(255,${140+tw*80|0},60,${.5+tw*.4})`;X.beginPath();X.arc(x,y,1.8*a.s,0,TAU);X.fill();break}
  case"glint":{const tw=Math.max(0,Math.sin(a.ph*2.2));if(tw>.1){X.fillStyle=`rgba(240,230,255,${tw*.9})`;star(x,y,4*a.s*tw+1,1.3);X.fill()}break}
  case"mist":X.fillStyle="rgba(255,255,255,.06)";X.beginPath();X.arc(x,y,50*a.s,0,TAU);X.fill();break;
  case"snow":X.fillStyle="rgba(255,255,255,.9)";X.beginPath();X.arc(x,y,2.2*a.s,0,TAU);X.fill();break;
  case"spore":{const tw=.5+.5*Math.sin(a.ph*4);X.fillStyle=`rgba(200,255,170,${.25+tw*.45})`;X.beginPath();X.arc(x,y,2*a.s,0,TAU);X.fill();break}
  case"drip":X.fillStyle="rgba(170,220,255,.5)";X.fillRect(x,camY+(((y-camY+a.ph*200)%VH)+VH)%VH,1.5,7);break;
  default:X.fillStyle="rgba(255,250,210,.6)";X.beginPath();X.arc(x,y,1.6*a.s,0,TAU);X.fill()}}
 if(scene==="world"&&nightK()<.7){// Wolkenschatten
  X.fillStyle=`rgba(20,40,30,${.07*(1-nightK())*(1-rain*.5)})`;for(let i=0;i<5;i++){const span=VW+900,x=camX-450+((i*733+T*16-camX*.0)%span+span)%span,y=camY-200+((i*517+T*6)%(VH+400)+VH+400)%(VH+400);X.beginPath();X.ellipse(x,y,170+i*30,90+i*14,.3,0,TAU);X.ellipse(x+120,y+30,120,70,0,0,TAU);X.fill()}}
 // Hitze am Glutberg
 if(scene==="world"){const[b1,b2,t]=biomeW(camX+VW/2,camY+VH/2);const gk=b1==="glut"?1-t:b2==="glut"?t:0;if(gk>.05){X.fillStyle=`rgba(255,90,30,${.07*gk})`;X.fillRect(camX,camY,VW,VH)}}
 // Nebel im Sumpf
 if(scene==="world"){const[b1,b2,t]=biomeW(camX+VW/2,camY+VH/2);const sk=b1==="sumpf"?1-t:b2==="sumpf"?t:0;if(sk>.05){const fs=fogSpr();X.globalAlpha=.22*sk;for(let i=0;i<7;i++){const x=camX+((i*311+T*12)%(VW+400))-200,y=camY+((i*197)%VH);X.drawImage(fs,x-220,y-220,440,440)}X.globalAlpha=1}}}
// Wetter: Gewitter, Blitze, Regenspritzer, Regenbogen
const RSP=[];
function weatherStep(dt){
 if(rain>.3&&scene==="world"){const n=Math.floor(rain*(storm?7:4));for(let i=0;i<n&&RSP.length<90;i++){const x=Math.random()*innerWidth,y=Math.random()*innerHeight,wx=camX+x*VW/innerWidth,wy=camY+y*VH/innerHeight;if(!waterAt(wx,wy))RSP.push({x,y,t:0})}}
 for(let i=RSP.length-1;i>=0;i--){RSP[i].t+=dt;if(RSP[i].t>.35)RSP.splice(i,1)}
 if(storm&&rainOn&&rain>.6&&scene==="world"){boltT-=dt;if(boltT<=0){boltT=5+Math.random()*9;boltAt=T;const x0=innerWidth*(.15+Math.random()*.7),y1=innerHeight*(.35+Math.random()*.4);const pts=[[x0,-10]];let x=x0,y=-10;while(y<y1){y+=18+Math.random()*26;x+=(Math.random()-.5)*46;pts.push([x,y])}const br=[];for(let k=2;k<pts.length-2;k+=3)if(Math.random()<.5){let bx=pts[k][0],by=pts[k][1];const b=[[bx,by]],d=Math.random()<.5?-1:1;for(let j=0;j<4;j++){by+=14+Math.random()*16;bx+=d*(8+Math.random()*16);b.push([bx,by])}br.push(b)}boltS={pts,br};const near=Math.random()<.5;setTimeout(()=>{try{if(S.snd&&window.QXA&&QXA.ready&&QXA.FX.thunder)QXA.FX.thunder(near)}catch(e){}},near?150:900+Math.random()*700)}}
 if(!rainOn)storm=Math.max(0,storm-dt*.1)}
function boltPath(p){X.beginPath();X.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)X.lineTo(p[i][0],p[i][1])}
function drawRain(){const W=innerWidth,H=innerHeight;
 // Regenbogen nach einem kräftigen Schauer
 const rb=T-rbowT;if(rb>0&&rb<45&&scene==="world"){const a=Math.min(1,rb/4,(45-rb)/8)*.28*(1-nightK()*.8);if(a>.01){X.save();X.globalAlpha=a;const R=Math.min(W*.62,H*1.05),cx=W*.6,cy=H*.18+R;const cols=["#ff4a4a","#ff9a3c","#ffe14a","#6ad86a","#4ab0ff","#6a5aff","#b06aff"];X.lineWidth=R*.022;for(let i=0;i<7;i++){X.strokeStyle=cols[i];X.beginPath();X.arc(cx,cy,R-i*X.lineWidth,Math.PI*1.08,Math.PI*1.92);X.stroke()}X.restore()}}
 if(rain<.02)return;
 const ang=storm?.42:.28,dk=storm?1.5:1;
 // ferne, feine Tropfen
 X.strokeStyle=`rgba(190,215,245,${.28*rain})`;X.lineWidth=1;X.beginPath();let n=Math.floor(70*rain*dk);for(let i=0;i<n;i++){const sp=700*(.8+hash(i*2.7)*.3),x=((hash(i*5.1)*W+T*sp*ang)%W+W)%W,y=(hash(i*9.3)*H+T*sp)%H;X.moveTo(x,y);X.lineTo(x-10*ang,y+10)}X.stroke();
 // nahe, kräftige Tropfen mit hellem Kopf
 X.strokeStyle=`rgba(215,235,255,${.55*rain})`;X.lineWidth=1.8;X.beginPath();n=Math.floor(60*rain*dk);for(let i=0;i<n;i++){const sp=1050*(.85+hash(i*1.9)*.3),x=((hash(i*3.3)*W+T*sp*ang)%W+W)%W,y=(hash(i*7.1)*H+T*sp)%H;X.moveTo(x,y);X.lineTo(x-24*ang,y+24)}X.stroke();
 // Spritzer am Boden
 X.strokeStyle=`rgba(225,240,255,${.6*rain})`;X.lineWidth=1.2;for(const s of RSP){const k=s.t/.35,r=2+k*7;X.globalAlpha=1-k;X.beginPath();X.ellipse(s.x,s.y,r,r*.4,0,0,TAU);X.stroke();if(k<.5){X.beginPath();X.moveTo(s.x-3,s.y-1);X.lineTo(s.x-5,s.y-6*(1-k));X.moveTo(s.x+3,s.y-1);X.lineTo(s.x+5,s.y-6*(1-k));X.stroke()}}X.globalAlpha=1;
 // Abdunkeln, bei Gewitter stärker
 X.fillStyle=`rgba(30,45,75,${(storm?.24:.12)*rain})`;X.fillRect(0,0,W,H);
 // Blitz
 const bt=T-boltAt;if(boltS&&bt<.5){const fl=bt<.08?1:bt<.14?.25:bt<.2?.8:Math.max(0,1-(bt-.2)/.3)*.5;X.fillStyle=`rgba(225,235,255,${.45*fl})`;X.fillRect(0,0,W,H);
  X.save();X.lineCap="round";X.lineJoin="round";X.globalAlpha=Math.min(1,fl*1.4);X.strokeStyle="rgba(160,190,255,.55)";X.lineWidth=10;boltPath(boltS.pts);X.stroke();for(const b of boltS.br){X.lineWidth=5;boltPath(b);X.stroke()}
  X.strokeStyle="#ffffff";X.lineWidth=3;boltPath(boltS.pts);X.stroke();X.lineWidth=1.5;for(const b of boltS.br){boltPath(b);X.stroke()}X.restore()}}
// Licht und Dunkelheit (in kleiner Auflösung gerechnet), mit vorgezeichneten Lichtkreisen
const GLC={};function glowSpr(col){if(GLC[col])return GLC[col];const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d");const g=x.createRadialGradient(64,64,0,64,64,64);if(col==="hole"){g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(.35,"rgba(0,0,0,.7)");g.addColorStop(.7,"rgba(0,0,0,.22)");g.addColorStop(1,"rgba(0,0,0,0)")}else{g.addColorStop(0,hexA(col,.2));g.addColorStop(.45,hexA(col,.06));g.addColorStop(1,hexA(col,0))}x.fillStyle=g;x.fillRect(0,0,128,128);GLC[col]=c;return c}
let FOGS=null;function fogSpr(){if(FOGS)return FOGS;const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d");const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,"rgba(225,240,230,1)");g.addColorStop(1,"rgba(225,240,230,0)");x.fillStyle=g;x.fillRect(0,0,128,128);FOGS=c;return c}
let LCv=null,LX2=null;const LQ=4;
function lightPass(dark,col,lights){if(dark<.02)return;if(!LCv){LCv=document.createElement("canvas");LCv.width=Math.ceil(innerWidth/LQ);LCv.height=Math.ceil(innerHeight/LQ);LX2=LCv.getContext("2d")}
 const c=LX2;c.globalCompositeOperation="source-over";c.clearRect(0,0,LCv.width,LCv.height);c.fillStyle=`rgba(${col},${dark})`;c.fillRect(0,0,LCv.width,LCv.height);c.globalCompositeOperation="destination-out";
 const k=SC/LQ,H=glowSpr("hole");for(const L of lights){const x=(L[0]-camX)*k,y=(L[1]-camY)*k,r=L[2]*k;if(x<-r||y<-r||x>LCv.width+r||y>LCv.height+r)continue;c.globalAlpha=L[3];c.drawImage(H,x-r,y-r,r*2,r*2)}c.globalAlpha=1;
 X.setTransform(1,0,0,1,0,0);X.imageSmoothingEnabled=true;X.drawImage(LCv,0,0,cvs.width,cvs.height)}
function warmGlow(lights,a){X.save();X.globalCompositeOperation="lighter";X.globalAlpha=Math.min(1,a);for(const L of lights){if(!L[4]||!inView(L[0],L[1],L[2]))continue;const r=L[2]*.7;X.drawImage(glowSpr(L[4]),L[0]-r,L[1]-r,r*2,r*2)}X.restore()}
const LIGHTS=[];
function collectLights(n){LIGHTS.length=0;const m=300;
 LIGHTS.push([F.x,F.y-30,S.lamp?(scene==="cave"?320:260):110,1,S.lamp?"#ffd27a":null]);
 if(scene==="cave"){LIGHTS.push([CAVE.exit.x,CAVE.exit.y,240,1,"#bfe8ff"]);for(const c of CAVE.cry)LIGHTS.push([c.x,c.y-20,130,.9,c.c]);return}
 for(const o of LAMPS)if(inView(o.x,o.y,m))LIGHTS.push([o.x,o.y-75,100*vFlk(o.x*.03+o.y*.01),.75,"#ffd27a"]);vLights();
 for(const o of objsNear(camX+VW/2,camY+VH/2,Math.max(VW,VH)/2+m))if(o.t==="mush"&&inView(o.x,o.y,m))LIGHTS.push([o.x,o.y-10,90,.8,"#7ae8ff"]);else if((o.t==="gmush"||o.t==="glowcry"||o.t==="ember"||o.t==="crystal")&&inView(o.x,o.y,m))LIGHTS.push([o.x,o.y-(o.t==="gmush"?110:20),o.t==="gmush"?170:90,.85,o.t==="gmush"?"#7ae8d8":o.t==="ember"?"#ff8a3a":"#c8b0ff"]);
 for(const l of LAVA)if(inView(l.cx,l.cy,m+l.R))LIGHTS.push([l.cx,l.cy,l.R*2.6,1,"#ff8a3a"]);if(inView(VOLC.x,VOLC.y-300,m))LIGHTS.push([VOLC.x,VOLC.y-300,260,1,"#ff8a3a"]);
 for(const b of BLD)if(inView(b.x,b.y,m))LIGHTS.push([b.x,b.y-60,150,.75,"#ffc46a"]);
 for(const p of PORT)if(S.por[p.id]&&inView(p.x,p.y,m))LIGHTS.push([p.x,p.y-50,150,.9,"#8cdcff"]);
 for(const d of DECO)if(S.deco[d.id]&&(d.id==="laterne"||d.id==="pilzl")&&inView(d.x,d.y,m))LIGHTS.push([d.x,d.y-50,150,1,d.id==="pilzl"?"#7ae8ff":"#ffd27a"]);
 for(const f of FLY)if(FT[f.t].glow&&f.dead<=0&&inView(f.x,f.y,100))LIGHTS.push([f.x,f.y,f.t==="schwarm"?60:48,.9,null]);
 for(const g of GOLD)if(!g.cave&&!S.gold[g.id]&&inView(g.x,g.y,100))LIGHTS.push([g.x,g.y-34,90,1,"#ffd75a"])}
// ================= Höhle =================
CAVE.cry=[];for(let i=0;i<16;i++){const a=i/16*TAU+.2,r=.9+hash(i)*.08;if(Math.abs(Math.sin(a)-1)<.25&&Math.cos(a)>-.3&&Math.cos(a)<.3)continue;CAVE.cry.push({x:CAVE.x+Math.cos(a)*CAVE.rx*r,y:CAVE.y+Math.sin(a)*CAVE.ry*r,c:i%3?"#7ae8ff":"#c49aff",s:.8+hash(i*3)*.7})}
function drawCave(){X.fillStyle="#141018";X.fillRect(camX-50,camY-50,VW+100,VH+100);
 const g=X.createRadialGradient(CAVE.x,CAVE.y,40,CAVE.x,CAVE.y,CAVE.rx);g.addColorStop(0,"#4a4a5a");g.addColorStop(1,"#2a2834");X.fillStyle=g;X.beginPath();X.ellipse(CAVE.x,CAVE.y,CAVE.rx,CAVE.ry,0,0,TAU);X.fill();ink(5);X.stroke();
 X.fillStyle="rgba(255,255,255,.05)";for(let i=0;i<30;i++){X.beginPath();X.ellipse(CAVE.x+(hash(i)-.5)*CAVE.rx*1.6,CAVE.y+(hash(i+9)-.5)*CAVE.ry*1.5,8+hash(i*2)*16,4+hash(i*3)*6,0,0,TAU);X.fill()}
 // Teich
 X.fillStyle="#1e5a7a";X.beginPath();X.ellipse(CAVE.x+120,CAVE.y+20,70,32,0,0,TAU);X.fill();ink(3);X.stroke();X.fillStyle="rgba(140,220,255,.25)";X.beginPath();X.ellipse(CAVE.x+110,CAVE.y+14,40,10,0,0,TAU);X.fill();
 // Ausgang (Licht vom Wasserfall)
 const e=CAVE.exit;const lg=X.createLinearGradient(0,e.y-60,0,e.y+20);lg.addColorStop(0,"rgba(190,236,255,0)");lg.addColorStop(1,"rgba(220,245,255,.85)");X.fillStyle=lg;X.beginPath();X.ellipse(e.x,e.y,60,28,0,0,TAU);X.fill();
 X.strokeStyle="rgba(200,240,255,.6)";X.lineWidth=2;for(let k=0;k<6;k++){const xx=e.x-45+k*18,off=(T*200+k*30)%40;X.beginPath();X.moveTo(xx,e.y-10+off*.2);X.lineTo(xx,e.y+10);X.stroke()}
 for(const c of CAVE.cry){X.save();X.translate(c.x,c.y);X.scale(c.s,c.s);X.fillStyle=hexA(c.c,.25+.15*Math.sin(T*2+c.x));X.beginPath();X.arc(0,-14,24,0,TAU);X.fill();X.fillStyle=c.c;ink(2.5);for(const[dx,h,a]of[[-8,30,-.3],[2,42,0],[10,26,.35]]){X.save();X.translate(dx,0);X.rotate(a);X.beginPath();X.moveTo(-6,0);X.lineTo(0,-h);X.lineTo(6,0);X.closePath();X.fill();X.stroke();X.fillStyle="rgba(255,255,255,.5)";X.beginPath();X.moveTo(-2,-4);X.lineTo(0,-h+6);X.lineTo(1,-4);X.fill();X.fillStyle=c.c;X.restore()}X.restore()}
 const items=[[CAVE.molch.y,()=>drawMolch(CAVE.molch.x,CAVE.molch.y)],[CHESTS[1].y,()=>drawChestAt(CHESTS[1],CHESTS[1].x,CHESTS[1].y)],[F.y,()=>{gshadow(F.x,F.y+2,22,6,.3);drawFrog()}]];
 if(!S.gold.g7)items.push([GOLD[7].y,()=>{const o=GOLD[7],y=o.y-34+Math.sin(T*2)*6;X.fillStyle="rgba(255,215,90,.3)";X.beginPath();X.arc(o.x,y,26,0,TAU);X.fill();flyDraw(o.x,y,"#ffc93c",1.5,1)}]);
 items.sort((a,b)=>a[0]-b[0]);for(const i of items)i[1]()}
// ================= Hauptzeichnung =================
let vign=null;function vignette(){if(!vign||vign.width!==cvs.width||vign.height!==cvs.height){vign=document.createElement("canvas");vign.width=cvs.width;vign.height=cvs.height;const c=vign.getContext("2d"),w=vign.width,h=vign.height;const g=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.45,w/2,h/2,Math.hypot(w,h)*.62);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(10,20,10,.32)");c.fillStyle=g;c.fillRect(0,0,w,h)}X.setTransform(1,0,0,1,0,0);X.drawImage(vign,0,0)}
function draw(){const sh=shake?(Math.random()-.5)*shake:0,sh2=shake?(Math.random()-.5)*shake:0;const cx=Math.round((camX+sh)*SC*DPR)/(SC*DPR),cy=Math.round((camY+sh2)*SC*DPR)/(SC*DPR);
 X.setTransform(DPR*SC,0,0,DPR*SC,-cx*DPR*SC,-cy*DPR*SC);X.imageSmoothingEnabled=true;
 if(scene==="arena"){drawArena();drawVFX(1);drawTop();arLights();lightPass(.42,"20,10,30",LIGHTS);X.setTransform(DPR*SC,0,0,DPR*SC,-cx*DPR*SC,-cy*DPR*SC);warmGlow(LIGHTS,1);vignette();vfxScreen();return}
 if(scene==="cave"){drawCave();drawTop();drawAtm();collectLights(0);lightPass(.62,"8,6,20",LIGHTS);X.setTransform(DPR*SC,0,0,DPR*SC,-cx*DPR*SC,-cy*DPR*SC);warmGlow(LIGHTS,1);vignette();vfxScreen();return}
 const P=window.__prof;let t0=P?performance.now():0;const pm=k=>{if(P){const t=performance.now();P[k]=(P[k]||0)+t-t0;t0=t}};
 drawGround();pm("ground");drawFishUnder();drawSharkUnder();drawWaterFx();pm("water");drawGroundFx();drawLavaFx();drawVFX(1);pm("gfx");drawSorted();drawSharkTop();pm("sorted");drawSigns();tutDraw();earlyDraw();vilDraw();drawTop();pm("top");drawAtm();pm("atm");
 // Licht: Nacht und Dunkelwald
 const n=nightK();const[b1,b2,t]=biomeW(F.x,F.y);let fk=(b1==="wald"?1-t:b2==="wald"?t:0);const dark=1-(1-n*.76)*(1-fk*.5);
 if(dark>.02){collectLights(n);X.setTransform(DPR*SC,0,0,DPR*SC,-cx*DPR*SC,-cy*DPR*SC);lightPass(dark,n>fk?"14,20,52":"10,28,24",LIGHTS);X.setTransform(DPR*SC,0,0,DPR*SC,-cx*DPR*SC,-cy*DPR*SC);warmGlow(LIGHTS,Math.max(n,fk*.6))}
pm("light");X.setTransform(DPR*SC,0,0,DPR*SC,-cx*DPR*SC,-cy*DPR*SC);drawFireflies(n);X.setTransform(1,0,0,1,0,0);const tod=S.tod,dE=Math.exp(-(((tod-.8)/.04)**2)),dM=Math.exp(-(((tod-.19)/.04)**2)),dk=dE+dM;
 if(dk>.02){const W2=cvs.width,H2=cvs.height,g=X.createLinearGradient(0,0,W2*.4,H2);if(dE>dM){g.addColorStop(0,`rgba(255,150,60,${.26*dk})`);g.addColorStop(.55,`rgba(255,90,90,${.12*dk})`);g.addColorStop(1,`rgba(120,60,160,${.16*dk})`)}else{g.addColorStop(0,`rgba(255,200,150,${.2*dk})`);g.addColorStop(.6,`rgba(255,160,190,${.1*dk})`);g.addColorStop(1,`rgba(150,190,255,${.12*dk})`)}X.fillStyle=g;X.fillRect(0,0,W2,H2);X.globalCompositeOperation="soft-light";X.fillStyle=dE>dM?`rgba(255,140,40,${.55*dk})`:`rgba(255,190,140,${.4*dk})`;X.fillRect(0,0,W2,H2);
  X.globalCompositeOperation="lighter";const rg=X.createRadialGradient(0,0,0,0,0,Math.max(W2,H2)*.7);rg.addColorStop(0,dE>dM?`rgba(255,170,80,${.18*dk})`:`rgba(255,220,170,${.14*dk})`);rg.addColorStop(1,"rgba(0,0,0,0)");X.fillStyle=rg;X.fillRect(0,0,W2,H2);X.globalCompositeOperation="source-over"}
 X.setTransform(DPR,0,0,DPR,0,0);drawRain();vignette();vfxScreen();pm("post")}
function drawTop(){// Fliegen, Teilchen, Texte
 for(const f of FLY){if(f.dead>0&&!(F.tng&&F.tng.carry===f))continue;if(!inView(f.x,f.y,40))continue;const ft=FT[f.t];if(ft.rare||ft.glow||ft.v>=5){const tr=f.tr||(f.tr=[]);const dd=tr.length?Math.hypot(tr[tr.length-1][0]-f.x,tr[tr.length-1][1]-f.y):9;if(dd>120)tr.length=0;if(!tr.length||dd>3){tr.push([f.x,f.y]);if(tr.length>(ft.rare?16:9))tr.shift()}if(tr.length>2){const c0=f.t==="regenbogen"?null:ft.c;X.lineCap="round";for(let i=1;i<tr.length;i++){const k=i/tr.length;X.strokeStyle=c0?hexA(c0,k*(ft.rare?.55:.35)):`hsla(${(T*140+f.hx+i*22)%360},95%,65%,${k*.6})`;X.lineWidth=(ft.rare?7:4)*k+1;X.beginPath();X.moveTo(tr[i-1][0],tr[i-1][1]);X.lineTo(tr[i][0],tr[i][1]);X.stroke()}X.strokeStyle="rgba(255,255,255,.5)";X.lineWidth=1.4;X.beginPath();X.moveTo(tr[Math.floor(tr.length/2)][0],tr[Math.floor(tr.length/2)][1]);for(let i=Math.floor(tr.length/2)+1;i<tr.length;i++)X.lineTo(tr[i][0],tr[i][1]);X.stroke()}}if(ft.rare){const c=f.t==="regenbogen"?hsl2hex((T*140+f.hx)%360):ft.c;X.fillStyle=hexA(c,.3+.15*Math.sin(T*5+f.hx));star(f.x,f.y,28+Math.sin(T*6)*3,10);X.fill();for(let k=0;k<3;k++){const a=T*3+k*2.1;X.fillStyle="#fff";X.fillRect(f.x+Math.cos(a)*18-1.5,f.y+Math.sin(a)*14-1.5,3,3)}flyDraw(f.x,f.y,c,1.55,1);if(Math.random()<.18)pk({x:f.x+(Math.random()-.5)*16,y:f.y,z:(Math.random()-.5)*10,vx:0,vy:0,vz:-20,t:.7,c:Math.random()<.5?c:"#ffffff",r:3,k:"st",fl:1})}else flyDraw(f.x,f.y,ft.c,f.t==="libelle"?1.3:1,ft.glow)}
 if(F.tng&&F.tng.carry){const f=F.tng.carry;flyDraw(f.x,f.y,FT[f.t].c,1,0)}
 for(const p of PT){if(!inView(p.x,p.y,60))continue;X.globalAlpha=clamp(p.t*2,0,1);if(p.k)drawPk(p);else{X.fillStyle=p.c;X.beginPath();X.arc(p.x,p.y-(p.z||0),p.r,0,TAU);X.fill()}}X.globalAlpha=1;drawVFX();
 drawCombo();
 X.textAlign="center";X.font="700 20px Fredoka, sans-serif";for(const t of FTX){const sc=t.life>1?1+(t.life-1)*3:1;X.globalAlpha=clamp(t.life*2,0,1);X.save();X.translate(t.x,t.y);X.scale(sc,sc);X.lineWidth=5;X.lineJoin="round";X.strokeStyle=INK;X.strokeText(t.t,0,0);X.fillStyle=t.c;X.fillText(t.t,0,0);X.restore()}X.globalAlpha=1}

// ================= Truhen: neu gezeichnet, mit Öffnungs-Animation =================
const CHT={c6:"royal",c8:"crystal",c9:"ship",c10:"ember"};
const CHP={wood:{w0:"#b8743a",w1:"#8a4f24",w2:"#5e3216",band:"#7a8290",band2:"#4a505c",lock:"#ffc93c",glow:"#ffd75a",in:"#3a2210"},
 royal:{w0:"#b23a4e",w1:"#86223a",w2:"#561428",band:"#ffcf4a",band2:"#c08a1a",lock:"#ffe58a",glow:"#ffb43a",in:"#3a0f1c",gem:"#5ad0ff"},
 crystal:{w0:"#7a6ad0",w1:"#5646a8",w2:"#3a2c7a",band:"#d6f6ff",band2:"#8ab8d8",lock:"#ffffff",glow:"#b48cff",in:"#1e1648",gem:"#ff8ad0"},
 ship:{w0:"#7f8f82",w1:"#5f6f64",w2:"#3e4a42",band:"#a8743f",band2:"#6a4428",lock:"#d8c070",glow:"#6adcff",in:"#1e2a26"},
 ember:{w0:"#4a3a3a",w1:"#322626",w2:"#1e1616",band:"#ff8a3a",band2:"#c84a1a",lock:"#ffe08a",glow:"#ff6a2a",in:"#2a0a04"}};
const chTier=c=>CHT[c.id]||"wood";
const CW=104,CBH=42,CLH=30;
function chBody(t){return spr("chb_"+t,CW+16,CBH+22,(x,w,h)=>{const P=CHP[t],b=h-8,L=8,R=w-8;shadow(x,w/2+6,b+1,CW*.52,10,.3);x.lineJoin="round";
 const g=x.createLinearGradient(0,b-CBH,0,b);g.addColorStop(0,P.w0);g.addColorStop(1,P.w1);x.fillStyle=g;x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.moveTo(L,b-CBH);x.lineTo(R,b-CBH);x.lineTo(R-2,b);x.lineTo(L+2,b);x.closePath();x.fill();
 // Bretter und Maserung
 x.strokeStyle="rgba(0,0,0,.28)";x.lineWidth=1.6;for(let k=1;k<3;k++){x.beginPath();x.moveTo(L+1,b-CBH+k*CBH/3);x.lineTo(R-1,b-CBH+k*CBH/3);x.stroke()}
 x.strokeStyle="rgba(255,255,255,.12)";x.lineWidth=1.2;for(let k=0;k<6;k++){const yy=b-CBH+5+hash(k*3.3)*(CBH-10),xx=L+10+hash(k*7.1)*(CW-30);x.beginPath();x.moveTo(xx,yy);x.quadraticCurveTo(xx+8,yy-2,xx+18,yy);x.stroke()}
 if(t==="ship"){x.fillStyle="#e8e2d0";x.strokeStyle=INK;x.lineWidth=1.2;for(let k=0;k<7;k++){const xx=L+6+hash(k+40)*(CW-12),yy=b-6-hash(k+50)*12;x.beginPath();x.arc(xx,yy,2+hash(k)*1.6,0,TAU);x.fill();x.stroke()}x.strokeStyle="#3f8a3e";x.lineWidth=2.4;x.beginPath();x.moveTo(R-14,b);x.quadraticCurveTo(R-8,b-12,R-16,b-22);x.stroke()}
 if(t==="ember"){x.strokeStyle="#ff7a2a";x.lineWidth=2;x.beginPath();x.moveTo(L+14,b-6);x.lineTo(L+22,b-16);x.lineTo(L+20,b-26);x.moveTo(R-24,b-4);x.lineTo(R-30,b-18);x.stroke();x.strokeStyle="#ffe08a";x.lineWidth=.8;x.stroke()}
 // Metallbänder mit Nieten
 for(const bx of[L+16,R-16]){const bg=x.createLinearGradient(bx-6,0,bx+6,0);bg.addColorStop(0,P.band);bg.addColorStop(1,P.band2);x.fillStyle=bg;x.strokeStyle=INK;x.lineWidth=2.4;x.fillRect(bx-6,b-CBH,12,CBH);x.strokeRect(bx-6,b-CBH,12,CBH);x.fillStyle="rgba(255,255,255,.35)";x.fillRect(bx-4,b-CBH+2,2.5,CBH-4);
  x.fillStyle=P.band2;for(const yy of[b-CBH+7,b-7]){x.beginPath();x.arc(bx,yy,2.2,0,TAU);x.fill();x.lineWidth=1.2;x.stroke()}}
 x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.moveTo(L,b-CBH);x.lineTo(R,b-CBH);x.lineTo(R-2,b);x.lineTo(L+2,b);x.closePath();x.stroke();
 // Fußleiste
 x.fillStyle=P.w2;x.fillRect(L+2,b-5,CW-4,5);x.strokeRect(L+2,b-5,CW-4,5)})}
function chLid(t,inner){return spr("chl_"+t+(inner?"i":""),CW+16,CLH+16,(x,w,h)=>{const P=CHP[t],b=h-4,L=8,R=w-8;x.lineJoin="round";x.strokeStyle=INK;x.lineWidth=3;
 if(inner){// Innenseite des offenen Deckels
  const ig=x.createLinearGradient(0,b-CLH-8,0,b);ig.addColorStop(0,mixHex(P.w2,"#000000",.25));ig.addColorStop(1,mixHex(P.w1,P.in,.45));x.fillStyle=ig;x.beginPath();x.moveTo(L+4,b);x.lineTo(L,b-CLH+4);x.quadraticCurveTo(w/2,b-CLH-8,R,b-CLH+4);x.lineTo(R-4,b);x.closePath();x.fill();
  x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=1.6;for(let k=1;k<5;k++){x.beginPath();x.moveTo(L+2+k*CW/5,b-2);x.lineTo(L+k*CW/5,b-CLH+1);x.stroke()}
  for(const bx of[L+16,R-16]){x.fillStyle=P.band2;x.fillRect(bx-5,b-CLH+2,10,CLH-3);x.fillStyle="rgba(255,255,255,.25)";x.fillRect(bx-3,b-CLH+3,2,CLH-6)}
  x.strokeStyle=P.w0;x.lineWidth=4;x.beginPath();x.moveTo(L+1,b-CLH+5);x.quadraticCurveTo(w/2,b-CLH-6,R-1,b-CLH+5);x.stroke();
  x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.moveTo(L+4,b);x.lineTo(L,b-CLH+4);x.quadraticCurveTo(w/2,b-CLH-8,R,b-CLH+4);x.lineTo(R-4,b);x.closePath();x.stroke();return}
 const g=x.createLinearGradient(0,b-CLH-6,0,b);g.addColorStop(0,P.w0);g.addColorStop(.6,P.w1);g.addColorStop(1,P.w2);x.fillStyle=g;x.beginPath();x.moveTo(L,b);x.lineTo(L,b-CLH*.55);x.bezierCurveTo(L+4,b-CLH-6,R-4,b-CLH-6,R,b-CLH*.55);x.lineTo(R,b);x.closePath();x.fill();x.stroke();
 x.strokeStyle="rgba(255,255,255,.3)";x.lineWidth=3;x.beginPath();x.moveTo(L+10,b-CLH*.62);x.bezierCurveTo(L+16,b-CLH-1,w/2-6,b-CLH-2,w/2+6,b-CLH-2);x.stroke();
 for(const bx of[L+16,R-16]){x.fillStyle=P.band;x.strokeStyle=INK;x.lineWidth=2.4;x.beginPath();x.moveTo(bx-6,b);x.lineTo(bx-6,b-CLH*.8);x.quadraticCurveTo(bx,b-CLH-2,bx+6,b-CLH*.8);x.lineTo(bx+6,b);x.closePath();x.fill();x.stroke()}
 x.fillStyle=P.band2;x.fillRect(L,b-5,CW,5);x.strokeRect(L,b-5,CW,5);
 if(P.gem){for(const[dx,r]of[[0,6],[-26,3.5],[26,3.5]]){x.fillStyle=P.gem;x.beginPath();x.moveTo(w/2+dx,b-CLH*.62-r);x.lineTo(w/2+dx+r,b-CLH*.62);x.lineTo(w/2+dx,b-CLH*.62+r);x.lineTo(w/2+dx-r,b-CLH*.62);x.closePath();x.fill();x.lineWidth=1.6;x.stroke();x.fillStyle="#fff";x.fillRect(w/2+dx-r*.4,b-CLH*.62-r*.4,r*.4,r*.4)}}
 if(t==="crystal"){for(const[dx,hh]of[[-8,16],[2,22],[10,13]]){x.fillStyle=dx===2?"#e8d8ff":"#b48cff";x.beginPath();x.moveTo(w/2+dx-4,b-CLH+2);x.lineTo(w/2+dx,b-CLH-hh+8);x.lineTo(w/2+dx+4,b-CLH+2);x.closePath();x.fill();x.lineWidth=1.6;x.stroke()}}})}
function chLock(t){return spr("chk_"+t,26,30,(x,w,h)=>{const P=CHP[t];x.fillStyle=P.lock;x.strokeStyle=INK;x.lineWidth=2.2;x.beginPath();x.moveTo(4,4);x.lineTo(22,4);x.lineTo(22,18);x.quadraticCurveTo(13,28,4,18);x.closePath();x.fill();x.stroke();x.fillStyle=INK;x.beginPath();x.arc(13,12,2.8,0,TAU);x.fill();x.fillRect(12,13,2,6);x.fillStyle="rgba(255,255,255,.6)";x.fillRect(6,6,3,8)})}
// Schatzhaufen, der aus der offenen Truhe quillt
function chTreasure(t){return spr("cht_"+t,CW,46,(x,w,h)=>{const P=CHP[t],b=h-4,gem=P.gem||P.glow;x.lineJoin="round";
 x.fillStyle="#e8a82a";x.strokeStyle=INK;x.lineWidth=2.4;x.beginPath();x.moveTo(6,b);x.quadraticCurveTo(14,b-22,w/2,b-28);x.quadraticCurveTo(w-14,b-22,w-6,b);x.closePath();x.fill();x.stroke();
 const cs=[];for(let i=0;i<26;i++){const u=hash(i*3.7+1),v=hash(i*5.3+2),cx=10+u*(w-20),top=b-26*Math.sin(Math.PI*u)+2;cs.push([cx,top+v*(b-top-4)])}cs.sort((a,c)=>a[1]-c[1]);
 for(const[cx,cy]of cs){x.fillStyle=hash(cx)>.5?"#ffd75a":"#ffc93c";x.beginPath();x.ellipse(cx,cy,6,3,0,0,TAU);x.fill();x.lineWidth=1.3;x.stroke();x.fillStyle="rgba(255,255,255,.65)";x.fillRect(cx-3,cy-1.5,2.5,1.2)}
 if(t==="royal"){x.fillStyle="#ffcf4a";x.lineWidth=2;x.beginPath();x.moveTo(w/2-14,b-22);x.lineTo(w/2-14,b-34);x.lineTo(w/2-7,b-27);x.lineTo(w/2,b-38);x.lineTo(w/2+7,b-27);x.lineTo(w/2+14,b-34);x.lineTo(w/2+14,b-22);x.closePath();x.fill();x.stroke();x.fillStyle="#5ad0ff";x.beginPath();x.arc(w/2,b-27,2.5,0,TAU);x.fill()}
 for(const[dx,dy,r]of[[-22,-16,5.5],[18,-18,6.5],[2,-24,4.5]]){const cx=w/2+dx,cy=b+dy;x.fillStyle=gem;x.beginPath();x.moveTo(cx,cy-r);x.lineTo(cx+r,cy);x.lineTo(cx,cy+r);x.lineTo(cx-r,cy);x.closePath();x.fill();x.lineWidth=1.6;x.stroke();x.fillStyle="#fff";x.fillRect(cx-r*.4,cy-r*.45,r*.4,r*.35)}
 x.strokeStyle="#fff2c8";x.lineWidth=2;x.beginPath();x.moveTo(w/2-30,b-10);x.quadraticCurveTo(w/2-10,b-2,w/2+12,b-12);x.stroke()})}
// Zeichnen: p = Öffnungsfortschritt 0..1
function drawChest(c,x,y,p){const t=chTier(c),P=CHP[t],open=S.chest[c.id];if(p==null)p=open?1:0;const bd=chBody(t),sx=x-bd.w/2,base=y+6;
 // pulsierender Glanzring unter geschlossenen Truhen
 if(p<1){const k=.5+.5*Math.sin(T*2.6+x);X.save();X.globalCompositeOperation="lighter";X.globalAlpha=(.35+.25*k)*(1-p);const r=70+k*8;X.drawImage(glowSpr(P.glow),x-r,base-8-r*.45,r*2,r*.9);X.restore()}
 const hy=base-8-CBH;// Scharnier-Linie
 // Deckel-Innenseite (offen, hinter dem Körper)
 if(p>.5){const li=chLid(t,true),k=(p-.5)*2;X.save();X.translate(x,hy);X.scale(1,k*1.15);X.drawImage(li.c,-li.w/2,-li.h+4,li.w,li.h);X.restore()}
 X.drawImage(bd.c,sx,base-bd.h,bd.w,bd.h);
 if(p>.3){// Öffnung mit Leuchten
  const k=Math.min(1,(p-.3)/.4);X.fillStyle=P.in;X.beginPath();X.ellipse(x,hy+3,CW/2-6,6*k+1,0,0,TAU);X.fill();X.save();X.globalCompositeOperation="lighter";X.globalAlpha=k*(open&&!CHA.find(a=>a.c===c)?.35:.9);X.drawImage(glowSpr("#ffe8a0"),x-60,hy-40,120,70);X.restore();
  const tr=chTreasure(t),rise=Math.min(1,(p-.3)/.5),sc=.55+.45*rise;X.drawImage(tr.c,x-tr.w*sc/2,hy+6-tr.h*sc,tr.w*sc,tr.h*sc);
  X.fillStyle=P.w2;X.strokeStyle=INK;X.lineWidth=2;X.beginPath();X.ellipse(x,hy+5,CW/2-4,3,0,0,Math.PI);X.fill();X.stroke();
  if(Math.random()<.05)pk({x:x+(Math.random()-.5)*60,y:y+6,z:CBH+10+Math.random()*16,vx:0,vy:0,vz:30,t:.5,c:"#ffffff",r:2,fl:1})}
 if(p<.5){// Deckel klappt hoch (flach werdend)
  const ld=chLid(t),k=1-p*2;X.save();X.translate(x,hy+4);X.scale(1,k);X.drawImage(ld.c,-ld.w/2,-ld.h+4,ld.w,ld.h);X.restore();
  if(p<.15){const lk=chLock(t);X.drawImage(lk.c,x-lk.w/2,hy-8,lk.w,lk.h)}}
 if(p===0&&Math.random()<.035)pk({x:x+(Math.random()-.5)*CW*.9,y:y+4,z:6+Math.random()*30,vx:0,vy:0,vz:24+Math.random()*30,t:1.1,c:Math.random()<.4?"#ffffff":P.glow,r:1.6+Math.random()*1.8,fl:1});
 // Glanzlicht wandert über geschlossene Truhen
 if(p===0){const s=((T*.45+hash(x))%3)/3;if(s<.35){const gx=sx+10+s/.35*(bd.w-20);X.save();X.globalCompositeOperation="lighter";X.globalAlpha=.55*Math.sin(s/.35*Math.PI);X.fillStyle="#fff";X.beginPath();X.moveTo(gx-4,hy-CLH+4);X.lineTo(gx+4,hy-CLH+4);X.lineTo(gx-4,base-10);X.lineTo(gx-12,base-10);X.closePath();X.fill();X.restore()}}}
// Öffnungs-Animation: Rütteln, Deckel, Lichtstrahlen, Münzregen
const CHA=[],CHC=[];
function chestAnim(c){const x=c.x||F.x,y=c.y||F.y;CHA.push({c,x,y,t:0});}
function chestFxStep(dt){for(let i=CHA.length-1;i>=0;i--){const a=CHA[i];const t0=a.t;a.t+=dt;
  if(t0<.55&&a.t>=.55){const hy=a.y-2-CBH,G=CHP[chTier(a.c)].glow;for(let k=0;k<34;k++){const an=Math.random()*TAU,sp=80+Math.random()*260;pk({x:a.x,y:a.y,z:CBH+6,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp*.5,vz:180+Math.random()*320,t:.9+Math.random()*.7,c:k%3?G:"#ffffff",r:2+Math.random()*2.5,fl:1})}for(let k=0;k<26;k++){const an=-Math.PI/2+(Math.random()-.5)*1.6;const sp=160+Math.random()*200;CHC.push({x:a.x+(Math.random()-.5)*40,y:a.y,z:CBH+4,vx:Math.cos(an)*sp*.6,vy:(Math.random()-.3)*60,vz:300+Math.random()*260,r:Math.random()*6,t:0})}}
  if(a.t>2.4)CHA.splice(i,1)}
 for(let i=CHC.length-1;i>=0;i--){const q=CHC[i];q.t+=dt;q.vz-=900*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.r+=dt*12;if(q.z<0){q.z=0;q.vz*=-.42;q.vx*=.6;q.vy*=.6;if(Math.abs(q.vz)<40)q.vz=0}
  if(q.t>1.1){const dx=F.x-q.x,dy=F.y-q.y,d=Math.hypot(dx,dy)||1;q.x+=dx/d*Math.min(d,520*dt*(q.t-1));q.y+=dy/d*Math.min(d,520*dt*(q.t-1));if(d<20||q.t>3){CHC.splice(i,1);if(Math.random()<.4)sfx("coin")}}}}
const chP=a=>{const t=a.t;return t<.5?0:Math.min(1,(t-.5)/.25)};
function chestShake(a){return a.t<.5?Math.sin(a.t*60)*3*(1-a.t*1.6):0}
function drawChestRays(a){if(a.t<.5||!inView(a.x,a.y,200))return;const k=Math.min(1,(a.t-.5)/.3)*Math.max(0,Math.min(1,(2.4-a.t)/.8)),hy=a.y-2-CBH,P=CHP[chTier(a.c)];
 X.save();X.translate(a.x,hy);const RC=hexRGB(P.glow);for(let i=0;i<11;i++){const an=-Math.PI/2+(i-5)*.22+Math.sin(T*1.5+i)*.05,L=(150+70*Math.sin(T*3+i*1.7))*k,w=i%2?.05:.08;X.globalAlpha=.55*k;const g=X.createLinearGradient(0,0,Math.cos(an)*L,Math.sin(an)*L);g.addColorStop(0,"rgba(255,255,240,.9)");g.addColorStop(.35,`rgba(${RC[0]},${RC[1]},${RC[2]},.45)`);g.addColorStop(1,`rgba(${RC[0]},${RC[1]},${RC[2]},0)`);X.fillStyle=g;X.beginPath();X.moveTo(0,0);X.lineTo(Math.cos(an-w)*L,Math.sin(an-w)*L);X.lineTo(Math.cos(an+w)*L,Math.sin(an+w)*L);X.closePath();X.fill()}
 X.globalCompositeOperation="lighter";X.globalAlpha=.6*k;X.drawImage(glowSpr(P.glow),-90,-90,180,180);X.restore();
 // Druckwelle beim Aufspringen
 if(a.t>.5&&a.t<1.3){const q=(a.t-.5)/.8;X.save();X.globalAlpha=(1-q)*.85;X.strokeStyle=P.glow;X.lineWidth=7*(1-q)+1;X.beginPath();X.ellipse(a.x,a.y+4,30+q*170,(30+q*170)*.42,0,0,TAU);X.stroke();X.strokeStyle="#ffffff";X.lineWidth=2.5*(1-q);X.beginPath();X.ellipse(a.x,a.y+4,24+q*150,(24+q*150)*.42,0,0,TAU);X.stroke();X.restore()}
 if(a.t>.5&&a.t<.62){X.save();X.globalCompositeOperation="lighter";X.globalAlpha=1-(a.t-.5)/.12;X.drawImage(glowSpr("#ffffff"),a.x-120,hy-90,240,180);X.restore()}}
function drawChestCoins(){for(const q of CHC){if(!inView(q.x,q.y,60))continue;const sx=Math.abs(Math.cos(q.r));X.save();X.translate(q.x,q.y-q.z);X.scale(.35+sx*.65,1);X.fillStyle=sx>.6?"#ffd75a":"#e8a82a";X.strokeStyle=INK;X.lineWidth=1.4;X.beginPath();X.arc(0,0,5.5,0,TAU);X.fill();X.stroke();X.fillStyle="rgba(255,255,255,.7)";X.fillRect(-2.5,-3,1.6,4);X.restore();if(q.z>0){X.fillStyle="rgba(0,0,0,.18)";X.beginPath();X.ellipse(q.x,q.y+2,4,1.6,0,0,TAU);X.fill()}}}
function drawChestAt(c,x,y){const a=CHA.find(a=>a.c===c);if(a){drawChest(c,x+chestShake(a),y,chP(a));drawChestRays(a)}else drawChest(c,x,y)}
window.QCH={CHESTS,CHA,snap(id,t,sz){const c=CHESTS.find(o=>o.id===id),cv=document.createElement("canvas");cv.width=cv.height=sz||260;const x=cv.getContext("2d"),k=X,wx=camX+VW/2,wy=camY+VH/2;X=x;x.fillStyle="#7cbc4c";x.fillRect(0,0,cv.width,cv.height);x.translate(cv.width/2-wx,cv.height*.72-wy);let a=null;if(t!=null){a={c,x:wx,y:wy,t};CHA.push(a)}try{drawChestAt(c,wx,wy)}finally{if(a)CHA.splice(CHA.indexOf(a),1);X=k}return cv.toDataURL()}};

// ---------- VFX: Fang, Combo, Level, Treffer, Wasser, Portale ----------
const VFX=[];let hurtFl=0,lvlFl=0,comboPopT=-9,comboLast=0;
function vfx(k,x,y,o){if(VFX.length>48)VFX.shift();VFX.push(Object.assign({k,x,y,t0:T,d:.6,c:"#ffffff"},o||{}))}
function pk(p){if(PT.length<420)PT.push(p)}
function sparks(x,y,cols,n,sp,o){o=o||{};for(let i=0;i<n;i++){const a=Math.random()*TAU,s=sp*(.45+Math.random()*.75);pk({x,y,z:o.z||0,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.62,vz:(o.vz||140)+Math.random()*120,t:(o.life||.55)+Math.random()*.35,c:cols[i%cols.length],r:o.r||2.2,k:o.k||"sp",fl:o.fl})}}
function twinkles(x,y,cols,n,R,o){o=o||{};for(let i=0;i<n;i++){const a=Math.random()*TAU,d=Math.random()*R;pk({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d*.6,z:o.z||0,vx:(Math.random()-.5)*30,vy:(Math.random()-.5)*20,vz:(o.vz||60)+Math.random()*60,t:(o.life||.9)+Math.random()*.5,c:cols[i%cols.length],r:o.r||4,k:"st",fl:1})}}
// Fliege gefangen
function fxCatch(f,combo){const m=mouth(),ft=FT[f.t]||{},c=ft.c||"#ffd75a",big=ft.rare||ft.v>3;
 vfx("flash",m.x,m.y,{d:.28,r:big?70:38,c});vfx("ring",m.x,m.y,{d:.35,r0:6,r1:big?60:32,c:"#ffffff",w:3});vfx("pop",m.x,m.y-6,{d:.32,r:big?22:13,c});
 sparks(m.x,m.y+F.z,[c,"#ffffff","#fff2b0"],big?16:8,big?260:170,{z:F.z+4,r:2});
 if(big){vfx("rays",m.x,m.y,{d:.9,r:90,c});twinkles(m.x,m.y+F.z,[c,"#ffffff"],10,40,{z:F.z+10})}
 if(combo>=5&&combo%5===0){const t=combo>=20?"#c58cff":combo>=10?"#ff86a8":"#ff9a3c";vfx("ring",F.x,F.y,{d:.6,r0:20,r1:150,c:t,w:6,ground:1});vfx("rays",F.x,F.y-F.z-40,{d:1,r:130,c:t});sparks(F.x,F.y,[t,"#ffffff","#ffe14a"],22,330,{z:20,r:2.6})}}
// Treffer
function fxHurt(){hurtFl=T;vfx("flash",F.x,F.y-F.z-30,{d:.3,r:80,c:"#ff4a3a"});vfx("ring",F.x,F.y,{d:.45,r0:10,r1:70,c:"#ff6a5a",w:5,ground:1});vfx("impact",F.x,F.y-F.z-34,{d:.3,r:64});vfx("ring",F.x,F.y-F.z-34,{d:.35,r0:14,r1:90,c:"#ffffff",w:4});
 sparks(F.x,F.y,["#ffffff","#ffb0a0","#ff6a5a"],20,300,{z:F.z+30,r:2.4});for(let i=0;i<8;i++){const a=Math.random()*TAU;pk({x:F.x,y:F.y,z:2,vx:Math.cos(a)*90,vy:Math.sin(a)*45,vz:40+Math.random()*50,t:.6,c:"rgba(200,180,150,.7)",r:4+Math.random()*4})}}
// Level-Aufstieg
function fxLevel(){lvlFl=T;vfx("pillar",F.x,F.y,{d:1.8,r:70,h:560,c:"#ffe14a"});vfx("beam",F.x,F.y,{d:2.2});vfx("rays",F.x,F.y-F.z-40,{d:2,r:200,c:"#ffe14a"});vfx("ring",F.x,F.y,{d:.9,r0:20,r1:260,c:"#fff2b0",w:8,ground:1});setTimeout(()=>vfx("ring",F.x,F.y,{d:.8,r0:10,r1:180,c:"#8cf0a0",w:5,ground:1}),180);
 for(let i=0;i<36;i++){const a=i/36*TAU;pk({x:F.x+Math.cos(a)*30,y:F.y+Math.sin(a)*14,z:4,vx:Math.cos(a+1.4)*90,vy:Math.sin(a+1.4)*45,vz:150+Math.random()*190,t:1.3+Math.random()*.7,c:i%3?"#ffe14a":i%2?"#ffffff":"#8cf0a0",r:4+Math.random()*2,k:"st",fl:1})}
 sparks(F.x,F.y,["#ffe14a","#ffffff","#8cf0a0"],30,380,{z:10,r:2.6,life:.8})}
// Portal-Reise
function fxPortal(x,y){vfx("pillar",x,y,{d:1.2,r:60,h:420,c:"#8cdcff"});vfx("swirl",x,y-40,{d:1.3,r:120,c:"#c9a8ff",dl:.1});vfx("swirl",x,y-40,{d:1.1,r:90,c:"#8cdcff"});vfx("flash",x,y-40,{d:.5,r:140,c:"#8cdcff"});vfx("ring",x,y,{d:.8,r0:10,r1:170,c:"#bff0ff",w:5,ground:1});twinkles(x,y,["#bff0ff","#ffffff","#c9a8ff"],22,60,{z:30,vz:90})}
// Platschen
function fxSplash(x,y,big){vfx("crown",x,y,{d:.6,r:big?34:22,h:big?34:22});vfx("ring",x,y,{d:.7,r0:4,r1:big?60:38,c:"#ffffff",w:3,ground:1});vfx("ring",x,y,{d:1,r0:2,r1:big?90:56,c:"#d8f2ff",w:2,ground:1,dl:.12});
 for(let i=0;i<(big?20:13);i++){const a=Math.random()*TAU,s=60+Math.random()*90;pk({x,y,z:0,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.5,vz:180+Math.random()*230,t:.75,c:i%3?"#e6f7ff":"#9fd4f0",r:2+Math.random()*2.2,k:"dr"})}}
function drawPk(p){const y=p.y-(p.z||0);
 if(p.k==="sp"){const vx=p.vx*.045,vy=(p.vy-(p.vz||0))*.045;X.strokeStyle=p.c;X.lineWidth=p.r*1.6;X.lineCap="round";X.beginPath();X.moveTo(p.x,y);X.lineTo(p.x-vx,y-vy);X.stroke();X.strokeStyle="#ffffff";X.lineWidth=p.r*.6;X.stroke()}
 else if(p.k==="st"){const s=p.r*(.6+.4*Math.sin(T*18+p.x));X.fillStyle=p.c;X.beginPath();X.moveTo(p.x,y-s*2);X.quadraticCurveTo(p.x,y,p.x+s*2,y);X.quadraticCurveTo(p.x,y,p.x,y+s*2);X.quadraticCurveTo(p.x,y,p.x-s*2,y);X.quadraticCurveTo(p.x,y,p.x,y-s*2);X.fill();X.fillStyle="#fff";X.fillRect(p.x-s*.35,y-s*.35,s*.7,s*.7)}
 else if(p.k==="dr"){const a=Math.atan2(-(p.vz||0)*.6+p.vy*.4,p.vx);X.fillStyle=p.c;X.beginPath();X.ellipse(p.x,y,p.r*1.8,p.r*.9,a,0,TAU);X.fill();X.fillStyle="rgba(255,255,255,.8)";X.beginPath();X.arc(p.x-p.r*.3,y-p.r*.3,p.r*.4,0,TAU);X.fill()}
 else{X.fillStyle=p.c;X.beginPath();X.arc(p.x,y,p.r,0,TAU);X.fill()}}
const easeO=k=>1-(1-k)*(1-k)*(1-k);
const VUNDER={rays:1,beam:1,pillar:1};function drawVFX(under){for(let i=VFX.length-1;i>=0;i--){const v=VFX[i],k0=(T-v.t0-(v.dl||0))/v.d;if(k0>=1){if(!under)VFX.splice(i,1);continue}if(k0<0||!inView(v.x,v.y,300))continue;if(!!under!==!!(VUNDER[v.k]||(v.k==="ring"&&v.ground)))continue;const k=easeO(k0),a=1-k0;
 switch(v.k){
  case"ring":{X.globalAlpha=a;X.strokeStyle=v.c;X.lineWidth=v.w*(1-k0*.7);const r=v.r0+(v.r1-v.r0)*k;X.beginPath();if(v.ground)X.ellipse(v.x,v.y,r,r*.45,0,0,TAU);else X.arc(v.x,v.y,r,0,TAU);X.stroke();X.globalAlpha=a*.85;X.strokeStyle="rgba(255,255,255,.9)";X.lineWidth=Math.max(1,v.w*(1-k0*.7)*.35);X.stroke();break}
  case"flash":{X.globalCompositeOperation="lighter";X.globalAlpha=a*.9;const r=v.r*(.5+k*.7);X.drawImage(glowSpr(v.c),v.x-r,v.y-r,r*2,r*2);X.globalCompositeOperation="source-over";break}
  case"rays":{const fa=Math.sin(k0*Math.PI),r=v.r*(.6+.4*k),rot=(T-v.t0)*1.1;const g=X.createRadialGradient(v.x,v.y,0,v.x,v.y,r);g.addColorStop(0,"rgba(255,255,240,.95)");g.addColorStop(.35,hexA(v.c,.6));g.addColorStop(1,hexA(v.c,0));X.globalAlpha=fa*.55;X.fillStyle=g;X.beginPath();for(let j=0;j<14;j++){const b=rot+j/14*TAU,wd=j%2?.05:.09,rr=j%2?r*.7:r;X.moveTo(v.x,v.y);X.lineTo(v.x+Math.cos(b-wd)*rr,v.y+Math.sin(b-wd)*rr*.72);X.lineTo(v.x+Math.cos(b+wd)*rr,v.y+Math.sin(b+wd)*rr*.72)}X.fill();X.globalAlpha=fa*.7;X.drawImage(glowSpr(v.c),v.x-r*.35,v.y-r*.35,r*.7,r*.7);break}
  case"impact":{X.globalAlpha=a;X.fillStyle="#ffffff";const r=v.r*(.4+k*.8);X.beginPath();for(let j=0;j<16;j++){const b=j/16*TAU+.2,rr=j%2?r*.38:r;X.lineTo(v.x+Math.cos(b)*rr,v.y+Math.sin(b)*rr)}X.closePath();X.fill();X.strokeStyle="#ff6a5a";X.lineWidth=3;X.stroke();break}
  case"beam":{const fa=Math.sin(Math.min(1,k0*1.3)*Math.PI)*.85,w=34+Math.sin(T*9)*5;X.globalCompositeOperation="lighter";X.globalAlpha=fa;const g=X.createLinearGradient(0,v.y-520,0,v.y);g.addColorStop(0,"rgba(255,240,150,0)");g.addColorStop(.6,"rgba(255,235,140,.45)");g.addColorStop(1,"rgba(255,255,220,.9)");X.fillStyle=g;X.fillRect(v.x-w,v.y-520,w*2,520);X.fillStyle="rgba(255,255,255,.6)";X.fillRect(v.x-w*.3,v.y-520,w*.6,520);X.drawImage(glowSpr("#ffe14a"),v.x-110,v.y-50,220,100);X.globalCompositeOperation="source-over";break}
  case"pop":{const s=v.r*(k0<.3?easeO(k0/.3)*1.25:1.25-(k0-.3)*.4),rot=k0*2;X.globalAlpha=a;X.save();X.translate(v.x,v.y);X.rotate(rot);X.fillStyle=v.c;X.beginPath();for(let j=0;j<10;j++){const b=j/10*TAU,rr=j%2?s*.42:s;X.lineTo(Math.cos(b)*rr,Math.sin(b)*rr)}X.closePath();X.fill();X.strokeStyle="rgba(60,30,10,.55)";X.lineWidth=2;X.stroke();X.fillStyle="#fff";X.beginPath();X.arc(0,0,s*.28,0,TAU);X.fill();X.restore();break}
  case"pillar":{const fa=Math.sin(Math.min(1,k0*1.4)*Math.PI),w=v.r*(1-k0*.5),H=v.h||360;const g=X.createLinearGradient(0,v.y-H,0,v.y);g.addColorStop(0,hexA(v.c,0));g.addColorStop(.7,hexA(v.c,.45));g.addColorStop(1,"rgba(255,255,255,.85)");X.globalAlpha=fa;X.fillStyle=g;X.beginPath();X.ellipse(v.x,v.y,w,w*.4,0,0,Math.PI);X.lineTo(v.x-w*.6,v.y-H);X.lineTo(v.x+w*.6,v.y-H);X.closePath();X.fill();X.fillStyle="rgba(255,255,255,.5)";X.fillRect(v.x-w*.15,v.y-H,w*.3,H);break}
  case"crown":{const n=12,r=v.r*(.5+k*.6),hh=v.h*Math.sin(Math.min(1,k0*1.6)*Math.PI);X.globalAlpha=a;X.fillStyle="rgba(230,247,255,.85)";X.strokeStyle="rgba(90,160,210,.8)";X.lineWidth=1.5;for(let j=0;j<n;j++){const b=j/n*TAU,cx=v.x+Math.cos(b)*r,cy=v.y+Math.sin(b)*r*.42,hj=hh*(.7+.3*Math.sin(j*2.3));X.beginPath();X.moveTo(cx-5,cy);X.quadraticCurveTo(cx-2,cy-hj*.6,cx,cy-hj);X.quadraticCurveTo(cx+2,cy-hj*.6,cx+5,cy);X.closePath();X.fill();X.stroke();X.beginPath();X.arc(cx,cy-hj-3,2.6,0,TAU);X.fill()}break}
  case"swirl":{X.globalCompositeOperation="lighter";X.globalAlpha=a;X.strokeStyle=v.c;X.lineWidth=3;const rot=(T-v.t0)*8;for(let j=0;j<4;j++){X.beginPath();for(let s=0;s<=20;s++){const q=s/20,rr=v.r*(1-k*.6)*q,b=rot+j*TAU/4+q*4;X.lineTo(v.x+Math.cos(b)*rr,v.y+Math.sin(b)*rr*.9)}X.stroke()}X.globalCompositeOperation="source-over";break}
 }}X.globalAlpha=1}
// Combo-Abzeichen
function drawCombo(){if(!(combo>=2&&comboT>0))return;if(combo!==comboLast){comboLast=combo;comboPopT=T}const x=F.x,y=F.y-F.z-(S.hat?108:88),pt=T-comboPopT,s=1+Math.max(0,.45*(1-pt/.18));
 const col=combo>=20?hsl2hex((T*160)%360):combo>=10?"#ff86a8":combo>=5?"#ff9a3c":"#ffe9b8";X.save();X.translate(x,y);X.scale(s,s);
 const t=combo+"",w=46+t.length*9;X.fillStyle="rgba(42,26,14,.82)";X.beginPath();X.roundRect?X.roundRect(-w/2,-14,w,26,13):X.rect(-w/2,-14,w,26);X.fill();X.strokeStyle=col;X.lineWidth=2.5;X.stroke();
 if(combo>=5){const fl=Math.sin(T*20)*1.5;X.fillStyle="#ff6a3a";X.beginPath();X.moveTo(-w/2+10,7);X.quadraticCurveTo(-w/2+2,-2,-w/2+9,-12-fl);X.quadraticCurveTo(-w/2+12,-4,-w/2+15,-8+fl);X.quadraticCurveTo(-w/2+20,0,-w/2+10,7);X.fill();X.fillStyle="#ffe14a";X.beginPath();X.ellipse(-w/2+11,2,3,5,0,0,TAU);X.fill()}
 X.font="700 15px Fredoka, sans-serif";X.textAlign="center";X.textBaseline="middle";X.fillStyle=col;X.fillText("×"+t,combo>=5?6:0,0);X.textBaseline="alphabetic";
 X.fillStyle="rgba(255,255,255,.18)";X.fillRect(-w/2+8,15,w-16,4);X.fillStyle=col;X.fillRect(-w/2+8,15,(w-16)*Math.min(1,comboT/(2.8+TL("combo")*.6)),4);X.restore()}
// Bildschirm-Effekte (Treffer rot, Level gold)
let HVG=null;function vfxScreen(){const hA=hurtFl?Math.max(0,1-(T-hurtFl)/.45):0,lA=lvlFl?Math.max(0,1-(T-lvlFl)/1.2):0;if(hA<=0&&lA<=0)return;
 const W=cvs.width,H=cvs.height;X.setTransform(1,0,0,1,0,0);if(!HVG||HVG.w!==W||HVG.h!==H){const c=document.createElement("canvas");c.width=256;c.height=256;const x=c.getContext("2d"),g=x.createRadialGradient(128,128,60,128,128,182);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(1,"rgba(255,255,255,1)");x.fillStyle=g;x.fillRect(0,0,256,256);HVG={c,w:W,h:H}}
 X.save();if(hA>0){X.globalAlpha=hA*.75;X.drawImage(tint(HVG.c,"#ff2a1a"),0,0,W,H)}
 if(lA>0){X.globalCompositeOperation="lighter";X.globalAlpha=lA*.5;X.drawImage(tint(HVG.c,"#ffd84a"),0,0,W,H)}X.restore()}
const TNT={};function tint(c,col){if(TNT[col])return TNT[col];const t=document.createElement("canvas");t.width=c.width;t.height=c.height;const x=t.getContext("2d");x.drawImage(c,0,0);x.globalCompositeOperation="source-in";x.fillStyle=col;x.fillRect(0,0,t.width,t.height);return TNT[col]=t}

// ================= Ton =================
function sfx(k,a){if(!S.snd||!window.QXA||!QXA.ready)return;const f=QXA.FX;try{switch(k){case"jump":f.tone(340+Math.random()*30,.09,"sine",.07);break;case"dbl":f.dbl?f.dbl():f.tone(520,.1,"triangle",.08);break;case"tongue":f.slurp();break;case"eat":f.chomp();f.gulp(a||0);break;case"coin":f.coins(3);break;case"level":f.level();break;case"treasure":f.treasure();break;
 case"hurt":f.hurt?f.hurt():f.tone(160,.2,"sawtooth",.1);break;case"splash":f.splash?f.splash():f.whoosh();break;case"croak":f.croak();break;case"land":f.land&&f.land(a||1);break;case"step":f.step&&f.step(a);break;case"swimst":f.tone(180+Math.random()*40,.06,"sine",.025);break;case"combo":f.combo&&f.combo(a);break;case"clack":f.clack&&f.clack();break;
 case"bossHit":f.bossHit?f.bossHit():f.thud();break;case"fanfare":f.fanfare?f.fanfare():f.level();break;case"beep":f.beep?f.beep(a):f.tone(a?990:660,.15,"triangle",.08);break;case"thud":f.thud&&f.thud();break;case"whoosh":f.whoosh&&f.whoosh();break;case"swing":f.swing&&f.swing();break}}catch(e){}}
// ================= Eingabe =================
const RELS=[];function bindBtn(id,k){const b=$(id);let pid=null;const on=e=>{e.preventDefault();e.stopPropagation();ac();if(pid!==null)return;pid=e.pointerId;try{b.setPointerCapture(pid)}catch(_){}if(k==="j")IN.jp=1;if(k==="t")tongueAuto();IN[k]=1;b.classList.add("on");try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}};
 const off=e=>{if(e.pointerId!==pid)return;pid=null;IN[k]=0;b.classList.remove("on")};RELS.push(()=>{if(pid===null)return;pid=null;IN[k]=0;b.classList.remove("on")});b.addEventListener("pointerdown",on);b.addEventListener("pointerup",off);b.addEventListener("pointercancel",off);b.addEventListener("lostpointercapture",off)}
bindBtn("bJ","j");bindBtn("bT","t");
// Schwebender Joystick: erscheint unter dem Daumen, alle Richtungen, sanfter Totbereich
let mvP=null;const touchDev=matchMedia("(pointer:coarse)").matches||("ontouchstart" in window);const JR=46;
function joyIdle(){const j=$("joy");j.classList.remove("act");j.style.left=j.style.top="";$("jk").style.transform="";j.dataset.d=""}
function joyPos(){const j=$("joy");j.style.left=mvP.x0+"px";j.style.top=mvP.y0+"px"}
function mvMove(e){if(!mvP||e.pointerId!==mvP.id)return;if(e.pointerType!=="mouse"&&e.buttons===0){mvUp(e);return}mvP.t=performance.now();let dx=e.clientX-mvP.x0,dy=e.clientY-mvP.y0;const L=Math.hypot(dx,dy);if(L>JR){const k=(L-JR)/L;mvP.x0+=dx*k;mvP.y0+=dy*k;dx-=dx*k;dy-=dy*k;joyPos()}
 $("jk").style.transform=`translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;const l=Math.hypot(dx,dy)/JR;const m=l<.16?0:Math.min(1,(l-.16)/.6);IN.ax=l?dx/(l*JR)*m:0;IN.ay=l?dy/(l*JR)*m:0;
 $("joy").dataset.d=m?(Math.abs(dx)>Math.abs(dy)?(dx<0?"l":"r"):(dy<0?"u":"d")):""}
function mvDown(e,el){e.preventDefault();e.stopPropagation();ac();if(mvP&&mvP.id===e.pointerId)return;if(mvP){IN.ax=IN.ay=0}mvP={id:e.pointerId,x0:e.clientX,y0:e.clientY,t:performance.now(),pt:e.pointerType};try{el.setPointerCapture(e.pointerId)}catch(_){}$("joy").classList.add("act");joyPos();mvMove(e)}
function mvUp(e){if(!mvP||e.pointerId!==mvP.id)return;mvP=null;IN.ax=IN.ay=0;joyIdle()}
function mvSet(){mvP=null;IN.ax=IN.ay=0;joyIdle()}
// Sicherheitsnetz: Joystick und Knöpfe lösen immer, wenn kein Finger mehr auf dem Bildschirm ist
function inputReset(all){if(mvP)mvSet();if(all){for(const r of RELS)r();for(const k of["l","r","u","d"])IN[k]=0}}
let touchN=0;addEventListener("touchstart",e=>{touchN=e.touches.length},{passive:true,capture:true});
addEventListener("touchend",e=>{touchN=e.touches.length;if(!touchN)inputReset(true)},{passive:true,capture:true});
addEventListener("touchcancel",e=>{touchN=e.touches.length;if(!touchN)inputReset(true)},{passive:true,capture:true});
addEventListener("pointerup",e=>{if(mvP&&e.pointerId===mvP.id)mvUp(e)},true);addEventListener("pointercancel",e=>{if(mvP&&e.pointerId===mvP.id)mvUp(e)},true);
addEventListener("blur",()=>inputReset(true));
setInterval(()=>{if(mvP&&mvP.pt==="touch"&&touchN===0&&performance.now()-mvP.t>350)mvSet()},250);document.addEventListener("visibilitychange",()=>{if(document.hidden)inputReset(true)});
{const pad=document.createElement("div");pad.id="pad";pad.style.cssText="position:fixed;left:0;bottom:0;width:50vw;height:70vh;z-index:3;touch-action:none;"+(touchDev?"":"display:none");document.body.appendChild(pad);
 pad.addEventListener("pointerdown",e=>mvDown(e,pad));pad.addEventListener("pointermove",mvMove);pad.addEventListener("pointerup",mvUp);pad.addEventListener("pointercancel",mvUp);pad.addEventListener("lostpointercapture",mvUp)}
const KM={arrowleft:"l",a:"l",arrowright:"r",d:"r",arrowup:"u",w:"u",arrowdown:"d",s:"d"," ":"j",f:"t",e:"t",enter:"x",q:"x"};
addEventListener("keydown",e=>{const k=KM[e.key.toLowerCase()];if(!k)return;ac();e.preventDefault();if(e.repeat)return;if(k==="j")IN.jp=1;if(k==="t")tongueAuto();if(k==="x"){if(!paused())doAct();return}IN[k]=1});
addEventListener("keyup",e=>{const k=KM[e.key.toLowerCase()];if(k&&k!=="x")IN[k]=0});
cvs.addEventListener("pointerdown",e=>{ac();if(paused())return;const x=camX+e.clientX/SC,y=camY+e.clientY/SC;if(tTargets().some(o=>Math.hypot(o.x-x,o.y-y)<110))tongueAt(x,y);else if(autoBest())tongueAuto();else tongueAt(x,y)});
$("act").addEventListener("pointerdown",e=>{e.stopPropagation();e.preventDefault();ac();doAct()});
// ================= Anzeige =================
function coinDraw(){const e=$("coins");const t=IC("coin")+"<span>"+S.coins+"</span>";if(e._t!==t){e._t=t;e.innerHTML=t}}
function hpDraw(){let h="";for(let i=0;i<maxHp();i++)h+=i<F.hp?IC("rheart"):'<span style="opacity:.3">'+IC("rheart")+"</span>";const he=$("hearts");he.innerHTML=h;he.classList.toggle("many",maxHp()>5);hudLayout()}
let hudB=-1;function hudLayout(){const e=$("hud");if(!e)return;const b=Math.round(e.getBoundingClientRect().bottom);if(b!==hudB&&b>0){hudB=b;document.documentElement.style.setProperty("--hudB",b+"px")}}
addEventListener("resize",()=>setTimeout(hudLayout,50));setInterval(hudLayout,1000);
// Missionsleiste: schlank – nur die wichtigste Mission, antippen klappt alle auf; bei Fortschritt kurz aufgeklappt
let trkOpen=false,trkFlash=0,trkLast="";
function trkDraw(){const L=misActive().map(m=>({m,p:Math.min(m.g,misProg(m))}));if(S.dq&&!S.dq.all){const n=S.dq.l.filter(q=>q.done).length,q=S.dq.l.find(q=>!q.done),t=DQP.find(o=>o.k===q.k),pp=dqProg(q);L.push({m:{id:"dq",ic:t.ic,n:"Heute: "+t.n,g:q.g},p:pp,dq:n})}L.sort((a,b)=>(b.p>=b.m.g&&!b.dq&&b.dq!==0)-(a.p>=a.m.g&&!a.dq&&a.dq!==0)||(b.m.id==="dq")-(a.m.id==="dq")||b.p/b.m.g-a.p/a.m.g);
 const sig=L.filter(o=>o.m.id!=="dq").map(o=>o.m.id+o.p).join()+(S.dq?S.dq.l.filter(q=>q.done).length:"");if(trkLast&&sig!==trkLast){trkFlash=performance.now()+3500;setTimeout(trkDraw,3600)}trkLast=sig;
 const open=trkOpen||performance.now()<trkFlash;let h="";L.forEach((o,i)=>{if(i&&!open)return;const m=o.m,p=o.p,done=p>=m.g;h+=`<div class="pan m${done?" ok":""}">${IC(m.ic)}<div style="flex:1;min-width:0"><div class="mt">${m.n} <b>${done?"✓":p+"/"+m.g}</b></div><div class="bar"><i style="width:${p/m.g*100}%"></i></div></div>${!i&&L.length>1&&!open?`<span class="more">+${L.length-1}</span>`:""}</div>`});
 h=storyPan()+h;const e=$("trk");if(e._h!==h){e._h=h;e.innerHTML=h}if(!e._b){e._b=1;e.addEventListener("pointerdown",ev=>{ev.stopPropagation();trkOpen=!trkOpen;trkFlash=0;trkDraw()})}coinDraw()}
function bufDraw(){let e=$("buf");if(!e){e=document.createElement("div");e.className="pan";e.id="buf";$("hud").appendChild(e)}let h="";if(BUF.gold>0)h+=IC("shroom")+"<span>×2 "+Math.ceil(BUF.gold)+"s</span>";if(BUF.feder>0)h+=IC("wing")+"<span>"+Math.ceil(BUF.feder)+"s</span>";if((S.inv.tee|0)>0)h+=IC("rheart")+"<span>Tee "+S.inv.tee+"</span>";if(EV.on)h+=IC("glowstar")+"<span>"+EV.left+" · "+Math.ceil(EV.t)+"s</span>";e.style.display=h?"flex":"none";if(e._h!==h){e._h=h;e.innerHTML=h}}
let toastTO=0;function toast(t){const e=$("toast");e.textContent=t;e.style.opacity=1;clearTimeout(toastTO);toastTO=setTimeout(()=>e.style.opacity=0,2800)}
const BQ=[];let bOn=false;function banner(t,s,ic){BQ.push([t,s,ic]);if(!bOn)bNext()}
function bNext(){const b=BQ.shift();const e=$("ban");if(!b){bOn=false;e.classList.remove("on");document.body.classList.remove("ban");return}bOn=true;document.body.classList.add("ban");e.innerHTML=`<div class="bi">${IC(b[2]||"star")}</div><div><div class="bt">${b[0]}</div><div class="bs">${b[1]}</div></div>`;e.classList.remove("on");void e.offsetWidth;e.classList.add("on");setTimeout(bNext,2600)}
function openOv(html){mvSet();$("ovB").innerHTML=html;$("ov").classList.add("on");ovOpen=true;for(const k in IN)IN[k]=0;nearSet(null)}
function closeOv(){$("ov").classList.remove("on");ovOpen=false;last=performance.now()}
$("ovX").onclick=closeOv;$("ov").addEventListener("pointerdown",e=>{if(e.target===$("ov"))closeOv()});
// Tageszeit-Anzeige
function clockDraw(){const e=$("clk");if(!e)return;const n=nightK(),h=Math.floor(S.tod*24),t=(n>.5?IC("moon"):IC("sun"))+"<span>"+String(h).padStart(2,"0")+":"+String(Math.floor((S.tod*24-h)*6)*10).padStart(2,"0")+"</span>";if(e._t!==t){e._t=t;e.innerHTML=t}}
// ================= Karten =================
let MAPC=null;const MS=260,MK=MS/W;
function buildMap(){if(MAPC)return MAPC;const c=document.createElement("canvas");c.width=c.height=MS;const x=c.getContext("2d");const id=x.createImageData(MS,MS);
 for(let j=0;j<MS;j++)for(let i=0;i<MS;i++){const wx=(i+.5)/MK,wy=(j+.5)/MK;const b=biomeAt(wx,wy),G=BIO[b].g,nn=noise2(i*.09,j*.09);const col=hexRGB(nn<.35?G[1]:nn>.7?G[2]:G[0]);const k=(j*MS+i)*4;id.data[k]=col[0];id.data[k+1]=col[1];id.data[k+2]=col[2];id.data[k+3]=255}x.putImageData(id,0,0);
 x.save();x.scale(MK,MK);x.lineJoin=x.lineCap="round";const line=(L,w,col)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();L.p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.stroke()};
 for(const L of PATHS)line(L,L.w*1.6,"#d8b880");line(CLIFF,90,"#7a7268");line(CHASM,CHASM.w,"#2a2420");line(RIVER,RIVER.w*1.3,"#3f92cc");line(CREEK,CREEK.w*1.5,"#5aaee0");
 for(const l of LAKES){x.fillStyle=l.bog?"#4a6a5a":"#4aa2d8";x.beginPath();l.pts.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fill()}for(const i of ISLE){x.fillStyle="#7cc04a";x.beginPath();i.pts.forEach((q,k)=>k?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fill()}
 x.fillStyle="#d2bc94";x.beginPath();x.arc(PLAZA.x,PLAZA.y,PLAZA.r,0,TAU);x.fill();x.fillStyle="rgba(160,120,70,.6)";x.beginPath();x.ellipse(ARENA.x,ARENA.y,ARENA.r,ARENA.r*.8,0,0,TAU);x.fill();
 x.fillStyle="rgba(30,70,30,.35)";for(const o of OBJ)if(o.r>12&&o.t!=="rock"){x.beginPath();x.arc(o.x,o.y-20,26,0,TAU);x.fill()}x.restore();MAPC=c;return c}
function misTarget(m){const near=list=>{let b=null,bd=1e18;for(const o of list){const d=Math.hypot(o.x-F.x,o.y-F.y);if(d<bd){bd=d;b=o}}return b};switch(m.k){
 case"tad":{const t=TAD.find(t=>!S.tad[t.id]&&!t.fol);return t||bld("kinder")}case"libelle":return{x:3950,y:2950};case"gluehw":case"mondmotte":return S.lamp?{x:1100,y:2450}:bld("pilz");case"stern":case"wolkenfalter":return{x:4350,y:750};case"funke":return{x:6100,y:6000};case"kristall":return{x:6400,y:800};case"forge":return bld("schmiede");
 case"medal":case"gold3":return{x:RACES[0].sx,y:RACES[0].sy};case"boss":return ARENA_SPOT;case"north":return bld("biber");case"chest":return CHESTS[0];case"dig":return near(DIGS.filter(d=>!S.dig[d.id]));case"frag":return near(FRAGS.filter(f=>!S.frag[f.id]));
 case"por":return near(PORT.filter(p=>!S.por[p.id]));case"deco":return bld("schreiner");case"c6":return Object.keys(S.frag).length>=4?CHESTS[5]:near(FRAGS.filter(f=>!S.frag[f.id]))}return null}
function curTarget(){for(const m of misActive()){const t=misTarget(m);if(t)return t}return null}
let miniT=0;function miniDraw(){const c=$("mini");if(!c||!MAPC)return;const x=c.getContext("2d"),s=c.width,R=s/2;x.clearRect(0,0,s,s);x.save();x.beginPath();x.arc(R,R,R-2,0,TAU);x.clip();
 if(scene!=="world"){x.fillStyle="#2a2834";x.fillRect(0,0,s,s)}else{const z=3.2;x.imageSmoothingEnabled=false;x.drawImage(MAPC,F.x*MK-R/z,F.y*MK-R/z,s/z,s/z,0,0,s,s);
  x.fillStyle="rgba(10,16,24,.82)";const cs=100*MK*z;for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){const cx=Math.floor(F.x/100)+i,cy=Math.floor(F.y/100)+j;if(cx<0||cy<0||cx>=FOGN||cy>=FOGN||FOG[cy*FOGN+cx])continue;x.fillRect(R+(cx*100-F.x)*MK*z,R+(cy*100-F.y)*MK*z,cs+1,cs+1)}
  const mk=(wx,wy,col,r)=>{const px=R+(wx-F.x)*MK*z,py=R+(wy-F.y)*MK*z;if(Math.hypot(px-R,py-R)>R-6)return false;x.fillStyle=col;x.beginPath();x.arc(px,py,r,0,TAU);x.fill();x.strokeStyle="#2a1a0e";x.lineWidth=1.5;x.stroke();return true};
  for(const b of BLD)mk(b.x,b.y,"#e9c07a",3.5);for(const p of PORT)if(S.por[p.id])mk(p.x,p.y,"#8cdcff",3.5);
  {const sg=storyTarget();if(sg)mk(sg.x,sg.y,"#c88aff",5)}const t=curTarget();if(t&&!mk(t.x,t.y,"#ffd75a",5)){const a=Math.atan2(t.y-F.y,t.x-F.x);x.save();x.translate(R+Math.cos(a)*(R-10),R+Math.sin(a)*(R-10));x.rotate(a);x.fillStyle="#ffd75a";x.beginPath();x.moveTo(7,0);x.lineTo(-5,-6);x.lineTo(-5,6);x.closePath();x.fill();x.strokeStyle="#2a1a0e";x.lineWidth=1.5;x.stroke();x.restore()}}
 x.restore();x.fillStyle="#ff86a8";x.strokeStyle="#2a1a0e";x.lineWidth=2;x.beginPath();const a={r:0,d:Math.PI/2,l:Math.PI,u:-Math.PI/2}[F.dir];x.moveTo(R+Math.cos(a)*7,R+Math.sin(a)*7);x.lineTo(R+Math.cos(a+2.4)*6,R+Math.sin(a+2.4)*6);x.lineTo(R+Math.cos(a-2.4)*6,R+Math.sin(a-2.4)*6);x.closePath();x.fill();x.stroke()}
function travel(p){if(BOSS.on)bossEnd(false);if(RACE.on)raceStop("Rennen abgebrochen.");scene="world";F.x=p.x;F.y=p.y+60;F.vx=F.vy=F.z=0;F.air=false;F.tng=null;F.dir="d";S.cpx=p.x;S.cpy=p.y+50;camX=F.x-VW/2;camY=F.y-VH/2;for(const t of TAD)if(t.fol&&!S.tad[t.id]){t.x=F.x+20;t.y=F.y+30}sfx("treasure");closeOv();fxPortal(F.x,F.y)}
function showMap(){buildMap();fogPack();let h=`<h2>${IC("globe")} Karte</h2><canvas id="mapc" width="520" height="520"></canvas><div class="sub" style="margin-top:8px">${scene==="cave"?"In der Höhle funktionieren die Portale nicht.":"Portale – tippe zum Reisen:"}</div><div class="trav">`;
 for(const p of PORT)h+=S.por[p.id]&&scene!=="cave"?`<button class="buy" data-p="${p.id}">${IC("swirl")} ${p.n}</button>`:`<button class="buy dis">${IC("lock")} ${S.por[p.id]?p.n:"???"}</button>`;h+="</div>";openOv(h);
 const c=$("mapc"),x=c.getContext("2d"),k=520/MS;x.imageSmoothingEnabled=false;x.drawImage(MAPC,0,0,520,520);const M=520/W;
 x.fillStyle="rgba(14,22,30,.9)";for(let j=0;j<FOGN;j++)for(let i=0;i<FOGN;i++)if(!FOG[j*FOGN+i])x.fillRect(i*100*M,j*100*M,100*M+1,100*M+1);
 const vis=(wx,wy)=>{const i=Math.floor(wx/100),j=Math.floor(wy/100);return FOG[j*FOGN+i]};const dot=(wx,wy,col,r)=>{x.fillStyle=col;x.beginPath();x.arc(wx*M,wy*M,r,0,TAU);x.fill();x.strokeStyle=INK;x.lineWidth=2;x.stroke()};
 x.font="600 13px Fredoka";x.textAlign="center";for(const k2 of BK){const b=BIO[k2];if(!vis(b.x,b.y))continue;x.lineWidth=4;x.strokeStyle="rgba(255,255,255,.7)";x.strokeText(b.n,b.x*M,b.y*M-14);x.fillStyle=INK;x.fillText(b.n,b.x*M,b.y*M-14)}
 for(const b of BLD)if(vis(b.x,b.y)){x.fillStyle="#e9c07a";x.fillRect(b.x*M-6,b.y*M-6,12,12);x.strokeStyle=INK;x.lineWidth=2;x.strokeRect(b.x*M-6,b.y*M-6,12,12)}
 for(const p of PORT)if(S.por[p.id])dot(p.x,p.y,"#8cdcff",7);
 if(vis(ARENA.x,ARENA.y))dot(ARENA_SPOT.x,ARENA_SPOT.y,S.bw?"#8be06a":"#ff5a4a",6);for(const r of RACES)if(vis(r.sx,r.sy)){x.fillStyle=MEDC[(S.tt[r.id]||{}).m|0]==="#888"?"#e2463c":MEDC[S.tt[r.id].m];x.fillRect(r.sx*M,r.sy*M-14,12,8);x.strokeStyle=INK;x.lineWidth=2;x.strokeRect(r.sx*M,r.sy*M-14,12,8);x.beginPath();x.moveTo(r.sx*M,r.sy*M);x.lineTo(r.sx*M,r.sy*M-14);x.stroke()}
 if(S.it.kompass){x.font="700 15px Fredoka";for(const g of GOLD)if(!g.cave&&!S.gold[g.id]){x.lineWidth=4;x.strokeStyle=INK;x.strokeText("?",g.x*M,g.y*M+5);x.fillStyle="#ffd75a";x.fillText("?",g.x*M,g.y*M+5)}for(const c2 of CHESTS)if(!c2.cave&&!c2.dig&&!S.chest[c2.id]){x.strokeText("?",c2.x*M,c2.y*M+5);x.fillStyle="#ffd75a";x.fillText("?",c2.x*M,c2.y*M+5)}}
 if(Object.keys(S.frag).length>=4&&!S.chest.c6){const c6=CHESTS[5];x.strokeStyle="#c0392b";x.lineWidth=5;x.beginPath();x.moveTo(c6.x*M-9,c6.y*M-9);x.lineTo(c6.x*M+9,c6.y*M+9);x.moveTo(c6.x*M+9,c6.y*M-9);x.lineTo(c6.x*M-9,c6.y*M+9);x.stroke()}
 {const sg=storyTarget();if(sg){x.strokeStyle="#c88aff";x.lineWidth=3;x.beginPath();x.arc(sg.x*M,sg.y*M,13+Math.sin(T*4)*2,0,TAU);x.stroke()}}const t=curTarget();if(t){x.strokeStyle="#ffd75a";x.lineWidth=3;x.beginPath();x.arc(t.x*M,t.y*M,10+Math.sin(T*4)*2,0,TAU);x.stroke()}
 const px=(scene==="cave"?2350:F.x)*M,py=(scene==="cave"?1100:F.y)*M;x.fillStyle="#ff86a8";x.beginPath();x.arc(px,py,9,0,TAU);x.fill();x.strokeStyle=INK;x.lineWidth=2.5;x.stroke();x.fillStyle="#fff";x.font="700 12px Fredoka";x.fillText("Q",px,py+4);
 $("ovB").querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>travel(PORT.find(o=>o.id===b.dataset.p)))}

// ================= Kistenladen, Tagesangebote, Geheimwaffen =================
const RAR=[["Gewöhnlich","#cfcfcf"],["Selten","#5aa8ff"],["Episch","#b06aff"],["Legendär","#ffc93c"],["Mythisch","#ff6ad5"]];
// Waffen für die Zunge – extrem schwer zu bekommen
const WPN=[{id:"blitz",n:"Blitzzunge",ic:"bolt",col:"#ffe14a",col2:"#fff6b0",need:8,d:"Ein Treffer springt als Blitz auf bis zu 3 Gegner über und schnappt Fliegen in der Nähe mit."},
 {id:"frost",n:"Frostzunge",ic:"snow",col:"#8fe0ff",col2:"#e6fbff",need:8,d:"Gegner frieren 15 Sekunden ein. Die Zunge reicht 20 % weiter."},
 {id:"stern",n:"Sternenzunge",ic:"comet",col:"#ff9af0",col2:"#fff0ff",need:10,d:"50 % mehr Reichweite und jede Fliege bringt doppelt Münzen.",cond:()=>Object.keys(S.sec||{}).length>=20,how:"Zusätzlich: 20 Geheimnisse gefunden"},
 {id:"drache",n:"Drachenzunge",ic:"dragon",col:"#ff7a3c",col2:"#ffd27a",need:3,d:"Doppelter Schaden am Storch, Wespen bleiben 20 Sekunden betäubt.",cond:()=>(S.bw|0)>=10,how:"Zusätzlich: Storch 10-mal besiegt"}];
// Kisten: Gewichte der Beute [Gewicht, Art, Wert...]
const CRATES={
 holz:{n:"Holzkiste",c:80,r:0,col:"#b07a42",col2:"#7a4a22",L:[[62,"coins",25,70],[24,"tee",1],[10,"coins",90,150],[4,"hat",1],[5,"armor",0]]},
 silber:{n:"Silberkiste",c:240,r:1,col:"#b8c4d0",col2:"#6a7a8a",L:[[45,"coins",120,260],[20,"tee",2],[14,"buff",60],[14,"hat",1],[4,"split","blitz",1],[3,"split","frost",1],[6,"armor",1],[5,"book",1]]},
 gold:{n:"Goldkiste",c:650,r:2,col:"#ffcf4a",col2:"#b07a12",L:[[34,"coins",350,700],[16,"hat",2],[12,"buff",120],[12,"tee",4],[12,"split","blitz",1],[12,"split","frost",1],[2,"split","stern",1],[8,"armor",2],[7,"book",2]]},
 kristall:{n:"Kristallkiste",c:1600,r:3,col:"#b8a0ff",col2:"#5a3ab0",L:[[22,"coins",900,1600],[20,"hat",3],[20,"split","blitz",2],[20,"split","frost",2],[14,"split","stern",1],[3,"split","drache",1],[1,"hat",4],[10,"armor",3],[9,"book",3]]},
 mythisch:{n:"Sternenkiste",c:4200,r:4,col:"#ff8ae0",col2:"#7a2a9a",L:[[22,"split","blitz",4],[22,"split","frost",4],[24,"split","stern",3],[14,"split","drache",1],[12,"hat",4],[6,"coins",4000,6000],[10,"armor",4],[8,"book",3]]}};
// Hüte aus Kisten (Seltenheit = Kistenstufe)
const CHATS=[{id:"zauber",n:"Zauberhut",r:1},{id:"pilzkappe",n:"Pilzkappe",r:1},{id:"wikinger",n:"Wikingerhelm",r:2},{id:"kristall",n:"Kristalldiadem",r:3},{id:"heilig",n:"Heiligenschein",r:4}];
for(const h of CHATS)if(!HATS.some(t=>t.id===h.id))HATS.push({id:h.id,n:h.n,c:0,only:1,how:"Nur aus Kisten ("+RAR[h.r][0]+")"});
const wpOwn=id=>!!(S.wo&&S.wo[id]),WE=()=>S.we&&wpOwn(S.we)?S.we:"";
const wpTR=()=>WE()==="stern"?1.5:WE()==="frost"?1.2:1;
function shopSeed(){let s=0;for(const c of today())s=s*31+c.charCodeAt(0)|0;return()=>{s=s*1103515245+12345|0;return((s>>>8)&65535)/65536}}
function shopDay(){const d=today();if(S.sh&&S.sh.d===d)return S.sh;const r=shopSeed(),O=[];
 const pool=[()=>({k:"crate",id:"silber",c:Math.round(CRATES.silber.c*.7)}),()=>({k:"crate",id:"gold",c:Math.round(CRATES.gold.c*.8)}),()=>({k:"tee",n:3,c:100}),()=>({k:"buff",s:180,c:150}),
  ()=>{const h=CHATS.filter(x=>x.r<=2);const t=h[Math.floor(r()*h.length)];return{k:"hat",id:t.id,c:[0,900,2200][t.r]}},()=>({k:"split",w:r()<.5?"blitz":"frost",c:1800}),()=>({k:"crate",id:"kristall",c:Math.round(CRATES.kristall.c*.85)})];
 const idx=[...pool.keys()];for(let i=0;i<3;i++){const j=Math.floor(r()*idx.length);O.push(pool[idx.splice(j,1)[0]]())}
 // Ganz selten: die mythische Sternenkiste im Angebot
 O.push(r()<.18?{k:"crate",id:"mythisch",c:CRATES.mythisch.c,star:1}:{k:"crate",id:"holz",c:Math.round(CRATES.holz.c*.5)});
 S.sh={d,O,b:{},free:S.sh&&S.sh.free===d?d:""};return S.sh}
function pickW(L){let sum=0;for(const e of L)sum+=e[0];let x=Math.random()*sum;for(const e of L){x-=e[0];if(x<=0)return e}return L[0]}
function grant(e,crR){const k=e[1];
 if(k==="armor"){const it=armRoll(e[2]);return{ic:"shirt",t:itName(it),r:Math.min(4,it.r)}}
 if(k==="book"){const b=bookRoll(e[2]);return{ic:"scroll",t:"Zauberbuch: "+ENC[b.id].n+" "+ROM[b.l],r:Math.min(4,b.l+1)}}
 if(k==="coins"){const v=Math.round(e[2]+Math.random()*(e[3]-e[2]));S.coins+=v;return{ic:"coin",t:v+" Münzen",r:crR}}
 if(k==="tee"){S.inv.tee=(S.inv.tee|0)+e[2];return{ic:"rheart",t:e[2]+"× Kräutertee",r:Math.min(2,crR)}}
 if(k==="buff"){BUF.gold=Math.max(BUF.gold,0)+e[2];bufDraw();return{ic:"shroom",t:"Goldpilz-Kraft "+e[2]+" s (×2 Münzen)",r:crR}}
 if(k==="hat"){const c=CHATS.filter(h=>h.r<=e[2]&&!S.hats[h.id]);if(!c.length){const v=150*(e[2]+1);S.coins+=v;return{ic:"coin",t:v+" Münzen (alle Hüte schon da)",r:crR}}
  const pr=c.filter(h=>h.r===e[2]),h=(pr.length?pr:c)[Math.floor(Math.random()*(pr.length?pr:c).length)];S.hats[h.id]=1;return{ic:"tophat",t:"Hut: "+h.n,r:h.r,hat:h.id}}
 if(k==="split"){const w=WPN.find(x=>x.id===e[2]);S.wp=S.wp||{};S.wp[w.id]=(S.wp[w.id]|0)+e[3];return{ic:w.ic,t:(w.id==="drache"?"Drachenschuppe":w.n.replace("zunge","-Splitter"))+(e[3]>1?" ×"+e[3]:""),r:w.id==="drache"?4:w.id==="stern"?3:Math.max(2,crR),w:w.id}}}
let crU=0;function crateSvg(cr,open){const a=cr.col,b=cr.col2,u="k"+(++crU),r=cr.r,glow=["#ffe9a8","#dff2ff","#fff1a0","#e6d6ff","#ffd0f4"][r];
 const metal=r===0?["#8a8f98","#4a4e56"]:r===1?["#f4f8fc","#7a8a9a"]:r===2?["#fff3b0","#b07a12"]:r===3?["#f0e8ff","#6a4ad0"]:["#fff0fb","#c04ab0"];
 const body=r===0?`<g opacity=".55" stroke="${b}" stroke-width="1.6" fill="none"><path d="M20 58 q20 3 40 0 t40 0"/><path d="M20 78 q22 -3 44 0 t36 0"/><path d="M22 90 q18 2 36 -1"/><circle cx="74" cy="84" r="2.4"/></g><path d="M16 68 H104 M16 84 H104" stroke="${b}" stroke-width="2"/>`
  :r===3?`<g fill="#ffffff" opacity=".35"><path d="M24 56 l8 -6 l6 10 z"/><path d="M86 88 l10 -4 l-2 8 z"/></g>`
  :r===4?`<g fill="#fff6a0">${[[28,60],[92,62],[40,88],[80,86],[60,92]].map(([x,y],i)=>`<path transform="translate(${x} ${y}) scale(${i%2?.7:1})" d="M0 -5 L1.4 -1.4 L5 0 L1.4 1.4 L0 5 L-1.4 1.4 L-5 0 L-1.4 -1.4 Z"/>`).join("")}</g>`:"";
 const rivets=[[22,52],[98,52],[22,92],[98,92]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="url(#m${u})" stroke="#2a1a0e" stroke-width="1.2"/>`).join("");
 const gem=r>=2?`<g transform="translate(60 ${open?6:22})"><path d="M-9 0 L-5 -7 L5 -7 L9 0 L0 10 Z" fill="${r===2?"#ff5a5a":r===3?"#8ce8ff":"#ff8ae0"}" stroke="#2a1a0e" stroke-width="2" stroke-linejoin="round"/><path d="M-5 -7 L-2 0 L0 10 M5 -7 L2 0 L0 10 M-9 0 H9" stroke="rgba(255,255,255,.55)" stroke-width="1" fill="none"/><path d="M-4 -5 L-1 -5 L-3 -1 Z" fill="#fff"/></g>`:"";
 const lid=open?`<g transform="translate(0 -12) rotate(-8 60 46)"><path d="M14 40 Q60 2 106 40 L106 46 L14 46 Z" fill="url(#lb${u})" stroke="#2a1a0e" stroke-width="4" stroke-linejoin="round"/><path d="M14 40 Q60 2 106 40" fill="none" stroke="url(#m${u})" stroke-width="5"/><rect x="30" y="16" width="10" height="30" fill="url(#m${u})" opacity=".9"/><rect x="80" y="16" width="10" height="30" fill="url(#m${u})" opacity=".9"/></g>`
  :`<g><path d="M12 48 Q60 8 108 48 Z" fill="url(#lb${u})" stroke="#2a1a0e" stroke-width="4" stroke-linejoin="round"/><path d="M20 42 Q60 14 100 42" fill="none" stroke="url(#m${u})" stroke-width="6"/><path d="M28 36 Q60 18 82 26" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="3" stroke-linecap="round"/><rect x="30" y="22" width="10" height="26" fill="url(#m${u})"/><rect x="80" y="22" width="10" height="26" fill="url(#m${u})"/></g>`;
 const inner=open?`<ellipse cx="60" cy="48" rx="42" ry="10" fill="url(#in${u})"/><path d="M28 48 L14 -20 L106 -20 L92 48 Z" fill="url(#bm${u})" opacity=".85"/><g fill="#ffd75a" stroke="#8a5a10" stroke-width="1"><ellipse cx="46" cy="47" rx="7" ry="3"/><ellipse cx="62" cy="45" rx="7" ry="3"/><ellipse cx="74" cy="48" rx="6" ry="2.6"/></g>`:"";
 return`<svg viewBox="0 -24 120 134" class="crs"><defs>
  <linearGradient id="bd${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
  <linearGradient id="lb${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".9" stop-color="${b}"/></linearGradient>
  <linearGradient id="m${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${metal[0]}"/><stop offset="1" stop-color="${metal[1]}"/></linearGradient>
  <radialGradient id="in${u}"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="${glow}"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
  <linearGradient id="bm${u}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${glow}" stop-opacity=".9"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></linearGradient></defs>
 <ellipse cx="60" cy="102" rx="46" ry="7" fill="rgba(0,0,0,.28)"/>
 <rect x="16" y="46" width="88" height="52" rx="6" fill="url(#bd${u})" stroke="#2a1a0e" stroke-width="4"/>${body}
 <rect x="16" y="46" width="88" height="7" fill="rgba(0,0,0,.18)"/>
 <rect x="30" y="46" width="10" height="52" fill="url(#m${u})"/><rect x="80" y="46" width="10" height="52" fill="url(#m${u})"/>
 <path d="M16 54 V52 Q16 46 22 46 H28 M104 54 V52 Q104 46 98 46 H92 M16 90 V92 Q16 98 22 98 H28 M104 90 V92 Q104 98 98 98 H92" stroke="url(#m${u})" stroke-width="5" fill="none"/>${rivets}
 ${inner}${lid}
 ${open?"":`<path d="M51 48 h18 v14 q0 8 -9 10 q-9 -2 -9 -10 z" fill="url(#m${u})" stroke="#2a1a0e" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="57" r="2.6" fill="#2a1a0e"/><path d="M59 58 h2 l1 6 h-4 z" fill="#2a1a0e"/>`}
 ${gem}<path d="M22 60 q0 -6 6 -8" stroke="rgba(255,255,255,.55)" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`}
function crFx(B,r){const c=["#ffd75a","#fff","#bfe8ff","#c9a8ff","#ff8ae0"],n=10+r*6;let h=`<div class="crRay" style="--g:${["#ffe9a8","#dff2ff","#fff1a0","#e6d6ff","#ffd0f4"][r]}"></div>`;for(let i=0;i<n;i++){const a=Math.random()*6.283,d=70+Math.random()*80;h+=`<i class="crP" style="--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d-40}px;--c:${c[(i+r)%c.length]};--d:${(.5+Math.random()*.6).toFixed(2)}s;--s:${(.6+Math.random()*.8).toFixed(2)}"></i>`}B.insertAdjacentHTML("afterbegin",h)}
function openCrate(id,after){const cr=CRATES[id];const e=pickW(cr.L),res=grant(e,cr.r);S.crN=(S.crN|0)+1;save();coinDraw();
 const rc=RAR[res.r];openOv(`<div class="cro r${res.r}"><div class="crb" id="crB">${crateSvg(cr,false)}</div><div class="crt">${cr.n}</div><div class="crr" id="crR"></div></div>`);
 sfx("swing");const B=$("crB");B.classList.add("shake","charge");B.style.setProperty("--cg",RAR[res.r][1]);
 setTimeout(()=>{B.innerHTML=crateSvg(cr,true);crFx(B,res.r);B.classList.remove("shake","charge");B.classList.add("pop");sfx(res.r>=3?"treasure":"coins");if(res.r>=3)setTimeout(()=>sfx("fanfare"),250);
  $("crR").innerHTML=`<div class="crl" style="--rc:${rc[1]}">${IC(res.ic)}</div><div class="crn" style="color:${rc[1]}">${rc[0]}</div><div class="crx">${res.t}</div>${res.w?wpBar(WPN.find(w=>w.id===res.w)):""}<div class="crbtns"><button class="buy" id="crOk">Super!</button>${res.hat?`<button class="buy" id="crHat">Aufsetzen</button>`:""}</div>`;
  $("crOk").onclick=()=>{(after||showShop)()};if(res.hat)$("crHat").onclick=()=>{S.hat=res.hat;save();(after||showShop)()};wpCheck()},res.r>=3?1500:1050)}
function wpBar(w){const n=Math.min(w.need,((S.wp||{})[w.id]|0));return`<div class="wpb"><i style="width:${n/w.need*100}%;background:${w.col}"></i><span>${n}/${w.need}</span></div>`}
function wpCheck(){for(const w of WPN){if(wpOwn(w.id))continue;if(((S.wp||{})[w.id]|0)>=w.need&&(!w.cond||w.cond())){S.wo=S.wo||{};S.wo[w.id]=1;S.we=w.id;save();setTimeout(()=>banner("Geheimwaffe freigeschaltet!",w.n+" – im Laden ausrüsten","fire"),400);sfx("fanfare")}}}
function offerTxt(o){if(o.k==="crate")return[CRATES[o.id].n,o.star?"Ganz selten im Angebot!":"Heute günstiger",RAR[CRATES[o.id].r]];if(o.k==="tee")return["3× Kräutertee","Heilt dich unterwegs",RAR[1]];if(o.k==="buff")return["Goldpilz-Kraft","3 Minuten doppelte Münzen",RAR[1]];
 if(o.k==="hat"){const h=CHATS.find(x=>x.id===o.id);return["Hut: "+h.n,S.hats[o.id]?"Gehört dir schon":"Nur heute zu kaufen",RAR[h.r]]}if(o.k==="split"){const w=WPN.find(x=>x.id===o.w);return[w.n.replace("zunge","-Splitter"),"Ein Splitter für die "+w.n,RAR[2]]}}
function offerIc(o){return o.k==="crate"?"chest":o.k==="tee"?"rheart":o.k==="buff"?"shroom":o.k==="hat"?"tophat":WPN.find(w=>w.id===o.w).ic}
function showShop(){const D=shopDay(),fr=D.free!==today();let h=`<h2>${IC("shop")} Kistenladen</h2><div class="sub">Jeden Tag neue Angebote. Je seltener die Kiste, desto größer die Chance auf Geheimwaffen-Splitter!</div>`;
 h+=`<div class="crgrid">`;for(const id in CRATES){if(id==="mythisch")continue;const cr=CRATES[id],rc=RAR[cr.r];const free=id==="holz"&&fr;h+=`<div class="crc" style="--rc:${rc[1]}"><div class="crimg">${crateSvg(cr,false)}</div><div class="t">${cr.n}</div><div class="rr" style="color:${rc[1]}">${rc[0]}</div><button class="buy ${free||S.coins>=crP(id)?"":"dis"}" data-cr="${id}">${free?"Gratis!":crP(id)+" "+IC("coin")}</button></div>`}h+=`</div>`;
 h+=`<div class="sub" style="margin-top:12px"><b>${IC("clock")} Tagesangebote</b> – morgen gibt es neue</div>`;
 D.O.forEach((o,i)=>{const[t,d,rc]=offerTxt(o),bought=D.b[i]||o.k==="hat"&&S.hats[o.id];h+=`<div class="card ${bought?"done":""}" style="border-color:${rc[1]}55${o.star?";box-shadow:0 0 18px rgba(255,106,213,.45)":""}"><div class="ic">${o.k==="crate"?crateSvg(CRATES[o.id],false):IC(offerIc(o))}</div><div class="b"><div class="t">${t} <span style="color:${rc[1]};font-size:12px">${rc[0]}</span></div><div class="d">${d}</div></div>${bought?IC("okbox"):`<button class="buy ${S.coins>=o.c?"":"dis"}" data-of="${i}">${o.c} ${IC("coin")}</button>`}</div>`});
 h+=`<div class="sub" style="margin-top:12px"><b>${IC("fire")} Geheimwaffen</b> – sammle Splitter aus Kisten. Extrem selten!</div>`;
 for(const w of WPN){const own=wpOwn(w.id),on=WE()===w.id;h+=`<div class="card wpc" style="border-color:${w.col}66"><div class="ic">${IC(own?w.ic:"lock")}</div><div class="b"><div class="t" style="color:${own?w.col:"inherit"}">${own||((S.wp||{})[w.id])?w.n:"???"}</div><div class="d">${own||((S.wp||{})[w.id])?w.d:"Noch völlig unbekannt …"}${w.how?`<br><i>${w.how}</i>`:""}</div>${own?"":wpBar(w)}</div>${own?`<button class="buy" data-we="${w.id}">${on?"Ablegen":"Ausrüsten"}</button>`:""}</div>`}
 openOv(h);const B=$("ovB");
 B.querySelectorAll("[data-cr]").forEach(b=>b.onclick=()=>{const id=b.dataset.cr,cr=CRATES[id];if(id==="holz"&&D.free!==today()){D.free=today();save();shopDot();openCrate(id);return}if(S.coins<crP(id))return;S.coins-=crP(id);openCrate(id)});
 B.querySelectorAll("[data-of]").forEach(b=>b.onclick=()=>{const i=+b.dataset.of,o=D.O[i];if(S.coins<o.c||D.b[i])return;S.coins-=o.c;D.b[i]=1;
  if(o.k==="crate"){openCrate(o.id);return}if(o.k==="tee")S.inv.tee=(S.inv.tee|0)+3;if(o.k==="buff")BUF.gold+=o.s;if(o.k==="hat"){S.hats[o.id]=1;S.hat=o.id}if(o.k==="split"){S.wp=S.wp||{};S.wp[o.w]=(S.wp[o.w]|0)+1;wpCheck()}
  sfx("coin");bufDraw();coinDraw();save();showShop()});
 B.querySelectorAll("[data-we]").forEach(b=>b.onclick=()=>{S.we=S.we===b.dataset.we?"":b.dataset.we;save();sfx("coin");showShop()})}
function shopDot(){const b=$("bShop");if(b)b.classList.toggle("dot",shopDay().free!==today())}
// Waffen-Effekte bei Treffern
function wpHit(w){const e=WE();if(!e)return;
 if(e==="frost"){w.stun=15;w.frz=1}else if(e==="drache"){w.stun=20}
 if(e==="blitz"){let n=0;for(const o of WASP){if(o===w||o.stun>0||n>=3)continue;if(Math.hypot(o.x-w.x,o.y-w.y)<280){o.stun=6;n++;ZAP.push({a:[w.x,w.y-w.z],b:[o.x,o.y-o.z],t:.35});S.coins+=3;floatTxt(o.x,o.y-o.z-30,"+3","#ffe14a")}}
  let m=0;for(const f of FLY){if(m>=2||f.dead>0||f.gone)continue;if(Math.hypot(f.x-w.x,f.y-w.y)<220){ZAP.push({a:[w.x,w.y-w.z],b:[f.x,f.y],t:.35});f.dead=1;setTimeout(()=>eat(f),120);m++}}if(n||m)sfx("bossHit")}}
const ZAP=[];
function drawZap(dt){for(let i=ZAP.length-1;i>=0;i--){const z=ZAP[i];z.t-=dt;if(z.t<=0){ZAP.splice(i,1);continue}X.strokeStyle=`rgba(255,240,120,${z.t*2.6})`;X.lineWidth=3;X.beginPath();X.moveTo(z.a[0],z.a[1]);for(let k=1;k<6;k++){const t=k/6;X.lineTo(lerp(z.a[0],z.b[0],t)+(Math.random()-.5)*24,lerp(z.a[1],z.b[1],t)+(Math.random()-.5)*24)}X.lineTo(z.b[0],z.b[1]);X.stroke()}}

// ================= Froschstufen und Talent-Pfade =================
function TL(id){return (S.tal&&S.tal[id])|0}
const PATHS3=[{id:"j",n:"Jäger",ic:"tongue",col:"#ff6a5a",d:"Zunge, Combos und Treffer"},{id:"s",n:"Springer",ic:"leg",col:"#4fc86a",d:"Tempo, Sprünge und Schwimmen"},{id:"g",n:"Sammler",ic:"coin",col:"#ffc23c",d:"Münzen, Schätze und Glück"}];
const TAL=[
 {id:"zspeed",p:"j",ic:"tongue",n:"Flinke Zunge",max:5,lv:1,c:40,f:r=>"Zunge "+(r*10)+" % schneller"},
 {id:"combo",p:"j",ic:"bolt",n:"Combo-Meister",max:3,lv:4,c:90,req:"zspeed",f:r=>"Combos halten "+(r*.6).toFixed(1).replace(".",",")+" s länger"},
 {id:"magnet",p:"j",ic:"magnet",n:"Fliegen-Magnet",max:5,lv:7,c:120,req:"zspeed",f:r=>"Fliegen in "+(70+r*25)+" px Nähe kommen zu dir"},
 {id:"wespen",p:"j",ic:"fist",n:"Wespenschreck",max:3,lv:10,c:160,req:"combo",f:r=>"Wespen "+(r*2)+" s länger betäubt, +"+(r*2)+" Münzen"},
 {id:"krit",p:"j",ic:"boom",n:"Glückstreffer",max:5,lv:13,c:220,req:"magnet",f:r=>(r*4)+" % Chance auf dreifache Münzen"},
 {id:"doppel",p:"j",ic:"sparkles",n:"Doppelzunge",max:1,lv:22,c:900,req:"krit",f:r=>r?"Jeder Fang schnappt eine zweite Fliege mit":"Jeder Fang schnappt eine zweite Fliege mit"},
 {id:"tempo",p:"s",ic:"leg",n:"Flinke Füße",max:5,lv:1,c:40,f:r=>"Laufen "+(r*4)+" % schneller"},
 {id:"schwimm",p:"s",ic:"wave",n:"Froschbeine",max:3,lv:4,c:90,req:"tempo",f:r=>"Schwimmen "+(r*10)+" % schneller"},
 {id:"feder",p:"s",ic:"wing",n:"Sprungfedern",max:3,lv:6,c:120,req:"tempo",f:r=>"Sprünge "+(r*5)+" % höher und weiter"},
 {id:"zaeh",p:"s",ic:"rheart",n:"Dickes Fell",max:3,lv:11,c:160,req:"schwimm",f:r=>"Nach Treffern "+(r*.4).toFixed(1).replace(".",",")+" s länger unverwundbar"},
 {id:"welle",p:"s",ic:"wind",n:"Landungswelle",max:1,lv:16,c:500,req:"feder",f:r=>"Landen betäubt Wespen in der Nähe"},
 {id:"triple",p:"s",ic:"comet",n:"Dreifachsprung",max:1,lv:28,c:1200,req:"welle",need:()=>U("dbl"),how:"braucht den Doppelsprung",f:r=>"Ein dritter Sprung in der Luft"},
 {id:"gluck",p:"g",ic:"coin",n:"Münzglück",max:5,lv:2,c:50,f:r=>"Fliegen bringen "+(r*5)+" % mehr Münzen"},
 {id:"nase",p:"g",ic:"pick",n:"Schatznase",max:3,lv:5,c:100,req:"gluck",f:r=>"Ausgegrabenes ist "+(r*30)+" % mehr wert"},
 {id:"herz",p:"g",ic:"gheart",n:"Herzensfrosch",max:2,lv:9,c:300,req:"gluck",f:r=>"+"+r+" Herz"+(r===1?"":"en")},
 {id:"kiste",p:"g",ic:"chest",n:"Kistenhändler",max:3,lv:14,c:250,req:"nase",f:r=>"Kisten "+(r*5)+" % billiger"},
 {id:"selten",p:"g",ic:"rainbow",n:"Seltene Fänge",max:3,lv:18,c:300,req:"herz",f:r=>"Regenbogenfliegen "+(1+r*.4).toFixed(1).replace(".",",")+"× so häufig"},
 {id:"schwarm",p:"g",ic:"glowstar",n:"Schwarmruf",max:1,lv:25,c:1000,req:"kiste",f:r=>"Goldschwärme kommen öfter und zahlen 50 % mehr"}];
const TAL_MAX=TAL.reduce((a,t)=>a+t.max,0),LV_MAX=60;
const xpNeed=L=>Math.round(14*Math.pow(L,1.45));
function lvlOf(xp){let L=1;while(L<LV_MAX&&xp>=xpNeed(L)){xp-=xpNeed(L);L++}return[L,xp]}
function talSpent(){let n=0;for(const k in S.tal||{})n+=S.tal[k]|0;return n}
const talFree=()=>Math.max(0,Math.min(TAL_MAX,lvlOf(S.xp|0)[0]-1)-talSpent());
let lvShown=0;
function xpAdd(n){if(!(n>0))return;if(S.xp==null)S.xp=0;const L0=lvlOf(S.xp)[0];S.xp+=Math.round(n);const L1=lvlOf(S.xp)[0];if(L1>L0)levelUp(L1,L0);lvlDraw()}
function levelUp(L,L0){F.hp=maxHp();hpDraw();sfx("level");setTimeout(()=>sfx("fanfare"),250);shake=5;
 fxLevel();RIP.push({x:F.x,y:F.y,t:0,big:1});try{lvCard(L)}catch(e){}
 let extra="";if(L>TAL_MAX+1){const c=100*(L-L0);S.coins+=c;coinDraw();extra=" · +"+c+" Münzen"}else extra=" · Neuer Talentpunkt!";
 banner("Froschstufe "+L+"!",(L>TAL_MAX+1?"Meisterfrosch":"Tipp auf die Stufe oben")+extra,"glowstar");save()}
function lvlDraw(){const e=$("lvl");if(!e)return;const[L,x]=lvlOf(S.xp|0),need=xpNeed(L),p=L>=LV_MAX?1:x/need,fr=talFree();const k=L+"|"+Math.round(p*40)+"|"+fr;if(e._k===k)return;e._k=k;
 e.innerHTML=`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="5"/><circle cx="20" cy="20" r="16" fill="none" stroke="#8cf06a" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(p*100.5).toFixed(1)} 200" transform="rotate(-90 20 20)"/></svg><b>${L}</b>${fr?`<i>${fr}</i>`:""}`;e.classList.toggle("pts",fr>0)}
function talCan(t){const r=TL(t.id),L=lvlOf(S.xp|0)[0];if(r>=t.max)return"max";if(L<t.lv)return"lv";if(t.req&&!TL(t.req))return"req";if(t.need&&!t.need())return"need";if(talFree()<1)return"pts";if(S.coins<t.c*(r+1))return"coin";return"ok"}
let talTab="j";
function showTalents(){const[L,x]=lvlOf(S.xp|0),need=xpNeed(L),fr=talFree();
 let h=`<h2>${IC("glowstar")} Froschstufe ${L}</h2><div class="sub">Fang Fliegen, finde Geheimnisse und schaff Missionen – so sammelt Quaxi Erfahrung. Jede neue Stufe bringt einen Talentpunkt.</div>
 <div class="card"><div class="ic">${IC("star")}</div><div class="b"><div class="t">${L>=LV_MAX?"Höchste Stufe erreicht!":"Erfahrung: "+x+" / "+need}</div><div class="prog"><i style="width:${L>=LV_MAX?100:x/need*100}%"></i></div></div><div class="tpt">${fr}<small>Punkte</small></div></div>
 <div class="ttabs">${PATHS3.map(p=>{const sp=TAL.filter(t=>t.p===p.id).reduce((a,t)=>a+TL(t.id),0),mx=TAL.filter(t=>t.p===p.id).reduce((a,t)=>a+t.max,0);return`<button class="ttab ${talTab===p.id?"on":""}" data-tt="${p.id}" style="--pc:${p.col}">${IC(p.ic)}<span>${p.n}<small>${sp}/${mx}</small></span></button>`}).join("")}</div><div class="tpath">`;
 const P=PATHS3.find(p=>p.id===talTab);
 for(const t of TAL.filter(t=>t.p===talTab)){const r=TL(t.id),st=talCan(t),cost=t.c*(r+1);const lock=st==="lv"||st==="req"||st==="need";
  const why=st==="lv"?"Ab Stufe "+t.lv:st==="req"?"Erst "+TAL.find(o=>o.id===t.req).n+" lernen":st==="need"?"Erst "+t.how:"";
  h+=`<div class="tnode ${lock?"lock":""} ${r>=t.max?"full":""}" style="--pc:${P.col}"><div class="tic">${lock?IC("lock"):IC(t.ic)}</div><div class="b"><div class="t">${t.n}</div><div class="pips">${Array.from({length:t.max},(_,i)=>`<i class="${i<r?"on":""}"></i>`).join("")}</div>
  <div class="d">${r?"Jetzt: "+t.f(r):""}${r&&r<t.max?"<br>":""}${r<t.max?(r?"Danach: ":"")+t.f(r+1):""}</div>${why?`<div class="d why">${why}</div>`:""}</div>
  ${r>=t.max?IC("okbox"):`<button class="buy ${st==="ok"?"":"dis"}" data-tl="${t.id}">1${IC("star")} ${cost}${IC("coin")}</button>`}</div>`}
 h+=`</div><button class="buy ${talSpent()&&S.coins>=300?"":"dis"}" id="tReset" style="width:100%;margin-top:10px">Talente neu verteilen · 300 ${IC("coin")}</button>`;
 openOv(h);const B=$("ovB");B.querySelectorAll("[data-tt]").forEach(b=>b.onclick=()=>{talTab=b.dataset.tt;sfx("beep");showTalents()});
 B.querySelectorAll("[data-tl]").forEach(b=>b.onclick=()=>{const t=TAL.find(o=>o.id===b.dataset.tl);if(talCan(t)!=="ok")return;S.coins-=t.c*(TL(t.id)+1);S.tal=S.tal||{};S.tal[t.id]=TL(t.id)+1;if(t.id==="herz"){F.hp=maxHp();hpDraw()}sfx("level");coinDraw();lvlDraw();save();showTalents();const n=B.querySelector(`[data-tl="${t.id}"]`);const nd=(n||B).closest?(n?n.closest(".tnode"):null):null;if(nd)nd.classList.add("pop")});
 const rb=$("tReset");rb.onclick=()=>{if(!talSpent()||S.coins<300)return;if(!confirm("Alle Talentpunkte zurückholen und neu verteilen? Die Münzen für die Talente gibt es nicht zurück."))return;S.coins-=300;S.tal={};F.hp=Math.min(F.hp,maxHp());hpDraw();coinDraw();lvlDraw();save();showTalents()}}
const crP=id=>Math.round(CRATES[id].c*(1-TL("kiste")*.05));
// Alter Spielstand: Erfahrung aus bisherigen Fängen nachtragen
if(S.xp==null){S.xp=Math.round((S.flies|0)*1.6+secCount()*40+Object.keys(S.mis||{}).length*30)}
{const e=$("lvl");if(e){e.onclick=()=>{if(started&&!ovOpen){sfx("beep");showTalents()}};lvlDraw()}}

// ================= Kampf-Arena: endlose Wellen + limitierte Relikte =================
const ARN={x:1000,y:1000,rx:560,ry:400};
const AR={mode:"ar",on:false,w:0,st:"",t:0,q:[],mobs:[],shots:[],drops:[],kills:0,coins:0,loot:[],spT:0,hitT:0,fl:0};
const ARGATE=[[0,-1],[1,0],[0,1],[-1,0],[.72,-.72],[-.72,-.72],[.72,.72],[-.72,.72]];
const ARPIL=[];for(let i=0;i<14;i++){const a=i/14*TAU+.11;ARPIL.push({x:ARN.x+Math.cos(a)*(ARN.rx+34),y:ARN.y+Math.sin(a)*(ARN.ry+26),a})}
const arIn=(x,y,m)=>((x-ARN.x)/(ARN.rx-(m||0)))**2+((y-ARN.y)/(ARN.ry-(m||0)))**2<1;
// ---------- Gegnerarten ----------
const MOB={kaefer:{n:"Panzerkäfer",hp:2,sp:88,r:20,c:"#6a4ab0",c2:"#3a2470",fly:0,v:2},
 wespe:{n:"Stachelwespe",hp:1.4,sp:150,r:16,c:"#ffcf3a",c2:"#2a1a0e",fly:1,v:2},
 spinne:{n:"Springspinne",hp:3,sp:70,r:20,c:"#3a3a48",c2:"#ff5a4a",fly:0,v:3},
 schnecke:{n:"Panzerschnecke",hp:8,sp:38,r:26,c:"#d89a5a",c2:"#8ac06a",fly:0,v:5},
 hornisse:{n:"Feuerhornisse",hp:4,sp:105,r:18,c:"#ff7a2a",c2:"#2a1a0e",fly:1,v:4},
 koenig:{n:"Käferkönig",hp:22,sp:72,r:46,c:"#2a8a6a",c2:"#14503c",fly:0,v:30,boss:1},
 fleder:{n:"Gruftfledermaus",hp:1.6,sp:160,r:17,c:"#6a5a80",c2:"#2a1a3a",fly:1,v:3},geist:{n:"Irrlicht",hp:3.2,sp:58,r:20,c:"#bfe8ff",c2:"#5a8aba",fly:1,v:4},
 gruft:{n:"Gruftkönig",hp:24,sp:70,r:48,c:"#7a5ac0",c2:"#2a1a5a",fly:0,v:40,boss:1}};
const arHpK=w=>1+(w-1)*.09+Math.max(0,w-15)*.05+Math.max(0,w-30)*.1;
const arSpK=w=>1+Math.min(.55,w*.016);
function arQueue(w){if(AR.mode==="dg")return dgQueue(w);if(AR.mode==="wg")return wgQueue(w);const q=[],n=Math.min(48,4+Math.floor(w*1.45));const pool=[["kaefer",10]];if(w>=2)pool.push(["wespe",7]);if(w>=4)pool.push(["spinne",6]);if(w>=6)pool.push(["schnecke",3+w*.1]);if(w>=10)pool.push(["hornisse",3+w*.12]);
 let sum=0;for(const p of pool)sum+=p[1];for(let i=0;i<n;i++){let r=Math.random()*sum;for(const p of pool){r-=p[1];if(r<=0){q.push(p[0]);break}}}
 if(w%5===0){q.splice(Math.floor(q.length/3),0,"koenig");if(w>=20)q.push("koenig")}return q}
function arSpawn(k){const gs=ARGATE.filter(g=>Math.hypot(ARN.x+g[0]*ARN.rx-F.x,ARN.y+g[1]*ARN.ry-F.y)>380),G2=gs.length?gs:ARGATE,g=G2[Math.floor(Math.random()*G2.length)],d=MOB[k],w=AR.w,hk=arHpK(w)*(d.boss?1+w*.02:1);
 const m={k:d.bk||k,d,x:ARN.x+g[0]*(ARN.rx-30),y:ARN.y+g[1]*(ARN.ry-30),z:d.fly?34:0,hp:Math.round(d.hp*hk*10)/10,max:0,sp:d.sp*arSpK(w),r:d.r,ph:Math.random()*9,t:1+Math.random()*1.5,st:"go",vx:0,vy:0,face:1,hitFl:0,slow:0,burn:0,poi:0,ent:.5,gold:Math.random()<(d.boss?0:.04)};
 if(m.gold){m.hp*=1.5;m.sp*=1.15}m.max=m.hp;AR.mobs.push(m);pop(m.x,m.y,"#c8a0ff",10,120)}
// ---------- Relikte (limitiert: nur heute / nur diese Woche) ----------
function wkKey(d){d=d||new Date();const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const dn=(t.getUTCDay()+6)%7;t.setUTCDate(t.getUTCDate()-dn+3);const y=t.getUTCFullYear(),w1=new Date(Date.UTC(y,0,4));return y+"-W"+(1+Math.round(((t-w1)/864e5-3+((w1.getUTCDay()+6)%7))/7))}
function wkEnd(){const d=new Date(),dn=(d.getDay()+6)%7,e=new Date(d.getFullYear(),d.getMonth(),d.getDate()+(6-dn));return e.getDate()+"."+(e.getMonth()+1)+"."}
function sRnd(str){let s=7;for(const c of str)s=(s*131+c.charCodeAt(0))|0;return()=>{s=(s*1103515245+12345)|0;return((s>>>8)&65535)/65536}}
const REL_EL=[{id:"blitz",n:"Donner",c:"#ffe14a",c2:"#8a6a00",d:"Treffer springen auf 2 weitere Gegner über"},{id:"glut",n:"Glut",c:"#ff7a3c",c2:"#8a2a00",d:"Gegner brennen 3 s nach"},
 {id:"frost",n:"Frost",c:"#8fe0ff",c2:"#1a5a8a",d:"Gegner werden 2 s stark verlangsamt"},{id:"gift",n:"Gift",c:"#9aff5a",c2:"#2a6a10",d:"Gift frisst sich 4 s durch den Panzer"},
 {id:"sonne",n:"Sonnen",c:"#ffd06a",c2:"#a05a00",d:"25 % Chance auf dreifachen Schaden"},{id:"schatten",n:"Schatten",c:"#b48aff",c2:"#2a1a5a",d:"Jeder 12. Treffer heilt ein Herz"},
 {id:"sturm",n:"Sturm",c:"#bfefff",c2:"#3a6a8a",d:"Treffer schleudern Gegner weit zurück"},{id:"kristall",n:"Kristall",c:"#ff9af0",c2:"#7a2a8a",d:"Jeder 4. Treffer zersplittert und trifft alle in der Nähe"}];
const REL_SUF=["zunge","peitsche","schnapper","lasso","stachel"],REL_AM=[{id:"herz",n:"Herz-Amulett",d:h=>"+"+h+" Herz"+(h>1?"en":"")+" (Arena und Welt)"},{id:"gier",n:"Goldener Talisman",d:h=>"+"+h+" % Münzen überall"},{id:"weite",n:"Fernrohr-Amulett",d:h=>"+"+h+" % Zungen-Reichweite"},{id:"wind",n:"Wind-Anhänger",d:h=>"+"+h+" % Lauftempo"}];
function relGen(kind,key){const r=sRnd(kind+key),wk=kind==="w",el=REL_EL[Math.floor(r()*REL_EL.length)];
 if(r()<.62){const suf=REL_SUF[Math.floor(r()*REL_SUF.length)],dmg=wk?Math.round(70+r()*40):Math.round(35+r()*25);return{id:kind+"-"+key,t:"w",el:el.id,n:el.n+suf,c:el.c,c2:el.c2,dmg,coin:wk?10:5,wk,key,d:"+"+dmg+" % Arena-Schaden · "+el.d+" · +"+(wk?10:5)+" % Münzen"}}
 const am=REL_AM[Math.floor(r()*REL_AM.length)],h=am.id==="herz"?(wk?2:1):am.id==="gier"?(wk?25:12):am.id==="weite"?(wk?25:12):(wk?18:10);return{id:kind+"-"+key,t:"a",am:am.id,n:el.n+"-"+am.n,c:el.c,c2:el.c2,h,wk,key,d:am.d(h)}}
const relDay=()=>relGen("d",today()),relWeek=()=>relGen("w",wkKey());
const relW=()=>S.rel&&S.relW&&S.rel[S.relW]||null,relA=()=>S.rel&&S.relA&&S.rel[S.relA]||null;
function relHp(){const a=relA();return(a&&a.am==="herz"?a.h:0)+armStat("hp")}
function relCoin(){let k=1;const w=relW(),a=relA();if(w)k+=w.coin/100;if(a&&a.am==="gier")k+=a.h/100;return k+armStat("coin")/100}
function relTR(){const a=relA();return(a&&a.am==="weite"?1+a.h/100:1)*(1+armStat("tr")/100)}
function relSpd(){const a=relA();return(a&&a.am==="wind"?1+a.h/100:1)*(1+armStat("spd")/100)}
// Chancen pro geschaffter Welle (sehr selten)
const relPD=w=>w<15?0:Math.min(.012,.0012+(w-15)*.00035)*(w%5===0?2:1);
const relPW=w=>w<25?0:Math.min(.006,.0006+(w-25)*.00025)*(w%5===0?2:1);
let relU=0;function relSvg(r,sz){const u="rl"+(++relU),s=sz||46;const star=r.wk?`<path d="M32 3l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6L24 10l6-1z" fill="#fff6c8" stroke="${INK}" stroke-width="1.6"/>`:"";
 const inner=r.t==="w"?`<path d="M20 44c4-14 10-22 18-26 4-2 8 0 7 4-1 3-5 4-8 7-5 5-8 10-10 16" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M20 44c4-14 10-22 18-26 4-2 8 0 7 4-1 3-5 4-8 7-5 5-8 10-10 16" fill="none" stroke="#ff8aa8" stroke-width="4" stroke-linecap="round"/><circle cx="43" cy="20" r="5" fill="#ff5a7a" stroke="${INK}" stroke-width="2"/>`
  :`<path d="M32 16c-6-9-18-3-14 6 2 6 14 14 14 14s12-8 14-14c4-9-8-15-14-6z" fill="${r.c}" stroke="${INK}" stroke-width="2.4"/><path d="M24 20c1-3 4-4 6-2" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/><path d="M32 36v10" stroke="${INK}" stroke-width="2.4"/><circle cx="32" cy="48" r="3" fill="#ffd75a" stroke="${INK}" stroke-width="1.8"/>`;
 return`<svg viewBox="0 0 64 64" width="${s}" height="${s}"><defs><radialGradient id="${u}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${r.c}"/><stop offset="1" stop-color="${r.c2}"/></radialGradient></defs>
 <circle cx="32" cy="34" r="27" fill="${r.c}" opacity=".25"/><path d="M32 6l22 12v26L32 58 10 44V18z" fill="url(#${u})" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M32 11l17 9.5v21L32 52 15 41.5v-21z" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="1.6"/>${inner}${star}</svg>`}
// ---------- Start / Ende ----------
function arBar(){let e=$("arb");if(!e){e=document.createElement("div");e.id="arb";e.className="pan";document.body.appendChild(e);const b=document.createElement("button");b.id="arX";b.className="pan";b.textContent="Aufgeben";document.body.appendChild(b);b.onclick=()=>{if(AR.on&&confirm((AR.mode==="dg"?"Verlies":"Arena")+" verlassen? Deine Beute behältst du."))arEnd("quit")}}
 const x=$("arX");if(!AR.on){e.style.display="none";x.style.display="none";return}e.style.display="flex";x.style.display="block";const left=AR.q.length+AR.mobs.length,bo=AR.mobs.find(m=>m.d.boss);
 const dg=AR.mode==="dg";const h=AR.mode==="wg"?wgBarH(bo,left):`${dg?IC("key"):IC("fist")}<div><div class="bn">${dg?"Ebene":"Welle"} ${AR.w}${AR.w%5===0?" · BOSS":""}</div><div class="bs">${AR.st==="loot"?"Truhe öffnen, dann tiefer oder raus":AR.st==="pause"?"Durchatmen …":left+" Gegner übrig"} · Rekord ${dg?S.dgB|0:S.arB|0}</div>${bo?`<div class="bh"><i style="width:${bo.hp/bo.max*100}%"></i></div>`:""}</div>`;if(e._h!==h){e._h=h;e.innerHTML=h}}
function arenaStart(mode){if(AR.on||BOSS.on||RACE.on)return;closeOv();scene="arena";const dg=mode==="dg";Object.assign(AR,{mode:dg?"dg":"ar",on:true,w:0,st:"pause",t:2.2,q:[],mobs:[],shots:[],drops:[],kills:0,coins:0,loot:[],hitN:0,ch:null,stair:null,exit:null,nag:0});
 F.x=ARN.x;F.y=ARN.y+40;F.vx=F.vy=F.z=F.vz=0;F.air=false;F.tng=null;F.dir="u";F.hp=maxHp();F.inv=1;hpDraw();camX=F.x-VW/2;camY=F.y-VH/2;if(dg)S.dgN=(S.dgN|0)+1;else S.arN=(S.arN|0)+1;
 sfx("clack");sfx("fanfare");shake=6;musicZone(true);fightCls();arBar();banner(dg?"Gruft der Ahnen":"Arena",dg?"Jede Ebene birgt eine Truhe!":"Überlebe so viele Wellen wie möglich!",dg?"key":"fist");nearSet(null);save()}
function arEnd(why){if(!AR.on)return;if(AR.mode==="wg")return wgEnd(why);AR.on=false;const dg=AR.mode==="dg",w=AR.st==="pause"||AR.st==="loot"?AR.w:AR.w-1,rec=dg?w>(S.dgR|0):w>(S.arB|0);if(dg){if(rec)S.dgR=w;S.dgB=Math.max(S.dgB|0,w)}else if(rec)S.arB=w;S.arK=(S.arK|0)+AR.kills;
 scene="world";const b=bld(dg?"verlies":"arena");F.x=b.x;F.y=b.y+70;F.vx=F.vy=F.z=0;F.air=false;F.tng=null;F.dir="d";F.hp=maxHp();F.inv=1.5;hpDraw();camX=F.x-VW/2;camY=F.y-VH/2;AR.mobs=[];AR.shots=[];AR.drops=[];AR.ch=AR.stair=AR.exit=null;
 fightCls();arBar();musicZone(true);coinDraw();save();
 let h=`<h2>${dg?IC("key"):IC("fist")} ${why==="exit"?"Zurück ans Tageslicht":why==="quit"?(dg?"Verlies":"Arena")+" verlassen":"Besiegt!"}</h2><div class="sub">${rec?"<b>Neuer Rekord!</b> ":""}Du hast <b>${Math.max(0,w)} ${dg?(w===1?"Ebene":"Ebenen"):(w===1?"Welle":"Wellen")}</b> geschafft.</div>
 <div class="card"><div class="ic">${IC("beetle")}</div><div class="b"><div class="t">${AR.kills} Gegner besiegt</div><div class="d">Rekord: ${dg?"Ebene "+(S.dgB|0):"Welle "+(S.arB|0)}</div></div></div><div class="card"><div class="ic">${IC("coin")}</div><div class="b"><div class="t">+${AR.coins} Münzen</div></div></div>`;
 for(const l of AR.loot)h+=`<div class="card"><div class="ic">${l.img||l.svg||IC(l.ic)}</div><div class="b"><div class="t" style="color:${l.col||"inherit"}">${l.t}</div>${l.d?`<div class="d">${l.d}</div>`:""}</div></div>`;
 h+=`<button class="buy" id="arAg" style="width:100%;margin-top:8px">Nochmal!</button>`;setTimeout(()=>{openOv(h);const b2=$("arAg");if(b2)b2.onclick=()=>{closeOv();arenaStart(dg?"dg":"ar")}},why==="quit"||why==="exit"?50:900)}
function arWaveClear(){if(AR.mode==="dg")return dgClear();if(AR.mode==="wg")return wgClear();const w=AR.w,bon=6*w+(w%5===0?40+w*4:0);S.coins+=bon;AR.coins+=bon;floatTxt(F.x,F.y-90,"Welle "+w+" geschafft! +"+bon,"#ffd75a");sfx("level");
 if(w%2===0&&F.hp<maxHp()){F.hp++;hpDraw();floatTxt(F.x,F.y-120,"+1 Herz","#ff86a8")}
 if(w>(S.arB|0)&&w%5===0)banner("Neuer Rekord!","Welle "+w,"trophy");
 const ms={10:"silber",20:"gold",30:"kristall",40:"mythisch",50:"mythisch",60:"mythisch"}[w];if(ms){const cr=CRATES[ms],g=grant(pickW(cr.L),cr.r);AR.loot.push({ic:g.ic,t:g.t,d:cr.n+" für Welle "+w,col:RAR[g.r][1]});banner(cr.n+"!",g.t,"chest");sfx("treasure")}
 // limitierte Relikte
 for(const [p,g] of [[relPD(w),relDay],[relPW(w),relWeek]]){if(!p)continue;const r=g();if(S.rel&&S.rel[r.id])continue;if(Math.random()<p){S.rel=S.rel||{};S.rel[r.id]=r;if(r.t==="w"&&!S.relW)S.relW=r.id;if(r.t==="a"&&!S.relA){S.relA=r.id;hpDraw()}
   AR.loot.push({svg:relSvg(r,40),t:"LIMITIERT: "+r.n,d:r.d,col:r.c});banner(r.wk?"WOCHEN-RELIKT!":"TAGES-RELIKT!",r.n+" – gibt es nie wieder!","trophy");sfx("fanfare");shake=12;
   for(let i=0;i<60;i++){const a=Math.random()*TAU;PT.push({x:F.x,y:F.y,z:40,vx:Math.cos(a)*300,vy:Math.sin(a)*200,vz:250+Math.random()*250,t:1.4+Math.random()*.6,c:i%2?r.c:"#ffffff",r:3+Math.random()*3})}}}
 AR.st="pause";AR.t=3.2;save();coinDraw()}
// ---------- Kampf ----------
function arDmg(){let d=1;const e=WE();if(e==="drache")d*=1.8;else if(e==="stern")d*=1.3;else if(e)d*=1.15;const r=relW();if(r)d*=1+r.dmg/100;return d*(1+armStat("dmg")/100)*(1+.06*jwN())}
function mobHurt(m,dmg,kx,ky,silent){if(m.hp<=0)return;m.hp-=dmg;m.hitFl=.15;const kb=m.d.boss?40:(relW()&&relW().el==="sturm"?420:200);const L=Math.hypot(kx,ky)||1;m.vx+=kx/L*kb;m.vy+=ky/L*kb;
 if(!silent){floatTxt(m.x,m.y-m.z-m.r-14,(dmg>=10?Math.round(dmg):Math.round(dmg*10)/10).toString().replace(".",","),dmg>arDmg()*1.5?"#ff6a5a":"#ffffff");pop(m.x,m.y-m.z,m.d.c,6,120)}
 if(m.hp<=0){AR.kills++;const v=Math.round((m.d.v+Math.floor(AR.w/3))*(m.gold?5:1)*relCoin());S.coins+=v;AR.coins+=v;floatTxt(m.x,m.y-m.z-30,"+"+v,"#ffd75a");pop(m.x,m.y-m.z,m.d.c,m.d.boss?40:14,m.d.boss?320:180);pop(m.x,m.y-m.z,"#ffffff",6,90);sfx(m.d.boss?"fanfare":"bossHit");shake=Math.max(shake,m.d.boss?14:3);xpAdd(m.d.boss?20:1);
  if(m.d.boss)RIP.push({x:m.x,y:m.y,t:0});if(Math.random()<(m.d.boss?1:.06))AR.drops.push({x:m.x,y:m.y,t:12,k:"herz"});coinDraw()}}
function arHit(t,tx,ty){for(const m of AR.mobs){if(m.hp<=0||m.ent>0)continue;if(Math.hypot(m.x-tx,m.y-m.z-m.r*.3-ty)<m.r*1.4+14){t.st=2;let d=arDmg();const r=relW();AR.hitN++;
  if(r&&r.el==="sonne"&&Math.random()<.25)d*=3;if(Math.random()<TL("krit")*.04)d*=3;mobHurt(m,d,m.x-F.x,m.y-F.y);sfx("bossHit");
  const e=WE();if(e==="frost")m.slow=Math.max(m.slow,1.2);
  if(r){if(r.el==="glut")m.burn=3;else if(r.el==="frost")m.slow=2;else if(r.el==="gift")m.poi=4;else if(r.el==="schatten"&&AR.hitN%12===0&&F.hp<maxHp()){F.hp++;hpDraw();floatTxt(F.x,F.y-80,"+1 Herz","#b48aff")}
   const chain=r.el==="blitz"?2:0,nova=r.el==="kristall"&&AR.hitN%4===0;
   if(chain||e==="blitz"){let n=0;for(const o of AR.mobs){if(o===m||o.hp<=0||n>=(chain||1))continue;if(Math.hypot(o.x-m.x,o.y-m.y)<260){ZAP.push({a:[m.x,m.y-m.z],b:[o.x,o.y-o.z],t:.35});mobHurt(o,d*.6,o.x-m.x,o.y-m.y);n++}}}
   if(nova){vfx("ring",m.x,m.y-m.z,{c:r.c,r0:20,r1:150,w:7});for(const o of AR.mobs)if(o!==m&&o.hp>0&&Math.hypot(o.x-m.x,o.y-m.y)<150)mobHurt(o,d*.7,o.x-m.x,o.y-m.y)}}
  else if(e==="blitz"){let n=0;for(const o of AR.mobs){if(o===m||o.hp<=0||n>=1)continue;if(Math.hypot(o.x-m.x,o.y-m.y)<220){ZAP.push({a:[m.x,m.y-m.z],b:[o.x,o.y-o.z],t:.35});mobHurt(o,d*.5,o.x-m.x,o.y-m.y);n++}}}
  return true}}return false}
function arStep(dt){if(!AR.on)return;AR.fl=Math.max(0,AR.fl-dt);
 if(AR.mode==="wg")wgStep(dt);if(AR.st==="loot")dgStep(dt);
 else if(AR.st==="pause"){AR.t-=dt;if(AR.t<=0){AR.w++;AR.q=arQueue(AR.w);AR.st="fight";AR.spT=.4;const dg=AR.mode==="dg";if(AR.mode==="wg")wgBanner();else banner((dg?"Ebene ":"Welle ")+AR.w,AR.w%5===0?(dg?"Der Gruftkönig erwacht!":"Ein Boss kommt!"):AR.q.length+" Gegner",dg?"key":"fist");sfx(AR.w%5===0?"boss":"beep")}}
 else if(AR.st!=="won"){AR.spT-=dt;const alive=AR.mobs.filter(m=>m.hp>0).length;if(AR.q.length&&AR.spT<=0&&alive<Math.min(16,6+AR.w)){arSpawn(AR.q.shift());AR.spT=Math.max(.25,.85-AR.w*.015)}
  if(!AR.q.length&&!AR.mobs.some(m=>m.hp>0))arWaveClear()}
 for(const m of AR.mobs){if(m.hp<=0)continue;m.ph+=dt;m.hitFl=Math.max(0,m.hitFl-dt);m.ent=Math.max(0,m.ent-dt);
  if(m.burn>0){m.burn-=dt;if(Math.floor(m.burn*2)!==Math.floor((m.burn+dt)*2)){mobHurt(m,arDmg()*.35,0,0,1);pop(m.x,m.y-m.z,"#ff7a3c",3,60)}}
  if(m.poi>0){m.poi-=dt;if(Math.floor(m.poi)!==Math.floor(m.poi+dt)){mobHurt(m,arDmg()*.5,0,0,1);pop(m.x,m.y-m.z,"#9aff5a",4,60)}}
  if(m.hp<=0)continue;const sl=m.slow>0?.4:1;m.slow=Math.max(0,m.slow-dt);
  const dx=F.x-m.x,dy=F.y-m.y,d=Math.hypot(dx,dy)||1;let sp=m.sp*sl,tx=dx/d,ty=dy/d;m.t-=dt;
  if(m.k==="wespe"){const s=Math.sin(m.ph*4)*.7;tx=tx-ty*s;ty=ty+dx/d*s;m.z=34+Math.sin(m.ph*6)*6}
  else if(m.k==="hornisse"){m.z=40+Math.sin(m.ph*5)*6;if(d<230){tx=-tx;ty=-ty}else if(d<300){tx=-ty;ty=dx/d}if(m.t<=0&&d<520){m.t=3-Math.min(1.2,AR.w*.02);const a=Math.atan2(dy,dx);const ns=AR.w>=25?3:1;for(let k=0;k<ns;k++){const aa=a+(k-(ns-1)/2)*.25;AR.shots.push({x:m.x,y:m.y-m.z,vx:Math.cos(aa)*215,vy:Math.sin(aa)*215,t:3})}sfx("whoosh")}}
  else if(m.k==="spinne"){if(m.st==="go"&&m.t<=0&&d<340){m.st="leap";m.t=.42;m.jx=tx*420;m.jy=ty*420;sfx("jump")}if(m.st==="leap"){sp=0;m.x+=m.jx*dt*sl;m.y+=m.jy*dt*sl;m.z=Math.sin((1-m.t/.42)*Math.PI)*46;if(m.t<=0){m.st="go";m.t=1.3+Math.random();m.z=0}}}
  else if(m.k==="fleder"){const s=Math.sin(m.ph*5)*.95;tx=tx-ty*s;ty=ty+dx/d*s;m.z=30+Math.sin(m.ph*9)*10}
  else if(m.k==="geist"){m.z=26+Math.sin(m.ph*2)*8;if(m.t<=0){m.t=3+Math.random()*1.5;if(d<520){const a=Math.random()*TAU,nx=F.x+Math.cos(a)*180,ny=F.y+Math.sin(a)*130;if(arIn(nx,ny,40)){pop(m.x,m.y-m.z,"#bfe8ff",10,90);m.x=nx;m.y=ny;m.ent=.45;pop(nx,ny-m.z,"#bfe8ff",12,100);sfx("whoosh")}}}}
  else if(m.k==="koenig"||m.k==="gruft"){if(m.st==="go"&&m.t<=0){m.st="aim";m.t=1.05;m.ax=tx;m.ay=ty;sfx("clack")}else if(m.st==="aim"){sp=0;if(m.t<=0){m.st="dash";m.t=.6;shake=6}}else if(m.st==="dash"){sp=480*sl;tx=m.ax;ty=m.ay;if(m.t<=0){m.st="go";m.t=2.6+Math.random();if(AR.w>=10&&AR.mobs.filter(o=>o.hp>0).length<14)for(let k=0;k<(AR.w>=20?3:2);k++){AR.q.unshift(m.k==="gruft"?"fleder":"kaefer")}}}}
  m.x+=(tx*sp+m.vx)*dt;m.y+=(ty*sp+m.vy)*dt;m.vx*=Math.pow(.02,dt);m.vy*=Math.pow(.02,dt);if(Math.abs(tx)>.1)m.face=tx<0?-1:1;
  if(!arIn(m.x,m.y,m.r)){const a=Math.atan2((m.y-ARN.y)/ARN.ry,(m.x-ARN.x)/ARN.rx);m.x=ARN.x+Math.cos(a)*(ARN.rx-m.r-1);m.y=ARN.y+Math.sin(a)*(ARN.ry-m.r-1)}
  // Gegner schieben sich auseinander
  for(const o of AR.mobs){if(o===m||o.hp<=0)continue;const ex=m.x-o.x,ey=m.y-o.y,ed=Math.hypot(ex,ey),mr=(m.r+o.r)*.8;if(ed<mr&&ed>.01){m.x+=ex/ed*(mr-ed)*.5;m.y+=ey/ed*(mr-ed)*.5}}
  if(m.ent<=0&&d<m.r*1.3+12&&(m.d.fly?F.z<70:F.z<26)){hurt(F.x-m.x,F.y-m.y);if(!AR.on)return;F.inv=Math.max(F.inv,2)}}
 for(let i=AR.mobs.length-1;i>=0;i--)if(AR.mobs[i].hp<=0)AR.mobs.splice(i,1);
 for(let i=AR.shots.length-1;i>=0;i--){const s=AR.shots[i];s.x+=s.vx*dt;s.y+=s.vy*dt;s.t-=dt;if(Math.random()<.4)pk({x:s.x,y:s.y,z:0,vx:0,vy:0,vz:0,t:.3,c:"#ffb04a",r:2.5,fl:1});
  if(Math.hypot(s.x-F.x,s.y-(F.y-20-F.z))<18){AR.shots.splice(i,1);hurt(s.vx,s.vy);if(!AR.on)return;F.inv=Math.max(F.inv,2);continue}if(s.t<=0||!arIn(s.x,s.y,-40))AR.shots.splice(i,1)}
 for(let i=AR.drops.length-1;i>=0;i--){const p=AR.drops[i];p.t-=dt;if(Math.hypot(p.x-F.x,p.y-F.y)<34){if(F.hp<maxHp()){F.hp++;hpDraw()}floatTxt(F.x,F.y-80,"+1 Herz","#ff86a8");sfx("coin");pop(p.x,p.y,"#ff86a8",12);AR.drops.splice(i,1);continue}if(p.t<=0)AR.drops.splice(i,1)}
 arBar()}
// ---------- Zeichnen ----------
let arFloor=null;function arFloorC(){if(arFloor)return arFloor;const pad=150,w=ARN.rx*2+pad*2,h=ARN.ry*2+pad*2,c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d"),cx=w/2,cy=h/2;
 // Tribünen-Rand
 x.fillStyle="#2a2230";x.fillRect(0,0,w,h);for(let k=0;k<5;k++){x.fillStyle=k%2?"#4a3a44":"#56444c";x.beginPath();x.ellipse(cx,cy,ARN.rx+140-k*20,ARN.ry+120-k*18,0,0,TAU);x.fill()}
 for(let i=0;i<260;i++){const a=hash(i)*TAU,rr=1.08+hash(i+3)*.18;x.fillStyle=["#ff8aa8","#ffd75a","#8fe0ff","#9ad86a","#e6d6ff"][i%5];x.globalAlpha=.55;x.beginPath();x.arc(cx+Math.cos(a)*ARN.rx*rr,cy+Math.sin(a)*ARN.ry*rr,3+hash(i+7)*2,0,TAU);x.fill()}x.globalAlpha=1;
 // Mauer
 x.fillStyle="#7a6a62";x.beginPath();x.ellipse(cx,cy,ARN.rx+26,ARN.ry+24,0,0,TAU);x.fill();x.lineWidth=5;x.strokeStyle=INK;x.stroke();
 // Sandboden
 const g=x.createRadialGradient(cx,cy-40,40,cx,cy,ARN.rx);g.addColorStop(0,"#f0dcaa");g.addColorStop(.7,"#dcc088");g.addColorStop(1,"#b89a64");x.fillStyle=g;x.beginPath();x.ellipse(cx,cy,ARN.rx,ARN.ry,0,0,TAU);x.fill();x.lineWidth=4;x.stroke();
 x.save();x.beginPath();x.ellipse(cx,cy,ARN.rx,ARN.ry,0,0,TAU);x.clip();for(let i=0;i<700;i++){x.fillStyle=hash(i*3)<.5?"rgba(120,90,50,.18)":"rgba(255,250,230,.22)";x.beginPath();x.ellipse(cx+(hash(i)-.5)*ARN.rx*2,cy+(hash(i+1)-.5)*ARN.ry*2,1+hash(i+2)*3,1+hash(i+5)*2,0,0,TAU);x.fill()}
 x.strokeStyle="rgba(120,80,40,.28)";x.lineWidth=3;for(const k of[.35,.7]){x.beginPath();x.ellipse(cx,cy,ARN.rx*k,ARN.ry*k,0,0,TAU);x.stroke()}
 x.fillStyle="rgba(180,40,60,.2)";x.beginPath();x.ellipse(cx,cy,64,46,0,0,TAU);x.fill();x.restore();
 // Tore
 for(const[gx,gy]of ARGATE.slice(0,4)){const px=cx+gx*(ARN.rx+12),py=cy+gy*(ARN.ry+10);x.fillStyle="#1a1218";x.beginPath();x.ellipse(px,py,gy?44:24,gy?22:40,0,0,TAU);x.fill();x.lineWidth=4;x.strokeStyle=INK;x.stroke();x.strokeStyle="#8a7a6a";x.lineWidth=3;for(let k=-2;k<=2;k++){x.beginPath();if(gy){x.moveTo(px+k*14,py-18);x.lineTo(px+k*14,py+18)}else{x.moveTo(px-20,py+k*13);x.lineTo(px+20,py+k*13)}x.stroke()}}
 arFloor={c,pad};return arFloor}
function drawArenaMob(m){if(m.d.gid&&!m.pv)wgAura(m);const d=m.d,s=m.r/20*1.45;X.save();X.translate(m.x,m.y-m.z);X.scale(m.face*s,s);const wob=Math.sin(m.ph*14)*.5+.5;
 if(m.k==="fleder"){const fl=Math.sin(m.ph*18);X.fillStyle=m.gold?"#ffd75a":d.c;ink(2.2);for(const sd of[-1,1]){X.beginPath();X.moveTo(-2,0);X.quadraticCurveTo(-6,sd*(14+fl*8),-18,sd*(18+fl*10));X.lineTo(-12,sd*(10+fl*5));X.lineTo(-20,sd*(8+fl*3));X.quadraticCurveTo(-10,sd*4,-2,0);X.fill();X.stroke()}
  X.fillStyle=d.c2;X.beginPath();X.ellipse(0,0,11,8,0,0,TAU);X.fill();X.stroke();X.beginPath();X.arc(10,0,6,0,TAU);X.fill();X.stroke();X.fillStyle=d.c2;X.beginPath();X.moveTo(9,-5);X.lineTo(11,-11);X.lineTo(14,-4);X.moveTo(9,5);X.lineTo(11,11);X.lineTo(14,4);X.fill();X.fillStyle="#ff5a6a";X.beginPath();X.arc(13,-2,1.6,0,TAU);X.arc(13,2,1.6,0,TAU);X.fill()}
 else if(m.k==="geist"){X.globalAlpha*=.82+.18*Math.sin(m.ph*3);const g=X.createRadialGradient(0,0,2,0,0,28);g.addColorStop(0,"rgba(255,255,255,.95)");g.addColorStop(.5,"rgba(190,232,255,.6)");g.addColorStop(1,"rgba(190,232,255,0)");X.fillStyle=g;X.beginPath();X.arc(0,0,28,0,TAU);X.fill();
  X.fillStyle=m.gold?"#ffe9a0":"#e8f8ff";ink(2);X.beginPath();X.moveTo(-14,-2);X.quadraticCurveTo(-12,-18,2,-18);X.quadraticCurveTo(16,-16,14,0);X.quadraticCurveTo(14,10,10,14);for(let k=0;k<4;k++){const xx=10-k*7;X.quadraticCurveTo(xx-2,10+Math.sin(m.ph*8+k)*3,xx-7,14)}X.quadraticCurveTo(-16,8,-14,-2);X.closePath();X.fill();X.stroke();X.fillStyle="#2a3a5a";X.beginPath();X.ellipse(4,-6,2.4,3.4,0,0,TAU);X.ellipse(10,-6,2.4,3.4,0,0,TAU);X.fill()}
 else if(m.k==="kaefer"||m.k==="koenig"||m.k==="gruft"){for(let k=-1;k<=1;k++)for(const sd of[-1,1]){X.strokeStyle=INK;X.lineWidth=2.4;X.beginPath();X.moveTo(k*8,sd*6);X.lineTo(k*8+(sd*2+Math.sin(m.ph*14+k)*4),sd*16);X.stroke()}
  X.fillStyle=d.c2;ink(2.5);X.beginPath();X.ellipse(15,0,8,8,0,0,TAU);X.fill();X.stroke();X.beginPath();X.moveTo(20,-4);X.quadraticCurveTo(28,-12,32,-8);X.moveTo(20,4);X.quadraticCurveTo(28,12,32,8);X.stroke();
  const g=X.createLinearGradient(0,-16,0,16);g.addColorStop(0,mixHex(d.c,"#ffffff",.35));g.addColorStop(1,d.c2);X.fillStyle=m.gold?"#ffd75a":g;X.beginPath();X.ellipse(-2,0,18,14,0,0,TAU);X.fill();ink(3);X.stroke();X.beginPath();X.moveTo(-20,0);X.lineTo(14,0);X.stroke();
  X.fillStyle="rgba(255,255,255,.55)";X.beginPath();X.ellipse(-6,-6,8,3,-.2,0,TAU);X.fill();X.fillStyle="#fff";X.beginPath();X.arc(18,-3,2.4,0,TAU);X.arc(18,3,2.4,0,TAU);X.fill();
  if(m.k==="koenig"||m.k==="gruft"){X.fillStyle=m.k==="gruft"?"#c8b8ff":"#ffd75a";ink(2);X.beginPath();X.moveTo(-8,-12);X.lineTo(-6,-22);X.lineTo(-1,-15);X.lineTo(3,-24);X.lineTo(6,-15);X.lineTo(11,-22);X.lineTo(10,-12);X.closePath();X.fill();X.stroke();if(m.st==="aim"){X.restore();X.save();X.strokeStyle="rgba(255,60,60,"+(.35+.3*Math.sin(T*30))+")";X.lineWidth=m.r*1.2;X.beginPath();X.moveTo(m.x,m.y);X.lineTo(m.x+m.ax*420,m.y+m.ay*420);X.stroke()}}}
 else if(m.k==="wespe"||m.k==="hornisse"){X.fillStyle="rgba(220,240,255,.75)";ink(1.6);for(const sd of[-1,1]){X.beginPath();X.ellipse(-2,sd*(9+wob*3),11,5,sd*.5,0,TAU);X.fill();X.stroke()}
  const g=X.createLinearGradient(-16,0,16,0);g.addColorStop(0,d.c);g.addColorStop(1,mixHex(d.c,"#ffffff",.3));X.fillStyle=m.gold?"#ffd75a":g;ink(2.5);X.beginPath();X.ellipse(-4,0,14,8,0,0,TAU);X.fill();X.stroke();X.fillStyle=d.c2;for(const k of[-10,-3])X.fillRect(k,-7,3.5,14);
  X.beginPath();X.moveTo(-17,0);X.lineTo(-26,0);X.stroke();X.fillStyle=d.c2;X.beginPath();X.arc(12,0,7,0,TAU);X.fill();X.stroke();X.fillStyle="#ff4a3a";X.beginPath();X.arc(14,-3,2.4,0,TAU);X.arc(14,3,2.4,0,TAU);X.fill();
  if(m.k==="hornisse"){X.fillStyle="rgba(255,120,40,.35)";X.beginPath();X.arc(-4,0,20+wob*4,0,TAU);X.fill()}}
 else if(m.k==="spinne"){X.strokeStyle=INK;X.lineWidth=2.6;for(let k=0;k<4;k++)for(const sd of[-1,1]){const a=(k-1.5)*.45+Math.sin(m.ph*12+k)*.15,L=18;X.beginPath();X.moveTo(0,0);X.quadraticCurveTo(Math.cos(a)*L*.7,sd*L*.9,Math.cos(a)*L*1.2,sd*L*1.1);X.stroke()}
  X.fillStyle=m.gold?"#ffd75a":d.c;ink(2.5);X.beginPath();X.ellipse(-6,0,13,11,0,0,TAU);X.fill();X.stroke();X.fillStyle=d.c2;X.beginPath();X.moveTo(-12,-4);X.lineTo(-2,0);X.lineTo(-12,4);X.fill();X.fillStyle=d.c;X.beginPath();X.arc(9,0,8,0,TAU);X.fill();X.stroke();X.fillStyle="#ff4a3a";for(const[a,b]of[[12,-3],[12,3],[15,-1.5],[15,1.5]]){X.beginPath();X.arc(a,b,1.6,0,TAU);X.fill()}}
 else if(m.k==="schnecke"){X.fillStyle=d.c2;ink(2.5);X.beginPath();X.moveTo(-22,8);X.quadraticCurveTo(-4,14+wob*2,24,8);X.quadraticCurveTo(30,0,22,-4);X.lineTo(-18,2);X.closePath();X.fill();X.stroke();X.beginPath();X.moveTo(20,-4);X.lineTo(24,-16);X.moveTo(24,-3);X.lineTo(30,-14);X.stroke();X.fillStyle="#2a1a0e";X.beginPath();X.arc(24,-17,2.4,0,TAU);X.arc(30,-15,2.4,0,TAU);X.fill();
  const g=X.createRadialGradient(-6,-10,2,-4,-4,20);g.addColorStop(0,"#ffe0b0");g.addColorStop(1,m.gold?"#d8a020":d.c);X.fillStyle=g;X.beginPath();X.arc(-4,-4,17,0,TAU);X.fill();X.stroke();X.lineWidth=2.4;X.beginPath();for(let a=0;a<11;a+=.3){const r=15-a*1.25;X.lineTo(-4+Math.cos(a)*r,-4+Math.sin(a)*r)}X.stroke()}
 if(m.hitFl>0){X.globalCompositeOperation="lighter";X.fillStyle="rgba(255,255,255,"+(m.hitFl*3)+")";X.beginPath();X.ellipse(0,0,22,15,0,0,TAU);X.fill();X.globalCompositeOperation="source-over"}X.restore();
 if(m.hp<m.max&&!m.d.boss){const w=m.r*2,yy=m.y-m.z-m.r*1.5-14;X.fillStyle="rgba(0,0,0,.5)";X.fillRect(m.x-w/2-1,yy-1,w+2,7);X.fillStyle=m.hp/m.max>.4?"#7be36b":"#ff6a5a";X.fillRect(m.x-w/2,yy,w*m.hp/m.max,5)}
 if(m.burn>0||m.poi>0||m.slow>0){X.fillStyle=m.burn>0?"rgba(255,120,40,.35)":m.poi>0?"rgba(140,255,90,.3)":"rgba(140,220,255,.35)";X.beginPath();X.ellipse(m.x,m.y,m.r*1.2,m.r*.5,0,0,TAU);X.fill()}}
function drawArena(){const fl=AR.mode==="dg"?dgFloorC():AR.mode==="wg"?wgFloorC():arFloorC();X.fillStyle="#1a141c";X.fillRect(camX-60,camY-60,VW+120,VH+120);X.drawImage(fl.c,ARN.x-ARN.rx-fl.pad,ARN.y-ARN.ry-fl.pad);
 // Fackeln an den Säulen
 const items=[];for(const p of ARPIL)items.push([p.y,()=>{X.save();X.translate(p.x,p.y);gshadow(0,4,18,6,.35);X.fillStyle="#8a7a70";ink(3);X.fillRect(-11,-64,22,64);X.strokeRect(-11,-64,22,64);X.fillStyle="#a8988c";X.fillRect(-15,-70,30,9);X.strokeRect(-15,-70,30,9);
  const f=Math.sin(T*13+p.a*7)*2;const dg=AR.mode==="dg";X.fillStyle=dg?"rgba(120,255,150,.28)":"rgba(255,170,60,.28)";X.beginPath();X.arc(0,-84,24+f,0,TAU);X.fill();X.fillStyle=dg?"#4ad87a":"#ff8a2a";X.beginPath();X.moveTo(-8,-72);X.quadraticCurveTo(-9,-90-f,0,-100-f);X.quadraticCurveTo(9,-90+f,8,-72);X.fill();X.fillStyle=dg?"#d8ffe0":"#ffe08a";X.beginPath();X.ellipse(0,-80,3.5,7,0,0,TAU);X.fill();X.restore()}]);
 for(const p of AR.drops){const b=Math.sin(T*5)*4;items.push([p.y,()=>{gshadow(p.x,p.y+2,12,4,.3);X.save();X.globalAlpha=p.t<3?(Math.sin(T*20)>0?1:.3):1;X.translate(p.x,p.y-14+b);X.fillStyle="#ff5a7a";ink(2.5);X.beginPath();X.moveTo(0,8);X.bezierCurveTo(-14,-2,-8,-14,0,-6);X.bezierCurveTo(8,-14,14,-2,0,8);X.fill();X.stroke();X.restore()}])}
 for(const m of AR.mobs){if(m.hp<=0)continue;items.push([m.y,()=>{gshadow(m.x,m.y+3,m.r*1.35,m.r*.5,m.d.fly?.18:.32);if(m.ent>0){X.globalAlpha=1-m.ent*1.6}drawArenaMob(m);X.globalAlpha=1}])}
 if(AR.mode==="dg")dgDrawItems(items);
 items.push([F.y,()=>{gshadow(F.x,F.y+2,22,6,.3);drawFrog()}]);items.sort((a,b)=>a[0]-b[0]);for(const i of items)i[1]();
 for(const s of AR.shots){X.save();X.translate(s.x,s.y);X.rotate(Math.atan2(s.vy,s.vx));X.fillStyle="rgba(255,150,60,.4)";X.beginPath();X.ellipse(0,0,14,7,0,0,TAU);X.fill();X.fillStyle="#2a1a0e";X.beginPath();X.moveTo(10,0);X.lineTo(-8,-3.5);X.lineTo(-8,3.5);X.closePath();X.fill();X.restore()}}
function arLights(){LIGHTS.length=0;const dg=AR.mode==="dg";for(const p of ARPIL)LIGHTS.push([p.x,p.y-84,dg?170:190,1,dg?"#9aff9a":"#ffb860"]);if(dg){if(AR.ch)LIGHTS.push([AR.ch.x,AR.ch.y-20,180,1,"#ffd75a"]);if(AR.stair)LIGHTS.push([AR.stair.x,AR.stair.y,150,1,"#b09aff"]);if(AR.exit)LIGHTS.push([AR.exit.x,AR.exit.y,130,1,"#8aff9a"])}LIGHTS.push([F.x,F.y-30,200,1,"#ffe0a0"]);for(const s of AR.shots)LIGHTS.push([s.x,s.y,70,.8,"#ff9a3c"])}
// ---------- Arena-Tor im Dorf ----------
function arenaSpr(){return spr("arena",300,280,(x,w,h)=>{const b=h-8,cx=w/2;shadow(x,cx,b,130,22,.32);x.strokeStyle=INK;x.lineWidth=3.5;x.lineJoin="round";
 // runde Mauer mit Bögen
 x.fillStyle="#9a8a7e";x.beginPath();x.moveTo(cx-128,b);x.lineTo(cx-128,b-120);x.quadraticCurveTo(cx,b-160,cx+128,b-120);x.lineTo(cx+128,b);x.quadraticCurveTo(cx,b+16,cx-128,b);x.closePath();x.fill();x.stroke();
 x.fillStyle="#b8a89a";x.beginPath();x.moveTo(cx-136,b-118);x.quadraticCurveTo(cx,b-166,cx+136,b-118);x.lineTo(cx+136,b-104);x.quadraticCurveTo(cx,b-150,cx-136,b-104);x.closePath();x.fill();x.stroke();
 for(let k=-3;k<=3;k++){if(k===0)continue;const ax=cx+k*34,ay=b-60-Math.abs(k)*2;x.fillStyle="#3a2a30";x.beginPath();x.moveTo(ax-11,ay+30);x.lineTo(ax-11,ay);x.arc(ax,ay,11,Math.PI,0);x.lineTo(ax+11,ay+30);x.closePath();x.fill();x.stroke()}
 // Banner
 for(const s of[-1,1]){const bx=cx+s*104;x.fillStyle=s<0?"#d83a4a":"#3a6ad8";x.beginPath();x.moveTo(bx-12,b-150);x.lineTo(bx+12,b-150);x.lineTo(bx+12,b-104);x.lineTo(bx,b-112);x.lineTo(bx-12,b-104);x.closePath();x.fill();x.stroke();x.fillStyle="#ffd75a";x.beginPath();x.arc(bx,b-134,5,0,TAU);x.fill();x.beginPath();x.moveTo(bx,b-150);x.lineTo(bx,b-176);x.stroke()}
 // großes Tor mit Portal
 x.fillStyle="#6a5a52";x.beginPath();x.moveTo(cx-48,b);x.lineTo(cx-48,b-96);x.arc(cx,b-96,48,Math.PI,0);x.lineTo(cx+48,b);x.closePath();x.fill();x.stroke();
 const g=x.createRadialGradient(cx,b-70,6,cx,b-60,60);g.addColorStop(0,"#fff0ff");g.addColorStop(.35,"#ff6ad5");g.addColorStop(.7,"#7a2ad8");g.addColorStop(1,"#2a0a4a");x.fillStyle=g;x.beginPath();x.moveTo(cx-36,b);x.lineTo(cx-36,b-94);x.arc(cx,b-94,36,Math.PI,0);x.lineTo(cx+36,b);x.closePath();x.fill();
 x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=2;for(let k=0;k<3;k++){x.beginPath();x.arc(cx,b-70,10+k*9,k,k+3.6);x.stroke()}x.strokeStyle=INK;x.lineWidth=3.5;
 // Schlussstein mit Faust
 x.fillStyle="#ffd75a";x.beginPath();x.moveTo(cx-14,b-150);x.lineTo(cx+14,b-150);x.lineTo(cx+10,b-128);x.lineTo(cx-10,b-128);x.closePath();x.fill();x.stroke();
 x.fillStyle="#8a7a6e";x.fillRect(cx-128,b-14,256,14);x.strokeRect(cx-128,b-14,256,14)})}
function drawArenaGlow(b){const k=.5+.5*Math.sin(T*3);X.fillStyle=`rgba(255,106,213,${.12+.1*k})`;X.beginPath();X.ellipse(b.x,b.y-60,70+k*8,80+k*8,0,0,TAU);X.fill();
 if(Math.random()<.3)pk({x:b.x+(Math.random()-.5)*60,y:b.y-10,z:0,vx:(Math.random()-.5)*20,vy:0,vz:-60-Math.random()*40,t:1,c:Math.random()<.5?"#ff9af0":"#ffffff",r:2.5,k:"st",fl:1})}
function showArena(){const d=relDay(),wk=relWeek(),hd=S.rel&&S.rel[d.id],hw=S.rel&&S.rel[wk.id];
 let h=`<h2>${IC("fist")} Arena</h2><div class="sub">Endlose Wellen aus Käfern, Wespen, Spinnen und Schnecken – jede Welle stärker als die letzte. Alle 5 Wellen kommt der Käferkönig. Tipp: Über Käfer kannst du drüberspringen!</div>
 <div class="card"><div class="ic">${IC("trophy")}</div><div class="b"><div class="t">Dein Rekord: Welle ${S.arB|0}</div><div class="d">${S.arK|0} Gegner insgesamt besiegt</div></div></div>
 <div class="card relc"><div class="ic">${relSvg(d)}</div><div class="b"><div class="t" style="color:${d.c}">Tages-Relikt: ${d.n} ${hd?IC("okbox"):""}</div><div class="d">${d.d}</div><div class="d"><b>LIMITIERT – nur heute.</b> Ab Welle 15, pro Welle ca. ${(relPD(15)*100).toFixed(2).replace(".",",")}–${(relPD(40)*100/2).toFixed(1).replace(".",",")} %</div></div></div>
 <div class="card relc"><div class="ic">${relSvg(wk)}</div><div class="b"><div class="t" style="color:${wk.c}">Wochen-Relikt: ${wk.n} ${hw?IC("okbox"):""}</div><div class="d">${wk.d}</div><div class="d"><b>LIMITIERT – nur bis Sonntag ${wkEnd()}</b> Ab Welle 25, pro Welle ca. ${(relPW(25)*100).toFixed(2).replace(".",",")}–${(relPW(45)*100/2).toFixed(1).replace(".",",")} %</div></div></div>
 <div class="card"><div class="ic">${IC("chest")}</div><div class="b"><div class="t">Kisten-Belohnungen</div><div class="d">Welle 10: Silberkiste · 20: Goldkiste · 30: Kristallkiste · ab 40: Sternenkiste</div></div></div>
 <button class="buy" id="arGo" style="width:100%;margin:8px 0">Arena betreten</button>`;
 const own=Object.values(S.rel||{});if(own.length){h+=`<div class="sub" style="margin-top:6px"><b>Deine Relikte</b> – je eine Waffe und ein Amulett kannst du tragen.</div>`;
  for(const r of own){const on=S.relW===r.id||S.relA===r.id;h+=`<div class="card ${on?"done":""}"><div class="ic">${relSvg(r,40)}</div><div class="b"><div class="t" style="color:${r.c}">${r.n}</div><div class="d">${r.d}</div><div class="d">${r.wk?"Wochen-Relikt "+r.key:"Tages-Relikt vom "+r.key.split("-").reverse().join(".")}</div></div><button class="buy" data-rel="${r.id}">${on?"Ablegen":"Anlegen"}</button></div>`}}
 openOv(h);$("arGo").onclick=arenaStart;$("ovB").querySelectorAll("[data-rel]").forEach(b=>b.onclick=()=>{const r=S.rel[b.dataset.rel];if(!r)return;if(r.t==="w")S.relW=S.relW===r.id?"":r.id;else S.relA=S.relA===r.id?"":r.id;if(F.hp>maxHp())F.hp=maxHp();hpDraw();sfx("beep");save();showArena()})}
window.QA={AR,ARN,arenaStart,arEnd,showArena,relDay,relWeek,relGen,arWaveClear,arSpawn,mobHurt,relSvg,get scene(){return scene},get hp(){return F.hp},findAct:()=>findAct(),doAct:()=>doAct()};

// ================= Leben im Wasser: Fische in allen Gewässern + Hai im Meer =================
const FISHK={teich:{c:["#ff9a4a","#ffd06a","#e8e8f0"],sz:[15,22],n:9,v:4},sea:{c:["#3ad0ff","#ffcf3a","#ff6ad5","#7be36b","#ff7a5a"],sz:[14,24],n:16,v:6},
 bog:{c:["#7a8a4a","#9aa060"],sz:[12,17],n:3,v:3},see:{c:["#c0c8d8","#ffb04a","#8ac0ff"],sz:[14,20],n:5,v:4},river:{c:["#b0c0d0","#d8a070"],sz:[10,14],n:0,v:4},koi:{c:["#ff7a2a","#ffffff","#ffcf3a","#ff4a3a"],sz:[18,26],n:8,v:7}};
const FISH=new Map();let fishT=0;
function lakeKind(l){return l.koi?"koi":l.sea?"sea":l.bog?"bog":l.big?"teich":"see"}
function fishSpawn(l,near){const K=FISHK[lakeKind(l)];for(let tries=0;tries<30;tries++){let x,y;if(near){x=camX+VW/2+(Math.random()-.5)*(VW+500);y=camY+VH/2+(Math.random()-.5)*(VH+500)}else{const a=Math.random()*TAU,r=Math.sqrt(Math.random())*l.R*.85;x=l.cx+Math.cos(a)*r;y=l.cy+Math.sin(a)*r}
  if(y>H-30||!inBlob(l,x,y,-22)||waterAt(x,y)!==1&&!l.basin)continue;let isl=false;for(const i of ISLE)if(inBlob(i,x,y,20))isl=true;if(isl)continue;
  return{l,x,y,a:Math.random()*TAU,sp:25+Math.random()*25,t:Math.random()*3,c:K.c[Math.floor(Math.random()*K.c.length)],sz:K.sz[0]+Math.random()*(K.sz[1]-K.sz[0]),z:0,vz:0,ph:Math.random()*9,jT:8+Math.random()*30,v:K.v}}return null}
function waterLifeStep(dt){fishT-=dt;const cx=camX+VW/2,cy=camY+VH/2;
 if(fishT<=0){fishT=.5;for(const l of LAKES){const near=l.x1>camX-500&&l.x0<camX+VW+500&&l.y1>camY-500&&l.y0<camY+VH+500;if(!near){FISH.delete(l);continue}
   let a=FISH.get(l);if(!a){a=[];FISH.set(l,a)}const K=FISHK[lakeKind(l)],want=l.sea?K.n:Math.max(2,Math.round(K.n*Math.min(1.6,l.R/200)));
   if(l.sea||l.R>400)for(let i=a.length-1;i>=0;i--){const f=a[i];if(Math.abs(f.x-cx)>VW+700||Math.abs(f.y-cy)>VH+700)a.splice(i,1)}
   while(a.length<want){const f=fishSpawn(l,l.sea||l.R>400);if(!f)break;a.push(f)}}}
 for(const [l,a] of FISH)for(const f of a){f.ph+=dt*6;f.t-=dt;f.jT-=dt;
  if(f.z>0||f.vz>0){f.vz-=900*dt;f.z+=f.vz*dt;f.x+=Math.cos(f.a)*70*dt;f.y+=Math.sin(f.a)*70*dt;if(f.z<=0){f.z=0;f.vz=0;splash(f.x,f.y);f.caught=0}continue}
  const dx=f.x-F.x,dy=f.y-F.y,d=Math.hypot(dx,dy);let sp=f.sp;if(d<130&&(F.swim||F.z<30)){f.a=Math.atan2(dy,dx)+(Math.random()-.5)*.6;sp=f.sp*3.2}else if(f.t<=0){f.t=1.5+Math.random()*3;f.a+=(Math.random()-.5)*2.2}
  const nx=f.x+Math.cos(f.a)*sp*dt,ny=f.y+Math.sin(f.a)*sp*dt;if(inBlob(l,nx,ny,-18)&&ny<H-24&&!ISLE.some(i=>inBlob(i,nx,ny,14))){f.x=nx;f.y=ny}else{f.a+=Math.PI*(.6+Math.random()*.6);f.t=1}
  if(f.jT<=0&&inView(f.x,f.y,40)){f.jT=12+Math.random()*30;f.vz=300+Math.random()*80;f.z=1;splash(f.x,f.y);if(Math.random()<.5)sfx("splash")}}
 sharkStep(dt)}
function drawFishUnder(){for(const [l,a] of FISH)for(const f of a){if(f.z>0||!inView(f.x,f.y,30))continue;const s=f.sz,w=Math.sin(f.ph)*.35;X.save();X.translate(f.x,f.y);X.rotate(f.a);X.globalAlpha=.6;X.fillStyle=mixHex(f.c,"#103040",.3);
  X.beginPath();X.ellipse(0,0,s,s*.42,0,0,TAU);X.fill();X.beginPath();X.moveTo(-s*.8,0);X.lineTo(-s*1.5,-s*.45+w*s*.3);X.lineTo(-s*1.5,s*.45+w*s*.3);X.closePath();X.fill();X.globalAlpha=.25;X.fillStyle="#ffffff";X.beginPath();X.ellipse(s*.2,-s*.12,s*.4,s*.1,0,0,TAU);X.fill();X.restore()}}
function fishBody(f,s){const w=Math.sin(f.ph*2)*.4;X.fillStyle=f.c;ink(2);X.beginPath();X.moveTo(-s*.8,0);X.lineTo(-s*1.55,-s*.55+w*s*.3);X.lineTo(-s*1.45,0);X.lineTo(-s*1.55,s*.55+w*s*.3);X.closePath();X.fill();X.stroke();
 const g=X.createLinearGradient(0,-s*.5,0,s*.5);g.addColorStop(0,mixHex(f.c,"#ffffff",.35));g.addColorStop(1,mixHex(f.c,"#000000",.25));X.fillStyle=g;X.beginPath();X.ellipse(0,0,s,s*.5,0,0,TAU);X.fill();X.stroke();
 X.fillStyle=mixHex(f.c,"#000000",.2);X.beginPath();X.moveTo(-s*.2,-s*.45);X.quadraticCurveTo(s*.1,-s*.95,s*.35,-s*.42);X.fill();X.stroke();X.fillStyle="#fff";X.beginPath();X.arc(s*.55,-s*.1,s*.17,0,TAU);X.fill();X.fillStyle=INK;X.beginPath();X.arc(s*.6,-s*.1,s*.09,0,TAU);X.fill()}
function drawFishJump(){for(const [l,a] of FISH)for(const f of a){if(f.z<=0||!inView(f.x,f.y,60))continue;X.fillStyle="rgba(20,60,90,.25)";X.beginPath();X.ellipse(f.x,f.y,f.sz,f.sz*.3,0,0,TAU);X.fill();
  X.save();X.translate(f.x,f.y-f.z);X.scale(Math.cos(f.a)<0?-1:1,1);X.rotate(-f.vz/900);fishBody(f,f.sz*1.15);X.restore()}}
// ---------- Hai ----------
const SEA_=LAKES.find(l=>l.sea);
const SHARK={x:3400,y:6950,a:0,st:"roam",t:0,z:0,vz:0,tx:3400,ty:6950,stun:0,warn:0,sp:0};
function sharkOk(x,y,m){return inBlob(SEA_,x,y,-(m||60))&&y<H-40&&!ISLE.some(i=>inBlob(i,x,y,60))}
function sharkStep(dt){const s=SHARK;if(Math.abs(s.x-F.x)>1500||Math.abs(s.y-F.y)>1200){if(s.st!=="roam")s.st="roam";return}s.t-=dt;
 const inSea=F.swim&&inBlob(SEA_,F.x,F.y),dx=F.x-s.x,dy=F.y-s.y,d=Math.hypot(dx,dy)||1;
 if(s.st==="stun"){s.stun-=dt;s.z=0;if(s.stun<=0){s.st="roam";s.t=0}return}
 if(s.st==="lunge"){s.vz-=1300*dt;s.z+=s.vz*dt;const nx=s.x+s.jx*dt,ny=s.y+s.jy*dt;if(sharkOk(nx,ny,10)){s.x=nx;s.y=ny}
  if(Math.hypot(F.x-s.x,F.y-s.y)<60&&Math.abs(F.z-s.z)<60)hurt(F.x-s.x,F.y-s.y);if(s.z<=0&&s.vz<0){s.z=0;s.st=inSea?"chase":"roam";s.t=1.8;splash(s.x,s.y);splash(s.x+20,s.y)}return}
 if(inSea&&d<560){if(s.st==="roam"){s.st="chase";if(s.warn<=0){toast("Vorsicht – ein Hai! Schnell raus aus dem Wasser oder triff ihn, wenn er springt!");s.warn=30}}}else if(s.st==="chase"&&(!inSea||d>760))s.st="roam";s.warn-=dt;
 let tx,ty,sp;if(s.st==="chase"){tx=F.x;ty=F.y;sp=165;if(d<120&&s.t<=0){s.st="lunge";s.vz=480;s.z=1;s.jx=dx/d*300;s.jy=dy/d*300;s.t=2.4;splash(s.x,s.y);sfx("splash");shake=5;return}}
 else{if(s.t<=0||Math.hypot(s.tx-s.x,s.ty-s.y)<40){s.t=4+Math.random()*4;for(let k=0;k<20;k++){const x=SEA_.cx+(Math.random()-.5)*2000,y=6500+Math.random()*650;if(sharkOk(x,y)){s.tx=x;s.ty=y;break}}}tx=s.tx;ty=s.ty;sp=70}
 const ta=Math.atan2(ty-s.y,tx-s.x);let da=ta-s.a;da=Math.atan2(Math.sin(da),Math.cos(da));s.a+=da*Math.min(1,dt*2.5);s.sp+=(sp-s.sp)*Math.min(1,dt*2);
 const nx=s.x+Math.cos(s.a)*s.sp*dt,ny=s.y+Math.sin(s.a)*s.sp*dt;if(sharkOk(nx,ny)){s.x=nx;s.y=ny}else{s.a+=dt*3;s.t=0}
 if(Math.random()<dt*6&&inView(s.x,s.y,60))RIP.push({x:s.x-Math.cos(s.a)*30,y:s.y-Math.sin(s.a)*30,t:.4})}
function drawSharkUnder(){const s=SHARK;if(s.st==="lunge"||!inView(s.x,s.y,200))return;X.save();X.translate(s.x,s.y);X.rotate(s.a);X.scale(1.5,1.5);
 X.globalAlpha=.35;X.fillStyle="#10303e";X.beginPath();X.ellipse(-10,0,62,19,0,0,TAU);X.fill();X.beginPath();X.moveTo(-60,0);X.lineTo(-98,-22);X.lineTo(-90,0);X.lineTo(-98,22);X.closePath();X.fill();X.beginPath();X.moveTo(0,8);X.lineTo(-18,40);X.lineTo(-30,12);X.fill();X.beginPath();X.moveTo(0,-8);X.lineTo(-18,-40);X.lineTo(-30,-12);X.fill();X.restore();X.globalAlpha=1;
 if(s.st==="stun"){X.save();X.translate(s.x,s.y);X.rotate(s.a);X.scale(1.5,1.5);X.fillStyle="#e8f0f4";ink(2.5);X.beginPath();X.ellipse(-6,0,44,15,0,0,TAU);X.fill();X.stroke();X.restore();for(let k=0;k<3;k++){const a=T*3+k*2.1;X.fillStyle="#ffe14a";star(s.x+Math.cos(a)*26,s.y-30+Math.sin(a)*8,6,2.4);X.fill()}return}
 // Rückenflosse über Wasser
 X.save();X.translate(s.x,s.y);X.scale(1.6,1.6);const fx=0,fy=0,bob=Math.sin(T*4)*2,side=Math.cos(s.a)<0?-1:1;X.fillStyle="rgba(255,255,255,.55)";X.beginPath();X.ellipse(fx,fy+2,26,6,0,0,TAU);X.fill();
 X.fillStyle="#5a6e7a";ink(3);X.beginPath();X.moveTo(fx-16*side,fy+bob);X.quadraticCurveTo(fx-6*side,fy-34+bob,fx+12*side,fy-40+bob);X.quadraticCurveTo(fx+6*side,fy-18+bob,fx+18*side,fy+bob);X.closePath();X.fill();X.stroke();
 X.fillStyle="rgba(255,255,255,.35)";X.beginPath();X.moveTo(fx-8*side,fy-4+bob);X.quadraticCurveTo(fx-2*side,fy-24+bob,fx+8*side,fy-32+bob);X.lineTo(fx+2*side,fy-6+bob);X.fill();X.restore()}
function drawSharkTop(){drawFishJump();const s=SHARK;if(s.st!=="lunge"||!inView(s.x,s.y,160))return;X.fillStyle="rgba(10,40,60,.3)";X.beginPath();X.ellipse(s.x,s.y,86,22,0,0,TAU);X.fill();
 X.save();X.translate(s.x,s.y-s.z);const side=s.jx<0?-1:1;X.scale(side*1.45,1.45);X.rotate(-s.vz/1400);
 X.fillStyle="#6a808c";ink(3.5);X.beginPath();X.moveTo(-60,-2);X.lineTo(-96,-30);X.lineTo(-86,0);X.lineTo(-96,26);X.closePath();X.fill();X.stroke();
 const g=X.createLinearGradient(0,-26,0,24);g.addColorStop(0,"#8aa0ac");g.addColorStop(.55,"#5a707c");g.addColorStop(.56,"#f0f4f6");g.addColorStop(1,"#dce6ea");X.fillStyle=g;X.beginPath();X.moveTo(-66,0);X.quadraticCurveTo(-30,-30,30,-20);X.quadraticCurveTo(64,-14,70,2);X.quadraticCurveTo(50,22,0,22);X.quadraticCurveTo(-40,20,-66,0);X.closePath();X.fill();X.stroke();
 X.fillStyle="#6a808c";X.beginPath();X.moveTo(-6,-24);X.quadraticCurveTo(4,-54,22,-58);X.quadraticCurveTo(16,-36,22,-20);X.closePath();X.fill();X.stroke();X.beginPath();X.moveTo(6,16);X.lineTo(-14,40);X.lineTo(-18,18);X.fill();X.stroke();
 X.fillStyle="#3a1a1a";X.beginPath();X.moveTo(64,4);X.quadraticCurveTo(48,18,28,12);X.quadraticCurveTo(46,8,64,4);X.fill();X.fillStyle="#fff";for(let k=0;k<5;k++){X.beginPath();X.moveTo(32+k*6,12-k*1.4);X.lineTo(35+k*6,6-k*1.4);X.lineTo(38+k*6,11-k*1.4);X.fill()}
 X.fillStyle=INK;X.beginPath();X.arc(46,-8,3.6,0,TAU);X.fill();X.fillStyle="#fff";X.beginPath();X.arc(47,-9,1.2,0,TAU);X.fill();X.strokeStyle="rgba(30,40,50,.6)";X.lineWidth=2;for(let k=0;k<3;k++){X.beginPath();X.moveTo(22-k*6,-6);X.lineTo(18-k*6,8);X.stroke()}X.restore()}
// ---------- Zunge: springende Fische und Hai ----------
function waterTargets(out){for(const [l,a] of FISH)for(const f of a)if(f.z>14&&!f.caught&&Math.abs(f.x-F.x)<500&&Math.abs(f.y-F.y)<500)out.push({x:f.x,y:f.y-f.z,fish:f});if(SHARK.st==="lunge"&&SHARK.z>20)out.push({x:SHARK.x,y:SHARK.y-SHARK.z,shark:SHARK})}
function waterHit(t,tx,ty){for(const [l,a] of FISH)for(const f of a){if(f.z<=8||f.caught)continue;if(Math.hypot(f.x-tx,f.y-f.z-ty)<f.sz+16){f.caught=1;t.st=2;const v=Math.round(f.v*(1+TL("gluck")*.05)*relCoin());S.coins+=v;S.fishN=(S.fishN|0)+1;floatTxt(f.x,f.y-f.z-24,"+"+v+" Fisch!","#8fe0ff");sfx("eat",1);pop(f.x,f.y-f.z,f.c,12);xpAdd(2);
  a.splice(a.indexOf(f),1);if(S.fishN===1)banner("Fisch geschnappt!","Springende Fische bringen Münzen","fish");coinDraw();saveT=1;return true}}
 const s=SHARK;if(s.st==="lunge"&&s.z>10&&Math.hypot(s.x-tx,s.y-s.z-ty)<80){t.st=2;s.st="stun";s.stun=5;s.z=0;splash(s.x,s.y);shake=8;const v=Math.round(20*relCoin());S.coins+=v;S.shk=(S.shk|0)+1;floatTxt(s.x,s.y-60,"Hai betäubt! +"+v,"#ffd75a");sfx("bossHit");pop(s.x,s.y-30,"#bfefff",20);xpAdd(8);
  if(S.shk===1)banner("Hai bezwungen!","Der Hai schwimmt benommen im Kreis","fish");coinDraw();saveT=1;return true}return false}
window.QF={FISH,SHARK,SEA_,waterHit};

// ================= Gegner in der offenen Welt (je nach Gebiet) =================
const WMT={kaefer:{...MOB.kaefer,hp:3,v:4},herbstk:{...MOB.kaefer,n:"Laubkäfer",c:"#d8782a",c2:"#7a3a12",hp:3,v:4},glutk:{...MOB.kaefer,n:"Glutkäfer",c:"#ff5a2a",c2:"#3a1010",hp:4,v:6,sp:100},
 eisk:{...MOB.kaefer,n:"Eiskäfer",c:"#9adcff",c2:"#2a5a8a",hp:4,v:6},spinne:{...MOB.spinne,hp:3,v:5},kristsp:{...MOB.spinne,n:"Kristallspinne",c:"#8a6ad8",c2:"#ff9af0",hp:4,v:7},
 schnecke:{...MOB.schnecke,hp:4,v:4,sp:30},krabbe:{n:"Strandkrabbe",hp:3,sp:95,r:20,c:"#ff6a4a",c2:"#b02a1a",fly:0,v:5},skorpion:{n:"Wüstenskorpion",hp:5,sp:105,r:22,c:"#d8a04a",c2:"#6a3a12",fly:0,v:8}};
const WMK={kaefer:"kaefer",herbstk:"kaefer",glutk:"kaefer",eisk:"kaefer",spinne:"spinne",kristsp:"spinne",schnecke:"schnecke",krabbe:"krabbe",skorpion:"skorpion"};
const WMB={wald:["kaefer","spinne"],herbst:["herbstk","herbstk","schnecke"],pilzhain:["spinne","spinne"],sumpf:["spinne","schnecke"],wiese:["schnecke"],glut:["glutk"],kristall:["kristsp"],
 strand:["krabbe"],kueste:["krabbe","krabbe"],wueste:["skorpion","skorpion","krabbe"],frost:["eisk","eisk"],bluete:["schnecke","kaefer"],ruinen:["spinne","kaefer","skorpion"]};
const WMN={wald:4,herbst:4,pilzhain:4,sumpf:3,wiese:2,glut:4,kristall:3,strand:3,kueste:4,wueste:5,frost:4,bluete:3,ruinen:5};
const WM=[];let wmT=0;
function wmSpawn(){const b0=biomeAt(F.x,F.y),want=WMN[b0]|0;let n=0;for(const m of WM)if(Math.abs(m.x-F.x)<1300&&Math.abs(m.y-F.y)<1100)n++;if(n>=want)return;
 for(let k=0;k<10;k++){const a=Math.random()*TAU,d=620+Math.random()*380,x=F.x+Math.cos(a)*d,y=F.y+Math.sin(a)*d*.8;if(x<150||y<150||x>W-150||y>H-150)continue;const b=biomeAt(x,y),L=WMB[b];if(!L)continue;if(waterAt(x,y)||lavaAt(x,y)||blocked(x,y,false)||pathAt(x,y)===2)continue;
  const id=L[Math.floor(Math.random()*L.length)],d0=WMT[id];WM.push({k:WMK[id],id,d:d0,x,y,hx:x,hy:y,z:0,hp:d0.hp,max:d0.hp,sp:d0.sp,r:d0.r,ph:Math.random()*9,t:Math.random()*2,st:"pat",vx:0,vy:0,face:1,hitFl:0,slow:0,burn:0,poi:0,ent:0,gold:Math.random()<.03});return}}
function wmStep(dt){if(scene!=="world")return;wmT-=dt;if(wmT<=0){wmT=1;if(!BOSS.on&&!RACE.on)wmSpawn()}
 for(let i=WM.length-1;i>=0;i--){const m=WM[i];if(Math.abs(m.x-F.x)>1700||Math.abs(m.y-F.y)>1400||m.hp<=0){WM.splice(i,1);continue}
  if(Math.abs(m.x-F.x)>1000||Math.abs(m.y-F.y)>800)continue;m.ph+=dt;m.t-=dt;m.hitFl=Math.max(0,m.hitFl-dt);if(m.slow>0)m.slow-=dt;if(m.stun>0){m.stun-=dt;continue}
  const dx=F.x-m.x,dy=F.y-m.y,d=Math.hypot(dx,dy)||1;let tx=0,ty=0,sp=m.sp*(m.slow>0?.4:1);
  if(m.st==="pat"){if(m.t<=0){m.t=1.5+Math.random()*2.5;const a=Math.random()*TAU,r=Math.random()*150;m.px=m.hx+Math.cos(a)*r;m.py=m.hy+Math.sin(a)*r}if(m.px!==undefined){const ex=m.px-m.x,ey=m.py-m.y,ed=Math.hypot(ex,ey);if(ed>8){tx=ex/ed;ty=ey/ed;sp*=.45}}
   if(d<(m.k==="schnecke"?140:230)&&!F.swim&&F.inv<=0){m.st="chase";m.t=5;if(m.k!=="schnecke")sfx("beep",0)}}
  else if(m.st==="chase"){tx=dx/d;ty=dy/d;if(m.k==="krabbe"){const s=Math.sin(m.ph*3)*.9;tx=tx-ty*s;ty=ty+dx/d*s}
   if(m.k==="spinne"&&m.t<4&&d<260&&!m.lp){m.lp=.42;m.jx=tx*400;m.jy=ty*400;sfx("jump")}if(d>480||F.swim||m.t<=0)m.st="pat"}
  else if(m.st==="back"){tx=-dx/d;ty=-dy/d;sp*=.8;if(m.t<=0){m.st="chase";m.t=4}}
  if(m.lp>0){m.lp-=dt;sp=0;m.x+=m.jx*dt;m.y+=m.jy*dt;m.z=Math.sin((1-m.lp/.42)*Math.PI)*42;if(m.lp<=0){m.lp=0;m.z=0;m.t=1.5}}
  let nx=m.x+(tx*sp+m.vx)*dt,ny=m.y+(ty*sp+m.vy)*dt;m.vx*=Math.pow(.02,dt);m.vy*=Math.pow(.02,dt);if(Math.abs(tx)>.1)m.face=tx<0?-1:1;
  if(!waterAt(nx,ny)&&!lavaAt(nx,ny)&&!blocked(nx,ny,false)){m.x=nx;m.y=ny}else{m.t=0;m.px=m.hx;m.py=m.hy}
  if(d<m.r*1.3+12&&F.z<26&&!F.swim&&m.lp<=0){hurt(F.x-m.x,F.y-m.y);m.st="back";m.t=1.2}}}
function wmHit(t,tx,ty){for(const m of WM){if(m.hp<=0)continue;if(Math.hypot(m.x-tx,m.y-m.z-m.r*.3-ty)<m.r*1.4+14){t.st=2;let dmg=arDmg();if(Math.random()<TL("krit")*.04)dmg*=3;m.hp-=dmg;m.hitFl=.15;m.st="chase";m.t=5;
  const L=Math.hypot(m.x-F.x,m.y-F.y)||1;m.vx+=(m.x-F.x)/L*260;m.vy+=(m.y-F.y)/L*260;if(WE()==="frost")m.slow=3;sfx("bossHit");pop(m.x,m.y-m.z,m.d.c,8,120);
  if(m.hp<=0){const v=Math.round(m.d.v*(m.gold?5:1)*relCoin()*(1+TL("gluck")*.05));S.coins+=v;S.wmk=(S.wmk|0)+1;floatTxt(m.x,m.y-m.z-30,"+"+v,"#ffd75a");pop(m.x,m.y-m.z,m.d.c,16,200);pop(m.x,m.y-m.z,"#ffffff",6,90);xpAdd(3);wmLoot(m);coinDraw();saveT=1;
   if(S.wmk===1)banner("Erster Gegner besiegt!",m.d.n+" – in jedem Gebiet leben andere Gegner","fist")}else floatTxt(m.x,m.y-m.z-m.r-14,(Math.round(dmg*10)/10).toString().replace(".",","),"#ffffff");return true}}return false}
function wmTargets(out){for(const m of WM)if(m.hp>0&&Math.abs(m.x-F.x)<500&&Math.abs(m.y-F.y)<500)out.push({x:m.x,y:m.y-m.z-m.r*.3,mob:m})}
// Neue Gegner-Zeichnungen (Krabbe, Skorpion) – sonst wie in der Arena
function drawMobX(m){if(m.k!=="krabbe"&&m.k!=="skorpion"){drawArenaMob(m);return}const d=m.d,s=m.r/20*1.45,wob=Math.sin(m.ph*16);X.save();X.translate(m.x,m.y-m.z);X.scale(m.face*s,s);ink(2.4);
 if(m.k==="krabbe"){for(let k=0;k<3;k++)for(const sd of[-1,1]){X.beginPath();X.moveTo(-6+k*6,sd*6);X.lineTo(-10+k*7+wob*2,sd*16);X.lineTo(-12+k*7,sd*20);X.stroke()}
  for(const sd of[-1,1]){X.fillStyle=d.c;X.beginPath();X.moveTo(8,sd*8);X.quadraticCurveTo(18,sd*16,22,sd*14);X.stroke();X.beginPath();X.ellipse(26,sd*15,7,5,sd*.4,0,TAU);X.fill();X.stroke();X.fillStyle=d.c2;X.beginPath();X.moveTo(30,sd*13);X.lineTo(36+wob*2*sd,sd*10);X.lineTo(31,sd*17);X.fill()}
  const g=X.createRadialGradient(-2,-6,2,0,0,20);g.addColorStop(0,"#ffb8a0");g.addColorStop(1,m.gold?"#d8a020":d.c);X.fillStyle=g;X.beginPath();X.ellipse(0,0,15,12,0,0,TAU);X.fill();X.stroke();
  for(const sd of[-1,1]){X.beginPath();X.moveTo(10,sd*4);X.lineTo(15,sd*6);X.stroke();X.fillStyle="#fff";X.beginPath();X.arc(16,sd*6,3,0,TAU);X.fill();X.stroke();X.fillStyle=INK;X.beginPath();X.arc(17,sd*6,1.4,0,TAU);X.fill()}}
 else{for(let k=0;k<4;k++)for(const sd of[-1,1]){X.beginPath();X.moveTo(-4+k*6,sd*5);X.lineTo(-8+k*7+wob*2,sd*15);X.stroke()}
  for(const sd of[-1,1]){X.fillStyle=d.c;X.beginPath();X.moveTo(10,sd*4);X.lineTo(22,sd*10);X.stroke();X.beginPath();X.ellipse(26,sd*11,6,4,0,0,TAU);X.fill();X.stroke()}
  X.fillStyle=m.gold?"#ffd75a":d.c;X.beginPath();X.ellipse(2,0,13,9,0,0,TAU);X.fill();X.stroke();X.fillStyle=d.c2;for(let k=0;k<3;k++){X.fillRect(-6+k*6,-7,2.5,14)}
  // Schwanz über dem Rücken mit Stachel
  const tw=Math.sin(m.ph*5)*.15;X.strokeStyle=INK;X.lineWidth=7;X.beginPath();X.moveTo(-10,0);X.quadraticCurveTo(-26,-4,-22,-22+tw*20);X.quadraticCurveTo(-16,-32,-4,-30);X.stroke();X.strokeStyle=d.c;X.lineWidth=4;X.stroke();
  X.fillStyle="#3a1a0e";X.beginPath();X.moveTo(-4,-34);X.lineTo(6,-28);X.lineTo(-4,-25);X.closePath();X.fill();X.fillStyle="#2a1a0e";X.beginPath();X.arc(12,-2,1.8,0,TAU);X.arc(12,2,1.8,0,TAU);X.fill()}
 if(m.hitFl>0){X.globalCompositeOperation="lighter";X.fillStyle="rgba(255,255,255,"+(m.hitFl*3)+")";X.beginPath();X.ellipse(0,0,22,15,0,0,TAU);X.fill();X.globalCompositeOperation="source-over"}X.restore();
 if(m.hp<m.max){const w=m.r*2,yy=m.y-m.z-m.r*1.5-14;X.fillStyle="rgba(0,0,0,.5)";X.fillRect(m.x-w/2-1,yy-1,w+2,7);X.fillStyle=m.hp/m.max>.4?"#7be36b":"#ff6a5a";X.fillRect(m.x-w/2,yy,w*m.hp/m.max,5)}}
function drawWM(m){gshadow(m.x,m.y+3,m.r*1.35,m.r*.5,.3);drawMobX(m)}
window.QM={WM,wmSpawn,WMT};


// ================= Rüstungen, Zauberbücher, Runenturm, Verlies =================
const ARR=[{n:"Gewöhnlich",c:"#cfcfcf",sl:1,mx:3},{n:"Selten",c:"#5aa8ff",sl:1,mx:4},{n:"Episch",c:"#b06aff",sl:2,mx:5},{n:"Legendär",c:"#ffc93c",sl:2,mx:6},{n:"Mythisch",c:"#ff6ad5",sl:3,mx:8},{n:"Limitiert",c:"#ffe14a",sl:3,mx:8}];
const ASL={k:"Helm",b:"Harnisch",c:"Umhang"},API={k:0,b:1,c:2};
// m: [Grundfarbe, Schatten, Glanz/Besatz] · st: [Helm, Harnisch, Umhang] · fx: pro Teil · fxB: nur Harnisch · sb: Set-Bonus · f: ab Verlies-Ebene
const ASET={
 leder:{n:"Leder",r:0,m:["#b07a40","#6a4420","#e2bc82"],st:["kappe","wams","plain"],pn:["Lederkappe","Lederwams","Wanderumhang"],def:[2,3,1],fx:{},sb:{spd:4},sbt:"+4 % Tempo",src:"Glut-Schmiede, Truhen"},
 rinde:{n:"Rinden",r:0,m:["#7a5a3a","#4a3420","#8ed25a"],st:["blatt","rinde","blatt"],pn:["Blätterhelm","Rindenpanzer","Moosumhang"],def:[2,3,1],fx:{tr:2},sb:{regen:1},sbt:"Heilt langsam Herzen",src:"Truhen, Waldgegner"},
 eisen:{n:"Eisen",r:1,m:["#c4ced8","#5e6c7c","#f4f8fc"],st:["eisen","platte","ritter"],pn:["Eisenhelm","Eisenharnisch","Ritterumhang"],def:[4,6,2],fx:{},sb:{def:4,inv:.3},sbt:"+4 Rüstung, länger unverwundbar",src:"Glut-Schmiede, Verlies"},
 muschel:{n:"Muschel",r:1,m:["#ffc4b0","#c86a58","#fff2e4"],st:["muschel","schuppe","welle"],pn:["Muschelhelm","Schuppenhemd","Wellenumhang"],def:[3,5,2],fx:{swim:8},sb:{swim:20,coin:5},sbt:"+20 % Schwimmen, +5 % Münzen",src:"Verlies, Korallenküste"},
 frost:{n:"Frost",r:2,m:["#c8f2ff","#3a7ab8","#ffffff"],st:["zacken","platte","fell"],pn:["Frostkrone","Eisharnisch","Schneefell"],def:[5,8,3],fx:{inv:.15},sb:{thorn:25},sbt:"25 % Dornen: Angreifer bekommen Frostschaden",src:"Verlies ab Ebene 3",f:3},
 glut:{n:"Glut",r:2,m:["#ff8a3a","#8a2a10","#ffd06a"],st:["horn","platte","flamme"],pn:["Glutgehörn","Glutpanzer","Flammenmantel"],def:[5,8,3],fx:{dmg:5},sb:{dmg:10},sbt:"+10 % Schaden",src:"Glut-Schmiede, Verlies ab Ebene 3",f:3},
 kristall:{n:"Kristall",r:2,m:["#ff9af0","#7a3ab0","#ffe8ff"],st:["zacken","kristall","glanz"],pn:["Kristallhelm","Kristallpanzer","Funkelumhang"],def:[5,8,3],fx:{coin:4},sb:{coin:10,tr:5},sbt:"+10 % Münzen, +5 % Reichweite",src:"Verlies ab Ebene 5",f:5},
 gold:{n:"Königs",r:3,m:["#ffd75a","#a86e10","#fff4b0"],st:["krone","platte","koenig"],pn:["Königskrone","Königsharnisch","Königsmantel"],def:[7,11,4],fx:{coin:6},fxB:{hp:1},sb:{coin:15},sbt:"+15 % Münzen",src:"Verlies ab Ebene 8",f:8},
 drache:{n:"Drachen",r:3,m:["#3ac07a","#145a3a","#ffd75a"],st:["drache","schuppe","fluegel"],pn:["Drachenkopf","Drachenschuppen","Drachenflügel"],def:[8,12,5],fx:{dmg:6},fxB:{hp:1},sb:{dmg:15,jmp:10},sbt:"+15 % Schaden, +10 % Sprung",src:"Verlies ab Ebene 10",f:10},
 schatten:{n:"Schatten",r:4,m:["#5a3a7a","#1a0a2a","#c49aff"],st:["horn","robe","schatten"],pn:["Schattenhörner","Schattenrobe","Schattenschleier"],def:[9,14,6],fx:{spd:5,inv:.2},fxB:{hp:1},sb:{spd:10,inv:.6},sbt:"+10 % Tempo, viel länger unverwundbar",src:"Verlies ab Ebene 15 (sehr selten)",f:15},
 stern:{n:"Sternen",r:4,m:["#2e3a8a","#10123a","#ffe14a"],st:["stern","kristall","sterne"],pn:["Sternenhelm","Sternenrüstung","Nachthimmel"],def:[10,15,6],fx:{dmg:6},fxB:{hp:2},sb:{dmg:15,regen:2},sbt:"+15 % Schaden, heilt Herzen",src:"Verlies ab Ebene 18 (sehr selten)",f:18}};
// Zauberbücher
const ENC={schutz:{n:"Schutz",c:"#8ab4ff",fx:l=>({def:[0,3,6,10][l]}),d:l=>"+"+[0,3,6,10][l]+" Rüstung"},
 dornen:{n:"Dornen",c:"#7ad04a",fx:l=>({thorn:[0,15,30,50][l]}),d:l=>[0,15,30,50][l]+" % Chance: Angreifer bekommt Schaden"},
 flink:{n:"Flinkheit",c:"#7fd8ff",fx:l=>({spd:l*4}),d:l=>"+"+l*4+" % Tempo"},
 glueck:{n:"Glück",c:"#ffc93c",fx:l=>({coin:l*5}),d:l=>"+"+l*5+" % Münzen"},
 leben:{n:"Lebenskraft",c:"#ff5a7a",fx:l=>({regen:l}),d:l=>"Heilt nach und nach Herzen (Stufe "+l+")"},
 feder:{n:"Federsprung",c:"#e8e2ff",fx:l=>({jmp:l*8}),d:l=>"+"+l*8+" % Sprunghöhe"},
 flosse:{n:"Flossen",c:"#3ac0d8",fx:l=>({swim:l*15}),d:l=>"+"+l*15+" % Schwimmtempo"},
 schaerfe:{n:"Schärfe",c:"#ff7a5a",fx:l=>({dmg:l*8}),d:l=>"+"+l*8+" % Zungenschaden"},
 magnet:{n:"Magnet",c:"#c07aff",fx:l=>({tr:l*6}),d:l=>"+"+l*6+" % Zungen-Reichweite"}};
const ROM=["","I","II","III"];
const FXN={def:v=>"+"+v+" Rüstung",hp:v=>"+"+v+" Herz"+(v>1?"en":""),dmg:v=>"+"+v+" % Schaden",coin:v=>"+"+v+" % Münzen",spd:v=>"+"+v+" % Tempo",tr:v=>"+"+v+" % Reichweite",inv:v=>"+"+(Math.round(v*10)/10).toString().replace(".",",")+" s unverwundbar",jmp:v=>"+"+v+" % Sprung",swim:v=>"+"+v+" % Schwimmen",thorn:v=>v+" % Dornen",regen:v=>"Heilung Stufe "+v};
// ---------- Speicher ----------
if(!S.arm||typeof S.arm!=="object"||Array.isArray(S.arm))S.arm={};if(!S.armE||typeof S.armE!=="object")S.armE={};if(!S.bk||typeof S.bk!=="object")S.bk={};
for(const p of"kbc")if(S.armE[p]&&!S.arm[S.armE[p]])S.armE[p]="";
let armDirty=1,ARC=null,ARLK=null;
const armUid=()=>"a"+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36);
const itSrc=it=>it.L||ASET[it.set]||ASET.leder;
const itName=it=>(it.L?it.L.n:itSrc(it).pn[API[it.p]])+(it.lv?" +"+it.lv:"");
const itCol=it=>ARR[Math.min(5,it.r|0)].c;
function itDef(it){const s=itSrc(it);return Math.round(s.def[API[it.p]]*(1+.15*(it.lv|0)))}
function itFx(it){const s=itSrc(it),o={};const add=f=>{for(const k in f)o[k]=(o[k]||0)+f[k]};if(it.L)add(s.fx);else{add(s.fx||{});if(it.p==="b"&&s.fxB)add(s.fxB)}
 for(const e in it.en||{})if(ENC[e])add(ENC[e].fx(it.en[e]));return o}
function itDesc(it){const fx=itFx(it),a=["Rüstung "+itDef(it)];for(const k in fx)if(k!=="def"&&fx[k])a.push(FXN[k](Math.round(fx[k]*10)/10));if(fx.def)a.push(FXN.def(fx.def));return a.join(" · ")}
function itEnc(it){const e=Object.keys(it.en||{});return e.length?e.map(k=>`<b style="color:${ENC[k].c}">${ENC[k].n} ${ROM[it.en[k]]}</b>`).join(", "):""}
function armEq(){const o={};for(const p of"kbc"){const u=S.armE[p];o[p]=u&&S.arm[u]?S.arm[u]:null}return o}
function armCalc(){if(ARC&&!armDirty)return ARC;armDirty=0;ARLK=null;const o={def:0,hp:0,dmg:0,coin:0,spd:0,tr:0,inv:0,jmp:0,swim:0,thorn:0,regen:0},E=armEq();
 for(const p of"kbc"){const it=E[p];if(!it)continue;o.def+=itDef(it);const fx=itFx(it);for(const k in fx)o[k]=(o[k]||0)+fx[k]}
 const sk=E.k&&E.b&&E.c&&!E.k.L&&E.k.set===E.b.set&&E.b.set===E.c.set?E.k.set:"";if(sk){const s=ASET[sk];o.def=Math.round(o.def*1.25);for(const k in s.sb||{})o[k]=(o[k]||0)+s.sb[k];o.set=sk}
 o.blk=Math.min(.5,o.def/(o.def+70));ARC=o;return o}
const armStat=k=>armCalc()[k]||0;
function itLook(it){const s=itSrc(it);return{m:s.m,s:s.st?s.st[API[it.p]]:s.s,r:it.r,glow:it.r>=3,lim:!!it.L}}
function armLooks(){armCalc();if(ARLK)return ARLK;const E=armEq();ARLK={k:E.k&&itLook(E.k),b:E.b&&itLook(E.b),c:E.c&&itLook(E.c)};if(!ARLK.k&&!ARLK.b&&!ARLK.c)ARLK=null;return ARLK}
function armAdd(it,quiet){it.u=armUid();it.lv=it.lv|0;it.en=it.en||{};const n=Object.keys(S.arm).length;
 if(n>=120){const v=armValue(it);S.coins+=v;coinDraw();if(!quiet)banner("Rüstungstruhe voll",itName(it)+" → "+v+" Münzen","coin");return it}
 S.arm[it.u]=it;if(!S.armE[it.p]){S.armE[it.p]=it.u;hpDraw()}armDirty=1;return it}
const armValue=it=>Math.round([40,120,350,900,2200,3000][Math.min(5,it.r)]*(1+.3*(it.lv|0)));
function armRoll(r,f){const sets=Object.keys(ASET).filter(k=>ASET[k].r===r&&(f==null||f>=(ASET[k].f|0)));const pool=sets.length?sets:Object.keys(ASET).filter(k=>ASET[k].r===r);
 const set=pool[Math.floor(Math.random()*pool.length)]||"leder";return armAdd({set,p:"kbc"[Math.floor(Math.random()*3)],r:ASET[set].r})}
function bookAdd(id,l){const k=id+l;S.bk[k]=(S.bk[k]|0)+1}
function bookRoll(maxL){const ids=Object.keys(ENC),id=ids[Math.floor(Math.random()*ids.length)];const x=Math.random();let l=1;if(maxL>=3&&x<.06)l=3;else if(maxL>=2&&x<.3)l=2;bookAdd(id,l);return{id,l}}
// ---------- Limitierte Rüstung (nur heute / nur diese Woche) ----------
const LIMN=["Polarlicht","Mondsilber","Sonnenwend","Nebelgeist","Sternschnuppen","Feuerwerk","Regenbogen","Gewitter","Zwielicht","Kometen","Morgenrot","Tiefsee","Bernstein","Aurora","Funkenflug","Eisblüten","Sturmvogel","Glühwurm"];
const LIMS={k:["horn","zacken","krone","drache","stern","muschel"],b:["platte","schuppe","kristall","robe"],c:["sterne","flamme","glanz","fluegel","schatten","koenig","welle"]};
function armHex(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return"#"+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,"0")).join("")}
function limGen(kind,key){const r=sRnd("arm"+kind+key),wk=kind==="w",p="kbc"[Math.floor(r()*3)],h=Math.floor(r()*360);
 const m=[armHex(h,78,60),armHex((h+25)%360,70,26),armHex((h+160)%360,95,82)],sty=LIMS[p][Math.floor(r()*LIMS[p].length)];
 const pool=wk?[["hp",2],["dmg",25],["coin",18],["spd",12],["jmp",20],["thorn",40],["regen",2],["tr",15],["inv",.6]]:[["hp",1],["dmg",15],["coin",10],["spd",8],["jmp",12],["thorn",25],["regen",1],["tr",10],["inv",.4]];
 const fx={};for(let i=0;i<(wk?3:2);i++){const j=Math.floor(r()*pool.length);const e=pool.splice(j,1)[0];fx[e[0]]=e[1]}
 const n=LIMN[Math.floor(r()*LIMN.length)]+"-"+{k:"Helm",b:"Harnisch",c:"Umhang"}[p];
 const d=wk?[13,19,8]:[9,14,6];return{id:"L"+kind+"-"+key,p,n,m,st:null,s:sty,def:d,fx,wk,key}}
const limDay=()=>limGen("d",today()),limWeek=()=>limGen("w",wkKey());
const limOwn=L=>Object.values(S.arm).some(it=>it.L&&it.L.id===L.id)||(S.limG||{})[L.id];
function limGive(L,src){if(limOwn(L))return null;S.limG=S.limG||{};S.limG[L.id]=1;const it=armAdd({L,p:L.p,r:5});
 banner(L.wk?"WOCHEN-RÜSTUNG!":"TAGES-RÜSTUNG!",L.n+" – gibt es nie wieder!","trophy");sfx("fanfare");shake=12;
 for(let i=0;i<60;i++){const a=Math.random()*TAU;PT.push({x:F.x,y:F.y,z:40,vx:Math.cos(a)*300,vy:Math.sin(a)*200,vz:250+Math.random()*250,t:1.4+Math.random()*.6,c:i%2?L.m[0]:L.m[2],r:3+Math.random()*3})}save();return it}
// ---------- Wirkung im Spiel ----------
function armBlock(dx,dy){const c=armCalc();if(c.blk<=0||Math.random()>=c.blk)return false;F.inv=Math.max(F.inv,.7);const L=Math.hypot(dx,dy)||1;F.vx=dx/L*180;F.vy=dy/L*180;
 floatTxt(F.x,F.y-90,"Geblockt!","#bfe0ff");sfx("clack");vfx("ring",F.x,F.y-30,{c:"#bfe0ff",r0:16,r1:70,w:5});return true}
function armThorn(){const p=armStat("thorn");if(p<=0||Math.random()*100>=p)return;let best=null,bd=150;const L=AR.on?AR.mobs:(typeof WM!=="undefined"?WM:[]);
 for(const m of L){if(m.hp<=0)continue;const d=Math.hypot(m.x-F.x,m.y-F.y);if(d<bd){bd=d;best=m}}if(!best)return;const t={st:1};
 vfx("ring",F.x,F.y-24,{c:"#7ad04a",r0:20,r1:110,w:6});floatTxt(best.x,best.y-best.z-50,"Dornen!","#9aff5a");if(AR.on)arHit(t,best.x,best.y-best.z-best.r*.3);else wmHit(t,best.x,best.y-best.z-best.r*.3)}
let rgT=0;const RGI=[0,60,42,30,22,16,12];
function armStep(dt){const c=armCalc();if(c.regen>0&&F.hp>0&&F.hp<maxHp()){rgT+=dt;if(rgT>=RGI[Math.min(6,c.regen)]){rgT=0;F.hp++;hpDraw();floatTxt(F.x,F.y-90,"+1 Herz","#ff86a8");pop(F.x,F.y-30,"#ff86a8",8,80)}}else rgT=0;
 const L=armLooks();if(!L)return;for(const p of"kbc"){const l=L[p];if(!l||!(l.glow||l.lim))continue;if(Math.random()<(l.lim||l.r>=4?.22:.1)*dt*60){const a=Math.random()*TAU;pk({x:F.x+Math.cos(a)*26,y:F.y+Math.sin(a)*8,z:10+Math.random()*50,vx:0,vy:0,vz:30+Math.random()*40,t:.9,c:Math.random()<.5?l.m[2]:l.m[0],r:2+Math.random()*1.5,k:"st",fl:1})}}}
// Beute von Weltgegnern
function wmLoot(m){const g=m.gold;if(Math.random()<(g?.2:.012)){const it=armRoll(g?(Math.random()<.3?2:1):(Math.random()<.25?1:0));floatTxt(m.x,m.y-80,itName(it),itCol(it));sfx("treasure")}
 if(Math.random()<(g?.25:.008)){const b=bookRoll(g?2:1);floatTxt(m.x,m.y-100,"Zauberbuch: "+ENC[b.id].n+" "+ROM[b.l],ENC[b.id].c);sfx("treasure")}}
// ---------- Zeichnen am Frosch ----------
let AVW=null;
function aG(x0,y0,x1,y1,m){const g=X.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,m[2]);g.addColorStop(.38,m[0]);g.addColorStop(1,m[1]);return g}
function bodyClip(v){X.beginPath();X.ellipse(0,-20,v===0?24:25,20,0,0,TAU);X.clip()}
function reStroke(v){ink(3);X.beginPath();X.ellipse(0,-20,v===0?24:25,20,0,0,TAU);X.stroke()}
function sweep(L,y0,y1){if(!L.glow&&!L.lim)return;const k=((T*.7)%1.6)-.3,x=-30+k*60;const g=X.createLinearGradient(x-12,0,x+12,0);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.5,"rgba(255,255,255,.55)");g.addColorStop(1,"rgba(255,255,255,0)");X.fillStyle=g;X.fillRect(-30,y0,60,y1-y0)}
function rivet(x,y,m){X.fillStyle=m[2];X.beginPath();X.arc(x,y,1.8,0,TAU);X.fill();X.strokeStyle=m[1];X.lineWidth=1;X.stroke()}
function armCape(v){const L=AVW&&AVW.c;if(!L)return;const m=L.m,run=AVW.run,air=AVW.air,f=Math.sin(T*(run?11:3))*(run?4:1.6)+(air?6:0);
 X.save();ink(3);
 if(v===0){const g=X.createLinearGradient(0,-34,-30,6);g.addColorStop(0,m[0]);g.addColorStop(1,m[1]);X.fillStyle=g;
  X.beginPath();X.moveTo(4,-37);X.quadraticCurveTo(-30-f*.4,-46-(air?6:0),-46-f,-14-(air?10:0));X.quadraticCurveTo(-52-f*1.5,2,-40-f,9-(air?8:0));X.quadraticCurveTo(-22,4,-6,7);X.quadraticCurveTo(-2,-14,4,-37);X.closePath();X.fill();X.stroke();
  capeDeco(L,v,f)}
 else if(v===1){X.fillStyle=m[1];X.beginPath();X.moveTo(-17,-36);X.quadraticCurveTo(-36-f*.5,-22,-40-f*.6,2);X.quadraticCurveTo(0,8,40+f*.6,2);X.quadraticCurveTo(36+f*.5,-22,17,-36);X.closePath();X.fill();X.stroke();
  X.fillStyle=m[0];X.beginPath();X.moveTo(-21,-31);X.quadraticCurveTo(-34-f*.5,-18,-37-f*.6,0);X.lineTo(-27,1);X.quadraticCurveTo(-27,-18,-21,-31);X.fill();X.beginPath();X.moveTo(21,-31);X.quadraticCurveTo(34+f*.5,-18,37+f*.6,0);X.lineTo(27,1);X.quadraticCurveTo(27,-18,21,-31);X.fill();X.strokeStyle=m[2];X.lineWidth=2.4;X.beginPath();X.moveTo(-39-f*.6,1);X.quadraticCurveTo(-32,4,-26,3);X.moveTo(39+f*.6,1);X.quadraticCurveTo(32,4,26,3);X.stroke()}
 else{const g=X.createLinearGradient(0,-36,0,0);g.addColorStop(0,m[0]);g.addColorStop(1,m[1]);X.fillStyle=g;
  X.beginPath();X.moveTo(-18,-38);X.quadraticCurveTo(-31-f*.3,-20,-34-f*.5,2);for(let i=0;i<=6;i++){const xx=-34+i*68/6;X.lineTo(xx+f*.2*(i%2?1:-1),(i%2?3:-1)+Math.sin(T*4+i)*1.2)}X.quadraticCurveTo(31+f*.3,-20,18,-38);X.quadraticCurveTo(0,-42,-18,-38);X.closePath();X.fill();X.stroke();
  X.save();X.clip();X.strokeStyle="rgba(0,0,0,.18)";X.lineWidth=2.4;for(const xx of[-14,-2,10]){X.beginPath();X.moveTo(xx*.6,-34);X.quadraticCurveTo(xx+f*.3,-18,xx*1.25,0);X.stroke()}capeDeco(L,v,f);sweep(L,-40,4);X.restore();
  X.fillStyle=m[2];ink(2);X.beginPath();X.ellipse(-12,-35,4,3,0,0,TAU);X.fill();X.stroke();X.beginPath();X.ellipse(12,-35,4,3,0,0,TAU);X.fill();X.stroke()}
 X.restore()}
function capeDeco(L,v,f){const m=L.m,s=L.s;X.save();
 if(s==="sterne"){X.fillStyle=m[2];for(const[a,b,r]of v===0?[[-20,-22,2.4],[-28,-8,1.8],[-14,-6,2],[-32,0,1.5]]:[[-14,-26,2.4],[8,-20,2],[-4,-10,1.8],[16,-6,2.2],[-18,-4,1.6]]){star(a,b,r*1.8,r*.7);X.fill()}}
 else if(s==="flamme"){X.fillStyle=m[2];const y0=v===0?0:-2;for(let i=0;i<5;i++){const xx=v===0?-34-f+i*5:-26+i*13,h=6+Math.sin(T*9+i)*3;X.beginPath();X.moveTo(xx-4,y0+2);X.quadraticCurveTo(xx,y0-h*1.6,xx+1,y0-h*2.2);X.quadraticCurveTo(xx+3,y0-h,xx+4,y0+2);X.fill()}}
 else if(s==="fell"||s==="koenig"){X.fillStyle="#fffdf6";ink(2);if(v===0){X.beginPath();X.ellipse(-6,-33,9,4.5,-.3,0,TAU);X.fill();X.stroke()}else{X.beginPath();X.ellipse(0,-37,19,5,0,0,TAU);X.fill();X.stroke()}
  if(s==="koenig"){X.fillStyle="#1a1a1a";for(const[a,b]of v===0?[[-24,-14],[-30,-2],[-16,-4]]:[[-14,-24],[6,-18],[-6,-8],[16,-10],[-20,-6]]){X.beginPath();X.moveTo(a,b-3);X.lineTo(a+1.6,b+2);X.lineTo(a-1.6,b+2);X.fill()}}}
 else if(s==="fluegel"){X.strokeStyle=m[1];X.lineWidth=2.2;const pts=v===0?[[-30,-10],[-34,-1],[-22,2]]:[[-24,-6],[-8,0],[8,0],[24,-6]];for(const[a,b]of pts){X.beginPath();X.moveTo(v===0?-4:0,-34);X.quadraticCurveTo(a*.5,(b-34)*.5,a,b);X.stroke()}}
 else if(s==="schatten"){X.globalAlpha=.55;X.fillStyle=m[2];for(let i=0;i<4;i++){const a=T*1.5+i*1.6,xx=(v===0?-22:0)+Math.cos(a)*12,yy=-14+Math.sin(a*1.3)*8;X.beginPath();X.arc(xx,yy,2.4,0,TAU);X.fill()}}
 else if(s==="welle"){X.strokeStyle=m[2];X.lineWidth=2;for(const yy of[-20,-9]){X.beginPath();for(let k=0;k<7;k++){const xx=(v===0?-34:-24)+k*7;X.quadraticCurveTo(xx-2,yy-4,xx+1.5,yy)}X.stroke()}}
 else if(s==="glanz"){X.fillStyle=m[2];for(let i=0;i<5;i++){const tw=Math.max(0,Math.sin(T*3+i*1.7));if(tw<.2)continue;const xx=(v===0?-26:-16)+(i*13)%30,yy=-28+(i*11)%24;star(xx,yy,3.5*tw,1.2*tw);X.fill()}}
 else if(s==="blatt"){X.fillStyle=m[2];ink(1.6);for(let i=0;i<5;i++){const xx=v===0?-32-f+i*5:-26+i*13,yy=v===0?2:0;X.beginPath();X.ellipse(xx,yy,3.4,5.5,.4,0,TAU);X.fill();X.stroke()}}
 else if(s==="ritter"){X.fillStyle=m[2];ink(1.6);if(v===2){X.beginPath();X.moveTo(-7,-26);X.lineTo(7,-26);X.lineTo(7,-16);X.quadraticCurveTo(0,-9,-7,-16);X.closePath();X.fill();X.stroke();X.strokeStyle="#c83a3a";X.lineWidth=2.4;X.beginPath();X.moveTo(0,-24);X.lineTo(0,-14);X.moveTo(-5,-20);X.lineTo(5,-20);X.stroke()}}
 if(s!=="flamme"&&s!=="blatt"){X.strokeStyle=m[2];X.lineWidth=2.4;X.globalAlpha=.9;X.beginPath();if(v===0){X.moveTo(-31-f,5);X.quadraticCurveTo(-20,1,-9,4)}else if(v===2){X.moveTo(-28,-3);X.lineTo(28,-3)}X.stroke()}
 X.restore()}
function armChest(v){const L=AVW&&AVW.b;if(!L)return;const m=L.m,s=L.s;X.save();bodyClip(v);
 // Oberkante: Seitenansicht schräg (Kinn frei), vorne unter dem Mund
 X.beginPath();if(v===0){X.moveTo(-30,-31);X.lineTo(4,-24);X.quadraticCurveTo(16,-20,30,-19);X.lineTo(30,6);X.lineTo(-30,6)}else{const t=v===1?-17:-25;X.moveTo(-30,t-5);X.quadraticCurveTo(0,t+3,30,t-5);X.lineTo(30,6);X.lineTo(-30,6)}X.closePath();X.clip();
 X.fillStyle=s==="wams"||s==="robe"||s==="rinde"?m[0]:aG(-20,-30,18,2,m);X.fillRect(-30,-40,60,46);
 if(s==="wams"){X.strokeStyle=m[2];X.lineWidth=1.4;X.setLineDash([2.5,2.5]);X.beginPath();X.moveTo(-26,-14);X.quadraticCurveTo(0,-8,26,-14);X.moveTo(v===0?-6:0,-26);X.lineTo(v===0?-2:0,0);X.stroke();X.setLineDash([]);X.fillStyle=m[1];X.fillRect(-30,-9,60,5);X.fillStyle="#ffd75a";ink(1.4);X.fillRect(v===0?6:-3.5,-10,7,7);X.strokeRect(v===0?6:-3.5,-10,7,7)}
 else if(s==="rinde"){X.strokeStyle=m[1];X.lineWidth=2;for(let i=-5;i<=5;i++){X.beginPath();X.moveTo(i*5,-34);X.quadraticCurveTo(i*5+3,-16,i*5-1,4);X.stroke()}X.fillStyle=m[2];ink(1.5);X.beginPath();X.ellipse(v===0?-10:8,-12,4,7,.6,0,TAU);X.fill();X.stroke()}
 else if(s==="platte"){X.strokeStyle=m[1];X.lineWidth=1.8;for(const y of[-14,-5]){X.beginPath();X.moveTo(-30,y-4);X.quadraticCurveTo(0,y+3,30,y-4);X.stroke()}X.fillStyle="rgba(255,255,255,.45)";X.beginPath();X.ellipse(v===0?-8:-9,-22,10,3,-.3,0,TAU);X.fill();
  for(const[a,b]of v===0?[[-18,-21],[16,-14],[-20,-6],[18,-5]]:[[-17,-11],[17,-11],[-19,-2],[19,-2]])rivet(a,b,m)}
 else if(s==="schuppe"){for(let r=0;r<8;r++){const y=-32+r*5;for(let c=-7;c<=7;c++){const x=c*6+(r%2?3:0);X.fillStyle=(r+c)%3?m[0]:m[2];X.beginPath();X.arc(x,y,3.6,0,Math.PI);X.fill();X.strokeStyle=m[1];X.lineWidth=1;X.stroke()}}}
 else if(s==="kristall"){const P=[[-30,-30],[-14,-34],[2,-30],[20,-34],[30,-26],[-24,-14],[-6,-18],[12,-16],[28,-12],[-28,0],[-12,-2],[6,0],[24,2]];X.strokeStyle=m[2];X.lineWidth=1.3;
  for(let i=0;i<P.length-5;i++){const a=P[i],b=P[i+1],c=P[i+5];X.fillStyle=i%2?m[0]:mixHex(m[0],"#ffffff",.25);X.beginPath();X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1]);X.lineTo(c[0],c[1]);X.closePath();X.fill();X.stroke()}}
 else if(s==="robe"){X.fillStyle=m[1];X.fillRect(v===0?6:-4,-34,8,40);X.fillStyle=m[2];X.globalAlpha=.6+.4*Math.sin(T*3);X.font="bold 8px sans-serif";X.textAlign="center";X.fillText("ᚱ",v===0?-12:-14,-8);X.fillText("ᛟ",v===0?20:14,-8);X.globalAlpha=1;X.strokeStyle=m[2];X.lineWidth=1.6;X.beginPath();X.moveTo(-30,-3);X.lineTo(30,-3);X.stroke()}
 sweep(L,-36,6);
 // Kragen / Besatz an der Oberkante
 X.strokeStyle=m[1];X.lineWidth=5;X.beginPath();if(v===0){X.moveTo(-30,-31);X.lineTo(4,-24);X.quadraticCurveTo(16,-20,30,-19)}else{const t=v===1?-17:-25;X.moveTo(-30,t-5);X.quadraticCurveTo(0,t+3,30,t-5)}X.stroke();X.strokeStyle=m[2];X.lineWidth=2.4;X.stroke();
 X.restore();
 // Wappen vorne
 if(v===1&&s!=="robe"&&s!=="wams"){X.save();X.translate(0,-9);X.fillStyle=m[2];ink(1.8);X.beginPath();X.moveTo(-5.5,-5);X.lineTo(5.5,-5);X.lineTo(5.5,1);X.quadraticCurveTo(0,6,-5.5,1);X.closePath();X.fill();X.stroke();X.fillStyle=L.lim?m[0]:m[1];X.beginPath();X.arc(0,-1,2,0,TAU);X.fill();X.restore()}
 if(v!==2&&AVW.c){X.fillStyle=AVW.c.m[2];ink(1.6);for(const x of v===0?[-2]:[-15,15]){X.beginPath();X.arc(x,v===0?-30:-27,2.6,0,TAU);X.fill();X.stroke()}}
 reStroke(v)}
function armHelmB(v){const L=AVW&&AVW.k;if(!L)return;const m=L.m,s=L.s;const fx=v===0?-4:0;
 // Helmkuppel auf dem Kopf
 const W=v===0?25:27,cx=v===0?-3:0,top=s==="kappe"||s==="blatt"?-50:-55,ry=v===2?-29:-28,bw=v===2?-2:6;
 X.save();X.fillStyle=s==="kappe"||s==="blatt"?m[0]:aG(cx-W,top,cx+W*.7,ry,m);ink(3);
 X.beginPath();X.moveTo(cx-W,ry+1);X.bezierCurveTo(cx-W,-46,cx-W*.62,top,cx,top);X.bezierCurveTo(cx+W*.62,top,cx+W,-46,cx+W,ry+1);X.quadraticCurveTo(cx,ry+bw,cx-W,ry+1);X.closePath();X.fill();X.stroke();
 X.save();X.clip();
 if(s==="eisen"||s==="krone"||s==="stern"){X.strokeStyle=m[1];X.lineWidth=2;X.beginPath();X.moveTo(cx,top);X.lineTo(cx,ry+3);X.stroke()}
 if(s==="kappe"){X.strokeStyle=m[2];X.lineWidth=1.2;X.setLineDash([2,2]);X.beginPath();X.moveTo(cx-W+4,-36);X.quadraticCurveTo(cx,top+6,cx+W-4,-36);X.stroke();X.setLineDash([])}
 if(s==="drache"||s==="muschel"){X.fillStyle="rgba(0,0,0,.14)";for(let i=0;i<6;i++){X.beginPath();X.arc(cx-16+i*7,-40+(i%2)*4,4,0,Math.PI);X.fill()}}
 if(s==="zacken"||s==="kristall"){X.strokeStyle="rgba(255,255,255,.5)";X.lineWidth=1.4;X.beginPath();X.moveTo(cx-W,-36);X.lineTo(cx-6,top);X.lineTo(cx+8,-34);X.lineTo(cx+W,-46);X.stroke()}
 X.fillStyle="rgba(255,255,255,.45)";X.beginPath();X.ellipse(cx-9,top+9,9,3.4,-.35,0,TAU);X.fill();sweep(L,top,ry+4);X.restore();
 for(const rx of s==="eisen"||s==="platte"||s==="krone"?[-W+6,W-6]:[])rivet(cx+rx,ry-3,m);
 X.strokeStyle=m[1];X.lineWidth=5.5;X.beginPath();X.moveTo(cx-W,ry+1);X.quadraticCurveTo(cx,ry+bw,cx+W,ry+1);X.stroke();X.strokeStyle=m[2];X.lineWidth=2.6;X.stroke();X.restore();
 // Zierde hinter den Augen (Hörner, Zacken, Krone, Kamm …)
 X.save();ink(2.6);
 if(s==="horn"){const g=c=>{const gg=X.createLinearGradient(0,-40,0,-70);gg.addColorStop(0,m[1]);gg.addColorStop(1,m[2]);return gg};X.fillStyle=g();
  const H=(sx,big)=>{X.beginPath();X.moveTo(sx-6*Math.sign(sx||-1),-38);X.quadraticCurveTo(sx+18*Math.sign(sx||-1)*big,-46,sx+16*Math.sign(sx||-1)*big,-66*big+(1-big)*-20);X.quadraticCurveTo(sx+8*Math.sign(sx||-1),-48,sx+4*Math.sign(sx||-1),-36);X.closePath();X.fill();X.stroke()};
  if(v===0){H(-12,1);H(6,.8)}else{H(-18,1);H(18,1)}}
 else if(s==="zacken"){X.fillStyle=m[0];const xs=v===0?[[-16,14],[-8,20],[0,16],[8,10]]:[[-14,13],[-5,19],[5,19],[14,13]];for(const[x,h]of xs){X.beginPath();X.moveTo(x-5,-38);X.lineTo(x,-40-h);X.lineTo(x+5,-38);X.closePath();X.fill();X.stroke();X.fillStyle="rgba(255,255,255,.55)";X.beginPath();X.moveTo(x-1,-41);X.lineTo(x,-38-h);X.lineTo(x+1.6,-41);X.fill();X.fillStyle=m[0]}}
 else if(s==="krone"){const cx=fx,w=v===0?13:17;X.fillStyle=aG(cx-w,-60,cx+w,-40,m);X.beginPath();X.moveTo(cx-w,-39);X.lineTo(cx-w,-55);X.lineTo(cx-w/2,-48);X.lineTo(cx,-60);X.lineTo(cx+w/2,-48);X.lineTo(cx+w,-55);X.lineTo(cx+w,-39);X.closePath();X.fill();X.stroke();
  X.fillStyle="#ff4a5a";for(const x of[cx-w,cx,cx+w]){X.beginPath();X.arc(x,x===cx?-60:-55,2.4,0,TAU);X.fill();X.stroke()}}
 else if(s==="drache"){X.fillStyle=m[0];if(v===0){for(const[x,h]of[[-20,10],[-12,16],[-3,14]]){X.beginPath();X.moveTo(x-6,-36);X.quadraticCurveTo(x-6,-40-h,x+2,-42-h);X.quadraticCurveTo(x,-40,x+5,-38);X.closePath();X.fill();X.stroke()}}
  else{X.beginPath();X.moveTo(-6,-40);X.quadraticCurveTo(-4,-62,2,-66);X.quadraticCurveTo(2,-52,6,-40);X.closePath();X.fill();X.stroke()}
  X.fillStyle=m[2];for(const sx of v===0?[1]:[-1,1]){X.beginPath();X.moveTo(sx*(v===0?2:16),-40);X.quadraticCurveTo(sx*(v===0?-2:24),-52,sx*(v===0?-6:28),-58);X.quadraticCurveTo(sx*(v===0?2:22),-48,sx*(v===0?8:12),-40);X.fill();X.stroke()}}
 else if(s==="muschel"){X.save();X.translate(v===0?-12:0,-42);const g=X.createRadialGradient(0,0,2,0,0,18);g.addColorStop(0,m[2]);g.addColorStop(1,m[0]);X.fillStyle=g;X.beginPath();X.moveTo(0,4);for(let i=0;i<=6;i++){const a=Math.PI+i/6*Math.PI;X.lineTo(Math.cos(a)*16,Math.sin(a)*18-2)}X.closePath();X.fill();X.stroke();X.strokeStyle=m[1];X.lineWidth=1.4;for(let i=1;i<6;i++){const a=Math.PI+i/6*Math.PI;X.beginPath();X.moveTo(0,3);X.lineTo(Math.cos(a)*14,Math.sin(a)*16-2);X.stroke()}X.restore()}
 else if(s==="stern"){X.fillStyle=m[2];for(const[x,h]of v===0?[[-14,12],[-4,16],[6,12]]:[[-10,12],[0,17],[10,12]]){X.beginPath();X.moveTo(x-3.5,-38);X.lineTo(x,-40-h);X.lineTo(x+3.5,-38);X.fill();X.stroke()}}
 else if(s==="blatt"){X.fillStyle=m[2];X.beginPath();X.ellipse(v===0?-10:4,-52,6,12,v===0?-.7:.5,0,TAU);X.fill();X.stroke();X.strokeStyle=m[1];X.lineWidth=1.4;X.beginPath();X.moveTo(v===0?-6:2,-42);X.lineTo(v===0?-15:7,-61);X.stroke()}
 else if(s==="kappe"){const sx=v===0?-1:1,bx=v===0?-14:14;X.fillStyle="#e04a3a";X.beginPath();X.moveTo(bx,-44);X.quadraticCurveTo(bx+sx*22,-52,bx+sx*20,-74);X.quadraticCurveTo(bx+sx*8,-60,bx,-44);X.fill();X.stroke();X.strokeStyle="#ffd0b0";X.lineWidth=1.3;X.beginPath();X.moveTo(bx,-44);X.quadraticCurveTo(bx+sx*14,-56,bx+sx*20,-72);X.stroke()}
 else if(s==="eisen"){X.fillStyle=m[2];X.beginPath();X.moveTo(fx-3,-41);X.lineTo(fx,-54);X.lineTo(fx+3,-41);X.closePath();X.fill();X.stroke()}
 X.restore()}
function armHelmT(v){const L=AVW&&AVW.k;if(!L)return;const m=L.m,s=L.s;X.save();ink(2);
 if(s==="eisen"&&v!==2){X.fillStyle=aG(0,-30,0,-20,m);if(v===0){X.beginPath();X.moveTo(19,-31);X.lineTo(24,-29);X.lineTo(23,-21);X.lineTo(19,-23);X.closePath()}else{X.beginPath();X.moveTo(-2.4,-29);X.lineTo(2.4,-29);X.lineTo(1.6,-20);X.lineTo(-1.6,-20);X.closePath()}X.fill();X.stroke()}
 if((s==="krone"||s==="drache"||L.lim)&&v===1){X.fillStyle=L.lim?m[2]:"#ff4a5a";X.beginPath();X.moveTo(0,-31);X.lineTo(3,-27);X.lineTo(0,-23.5);X.lineTo(-3,-27);X.closePath();X.fill();X.stroke()}
 if(s==="stern"||L.lim&&L.r>=5){const k=.6+.4*Math.sin(T*3);X.strokeStyle=m[2];X.globalAlpha=.85;X.lineWidth=3;X.beginPath();X.ellipse(v===0?2:0,-66,15,4.5,0,0,TAU);X.stroke();X.globalAlpha=k*.5;X.lineWidth=7;X.stroke();X.globalAlpha=1}
 X.restore()}
// ---------- Vorschau-Bilder (Frosch mit Rüstung) ----------
const APV=new Map();
function armPrev(look,sz,dir){const key=JSON.stringify(look)+sz+(dir||"d");if(APV.has(key))return APV.get(key);if(APV.size>160)APV.clear();
 const c=document.createElement("canvas"),R=2;c.width=c.height=sz*R;const x=c.getContext("2d");const sd=dir==="r"||dir==="l",k=sz/(sd?132:118)*R;x.setTransform(k,0,0,k,sz*R*(dir==="r"?.58:dir==="l"?.42:.5),sz*R*.84);x.lineJoin="round";x.lineCap="round";
 const keep=X,kT=T;X=x;T=1.3;try{drawFrogAt(0,0,0,dir||"d",1,{arm:look,look:[0,0],run:false,air:false,swim:false,rp:0,land:0,stretch:0,vz:0,flip:0,blink:false,mo:false,happy:true,sac:0})}catch(e){}finally{X=keep;T=kT}
 const u=c.toDataURL();APV.set(key,u);return u}
const itImg=(it,sz)=>`<img class="armI" src="${armPrev({[it.p]:itLook(it)},sz||52,it.p==="c"?"u":"d")}" width="${sz||52}" height="${sz||52}" alt="">`;
function bookSvg(id,l,sz){const e=ENC[id],s=sz||44;return`<svg viewBox="0 0 64 64" width="${s}" height="${s}"><path d="M12 14 Q12 8 18 8 H50 V50 H18 Q12 50 12 56 Z" fill="${e.c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M12 56 Q12 50 18 50 H50 V58 H18 Q12 58 12 56 Z" fill="#fff6dc" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M18 8 V50" stroke="rgba(0,0,0,.25)" stroke-width="3"/>
 <circle cx="34" cy="27" r="11" fill="rgba(255,255,255,.35)" stroke="#fff6dc" stroke-width="2"/><path d="M34 19 L36 25 L42 27 L36 29 L34 35 L32 29 L26 27 L32 25 Z" fill="#fff6dc"/><text x="34" y="47" text-anchor="middle" font-size="10" font-weight="900" fill="#fff6dc" stroke="${INK}" stroke-width=".6">${ROM[l]}</text></svg>`}
const shieldSvg=`<svg viewBox="0 0 48 48" width="28" height="28"><path d="M24 4 L40 10 V22 Q40 36 24 44 Q8 36 8 22 V10 Z" fill="#c4ced8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M24 4 V44 Q8 36 8 22 V10 Z" fill="#8a9aac"/><path d="M24 4 L40 10 V22 Q40 36 24 44 Q8 36 8 22 V10 Z" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M24 14 L27 21 L34 22 L28.5 26.5 L30.5 34 L24 30 L17.5 34 L19.5 26.5 L14 22 L21 21 Z" fill="#ffd75a" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
// ---------- Ausrüstungs-Fenster ----------
let armSort="r";
function statLine(){const c=armCalc(),a=[`<b>Rüstung ${c.def}</b> (${Math.round(c.blk*100)} % Block)`];for(const k of["hp","dmg","coin","spd","tr","jmp","swim","thorn","regen","inv"])if(c[k])a.push(FXN[k](Math.round(c[k]*10)/10));if(c.set)a.push(`<b style="color:#ffd75a">Set-Bonus ${ASET[c.set].n}</b>`);return a.join(" · ")}
function showArmor(){const E=armEq(),L=armLooks();let h=`<h2><span class="ic2">${shieldSvg}</span> Ausrüstung</h2>
 <div class="armPv"><img src="${armPrev(L,120,"d")}" width="120" height="120" alt=""><img src="${armPrev(L,120,"r")}" width="120" height="120" alt=""><img src="${armPrev(L,120,"u")}" width="120" height="120" alt=""></div>
 <div class="sub" style="text-align:center">${statLine()}</div>`;
 for(const p of"kbc"){const it=E[p];h+=`<div class="card"><div class="ic">${it?itImg(it):`<span class="armE">${ASL[p]}</span>`}</div><div class="b"><div class="t" style="color:${it?itCol(it):"inherit"}">${it?itName(it):ASL[p]+": leer"}</div><div class="d">${it?ARR[it.r].n+" · "+itDesc(it):"Rüstung findest du im Verlies, in Truhen und bei der Schmiede."}</div>${it&&itEnc(it)?`<div class="d">${itEnc(it)}</div>`:""}</div>${it?`<button class="buy ghost" data-off="${p}">Ablegen</button>`:""}</div>`}
 const all=Object.values(S.arm).filter(it=>S.armE[it.p]!==it.u).sort((a,b)=>armSort==="r"?(b.r-a.r)||(b.lv-a.lv):API[a.p]-API[b.p]||(b.r-a.r));
 h+=`<div class="sub" style="margin-top:8px"><b>Rüstungstruhe</b> (${Object.keys(S.arm).length}/120) <button class="buy ghost sm" id="aSort">${armSort==="r"?"Nach Teil":"Nach Seltenheit"}</button></div>`;
 if(!all.length)h+=`<div class="sub">Noch nichts übrig. Trag, was du findest – bessere Teile tauchen tiefer im Verlies auf.</div>`;
 for(const it of all)h+=`<div class="card"><div class="ic">${itImg(it)}</div><div class="b"><div class="t" style="color:${itCol(it)}">${itName(it)}</div><div class="d">${ARR[it.r].n} ${ASL[it.p]}${it.L?(it.L.wk?" · Wochen-Stück "+it.L.key:" · Tages-Stück "+it.L.key.split("-").reverse().join(".")):""} · ${itDesc(it)}</div>${itEnc(it)?`<div class="d">${itEnc(it)}</div>`:""}</div><div class="col"><button class="buy" data-on="${it.u}">Anlegen</button>${it.L?"":`<button class="buy ghost sm" data-sell="${it.u}">${armValue(it)} ${IC("coin")}</button>`}</div></div>`;
 const bks=Object.keys(S.bk).filter(k=>S.bk[k]>0);h+=`<div class="sub" style="margin-top:8px"><b>Zauberbücher</b> – im Runenturm im Dorf verzauberst du damit deine Rüstung.</div>`;
 if(!bks.length)h+=`<div class="sub">Noch keine. Bücher gibt es im Verlies, bei goldenen Gegnern und in besseren Kisten.</div>`;
 else h+=`<div class="bkRow">${bks.map(k=>{const id=k.slice(0,-1),l=+k.slice(-1);return`<div class="bk" title="${ENC[id].n} ${ROM[l]}">${bookSvg(id,l,40)}<i>${S.bk[k]}</i></div>`}).join("")}</div>`;
 openOv(h);const B=$("ovB");
 B.querySelectorAll("[data-on]").forEach(b=>b.onclick=()=>{const it=S.arm[b.dataset.on];if(!it)return;S.armE[it.p]=it.u;armDirty=1;if(F.hp>maxHp())F.hp=maxHp();hpDraw();sfx("clack");save();showArmor()});
 B.querySelectorAll("[data-off]").forEach(b=>b.onclick=()=>{S.armE[b.dataset.off]="";armDirty=1;if(F.hp>maxHp())F.hp=maxHp();hpDraw();sfx("beep");save();showArmor()});
 B.querySelectorAll("[data-sell]").forEach(b=>b.onclick=()=>{const it=S.arm[b.dataset.sell];if(!it)return;if(it.r>=3&&!confirm(itName(it)+" wirklich für "+armValue(it)+" Münzen verkaufen?"))return;S.coins+=armValue(it);delete S.arm[it.u];armDirty=1;coinDraw();sfx("coin");save();showArmor()});
 const so=$("aSort");if(so)so.onclick=()=>{armSort=armSort==="r"?"p":"r";showArmor()}}
// ---------- Runenturm: Verzaubern ----------
let runSel="";
function encCost(it,l){return Math.round(120*l*(1+Math.min(5,it.r)*.8))}
function showRunen(){let h=`<h2><span class="ic2">${bookSvg("magnet",3,30)}</span> Runenturm</h2><div class="sub">Die alte Unke Runa liest deine Zauberbücher und brennt ihre Kraft in deine Rüstung. Je seltener ein Teil, desto mehr Zauber passen hinein. Zwei gleiche Bücher fügt sie zu einem stärkeren zusammen.</div>`;
 const its=Object.values(S.arm).sort((a,b)=>(S.armE[b.p]===b.u)-(S.armE[a.p]===a.u)||b.r-a.r);
 if(!its.length){h+=`<div class="sub"><b>Du hast noch keine Rüstung.</b> Hol dir welche im Verlies oder in der Glut-Schmiede.</div>`;openOv(h);return}
 if(!runSel||!S.arm[runSel])runSel=its[0].u;const it=S.arm[runSel],sl=ARR[Math.min(5,it.r)].sl,used=Object.keys(it.en||{}).length;
 h+=`<div class="sub"><b>1. Teil wählen</b></div><div class="armPick">${its.map(o=>`<button class="ap ${o.u===runSel?"on":""}" data-sel="${o.u}" style="border-color:${itCol(o)}">${itImg(o,46)}</button>`).join("")}</div>
 <div class="card"><div class="ic">${itImg(it)}</div><div class="b"><div class="t" style="color:${itCol(it)}">${itName(it)}</div><div class="d">Zauberplätze: ${used}/${sl}</div>${Object.keys(it.en).map(k=>`<div class="d"><b style="color:${ENC[k].c}">${ENC[k].n} ${ROM[it.en[k]]}</b> – ${ENC[k].d(it.en[k])} <button class="buy ghost sm" data-del="${k}">Löschen</button></div>`).join("")}</div></div>
 <div class="sub"><b>2. Buch wählen</b></div>`;
 const bks=Object.keys(S.bk).filter(k=>S.bk[k]>0).sort();if(!bks.length)h+=`<div class="sub">Keine Zauberbücher. Die findest du im Verlies (vor allem beim Gruftkönig), bei goldenen Gegnern und in Kisten.</div>`;
 for(const k of bks){const id=k.slice(0,-1),l=+k.slice(-1),e=ENC[id],has=it.en[id]|0,full=!has&&used>=sl,c=encCost(it,l),ok=!full&&has<l&&S.coins>=c;
  h+=`<div class="card"><div class="ic">${bookSvg(id,l,40)}</div><div class="b"><div class="t" style="color:${e.c}">${e.n} ${ROM[l]} <small>×${S.bk[k]}</small></div><div class="d">${e.d(l)}</div>${full?`<div class="d">Alle Plätze belegt – erst einen Zauber löschen.</div>`:has>=l?`<div class="d">Schon ${e.n} ${ROM[has]} drauf.</div>`:""}</div><div class="col"><button class="buy ${ok?"":"dis"}" data-enc="${k}">${c} ${IC("coin")}</button>${l<3&&S.bk[k]>=2?`<button class="buy ghost sm" data-mrg="${k}">2 → ${ROM[l+1]}</button>`:""}</div></div>`}
 openOv(h);const B=$("ovB");
 B.querySelectorAll("[data-sel]").forEach(b=>b.onclick=()=>{runSel=b.dataset.sel;sfx("beep");showRunen()});
 B.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{if(!confirm("Zauber wirklich löschen? Das Buch ist dann weg."))return;delete it.en[b.dataset.del];armDirty=1;hpDraw();save();showRunen()});
 B.querySelectorAll("[data-mrg]").forEach(b=>b.onclick=()=>{const k=b.dataset.mrg,id=k.slice(0,-1),l=+k.slice(-1);if((S.bk[k]|0)<2||l>=3)return;S.bk[k]-=2;bookAdd(id,l+1);sfx("treasure");banner("Zusammengefügt!",ENC[id].n+" "+ROM[l+1],"wand");save();showRunen()});
 B.querySelectorAll("[data-enc]").forEach(b=>b.onclick=()=>{const k=b.dataset.enc,id=k.slice(0,-1),l=+k.slice(-1),has=it.en[id]|0,c=encCost(it,l);if((S.bk[k]|0)<1||has>=l||(!has&&Object.keys(it.en).length>=sl)||S.coins<c)return;
  S.coins-=c;S.bk[k]--;it.en[id]=l;armDirty=1;hpDraw();coinDraw();sfx("fanfare");shake=5;banner("Verzaubert!",itName(it)+": "+ENC[id].n+" "+ROM[l],"wand");vfx("ring",F.x,F.y-30,{c:ENC[id].c,r0:20,r1:140,w:7});save();showRunen()})}
// ---------- Rüstungsschmiede ----------
const FORGE=[{set:"leder",c:120,f:0},{set:"eisen",c:450,f:0},{set:"glut",c:1800,f:6}];
function forgeOffer(){const r=sRnd("forge"+today()),pool=["frost","kristall","muschel","gold","drache"],set=pool[Math.floor(r()*pool.length)],p="kbc"[Math.floor(r()*3)];return{set,p,c:ASET[set].r>=3?6500:2600}}
const upCost=it=>({c:Math.round(90*Math.pow((it.lv|0)+1,1.35)*(Math.min(5,it.r)+1)),f:(it.lv|0)>=3?2*((it.lv|0)-2):0});
function showForge(){const fk=funkeN(),o=forgeOffer(),done=S.fgD===today();let h=`<h2>${IC("hammer")} Rüstungsschmiede</h2><div class="sub">Meisterin Funkenkröte hämmert dir Rüstungen und macht deine Teile stärker. Deine Glutfunken: <b>${fk}</b></div>`;
 h+=`<div class="sub"><b>Schmieden</b></div>`;
 for(const f of FORGE){const s=ASET[f.set];for(const p of"kbc"){const ok=S.coins>=f.c&&fk>=f.f;h+=`<div class="card"><div class="ic">${itImg({set:f.set,p,r:s.r})}</div><div class="b"><div class="t" style="color:${ARR[s.r].c}">${s.pn[API[p]]}</div><div class="d">${ARR[s.r].n} · Rüstung ${s.def[API[p]]}${f.f?" · "+f.f+" Glutfunken":""}</div></div><button class="buy ${ok?"":"dis"}" data-fg="${f.set}|${p}">${f.c} ${IC("coin")}</button></div>`}}
 const os=ASET[o.set];h+=`<div class="sub" style="margin-top:6px"><b>Meisterstück des Tages</b> – nur heute, einmal.</div><div class="card relc"><div class="ic">${itImg({set:o.set,p:o.p,r:os.r})}</div><div class="b"><div class="t" style="color:${ARR[os.r].c}">${os.pn[API[o.p]]}</div><div class="d">${ARR[os.r].n} · Rüstung ${os.def[API[o.p]]}</div></div><button class="buy ${done||S.coins<o.c?"dis":""}" id="fgDay">${done?"Morgen wieder":o.c+" "+IC("coin")}</button></div>`;
 const its=Object.values(S.arm).sort((a,b)=>(S.armE[b.p]===b.u)-(S.armE[a.p]===a.u)||b.r-a.r);if(its.length)h+=`<div class="sub" style="margin-top:6px"><b>Verbessern</b> – jede Stufe +15 % Rüstung.</div>`;
 for(const it of its){const mx=ARR[Math.min(5,it.r)].mx,uc=upCost(it),max=(it.lv|0)>=mx,ok=!max&&S.coins>=uc.c&&fk>=uc.f;
  h+=`<div class="card"><div class="ic">${itImg(it)}</div><div class="b"><div class="t" style="color:${itCol(it)}">${itName(it)}</div><div class="d">Stufe ${it.lv|0}/${mx} · Rüstung ${itDef(it)}${max?"":" → "+Math.round(itSrc(it).def[API[it.p]]*(1+.15*((it.lv|0)+1)))}${uc.f&&!max?" · "+uc.f+" Glutfunken":""}</div></div>${max?IC("okbox"):`<button class="buy ${ok?"":"dis"}" data-up="${it.u}">${uc.c} ${IC("coin")}</button>`}</div>`}
 openOv(h);const B=$("ovB");
 B.querySelectorAll("[data-fg]").forEach(b=>b.onclick=()=>{const[set,p]=b.dataset.fg.split("|"),f=FORGE.find(x=>x.set===set);if(S.coins<f.c||funkeN()<f.f)return;S.coins-=f.c;S.fkU=(S.fkU|0)+f.f;const it=armAdd({set,p,r:ASET[set].r});forgeFx(it);showForge()});
 const d=$("fgDay");if(d)d.onclick=()=>{if(S.fgD===today()||S.coins<o.c)return;S.coins-=o.c;S.fgD=today();const it=armAdd({set:o.set,p:o.p,r:ASET[o.set].r});forgeFx(it);showForge()};
 B.querySelectorAll("[data-up]").forEach(b=>b.onclick=()=>{const it=S.arm[b.dataset.up];if(!it)return;const uc=upCost(it);if((it.lv|0)>=ARR[Math.min(5,it.r)].mx||S.coins<uc.c||funkeN()<uc.f)return;S.coins-=uc.c;S.fkU=(S.fkU|0)+uc.f;it.lv=(it.lv|0)+1;armDirty=1;sfx("bossHit");shake=4;banner("Verbessert!",itName(it),"hammer");coinDraw();save();showForge()})}
function forgeFx(it){sfx("bossHit");setTimeout(()=>sfx("fanfare"),250);shake=6;coinDraw();banner("Geschmiedet!",itName(it),"hammer");save()}
// ---------- Verlies (nutzt die Arena-Kampfmaschine) ----------
function dgQueue(f){const q=[],n=Math.min(30,3+Math.floor(f*1.15));const pool=[["fleder",8],["kaefer",6]];if(f>=3)pool.push(["spinne",5]);if(f>=4)pool.push(["geist",4+f*.1]);if(f>=6)pool.push(["schnecke",3]);if(f>=12)pool.push(["hornisse",2+f*.08]);
 let sum=0;for(const p of pool)sum+=p[1];for(let i=0;i<n;i++){let r=Math.random()*sum;for(const p of pool){r-=p[1];if(r<=0){q.push(p[0]);break}}}if(f%5===0){q.splice(Math.floor(q.length/2),0,"gruft");if(f>=20)q.push("gruft")}return q}
function dgClear(){const f=AR.w,boss=f%5===0,bon=Math.round((8+f*4+(boss?30+f*3:0))*relCoin());S.coins+=bon;AR.coins+=bon;floatTxt(F.x,F.y-90,"Ebene "+f+" geschafft! +"+bon,"#ffd75a");sfx("level");
 if(F.hp<maxHp()){F.hp++;hpDraw();floatTxt(F.x,F.y-120,"+1 Herz","#ff86a8")}
 AR.ch={x:ARN.x,y:ARN.y-30,open:0,boss};AR.stair={x:ARN.x+210,y:ARN.y-50};AR.exit={x:ARN.x-210,y:ARN.y-50};AR.st="loot";if(f>(S.dgB|0))S.dgB=f;save();coinDraw()}
function dgLoot(f,boss){const out=[];const cv=Math.round((12+f*6)*(boss?2.5:1)*relCoin());S.coins+=cv;AR.coins+=cv;floatTxt(AR.ch?AR.ch.x:F.x,(AR.ch?AR.ch.y:F.y)-40,"+"+cv,"#ffd75a");
 if(Math.random()<.32+(boss?.55:0)+Math.min(.2,f*.01)){const W=[Math.max(2,40-f*2.2),30,6+f*1.3,f>=8?1+f*.5:0,f>=15?.25+(f-15)*.12:0];let s=0;for(const w of W)s+=w;let x=Math.random()*s,r=0;for(let i=0;i<W.length;i++){x-=W[i];if(x<=0){r=i;break}}
  const it=armRoll(r,f);out.push({img:itImg(it,40),t:itName(it),d:ARR[it.r].n+" · "+itDesc(it),col:itCol(it)});if(it.r>=3){banner(ARR[it.r].n+"!",itName(it),"trophy");sfx("fanfare")}}
 if(Math.random()<.2+(boss?.6:0)){const b=bookRoll(f>=10||boss?3:f>=5?2:1);out.push({img:bookSvg(b.id,b.l,40),t:"Zauberbuch: "+ENC[b.id].n+" "+ROM[b.l],d:ENC[b.id].d(b.l),col:ENC[b.id].c})}
 // limitierte Rüstung: sehr selten
 const pd=f<8?0:Math.min(.05,.008+(f-8)*.004)*(boss?2:1),pw=f<15?0:Math.min(.025,.003+(f-15)*.002)*(boss?2:1);
 for(const[p,g]of[[pd,limDay],[pw,limWeek]]){if(!p)continue;const L=g();if(limOwn(L))continue;if(Math.random()<p){const it=limGive(L);if(it)out.push({img:itImg(it,40),t:"LIMITIERT: "+L.n,d:itDesc(it),col:"#ffe14a"})}}
 return out}
function dgStep(dt){const ch=AR.ch;if(ch&&!ch.open&&Math.hypot(F.x-ch.x,F.y-ch.y)<62){ch.open=1;ch.t=0;sfx("treasure");shake=4;const L=dgLoot(AR.w,ch.boss);for(const l of L){AR.loot.push(l);floatTxt(ch.x,ch.y-60-AR.loot.length%3*18,l.t,l.col||"#ffd75a")}
  for(let i=0;i<30;i++){const a=Math.random()*TAU;PT.push({x:ch.x,y:ch.y,z:30,vx:Math.cos(a)*200,vy:Math.sin(a)*120,vz:200+Math.random()*200,t:1+Math.random()*.5,c:i%2?"#ffd75a":"#ffffff",r:2.5+Math.random()*2})}save()}
 if(ch)ch.t=(ch.t||0)+dt;
 if(AR.stair&&Math.hypot(F.x-AR.stair.x,F.y-AR.stair.y)<46){if(ch&&!ch.open){if(!AR.nag){AR.nag=1;floatTxt(F.x,F.y-90,"Erst die Truhe!","#ffd75a")}return}AR.ch=null;AR.stair=null;AR.exit=null;AR.nag=0;AR.st="pause";AR.t=1.4;F.x=ARN.x;F.y=ARN.y+ARN.ry-110;F.vx=F.vy=0;F.inv=1.5;sfx("whoosh");flashW=.8;return}
 if(AR.exit&&Math.hypot(F.x-AR.exit.x,F.y-AR.exit.y)<44){arEnd("exit")}}
let flashW=0;
let dgFloor=null;function dgFloorC(){if(dgFloor)return dgFloor;const pad=150,w=ARN.rx*2+pad*2,h=ARN.ry*2+pad*2,c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d"),cx=w/2,cy=h/2;
 x.fillStyle="#120e16";x.fillRect(0,0,w,h);
 // Mauerring aus Steinblöcken
 for(let k=0;k<3;k++){x.fillStyle=["#2a2430","#342c3a","#3e3444"][k];x.beginPath();x.ellipse(cx,cy,ARN.rx+90-k*22,ARN.ry+80-k*20,0,0,TAU);x.fill()}
 x.strokeStyle="rgba(0,0,0,.45)";x.lineWidth=2;for(let i=0;i<90;i++){const a=i/90*TAU;for(const rr of[1.06,1.13]){x.beginPath();x.moveTo(cx+Math.cos(a)*ARN.rx*rr,cy+Math.sin(a)*ARN.ry*rr);x.lineTo(cx+Math.cos(a)*(ARN.rx*rr+26),cy+Math.sin(a)*(ARN.ry*rr+22));x.stroke()}}
 x.fillStyle="#4a4054";x.beginPath();x.ellipse(cx,cy,ARN.rx+22,ARN.ry+20,0,0,TAU);x.fill();x.lineWidth=5;x.strokeStyle=INK;x.stroke();
 // Steinplatten
 x.save();x.beginPath();x.ellipse(cx,cy,ARN.rx,ARN.ry,0,0,TAU);x.clip();x.fillStyle="#5a5060";x.fillRect(0,0,w,h);
 const T0=56;for(let j=-2;j<h/T0+2;j++)for(let i=-2;i<w/T0+2;i++){const off=(j%2)*T0/2,px=i*T0+off,py=j*T0*.72,v=hash(i*13.1+j*7.7);x.fillStyle=`rgb(${78+v*26|0},${70+v*22|0},${86+v*24|0})`;x.fillRect(px+2,py+2,T0-4,T0*.72-4);x.fillStyle="rgba(255,255,255,.06)";x.fillRect(px+2,py+2,T0-4,4);
  if(hash(i*3.3+j*5.1)<.12){x.fillStyle="rgba(90,140,70,.4)";x.beginPath();x.ellipse(px+T0*.5,py+T0*.36,10+v*12,5+v*5,0,0,TAU);x.fill()}
  if(hash(i*1.7+j*9.9)<.05){x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=1.5;x.beginPath();x.moveTo(px+8,py+8);x.lineTo(px+22,py+20);x.lineTo(px+18,py+34);x.stroke()}}
 const g=x.createRadialGradient(cx,cy,40,cx,cy,ARN.rx);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.55)");x.fillStyle=g;x.fillRect(0,0,w,h);
 // Runenkreis
 x.strokeStyle="rgba(150,120,255,.35)";x.lineWidth=4;x.beginPath();x.ellipse(cx,cy,120,86,0,0,TAU);x.stroke();x.lineWidth=2;x.beginPath();x.ellipse(cx,cy,96,68,0,0,TAU);x.stroke();
 x.fillStyle="rgba(170,140,255,.4)";x.font="bold 20px serif";x.textAlign="center";x.textBaseline="middle";const R="ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ";for(let i=0;i<12;i++){const a=i/12*TAU;x.fillText(R[i],cx+Math.cos(a)*108,cy+Math.sin(a)*77)}
 // Knochen & Schutt
 for(let i=0;i<26;i++){const a=hash(i*4.4)*TAU,rr=.55+hash(i*2.2)*.38,px=cx+Math.cos(a)*ARN.rx*rr,py=cy+Math.sin(a)*ARN.ry*rr;if(i%3===0){x.strokeStyle="#e8e0cc";x.lineWidth=4;x.beginPath();x.moveTo(px-9,py-3);x.lineTo(px+9,py+3);x.stroke();x.fillStyle="#e8e0cc";for(const s of[-1,1]){x.beginPath();x.arc(px+s*10,py+s*3-2,3,0,TAU);x.arc(px+s*10,py+s*3+2,3,0,TAU);x.fill()}}else{x.fillStyle="#3a3240";x.beginPath();x.ellipse(px,py,6+hash(i)*8,4+hash(i+1)*4,0,0,TAU);x.fill()}}
 x.restore();x.lineWidth=4;x.strokeStyle=INK;x.beginPath();x.ellipse(cx,cy,ARN.rx,ARN.ry,0,0,TAU);x.stroke();
 dgFloor={c,pad};return dgFloor}
const DGW={id:"_dgw"},DGR={id:"_dgr"};CHT._dgr="royal";
function dgDrawItems(items){const ch=AR.ch;
 if(AR.stair){const s=AR.stair;items.push([s.y-40,()=>{X.save();X.translate(s.x,s.y);X.fillStyle="#0a060e";ink(3);X.beginPath();X.ellipse(0,0,46,24,0,0,TAU);X.fill();X.stroke();for(let i=0;i<4;i++){X.fillStyle=`rgb(${90-i*18},${80-i*16},${100-i*18})`;X.fillRect(-30+i*4,-14+i*7,60-i*8,6)}
  const k=.5+.5*Math.sin(T*4);X.fillStyle=`rgba(150,120,255,${.25+.25*k})`;X.beginPath();X.ellipse(0,0,52+k*6,28+k*3,0,0,TAU);X.fill();X.fillStyle="#d8c8ff";X.font="bold 15px sans-serif";X.textAlign="center";X.fillText("▼ Tiefer",0,-34-k*4);X.restore()}])}
 if(AR.exit){const s=AR.exit;items.push([s.y-40,()=>{X.save();X.translate(s.x,s.y);const k=.5+.5*Math.sin(T*3);X.fillStyle=`rgba(120,255,160,${.18+.15*k})`;X.beginPath();X.ellipse(0,0,44,22,0,0,TAU);X.fill();X.strokeStyle="#7aff9a";X.lineWidth=3;X.beginPath();X.ellipse(0,0,36,18,0,0,TAU);X.stroke();X.fillStyle="#c8ffd8";X.font="bold 14px sans-serif";X.textAlign="center";X.fillText("▲ Ausgang",0,-28);X.restore()}])}
 if(ch){items.push([ch.y,()=>{const o=ch.open,obj=ch.boss?DGR:DGW;if(o&&!ch.an){ch.an=1;CHA.push({c:obj,x:ch.x,y:ch.y,t:.45,dg:ch})}const a=CHA.find(q=>q.dg===ch);
  if(a){drawChest(obj,ch.x+chestShake(a),ch.y,chP(a));drawChestRays(a)}else drawChest(obj,ch.x,ch.y,o?1:0)}])}}
function verliesSpr(){return spr("verlies",280,230,(x,w,h)=>{const b=h-8,cx=w/2;shadow(x,cx,b,124,22,.32);x.strokeStyle=INK;x.lineWidth=3.5;x.lineJoin="round";
 // Hügel mit Moos
 x.fillStyle="#6a7a5a";x.beginPath();x.moveTo(cx-130,b);x.quadraticCurveTo(cx-120,b-110,cx,b-130);x.quadraticCurveTo(cx+120,b-110,cx+130,b);x.closePath();x.fill();x.stroke();
 x.fillStyle="#7e8e6a";x.beginPath();x.moveTo(cx-110,b-40);x.quadraticCurveTo(cx-90,b-110,cx,b-122);x.quadraticCurveTo(cx-40,b-100,cx-60,b-60);x.closePath();x.fill();
 // Steinbogen
 x.fillStyle="#8a8292";x.beginPath();x.moveTo(cx-70,b);x.lineTo(cx-70,b-80);x.quadraticCurveTo(cx,b-150,cx+70,b-80);x.lineTo(cx+70,b);x.closePath();x.fill();x.stroke();
 x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=2;for(let i=0;i<9;i++){const a=Math.PI+i/8*Math.PI,r1=58,r2=72;x.beginPath();x.moveTo(cx+Math.cos(a)*r1,b-80+Math.sin(a)*r1*1.05);x.lineTo(cx+Math.cos(a)*r2,b-80+Math.sin(a)*r2*1.05);x.stroke()}
 x.strokeStyle=INK;x.lineWidth=3.5;
 // dunkler Eingang mit Treppe
 const g=x.createLinearGradient(0,b-120,0,b);g.addColorStop(0,"#000");g.addColorStop(1,"#2a1a3a");x.fillStyle=g;x.beginPath();x.moveTo(cx-50,b);x.lineTo(cx-50,b-78);x.quadraticCurveTo(cx,b-128,cx+50,b-78);x.lineTo(cx+50,b);x.closePath();x.fill();x.stroke();
 for(let i=0;i<5;i++){x.fillStyle=`rgb(${120-i*20},${112-i*20},${130-i*20})`;x.fillRect(cx-46+i*3,b-12-i*10,92-i*6,8)}
 x.fillStyle="rgba(150,120,255,.5)";x.beginPath();x.ellipse(cx,b-60,18,26,0,0,TAU);x.fill();
 // Schlussstein mit Totenkopf-Rune
 x.fillStyle="#b4acc0";x.beginPath();x.moveTo(cx-14,b-150);x.lineTo(cx+14,b-150);x.lineTo(cx+10,b-126);x.lineTo(cx-10,b-126);x.closePath();x.fill();x.stroke();x.fillStyle="#8a4ad8";x.beginPath();x.arc(cx,b-140,5,0,TAU);x.fill();
 // Säulen mit grünen Fackeln
 for(const s of[-1,1]){const px=cx+s*92;x.fillStyle="#9a92a4";x.fillRect(px-10,b-90,20,90);x.strokeRect(px-10,b-90,20,90);x.fillStyle="#b4acc0";x.fillRect(px-14,b-98,28,10);x.strokeRect(px-14,b-98,28,10);x.fillStyle="#6aff9a";x.beginPath();x.moveTo(px-7,b-98);x.quadraticCurveTo(px-8,b-116,px,b-126);x.quadraticCurveTo(px+8,b-116,px+7,b-98);x.fill()}
 // Efeu
 x.strokeStyle="#4a7a3a";x.lineWidth=3;x.beginPath();x.moveTo(cx-66,b-60);x.quadraticCurveTo(cx-40,b-110,cx-6,b-124);x.stroke();x.fillStyle="#5a9a46";for(let i=0;i<7;i++){x.beginPath();x.ellipse(cx-62+i*9,b-66-i*9,5,3,.6,0,TAU);x.fill()}})}
function runenSpr(){return spr("runen",200,300,(x,w,h)=>{const b=h-8,cx=w/2;shadow(x,cx,b,70,16,.3);x.strokeStyle=INK;x.lineWidth=3.5;x.lineJoin="round";
 // Turm
 const g=x.createLinearGradient(cx-48,0,cx+48,0);g.addColorStop(0,"#7a7088");g.addColorStop(.5,"#a69cb4");g.addColorStop(1,"#6a6078");x.fillStyle=g;x.beginPath();x.moveTo(cx-52,b);x.lineTo(cx-42,b-170);x.lineTo(cx+42,b-170);x.lineTo(cx+52,b);x.closePath();x.fill();x.stroke();
 x.strokeStyle="rgba(0,0,0,.25)";x.lineWidth=2;for(let r=0;r<8;r++){const y=b-14-r*20;x.beginPath();x.moveTo(cx-50+r*1.2,y);x.lineTo(cx+50-r*1.2,y);x.stroke();for(let k=0;k<3;k++){const xx=cx-36+k*30+(r%2)*14;x.beginPath();x.moveTo(xx,y);x.lineTo(xx,y-20);x.stroke()}}
 x.strokeStyle=INK;x.lineWidth=3.5;
 // Dach
 const d=x.createLinearGradient(0,b-280,0,b-160);d.addColorStop(0,"#b47aff");d.addColorStop(1,"#4a2a8a");x.fillStyle=d;x.beginPath();x.moveTo(cx-62,b-162);x.lineTo(cx,b-286);x.lineTo(cx+62,b-162);x.quadraticCurveTo(cx,b-150,cx-62,b-162);x.closePath();x.fill();x.stroke();
 x.fillStyle="#ffd75a";x.beginPath();x.moveTo(cx,b-300);x.lineTo(cx+5,b-288);x.lineTo(cx-5,b-288);x.closePath();x.fill();x.stroke();
 // Tür & Fenster
 x.fillStyle="#3a2050";x.beginPath();x.moveTo(cx-20,b);x.lineTo(cx-20,b-46);x.arc(cx,b-46,20,Math.PI,0);x.lineTo(cx+20,b);x.closePath();x.fill();x.stroke();
 for(const[wx,wy]of[[cx-22,b-112],[cx+22,b-112],[cx,b-146]]){const gg=x.createRadialGradient(wx,wy,1,wx,wy,14);gg.addColorStop(0,"#fff0ff");gg.addColorStop(.5,"#c89aff");gg.addColorStop(1,"#6a3ab0");x.fillStyle=gg;x.beginPath();x.moveTo(wx-7,wy+10);x.lineTo(wx-7,wy-4);x.arc(wx,wy-4,7,Math.PI,0);x.lineTo(wx+7,wy+10);x.closePath();x.fill();x.stroke()}
 // leuchtende Runen
 x.fillStyle="#d8b8ff";x.font="bold 16px serif";x.textAlign="center";const R="ᚱᚢᚾᛖ";for(let i=0;i<4;i++)x.fillText(R[i],cx-30+i*20,b-70);
 // Bücherstapel vor der Tür
 for(let i=0;i<3;i++){x.fillStyle=["#ff7a5a","#5aa8ff","#7ad04a"][i];x.fillRect(cx+30,b-10-i*7,24-i*3,7);x.lineWidth=2;x.strokeRect(cx+30,b-10-i*7,24-i*3,7)}})}
function drawBldGlow(b){const k=.5+.5*Math.sin(T*2.4);if(b.id==="runen"){X.fillStyle=`rgba(180,120,255,${.1+.08*k})`;X.beginPath();X.ellipse(b.x,b.y-150,60+k*6,120,0,0,TAU);X.fill();if(Math.random()<.25)pk({x:b.x+(Math.random()-.5)*80,y:b.y-20,z:0,vx:0,vy:0,vz:-50-Math.random()*50,t:1.2,c:Math.random()<.5?"#d8b8ff":"#ffffff",r:2.2,k:"st",fl:1})}
 else if(b.id==="verlies"){X.fillStyle=`rgba(120,90,255,${.1+.08*k})`;X.beginPath();X.ellipse(b.x,b.y-60,60,50,0,0,TAU);X.fill();if(Math.random()<.2)pk({x:b.x+(Math.random()-.5)*60,y:b.y-10,z:0,vx:(Math.random()-.5)*10,vy:0,vz:-30-Math.random()*20,t:1.4,c:Math.random()<.5?"#9a7aff":"#6aff9a",r:2.4,k:"st",fl:1})}}
function showVerlies(){const d=limDay(),w=limWeek(),hd=limOwn(d),hw=limOwn(w);const dI=armPrev({[d.p]:{m:d.m,s:d.s,r:5,glow:1,lim:1}},56,d.p==="c"?"u":"d"),wI=armPrev({[w.p]:{m:w.m,s:w.s,r:5,glow:1,lim:1}},56,w.p==="c"?"u":"d");
 const fx=L=>Object.keys(L.fx).map(k=>FXN[k](L.fx[k])).join(" · ");
 let h=`<h2>${IC("key")} Gruft der Ahnen</h2><div class="sub">Ein Verlies, das immer tiefer führt. Auf jeder Ebene wartet eine Truhe mit Münzen, Rüstung und Zauberbüchern – je tiefer, desto seltener die Beute. Alle 5 Ebenen bewacht der Gruftkönig eine Schatztruhe. Du kannst nach jeder Ebene aussteigen und behältst alles.</div>
 <div class="card"><div class="ic">${IC("trophy")}</div><div class="b"><div class="t">Tiefste Ebene: ${S.dgB|0}</div><div class="d">${S.dgN|0} Ausflüge in die Gruft</div></div></div>
 <div class="card relc"><div class="ic"><img src="${dI}" width="56" height="56" alt=""></div><div class="b"><div class="t" style="color:#ffe14a">Tages-Rüstung: ${d.n} ${hd?IC("okbox"):""}</div><div class="d">Rüstung ${d.def[API[d.p]]} · ${fx(d)}</div><div class="d"><b>LIMITIERT – nur heute, danach nie wieder.</b> Ab Ebene 8 in jeder Truhe ca. 0,8–5 %.</div></div></div>
 <div class="card relc"><div class="ic"><img src="${wI}" width="56" height="56" alt=""></div><div class="b"><div class="t" style="color:#ffe14a">Wochen-Rüstung: ${w.n} ${hw?IC("okbox"):""}</div><div class="d">Rüstung ${w.def[API[w.p]]} · ${fx(w)}</div><div class="d"><b>LIMITIERT – nur bis Sonntag ${wkEnd()}.</b> Ab Ebene 15 in jeder Truhe ca. 0,3–2,5 %.</div></div></div>
 <button class="buy" id="dgGo" style="width:100%;margin:8px 0">Hinabsteigen</button><button class="buy ghost" id="dgArm" style="width:100%">Ausrüstung ansehen</button>`;
 openOv(h);$("dgGo").onclick=()=>arenaStart("dg");$("dgArm").onclick=showArmor}
// Knopf oben rechts
{const tb=$("tbtns");if(tb&&!$("bArm")){const b=document.createElement("button");b.className="ib";b.id="bArm";b.setAttribute("aria-label","Ausrüstung");b.innerHTML=shieldSvg;tb.insertBefore(b,tb.firstChild);b.onclick=showArmor}}
window.QR={S:()=>S,armRoll,armAdd,armCalc,armLooks,armPrev,showArmor,showRunen,showForge,showVerlies,limDay,limWeek,limGive,bookRoll,dgLoot,ASET,ENC,get AR(){return AR},setDirty:()=>{armDirty=1}};

// ================= Hauptgeschichte: Die sieben Seerosen-Juwelen =================
// Sieben Wächter haben die Juwelen des Tals an sich gerissen. Wer alle zurück auf den
// Seerosen-Altar im Dorf bringt, ruft den Nebelfresser – das Finale.
const GUARD=[
 {id:"wald",z:"wald",n:"Moosbart",t:"Hüter des Dunkelwalds",j:"Waldsmaragd",c:"#3cd06a",c2:"#0e5a2a",bk:"koenig",hp:16,r:46,sp:70,lv:3,add:["kaefer","spinne"],coin:250,ar:0,ring:0,sum:2},
 {id:"sumpf",z:"sumpf",n:"Nebelmutter",t:"Geist des Nebelsumpfs",j:"Nebelperle",c:"#cfeee6",c2:"#3a7a6a",bk:"geist",hp:20,r:44,sp:62,lv:6,add:["geist","schnecke","kaefer"],coin:350,ar:0,ring:6,sum:2},
 {id:"herbst",z:"herbst",n:"Laubkönig Rasch",t:"Herr des Herbstwalds",j:"Herbstbernstein",c:"#ff9a3a",c2:"#7a3a12",bk:"spinne",hp:28,r:46,sp:82,lv:9,add:["kaefer","wespe"],coin:450,ar:1,ring:7,sum:3},
 {id:"pilzhain",z:"pilzhain",n:"Sporenfürstin",t:"Königin des Leuchtpilz-Hains",j:"Mondopal",c:"#7affd8",c2:"#1a5a5a",bk:"hornisse",hp:26,r:42,sp:92,lv:12,add:["spinne","fleder"],coin:600,ar:1,ring:8,sum:3},
 {id:"strand",z:"strand",n:"Kneifzange",t:"Panzerkrabbe vom Sonnenstrand",j:"Korallenherz",c:"#ff7a6a",c2:"#8a1a1a",bk:"koenig",hp:40,r:54,sp:80,lv:15,add:["wespe","kaefer","spinne"],coin:800,ar:2,ring:10,sum:3},
 {id:"kristall",z:"kristall",n:"Spiegelwyrm",t:"Wächter der Kristallhöhen",j:"Himmelssaphir",c:"#7ab8ff",c2:"#2a3a9a",bk:"geist",hp:44,r:48,sp:72,lv:19,add:["geist","hornisse"],coin:1000,ar:2,ring:12,sum:4},
 {id:"glut",z:"glut",n:"Glutzahn",t:"Magmakäfer des Glutbergs",j:"Feuerrubin",c:"#ff4a2a",c2:"#4a0a0a",bk:"koenig",hp:56,r:58,sp:86,lv:23,add:["hornisse","kaefer","wespe"],coin:1400,ar:3,ring:14,sum:4}];
const GFIN={id:"fin",z:"dorf",n:"Der Nebelfresser",t:"Schatten über dem Seerosental",j:"Seerosen-Krone",c:"#b06aff",c2:"#1a0a3a",bk:"koenig",hp:95,r:64,sp:92,lv:27,add:["fleder","geist","hornisse","spinne"],coin:3000,ar:4,ring:16,sum:5,fin:1};
const gById=id=>id==="fin"?GFIN:GUARD.find(g=>g.id===id);
for(const g of[...GUARD,GFIN])MOB["g_"+g.id]={n:g.n,hp:g.hp,sp:g.sp,r:g.r,c:g.c,c2:g.c2,fly:g.bk==="hornisse"||g.bk==="geist"?1:0,v:0,boss:1,bk:g.bk,gid:g.id};
const JW=()=>S.jw||(S.jw={}),JWL=()=>S.jwL||(S.jwL={});
function jwN(){return S.jw?GUARD.filter(g=>S.jw[g.id]).length:0}
function jwHp(){const n=jwN();return(n>=3?1:0)+(n>=6?1:0)+(S.fin?1:0)}
function myLvl(){return lvlOf(S.xp|0)[0]}
function storyNext(){return GUARD.find(g=>!JW()[g.id])||null}
function storyTarget(){const g=storyNext();if(g)return bld("w_"+g.id);if(!S.fin)return bld("altar");return null}
// ---------- Edelstein ----------
function gemPath(x,cx,cy,s){x.beginPath();x.moveTo(cx,cy-s);x.lineTo(cx+s*.82,cy-s*.35);x.lineTo(cx+s*.6,cy+s*.55);x.lineTo(cx,cy+s);x.lineTo(cx-s*.6,cy+s*.55);x.lineTo(cx-s*.82,cy-s*.35);x.closePath()}
function gemDraw(x,cx,cy,s,c,glow){if(glow){x.save();x.globalCompositeOperation="lighter";const g=x.createRadialGradient(cx,cy,0,cx,cy,s*3);g.addColorStop(0,hexA(c,.55*glow));g.addColorStop(1,hexA(c,0));x.fillStyle=g;x.beginPath();x.arc(cx,cy,s*3,0,TAU);x.fill();x.restore()}
 gemPath(x,cx,cy,s);x.fillStyle=c;x.fill();
 x.fillStyle=mixHex(c,"#000000",.35);x.beginPath();x.moveTo(cx,cy+s);x.lineTo(cx+s*.6,cy+s*.55);x.lineTo(cx+s*.25,cy+s*.1);x.lineTo(cx-s*.25,cy+s*.1);x.lineTo(cx-s*.6,cy+s*.55);x.closePath();x.fill();
 x.fillStyle=mixHex(c,"#ffffff",.45);x.beginPath();x.moveTo(cx,cy-s);x.lineTo(cx+s*.82,cy-s*.35);x.lineTo(cx+s*.25,cy+s*.1);x.lineTo(cx-s*.25,cy+s*.1);x.lineTo(cx-s*.82,cy-s*.35);x.closePath();x.fill();
 x.fillStyle=mixHex(c,"#ffffff",.75);x.beginPath();x.moveTo(cx-s*.25,cy+s*.1);x.lineTo(cx,cy-s);x.lineTo(cx+s*.25,cy+s*.1);x.closePath();x.fill();
 gemPath(x,cx,cy,s);x.strokeStyle=INK;x.lineWidth=Math.max(1.5,s*.16);x.lineJoin="round";x.stroke();
 x.fillStyle="rgba(255,255,255,.9)";x.beginPath();x.ellipse(cx-s*.32,cy-s*.42,s*.16,s*.09,-.6,0,TAU);x.fill()}
function gemSvg(c,sz,dim){const s=sz||34,L=mixHex(c,"#ffffff",.45),D=mixHex(c,"#000000",.35),T=mixHex(c,"#ffffff",.75);
 return`<svg viewBox="0 0 40 40" width="${s}" height="${s}" style="${dim?"opacity:.28;filter:grayscale(.8)":"filter:drop-shadow(0 0 4px "+c+")"}"><path d="M20 4L33 14L30 28L20 36L10 28L7 14Z" fill="${c}"/><path d="M20 36L30 28L24 22L16 22L10 28Z" fill="${D}"/><path d="M20 4L33 14L24 22L16 22L7 14Z" fill="${L}"/><path d="M16 22L20 4L24 22Z" fill="${T}"/><path d="M20 4L33 14L30 28L20 36L10 28L7 14Z" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="14" cy="11" rx="2.6" ry="1.4" fill="#fff" transform="rotate(-35 14 11)"/></svg>`}
// ---------- Porträt der Wächter (mit der Kampf-Zeichnung) ----------
const GPV={};function gPortrait(g,sz){const k=g.id+sz;if(GPV[k])return GPV[k];const c=document.createElement("canvas"),R=2;c.width=c.height=sz*R;const x=c.getContext("2d");
 const d=MOB["g_"+g.id],m={k:g.bk,d,x:0,y:0,z:0,r:20,face:1,ph:1.3,hitFl:0,hp:1,max:1,st:"go",pv:1};x.setTransform(R*sz/96,0,0,R*sz/96,sz*R/2,sz*R*.7);x.lineJoin=x.lineCap="round";
 const keep=X;X=x;try{drawArenaMob(m)}catch(e){}finally{X=keep}return GPV[k]=c.toDataURL()}
// ---------- Sprites: Wächter-Schrein und Seerosen-Altar ----------
function shrineSpr(id){const g=gById(id);return spr("shr"+id,210,240,(x,w,h)=>{const b=h-10,cx=w/2,c=g.c,c2=g.c2;shadow(x,cx,b,100,18,.3);x.strokeStyle=INK;x.lineWidth=3.5;x.lineJoin="round";
 const stone=["#9a948a","#a8a296","#b8b2a6"],box=(X0,Y0,W0,H0,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(X0+5,Y0);x.lineTo(X0+W0-5,Y0);x.quadraticCurveTo(X0+W0,Y0,X0+W0,Y0+5);x.lineTo(X0+W0,Y0+H0);x.lineTo(X0,Y0+H0);x.lineTo(X0,Y0+5);x.quadraticCurveTo(X0,Y0,X0+5,Y0);x.closePath();x.fill();x.stroke()};
 // Stufen
 box(cx-96,b-16,192,16,stone[0]);box(cx-80,b-30,160,14,stone[1]);box(cx-64,b-42,128,12,stone[2]);
 // Runen auf den Stufen
 x.save();x.strokeStyle=hexA(c,.75);x.lineWidth=2;for(let i=-3;i<=3;i++){const rx=cx+i*24,ry=b-8;x.beginPath();x.moveTo(rx-4,ry-3);x.lineTo(rx,ry+3);x.lineTo(rx+4,ry-3);x.stroke()}x.restore();
 // Säulen
 for(const sd of[-1,1]){const px=cx+sd*62;x.fillStyle="#8e887c";x.fillRect(px-13,b-182,26,140);x.strokeRect(px-13,b-182,26,140);
  x.fillStyle="rgba(255,255,255,.18)";x.fillRect(px-9,b-180,6,136);x.fillStyle="rgba(0,0,0,.12)";x.fillRect(px+5,b-180,6,136);
  for(const yy of[b-150,b-110,b-74]){x.strokeStyle="rgba(42,26,14,.35)";x.lineWidth=2;x.beginPath();x.moveTo(px-13,yy);x.lineTo(px+13,yy);x.stroke()}
  x.strokeStyle=INK;x.lineWidth=3.5;box(px-18,b-60,36,18,stone[1]);box(px-18,b-196,36,16,stone[1]);
  // Moos / Ranken in Gebietsfarbe
  x.fillStyle=hexA(mixHex(c,"#2a6a2a",.5),.85);for(let k=0;k<4;k++){x.beginPath();x.ellipse(px+sd*(k%2?6:-6),b-170+k*34,7,4,k,0,TAU);x.fill()}}
 // Bogen
 x.fillStyle=stone[0];x.beginPath();x.moveTo(cx-82,b-196);x.quadraticCurveTo(cx,b-240,cx+82,b-196);x.lineTo(cx+82,b-182);x.quadraticCurveTo(cx,b-222,cx-82,b-182);x.closePath();x.fill();x.stroke();
 // Schlussstein mit Juwelfarbe
 x.fillStyle=c;x.beginPath();x.moveTo(cx,b-232);x.lineTo(cx+11,b-218);x.lineTo(cx,b-204);x.lineTo(cx-11,b-218);x.closePath();x.fill();x.stroke();
 // Banner
 for(const sd of[-1,1]){const bx=cx+sd*34;x.fillStyle=c2;x.beginPath();x.moveTo(bx-12,b-200);x.lineTo(bx+12,b-200);x.lineTo(bx+12,b-130);x.lineTo(bx,b-140);x.lineTo(bx-12,b-130);x.closePath();x.fill();x.stroke();
  x.fillStyle=c;x.beginPath();x.moveTo(bx,b-184);x.lineTo(bx+6,b-174);x.lineTo(bx,b-164);x.lineTo(bx-6,b-174);x.closePath();x.fill()}
 // Sockel in der Mitte
 box(cx-22,b-96,44,54,"#a49e92");box(cx-30,b-106,60,12,stone[2]);x.fillStyle=hexA(c,.35);x.beginPath();x.ellipse(cx,b-106,20,5,0,0,TAU);x.fill();
 x.fillStyle=hexA(c,.6);x.font="bold 18px sans-serif";x.textAlign="center";x.fillText("✦",cx,b-62);
 // Gebiets-Schmuck
 const z=g.z;if(z==="strand"){for(const [sx,sy] of[[cx-90,b-8],[cx+84,b-14]]){x.fillStyle="#ffd6c8";x.beginPath();x.arc(sx,sy,8,Math.PI,0);x.closePath();x.fill();x.stroke()}}
 else if(z==="glut"){x.strokeStyle="#ff7a2a";x.lineWidth=2.5;for(const [sx,sy] of[[cx-70,b-20],[cx+60,b-24]]){x.beginPath();x.moveTo(sx,sy);x.lineTo(sx+8,sy-6);x.lineTo(sx+4,sy-12);x.stroke()}}
 else if(z==="kristall"||z==="pilzhain"){for(const sd of[-1,1]){const sx=cx+sd*92;x.fillStyle=z==="kristall"?"#b8d6ff":"#7affd8";x.beginPath();x.moveTo(sx,b-46);x.lineTo(sx+8,b-20);x.lineTo(sx-8,b-20);x.closePath();x.fill();x.strokeStyle=INK;x.lineWidth=2.5;x.stroke()}}
 else if(z==="herbst"){for(let k=0;k<6;k++){x.fillStyle=["#ff9a3a","#d8582a","#ffc04a"][k%3];x.beginPath();x.ellipse(cx-90+k*36,b-4-(k%2)*6,6,3.5,k,0,TAU);x.fill()}}
 else if(z==="sumpf"){x.strokeStyle="#4a7a4a";x.lineWidth=3;for(const sx of[cx-96,cx-88,cx+90]){x.beginPath();x.moveTo(sx,b-4);x.quadraticCurveTo(sx-4,b-30,sx+2,b-48);x.stroke()}}
 else{x.fillStyle="#d84a4a";for(const sx of[cx-92,cx+88]){x.beginPath();x.ellipse(sx,b-16,9,6,0,Math.PI,0);x.fill();x.strokeStyle=INK;x.lineWidth=2.5;x.stroke();x.fillStyle="#f2e6d2";x.fillRect(sx-3,b-16,6,10);x.fillStyle="#d84a4a"}}
})}
const ALT={w:260,h:170,cy:128,rx:84,ry:26};
function altSock(i){const a=-Math.PI/2+i/7*TAU;return[ALT.w/2+Math.cos(a)*ALT.rx,ALT.cy+Math.sin(a)*ALT.ry]}
function altarSpr(){return spr("altar",ALT.w,ALT.h,(x,w,h)=>{const cx=w/2,b=h-8;shadow(x,cx,b,126,22,.3);x.strokeStyle=INK;x.lineWidth=3.5;x.lineJoin="round";
 // Plattform (mit Dicke)
 x.fillStyle="#8a8478";x.beginPath();x.ellipse(cx,ALT.cy+14,118,40,0,0,TAU);x.fill();x.stroke();
 x.fillStyle="#b8b2a6";x.beginPath();x.ellipse(cx,ALT.cy,118,40,0,0,TAU);x.fill();x.stroke();
 x.strokeStyle="rgba(42,26,14,.35)";x.lineWidth=2;x.beginPath();x.ellipse(cx,ALT.cy,100,33,0,0,TAU);x.stroke();
 for(let i=0;i<14;i++){const a=i/14*TAU;x.beginPath();x.moveTo(cx+Math.cos(a)*100,ALT.cy+Math.sin(a)*33);x.lineTo(cx+Math.cos(a)*118,ALT.cy+Math.sin(a)*40);x.stroke()}
 // Wasserbecken mit Seerose
 x.strokeStyle=INK;x.lineWidth=3;x.fillStyle="#5ab0e0";x.beginPath();x.ellipse(cx,ALT.cy,46,15,0,0,TAU);x.fill();x.stroke();
 x.fillStyle="rgba(255,255,255,.35)";x.beginPath();x.ellipse(cx-16,ALT.cy-5,14,3,0,0,TAU);x.fill();
 x.fillStyle="#5aa83a";x.beginPath();x.ellipse(cx,ALT.cy+1,24,8,0,.35,TAU-.35);x.lineTo(cx,ALT.cy+1);x.closePath();x.fill();x.stroke();
 for(let i=0;i<8;i++){const a=i/8*TAU;x.fillStyle=i%2?"#ffb6d4":"#ff8ab8";x.beginPath();x.ellipse(cx+Math.cos(a)*7,ALT.cy-10+Math.sin(a)*3,7,3.5,a,0,TAU);x.fill();x.lineWidth=1.8;x.stroke()}
 x.fillStyle="#ffe14a";x.beginPath();x.arc(cx,ALT.cy-11,3.5,0,TAU);x.fill();
 // sieben Fassungen
 for(let i=0;i<7;i++){const[sx,sy]=altSock(i);x.fillStyle="#6a6458";x.beginPath();x.ellipse(sx,sy+3,12,6,0,0,TAU);x.fill();x.lineWidth=2.5;x.stroke();x.fillStyle="#3a342c";x.beginPath();x.ellipse(sx,sy+2,7,3.5,0,0,TAU);x.fill()}
})}
// Dynamisches über dem Sprite: schwebende Juwelen, Lichtsäulen
function stOver(o){const t=T;
 if(o.id==="altar"){const ox=o.x-ALT.w/2,oy=o.y+6-ALT.h,n=jwN();
  for(let i=0;i<7;i++){const g=GUARD[i];if(!JW()[g.id])continue;const[sx,sy]=altSock(i),bob=Math.sin(t*2+i)*3;gemDraw(X,ox+sx,oy+sy-14+bob,7,g.c,.7)}
  if(n>=7){const k=.5+.5*Math.sin(t*2.2),c=S.fin?"#ffd75a":"#c88aff";X.save();X.globalCompositeOperation="lighter";const gr=X.createLinearGradient(0,o.y-420,0,o.y-40);gr.addColorStop(0,hexA(c,0));gr.addColorStop(1,hexA(c,.32+.15*k));X.fillStyle=gr;X.fillRect(o.x-34-k*4,o.y-420,68+k*8,380);X.restore();
   if(Math.random()<.35)pk({x:o.x+(Math.random()-.5)*70,y:o.y-30,z:0,vx:0,vy:0,vz:-60-Math.random()*80,t:1.6,c:Math.random()<.5?c:"#ffffff",r:2+Math.random()*2.5,fl:1})}
  return}
 const g=gById(o.id.slice(2));if(!g)return;const won=JW()[g.id],cx=o.x,py=o.y-104;
 if(!won){const bob=Math.sin(t*2.4)*4;gemDraw(X,cx,py-18+bob,11,g.c,.9);
  if(Math.random()<.18)pk({x:cx+(Math.random()-.5)*30,y:py,z:0,vx:0,vy:0,vz:-40-Math.random()*40,t:1.2,c:g.c,r:2+Math.random()*2,fl:1});
  if(storyNext()===g){const k=.5+.5*Math.sin(t*3);X.save();X.globalCompositeOperation="lighter";const gr=X.createLinearGradient(0,o.y-520,0,o.y-120);gr.addColorStop(0,hexA(g.c,0));gr.addColorStop(1,hexA(g.c,.28+.12*k));X.fillStyle=gr;X.fillRect(cx-16-k*3,o.y-520,32+k*6,400);X.restore()}}
 else{X.save();X.globalAlpha=.55+.25*Math.sin(t*2);X.fillStyle=g.c;X.font="bold 15px sans-serif";X.textAlign="center";X.fillText("✓",cx,py-6);X.restore()}}
// ---------- Kampf ----------
function wgStart(id){const g=gById(id);if(!g||AR.on||BOSS.on||RACE.on)return;closeOv();scene="arena";const L=JWL()[g.id]|0;
 Object.assign(AR,{mode:"wg",g,on:true,w:0,st:"pause",t:2.4,q:[],mobs:[],shots:[],drops:[],kills:0,coins:0,loot:[],hitN:0,ch:null,stair:null,exit:null,nag:0,gw:g.fin?3:2,hk:1+.6*L,boss:null,rT:3.5,won:0,wT:0});
 F.x=ARN.x;F.y=ARN.y+140;F.vx=F.vy=F.z=F.vz=0;F.air=false;F.tng=null;F.dir="u";F.hp=maxHp();F.inv=1;hpDraw();camX=F.x-VW/2;camY=F.y-VH/2;
 sfx("clack");sfx("boss");shake=8;musicZone(true);fightCls();arBar();banner(g.n,g.t+(L?" · Revanche "+(L+1):""),"fist");nearSet(null);save()}
function wgQueue(w){const g=AR.g,q=[],last=w>=AR.gw,gi=Math.max(0,GUARD.indexOf(g)),n=last?2+Math.floor(gi/3):4+gi+(g.fin?4:0);
 for(let i=0;i<n;i++)q.push(g.add[Math.floor(Math.random()*g.add.length)]);if(last)q.splice(1,0,"g_"+g.id);return q}
function wgBanner(){const g=AR.g,last=AR.w>=AR.gw;banner(last?g.n+" erscheint!":"Welle "+AR.w+" von "+AR.gw,last?g.t:"Die Diener des Wächters greifen an!","fist");sfx(last?"boss":"beep");if(last)shake=10}
function wgBarH(bo,left){const g=AR.g;return`${IC("fist")}<div><div class="bn" style="color:${g.c}">${g.n}</div><div class="bs">${AR.st==="pause"?"Durchatmen …":AR.st==="won"?"Besiegt!":bo?Math.ceil(bo.hp/bo.max*100)+" % · "+left+" übrig":"Welle "+AR.w+"/"+AR.gw+" · "+left+" Gegner"}</div>${bo?`<div class="bh"><i style="width:${bo.hp/bo.max*100}%;background:linear-gradient(90deg,${g.c2},${g.c})"></i></div>`:""}</div>`}
function wgRing(m,n,sp,off){for(let k=0;k<n;k++){const a=k/n*TAU+(off||0);AR.shots.push({x:m.x,y:m.y-m.z,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:3.2})}sfx("whoosh");pop(m.x,m.y-m.z,m.d.c,14,160)}
function wgStep(dt){const g=AR.g;
 for(const m of AR.mobs){if(m.sc)continue;m.sc=1;const k=m.d.gid?AR.hk:1+(AR.hk-1)*.6;m.hp*=k;m.max=m.hp;if(m.d.gid){AR.boss=m;m.bsp=m.sp;m.ph1=m.ph2=0}}
 const m=AR.boss;
 if(m&&m.hp<=0&&!m.dead){m.dead=1;for(let i=0;i<70;i++){const a=Math.random()*TAU,s=120+Math.random()*320;pk({x:m.x,y:m.y,z:30,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.6,vz:150+Math.random()*300,t:1+Math.random()*.8,c:i%3?g.c:"#ffffff",r:2.5+Math.random()*3.5,fl:1})}
  RIP.push({x:m.x,y:m.y,t:0});RIP.push({x:m.x,y:m.y,t:-.2});shake=18;AR.q.length=0;for(const o of AR.mobs)if(o!==m&&o.hp>0){o.hp=0;pop(o.x,o.y-o.z,o.d.c,10,140)}}
 if(m&&m.hp>0){const f=m.hp/m.max;
  if(!m.ph1&&f<.6){m.ph1=1;for(let i=0;i<g.sum;i++)AR.q.unshift(g.add[i%g.add.length]);AR.spT=0;banner(g.n+" ruft Hilfe!","Diener strömen herbei","fist");sfx("boss")}
  if(!m.ph2&&f<.3){m.ph2=1;m.sp=m.bsp*1.3;for(let i=0;i<g.sum;i++)AR.q.unshift(g.add[i%g.add.length]);banner(g.n+" tobt!","Jetzt wird es ernst","fist");shake=10;sfx("boss")}
  if(g.fin){const want=f>.66?"koenig":f>.33?"geist":"hornisse";if(m.k!==want){m.k=want;m.st="go";m.t=1;m.z=want==="koenig"?0:30;pop(m.x,m.y-m.z,"#ffffff",30,260);sfx("whoosh");shake=8}}
  if(g.ring){AR.rT-=dt;if(m.chg>0){m.chg-=dt;if(m.chg<=0){const n=Math.round(g.ring*(f<.3?1.4:1));wgRing(m,n,150+g.ring*5);if(f<.3||g.fin)setTimeout(()=>{if(AR.on&&m.hp>0)wgRing(m,n,130+g.ring*5,Math.PI/n)},420)}}
   else if(AR.rT<=0){AR.rT=Math.max(2.4,5.2-g.ring*.12)-(f<.3?.8:0);m.chg=.75}}}
 if(AR.st==="won"){AR.wT-=dt;if(AR.wT<=0)arEnd("win")}}
function wgAura(m){const g=gById(m.d.gid);if(!g)return;const k=.5+.5*Math.sin(T*5);X.save();X.globalCompositeOperation="lighter";const R=m.r*(1.9+.15*k);const gr=X.createRadialGradient(m.x,m.y-m.z,m.r*.3,m.x,m.y-m.z,R);gr.addColorStop(0,hexA(g.c,.28));gr.addColorStop(1,hexA(g.c,0));X.fillStyle=gr;X.beginPath();X.arc(m.x,m.y-m.z,R,0,TAU);X.fill();
 if(m.chg>0){const q=1-m.chg/.75;X.strokeStyle=hexA("#ffffff",.5+.5*q);X.lineWidth=3+5*q;X.beginPath();X.arc(m.x,m.y-m.z,m.r*(2.6-1.4*q),0,TAU);X.stroke()}X.restore()}
function wgClear(){if(AR.w<AR.gw){if(F.hp<maxHp()){F.hp++;hpDraw();floatTxt(F.x,F.y-120,"+1 Herz","#ff86a8")}AR.st="pause";AR.t=2.6;return}wgWin()}
function wgWin(){const g=AR.g,first=g.fin?!S.fin:!JW()[g.id],L=JWL()[g.id]|0;JWL()[g.id]=L+1;AR.st="won";AR.wT=2.2;AR.won=1;
 const coins=Math.round((first?g.coin:g.coin*.4*(1+.3*L))*relCoin());S.coins+=coins;AR.coins+=coins;xpAdd(first?g.coin/3:g.coin/8);
 if(first){if(g.fin)S.fin=1;else JW()[g.id]=1;AR.loot.unshift({svg:gemSvg(g.c,40),t:g.fin?"Das Seerosental ist frei!":g.j,d:g.fin?"Der Nebel ist fort – für immer.":"Bring es zum Seerosen-Altar im Dorf",col:g.c})}
 if(first||Math.random()<.35+Math.min(.3,L*.05)){const it=armRoll(Math.min(4,g.ar+(!first&&L>=3?1:0)));AR.loot.push({ic:"shirt",t:itName(it),d:"Rüstung · "+RAR[Math.min(4,it.r)][0],col:RAR[Math.min(4,it.r)][1]})}
 if(first||Math.random()<.4){const bk=bookRoll(g.fin?3:Math.min(3,1+Math.floor(GUARD.indexOf(g)/2)+(L>=2?1:0)));AR.loot.push({ic:"scroll",t:"Zauberbuch: "+ENC[bk.id].n+" "+ROM[bk.l],col:"#c88aff"})}
 if(g.fin&&first){const it=armRoll(4);AR.loot.push({ic:"shirt",t:itName(it),d:"Mythische Belohnung",col:RAR[4][1]})}
 sfx("fanfare");setTimeout(()=>sfx("treasure"),400);shake=14;floatTxt(F.x,F.y-110,first?(g.fin?"SIEG!":g.j+"!"):"Revanche gewonnen!",g.c);
 for(let i=0;i<60;i++){const a=Math.random()*TAU;pk({x:F.x,y:F.y,z:40,vx:Math.cos(a)*260,vy:Math.sin(a)*170,vz:250+Math.random()*260,t:1.3+Math.random()*.6,c:i%2?g.c:"#ffd75a",r:3+Math.random()*3})}
 coinDraw();hpDraw();save()}
function wgEnd(why){const g=AR.g,won=AR.won;AR.on=false;scene="world";const b=bld(g.fin?"altar":"w_"+g.id);F.x=b.x;F.y=b.y+90;F.vx=F.vy=F.z=0;F.air=false;F.tng=null;F.dir="d";F.hp=maxHp();F.inv=1.5;hpDraw();camX=F.x-VW/2;camY=F.y-VH/2;
 AR.mobs=[];AR.shots=[];AR.drops=[];AR.boss=null;fightCls();arBar();musicZone(true);coinDraw();trkDraw();save();
 let h;if(won){const nx=storyNext();h=`<h2>${gemSvg(g.c,30)} ${g.fin?"Das Seerosental ist gerettet!":g.n+" besiegt!"}</h2><div class="sub">${g.fin?"Der Nebelfresser ist fort. Alle Wächter kannst du jederzeit zur Revanche fordern – sie werden stärker, die Beute besser.":nx?"Juwelen: <b>"+jwN()+"/7</b> · Nächster Wächter: <b>"+nx.n+"</b> ("+BIO[nx.z].n+")":"Alle sieben Juwelen sind dein! Bring sie zum <b>Seerosen-Altar</b> im Dorf."}</div>`;
  for(const l of AR.loot)h+=`<div class="card"><div class="ic">${l.svg||IC(l.ic)}</div><div class="b"><div class="t" style="color:${l.col||"inherit"}">${l.t}</div>${l.d?`<div class="d">${l.d}</div>`:""}</div></div>`;
  h+=`<div class="card"><div class="ic">${IC("coin")}</div><div class="b"><div class="t">+${AR.coins} Münzen</div></div></div>`;
  if(!g.fin&&jwN()>0)h+=`<div class="sub" style="margin-top:6px">Juwelen-Kraft: +${jwN()*6} % Schaden${jwHp()?" · +"+jwHp()+" Herz"+(jwHp()>1?"en":""):""}</div>`}
 else{h=`<h2>${IC("fist")} ${why==="quit"?"Rückzug":g.n+" war zu stark"}</h2><div class="sub">Empfohlen: Froschstufe <b>${g.lv}</b> – du bist Stufe <b>${myLvl()}</b>. Bessere Rüstung, Talente und Zauberbücher helfen!</div><div class="card"><div class="ic">${IC("coin")}</div><div class="b"><div class="t">+${AR.coins} Münzen</div></div></div><button class="buy" id="wgAg" style="width:100%;margin-top:8px">Nochmal!</button>`}
 setTimeout(()=>{openOv(h);const e=$("wgAg");if(e)e.onclick=()=>{closeOv();wgStart(g.id)}},why==="quit"?50:700)}
// ---------- Dialoge ----------
function gCard(g,i){const won=g.fin?S.fin:JW()[g.id],L=JWL()[g.id]|0,lv=myLvl(),nx=storyNext()===g;
 return`<div class="card${won?" done":""}" style="${nx?"border-color:"+g.c:""}"><div class="ic"><img src="${gPortrait(g,64)}" style="width:52px;height:52px"></div><div class="b"><div class="t" style="color:${g.c}">${g.n}${won?" ✓":""}</div><div class="d">${g.t} · ${BIO[g.z].n}<br>Empfohlen: Stufe <b style="color:${lv>=g.lv?"#8be06a":"#ff8a6a"}">${g.lv}</b>${L?" · "+L+"× besiegt":""}</div></div>${gemSvg(g.c,30,!won)}</div>`}
function showGuard(id){if(id==="altar"){const n=jwN();let h=`<h2>${IC("diam")} Seerosen-Altar</h2><div class="sub">Sieben Wächter haben die Juwelen des Seerosentals an sich gerissen. Besiege sie in ihren Schreinen und bring die Juwelen zurück – dann zeigt sich, wer hinter dem Nebel steckt.</div>
 <div style="display:flex;justify-content:center;gap:6px;margin:8px 0">${GUARD.map(g=>gemSvg(g.c,32,!JW()[g.id])).join("")}</div><div class="sub" style="text-align:center">Juwelen <b>${n}/7</b> · Jedes Juwel: +6 % Schaden · bei 3 und 6 Juwelen: +1 Herz</div>`;
 GUARD.forEach((g,i)=>h+=gCard(g,i));
 if(n>=7)h+=gCard(GFIN)+`<button class="buy" id="wgF" style="width:100%;margin-top:8px">${S.fin?"Revanche: Der Nebelfresser":"FINALE: Den Nebelfresser stellen"}</button>`;
 openOv(h);const f=$("wgF");if(f)f.onclick=()=>wgStart("fin");return}
 const g=gById(id.slice(2));if(!g)return;const won=JW()[g.id],L=JWL()[g.id]|0,lv=myLvl(),i=GUARD.indexOf(g),prev=GUARD.slice(0,i).find(o=>!JW()[o.id]);
 let h=`<h2>${gemSvg(g.c,30)} Schrein: ${g.n}</h2><div style="text-align:center"><img src="${gPortrait(g,120)}" style="width:120px;height:120px"></div><div class="sub" style="text-align:center"><b style="color:${g.c}">${g.t}</b><br>Er hütet das Juwel <b>${g.j}</b>.</div>
 <div class="card"><div class="ic">${IC("glowstar")}</div><div class="b"><div class="t">Empfohlen: Froschstufe ${g.lv}</div><div class="d">Du bist Stufe <b style="color:${lv>=g.lv?"#8be06a":"#ff8a6a"}">${lv}</b>${lv<g.lv?" – das wird hart!":""}</div></div></div>`;
 if(prev&&!won)h+=`<div class="card"><div class="ic">${IC("bulb")}</div><div class="b"><div class="d">Tipp: ${prev.n} (${BIO[prev.z].n}) ist leichter – der lila Punkt auf der Karte zeigt den Weg.</div></div></div>`;
 h+=`<div class="card"><div class="ic">${IC("chest")}</div><div class="b"><div class="t">${won?"Revanche-Beute":"Beute"}</div><div class="d">${won?"Münzen, Chance auf Rüstung und Zauberbücher – jede Revanche wird stärker (Stufe "+(L+1)+")":g.j+", "+g.coin+" Münzen, Rüstung ("+RAR[g.ar][0]+"), Zauberbuch"}</div></div></div>
 <button class="buy" id="wgGo" style="width:100%;margin-top:8px">${won?"Revanche fordern":"Kampf beginnen"}</button>`;openOv(h);$("wgGo").onclick=()=>wgStart(g.id)}
function storyPan(){const n=jwN(),g=storyNext();let t,c="#c88aff";if(g){t=`Hauptziel: ${g.n} · ${BIO[g.z].n}`;c=g.c}else if(!S.fin)t="Finale: Seerosen-Altar im Dorf";else return"";
 return`<div class="pan m story" style="border-color:${c}">${gemSvg(c,22)}<div style="flex:1;min-width:0"><div class="mt">${t} <b>${n}/7</b></div><div class="bar"><i style="width:${n/7*100}%;background:linear-gradient(90deg,#b06aff,${c})"></i></div></div></div>`}
function storyMini(){const n=jwN(),g=storyNext();return`<div class="card" data-story="altar" style="border-color:#c88aff;cursor:pointer"><div class="ic">${IC("diam")}</div><div class="b"><div class="t">Hauptgeschichte: Die sieben Juwelen</div><div class="d">${n}/7 Juwelen${g?" · Nächster Wächter: "+g.n+" ("+BIO[g.z].n+")":S.fin?" · Tal gerettet!":" · Auf zum Altar!"}</div></div><button class="buy">Ansehen</button></div>`}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-story]");if(t)showGuard(t.dataset.story)});
setTimeout(()=>{if(!S.stI&&scene==="world"&&S.seen2&&(S.tut==null||S.tut>=9)){S.stI=1;banner("Die sieben Juwelen","Sieben Wächter hüten die Juwelen des Tals – der lila Punkt zeigt den Weg","diam");save()}},9000);
window.QST={GUARD,GFIN,wgStart,showGuard,storyTarget,jwN,jwHp,get AR(){return AR}};
const WGF={};function wgFloorC(){const g=AR.g;if(WGF[g.id])return WGF[g.id];const a=arFloorC(),c=document.createElement("canvas");c.width=a.c.width;c.height=a.c.height;const x=c.getContext("2d");x.drawImage(a.c,0,0);
 x.globalCompositeOperation="multiply";x.fillStyle=mixHex(g.c,"#ffffff",.35);x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation="source-over";
 const cx=c.width/2,cy=c.height/2;x.strokeStyle=hexA(g.c,.55);x.lineWidth=4;x.beginPath();x.ellipse(cx,cy,150,105,0,0,TAU);x.stroke();x.lineWidth=2;x.beginPath();x.ellipse(cx,cy,120,84,0,0,TAU);x.stroke();
 x.fillStyle=hexA(g.c,.5);x.font="bold 22px sans-serif";x.textAlign="center";x.textBaseline="middle";for(let i=0;i<10;i++){const an=i/10*TAU;x.fillText("✦",cx+Math.cos(an)*135,cy+Math.sin(an)*95)}
 return WGF[g.id]={c,pad:a.pad}}

// ================= Online-Speicher (gleicher Code wie die Fliegenjagd) =================
function cloudFmt(c){return String(c||"").toUpperCase().replace(/[^A-Z0-9]/g,"").replace(/(.{5})(?=.)/g,"$1-")}
function cloudAsk(x){return confirm("Im Online-Speicher liegt ein weiter fortgeschrittener Abenteuer-Spielstand ("+x.o.flies+" Fliegen, "+x.o.coins+" Münzen). Statt dem auf diesem Gerät ("+S.flies+" Fliegen) laden?")}
function cloudStart(){if(!window.QSYNC)return;fogPack();save();QSYNC.check(cloudAsk)}
setTimeout(cloudStart,1600);
try{if(localStorage.getItem(KEY+"_rst")){localStorage.removeItem(KEY+"_rst");setTimeout(()=>banner("Spielstand geladen","Dein Abenteuer aus dem Online-Speicher ist da!","save"),1200)}}catch(e){}
function showCloud(){if(!window.QSYNC){toast("Online-Speicher gerade nicht verfügbar.");return}const c=QSYNC.code();
 let h=`<h2>${IC("save")} Online-Speicher</h2><div class="sub">Ein Code für <b>beide Spiele</b>: Fliegenjagd und Abenteuer. Auf einem neuen Gerät oder in der App auf dem Home-Bildschirm einfach diesen Code eingeben – dann ziehen beide Spielstände mit um.</div>`;
 if(c){const t=QSYNC.lastOk?new Date(QSYNC.lastOk).toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"}):"";
  h+=`<div class="card"><div class="ic">${IC("key")}</div><div class="b"><div class="t" style="font-size:20px;letter-spacing:1px;user-select:all;-webkit-user-select:all">${cloudFmt(c)}</div><div class="d">Dein Speicher-Code. Gut aufheben, z. B. als Foto oder Notiz.${t?" Zuletzt gesichert: "+t+" Uhr.":""}</div></div></div>
  <button class="buy" id="clCp" style="width:100%;margin-top:6px">Code kopieren</button><button class="buy" id="clUp" style="width:100%;margin-top:6px">Jetzt sichern</button><button class="buy ghost" id="clIn" style="width:100%;margin-top:6px">Anderen Code eingeben</button>`}
 else h+=`<button class="buy" id="clOn" style="width:100%;margin-top:6px">Online-Speicher einschalten</button><button class="buy ghost" id="clIn" style="width:100%;margin-top:6px">Ich habe schon einen Code</button>`;
 openOv(h);
 const b=id=>$(id);if(b("clCp"))b("clCp").onclick=async()=>{try{await navigator.clipboard.writeText(cloudFmt(c));toast("Code kopiert – gut aufheben!")}catch(e){prompt("Diesen Code aufheben:",cloudFmt(c))}};
 if(b("clUp"))b("clUp").onclick=async()=>{fogPack();save();toast("Sichere …");const r=await QSYNC.check(cloudAsk);if(r==="pushed")toast(QSYNC.state==="ok"?"Gesichert!":"Gerade keine Verbindung – ich versuche es später nochmal.")};
 if(b("clOn"))b("clOn").onclick=async()=>{QSYNC.setCode(QSYNC.newCode());fogPack();save();await QSYNC.check(cloudAsk);showCloud();toast("Online-Speicher ist an!")};
 b("clIn").onclick=async()=>{const t=prompt("Speicher-Code eingeben (wie in der Fliegenjagd):");if(!t)return;const old=QSYNC.code();if(!QSYNC.setCode(t)){toast("Das ist kein gültiger Code.");return}
  const x=await QSYNC.pull();if(!x){toast("Zu diesem Code ist noch kein Abenteuer gesichert. Die Fliegenjagd nutzt ihn ab jetzt auch.");fogPack();save();await QSYNC.check(cloudAsk);showCloud();return}
  if(QSYNC.score(S)>=x.sc&&!confirm("Der gesicherte Stand hat weniger Fortschritt als dieses Gerät. Trotzdem laden?")){if(old)QSYNC.setCode(old);return}
  if(QSYNC.score(S)<x.sc&&QSYNC.score(S)>=60&&!confirm("Spielstand mit "+x.o.flies+" Fliegen laden? Der jetzige wird ersetzt.")){if(old)QSYNC.setCode(old);return}
  try{localStorage.setItem(KEY+"_rst","1")}catch(e){}QSYNC.apply(x.o)}}

// ================= Leben in den Gebieten: kleine Tiere mit Geheimnissen =================
// Eichhörnchen (Herbstwald), Möwen (Sonnenstrand), Irrlichter (Leuchtpilz-Hain), Schneehasen (Kristallhöhen), Feuersalamander (Glutberg)
const CRK={herbst:["hoernchen"],wald:["hoernchen"],strand:["moewe","moewe"],kueste:["moewe"],teich:["moewe"],pilzhain:["irrlicht","irrlicht"],sumpf:["irrlicht"],kristall:["hase"],gipfel:["hase"],glut:["salam"]};
const CRSEC={hoernchen:["nuss",80,"Die Nuss-Beute! Das Eichhörnchen lässt eine goldene Nuss fallen."],moewe:["feder",70,"Erwischt! Die Möwe lässt eine schillernde Feder zurück."],irrlicht:["irrtanz",90,"Drei Irrlichter tanzen um dich – sie zeigen dir einen Weg aus Licht!"],hase:["hase",80,"Der Schneehase bleibt kurz sitzen und schnuppert an dir. Freundschaft!"],salam:["salam",100,"Der Feuersalamander glüht auf – er schenkt dir einen warmen Funken."]};
const CRT=[];let crT=0,irrN=0;
function critOk(k,x,y){if(x<120||y<120||x>W-120||y>H-120)return false;if(k==="moewe")return true;if(waterAt(x,y)||lavaAt(x,y)||blocked(x,y,false))return false;return true}
function critSpawn(){const b=biomeAt(F.x,F.y),L=CRK[b];if(!L)return;let n=0;for(const c of CRT)if(Math.hypot(c.x-F.x,c.y-F.y)<1400)n++;if(n>=(b==="strand"||b==="pilzhain"?4:3))return;
 const k=L[Math.floor(Math.random()*L.length)];
 if(k==="irrlicht"&&b==="sumpf"&&nightK()<.5)return;
 for(let i=0;i<8;i++){const a=Math.random()*TAU,d=380+Math.random()*360,x=F.x+Math.cos(a)*d,y=F.y+Math.sin(a)*d*.8;if(!critOk(k,x,y))continue;
  const c={k,x,y,hx:x,hy:y,z:0,vx:0,vy:0,t:Math.random()*2,ph:Math.random()*9,face:1,st:"idle",life:40+Math.random()*30,gone:0};
  if(k==="moewe"){if(Math.random()<.45){c.st="sit";c.z=0}else{c.st="fly";c.z=150+Math.random()*60;const an=Math.random()*TAU;c.vx=Math.cos(an)*120;c.vy=Math.sin(an)*70}}
  if(k==="irrlicht")c.z=24;CRT.push(c);return}}
function critGet(c){if(c.gone)return;c.gone=1;const col={hoernchen:"#d8782a",moewe:"#ffffff",irrlicht:"#9affea",hase:"#e8f4ff",salam:"#ff7a2a"}[c.k];
 for(let i=0;i<22;i++){const a=Math.random()*TAU;pk({x:c.x,y:c.y,z:c.z+10,vx:Math.cos(a)*140,vy:Math.sin(a)*80,vz:120+Math.random()*180,t:.8+Math.random()*.4,c:i%2?col:"#ffd75a",r:2+Math.random()*2,fl:1})}
 const s=CRSEC[c.k];if(c.k==="irrlicht"){irrN++;if(irrN<3&&!S.sec[s[0]]){floatTxt(c.x,c.y-50,"Irrlicht "+irrN+"/3","#9affea");sfx("beep");return}}
 if(!S.sec[s[0]]){specGet(s[0],s[1],()=>toast(s[2]));if(c.k==="salam")BUF.gold=Math.max(BUF.gold,0)+30}else{S.coins+=2;floatTxt(c.x,c.y-50,"+2","#ffd75a");coinDraw();sfx("coin")}}
function critStep(dt){if(scene!=="world"){return}crT-=dt;if(crT<=0){crT=1.3;critSpawn()}
 for(let i=CRT.length-1;i>=0;i--){const c=CRT[i];c.ph+=dt;c.t-=dt;c.life-=dt;const dx=c.x-F.x,dy=c.y-F.y,d=Math.hypot(dx,dy)||1;
  if(c.gone||c.life<=0&&d>700||d>1800){CRT.splice(i,1);continue}
  if(d<26+(c.k==="irrlicht"?10:0)&&Math.abs((F.z|0)-c.z)<50){critGet(c);continue}
  switch(c.k){
   case"hoernchen":case"hase":case"salam":{const fast=c.k==="salam"?250:c.k==="hase"?240:225,scare=c.k==="salam"?110:150;
    if(d<scare&&c.st!=="run"){c.st="run";c.t=.7+Math.random()*.6;c.vx=dx/d*fast;c.vy=dy/d*fast*.8;c.face=c.vx<0?-1:1;if(c.k==="hase")c.hop=0}
    if(c.st==="run"){let nx=c.x+c.vx*dt,ny=c.y+c.vy*dt;if(!critOk(c.k,nx,ny)){const a=Math.atan2(c.vy,c.vx)+(Math.random()<.5?1.3:-1.3);c.vx=Math.cos(a)*fast;c.vy=Math.sin(a)*fast*.8;c.face=c.vx<0?-1:1}else{c.x=nx;c.y=ny}
     if(c.k==="hase")c.z=Math.abs(Math.sin(c.ph*9))*14;if(c.t<=0){c.st="idle";c.t=1+Math.random()*1.6;c.z=0}}
    else if(c.st==="idle"&&c.t<=0){if(Math.random()<.5){c.st="walk";c.t=.8+Math.random();const a=Math.random()*TAU;c.vx=Math.cos(a)*55;c.vy=Math.sin(a)*40;c.face=c.vx<0?-1:1}else c.t=1+Math.random()*2}
    else if(c.st==="walk"){const nx=c.x+c.vx*dt,ny=c.y+c.vy*dt;if(critOk(c.k,nx,ny)){c.x=nx;c.y=ny}if(c.k==="hase")c.z=Math.abs(Math.sin(c.ph*7))*8;if(c.t<=0){c.st="idle";c.t=1.2+Math.random()*2;c.z=0}}
    break}
   case"moewe":{if(c.st==="sit"){if(d<170){c.st="fly";c.vx=dx/d*170;c.vy=dy/d*110;c.face=c.vx<0?-1:1;sfx("whoosh",0)}else if(c.t<=0){c.t=1+Math.random()*2;c.face=-c.face}}
    else{c.z=Math.min(190,c.z+dt*90);c.x+=c.vx*dt;c.y+=c.vy*dt;c.face=c.vx<0?-1:1;if(c.t<=0){c.t=2+Math.random()*3;const a=Math.atan2(c.vy,c.vx)+(Math.random()-.5)*.8,sp=Math.hypot(c.vx,c.vy);c.vx=Math.cos(a)*sp;c.vy=Math.sin(a)*sp}}break}
   case"irrlicht":{const tx=c.hx+Math.cos(c.ph*.7)*60,ty=c.hy+Math.sin(c.ph*.9)*40;c.x+=(tx-c.x)*dt*1.5;c.y+=(ty-c.y)*dt*1.5;c.z=22+Math.sin(c.ph*2.3)*8;
    if(d<120){c.hx+=dx/d*dt*90;c.hy+=dy/d*dt*90}
    if(Math.random()<.25)pk({x:c.x,y:c.y,z:c.z,vx:0,vy:0,vz:-8,t:.6,c:"#9affea",r:1.6,fl:1});break}}}}
// ---------- Zeichnen ----------
function drawCrit(c){const s=c.face;X.save();X.translate(c.x,c.y);
 if(c.k==="moewe"&&c.st==="fly"){X.restore();X.fillStyle="rgba(20,32,12,.16)";X.beginPath();X.ellipse(c.x+c.z*.25,c.y+4,16,5,0,0,TAU);X.fill();return}
 gshadow(0,2,c.k==="moewe"?20:17,6,.25);X.translate(0,-c.z);const sz=c.k==="salam"?2:1.6;X.scale(s*sz,sz);ink(2);
 if(c.k==="hoernchen"){const tw=Math.sin(c.ph*(c.st==="run"?18:3))*.25;
  X.fillStyle="#c8642a";X.save();X.translate(-8,-10);X.rotate(-.5+tw);X.beginPath();X.ellipse(-6,-8,7,13,-.4,0,TAU);X.fill();X.stroke();X.fillStyle="#e8944a";X.beginPath();X.ellipse(-6,-10,3,8,-.4,0,TAU);X.fill();X.restore();
  X.fillStyle="#d8782a";X.beginPath();X.ellipse(2,-8,10,7,0,0,TAU);X.fill();X.stroke();X.beginPath();X.arc(11,-14,6,0,TAU);X.fill();X.stroke();
  X.beginPath();X.moveTo(9,-19);X.lineTo(10,-25);X.lineTo(13,-19);X.closePath();X.fill();X.stroke();X.fillStyle="#fff2d8";X.beginPath();X.ellipse(4,-5,5,3,0,0,TAU);X.fill();
  X.fillStyle=INK;X.beginPath();X.arc(13,-15,1.4,0,TAU);X.fill();X.beginPath();X.arc(17,-13,1.1,0,TAU);X.fill()}
 else if(c.k==="hase"){X.fillStyle="#f4f8ff";X.beginPath();X.ellipse(0,-9,11,8,0,0,TAU);X.fill();X.stroke();X.beginPath();X.arc(-10,-10,4,0,TAU);X.fill();X.stroke();
  X.beginPath();X.arc(9,-14,6,0,TAU);X.fill();X.stroke();for(const e of[-1,1]){X.save();X.translate(8+e*2,-19);X.rotate(-.25+e*.15+Math.sin(c.ph*3)*.05);X.beginPath();X.ellipse(0,-7,2.6,8,0,0,TAU);X.fill();X.stroke();X.fillStyle="#ffc8d8";X.beginPath();X.ellipse(0,-7,1.2,5,0,0,TAU);X.fill();X.fillStyle="#f4f8ff";X.restore()}
  X.fillStyle=INK;X.beginPath();X.arc(12,-15,1.4,0,TAU);X.fill();X.fillStyle="#ff9ab8";X.beginPath();X.arc(15,-13,1.2,0,TAU);X.fill()}
 else if(c.k==="salam"){const w=Math.sin(c.ph*(c.st==="run"?20:4))*3;X.fillStyle="#ff6a2a";X.beginPath();X.moveTo(-18,-3+w);X.quadraticCurveTo(-8,-9,4,-6);X.quadraticCurveTo(12,-8,16,-5);X.quadraticCurveTo(12,-1,4,-2);X.quadraticCurveTo(-8,1,-18,-3+w);X.closePath();X.fill();X.stroke();
  X.fillStyle="#2a1010";for(const[px,py]of[[-8,-5],[0,-5],[8,-5]]){X.beginPath();X.arc(px,py,1.8,0,TAU);X.fill()}
  for(const[px,sd]of[[-4,1],[8,1]]){X.strokeStyle=INK;X.lineWidth=2;X.beginPath();X.moveTo(px,-3);X.lineTo(px-2+w*.5,2);X.stroke()}
  X.fillStyle="#ffe08a";X.beginPath();X.arc(13,-6,1.3,0,TAU);X.fill();X.save();X.globalCompositeOperation="lighter";X.globalAlpha=.25+.15*Math.sin(c.ph*5);X.drawImage(glowSpr("#ff7a2a"),-26,-24,52,40);X.restore()}
 else if(c.k==="moewe"){X.fillStyle="#ffffff";X.beginPath();X.ellipse(0,-10,11,7,0,0,TAU);X.fill();X.stroke();X.fillStyle="#9aa8b8";X.beginPath();X.ellipse(-3,-11,8,4,.2,0,TAU);X.fill();X.stroke();
  X.fillStyle="#fff";X.beginPath();X.arc(9,-17,5,0,TAU);X.fill();X.stroke();X.fillStyle="#ffb02a";X.beginPath();X.moveTo(13,-17);X.lineTo(20,-15);X.lineTo(13,-14);X.closePath();X.fill();X.stroke();X.fillStyle=INK;X.beginPath();X.arc(10,-18,1.2,0,TAU);X.fill();
  X.strokeStyle="#ffb02a";X.lineWidth=2;X.beginPath();X.moveTo(-2,-4);X.lineTo(-2,0);X.moveTo(3,-4);X.lineTo(3,0);X.stroke()}
 else if(c.k==="irrlicht"){X.restore();const k=.5+.5*Math.sin(c.ph*4);X.save();X.globalCompositeOperation="lighter";X.globalAlpha=.9;X.drawImage(glowSpr("#7affd8"),c.x-46-k*6,c.y-c.z-46-k*6,92+k*12,92+k*12);X.restore();
  const y=c.y-c.z;X.fillStyle=`rgba(180,255,235,${.25+.15*k})`;X.beginPath();X.arc(c.x,y,16+k*4,0,TAU);X.fill();X.fillStyle="rgba(220,255,248,.55)";X.beginPath();X.arc(c.x,y,10+k*2,0,TAU);X.fill();X.fillStyle="#ffffff";X.strokeStyle="#2a8a7a";X.lineWidth=2;X.beginPath();X.arc(c.x,y,6+k,0,TAU);X.fill();X.stroke();X.fillStyle="#3ad8b8";X.beginPath();X.arc(c.x,y,2.6,0,TAU);X.fill();return}
 X.restore()}
function drawCritAir(){for(const c of CRT){if(c.k!=="moewe"||c.st!=="fly"||!inView(c.x,c.y-c.z,80))continue;const fl=Math.sin(c.ph*10);X.save();X.translate(c.x,c.y-c.z);X.scale(c.face*1.5,1.5);ink(2);
 X.fillStyle="#ffffff";X.beginPath();X.ellipse(0,0,10,5,0,0,TAU);X.fill();X.stroke();for(const sd of[-1,1]){X.fillStyle=sd<0?"#e8eef4":"#ffffff";X.beginPath();X.moveTo(-3,0);X.quadraticCurveTo(-8,-14*fl*sd-2,-20,-10*fl*sd);X.quadraticCurveTo(-10,-3*fl*sd,4,0);X.closePath();X.fill();X.stroke()}
 X.fillStyle="#fff";X.beginPath();X.arc(9,-2,4,0,TAU);X.fill();X.stroke();X.fillStyle="#ffb02a";X.beginPath();X.moveTo(12,-2);X.lineTo(18,-1);X.lineTo(12,1);X.closePath();X.fill();X.restore()}}
window.QLF={CRT,critSpawn,critGet};

// ================= Erste Schritte: goldener Wegweiser für neue Spieler =================
const TUT=[
 {t:"Fang 3 Fliegen",s:"Tipp auf die Zunge, wenn eine Fliege nah ist",c:15,ic:"fly"},
 {t:"Lauf zum Missionsbrett",s:"Dort warten Aufgaben mit Belohnungen",c:20,ic:"scroll",b:"brett"},
 {t:"Besuch den Hutmacher",s:"Hier gibt es Hüte, Upgrades und mehr",c:25,ic:"tophat",b:"laden"},
 {t:"Spring in den Dorfteich",s:"Frösche lieben Wasser – schwimm eine Runde",c:20,ic:"wave",w:[2330,3000]}];
let tutEl=null,tutPopT=0;
function tutInit(){if(S.tut==null){const vet=(S.flies|0)>12||Object.keys(S.mis||{}).length>1||(S.coins|0)>200;S.tut=vet?9:0;S.tutF=S.flies|0}if(S.tut>=9)return;
 tutEl=document.createElement("div");tutEl.id="tutPill";tutEl.style.cssText="position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translateX(-50%);z-index:40;pointer-events:none;display:flex;align-items:center;gap:10px;padding:8px 16px 8px 10px;border-radius:999px;background:linear-gradient(180deg,#fff6d8,#ffe7a6);border:3px solid #2a1a0e;box-shadow:0 4px 0 #2a1a0e,0 8px 22px rgba(0,0,0,.25);font:700 15px Fredoka,Nunito,sans-serif;color:#2a1a0e;white-space:nowrap;transition:transform .25s";
 document.body.appendChild(tutEl);tutRender()}
function tutTarget(){const st=TUT[S.tut];if(!st)return null;if(st.b){const b=bld(st.b);return[b.x,b.y+40]}if(st.w)return st.w;
 let best=null,bd=1e9;for(const f of FLY){if(f.dead>0||f.gone)continue;const d=Math.hypot(f.x-F.x,f.y-F.y);if(d<bd){bd=d;best=f}}return best?[best.x,best.y]:null}
function tutProg(){const st=TUT[S.tut];if(!st)return"";if(S.tut===0)return` <b style="color:#c8641a">${Math.min(3,(S.flies|0)-(S.tutF|0))}/3</b>`;return""}
function tutRender(){if(!tutEl)return;const st=TUT[S.tut];if(!st){tutEl.remove();tutEl=null;return}
 tutEl.innerHTML=`<span style="display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#ffc93c;border:2px solid #2a1a0e">${IC(st.ic)}</span><span style="font-size:12px;opacity:.7">${S.tut+1}/${TUT.length}</span><span>${st.t}${tutProg()}</span><span style="font-size:12px;color:#a0661a">+${st.c} ${IC("coin")}</span>`;
 tutEl.style.transform="translateX(-50%) scale(1.12)";setTimeout(()=>{if(tutEl)tutEl.style.transform="translateX(-50%)"},220)}
let tutLastF=-1;
function tutStep(dt){if(S.tut==null||S.tut>=9||scene!=="world")return;const st=TUT[S.tut];if(!st)return;let done=false;
 if(S.tut===0){const n=(S.flies|0)-(S.tutF|0);if(n!==tutLastF){tutLastF=n;tutRender()}done=n>=3}
 else if(st.b){const b=bld(st.b);done=Math.hypot(F.x-b.x,F.y-(b.y+40))<150}
 else if(st.w)done=!!F.swim;
 if(done){S.coins+=st.c;floatTxt(F.x,F.y-F.z-90,"+"+st.c,"#ffd75a");sfx("treasure");try{fxPortal(F.x,F.y)}catch(e){}try{coinDraw()}catch(e){}S.tut++;
  if(S.tut>=TUT.length){S.tut=9;S.coins+=50;setTimeout(()=>{try{fxLevel()}catch(e){}sfx("level");banner("Bereit fürs Abenteuer!","+50 Münzen · Folge jetzt dem lila Punkt zu den sieben Juwelen","diam");if(!S.stI)S.stI=1;try{coinDraw()}catch(e){}},500)}
  else banner("Geschafft: "+st.t,"Weiter geht's: "+TUT[S.tut].t,TUT[S.tut].ic);
  tutRender();save()}}
// Goldener Pfeil am Frosch + leuchtender Zielring
function tutDraw(){if(S.tut==null||S.tut>=9||scene!=="world")return;const tg=tutTarget();if(!tg)return;const dx=tg[0]-F.x,dy=tg[1]-F.y,d=Math.hypot(dx,dy);
 // Zielring
 if(inView(tg[0],tg[1],80)&&S.tut>0){const p=(T*1.2)%1;X.save();X.strokeStyle=`rgba(255,215,90,${1-p})`;X.lineWidth=4;X.beginPath();X.ellipse(tg[0],tg[1],30+p*40,(30+p*40)*.45,0,0,TAU);X.stroke();X.strokeStyle="rgba(255,240,170,.9)";X.lineWidth=3;X.beginPath();X.ellipse(tg[0],tg[1],28,12.6,0,0,TAU);X.stroke();
  const by=tg[1]-70-Math.abs(Math.sin(T*3))*14;X.fillStyle="#ffc93c";X.strokeStyle="#2a1a0e";X.lineWidth=3;X.beginPath();X.moveTo(tg[0],by+22);X.lineTo(tg[0]-14,by);X.lineTo(tg[0]-6,by);X.lineTo(tg[0]-6,by-16);X.lineTo(tg[0]+6,by-16);X.lineTo(tg[0]+6,by);X.lineTo(tg[0]+14,by);X.closePath();X.fill();X.stroke();X.restore()}
 if(d<90)return;const a=Math.atan2(dy,dx),R=62+Math.sin(T*5)*5,x=F.x+Math.cos(a)*R,y=F.y+Math.sin(a)*R*.6;
 X.save();X.translate(x,y);X.rotate(a);X.scale(1.45,1.45);X.globalAlpha=.95;X.fillStyle="#ffc93c";X.strokeStyle="#2a1a0e";X.lineWidth=3;X.lineJoin="round";
 X.beginPath();X.moveTo(18,0);X.lineTo(-4,-14);X.lineTo(-4,-6);X.lineTo(-16,-6);X.lineTo(-16,6);X.lineTo(-4,6);X.lineTo(-4,14);X.closePath();X.fill();X.stroke();
 X.fillStyle="rgba(255,255,255,.7)";X.fillRect(-13,-3,10,3);X.restore()}
setTimeout(()=>{try{tutInit()}catch(e){console.warn("tut",e)}},400);

// Dorfleben bei Nacht: warme Fenster, Lichtschein vor den Türen, flackernde Laternen
const VWIN={heim:[[-38,-98,13],[38,-104,13]]},VHUT=["schule","brett","laden","kinder","schreiner"];
function vWins(id){return VWIN[id]||(VHUT.includes(id)?[[-52,-130,15],[52,-130,15]]:null)}
function vFlk(s){return .86+.08*Math.sin(T*7.3+s)+.06*Math.sin(T*13.1+s*2.7)}
function vLights(){if(scene==="cave")return;const n=nightK();if(n<.15)return;for(const b of BLD){const w=vWins(b.id);if(!w||!inView(b.x,b.y,260))continue;const k=vFlk(b.x*.01);for(const q of w)LIGHTS.push([b.x+q[0],b.y+q[1],80*k,.85*n,"#ffb35a"]);LIGHTS.push([b.x,b.y+14,70,.55*n,"#ffc070"])}}
function vWinDraw(o){const n=nightK();if(n<.15)return;const w=vWins(o.id);if(!w)return;const k=vFlk(o.x*.01);X.save();
 for(const q of w){const x=o.x+q[0],y=o.y+q[1];X.fillStyle=`rgba(255,${170+40*k|0},80,${.75*n})`;X.beginPath();X.arc(x,y,q[2]-2,0,TAU);X.fill();
  X.globalCompositeOperation="lighter";X.globalAlpha=.55*n*k;X.drawImage(glowSpr("#ffb35a"),x-q[2]*3,y-q[2]*3,q[2]*6,q[2]*6);X.globalAlpha=1;X.globalCompositeOperation="source-over";
  X.strokeStyle=`rgba(90,50,20,${.8*n})`;X.lineWidth=2.5;X.beginPath();X.moveTo(x-q[2],y);X.lineTo(x+q[2],y);X.moveTo(x,y-q[2]);X.lineTo(x,y+q[2]);X.stroke()}
 X.globalCompositeOperation="lighter";X.globalAlpha=.3*n*k;X.fillStyle="#ffb35a";X.beginPath();X.ellipse(o.x,o.y+16,46,13,0,0,TAU);X.fill();X.restore()}
// Dorfleben am Tag: Schmetterlinge, Vogelschwärme mit Schatten; Schmiede mit dunklem Rauch und Funken
const BFC=["#ffb347","#8fd3ff","#ff86c8","#fff27a","#c8a0ff"],BF=[];for(let i=0;i<9;i++){const a=i/9*TAU;BF.push({x:PLAZA.x+Math.cos(a)*(220+i*45),y:PLAZA.y+Math.sin(a)*(180+i*30),tx:0,ty:0,c:BFC[i%5],ph:i*1.3,rt:0})}
const BRD=[];let brdT=8;const EMB=[];let embT=0,smk2T=0;
function vilStep(dt){if(scene!=="world")return;const n=nightK();
 if(inView(PLAZA.x,PLAZA.y,900)&&n<.45)for(const b of BF){b.rt-=dt;if(b.rt<=0){b.rt=1.5+Math.random()*3;b.tx=b.x+(Math.random()-.5)*260;b.ty=b.y+(Math.random()-.5)*200;const d=Math.hypot(b.tx-PLAZA.x,b.ty-PLAZA.y);if(d>800){b.tx=PLAZA.x+(b.tx-PLAZA.x)*.6;b.ty=PLAZA.y+(b.ty-PLAZA.y)*.6}}
  const fd=Math.hypot(F.x-b.x,F.y-b.y);let sp=38;if(fd<90){b.tx=b.x+(b.x-F.x)*2;b.ty=b.y+(b.y-F.y)*2;sp=120}const dx=b.tx-b.x,dy=b.ty-b.y,l=Math.hypot(dx,dy)||1;b.x+=dx/l*Math.min(l,sp*dt);b.y+=dy/l*Math.min(l,sp*dt)}
 if(n<.5){brdT-=dt;if(brdT<=0){brdT=22+Math.random()*25;const dir=Math.random()<.5?1:-1,y0=camY+VH*(.2+Math.random()*.6),x0=dir>0?camX-120:camX+VW+120;for(let i=0;i<5+(Math.random()*4|0);i++)BRD.push({x:x0-dir*(i%3)*40-dir*i*18,y:y0+((i%2)?1:-1)*i*16,vx:dir*(150+Math.random()*20),vy:(Math.random()-.5)*20,ph:Math.random()*6,h:110+Math.random()*30,t:0});}}
 for(let i=BRD.length-1;i>=0;i--){const b=BRD[i];b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.t>16)BRD.splice(i,1)}
 const sm=bld("schmiede");if(sm&&inView(sm.x,sm.y,320)){smk2T-=dt;if(smk2T<=0){smk2T=.3;SMK.push({x:sm.x+56+(Math.random()-.5)*8,y:sm.y-248,t:0,d:1})}
  embT-=dt;if(embT<=0){embT=.12;EMB.push({x:sm.x+(Math.random()-.5)*60,y:sm.y-40,vx:(Math.random()-.5)*30,vy:-60-Math.random()*60,t:0})}}
 for(let i=EMB.length-1;i>=0;i--){const e=EMB[i];e.t+=dt;e.x+=e.vx*dt+Math.sin(e.t*8)*.4;e.y+=e.vy*dt;if(e.t>1.4)EMB.splice(i,1)}}
function vilDraw(){if(scene!=="world")return;const n=nightK();X.save();
 if(n<.45&&inView(PLAZA.x,PLAZA.y,900))for(const b of BF){if(!inView(b.x,b.y,30))continue;const f=Math.abs(Math.sin(T*14+b.ph)),hy=b.y-34-Math.sin(T*2+b.ph)*6;X.fillStyle="rgba(0,0,0,.12)";X.beginPath();X.ellipse(b.x,b.y,8,3,0,0,TAU);X.fill();
  X.save();X.translate(b.x,hy);X.scale(1.7,1.7);X.fillStyle=b.c;X.strokeStyle="#2a1a0e";X.lineWidth=1.3;for(const sd of[-1,1]){X.beginPath();X.ellipse(sd*5*f,-2,6*f+1,7,sd*.3,0,TAU);X.fill();X.stroke();X.beginPath();X.ellipse(sd*4*f,5,4*f+1,4,sd*-.3,0,TAU);X.fill();X.stroke()}X.fillStyle="rgba(255,255,255,.5)";X.beginPath();X.arc(-4*f,-4,1.6,0,TAU);X.arc(4*f,-4,1.6,0,TAU);X.fill();X.fillStyle="#2a1a0e";X.fillRect(-1,-6,2,12);X.restore()}
 for(const b of BRD){if(!inView(b.x,b.y,200))continue;X.fillStyle="rgba(20,30,20,.13)";X.beginPath();X.ellipse(b.x+20,b.y+10,9,3.5,0,0,TAU);X.fill();
  const y=b.y-b.h,w=Math.sin(T*9+b.ph);X.strokeStyle="#2a2a34";X.lineWidth=4;X.lineCap="round";X.beginPath();X.moveTo(b.x-17,y-8*w);X.quadraticCurveTo(b.x-7,y-5,b.x,y+1);X.quadraticCurveTo(b.x+7,y-5,b.x+17,y-8*w);X.stroke()}
 if(EMB.length){X.globalCompositeOperation="lighter";for(const e of EMB){const a=1-e.t/1.4;X.fillStyle=`rgba(255,${150+80*a|0},60,${a})`;X.beginPath();X.arc(e.x,e.y,2.2*a+.6,0,TAU);X.fill()}X.globalCompositeOperation="source-over"}
 X.restore()}
window.QV={setB(v){brdT=v},get nb(){return BRD.length},BF};

// ================= Frühe Überraschungen: Regenbogenfliege + Funkelstellen =================
let luckF=null,luckT=-1;
function luckStep(dt){if(scene!=="world"||S.tut==null||S.tut<9||S.luck1)return;
 if(luckT<0)luckT=S.tut===9&&(S.flies|0)<60?20:6;
 if(luckF){if(luckF.gone||FLY.indexOf(luckF)<0){luckF=null;luckT=45}return}
 luckT-=dt;if(luckT>0)return;
 for(let k=0;k<12;k++){const a=Math.random()*TAU,d=180+Math.random()*120,x=F.x+Math.cos(a)*d,y=F.y+Math.sin(a)*d;if(x<150||y<150||x>W-150||y>H-150||waterAt(x,y)||blocked(x,y,1))continue;
  luckF={x,y,hx:x,hy:y,t:"regenbogen",ph:0,dead:0,lucky:1};FLY.push(luckF);sfx("level");banner("Eine Regenbogenfliege!","Ganz selten – schnell, fang sie!","glowstar");return}
 luckT=3}
function luckEat(f){S.luck1=1;luckF=null;const v=60;S.coins+=v;setTimeout(()=>{try{fxLevel()}catch(e){}sfx("treasure");floatTxt(F.x,F.y-F.z-120,"Glücksfang! +"+v,"#ff86d8");banner("Glücksfang!","Regenbogenfliege gefangen · +"+v+" Münzen","glowstar");try{coinDraw()}catch(e){}save()},150)}
// Funkelstellen: täglich neue kleine Schätze rund ums Dorf
const SPK=[];(function(){let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<40&&SPK.length<14;i++){const a=r()*TAU,d=260+r()*900,x=PLAZA.x+Math.cos(a)*d,y=PLAZA.y+Math.sin(a)*d*.8;SPK.push({x:Math.round(x),y:Math.round(y),i:SPK.length})}})();
let spkOk=null;
function spkValid(p){if(spkOk==null){spkOk=SPK.map(p=>{try{return!waterAt(p.x,p.y)&&!blocked(p.x,p.y,1)}catch(e){return false}})}return spkOk[p.i]}
function spkGot(i){if(!S.spk||S.spk.d!==today())S.spk={d:today(),g:[]};return S.spk.g.includes(i)}
function spkStep(){if(scene!=="world")return;for(const p of SPK){if(!spkValid(p)||Math.abs(F.x-p.x)>40||Math.abs(F.y-p.y)>40||spkGot(p.i))continue;if(Math.hypot(F.x-p.x,F.y-p.y)>34||F.z>20)continue;
  S.spk.g.push(p.i);const big=Math.random()<.12,v=big?40:6+Math.floor(Math.random()*10);S.coins+=v;pop(p.x,p.y-10,big?"#ff86d8":"#ffd75a",big?34:18);floatTxt(p.x,p.y-60,(big?"Schatz! +":"+")+v,big?"#ff86d8":"#ffd75a");sfx(big?"treasure":"coin");
  if(big)try{fxCatch({x:p.x,y:p.y,t:"regenbogen"},1)}catch(e){}
  const left=SPK.filter(q=>spkValid(q)&&!spkGot(q.i)).length;if(!left){S.coins+=50;banner("Alle Funkelstellen gefunden!","+50 Münzen · morgen gibt es neue","star");sfx("level")}
  try{coinDraw()}catch(e){}save()}}
function earlyDraw(){if(scene!=="world")return;
 for(const p of SPK){if(!inView(p.x,p.y,40)||!spkValid(p)||spkGot(p.i))continue;const k=.5+.5*Math.sin(T*3+p.i*1.7);X.save();X.globalCompositeOperation="lighter";X.globalAlpha=.35+.35*k;X.drawImage(glowSpr("#ffd75a"),p.x-26,p.y-36,52,52);X.globalAlpha=1;X.globalCompositeOperation="source-over";
  X.fillStyle="#fff6c8";const r=5+4*k,y=p.y-10-2*k;X.beginPath();for(let j=0;j<8;j++){const rr=j%2?r*.35:r,a=j*Math.PI/4+T*.8;X.lineTo(p.x+Math.cos(a)*rr,y+Math.sin(a)*rr)}X.closePath();X.fill();
  for(let j=0;j<3;j++){const ph=(T*.7+j/3+p.i*.13)%1;X.globalAlpha=1-ph;X.fillStyle="#ffe58a";X.beginPath();X.arc(p.x+Math.sin(j*2.1+p.i)*12,p.y-8-ph*30,2,0,TAU);X.fill()}X.restore()}
 if(luckF&&!luckF.gone){const x=luckF.x,y=luckF.y,p=(T*1.4)%1;X.save();X.globalCompositeOperation="lighter";const g=X.createLinearGradient(0,y-260,0,y);g.addColorStop(0,"rgba(255,120,220,0)");g.addColorStop(1,"rgba(255,180,240,.35)");X.fillStyle=g;X.fillRect(x-14,y-260,28,260);X.globalCompositeOperation="source-over";
  X.strokeStyle=`hsla(${(T*200)%360},90%,70%,${1-p})`;X.lineWidth=4;X.beginPath();X.ellipse(x,y+20,20+p*50,(20+p*50)*.4,0,0,TAU);X.stroke();X.restore();
  const dx=x-F.x,dy=y-F.y,d=Math.hypot(dx,dy);if(d>110){const a=Math.atan2(dy,dx),R=70,ax=F.x+Math.cos(a)*R,ay=F.y+Math.sin(a)*R*.6;X.save();X.translate(ax,ay);X.rotate(a);X.fillStyle=`hsl(${(T*200)%360},90%,65%)`;X.strokeStyle="#2a1a0e";X.lineWidth=3;X.beginPath();X.moveTo(16,0);X.lineTo(-6,-12);X.lineTo(-2,0);X.lineTo(-6,12);X.closePath();X.fill();X.stroke();X.restore()}}}
window.QE={SPK,spkValid,get luckF(){return luckF},setT(v){luckT=v},eat:f=>eat(f)};

// ================= Münzflug: größere Belohnungen fliegen sichtbar in den Münzzähler =================
let rwLast=-1,rwSnd=0;const RWC=[];
function rwStep(){if(rwLast<0){rwLast=S.coins|0;return}const c=S.coins|0,d=c-rwLast;rwLast=c;if(d>=10&&!document.hidden)coinFly(F.x,F.y-(F.z||0)-40,d)}
function coinFly(wx,wy,amt){const tg=$("coins");if(!tg)return;const r=tg.getBoundingClientRect(),tx=r.left+22,ty=r.top+r.height/2;
 const sx=(wx-camX)*SC,sy=(wy-camY)*SC,n=Math.max(4,Math.min(16,Math.round(Math.sqrt(amt)*1.6)));
 for(let i=0;i<n;i++){const e=document.createElement("div");e.className="rwCoin";e.innerHTML=IC("coin");const a=Math.random()*TAU,sp=40+Math.random()*70,ox=Math.cos(a)*sp,oy=Math.sin(a)*sp-40,dl=i*45,du=650+Math.random()*250;
  e.style.cssText=`position:fixed;left:0;top:0;width:26px;height:26px;z-index:60;pointer-events:none;will-change:transform;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35));transform:translate(${sx-13}px,${sy-13}px) scale(.4)`;document.body.appendChild(e);
  const k=e.animate([{transform:`translate(${sx-13}px,${sy-13}px) scale(.4)`,opacity:0},{transform:`translate(${sx+ox-13}px,${sy+oy-13}px) scale(1.15)`,opacity:1,offset:.28},{transform:`translate(${(sx+ox+tx)/2-13}px,${Math.min(sy+oy,ty)-60}px) scale(1)`,opacity:1,offset:.62},{transform:`translate(${tx-13}px,${ty-13}px) scale(.55)`,opacity:.9}],{duration:du,delay:dl,easing:"cubic-bezier(.3,.1,.4,1)",fill:"forwards"});
  k.onfinish=()=>{e.remove();const now=performance.now();if(now-rwSnd>70){rwSnd=now;try{if(S.snd&&window.QXA&&QXA.ready)QXA.FX.tone(1300+Math.random()*500,.05,"triangle",.035)}catch(_){}}
   try{tg.animate([{transform:"scale(1)"},{transform:"scale(1.22)"},{transform:"scale(1)"}],{duration:180})}catch(_){}}}}
// Großer Level-up-Moment: Abzeichen mit Strahlenkranz, Zahl springt hoch, Konfetti
let lvCss=0;
function lvCard(L){if(!lvCss){lvCss=1;const st=document.createElement("style");st.textContent=`@keyframes lvIn{0%{transform:translate(-50%,-50%) scale(.2) rotate(-12deg);opacity:0}45%{transform:translate(-50%,-50%) scale(1.12) rotate(3deg);opacity:1}62%{transform:translate(-50%,-50%) scale(.96)}75%,82%{transform:translate(-50%,-50%) scale(1)}100%{transform:translate(-50%,-62%) scale(.9);opacity:0}}
@keyframes lvRay{from{transform:translate(-50%,-50%) rotate(0)}to{transform:translate(-50%,-50%) rotate(120deg)}}
@keyframes lvConf{0%{transform:translate(0,0) rotate(0);opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--r));opacity:0}}
#lvCard{position:fixed;left:50%;top:44%;z-index:70;pointer-events:none;animation:lvIn 2.3s cubic-bezier(.2,.9,.3,1) forwards;text-align:center;font-family:Fredoka,Nunito,sans-serif}
#lvCard .rays{position:absolute;left:50%;top:50%;width:340px;height:340px;border-radius:50%;background:repeating-conic-gradient(rgba(255,225,110,.55) 0 9deg,rgba(255,225,110,0) 9deg 22deg);-webkit-mask:radial-gradient(circle,#000 25%,transparent 70%);mask:radial-gradient(circle,#000 25%,transparent 70%);animation:lvRay 2.3s linear forwards}
#lvCard .bd{position:relative;width:118px;height:118px;margin:0 auto;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6c8,#ffc93c 45%,#e08a1a);border:5px solid #2a1a0e;box-shadow:0 6px 0 #2a1a0e,0 0 40px rgba(255,210,80,.8);display:grid;place-items:center;font-weight:800;font-size:56px;color:#2a1a0e}
#lvCard .bd small{position:absolute;top:12px;font-size:12px;letter-spacing:2px}
#lvCard .tx{position:relative;margin-top:10px;font-weight:800;font-size:30px;color:#fff6d8;-webkit-text-stroke:6px #2a1a0e;paint-order:stroke fill;letter-spacing:1px}
.lvCf{position:fixed;width:9px;height:14px;border-radius:2px;z-index:69;pointer-events:none;animation:lvConf 1.6s cubic-bezier(.2,.7,.4,1) forwards}`;document.head.appendChild(st)}
 const old=document.getElementById("lvCard");if(old)old.remove();const d=document.createElement("div");d.id="lvCard";d.innerHTML=`<div class="rays"></div><div class="bd"><small>STUFE</small>${L}</div><div class="tx">Level-up!</div>`;document.body.appendChild(d);setTimeout(()=>d.remove(),2400);
 const cols=["#ff6a5a","#ffc93c","#7ad64a","#3fb8e8","#c88aff","#ff86c8"],cx=innerWidth/2,cy=innerHeight*.44;
 for(let i=0;i<36;i++){const c=document.createElement("div");c.className="lvCf";const a=Math.random()*TAU,sp=140+Math.random()*220;c.style.cssText=`left:${cx}px;top:${cy}px;background:${cols[i%6]};--dx:${Math.cos(a)*sp}px;--dy:${Math.sin(a)*sp+160}px;--r:${(Math.random()-.5)*900}deg;animation-delay:${Math.random()*120}ms`;document.body.appendChild(c);setTimeout(()=>c.remove(),1900)}}
window.QRW={xp:n=>xpAdd(n),lv:L=>lvCard(L)};

// ================= Läden und Menüs =================
const hatIc=id=>({zauber:"galaxy",pilzkappe:"shroom",wikinger:"horn",kristall:"diam",heilig:"sun",sonne:"sun",feder:"wing",helm:"medal",krone:"crown",gaertner:"blossom",zylinder:"tophat",blume:"blossom",pirat:"tophat",mond:"moon",schatz:"chest"})[id]||"sun";
function openBld(id){if(id.startsWith("w_")||id==="altar"){showGuard(id);return}if(id==="brett")showMis();else if(id==="schule")showUps();else if(id==="laden")showHats();else if(id==="heim")showHeim();else if(id==="schreiner")showSchreiner();else if(id==="pilz")showPilz();else if(id==="stern")showAlbum();else if(id==="biber")showBiber();else if(id==="kontor")showShop();else if(id==="schmiede")showSchmiede();else if(id==="orakel")showOrakel();else if(id==="arena")showArena();else if(id==="runen")showRunen();else if(id==="verlies")showVerlies();
 else if(id==="kinder")openOv(`<h2>${IC("rheart")} Kinderstube</h2><div class="sub">Hier wachsen die Kaulquappen auf. Drei sind ausgebüxt – eine im Nebelsumpf, eine auf der Blumenwiese und eine am Ufer des Großen Teichs. Lauf zu ihnen, dann folgen sie dir hierher.</div><div class="card"><div class="ic">${IC("rheart")}</div><div class="b"><div class="t">Zu Hause: ${Object.keys(S.tad).length} / 3</div><div class="prog"><i style="width:${Object.keys(S.tad).length/3*100}%"></i></div></div></div>`)}
function showMis(){let h=`<h2>${IC("scroll")} Missionsbrett</h2>${storyMini()}<div class="sub">Drei Missionen sind gleichzeitig aktiv. Der gelbe Punkt auf der Minikarte zeigt dir den Weg.</div>`;const act=misActive();
 if(S.dq){h+=`<div class="sub" style="margin-top:4px"><b>${IC("glowstar")} Tagesaufgaben</b> · Serie: ${S.dqLast===today()||(S.dqs|0)&&S.dqLast===(()=>{const y=new Date(Date.now()-864e5);return y.getFullYear()+"-"+(y.getMonth()+1)+"-"+y.getDate()})()?S.dqs|0:0} ${(S.dqs|0)===1?"Tag":"Tage"} – alle drei schaffen bringt einen Bonus, nach 7 Tagen in Folge gibt es die Sonnenkrone!</div>`;
  for(const q of S.dq.l){const t=DQP.find(o=>o.k===q.k),p=dqProg(q);h+=`<div class="card ${q.done?"done":""}"><div class="ic">${q.done?IC("okbox"):IC(t.ic)}</div><div class="b"><div class="t">${t.n}</div><div class="d">${p}/${q.g}${t.u?" "+t.u:""}</div><div class="prog"><i style="width:${p/q.g*100}%"></i></div></div><div style="font-size:13px;white-space:nowrap">${q.r} ${IC("coin")}</div></div>`}
  h+=`<div class="sub" style="margin-top:8px"><b>${IC("scroll")} Missionen</b></div>`}
 for(const m of MIS){const done=S.mis[m.id],on=act.includes(m),p=Math.min(m.g,misProg(m));h+=`<div class="card ${done?"done":on?"":"lock"}"><div class="ic">${done?IC("okbox"):on?IC(m.ic):IC("lock")}</div><div class="b"><div class="t">${m.n}</div><div class="d">${on||done?m.d:"Noch gesperrt"}</div>${on?`<div class="prog"><i style="width:${p/m.g*100}%"></i></div>`:""}</div><div style="font-size:13px;white-space:nowrap">${m.r} ${IC("coin")}</div></div>`}openOv(h)}
function showUps(){let h=`<h2>${IC("leg")} Sprungschule</h2><div class="sub">Der alte Sprungmeister trainiert dich. Manche Wege öffnen sich erst mit den richtigen Fähigkeiten!</div><button class="buy" id="uTal" style="width:100%;margin:4px 0 10px">${IC("glowstar")} Talent-Pfade öffnen · Stufe ${lvlOf(S.xp|0)[0]}${talFree()?" · "+talFree()+" Punkte frei":""}</button>`;
 for(const u of UPS){const l=U(u.id),mx=l>=u.max,c=mx?0:u.c[l];h+=`<div class="card"><div class="ic">${IC(u.ic)}</div><div class="b"><div class="t">${u.n} ${u.max>1?`<span style="opacity:.7">${l}/${u.max}</span>`:""}</div><div class="d">${u.d}</div></div>${mx?IC("okbox"):`<button class="buy ${S.coins>=c?"":"dis"}" data-u="${u.id}">${c} ${IC("coin")}</button>`}</div>`}
 openOv(h);$("uTal").onclick=showTalents;$("ovB").querySelectorAll("[data-u]").forEach(b=>b.onclick=()=>{const u=UPS.find(o=>o.id===b.dataset.u),l=U(u.id),c=u.c[l];if(l>=u.max||S.coins<c)return;S.coins-=c;S.up[u.id]=l+1;if(u.id==="hp"){F.hp=maxHp();hpDraw()}sfx("level");misCheck();save();coinDraw();showUps()})}
function showHats(){let h=`<h2>${IC("tophat")} Hutmacher</h2><div class="sub">Ein Frosch mit Stil! Manche Hüte gibt es nicht zu kaufen – die verstecken sich in der Welt.</div>`;
 for(const t of HATS){const own=S.hats[t.id],on=S.hat===t.id;h+=`<div class="card"><div class="ic">${IC(hatIc(t.id))}</div><div class="b"><div class="t">${t.n}</div><div class="d">${t.only&&!own?"Versteckt: "+t.how:own?"Gehört dir":""}</div></div>${own?`<button class="buy" data-w="${t.id}">${on?"Absetzen":"Aufsetzen"}</button>`:t.only?IC("lock"):`<button class="buy ${S.coins>=t.c?"":"dis"}" data-h="${t.id}">${t.c} ${IC("coin")}</button>`}</div>`}
 openOv(h);const B=$("ovB");B.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{const t=HATS.find(o=>o.id===b.dataset.h);if(S.coins<t.c)return;S.coins-=t.c;S.hats[t.id]=1;S.hat=t.id;sfx("coin");save();coinDraw();showHats()});
 B.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{S.hat=S.hat===b.dataset.w?"":b.dataset.w;save();showHats()})}
function showHeim(){const n=decoN(),can=S.day!==today();const gift=Math.round((25+n*20)*(1+Math.min(6,S.streak)*.15));
 let h=`<h2>${IC("frog")} Quaxis Hütte</h2><div class="sub">Dein Zuhause im Seerosendorf. Jedes Deko-Stück vom Schreiner steht direkt vor der Hütte – und macht das tägliche Geschenk größer.</div>`;
 h+=`<div class="card ${can?"":"done"}"><div class="ic">${IC("gift")}</div><div class="b"><div class="t">Tägliches Geschenk</div><div class="d">${can?"Heute noch nicht abgeholt":"Komm morgen wieder!"} · Serie: ${S.streak} Tag${S.streak===1?"":"e"}</div></div>${can?`<button class="buy" id="hG">${gift} ${IC("coin")}</button>`:IC("okbox")}</div>`;
 h+=`<div class="card"><div class="ic">${IC("star")}</div><div class="b"><div class="t">Gemütlichkeit ${"★".repeat(n)}${"☆".repeat(DECO.length-n)}</div><div class="d">${n} von ${DECO.length} Deko-Stücken stehen im Dorf</div><div class="prog"><i style="width:${n/DECO.length*100}%"></i></div></div></div>`;
 h+=`<div class="card"><div class="ic">${IC("moon")}</div><div class="b"><div class="t">Ausschlafen</div><div class="d">Schlaf bis zum nächsten Morgen oder bis zur Nacht – manche Dinge passieren nur im Dunkeln.</div></div><button class="buy" id="hS">${nightK()>.5?"Bis morgens":"Bis nachts"}</button></div>`;
 openOv(h);const b=$("hG");if(b)b.onclick=()=>{const y=new Date(Date.now()-864e5),ys=y.getFullYear()+"-"+(y.getMonth()+1)+"-"+y.getDate();S.streak=S.day===ys?S.streak+1:1;S.day=today();S.coins+=gift;sfx("treasure");pop(F.x,F.y,"#ffd75a",30);floatTxt(F.x,F.y-80,"+"+gift);coinDraw();save();showHeim()};
 $("hS").onclick=()=>{S.tod=nightK()>.5?.27:.86;F.hp=maxHp();hpDraw();sfx("croak");closeOv();toast(nightK()>.5?"Gute Nacht, Quaxi … die Glühwürmchen sind wach!":"Guten Morgen! Alle Herzen sind wieder voll.");musicZone(true);save()}}
function showSchreiner(){let h=`<h2>${IC("hammer")} Schreinerei</h2><div class="sub">Meister Holzwurm baut alles für dein Zuhause. Was du kaufst, steht sofort vor Quaxis Hütte.</div>`;
 for(const d of DECO){const own=S.deco[d.id];h+=`<div class="card ${own?"done":""}"><div class="ic">${IC(d.id==="statue"?"trophy":d.id==="brunnen"?"drops":d.id==="muehle"?"wind":d.id==="pilzl"?"shroom":d.id==="beet"?"blossom":d.id==="laterne"?"candle":d.id==="matte"?"moon":"tools")}</div><div class="b"><div class="t">${d.n}</div><div class="d">${own?"Steht im Dorf":"Macht die Hütte gemütlicher"}</div></div>${own?IC("okbox"):`<button class="buy ${S.coins>=d.c?"":"dis"}" data-d="${d.id}">${d.c} ${IC("coin")}</button>`}</div>`}
 openOv(h);$("ovB").querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{const d=DECO.find(o=>o.id===b.dataset.d);if(S.coins<d.c||S.deco[d.id])return;S.coins-=d.c;S.deco[d.id]=1;sfx("level");toast(d.n+" steht jetzt vor Quaxis Hütte!");coinDraw();misCheck();save();showSchreiner()})}
function showPilz(){let h=`<h2>${IC("shroom")} Pilz-Händler</h2><div class="sub">Die alte Kröte Morchel braut Wundermittel aus Waldpilzen.</div>`;
 for(const it of SHOP2){const full=it.id==="tee"&&(S.inv.tee|0)>=3||it.id==="lamp"&&S.lamp;h+=`<div class="card ${it.id==="lamp"&&S.lamp?"done":""}"><div class="ic">${IC(it.ic)}</div><div class="b"><div class="t">${it.n}${it.id==="tee"?` <span style="opacity:.7">${S.inv.tee|0}/3</span>`:""}</div><div class="d">${it.d}</div></div>${full?IC("okbox"):`<button class="buy ${S.coins>=it.c?"":"dis"}" data-p="${it.id}">${it.c} ${IC("coin")}</button>`}</div>`}
 openOv(h);$("ovB").querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{const it=SHOP2.find(o=>o.id===b.dataset.p);if(S.coins<it.c)return;if(it.id==="lamp"){if(S.lamp)return;S.lamp=1;toast("Die Laterne leuchtet! Jetzt traut sich Quaxi in den Dunkelwald.")}else if(it.id==="tee"){if((S.inv.tee|0)>=3)return;S.inv.tee=(S.inv.tee|0)+1}else BUF[it.id]=(BUF[it.id]>0?BUF[it.id]:0)+60;S.coins-=it.c;sfx("coin");coinDraw();bufDraw();misCheck();save();showPilz()})}
function showAlbum(){const ks=Object.keys(FT).filter(k=>!FT[k].ev),got=ks.filter(k=>S.cnt[k]).length;let h=`<h2>${IC("planet")} Sternwarte · Fliegen-Album</h2><div class="sub">Professor Uhu sammelt jede Fliegenart. Seltene Arten leuchten und glitzern – halt die Augen offen! (${got}/${ks.length})</div>`;
 for(const k of ks){const f=FT[k],n=S.cnt[k]|0;const where=k==="funke"?"Glutberg im Südosten":k==="kristall"?"Kristallhöhen, selten":k==="regenbogen"?"überall, sehr selten":k==="mondmotte"?"Dunkelwald, nur nachts":k==="wolkenfalter"?"Wolkengipfel, selten":k==="libelle"?"Teich, Wiese, Klippen":k==="gluehw"?"Wald und Sumpf, nachts überall":k==="stern"?"Wolkengipfel":"überall";
  h+=`<div class="card ${n?"":"lock"}"><div class="ic"><svg viewBox="0 0 32 32" width="34" height="34"><ellipse cx="11" cy="11" rx="6" ry="3" fill="#e6f5ff" stroke="#2a1a0e" stroke-width="1.5" transform="rotate(-25 11 11)"/><ellipse cx="17" cy="17" rx="9" ry="6" fill="${n?f.c:"#555"}" stroke="#2a1a0e" stroke-width="2"/><circle cx="25" cy="16" r="3" fill="#b02a2a"/></svg></div><div class="b"><div class="t">${n||!f.rare?f.n:"???"}${f.rare?" ✨":""}</div><div class="d">${n?"Gefangen: "+n+" · Wert "+f.v:"Noch nicht gefangen"} · ${where}</div></div></div>`}
 openOv(h)}
function showBiber(){const ok=S.br.nord;openOv(`<h2>${IC("tools")} Biberbau</h2><div class="sub">Baumeister Bruno nagt den ganzen Tag. Die alte Nordbrücke über den Fluss ist kaputt – für ein paar Münzen repariert er sie.</div>
 <div class="card ${ok?"done":""}"><div class="ic">${IC("tools")}</div><div class="b"><div class="t">Nordbrücke reparieren</div><div class="d">${ok?"Die Brücke steht wieder! Der Weg zu den Klippen ist frei.":"Dahinter liegen die Wasserfall-Klippen und die Sternwarte."}</div></div>${ok?IC("okbox"):`<button class="buy ${S.coins>=120?"":"dis"}" id="bB">120 ${IC("coin")}</button>`}</div>`);
 const b=$("bB");if(b)b.onclick=()=>{if(S.coins<120)return;S.coins-=120;S.br.nord=1;sfx("thud");setTimeout(()=>sfx("thud"),200);setTimeout(()=>sfx("level"),500);banner("Brücke repariert!","Der Weg nach Norden ist frei","tools");coinDraw();misCheck();save();showBiber()}}
function showMolch(){const next=SECRETS.find(s=>!(s.k==="gold"?S.gold[s.id]:s.k==="chest"?S.chest[s.id]:S.sec[s.id])&&!S.hint[s.id]);
 let h=`<h2>${IC("eyes")} Molch Weise</h2><div class="sub">„Ich sitze hier seit hundert Jahren und weiß fast alles. Für 20 Münzen verrate ich dir ein Geheimnis.“</div>`;
 h+=next?`<div class="card"><div class="ic">${IC("key")}</div><div class="b"><div class="t">Einen Tipp kaufen</div><div class="d">Der Tipp steht danach im Menü unter „Geheimnisse“.</div></div><button class="buy ${S.coins>=20?"":"dis"}" id="mT">20 ${IC("coin")}</button></div>`:`<div class="card done"><div class="ic">${IC("okbox")}</div><div class="b"><div class="t">Mehr weiß ich nicht!</div></div></div>`;
 for(const s of SECRETS)if(S.hint[s.id])h+=`<div class="card"><div class="ic">${IC("scroll")}</div><div class="b"><div class="d">${HINTS[s.id]}</div></div></div>`;openOv(h);
 const b=$("mT");if(b)b.onclick=()=>{if(S.coins<20)return;S.coins-=20;S.hint[next.id]=1;sfx("coin");coinDraw();save();showMolch()}}
function showSecrets(){const has=s=>s.k==="gold"?S.gold[s.id]:s.k==="chest"?S.chest[s.id]:S.sec[s.id];const nm=s=>s.k==="gold"?"Goldene Fliege":s.k==="chest"?CHESTS.find(c=>c.id===s.id).n:SPEC.find(o=>o.id===s.id).n;
 let h=`<h2>${IC("key")} Geheimnisse ${secCount()}/${SECRETS.length}</h2><div class="sub">Die Welt steckt voller Verstecke. Tipps gibt es beim Molch – aber wo wohnt der eigentlich?</div>`;
 h+=`<div class="card"><div class="ic">${IC("scroll")}</div><div class="b"><div class="t">Schatzkarte ${Object.keys(S.frag).length}/4</div><div class="d">${Object.keys(S.frag).length>=4?"Vollständig! Das X ist auf der Karte eingezeichnet.":"Die Stücke liegen in verschiedenen Gebieten verstreut."}</div></div></div>`;
 const its=Object.keys(ITEMS).filter(k=>S.it[k]);if(its.length)h+=its.map(k=>`<div class="card"><div class="ic">${IC(ITEMS[k].ic)}</div><div class="b"><div class="t">${ITEMS[k].n}</div><div class="d">${ITEMS[k].d}</div></div></div>`).join("");
 for(const s of SECRETS){const ok=has(s);h+=`<div class="card ${ok?"":"lock"}"><div class="ic">${ok?IC("okbox"):IC("qmark")}</div><div class="b"><div class="t">${ok?nm(s):"???"}</div><div class="d">${ok?"Gefunden!":S.hint[s.id]?HINTS[s.id]:"Noch nicht entdeckt"}</div></div></div>`}openOv(h)}
function showMenu(){openOv(`<h2>${IC("menu")} Menü</h2><div class="sub">Fliegen: <b>${S.flies}</b> · Missionen: <b>${Object.keys(S.mis).length}/${MIS.length}</b> · Geheimnisse: <b>${secCount()}/${SECRETS.length}</b></div>
 <div class="card" style="border-color:#8cdcff"><div class="ic">${IC("save")}</div><div class="b"><div class="t">Online-Speicher</div><div class="d">${window.QSYNC&&QSYNC.code()?"An · Code: "+cloudFmt(QSYNC.code()):"Aus – einschalten, damit nichts verloren geht"}</div></div><button class="buy" id="oC">${window.QSYNC&&QSYNC.code()?"Code":"Einschalten"}</button></div>
 <div class="card"><div class="ic">${IC("key")}</div><div class="b"><div class="t">Geheimnisse & Schätze</div><div class="d">Was du schon gefunden hast</div></div><button class="buy" id="oG">Ansehen</button></div>
 <div class="card"><div class="ic">${shieldSvg}</div><div class="b"><div class="t">Ausrüstung</div><div class="d">Rüstung anlegen, Zauberbücher ansehen</div></div><button class="buy" id="oA">Öffnen</button></div>
 <div class="card"><div class="ic">${IC("news")}</div><div class="b"><div class="t">Neuigkeiten</div><div class="d">Was ist neu im Spiel?</div></div><button class="buy" id="oN">Ansehen${window.QXNEWS&&QXNEWS.unseen()?" ("+QXNEWS.unseen()+")":""}</button></div>
 <div class="card"><div class="ic">${IC("sound")}</div><div class="b"><div class="t">Töne</div></div><button class="buy" id="oS">${S.snd?"An":"Aus"}</button></div>
 <div class="card"><div class="ic">${IC("bell")}</div><div class="b"><div class="t">Musik</div></div><button class="buy" id="oM">${S.mus?"An":"Aus"}</button></div>
 <div class="card"><div class="ic">${IC("fly")}</div><div class="b"><div class="t">Zur Fliegenjagd</div><div class="d">Das große Berg-Spiel</div></div><button class="buy" id="oJ">Los</button></div>
 <div class="card"><div class="ic">${IC("save")}</div><div class="b"><div class="t">Spielstand-Link</div><div class="d">Kopieren und gut aufheben (z. B. als Notiz). Damit holst du deinen Fortschritt auf jedem Gerät zurück.</div></div><button class="buy" id="oL">Kopieren</button></div>
 <div class="card"><div class="ic">${IC("key")}</div><div class="b"><div class="t">Link einfügen</div><div class="d">Einen gesicherten Spielstand wiederherstellen</div></div><button class="buy" id="oI">Einfügen</button></div>
 <div class="card"><div class="ic">${IC("pin")}</div><div class="b"><div class="t">Zum letzten Portal</div><div class="d">Falls du feststeckst</div></div><button class="buy" id="oR">Zurück</button></div>`);
 $("oG").onclick=showSecrets;$("oC").onclick=showCloud;const oA=$("oA");if(oA)oA.onclick=showArmor;$("oN").onclick=()=>{closeOv();if(window.QXNEWS){ovOpen=true;mvSet();QXNEWS.open(()=>{ovOpen=false;last=performance.now()})}};$("oS").onclick=()=>{S.snd=S.snd?0:1;ac();window.QXA&&QXA.setSfx(!!S.snd);save();showMenu()};$("oM").onclick=()=>{S.mus=S.mus?0:1;ac();if(window.QXA){QXA.setMusic(!!S.mus);if(S.mus)QXA.play()}save();showMenu()};$("oJ").onclick=()=>{fogPack();save();location.href="../jagd/"};$("oR").onclick=()=>{closeOv();respawn()};
 $("oL").onclick=async()=>{fogPack();const l=saveLink();S.lsv=Date.now();save();try{await navigator.clipboard.writeText(l);toast("Spielstand-Link kopiert – gut aufheben!")}catch(e){prompt("Diesen Link kopieren und aufheben:",l)}};
 $("oI").onclick=()=>{const t=prompt("Spielstand-Link hier einfügen:");if(!t)return;const m=/qw=([A-Za-z0-9_-]+)/.exec(t);try{const o=m&&dec(m[1]);if(!okSave(o))throw 0;if(!confirm("Spielstand mit "+o.flies+" Fliegen und "+o.coins+" Münzen übernehmen? Der jetzige wird ersetzt."))return;const j=JSON.stringify(o);localStorage.setItem(KEY,j);localStorage.setItem(KEY+"_b",j);location.reload()}catch(e){toast("Dieser Link ist leider kein gültiger Spielstand.")}}}
$("bMap").onclick=showMap;$("bShop").onclick=showShop;$("bShop").innerHTML=IC("shop");shopDot();$("bMenu").onclick=showMenu;
$("bMap").innerHTML=IC("globe");$("bMenu").innerHTML=IC("menu");$("bJ").innerHTML=IC("leg");$("bT").innerHTML=IC("tongue");
// ================= Start =================
// Automatische Bildqualität: wird das Spiel langsam, sinkt die Auflösung ein wenig
let fEma=16,qT=0,qUp=0;function autoQ(ms){if(document.hidden||!started)return;fEma+=(Math.min(ms,80)-fEma)*.05;qT+=ms/1000;if(qT<2.5)return;
 if(fEma>23&&QMAX>1){QMAX=Math.max(1,+(QMAX-.25).toFixed(2));qT=0;fEma=16;resize()}else if(fEma<13.5&&qT>8&&qUp<2&&QMAX<Math.min(2,devicePixelRatio||1)){QMAX=+(QMAX+.25).toFixed(2);qUp++;qT=0;resize()}else if(qT>8)qT=0}
function loop(now){autoQ(now-last);const dt=Math.min(.033,(now-last)/1000);last=now;if(!paused())step(dt);else T+=dt*.3;draw();miniT-=dt;if(miniT<=0&&started){miniT=.2;miniDraw();clockDraw()}requestAnimationFrame(loop)}
$("tPlay").onclick=()=>{ac();try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}$("title").style.display="none";document.body.classList.remove("intro");started=true;last=performance.now();buildMap();musicZone(true);if(window.QXA&&S.mus)QXA.play();
 if(!S.seen2){S.seen2=1;setTimeout(()=>banner("Willkommen im Seerosendorf!","Folge dem goldenen Pfeil – er zeigt dir die ersten Schritte","frog"),700);save()}else if(S.mig&&!S.migSeen){S.migSeen=1;setTimeout(()=>banner("Alles neu!","Deine Münzen, Hüte und Fähigkeiten sind noch da – die Welt ist jetzt riesig","globe"),700);save()}else if(!S.tipHold){S.tipHold=1;setTimeout(()=>banner("Neu: Dauer-Zunge","Halte den Zungen-Knopf gedrückt – Quaxi schnappt automatisch nach allem in Reichweite","tongue"),900);save()}};
$("tJagd").onclick=()=>{location.href="../jagd/"};
resize();if(S.mig||blockedSpawn(F.x,F.y)){F.x=S.cpx;F.y=S.cpy;delete S.mig}
F.hp=maxHp();camX=F.x-VW/2;camY=F.y-VH/2;coinDraw();hpDraw();trkDraw();bufDraw();if(window.QXNEWS)QXNEWS.mount($("tNews"));
addEventListener("pagehide",()=>{fogPack();save();window.QSYNC&&QSYNC.push(false,true)});document.addEventListener("visibilitychange",()=>{if(document.hidden){fogPack();save();window.QSYNC&&QSYNC.push(false,true)}});setInterval(()=>{if(started){if(fogDirty){fogDirty=0;fogPack()}save()}},10000);
if(Date.now()-(S.lsvR||0)>7*864e5&&(S.flies|0)>30){S.lsvR=Date.now();setTimeout(()=>toast("Tipp: Sichere deinen Fortschritt im Menü mit „Spielstand-Link“."),4000)}
// Boden vorab zeichnen, damit der Start flüssig ist
for(let cy=Math.floor(camY/CH)-1;cy<=Math.floor((camY+VH)/CH)+1;cy++)for(let cx=Math.floor(camX/CH)-1;cx<=Math.floor((camX+VW)/CH)+1;cx++)if(cx>=0&&cy>=0&&cx*CH<W&&cy*CH<H)chunk(cx,cy,true);
requestAnimationFrame(loop);
window.QW={wx(st){rainOn=true;rain=1;storm=st;boltT=0;rainT=999},rbow(){rainOn=false;rain=0;storm=0;rbowT=T-5},fxCatch,fxHurt,fxLevel,fxPortal,fxSplash,get combo(){return combo},set combo(v){combo=v},set comboT(v){comboT=v},showTalents,xpAdd,TL,lvlOf,TAL,talFree,crP,S,F,step,draw,showMis,dqInit,DQP,WASP,PIKE,FLY,MIS,misCheck,respawn,showMap,EV,evStart,BOSS,bossStart,RACE,RACES,raceStart,ARENA,ARENA_SPOT,IN,PORT,BLD,DIGS,CHESTS,GOLD,FRAGS,SPEC,TAD,LAKES,LILYBIG,WELL,CAVE,blocked,waterAt,biomeAt,travel,doAct,findAct,get nearB(){return nearB},get scene(){return scene},set scene(v){scene=v},enterCave,chunk,CHUNK,openChest,save,secCount,nightK,tongueAt,tongueAuto,get cam(){return[camX,camY,VW,VH,SC]},WASP,PIKE,FOG};
})();
