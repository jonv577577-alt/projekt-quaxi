// Restlicht: Essen, das nach Essen aussieht. Kotelett mit Knochen und Fettrand, Laib mit Einschnitten, schlanker Fisch.
'use strict';
{// Flache Scheibe mit rundem Rand; a = Umriss je Winkel
 const platte=(o,w,r,um,cs,n=100)=>o._(w,'#fff').ku([0,0,0],r,d=>{const q=Math.hypot(d[0],d[1]);return Math.pow((q/um(Math.atan2(d[1],d[0])))**4+d[2]**4,-.25)},n,cs),
  umr=a=>1+.13*Math.cos(a-.5)-.10*Math.cos(2*a+.4)+.05*Math.sin(3*a+1),lage=p=>{const a=Math.atan2(p[1]/.37,p[0]/.5);return[a,Math.hypot(p[0]/.5,p[1]/.37)/umr(a)]},
  // Abstand zum T-Knochen, der bündig in der Scheibe sitzt
  sg=(p,a,b)=>{const u=[b[0]-a[0],b[1]-a[1]],t=clamp(((p[0]-a[0])*u[0]+(p[1]-a[1])*u[1])/(u[0]*u[0]+u[1]*u[1]),0,1);return Math.hypot(p[0]-a[0]-u[0]*t,p[1]-a[1]-u[1]*t)},
  bein=p=>Math.min(sg(p,[-.36,.16],[.20,.225])-.034-.02*Math.abs(p[0]+.08),sg(p,[-.06,.2],[.0,-.13])-.026),
  steak=(o,F,gar)=>{platte(o,gar?'leder':'leder',[.5,.37,.115],umr,p=>{const[a,q]=lage(p),m=vnoise(p[0]*9+20,p[1]*11+20,3),f=vnoise(p[0]*15+4,p[1]*8+31,7),ad=clamp(1-Math.abs(m-.5)/.07,0,1)*clamp(f*2-.5,0,1),rand=q>.86+.05*Math.sin(a*5)&&Math.sin(a-.2)>-.45;
    const kb=bein(p);if(kb<0)return mixF(gar?'#dcc7a0':'#f3e9d8',gar?'#8d6a42':'#cf9d90',kb>-.012?.75:(vnoise(p[0]*24+9,p[1]*24+9,5)-.4));if(kb<.012)return farb(gar?'#2a160c':'#6b1219');if(rand)return mixF(F[2],F[3],vnoise(p[0]*14+3,p[1]*14+3,9)*1.3-.3);if(gar){const l=((p[0]*.8+p[1]*.6)*7.2%1+1)%1;if(l<.24&&Math.abs(p[2])>.06)return farb(F[4])}
    const g=mixF(F[0],F[1],vnoise(p[0]*6+12,p[1]*6+12,11)*1.8-.4),W=farb(F[2]);return g.map((v,i)=>lerp(v,W[i],ad*(gar?.3:.55)))})};
 SACHEN.fleisch=o=>steak(o,['#7d1620','#b33a3c','#f0dccb','#e2bfa8'],0);
 SACHEN.braten=o=>steak(o,['#5b2f17','#8b5129','#c98f4e','#9a6230','#24130b'],1);
 // Laib: unten flach, oben drei schräge Einschnitte, in denen die helle Krume aufgeht
 const ritz=p=>{const x=p[0]+p[2]*.55,i=Math.round(x/.27);return Math.abs(i)<2?Math.abs(x-i*.27):9};
 SACHEN.brot=o=>{o._('matt','#fff').ku([0,0,0],[.58,.27,.29],d=>{const e=Math.pow(Math.abs(d[0])**2.6+(d[1]*d[1]+d[2]*d[2])**1.3,-1/2.6),x=ritz([d[0]*e*.58,0,d[2]*e*.29]),o1=clamp((d[1]-.25)*2,0,1);let k=e*(1+(vnoise(d[0]*4+9,d[2]*4+d[1]*3+9,3)-.5)*.05);if(d[1]<0)k*=1-.36*Math.min(1,-d[1]*1.5)**2;return k+o1*(x<.045?.055:x<.075?.075*(1-(x-.045)/.03):0)},72,p=>{const x=ritz(p),n=vnoise(p[0]*13+9,p[2]*13+9,4),m=vnoise(p[0]*34+9,p[2]*34+p[1]*20+9,6);
   if(p[1]>.12&&x<.047)return mixF('#f1dcb0','#d9ab6a',m*1.3-.2+x*6);if(p[1]>.1&&x<.066)return farb('#6f3a16');const mehl=p[1]>.08&&n>.56?(n-.56)*3.2:0,b=mixF('#c4803c','#7d431b',(p[1]<-.05?.35:.8-p[1]*1.6)+(m-.5)*.6);return[0,1,2].map(i=>lerp(b[i],farb('#efe2c8')[i],clamp(mehl,0,.75)))})};
 // Fisch: schlanker Körper, seitlich flach, mit Rücken, Seitenlinie, Bauch und Kiemen
 const fisch=(o,F,gar)=>{const h=t=>t<.03?.05+t*1.6:Math.max(.036,.158*Math.pow(Math.sin(Math.PI*Math.pow(clamp(t*.93+.05,0,1),.62)),.85)),m=gar?'leder':'nass';o._(m,'#fff').rohr(bogenP(t=>[-.56+t*.98,Math.sin(t*Math.PI)*.012,0],40),h,30,{cs:p=>{const t=(p[0]+.56)/.98,y=p[1]/Math.max(.03,h(t)),n=vnoise(p[0]*16+20,p[1]*20+20,3),s=Math.sin(p[0]*95+Math.sin(p[1]*70)*1.4)*.06;
    if(gar){const l=((p[0]*7+p[1]*3)%1+1)%1;if(l<.2)return farb(F[3]);return mixF(F[1],F[0],.4+y*.5+(n-.5))}if(Math.abs(t-.235-.05*(1-y*y))<.011&&Math.abs(y)<.85)return farb('#3c4a48');if(Math.abs(y-.06)<.07&&t>.27)return mixF(F[2],F[0],.25);const c=mixF(F[1],F[0],.5+y*1.25+s+(n-.5)*.3);return y>.25&&vnoise(p[0]*30+7,p[1]*30+7,9)>.68?mixF('#2a3634','#1c2422',n):c}});
   for(const t of o.t.slice(-1))for(let i=2;i<t.p.length;i+=3){t.p[i]*=.52;t.n[i]*=1.7}
   const fl=(L,d=.007)=>o._(m,F[gar?3:0]).um(L,-d,d,.003);fl([[.38,.03],[.60,.19],[.565,.06],[.55,0],[.565,-.06],[.60,-.17],[.38,-.03]]);fl([[-.12,.13],[-.05,.235],[.06,.20],[.12,.12]]);fl([[.20,.075],[.25,.135],[.29,.06]]);fl([[.10,-.11],[.17,-.19],[.22,-.085]]);fl([[-.10,-.13],[-.02,-.215],[.02,-.125]]);
   for(const s of[-1,1]){o._(m,F[2]).an([-.27,-.05,s*.077],[s*.35,0,-.4],1,()=>o.um([[0,-.025],[.16,-.055],[.17,.02],[0,.025]],-.005,.005,.002));if(!gar)o._('gold','#c9b26a').ku([-.475,.035,s*.052],[.026,.026,.01],null,14);o._('glas',gar?'#e8e0d0':'#0a0b0c').ku([-.475,.035,s*.056],[.015,.015,.012],null,12)}};
 SACHEN.fisch=o=>fisch(o,['#4a6660','#dfe3dd','#c98d86','#2a3634'],0);SACHEN.bfisch=o=>fisch(o,['#5a3318','#c08345','#8b5527','#25140b'],1);
 if(typeof ZEUG3==='object')delete ZEUG3.E.brot;UMFASS.G.fleisch=.95;UMFASS.A.fleisch={x:.02}}
