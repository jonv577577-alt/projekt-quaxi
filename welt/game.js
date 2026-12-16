/* Quaxis Abenteuer – eine offene 2D-Welt.
   Alles wird live gezeichnet (keine Bilder): Himmel, Hügel, Bäume, Häuser, Quaxi selbst.
   y zeigt nach unten. 1 Einheit ≈ 1 Pixel bei einer Sichthöhe von 560 Einheiten. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const cvs=$("c"),X=cvs.getContext("2d");
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,sst=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function hash(n){n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n)}
function noise1(x){const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(hash(i),hash(i+1),u)}
const IC=n=>window.QXI?QXI.ic(n):"";
const INK="#2a1a0e";
// ================= Spielstand =================
const KEY="quaxiabenteuer1";
const DEF={v:1,x:520,y:560,coins:0,flies:0,cnt:{},up:{},hats:{},hat:"",mis:{},mp:{},gold:{},tad:{},por:{dorf:1},cp:520,deco:{},day:"",streak:0,inv:{},tt:{},bw:0,bday:"",tday:"",snd:1,mus:1,t0:Date.now()};
// Speichern doppelt abgesichert: Hauptplatz + Sicherungsplatz, beim Laden wird der neuere gültige genommen.
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const dec=t=>JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g,"+").replace(/_/g,"/")))));
function okSave(o){return o&&typeof o==="object"&&typeof o.coins==="number"&&isFinite(o.coins)&&typeof o.flies==="number"}
function readKey(k){try{const o=JSON.parse(localStorage.getItem(k)||"null");return okSave(o)?o:null}catch(e){return null}}
let S;{const a=readKey(KEY),b=readKey(KEY+"_b");let best=a&&b?((b.ts||0)>(a.ts||0)?b:a):(a||b);S=Object.assign({},DEF,best||{});
 for(const k of["cnt","up","hats","mis","mp","gold","tad","por","deco","inv"])if(!S[k]||typeof S[k]!=="object")S[k]={}}
let saveT=0,bakT=0;function save(){S.ts=Date.now();try{const j=JSON.stringify(S);localStorage.setItem(KEY,j);if(Date.now()-bakT>20000){bakT=Date.now();localStorage.setItem(KEY+"_b",j)}}catch(e){}}
// Spielstand aus einem Link (#qw=...) übernehmen
(function(){const m=/[#&]qw=([A-Za-z0-9_-]+)/.exec(location.hash);if(!m)return;try{const o=dec(m[1]);if(okSave(o)){const cur=S.flies|0;if(cur<=(o.flies|0)||confirm("Dieser Spielstand-Link hat weniger Fortschritt als dein jetziger Spielstand. Trotzdem übernehmen?")){S=Object.assign({},DEF,o);save();localStorage.setItem(KEY+"_b",JSON.stringify(S))}}}catch(e){}history.replaceState(null,"",location.pathname+location.search)})();
function saveLink(){save();return location.origin+location.pathname+"#qw="+enc(S)}
// ================= Welt =================
const WL=13600,STEP=8,N=Math.ceil(WL/STEP)+2,GH=new Float32Array(N);
const ZONES=[
 {id:"dorf",n:"Seerosendorf",x0:0,x1:1700,pal:{st:"#7cc4f0",sb:"#e6f6ff",far:"#9cc6d8",mid:"#6fae6a",near:"#4f9440",grass:"#6fbf3f",dirt:"#7a5532",dirt2:"#5a3c22",fog:"rgba(230,246,255,.0)"}},
 {id:"teich",n:"Großer Teich",x0:1700,x1:3150,pal:{st:"#6cbcf0",sb:"#dff3ff",far:"#94c3d6",mid:"#66a866",near:"#4a8f3e",grass:"#6cbc3c",dirt:"#765232",dirt2:"#563a22"}},
 {id:"wiese",n:"Blumenwiese",x0:3150,x1:6200,pal:{st:"#8fd0ff",sb:"#fff3e0",far:"#b2d6c8",mid:"#88c46a",near:"#6cb048",grass:"#86cf48",dirt:"#86603a",dirt2:"#5e4226"}},
 {id:"wald",n:"Dunkelwald",x0:6200,x1:9000,pal:{st:"#1f3a5a",sb:"#4f7a7a",far:"#2a4a4a",mid:"#1f3c30",near:"#1a3326",grass:"#3f8a4a",dirt:"#4a3424",dirt2:"#2e2016"}},
 {id:"klippen",n:"Wasserfall-Klippen",x0:9000,x1:11050,pal:{st:"#5aa8e0",sb:"#d8eef0",far:"#8aaab8",mid:"#6a8a7a",near:"#5a7a5a",grass:"#62a84a",dirt:"#7a6a5a",dirt2:"#5a4a3e"}},
 {id:"gipfel",n:"Wolkengipfel",x0:11050,x1:WL,pal:{st:"#3a5ad0",sb:"#ffd8e8",far:"#b8c0e8",mid:"#9aa8d8",near:"#8a9ac8",grass:"#9ad86a",dirt:"#8a7a8a",dirt2:"#6a5a6a"}}];
const zoneAt=x=>{for(const z of ZONES)if(x<z.x1)return z;return ZONES[ZONES.length-1]};
// Boden-Profil: Stützpunkte [x,y]
const PROF=[[0,-200],[120,-200],[160,600],[1700,600],[1760,640],[1820,780],[3020,780],[3080,640],[3150,580],
 [3600,520],[4000,560],[4400,470],[4800,540],[5200,500],[5600,560],[6000,520],[6200,580],[7550,590],[7600,720],[7900,720],[7950,600],[9000,600],
 [9150,600],[9200,600]];
// Klippen: Treppenstufen nach oben
{let x=9250,y=600;const st=[[200,0],[20,-105],[180,0],[20,-110],[160,0],[20,-100],[220,0],[20,-115],[150,0],[20,-100],[200,0],[20,-110],[170,0],[20,-105],[160,0],[20,-110],[190,0],[20,-100],[200,0],[20,-90]];for(const[dx,dy]of st){x+=dx;y+=dy;PROF.push([x,y])}PROF.push([11050,y]);
 PROF.push([11400,y-20],[11800,y+10],[12200,y-30],[12600,y],[13000,y-10],[13400,y-10],[13450,y-400],[WL,y-400])}
const TOPY=PROF[PROF.length-2][1];
function buildGround(){let k=0;for(let i=0;i<N;i++){const x=i*STEP;while(k<PROF.length-2&&PROF[k+1][0]<=x)k++;const a=PROF[k],b=PROF[k+1]||a;const t=b[0]>a[0]?clamp((x-a[0])/(b[0]-a[0]),0,1):0;
 const steep=Math.abs(b[1]-a[1])/Math.max(1,b[0]-a[0])>2;let y=steep?lerp(a[1],b[1],t):lerp(a[1],b[1],t*t*(3-2*t));
 const z=zoneAt(x);if(!steep&&z.id!=="klippen"&&x>200)y+=(noise1(x*.004)-.5)*26+(noise1(x*.02)-.5)*6;GH[i]=y}}
buildGround();
const gy=x=>{const f=clamp(x,0,WL)/STEP,i=Math.floor(f),t=f-i;return lerp(GH[i],GH[Math.min(N-1,i+1)],t)};
// Wasser
const WATER=[{x0:1760,x1:3080,y:650},{x0:7560,x1:7940,y:640},{x0:9150,x1:9450,y:612}];
const waterAt=x=>{for(const w of WATER)if(x>w.x0&&x<w.x1)return w;return null};
// Plattformen (nur von oben begehbar)
const PLAT=[];const P_=(x,y,w,t,o)=>PLAT.push(Object.assign({x,y,w,t},o||{}));
for(let i=0;i<9;i++)P_(1880+i*130+((i%2)*20),650-2,70+(i%3)*12,"lily",{bob:i});
P_(2950,600,90,"log");
// Wiese: Pilze (federn), Baumstämme
for(const x of[3400,4250,5050,5800])P_(x,gy(x)-40,70,"mush",{bounce:1});
P_(3700,420,120,"log");P_(4600,380,120,"log");P_(5400,400,140,"log");
// Wald: Äste an großen Bäumen
const TREES=[6500,6900,7300,8500,8850];
TREES.forEach((x,i)=>{const b=gy(x);P_(x-110,b-170,120,"branch");P_(x+30,b-300,130,"branch");P_(x-120,b-430,120,"branch");if(i%2)P_(x+20,b-560,120,"branch")});
P_(7650,640-2,60,"lily");P_(7800,640-2,60,"lily");
// Klippen: kleine Felsvorsprünge und Brücken
for(let i=0;i<10;i++){const x=9420+i*170+(i%2)*40;P_(x,gy(x)-80-(i%3)*20,80,"ledge")}
// Gipfel: Wolken
for(let i=0;i<12;i++){const x=11250+i*170,y=TOPY-120-((i*53)%140)-(i>6?(i-6)*40:0);P_(x,y,110,"cloud",{drift:i})}
P_(12850,TOPY-330,160,"cloud",{drift:20});
// Hakenblumen zum Schwingen
const ANCH=[[2350,420],[2700,430],[4450,300],[5250,280],[6700,250],[7100,200],[7750,330],[8300,220],[8700,170],[9650,TOPY+620-400],[9980,TOPY+300],[10350,TOPY+180],[10700,TOPY+40],[11600,TOPY-260],[12100,TOPY-320],[12500,TOPY-380]].map(([x,y])=>({x,y}));
// Disteln (stechen), Wespen, Fische
const THORN=[3550,4150,4900,5650,6600,8300,11500,12350].map(x=>({x,w:46}));
const WASP=[{x0:3900,x1:4400,y:430},{x0:5100,x1:5700,y:420},{x0:11900,x1:12500,y:TOPY-140}].map(o=>Object.assign(o,{x:o.x0,d:1,ph:Math.random()*9}));
const FISH=[{x:2200,t:2},{x:2650,t:4.5},{x:7750,t:3}].map(o=>Object.assign(o,{y:0,vy:0,on:false}));
// Gebäude im Dorf und Portale
const BLD=[{id:"schule",x:380,n:"Sprungschule",ic:"leg"},{id:"heim",x:650,n:"Quaxis Hütte",ic:"frog"},{id:"brett",x:900,n:"Missionsbrett",ic:"scroll"},{id:"laden",x:1170,n:"Hutmacher",ic:"tophat"},{id:"kinder",x:1580,n:"Kinderstube",ic:"rheart"},
 {id:"schreiner",x:4700,n:"Schreinerei",ic:"hammer"},{id:"pilz",x:8100,n:"Pilz-Händler",ic:"shroom"},{id:"stern",x:12600,n:"Sternwarte",ic:"planet"}];
const bldX=id=>BLD.find(b=>b.id===id).x;
// Deko für Quaxis Zuhause – gekauft beim Schreiner, steht danach wirklich im Dorf
const DECO=[{id:"laterne",n:"Laternenpfahl",c:60,x:515},{id:"beet",n:"Blumenbeet",c:90,x:705},{id:"bank",n:"Holzbank",c:120,x:1035},{id:"pilzl",n:"Pilzlampen",c:160,x:775},{id:"matte",n:"Hängematte",c:220,x:600},{id:"brunnen",n:"Froschbrunnen",c:380,x:1428},{id:"muehle",n:"Windrad",c:600,x:1306},{id:"statue",n:"Goldene Quaxi-Statue",c:1000,x:215}];
const decoN=()=>DECO.filter(d=>S.deco[d.id]).length;
// Pilz-Händler
const SHOP2=[{id:"gold",n:"Glückspilz",d:"60 Sekunden doppelte Münzen",c:60,ic:"shroom"},{id:"feder",n:"Federpilz",d:"60 Sekunden sanft gleiten statt fallen",c:45,ic:"wing"},{id:"tee",n:"Rettungstee",d:"Rettet dich einmal, wenn alle Herzen weg sind (höchstens 3)",c:35,ic:"rheart"}];
const BUF={gold:0,feder:0};
// Ereignis: goldener Schwarm zieht vorbei
const EV={on:false,t:0,next:70,left:0,n:0};
function evStart(){EV.on=true;EV.t=28;EV.n=14;EV.left=EV.n;const dir=F.face,base=F.x+dir*380;const w=waterAt(base);for(let i=0;i<EV.n;i++){const x=clamp(base+dir*i*40+(Math.random()-.5)*60,200,WL-200),gb=Math.min(gy(x),(waterAt(x)||{y:9999}).y);const y=Math.min(gb-50,F.y-40)-Math.random()*150;FLY.push({x,y,hx:x,hy:y,t:"schwarm",t0:"schwarm",ph:Math.random()*9,dead:0,tmp:1,vx:-dir*(20+Math.random()*25)})}
 toast("✨ Ein goldener Schwarm zieht vorbei – schnapp sie dir!");sfx("treasure");if(window.QXA&&QXA.pool)QXA.pool([1]);if(window.QXA)QXA.intensity(2)}
function evEnd(){EV.on=false;EV.next=150+Math.random()*120;for(const f of FLY)if(f.tmp)f.gone=1;if(window.QXA&&QXA.pool)QXA.pool(ZMUS[zoneAt(F.x).id]);bufDraw()}
// Musik und Geräusche je Gebiet
const ZMUS={dorf:[0,2],teich:[2,0],wiese:[3,1],wald:[4],klippen:[6,1],gipfel:[5]};
const ZAMB={dorf:{pond:.2,wind:.3,night:0,birds:1,frogs:1,bees:.2,drip:0,chime:0},teich:{pond:.5,wind:.3,night:0,birds:.6,frogs:1.8,bees:0,drip:0,chime:0},wiese:{pond:0,wind:.45,night:0,birds:1.4,frogs:.3,bees:1,drip:0,chime:0},
 wald:{pond:0,wind:.15,night:.9,birds:0,frogs:.6,bees:0,drip:1,chime:0},klippen:{pond:0,wind:.9,night:0,birds:.5,frogs:0,bees:0,drip:.3,chime:0},gipfel:{pond:0,wind:1.3,night:0,birds:.15,frogs:0,bees:0,drip:0,chime:1}};let combo=0,comboT=0;

const PORT=[{id:"dorf",x:1360,n:"Seerosendorf"},{id:"wiese",x:3300,n:"Blumenwiese"},{id:"wald",x:6350,n:"Dunkelwald"},{id:"klippen",x:9180,n:"Klippen-Fuß"},{id:"gipfel",x:11150,n:"Wolkengipfel"}];
const CHECK=[520,1360,3300,4700,6350,7300,8600,9180,9900,10500,11150,12200];
// Sammelsachen
const GOLD=[[2470,330],[4620,330],[5550,250],[7200,150],[8780,140],[10200,TOPY+150],[12020,TOPY-420],[13200,TOPY-120]].map(([x,y],i)=>({id:"g"+i,x,y}));
const TAD=[[4300,0],[6950,0],[8400,0]].map(([x],i)=>({id:"t"+i,x,y:gy(x)-20,fx:x,fy:gy(x)-20,fol:false}));
const RINGS=[3350,3620,3900,4180,4470,4760,5050,5340,5640,5950].map((x,i)=>({x,y:gy(x)-140-(i%3)*50,got:false}));
const NEST={x:12920,y:TOPY-330-20};
// Fliegenarten
const FT={fliege:{n:"Fliege",c:"#2b2b2b",v:1,sp:1},libelle:{n:"Libelle",c:"#3fb8e8",v:3,sp:1.8},gluehw:{n:"Glühwürmchen",c:"#e8ff6a",v:2,sp:.9,glow:1},stern:{n:"Sternfliege",c:"#ffe14a",v:5,sp:1.3,glow:1},
 regenbogen:{n:"Regenbogenfliege",c:"#ff5ad0",v:15,sp:1.7,rare:1},mondmotte:{n:"Mondmotte",c:"#c8b8ff",v:8,sp:.8,glow:1,rare:1},wolkenfalter:{n:"Wolkenfalter",c:"#9fe8ff",v:10,sp:1.1,glow:1,rare:1},schwarm:{n:"Goldschwarm-Fliege",c:"#ffc93c",v:6,sp:2.2,glow:1,ev:1}};
function rareRoll(f){const r=Math.random(),z=zoneAt(f.hx).id;if(r<.03)return"regenbogen";if(z==="wald"&&r<.14)return"mondmotte";if(z==="gipfel"&&r<.14)return"wolkenfalter";return f.t0}
function hsl2hex(h){const sa=.9,l=.6,a=sa*Math.min(l,1-l);const f=n=>{const k=(n+h/30)%12;const c=l-a*Math.max(-1,Math.min(k-3,9-k,1));return Math.round(c*255).toString(16).padStart(2,"0")};return"#"+f(0)+f(8)+f(4)}
const FLY=[];function spawnFlies(){FLY.length=0;for(let x=300;x<WL-200;x+=95){const z=zoneAt(x).id;let t="fliege";if(z==="wiese"&&hash(x)<.45)t="libelle";if(z==="wald")t=hash(x)<.7?"gluehw":"fliege";if(z==="gipfel")t=hash(x)<.6?"stern":"fliege";if(z==="klippen"&&hash(x)<.3)t="libelle";
 const g=gy(x);const w=waterAt(x);const base=w?w.y:g;const o={x,y:base-60-hash(x*3)*160,hx:x,hy:base-60-hash(x*3)*160,t,t0:t,ph:hash(x)*9,dead:0};o.t=rareRoll(o);FLY.push(o)}}
spawnFlies();
// Missionen
const MIS=[
 {id:"m1",ic:"fly",n:"Erste Happen",d:"Fang 10 Fliegen mit der Zunge.",g:10,k:"any",r:30},
 {id:"m2",ic:"rheart",n:"Kinderstube",d:"Drei Kaulquappen haben sich verirrt. Finde sie und bring sie zur Kinderstube am Teich.",g:3,k:"tad",r:90},
 {id:"m3",ic:"mosq",n:"Libellen-Jagd",d:"Fang 8 Libellen.",g:8,k:"libelle",r:60},
 {id:"m4",ic:"swirl",n:"Ringflug",d:"Spring durch alle 10 Ringe der Blumenwiese.",g:10,k:"ring",r:110},
 {id:"m21",ic:"medal",n:"Auf die Plätze!",d:"Am Anfang der Blumenwiese steht ein roter Startbogen. Lauf ein Zeitrennen und hol eine Medaille.",g:1,k:"medal",r:80},
 {id:"m5",ic:"bulb",n:"Laternen-Licht",d:"Fang 12 Glühwürmchen im Dunkelwald.",g:12,k:"gluehw",r:100},
 {id:"m6",ic:"mount",n:"Kletterkönig",d:"Erklimm die Wasserfall-Klippen bis ganz oben.",g:1,k:"top",r:140},
 {id:"m7",ic:"glowstar",n:"Goldsucher",d:"Finde 5 versteckte goldene Fliegen.",g:5,k:"gold",r:160},
 {id:"m8",ic:"star",n:"Sternenstaub",d:"Fang 6 Sternfliegen am Wolkengipfel.",g:6,k:"stern",r:150},
 {id:"m22",ic:"fist",n:"Storchenschreck",d:"Besiege Storch Klapperschnabel am Ende der Blumenwiese. Spring ihm auf den Kopf oder triff ihn mit der Zunge, wenn sein Schnabel im Boden steckt!",g:1,k:"boss",r:250,hat:"feder"},
 {id:"m9",ic:"crown",n:"Das Sternen-Nest",d:"Erreiche das Sternen-Nest hoch über den Wolken.",g:1,k:"nest",r:300,hat:"krone"},
 {id:"m10",ic:"trophy",n:"Teichmeister",d:"Fang insgesamt 150 Fliegen.",g:150,k:"total",r:250},
 {id:"m11",ic:"frog",n:"Ein eigenes Zuhause",d:"Kauf beim Schreiner auf der Blumenwiese 2 Dinge für Quaxis Hütte.",g:2,k:"deco",r:120},
 {id:"m12",ic:"bolt",n:"Combo-Künstler",d:"Fang 15 Fliegen kurz hintereinander (Combo 15).",g:15,k:"combo",r:120},
 {id:"m24",ic:"medal",n:"Medaillensammler",d:"Sammle 6 Medaillenstufen in den Zeitrennen (Bronze zählt 1, Silber 2, Gold 3).",g:6,k:"medal",r:220},
 {id:"m13",ic:"rainbow",n:"Ein seltener Fang",d:"Fang eine schillernde Regenbogenfliege – sie taucht überall ganz selten auf.",g:1,k:"regenbogen",r:200},
 {id:"m14",ic:"shroom",n:"Pilzkunde",d:"Kauf 3 Sachen beim Pilz-Händler im Dunkelwald.",g:3,k:"pilz",r:100},
 {id:"m15",ic:"moon",n:"Nachtfalter",d:"Fang 3 Mondmotten im Dunkelwald.",g:3,k:"mondmotte",r:180},
 {id:"m16",ic:"cloud",n:"Wolkenfänger",d:"Fang 3 Wolkenfalter am Wolkengipfel.",g:3,k:"wolkenfalter",r:220},
 {id:"m17",ic:"bolt",n:"Combo-Meister",d:"Schaff eine Combo von 40.",g:40,k:"combo",r:300},
 {id:"m18",ic:"planet",n:"Fliegen-Forscher",d:"Fang jede der 7 Fliegenarten mindestens einmal. Das Album liegt in der Sternwarte.",g:7,k:"album",r:400},
 {id:"m23",ic:"trophy",n:"Goldläufer",d:"Hol Gold in allen drei Zeitrennen: Wiesen-Sprint, Klippen-Rennen und Wolken-Hüpfer.",g:3,k:"gold3",r:500,hat:"helm"},
 {id:"m19",ic:"trophy",n:"Fliegen-Legende",d:"Fang insgesamt 600 Fliegen.",g:600,k:"total",r:600},
 {id:"m20",ic:"crown",n:"Prachtvolles Heim",d:"Stell alle 8 Deko-Stücke ins Dorf.",g:8,k:"deco",r:800,hat:"gaertner"}];
const misActive=()=>{const out=[];for(const m of MIS){if(S.mis[m.id])continue;out.push(m);if(out.length>=3)break}return out};
function misProg(m){if(m.k==="total")return S.flies;if(m.k==="gold")return Object.keys(S.gold).length;if(m.k==="tad")return Object.keys(S.tad).length;if(m.k==="deco")return decoN();if(m.k==="medal")return Object.values(S.tt).reduce((a,o)=>a+(o.m|0),0);if(m.k==="gold3")return Object.values(S.tt).filter(o=>o.m>=3).length;if(m.k==="boss")return S.bw|0;if(m.k==="album")return Object.keys(FT).filter(k=>!FT[k].ev&&S.cnt[k]).length;return S.mp[m.id]|0}
function misAdd(k,n){let ch=0;for(const m of misActive()){if(m.k===k||(m.k==="any"&&k!=="ring"&&k!=="top"&&k!=="nest"&&FT[k])){S.mp[m.id]=(S.mp[m.id]|0)+(n||1);ch=1}}if(ch)misCheck()}
function misCheck(){for(const m of misActive()){if(misProg(m)>=m.g&&!S.mis[m.id]){S.mis[m.id]=1;S.coins+=m.r;if(m.hat)S.hats[m.hat]=1;toast("✅ Mission geschafft: "+m.n+" · +"+m.r+" 🪙"+(m.hat?" · neuer Hut!":""));sfx("level");pop(F.x,F.y-60,"#ffd75a",30);save()}}trkDraw()}
// Verbesserungen und Hüte
const UPS=[{id:"jump",ic:"leg",n:"Sprungkraft",d:"Höher springen",max:3,c:[40,120,300]},{id:"dbl",ic:"wing",n:"Doppelsprung",d:"Ein zweiter Sprung in der Luft",max:1,c:[220]},{id:"tng",ic:"tongue",n:"Lange Zunge",d:"Zunge reicht weiter",max:3,c:[50,150,320]},{id:"swim",ic:"wave",n:"Schwimmflossen",d:"Schneller schwimmen",max:1,c:[80]},{id:"hp",ic:"rheart",n:"Extra-Herz",d:"Ein Herz mehr",max:2,c:[100,260]}];
const HATS=[{id:"stroh",n:"Strohhut",c:60},{id:"blume",n:"Blütenkranz",c:90},{id:"pirat",n:"Piratenhut",c:180},{id:"zylinder",n:"Zylinder",c:260},{id:"krone",n:"Sternen-Krone",c:0,only:1,how:"Mission „Das Sternen-Nest“"},{id:"gaertner",n:"Gärtnerhut",c:0,only:1,how:"Mission „Prachtvolles Heim“"},{id:"feder",n:"Storchenfeder",c:0,only:1,how:"Mission „Storchenschreck“"},{id:"helm",n:"Rennhelm",c:0,only:1,how:"Mission „Goldläufer“"}];
const U=k=>S.up[k]|0;
const maxHp=()=>3+U("hp");
// ================= Ton =================
let AC=null;function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();if(window.QXA){QXA.init(AC);QXA.setSfx(!!S.snd);QXA.setMusic(!!S.mus)}}catch(e){}}if(AC&&AC.state==="suspended")AC.resume();return AC}
function sfx(k,a){if(!S.snd||!window.QXA||!QXA.ready)return;const f=QXA.FX;try{switch(k){case"jump":f.tone(340+Math.random()*30,.09,"sine",.07);break;case"dbl":f.dbl?f.dbl():f.tone(520,.1,"triangle",.08);break;case"tongue":f.slurp();break;case"eat":f.chomp();f.gulp(a||0);break;case"coin":f.coins(3);break;case"level":f.level();break;case"treasure":f.treasure();break;
 case"hurt":f.hurt?f.hurt():f.tone(160,.2,"sawtooth",.1);break;case"splash":f.splash?f.splash():f.whoosh();break;case"boing":f.tone(260,.18,"triangle",.1);break;case"croak":f.croak();break;case"land":f.land&&f.land(a||1);break;case"step":f.step&&f.step(a);break;case"swing":f.swing&&f.swing();break;case"combo":f.combo&&f.combo(a);break;case"clack":f.clack&&f.clack();break;case"bossHit":f.bossHit?f.bossHit():f.thud();break;case"fanfare":f.fanfare?f.fanfare():f.level();break;case"beep":f.beep?f.beep(a):f.tone(a?990:660,.15,"triangle",.08);break}}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(AC){if(document.hidden)AC.suspend();else AC.resume()}});
// ================= Quaxi =================
const F={x:S.x,y:S.y,vx:0,vy:0,on:false,face:1,hp:3,inv:0,crouch:0,air:0,jumps:0,swim:false,tng:null,swing:null,blink:2,land:0,stepT:0,hold:0,coyote:0};
F.hp=maxHp();
const IN={l:0,r:0,j:0,jp:0,t:0,ax:0};
const GRAV=2300,RUN=270,JV=()=>-(720+U("jump")*55),TR=()=>190+U("tng")*45;
function hurt(dx){if(F.inv>0)return;F.hp--;F.inv=1.4;F.vx=dx*320;F.vy=-480;F.swing=null;F.tng=null;sfx("hurt");shake=8;hpDraw();if(F.hp<=0){if((S.inv.tee|0)>0){S.inv.tee--;F.hp=maxHp();F.inv=2;hpDraw();toast("Der Rettungstee wirkt – alle Herzen zurück!");pop(F.x,F.y-30,"#8be06a",24);sfx("level");save();return}toast("Uff! Zurück zum letzten Kontrollpunkt.");setTimeout(respawn,700)}}
function respawn(){if(BOSS.on)bossEnd(false);if(RACE.on)raceStop("Rennen vorbei – versuch's nochmal!");F.x=S.cp;F.y=gy(S.cp)-2;const w=waterAt(F.x);if(w)F.y=w.y-40;F.vx=F.vy=0;F.hp=maxHp();F.inv=1.5;hpDraw()}
function feetSolid(x,y,prevY){// höchste Fläche unter den Füßen
 let best=gy(x),plat=null;for(const p of PLAT){const py=platY(p);if(x>p.x-p.w/2&&x<p.x+p.w/2&&prevY<=py+2&&y>=py-1&&py<best){best=py;plat=p}}return{y:best,p:plat}}
function platY(p){let y=p.y;if(p.t==="lily")y+=Math.sin(T*2+p.bob)*2+(p.sink||0);if(p.t==="cloud")y+=Math.sin(T*.8+p.drift)*6;return y}
function platX(p){return p.t==="cloud"?p.x+Math.sin(T*.5+p.drift)*30:p.x}
// ================= Zeichen-Hilfen =================
let VW=800,VH=560,SC=1,DPR=1,camX=0,camY=0,shake=0,T=0;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);cvs.width=Math.round(innerWidth*DPR);cvs.height=Math.round(innerHeight*DPR);const land=innerWidth>innerHeight;VH=land?520:640;SC=innerHeight/VH;VW=innerWidth/SC}
addEventListener("resize",resize);resize();
function ink(lw){X.lineWidth=lw||3;X.strokeStyle=INK;X.lineJoin="round";X.lineCap="round"}
function hexA(h,a){const n=parseInt(h.slice(1),16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function mixHex(a,b,k){const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);const r=Math.round(lerp(A>>16&255,B>>16&255,k)),g=Math.round(lerp(A>>8&255,B>>8&255,k)),bl=Math.round(lerp(A&255,B&255,k));return"#"+((1<<24)|(r<<16)|(g<<8)|bl).toString(16).slice(1)}
function palAt(x){const z=zoneAt(x),i=ZONES.indexOf(z);const out={};const nx=ZONES[i+1],pv=ZONES[i-1];let other=null,k=0;if(nx&&x>z.x1-350){other=nx;k=sst(z.x1-350,z.x1+350,x)*.5}else if(pv&&x<z.x0+350){other=pv;k=(1-sst(z.x0-350,z.x0+350,x))*.5}
 for(const key in z.pal){out[key]=other&&other.pal[key]&&z.pal[key][0]==="#"?mixHex(z.pal[key],other.pal[key],k):z.pal[key]}return out}
// Zwischenspeicher für aufwendige Zeichnungen
const SPR={};function spr(key,w,h,draw){if(SPR[key])return SPR[key];const c=document.createElement("canvas"),s=2;c.width=w*s;c.height=h*s;const x=c.getContext("2d");x.scale(s,s);draw(x,w,h);SPR[key]={c,w,h};return SPR[key]}
function blit(s,x,y,ax,ay,sc){X.drawImage(s.c,x-s.w*(ax==null?.5:ax)*(sc||1),y-s.h*(ay==null?1:ay)*(sc||1),s.w*(sc||1),s.h*(sc||1))}
// Bäume, Büsche, Blumen, Häuser
function treeSpr(kind,seed){return spr("tree"+kind+seed,180,260,(x,w,h)=>{const r=n=>hash(seed*13+n);x.lineJoin="round";
 if(kind==="pine"){x.fillStyle="#5a3a22";x.fillRect(w/2-8,h-60,16,60);x.strokeStyle=INK;x.lineWidth=3;x.strokeRect(w/2-8,h-60,16,60);for(let k=0;k<4;k++){const y=h-50-k*48,ww=78-k*14;x.fillStyle=k%2?"#2f7a4a":"#3a8a52";x.beginPath();x.moveTo(w/2-ww,y);x.quadraticCurveTo(w/2,y-20,w/2+ww,y);x.lineTo(w/2,y-80);x.closePath();x.fill();x.stroke();x.fillStyle="rgba(255,255,255,.12)";x.beginPath();x.moveTo(w/2-6,y-70);x.lineTo(w/2-ww*.5,y-8);x.lineTo(w/2-ww*.3,y-6);x.closePath();x.fill()}return}
 x.fillStyle="#6b4a2e";x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.moveTo(w/2-12,h);x.quadraticCurveTo(w/2-6,h-60,w/2-10,h-110);x.lineTo(w/2+10,h-110);x.quadraticCurveTo(w/2+6,h-60,w/2+14,h);x.closePath();x.fill();x.stroke();
 const blobs=[[0,-150,62],[-40,-125,44],[42,-128,46],[-18,-185,40],[24,-180,42]];const base=kind==="dark"?["#2e5a3a","#3a6e44"]:["#4f9a3e","#64b04a"];
 for(const[dx,dy,rr]of blobs){x.fillStyle=base[0];x.beginPath();x.arc(w/2+dx,h+dy,rr*(.9+r(dx)*.2),0,TAU);x.fill();x.stroke()}
 for(const[dx,dy,rr]of blobs){x.fillStyle=base[1];x.beginPath();x.arc(w/2+dx-rr*.2,h+dy-rr*.25,rr*.62,0,TAU);x.fill()}
 x.fillStyle="rgba(255,255,255,.18)";x.beginPath();x.arc(w/2-28,h-185,14,0,TAU);x.fill();if(kind!=="dark"&&r(5)<.5){x.fillStyle="#e8463c";for(let k=0;k<4;k++){x.beginPath();x.arc(w/2-40+r(k+9)*80,h-200+r(k+3)*90,5,0,TAU);x.fill();x.lineWidth=1.5;x.stroke()}}})}
function bigTreeSpr(seed){return spr("big"+seed,320,760,(x,w,h)=>{x.lineJoin="round";const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,"#2a1c12");g.addColorStop(.5,"#4a3220");g.addColorStop(1,"#22160e");x.fillStyle=g;x.strokeStyle=INK;x.lineWidth=4;
 x.beginPath();x.moveTo(w/2-70,h);x.bezierCurveTo(w/2-40,h-200,w/2-50,h-500,w/2-36,h-760);x.lineTo(w/2+36,h-760);x.bezierCurveTo(w/2+50,h-500,w/2+40,h-200,w/2+70,h);x.closePath();x.fill();x.stroke();
 x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=3;for(let k=0;k<14;k++){const xx=w/2-30+hash(seed+k)*60;x.beginPath();x.moveTo(xx,h-hash(k+seed*3)*700);x.lineTo(xx+(hash(k)-.5)*10,h-hash(k+seed*3)*700-90);x.stroke()}
 x.fillStyle="#3a5a2a";for(let k=0;k<6;k++){x.beginPath();x.arc(w/2-30+hash(k*7+seed)*60,h-100-hash(k*3)*500,10+hash(k)*8,0,TAU);x.fill()}
 x.fillStyle="#1a120c";x.beginPath();x.ellipse(w/2,h-260,16,26,0,0,TAU);x.fill()})}
function bushSpr(seed,dark){return spr("bush"+seed+(dark?"d":""),120,70,(x,w,h)=>{x.strokeStyle=INK;x.lineWidth=3;const c=dark?["#2a5a3a","#386c46"]:["#4f9a3e","#68b84c"];for(const[dx,dy,r]of[[-30,-26,26],[0,-38,32],[32,-26,26]]){x.fillStyle=c[0];x.beginPath();x.arc(w/2+dx,h+dy,r,0,TAU);x.fill();x.stroke()}for(const[dx,dy,r]of[[-30,-30,14],[0,-44,18],[30,-30,14]]){x.fillStyle=c[1];x.beginPath();x.arc(w/2+dx-4,h+dy-4,r,0,TAU);x.fill()}x.fillStyle=c[0];x.fillRect(w/2-58,h-26,116,26)})}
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
function bSpr(id){if(id==="heim")return heimSpr();if(id==="pilz")return pilzSpr();if(id==="stern")return sternSpr();return hutSpr(id)}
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
function drawDeco(){if(camX>1800)return;for(const d of DECO){if(!S.deco[d.id]||d.x<camX-120||d.x>camX+VW+120)continue;const x=d.x,y=gy(d.x);ink(3);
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
// ---- Bewohner vor den Läden (stumm, aber lebendig) ----
const NPC=[{b:"schule",dx:92},{b:"laden",dx:-96},{b:"brett",dx:92},{b:"kinder",dx:-92},{b:"schreiner",dx:96},{b:"pilz",dx:-104},{b:"stern",dx:88}];
function eyeP(x,y,r,blink){X.fillStyle="#fff";X.beginPath();X.arc(x,y,r,0,TAU);X.fill();ink(2);X.stroke();if(blink){X.beginPath();X.moveTo(x-r*.7,y);X.lineTo(x+r*.7,y);X.stroke()}else{const lx=clamp((F.x-x)/300,-1,1)*r*.35;X.fillStyle=INK;X.beginPath();X.arc(x+lx,y,r*.45,0,TAU);X.fill()}}
function drawNPC(){for(const n of NPC){const bx=bldX(n.b),x=bx+n.dx;if(x<camX-80||x>camX+VW+80)continue;const y=gy(x),bl=((T+x*.01)%4)<.12,face=F.x<x?-1:1;X.save();X.translate(x,y);X.scale(1.3,1.3);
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
// ---- Stimmung: Teilchen je Gebiet, Rauch, Wellen, Lichtstrahlen ----
const ATM=[];for(let i=0;i<34;i++)ATM.push({x:0,y:0,vx:0,vy:0,ph:Math.random()*9,s:.6+Math.random()*.8,k:"",init:0});
const SMK=[],RIP=[];let smkT=0,ripT=0;
function atmStep(dt){const z=zoneAt(camX+VW/2).id;const kind=z==="wiese"?"petal":z==="wald"?"leaf":z==="klippen"?"mist":z==="gipfel"?"spark":z==="teich"?"pollen":"pollen";
 for(const a of ATM){if(a.k!==kind||!a.init||a.x<camX-60||a.x>camX+VW+60||a.y<camY-80||a.y>camY+VH+60){a.k=kind;a.init=1;a.x=camX+Math.random()*VW;a.y=a.init&&Math.random()<.7?camY-30-Math.random()*40:camY+Math.random()*VH;if(kind==="spark"||kind==="mist"||kind==="pollen")a.y=camY+Math.random()*VH;
  a.vx=kind==="petal"?40+Math.random()*30:kind==="leaf"?15+Math.random()*20:kind==="mist"?20:(Math.random()-.5)*16;a.vy=kind==="petal"?35+Math.random()*25:kind==="leaf"?40+Math.random()*30:kind==="spark"?-10-Math.random()*10:kind==="mist"?-6:(Math.random()-.5)*8}
  a.ph+=dt;a.x+=(a.vx+Math.sin(a.ph*1.7)*20)*dt;a.y+=a.vy*dt}
 // Schornstein
 const hx=bldX("heim");if(hx>camX-100&&hx<camX+VW+100){smkT-=dt;if(smkT<=0){smkT=.45;SMK.push({x:hx+68,y:gy(hx)+6-268,t:0})}}
 for(let i=SMK.length-1;i>=0;i--){const s=SMK[i];s.t+=dt;s.y-=26*dt;s.x+=(10+Math.sin(s.t*2)*8)*dt;if(s.t>3.2)SMK.splice(i,1)}
 // Wellenringe auf dem Wasser
 ripT-=dt;if(ripT<=0){ripT=.5+Math.random()*.8;for(const w of WATER){const a=Math.max(w.x0+20,camX),b=Math.min(w.x1-20,camX+VW);if(b>a)RIP.push({x:a+Math.random()*(b-a),y:w.y+2,t:0})}}
 for(let i=RIP.length-1;i>=0;i--){RIP[i].t+=dt;if(RIP[i].t>1.6)RIP.splice(i,1)}}
function drawAtm(){const z=zoneAt(camX+VW/2).id;
 for(const s of SMK){X.fillStyle=`rgba(235,235,240,${.5*(1-s.t/3.2)})`;X.beginPath();X.arc(s.x,s.y,6+s.t*7,0,TAU);X.fill()}
 for(const r of RIP){const k=r.t/1.6;X.strokeStyle=`rgba(255,255,255,${.55*(1-k)})`;X.lineWidth=2;X.beginPath();X.ellipse(r.x,r.y,6+k*34,2+k*6,0,0,TAU);X.stroke()}
 for(const a of ATM){const x=a.x,y=a.y;if(a.k==="petal"){X.save();X.translate(x,y);X.rotate(a.ph*2);X.fillStyle="rgba(255,150,190,.85)";X.beginPath();X.ellipse(0,0,5*a.s,3*a.s,0,0,TAU);X.fill();X.restore()}
  else if(a.k==="leaf"){X.save();X.translate(x,y);X.rotate(Math.sin(a.ph*2)*1.2);X.fillStyle=a.s>1?"rgba(190,120,50,.85)":"rgba(120,160,60,.8)";X.beginPath();X.ellipse(0,0,7*a.s,3.5*a.s,0,0,TAU);X.fill();X.restore()}
  else if(a.k==="mist"){X.fillStyle="rgba(255,255,255,.07)";X.beginPath();X.arc(x,y,40*a.s,0,TAU);X.fill()}
  else if(a.k==="spark"){const tw=.5+.5*Math.sin(a.ph*5);X.fillStyle=`rgba(255,240,180,${.3+tw*.6})`;X.beginPath();star(x,y,4*a.s*(.6+tw*.6),1.3);X.fill()}
  else{X.fillStyle="rgba(255,250,210,.6)";X.beginPath();X.arc(x,y,1.6*a.s,0,TAU);X.fill()}}
 // Lichtstrahlen im Dunkelwald
 if(z==="wald"){X.save();X.globalCompositeOperation="lighter";for(let i=0;i<4;i++){const bx=Math.floor((camX)/420)*420+i*420+120-((camX*.2)%420),sw=Math.sin(T*.3+i)*20;const g=X.createLinearGradient(0,camY,0,camY+VH);g.addColorStop(0,"rgba(180,255,220,.13)");g.addColorStop(1,"rgba(180,255,220,0)");X.fillStyle=g;X.beginPath();X.moveTo(bx+sw,camY-10);X.lineTo(bx+50+sw,camY-10);X.lineTo(bx+150,camY+VH);X.lineTo(bx+60,camY+VH);X.closePath();X.fill()}X.restore()}}
// ================= Partikel =================
const PT=[];function pop(x,y,c,n,sp){for(let i=0;i<(n||10);i++){const a=Math.random()*TAU,s=(sp||200)*(.4+Math.random()*.8);PT.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-100,t:.6+Math.random()*.5,c,r:2+Math.random()*3})}}
function splash(x,y){for(let i=0;i<14;i++){PT.push({x:x+(Math.random()-.5)*30,y,vx:(Math.random()-.5)*160,vy:-150-Math.random()*250,t:.7,c:"#cfefff",r:2+Math.random()*3})}sfx("splash")}
const FTX=[];function floatTxt(x,y,t,c){FTX.push({x,y,t,c:c||"#ffd75a",life:1.1})}
// ================= Eingabe =================
// Tasten: Zeiger wird festgehalten, damit ein leicht verrutschter Finger nicht mehr loslässt
function bindBtn(id,k){const b=$(id);let pid=null;const on=e=>{e.preventDefault();e.stopPropagation();ac();if(pid!==null)return;pid=e.pointerId;try{b.setPointerCapture(pid)}catch(_){}if(!IN[k]&&k==="j")IN.jp=1;if(k==="t")tongueAuto();IN[k]=1;b.classList.add("on");try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}};
 const off=e=>{if(e.pointerId!==pid)return;pid=null;IN[k]=0;b.classList.remove("on")};
 b.addEventListener("pointerdown",on);b.addEventListener("pointerup",off);b.addEventListener("pointercancel",off);b.addEventListener("lostpointercapture",off)}
bindBtn("bJ","j");bindBtn("bT","t");
// Laufen: schwebender Joystick links. Er erscheint dort, wo der Daumen aufsetzt, und wandert mit, wenn man weiter zieht.
let mvP=null;const touchDev=matchMedia("(pointer:coarse)").matches||("ontouchstart" in window);const JR=44;
function joyIdle(){const j=$("joy");j.classList.remove("act");j.style.left=j.style.top="";$("jk").style.transform="";j.classList.remove("l","r")}
function joyPos(){const j=$("joy");j.style.left=mvP.x0+"px";j.style.top=mvP.y0+"px"}
function mvMove(e){if(!mvP||e.pointerId!==mvP.id)return;let dx=e.clientX-mvP.x0,dy=e.clientY-mvP.y0;const L=Math.hypot(dx,dy);if(L>JR){const k=(L-JR)/L;mvP.x0+=dx*k;mvP.y0+=dy*k;dx-=dx*k;dy-=dy*k;joyPos()}
 $("jk").style.transform=`translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;let a=dx/JR;a=Math.abs(a)<.2?0:Math.sign(a)*Math.min(1,(Math.abs(a)-.2)/.5);IN.ax=a;IN.l=a<0?1:0;IN.r=a>0?1:0;const j=$("joy");j.classList.toggle("l",a<0);j.classList.toggle("r",a>0)}
function mvDown(e,el){e.preventDefault();e.stopPropagation();ac();if(mvP)return;mvP={id:e.pointerId,x0:e.clientX,y0:e.clientY};try{el.setPointerCapture(e.pointerId)}catch(_){}$("joy").classList.add("act");joyPos();mvMove(e)}
function mvUp(e){if(!mvP||e.pointerId!==mvP.id)return;mvP=null;IN.ax=0;IN.l=IN.r=0;joyIdle()}
function mvSet(){mvP=null;IN.ax=0;IN.l=IN.r=0;joyIdle()}
{const pad=document.createElement("div");pad.id="pad";pad.style.cssText="position:fixed;left:0;bottom:0;width:48vw;height:62vh;z-index:3;touch-action:none;"+(touchDev?"":"display:none");document.body.appendChild(pad);
 pad.addEventListener("pointerdown",e=>mvDown(e,pad));pad.addEventListener("pointermove",mvMove);pad.addEventListener("pointerup",mvUp);pad.addEventListener("pointercancel",mvUp);pad.addEventListener("lostpointercapture",mvUp)}
const KM={arrowleft:"l",a:"l",arrowright:"r",d:"r"," ":"j",w:"j",arrowup:"j",f:"t",e:"t"};
addEventListener("keydown",e=>{const k=KM[e.key.toLowerCase()];if(!k)return;if(!IN[k]&&k==="j")IN.jp=1;if(k==="t"&&!IN.t)tongueAuto();IN[k]=1;ac();e.preventDefault()});
addEventListener("keyup",e=>{const k=KM[e.key.toLowerCase()];if(k)IN[k]=0});
cvs.addEventListener("pointerdown",e=>{ac();if(paused())return;const wx=camX+e.clientX/SC,wy=camY+e.clientY/SC;tongueAt(wx,wy)});
// ================= Zunge =================
function mouth(){return{x:F.x+F.face*14,y:F.y-24}}
function tongueAt(tx,ty){if(F.tng)return;if(F.swing){F.swing=null;F.vy=Math.min(F.vy,-380);return}const m=mouth();let dx=tx-m.x,dy=ty-m.y;const L=Math.hypot(dx,dy)||1;
 // Ziel einrasten: Fliege oder Hakenblume nahe am Tipp
 let best=null,bd=70;for(const f of FLY){if(f.dead>0)continue;const d=Math.hypot(f.x-tx,f.y-ty);if(d<bd&&Math.hypot(f.x-m.x,f.y-m.y)<TR()+30){bd=d;best={x:f.x,y:f.y,fly:f}}}
 for(const a of ANCH){const d=Math.hypot(a.x-tx,a.y-ty);if(d<bd+20&&Math.hypot(a.x-m.x,a.y-m.y)<TR()+90){bd=d;best={x:a.x,y:a.y,anc:a}}}
 for(const t of GOLD){if(S.gold[t.id])continue;const d=Math.hypot(t.x-tx,t.y-ty);if(d<bd&&Math.hypot(t.x-m.x,t.y-m.y)<TR()+30){bd=d;best={x:t.x,y:t.y,gold:t}}}
 if(bossVuln()){const h=sHead(),d=Math.hypot(h.x-tx,h.y-ty);if(d<bd+50&&Math.hypot(h.x-m.x,h.y-m.y)<TR()+60){bd=d;best={x:h.x,y:h.y,boss:1}}}
 if(best){dx=best.x-m.x;dy=best.y-m.y}const LL=Math.hypot(dx,dy)||1;const max=best&&best.anc?TR()+90:best&&best.boss?TR()+60:TR();
 F.face=dx>=0?1:-1;F.tng={dx:dx/LL,dy:dy/LL,len:0,max:Math.min(max,best?LL:max),st:1,tgt:best,carry:null};sfx("tongue")}
function tongueAuto(){const m=mouth();if(bossVuln()){const h=sHead();if(Math.hypot(h.x-m.x,h.y-m.y)<TR()+60){tongueAt(h.x,h.y);return}}let best=null,bd=1e9;for(const f of FLY){if(f.dead>0)continue;const d=Math.hypot(f.x-m.x,f.y-m.y);if(d<TR()+20&&d<bd){bd=d;best=f}}
 const af=F.on?.8:.3;for(const a of ANCH){const d=Math.hypot(a.x-m.x,a.y-m.y);if(d<TR()+90&&d*af<bd&&a.y<F.y-40){bd=d*af;best=a}}
 if(best)tongueAt(best.x,best.y);else tongueAt(F.x+F.face*TR(),F.y-60)}
function tongueStep(dt){const t=F.tng;if(!t)return;const m=mouth();
 if(t.st===1){const tf=t.tgt&&t.tgt.fly;if(tf&&tf.dead<=0){const ddx=tf.x-m.x,ddy=tf.y-m.y,dd=Math.hypot(ddx,ddy)||1;if(dd<TR()+40){t.dx=ddx/dd;t.dy=ddy/dd;t.max=dd}}t.len=Math.min(t.len+dt*1500,t.max);const tx=m.x+t.dx*t.len,ty=m.y+t.dy*t.len;
  // treffen
  for(const f of FLY){if(f.dead>0)continue;if(Math.hypot(f.x-tx,f.y-ty)<22){t.carry=f;f.dead=12;t.st=2;break}}
  for(const g of GOLD){if(S.gold[g.id])continue;if(Math.hypot(g.x-tx,g.y-ty)<26){S.gold[g.id]=1;t.st=2;t.gold=g;S.coins+=25;floatTxt(g.x,g.y-20,"+25 Goldfliege!");sfx("treasure");pop(g.x,g.y,"#ffd75a",24);misCheck();save()}}
  if(bossVuln()){const h=sHead();if(Math.hypot(h.x-tx,h.y-ty)<36){t.st=2;bossHitIt()}}
  if(t.tgt&&t.tgt.anc&&t.len>=t.max-4){const a=t.tgt.anc;F.swing={a,L:Math.max(60,Math.hypot(F.x-a.x,F.y-14-a.y)),ang:Math.atan2(F.x-a.x,(F.y-14)-a.y),av:(F.vx*Math.cos(Math.atan2(F.x-a.x,(F.y-14)-a.y)))/Math.max(60,Math.hypot(F.x-a.x,F.y-14-a.y))};F.tng=null;sfx("boing");return}
  if(t.len>=t.max)t.st=2}
 else{t.len-=dt*1800;if(t.carry){t.carry.x=m.x+t.dx*t.len;t.carry.y=m.y+t.dy*t.len}if(t.len<=0){if(t.carry)eat(t.carry);F.tng=null}}}
function eat(f){if(f.tmp){f.gone=1;EV.left--;if(EV.on&&EV.left<=0){const bon=60+decoN()*5;S.coins+=bon;toast("Ganzer Schwarm gefangen! Bonus +"+bon+" 🪙");sfx("treasure");pop(F.x,F.y-40,"#ffd75a",40);evEnd()}}const ft=FT[f.t];combo=comboT>0?combo+1:1;comboT=2.6;const mult=(1+Math.min(4,Math.floor(combo/5))*.5)*(BUF.gold>0?2:1);const v=Math.round(ft.v*mult);S.coins+=v;S.flies++;const neu=!S.cnt[f.t];S.cnt[f.t]=(S.cnt[f.t]|0)+1;floatTxt(F.x,F.y-60,"+"+v,mult>1?"#ff9a3c":"#ffd75a");if(combo>=2)sfx("combo",Math.min(14,combo-1));if(combo>=5&&combo%5===0){floatTxt(F.x,F.y-95,"Combo "+combo+"!  ×"+(1+Math.min(4,Math.floor(combo/5))*.5).toString().replace(".",","),"#ff86a8");sfx("coin")}for(const m of misActive())if(m.k==="combo"&&combo>(S.mp[m.id]|0))S.mp[m.id]=combo;if(neu&&ft.rare){toast("Neu im Fliegen-Album: "+ft.n+"!");sfx("treasure");pop(f.x,f.y,ft.c,26)}sfx("eat",ft.v>2?2:0);misAdd(f.t,1);misCheck();coinDraw();saveT=1}
function bufDraw(){let e=$("buf");if(!e){e=document.createElement("div");e.className="pan";e.id="buf";$("hud").appendChild(e)}let h="";if(BUF.gold>0)h+=IC("shroom")+"<span>×2 "+Math.ceil(BUF.gold)+"s</span>";if(BUF.feder>0)h+=IC("wing")+"<span>"+Math.ceil(BUF.feder)+"s</span>";if((S.inv.tee|0)>0)h+=IC("rheart")+"<span>Tee "+S.inv.tee+"</span>";if(EV.on)h+=IC("glowstar")+"<span>"+EV.left+" · "+Math.ceil(EV.t)+"s</span>";e.style.display=h?"flex":"none";if(e._h!==h){e._h=h;e.innerHTML=h}}
// ================= Spiel-Schleife =================
let last=performance.now(),started=false,ovOpen=false;const paused=()=>ovOpen||!started;
let jBuf=0,jDbl=0,ringT=0,ringOn=false,zoneShown="",nearB=null;
function step(dt){T+=dt;
 // Steuerung
 const mv=IN.ax||((IN.r?1:0)-(IN.l?1:0));
 if(F.swing){const s=F.swing,g=GRAV/ s.L;s.av+=(-g*Math.sin(s.ang)+mv*2.2)*dt;s.av*=.998;s.ang+=s.av*dt;s.ang=clamp(s.ang,-1.45,1.45);
  F.x=s.a.x+Math.sin(s.ang)*s.L;F.y=s.a.y+Math.cos(s.ang)*s.L+14;F.vx=Math.cos(s.ang)*s.av*s.L;F.vy=-Math.sin(s.ang)*s.av*s.L;F.face=F.vx>=0?1:-1;
  if(IN.jp){IN.jp=0;F.swing=null;F.vy=Math.min(F.vy,0)-420;F.vx*=1.15;F.jumps=1;F.flip=.5;sfx("swing")}
  if(gy(F.x)<F.y){F.swing=null}}
 else{const mx=RUN*(F.swim?(U("swim")?1:.6):1),kk=F.on?(mv?15:22):(mv?7:2.5);F.vx+=(mv*mx-F.vx)*clamp(kk*dt,0,1);if(mv)F.face=Math.sign(mv);
  F.coyote=F.on?.1:Math.max(0,F.coyote-dt);
  if(IN.jp){IN.jp=0;jBuf=.14;jDbl=1}if(jBuf>0){jBuf-=dt;if(F.on||F.coyote>0||F.swim){jBuf=0;jDbl=0;F.vy=F.swim?-560:JV();F.on=false;F.coyote=0;F.jumps=1;F.hold=.2;F.land=-1;F.stretch=.25;sfx("jump");pop(F.x,F.y,"#d8c8a0",6,80)}else if(jDbl&&U("dbl")&&F.jumps<2){jBuf=0;jDbl=0;F.vy=JV()*.9;F.jumps=2;F.hold=.12;F.flip=.45;sfx("dbl");pop(F.x,F.y,"#ffffff",10,120)}else jDbl=0}
  if(F.hold>0){F.hold-=dt;if(IN.j)F.vy-=1500*dt;else{F.hold=0;if(F.vy<-220)F.vy*=.6}}
  const w=waterAt(F.x);const inW=w&&F.y>w.y+6;if(inW&&!F.swim){splash(F.x,w.y);F.vy*=.3}F.swim=inW;
  if(F.swim){F.vy+=(-(F.y-w.y-14)*8-F.vy*2.2)*dt;F.vy+=GRAV*.15*dt}else F.vy+=GRAV*dt;
  F.vy=Math.min(F.vy,1300);
  // waagerecht mit Wänden
  const nx=clamp(F.x+F.vx*dt,40,WL-40);const gNow=gy(F.x),gN=gy(nx);if(gN<F.y-30&&gN<gNow-8&&!F.swim){F.vx=0}else F.x=nx;
  const py=F.y;F.y+=F.vy*dt;
  const fs=feetSolid(F.x,F.y,py);if(F.y>=fs.y&&F.vy>=0){if(!F.on&&F.vy>200){if(F.vy>500){pop(F.x,fs.y,"#c8b48c",8,90);F.land=.25}else F.land=.12;sfx("land",Math.min(1.2,F.vy/900))}F.y=fs.y;
   if(fs.p&&fs.p.bounce){F.vy=JV()*1.45;F.on=false;F.jumps=1;sfx("boing");fs.p.sq=.3}else{F.vy=0;F.on=true;F.jumps=0}if(fs.p&&fs.p.t==="lily")fs.p.sink=4}else F.on=false;
  for(const p of PLAT)if(p.sink)p.sink=Math.max(0,p.sink-dt*10);
  if(F.y>gy(F.x)+2&&!F.swim){F.y=gy(F.x);F.vy=Math.min(F.vy,0);F.on=true}}
 if(F.y>1400)respawn();
 bossStep(dt);raceStep(dt);
 tongueStep(dt);
 atmStep(dt);
 if(EV.on){EV.t-=dt;if(EV.t<=0){toast("Der Schwarm ist weitergezogen.");evEnd()}}else{EV.next-=dt;if(EV.next<=0&&!F.swim)evStart()}
 if(FLY.some(f=>f.gone)){for(let i=FLY.length-1;i>=0;i--)if(FLY[i].gone){if(F.tng&&F.tng.carry===FLY[i])continue;FLY.splice(i,1)}}
 F.stretch=Math.max(0,(F.stretch||0)-dt*1.6);F.flip=Math.max(0,(F.flip||0)-dt);F.runPh=(F.runPh||0)+dt*Math.abs(F.vx)/RUN*15;F.sac=Math.max(0,(F.sac||0)-dt);
 if(F.on&&Math.abs(F.vx)<10&&!F.tng){F.idleT=(F.idleT||0)+dt;if(F.idleT>5.5){F.idleT=-Math.random()*3;F.sac=.7;if(Math.random()<.6)sfx("croak")}}else F.idleT=0;
 if(F.on&&Math.abs(F.vx)>60){F.stepT-=dt*Math.abs(F.vx)/RUN;if(F.stepT<=0){F.stepT=.24;const fs2=feetSolid(F.x,F.y,F.y-2);const z2=zoneAt(F.x).id;sfx("step",fs2.p?(fs2.p.t==="cloud"?"cloud":fs2.p.t==="ledge"?"stone":"wood"):z2==="klippen"||z2==="gipfel"?"stone":"grass");if(Math.random()<.5)PT.push({x:F.x-F.face*10,y:F.y-2,vx:-F.face*30,vy:-40,t:.35,c:"rgba(200,180,140,.8)",r:2.5})}}
 if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
 for(const k in BUF)if(BUF[k]>0){BUF[k]-=dt;if(BUF[k]<=0){BUF[k]=0;bufDraw()}}if(Math.floor(T)!==Math.floor(T-dt))bufDraw();
 if(BUF.feder>0&&!F.on&&!F.swim&&!F.swing&&F.vy>170)F.vy=170;
 F.inv=Math.max(0,F.inv-dt);F.land=Math.max(0,F.land-dt);F.blink-=dt;if(F.blink<-.12)F.blink=2+Math.random()*3;
 // Fliegen
 for(const f of FLY){if(f.dead>0){f.dead-=dt;if(f.dead<=0){f.x=f.hx;f.y=f.hy;f.t=rareRoll(f)}continue}if(f.tmp){f.hx+=f.vx*dt}if(F.tng&&F.tng.carry===f)continue;const ft=FT[f.t];f.ph+=dt*ft.sp;f.x=f.hx+Math.sin(f.ph*1.3)*40*ft.sp+Math.sin(f.ph*3.1)*8;f.y=f.hy+Math.cos(f.ph*1.7)*22+Math.sin(f.ph*4.3)*5}
 // Gefahren
 for(const th of THORN){const ty=gy(th.x);if(Math.abs(F.x-th.x)<th.w/2+8&&F.y>ty-26&&!F.swing)hurt(F.x<th.x?-1:1)}
 for(const w of WASP){w.ph+=dt;w.x+=w.d*90*dt;if(w.x>w.x1)w.d=-1;if(w.x<w.x0)w.d=1;const wy=w.y+Math.sin(w.ph*2)*30;if(Math.hypot(F.x-w.x,F.y-24-wy)<34)hurt(F.x<w.x?-1:1)}
 for(const f of FISH){const w=waterAt(f.x);if(!w)continue;if(!f.on){f.t-=dt;if(f.t<=0&&Math.abs(F.x-f.x)<500){f.on=true;f.y=w.y+10;f.vy=-820;splash(f.x,w.y)}}else{f.vy+=GRAV*.8*dt;f.y+=f.vy*dt;if(Math.hypot(F.x-f.x,F.y-24-f.y)<36)hurt(F.x<f.x?-1:1);if(f.y>w.y+20&&f.vy>0){f.on=false;f.t=3+Math.random()*3;splash(f.x,w.y)}}}
 // Kaulquappen folgen
 for(const t of TAD){if(S.tad[t.id])continue;if(!t.fol&&Math.hypot(F.x-t.x,F.y-t.y)<50){t.fol=true;toast("Eine Kaulquappe folgt dir! Bring sie zur Kinderstube am Teich.");sfx("croak")}
  if(t.fol){const k=TAD.filter(o=>o.fol&&!S.tad[o.id]).indexOf(t);const tx=F.x-F.face*(40+k*28),ty=F.y-30+Math.sin(T*5+k)*8;t.x+=(tx-t.x)*Math.min(1,dt*5);t.y+=(ty-t.y)*Math.min(1,dt*5);
   if(Math.abs(F.x-bldX("kinder"))<130){S.tad[t.id]=1;t.fol=false;toast("Kaulquappe sicher zu Hause! ("+Object.keys(S.tad).length+"/3)");sfx("treasure");pop(t.x,t.y,"#9fe0ff",16);misCheck();save()}}}
 // Ringe
 if(misActive().some(m=>m.k==="ring")){for(const r of RINGS){if(r.got)continue;if(Math.hypot(F.x-r.x,F.y-24-r.y)<42){r.got=true;if(!ringOn){ringOn=true;ringT=0}S.mp.m4=RINGS.filter(o=>o.got).length;sfx("coin");pop(r.x,r.y,"#ffd75a",12);misCheck()}}
  if(ringOn){ringT+=dt;if(ringT>75&&!S.mis.m4){ringOn=false;RINGS.forEach(o=>o.got=false);S.mp.m4=0;toast("Zu langsam – die Ringe warten wieder. Versuch's nochmal!");trkDraw()}}}
 // Kontrollpunkte, Portale, Ziele
 for(const c of CHECK)if(Math.abs(F.x-c)<40&&c>S.cp-5&&S.cp!==c&&F.on){S.cp=c;saveT=1}
 for(const p of PORT)if(Math.abs(F.x-p.x)<60&&!S.por[p.id]){S.por[p.id]=1;toast("Portal entdeckt: "+p.n+" – Schnellreise über die Karte!");sfx("treasure");save()}
 if(!S.mp.m6&&F.x>10900&&F.y<TOPY+30){S.mp.m6=1;misCheck()}
 if(Math.hypot(F.x-NEST.x,F.y-NEST.y)<70&&!S.mp.m9){S.mp.m9=1;pop(NEST.x,NEST.y,"#ffd75a",40);misCheck()}
 // Gebäude in der Nähe
 let nb=null;for(const b of BLD)if(Math.abs(F.x-b.x)<70&&Math.abs(F.y-gy(b.x))<80)nb=b;for(const p of PORT)if(!nb&&Math.abs(F.x-p.x)<50&&S.por[p.id])nb={id:"portal",n:"Portal",ic:"swirl",p};
 if(!nb&&!BOSS.on&&!RACE.on)for(const sp of SPOTS)if(Math.abs(F.x-sp.x)<60&&Math.abs(F.y-gy(sp.x))<80)nb=sp;if(BOSS.on||RACE.on&&RACE.t<0)nb=null;
 if(nb!==nearB){nearB=nb;const a=$("act");if(nb){a.innerHTML=IC(nb.ic)+"<span>"+nb.n+"</span>";a.style.display="flex"}else a.style.display="none"}
 // Gebiet anzeigen
 const z=zoneAt(F.x);if(z.id!==zoneShown){zoneShown=z.id;const e=$("zone");e.textContent=z.n;e.style.opacity=1;clearTimeout(e._t);e._t=setTimeout(()=>e.style.opacity=0,2600);if(window.QXA&&QXA.pool)QXA.pool(ZMUS[z.id])}
 // Partikel
 for(let i=PT.length-1;i>=0;i--){const p=PT[i];p.t-=dt;p.vy+=600*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.t<=0)PT.splice(i,1)}
 for(let i=FTX.length-1;i>=0;i--){const t=FTX[i];t.life-=dt;t.y-=40*dt;if(t.life<=0)FTX.splice(i,1)}
 // Kamera
 const look=F.face*VW*.12+F.vx*.15;let ctx_=F.x-VW/2+look,cty=F.y-VH*.66;if(BOSS.on){ctx_=lerp(ctx_,(ARENA.x0+ARENA.x1)/2-VW/2,.65);if(BOSS.air)cty=Math.min(cty,BOSS.y-250)}camX+=(ctx_-camX)*Math.min(1,dt*4);camY+=(cty-camY)*Math.min(1,dt*(BOSS.on?3:5));camX=clamp(camX,150,WL-VW-150);
 shake=Math.max(0,shake-dt*30);
 S.x=F.x;S.y=F.y;if(saveT>0){saveT-=dt;if(saveT<=0)save()}
 if(window.QXA&&QXA.ready){QXA.intensity(BOSS.on||RACE.on||EV.on||F.tng||F.swing||Math.abs(F.vx)>100?2:1);const w=waterAt(F.x),A=ZAMB[z.id];const fallD=Math.abs(F.x-9375);QXA.amb({heap:0,pond:(w?.9:0)+A.pond,wind:A.wind,night:A.night,birds:A.birds,frogs:A.frogs,bees:A.bees,drip:A.drip,chime:A.chime,fall:Math.max(0,1-fallD/900)})}}
// ================= Boss: Storch Klapperschnabel =================
const ARENA={x0:5745,x1:6175,nest:6115,spot:5985};
const BOSS={on:false,hp:8,max:8,x:6115,y:0,face:-1,st:"idle",t:0,bend:0,vy:0,air:false,inv:0,flyCd:5,stabs:0,tx:0,ty:0,flap:0,waves:[],wall:0,hitFl:0,clackT:0};
const bossPh=()=>BOSS.hp>5?1:BOSS.hp>2?2:3;
function sHeadL(k){if(k>=0)return[lerp(30,98,k),lerp(-160,-46,k)];return[30+k*40,-160+k*14]}
function sHead(){const b=BOSS,[lx,ly]=sHeadL(b.st==="hover"||b.st==="swoop"||b.st==="rise"?.45:b.bend);return{x:b.x+b.face*lx,y:b.y+ly}}
const bossVuln=()=>BOSS.on&&(BOSS.st==="stuck"||BOSS.st==="crash")&&BOSS.inv<=0;
function fightCls(){document.body.classList.toggle("fight",BOSS.on||RACE.on)}
function bossBar(){fightCls();let e=$("bossb");if(!e){e=document.createElement("div");e.id="bossb";e.className="pan";document.body.appendChild(e)}
 if(!BOSS.on){e.style.display="none";return}e.style.display="flex";const h=`${IC("fist")}<div><div class="bn">Storch Klapperschnabel</div><div class="bh"><i style="width:${BOSS.hp/BOSS.max*100}%"></i></div></div>`;if(e._h!==h){e._h=h;e.innerHTML=h}}
function bossStart(){if(BOSS.on||RACE.on)return;BOSS.on=true;BOSS.hp=BOSS.max;BOSS.st="intro";BOSS.t=1.4;BOSS.x=ARENA.nest;BOSS.y=gy(ARENA.nest)-108;BOSS.vy=-300;BOSS.air=true;BOSS.face=-1;BOSS.waves=[];BOSS.flyCd=5;BOSS.stabs=0;BOSS.wall=0;
 F.hp=maxHp();hpDraw();F.tng=null;F.swing=null;if(F.x>ARENA.x1-60)F.x=ARENA.x1-60;
 toast("Storch Klapperschnabel hat Hunger! Triff ihn, wenn sein Schnabel im Boden steckt.");sfx("clack");shake=6;bossBar();if(window.QXA&&QXA.pool)QXA.pool([7]);nearB=null;$("act").style.display="none"}
function bossEnd(win){if(!BOSS.on)return;BOSS.on=false;BOSS.waves=[];bossBar();if(window.QXA&&QXA.pool)QXA.pool(ZMUS[zoneAt(F.x).id]);
 if(!win){BOSS.st="idle";BOSS.x=ARENA.nest;BOSS.air=false;BOSS.bend=0;toast("Der Storch klappert schadenfroh. Versuch's gleich nochmal!");return}
 BOSS.st="flee";BOSS.t=3;BOSS.vy=-200;BOSS.air=true;const first=!(S.bw|0);S.bw=(S.bw|0)+1;let r;if(first)r=300;else if(S.bday!==today())r=100;else r=20;S.bday=today();S.coins+=r;
 sfx("fanfare");shake=10;for(let i=0;i<40;i++){const a=Math.random()*TAU;PT.push({x:BOSS.x,y:BOSS.y-100,vx:Math.cos(a)*260,vy:Math.sin(a)*260-260,t:1.2+Math.random()*.6,c:i%3?"#ffd75a":"#ffffff",r:3+Math.random()*3})}
 floatTxt(F.x,F.y-70,"+"+r+" Münzen!");toast(first?"Geschafft! Der Storch fliegt davon – +"+r+" Münzen!":"Wieder gewonnen! +"+r+" Münzen"+(r<=20?" (der große Tagespreis ist schon abgeholt)":""));misCheck();coinDraw();save()}
function bossHitIt(){const b=BOSS;b.hp--;b.inv=.9;b.hitFl=.5;sfx("bossHit");shake=9;const h=sHead();for(let i=0;i<16;i++){const a=Math.random()*TAU;PT.push({x:h.x,y:h.y-20,vx:Math.cos(a)*220,vy:Math.sin(a)*220-150,t:.9,c:i%4?"#ffffff":"#2a2a2a",r:3+Math.random()*3})}
 floatTxt(h.x,h.y-40,b.hp>0?"Treffer!":"K.O.!","#ff86a8");bossBar();if(b.hp<=0){bossEnd(true);return}
 if(b.hp===5||b.hp===2){toast(b.hp===5?"Der Storch wird wütend – jetzt fliegt er auch!":"Letzte Runde! Spring über die Stoßwellen!");sfx("clack")}
 b.st="hop";b.t=.7;b.air=true;b.vy=-560;b.face=F.x<b.x?-1:1;b.hopV=-b.face*260;b.bend=0}
function bossStep(dt){const b=BOSS;b.flap+=dt*(b.air?14:3);b.inv=Math.max(0,b.inv-dt);b.hitFl=Math.max(0,b.hitFl-dt);b.wall=b.on?Math.min(1,b.wall+dt*2):Math.max(0,b.wall-dt*2);
 if(!b.on){if(b.st==="flee"){b.t-=dt;b.x+=180*dt;b.vy-=60*dt;b.y+=b.vy*dt;if(b.t<=0){b.st="away";b.t=8}}else if(b.st==="away"){b.t-=dt;if(b.t<=0&&Math.abs(F.x-ARENA.nest)>VW*.7){b.st="idle";b.x=ARENA.nest;b.air=false}}
  else{b.x=ARENA.nest;b.y=gy(ARENA.nest)-108;b.face=F.x<b.x?-1:1;b.bend=Math.max(0,Math.sin(T*.7))*.18}return}
 // Arena-Grenzen
 if(F.x<ARENA.x0+18){F.x=ARENA.x0+18;F.vx=Math.max(0,F.vx)}if(F.x>ARENA.x1-18){F.x=ARENA.x1-18;F.vx=Math.min(0,F.vx)}
 const ph=bossPh(),g=gy(b.x),dx=F.x-b.x;b.t-=dt;
 const turn=()=>{b.face=dx<0?-1:1};
 switch(b.st){
  case"intro":b.vy+=GRAV*.6*dt;b.y+=b.vy*dt;b.x+=(ARENA.x0+ (ARENA.x1-ARENA.x0)*.62-b.x)*dt*1.6;if(b.y>=g&&b.vy>0){b.y=g;b.air=false;shake=8;sfx("land",1.2);pop(b.x,g,"#c8b48c",14,160);b.st="walk";b.t=.6}break;
  case"walk":{b.y=g;turn();const sp=[0,85,110,140][ph];if(Math.abs(dx)>60)b.x+=b.face*sp*dt;b.bend+=(0-b.bend)*dt*6;b.flyCd-=dt;
   if(ph>=2&&b.flyCd<=0){b.st="rise";b.t=.8;b.air=true;b.vy=-430;sfx("swing");break}
   if(Math.abs(dx)<150&&b.t<=0&&F.y>b.y-170){b.st="wind";b.t=[0,.75,.6,.48][ph];sfx("clack")}break}
  case"wind":b.y=g;b.bend+=(-.4-b.bend)*dt*8;if(b.t<=0){b.st="stab";b.t=.16;b.lunge=b.face*45}break;
  case"stab":b.y=g;b.bend=Math.min(1,b.bend+dt*9);b.x+=b.lunge*dt/.16;if(b.bend>.55){const h=sHead();if(Math.hypot(F.x-h.x,F.y-20-h.y)<34||Math.abs(F.x-(b.x+b.face*60))<26&&F.y>g-40)hurt(b.face)}
   if(b.t<=0){b.bend=1;b.st="stuck";b.t=[0,1.8,1.45,1.2][ph];shake=5;sfx("land",1);const h=sHead();pop(h.x,h.y+10,"#a07850",12,140);b.stabs++}break;
  case"stuck":b.y=g;b.bend=1;if(b.t<=0){b.st="pull";b.t=.35}break;
  case"pull":b.y=g;b.bend=Math.max(0,b.bend-dt*3);if(b.t<=0){b.st="walk";b.t=.5;b.bend=0}break;
  case"rise":{b.vy+=(-40-b.vy)*dt*3.6;b.y+=b.vy*dt;const tx=F.x<(ARENA.x0+ARENA.x1)/2?ARENA.x1-70:ARENA.x0+70;b.x+=(tx-b.x)*dt*2.2;b.face=dx<0?-1:1;if(b.t<=0){b.st="hover";b.t=[0,0,.75,.55][ph];sfx("clack")}break}
  case"hover":b.y+=Math.sin(T*8)*20*dt;turn();b.tx=F.x;b.ty=gy(F.x);if(b.t<=0){b.st="swoop";const L=Math.hypot(b.tx-b.x,b.ty-b.y)||1;b.svx=(b.tx-b.x)/L*700;b.svy=(b.ty-b.y)/L*700;sfx("swing")}break;
  case"swoop":b.x+=b.svx*dt;b.y+=b.svy*dt;b.x=clamp(b.x,ARENA.x0+30,ARENA.x1-30);{const h=sHead();if(Math.hypot(F.x-h.x,F.y-24-h.y)<40||Math.hypot(F.x-b.x,F.y-24-(b.y-90))<44)hurt(b.face)}
   if(b.y>=gy(b.x)){b.y=gy(b.x);b.air=false;b.st="crash";b.t=[0,0,1.6,1.35][ph];b.bend=1;b.flyCd=[0,0,7,5.5][ph];shake=12;sfx("bossHit");pop(b.x,b.y,"#c8b48c",18,200);
    if(ph>=3){b.waves.push({x:b.x,d:-1},{x:b.x,d:1})}}break;
  case"crash":b.y=g;b.bend=1;if(b.t<=0){b.st="pull";b.t=.35}break;
  case"hop":b.vy+=GRAV*.8*dt;b.y+=b.vy*dt;b.x=clamp(b.x+b.hopV*dt,ARENA.x0+40,ARENA.x1-40);b.bend=Math.max(0,b.bend-dt*4);if(b.y>=gy(b.x)&&b.vy>0){b.y=gy(b.x);b.air=false;b.st="walk";b.t=.9;sfx("land",1)}break}
 // Treffer: draufspringen, solange der Schnabel feststeckt
 if(bossVuln()){const h=sHead();if(F.vy>0&&!F.on&&Math.hypot(F.x-h.x,F.y-h.y+4)<40){F.vy=-640;F.jumps=1;bossHitIt();return}
  if(F.vy>0&&!F.on&&Math.abs(F.x-b.x)<38&&Math.abs(F.y-(b.y-112))<26){F.vy=-640;F.jumps=1;bossHitIt();return}}
 else if(b.st!=="hop"&&b.inv<=0){// Berührung tut weh (Beine/Körper)
  if(Math.abs(F.x-b.x)<26&&F.y>b.y-80&&F.y<b.y+4&&b.st!=="stuck"&&b.st!=="crash")hurt(F.x<b.x?-1:1);
  if(F.vy>0&&Math.abs(F.x-b.x)<40&&Math.abs(F.y-(b.y-112))<22&&!b.air){F.vy=-520;sfx("boing")}}
 // Stoßwellen
 for(let i=b.waves.length-1;i>=0;i--){const w=b.waves[i];w.x+=w.d*330*dt;if(w.x<ARENA.x0||w.x>ARENA.x1){b.waves.splice(i,1);continue}if(Math.abs(F.x-w.x)<20&&F.y>gy(F.x)-22)hurt(w.d)}
 if(Math.floor(T*3)!==Math.floor((T-dt)*3))bossBar()}

// ================= Zeitrennen =================
const RACES=[{id:"wiese",n:"Wiesen-Sprint",x0:3195,x1:5600,med:[24,15,11],rw:1},{id:"klippen",n:"Klippen-Rennen",x0:9095,x1:11080,med:[45,29,21],rw:1.5},{id:"wolken",n:"Wolken-Hüpfer",x0:11430,x1:NEST.x,nest:1,med:[60,38,26],rw:2}];
const MEDC=["#888","#cd7f32","#c6ced8","#ffc93c"],MEDN=["–","Bronze","Silber","Gold"];
const RACE={on:false,r:null,t:0,rec:[],recT:0,gh:null,beep:0};
const fmtT=t=>{t=Math.max(0,t);const m=Math.floor(t/60),s=t-m*60;return(m?m+":"+(s<10?"0":""):"")+s.toFixed(1).replace(".",",")};
function ghostLoad(id){try{const a=JSON.parse(localStorage.getItem(KEY+"_g_"+id)||"null");return Array.isArray(a)?a:null}catch(e){return null}}
function medSvg(m,sz){return`<svg viewBox="0 0 40 48" width="${sz||34}" height="${(sz||34)*1.2}"><path d="M12 2h7l4 14h-7zM28 2h-7l-4 14h7z" fill="${m?"#d84a4a":"#666"}" stroke="#2a1a0e" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="30" r="14" fill="${MEDC[m]}" stroke="#2a1a0e" stroke-width="2.5"/><circle cx="20" cy="30" r="9" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/><path d="M20 23l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" fill="${m?"rgba(255,255,255,.75)":"#999"}"/></svg>`}
function raceBar(){fightCls();let e=$("raceb");if(!e){e=document.createElement("div");e.id="raceb";e.className="pan";document.body.appendChild(e)}
 if(!RACE.on){e.style.display="none";return}e.style.display="flex";const r=RACE.r,t=RACE.t,b=(S.tt[r.id]||{}).b;let nxt=3;while(nxt>1&&t>r.med[nxt-1])nxt--;
 const tgt=t<=r.med[0]?`<span class="rm" style="color:${MEDC[nxt]}">${MEDN[nxt]} ${fmtT(r.med[nxt-1])}</span>`:`<span class="rm" style="opacity:.6">keine Medaille mehr</span>`;
 const h=t<0?`<b class="rc">${Math.ceil(-t)}</b>`:`${IC("clock")}<b class="rt">${fmtT(t)}</b>${tgt}${b?`<span class="rb">Bestzeit ${fmtT(b)}</span>`:""}`;if(e._h!==h){e._h=h;e.innerHTML=h}}
function raceStart(r){if(RACE.on||BOSS.on)return;RACE.on=true;RACE.r=r;RACE.t=-3;RACE.rec=[];RACE.recT=0;RACE.gh=ghostLoad(r.id);RACE.beep=4;
 F.x=r.x0+30;F.y=gy(F.x);F.vx=F.vy=0;F.swing=null;F.tng=null;F.face=1;F.hp=maxHp();hpDraw();if(window.QXA&&QXA.pool)QXA.pool([1]);nearB=null;$("act").style.display="none";raceBar()}
function raceStop(msg){if(!RACE.on)return;RACE.on=false;raceBar();if(window.QXA&&QXA.pool)QXA.pool(ZMUS[zoneAt(F.x).id]);if(msg)toast(msg)}
function raceFinish(){const r=RACE.r,t=RACE.t,rec=RACE.rec;raceStop();const m=t<=r.med[2]?3:t<=r.med[1]?2:t<=r.med[0]?1:0;const pr=S.tt[r.id]||{b:0,m:0};const best=!pr.b||t<pr.b;
 let rw=0;for(let k=pr.m+1;k<=m;k++)rw+=Math.round([0,40,80,150][k]*r.rw);if(!rw&&m&&S.tday!==today()){rw=Math.round(15*r.rw);S.tday=today()}
 S.tt[r.id]={b:best?Math.round(t*10)/10:pr.b,m:Math.max(pr.m,m)};S.coins+=rw;if(best){try{localStorage.setItem(KEY+"_g_"+r.id,JSON.stringify(rec))}catch(e){}}
 sfx(m?"fanfare":"level");pop(F.x,F.y-40,MEDC[Math.max(1,m)],36);misCheck();coinDraw();save();
 openOv(`<h2>${IC("flag")} ${r.n}</h2><div class="res">${medSvg(m,64)}<div><div class="rtime">${fmtT(t)}</div><div class="sub" style="margin:0">${m?MEDN[m]+"-Medaille!":"Keine Medaille – knapp daneben!"}${best?" · Neue Bestzeit!":" · Bestzeit "+fmtT(pr.b)}</div></div></div>
 <div class="card"><div class="ic">${IC("medal")}</div><div class="b"><div class="t">Zeiten für Medaillen</div><div class="d">${[1,2,3].map(k=>`<span style="color:${MEDC[k]}">${MEDN[k]} ≤ ${fmtT(r.med[k-1])}</span>`).join(" · ")}</div></div></div>
 ${rw?`<div class="card"><div class="ic">${IC("coin")}</div><div class="b"><div class="t">Belohnung: +${rw} Münzen</div><div class="d">Für jede neue Medaille gibt es einen Preis, danach einmal am Tag einen kleinen.</div></div></div>`:""}
 <div class="card"><div class="ic">${IC("eyes")}</div><div class="b"><div class="t">Geister-Quaxi</div><div class="d">Beim nächsten Rennen läuft deine Bestzeit als durchsichtiger Frosch mit.</div></div></div>
 <div style="display:flex;gap:8px;justify-content:center;margin-top:6px"><button class="buy" id="rAg">${IC("swirl")} Nochmal</button></div>`);
 $("rAg").onclick=()=>{closeOv();raceStart(r)}}
function raceStep(dt){if(!RACE.on)return;const r=RACE.r;
 if(RACE.t<0){RACE.t+=dt;F.x=r.x0+30;F.vx=0;F.face=1;const n=Math.ceil(-RACE.t);if(n<RACE.beep){RACE.beep=n;sfx("beep",n<=0)}if(RACE.t>=0){RACE.t=0;sfx("beep",true);floatTxt(F.x,F.y-70,"LOS!","#8be06a")}raceBar();return}
 RACE.t+=dt;RACE.recT-=dt;if(RACE.recT<=0){RACE.recT=.1;if(RACE.rec.length<1800)RACE.rec.push([F.x|0,F.y|0,F.face])}
 if(F.x<r.x0-160){raceStop("Rennen abgebrochen – du bist zurückgelaufen.");return}if(RACE.t>240){raceStop("Zeit abgelaufen – das Rennen ist vorbei.");return}
 const done=r.nest?Math.hypot(F.x-NEST.x,F.y-NEST.y)<70:r.top?(F.x>=r.x1&&F.y<TOPY+40):F.x>=r.x1;if(done){raceFinish();return}
 if(Math.floor(RACE.t*10)!==Math.floor((RACE.t-dt)*10))raceBar()}
const SPOTS=[{id:"boss",x:ARENA.spot,n:"Storch herausfordern",ic:"fist"},...RACES.map(r=>({id:"race",x:r.x0,n:r.n+" starten",ic:"flag",r}))];

// ================= Zeichnen =================

function drawSky(pal){const g=X.createLinearGradient(0,0,0,innerHeight);g.addColorStop(0,pal.st);g.addColorStop(1,pal.sb);X.fillStyle=g;X.fillRect(0,0,innerWidth,innerHeight)}
function layer(f,base,amp,freq,col,seed,deco){const ox=camX*f,oy=camY*f*.5;X.fillStyle=col;X.beginPath();X.moveTo(-10,VH+10);const st=24;for(let sx=-st;sx<=VW+st;sx+=st){const wx=sx+ox;const y=base-oy+(noise1(wx*freq+seed)-.5)*amp*2+(noise1(wx*freq*3.1+seed*2)-.5)*amp*.4;X.lineTo(sx,y)}X.lineTo(VW+20,VH+10);X.closePath();X.fill();
 if(deco){const sp=deco.sp;const start=Math.floor((ox-40)/sp)*sp;for(let wx=start;wx<ox+VW+sp;wx+=sp){const h=hash(wx*.37+seed);if(h<deco.p)continue;const sx=wx-ox;const y=base-oy+(noise1(wx*freq+seed)-.5)*amp*2+(noise1(wx*freq*3.1+seed*2)-.5)*amp*.4;deco.f(sx,y,h)}}}
function drawBack(){const pal=palAt(camX+VW/2);const z=zoneAt(camX+VW/2);
 // Sonne / Mond
 if(z.id==="wald"){X.fillStyle="rgba(255,250,220,.9)";X.beginPath();X.arc(VW*.78,VH*.16,26,0,TAU);X.fill();X.fillStyle=pal.st;X.beginPath();X.arc(VW*.78+10,VH*.16-6,22,0,TAU);X.fill();
  X.fillStyle="#fff";for(let i=0;i<40;i++){const sx=(hash(i)*VW*1.3-camX*.02)%VW,sy=hash(i+50)*VH*.45;X.globalAlpha=.4+.4*Math.sin(T*2+i);X.fillRect((sx+VW)%VW,sy,2,2)}X.globalAlpha=1}
 else{const g=X.createRadialGradient(VW*.8,VH*.15,0,VW*.8,VH*.15,120);g.addColorStop(0,"rgba(255,248,220,.95)");g.addColorStop(.25,"rgba(255,240,200,.6)");g.addColorStop(1,"rgba(255,240,200,0)");X.fillStyle=g;X.fillRect(VW*.8-120,VH*.15-120,240,240)}
 // Wolken (weit)
 for(let i=0;i<7;i++){const wx=((i*397-camX*.08+T*6*(1+i%3))%(VW+400)+VW+400)%(VW+400)-200,wy=40+hash(i)*VH*.3-camY*.03;cloud(wx,wy,.6+hash(i+3)*.7,z.id==="wald"?.25:.9)}
 const by=VH*.55;
 layer(.12,by-60-(z.id==="gipfel"?-40:0),70,.0016,pal.far,3,{sp:240,p:.55,f:(x,y,h)=>{if(z.id==="klippen"||z.id==="gipfel"){X.fillStyle="rgba(255,255,255,.7)";X.beginPath();X.moveTo(x-30,y+16);X.lineTo(x,y-14);X.lineTo(x+30,y+16);X.closePath();X.fill()}}});
 layer(.3,by+10,50,.003,pal.mid,7,{sp:70,p:.35,f:(x,y,h)=>{X.fillStyle=pal.mid;const r=18+h*16;if(z.id==="wald"||h>.75){X.beginPath();X.moveTo(x-r*.7,y+4);X.lineTo(x,y-r*2.6);X.lineTo(x+r*.7,y+4);X.closePath();X.fill()}else{X.beginPath();X.arc(x,y-r*.6,r,0,TAU);X.fill()}}});
 layer(.55,by+80,36,.005,pal.near,11,{sp:90,p:.4,f:(x,y,h)=>{const s=bushSpr((h*5|0),z.id==="wald");X.globalAlpha=.85;blit(s,x,y+16,.5,1,.9);X.globalAlpha=1}});
 // Wasserfall in der Ferne bei den Klippen
 if(z.id==="klippen"){const wx=9350-camX*.55-(-camX)+camX*0;}}
function cloud(x,y,s,a){X.save();X.globalAlpha=a;X.fillStyle="#ffffff";X.beginPath();X.arc(x,y,26*s,0,TAU);X.arc(x+28*s,y-10*s,32*s,0,TAU);X.arc(x+60*s,y,24*s,0,TAU);X.arc(x+30*s,y+8*s,26*s,0,TAU);X.fill();X.globalAlpha=a*.35;X.fillStyle="#c8d8f0";X.beginPath();X.ellipse(x+30*s,y+16*s,56*s,10*s,0,0,TAU);X.fill();X.restore()}
function drawGround(){const x0=Math.max(0,camX-40),x1=Math.min(WL,camX+VW+40);
 // Erde
 for(const pass of[0,1]){X.beginPath();X.moveTo(x0,camY+VH+600);for(let x=x0;x<=x1+STEP;x+=STEP)X.lineTo(x,gy(x)+(pass?0:0));X.lineTo(x1+STEP,camY+VH+600);X.closePath();
  if(!pass){const pal=palAt(camX+VW/2);const g=X.createLinearGradient(0,camY,0,camY+VH);g.addColorStop(0,pal.dirt);g.addColorStop(1,pal.dirt2);X.fillStyle=g;X.fill()}}
 // Steine in der Erde
 for(let x=Math.floor(x0/70)*70;x<x1;x+=70){const h=hash(x*.13);if(h<.4)continue;const y=gy(x)+30+h*80;X.fillStyle="rgba(0,0,0,.18)";X.beginPath();X.ellipse(x+h*30,y,10+h*10,6+h*5,0,0,TAU);X.fill();X.fillStyle="rgba(255,255,255,.08)";X.beginPath();X.ellipse(x+h*30-3,y-3,6+h*5,3,0,0,TAU);X.fill()}
 // Graskante
 X.beginPath();for(let x=x0;x<=x1+STEP;x+=STEP){const y=gy(x);x===x0?X.moveTo(x,y):X.lineTo(x,y)}ink(5);X.stroke();
 X.beginPath();for(let x=x0;x<=x1+STEP;x+=STEP){const y=gy(x),z=zoneAt(x);const steep=Math.abs(gy(x+STEP)-y)>20;if(!steep){x===x0?X.moveTo(x,y+4):X.lineTo(x,y+4)}else X.moveTo(x,y+4)}X.strokeStyle=palAt(camX+VW/2).grass;X.lineWidth=10;X.stroke();
 // Halme
 X.strokeStyle=palAt(camX+VW/2).grass;X.lineWidth=2.5;X.beginPath();for(let x=Math.floor(x0/14)*14;x<x1;x+=14){const y=gy(x);if(Math.abs(gy(x+10)-y)>14||waterAt(x))continue;const h=6+hash(x)*10,sw=Math.sin(T*2+x*.05)*3;X.moveTo(x,y);X.quadraticCurveTo(x+sw*.5,y-h*.6,x+sw,y-h)}X.stroke()}
function drawDecor(){const x0=camX-120,x1=camX+VW+120;
 for(let x=Math.floor(x0/60)*60;x<x1;x+=60){const z=zoneAt(x).id,h=hash(x*.71),y=gy(x);if(waterAt(x)||Math.abs(gy(x+20)-y)>16)continue;
  if(z==="wiese"||z==="dorf"||z==="teich"){if(h<.5){const c=["#ff6a8a","#ffd75a","#ffffff","#b088ff","#ff9a3c"][(h*10|0)%5];const sw=Math.sin(T*2+x)*2;X.strokeStyle="#3f8f2e";X.lineWidth=2;X.beginPath();X.moveTo(x,y);X.lineTo(x+sw,y-18);X.stroke();X.fillStyle=c;for(let k=0;k<5;k++){const a=k/5*TAU+T*.2;X.beginPath();X.arc(x+sw+Math.cos(a)*4.5,y-18+Math.sin(a)*4.5,3.6,0,TAU);X.fill()}X.fillStyle="#ffcc33";X.beginPath();X.arc(x+sw,y-18,2.6,0,TAU);X.fill()}}
  if(z==="wald"&&h<.35){const gl=.5+.5*Math.sin(T*2+x);X.fillStyle="#f3e6c8";X.fillRect(x-2,y-14,4,14);X.fillStyle=`rgba(120,255,220,${.6+gl*.4})`;X.beginPath();X.ellipse(x,y-14,10,6,0,Math.PI,0);X.fill();ink(2);X.stroke();X.fillStyle=`rgba(120,255,220,${.12*gl})`;X.beginPath();X.arc(x,y-14,26,0,TAU);X.fill()}
  if((z==="klippen"||z==="gipfel")&&h<.3){X.fillStyle="#8a8a96";X.beginPath();X.ellipse(x,y-6,14+h*20,10+h*8,0,Math.PI,0);X.fill();ink(2.5);X.stroke()}}
 // Schilf am Wasser
 for(const w of WATER){if(w.x1<x0||w.x0>x1)continue;for(let x=w.x0-30;x<w.x0+60;x+=10)reed(x,gy(x));for(let x=w.x1-60;x<w.x1+30;x+=10)reed(x,gy(x))}}
function reed(x,y){const h=40+hash(x)*30,sw=Math.sin(T*1.5+x*.1)*4;X.strokeStyle="#4f8a3a";X.lineWidth=3;X.beginPath();X.moveTo(x,y);X.quadraticCurveTo(x+sw*.5,y-h*.5,x+sw,y-h);X.stroke();if(hash(x+1)<.4){X.fillStyle="#6b4a2e";X.beginPath();X.ellipse(x+sw,y-h+6,3.5,9,0,0,TAU);X.fill()}}
function drawTrees(back){const x0=camX-200,x1=camX+VW+200;
 for(let x=Math.floor(x0/150)*150;x<x1;x+=150){const z=zoneAt(x).id,h=hash(x*.3+(back?7:0));if(waterAt(x)||Math.abs(gy(x+40)-gy(x-40))>40)continue;if(z==="gipfel")continue;
  if(BLD.some(b=>Math.abs(b.x-x)<160)||PORT.some(p=>Math.abs(p.x-x)<90))continue;
  if(back&&h<.5){const kind=z==="wald"?"dark":z==="klippen"?"pine":h<.25?"pine":"round";X.globalAlpha=.92;blit(treeSpr(kind,(h*6|0)),x+h*60,gy(x)+6,.5,1,.75+h*.4);X.globalAlpha=1}
  if(!back&&h>.82&&z!=="dorf")blit(bushSpr((h*7|0),z==="wald"),x,gy(x)+8,.5,1,.8)}
 if(back)for(const x of TREES){if(x<x0-200||x>x1+200)continue;blit(bigTreeSpr(x%5),x,gy(x)+30,.5,1)}}
function drawWater(){for(const w of WATER){if(w.x1<camX-20||w.x0>camX+VW+20)continue;const a=Math.max(w.x0,camX-20),b=Math.min(w.x1,camX+VW+20);
 const g=X.createLinearGradient(0,w.y,0,w.y+160);g.addColorStop(0,"rgba(90,190,220,.78)");g.addColorStop(1,"rgba(20,70,100,.92)");X.fillStyle=g;X.beginPath();X.moveTo(a,w.y);for(let x=a;x<=b;x+=12)X.lineTo(x,w.y+Math.sin(x*.04+T*2)*2.5);X.lineTo(b,w.y+300);X.lineTo(a,w.y+300);X.closePath();X.fill();
 X.strokeStyle="rgba(255,255,255,.7)";X.lineWidth=3;X.beginPath();for(let x=a;x<=b;x+=12){const y=w.y+Math.sin(x*.04+T*2)*2.5;x===a?X.moveTo(x,y):X.lineTo(x,y)}X.stroke();
 X.strokeStyle="rgba(255,255,255,.25)";X.lineWidth=2;for(let k=0;k<6;k++){const xx=a+((k*173+T*20)%(b-a+1)),yy=w.y+20+k*14;X.beginPath();X.moveTo(xx,yy);X.lineTo(xx+30,yy);X.stroke()}}}
function drawPlat(){for(const p of PLAT){const x=platX(p),y=platY(p);if(x+p.w<camX-20||x-p.w>camX+VW+20)continue;
 if(p.t==="lily"){X.fillStyle="#4fa83a";X.beginPath();X.ellipse(x,y+4,p.w/2,10,0,.25,TAU-.1);X.lineTo(x,y+4);X.closePath();X.fill();ink(3);X.stroke();X.fillStyle="rgba(255,255,255,.2)";X.beginPath();X.ellipse(x-p.w*.15,y+1,p.w*.2,3,0,0,TAU);X.fill();if(p.bob%3===0){X.fillStyle="#ff86a8";X.beginPath();X.arc(x+p.w*.25,y-2,6,0,TAU);X.fill();ink(2);X.stroke()}}
 else if(p.t==="log"||p.t==="branch"){const h=p.t==="log"?22:16;X.fillStyle=p.t==="log"?"#8a5a32":"#5a3a22";X.beginPath();X.roundRect?X.roundRect(x-p.w/2,y,p.w,h,h/2):X.rect(x-p.w/2,y,p.w,h);X.fill();ink(3);X.stroke();X.strokeStyle="rgba(0,0,0,.25)";X.lineWidth=2;X.beginPath();X.moveTo(x-p.w/2+10,y+h*.45);X.lineTo(x+p.w/2-14,y+h*.45);X.stroke();
  if(p.t==="branch"){X.fillStyle="#3a7a3a";for(const dx of[-p.w*.35,p.w*.3]){X.beginPath();X.ellipse(x+dx,y-2,14,7,.3,0,TAU);X.fill();ink(2);X.stroke()}}else{X.fillStyle="#c8925a";X.beginPath();X.ellipse(x+p.w/2-3,y+h/2,6,h/2-1,0,0,TAU);X.fill();ink(2);X.stroke()}}
 else if(p.t==="mush"){const sq=p.sq>0?(p.sq-=1/60,Math.sin(p.sq*20)*.15):0;X.fillStyle="#f3e6c8";X.fillRect(x-10,y,20,gy(x)-y);X.strokeStyle=INK;X.lineWidth=3;X.strokeRect(x-10,y,20,gy(x)-y);X.fillStyle="#e2463c";X.beginPath();X.ellipse(x,y+2,p.w/2*(1+sq),24*(1-sq),0,Math.PI,0);X.closePath();X.fill();ink(3);X.stroke();X.fillStyle="#fff6e6";for(const dx of[-18,4,20]){X.beginPath();X.arc(x+dx,y-10+Math.abs(dx)*.3,5,0,TAU);X.fill()}}
 else if(p.t==="ledge"){X.fillStyle="#8a8a96";X.beginPath();X.moveTo(x-p.w/2,y);X.lineTo(x+p.w/2,y);X.lineTo(x+p.w/2-10,y+18);X.lineTo(x-p.w/2+14,y+22);X.closePath();X.fill();ink(3);X.stroke();X.fillStyle="#6fae4a";X.fillRect(x-p.w/2+2,y-3,p.w-4,5)}
 else if(p.t==="cloud"){X.fillStyle="rgba(120,140,220,.35)";X.beginPath();X.ellipse(x,y+22,p.w*.55,9,0,0,TAU);X.fill();cloud(x-p.w/2+10,y+10,p.w/80,1);X.strokeStyle=INK;X.lineWidth=2.5;X.beginPath();X.ellipse(x,y+6,p.w*.52,15,0,.1,Math.PI-.1);X.stroke();X.fillStyle="#fff";X.beginPath();X.ellipse(x,y+2,p.w*.5,10,0,0,TAU);X.fill();X.strokeStyle="rgba(42,26,14,.25)";X.lineWidth=2;X.beginPath();X.moveTo(x-p.w/2+6,y+2);X.lineTo(x+p.w/2-6,y+2);X.stroke()}}}
function drawAnch(){for(const a of ANCH){if(a.x<camX-40||a.x>camX+VW+40)continue;X.strokeStyle="#3f8f2e";X.lineWidth=3;X.beginPath();X.moveTo(a.x,a.y-60);X.quadraticCurveTo(a.x+8,a.y-30,a.x,a.y);X.stroke();
 const pulse=1+Math.sin(T*3+a.x)*.08;X.fillStyle="#ff6f9a";for(let k=0;k<6;k++){const an=k/6*TAU+T*.5;X.beginPath();X.ellipse(a.x+Math.cos(an)*9*pulse,a.y+Math.sin(an)*9*pulse,7,4,an,0,TAU);X.fill()}X.fillStyle="#ffd75a";X.beginPath();X.arc(a.x,a.y,6,0,TAU);X.fill();ink(2);X.stroke();
 const m=mouth();if(Math.hypot(a.x-m.x,a.y-m.y)<TR()+90&&!F.swing){X.strokeStyle="rgba(255,255,255,.5)";X.setLineDash([4,6]);X.beginPath();X.arc(a.x,a.y,18,0,TAU);X.stroke();X.setLineDash([])}}}
function drawBld(){for(const b of BLD){if(b.x<camX-200||b.x>camX+VW+200)continue;const y=gy(b.x);const s=bSpr(b.id);blit(s,b.x,y+6,.5,1);
 // Schild darüber
 X.font="600 15px Fredoka, sans-serif";X.textAlign="center";const w=X.measureText(b.n).width+20;X.fillStyle="#e9c07a";X.beginPath();X.roundRect?X.roundRect(b.x-w/2,y-84,w,24,7):X.rect(b.x-w/2,y-84,w,24);X.fill();ink(2.5);X.stroke();X.fillStyle=INK;X.fillText(b.n,b.x,y-67);
 if(b.id==="brett"&&misActive().some(m=>misProg(m)>=m.g)){X.font="700 30px Fredoka, sans-serif";X.fillStyle="#ffd75a";X.strokeStyle=INK;X.lineWidth=5;X.strokeText("!",b.x,y-276+Math.sin(T*4)*5);X.fillText("!",b.x,y-276+Math.sin(T*4)*5)}}
 // Laternen-Girlande im Dorf
 if(camX<1700){X.strokeStyle="#3a2412";X.lineWidth=2;X.beginPath();X.moveTo(300,gy(300)-150);for(let x=300;x<=1600;x+=20)X.lineTo(x,gy(x)-150+Math.sin((x-300)/1300*Math.PI*6)*-14+14);X.stroke();for(let x=320;x<1600;x+=55){const y=gy(x)-150+Math.sin((x-300)/1300*Math.PI*6)*-14+14;X.fillStyle=["#ff6a8a","#ffd75a","#6ab8ff","#8be06a"][(x/55|0)%4];X.beginPath();X.moveTo(x-7,y);X.lineTo(x+7,y);X.lineTo(x,y+14);X.closePath();X.fill()}}
 // Portale
 for(const p of PORT){if(p.x<camX-100||p.x>camX+VW+100)continue;const y=gy(p.x);const on=S.por[p.id];X.fillStyle="#8a8a96";X.beginPath();X.moveTo(p.x-34,y);X.lineTo(p.x-26,y-90);X.quadraticCurveTo(p.x,y-120,p.x+26,y-90);X.lineTo(p.x+34,y);X.closePath();X.fill();ink(3);X.stroke();
  X.fillStyle=on?`rgba(140,220,255,${.6+.3*Math.sin(T*3)})`:"#3a3a46";X.beginPath();X.ellipse(p.x,y-55,16,30,0,0,TAU);X.fill();ink(2.5);X.stroke();if(on){X.strokeStyle="rgba(255,255,255,.6)";X.lineWidth=2;X.beginPath();X.arc(p.x,y-55,10+Math.sin(T*4)*4,T,T+4);X.stroke()}}
 // Kontroll-Fähnchen
 for(const c of CHECK){if(c<camX-40||c>camX+VW+40||c===520)continue;const y=gy(c),on=S.cp>=c;X.strokeStyle=INK;X.lineWidth=3;X.beginPath();X.moveTo(c,y);X.lineTo(c,y-60);X.stroke();X.fillStyle=on?"#8be06a":"#d0d0d0";X.beginPath();X.moveTo(c,y-60);X.quadraticCurveTo(c+16,y-56+Math.sin(T*4+c)*3,c+30,y-52);X.lineTo(c,y-42);X.closePath();X.fill();ink(2);X.stroke()}
 // Sternen-Nest
 if(NEST.x>camX-200&&NEST.x<camX+VW+200){X.fillStyle="#8a5a32";X.beginPath();X.ellipse(NEST.x,NEST.y+10,46,16,0,0,TAU);X.fill();ink(3);X.stroke();for(let k=0;k<5;k++){const a=T+k/5*TAU;X.fillStyle="#ffd75a";X.beginPath();const sx=NEST.x+Math.cos(a)*30,sy=NEST.y-30+Math.sin(a)*12;star(sx,sy,9,4);X.fill()}}
 // Wasserfall
 if(camX+VW>9150&&camX<9700){const top=gy(9460)-40;const g=X.createLinearGradient(9300,0,9440,0);g.addColorStop(0,"rgba(200,240,255,.5)");g.addColorStop(.5,"rgba(240,252,255,.85)");g.addColorStop(1,"rgba(200,240,255,.5)");X.fillStyle=g;X.fillRect(9330,top,90,612-top);X.strokeStyle="rgba(255,255,255,.8)";X.lineWidth=2;for(let k=0;k<8;k++){const xx=9338+k*11,off=(T*300+k*70)%120;for(let yy=top+off;yy<612;yy+=120){X.beginPath();X.moveTo(xx,yy);X.lineTo(xx,yy+40);X.stroke()}}
  for(let k=0;k<5;k++){X.fillStyle="rgba(255,255,255,.6)";X.beginPath();X.arc(9340+k*18,612+Math.sin(T*6+k)*4,10,0,TAU);X.fill()}}}
// ---- Boss, Rennen: Zeichnen ----
function bramble(x,h,seed){if(h<4)return;const y0=gy(x);for(let k=0;k<3;k++){const ox=(k-1)*9;X.strokeStyle=INK;X.lineWidth=9;X.beginPath();for(let yy=0;yy<=h;yy+=12){const px=x+ox+Math.sin(yy*.06+k*2+seed)*8;yy?X.lineTo(px,y0-yy):X.moveTo(px,y0-yy)}X.stroke();X.strokeStyle=k===1?"#3f6a2a":"#2f5420";X.lineWidth=5;X.stroke()}
 X.fillStyle=INK;for(let yy=14;yy<h;yy+=17){const px=x+Math.sin(yy*.06+seed)*8,s=yy%34?1:-1;X.beginPath();X.moveTo(px+s*6,y0-yy-4);X.lineTo(px+s*15,y0-yy-1);X.lineTo(px+s*6,y0-yy+3);X.fill()}
 for(let yy=40;yy<h;yy+=70){const px=x+Math.sin(yy*.06+seed)*8;X.fillStyle="#b088ff";X.beginPath();X.arc(px,y0-yy,6,0,TAU);X.fill();ink(2);X.stroke();X.fillStyle="#ffd75a";X.beginPath();X.arc(px,y0-yy,2,0,TAU);X.fill()}}
function drawArena(){const b=BOSS;if(ARENA.x1<camX-250||ARENA.x0-120>camX+VW+250)return;
 // toter Baum mit Nest
 const nx=ARENA.nest,ny=gy(nx);ink(4);X.fillStyle="#6a4a32";X.beginPath();X.moveTo(nx-22,ny+4);X.quadraticCurveTo(nx-12,ny-60,nx-16,ny-108);X.lineTo(nx+12,ny-108);X.quadraticCurveTo(nx+8,ny-60,nx+24,ny+4);X.closePath();X.fill();X.stroke();
 X.strokeStyle="#4a3222";X.lineWidth=2;for(let k=0;k<4;k++){X.beginPath();X.moveTo(nx-8+k*5,ny-10);X.quadraticCurveTo(nx-10+k*5,ny-60,nx-6+k*4,ny-98);X.stroke()}
 ink(4);X.fillStyle="#6a4a32";X.beginPath();X.moveTo(nx+6,ny-70);X.quadraticCurveTo(nx+36,ny-86,nx+58,ny-124);X.lineTo(nx+52,ny-128);X.quadraticCurveTo(nx+30,ny-94,nx+4,ny-80);X.fill();X.stroke();
 X.beginPath();X.moveTo(nx-8,ny-50);X.quadraticCurveTo(nx-38,ny-62,nx-54,ny-92);X.lineTo(nx-48,ny-96);X.quadraticCurveTo(nx-34,ny-70,nx-6,ny-60);X.fill();X.stroke();
 // Warnschild
 const sx=ARENA.spot,sy=gy(sx);ink(3);X.fillStyle="#8a5a32";X.fillRect(sx-4,sy-74,8,74);X.strokeRect(sx-4,sy-74,8,74);X.save();X.translate(sx,sy-92);X.rotate(-.05);X.fillStyle="#f2d9a0";X.beginPath();X.roundRect?X.roundRect(-58,-26,116,46,8):X.rect(-58,-26,116,46);X.fill();ink(3);X.stroke();
 X.fillStyle="#c0392b";X.font="700 14px Fredoka, sans-serif";X.textAlign="center";X.fillText("ACHTUNG",0,-8);X.fillStyle=INK;X.font="600 12px Fredoka, sans-serif";X.fillText("Storchennest!",8,11);
 X.fillStyle="#fff";X.beginPath();X.arc(-42,6,7,0,TAU);X.fill();ink(1.5);X.stroke();X.fillStyle="#e8562a";X.beginPath();X.moveTo(-36,4);X.lineTo(-24,9);X.lineTo(-36,9);X.fill();X.restore();
 // Dornenwände
 if(b.wall>0){bramble(ARENA.x0,250*b.wall,1);bramble(ARENA.x1,250*b.wall,4)}
 // Stoßwellen
 for(const w of b.waves){const y=gy(w.x);X.fillStyle="rgba(190,160,110,.85)";X.beginPath();X.ellipse(w.x,y,18,26,0,Math.PI,0);X.fill();ink(2.5);X.stroke();X.fillStyle="rgba(160,120,80,.9)";for(let k=0;k<3;k++){X.beginPath();X.arc(w.x-w.d*(14+k*10),y-8-k*6+Math.sin(T*20+k)*3,3.5-k*.7,0,TAU);X.fill()}}}
function nestRim(){const nx=ARENA.nest,ny=gy(nx)-108;if(nx<camX-150||nx>camX+VW+150)return;X.fillStyle="#9a6a3a";X.beginPath();X.ellipse(nx,ny+4,48,14,0,0,TAU);X.fill();ink(3);X.stroke();X.strokeStyle="#6a4422";X.lineWidth=2;for(let k=0;k<9;k++){X.beginPath();X.moveTo(nx-44+k*11,ny+(k%2?-2:8));X.lineTo(nx-34+k*11,ny+(k%2?10:-4));X.stroke()}}
function drawStork(){const b=BOSS;if(b.st==="away"||b.x<camX-220||b.x>camX+VW+220)return;
 const fly=b.air;const k=fly?.45:b.bend;X.save();X.translate(b.x,b.y);X.scale(b.face,1);if(b.hitFl>0&&Math.floor(T*22)%2)X.globalAlpha=.5;
 if(!fly&&b.st!=="idle"){X.fillStyle="rgba(0,0,0,.18)";X.beginPath();X.ellipse(0,2,42,7,0,0,TAU);X.fill()}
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
 if(b.st==="hover"){const gx=F.x,gyy=gy(F.x);X.strokeStyle=`rgba(255,90,74,${.5+.4*Math.sin(T*16)})`;X.lineWidth=3;X.beginPath();X.ellipse(gx,gyy-2,26,7,0,0,TAU);X.stroke()}}
function drawRaces(){for(const r of RACES){const best=S.tt[r.id];if(r.x0>camX-150&&r.x0<camX+VW+150){const x=r.x0,y=gy(x);gate(x,y,"START",r.n,best?best.m:0)}
  if(!r.nest&&r.x1>camX-150&&r.x1<camX+VW+150){gate(r.x1,gy(r.x1),"ZIEL",null,0)}
  if(r.nest&&NEST.x>camX-150&&NEST.x<camX+VW+150){const x=NEST.x+44,y=NEST.y+6;X.strokeStyle=INK;X.lineWidth=3;X.beginPath();X.moveTo(x,y);X.lineTo(x,y-70);X.stroke();chk(x,y-70,34,20)}}}
function chk(x,y,w,h){const n=6,cw=w/n,ch=h/3;for(let i=0;i<n;i++)for(let j=0;j<3;j++){X.fillStyle=(i+j)%2?"#fff":INK;X.fillRect(x+i*cw,y+j*ch+Math.sin(T*4+i*.6)*2,cw+.5,ch+.5)}ink(2);X.strokeRect(x,y,w,h)}
function gate(x,y,lbl,name,med){ink(3);for(const s of[-1,1]){X.fillStyle="#a8743f";X.fillRect(x+s*52-5,y-130,10,130);X.strokeRect(x+s*52-5,y-130,10,130);X.fillStyle="#ffd75a";X.beginPath();X.arc(x+s*52,y-134,7,0,TAU);X.fill();X.stroke()}
 const w=104,h=30,yy=y-128;X.save();X.beginPath();X.moveTo(x-w/2,yy);for(let i=0;i<=10;i++)X.lineTo(x-w/2+i*w/10,yy+Math.sin(T*3+i*.7)*2);X.lineTo(x+w/2,yy+h);X.lineTo(x-w/2,yy+h);X.closePath();X.fillStyle=lbl==="ZIEL"?"#fff":"#e2463c";X.fill();X.restore();
 if(lbl==="ZIEL")chk(x-w/2,yy,w,h);else{ink(2.5);X.strokeRect(x-w/2,yy,w,h)}
 X.font="700 18px Fredoka, sans-serif";X.textAlign="center";X.lineWidth=4;X.strokeStyle=INK;X.strokeText(lbl,x,yy+22);X.fillStyle=lbl==="ZIEL"?"#ffd75a":"#fff2d2";X.fillText(lbl,x,yy+22);
 if(name){X.font="600 13px Fredoka, sans-serif";X.lineWidth=4;X.strokeText(name,x,yy-10);X.fillStyle="#fff2d2";X.fillText(name,x,yy-10);if(med){X.fillStyle=MEDC[med];X.beginPath();X.arc(x+60,yy-14,8,0,TAU);X.fill();ink(2);X.stroke()}}}
function drawGhost(){if(!RACE.on||!RACE.gh||RACE.t<0)return;const g=RACE.gh,i=Math.min(g.length-1,Math.floor(RACE.t*10)),j=Math.min(g.length-1,i+1),f=RACE.t*10-Math.floor(RACE.t*10);const x=lerp(g[i][0],g[j][0],f),y=lerp(g[i][1],g[j][1],f),fc=g[i][2]||1;
 if(x<camX-60||x>camX+VW+60)return;X.save();X.globalAlpha=.42;X.translate(x,y);X.scale(fc,1);X.fillStyle="#9fe0ff";X.beginPath();X.ellipse(0,-18,22,17,0,0,TAU);X.fill();ink(2.5);X.stroke();for(const ex of[-8,8]){X.fillStyle="#9fe0ff";X.beginPath();X.arc(ex+4,-34,8,0,TAU);X.fill();X.stroke();X.fillStyle="#fff";X.beginPath();X.arc(ex+5,-35,4.5,0,TAU);X.fill();X.fillStyle=INK;X.beginPath();X.arc(ex+6,-35,2.2,0,TAU);X.fill()}X.restore();
 X.globalAlpha=.75;X.font="600 12px Fredoka, sans-serif";X.textAlign="center";X.fillStyle="#dff6ff";X.fillText("Bestzeit",x,y-52);X.globalAlpha=1}
function star(x,y,R,r){X.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r:R;X.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}X.closePath()}
function drawThings(){
 for(const th of THORN){if(th.x<camX-60||th.x>camX+VW+60)continue;const y=gy(th.x);X.fillStyle="#5a8a3a";X.beginPath();X.ellipse(th.x,y-6,th.w/2,10,0,Math.PI,0);X.fill();ink(2.5);X.stroke();X.fillStyle="#b088ff";for(const dx of[-12,0,12]){X.beginPath();X.arc(th.x+dx,y-22-(dx?0:6),7,0,TAU);X.fill();X.stroke()}X.strokeStyle=INK;X.lineWidth=2;X.beginPath();for(let k=0;k<7;k++){const a=Math.PI+k/6*Math.PI;X.moveTo(th.x+Math.cos(a)*th.w*.45,y-6+Math.sin(a)*10);X.lineTo(th.x+Math.cos(a)*th.w*.65,y-6+Math.sin(a)*18)}X.stroke()}
 for(const w of WASP){if(w.x<camX-60||w.x>camX+VW+60)continue;const y=w.y+Math.sin(w.ph*2)*30;X.save();X.translate(w.x,y);X.scale(w.d,1);X.fillStyle="rgba(255,255,255,.7)";const fl=Math.sin(T*60)*6;X.beginPath();X.ellipse(-2,-12-fl*.3,9,5,-.5,0,TAU);X.fill();X.fillStyle="#ffc93c";X.beginPath();X.ellipse(0,0,16,10,0,0,TAU);X.fill();ink(2.5);X.stroke();X.fillStyle=INK;X.fillRect(-6,-9,4,18);X.fillRect(3,-9,4,18);X.beginPath();X.arc(15,-2,7,0,TAU);X.fill();X.fillStyle="#fff";X.beginPath();X.arc(17,-4,2.5,0,TAU);X.fill();X.beginPath();X.moveTo(-16,0);X.lineTo(-24,3);X.lineTo(-16,4);X.fillStyle=INK;X.fill();X.restore()}
 for(const f of FISH){if(!f.on)continue;X.save();X.translate(f.x,f.y);X.rotate(Math.atan2(f.vy,300)*.6);X.fillStyle="#4a8ad8";X.beginPath();X.ellipse(0,0,26,14,0,0,TAU);X.fill();ink(3);X.stroke();X.beginPath();X.moveTo(-24,0);X.lineTo(-38,-12);X.lineTo(-38,12);X.closePath();X.fill();X.stroke();X.fillStyle="#fff";X.beginPath();X.arc(14,-4,5,0,TAU);X.fill();X.fillStyle=INK;X.beginPath();X.arc(15,-4,2.5,0,TAU);X.fill();X.strokeStyle=INK;X.beginPath();X.moveTo(18,6);X.lineTo(26,4);X.stroke();X.restore()}
 for(const r of RINGS){if(r.x<camX-60||r.x>camX+VW+60||!misActive().some(m=>m.k==="ring"))continue;X.strokeStyle=r.got?"rgba(139,224,106,.5)":"#ffd75a";X.lineWidth=7;X.beginPath();X.ellipse(r.x,r.y,16,34,0,0,TAU);X.stroke();ink(2);X.beginPath();X.ellipse(r.x,r.y,20,38,0,0,TAU);X.stroke()}
 for(const g of GOLD){if(S.gold[g.id]||g.x<camX-40||g.x>camX+VW+40)continue;const s=1+Math.sin(T*4)*.1;X.fillStyle=`rgba(255,215,90,${.25+.15*Math.sin(T*3)})`;X.beginPath();X.arc(g.x,g.y,24,0,TAU);X.fill();flyDraw(g.x,g.y,"#ffc93c",1.4*s,1)}
 for(const t of TAD){if(S.tad[t.id]||t.x<camX-40||t.x>camX+VW+40)continue;X.fillStyle="#3a3a5a";X.beginPath();X.ellipse(t.x,t.y,11,9,0,0,TAU);X.fill();ink(2);X.stroke();X.beginPath();X.moveTo(t.x-10,t.y);X.quadraticCurveTo(t.x-20,t.y+Math.sin(T*12)*6,t.x-28,t.y);X.stroke();X.fillStyle="#fff";X.beginPath();X.arc(t.x+5,t.y-3,3,0,TAU);X.fill();if(!t.fol){X.font="700 18px Fredoka";X.fillStyle="#ffd75a";X.textAlign="center";X.fillText("?",t.x,t.y-18+Math.sin(T*3)*3)}}
 for(const f of FLY){if(f.dead>0&&!(F.tng&&F.tng.carry===f))continue;if(f.x<camX-30||f.x>camX+VW+30)continue;const ft=FT[f.t];if(ft.rare){const c=f.t==="regenbogen"?hsl2hex((T*140+f.hx)%360):ft.c;X.fillStyle=hexA(c,.3+.15*Math.sin(T*5+f.hx));X.beginPath();star(f.x,f.y,28+Math.sin(T*6)*3,10);X.fill();for(let k=0;k<3;k++){const a=T*3+k*2.1;X.fillStyle="#fff";X.fillRect(f.x+Math.cos(a)*18-1.5,f.y+Math.sin(a)*14-1.5,3,3)}flyDraw(f.x,f.y,c,1.55,1)}else flyDraw(f.x,f.y,ft.c,f.t==="libelle"?1.3:1,ft.glow)}}
function flyDraw(x,y,c,s,glow){if(glow){X.fillStyle=hexA(c,.25+.15*Math.sin(T*6+x));X.beginPath();X.arc(x,y,12*s,0,TAU);X.fill()}const fl=Math.sin(T*50+x)*.5+.5;X.fillStyle="rgba(230,245,255,.75)";X.beginPath();X.ellipse(x-3*s,y-5*s-fl*2,6*s,3*s,-.5,0,TAU);X.ellipse(x+3*s,y-5*s-fl*2,6*s,3*s,.5,0,TAU);X.fill();X.fillStyle=c;X.beginPath();X.ellipse(x,y,6*s,4.2*s,0,0,TAU);X.fill();X.strokeStyle=INK;X.lineWidth=1.5;X.stroke();X.fillStyle="#b02a2a";X.beginPath();X.arc(x+5*s,y-1*s,2*s,0,TAU);X.fill()}
// ---- Quaxi zeichnen ----
function drawFrog(){if(F.inv>0&&Math.floor(T*14)%2)X.globalAlpha=.5;const x=F.x,y=F.y;const air=!F.on&&!F.swim&&!F.swing;const run=F.on&&Math.abs(F.vx)>30;const rp=F.runPh||0;
 if(F.on){X.fillStyle="rgba(0,0,0,.18)";X.beginPath();X.ellipse(0+x,y+1,24+(run?Math.sin(rp)*3:0),5,0,0,TAU);X.fill()}
 // Strecken & Stauchen
 let syy=1,sxx=1;if(F.land>0){const k=Math.min(1,F.land/.25);syy=1-k*.28;sxx=1+k*.24}else if(F.stretch>0){syy=1+F.stretch*.8;sxx=1-F.stretch*.45}else if(air){const v=clamp(-F.vy/900,-.6,.6);syy=1+v*.16;sxx=1-v*.1}else if(!run&&!F.swim){const b=Math.sin(T*2.4)*.022;syy=1+b;sxx=1-b*.8}
 X.save();X.translate(x,y+(run?-Math.abs(Math.sin(rp))*5:0)+(F.swim?6+Math.sin(T*3)*2:0));
 if(F.flip>0){X.translate(0,-22);X.rotate(F.face*(1-F.flip/.45)*TAU);X.translate(0,22)}
 if(F.swing){X.translate(0,-22);X.rotate(-F.swing.ang*.85);X.translate(0,22)}else if(air&&!F.flip)X.rotate(F.face*clamp(F.vy/2600,-.18,.25));
 X.scale(F.face*sxx,syy);
 const legK=F.swing?.6:air?(F.vy<0?1:.55):F.swim?.5+.5*Math.sin(T*9):run?Math.max(0,Math.sin(rp)):0;
 // Hinterbein (hinten) + Fuß mit Schwimmhaut
 ink(3);X.fillStyle="#4a9230";X.beginPath();X.ellipse(-13,-10+legK*3,13,9,-.3-legK*.5,0,TAU);X.fill();X.stroke();
 const fx=-24-legK*16,fy=1+legK*12;X.fillStyle="#3f8a2a";X.beginPath();X.moveTo(-17-legK*5,-3+legK*6);X.quadraticCurveTo(-24-legK*10,2+legK*8,fx,fy);X.lineTo(fx-6,fy+3);X.lineTo(fx-2,fy-2);X.lineTo(fx-7,fy-3);X.lineTo(-14-legK*8,0+legK*6);X.closePath();X.fill();X.stroke();
 // Körper
 const g=X.createRadialGradient(-6,-32,3,0,-20,32);g.addColorStop(0,"#a8ec74");g.addColorStop(.6,"#6cc244");g.addColorStop(1,"#4a9230");X.fillStyle=g;X.beginPath();X.ellipse(0,-20,24,20,0,0,TAU);X.fill();X.stroke();
 X.fillStyle="#f6f2c0";X.beginPath();X.ellipse(9,-13,13,10.5,.25,0,TAU);X.fill();
 X.fillStyle="rgba(255,255,255,.35)";X.beginPath();X.ellipse(-8,-33,8,4,-.4,0,TAU);X.fill();
 X.fillStyle="rgba(40,100,20,.45)";for(const[px,py,r]of[[-12,-27,4],[-3,-35,2.6],[-17,-17,3],[-6,-14,2.2]]){X.beginPath();X.arc(px,py,r,0,TAU);X.fill()}
 // Schallblase beim Quaken
 if(F.sac>0){const k=Math.sin(Math.min(1,F.sac/.7)*Math.PI);X.fillStyle="rgba(255,250,200,.95)";X.beginPath();X.arc(15,-15,3+k*10,0,TAU);X.fill();ink(2.5);X.stroke();X.fillStyle="rgba(255,255,255,.7)";X.beginPath();X.arc(12,-19,1.5+k*2.5,0,TAU);X.fill()}
 // Vorderbein
 const fa=run?Math.sin(rp+Math.PI)*.5:F.swim?Math.sin(T*9+1)*.4:air?-.5:0;X.save();X.translate(9,-9);X.rotate(fa);X.fillStyle="#4a9230";ink(3);X.beginPath();X.ellipse(2,5,5,8,.3,0,TAU);X.fill();X.stroke();X.fillStyle="#3f8a2a";X.beginPath();X.ellipse(5,12,5,2.5,0,0,TAU);X.fill();X.stroke();X.restore();
 // Augen folgen der nächsten Fliege
 let lx=1.5,ly=0;{let best=null,bd=260;for(const f of FLY){if(f.dead>0)continue;const d=Math.abs(f.x-F.x)+Math.abs(f.y-F.y);if(d<bd){bd=d;best=f}}if(F.tng){lx=3*Math.sign(F.tng.dx*F.face||1);ly=F.tng.dy*3}else if(best){const dx=(best.x-F.x)*F.face,dy=best.y-(F.y-38),L=Math.hypot(dx,dy)||1;lx=dx/L*3;ly=dy/L*3}}
 for(const[ex,er]of[[-2,10],[14,11]]){X.fillStyle="#74c64c";X.beginPath();X.arc(ex,-38,er,0,TAU);X.fill();ink(3);X.stroke();X.fillStyle="#fff";X.beginPath();X.arc(ex+1,-39,er*.72,0,TAU);X.fill();
  if(F.blink<0){X.strokeStyle=INK;X.lineWidth=2.5;X.beginPath();X.moveTo(ex-er*.62,-39);X.quadraticCurveTo(ex+1,-36,ex+er*.72,-39);X.stroke()}else{X.fillStyle=INK;X.beginPath();X.arc(ex+1+lx,-39+ly,er*.36,0,TAU);X.fill();X.fillStyle="#fff";X.beginPath();X.arc(ex+2.5+lx,-41+ly,er*.13,0,TAU);X.fill()}
  X.strokeStyle="rgba(42,26,14,.5)";X.lineWidth=2;X.beginPath();X.arc(ex,-38,er+.5,Math.PI*1.15,Math.PI*1.85);X.stroke()}
 // Mund und Wangen
 X.strokeStyle=INK;X.lineWidth=2.5;X.beginPath();if(F.tng){X.fillStyle="#7a2a3a";X.ellipse(17,-24,6,4.5,0,0,TAU);X.fill();X.stroke()}else if(combo>=5&&comboT>0){X.fillStyle="#7a2a3a";X.moveTo(5,-25);X.quadraticCurveTo(14,-15,23,-26);X.closePath();X.fill();X.stroke()}else{X.moveTo(4,-25);X.quadraticCurveTo(13,-20,22,-26);X.stroke()}
 X.fillStyle="rgba(255,120,140,.5)";X.beginPath();X.ellipse(-4,-26,5,3,0,0,TAU);X.fill();X.beginPath();X.ellipse(21,-29,3.5,2.4,0,0,TAU);X.fill();
 if(S.hat)drawHat(S.hat);
 X.restore();X.globalAlpha=1;
 // Zunge
 if(F.tng){const m=mouth(),t=F.tng,tx=m.x+t.dx*t.len,ty=m.y+t.dy*t.len,wob=Math.sin(T*40)*2*(t.st===1?1:0);X.strokeStyle="#c2456a";X.lineWidth=8;X.beginPath();X.moveTo(m.x,m.y);X.quadraticCurveTo((m.x+tx)/2-t.dy*wob,(m.y+ty)/2+t.dx*wob,tx,ty);X.stroke();X.strokeStyle="#ff86a8";X.lineWidth=5;X.stroke();X.fillStyle="#ff86a8";X.beginPath();X.arc(tx,ty,8,0,TAU);X.fill();ink(2.5);X.stroke();X.fillStyle="rgba(255,255,255,.6)";X.beginPath();X.arc(tx-2,ty-3,2.5,0,TAU);X.fill()}
 if(F.swing){const a=F.swing.a,m=mouth();X.strokeStyle="#c2456a";X.lineWidth=7;X.beginPath();X.moveTo(m.x,m.y);X.lineTo(a.x,a.y);X.stroke();X.strokeStyle="#ff86a8";X.lineWidth=4;X.stroke()}}
function drawHat(h){ink(2.5);if(h==="stroh"){X.fillStyle="#e8c878";X.beginPath();X.ellipse(6,-50,24,6,0,0,TAU);X.fill();X.stroke();X.beginPath();X.ellipse(6,-56,12,9,0,Math.PI,0);X.fill();X.stroke();X.fillStyle="#c0392b";X.fillRect(-6,-55,24,4)}
 else if(h==="blume"){for(let k=0;k<7;k++){X.fillStyle=["#ff6a8a","#ffd75a","#ffffff","#b088ff"][k%4];X.beginPath();X.arc(-14+k*5,-52-Math.sin(k/6*Math.PI)*6,5,0,TAU);X.fill();X.stroke()}}
 else if(h==="pirat"){X.fillStyle="#222";X.beginPath();X.moveTo(-18,-48);X.quadraticCurveTo(6,-80,30,-48);X.quadraticCurveTo(6,-56,-18,-48);X.fill();X.stroke();X.fillStyle="#fff";X.beginPath();X.arc(6,-60,4,0,TAU);X.fill()}
 else if(h==="zylinder"){X.fillStyle="#2a2a3a";X.beginPath();X.ellipse(6,-50,20,5,0,0,TAU);X.fill();X.stroke();X.fillRect(-6,-78,24,28);X.strokeRect(-6,-78,24,28);X.fillStyle="#c0392b";X.fillRect(-6,-56,24,5)}
 else if(h==="gaertner"){X.fillStyle="#7ab84a";X.beginPath();X.ellipse(6,-50,26,7,0,0,TAU);X.fill();X.stroke();X.beginPath();X.ellipse(6,-57,13,10,0,Math.PI,0);X.fill();X.stroke();X.fillStyle="#ff6a8a";X.beginPath();X.arc(16,-58,4.5,0,TAU);X.fill();X.stroke();X.fillStyle="#ffd75a";X.beginPath();X.arc(16,-58,1.8,0,TAU);X.fill()}
 else if(h==="feder"){X.fillStyle="#3a6ad0";X.beginPath();X.ellipse(6,-50,18,5,0,0,TAU);X.fill();X.stroke();X.fillStyle="#fbfbf6";X.beginPath();X.moveTo(14,-52);X.quadraticCurveTo(10,-84,-12,-98);X.quadraticCurveTo(0,-78,4,-52);X.closePath();X.fill();X.stroke();X.fillStyle="#1e1e26";X.beginPath();X.moveTo(-12,-98);X.quadraticCurveTo(-4,-90,0,-82);X.lineTo(-6,-84);X.closePath();X.fill();X.strokeStyle="rgba(0,0,0,.25)";X.lineWidth=1.2;X.beginPath();X.moveTo(9,-54);X.quadraticCurveTo(6,-76,-8,-92);X.stroke()}
 else if(h==="helm"){X.fillStyle="#e2463c";X.beginPath();X.ellipse(6,-48,22,19,0,Math.PI,0);X.closePath();X.fill();X.stroke();X.fillStyle="#fff";X.beginPath();X.moveTo(2,-67);X.quadraticCurveTo(4,-58,3,-48);X.lineTo(9,-48);X.quadraticCurveTo(10,-58,8,-67);X.closePath();X.fill();X.fillStyle="#2a3a5a";X.beginPath();X.moveTo(14,-56);X.quadraticCurveTo(26,-56,30,-48);X.lineTo(16,-48);X.closePath();X.fill();ink(2);X.stroke();X.fillStyle="rgba(255,255,255,.5)";X.beginPath();X.ellipse(-4,-60,5,3,-.6,0,TAU);X.fill()}
 else if(h==="krone"){X.fillStyle="#ffc93c";X.beginPath();X.moveTo(-8,-48);X.lineTo(-10,-64);X.lineTo(-2,-56);X.lineTo(6,-68);X.lineTo(14,-56);X.lineTo(22,-64);X.lineTo(20,-48);X.closePath();X.fill();X.stroke();X.fillStyle="#e2463c";X.beginPath();X.arc(6,-54,3,0,TAU);X.fill()}}
function drawFx(){if(combo>=2&&comboT>0){const x=F.x,y=F.y-(S.hat?96:78);X.font="700 15px Fredoka, sans-serif";X.textAlign="center";X.lineWidth=4;X.strokeStyle=INK;const t="Combo "+combo;X.strokeText(t,x,y);X.fillStyle=combo>=5?"#ff9a3c":"#fff2d2";X.fillText(t,x,y);X.fillStyle="rgba(0,0,0,.35)";X.fillRect(x-24,y+5,48,5);X.fillStyle="#ff86a8";X.fillRect(x-24,y+5,48*comboT/2.6,5)}for(const p of PT){X.globalAlpha=clamp(p.t*2,0,1);X.fillStyle=p.c;X.beginPath();X.arc(p.x,p.y,p.r,0,TAU);X.fill()}X.globalAlpha=1;
 X.textAlign="center";X.font="700 20px Fredoka, sans-serif";for(const t of FTX){X.globalAlpha=clamp(t.life*2,0,1);X.lineWidth=4;X.strokeStyle=INK;X.strokeText(t.t,t.x,t.y);X.fillStyle=t.c;X.fillText(t.t,t.x,t.y)}X.globalAlpha=1}
function draw(){X.setTransform(DPR,0,0,DPR,0,0);const pal=palAt(camX+VW/2);drawSky(pal);X.setTransform(DPR*SC,0,0,DPR*SC,0,0);drawBack();
 const sh=shake?(Math.random()-.5)*shake:0;X.setTransform(DPR*SC,0,0,DPR*SC,(-camX+sh)*DPR*SC,(-camY)*DPR*SC);
 drawTrees(true);drawBld();drawGround();drawDeco();drawNPC();drawTrees(false);drawDecor();drawAnch();drawPlat();drawThings();drawArena();drawRaces();drawStork();if(BOSS.st==="idle")nestRim();drawGhost();drawFrog();drawWater();drawAtm();drawFx();
 // Wald-Dunkelheit mit Licht um Quaxi
 const z=zoneAt(camX+VW/2);const dark=z.id==="wald"?1-Math.min(1,Math.abs(camX+VW/2-7600)/1700)*0:0;const k=zoneAt(F.x).id==="wald"?sst(6200,6500,F.x)*(1-sst(8800,9000,F.x)):0;
 if(k>0){X.setTransform(DPR,0,0,DPR,0,0);const px=(F.x-camX)*SC,py=(F.y-30-camY)*SC;const g=X.createRadialGradient(px,py,40*SC,px,py,420*SC);g.addColorStop(0,"rgba(10,20,40,0)");g.addColorStop(1,`rgba(10,20,40,${.55*k})`);X.fillStyle=g;X.fillRect(0,0,innerWidth,innerHeight)}}
let fpsT=0,fpsN=0;
function loop(now){const dt=Math.min(.033,(now-last)/1000);last=now;if(!paused())step(dt);else T+=dt*.3;draw();requestAnimationFrame(loop)}
// ================= Oberfläche =================
function coinDraw(){const e=$("coins");const t=IC("coin")+"<span>"+S.coins+"</span>";if(e._t!==t){e._t=t;e.innerHTML=t}}
function hpDraw(){let h="";for(let i=0;i<maxHp();i++)h+=i<F.hp?IC("rheart"):'<span style="opacity:.3">'+IC("rheart")+"</span>";$("hearts").innerHTML=h}
function trkDraw(){let h="";for(const m of misActive()){const p=Math.min(m.g,misProg(m));h+=`<div class="pan m">${IC(m.ic)}<div style="flex:1"><div>${m.n} <b>${p}/${m.g}</b></div><div class="bar"><i style="width:${p/m.g*100}%"></i></div></div></div>`}$("trk").innerHTML=h;coinDraw()}
let toastTO=0;function toast(t){const e=$("toast");e.textContent=t;e.style.opacity=1;clearTimeout(toastTO);toastTO=setTimeout(()=>e.style.opacity=0,2600)}
function openOv(html){mvP=null;mvSet(0);$("ovB").innerHTML=html;$("ov").classList.add("on");ovOpen=true;for(const k in IN)IN[k]=0}
function closeOv(){$("ov").classList.remove("on");ovOpen=false;last=performance.now()}
$("ovX").onclick=closeOv;$("ov").addEventListener("pointerdown",e=>{if(e.target===$("ov"))closeOv()});
$("act").addEventListener("pointerdown",e=>e.stopPropagation());
$("act").onclick=()=>{if(!nearB)return;const id=nearB.id;if(id==="brett")showMis();else if(id==="schule")showUps();else if(id==="laden")showHats();else if(id==="kinder")openOv(`<h2>${IC("rheart")} Kinderstube</h2><div class="sub">Hier wachsen die Kaulquappen auf. Drei sind ausgebüxt – sie warten irgendwo in der Wiese und im Wald. Lauf zu ihnen, dann folgen sie dir hierher.</div><div class="card"><div class="ic">${IC("rheart")}</div><div class="b"><div class="t">Zu Hause: ${Object.keys(S.tad).length} / 3</div></div></div>`);else if(id==="portal")showMap();else if(id==="heim")showHeim();else if(id==="schreiner")showSchreiner();else if(id==="pilz")showPilz();else if(id==="stern")showAlbum();else if(id==="boss")bossStart();else if(id==="race")raceStart(nearB.r)};
function showMis(){let h=`<h2>${IC("scroll")} Missionsbrett</h2><div class="sub">Drei Missionen sind gleichzeitig aktiv. Ist eine geschafft, rückt die nächste nach.</div>`;const act=misActive();
 for(const m of MIS){const done=S.mis[m.id],on=act.includes(m),p=Math.min(m.g,misProg(m));h+=`<div class="card ${done?"done":on?"":"lock"}"><div class="ic">${done?IC("okbox"):on?IC(m.ic):IC("lock")}</div><div class="b"><div class="t">${m.n}</div><div class="d">${on||done?m.d:"Noch gesperrt"}</div>${on?`<div class="prog"><i style="width:${p/m.g*100}%"></i></div>`:""}</div><div style="font-size:13px;white-space:nowrap">${m.r} ${IC("coin")}</div></div>`}openOv(h)}
function showUps(){let h=`<h2>${IC("leg")} Sprungschule</h2><div class="sub">Trainiere mit dem alten Sprungmeister – jede Stufe macht dich stärker.</div>`;
 for(const u of UPS){const l=U(u.id),mx=l>=u.max,c=mx?0:u.c[l];h+=`<div class="card"><div class="ic">${IC(u.ic)}</div><div class="b"><div class="t">${u.n} ${u.max>1?`<span style="opacity:.7">${l}/${u.max}</span>`:""}</div><div class="d">${u.d}</div></div>${mx?IC("okbox"):`<button class="buy ${S.coins>=c?"":"dis"}" data-u="${u.id}">${c} ${IC("coin")}</button>`}</div>`}
 openOv(h);$("ovB").querySelectorAll("[data-u]").forEach(b=>b.onclick=()=>{const u=UPS.find(o=>o.id===b.dataset.u),l=U(u.id),c=u.c[l];if(l>=u.max||S.coins<c)return;S.coins-=c;S.up[u.id]=l+1;if(u.id==="hp"){F.hp=maxHp();hpDraw()}sfx("level");save();coinDraw();showUps()})}
function showHats(){let h=`<h2>${IC("tophat")} Hutmacher</h2><div class="sub">Ein Frosch mit Stil! Gekaufte Hüte kannst du jederzeit wechseln.</div>`;
 for(const t of HATS){const own=S.hats[t.id],on=S.hat===t.id;h+=`<div class="card"><div class="ic">${IC(t.id==="feder"?"wing":t.id==="helm"?"medal":t.id==="krone"?"crown":t.id==="gaertner"?"blossom":t.id==="zylinder"?"tophat":t.id==="blume"?"blossom":t.id==="pirat"?"tophat":"sun")}</div><div class="b"><div class="t">${t.n}</div><div class="d">${t.only&&!own?"Belohnung: "+t.how:own?"Gehört dir":""}</div></div>${own?`<button class="buy" data-w="${t.id}">${on?"Absetzen":"Aufsetzen"}</button>`:t.only?IC("lock"):`<button class="buy ${S.coins>=t.c?"":"dis"}" data-h="${t.id}">${t.c} ${IC("coin")}</button>`}</div>`}
 openOv(h);const B=$("ovB");B.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{const t=HATS.find(o=>o.id===b.dataset.h);if(S.coins<t.c)return;S.coins-=t.c;S.hats[t.id]=1;S.hat=t.id;sfx("coin");save();coinDraw();showHats()});
 B.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{S.hat=S.hat===b.dataset.w?"":b.dataset.w;save();showHats()})}
const today=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
function showHeim(){const n=decoN(),can=S.day!==today();const gift=Math.round((25+n*20)*(1+Math.min(6,S.streak)*.15));
 let h=`<h2>${IC("frog")} Quaxis Hütte</h2><div class="sub">Dein Zuhause im Seerosendorf. Jedes Deko-Stück vom Schreiner macht es gemütlicher – und das tägliche Geschenk größer.</div>`;
 h+=`<div class="card ${can?"":"done"}"><div class="ic">${IC("gift")}</div><div class="b"><div class="t">Tägliches Geschenk</div><div class="d">${can?"Heute noch nicht abgeholt":"Komm morgen wieder!"} · Serie: ${S.streak} Tag${S.streak===1?"":"e"}</div></div>${can?`<button class="buy" id="hG">${gift} ${IC("coin")}</button>`:IC("okbox")}</div>`;
 h+=`<div class="card"><div class="ic">${IC("star")}</div><div class="b"><div class="t">Gemütlichkeit ${"★".repeat(n)}${"☆".repeat(DECO.length-n)}</div><div class="d">${n} von ${DECO.length} Deko-Stücken stehen im Dorf</div><div class="prog"><i style="width:${n/DECO.length*100}%"></i></div></div></div>`;
 openOv(h);const b=$("hG");if(b)b.onclick=()=>{const y=new Date(Date.now()-864e5),ys=y.getFullYear()+"-"+(y.getMonth()+1)+"-"+y.getDate();S.streak=S.day===ys?S.streak+1:1;S.day=today();S.coins+=gift;sfx("treasure");pop(F.x,F.y-40,"#ffd75a",30);floatTxt(F.x,F.y-70,"+"+gift);coinDraw();save();showHeim()}}
function showSchreiner(){let h=`<h2>${IC("hammer")} Schreinerei</h2><div class="sub">Meister Holzwurm baut alles für dein Zuhause. Was du kaufst, steht sofort im Seerosendorf.</div>`;
 for(const d of DECO){const own=S.deco[d.id];h+=`<div class="card ${own?"done":""}"><div class="ic">${IC(d.id==="statue"?"trophy":d.id==="brunnen"?"drops":d.id==="muehle"?"wind":d.id==="pilzl"?"shroom":d.id==="beet"?"blossom":d.id==="laterne"?"candle":d.id==="matte"?"moon":"tools")}</div><div class="b"><div class="t">${d.n}</div><div class="d">${own?"Steht im Dorf":"Macht die Hütte gemütlicher"}</div></div>${own?IC("okbox"):`<button class="buy ${S.coins>=d.c?"":"dis"}" data-d="${d.id}">${d.c} ${IC("coin")}</button>`}</div>`}
 openOv(h);$("ovB").querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{const d=DECO.find(o=>o.id===b.dataset.d);if(S.coins<d.c||S.deco[d.id])return;S.coins-=d.c;S.deco[d.id]=1;sfx("level");toast(d.n+" steht jetzt im Seerosendorf!");coinDraw();misCheck();save();showSchreiner()})}
function showPilz(){let h=`<h2>${IC("shroom")} Pilz-Händler</h2><div class="sub">Die alte Kröte Morchel braut Wundermittel aus Waldpilzen. Wirkt sofort nach dem Kauf.</div>`;
 for(const it of SHOP2){const full=it.id==="tee"&&(S.inv.tee|0)>=3;h+=`<div class="card"><div class="ic">${IC(it.ic)}</div><div class="b"><div class="t">${it.n}${it.id==="tee"?` <span style="opacity:.7">${S.inv.tee|0}/3</span>`:""}</div><div class="d">${it.d}</div></div>${full?IC("okbox"):`<button class="buy ${S.coins>=it.c?"":"dis"}" data-p="${it.id}">${it.c} ${IC("coin")}</button>`}</div>`}
 openOv(h);$("ovB").querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{const it=SHOP2.find(o=>o.id===b.dataset.p);if(S.coins<it.c)return;if(it.id==="tee"){if((S.inv.tee|0)>=3)return;S.inv.tee=(S.inv.tee|0)+1}else BUF[it.id]=(BUF[it.id]>0?BUF[it.id]:0)+60;S.coins-=it.c;S.mp.pilz=(S.mp.pilz|0)+1;for(const m of misActive())if(m.k==="pilz")S.mp[m.id]=(S.mp[m.id]|0)+1;sfx("coin");coinDraw();bufDraw();misCheck();save();showPilz()})}
function showAlbum(){const ks=Object.keys(FT).filter(k=>!FT[k].ev),got=ks.filter(k=>S.cnt[k]).length;let h=`<h2>${IC("planet")} Sternwarte · Fliegen-Album</h2><div class="sub">Professor Uhu sammelt jede Fliegenart. Seltene Arten leuchten und glitzern – halt die Augen offen! (${got}/${ks.length})</div>`;
 for(const k of ks){const f=FT[k],n=S.cnt[k]|0;const where=k==="regenbogen"?"überall, sehr selten":k==="mondmotte"?"Dunkelwald, selten":k==="wolkenfalter"?"Wolkengipfel, selten":k==="libelle"?"Blumenwiese & Klippen":k==="gluehw"?"Dunkelwald":k==="stern"?"Wolkengipfel":"überall";
  h+=`<div class="card ${n?"":"lock"}"><div class="ic"><svg viewBox="0 0 32 32" width="34" height="34"><ellipse cx="11" cy="11" rx="6" ry="3" fill="#e6f5ff" stroke="#2a1a0e" stroke-width="1.5" transform="rotate(-25 11 11)"/><ellipse cx="17" cy="17" rx="9" ry="6" fill="${n?f.c:"#555"}" stroke="#2a1a0e" stroke-width="2"/><circle cx="25" cy="16" r="3" fill="#b02a2a"/></svg></div><div class="b"><div class="t">${n||!f.rare?f.n:"???"}${f.rare?" ✨":""}</div><div class="d">${n?"Gefangen: "+n+" · Wert "+f.v:"Noch nicht gefangen"} · ${where}</div></div></div>`}
 openOv(h)}
function showMap(){let h=`<h2>${IC("globe")} Karte</h2><canvas id="mapc" width="1000" height="360"></canvas><div class="sub" style="margin-top:8px">Entdeckte Portale – tippe zum Reisen:</div><div class="trav">`;
 for(const p of PORT)h+=S.por[p.id]?`<button class="buy" data-p="${p.id}">${IC("swirl")} ${p.n}</button>`:`<button class="buy dis">${IC("lock")} ???</button>`;h+="</div>";openOv(h);
 const c=$("mapc"),x=c.getContext("2d");const ys=PROF.map(p=>p[1]),miny=Math.min(...ys,TOPY-400),maxy=Math.max(...ys)+60;const mx=v=>v/WL*1000,my=v=>20+(v-miny)/(maxy-miny)*300;
 x.fillStyle="#bfe6ff";x.fillRect(0,0,1000,360);for(const z of ZONES){x.fillStyle=hexA(z.pal.st,.35);x.fillRect(mx(z.x0),0,mx(z.x1)-mx(z.x0),360);x.fillStyle="#2a1a0e";x.font="600 17px Fredoka";x.textAlign="center";x.fillText(z.n,mx((z.x0+z.x1)/2),ZONES.indexOf(z)%2?50:28)}
 x.beginPath();x.moveTo(0,360);for(let i=0;i<N;i+=4)x.lineTo(mx(i*STEP),my(GH[i]));x.lineTo(1000,360);x.closePath();x.fillStyle="#6fae4a";x.fill();x.lineWidth=3;x.strokeStyle=INK;x.stroke();
 for(const w of WATER){x.fillStyle="#4aa8d8";x.fillRect(mx(w.x0),my(w.y),mx(w.x1)-mx(w.x0),8)}
 for(const b of BLD){x.fillStyle="#e9c07a";x.fillRect(mx(b.x)-6,my(gy(b.x))-22,12,12);x.strokeRect(mx(b.x)-6,my(gy(b.x))-22,12,12)}
 for(const r of RACES){const fx=mx(r.x0),fy=my(gy(r.x0));x.strokeStyle=INK;x.lineWidth=2.5;x.beginPath();x.moveTo(fx,fy);x.lineTo(fx,fy-30);x.stroke();x.fillStyle=MEDC[(S.tt[r.id]||{}).m|0]==="#888"?"#e2463c":MEDC[S.tt[r.id].m];x.fillRect(fx,fy-30,14,9);x.strokeRect(fx,fy-30,14,9)}
 {const bx=mx(ARENA.spot),by=my(gy(ARENA.spot))-26;x.fillStyle=S.bw?"#8be06a":"#fff";x.beginPath();x.arc(bx,by,9,0,TAU);x.fill();x.lineWidth=2.5;x.stroke();x.fillStyle="#e8562a";x.beginPath();x.moveTo(bx+4,by-2);x.lineTo(bx+16,by+2);x.lineTo(bx+4,by+3);x.fill()}
 for(const p of PORT){x.fillStyle=S.por[p.id]?"#8cdcff":"#555";x.beginPath();x.arc(mx(p.x),my(gy(p.x))-12,8,0,TAU);x.fill();x.stroke()}
 for(const m of misActive()){let tx=null;if(m.k==="libelle"||m.k==="ring")tx=4500;if(m.k==="gluehw")tx=7500;if(m.k==="top")tx=10900;if(m.k==="stern"||m.k==="nest")tx=12500;if(m.k==="tad")tx=TAD.find(t=>!S.tad[t.id])?.fx;if(m.k==="medal")tx=RACES[0].x0;if(m.k==="boss")tx=ARENA.spot;if(m.k==="gold3")tx=(RACES.find(r=>((S.tt[r.id]||{}).m|0)<3)||RACES[0]).x0;if(tx){x.fillStyle="#ffd75a";x.beginPath();x.arc(mx(tx),my(gy(tx))-30,9,0,TAU);x.fill();x.stroke()}}
 x.fillStyle="#ff86a8";x.beginPath();x.arc(mx(F.x),my(F.y)-14,11,0,TAU);x.fill();x.stroke();x.fillStyle="#fff";x.font="700 14px Fredoka";x.fillText("Q",mx(F.x),my(F.y)-9);
 $("ovB").querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{const p=PORT.find(o=>o.id===b.dataset.p);if(BOSS.on)bossEnd(false);if(RACE.on)raceStop("Rennen abgebrochen.");F.x=p.x+70;F.y=gy(F.x);F.vx=F.vy=0;F.swing=null;F.tng=null;camX=F.x-VW/2;camY=F.y-VH*.6;sfx("treasure");closeOv();pop(F.x,F.y-30,"#8cdcff",30)})}
function showMenu(){openOv(`<h2>${IC("menu")} Menü</h2><div class="sub">Fliegen gefangen: <b>${S.flies}</b> · Missionen: <b>${Object.keys(S.mis).length}/${MIS.length}</b> · Goldfliegen: <b>${Object.keys(S.gold).length}/${GOLD.length}</b></div>
 <div class="card"><div class="ic">${IC("news")}</div><div class="b"><div class="t">Neuigkeiten</div><div class="d">Was ist neu im Spiel?</div></div><button class="buy" id="oN">Ansehen${window.QXNEWS&&QXNEWS.unseen()?" ("+QXNEWS.unseen()+")":""}</button></div>
 <div class="card"><div class="ic">${IC("sound")}</div><div class="b"><div class="t">Töne</div></div><button class="buy" id="oS">${S.snd?"An":"Aus"}</button></div>
 <div class="card"><div class="ic">${IC("bell")}</div><div class="b"><div class="t">Musik</div></div><button class="buy" id="oM">${S.mus?"An":"Aus"}</button></div>
 <div class="card"><div class="ic">${IC("fly")}</div><div class="b"><div class="t">Zur Fliegenjagd</div><div class="d">Das große Berg-Spiel</div></div><button class="buy" id="oJ">Los</button></div>
 <div class="card"><div class="ic">${IC("save")}</div><div class="b"><div class="t">Spielstand-Link</div><div class="d">Kopieren und gut aufheben (z. B. als Notiz). Damit holst du deinen Fortschritt auf jedem Gerät zurück.</div></div><button class="buy" id="oL">Kopieren</button></div>
 <div class="card"><div class="ic">${IC("key")}</div><div class="b"><div class="t">Link einfügen</div><div class="d">Einen gesicherten Spielstand wiederherstellen</div></div><button class="buy" id="oI">Einfügen</button></div>
 <div class="card"><div class="ic">${IC("pin")}</div><div class="b"><div class="t">Zum letzten Kontrollpunkt</div><div class="d">Falls du feststeckst</div></div><button class="buy" id="oR">Zurück</button></div>`);
 $("oN").onclick=()=>{closeOv();if(window.QXNEWS){ovOpen=true;mvSet();QXNEWS.open(()=>{ovOpen=false;last=performance.now()})}};$("oS").onclick=()=>{S.snd=S.snd?0:1;ac();window.QXA&&QXA.setSfx(!!S.snd);save();showMenu()};$("oM").onclick=()=>{S.mus=S.mus?0:1;ac();if(window.QXA){QXA.setMusic(!!S.mus);if(S.mus)QXA.play()}save();showMenu()};$("oJ").onclick=()=>{save();location.href="../jagd/"};$("oR").onclick=()=>{closeOv();respawn()};$("oL").onclick=async()=>{const l=saveLink();S.lsv=Date.now();save();try{await navigator.clipboard.writeText(l);toast("Spielstand-Link kopiert – gut aufheben!")}catch(e){prompt("Diesen Link kopieren und aufheben:",l)}};
 $("oI").onclick=()=>{const t=prompt("Spielstand-Link hier einfügen:");if(!t)return;const m=/qw=([A-Za-z0-9_-]+)/.exec(t);try{const o=m&&dec(m[1]);if(!okSave(o))throw 0;if(!confirm("Spielstand mit "+o.flies+" Fliegen und "+o.coins+" Münzen übernehmen? Der jetzige wird ersetzt."))return;localStorage.setItem(KEY,JSON.stringify(o));localStorage.setItem(KEY+"_b",JSON.stringify(o));location.reload()}catch(e){toast("Dieser Link ist leider kein gültiger Spielstand.")}}}
$("bMap").onclick=showMap;$("bMenu").onclick=showMenu;
$("bMap").innerHTML=IC("globe");$("bMenu").innerHTML=IC("menu");$("bJ").innerHTML=IC("leg");$("bT").innerHTML=IC("tongue");
// Start
$("tPlay").onclick=()=>{ac();try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}$("title").style.display="none";document.body.classList.remove("intro");started=true;last=performance.now();if(window.QXA){QXA.pool&&QXA.pool(ZMUS[zoneAt(F.x).id]);if(S.mus)QXA.play()}if(!S.seen){S.seen=1;setTimeout(()=>toast("Geh zum Missionsbrett im Dorf – dort warten deine ersten Aufgaben!"),900);save()}};
$("tJagd").onclick=()=>{location.href="../jagd/"};
camX=F.x-VW/2;camY=F.y-VH*.6;coinDraw();hpDraw();trkDraw();if(window.QXNEWS)QXNEWS.mount($("tNews"));
addEventListener("pagehide",save);document.addEventListener("visibilitychange",()=>{if(document.hidden)save()});setInterval(()=>{if(started)save()},10000);
if(started===false&&Date.now()-(S.lsvR||0)>7*864e5&&(S.flies|0)>30){S.lsvR=Date.now();setTimeout(()=>toast("Tipp: Sichere deinen Fortschritt im Menü mit „Spielstand-Link“."),4000)}
requestAnimationFrame(loop);
window.QW={S,F,step,PLAT,FLY,MIS,misCheck,gy,respawn,showMap,EV,evStart,BOSS,bossStart,RACE,RACES,raceStart,ARENA,IN};
})();
