// Restlicht: genaue Karte für Navi und Kartenfenster, dazu der auslaufende Rotor nach dem Aussteigen
'use strict';
const NAVI={P:4,ab:0,
  // Karte mit 4 Bildpunkten je Feld. Wird streifenweise frisch gehalten, damit nie ein Bild stockt
  karte(voll){const z=S.over,N=this.P;if(this.z!==z||!this.c){this.z=z;this.c=cv(z.w*N,z.h*N);this.ab=0;voll=1}const n=voll?z.h:6;let y=this.ab;for(let a=0;a<n;a+=8){const h=Math.min(8,n-a,z.h-y);this.streifen(z,y,h);y+=h;if(y>=z.h)y=0}this.ab=y;return this.c},
  streifen(z,y0,h){const N=this.P,W=z.w,im=this.c.x.createImageData(W*N,h*N),d=im.data,g=(x,y)=>x<0||y<0||x>=W||y>=z.h?G.WATER:z.g[y*W+x];
    for(let y=y0;y<y0+h;y++)for(let x=0;x<W;x++){const i=y*W+x,t=z.g[i],nw=t===G.WATER,o=O[z.o[i]],q=nw?[58,112,140]:GR[t][2],uf=nw&&(g(x-1,y)!==t||g(x+1,y)!==t||g(x,y-1)!==t||g(x,y+1)!==t),ho=nw?1:.94+vnoise(x*.13,y*.13,9)*.22;
      let art=0,f=null;if(o){if(o.wall||o.use==='door'){art=1;f=o.st?[242,196,92]:[222,214,200]}else if(o.st){art=2;f=[242,196,92]}else if(o.tl==='axe'&&o.so&&o.id!=='bush'){art=3;f=/pine|eis|tanne/.test(o.id)?[34,66,46]:[52,88,42]}else if(o.tl==='pick'&&o.so){art=3;f=[142,144,146]}}
      for(let b=0;b<N;b++)for(let a=0;a<N;a++){let c=q,s=ho*(.96+hash(x*N+a,y*N+b,3)*.08);if(uf){c=[120,170,182]}if(art===1){c=f;s=1}else if(art===2&&a&&b&&a<N&&b<N){c=f;s=1}else if(art===3&&(a+b+x+y)%5&&hyp(a-1.5,b-1.5)<2.2){c=f;s=.86+(3-a-b)*.07}const k=((y-y0)*N+b)*W*N*4+(x*N+a)*4;d[k]=c[0]*s;d[k+1]=c[1]*s;d[k+2]=c[2]*s;d[k+3]=255}}
    this.c.x.putImageData(im,0,y0*N)},
  orte(){return S.over.poi.filter(p=>p.n&&p.k!=='schatz')}};
