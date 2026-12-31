// Restlicht: Die Häuser der anderen Überlebenden bestehen aus denselben großen Teilen wie das eigene: Fundamente, Wände, Türrahmen, Dächer.
// Ihre Teile tragen n:1. Sie lassen sich nicht mit dem Hammer ändern und zählen nicht für die eigenen Ziele. Eine Wand entsteht und fällt als Ganzes.
// m.b.sg=[[Mitte,quer,Art]] Wände, m.b.fu=[Mitte] Fundamente, m.b.s Stufe; offene Bauteile: [Feld,Objekt,Nummer der Wand]
'use strict';
{// Grundrisse im Raster der Fundamente (je 4 Felder, Türen in der Mitte)
 const neu=(L,l)=>{for(const[k,p]of l.entries())if(p)L[k]=p};
 neu(MSP,[,['WWWWW','WKCbW','W...W','W..OW','WWDWW'],['WWWWW','WKCbW','W..RW','W...W','WWdWW','WO..W','W...W','W..LW','WWDWW'],
  ['WWWWWWWWW','WKK.W.C.W','W...d..bW','W...W...W','WWWWWWdWW','WR..W...W','W...d...W','WO..W.L.W','WWWWWWDWW']]);
 neu(FBP,[['WWWWWWWWW','WKK.W.C.W','W.3.d..2W','W...W...W','WWWWWWdWW','WR..W...W','W...d.1.W','WO.bW.L.W','WWWWWWDWW'],
  ['WWWWWWWWW','WC..W.KKW','W...d...W','W3..W...W','WWdWWWWWW','W...WR..W','W.1.d.2.W','W.L.WO.bW','WWDWWWWWW'],
  ['WWWWWWWWW','W.C.WKK.W','W..2d.3.W','W...W...W','WWdWWWWWW','WL..W.ObW','W.1.d...W','W...W..RW','WWDWWWWWW']])}
