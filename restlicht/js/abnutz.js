// Restlicht: Abnutzung. Werkzeuge, Waffen und Kleidung verschleißen beim Benutzen. Kaputtes geht nicht verloren, taugt aber erst nach der Reparatur wieder.
// zh = Zustand, zm = höchster Zustand, den das Stück noch erreicht (jede Reparatur kostet etwas davon). Fehlt beides, ist es neu.
'use strict';
const ABN={sagt:-99,
 // Wie viele Schläge, Schüsse oder Schadenspunkte hält es aus?
 dauer(i){const d=I[i],r=d?d.r||0:0;if(!d||i==='brocken'||i==='fackel')return 0;if(d.k==='gun')return i==='bogen'?170:i==='raketw'||i==='werfer'?60:260+r*110;if(d.k==='tool')return 170+r*190;if(d.k==='wep')return d.dmg>0?140+r*110:0;if((d.k==='arm'||d.k==='kl')&&d.df>0)return 220+r*130;return 0},
 von:e=>!e||e.zh==null?1:e.zh,max:e=>!e||e.zm==null?1:e.zm,
 kaputt(e){return!!e&&e.zh!=null&&e.zh<=0&&this.dauer(e.i)>0},
 hand(){return P.inv[P.sel]},
 zehr(e,n=1){const d=e&&this.dauer(e.i);if(!d||e.q>1)return;const v=this.von(e),z=Math.max(0,+(v-n/d).toFixed(4));e.zh=z;const s=z<=0?'aus':Math.ceil(v*20)!==Math.ceil(z*20)?'neu':'';if(s)UI.dirty=1;if(z<=0){SND.fx('metal');UI.toast(I[e.i].n+' ist kaputt. Repariere das an der Werkbank')}else if(v>.15&&z<=.15)say(I[e.i].n+' geht bald kaputt')},
 // Aus der Hand: nur, was wirklich benutzt wurde
 nutz(n){const e=this.hand();if(e&&/^(tool|wep|gun)$/.test(I[e.i].k))this.zehr(e,n)},
 // Zustand wandert mit, wenn etwas den Platz wechselt
 mit:null,
 add(e,q=e.q){this.mit=e.zh==null&&e.zm==null?null:e;try{return addOnly(e.i,q)}finally{this.mit=null}},
 paar:e=>({...(e?.zh==null?{}:{zh:e.zh}),...(e?.zm==null?{}:{zm:e.zm})}),
 // ---------- Kleidung am Körper ----------
 platz(id){const d=I[id];return d.k==='arm'?'koerper':d.sl},
 an(k){return k==='koerper'?P.arm:P.kl&&P.kl[k]},
 amKoerper(k){const z=P.zk&&P.zk[k];return z&&z.i===this.an(k)?z:null},
 kleidKaputt(id){const z=this.amKoerper(this.platz(id));return!!z&&this.kaputt(z)},
 // Um jedes An- und Ausziehen herum: Was neu im Rucksack liegt, behält seinen Zustand, was neu am Körper sitzt, auch
 um(f){const vor=P.inv.slice(),t=['koerper','kopf','beine','fuss'].map(k=>[k,this.an(k),this.amKoerper(k)]);const r=f();for(const[k,id,z]of t){const n=this.an(k);if(z){const e=P.inv.find(e=>e&&e.i===id&&!vor.includes(e));if(e)Object.assign(e,this.paar(z))}if(n!==id||z&&!vor.every((e,i)=>e===P.inv[i])){const e=n&&vor.find(e=>e&&e.i===n&&!P.inv.includes(e));if(e){P.zk=P.zk||{};P.zk[k]={i:n,q:1,...this.paar(e)}}else if(n!==id&&P.zk)delete P.zk[k]}}return r},
 treffer(n){for(const k of['koerper','kopf','beine','fuss']){const id=this.an(k);if(!id||!this.dauer(id))continue;let z=this.amKoerper(k);if(!z){P.zk=P.zk||{};z=P.zk[k]={i:id,q:1}}if(z.zh>0||z.zh==null)this.zehr(z,n*(k==='koerper'?1:.6))}},
 // ---------- Reparieren ----------
 kosten(e){const weg=this.max(e)-this.von(e);if(!this.dauer(e.i)||weg<.02)return null;const r=REC.find(r=>r.o===e.i),q=r?r.c:{metall:14+(I[e.i].r||0)*10,schrott:6+(I[e.i].r||0)*8},c={};let gr=null;for(const k in q){const n=Math.round(q[k]*weg*.5);if(n>0)c[k]=n;if(!gr||q[k]>q[gr])gr=k}if(!Object.keys(c).length)c[gr]=1;return c},
 los(e){const c=this.kosten(e);if(!c)return 0;if(!station(1)){UI.toast('Dafür brauchst du eine Werkbank in der Nähe');return 0}if(!can(c)){UI.toast('Dir fehlt '+fehltT(c));return 0}pay(c);const weg=this.max(e)-this.von(e);e.zm=+Math.max(.3,this.max(e)-weg*.2).toFixed(3);e.zh=e.zm;SND.fx('craft');S.st.repar=(S.st.repar||0)+1;UI.dirty=1;return 1},
 // ---------- Anzeige ----------
 farbe:v=>v<=0?'#c4473a':v<.25?'#d9803a':v<.55?'#d8b74a':'#8fb35a',
 balken(e){if(!e||!this.dauer(e.i)||e.zh==null&&e.zm==null)return'';const v=this.von(e),m=this.max(e);return`<u class="zu${v<=0?' aus':''}"><i style="height:${Math.round(v*100)}%;background:${this.farbe(v)}"></i>${m<.995?`<s style="height:${Math.round((1-m)*100)}%"></s>`:''}</u>`},
 html(e){if(!e||!this.dauer(e.i))return'';const v=this.von(e),m=this.max(e),c=this.kosten(e),wb=station(1);return`<div class="zst"><div><span>Zustand</span><b style="color:${this.farbe(v)}">${v<=0?'Kaputt':Math.round(v*100)+' %'}</b></div><p class="zbar"><i style="width:${v*100}%;background:${this.farbe(v)}"></i><s style="width:${(1-m)*100}%"></s></p>${c?`<button data-a="rep"${wb&&can(c)?' class="go"':''}>Reparieren</button><small>${Object.entries(c).map(([k,n])=>`<span class="${cnt(k)<n?'rot':''}">${I[k].n} ${cnt(k)}/${n}</span>`).join(', ')}${wb?'':'. Nur an einer Werkbank'}</small>`:''}</div>`}};