// Links schmal die Flugdaten, rechts groß die Karte. Vorn ist oben, alle Ortsnamen stehen aufrecht
EGO.heliMonitor=function(X,w){const H=HST,F=(g,f=600)=>X.font=`${f} ${g}px "Barlow Semi Condensed",sans-serif`,R=(x,y,a,b,c)=>{X.fillStyle=c;X.fillRect(x,y,a,b)},t=(s,x,y,g,c,al='left')=>{F(g);X.textAlign=al;X.fillStyle=c;X.fillText(s,x,y)};R(0,0,768,320,'#0b0d0e');
  // Horizont
  X.save();X.beginPath();X.roundRect(8,8,176,138,10);X.clip();X.translate(96,77);X.rotate(-H.ro*1.6);const p=H.nk*260;R(-200,-300+p,400,300,'#2f78b4');R(-200,p,400,300,'#7a5a34');R(-200,p-2,400,4,'#fff');for(const k of[-1,1])R(-20,p+k*30-1,40,3,'#ffffffcc');X.restore();X.strokeStyle='#ffcf5a';X.lineWidth=6;X.beginPath();X.moveTo(40,77);X.lineTo(74,77);X.lineTo(84,88);X.moveTo(152,77);X.lineTo(118,77);X.lineTo(108,88);X.stroke();R(92,73,8,8,'#ffcf5a');
  const v=Math.round(hyp(H.vx,H.vy)/T*3.6);t(v,50,192,42,'#fff','center');t('km/h',50,216,22,'#b8c4c8','center');t(Math.round(w.h),142,192,42,'#fff','center');t('m hoch',142,216,22,'#b8c4c8','center');
  const bal=(y,n,q,c)=>{t(n,10,y+22,24,'#fff');R(76,y+6,108,17,'#39424a');R(76,y+6,108*clamp(q/100,0,1),17,c)};bal(232,'Tank',w.t,w.t<20?'#ff5a3c':'#6fd08a');bal(268,'Zelle',w.hp,w.hp<35?'#ff5a3c':'#6fd08a');
  // Karte
  const x0=194,y0=8,B=566,Q=304,mx=x0+B/2,my=y0+Q*.6,g=3.7,M=NAVI.karte(),N=NAVI.P,wi=-w.a-Math.PI/2,C1=Math.cos(wi),S1=Math.sin(wi);
  X.save();X.beginPath();X.roundRect(x0,y0,B,Q,10);X.clip();R(x0,y0,B,Q,'#3a7090');X.translate(mx,my);X.rotate(wi);const r=110,sx=clamp((w.x/T-r)*N,0,M.width),sy=clamp((w.y/T-r)*N,0,M.height),ex=clamp((w.x/T+r)*N,0,M.width),ey=clamp((w.y/T+r)*N,0,M.height);X.imageSmoothingEnabled=true;if(ex>sx&&ey>sy)X.drawImage(M,sx,sy,ex-sx,ey-sy,(sx/N-w.x/T)*g,(sy/N-w.y/T)*g,(ex-sx)/N*g,(ey-sy)/N*g);X.restore();
  X.save();X.beginPath();X.roundRect(x0,y0,B,Q,10);X.clip();
  // Namen: nahe zuerst, nie übereinander. Was außerhalb liegt, steht am Rand mit Entfernung
  const L=[],frei=(a,b,c,d)=>!L.some(q=>a<q[0]+q[2]&&a+c>q[0]&&b<q[1]+q[3]&&b+d>q[1]);L.push([mx-16,my-22,32,42]);const Z1=[];
  for(const o of NAVI.orte())Z1.push([o.x,o.y,'#ffcf5a',o.n,o.klein?1:0]);if(P.bed!=null&&!P.bedw)Z1.push([P.bed%S.over.w,P.bed/S.over.w|0,'#7ff0a0','Deine Base',-1]);for(const z of REN.goals())Z1.push([z.x/T,z.y/T,z.c||'#ff8a3a','',0]);if(NET.n)for(const q of NET.sp.values())if(!q.e.weg)Z1.push([q.e.x/T,q.e.y/T,'#7fc8ff',q.name,-1]);
  for(const z of Z1)z.d=hyp(z[0]-w.x/T,z[1]-w.y/T);Z1.sort((a,b)=>a[4]-b[4]||a.d-b.d);
  for(const[ax,ay,c,n,,]of Z1){const q=Z1.find(e=>e[0]===ax&&e[1]===ay&&e[3]===n),dx=(ax-w.x/T)*g,dy=(ay-w.y/T)*g;let X1=mx+dx*C1-dy*S1,Y1=my+dx*S1+dy*C1;const f=Math.min(1,X1<x0+16?(mx-x0-16)/(mx-X1):X1>x0+B-16?(x0+B-16-mx)/(X1-mx):1,Y1<y0+16?(my-y0-16)/(my-Y1):Y1>y0+Q-16?(y0+Q-16-my)/(Y1-my):1),fern=f<1;if(fern){if(!n)continue;X1=mx+(X1-mx)*f;Y1=my+(Y1-my)*f}
    X.fillStyle=c;X.strokeStyle='#0b0d0e';X.lineWidth=4;X.beginPath();X.arc(X1,Y1,fern?6:8,0,TAU);X.stroke();X.fill();if(!n)continue;const gr=fern?28:37,s=fern?n+' '+Math.round(q.d)+' m':n;F(gr,700);const b=X.measureText(s).width+8,h=gr;let ok=null;for(const[u,v1]of[[-b/2,-h-10],[-b/2,12],[14,-h/2],[-b-14,-h/2],[-b/2,-2*h-10],[-b/2,h+12]]){const a1=clamp(X1+u,x0+4,x0+B-b-4),b1=clamp(Y1+v1,y0+4,y0+Q-h-4);if(frei(a1,b1,b,h)){ok=[a1,b1];break}}if(!ok)continue;L.push([ok[0],ok[1],b,h]);X.textAlign='left';X.lineWidth=7;X.lineJoin='round';X.strokeStyle='#0b0d0ee0';X.strokeText(s,ok[0]+4,ok[1]+h*.82);X.fillStyle=fern?'#e6dcc0':c==='#ffcf5a'?'#fff':c;X.fillText(s,ok[0]+4,ok[1]+h*.82)}
  X.restore();X.fillStyle='#fff';X.strokeStyle='#0b0d0e';X.lineWidth=4;X.beginPath();X.moveTo(mx,my-19);X.lineTo(mx+13,my+15);X.lineTo(mx,my+7);X.lineTo(mx-13,my+15);X.closePath();X.stroke();X.fill();
  const wa=w.t<=0?'TANK LEER':w.t<15?'WENIG BENZIN':w.hp<35?'SCHADEN':H.lan?'LANDUNG':H.rp<.85?'ROTOR LÄUFT AN':'';if(wa&&(REN.t*2.4%2<1.4)){R(8,8,176,36,/LAND|ROTOR/.test(wa)?'#c98a1e':'#c8352c');t(wa,96,34,wa.length>12?22:25,'#fff','center')}};
