// Restlicht: Höfe, Tankstellen und Posten draußen bekommen ihre Gebäude. Beim Erzeugen der Karte lief die Straße oft mitten durch den Bauplatz,
// dann blieb nur der Ortsname übrig. Die Karte selbst bleibt unverändert: Gebaut wird einmal je Ort, wenn sich jemand nähert, nie auf Eigenem.
// S.hof={'x,y':1} erledigte Orte
'use strict';
const HOF={t:0,nah:960,fern:2700,
  wer(){return[P,...(NET.n?[...NET.sp.values()].filter(s=>!s.oo&&s.e.tx!==-999).map(s=>s.e):[])]},
  takt(dt){if((this.t-=dt)>0)return;this.t=1.1;const z=S.over;if(!z||!z.kf||!z.poi||S.in||S.wo||S.tp||S.gast||S.fz||Z!==z)return;const o=S.hof=S.hof||{},W=this.wer();
    for(const p of z.poi){if(!HOFB[p.k]||p.x<KA&&p.y<KA)continue;const k=p.x+','+p.y;if(o[k])continue;const d=Math.min(...W.map(q=>hyp(p.x*T-q.x,p.y*T-q.y)));if(d>this.fern||d<this.nah)continue;o[k]=1;this.ort(z,p);return}},
  // Steht dort schon etwas Festes, bleibt der Ort, wie er ist
  steht(z,p){const r=p.r+5;let n=0;for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const i=(p.y+y)*z.w+p.x+x,o=O[z.o[i]];if(o&&(o.id==='rwall'||o.id==='rwin'))n++;if(o&&o.st||z.mb&&z.mb[i]||S.fl&&S.fl[i]!=null||(S.ups||[]).some(u=>u.g[i]!==G.VOID))return 99}return n},
  ort(z,p){if(this.steht(z,p)>=10)return 0;const W=z.w,at=(x,y)=>y*W+x,r=RNG(((p.x*6151)^(p.y*92821)^S.seed)>>>0),tabu=new Set((S.graves||[]).filter(g=>!g[0]).map(g=>g[1]));for(const q of[S.air,S.vst,S.sm])if(q)tabu.add(q.i);if(S.ab)for(const i of S.ab.l)tabu.add(i);if(P.bed!=null)tabu.add(P.bed);for(const e of P.sb||[])tabu.add(e[0]);
    const FZ=[S.auto,S.pf,S.heli,S.boot,S.hund,S.pz].filter(q=>q&&q.x>=0),weich=o=>!o||!o.st&&!o.box&&!o.use&&!o.wall&&(o.pk||o.tl)&&o.id!=='barrel'&&o.id!=='sandbag',
     frei=(x,y,hart)=>{const i=at(x,y),g=z.g[i];return x>3&&y>3&&x<W-4&&y<z.h-4&&![G.WATER,G.CONC,G.WOOD].includes(g)&&(!hart||g!==G.ROAD)&&weich(O[z.o[i]])&&!tabu.has(i)},
     // Der Platz mit dem kürzesten Weg zur Ortsmitte gewinnt, ein Feld Rand bleibt frei
     platz=(w,h)=>{let b=null,bd=1e9;for(let n=0;n<220;n++){const R=p.r+6,x=p.x+r.i(-R,R-w),y=p.y+r.i(-R,R-h),d=hyp(x+w/2-p.x,y+h/2-p.y)+r()*3;if(d>=bd||FZ.some(q=>Math.abs(q.x/T-x-w/2)<w/2+4&&Math.abs(q.y/T-y-h/2)<h/2+4))continue;let ok=1;for(let v=-1;v<=h&&ok;v++)for(let u=-1;u<=w;u++)if(!frei(x+u,y+v,1)){ok=0;break}if(ok){bd=d;b=[x,y]}}return b},
     setz=(x,y,id)=>{const i=at(x,y);if((z.o[i]?O[z.o[i]].id:0)!==(id||0))setObj(i,id||0);delete z.hp[i]},boden=(x,y,g)=>{const i=at(x,y);if(z.g[i]!==g)setGround(i,g)},
     raeum=(x,y,w,h)=>{z.gone=z.gone.filter(e=>{const a=e[0]%W-x,b=(e[0]/W|0)-y;return a<-1||b<-1||a>w||b>h});for(let v=-1;v<=h;v++)for(let u=-1;u<=w;u++)setz(x+u,y+v,0)};
    // Haus: Ring aus Mauern mit Lücken und Fenstern, breite Türöffnung zur Ortsmitte, Beute an den Wänden
    const haus=(w,h,g,innen,tor,luecke)=>{const q=platz(w,h);if(!q)return null;const[x,y]=q;raeum(x,y,w,h);const oben=y+h/2>p.y,tx0=r.i(2,w-3-tor),ty=oben?0:h-1;
      for(let v=0;v<h;v++)for(let u=0;u<w;u++){boden(x+u,y+v,g);const e=!u||!v||u===w-1||v===h-1;if(!e)continue;const c=(!u||u===w-1)&&(!v||v===h-1),t=v===ty&&u>=tx0&&u<=tx0+tor;if(!t&&(c||r()>luecke))setz(x+u,y+v,!c&&r()<.2?'rwin':'rwall')}
      const wd=[];for(let v=1;v<h-1;v++)for(let u=1;u<w-1;u++)if((u===1||v===1||u===w-2||v===h-2)&&!(Math.abs(v-ty)<3&&u>=tx0-1&&u<=tx0+tor+1))wd.push([x+u,y+v]);for(const id of innen){if(!wd.length)break;const[a,b]=wd.splice(r()*wd.length|0,1)[0];setz(a,b,id)}return{x,y,w,h}};
    HOFB[p.k]({z,p,r,haus,platz,setz,boden,raeum,frei,at});REN.map=null;return 1}};
