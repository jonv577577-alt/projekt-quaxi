// Restlicht: Der Teilefächer. Fünf Karten liegen im Bogen um den Setzen-Knopf, unter dem rechten Daumen.
// Tippen wählt, nochmal tippen wechselt die Variante. Auf der Karte steht, wie oft das Material noch reicht.
'use strict';
const BFA={
  G:[['Boden',['floor','decke','gittb','luke']],['Wand',['wall1','halbw','fenster','rahmen','gittw','glasw']],['Tür',['door','btuer','stuer','gtor']],['Treppe',['stair',...Object.keys(TRF),'wleiter']],['Dach',['dachs']]],
  mq:matchMedia('(orientation:landscape) and (max-height:560px)'),w:{},v:'',t:0,grund:null,
  an(){return!!build&&build.id!=='x'&&EGO.on&&!S.in&&this.mq.matches},
  geht(k){return(k==='floor'||OID[k]!=null)&&(k==='floor'||k==='wall1'||kenntB(k)&&bauFrei(k))},
  teile(n){return this.G[n][1].filter(k=>this.geht(k))},
  // Wie oft reicht das Material noch?
  reicht(k){const c=bKost(k);let n=99;for(const m in c||{})n=Math.min(n,Math.floor(hab(m)/c[m]));return n},
  gruppe(id){return this.G.findIndex(g=>g[1].includes(id))},
  // Was die Karte gerade zeigt: das zuletzt gewählte Teil der Gruppe
  karte(n){const L=this.teile(n);return L.includes(this.w[n])?this.w[n]:L[0]},
  tipp(n){if(!build||dead||paused)return;const L=this.teile(n);if(!L.length){SND.fx('no');return say('Das musst du erst noch lernen')}
    let k=this.karte(n);if(build.id===k&&!HUT)k=L[(L.indexOf(k)+1)%L.length];this.w[n]=k;HUT=null;build={id:k};bau=null;PLANT=k;SND.fx('ui');this.zu();UI.buildBar();this.mal()},
  zu(){document.body.classList.remove('btl')},
  mal(){const e=$('bfa'),an=this.an();e.hidden=!an;if(!an){this.zu();this.v='';return}
    const g=this.gruppe(build.id);if(g>=0)this.w[g]=build.id;
    const K=this.G.map((q,n)=>[this.karte(n),this.teile(n)]),v=build.id+!!HUT+K.map(([k,L])=>k?k+this.reicht(k)+L.length:'-').join();if(v===this.v)return;this.v=v;
    e.innerHTML=K.map(([k,L],n)=>{if(!k)return`<button data-n="${n}" class="k${n} leer" aria-label="${this.G[n][0]}, noch nicht gelernt"></button>`;const r=this.reicht(k),on=build.id===k&&!HUT;
      return`<button data-n="${n}" class="k${n}${on?' on':''}${r?'':' off'}" aria-label="${this.G[n][0]}: ${k==='floor'?FLOOR.n:O[OID[k]].n}, reicht für ${r}">${pic('b_'+k)}<b>${r}</b>${on&&L.length>1?`<i>${L.map(x=>`<s${x===k?' class="on"':''}></s>`).join('')}</i>`:''}</button>`}).join('')},
  // Der Grund steht da, bevor man tippt
  warum(){const e=$('bwa');let t='';if(build&&build.id!=='x'&&!HUT&&!dead){const g=REN.g,c=bKost(build.id);if(c&&!can(c)&&!(g&&g.rep))t='Dir fehlt '+fehltT(c);else if(g&&!g.ok)t=g.why||'Hier ist kein Platz'}if(t!==this.grund){this.grund=t;e.textContent=t}},
  takt(dt){if(!build){if(!$('bfa').hidden)this.mal();return}if((this.t-=dt)>0)return;this.t=.15;this.mal();this.warum()}};
{const a=document.createElement('div');a.id='bfa';a.hidden=true;$('bb').after(a);const w=document.createElement('div');w.id='bwa';w.setAttribute('aria-live','polite');$('bbt').after(w);
 a.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();const b=e.target.closest('[data-n]');if(b){SND.start();BFA.tipp(+b.dataset.n)}});
 // „Alle Teile“ klappt über dem Bild auf. Das Spiel läuft weiter, der Bauplan bleibt in der Hand.
 $('blist').addEventListener('click',e=>{if(!BFA.an())return;e.stopImmediatePropagation();SND.fx('ui');document.body.classList.toggle('btl')},true);
 $('ble').addEventListener('click',e=>{if(e.target.closest('[data-b]')){BFA.zu();BFA.v=''}});
 const b0=UI.buildBar;UI.buildBar=function(...q){const r=b0.apply(this,q);$('blist').textContent='Alle Teile';$('bx').textContent='Weglegen';$('bdel').textContent=build.id==='x'?'Bauplan':'Hammer';BFA.v='';BFA.mal();return r};
 const e0=UI.endBuild;UI.endBuild=function(...q){const r=e0.apply(this,q);BFA.mal();BFA.grund='';$('bwa').textContent='';return r};
 const o0=EGO.oben;EGO.oben=function(dt){o0.call(this,dt);BFA.takt(dt)}}

// Kreidestriche: jede scharfe Kante eines Bauteils wird eine schmale Leiste. Höchstens 260 Striche, die längsten zuerst.
function kreideKanten(g){const p=g.attributes.position,ix=g.index,n=ix?ix.count:p.count,K=new Map(),v=i=>[p.getX(i),p.getY(i),p.getZ(i)],key=a=>a.map(q=>Math.round(q*400)).join(),L=[];
  for(let t=0;t+2<n;t+=3){const q=[0,1,2].map(k=>v(ix?ix.getX(t+k):t+k)),[a,b,c]=q,u=b.map((w,k)=>w-a[k]),w=c.map((x,k)=>x-a[k]),m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...m);if(l<1e-9)continue;for(let k=0;k<3;k++)m[k]/=l;
    for(let e=0;e<3;e++){const A=q[e],B=q[(e+1)%3],x=key(A),y=key(B);if(x===y)continue;const k=x<y?x+'|'+y:y+'|'+x,h=K.get(k);if(!h)K.set(k,{A,B,m,s:1});else if(h.s===1)h.s=h.m[0]*m[0]+h.m[1]*m[1]+h.m[2]*m[2]<.88?2:0}}
  for(const h of K.values())if(h.s){const l=Math.hypot(h.B[0]-h.A[0],h.B[1]-h.A[1],h.B[2]-h.A[2]);if(l>.07)L.push([l,h])}
  L.sort((a,b)=>b[0]-a[0]);const P0=[],D=.009;
  for(const[l,{A,B}]of L.slice(0,260)){const d=B.map((w,k)=>(w-A[k])/l),h=Math.abs(d[1])>.8?[1,0,0]:[0,1,0],u=[d[1]*h[2]-d[2]*h[1],d[2]*h[0]-d[0]*h[2],d[0]*h[1]-d[1]*h[0]],ul=Math.hypot(...u)||1;for(let k=0;k<3;k++)u[k]=u[k]/ul*D;const w=[(d[1]*u[2]-d[2]*u[1]),(d[2]*u[0]-d[0]*u[2]),(d[0]*u[1]-d[1]*u[0])];
    const E=[A,B].map(Q=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([x,y])=>Q.map((z,k)=>z+u[k]*x+w[k]*y)));for(let k=0;k<4;k++){const a=E[0][k],b=E[1][k],c=E[1][(k+1)%4],e=E[0][(k+1)%4];P0.push(...a,...b,...c,...a,...c,...e)}}
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P0),3));return r}
