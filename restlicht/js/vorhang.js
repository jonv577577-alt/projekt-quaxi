// Restlicht: Ladebild. Bleibt stehen, bis die Umgebung wirklich gebaut und jedes Grafikprogramm fertig ist. So lange steht auch die Zeit im Spiel.
'use strict';
const VORH={an:0,t:0,b:0,n:0,ruhe:0,pr:-1,ge:-1,max:7,el:null,
  zeig(){let d=this.el;if(!d){d=this.el=document.createElement('div');d.id='vorh';d.innerHTML='<p>Umgebung wird geladen</p><i><b></b></i><span></span>';document.body.appendChild(d);this.bal=d.querySelector('b');this.tip=d.querySelector('span')}
    this.tip.textContent=this.TIPS[Math.random()*this.TIPS.length|0];d.classList.remove('weg');d.hidden=false;this.bal.style.transform='scaleX(.04)'},
  TIPS:['Meerwasser macht noch durstiger. Koch es ab oder such einen Bach.','Ein Schlafsack in deiner Basis bringt dich nach dem Tod dorthin zurück.','Ohne Nachschub im Werkzeugschrank verfällt deine Basis mit der Zeit.','Ein Schloss mit Code hält Fremde draußen. Eine Tür ohne Schloss steht jedem offen.','Triff die Markierung am Baum, dann fällt er schneller.','Geduckt hören dich Gegner viel später.','Halte den Nachladeknopf gedrückt, um die Munition zu wechseln.'],
  start(){if(!EGO.on||NET.n||document.hidden)return;this.an=1;this.t=performance.now();this.n=this.ruhe=0;this.b=.04;this.pr=this.ge=-1;EGO.vorZ=-40;EGO.neu=1;document.body.classList.add('laden');this.zeig();clearTimeout(this.uhr);/* egal was passiert, es geht los */this.uhr=setTimeout(()=>this.ende(),(this.max+2)*1000)},
  ende(){if(!this.an)return;clearTimeout(this.uhr);this.an=0;EGO.vorZ=0;document.body.classList.remove('laden');resetIn();const d=this.el;this.bal.style.transform='scaleX(1)';d.classList.add('weg');setTimeout(()=>{if(!this.an)d.hidden=true},420)},
  // Nach jedem Bild ein Stück Arbeit; höchstens so lange, dass der Balken weiterläuft
  takt(){if(!this.an)return;const t0=performance.now(),alt=(t0-this.t)/1000;let mehr=false;try{while(mehr=VORRAT.schritt(true)){this.n++;if(performance.now()-t0>30)break}}catch(e){console.warn('Vorhang',e);mehr=false}
    const l=EGO.r.info,pr=l.programs.length,ge=l.memory.geometries,off=VORRAT.stoffe.length+VORRAT.probe.length+VORRAT.beute.length+VORRAT.frueh.length;
    if(alt<4&&(!FOTO.da||!LEUTE3.da||!MATF.da)||mehr||EGO.warte||pr!==this.pr||ge!==this.ge)this.ruhe=0;else this.ruhe++;this.pr=pr;this.ge=ge;
    this.b=Math.max(this.b,Math.min(.96,this.n/(this.n+off*1.4+(EGO.warte?22:6)+Math.max(0,8-this.ruhe))));this.bal.style.transform='scaleX('+this.b.toFixed(3)+')';
    if(this.ruhe>=4||alt>this.max||dead)this.ende()}};
{const p0=play;play=function(...a){const r=p0.apply(this,a);VORH.start();return r};const d0=REN.draw;REN.draw=function(dt){const r=d0.call(this,VORH.an?0:dt);VORH.takt();return r}}