const HOFB={
  farm(q){const{r}=q;q.haus(8,7,G.WOOD,['cabinet','cabinet',r()<.5?'crate':'koff','table'],1,.05);q.haus(9,6,G.WOOD,['heu','heu','heu','crate'],2,.08);
    // Verwildertes Feld mit Zaun, Vogelscheuche und Brunnen
    const w=11,h=7,f=q.platz(w,h);if(f){const[x,y]=f;q.raeum(x,y,w,h);for(let v=0;v<h;v++)for(let u=0;u<w;u++){const e=!u||!v||u===w-1||v===h-1;if(!e)q.boden(x+u,y+v,G.MUD);if(e){if(r()<.62&&!(v===h-1&&u>3&&u<7))q.setz(x+u,y+v,'fence')}else if(v%2&&r()<.42)q.setz(x+u,y+v,r()<.7?'bush':'shroom')}q.setz(x+5,y+3,'vogels')}
    for(const id of['brunnen','heu','heu','barrel']){const s=q.platz(1,1);if(s)q.setz(s[0],s[1],id)}},
  gas(q){const{r}=q;q.haus(8,6,G.CONC,['cabinet','cabinet','koff'],1,.05);const w=7,h=4,f=q.platz(w,h);if(f){const[x,y]=f;q.raeum(x,y,w,h);for(let v=0;v<h;v++)for(let u=0;u<w;u++)q.boden(x+u,y+v,G.CONC);q.setz(x+2,y+1,'zapf');q.setz(x+4,y+1,'zapf');q.setz(x,y+3,'sperr');q.setz(x+6,y,'barrel');if(r()<.6)q.setz(x+6,y+3,'koff')}
    for(const id of['barrel','sign']){const s=q.platz(1,1);if(s)q.setz(s[0],s[1],id)}},
  camp(q){q.haus(8,6,G.CONC,['cabinet','table'],1,.05)}};
{const u0=update;update=function(dt){u0(dt);if(S&&P===S.p&&!dead)HOF.takt(dt)}}
