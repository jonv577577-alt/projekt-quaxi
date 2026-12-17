/* Quaxi – eigenes Symbol-Set „Teich-Kladde“
   Alle Symbole sind von Hand gebaut: Tusche-Kontur (.o), Glanzlicht (.h), Schatten (.s).
   ic(name) liefert ein SVG, QXI.deco(el) tauscht Emojis in Texten gegen die eigenen Symbole. */
(function(){
const C={gold:"#ffc93c",gold2:"#f09a1e",leaf:"#74c94e",leaf2:"#3f8f2e",sky:"#7fd0ff",sky2:"#3a8ee0",pink:"#ff86a8",pink2:"#e0466e",red:"#ee4b4b",red2:"#b52a33",pur:"#b088ff",pur2:"#7346d8",cream:"#fff2d2",gray:"#b9c2cc",gray2:"#7d8894",brown:"#a7683a",brown2:"#6e4022",dark:"#3b2c22",ink:"#2a1a0e",org:"#ff9a3c",teal:"#4fd8c4",white:"#ffffff",ice:"#d8f3ff"};
const P=(d,f)=>`<path class="o" d="${d}" fill="${C[f]||f||"none"}"/>`;
const H=d=>`<path class="h" d="${d}"/>`;
const S=d=>`<path class="s" d="${d}"/>`;
const L=d=>`<path class="l" d="${d}"/>`;
const Ci=(x,y,r,f)=>`<circle class="o" cx="${x}" cy="${y}" r="${r}" fill="${C[f]||f}"/>`;
const El=(x,y,rx,ry,f,rot)=>`<ellipse class="o" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${C[f]||f}"${rot?` transform="rotate(${rot} ${x} ${y})"`:""}/>`;
const Dot=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${C[f]||f}"/>`;
const star=(cx,cy,R,r,n,rot)=>{let d="";for(let i=0;i<n*2;i++){const a=(rot||-90)*Math.PI/180+i*Math.PI/n,rr=i%2?r:R;d+=(i?"L":"M")+(cx+Math.cos(a)*rr).toFixed(1)+" "+(cy+Math.sin(a)*rr).toFixed(1)}return d+"Z"};
const spark=(x,y,s)=>P(`M${x} ${y-s}Q${x+s*.18} ${y-s*.18} ${x+s} ${y}Q${x+s*.18} ${y+s*.18} ${x} ${y+s}Q${x-s*.18} ${y+s*.18} ${x-s} ${y}Q${x-s*.18} ${y-s*.18} ${x} ${y-s}Z`,"gold");
const heart=f=>P("M16 27C7 20 4 15.5 4 11.5 4 8 6.7 5.5 10 5.5c2.6 0 4.6 1.6 6 3.8 1.4-2.2 3.4-3.8 6-3.8 3.3 0 6 2.5 6 6 0 4-3 8.5-12 15.5Z",f)+H("M8 10.5c.3-1.6 1.4-2.6 2.8-2.8");
const fly=(c1)=>El(9,12,6,3.2,"ice",-25)+El(9,20,6,3.2,"ice",25)+L("M6 12.5l6 1.5M6 19.5l6-1.5")+El(17,16,8,5,c1||"dark")+Ci(25,16,4.2,"dark")+Ci(26.5,13.5,2.2,"red")+Ci(26.5,18.5,2.2,"red")+H("M13 13.5c1.5-1 3.5-1.3 5-1");
const I={
coin:Ci(16,16,12,"gold")+`<circle cx="16" cy="16" r="8.6" fill="none" stroke="${C.gold2}" stroke-width="1.8"/>`+`<path d="M10 20.5c0-4 2.6-6.2 6-6.2s6 2.2 6 6.2Z" fill="${C.gold2}"/><circle cx="12.6" cy="13.6" r="2.1" fill="${C.gold2}"/><circle cx="19.4" cy="13.6" r="2.1" fill="${C.gold2}"/>`+H("M8.5 12a8.5 8.5 0 0 1 5-5"),
save:P("M6 5h16l4 4v17a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1Z","sky2")+P("M10 5h10v7H10Z","gray")+P("M15.5 6.5h2.5v4h-2.5Z","dark")+P("M9 17h14v10H9Z","cream")+L("M12 20.5h8M12 23.5h6")+H("M8 9v5"),
crown:P("M4 24 3 9l7 6 6-9 6 9 7-6-1 15Z","gold")+P("M4 24h24v3.5H4Z","gold2")+Ci(16,19,2.2,"red")+Ci(9.5,20,1.6,"sky")+Ci(22.5,20,1.6,"sky")+H("M7 13.5l.6 6"),
fly:fly(),
diam2:P("M16 2 29 16 16 30 3 16Z","sky")+P("M16 7 24 16 16 25 8 16Z","sky2")+P("M16 11 20 16 16 21 12 16Z","ice")+L("M16 2v5M29 16h-5M16 30v-5M3 16h5")+H("M8 13l5-6"),
gem:P("M9 5h14l6 8-13 15L3 13Z","teal")+L("M3 13h26M9 5l4 8 3 15M23 5l-4 8-3 15M13 13l3-8 3 8")+H("M7 11l2.5-3"),
mount:P("M2 27 12 8l5 8 3-4 10 15Z","#8aa0b4")+P("M12 8l-3.5 6.5 2-1 1.5 2 1.5-2 2 1.5Z","white")+P("M20 12l-1.8 2.4 1.8.6 1.6-1Z","white")+S("M17 16l3-4 10 15H22Z"),
lock:P("M10 14v-4a6 6 0 0 1 12 0v4","none")+`<path d="M10 14v-4a6 6 0 0 1 12 0v4" fill="none" stroke="${C.gray}" stroke-width="2.4"/>`+P("M6 14h20v13H6Z","gold")+Ci(16,19.5,2.2,"dark")+P("M15.2 20.5h1.6l.6 3.5h-2.8Z","dark")+H("M8.5 16.5v5"),
x:`<path d="M8 8l16 16M24 8 8 24" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/><path d="M8 8l16 16M24 8 8 24" stroke="${C.cream}" stroke-width="1.6" stroke-linecap="round"/>`,
check:`<path d="M5 17l7 7L27 8" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 17l7 7L27 8" fill="none" stroke="${C.leaf}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
sparkles:spark(13,17,9)+spark(24.5,7.5,4.5)+spark(25,24,3.5),
bolt:P("M18 2 6 18h8l-3 12 15-18h-9Z","gold")+H("M15 6l-5 8"),
trophy:P("M9 4h14v7a7 7 0 0 1-14 0Z","gold")+P("M9 6H5c0 5 2 7 4.6 7.5M23 6h4c0 5-2 7-4.6 7.5","none")+P("M14 18h4v4h-4Z","gold2")+P("M10 22h12v5H10Z","brown")+H("M12 6.5v4.5"),
globe:Ci(16,16,12,"sky")+P("M9 8c3 1 4 4 2 6s1 5 4 4 2 4-1 7c-2 0-4-1-6-3-3-3-3-8 1-14ZM20 6c2 2 5 2 6 5-1 2-3 1-4 3s2 3 3 4c-1 3-3 5-5 6","leaf")+H("M8 11a9 9 0 0 1 4-4"),
tongue:P("M5 10c3 4 19 4 22 0","none")+P("M11 12h10v8a5 5 0 0 1-10 0Z","pink")+L("M16 13v6")+H("M13 15v3"),
medal:P("M9 3h5l3 8-4 2ZM23 3h-5l-3 8 4 2Z","sky2")+Ci(16,20,8,"gold")+P(star(16,20,4.8,2.2,5),"gold2")+H("M11 17a5.5 5.5 0 0 1 3-3"),
shop:P("M5 14h22v13H5Z","cream")+P("M4 8h24l1 6c-1.5 2-3.5 2-5 0-1.5 2-3.5 2-5 0-1.5 2-3.5 2-5 0-1.5 2-3.5 2-5 0-1.5 2-3.5 2-5 0Z","red")+P("M8.8 8l-.8 6M15.6 8l-.2 6M22.2 8l.8 6","none")+P("M3 6h26v2H3Z","brown")+P("M13 19h6v8h-6Z","brown")+P("M7 18h4v4H7ZM21 18h4v4h-4Z","sky"),
glowstar:L("M16 2v3M16 27v3M2 16h3M27 16h3M6 6l2 2M24 24l2 2M26 6l-2 2M8 24l-2 2")+P(star(16,16,10,4.6,5),"gold")+H("M13 11l1.5-3"),
star:P(star(16,17,13,6,5),"gold")+H("M12 12l2.4-5"),
bag:P("M10 10c-5 4-7 10-5 14 2 4 6 5 11 5s9-1 11-5c2-4 0-10-5-14Z","brown")+P("M10 10c-1-3-1-6 1-7l2.5 2 2.5-2 2.5 2 2.5-2c2 1 2 4 1 7Z","#c48a50")+`<path d="M9.5 10.5h13" stroke="${C.ink}" stroke-width="3.6" stroke-linecap="round"/><path d="M9.5 10.5h13" stroke="${C.gold}" stroke-width="1.6" stroke-linecap="round"/>`+El(16,20,3.6,2.4,"dark")+El(13,18.5,2.6,1.2,"ice",-25)+El(19,18.5,2.6,1.2,"ice",25)+H("M8.5 16c-1 3-1 5 0 7"),
key:Ci(9,16,6,"gold")+Ci(9,16,2,"cream")+P("M15 14.5h14v3h-3v4h-3v-4h-2v3h-3v-3h-3Z","gold")+H("M5.5 13a4 4 0 0 1 2.5-2.5"),
sound:P("M4 12h5l7-6v20l-7-6H4Z","cream")+L("M20 11c2 2 2 8 0 10M23.5 8c4 4 4 12 0 16"),
shirt:P("M11 4 4 8l3 6 3-2v15h12V12l3 2 3-6-7-4c-1 2-3 3-5 3s-4-1-5-3Z","sky")+H("M13 15v8")+L("M14 20h4"),
mosq:El(10,13,6,2.2,"ice",-30)+El(10,19,6,2.2,"ice",30)+El(18,16,7,3,"brown")+Ci(25,16,3,"brown2")+L("M27.5 16H31M15 18l-3 7M18 18l0 8M21 18l3 7M15 14l-3-7M18 14v-8M21 14l3-7"),
rainbow:`<path d="M3 25a13 13 0 0 1 26 0" fill="none" stroke="${C.ink}" stroke-width="11"/><path d="M3 25a13 13 0 0 1 26 0" fill="none" stroke="${C.red}" stroke-width="8"/><path d="M6.5 25a9.5 9.5 0 0 1 19 0" fill="none" stroke="${C.gold}" stroke-width="3"/><path d="M9.5 25a6.5 6.5 0 0 1 13 0" fill="none" stroke="${C.leaf}" stroke-width="3"/><path d="M12.4 25a3.6 3.6 0 0 1 7.2 0" fill="none" stroke="${C.sky2}" stroke-width="3"/>`+El(5,26,4,2.4,"white")+El(27,26,4,2.4,"white"),
fire:P("M16 3c1 5 8 8 8 15a8 8 0 0 1-16 0c0-4 2-6 4-8 0 3 1 5 3 5-1-4-1-8 1-12Z","org")+P("M16 16c3 2 4 4 4 6a4 4 0 0 1-8 0c0-2 2-3 3-5 0 1 .5 2 1.5 2Z","gold")+H("M11 19c0-2 1-3 2-4.5"),
comet:P("M3 4c6 3 12 6 17 10l-5 5C11 14 7 9 3 4Z","sky")+P("M7 3c5 4 10 7 14 10","none")+Ci(21,21,7,"gold")+H("M17.5 18.5a4 4 0 0 1 2.5-2.5"),
robot:P("M16 3v4","none")+Ci(16,3.5,1.8,"red")+P("M6 8h20v15a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3Z","gray")+Ci(11.5,14.5,3.2,"sky")+Ci(20.5,14.5,3.2,"sky")+P("M11 21h10","none")+L("M11 21h10M14 21v2M18 21v2")+P("M3 13h3v6H3ZM26 13h3v6h-3Z","gray2")+H("M8.5 10.5v8"),
boom:P(star(16,16,14,7,9,-80),"org")+P(star(16,16,8,4,7),"gold")+H("M11 12l2-1.5"),
swirl:L("M16 16c0-2 3-2 3 0 0 4-6 4-6 0 0-6 9-6 9 0 0 8-12 8-12 0 0-10 15-10 15 0")+`<path d="M16 16c0-2 3-2 3 0 0 4-6 4-6 0 0-6 9-6 9 0 0 8-12 8-12 0 0-10 15-10 15 0" fill="none" stroke="${C.pur}" stroke-width="1.4" stroke-linecap="round"/>`,
moon:P("M20 4a12 12 0 1 0 8 19A10 10 0 0 1 20 4Z","gold")+Dot(12,14,1.6,"gold2")+Dot(15,21,1.2,"gold2")+H("M9 11a8 8 0 0 1 4-4"),
peach:P("M16 8c-7 0-12 5-12 11 0 6 5 10 12 10s12-4 12-10c0-6-5-11-12-11Z","#ffab7a")+P("M16 9c-1 4-1 14 0 20","none")+L("M16 9.5c-1.5 5-1.5 13 0 19")+P("M16 8c1-3 4-5 8-5-1 4-4 6-8 5Z","leaf")+H("M8 15a7 7 0 0 1 4-3.5"),
nmoon:Ci(16,16,12,"#3a3550")+Ci(11,12,2.6,"#2a2640")+Ci(20,20,3.4,"#2a2640")+Ci(19,10,1.6,"#2a2640")+`<path d="M8 22a11 11 0 0 1 0-12" fill="none" stroke="#8a84b8" stroke-width="1.6" stroke-linecap="round"/>`,
lemon:P("M5 17c0-6 5-10 11-10s11 4 11 10c0 5-5 9-11 9S5 22 5 17Z","gold")+P("M3 17c1-1 2-1 2-1M27 16c1 0 2 1 2 1","none")+L("M3 17h2M27 16.5h2")+P("M16 7c1-2 3-4 6-4-1 3-3 4-6 4Z","leaf")+H("M9 13a8 8 0 0 1 5-3")+Dot(20,19,.8,"gold2")+Dot(13,21,.8,"gold2"),
cookie:Ci(16,16,12,"#e0a75e")+P("M9 10a10 10 0 0 1 6-4","none")+H("M9 11a9 9 0 0 1 5-4")+Dot(11,14,1.8,"#5a3418")+Dot(19,12,1.6,"#5a3418")+Dot(15,20,2,"#5a3418")+Dot(21,19,1.4,"#5a3418")+Dot(10,21,1.2,"#5a3418"),
tophat:P("M9 5h14v15H9Z","dark")+P("M9 15h14v4H9Z","red")+P("M3 22c4-3 22-3 26 0-4 3-22 3-26 0Z","dark")+H("M12 7v6"),
palette:P("M16 4C8 4 3 10 3 16s5 11 11 11c2 0 3-1 3-3s-2-3 0-5 6 1 9-2 3-12-10-13Z","cream")+Ci(9,15,2.3,"red")+Ci(12,9,2.3,"gold")+Ci(19,8.5,2.3,"leaf")+Ci(24,13,2.3,"sky2")+Ci(10.5,21.5,2.3,"pur"),
gift:P("M5 13h22v14H5Z","red")+P("M3 9h26v5H3Z","red2")+P("M14 9h4v18h-4Z","gold")+P("M16 9c-3-6-9-5-7-1 1 1 4 1 7 1ZM16 9c3-6 9-5 7-1-1 1-4 1-7 1Z","gold")+H("M7 16v7"),
snow:`<g stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round"><path d="M16 3v26M5 9.5l22 13M27 9.5l-22 13"/></g><g stroke="${C.ice}" stroke-width="2" stroke-linecap="round"><path d="M16 3v26M5 9.5l22 13M27 9.5l-22 13"/></g>`+L("M13 5l3 3 3-3M13 27l3-3 3 3"),
tools:P("M6 26 20 12","none")+`<path d="M7 26 21 12M25 26 11 12" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><path d="M7 26 21 12M25 26 11 12" stroke="${C.brown}" stroke-width="2.4" stroke-linecap="round"/>`+P("M15 9c2-3 7-5 11-4-2 1-4 3-5 6Z","gray")+P("M7 6h7l2 4-3 3-6-3Z","gray"),
scale:P("M16 4v22","none")+L("M16 4v22M5 9h22")+P("M10 27h12v2H10Z","brown")+P("M5 9 1.5 18h7Z","none")+P("M1.5 18a3.5 3 0 0 0 7 0Z","gold")+P("M27 9l-3.5 9h7Z","none")+P("M23.5 18a3.5 3 0 0 0 7 0Z","gold")+Ci(16,4.5,2.2,"gold"),
gear:P(star(16,16,13,10,8,-90).replace(/L/g," L"),"gray")+Ci(16,16,4.5,"cream")+H("M8 11a9 9 0 0 1 3-3"),
menu:L("M6 9h20M6 16h20M6 23h14"),
quest:P("M16 3a11 10 0 0 1 11 10c0 5-4 8-8 9l-3 6-1-6C9 21 5 18 5 13A11 10 0 0 1 16 3Z","sky")+`<text x="16" y="18" text-anchor="middle" font-size="13" font-weight="900" font-family="Nunito,system-ui" fill="${C.ink}">?</text>`,
dragon:P("M5 22c0-8 5-15 13-15 4 0 7 2 8 4l3 2-3 2c0 3-2 6-6 7H9Z","leaf")+P("M10 9 8 3l5 4ZM16 7l1-5 3 5Z","gold")+Ci(20,12,1.8,"gold")+L("M22 18h-4")+P("M5 22h17v3H5Z","leaf2"),
gheart:heart("leaf"),pheart:heart("pur"),rheart:heart("red"),
bfly:P("M16 9c-3-6-12-6-12 1 0 5 6 6 12 6ZM16 9c3-6 12-6 12 1 0 5-6 6-12 6Z","org")+P("M16 16c-4 0-9 1-9 5s5 4 9-1ZM16 16c4 0 9 1 9 5s-5 4-9-1Z","pink")+El(16,15.5,1.6,7,"dark")+L("M15 8l-2-4M17 8l2-4"),
volcano:P("M3 28 11 11h10l8 17Z","brown")+P("M11 11c2 2 3 0 5 2s3-1 5-2l-2-3h-6Z","org")+P("M14 8c-1-3 2-5 5-4 2-2 6 0 5 3","cream")+S("M16 13l13 15h-8Z"),
diam:P("M16 3 28 16 16 29 4 16Z","sky2")+P("M16 3v26M4 16h24","none")+L("M16 8l7 8-7 8-7-8Z")+H("M9 13l3.5-4"),
cloud:P("M8 25a6 6 0 0 1 0-12 8 8 0 0 1 15-2 6 6 0 0 1 2 14Z","white")+H("M9 17a3 3 0 0 1 2-2")+S("M8 25h17a6 6 0 0 0 4-3c-3 1-6 1-21 1Z"),
shoot:L("M3 26l12-12M7 28l9-9")+`<path d="M3 26l12-12M7 28l9-9" stroke="${C.sky}" stroke-width="1" stroke-linecap="round"/>`+P(star(21,11,9,4,5),"gold"),
magnet:P("M6 6h6v11a4 4 0 0 0 8 0V6h6v11a10 10 0 0 1-20 0Z","red")+P("M6 6h6v5H6ZM20 6h6v5h-6Z","gray")+H("M8.5 14v3"),
frog:El(16,19,12,8.5,"leaf")+Ci(9.5,10.5,5,"leaf")+Ci(22.5,10.5,5,"leaf")+Ci(9.5,10,3,"white")+Ci(22.5,10,3,"white")+Dot(10,10.5,1.6,"ink")+Dot(23,10.5,1.6,"ink")+L("M9 20c4 4 10 4 14 0")+El(16,24,6,2.4,"#d8f0a8")+Dot(6.5,18,1.3,"pink")+Dot(25.5,18,1.3,"pink"),
okbox:P("M4 6a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z","leaf")+`<path d="M9 16l5 5 9-10" fill="none" stroke="${C.white}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`,
wing:P("M5 25C4 14 12 5 27 4c-2 4-4 6-7 7 3 0 5 0 6 1-2 3-5 5-8 5 2 1 4 1 5 2-4 4-10 6-18 6Z","white")+L("M9 21c4-5 9-10 15-14M12 22c4-2 7-4 9-5")+H("M8 19c1-4 4-8 8-10"),
party:P("M4 28 10 10l12 12Z","gold")+L("M8 16l4 9M11 12l6 11")+Ci(21,7,1.8,"pink")+Ci(26,13,1.8,"sky")+Ci(15,5,1.4,"leaf")+L("M18 4c1 2 0 3 1 5M24 8c2 0 3 1 4 0M22 16c2-1 3 0 5-1"),
galaxy:Ci(16,16,13,"#3a2a7a")+`<path d="M16 16c3-1 4 3 1 4-5 2-8-4-4-8 6-5 14 1 12 7-3 8-15 9-19 1" fill="none" stroke="${C.pur}" stroke-width="2.4" stroke-linecap="round"/>`+Dot(9,9,1,"white")+Dot(24,22,1.2,"white")+Dot(22,8,.8,"white")+Dot(16,16,2,"white"),
watch:P("M13 2h6v3h-6Z","gray")+Ci(16,18,11,"cream")+L("M16 18V11M16 18l5 3")+P("M24 7l2-2 2 2-2 2Z","gray")+Dot(16,18,1.6,"red"),
cart:L("M2 5h4l4 15h15l3-11H8")+P("M8.5 9H28l-3 11H10Z","sky")+Ci(12,25,2.4,"dark")+Ci(23,25,2.4,"dark"),
herb:P("M16 29V12","none")+L("M16 29V8")+P("M16 20c-6 0-10-4-10-9 6 0 10 4 10 9ZM16 15c6 0 10-4 10-9-6 0-10 4-10 9Z","leaf")+P("M16 9c-2-2-2-5 0-7 2 2 2 5 0 7Z","leaf2"),
tree:S("M7 28.5c3 1.5 15 1.5 18 0")+P("M14 17h4l.6 9c1.2.6 2.6 1.4 3.4 2.4H10c.8-1 2.2-1.8 3.4-2.4Z","brown")+L("M15.3 20.5v4.5M16.8 19v3")+P("M16 3.2c3.4 0 6 2.2 6.6 5 3 .4 5.4 2.8 5.4 6 0 3.4-2.8 6-6.2 6-1 1.4-3.2 2.4-5.8 2.4s-4.8-1-5.8-2.4C6.8 20.2 4 17.6 4 14.2c0-3.2 2.4-5.6 5.4-6 .6-2.8 3.2-5 6.6-5Z","leaf")+P("M9.5 15.5c1.5 2.4 4 3.6 6.5 3.6s5-1.2 6.5-3.6c1.8 1 4 .6 5.2-.8-.6 3-3 5.3-6 5.3-1 1.4-3.2 2.4-5.7 2.4s-4.7-1-5.7-2.4c-3 0-5.4-2.3-6-5.3 1.2 1.4 3.4 1.8 5.2.8Z","leaf2")+L("M11 11.5c1.4 1.2 3.2 1.6 5 1M18.5 9.5c1.2.6 2 1.6 2.4 2.8")+Ci(9.5,12.5,1.6,"red")+Ci(21.5,15.5,1.6,"red")+Ci(17,7.6,1.4,"red")+H("M9 8.6a5 5 0 0 1 4.4-3.4M6.6 12.5a3.6 3.6 0 0 1 1.6-2.4"),
bulb:P("M16 3a9 9 0 0 1 5 16.5V22H11v-2.5A9 9 0 0 1 16 3Z","gold")+P("M11 22h10v3H11Z","gray")+P("M12 25h8l-1 3h-6Z","gray2")+H("M11 9a5 5 0 0 1 3-3"),
blossom:[0,72,144,216,288].map(a=>El(16+Math.cos(a*Math.PI/180-1.57)*7,16+Math.sin(a*Math.PI/180-1.57)*7,5,6.5,"#ffc2d6",a)).join("")+Ci(16,16,4,"gold"),
bee:El(9,10,5,4,"ice",-20)+El(16,9,5,4,"ice",20)+El(15,18,10,7,"gold")+P("M11 11.5c-1 4-1 9 0 13M16 11c-1 5-1 9 0 14","none")+`<path d="M11 12c-1 4-1 8 0 12M16.5 11.2c-1 5-1 9 0 13.6" stroke="${C.ink}" stroke-width="3"/>`+Ci(25,18,3.2,"dark")+L("M5 18H2"),
phoenix:P("M3 22c6 0 9-4 10-9 2 6 6 9 14 9-4 3-9 5-13 4-4 2-8 0-11-4Z","org")+P("M13 13c0-4 2-7 5-8 0 3 1 5 3 6l-4 1Z","red")+P("M8 22c2 2 4 5 3 8M14 26c1 2 2 3 1 5","gold")+Ci(17,8.5,1,"ink"),
purdot:Ci(16,16,11,"pur")+H("M10 12a7 7 0 0 1 4-4"),
orgdot:Ci(16,16,11,"org")+H("M10 12a7 7 0 0 1 4-4"),
mouth:El(16,16,13,11,"leaf")+El(16,19,8,6.5,"pink2")+El(16,22,5,2.6,"pink")+Dot(10,9,1.6,"ink")+Dot(22,9,1.6,"ink"),
leg:P("M8 4c4 0 7 3 7 7l1 8c4-1 8 0 11 3l-2 2c-2-1-5-2-7-1l3 4h-3l-3-3-1 4h-3l1-6c-4-2-6-6-6-10 0-5 1-8 2-8Z","leaf")+H("M10 8c1 2 2 5 2 8"),
brain:P("M16 6c-2-3-8-3-9 1-4 0-5 5-3 7-2 3 0 7 3 7 1 4 7 5 9 2 2 3 8 2 9-2 3 0 5-4 3-7 2-2 1-7-3-7-1-4-7-4-9-1Z","pink")+L("M16 6v19M10 11c2 0 3 2 3 4M22 11c-2 0-3 2-3 4M9 18c2-1 4 0 4 2M23 18c-2-1-4 0-4 2"),
specs:Ci(9,17,6,"sky")+Ci(23,17,6,"sky")+L("M15 16c.6-1.4 1.4-1.4 2 0M3 15l-1-4M29 15l1-4")+H("M6 14a3 3 0 0 1 2-2M20 14a3 3 0 0 1 2-2"),
sun:L("M16 1v4M16 27v4M1 16h4M27 16h4M5 5l3 3M24 24l3 3M27 5l-3 3M8 24l-3 3")+Ci(16,16,8.5,"gold")+H("M11 13a5.5 5.5 0 0 1 3-3"),
shades:P("M3 12h26v3c-1 0-1.5 1-2 4-1 4-9 4-10 0-.5-2-1.5-3-2-3s-1.5 1-2 3c-1 4-9 4-10 0-.5-3-1-4-2-4Z","dark")+H("M7 15l2 2M20 15l2 2"),
horn:P("M16 2 21 26H11Z","#ffe6fb")+L("M12.5 20l7-3M13.6 14.5l5.5-2.4M14.6 9l3.6-1.6")+P("M10 26h12v3H10Z","pur"),
santa:P("M5 24C8 13 14 6 22 6c3 0 4 3 3 6-3-2-6-1-7 2l2 10Z","red")+P("M3 23h22v5H3Z","white")+Ci(25,12.5,3.5,"white"),
tiger:Ci(16,17,12,"org")+Ci(7,7,4,"org")+Ci(25,7,4,"org")+P("M16 5v5M10 7l2 4M22 7l-2 4M4 17h5M23 17h5","none")+`<path d="M16 5v5M10 7l2 4M22 7l-2 4M4 16h5M23 16h5M5 21h4M23 21h4" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>`+El(16,22,5,3.5,"cream")+Dot(11.5,15,1.7,"ink")+Dot(20.5,15,1.7,"ink")+Dot(16,20,1.6,"pink2"),
inbox:P("M3 18h7l2 3h8l2-3h7v9H3Z","cream")+P("M3 18 7 8h18l4 10","none")+`<path d="M16 2v12" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><path d="M16 2v12" stroke="${C.sky2}" stroke-width="2.4" stroke-linecap="round"/>`+P("M11 10l5 6 5-6Z","sky2"),
nope:`<path d="M7 7l18 18M25 7 7 25" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/><path d="M7 7l18 18M25 7 7 25" stroke="${C.red}" stroke-width="3.6" stroke-linecap="round"/>`,
clock:Ci(16,16,12,"cream")+L("M16 16V9M16 16h-5")+Dot(16,16,1.6,"red")+L("M16 5.5v1.5M26.5 16H25M16 26.5V25M5.5 16H7"),
warn:P("M16 3 30 27H2Z","gold")+`<path d="M16 11v8" stroke="${C.ink}" stroke-width="3.2" stroke-linecap="round"/>`+Dot(16,23.5,1.9,"ink"),
money:P("M12 6c-1-2 0-4 4-4s5 2 4 4l-2 2h-4Z","brown")+P("M13 8h6c7 5 9 11 8 15-1 4-5 5-11 5S6 27 5 23c-1-4 1-10 8-15Z","brown")+`<text x="16" y="23" text-anchor="middle" font-size="11" font-weight="900" font-family="Nunito,system-ui" fill="${C.gold}" stroke="${C.ink}" stroke-width=".8">Q</text>`+H("M9 16c-1 2-1 4 0 6"),
trail:P("M3 22c4-3 10-4 13-2s9 0 13-3v12H3Z","leaf")+P("M5 30c2-4 9-5 9-9s-6-5-3-9 8-4 9-8h4c-1 4-6 5-7 8s6 5 5 10-6 6-7 8Z","cream")+Ci(12,26,1.3,"gray")+Ci(15,19,1.1,"gray")+Ci(15,11,.9,"gray")+P("M3 12l3-6 3 6Z","leaf2")+P("M24 14l3-7 3 7Z","leaf2")+H("M8 28c2-2 4-3 5-4"),
flag:L("M6 29V4")+P("M6 4h20v13H6Z","white")+`<path d="M6 4h5v4.3H6ZM16 4h5v4.3h-5ZM11 8.3h5v4.4h-5ZM21 8.3h5v4.4h-5ZM6 12.7h5V17H6ZM16 12.7h5V17h-5Z" fill="${C.ink}"/>`,
trident:L("M16 30V6M8 4v6a8 8 0 0 0 16 0V4")+`<path d="M16 30V6M8 4v6a8 8 0 0 0 16 0V4" fill="none" stroke="${C.gold}" stroke-width="1.6" stroke-linecap="round"/>`+P("M16 2l2.5 4h-5ZM8 2l2 3H6ZM24 2l2 3h-4Z","gold"),
candle:P("M11 12h10v16H11Z","cream")+P("M10 27h12v2.5H10Z","brown")+P("M16 2c2 3 3 5 3 6a3 3 0 0 1-6 0c0-1 1-3 3-6Z","org")+L("M16 9v3")+H("M13.5 15v9"),
tnt:P("M5 10h6v18H5ZM13 10h6v18h-6ZM21 10h6v18h-6Z","red")+P("M4 16h24v4H4Z","dark")+L("M16 10c0-3 2-5 5-6")+spark(22,4,3),
qmark:P("M16 3a11 10 0 0 1 11 10c0 5-4 8-8 9l-3 6-1-6C9 21 5 18 5 13A11 10 0 0 1 16 3Z","white")+`<text x="16" y="18" text-anchor="middle" font-size="13" font-weight="900" font-family="Nunito,system-ui" fill="${C.ink}">?</text>`,
eyes:El(10,16,6,8,"white")+El(22,16,6,8,"white")+Dot(12,17,3,"ink")+Dot(24,17,3,"ink")+Dot(13,15.5,1,"white")+Dot(25,15.5,1,"white"),
news:P("M5 6h17v20a2 2 0 0 0 4 0V11h-3","none")+P("M5 6h17v20a2 2 0 0 0 2 2H7a2 2 0 0 1-2-2Z","cream")+P("M22 11h4v15a2 2 0 0 1-4 0Z","gray")+P("M8 9h11v6H8Z","gray")+L("M8 18h11M8 21h11M8 24h7"),
swatter:L("M5 29l9-9")+`<path d="M5 29l9-9" stroke="${C.brown}" stroke-width="1.6" stroke-linecap="round"/>`+P("M13 11l8-8 8 8-8 8Z","red")+L("M17 7l8 8M15 9l8 8M19 5l8 8M15 13l8-8M17 15l8-8")+L("M14 20l1-2 2 1"),
spoon:P("M7 29 17 15","none")+`<path d="M6 28 16 16" stroke="${C.ink}" stroke-width="5.2" stroke-linecap="round"/><path d="M6 28 16 16" stroke="${C.brown}" stroke-width="2.6" stroke-linecap="round"/>`+El(21,10,6,8.5,"brown",40)+El(21,10,3.5,6,"#c48a50",40),
hammer:`<path d="M8 28 19 14" stroke="${C.ink}" stroke-width="5.4" stroke-linecap="round"/><path d="M8 28 19 14" stroke="${C.brown}" stroke-width="2.8" stroke-linecap="round"/>`+P("M12 9l7-6 9 8-3 3-3-2-3 3Z","gray")+H("M16 7l4-3"),
broom:`<path d="M25 3 14 18" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><path d="M25 3 14 18" stroke="${C.brown}" stroke-width="2.4" stroke-linecap="round"/>`+P("M12 16l6 4-4 10C9 29 5 26 3 23Z","gold")+L("M7 24l6-6M9 27l6-7")+P("M12 15l7 4.5-1 1.8-7-4.5Z","red"),
pick:P("M3 10C8 4 18 3 29 8c-6-1-14 0-20 4Z","gray")+`<path d="M15 6 22 30" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><path d="M15 6 22 30" stroke="${C.brown}" stroke-width="2.4" stroke-linecap="round"/>`+H("M8 8c4-2 9-3 13-2"),
net:`<path d="M3 29 14 18" stroke="${C.ink}" stroke-width="4.6" stroke-linecap="round"/><path d="M3 29 14 18" stroke="${C.brown}" stroke-width="2.2" stroke-linecap="round"/>`+El(21,11,9,8,"none",-45)+`<path d="M15 17c4 3 10 1 12-4M14 13c4 1 8-1 10-5M19 19c1-4 0-10-3-14M23 18c1-4 1-8-1-12" fill="none" stroke="${C.ink}" stroke-width="1.1"/>`+El(21,11,9,8,"none",-45),
wind:L("M3 11h17a4 4 0 1 0-4-4M3 17h23a4 4 0 1 1-4 4M3 23h11")+`<path d="M3 11h17a4 4 0 1 0-4-4M3 17h23a4 4 0 1 1-4 4M3 23h11" fill="none" stroke="${C.sky}" stroke-width="1" stroke-linecap="round"/>`,
mallet:`<path d="M9 29 17 17" stroke="${C.ink}" stroke-width="5.6" stroke-linecap="round"/><path d="M9 29 17 17" stroke="${C.brown}" stroke-width="2.8" stroke-linecap="round"/>`+P("M9 11l9-8 9 9-9 8Z","#c48a50")+L("M13.5 7l9 9")+H("M12 10l6-5"),
drops:P("M11 3c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13Z","sky")+P("M24 12c2 3 4 5 4 7a4 4 0 0 1-8 0c0-2 2-4 4-7Z","sky")+H("M8 15a4 4 0 0 1 2-3"),
wrench:`<path d="M7 27 21 13" stroke="${C.ink}" stroke-width="5.6" stroke-linecap="round"/><path d="M7 27 21 13" stroke="${C.gray}" stroke-width="2.8" stroke-linecap="round"/>`+P("M20 5a7 7 0 0 1 8 8l-3-1-2 2 1 3a7 7 0 0 1-8-8Z","gray")+`<path d="M25 27 12 14" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><path d="M25 27 12 14" stroke="${C.brown}" stroke-width="2.4" stroke-linecap="round"/>`+P("M6 6l6-3 5 5-3 6-6-2Z","gray2"),
boomer:P("M4 26C6 16 11 8 16 6c-2 6-4 12-5 16 5-1 11-2 17 0-6 4-16 6-24 4Z","org")+L("M8 22c2-5 4-9 6-12")+H("M9 19l3-6"),
bubbles:Ci(12,18,9,"ice")+Ci(24,9,5,"ice")+Ci(25,24,3.5,"ice")+H("M7 15a5 5 0 0 1 3-3M22 7a2 2 0 0 1 1.5-1"),
chime:L("M6 5h20M10 5v8M16 5v14M22 5v10")+P("M8 13h4v7H8ZM14 19h4v7h-4ZM20 15h4v7h-4Z","sky")+P("M2 3c5 2 9 2 14 0 5 2 9 2 14 0","none"),
tornado:P("M3 5h26c-2 3-5 4-8 4-1 3-2 5-5 6 1 3 0 6-3 8 1 3 0 5-2 6-1-2 0-4 1-6-3-1-3-4-1-6-4-2-5-4-4-7-3 0-4-2-4-5Z","gray")+L("M6 6h20M10 10h13M12 14h8M13 18h5"),
rod:L("M4 29 25 4")+`<path d="M4 29 25 4" stroke="${C.brown}" stroke-width="1.3" stroke-linecap="round"/>`+`<path d="M25 4c3 6 3 14 1 20" fill="none" stroke="${C.ink}" stroke-width="1"/>`+Ci(26,25,2.4,"red")+Ci(9,23,3,"gray"),
boot:P("M8 3h9v14l9 4c2 1 3 3 3 5v2H4V3Z","brown")+P("M4 25h25v3H4Z","dark")+L("M8 8h9M8 12h9")+H("M6 6v14"),
puff:Ci(22,16,7,"white")+Ci(14,13,5,"white")+Ci(14,20,4,"white")+L("M2 10h6M1 16h6M3 22h6"),
works:L("M16 30V18")+P(star(10,10,8,3,8),"pink")+P(star(23,8,6,2.5,8),"gold")+P(star(21,22,5,2,8),"sky"),
wand:`<path d="M5 28 19 13" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><path d="M5 28 19 13" stroke="${C.dark}" stroke-width="2.4" stroke-linecap="round"/><path d="M15 17l4-4" stroke="${C.white}" stroke-width="2.4" stroke-linecap="round"/>`+P(star(22,9,7,3,5),"gold")+spark(9,7,3)+spark(28,20,2.6),
bell:P("M16 3c5 0 8 4 8 9v6l3 5H5l3-5v-6c0-5 3-9 8-9Z","gold")+Ci(16,26,3,"gold2")+H("M11 9c0 3 0 6-1 8"),
wave:P("M2 21c3-1 4-4 5-8 2-6 9-9 14-6-4 0-6 3-5 6s5 3 7 1c0 4-3 5-5 5 2 2 6 2 12 1v7H2Z","sky2")+P("M15 13c1 3 5 3 7 1","none")+H("M7 15c1-4 4-6 7-7"),
mecharm:P("M6 22h6l3-6 7-1 4 2v8l-4 3H10l-4-2Z","gray")+P("M15 15l4-11h6l-2 11Z","gray2")+L("M14 22h8M14 25h7M19 4h6")+Ci(22,19,1.8,"sky"),
storm:P("M8 18a6 6 0 0 1 0-12 8 8 0 0 1 15-1 6 6 0 0 1 2 13Z","gray")+P("M15 16l-4 8h4l-2 7 8-10h-4l2-5Z","gold"),
orb:P("M8 27h16l-2-4H10Z","brown")+Ci(16,14,10,"pur")+Ci(13,11,3,"#d9c4ff")+H("M9 12a7 7 0 0 1 3-4")+Dot(19,17,1,"white"),
hole:El(16,16,14,8,"#5b3aa8")+El(16,16,10,5.5,"#2a1658")+El(16,16,5,2.6,"ink")+`<path d="M4 15c4-3 9 2 12 0s8-4 12 1" fill="none" stroke="${C.pur}" stroke-width="1.2"/>`,
dizzy:`<path d="M5 20c0-8 12-12 18-6 4 4 0 10-5 8-4-1-3-7 1-6" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/><path d="M5 20c0-8 12-12 18-6 4 4 0 10-5 8-4-1-3-7 1-6" fill="none" stroke="${C.gold}" stroke-width="1.8" stroke-linecap="round"/>`+P(star(7,22,5,2,5),"gold"),
hourglass:P("M7 3h18v3H7ZM7 26h18v3H7Z","brown")+P("M9 6h14c0 6-5 8-5 10s5 4 5 10H9c0-6 5-8 5-10S9 12 9 6Z","ice")+P("M11 10h10c-1 2-3 3-5 4-2-1-4-2-5-4ZM11.5 25c1-2 3-4 4.5-4s3.5 2 4.5 4Z","gold"),
planet:Ci(16,16,9,"org")+`<ellipse cx="16" cy="17" rx="15" ry="5" fill="none" stroke="${C.ink}" stroke-width="4" transform="rotate(-18 16 17)"/><ellipse cx="16" cy="17" rx="15" ry="5" fill="none" stroke="${C.gold}" stroke-width="1.8" transform="rotate(-18 16 17)"/>`+P("M8 13a9 9 0 0 1 16-2c-5 2-11 3-16 2Z","org")+H("M11 11a6 6 0 0 1 3-2"),
fist:P("M7 12c0-3 2-4 4-4 1-2 3-2 5-1 1-1 4-1 5 1 2-1 4 0 4 3v8c0 5-4 9-9 9h-2c-4 0-7-3-7-7Z","org")+L("M11 8v6M16 7v6M21 8v6M7 15c2-1 5-1 7 1")+H("M9 20c0 2 1 4 3 5"),
};
// Emoji -> Symbol
const M={"🛤️":"trail","🛤":"trail","🟠":"orgdot","💠":"diam2","🪙":"coin","💾":"save","👑":"crown","🪰":"fly","💎":"gem","🏔️":"mount","🏔":"mount","🔒":"lock","✕":"x","✔":"check","✨":"sparkles","⚡":"bolt","🏆":"trophy","🌍":"globe","👅":"tongue","🏅":"medal","🏪":"shop","🌟":"glowstar","⭐":"star","🎒":"bag","🗝️":"key","🗝":"key","🔊":"sound","👕":"shirt","🦟":"mosq","🌈":"rainbow","🔥":"fire","☄️":"comet","☄":"comet","🤖":"robot","💥":"boom","🌀":"swirl","🌙":"moon","🎩":"tophat","🎨":"palette","🎁":"gift","❄️":"snow","❄":"snow","⚒️":"tools","⚒":"tools","⚖️":"scale","⚖":"scale","⚙️":"gear","⚙":"gear","☰":"menu","❓":"quest","🐉":"dragon","💚":"gheart","🦋":"bfly","🌋":"volcano","🔷":"diam","☁️":"cloud","☁":"cloud","🌠":"shoot","🧲":"magnet","🐸":"frog","✅":"okbox","🪽":"wing","🎉":"party","🌌":"galaxy","⏱️":"watch","⏱":"watch","🛒":"cart","🌿":"herb","🌳":"tree","💡":"bulb","🌸":"blossom","🍪":"cookie","🍑":"peach","🌑":"nmoon","🍋":"lemon","🐝":"bee","🐦‍🔥":"phoenix","🟣":"purdot","😮":"mouth","🦵":"leg","🧠":"brain","👓":"specs","📰":"news","🏓":"swatter","🥄":"spoon","🔨":"hammer","🧹":"broom","⛏️":"pick","⛏":"pick","🥅":"net","🌬️":"wind","🌬":"wind","🪵":"mallet","💦":"drops","🛠️":"wrench","🛠":"wrench","🪃":"boomer","🫧":"bubbles","🎐":"chime","🌪️":"tornado","🌪":"tornado","🎣":"rod","🥾":"boot","💨":"puff","🎆":"works","🪄":"wand","🔔":"bell","🌊":"wave","☀️":"sun","☀":"sun","🦾":"mecharm","🌩️":"storm","🌩":"storm","🔮":"orb","🕳️":"hole","🕳":"hole","💫":"dizzy","⏳":"hourglass","🪐":"planet","👊":"fist","🕶️":"shades","🕶":"shades","🦄":"horn","💜":"pheart","🎅":"santa","🐯":"tiger","❤️":"rheart","❤":"rheart","📥":"inbox","❌":"nope","🕘":"clock","⚠️":"warn","⚠":"warn","💰":"money","🏁":"flag","🔱":"trident","🕯️":"candle","🕯":"candle","🧨":"tnt","❔":"qmark","👀":"eyes","🎅":"santa","💪":"fist"};
Object.assign(I,{
well:P("M5 17h22v10H5Z","#a9a39a")+L("M5 21h22M11 17v4M19 17v4M8 21v6M15 21v6M23 21v6")+P("M7 17c0-1.5 4-2.5 9-2.5s9 1 9 2.5","sky")+P("M6 4h20l-3 5H9Z","red")+L("M9 9v8M23 9v8")+P("M15 10h2v3h-2Z","brown")+H("M8 6.5h6"),
scroll:P("M8 5h16a3 3 0 0 1 0 6H8Z","#f3dfae")+P("M8 5a3 3 0 0 0 0 6v14a3 3 0 0 0 6 0V11h10","none")+P("M8 11h16v13a3 3 0 0 1-3 3H8Z","#f3dfae")+P("M5 24a3 3 0 0 0 6 0v-3H5Z","#e0c58a")+L("M12 15h9M12 18.5h9M12 22h6")+Ci(22,23.5,2.4,"red"),
cal:P("M5 7h22v20H5Z","cream")+P("M5 7h22v6H5Z","red")+L("M10 4v5M22 4v5")+Dot(10,17,1.6,"ink")+Dot(16,17,1.6,"ink")+Dot(22,17,1.6,"ink")+Dot(10,22,1.6,"ink")+Ci(16,22,2.6,"gold")+H("M7.5 9.5h6"),
shroom:P("M3 16C3 8 9 4 16 4s13 4 13 12c-3 1.5-23 1.5-26 0Z","red")+Ci(10,10,2,"cream")+Ci(19,8,2.4,"cream")+Ci(24,13,1.6,"cream")+P("M11 16.5h10l1 9.5a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2Z","cream")+P("M14 21h4v7h-4Z","brown")+H("M7 9a9 9 0 0 1 4-3"),
pin:P("M16 29C9 19 7 15.5 7 12a9 9 0 0 1 18 0c0 3.5-2 7-9 17Z","red")+Ci(16,12,3.6,"cream")+H("M10.5 9.5a6 6 0 0 1 3-3"),
dice:P("M6 9l10-5 10 5v13l-10 6-10-6Z","cream")+P("M16 14v14l10-6V9Z","#e3d4b0")+L("M6 9l10 5 10-5")+Dot(16,8.5,1.6,"red")+Dot(9,15,1.4,"ink")+Dot(12.5,21,1.4,"ink")+Dot(19.5,17,1.4,"ink")+Dot(22.5,22,1.4,"ink")+Dot(21,19.5,1.4,"ink"),
egg:El(16,17.5,9.5,11.5,"cream")+P("M8 19l3-2 3 2.5 3-2.5 3 2 3-2 2.2 1.6","none")+Dot(12,12,1.4,"#9fd88a")+Dot(19.5,24,1.8,"#9fd88a")+Dot(21,11,1.1,"#9fd88a")+H("M10.5 11.5a6 6 0 0 1 3-4"),
folder:S("M3 26.5h26l-1 1.6H4Z")+P("M3 9.5c0-1.4 1-2.4 2.4-2.4h6.2l2.6 2.8h12.4c1.4 0 2.4 1 2.4 2.4v12.6c0 1.4-1 2.4-2.4 2.4H5.4C4 27.3 3 26.3 3 24.9Z","#c88a4e")+P("M3 13.6c0-1.3 1-2.3 2.3-2.3h21.4c1.3 0 2.3 1 2.3 2.3v11.3c0 1.4-1 2.4-2.4 2.4H5.4C4 27.3 3 26.3 3 24.9Z","#f2c46a")+H("M5.6 14.2h20.8")+L("M7 22.5h7M7 19.5h4.5")+P("M21.5 18.4l2.8 2.8-2.8 2.8-2.8-2.8Z","sky"),
folderOpen:S("M3 26.5h26l-1 1.6H4Z")+P("M3 9.5c0-1.4 1-2.4 2.4-2.4h6.2l2.6 2.8h12.4c1.4 0 2.4 1 2.4 2.4v3H3Z","#c88a4e")+P("M8 5.5h15.5l1.5 10H6.5Z","#fff8e6")+L("M10.5 9h10M10.5 12h8")+P("M1.8 16.6c-.2-1.3.7-2.3 2-2.3h24.4c1.3 0 2.2 1 2 2.3l-1.6 8.6c-.2 1.2-1.3 2.1-2.5 2.1H5.9c-1.2 0-2.3-.9-2.5-2.1Z","#f2c46a")+H("M4.6 17.4h22.8")+P("M16 19.2v5.6M13.2 22l2.8 2.8 2.8-2.8","none"),
nest:S("M5 25.5c3 2.5 19 2.5 22 0l-1 1.8c-3 2-17 2-20 0Z")+P("M3.5 17.5c1 7 6 10 12.5 10s11.5-3 12.5-10c-4 2.2-21 2.2-25 0Z","brown")+L("M5 19.5c4 2.6 18 2.6 22 0M6.5 23c4 2 15 2 19 0M8 21l3 4.5M13 22l-1.5 5M19 22l1.5 5M24 21l-3 4.5")+P("M2.5 17.5c2-1.6 5-1 6 .2 1.5-1.4 5-1.5 7.5-.4 2.5-1.1 6-1 7.5.4 1-1.2 4-1.8 6-.2-1.5 1.8-6 2.8-13.5 2.8S4 19.3 2.5 17.5Z","#c88a4e")+L("M3 16l-1.6-1.6M29 16l1.6-1.6M8.5 17.6 7 15M23.5 17.6l1.5-2.6")+El(12.2,14,3.6,4.4,"sky")+El(19.6,13.4,3.8,4.6,"#8fe0ff",8)+El(16,15.6,3.3,4,"#bff0ff")+Dot(11.2,12.6,.9,"#3a8ee0")+Dot(20.6,12,1,"#3a8ee0")+H("M10.6 12.4a2 2 0 0 1 1.4-1.6M18.4 11.6a2.2 2.2 0 0 1 1.6-1.8")+P("M26 18c2.5-1 4.4-.2 4.6 1.6-1.8.8-3.6.4-4.6-1.6Z","leaf")+L("M26.5 18.3l3.4 1"),
ladybug:P("M11 10c0-3 2.4-5 5-5s5 2 5 5Z","dark")+L("M8 15l-4-2M7 21H3M9 26l-3 2M24 15l4-2M25 21h4M23 26l3 2M13 6l-2-3M19 6l2-3")+El(16,19,10,10,"red")+L("M16 9.5v19")+Dot(11.5,16,2.1,"ink")+Dot(20.5,16,2.1,"ink")+Dot(11,22.5,1.8,"ink")+Dot(21,22.5,1.8,"ink")+Dot(16,13,1.3,"ink")+H("M9 15a8 8 0 0 1 3.5-3.5"),
cricket:L("M20 13 29 3M21 14l9-6")+P("M4 18c2-5 8-7 14-6l6 2c3 1 4 3 3 5l-3 2H8c-3 0-4-1-4-3Z","leaf")+P("M10 16c4-3 9-3 13-1","none")+P("M12 20l-4 8M10 20l7-6 5 11","none")+Ci(24,16,1.6,"ink")+H("M8 15c2-1.5 4-2 6-2"),
dragonfly:El(9.5,10,7,3,"ice",-30)+El(22.5,10,7,3,"ice",30)+El(9.5,16,6,2.6,"ice",20)+El(22.5,16,6,2.6,"ice",-20)+P("M14.8 13h2.4l-.4 15h-1.6Z","sky2")+Ci(16,10,3.3,"teal")+Dot(14.6,9,1.1,"ink")+Dot(17.4,9,1.1,"ink")+H("M6 9c1.5-1 3-1.5 4.5-1.5"),
snail:P("M3 26c2-3 6-3 10-3h12c2 0 3-3 3-6v-3l2-6M27 14l-1-7","none")+P("M3 26c2-3 6-3 10-3h13c3 0 3-6 3-9l-1-1c-1 4-2 6-4 6H12c-6 0-8 4-9 7Z","#f0c48a")+Ci(14,15,8,"org")+`<path d="M14 15m-1.5 0a1.5 1.5 0 1 0 3 0a4 4 0 1 0-8 0a6.5 6.5 0 1 0 13 0" fill="none" stroke="${C.ink}" stroke-width="1.6" stroke-linecap="round"/>`+Ci(30,7.5,1.6,"ink")+Ci(26,6.5,1.6,"ink")+H("M9 11a6 6 0 0 1 3-3"),
beetle:P("M10 10c0-3 3-5 6-5s6 2 6 5Z","dark")+El(16,19,9,10,"#3f6fd8")+L("M16 10v19M7 14l-4-2M7 20H2M8 26l-4 2M25 14l4-2M25 20h5M24 26l4 2M13 6l-3-3M19 6l3-3")+Ci(12,16,1.8,"sky")+Ci(20,22,1.8,"sky")+H("M10 14a7 7 0 0 1 3-3"),
sign:P("M15 10h2v19h-2Z","brown2")+P("M4 5h18l5 4-5 4H4Z","brown")+P("M6 14h18v6H10l-4-3Z","#c48a50")+L("M8 9h10M12 17h9")+H("M6 7h8"),
chest:P("M4 14h24v13H4Z","brown")+P("M4 14c0-6 4-9 12-9s12 3 12 9Z","#c48a50")+P("M4 14h24v3H4Z","gold2")+P("M13 14h6v6h-6Z","gold")+Dot(16,17,1.3,"ink")+L("M9 6.5v20M23 6.5v20")+H("M7 11a8 8 0 0 1 4-4")});
Object.assign(I,{
fish:P("M3 16c4-6 10-8 16-6l8-5-1 11 1 11-8-5c-6 2-12 0-16-6Z","org")+P("M14 11c1 3 1 7 0 10","none")+L("M14 11c1.2 3 1.2 7 0 10")+Ci(8.5,14.5,1.8,"white")+Dot(8.8,14.6,.9,"ink")+P("M17 10l2-4 3 3","gold")+H("M6 13c1.5-2 3-3 5-3.4"),
pearl:P("M3 20c2-7 7-10 13-10s11 3 13 10c-3 3-8 5-13 5S6 23 3 20Z","#d9b6a0")+L("M8 15l3 8M16 12v12M24 15l-3 8")+Ci(16,12,4.6,"cream")+H("M13.5 10.5a3 3 0 0 1 2-1.5"),
plant:P("M8 20h16l-2 8H10Z","brown")+P("M16 20c0-6 1-10 4-12","none")+L("M16 20c0-5 1-9 3-12")+P("M19 8c-4-4-1-7 2-6 4 1 5 5 1 8Z","leaf")+P("M19 8c-1-3-4-3-6-1","none")+P("M9 14c4-3 7-1 7 6-4 0-7-2-7-6Z","leaf")+P("M23 13c-3-2-6 0-6 7 4 0 7-3 6-7Z","leaf2")+L("M20 3l1 2M23 4l-1 2M24 7l-2 0")+Dot(20.5,6,1,"red"),
museum:P("M3 12 16 4l13 8Z","cream")+P("M4 12h24v2H4Z","#d8c8a0")+P("M6 15h3v10H6ZM12 15h3v10h-3ZM17 15h3v10h-3ZM23 15h3v10h-3Z","cream")+P("M3 25h26v3H3Z","#d8c8a0")+Ci(16,9,1.6,"gold")+H("M8 11l6-4")});
Object.assign(M,{"⛲":"well","📜":"scroll","📅":"cal","🍄":"shroom","📍":"pin","🎲":"dice","🚩":"flag","🥚":"egg","🪺":"nest","📁":"folder","📂":"folderOpen","🐞":"ladybug","🦗":"cricket","🪽":"dragonfly","🐌":"snail","🪲":"beetle","🪧":"sign","🧰":"chest","🐟":"fish","🦪":"pearl","🪴":"plant","🏛️":"museum","🏛":"museum"});
const keys=Object.keys(M).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
const RX=new RegExp("("+keys.join("|")+")\\uFE0F?","gu");
function ic(n,cls){const b=I[n]||I[M[n]];if(!b)return n;return `<svg class="qi${cls?" "+cls:""}" viewBox="0 0 32 32" aria-hidden="true"><g filter="url(#qink)">${b}</g></svg>`}
const css=`.qi{width:1.22em;height:1.22em;vertical-align:-.26em;display:inline-block;overflow:visible;flex:none}
.qi .o{stroke:${C.ink};stroke-width:1.9;stroke-linejoin:round;stroke-linecap:round}
.qi .l{fill:none;stroke:${C.ink};stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.qi .h{fill:none;stroke:#fff;stroke-width:1.5;stroke-linecap:round;opacity:.8}
.qi .s{fill:#000;opacity:.18}
.qi.big{width:2.1em;height:2.1em}`;
function init(){if(document.getElementById("qiDefs"))return;const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
 const d=document.createElement("div");d.id="qiDefs";d.style.cssText="position:absolute;width:0;height:0;overflow:hidden";
 d.innerHTML=`<svg width="0" height="0"><defs><filter id="qink" x="-20%" y="-20%" width="140%" height="150%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.1" result="w"/><feOffset in="w" dy="1.3" result="o"/><feColorMatrix in="o" type="matrix" values="0 0 0 0 .1 0 0 0 0 .06 0 0 0 0 .03 0 0 0 .32 0" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="w"/></feMerge></filter></defs></svg>`;document.body.appendChild(d)}
// Emojis in Textknoten durch Symbole ersetzen
function decoNode(t){const s=t.nodeValue;if(!s||!RX.test(s))return;RX.lastIndex=0;const p=t.parentNode;if(!p||p.closest&&p.closest("script,style,textarea,svg,.noico"))return;
 const f=document.createDocumentFragment();let last=0;s.replace(RX,(m,e,i)=>{if(i>last)f.appendChild(document.createTextNode(s.slice(last,i)));const sp=document.createElement("span");sp.className="qiw";sp.innerHTML=ic(M[e]);f.appendChild(sp.firstChild);last=i+m.length;return m});
 if(last<s.length)f.appendChild(document.createTextNode(s.slice(last)));p.replaceChild(f,t)}
function deco(root){if(!root)return;if(root.nodeType===3){decoNode(root);return}const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const L2=[];while(w.nextNode())L2.push(w.currentNode);L2.forEach(decoNode)}
function watch(){deco(document.body);new MutationObserver(ms=>{for(const m of ms){if(m.type==="characterData")decoNode(m.target);else m.addedNodes.forEach(n=>deco(n))}}).observe(document.body,{subtree:true,childList:true,characterData:true})}
window.QXI={ic,deco,init,watch,I,M,C};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>{init();watch()});else{init();watch()}
})();
