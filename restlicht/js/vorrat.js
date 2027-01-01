// Restlicht: Vorrat. Baut Modelle und Figuren aus der Umgebung, bevor sie ins Bild kommen, und übersetzt Grafikprogramme schon beim Laden.
'use strict';
const VORRAT={frueh:'jeep car.1 car.0 krankenw wache haendler lagerf fire bunker stollen minzp sandbag crate chest mil rock.0 rock.1 ore.0 ore.2 ore.4 pebble bush.0 bush.1 barrel tonne bench stamm.0 stamm.1 treibh brunnen oak.0 oak.1 oak.2 pine.0 pine.1 pine.2 eistanne.0 eistanne.1 dead.0 dead.1 palme.0'.split(' '),
  leute:['schlurf','renner','zarbeiter','pluend','schuetze'],bek:new WeakSet(),bild:new WeakSet(),stoffe:[],bilder:[],n:0,
  // Neue Stoffe merken: ihr Programm und ihr Bild kommen einzeln dran, nicht beim ersten Anblick
  merk(m){for(const s of[].concat(m.material)){if(!s||this.bek.has(s))continue;this.bek.add(s);this.stoffe.push(m);const t=s.map;if(t&&!this.bild.has(t)){this.bild.add(t);if(t.image)this.bilder.push(t)}}},
  tex(t){if(t&&t.isTexture&&t.image&&!this.bild.has(t)){this.bild.add(t);this.bilder.push(t)}},
  ding(id,v,fern){const z=EGO.bauZ;EGO.bauZ=0;let t=null;try{t=EGO.teile(id,v,fern)}finally{EGO.bauZ=z}
    if(t)t.forEach((q,k)=>{if(q&&q.g&&q.s)this.merk(EGO.topf('o:'+id+v+(fern?fern>1?'g':'f':'')+k,q.g,q.s,{st:1,sch:q.sch,max:24}).m)})},
  mensch(k,n){if(!LEUTE3.da||RIESEN[k])return false;const kk=k+aussehen(k,n).K;if(EGO.l3.has(kk))return false;const q=EGO.mensch3(k,n);q.p.n--;q.p.t=REN.t;q.m.visible=false;this.merk(q.m);return true},
  istMensch(k){const s=CH[k];if(!s||RIESEN[k]||VIEH.da(k)||k==='spzr')return false;return s[0][0].height===39&&s[0]!==s[2]&&s[0][0].width===28||k==='kriech'},
  // Das Nächste aus der Umgebung, was noch fehlt
  such(){const R=(Z.lvl?20:EGO.R)+9,px=P.x/T,py=P.y/T;let b=null,bd=1e9;
    for(const e of E){if(e.hp<=0||(e.z||0)!==(S.fz||0)||!this.istMensch(e.k))continue;const d=hyp(e.x/T-px,e.y/T-py);if(d<R&&d<bd&&!EGO.l3.has(e.k+aussehen(e.k,EGO.l3Nr(e)).K)){bd=d;b=()=>this.mensch(e.k,EGO.l3Nr(e))}}
    for(let y=Math.max(0,py-R|0);y<=Math.min(Z.h-1,py+R|0);y++)for(let x=Math.max(0,px-R|0);x<=Math.min(Z.w-1,px+R|0);x++){const o=O[Z.o[y*Z.w+x]];if(!o||WANDT[o.id])continue;const d=hyp(x-px,y-py);if(d>R||d>=bd)continue;const v=dingV(o,x,y);
      for(const f of o.big&&/^(oak|pine|eistanne)$/.test(o.id)||o.id==='bush'?[1,0]:GROB3.gibt(o,M3[o.id+v])?[0,2]:[0])if(M3[o.id+v+(f?f>1?'g':'f':'')]===undefined){bd=d;b=()=>this.ding(o.id,v,f);break}}
    return b},
  // Übersetzte Programme auch fertigstellen, sonst wartet das Spiel beim ersten Anblick doch noch
  fertig:new WeakSet(),ende(warten){for(const q of EGO.r.info.programs)if(!this.fertig.has(q)){if(!warten&&!q.isReady())continue;this.fertig.add(q);q.getUniforms();return true}return false},
  // Häufige Beute: liegt sonst erst als Modell bereit, wenn ein Gegner sie fallen lässt
  beute:'verband kugel schrott teile stoff metall leder pulver medkit fleisch holz stein dose wasser granate pistole gold fell'.split(' '),
  // Grafikprogramme, die sonst erst mitten im Kampf oder beim ersten Bau entstehen: Wände, Dielen, Dächer, Waffen in fremder Hand, Bosse, Funken, Blut, Splitter, Risse
  probe:['schatten','beton','bau','wand','diele','dach','waffe','glanz','boss','hell','funk','blut','splitter','riss','glas','feuer','heli','kleid','inhand','feuerhand'],
  pr(w){const K=()=>new Netz().box(-.01,-90,-.01,.01,-89.9,.01).fertig(),bild=()=>texAus(cv(4,4)),I3=(g,s,o={})=>this.merk(EGO.topf('vp:'+w+(o.n||''),g,s,{sch:0,max:1,...o}).m),flach=(add)=>new THREE.MeshBasicMaterial({map:bild(),transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:1,vertexColors:false,opacity:1,fog:!add});
    if(w==='wand')for(const id of['wall1','fwand']){const q=wandTeil(id,'o');this.merk(EGO.topf('w:'+id+'o',q.g,q.s,{st:1,max:64}).m)}
    // Baumodus: Vorschau in Blau und Rot, Bauplan und Hammer in der Hand. Sonst ruckt es beim ersten Öffnen
    else if(w==='bau'){if(!S||!P||dead||build){this.probe.push(w);if(this.probe.length>1)return;this.probe.length=0;setTimeout(()=>this.probe.push('bau'),1500);return}
      const g=REN.g;try{build={id:'wall1'};EGO.geist();if(EGO.modGeist&&EGO.mg)for(const[a,k]of[['b',''],['w','w']]){EGO.modGeist(null,a,k,0,0,0,0);const G=EGO.mg[a+k];G.visible=false;for(const m of G.children)this.merk(m)}}finally{build=null;REN.g=g;EGO.zv=null}for(const k in EGO.gm){EGO.gm[k].visible=false;this.merk(EGO.gm[k])}
      for(const d of['plan','hammer']){const h=new THREE.Group();haendeBau(h,d,'wep',LOOKP[/^p\d+/.exec(figur())[0]]||PAL.p0);h.traverse(m=>{if(m.isMesh)this.merk(m)})}
      if(typeof GREIF==='object'&&EGO.k&&!GREIF.g){GREIF.id='stein';GREIF.bau();GREIF.g.visible=false;this.stoffe.push(GREIF.m)}}
    // Festungswand: das Programm entstand sonst erst beim Betreten
    // Schattenprogramme: einzeln und als Schar, mit und ohne ausgeschnittene Blätter, ein- und beidseitig
    else if(w==='schatten'){const r=EGO.r,z=new THREE.WebGLRenderTarget(4,4),v=r.getRenderTarget(),q=new THREE.Scene(),k=new THREE.PerspectiveCamera(40,1,.1,5),l=new THREE.DirectionalLight('#fff',1),c=l.shadow.camera,weg=[z];
      q.fog=EGO.sz.fog;EGO.sz.traverse(x=>{if(x.isPointLight||x.isHemisphereLight)q.add(x.clone())});l.castShadow=true;l.shadow.mapSize.set(8,8);c.left=c.bottom=-3;c.right=c.top=3;c.near=.1;c.far=20;l.position.set(0,5,10);l.target.position.set(0,0,10);q.add(l,l.target);k.position.set(0,0,0);k.lookAt(0,0,-1);
      // Die Kamera schaut weg: Es entstehen nur die Schatten, keine sichtbaren Bilder
      // Arten: einzeln, Schar, Schar mit Farbe, Figur mit Knochen (Menschen und Tiere)
      const g=new Netz().box(-.1,-.1,-.1,.1,.1,.1).fertig(),n8=g.attributes.position.count,gk=g.clone();gk.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(n8*4),4));gk.setAttribute('skinWeight',new THREE.BufferAttribute(new Float32Array(n8*4).map((_,i)=>i%4?0:1),4));
      const stueck=(art,o)=>{const s=stoff(o.leer?null:bild(),o);let m;if(art===3){const b=new THREE.Bone();m=new THREE.SkinnedMesh(gk,s);m.add(b);m.bind(new THREE.Skeleton([b]));m.frustumCulled=false}else if(art){m=new THREE.InstancedMesh(g,s,1);m.setMatrixAt(0,new THREE.Matrix4());if(art>1)m.setColorAt(0,WEISS3())}else m=new THREE.Mesh(g,s);m.position.z=10;m.castShadow=m.receiveShadow=true;q.add(m)};
      for(const art of[0,1,2,3]){for(const o of[{at:.4},{at:.4,ds:1}])stueck(art,o);
        // Alles ohne ausgeschnittene Blätter teilt sich ein Schattenprogramm; es wechselt nur, wenn die Art wechselt. Darum jedes Mal eine andere Art davor
        for(const o of[{},{ds:1},{leer:1},{leer:1,ds:1}]){stueck(art?0:1,{});stueck(art,o)}}
      /* Schatten werden im Spiel nur auf Zuruf neu gerechnet. Ohne diesen Zuruf entstand hier manchmal nichts */const nu=r.shadowMap.needsUpdate;try{r.setRenderTarget(z);
        // Erst ein leeres Bild: Die Schatten rechnen mit den Lichtern des vorigen Bildes, sonst entstünden Programme für „kein Licht", die das Spiel nie braucht
        const l0=q.children.filter(m=>m.isMesh);for(const m of l0)m.visible=false;r.shadowMap.needsUpdate=true;r.render(q,k);
        for(const m of l0)m.visible=true;r.shadowMap.needsUpdate=true;r.render(q,k)}finally{r.setRenderTarget(v);r.shadowMap.needsUpdate=nu||r.shadowMap.needsUpdate}l.shadow.map&&l.shadow.map.dispose();z.dispose();this.halt=q}
    else if(w==='beton'){this.ding('dwall',0,0);this.ding('oak',2,2)}
    else if(w==='diele')I3(K(),FOTO.stoff('diele',{rx:.5,ry:.5,vs:1}));
    else if(w==='dach'){for(const f of[M3.dach0||stoff(bild()),stoff(bild())]){const m=new THREE.Mesh(K(),f);m.receiveShadow=true;this.merk(m)}}
    else if(w==='waffe'){I3(K(),WAF.stoff());I3(WAF.netz('brecher.auge'),M3.glutM||(M3.glutM=new THREE.MeshBasicMaterial({vertexColors:true})),{n:'g'})}
    else if(w==='glanz')I3(K(),geraet('eaxt').s);
    else if(w==='boss'){const q=BOSS3.figur(EGO,'brecher');q.p.n--;q.m.visible=false;this.merk(q.m)}
    // Fensterglas und Lagerfeuer: samt Schatten auf dem Teil, sonst wird beim ersten Blick auf ein Haus neu übersetzt
    else if(w==='glas'){const o=O[OID.fenster],t=EGO.teil0?EGO.teil0(OID.fenster,o,0):null;if(t&&t[1])this.merk(EGO.topf('o:glas',t[1].g,t[1].s,{st:1,sch:0}).m)}
    else if(w==='feuer'){this.ding('fire',0,0);this.ding('fire',0,2)}
    // Hubschrauber: nah und fern, mit Bildschirm. Der erste, den man sieht, nimmt dieses fertige Stück
    else if(w==='heli'){if(typeof SCHRB!=='object'||SCHRB.vor||(EGO.heliS||[]).length)return;const f=SCHRB.neu(null);if(!f){if(!SCHRB.fehlt()&&(this.hn=(this.hn||0)+1)<40)setTimeout(()=>this.probe.push('heli'),1500);return}SCHRB.vor=f;const l=[];f.g.traverse(m=>{if(m.isMesh)l.push(m)});
      for(const m of l){this.merk(m);if(m.material.isMeshPhongMaterial){const q=new THREE.Mesh(m.geometry,SCHRB.fern(m.material));q.receiveShadow=m.receiveShadow;q.castShadow=m.castShadow;this.merk(q)}}}
    // Kleidung der Menschen und die ersten Werkzeuge: Ihre großen Bilder luden sonst beim ersten Anblick und hielten das Spiel eine Zehntelsekunde an
    else if(w==='kleid'){for(const k in LEUTE3.sets)this.tex(LEUTE3.sets[k].t);for(const k of['pluend','schuetze'])this.mensch(k,0)}
    else if(w==='inhand'){/* einzeln in der eigenen Hand, als Schar mit Farbe in fremden Händen; erst wenn die Bilder da sind */let fehlt=false;const Q=['axt','hacke','brocken','karab','pistole','bogen','beil','speer','fackel'].filter(k=>I[k]).map(k=>[k,geraet(k)]).filter(q=>q[1]);for(const[,q]of Q)for(const s of[].concat(q.s))if(s.map&&!s.map.image)fehlt=true;if(fehlt&&(this.ihn=(this.ihn||0)+1)<30){setTimeout(()=>this.probe.push('inhand'),900);return}
      const art=new Set();for(const[k,q]of Q){const st=[].concat(q.s);for(const s of st)this.tex(s.map);const K1=st.map(s=>s.customProgramCacheKey()+s.type+!!s.map).join();if(art.has(K1))continue;art.add(K1);for(const rs of[true,false]){const m=new THREE.Mesh(q.g,q.s);m.receiveShadow=rs;this.stoffe.push(m)}const n=new THREE.InstancedMesh(q.g,q.s,1);n.setColorAt(0,WEISS3());n.castShadow=n.receiveShadow=true;this.stoffe.push(n)}}
    else if(w==='feuerhand')for(const o of[{},{transparent:true}])for(const rs of[true,false]){const s=new THREE.MeshBasicMaterial({vertexColors:true,...o}),n=new THREE.InstancedMesh(K(),s,1);n.setColorAt(0,WEISS3());n.receiveShadow=rs;this.stoffe.push(n)}
    else if(w==='hell')I3(K(),new THREE.MeshBasicMaterial({vertexColors:true}));
    else if(w==='funk')I3(new THREE.PlaneGeometry(.01,.01),flach(1));
    else if(w==='blut')I3(new THREE.PlaneGeometry(.01,.01),flach(0));
    else if(w==='splitter'){const s=stoff(null);s.side=THREE.DoubleSide;I3(K(),s)}
    else I3(K(),stoff(bild(),{at:.5}))},
  programm(m){EGO.r.compile(m,EGO.k,EGO.sz)},
  // Ein kleiner Schritt; sagt, ob es noch etwas zu tun gibt
  schritt(titel){let f;
    if(f=this.stoffe.shift()){this.programm(f);return true}if(f=this.bilder.shift()){if(f.image)EGO.r.initTexture(f);return true}
    if(titel&&FOTO.da){if(!this.heli&&typeof SCHRB==='object'&&SCHRB.form()){this.heli=1;return true}if(f=this.frueh.shift()){const[i,v]=f.split('.');const o=O[OID[i]],w=+v||0;if(o){if(M3[i+w]===undefined)this.ding(i,w,0);else this.ding(i,w,2);if(M3[i+w+'g']===undefined&&GROB3.gibt(o,M3[i+w]))this.frueh.unshift(f)}return true}if(LEUTE3.da&&(f=this.leute.shift())){this.mensch(f,0);return true}if(this.rest())return true;if(this.ende(1))return true}
    else if(this.ende())return true;
    if(S&&!paused&&!dead&&EGO.on&&FOTO.da){if(f=this.such()){f();return true}if(!titel&&this.rest())return true}return false},
  // Was für jeden Kampf gebraucht wird; wer sofort losspielt, bekommt es nebenbei
  rest(){let f;if(!LEUTE3.da)return false;if(f=this.probe.shift()){this.pr(f);return true}if(f=this.beute.shift()){if(I[f]){const d=dingM(f);this.merk(EGO.topf('d:'+f,d.g,d.s,{max:8}).m)}return true}return false},
  los(){const n=()=>{let w=500;try{if(EGO.da&&!EGO.weg&&!document.hidden){const titel=!$('vor').hidden||!S;if(this.schritt(titel))w=titel?30:90}}catch(e){if(!this.gem){this.gem=1;console.warn('Vorrat',e)}}setTimeout(n,w)};setTimeout(n,600)}};
// Das Programm für den Boden bleibt erhalten, auch wenn beim Betreten eines Bunkers alle Bodenstücke verschwinden
if(typeof EGO==='object'){const w0=EGO.chWeg;EGO.chWeg=function(c){const s=c.e.material;if(!this.bodenHalt&&s&&s.isMaterial){this.bodenHalt=c.e;this.sz.remove(c.e);c.e.geometry.dispose();return}w0.call(this,c)}}
