// Restlicht: Am Boden. Wer im Kampf umfällt, ist nicht sofort tot. Er liegt, blutet, kann kriechen und wird hochgeholt,
// steht mit Glück von selbst auf oder stirbt. Das gilt für einen selbst, für Freunde und für andere Menschen auf der Insel.
// P.bod={r Rest in s, w Grund, v von selbst aufgestanden?}; e.bod=Rest in s bei anderen; über das Netz nur die Restzeit.
const BOD={T:32,TE:24,HP:20,HPE:14,q:.7,sperre:60,h:null,kn:-1,
  // Daran stirbt man sofort: Hunger, Wasser und Kälte lassen niemanden liegen
  hart:/^(Hunger|Durst|Ertrinken|Kälte|Strahlung|Verblutet)$/,
  medi:()=>P.inv.findIndex((e,k)=>e&&k<5&&e.i==='medkit'),
  chance(){return this.medi()>=0?1:(.1+.3*clamp((P.food+P.water)/200,0,1))*(P.bod&&P.bod.st?.5:1)},
  darf(why){return !(P.bod||dead||S.tp||P!==S.p||this.hart.test(why)||P.hp<-35||P.bodZ>S.play||(typeof schwimmt==='function'&&schwimmt())||sail()||faehrt()||S.heli&&S.heli.f)},
  fr:e=>!!(e.gh&&e.sp),
  // ---------- Man selbst ----------
  legen(why){if(LEI.an)leiterLos();if(SEIL.an)seilAb();pfRaus();if(build)UI.endBuild();if(UI.p)UI.close();ducken(0);resetIn();P.hp=this.HP;P.blut=0;P.inv0=1.4;P.roll=0;P.bod={r:this.T,w:why};if(why==='Sturz')P.bod.st=1;this.h=null;shake=Math.max(shake,8);flash=.5;SND.fx('hurt');SND.noise(.22,170,{v:.35,t:'lowpass'});UI.dirty=1;SAVE.now(S)},
  auf(wer){if(!P.bod)return;delete P.bod;P.hp=wer?30:15;P.inv0=2;P.bodZ=S.play+this.sperre;SND.fx('heal');UI.dirty=1;UI.big('Du bist wieder auf den Beinen',wer?wer+' hat dich hochgeholt':'Verbinde dich und such Deckung');SAVE.now(S)},
  ende(){const m=this.medi();if(m>=0){const e=P.inv[m];if(--e.q<=0)P.inv[m]=null;UI.toast('Dein Medikit hat dich gerettet');return this.auf()}
    if(Math.random()<this.chance())return this.auf();this.tot()},
  tot(){const w=P.bod?P.bod.w:'Verblutet';delete P.bod;P.hp=0;BOD.d0(w)},
  selbst(dt){const b=P.bod;if(!b)return;if(dead){delete P.bod;return}IN.act=IN.fix=IN.roll=false;if(P.du)ducken(0);
    if(b.hi>0)b.hi-=dt;else b.r-=dt;if((b.tr=(b.tr||0)+dt)>1.1){b.tr=0;part(P.x,P.y+3,'#6b1d1d',8,.8);SND.noise(.16,300,{v:.05,t:'lowpass'})}
    if(b.r<=0)this.ende()},
  // ---------- Andere Menschen ----------
  // Sofort tot bei Kopfschuss, Feuer oder viel zu viel Schaden, sonst liegt er meistens erst
  faellt(e){if(!e.m.mensch||e.m.big||e.gh||e.bod||e.bodW||MS.bot||KRIT>1||e.burn>0||S.tp||e.hp<-Math.max(12,e.max*.4)||Math.random()>=this.q)return false;
    e.hp=this.HPE;e.bod=this.TE;e.stun=0;e.wu=0;e.zielT=0;e.st='idle';e.jagd=null;SND.bei(e,'die');burst(e.x,e.y-4,['#7c2a2a','#4b1f1f'],8,40);MS.sag(e,['Nicht schießen!','Ich gebe auf!','Hilfe!'][Math.random()*3|0]);return true},
  mob(e,dt){e.fl=Math.max(0,e.fl-dt);if(e.ms==null&&e.blase&&(e.blase.t-=dt)<=0)e.blase=null;e.cd=1;e.st='idle';e.wu=0;const da=this.h&&this.h.e===e||(e.bodP=(e.bodP||0)-dt)>0;if(!da)e.bod-=dt;
    if(e.bod<=0){e.bod=0;e.bodW=1;if(e.ms!=null&&Math.random()<.2){e.hp=25;MS.ruhig(e);return}const v=MS.bot;hurtMob(e,999,0,0);MS.bot=v;return}
    if((e.bt2=(e.bt2||0)+dt)>1.3){e.bt2=0;part(e.x,e.y+3,'#6b1d1d',7,.9)}
    // Er kriecht vom Spieler weg, mit Pausen
    const dx=e.x-P.x,dy=e.y-P.y,d=hyp(dx,dy)||1;if(!da&&d<200&&Math.sin(e.bod*1.7)>-.3){e.mv=1;e.an+=dt*2.2;move(e,dx/d*7*dt,dy/d*7*dt,4,1);e.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?2:3):dy>0?0:1}else e.mv=0},
  // Liegt der Spieler, lassen viele von ihm ab. Nur wer es ernst meint, setzt nach
  gnade(e){if(!P.bod||!e.m.mensch||e.raz||e.st!=='chase')return false;e.gna??=Math.random()<.65?1:0;if(!e.gna)return false;if(e.ms!=null)MS.ruhig(e);else{e.zo=0;e.heim=1;e.whp=e.hp;e.st='idle'}e.wz=-6;return true},
  // ---------- Hochholen ----------
  nah(){if(P.bod||dead||build||faehrt()||sail()||reitet())return null;let b=null,bd=34;for(const e of E)if(e.bod>0&&e.hp>0&&(e.z||0)===S.fz&&(BOD.fr(e)||e.m.mensch)){const d=hyp(e.x-P.x,e.y-P.y);if(d<bd){bd=d;b=e}}return b},
  los(e){if(this.h){this.h=null;return}if(!this.fr(e)&&!cnt('verband'))return say('Dafür brauchst du einen Verband');this.h={e,t:0,n:0,x:P.x,y:P.y};SND.fx('heal');if(!this.fr(e)&&!e.gh)MS.sag(e,'Du hilfst mir?')},
  hilfe(dt){const h=this.h;if(!h)return;const e=h.e;if(P.bod||dead||e.gone||!(e.bod>0)||e.hp<=0||IN.act||build||UI.p||hyp(e.x-P.x,e.y-P.y)>40||hyp(h.x-P.x,h.y-P.y)>16){this.h=null;return}
    h.t+=dt;if(this.fr(e)&&(h.n-=dt)<=0){h.n=.4;NET.zu(e.id,{a:'bh',w:NET.id})}else if(e.gh&&!e.sp&&(h.n-=dt)<=0){h.n=.4;NET.zu(e.gh,{a:'bk',w:NET.id,n:e.nid})}
    if(h.t<5)return;this.h=null;SND.fx('heal');if(this.fr(e)){NET.zu(e.id,{a:'ba',w:NET.id});UI.toast(e.name+' ist wieder auf den Beinen');return}
    take('verband',1);UI.dirty=1;if(e.gh){/* Er läuft auf einem anderen Gerät */NET.zu(e.gh,{a:'bm',w:NET.id,n:e.nid});S.st.hoch=(S.st.hoch||0)+1;UI.toast(e.m.n+' ist wieder auf den Beinen');return}S.st.hoch=(S.st.hoch||0)+1;this.gesund(e)},
  // Aufgeholfen: Überlebende werden Freunde, Räuber ziehen ab, Wachen geben auf
  gesund(e){e.bod=0;e.hp=Math.round(e.max*.4);UI.dirty=1;if(e.ms==null)return this.ergeben(e);const m=S.ms&&S.ms.l[e.ms];if(e.raz){/* Wer die Base überfallen hat, zieht nach der Hilfe ab */e.raz=2;e.flieh=1;if(m){m.gr=0;m.ve=Math.min(9,(m.ve||0)+1)}MS.sag(e,'Schon gut, ich verschwinde.');return}MS.ruhig(e);if(m){m.gr=0;m.ve=Math.min(9,(m.ve||0)+2);MS.sag(e,'Danke. Das vergesse ich dir nicht.');for(const q of MS.bande(m)){const o=MS.e.get(q.id);if(o&&o!==e&&o.st==='chase'&&!o.raz)MS.ruhig(o)}}UI.dirty=1},
  // Eine Wache oder ein Plünderer gibt nach der Hilfe auf: lässt etwas da, geht weg und kommt nicht wieder. Für den Ort zählt er als besiegt
  ergeben(e){e.erg=26;e.ergH=e.hp;e.st='idle';e.wache=0;e.stun=0;e.jagd=null;MS.sag(e,['Danke. Ich will keinen Ärger mehr.','Du hättest mich liegen lassen können.','Hier, nimm das. Ich bin weg.'][Math.random()*3|0]);const g=[['kugel',6+Math.random()*8|0],['schrott',4+Math.random()*8|0],['dose',1]];for(const[i,q]of g.slice(Math.random()*2|0,2+(Math.random()<.4?1:0)))drop(i,q,e.x+6,e.y+6);ortTot(e);e.ort=null},
  weg(e,dt){e.fl=Math.max(0,e.fl-dt);if(e.blase&&(e.blase.t-=dt)<=0)e.blase=null;if(e.hp<e.ergH){e.erg=0;e.st='chase';MS.sag(e,'Das war ein Fehler!');return false}
    e.erg-=dt;e.cd=1;e.st='idle';e.mv=0;const dx=e.x-P.x,dy=e.y-P.y,d=hyp(dx,dy)||1;if(e.erg>23.5)return true;if(d>420||e.erg<=0&&(d>200||!los(P.x,P.y-4,e.x,e.y-4))){e.gone=1;e.hp=0;E=E.filter(q=>q!==e);return true}e.erg=Math.max(e.erg,.01);
    // Weicht seitlich aus, wenn er hängt
    const x=e.x,y=e.y,a=Math.atan2(dy,dx)+(e.ergA||0);e.mv=1;e.an+=dt*6;move(e,Math.cos(a)*42*dt,Math.sin(a)*42*dt,4,1);MS.dreh(e,Math.cos(a),Math.sin(a),dt);if(hyp(e.x-x,e.y-y)<20*dt)e.ergA=(e.ergA||0)+.7;else if(e.ergA)e.ergA*=1-dt;return true},
  // ---------- Anzeige ----------
  bild(){const k=$('bod'),b=S&&P&&P.bod&&!dead?P.bod:null,h=!b&&this.h,s=b?1:h?2:0;if(s!==this.kn){this.kn=s;k.hidden=!s;document.body.classList.toggle('bod',s===1);k.className=s===2?'hilft':'';this.tx=''}if(!s)return;
    let a,t,q,v=0;if(b){q=clamp(b.r/this.T,0,1);v=Math.ceil(b.r);a=b.hi>0?(b.hn||'Jemand')+' hilft dir auf':'Du liegst am Boden';t=b.hi>0?'Bleib liegen':b.st&&this.medi()<0?`Du kannst dich nicht bewegen. Chance aufzustehen: ${Math.round(this.chance()*100)} %`:this.medi()>=0?'Dein Medikit bringt dich gleich wieder hoch':`Chance aufzustehen: ${Math.round(this.chance()*100)} %`}
    else{q=clamp(h.t/5,0,1);a=(this.fr(h.e)?h.e.name:(S.ms&&S.ms.l[h.e.ms]||{}).n||h.e.m.n)+' wird versorgt';t='Bleib dicht dabei'}
    const x=a+t+v;if(x!==this.tx){this.tx=x;$('boda').textContent=a;$('bodt').textContent=t;$('bodz').textContent=b?v:''}$('bodq').style.transform=`scaleX(${q.toFixed(3)})`}};
{const d=document.createElement('div');d.id='bod';d.hidden=true;d.innerHTML='<b id="boda" role="status"></b><span id="bodz"></span><i><u id="bodq"></u></i><p id="bodt"></p><button id="bodx">Aufgeben</button>';$('hud').append(d);
 let t=0;$('bodx').addEventListener('click',()=>{if(!P||!P.bod)return;const n=performance.now();if(n-t<4000){t=0;$('bodx').textContent='Aufgeben';BOD.tot()}else{t=n;$('bodx').textContent='Wirklich?';setTimeout(()=>{$('bodx').textContent='Aufgeben'},4000)}});
 BOD.d0=die;die=function(w){if(BOD.darf(w))return BOD.legen(w);if(P&&P.bod)delete P.bod;return BOD.d0(w)};
 const a0=mobAI;mobAI=function(e,dt){if(e.bod>0&&!e.gh&&e.hp>0)return BOD.mob(e,dt);if(e.erg>0&&!e.gh&&e.hp>0&&BOD.weg(e,dt))return;if(!e.gh&&BOD.gnade(e))return;return a0(e,dt)};
 const n1=NET.rein;NET.rein=function(m,v){if(!m||m.a!=='bk'&&m.a!=='bm'||this.rolle==='host'&&(!v.da||m.an&&m.an!==1))return n1.call(this,m,v);const e=E.find(e=>!e.gh&&e.nid===m.n);if(!e||!(e.bod>0)||e.hp<=0)return;if(m.a==='bk')e.bodP=1;else BOD.gesund(e)};
 const u0=update;update=function(dt){if(P&&P.bod&&!paused)BOD.selbst(dt);if(BOD.h)BOD.hilfe(dt);return u0(dt)};
 const c0=context;context=function(){/* Türen gehen auch im Liegen */if(P.bod){const c=c0();return c&&c.o&&c.o.use==='door'?c:null}const e=BOD.nah();return e?{t:BOD.h?'Abbrechen':BOD.fr(e)?e.name+' hochholen':'Aufhelfen',bo:e}:c0()};
 const i0=interact;interact=function(...a){if(P.bod&&!context())return;const e=BOD.nah();return e?BOD.los(e):i0.apply(this,a)};
 const o0=UI.open;UI.open=function(p,...a){if(P&&P.bod&&!/^(map|menu)$/.test(p))return;return o0.call(this,p,...a)};
 const h0=hopp;hopp=()=>P&&P.bod?false:h0();const k0=ducken;ducken=function(v){return k0(P&&P.bod?0:v)};
 // Liegend ruht die Waffe, der Blick ist tief und leicht gekippt
 const g0=EGO.hand;EGO.hand=function(dt){g0.call(this,dt);if(!P)return;this.boN=(this.boN||0)+((P.bod?1:0)-(this.boN||0))*(1-Math.exp(-Math.min(dt,.05)*6));if(this.boN>.01){this.k.rotation.z+=this.boN*(.16+(P.mov?Math.sin(REN.t*5)*.035:Math.sin(REN.t*1.1)*.012));if(P.bod)this.ha.visible=false}};
 const p0=EGO.koerper;EGO.koerper=function(e,o,dt){p0.call(this,e,o,dt);if(e.bod>0){const s=Math.sin((e.an||0)*1.6)*(e.mv?1:.1);o.liegt=1;o.geh=0;o.wf=null;o.ziel=0;o.neig=1.42;o.duck=2.3;o.la=-2.2+s*.55;o.ra=-2.2-s*.55;o.kn=-1.1;o.kr=0}};
 const n0=EGO.oben;EGO.oben=function(dt){n0.call(this,dt);if(UI.p)return;const X=this.x2;for(const e of E){if(e.ms!=null||e.gh||!e.blase||e.hp<=0||(e.z||0)!==S.fz)continue;const p=this.punkt(e.x,e.y,(e.z||0)*EH+(e.bod>0?.95:2.15));if(!p||p[0]<0||p[0]>innerWidth||hyp(e.x-P.x,e.y-P.y)>210)continue;X.textAlign='center';X.lineWidth=4;X.strokeStyle='rgba(12,14,18,.85)';X.font='15px "Kopf",sans-serif';X.fillStyle='#ffe9b0';X.strokeText(e.blase.s,p[0],p[1]);X.fillText(e.blase.s,p[0],p[1])}};
 const b0=UI.hud||null;let n=0;(function lauf(){requestAnimationFrame(lauf);if(++n%2)return;try{BOD.bild()}catch(e){reportError(e)}})()}
