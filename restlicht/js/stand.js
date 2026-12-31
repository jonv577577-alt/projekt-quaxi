// Restlicht: Verkaufsstand und Schrotfalle.
// Im Stand liegen Waren mit selbst gewähltem Preis. Andere Überlebende kommen vorbei und kaufen. Ist man in der Nähe, sieht man sie kommen, sonst liegt später Schrott in der Kasse.
// S.vk={[Feld]:{w:[{i,q,p}],k Kasse,l:[letzte Käufe]}}. Die Schrotfalle feuert auf Feinde direkt vor ihr und braucht Kugeln in ihrem Fach.
'use strict';
ob('stand',{n:'Verkaufsstand',so:1,inn:1,hp:260,bd:{holz:25,metall:6,schrott:20},st:1,use:'stand',d:'Lege Waren hinein und bestimme den Preis. Andere Überlebende kommen vorbei und kaufen.'});
ob('sfalle',{n:'Schrotfalle',so:1,inn:1,hp:180,bd:{metall:14,holz:8,teile:1},st:1,box:'own',d:'Lege Kugeln hinein. Feuert auf jeden Feind, der ihr nahe kommt. Zwei Kugeln je Schuss.'});
BUILDS.push('stand','sfalle');{const g=n=>BGRUPPEN.find(g=>g[0]===n);(g('Überlebende')||BGRUPPEN[0])[1].push('stand');(g('Verteidigung')||BGRUPPEN[0])[1].push('sfalle')}
{const n={k:'sfalle',c:35,b:1,t:1,x:0,y:3,v:null},t=TECH.find(q=>q.k==='turret');if(t){t.x=1;t.v='sfalle'}TECH.push(n);TECHK.set('b_sfalle',n)}
const VKS={t:60,max:6,
  m(i){const v=S.vk=S.vk||{};return v[i]=v[i]||{w:[],k:0,l:[]}},
  fair:(i,q)=>Math.max(1,Math.round(wertVon(i)*q*.8)),
  // Kaufen sie zu dem Preis? 0 nie bis 1 sehr gern
  lust(w){const r=w.p/Math.max(.5,wertVon(w.i)*w.q*.8);return clamp(1.35-r*.65,0,.95)*(w.p>90?.45:1)},
  wort(w){const l=this.lust(w);return l>.75?'Geht schnell weg':l>.45?'Fairer Preis':l>.12?'Ziemlich teuer':'Zu teuer'},
  frei:i=>I[i]&&i!=='schrott'&&i!=='brocken'&&wertVon(i)>0&&!KEY(i),
  rein(i,s){const m=this.m(i),e=P.inv[s];if(!e||!this.frei(e.i))return;if(m.w.length>=this.max){SND.fx('no');return UI.toast('Der Stand ist voll')}m.w.push({...e,p:this.fair(e.i,e.q)});P.inv[s]=null;SND.fx('open');UI.dirty=1;SAVE.now(S)},
  raus(i,n){const m=this.m(i),w=m.w[n];if(!w)return;const{p,...e}=w,k=P.inv.findIndex((q,j)=>!q&&j>4),g=k<0?P.inv.findIndex(q=>!q):k;if(g<0){SND.fx('no');return UI.toast('Dein Rucksack ist voll')}P.inv[g]=e;m.w.splice(n,1);SND.fx('open');UI.dirty=1;SAVE.now(S)},
  preis(i,n,d){const w=this.m(i).w[n];if(!w)return;const s=w.p>=100?10:w.p>=30?5:1;w.p=clamp(w.p+d*s,1,999)},
  kasse(i){const m=this.m(i);if(!m.k)return;const g=addOnly('schrott',m.k)||0;m.k-=g;if(!g){SND.fx('no');return UI.toast('Dein Rucksack ist voll')}SND.fx('metal');UI.dirty=1;SAVE.now(S)},
  kauf(i,n,wer){const m=S.vk&&S.vk[i],w=m&&m.w[n];if(!w)return null;m.w.splice(n,1);m.k+=w.p;m.l.unshift(`${wer} hat ${w.q>1?w.q+' ':''}${I[w.i].n} für ${w.p} Schrott gekauft`);m.l.length=Math.min(4,m.l.length);S.st.vk=(S.st.vk||0)+w.p;if(UI.p==='stand'&&UI.arg===i)UI.render();SAVE.now(S);return w},
  // Etwa jede Minute überlegt sich jemand, ob er etwas braucht
  takt(dt){if(!S.vk||(this.t-=dt)>0)return;this.t=55+Math.random()*45;if(!MS.da()||S.t<1||isNight())return;const l=Object.keys(S.vk).map(Number).filter(i=>S.over.o[i]===OID.stand&&S.vk[i].w.length);if(!l.length)return;const i=l[Math.random()*l.length|0],m=S.vk[i],n=Math.random()*m.w.length|0;if(Math.random()>this.lust(m.w[n])*.7)return;
    const f=BEG.frei().filter(q=>!(q.gr>2)&&q.st>0);if(!f.length)return;const X=(i%S.over.w)*T+8,Y=(i/S.over.w|0)*T+8,k=f[Math.random()*f.length|0];
    if(S.fz||S.raz||hyp(X-P.x,Y-P.y)>620)return void this.kauf(i,n,k.n);if(MS.e.size>=MSG)return;const o=BEG.platz(X,Y,330,520);if(!o||!BEG.trocken(...o,X,Y))return void(hyp(X-P.x,Y-P.y)>200&&this.kauf(i,n,k.n));const e=MS.koerper(k,...o);e.weit=1;e.kd=[i,m.w[n].i,S.play+70]},
  html(i){const m=this.m(i),l=P.inv.map((e,s)=>({e,s})).filter(q=>q.e&&this.frei(q.e.i));
    return UI.head('Verkaufsstand')+`<div class="list vks"><div class="vkk">${pic('schrott')}<b>${m.k}</b><span>in der Kasse</span><button data-a="vkk"${m.k?'':' disabled'}>Nehmen</button></div>`+
      (m.w.length?m.w.map((w,n)=>`<div class="vkw">${pic(w.i,'l')}<span><b>${I[w.i].n}${w.q>1?' ×'+w.q:''}</b><small>${this.wort(w)}</small></span><button data-a="vk-:${n}" aria-label="Billiger">−</button><em>${w.p}</em><button data-a="vk+:${n}" aria-label="Teurer">+</button><button data-a="vkr:${n}">Zurück</button></div>`).join(''):'<p class="dim">Noch keine Waren. Tippe unten etwas an, um es anzubieten.</p>')+
      (m.l.length?'<p class="dim">'+m.l.map(ESC).join('<br>')+'</p>':'')+`<h3>Anbieten</h3>`+(l.length?`<div class="vki">${l.map(({e,s})=>`<button data-a="vki:${s}" aria-label="${I[e.i].n} anbieten">${pic(e.i,'l')}<i>${e.q>1?e.q:''}</i></button>`).join('')}</div>`:'<p class="dim">Du hast nichts dabei, was jemand kaufen würde.</p>')+'</div>'},
  // Kunde läuft zum Stand, kauft und geht wieder
  kunde(e,dt){const[i,g,z]=e.kd,X=(i%Z.w)*T+8,Y=(i/Z.w|0)*T+8,d=hyp(X-e.x,Y-e.y);if(S.play>z||Z.o[i]!==OID.stand){e.kd=null;if(S.play>z&&Z.o[i]===OID.stand&&d>120){const n=this.m(i).w.findIndex(w=>w.i===g);if(n>=0)this.kauf(i,n,S.ms.l[e.ms].n)}return false}
    e.sw=Math.max(0,(e.sw||0)-dt);e.mv=0;if(e.blase&&(e.blase.t-=dt)<=0)e.blase=null;if(d>27){if(!MS.fest(e,dt))MS.geh(e,X,Y,dt,54);return true}MS.dreh(e,X-e.x,Y-e.y,dt);e.kw=(e.kw||0)+dt;if(e.kw<1.6)return true;e.kd=null;e.kw=0;const n=this.m(i).w.findIndex(w=>w.i===g),w=n>=0&&this.kauf(i,n,S.ms.l[e.ms].n);MS.schlag(e);if(w){MS.sag(e,['Genau das hab ich gesucht.','Guter Preis!','Danke dir.'][Math.random()*3|0]);SND.bei(e,'metal');if(!dead)UI.toast(`${S.ms.l[e.ms].n} kauft ${I[w.i].n} für ${w.p} Schrott`);const q=S.ms.l[e.ms];q.ve=Math.min(9,(q.ve||0)+.5)}else MS.sag(e,'Schade, nichts mehr da.');return true}};
