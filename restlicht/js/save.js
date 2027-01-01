// Restlicht – Speichern. Regel: Kein Stand wird je stillschweigend überschrieben.
//  1. Auf dem Gerät abwechselnd in zwei Fächer (a/b), mit Prüfsumme: Bricht ein Schreiben ab, gilt das andere Fach.
//  2. In der Cloud des Kontos, dazu ältere Sicherungen.
//  3. Verschiedene Stände (z. B. zwei Geräte): Der Spieler entscheidet, der andere wird aufgehoben.
// Schlüssel und Feldnamen NIE umbenennen, nur Felder ergänzen. Format ändern = SAVE_V erhöhen + migrate().
'use strict';
const SAVE_V=1, LK='restlicht1:';
const ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+,-./:;<=>?@[]^_{|}~'+String.fromCharCode(...Array.from({length:256},(_,k)=>256+k)); // Zeichen je Art auf einer Karte: nur hinten ergänzen
const GN=Object.fromEntries(Object.entries(G).map(([k,v])=>[v,k]));
function packArr(a,name){const pal=[],ix={};let s='',i=0;while(i<a.length){const v=a[i];let n=1;while(i+n<a.length&&a[i+n]===v)n++;if(!(v in ix)){ix[v]=pal.length;pal.push(name(v))}s+=ABC[ix[v]]+(n>1?n:'');i+=n}return{p:pal,s}}
// Bis Fassung 22 gab es nur 80 Zeichen; jede weitere Art wurde als „undefined“ geschrieben. Solche Stände werden hier gerettet.
function rette(o){const n=o.s.split('undefined').length-1,zu=o.p.length-80;if(n<1||zu<1)return o;let k=0;return{p:o.p,s:o.s.replace(/undefined/g,()=>{const j=n===zu||k===0?80+k:o.p.indexOf('');k++;return ABC[j<0?0:j]})}}
function unpackArr(o,len,val){if(o.p.length>80)o=rette(o);const a=new Uint8Array(len);let i=0;const re=/([^0-9])([0-9]*)/g;let m;while((m=re.exec(o.s))){const v=val(o.p[ABC.indexOf(m[1])]),n=m[2]?+m[2]:1;a.fill(v,i,i+n);i+=n}if(i!==len)throw Error('Karte unvollständig');return a}
const okItems=l=>(l||[]).map(e=>e&&I[e.i]&&e.q>0?{i:e.i,q:Math.floor(e.q),...(e.s>=0&&e.s<5?{s:e.s|0}:0),...(Number.isFinite(e.zh)?{zh:Math.min(1,Math.max(0,e.zh))}:0),...(Number.isFinite(e.zm)?{zm:Math.min(1,Math.max(.3,e.zm))}:0),...(typeof e.w==='string'?{w:e.w.slice(0,8)}:0)}:null);
function packZone(z){const{g,o,...r}=z;delete r.chunks;delete r.bes;delete r.lf;delete r.lk;delete r.live;delete r.tur;delete r.sta;delete r.std;delete r.el;delete r.pr;return{...r,g:packArr(g,v=>GN[v]),o:packArr(o,v=>v?O[v].id:'')}}
function unpackZone(r){const z={...r},n=r.w*r.h;z.g=unpackArr(r.g,n,k=>G[k]??G.GRASS);z.o=unpackArr(r.o,n,k=>k?OID[k]||0:0);for(const k in z.box)z.box[k]=okItems(z.box[k]).filter(Boolean);z.gone=(z.gone||[]).filter(e=>OID[e[1]]);z.mobs=(z.mobs||[]).filter(m=>MOB[m.k]);return z}
function packState(S){return JSON.stringify({...S,over:packZone(S.over),dun:S.dun?packZone(S.dun):null,hoe:S.hoe?packZone(S.hoe):undefined,bun:S.bun?packZone(S.bun):undefined,tie:S.tie?packZone(S.tie):undefined,ups:(S.ups||[]).map(packZone),far:S.far?{...S.far,over:packZone(S.far.over),ups:(S.far.ups||[]).map(packZone)}:undefined})}
function migrate(d,v){return d} // spätere Formate: if(v<2){…}
function unpackState(rec){const d=migrate(JSON.parse(rec.d),rec.v);d.over=unpackZone(d.over);d.dun=d.dun?unpackZone(d.dun):null;for(const k of['hoe','bun','tie'])if(d[k])d[k]=unpackZone(d[k]);d.ups=(d.ups||[]).map(unpackZone);if(d.far){d.far.over=unpackZone(d.far.over);d.far.ups=(d.far.ups||[]).map(unpackZone)}if(d.raft)for(const k in d.raft.o){const e=d.raft.o[k];if(!OID[e.id])delete d.raft.o[k];else if(e.box)e.box=okItems(e.box).filter(Boolean)}if(d.fz&&!d.ups[d.fz-1])d.fz=0;const p=d.p;p.inv=okItems(p.inv);while(p.inv.length<25)p.inv.push(null);p.keys=p.keys||{};if(!I[p.arm])p.arm=null;if(p.kl)for(const k in p.kl)if(!I[p.kl[k]]||I[p.kl[k]].k!=='kl')p.kl[k]=null;if(d.in&&!d.dun)d.in=0;for(const k of['x','y','hp','food','water'])if(!Number.isFinite(p[k]))throw Error('Stand beschädigt');return d}
function sum(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)}
const valid=r=>{try{return!!r&&r.app==='restlicht'&&typeof r.d==='string'&&r.c===sum(r.d)}catch{return false}};

