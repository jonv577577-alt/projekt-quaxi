// Restlicht: Nach dem Tod wie in Rust. Alle eigenen Schlafsäcke und Betten stehen zur Wahl, das Zuhause zuerst.
// P.sb = [[Feld, Stockwerk, Insel], …]; der letzte Eintrag wurde zuletzt gesetzt oder benutzt
'use strict';
const SCHLAF={
  ist(b){if(!b||(b[2]||0)!==(S.wo||0))return false;const z=zone(b[1]||0);return!!z&&[OID.bed,OID.bed2].includes(z.o[b[0]])},
  liste(){if(!P.sb){P.sb=[];if(!NET.n)for(let f=0;f<=(S.ups||[]).length;f++){const z=f?S.ups[f-1]:S.over;if(z)for(let i=0;i<z.o.length;i++)if(z.o[i]===OID.bed||z.o[i]===OID.bed2)P.sb.push([i,f,S.wo||0])}}
    if(P.bed!=null)this.merk(P.bed,P.bedz||0,P.bedw||0);return P.sb.filter(b=>this.ist(b)).reverse()},
  merk(i,f,w){const L=P.sb||(P.sb=[]),k=L.findIndex(b=>b[0]===i&&b[1]===f&&(b[2]||0)===w);if(k>=0){if(k===L.length-1)return;L.splice(k,1)}L.push([i,f,w]);
    if(L.length>20){const q=L.findIndex(b=>(b[2]||0)===(S.wo||0)&&!this.ist(b));L.splice(q<0?0:q,1)}},
  // Ist der gemerkte Platz weg, zählt der nächste, der noch steht
  waehle(){const l=this.liste();if(!l.length)return;const b=l[0];P.bed=b[0];P.bedz=b[1];P.bedw=b[2]||0},
  hin(b){S.in=0;const W=S.over.w;if(b){P.bed=b[0];P.bedz=b[1];P.bedw=b[2]||0;S.fz=b[1];P.x=b[0]%W*T+8;P.y=(b[0]/W|0)*T+8}else{S.fz=0;P.x=S.over.sx;P.y=S.over.sy;if(S.wo&&S.raft){P.x=S.raft.x*T+8;P.y=S.raft.y*T+23}}respawn();SAVE.now(S)},
  name(b,ort){const z=zone(b[1]||0),W=S.over.w,o=O[z.o[b[0]]],x=b[0]%W,y=b[0]/W|0,h=(S.over.poi||[]).find(p=>hyp(p.x-x,p.y-y)<(p.r||6)+4),d=ort?Math.round(hyp(x-ort[0],y-ort[1])):null;return o.n+(b[1]?', '+b[1]+'. Stock':'')+(h?' bei: '+h.n:'')+(d!=null?' ('+d+' m)':'')},
  knoepfe(){const l=this.liste(),o=this.ort,s=S.wo&&S.raft?'Auf dem Floß aufwachen':'Am Strand aufwachen';if(!l.length)return[['Aufwachen',()=>{respawn()}]];
    return[[l.length>1?'Aufwachen: '+this.name(l[0],o):'In deiner Base aufwachen',()=>{this.hin(l[0])}],...l.slice(1,6).map(b=>[this.name(b,o),()=>{this.hin(b)}]),[s,()=>{this.hin(null)}]]},
  text(){return this.liste().length?'':'<p>Tipp: Leg in deiner Base einen Schlafsack aus. Dann wachst du nach dem Tod direkt dort auf.</p>'}};
{const r0=respawnState;respawnState=function(){SCHLAF.ort=S.in?null:[P.x/T,P.y/T];SCHLAF.waehle();r0()}}