// ---------- Schrotfalle ----------
const SFA={t:0,s:0,l:[],cd:{},takt(dt){if(S.in||S.gast||(this.t-=dt)>0)return;this.t=.12;if((this.s-=.12)<=0){this.s=1.5;this.l=besL(S.over).filter(i=>S.over.o[i]===OID.sfalle)}if(!this.l.length||!E.length)return;
    for(const i of this.l){if(this.cd[i]>S.play)continue;const X=(i%Z.w)*T+8,Y=(i/Z.w|0)*T+4,k=(S.over.box[i]||[]).find(e=>e.i==='kugel'&&e.q>1);if(!k)continue;const da=e=>e.hp>0&&!(e.z||0)&&!(e.bod>0)&&(e.gh?e.sp&&DUELL.feind(S.over,i,e):(e.raz||e.st==='chase'||!e.m.prey&&!e.m.mensch));
      let b=null,bd=54;for(const e of E){if(!da(e))continue;const d=hyp(e.x-X,e.y-6-Y);if(d<bd&&onZ(S.over,()=>frei(X,Y,e.x,e.y-6))){bd=d;b=e}}if(!b)continue;
      this.cd[i]=S.play+1.7;k.q-=2;if(k.q<=0){const l=S.over.box[i];l.splice(l.indexOf(k),1)}const a=Math.atan2(b.y-Y,b.x-X);WOB[i]=.2;const o={x:X,y:Y,z:0};SND.bei(o,'shot');SND.bei(o,'slam');LTS.push({x:X+Math.cos(a)*10,y:Y+Math.sin(a)*10,r:90,l:.07,c:'#ffd98a'});for(let n=0;n<8;n++)part(X+Math.cos(a)*10,Y+Math.sin(a)*10,n%2?'#ffcf6a':'#8b9198',90,.3);
      for(const e of E)if(da(e)){const d=hyp(e.x-X,e.y-6-Y),w=Math.abs(((Math.atan2(e.y-Y,e.x-X)-a+Math.PI*3)%TAU)-Math.PI);if(d<66&&w<.5)hurtMob(e,62*(1-d/140),Math.cos(a)*110,Math.sin(a)*110)}}}};
