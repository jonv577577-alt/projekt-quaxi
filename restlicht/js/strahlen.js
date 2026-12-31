// Restlicht: Das Kraftwerk warnt, bevor es gefährlich wird: Schilder am Rand, Hinweis bei jedem Anmarsch, Restzeit und Weg hinaus, gelber Bildrand.
'use strict';
const STRL={d:99,nah:0,x:0,y:0,an:0,rand:null,S:null,po:null,
 ort(){return!S||S.wo||S.in||!S.over?null:S.over.poi.find(p=>p.k==='kraft')||null},
 dicht(){return P.arm&&I[P.arm].rad||0},
 // Schilder rund um die Zone, immer an derselben Stelle, nie in Wasser, auf der Straße oder in etwas drin
 schilder(q){if(this.S&&this.S.o===S.over&&this.S.q===q)return this.S.l;const z=S.over,l=[];for(let k=0;k<14;k++){const a=k/14*TAU+.13;for(const r of[q.r+3,q.r+4,q.r+2.2]){const x=q.x+Math.cos(a)*r,y=q.y+Math.sin(a)*r,X=Math.floor(x),Y=Math.floor(y);if(X<1||Y<1||X>=z.w-1||Y>=z.h-1)continue;const i=Y*z.w+X;if(z.g[i]===G.WATER||z.g[i]===G.ROAD||z.o[i])continue;l.push([X+.5,Y+.5,a,i,((k*37)%11-5)*.012]);break}}this.S={o:z,q,l};return l},
 // Sekunden, bis die Strahlung anfängt zu verletzen
 rest(){const v=this.an*3.2*(1-this.dicht());return v>0?Math.max(0,(40-(P.rad||0))/v):99},
 raus(){return FBH[Math.round(Math.atan2(P.y-this.y,P.x-this.x)/(Math.PI/4))+8&7]},
 chip(){const r=P.rad||0;if(this.an>0){if(this.dicht()>.6)return r>8?`<i class="y">Strahlung ${Math.round(r)} %</i>`:'<i class="g">Anzug schützt</i>';const s=Math.ceil(this.rest());return s>0?`<i class="y">Strahlung: noch ${s} s</i>`:`<i class="r">Strahlung! Raus nach ${this.raus()}</i>`}return r>40?`<i class="r">Strahlung ${Math.round(r)} %</i>`:r>8?`<i class="y">Strahlung ${Math.round(r)} %</i>`:''},
 takt(){const q=this.ort();if(!q){this.d=99;this.an=0;this.nah=0}else{this.x=q.x*T+8;this.y=q.y*T+8;const d=this.d=hyp(this.x-P.x,this.y-P.y)/T,R=q.r+1;this.an=d<R?clamp((R-d)/6,.25,1):0;
   if(d>R+34)this.nah=0;else if(d<R+13&&d>=R&&!this.nah&&!dead&&!fliegt()){this.nah=1;if(this.dicht()<.6)UI.toast(cnt('schutz')?'Vor dir strahlt das Kraftwerk. Zieh jetzt den Schutzanzug an.':'Vorsicht, vor dir strahlt das Kraftwerk. Ohne Schutzanzug hältst du es nur kurz aus.')}else if(d<R)this.nah=1}
  let e=this.rand;if(!e){e=this.rand=document.createElement('div');e.id='strahl';e.hidden=true;document.body.insertBefore(e,$('pad'))}
  const o=dead?0:clamp(((P.rad||0)-10)/50,0,.85);if(e.hidden!==(o<=0))e.hidden=o<=0;if(o>0){const t=(o*(this.an>0?.85+.15*Math.sin(REN.t*5):.7)).toFixed(2);if(t!==this.o0)e.style.opacity=this.o0=t}},
 bild(){const c=document.createElement('canvas');c.width=256;c.height=224;const x=c.getContext('2d'),r=RNG(91);x.fillStyle='#d9a521';x.fillRect(0,0,256,224);x.strokeStyle='#1d1a16';x.lineWidth=9;x.strokeRect(10,10,236,204);
  x.fillStyle='#1d1a16';const X=128,Y=88;for(let k=0;k<3;k++){const a=Math.PI/2+Math.PI/6*0+k*TAU/3+Math.PI;x.beginPath();x.arc(X,Y,58,a-Math.PI/6+Math.PI/3,a+Math.PI/6+Math.PI/3);x.arc(X,Y,18,a+Math.PI/6+Math.PI/3,a-Math.PI/6+Math.PI/3,true);x.closePath();x.fill()}x.beginPath();x.arc(X,Y,11,0,TAU);x.fill();
  x.font='bold 33px sans-serif';x.textAlign='center';x.fillText('STRAHLUNG',128,186,214);
  /* Rost und Kratzer */for(let k=0;k<90;k++){const rand=r()<.7,a=rand?(r()<.5?r()*16:240+r()*16):r()*256,b=r()*224,s=2+r()*(rand?13:5);x.fillStyle=`rgba(${95+r()*45|0},${48+r()*22|0},${20+r()*14|0},${.25+r()*.4})`;x.beginPath();x.ellipse(a,b,s,s*(.5+r()),r()*3,0,TAU);x.fill()}
  x.strokeStyle='rgba(60,44,24,.35)';x.lineWidth=1.5;for(let k=0;k<16;k++){const a=r()*256,b=r()*224;x.beginPath();x.moveTo(a,b);x.lineTo(a+r()*40-20,b+r()*26);x.stroke()}
  const t=new THREE.CanvasTexture(c);if('colorSpace'in t)t.colorSpace='srgb';t.anisotropy=4;return t},
 mal(E3){if(this.d>60)return;const q=this.ort();if(!q)return;const y=S.fz?-EH*S.fz:0;let pf=null,tf=null;for(const[x,z,a,i,k]of this.schilder(q)){if(S.over.o[i]||hyp(x-P.x/T,z-P.y/T)>48)continue;
   pf=pf||E3.topf('strpf',()=>new THREE.BoxGeometry(.07,1.7,.05),()=>new THREE.MeshLambertMaterial({color:'#6a5a48'}),{max:16});tf=tf||E3.topf('strta',()=>new THREE.BoxGeometry(.66,.58,.022),()=>new THREE.MeshLambertMaterial({map:this.bild()}),{max:16});
   E3.rein(pf,E3.dreh(Math.PI/2-a+k*3,x,.85,z,1));E3.rein(tf,E3.dreh(Math.PI/2-a+k*3,x+Math.cos(a)*.038,1.42,z+Math.sin(a)*.038,1))}}};
{const u0=update;update=function(dt){u0(dt);if(S&&P&&S.over)STRL.takt()};
 const g0=EGO.geist;EGO.geist=function(...a){const r=g0.apply(this,a);try{STRL.mal(this)}catch(e){reportError(e)}return r};
 const p0=play;play=function(...a){STRL.nah=0;STRL.d=99;STRL.an=0;return p0.apply(this,a)}}
