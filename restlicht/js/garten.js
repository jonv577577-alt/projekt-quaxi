// Restlicht: Draußen gestalten. Kiesweg (schneller laufen), Holzzaun (verbindet sich), Laterne, Blumenbeet, eigener Brunnen
'use strict';
ob('kweg',{n:'Kiesweg',hp:60,bd:{stein:2},st:1,flat:1,tepp:1,d:'Auf Kies läufst du schneller. Felder nebeneinander verbinden sich.'});
ob('zaunh',{n:'Holzzaun',so:1,inn:2,hp:160,bd:{holz:3},st:1,zau:1,d:'Hält Tiere und Infizierte kurz auf. Du kannst darüber schießen.'});
ob('blumb',{n:'Blumenbeet',hp:30,bd:{beere:2,stein:1},st:1,flat:1,d:'Bunte Blumen für den Vorgarten.'});
ob('laternb',{n:'Laterne',so:1,inn:6,hp:90,bd:{metall:2,stoff:1},st:1,lt:[84,'#ffcf7a'],d:'Leuchtet weiter als eine Fackel und schwächt Infizierte.'});
ob('brunnenb',{n:'Eigener Brunnen',so:1,inn:1,hp:400,big:1,bd:{stein:40,holz:12,metall:4},st:1,use:'brunnen',d:'Sauberes Wasser direkt an deiner Basis. Er füllt sich nach einer Weile wieder.'});
const aufWeg=()=>O[Z.o[idx(tx(P.x),tx(P.y))]]?.id==='kweg';
function gartenBilder(){
  SP.kweg=[...Array(16)].map((_,m)=>{const c=cv(16,16),r=(a,b)=>hash(a,b,7);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const rand=(!(m&1)&&y<2)||(!(m&4)&&y>13)||(!(m&8)&&x<2)||(!(m&2)&&x>13);if(rand&&r(x+40,y+9)<.45)continue;const q=r(x>>1,y>>1),w=r(x,y);R(c,x,y,1,1,rand?'#8d8270':q<.2?'#c9bfa8':q<.5?'#b3a88f':q<.8?'#a2977f':'#918671');if(w<.08)R(c,x,y,1,1,'#e2dac6');else if(w>.92)R(c,x,y,1,1,'#756b59')}return c});
  SP.zaunh=[...Array(16)].map((_,m)=>{const c=cv(16,24),H='#a9794a',L='#d0a068',D='#6b4a2c';
    if(m&1)for(const x of[7]){R(c,x,0,2,12,H);R(c,x,0,1,12,L)}
    for(const y of[11,16]){if(m&8){R(c,0,y,8,2,H);R(c,0,y,8,1,L);R(c,0,y+2,8,1,D)}if(m&2){R(c,8,y,8,2,H);R(c,8,y,8,1,L);R(c,8,y+2,8,1,D)}}
    if(!(m&10)&&!(m&5))for(const y of[11,16]){R(c,2,y,12,2,H);R(c,2,y,12,1,L);R(c,2,y+2,12,1,D)}
    if(m&4){R(c,7,14,2,10,H);R(c,7,14,1,10,L)}
    R(c,6,7,4,15,H);R(c,6,7,1,15,L);R(c,9,7,1,15,D);R(c,7,6,2,1,L);R(c,6,21,4,1,D);return c});
  SP.blumb=[0,1,2].map(v=>{const c=cv(16,16),F=[['#e2584a','#ffd24a','#f4efe2'],['#8a6ad8','#f4a0c0','#ffd24a'],['#f4efe2','#e8865a','#7fb0e8']][v];R(c,1,2,14,12,'#5b4030');R(c,1,2,14,1,'#8d8270');R(c,1,13,14,1,'#8d8270');R(c,1,2,1,12,'#a2977f');R(c,14,2,1,12,'#a2977f');for(let k=0;k<9;k++){const x=3+(k%3)*4+(hash(k,v,3)*2|0),y=4+(k/3|0)*3;R(c,x,y+1,2,2,'#4f8a3a');R(c,x-1,y+1,1,1,'#6fae4c');R(c,x,y,2,2,F[(k+v)%3]);R(c,x,y,1,1,'#ffffff')}return c});
  SP.laternb=[(()=>{const c=cv(12,30);R(c,5,9,2,19,'#3a3f48');R(c,5,9,1,19,'#6d7480');R(c,3,27,6,2,'#2a2e35');R(c,2,1,8,1,'#2a2e35');R(c,3,0,6,1,'#3a3f48');R(c,2,2,8,7,'#ffcf7a');R(c,4,3,4,5,'#fff4cf');R(c,2,2,1,7,'#3a3f48');R(c,9,2,1,7,'#3a3f48');R(c,2,8,8,1,'#2a2e35');return withShadow(outline(c),4,2)})()];
  SP.brunnenb=SP.brunnen}
