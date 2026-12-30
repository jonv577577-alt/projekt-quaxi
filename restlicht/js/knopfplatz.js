// Restlicht: Knöpfe selbst anordnen. Verschieben mit dem Finger, größer und kleiner, gilt auf diesem Gerät für alle Welten.
'use strict';
const KPL={ids:{act:'Schlagen',jmp:'Springen',duk:'Ducken',rol:'Rolle',nal:'Nachladen',ziel:'Zielen',use:'Benutzen',wwx:'Waffe',heil:'Heilen'},p:{},an:0,w:null};
try{const o=JSON.parse(localStorage.getItem(LK+'knoepfe')||'{}');for(const k in KPL.ids)if(Array.isArray(o[k])&&o[k].length===3&&o[k].every(Number.isFinite))KPL.p[k]=[o[k][0],o[k][1],clamp(o[k][2],.7,1.6)]}catch{}
function kplSetz(){for(const k in KPL.ids){const s=$(k).style,q=KPL.p[k];$(k).classList.toggle('kpl',!!q);if(q){s.setProperty('--kx',q[0]+'px');s.setProperty('--ky',q[1]+'px');s.setProperty('--ks',q[2])}}}
// Anderes Gerät oder andere Bildgröße: Was aus dem Bild ragt, rutscht zurück ins Bild
function kplPruef(){let n=0;for(const k in KPL.p){const r=$(k).getBoundingClientRect();if(!r.width||document.body.matches('.flug,.bld'))continue;const q=KPL.p[k],x=r.left<0?-r.left:r.right>innerWidth?innerWidth-r.right:0,y=r.top<0?-r.top:r.bottom>innerHeight?innerHeight-r.bottom:0;if(x||y){q[0]+=x;q[1]+=y;n++}}if(n)kplSetz();return n}
function kplSpeich(){try{localStorage.setItem(LK+'knoepfe',JSON.stringify(KPL.p))}catch{}}
{const L=document.createElement('div');L.id='kned';L.hidden=true;L.innerHTML='<div><b></b><button data-k="-">−</button><button data-k="+">+</button><button data-k="x">Zurücksetzen</button><button data-k="ok">Fertig</button></div>';document.body.append(L);const T1=L.querySelector('b');let z=null;
 const wahl=k=>{KPL.w=k;for(const i in KPL.ids)$(i).classList.toggle('kw',i===k);T1.textContent=k?KPL.ids[k]:'Zieh einen Knopf dahin, wo du ihn willst';for(const b of L.querySelectorAll('[data-k="-"],[data-k="+"]'))b.disabled=!k};
 KPL.auf=()=>{UI.close();if(build)UI.endBuild();paused=true;KPL.an=1;L.hidden=false;document.body.classList.add('knedit');kplPruef();wahl(null)};
 KPL.zu=()=>{if(!KPL.an)return;KPL.an=0;z=null;L.hidden=true;wahl(null);document.body.classList.remove('knedit');kplPruef();kplSpeich();resetIn();paused=!!document.hidden};
 const treff=(x,y)=>{let b=null,bd=1e9;for(const k in KPL.ids){const r=$(k).getBoundingClientRect();if(!r.width||x<r.left-8||x>r.right+8||y<r.top-8||y>r.bottom+8)continue;const d=hyp(x-(r.left+r.right)/2,y-(r.top+r.bottom)/2);if(d<bd){bd=d;b=k}}return b};
 L.addEventListener('pointerdown',e=>{if(e.target.closest('div>div'))return;e.preventDefault();const k=treff(e.clientX,e.clientY);wahl(k);if(!k)return;const q=KPL.p[k]||(KPL.p[k]=[0,0,1]);z={id:e.pointerId,k,x:e.clientX-q[0],y:e.clientY-q[1]};try{L.setPointerCapture(e.pointerId)}catch{}});
 L.addEventListener('pointermove',e=>{if(!z||z.id!==e.pointerId)return;const q=KPL.p[z.k];q[0]=Math.round(e.clientX-z.x);q[1]=Math.round(e.clientY-z.y);kplSetz();kplPruef()});
 for(const t of['pointerup','pointercancel'])L.addEventListener(t,()=>{if(z)kplSpeich();z=null});
 L.addEventListener('click',e=>{const k=e.target.dataset.k;if(!k)return;SND.fx('ui');if(k==='ok')return KPL.zu();if(k==='x')KPL.p={};else if(KPL.w){const q=KPL.p[KPL.w]||(KPL.p[KPL.w]=[0,0,1]);q[2]=clamp(+(q[2]+(k==='+'?.1:-.1)).toFixed(2),.7,1.6)}kplSetz();kplPruef();kplSpeich()});
 const a0=UI.act;UI.act=function(a){return a==='knoepfe'?KPL.auf():a0.call(this,a)};
 const r0=UI.render;UI.render=function(...a){const r=r0.apply(this,a),m=this.p==='menu'&&EGO.on&&$('sheet').querySelector('[data-a="blick"],[data-a="grafik"]');if(m&&!$('sheet').querySelector('[data-a="knoepfe"]'))m.insertAdjacentHTML('afterend','<button data-a="knoepfe">Knöpfe anordnen</button>');return r};
 addEventListener('resize',()=>setTimeout(()=>{if(kplPruef())kplSpeich()},300));kplSetz()}
