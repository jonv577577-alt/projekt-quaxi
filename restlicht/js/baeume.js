// Restlicht: hohe Bäume nach eigenem Entwurf. Lange, oft kahle Stämme und Kronen weit über dem Kopf, damit man im Wald wirklich unter Bäumen steht.
// Fichte: Astquirle hängen durch und werden nach oben kürzer, unten stehen tote Aststümpfe. Laubbaum: geschwungener Stamm, Äste, Laub an den Astenden.
'use strict';
const BAUM={
 // Geschwungener Stamm aus mehreren Stücken: Punkte [x,y,z,r]
 stamm(N,P,n,C){for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1];N.rohr([a[0],a[1],a[2]],[b[0],b[1],b[2]],a[3],b[3],n,C,[0,0,2,3])}},
 an(P,y){for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1];if(y<=b[1]||i+2===P.length){const q=clamp((y-a[1])/(b[1]-a[1]),0,1);return[0,1,2,3].map(k=>lerp(a[k],b[k],q))}}},
 fichte(v){const r=RNG(v*41+13),St=new Netz(),N=new Netz(),H=[12.4,15.2,10.6][v],k0=[3.1,4.6,2.3][v],W0=[2.25,2.1,2.05][v],b=(r()-.5)*.3,C=[1,1,1];
  const P=[[0,-.15,0,.33],[0,.45,0,.235],[b*.3,H*.38,.04,.185],[b,H*.72,.02,.1],[b*1.1,H*.985,0,.02]];this.stamm(St,P,8,C);
  // Wurzelanläufe
  for(let k=0;k<5;k++){const a=k*1.257+r()*.5;St.rohr([Math.cos(a)*.12,.42,Math.sin(a)*.12],[Math.cos(a)*.5,-.1,Math.sin(a)*.5],.1,.05,4,C)}
  // tote Äste unter der Krone
  for(let k=0;k<9;k++){const y=1.9+k/9*(k0-1.2)+r()*.3,q=this.an(P,y),a=k*2.4+r(),l=.35+r()*.75;St.rohr([q[0],y,q[2]],[q[0]+Math.cos(a)*l,y-.05-r()*.2,q[2]+Math.sin(a)*l],.022,.007,3,[.8,.74,.68])}
  const[A,B,E,F]=FOTO.B.nadel,L=Math.round((H-k0)*2.05);
  for(let l=0;l<L;l++){const q=l/(L-1),y=k0+q*(H-k0-.55),p=this.an(P,y),un=smooth01(q/.12),w=W0*Math.pow(1-q*.94,.8)*(.62+.38*un)*(.85+r()*.3),n=q<.8?4:3;
   for(let k=0;k<n;k++){const a=k/n*TAU+l*1.17+r()*.6,c=Math.cos(a),s=Math.sin(a),W=w*(.8+r()*.42),nei=lerp(.36,-.32,q)+(r()-.5)*.2,b1=W*.36+.1,ro=(r()-.5)*.8,ax=[c*Math.cos(nei),-Math.sin(nei),s*Math.cos(nei)],qu=[-s*Math.cos(ro)*b1,Math.sin(ro)*b1,c*Math.cos(ro)*b1],X=(t,z)=>[p[0]+ax[0]*W*t+qu[0]*z,y+ax[1]*W*t+qu[1]*z-W*.13*t*t,p[2]+ax[2]*W*t+qu[2]*z],h=.72+q*.4+r()*.2,i=GRAU3(h*.5),m=GRAU3(h*.95),o=GRAU3(h*1.22),um=lerp(A,E,.5),nn=[c*.55,.8,s*.55];
    // zwei Stücke je Ast, damit er sichtbar durchhängt
    N.quad(X(0,-1),X(.5,-1),X(.5,1),X(0,1),nn,[A,B,um,B,um,F,A,F],[i,m,m,i]);N.quad(X(.5,-1),X(1,-1),X(1,1),X(.5,1),nn,[um,B,E,B,E,F,um,F],[m,o,o,m])}}
  const t=P[4];for(let k=0;k<3;k++){const a=k*1.05,c=Math.cos(a)*.13,s=Math.sin(a)*.13,y=H-1.05;N.quad([t[0]-c,y,-s],[t[0]+c,y,s],[t[0]+c*.2,y+1.45,s*.2],[t[0]-c*.2,y+1.45,-s*.2],[0,1,0],[A,B,A,F,E,F,E,B],[GRAU3(.9),GRAU3(.9),GRAU3(1.15),GRAU3(1.15)])}
  return[St.fertig(),N.fertig()]},
 laub(v){const bi=v===1,r=RNG(v*53+29),St=new Netz(),N=new Netz(),H=[10.4,12.6,9.2][v],R0=[.31,.2,.34][v],C=bi?[1.5,1.56,1.75]:[1,1,1],sx=(r()-.5)*(bi?.5:.9),sz=(r()-.5)*(bi?.5:.9);
  const P=[[0,-.15,0,R0*1.4],[0,.5,0,R0],[sx*.35,H*.24,sz*.2,R0*.86],[sx*.7,H*.46,sz*.8,R0*.66],[sx,H*.68,sz,R0*.4],[sx*1.1,H*.9,sz*.9,R0*.12]];this.stamm(St,P,bi?8:9,C);
  for(let k=0;k<5;k++){const a=k*1.257+r()*.5;St.rohr([Math.cos(a)*R0*.5,.45,Math.sin(a)*R0*.5],[Math.cos(a)*R0*2.1,-.1,Math.sin(a)*R0*2.1],R0*.4,R0*.18,4,C)}
  const En=[],n=[9,11,9][v],B0=[2.9,1.9,3][v],y0=[.34,.36,.28][v];
  for(let k=0;k<n;k++){const q=k/(n-1),y=H*lerp(y0,.86,q),p=this.an(P,y),a=k*2.4+v+r()*.5,l=B0*(bi?1-q*.45:Math.sin(lerp(.75,2.45,q)))*(.82+r()*.34),st=lerp(.55,1.15,q)*(bi?1.15:1),m=[p[0]+Math.cos(a)*l*.5,y+l*.5*Math.sin(st)*.75,p[2]+Math.sin(a)*l*.5],e=[p[0]+Math.cos(a+.2)*l,y+l*Math.sin(st),p[2]+Math.sin(a+.2)*l],w=p[3]*.45;
   St.rohr([p[0],y,p[2]],m,w,w*.6,5,C);St.rohr(m,e,w*.6,w*.2,4,C);const f=[m[0]+Math.cos(a-.9)*l*.42,m[1]+l*.32,m[2]+Math.sin(a-.9)*l*.42];St.rohr(m,f,w*.45,w*.15,4,C);En.push([e,1],[f,.86]);if(!bi||q<.6)En.push([[m[0],m[1]+.35,m[2]],.7])}
  En.push([[P[5][0],H*.93,P[5][2]],1.05],[[P[5][0]+.4,H*.84,P[5][2]-.3],.95]);
  const my=H*.66,T=bi?['laubc','laubc']:['lauba','laubb'];
  for(const[e,g]of En){const K=2;let a=r()*TAU;for(let k=0;k<K;k++){const w=(bi?1.3:1.34)*g*(.85+r()*.35),c=Math.cos(a),s=Math.sin(a),ne=(k?1:-1)*(.25+r()*.5),d=[e[0]*.9,Math.max((e[1]-my)*.8+1.3,.45),e[2]*.9],l=Math.hypot(...d)||1,h=clamp(.62+(e[1]/H-.35)*.75+Math.hypot(e[0],e[2])*.07,.55,1.25)*(.9+r()*.2);
    FOTO.karte(N,T[k],[e[0],e[1]+.1,e[2]],[c*w,0,s*w],[-s*w*.74*Math.sin(ne),w*.74*Math.cos(ne),c*w*.74*Math.sin(ne)],d.map(x=>x/l),GRAU3(h*.68),GRAU3(h*1.16));a+=1.35+r()*.5}}
  return[St.fertig(),N.fertig()]}};
/* Unter der Krone scheint es grün durch, nie schwarz */BAUM.unten=function(g){const c=g.attributes.color;for(let k=0;k<c.count;k++)c.setXYZ(k,c.getX(k)*.62+.25,c.getY(k)*.62+.29,c.getZ(k)*.62+.16);return g};
const smooth01=q=>{q=clamp(q,0,1);return q*q*(3-2*q)};
{const t0=EGO.teil0;EGO.teil0=function(id,v,fern){if(!FOTO.da||fern||!/^(oak|pine|eistanne)$/.test(id))return t0.call(this,id,v,fern);const laub={wind:.02,ab:1.2};
  if(id==='oak'){const[a,b]=BAUM.laub(v);return[{g:a,s:M3.rinde},{g:BAUM.unten(kronenTiefe(b)),s:FOTO.gruen({...laub,ton:v===1?[.8,.9,.6]:[.7,.8,.58]})}]}
  const e=id==='eistanne',[a,b]=BAUM.fichte(v);return[{g:a,s:M3.rindek||(M3.rindek=FOTO.rinde('kiefernrinde',1.1))},{g:kronenTiefe(b,1),s:FOTO.gruen(e?{...laub,schnee:1}:{...laub,ton:[.66,.6,.6]})}]}}