// Kaputtes schlägt und schießt nicht mehr: Dann zählen nur noch die Fäuste
{const w0=weapon;weapon=function(){const w=w0();return w!==FIST&&ABN.kaputt(ABN.hand())?FIST:w};
 const h0=handTool;handTool=function(t){if(ABN.kaputt(ABN.hand())){if(S.play>ABN.sagt||S.play<ABN.sagt-9){ABN.sagt=S.play+6;say(I[P.inv[P.sel].i].n+' ist kaputt. Repariere das an der Werkbank')}return{id:handDa(),cd:.5,pw:.4}}return h0(t)};
 const s0=schussAb;schussAb=function(w,...r){const v=s0(w,...r);ABN.nutz(1);return v};
 const a0=add;add=function(i,q,z){const m=ABN.mit;if(!m||m.i!==i)return a0(i,q,z);const vor=new Set(P.inv),n=DR.length,r=a0(i,q,z);for(const e of P.inv)if(e&&e.i===i&&!vor.has(e))Object.assign(e,ABN.paar(m));for(let k=n;k<DR.length;k++)if(DR[k].i===i)Object.assign(DR[k],ABN.paar(m));return r};
 const u0=useItem;useItem=function(s){const e=P.inv[s],k=e&&I[e.i].k;return k==='arm'||k==='kl'?ABN.um(()=>u0(s)):u0(s)};
 const z0=ausziehen;ausziehen=function(k){return ABN.um(()=>z0(k))};
 const t0=hurt;hurt=function(d,x,y,src){const v=P.hp,r=t0(d,x,y,src);if(P.hp<v&&!faehrt()&&!/Hunger|Durst|Kälte|Strahl|Blut|Sturz|Gift/i.test(src||''))ABN.treffer(Math.min(60,d));return r};
 const sl=UI.slot;UI.slot=function(e,a,on){const h=sl.call(this,e,a,on),b=e?ABN.balken(e):'';return b?h.replace('</button>',b+'</button>'):h};
 const c0=UI.act;UI.act=function(a,...r){if(a==='rep'){const e=P.inv[this.sel];if(e)ABN.los(e);this.dirty=1;if(this.p)this.render();return}if(a==='unarm')return ABN.um(()=>c0.call(this,a,...r));return c0.call(this,a,...r)}}