// ---------- Aussehen ----------
MOEBB.stand=o=>{for(const s of[-1,1]){o.w(s*.5-.035,0,-.36,s*.5+.035,1.72,-.29,'#6d4a2b',1);o.w(s*.5-.035,0,.2,s*.5+.035,1.5,.27,'#7a5231',1)}for(const y of[.42,.8])o.w(-.54,y,-.34,.54,y+.045,.3,y>.6?'#a97a4a':'#8a5f3a');for(let k=0;k<5;k++)o.w(-.52+k*.21,.06,.255,-.33+k*.21,.78,.285,k%2?'#94683f':'#a27446',1);
  // Schräges Stoffdach mit Fransen
  for(let k=0;k<7;k++){const a=-.6+k*.172,b=a+.172,c=farb(k%2?'#d8cdb4':'#a33a2c'),c2=farb(k%2?'#b9ae96':'#7d2b20'),n=[0,.95,.31];o.C.quad([a,1.5,.42],[b,1.5,.42],[b,1.78,-.42],[a,1.78,-.42],n,undefined,c);o.C.quad([b,1.485,.42],[a,1.485,.42],[a,1.765,-.42],[b,1.765,-.42],[0,-.95,-.31],undefined,c2);o.m(a,1.4,.408,b,1.51,.424,k%2?'#cfc3a8':'#93321f',.004)}
  for(const s of[-1,1])o.r([s*.58,1.48,.4],[s*.58,1.76,-.42],.016,.016,'#6d4a2b',7);
  o.m(-.46,.845,-.2,-.14,1.0,.12,'#4d5a33',.012);o.m(-.45,.99,-.19,-.15,1.02,.11,'#5e6d3f',.008);for(let k=0;k<3;k++)o.r([.0+k*.13,.845,-.06],[.0+k*.13,1.0,-.06],.05,.05,['#aeb9c2','#b9402c','#c99a3a'][k],12);o.m(.1,.845,.1,.46,.93,.24,'#3a4048',.01);o.m(.14,.93,.13,.42,.94,.21,'#1b1f24',.004);o.m(-.4,.465,-.2,.0,.7,.14,'#8a5f3a',.01);o.m(.08,.465,-.2,.44,.62,.14,'#59636c',.01)};