const SAVE={
  dev:null,cloud:'wait',last:0,lastCloud:0,busy:false,dirty:false,ref:null,ready:false,blocked:false,localOk:true,onConflict:null,onState:()=>{},
  get(k){try{const r=JSON.parse(localStorage.getItem(LK+k));return valid(r)?r:null}catch{return null}},
  put(k,r){try{localStorage.setItem(LK+k,JSON.stringify(r));return true}catch{return false}},
  init(){try{this.dev=localStorage.getItem(LK+'dev');if(!this.dev){this.dev=Math.random().toString(36).slice(2,10);localStorage.setItem(LK+'dev',this.dev)}}catch{this.localOk=false;this.dev=Math.random().toString(36).slice(2,10)}},
  local(){const a=this.get('a'),b=this.get('b');this.slot=a&&(!b||a.at>=b.at)?'a':'b';return this.slot==='a'?a:b},
  base(gid){try{const b=JSON.parse(localStorage.getItem(LK+'base'));return b&&b.gid===gid?b.rev:-1}catch{return-1}},
  setBase(r){this.b={gid:r.gid,rev:r.rev};try{localStorage.setItem(LK+'base',JSON.stringify(this.b))}catch{}},
  rec(S){S.rev=(S.rev||0)+1;const d=packState(S);return{app:'restlicht',v:SAVE_V,gid:S.gid,rev:S.rev,at:Math.max(Date.now(),(this.lastAt||0)+1),play:Math.round(S.play),day:Math.floor(S.t),dev:this.dev,c:sum(d),d}},
  // Auf dem Gerät sichern (sofort, synchron)
  now(S){if(S&&S.tp){tagSichern(S);return this.cur}if(!S||this.blocked)return;KSP.rasch=1;let r;try{r=this.rec(S)}finally{KSP.rasch=0}this.lastAt=r.at;this.slot=this.slot==='a'?'b':'a';this.localOk=this.put(this.slot,r);if(!this.localOk)try{localStorage.removeItem(LK+'tag');this.localOk=this.put(this.slot,r)}catch{}
    if(this.localOk&&this.dayKept!==r.day){this.dayKept=r.day;this.put('tag',r)}
    this.cur=r;this.last=Date.now();this.dirty=true;this.onState();return r},
  async cloudInit(){try{if(!window.claude?.use){this.cloud='none';return null}
      const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);const id=db&&user?await user.id():null;if(!db||!id){this.cloud='none';return null}
      this.col=db.collection('data/users/'+id);this.ref=this.col.doc('stand');const s=await this.fresh(this.ref);this.cloud='ok';const r=s.exists?s.data():null;
      if(r&&r.app==='restlicht'&&r.v>SAVE_V){this.blocked=true;return{newer:1}}
      return valid(r)?r:null}catch(e){this.cloud='err';this.err=e?.code||String(e);return undefined}finally{this.onState()}},
  // nur eine bestätigte Antwort zählt, nie ein alter Zwischenspeicher
  fresh(ref){return new Promise((ok,no)=>{let u;u=ref.onSnapshot(s=>{if(s.metadata.fromCache)return;setTimeout(()=>u&&u(),0);ok(s)},no)})},
  // Vergleich Gerät/Cloud → 'local' | 'cloud' | 'ask' | null
  pick(L,C){if(!C)return L?'local':null;if(!L)return'cloud';if(L.gid!==C.gid)return'ask';if(L.c===C.c)return'local';const b=this.base(L.gid);
    if(C.dev!==this.dev&&C.rev>b&&L.rev>b&&b>=0)return'ask';if(b<0&&C.dev!==L.dev)return'ask';return C.rev>L.rev?'cloud':'local'},
  accept(r){this.setBase(r);this.ready=true},
  async keep(name,r){if(!r)return;this.put(name==='konflikt'?'konflikt':'tag',r);if(this.col)try{await this.col.doc(name).set(r)}catch{}},
  // In die Cloud schreiben: immer nur ein Vorgang, nur bei Änderungen, vorher prüfen ob ein anderes Gerät weiter ist
  // Läuft schon ein Vorgang, wird der neueste Stand direkt danach gesichert.
  push(force){if(this.busy){if(force)this.again=true;return this.run||Promise.resolve()}const p=this.push1(force).then(()=>{if(this.again){this.again=false;return this.push1(true)}});return this.run=p},
  async push1(force){if(!this.ref||!this.ready||this.busy||this.blocked||!this.cur||!this.dirty||(!force&&Date.now()-this.lastCloud<25000))return;
    this.busy=true;const r=this.cur;this.dirty=false;this.onState();
    try{const s=await this.fresh(this.ref),C=s.exists?s.data():null;
      if(C&&C.v>SAVE_V){this.blocked=true;this.onConflict?.('newer');return}
      if(valid(C)&&C.dev!==this.dev&&(C.gid!==r.gid||C.rev!==this.b?.rev)){this.ready=false;this.dirty=true;this.onConflict?.('ask',C);return}
      if(valid(C)&&Date.now()-(this.lastBk||0)>15*60e3){this.lastBk=Date.now();const n=Math.floor(Date.now()/9e5)%3;await this.col.doc('sicher'+n).set(C)}
      await this.ref.set(r);this.setBase(r);this.lastCloud=Date.now();this.cloud='ok'}
    catch(e){this.dirty=true;this.err=e?.code||String(e);this.cloud='err';this.lastCloud=Date.now()}
    finally{this.busy=false;this.onState()}},
  async list(){const out=[];for(const[k,n]of[['tag','Tagesbeginn (Gerät)'],['konflikt','Aufgehobener Stand (Gerät)']]){const r=this.get(k);if(r)out.push([n,r])}
    if(this.col)try{const q=await Promise.race([this.col.get(),new Promise(r=>setTimeout(r,8000))]);for(const d of q?.docs||[]){const r=d.data();if(valid(r)&&r.v<=SAVE_V&&d.id!=='stand'&&!out.some(e=>e[1].c===r.c))out.push([d.id==='konflikt'?'Aufgehobener Stand (Cloud)':'Sicherung (Cloud)',r])}}catch{}
    return out.sort((a,b)=>b[1].at-a[1].at)},
  async code(r){const st=new Blob([JSON.stringify(r)]).stream().pipeThrough(new CompressionStream('gzip')),b=new Uint8Array(await new Response(st).arrayBuffer());let s='';for(const x of b)s+=String.fromCharCode(x);return'RL1.'+btoa(s)},
  async decode(t){t=t.replace(/\s+/g,'');if(!t.startsWith('RL1.'))throw Error('Das ist kein Restlicht-Code.');const b=Uint8Array.from(atob(t.slice(4)),c=>c.charCodeAt(0));const r=JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text());if(!valid(r)||r.v>SAVE_V)throw Error('Der Code ist unvollständig oder zu neu.');unpackState(r);return r}
};