// Tipp auf den Monitor öffnet die große Karte
{let a=null;const v=new THREE.Vector3(),im=e=>{const f=(EGO.heliS||[]).find(q=>q.w===S.heli);if(!f||!f.bm)return false;let m=null;f.g.traverse(q=>{if(q.material===f.bm)m=q});if(!m)return false;const p=[[-.5,.5],[.5,.5],[.5,-.5],[-.5,-.5]].map(([x,y])=>{v.set(x*.56,y*.56*320/768,0).applyMatrix4(m.matrixWorld).project(EGO.k);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight,v.z]});if(p.some(q=>q[2]>1))return false;let s=0;for(let i=0;i<4;i++){const A=p[i],B=p[(i+1)%4],k=(B[0]-A[0])*(e.clientY-A[1])-(B[1]-A[1])*(e.clientX-A[0]);if(!i)s=Math.sign(k);else if(Math.sign(k)!==s)return false}return true};
 addEventListener('pointerdown',e=>{a=S&&P&&fliegt()&&!UI.p&&!(e.target.closest&&e.target.closest('button'))?[e.pointerId,e.clientX,e.clientY,performance.now()]:null},true);
 addEventListener('pointerup',e=>{if(!a||a[0]!==e.pointerId)return;const q=a;a=null;if(fliegt()&&!dead&&performance.now()-q[3]<350&&hyp(e.clientX-q[1],e.clientY-q[2])<12&&im(e))setTimeout(()=>{if(!UI.p&&!$('dlg').open)UI.open('map')},0)},true)}
// Rotor läuft nach dem Aussteigen langsam aus, steigt man gleich wieder ein, dreht er weiter
HST.aus=0;
{const h0=heliRaus;heliRaus=function(){const r=HST.rp;h0();HST.aus=r};
 const t0=heliTun;heliTun=function(k){const a=HST.aus,r=t0(k);if(k==='hrein'&&S.heli.f){HST.rp=a;HST.aus=0}return r};
 const e0=enter;enter=function(...a){const r=e0.apply(this,a);if(this._hz!==S){HST.aus=0;this._hz=S}return r}.bind({});
 const u0=update;update=function(dt){u0(dt);if(HST.aus>0&&S.heli&&!S.heli.f){HST.aus=Math.max(0,HST.aus-dt*(.035+HST.aus*.11));HST.rot+=dt*HST.aus*34;if(!S.in&&!S.wo){const q=hyp(S.heli.x-P.x,S.heli.y-P.y)/T;if(q<45)SND.rotor(HST.aus,0,1/(1+q*.16));if(HST.aus>.6&&q<14&&Math.random()<dt*14){const a=Math.random()*TAU;FX.push({x:S.heli.x+Math.cos(a)*22,y:S.heli.y+Math.sin(a)*22,vx:Math.cos(a)*50,vy:Math.sin(a)*50,c:'#b9ac8c',l:.5,z:2,sm:1})}}}};
 // Fremde Hubschrauber: Drehzahl folgt weich
 const b0=EGO.heliBild;EGO.heliBild=function(w,rp,ich){if(ich||w===S.heli)return b0.call(this,w,ich?rp:HST.aus,ich);const n=this.hrF||(this.hrF=new Map()),q=n.get(w.id||w)||{r:rp,t:REN.t,a:0},d=clamp(REN.t-q.t,0,.1);q.t=REN.t;q.r+=clamp(rp-q.r,-d*(.035+q.r*.11),d*.42);q.a+=d*q.r*34;n.set(w.id||w,q);this.hrA=q.a;const f=b0.call(this,w,q.r,ich);this.hrA=null;return f}}
