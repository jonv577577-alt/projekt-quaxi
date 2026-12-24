// Restlicht 3D: Alle Türen als echte Modelle mit Rahmen, Bändern, Beschlägen und sichtbarem Schloss.
'use strict';
{const rahmen=(o,h=0)=>{const L=o.zwei?[-1]:[-1,1];if(h){for(const s of L)o.m(s>0?.435:-.5,0,-.085,s>0?.5:-.435,2.3,.085,'#4a525a',.008);o.m(-.5,2.215,-.085,.5,2.3,.085,'#4a525a',.008);for(const s of L)for(const y of[.3,1.15,2])for(const z of[-1,1])o.r([s*.467,y,z*.083],[s*.467,y,z*.094],.013,.009,'#8d979f',8)}
  else{for(const s of L)o.w(s>0?.435:-.5,0,-.08,s>0?.5:-.435,2.3,.08,'#6b4a2e',1);o.w(-.5,2.215,-.085,.5,2.3,.085,'#74512f')}};
 // Zeichnet das Türblatt zu oder um das Band an der linken Kante aufgeschwenkt
 const fl=(o,auf)=>{const k=o.zwei?1.0845:1,K=x=>(x+.43)*k-.43,D=auf?p=>[-.4-p[2],p[1],K(p[0])+.43]:p=>[K(p[0]),p[1],p[2]],B=f=>(a,b,c,d,e,g,...q)=>auf?f(-.4-g,b,K(a)+.43,-.4-c,e,K(d)+.43,...q):f(K(a),b,c,K(d),e,g,...q),dn=n=>auf?[-n[2],n[1],n[0]]:n;
  // Schräges Brett von (x,y) nach (X,Y), h hoch, auf Seite s zwischen den Tiefen a und b
  const schraeg=(x,y,X,Y,h,a,b,s,c)=>{const q=(P,n,u)=>o.A.quad(D(P[0]),D(P[1]),D(P[2]),D(P[3]),dn(n),u,o.F(c)),l=Math.hypot(X-x,Y-y),z=s*b,z0=s*a,u=[0,0,.09,0,.09,l,0,l];let V=[[x,y,z],[x+h,y,z],[X+h,Y,z],[X,Y,z]];q(s>0?V:[V[1],V[0],V[3],V[2]],[0,0,s],u);V=[[x,y,z0],[x,y,z],[X,Y,z],[X,Y,z0]];q(s>0?V:[V[1],V[0],V[3],V[2]],[-.9,.4,0],u);V=[[x+h,y,z],[x+h,y,z0],[X+h,Y,z0],[X+h,Y,z]];q(s>0?V:[V[1],V[0],V[3],V[2]],[.9,-.4,0],u)};
  return{w:B(o.w),m:B(o.m),r:(a,b,...q)=>o.r(D(a),D(b),...q),schraeg}};
 const griff=(l,c='#aeb9c2',x=.33,y=1.06)=>{for(const s of[-1,1]){l.m(x-.03,y-.09,s>0?.03:-.05,x+.03,y+.09,s>0?.05:-.03,'#3a4148',.006);l.r([x,y,s*.05],[x,y,s*.092],.011,.011,c,8);l.r([x+.008,y,s*.09],[x-.115,y-.008,s*.09],.011,.009,c,8)}};
 const holz=(o,auf)=>{rahmen(o);const l=fl(o,auf),F=['#96683f','#8a5e38','#a07248','#8f623b','#9a6b41'];for(let k=0;k<5;k++){const x=-.428+k*.1714;l.w(x+.002,.025,-.026,x+.169,2.205,.026,F[k],1)}
  for(const s of[-1,1]){const a=s>0?.026:-.05,b=s>0?.05:-.026;for(const y of[.24,1.72])l.w(-.41,y,a,.41,y+.13,b,'#7a5231');
   // Strebe schräg zwischen den Riegeln
   l.schraeg(-.4,.37,.27,1.72,.13,.026,.046,s,'#74502e');
   for(const y of[.27,1.75]){l.m(-.43,y,s>0?.048:-.057,.1,y+.065,s>0?.057:-.048,'#33393f',.003);for(const x of[-.36,-.18,.04])l.r([x,y+.032,s*.056],[x,y+.032,s*.065],.014,.009,'#59626a',8)}}
  griff(l,'#6d767d')};
 const blech=(o,auf)=>{rahmen(o);const l=fl(o,auf);l.m(-.43,.025,-.02,.43,2.205,.02,'#7b868d',.004);for(const s of[-1,1]){for(let k=0;k<13;k++){const x=-.36+k*.06;l.r([x,.09,s*.018],[x,2.14,s*.018],.019,.019,k%4===1?'#8e7f72':k%2?'#98a3a9':'#8b969d',6)}
   const a=s>0?.02:-.052,b=s>0?.052:-.02;for(const x of[-.43,.37])l.m(x,.025,a,x+.06,2.205,b,'#4d565d',.006);for(const y of[.025,1.06,2.135])l.m(-.43,y,a,.43,y+.07,b,'#4d565d',.006);for(const y of[.06,1.095,2.17])for(const x of[-.4,-.2,0,.2,.4])l.r([x,y,s*.052],[x,y,s*.062],.012,.008,'#a9b3b9',8);l.m(-.2,.45,s>0?.03:-.044,.08,.78,s>0?.044:-.03,'#9a5a34',.004)}
  griff(l)};
 const stahl=(o,auf)=>{rahmen(o,1);const l=fl(o,auf);l.m(-.43,.02,-.05,.43,2.205,.05,'#65717b',.012);for(const s of[-1,1]){const z=(a,b)=>s>0?[a,b]:[-b,-a],q=(x,y,X,Y,a,b,c,r=.006)=>{const[u,v]=z(a,b);l.m(x,y,u,X,Y,v,c,r)};q(-.38,.09,.38,.72,.048,.064,'#727f89');q(-.38,.8,.38,1.42,.048,.064,'#727f89');q(-.38,1.5,.38,2.12,.048,.064,'#727f89');q(-.2,1.7,.2,1.84,.062,.08,'#3b444d');q(-.16,1.735,.16,1.805,.078,.083,'#0d0f12',.002);
   for(const y of[.13,.68,.84,1.38,1.54,2.08])for(const x of[-.34,-.17,0,.17,.34])l.r([x,y,s*.063],[x,y,s*.073],.014,.009,'#a3afb8',8);
   // Handrad mit vier Speichen
   l.r([0,1.11,s*.06],[0,1.11,s*.12],.03,.026,'#8d979f',10);for(let k=0;k<16;k++){const a=k/16*TAU,b=(k+1)/16*TAU;l.r([Math.cos(a)*.15,1.11+Math.sin(a)*.15,s*.115],[Math.cos(b)*.15,1.11+Math.sin(b)*.15,s*.115],.014,.014,'#b8452f',7)}for(let k=0;k<4;k++){const a=k*TAU/4+.4;l.r([0,1.11,s*.115],[Math.cos(a)*.15,1.11+Math.sin(a)*.15,s*.115],.01,.01,'#a83e2c',6)}}
  for(const y of[.35,1.12,1.88])l.r([-.432,y-.1,0],[-.432,y+.1,0],.034,.034,'#3b444d',10)};
 const rolltor=(o,auf)=>{for(const s of o.zwei?[-1]:[-1,1])o.m(s>0?.44:-.5,0,-.075,s>0?.5:-.44,2.3,.075,'#4a525a',.006);o.r([-.44,2.13,0],[o.zwei?.5:.44,2.13,0],.15,.15,auf?'#89949b':'#59636b',18);o.m(-.5,2.26,-.15,.5,2.3,.15,'#4a525a',.006);const n=14,h=1.98/n;for(let k=auf?n-2:0;k<n;k++){const y=.02+k*h,c=!auf&&k===0||auf&&k===n-2?'#d6a734':k%2?'#8b969d':'#828d94';const xr=o.zwei?.5:.45;if(k===(auf?n-2:0))o.m(-.45,y+.01,-.012,xr,2.1,.012,'#5d676e',.002);o.m(-.45,y+.004,-.022,xr,y+h-.004,.022,c,.01);for(const s of[-1,1])o.r([-.45,y+h*.5,s*.018],[xr,y+h*.5,s*.018],h*.27,h*.27,c,6)}
  const y=auf?.02+(n-2)*h:.02;for(const s of[-1,1]){for(let k=0;k<6;k++)o.m(-.42+k*.15,y+.01,s>0?.03:-.046,-.35+k*.15,y+h-.012,s>0?.046:-.03,'#1c1f24',.003);if(!auf)o.m(-.09,.3,s>0?.03:-.07,.09,.34,s>0?.07:-.03,'#2c3238',.008)}};
 // Bunkertür: dick, mit Zahnkranz und Warnstreifen
 const panzer=(o,c,c2,rad)=>{rahmen(o,1);o.m(-.44,0,-.11,.44,2.24,.11,c,.02);for(const s of[-1,1]){const q=(x,y,X,Y,a,b,f,r=.008)=>s>0?o.m(x,y,a,X,Y,b,f,r):o.m(x,y,-b,X,Y,-a,f,r);q(-.38,.3,.38,2.1,.108,.128,c2);for(let k=0;k<6;k++)q(-.42+k*.143,.06,-.35+k*.143,.2,.108,.118,k%2?'#1c1f24':'#d6a734',.003);
   for(let k=0;k<20;k++){const a=k/20*TAU,b=(k+1)/20*TAU,R=.24;o.r([Math.cos(a)*R,1.25+Math.sin(a)*R,s*.15],[Math.cos(b)*R,1.25+Math.sin(b)*R,s*.15],.019,.019,rad,8)}for(let k=0;k<5;k++){const a=k*TAU/5+.3;o.r([0,1.25,s*.15],[Math.cos(a)*.24,1.25+Math.sin(a)*.24,s*.15],.013,.013,rad,7)}o.r([0,1.25,s*.12],[0,1.25,s*.18],.055,.045,'#aeb9c2',14);for(const x of[-.33,.33])for(const y of[.4,.8,1.25,1.7,2])o.r([x,y,s*.126],[x,y,s*.142],.022,.014,'#aeb9c2',8);
   for(const y of[.55,1.9])o.r([-.36,y,s*.14],[.36,y,s*.14],.024,.024,'#8d979f',10)}};
 Object.assign(MOEBB,{door:o=>holz(o,0),dooro:o=>holz(o,1),btuer:o=>blech(o,0),btuero:o=>blech(o,1),stuer:o=>stahl(o,0),stuero:o=>stahl(o,1),gtor:o=>rolltor(o,0),gtoro:o=>rolltor(o,1),ddoor:o=>panzer(o,'#4d5860','#5d6972','#c8a23a'),wktor:o=>panzer(o,'#5a4a3a','#6d5b46','#b8452f'),
  schl_key:o=>{for(const s of[-1,1]){o.m(.27,1.2,s>0?.05:-.095,.39,1.33,s>0?.095:-.05,'#b9922f',.014);for(let k=0;k<6;k++){const a=k/6*Math.PI,b=(k+1)/6*Math.PI;o.r([.33+Math.cos(a)*.038,1.33+Math.sin(a)*.05,s*.072],[.33+Math.cos(b)*.038,1.33+Math.sin(b)*.05,s*.072],.01,.01,'#c5ccd2',7)}o.m(.322,1.235,s>0?.094:-.098,.338,1.275,s>0?.098:-.094,'#15161a',.002)}},
  schl_code:o=>{for(const s of[-1,1]){const q=(x,y,X,Y,a,b,f)=>s>0?o.m(x,y,a,X,Y,b,f,.004):o.m(x,y,-b,X,Y,-a,f,.004);q(.24,1.18,.4,1.42,.05,.088,'#2c3238');q(.256,1.365,.384,1.405,.086,.091,'#58e08c');for(let k=0;k<9;k++)q(.258+k%3*.044,1.2+(k/3|0)*.05,.294+k%3*.044,1.238+(k/3|0)*.05,.086,.094,'#c9d0d4')}}});
 // Doppeltür: kein Pfosten in der Mitte, beide Flügel reichen bis zur Naht
 for(const k of['door','dooro','btuer','btuero','stuer','stuero','gtor','gtoro']){const f=MOEBB[k];MOEBB[k+'2']=o=>{o.zwei=1;return f(o)}}
 const TU=new Set(['door','btuer','stuer','gtor']);
 // Schloss sitzt sichtbar auf der geschlossenen Tür. Beim zweiten Flügel spiegelt die Doppeltür es mit.
 const d0=EGO.ding;EGO.ding=function(o,z,i,x,y,y0,...r){d0.call(this,o,z,i,x,y,y0,...r);const l=TU.has(o.id)&&z.lock&&z.lock[i];if(!l||!l.k||S.in)return;const wd=j=>istWd(O[z.o[j]]),a=!(wd(i-1)||wd(i+1))&&(wd(i-z.w)||wd(i+z.w))?-Math.PI/2:0;(this.teile('schl_'+l.k,0)||[]).forEach((q,k)=>this.rein(this.topf('schl'+l.k+k,q.g,q.s,{st:1,sch:0,max:24}),this.dreh(a,x+.5,y0,y+.5)))}}