MOEBB.sfalle=o=>{o.m(-.3,0,-.3,.3,.05,.3,'#4a4a46',.01);for(const s of[-1,1])o.w(s*.24-.03,.05,-.24,s*.24+.03,.62,-.17,'#6d4a2b',1);for(const s of[-1,1])o.r([s*.24,.05,.22],[s*.2,.56,-.12],.018,.018,'#59636c',8);o.m(-.26,.5,-.27,.26,.86,.02,'#5a6168',.02,3);o.m(-.22,.55,.02,.22,.81,.035,'#3a3f46',.01);for(const s of[-1,1]){o.r([s*.075,.7,.0],[s*.075,.7,.42],.036,.034,'#2a2e34',14);o.r([s*.075,.7,.42],[s*.075,.7,.422],.026,.001,'#08090a',14);o.r([s*.075,.7,.12],[s*.075,.7,.16],.044,.044,'#747e87',14)}
  o.m(-.16,.62,.06,.16,.64,.3,'#8a5f3a',.006);o.r([-.18,.88,-.12],[.18,.88,-.12],.03,.03,'#b9402c',10);o.m(-.1,.36,-.16,.1,.5,-.02,'#4d5a33',.01);for(let k=0;k<4;k++)o.m(-.25+k*.135,.5,.022,-.185+k*.135,.535,.038,k%2?'#20242a':'#e8bf38',.003)};
{const b0=technikBilder;technikBilder=function(...a){const r=b0.apply(this,a);SP.stand=[SP.bench[0]];SP.sfalle=[SP.turret[0]];return r}}
// ---------- Einhängen ----------
{const r0=UI.render;UI.render=function(...a){if(this.p!=='stand')return r0.apply(this,a);const s=$('sheet'),y=s.scrollTop;s.innerHTML=VKS.html(this.arg);s.scrollTop=y};
 const a0=UI.act;UI.act=function(a){const m=/^(vkk|vk-|vk\+|vkr|vki)(?::(\d+))?$/.exec(a);if(!m)return a0.call(this,a);const n=+m[2],i=this.arg;if(m[1]==='vkk')VKS.kasse(i);else if(m[1]==='vki')VKS.rein(i,n);else if(m[1]==='vkr')VKS.raus(i,n);else VKS.preis(i,n,m[1]==='vk+'?1:-1);this.render()};
 const i0=interact;interact=function(...a){const c=context();if(c&&c.o&&c.o.use==='stand'&&c.i!=null){if(S.gast||S.in||S.wo||S.fz)return say(S.gast?'Das geht nur auf deiner eigenen Insel':'Stell den Stand auf deiner Insel ins Erdgeschoss');UI.open('stand',c.i);return}return i0.apply(this,a)};
 const c0=context;context=function(){const c=c0();if(c&&c.o&&c.o.use==='stand')c.t='Verkaufen';return c};
 const u0=update;update=function(dt){u0(dt);if(S&&P&&!dead){VKS.takt(dt);SFA.takt(dt)}};
 const t0=MS.tick;MS.tick=function(e,dt){if(e.kd&&e.st!=='chase'&&!(e.jagd&&e.jagd.hp>0)&&VKS.kunde(e,dt))return;return t0.call(this,e,dt)};
 // Wird der Stand zerstört oder abgebaut, fällt alles heraus
 const s0=setObj;setObj=function(i,id,...r){if(S&&S.vk&&S.vk[i]&&Z===S.over&&id!=='stand'&&Z.o[i]===OID.stand){const m=S.vk[i];delete S.vk[i];const X=(i%Z.w)*T+8,Y=(i/Z.w|0)*T+18;for(const w of m.w){const{p,...e}=w;drop(e.i,e.q,X,Y)}if(m.k)drop('schrott',m.k,X,Y)}return s0.call(this,i,id,...r)}}