const NBH={
 s:st=>[1,1,2,2,3,4][st]||1,
 // Aus der Feldliste des Grundrisses werden Wände mit je fünf Feldern, außen zuerst, der Reihe nach rundherum
 auf(m,b,D,X1,Y1,w,h){const z=S.over,W=z.w,M=new Map(D.map(e=>[e[0],e])),at=(c,r)=>X1+c+(Y1+r)*W,L=[],da=new Set();b.sg=[];b.fu=[];b.s=this.s(m.st);
   for(const q of[0,1])for(let r=q?2:0;r<h;r+=4)for(let c=q?0:2;c<w;c+=4){const i=at(c,r),e=M.get(i);if(!e||e[2]>1)continue;L.push({i,q,h:q?(c?i-1:i+1):(r?i-W:i+W),k:e[2]?'t':'w',o:(q?c>0&&c<w-1:r>0&&r<h-1)?9:Math.atan2(r-(h>>1),c-(w>>1))/7})}
   L.sort((a,b)=>a.o-b.o);
   // Fenster nach draußen, je fester das Haus, desto weniger. Nie dort, wo innen etwas davorsteht
   {let n=0,f=0;const mx=[3,3,2,1,1][b.s]||1;for(const l of L)if(l.k==='w'&&l.o!==9&&!M.has(l.h)&&f<mx&&(n++&1)===0){l.k='f';f++}}
   const out=[];L.forEach((l,n)=>{b.sg.push([l.i,l.q,l.k]);const d=l.q?W:1;for(const j of[l.i,l.i-d,l.i+d,l.i-2*d,l.i+2*d]){da.add(j);const e=M.get(j);if(e)out.push([j,l.k==='f'&&j===l.i?'fenster':e[1],n])}});for(const e of D)if(!da.has(e[0]))out.push([e[0],e[1]]);
   z.mb=z.mb||{};for(let r=2;r<h;r+=4)for(let c=2;c<w;c+=4){const i=at(c,r);b.fu.push(i);z.mb[i]={s:b.s,t:0,n:1}}MOD.v++;for(const i of b.fu)for(const j of MOD.fl(z,i))MOD.sf(z,j,[i]);
   let n=Math.floor(out.length*clamp(m.bf??1,0,1));while(n>0&&n<out.length&&out[n][2]!=null&&out[n][2]===out[n-1][2])n++;
   for(let k=0;k<n;k++){const e=out[k];if(!Z.o[e[0]])setObj(e[0],e[1]);if(e[2]!=null&&out[k+1]?.[2]!==e[2])this.wand(b,e[2])}b.q=out.slice(n);if(!b.q.length)MS.fertig(m);MOD.neu()},
 wand(b,n){const z=S.over,[i,q,k]=b.sg[n];(z.mw=z.mw||{})[i]={k,q,s:b.s,t:0,n:1};MOD.v++},
 // Alle Teile von der Karte nehmen, bevor der alte Boden zurückkommt
 weg(b){if(!b.sg)return;const z=S.over,A=new Map(b.alt.map(a=>[a[0],a[3]]));MOD.im++;try{for(const k in z.mw||{}){const w=z.mw[k],i=+k;if(!w.n||!A.has(i))continue;for(const j of[...MOD.mid(z,i,w.q),...MOD.eck(z,i,w.q)]){const o=O[z.o[j]];if(o&&(MODW.includes(o.id)||o.id==='rahmen'||w.k==='f'&&o.id==='fenster'||o.id===A.get(j)||o.offen&&o.offen===A.get(j)))onZ(z,()=>setObj(j,0))}delete z.mw[k]}
   for(const d of['mb','mr'])for(const k in z[d]||{})if(z[d][k].n&&A.has(+k))delete z[d][k];for(const i of A.keys())for(const d of['sf','ds','bs'])if(z[d])delete z[d][i]}finally{MOD.im--}MOD.neu()},
 // Gehört dieses Feld zu einem fremden Haus?
 fremd(i){const z=S.over;if(!z.mb||S.in||S.wo)return false;const l=MOD.karte(z).b.get(i);return!!l&&l.some(k=>z.mb[k]&&z.mb[k].n)},
 mein(d){const o=S.over[d]||{};return Object.keys(o).filter(k=>!o[k].n)}};
{const f0=MS.fertig;MS.fertig=function(m){const r=f0.call(this,m),b=m.b,z=S.over;if(b&&b.fu){z.mr=z.mr||{};for(const i of b.fu){z.mr[i]={s:b.s,t:0,n:1};MOD.v++}for(const i of b.fu)MOD.dachAn(z,i);MOD.neu()}return r};
 const a0=MS.ab;MS.ab=function(m){if(m.b)NBH.weg(m.b);return a0.call(this,m)};
 // Eine ganze Wand je Handgriff
 const w0=MS.weiter;MS.weiter=function(m){const b=m.b;if(!b||!b.q.length)return;const e=b.q[0],n=e[2];if(n==null||!b.sg)return w0.call(this,m);let c=1;while(b.q[c]&&b.q[c][2]===n)c++;const L=b.q.slice(0,c),W=S.over.w,steht=(x,y)=>L.some(q=>tx(x)===q[0]%W&&tx(y)===(q[0]/W|0));
   if((b.wt=(b.wt||0)+1)<9&&(!dead&&steht(P.x,P.y)||E.some(k=>k.z===0&&k.hp>0&&steht(k.x,k.y)))){if(b.q.some(q=>q[2]!==n)){b.q.splice(0,c);b.q.push(...L)}return}b.wt=0;b.q.splice(0,c);
   onZ(S.over,()=>{for(const q of L)if(!Z.o[q[0]])setObj(q[0],q[1])});this.nachWand(b,n);const X=e[0]%W*T+8,Y=(e[0]/W|0)*T+8;SND.bei({x:X,y:Y},'build');for(let k=0;k<12;k++)part(X+Math.random()*50-25,Y+Math.random()*8-4,'#c9b796',40,.6);if(!b.q.length)this.fertig(m)};
 MS.nachWand=function(b,n){NBH.wand(b,n);for(const e of[P,...E])if(boxHit(e.x,e.y,3)&&(e.z||0)===0&&hyp(e.x-b.x*T,e.y-b.y*T)<b.g*T*1.5)unstick(e,4);MOD.neu()};
 // Übernommen: Ab jetzt sind es eigene Teile
 const p0=MS.pruef;MS.pruef=function(m,d){const b=m.b,r=p0.call(this,m,d);if(b&&!m.b&&b.sg){const z=S.over,A=new Set(b.alt.map(a=>a[0]));for(const k of['mb','mw','mr'])for(const i in z[k]||{})if(z[k][i].n&&A.has(+i))delete z[k][i].n;MOD.neu()}return r};
 const h0=MOD.hamBlick;MOD.hamBlick=function(){const t=h0.call(this);if(t){const e=this.teil(t);if(e&&e.n)return null}return t};
 const s0=MOD.such;MOD.such=function(){const r=s0.call(this);if(r&&r.ok&&r.i!=null){const z=S.over,q=r.a==='w'?[r.i-2*(r.q?1:z.w),r.i+2*(r.q?1:z.w)]:/* auch nicht von außen an ihre Wand hängen */[r.i,r.i-4,r.i+4,r.i-4*z.w,r.i+4*z.w];if(q.some(i=>NBH.fremd(i))){r.ok=false;r.why='Dieses Haus gehört dir nicht'}}return r};
 const g0=ghost;ghost=function(){const r=g0.apply(this,arguments);if(r&&r.ok&&build&&build.id==='x'&&r.dk&&!S.in&&!S.wo&&(S.fz||0)<2&&NBH.fremd(r.i)){r.ok=false;r.why='Das gehört dir nicht'}return r}}
