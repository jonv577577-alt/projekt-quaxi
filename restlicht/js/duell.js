// Restlicht: Spieler gegen Spieler. Jeder Treffer zählt, auch Dauerfeuer und jede Schrotkugel. Wer stirbt, erfährt von wem, womit und aus welcher Entfernung;
// der Schütze erfährt, dass er getroffen hat. Nachrichten: au mit pv (Treffer), kl (gestorben, nur an den Schützen)
'use strict';
const DUELL={jetzt:0,t:0,w:0,l:null,F:.55,
  // Schaden abschicken. s Name, wa Waffe, m Entfernung in Metern
  ab(e,n,burn){const w=weapon(),m=Math.round(hyp(e.x-P.x,e.y-P.y)/T);NET.zu(e.id,{a:'au',w:NET.id,pv:1,d:Math.max(1,Math.round(n*this.F)),x:P.x|0,y:P.y|0,s:NET.name,wa:burn?'':w&&w.id||'',m,g:w&&w.k==='gun'?1:0})},
  an(m){if(dead||!P||P!==S.p)return;const t=performance.now(),g=m.g?1:0;
    // Die kurze Schonzeit nach einem Treffer gilt nicht für den nächsten Treffer desselben Kampfes, wohl aber die nach dem Aufwachen
    if(t-this.t<600&&P.inv0<=.56)P.inv0=0;const v=P.hp,n=nSauber(m.s,14)||'Jemand',wa=I[m.wa],d=m.m|0,kx=P.kx,ky=P.ky;
    this.jetzt=1;try{hurt(clamp(+m.d||0,0,200),+m.x,+m.y,n+(wa?', '+wa.n:'')+(d>=4?', '+d+' m':''))}finally{this.jetzt=0}
    if(P.hp<v||dead||P.bod){this.t=t;this.l={id:m.w|0,t};if(g&&P.kx!=null){P.kx=kx+(P.kx-kx)*.2;P.ky=ky+(P.ky-ky)*.2}}}};
{const d0=BOD.d0;BOD.d0=function(w){const l=DUELL.l,t=performance.now();DUELL.l=null;if(NET.n&&l&&t-l.t<45000)NET.zu(l.id,{a:'kl',w:NET.id});return d0(w)};
 const r0=NET.rein;NET.rein=function(m,v){if(!m||m.a!=='kl'||this.rolle==='host'&&(!v.da||m.an&&m.an!==1))return r0.call(this,m,v);const s=NET.sp.get(m.w|0);if(s){UI.toast(s.name+' ist tot. Der Rucksack liegt noch dort.');SND.fx('quest');S.st.pk=(S.st.pk||0)+1}}}

// Schüsse und Explosionen sieht und hört jeder, der in der Nähe ist: fx mit k Waffe oder 'bum', Ort und Ebene
Object.assign(DUELL,{still:0,
  zeig(k,x,y,r){if(NET.n&&!this.still&&!S.in&&!S.wo)NET.an({a:'fx',w:NET.id,k,x:Math.round(x),y:Math.round(y),z:S.fz|0,r:Math.round(r||0)})},
  fx(m){if(!P||S.in||S.wo)return;const x=+m.x,y=+m.y,z=m.z|0,d=hyp(x-P.x,y-P.y),s=NET.sp.get(m.w|0),o={x,y,z};if(!isFinite(d))return;
    if(m.k==='bum'){const r=clamp(+m.r||40,10,90);if(z===S.fz&&d<900){knallWolke(x,y,r);for(let k=0;k<26;k++)part(x+Math.random()*30-15,y+Math.random()*20-10,['#ffe08a','#ff7a2e','#6b665c'][k%3],115,.8);LTS.push({x,y,r:200,l:.35,c:'#ffb060'})}if(d<330){SND.bei(o,'thunder');SND.bei(o,'slam');shake=Math.max(shake,12*(1-d/330))}else SPUR.knall(x,y,1);return}
    const w=I[m.k];if(!w)return;const e=s&&s.e,a=e?e.ri||0:0;
    if(d>330){if(!w.leise&&w.am!=='pfeil')SPUR.knall(x,y,0);return}
    KNW=m.k;try{SND.bei(o,w.am==='pfeil'?'bow':m.k==='raketw'?'rakete':m.r?'leise':'shot')}finally{KNW=''}
    if(w.am!=='pfeil'&&z===S.fz){const X=x+Math.cos(a)*12,Y=y+Math.sin(a)*12;LTS.push({x:X,y:Y-6,r:m.r?40:85,l:.07,c:'#ffd98a'});if(!m.r)for(let k=0;k<3;k++)FX.push({x:X+Math.cos(a)*k*3,y:Y-12+Math.sin(a)*k*3,vx:0,vy:0,c:k?'#ffb050':'#fff0c0',l:.07,z:5-k})}if(e)e.sw=Math.max(e.sw||0,.12)}});
{const s0=schussAb;schussAb=function(w,...r){s0(w,...r);DUELL.zeig(w.id,P.x,P.y,w.leise?1:0)};
 const k0=knall;knall=function(x,y,r,...q){k0(x,y,r,...q);DUELL.zeig('bum',x,y,r)};
 const r1=NET.rein;NET.rein=function(m,v){if(!m||m.a!=='fx')return r1.call(this,m,v);if(this.rolle==='host'){if(!v.da)return;m.w=v.id;this.weiter(m,v.id)}DUELL.fx(m)}}

