// Restlicht: schlanke Leiste unten (eine Reihe) und die ruhig gezeichnete Übersichtskarte.
'use strict';
{const S1={bbag:'<path d="M8 6.500V5a4 4 0 0 1 8 0v1.500h1.200A2.800 2.800 0 0 1 20 9.300V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9.300a2.800 2.800 0 0 1 2.800-2.800zm2 0h4V5a2 2 0 0 0-4 0zM7.500 13v2H11v1.500h2V15h3.500v-2z"/>',
  bcra:'<path d="M14.300 3.200a5.200 5.200 0 0 0-4.600 7.100l-6.300 6.300a2.400 2.400 0 0 0 0 3.400l.6.6a2.400 2.400 0 0 0 3.400 0l6.300-6.300a5.200 5.200 0 0 0 7-5.900l-3.100 3-3-.8-.8-3 3-3.100a5.200 5.200 0 0 0-2.500-1.300z"/>',
  bbui:'<path d="M12 3.200 2.600 10.800l1.300 1.600L5 11.500V20.500h5.300v-5.300h3.400v5.300H19v-9l1.100.9 1.300-1.600z"/>'};
 for(const k in S1){const b=$(k),t=b.textContent;b.setAttribute('aria-label',t);b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${S1[k]}</svg><small>${t}</small>`}
 const n=document.createElement('div');n.id='hnam';$('bot').prepend(n);
 // Name des gewählten Gegenstands: kurz beim Wechseln, dann ist das Bild wieder frei
 let alt='',t=0;const h0=UI.hud;UI.hud=function(...a){const r=h0.apply(this,a),e=P&&P.inv[P.sel],k=P?P.sel+'|'+(e?e.i:''):'';if(k!==alt){alt=k;n.textContent=e?I[e.i].n:'';n.classList.toggle('an',!!e);t=performance.now()}else if(t&&performance.now()-t>1700){t=0;n.classList.remove('an')}return r}}
// ---------- Übersichtskarte ----------
NAVI.gross=function(){const z=S.over;if(this.gz===z&&this.gc)return this.gc;this.gz=z;const F=Math.ceil(z.w/1024),n=Math.ceil(z.w/F),N=n*n,W=z.w,FF=F*F,R=new Float32Array(N*3),ba=new Float32Array(N),art=new Uint8Array(N),nah=new Uint8Array(N);
  const so=new Uint8Array(O.length);O.forEach((o,k)=>{if(o)so[k]=o.wall?2:o.tl==='axe'&&o.so?1:0});
  for(let b=0;b<n;b++)for(let a=0;a<n;a++){let st=0,ha=0,w=0,m=0,r=0,g=0,bl=0,wa=0;for(let v=0;v<F;v++)for(let u=0;u<F;u++){const x=a*F+u,y=b*F+v;if(x>=W||y>=z.h)continue;const i=y*W+x,t=z.g[i],o=so[z.o[i]];if(t===G.WATER){w++;continue}if(t===G.ROAD||t===G.WOOD&&!z.o[i])st++;if(o===2)ha++;else if(o)wa++;const q=GR[t][2];r+=q[0];g+=q[1];bl+=q[2];m++}
    const k=b*n+a;if(m&&!(st&&m===st)){R[k*3]=r/m;R[k*3+1]=g/m;R[k*3+2]=bl/m}else{R[k*3]=112;R[k*3+1]=122;R[k*3+2]=84}ba[k]=wa/FF;art[k]=w*2>FF?1:ha?3:st?2:0}
  // Weich zeichnen, nur über Land gemittelt
  const wei=(A,s)=>{const T1=new Float32Array(A.length);for(const[d,X,Y]of[[1,A,T1],[n,T1,A]])for(let i=0;i<N;i++){let c=0;const v=[0,0,0];for(let j=-2;j<=2;j++){const k=i+j*d;if(k<0||k>=N||art[k]===1||d===1&&((k/n|0)!==(i/n|0)))continue;c++;for(let e=0;e<s;e++)v[e]+=X[k*s+e]}for(let e=0;e<s;e++)Y[i*s+e]=c?v[e]/c:X[i*s+e]}};wei(R,3);wei(ba,1);
  // Abstand zum Ufer für flaches Wasser
  nah.fill(12);for(let i=0;i<N;i++)if(art[i]!==1)nah[i]=0;for(let i=n+1;i<N;i++)nah[i]=Math.min(nah[i],nah[i-1]+1,nah[i-n]+1);for(let i=N-n-2;i>=0;i--)nah[i]=Math.min(nah[i],nah[i+1]+1,nah[i+n]+1);
  const c=cv(n,n),im=c.x.createImageData(n,n),d=im.data;for(let i=0;i<N;i++){const k=i*4,a=i%n,b=i/n|0;let r,g,q;if(art[i]===1){const f=Math.max(0,1-nah[i]/9);r=52+f*f*52;g=100+f*f*50;q=128+f*f*36}else{const w=Math.min(1,ba[i]*3.4),h=.95+(vnoise(a*.05,b*.05,9)-.5)*.16+(vnoise(a*.05-.06,b*.05-.06,9)-vnoise(a*.05+.06,b*.05+.06,9))*1.1;r=R[i*3];g=R[i*3+1];q=R[i*3+2];const m=(r+g+q)/3;r=(r*.82+m*.18)*(1-w)+58*w;g=(g*.82+m*.18)*(1-w)+84*w;q=(q*.82+m*.18)*(1-w)+56*w;r*=h;g*=h;q*=h;if(nah[i+1]&&a<n-1||nah[i-1]||nah[i+n]||nah[i-n]){r=r*.62+78*.2;g=g*.62+72*.2;q=q*.62+58*.2}
      if(art[i]===2){r=214;g=196;q=158}else if(art[i]===3){r=150;g=74;q=54}}d[k]=r;d[k+1]=g;d[k+2]=q;d[k+3]=255}
  c.x.putImageData(im,0,0);return this.gc=c};
