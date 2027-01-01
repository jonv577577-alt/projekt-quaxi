// Restlicht: Beim Funken sieht man das Gerät in der linken Hand. Es kommt von unten ins Bild, die Sendelampe leuchtet, der Daumen drückt die Taste.
'use strict';
const FUNKG={q:0,g:null,
 // Gehäuse, Antenne, Lautsprecher, Anzeige und Sprechtaste; Höhe rund 15 cm ohne Antenne
 form(){const N=new Netz(),a=farb('#23272a'),b=farb('#33393c'),c=farb('#14171a'),m=farb('#8b8f8c'),B=(x0,y0,z0,x1,y1,z1,k)=>N.box(x0,y0,z0,x1,y1,z1,{a:[0,0,1,1]},k);
  B(-.027,0,-.017,.027,.118,.017,a);B(-.024,.004,-.0195,.024,.05,.0195,b);B(-.0235,.118,-.013,.0235,.126,.013,b);for(const s of[-1,1])B(s*.027-.0015,.012,-.012,s*.027+.0015,.105,.012,b);
  N.rohr([-.0145,.122,0],[-.0145,.142,0],.0068,.0062,10,c);N.rohr([-.0145,.142,0],[-.0145,.262,0],.0046,.0034,8,c);N.rohr([-.0145,.262,0],[-.0145,.266,0],.0042,.0036,8,c);N.rohr([.012,.124,0],[.012,.137,0],.0072,.0066,12,m);
  B(-.019,.088,.0165,.019,.109,.0188,c);B(-.0165,.0905,.0186,.0165,.1065,.0191,farb('#7d9a63'));for(let k=0;k<6;k++)B(-.017,.014+k*.0062,.0192,.017,.0168+k*.0062,.0202,c);
  for(let k=0;k<3;k++)B(-.015+k*.0115,.058,.0165,-.0075+k*.0115,.0645,.0188,m);B(.0275,.062,-.008,.0325,.092,.008,c);return N.fertig()},
 bau(){const h=new THREE.Group();haendeBau(h,'brot','eat',LOOKP[(/^p\d+/.exec(figur())||[])[0]]||PAL.p0);const r=h.userData.R;for(const c of[...h.children])if(c!==r)h.remove(c);h.scale.x=-1;const G=new THREE.Group();G.add(h);const u=UMFASS.mass('funk',.027,.018,.12),W=h.userData.W,s=new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,specular:new THREE.Color('#5a5f62'),shininess:26});
  this.m=new THREE.Mesh(this.form(),s);this.m.matrixAutoUpdate=false;this.m.matrix.copy(W).multiply(new THREE.Matrix4().makeTranslation(u.x,u.y+.012,u.z)).multiply(new THREE.Matrix4().makeScale(-1,1,1));h.add(this.m);
  this.l=new THREE.Mesh(new Netz().box(.0045,.126,.006,.0085,.1295,.011,{a:[0,0,1,1]},[1,1,1]).fertig(),new THREE.MeshBasicMaterial({color:'#ff3a20'}));this.l.matrixAutoUpdate=false;this.l.matrix.copy(this.m.matrix);h.add(this.l);this.g=G;this.fig=figur();EGO.k.add(G)},
 soll(){return REDEN.red===2&&EGO.on&&!dead&&!UI.p&&!build&&!faehrt()&&!reitet()&&!sail()&&!P.bod&&!NLAD&&!(typeof ZIELN!=='undefined'&&ZIELN.q>.1)&&!LEI.an},
 takt(dt){const z=this.soll()?1:0;this.q=clamp(this.q+(z?dt/.26:-dt/.2),0,1);const u=EGO.ha&&EGO.ha.userData;if(!this.q){if(this.g)this.g.visible=false;if(this.L){this.L.visible=true;this.L=null}return}
  if(this.g&&this.fig!==figur()){EGO.k.remove(this.g);this.g=null}if(!this.g)this.bau();const q=this.q*this.q*(3-2*this.q),a=REN.t;this.g.visible=true;this.g.position.set(-.005,-.42+.55*q+Math.sin(a*1.6)*.0025,.02);this.g.rotation.set(-.35*(1-q)+.1,.1,.3*(1-q)-.06);this.l.visible=q>.8;GREIF.t=Math.max(GREIF.t,GREIF.T);
  // Hält die linke Hand gerade eine Waffe mit, lässt sie los
  if(u&&u.L!==this.L){if(this.L)this.L.visible=true;this.L=u.L||null}if(this.L)this.L.visible=false}};
{const h0=EGO.hand;EGO.hand=function(dt){h0.call(this,dt);if(this.ha&&(NET.n||FUNKG.q))FUNKG.takt(dt)}}