// Geschütze und Schrotfallen kennen ihren Besitzer: Sie verschonen ihn und sein Team und feuern auf alle anderen, auch auf den Gastgeber
Object.assign(DUELL,{
  frei(z,i,k){const o=(z.ow||{})[i]||'h',t=S.tms||{};return o===k||!!t[o]&&t[o]===t[k]},
  feind(z,i,e){return !e.weg&&!this.frei(z,i,TEAM.kenn(e.id))},
  gt:0,gc:{},
  wache(dt){if(!NET.n||NET.rolle!=='host'||(this.gt-=dt)>0)return;this.gt=.1;if(S.in||S.wo||dead||P.bod||P.inv0>.6)return;[S.over,...(S.ups||[])].forEach((z,f)=>{for(const i in z.ow||{}){const id=O[z.o[i]]?.id;if(id!=='turret'&&id!=='sfalle'||this.gc[f+':'+i]>S.play)continue;const X=i%z.w*T+8,Y=(i/z.w|0)*T+3,d=hyp(P.x-X,P.y-6-Y),falle=id==='sfalle';if(d>(falle?54:125)||falle&&S.fz!==f||this.frei(z,i,'h'))continue;const l=z.box[i],k=l&&l.find(e=>e.i==='kugel'&&e.q>(falle?1:0));if(!k||!onZ(S.over,()=>frei(X,Y,P.x,P.y-6)))continue;
      this.gc[f+':'+i]=S.play+(falle?1.7:.42);k.q-=falle?2:1;if(k.q<=0)l.splice(l.indexOf(k),1);LTS.push({x:X,y:Y,r:falle?90:60,l:.07,c:'#ffd98a'});SND.bei({x:X,y:Y,z:f},falle?'shot':'tur');P.inv0=0;hurt(falle?62*(1-d/140):10,X,Y,falle?'eine Schrotfalle':'ein Geschütz')}})},
  // ---------- Ereignisse für alle: Abwurf und gesicherte Kiste ----------
  ev:'',et:0,
  melde(dt){if(!NET.n||S.in||S.wo)return;if(NET.rolle==='host'){if((this.et-=dt)>0)return;this.et=.7;const a=S.air,z=S.zk,m={a:'ev',air:a?{i:a.i,t:a.t,o:a.o?1:0}:null,zk:z?{i:z.i,d:z.d,s:z.s,r:Math.ceil(z.r/10)*10,w:0,t:z.t}:null},v=JSON.stringify(m)+NET.sp.size;if(v===this.ev)return;this.ev=v;if(m.zk)m.zk.r=+z.r.toFixed(1);NET.an(m);return}
    const z=S.zk;if(z&&z.s===1){z.r=Math.max(0,z.r-dt);if((this.et-=dt)<=0){this.et=z.r<10?.45:z.r<30?.9:1.6;const o=ZKI.ort();if(hyp(o.x-P.x,o.y-P.y)<520)SND.bei({...o,z:0},'piep')}}},
  ereignis(m){const ok=o=>o&&Number.isInteger(o.i)&&o.i>=0&&o.i<S.over.o.length?o:null,a=ok(m.air),z=ok(m.zk),va=S.air,vz=S.zk,neu=this.evG===S.gid;this.evG=S.gid;S.air=a;S.zk=z;if(!neu)return;
    if(a&&(!va||va.i!==a.i)&&!a.o){SND.fx('plane');UI.big('Abwurf','Auf der Karte rot markiert')}
    if(z&&(!vz||vz.i!==z.i)&&!z.s){SND.fx('plane');UI.big('Gesicherte Kiste','Das Schloss braucht 90 Sekunden und ist laut. Auf der Karte gelb markiert')}
    if(z&&z.s===1&&vz&&vz.i===z.i&&!vz.s)UI.toast('Jemand öffnet die gesicherte Kiste');if(z&&z.s===2&&vz&&vz.s===1)UI.big('Die Kiste ist offen','Nimm alles und verschwinde')}});
{const u0=update;update=function(dt){u0(dt);if(S&&P&&NET.n){DUELL.wache(dt);DUELL.melde(dt)}};
 const r2=NET.rein;NET.rein=function(m,v){if(m&&m.a==='ev'&&this.rolle==='gast')return DUELL.ereignis(m);if(m&&m.a==='zs'&&this.rolle==='host'){if(v.da&&S.zk&&S.zk.i===m.i&&!S.zk.s)ZKI.start();return}return r2.call(this,m,v)};
 const b1=NET.beginn;NET.beginn=function(...a){DUELL.ev='';DUELL.evG='';return b1.apply(this,a)}}
