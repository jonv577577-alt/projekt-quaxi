// Restlicht: Repetierflinte und runde Holzschäfte. Schäfte entstehen aus Querschnitten entlang der Waffe,
// deshalb haben sie echte Rundungen statt flacher Bretter.
'use strict';
// L: Querschnitte. ax 'z': [z, Mitte y, halbe Höhe, halbe Breite], ax 'y': [y, Mitte z, halbe Tiefe, halbe Breite]. e: 2 rund, 4 kantig
function schaftNetz(N,L,m,F,o={}){const n=o.n||22,e=2/(o.e||2.4),s=o.s||4,ay=o.ax==='y',c0=farb(F),R=[],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  if(o.hart)R.push(...L);else for(let i=0;i+1<L.length;i++){const a=L[Math.max(0,i-1)],b=L[i],c=L[i+1],d=L[Math.min(L.length-1,i+2)];for(let q=0;q<s;q++)R.push(b.map((v,k)=>k?cr(a[k],v,c[k],d[k],q/s):v+(c[0]-v)*q/s))}if(!o.hart)R.push(L[L.length-1]);
  const po=(w,x)=>Math.sign(w)*Math.pow(Math.abs(w),x),pt=(i,j)=>{const q=R[clamp(j,0,R.length-1)],a=i/n*TAU,x=po(Math.cos(a),e)*q[3],h=po(Math.sin(a),e)*q[2];return ay?[x,q[0],q[1]+h]:[x,q[1]+h,q[0]]},
   mi=j=>{const q=R[j];return ay?[0,q[0],q[1]]:[0,q[1],q[0]]},kz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mn=(a,b)=>a.map((v,k)=>v-b[k]),
   nn=(i,j)=>{let v=kz(mn(pt(i+.5,j),pt(i-.5,j)),mn(pt(i,j+1),pt(i,j-1)));const l=Math.hypot(...v)||1,r=mn(pt(i,j),mi(j)),f=v[0]*r[0]+v[1]*r[1]+v[2]*r[2]<0?-1:1;return v.map(x=>x*f/l)},
   uv=(p,i)=>WAF.uv(m,ay?p[1]*1.6-.2:p[2],Math.abs(((i/n+.25)%1)*2-1)*.22-.12),
   vier=(P,M,I0)=>{const k=kz(mn(P[1],P[0]),mn(P[2],P[0])),w=M[0].map((v,q)=>v+M[2][q]);if(k[0]*w[0]+k[1]*w[1]+k[2]*w[2]<0){P.reverse();M.reverse();I0.reverse()}const u0=N.u.length;N.quad(P[0],P[1],P[2],P[3],M,undefined,c0);N.u.length=u0;P.forEach((p,q)=>N.u.push(...uv(p,I0[q])))};
  for(let j=0;j+1<R.length;j++)for(let i=0;i<n;i++)vier([pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)],[nn(i,j),nn(i+1,j),nn(i+1,j+1),nn(i,j+1)],[i,i+1,i+1,i]);
  for(const j of[0,R.length-1]){const M=mi(j),d=mn(M,mi(j?j-1:1)),l=Math.hypot(...d)||1,u=d.map(v=>v/l);for(let i=0;i<n;i+=2)vier([pt(i,j),pt(i+1,j),pt(i+2,j),M.slice()],[u,u,u,u],[i,i+1,i+2,i])}}
{const HO='#6b452b',ST='#4a4a49',DU='#2e2f30',HE='#8d8b85',GU='#232120';
 // Granatwerfer: runder Schaft und Griff
 const w0=WAF.M.werfer;WAF.M.werfer=b=>{let k=0;w0({...b,umr:(...a)=>{const n=k++;if(n>2)b.umr(...a)}});
  schaftNetz(b.N,[[.045,.014,.026,.019],[.09,.01,.024,.0185],[.15,.001,.031,.0195],[.22,-.012,.043,.021],[.296,-.022,.054,.0225]],0,HO);
  schaftNetz(b.N,[[.292,-.022,.054,.0225],[.298,-.022,.0565,.0238],[.314,-.0225,.0565,.0238],[.321,-.0225,.052,.021]],3,GU,{hart:1});
  schaftNetz(b.N,[[.022,.004,.027,.0165],[-.02,.009,.0235,.017],[-.06,.016,.0215,.0178],[-.092,.022,.0225,.018],[-.108,.0245,.021,.0165]],0,HO,{ax:'y'})};
 // Maschinenpistole: runder Holzgriff mit Riffelung, Stütze mit Gummirohr statt gestapelter Lederklötze
 const m0=WAF.M.mp;WAF.M.mp=b=>{m0({...b,umr:(L,x0,x1,m,F,...r)=>{if(m===0||m===3&&/^#(5b4330|4d3828|6a4d36|5c422e)$/.test(F))return;b.umr(L,x0,x1,m,F,...r)}});
  schaftNetz(b.N,[[.02,.004,.026,.0162],[-.014,.009,.0235,.017],[-.05,.0155,.0222,.0182],[-.085,.021,.0232,.0184],[-.104,.024,.0222,.017],[-.11,.0245,.018,.0135]],0,HO,{ax:'y'});
  for(const s of[-1,1])for(let i=0;i<6;i++){const y=-.032-i*.0095,z=.0125+(-.032-y)*.17;b.umr([[z-.011,y+.0012],[z+.011,y+.0012],[z+.011,y-.0012],[z-.011,y-.0012]],s>0?.0168:-.0192,s>0?.0192:-.0168,3,'#1d1712',.0005)}
  for(const s of[-1,1])b.rohr([s*.017,.03,.24],[s*.017,-.036,.2578],.0088,.0088,3,'#26221f',14);b.rohr([-.0175,-.052,.262],[.0175,-.052,.262],.0088,.0088,3,'#26221f',14)};
 // Repetierflinte
 WAF.M.donner=({umr,rohr,ring,band,niete,N})=>{
  // Schaft: schmaler Hals, tiefer Kolben, Gummikappe
  schaftNetz(N,[[.028,.036,.027,.0172],[.052,.024,.0235,.0168],[.085,.008,.0225,.0172],[.13,-.004,.028,.0185],[.2,-.017,.043,.0205],[.292,-.029,.058,.022]],0,HO);
  schaftNetz(N,[[.29,-.029,.058,.022],[.294,-.029,.06,.0232],[.312,-.03,.06,.0232],[.319,-.03,.0555,.0205]],3,GU,{hart:1});for(const z of[.299,.306])schaftNetz(N,[[z,-.0296,.0612,.0239],[z+.002,-.0296,.0612,.0239]],3,'#121110',{hart:1});
  // Gehäuse mit gewölbtem Rücken, Auswurföffnung und Verschluss dahinter
  schaftNetz(N,[[.034,.04,.026,.0165],[.024,.0455,.0325,.0188],[.012,.0475,.0345,.0195],[-.166,.0475,.0345,.0195],[-.174,.0475,.0325,.018]],1,ST,{hart:1,e:4.2,n:28});
  umr([[-.045,.0705,.004],[-.122,.0705,.004],[-.122,.0465,.004],[-.045,.0465,.004]],.0186,.02,3,'#0d0e0f',.0004);umr([[-.05,.067,.002],[-.112,.067,.002],[-.112,.05,.002],[-.05,.05,.002]],.0192,.0206,2,'#b4b3ac',.0005);rohr([.0204,.0585,-.056],[.0212,.0585,-.056],.0034,.0034,2,'#6a6964',10);
  for(const s of[-1,1])for(const z of[-.012,-.142])niete(s*.0201,.024,z,.0034,2,HE);
  // Ladeöffnung unten, Abzugsgruppe
  umr([[-.07,.0148],[-.15,.0148],[-.146,.0118,.002],[-.074,.0118,.002]],-.0112,.0112,3,'#101112',.0008);umr([[.02,.018],[-.062,.018],[-.056,.006,.004],[.014,.006,.004]],-.0105,.0105,1,DU,.002);
  band([[.012,.007],[.006,-.018],[-.012,-.029],[-.036,-.0285],[-.052,-.016],[-.056,.007]],.0105,.0034,1,DU);band([[-.012,.008],[-.018,-.006],[-.013,-.018]],.006,.0045,2,HE);rohr([-.0125,.0105,.006],[.0125,.0105,.006],.0036,.0036,2,'#a8402e',10);
  // Lauf mit Schiene, Röhrenmagazin mit Kappe, Klammer dazwischen
  rohr([0,.062,-.165],[0,.062,-.57],.0136,.0118,1,ST,24,.8);ring(-.176,.062,.0158,.012,1,DU,24);umr([[-.17,.0745],[-.556,.0735],[-.556,.0772],[-.17,.0785]],-.0042,.0042,1,DU,.0008);for(let i=0;i<9;i++)umr([[-.2-i*.039,.0737],[-.222-i*.039,.0737],[-.222-i*.039,.0762],[-.2-i*.039,.0762]],-.0046,.0046,3,'#0c0d0e',.0003);rohr([0,.0765,-.552],[0,.0825,-.552],.0026,.0026,2,'#c7a45a',10);
  rohr([0,.0325,-.165],[0,.0325,-.478],.0122,.0122,1,ST,22);ring(-.482,.0325,.0142,.02,1,DU,22);for(let i=0;i<4;i++)ring(-.476-i*.004,.0325,.0147,.0018,2,'#5d5c58',22);rohr([0,.0325,-.492],[0,.0325,-.499],.0142,.0095,1,DU,22);
  umr([[-.446,.079,.004],[-.462,.079,.004],[-.462,.0165,.004],[-.446,.0165,.004]],-.0065,.0065,1,DU,.002);ring(-.454,.062,.0162,.014,1,DU,24);ring(-.454,.0325,.0158,.014,1,DU,22);niete(.0072,.0478,-.454,.0036,2,HE);
  // Trageriemenöse
  band([[.225,-.066],[.226,-.08],[.24,-.084],[.253,-.08],[.254,-.072]],.004,.0032,2,HE)};
 // Vorderschaft: gerilltes Holz, läuft beim Durchladen auf dem Röhrenmagazin zurück
 WAF.M['donner.schl']=({umr,N})=>{const L=[[-.252,.0315,.0165,.0185],[-.257,.0305,.0205,.0225]];for(let i=0;i<9;i++){const z=-.266-i*.0125;L.push([z,.0295,.0235,.0252],[z-.0085,.0295,.0235,.0252],[z-.0098,.0298,.0216,.0232],[z-.0112,.0298,.0216,.0232])}L.push([-.386,.0305,.0215,.0232],[-.394,.032,.0165,.018]);schaftNetz(N,L,0,HO,{hart:1,e:2.8});
  for(const s of[-1,1])umr([[-.15,.036],[-.262,.036],[-.262,.029],[-.15,.029]],s>0?.0132:-.0158,s>0?.0158:-.0132,2,'#8a8882',.0006)};
 Object.assign(SCHW.donner,{m:[0,.062,-.585],s:.0865,v:.1});Object.assign(GRIFFE.donner,{r:[0,-.006,.06,-.75,.94],l:[0,.014,-.32,'v',1.08]});
}
