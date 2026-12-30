// Restlicht: Begegnungen, die von selbst entstehen. Andere Überlebende laufen zum Abwurf und holen ihn sich, wenn man zu langsam ist.
// Verfeindete Gruppen treffen in Hörweite aufeinander: Man hört die Schüsse, kann hingehen, sich heraushalten oder die Reste aufsammeln.
'use strict';
const BEG={t:0,k:140,kn:0,da:null,a:null,
  // Freier Platz im Abstand q um einen Punkt, nie im Blickfeld nah am Spieler
  platz(x,y,q0,q1,min=330,ort=0){for(let t=0;t<24;t++){const a=Math.random()*TAU,q=q0+Math.random()*(q1-q0),X=x+Math.cos(a)*q,Y=y+Math.sin(a)*q;if((ort?inZ(tx(X),tx(Y))&&!nass(idx(tx(X),tx(Y)))&&!O[Z.o[idx(tx(X),tx(Y))]]?.so&&Z.g[idx(tx(X),tx(Y))]!==G.WOOD:MS.boden(tx(X),tx(Y)))&&!boxHit(X,Y,6)&&!wsGeb(tx(X),tx(Y))&&hyp(X-P.x,Y-P.y)>=min)return[X,Y]}return null},
  // Liegt kein Gewässer auf dem Weg? Sonst käme niemand zu Fuß hin
  trocken(x,y,X,Y){const n=Math.ceil(hyp(X-x,Y-y)/12);for(let k=0;k<=n;k++){const u=tx(x+(X-x)*k/n),v=tx(y+(Y-y)*k/n);if(!inZ(u,v)||nass(idx(u,v)))return false}return true},
  frei(){return S.ms.l.filter(m=>!MS.e.has(m.id)&&!(m.to>S.t))},
  luft(){const a=S.air;if(!a||a.o||S.over.o[a.i]!==OID.drop)return null;const w=S.over.w;return{i:a.i,x:(a.i%w)*T+8,y:(a.i/w|0)*T+8,a}},
  takt(dt){if(!MS.da()||S.fz||S.raz||dead||(this.t-=dt)>0)return;this.t=1;
    const l=this.luft();if(l){if(this.a!==l.i){this.a=l.i;this.da=S.play+35+Math.random()*40}
      if(this.da&&S.play>this.da&&hyp(l.x-P.x,l.y-P.y)<1000){this.da=0;const n=dayNo()<4?1:2,f=this.frei().sort((p,q)=>hyp(p.x*T-l.x,p.y*T-l.y)-hyp(q.x*T-l.x,q.y*T-l.y)),g=new Set;let s=0;for(const m of f){if(s>=n)break;if(g.has(m.k))continue;let o=null;for(let v=0;v<14&&!o;v++){o=this.platz(l.x,l.y,330,520,330,v>4);if(o&&(!this.trocken(...o,l.x,l.y)||hyp(o[0]-P.x,o[1]-P.y)>960))o=null}if(!o)continue;g.add(m.k);const e=MS.koerper(m,...o);e.weit=1;e.abw=l.i;s++}if(!s&&(this.vs=(this.vs||0)+1)<8)this.da=S.play+5;else this.vs=0;
        if(s)this.un=S.play+75;if(s)UI.toast('Andere sind unterwegs zum Abwurf')}
      // Unterwegs aus der Sicht geraten: Er holt sich die Beute trotzdem
      if(this.un&&S.play>this.un){this.un=0;if(hyp(l.x-P.x,l.y-P.y)>520&&!E.some(e=>e.abw===l.i)){const b=Z.box[l.i]||rollLoot('air',RNG(Math.random()*2**31|0));b.splice(0,5);Z.box[l.i]=b;Z.bt[l.i]=S.t}}}else{this.a=null;this.un=0}
    // Streit zweier Gruppen, etwa alle vier bis sieben Minuten und erst ab dem dritten Tag
    if(S.t>3&&!isNight()&&!E.some(e=>e.st==='chase')&&(this.k-=1)<=0&&MS.e.size<=3){this.k=240+Math.random()*180;this.streit()}},
  streit(){const f=this.frei().filter(m=>m.st>1);for(let t=0;t<30&&f.length>1;t++){const a=f[Math.random()*f.length|0],b=f[Math.random()*f.length|0];if(a.k===b.k)continue;const o=this.platz(P.x,P.y,420,620,400);if(!o)continue;const q=this.platz(...o,60,105,360);if(!q||!los(o[0],o[1]-4,q[0],q[1]-4))continue;const e=MS.koerper(a,...o),g=MS.koerper(b,...q);e.weit=g.weit=1;e.jagd=g;g.jagd=e;e.zk=g.zk=1;this.kn++;return[e,g]}return null},
  // Weg zum Abwurf, öffnen, mitnehmen. Ist er leer oder schon offen, geht der Alltag weiter
  tick(e,dt){const i=e.abw;if(i==null||e.st==='chase'||e.jagd&&e.jagd.hp>0||e.schr>S.play)return false;const l=this.luft();if(!l||l.i!==i||(Z.box[i]&&!Z.box[i].length)){e.abw=null;if(l||S.air)MS.sag(e,['Zu spät!','Da war einer schneller.','Mist.'][Math.random()*3|0]);return false}
    const w=hyp(l.x-e.x,l.y-e.y);if(MS.fest(e,dt))return true;if(w>24){MS.geh(e,l.x,l.y,dt,58);return true}if(UI.p==='box'&&UI.arg===i){MS.dreh(e,P.x-e.x,P.y-e.y,dt);return true}
    MS.dreh(e,l.x-e.x,l.y-e.y,dt);e.ab2=(e.ab2||0)+dt;if(e.ab2<6)return true;e.abw=null;const b=Z.box[i]||rollLoot('air',RNG(Math.random()*2**31|0)),n=b.splice(0,5);e.lad.push(...n);Z.box[i]=b;Z.bt[i]=S.t;SND.bei(e,'open');MS.sag(e,'Hab ihn!');if(hyp(e.x-P.x,e.y-P.y)<700)UI.toast(S.ms.l[e.ms].n+' hat den Abwurf geplündert');return true}
};
{const t0=MS.tick;MS.tick=function(e,dt){if(e.abw!=null&&!(e.hp<=0)){const k=E.some(q=>q!==e&&q.hp>0&&!q.m.prey&&q.ms==null&&!q.m.sea&&hyp(q.x-e.x,q.y-e.y)<70);if(!k){e.sw=Math.max(0,(e.sw||0)-dt);e.mv=0;if(e.blase){e.blase.t-=dt;if(e.blase.t<=0)e.blase=null}if(BEG.tick(e,dt))return}}return t0.call(this,e,dt)};
 const f0=MS.feind;MS.feind=function(a,b){if(f0.call(this,a,b))return true;const x=this.e.get(a.id),y=this.e.get(b.id);return!!(x&&y&&(x.jagd===y||y.jagd===x)&&(x.zk||y.zk))};
 const u0=update;update=function(dt){u0(dt);if(S&&P&&S.ms&&!S.tp&&!S.gast)BEG.takt(dt)}}
