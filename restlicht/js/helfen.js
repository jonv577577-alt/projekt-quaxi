// Restlicht: Jemandem helfen. Ein Hilferuf sagt, wohin man muss und was als Nächstes zu tun ist, Schritt für Schritt in der Zielzeile.
// Wer befreit ist, bedankt sich sofort. Eine Pritsche braucht es erst, wenn er auch einziehen soll.
'use strict';
const HELF={t:0,tx:'',
 ziel:()=>!!S&&!(S.st.rett>0)&&curQ()[0].startsWith('Rette einen'),
 // Zählt nur, wer noch kämpfen kann: Liegende und Aufgebende halten niemanden mehr fest
 wache:()=>E.filter(e=>e.not&&e.hp>0&&!e.gone&&!(e.bod>0)&&!(e.erg>0)),
 weit(n){return hyp(n.x-P.x,n.y-P.y)},
 wo(n){const m=Math.round(this.weit(n)/T/10)*10;return SPUR.richt(n.x,n.y)+(m?', etwa '+m+' Meter':'')},
 text(){const n=S&&S.not;if(!n||S.in||S.wo||S.gast)return null;const d=this.weit(n);if(d>1100&&!this.ziel())return null;const z=(a,b,q)=>['Hilf '+n.n,()=>[a,b],q];
  if(n.ok)return z(3,4,d<30?'Tippe auf „Befreien“':'Geh ganz nah an '+n.n+' heran');
  if(n.g&&d<260){const w=this.wache().length;return z(2,4,w?(w>1?'Noch '+w+' Bewacher. ':'Ein Bewacher ist noch da. ')+'Schalte ihn aus, am besten aus der Deckung':'Die Luft ist rein')}
  return z(1,4,'Geh nach '+this.wo(n)+'. Der Ort steht auf der Karte')},
 frei(n){const fr=pritschen(),b=fr&&fr[0]||null;S.not=null;GAST=null;S.st.rett=(S.st.rett||0)+1;for(const[i,q]of[['schrott',30],['verband',2],['kugel',12]])add(i,q);(S.le=S.le||[]).push({n:n.n,c:n.c,r:'sammler',b,satt:2,v:[],a:0,h:0,t:S.t});SND.fx('dawn');xp(25);
  UI.big(n.n+' ist frei',b?'Als Dank gibt es Schrott, Verband und Munition. '+n.n+' zieht bei dir ein':'Als Dank gibt es Schrott, Verband und Munition. Bau eine Pritsche, wenn '+n.n+' bei dir wohnen soll');quest();UI.dirty=1;SAVE.now(S)},
 warten:()=>(S.le||[]).filter(s=>!s.b),
 // Woher kommt, was der Händler haben will?
 WO:{schlurf:'Nachts draußen, tagsüber in Kellern und im Bunker',renner:'Nachts draußen, tagsüber in Kellern und im Bunker',zarbeiter:'Im Kraftwerk und in der Mine',zpolizist:'In der Stadt und im Bunker',zsoldat:'Im Bunker',wolf:'In den Wäldern',keiler:'Im Wald und am Waldrand',baer:'Tief im Wald, nimm eine Schusswaffe mit',hirsch:'Auf Wiesen, schleich dich geduckt an',pluend:'An bewachten Orten',schuetze:'An bewachten Orten'},
 WARE:{holz:'Bäume fällen',stein:'Felsen abbauen',erz:'Braune Felsen mit der Hacke abbauen',fleisch:'Tiere erlegen und zerlegen',braten:'Rohes Fleisch am Feuer garen',leder:'Tiere mit einer Klinge zerlegen',verband:'Aus Stoff herstellen',suppe:'Am Feuer kochen',metall:'Erz im Ofen schmelzen',gmais:'Mais am Feuer garen',fisch:'Mit der Angel am Wasser'},
 wie:j=>j.t==='k'?HELF.WO[echtArt(j.m)]||'':HELF.WARE[j.i]||'',
 karte(){if(!S||S.wo||S.gast)return'';let h='';const w=this.warten();if(w.length)h+=`<h3>Gerettet</h3><p>${w.map(s=>s.n).join(' und ')} ${w.length>1?'warten':'wartet'} auf eine Pritsche. Du findest sie im Baumenü. Stell sie in deine Basis.</p>`;
  const j=S.poS&&S.hd?S.hd.j.filter(j=>j&&!j.f):[];if(j.length)h+='<h3>Aufträge vom Händler</h3><div class="list">'+j.map(j=>{const v=Math.min(j.q,j.t==='b'?cnt(j.i):j.h);return`<div class="rec"><span><b>${jobN(j)} ${v}/${j.q}</b><small>${v>=j.q?'Fertig. Bring es zum Händler.':HELF.wie(j)}</small></span></div>`}).join('')+'</div>';return h}};
{const n0=notruf;notruf=function(fr){if(S.gast)return;EVG.helf=HELF.ziel();const v=S.not,b0=UI.big;UI.big=()=>{};try{n0.call(this,fr)}finally{UI.big=b0}if(v&&!S.not&&!v.ok)return;if(v&&v.ok&&!v.ge){v.ge=1;UI.big(v.n+' ist frei von Bewachern','Geh hin und tippe auf „Befreien“')}if(!v&&S.not){if(EVG.helf)S.notN=dayNo()+1;UI.big('Hilferuf',S.not.n+' wird festgehalten: '+HELF.wo(S.not)+'. Du hast etwa einen Tag Zeit');UI.dirty=1}};
 const a0=anZiel;anZiel=function(q){return HELF.text()||a0(q)};
 const c0=context;context=function(){const c=c0();if(c&&c.le&&c.le.n&&c.le===GAST)c.t='Befreien';return c};
 const l0=leutTun;leutTun=function(e){return e===GAST&&e.n?HELF.frei(e.n):l0(e)};
 const p0=pritschen;pritschen=function(){const w=S.wo?[]:HELF.warten(),r=p0();for(const s of w)if(s.b){UI.big(s.n+' zieht bei dir ein','Sprich dort mit '+s.n+': Aufgabe wählen und Essen geben');SND.fx('dawn')}return r};
 const z0=zielHTML;zielHTML=function(){return z0()+HELF.karte()};
 const h0=handelHTML;handelHTML=function(){let s=h0();if(hdT===2)for(const j of S.hd.j)if(j&&!j.f){const w=HELF.wie(j),v=j.t==='b'?Math.min(j.q,cnt(j.i)):j.h;if(w&&v<j.q){const a=`<b>${jobN(j)}</b><small>`;s=s.replace(a,a+w+'. ')}}return s};
 // Wem man nach dem Kampf aufhilft und wer sich ergibt, zählt für Aufträge wie ein Sieg
 const g0=BOD.ergeben;BOD.ergeben=function(e){handelTot(e);return g0.call(this,e)};
 // Festgehaltene knien und rufen, wenn man in die Nähe kommt
 const k0=EGO.koerper;EGO.koerper=function(e,o,dt){k0.call(this,e,o,dt);if(e===GAST&&GAST.n&&!GAST.n.ok){o.duck=1.5;o.neig=.25;o.la=o.ra=.75;o.geh=0}};
 const o0=EGO.oben;EGO.oben=function(dt){o0.call(this,dt);if(UI.p||!GAST||!GAST.n||S.fz)return;const g=GAST,d=hyp(g.x-P.x,g.y-P.y);if(d>240)return;const p=this.punkt(g.x,g.y,g.n.ok?2.1:1.5);if(!p||p[0]<0||p[0]>innerWidth)return;const X=this.x2,t=g.n.ok?'Mach mich los!':'Hilfe! Hier drüben!';X.textAlign='center';X.lineWidth=4;X.strokeStyle='rgba(12,14,18,.85)';X.font='600 17px "Barlow Semi Condensed",sans-serif';X.strokeText(t,p[0],p[1]);X.fillStyle='#ffe9b0';X.fillText(t,p[0],p[1])};
 const u0=update;update=function(dt){u0(dt);if((HELF.t-=dt)>0||!S||!S.not)return;HELF.t=.5;const t=HELF.text(),x=t?t[2]:'';if(x!==HELF.tx){HELF.tx=x;UI.dirty=1}}}
// Aufträge an die ruhige Insel angepasst: kleinere Mengen, nichts Unauffindbares
for(let k=JOBS.length-1;k>=0;k--){const j=JOBS[k];if(j.t!=='k')continue;if(['renner','zarbeiter','zsoldat'].includes(j.m))JOBS.splice(k,1);else j.q=Math.min(j.q,2)}
{const h0=handelTag;handelTag=function(){const h=h0();for(let k=0;k<h.j.length;k++){const j=h.j[k];if(j&&!j.f&&j.t==='k'&&!JOBS.some(q=>q.m===j.m)&&!(j.h>0))h.j[k]=jobNeu(RNG((S.seed*17+dayNo()*131+k)>>>0),dayNo(),h.j.filter((q,n)=>q&&n!==k&&!q.f));else if(j&&!j.f&&j.t==='k'&&j.q>2)j.q=Math.max(2,j.h)}return h}}
for(const l of[Q,QALLE,...KAP.map(k=>k.q)])for(const q of l){if(q[0].startsWith('Rette einen'))q[2]='Tagsüber kommt ein Hilferuf. Dann steht hier, wohin du gehen musst';if(q[0].startsWith('Erledige einen Auf'))q[2]='Nimm beim Händler unter „Aufträge“ etwas an und bring es ihm'}
{const k=HILF.findIndex(h=>h[0].startsWith('Rette einen'));if(k>=0)HILF.splice(k,1)}
// ---------- Alle Ziele so erklärt, dass man weiß, was man tun muss ----------
{const K={'Sammle 8 Holz':'Stell dich vor einen Baum oder Stein und halte den großen Knopf',
 'Überlebe die erste':'Bleib bis zum Morgen in deiner Hütte oder am Feuer. Im Schlafsack vergeht die Zeit schneller',
 'Schlag 5 Fässer':'Sie stehen an den Straßen. Draufschlagen, bis sie platzen, dann alles einsammeln',
 'Verstärke 6 Wände':'Nimm den Hammer, halte ihn auf eine Holzwand und wähle Stein. Vorher Stein sammeln',
 'Finde den Handelsposten':'Dort tut dir niemand etwas, und du kannst handeln',
 'Kauf oder verkauf':'Stell dich zum Händler und tippe auf „Ansprechen“. Bezahlt wird mit Schrott',
 'Tausch mit einem':'Geh friedlich zu einem anderen Überlebenden und tippe auf „Ansprechen“',
 'Trag etwas an Kopf':'Leg Kleidung im Rucksack an deine Figur. Du findest sie in Schränken oder stellst sie her',
 'Bau einen Aufsatz':'Zum Beispiel ein Visier. Tippe im Rucksack auf deine Waffe und setz ihn ein',
 'Grab einen Schatz':'Finde eine Schatzkarte in Koffern, Zelten oder Schränken. Lies sie, geh zum Kreuz und grab',
 'Plündere einen Abwurf':'Jeden zweiten Tag wirft ein Flugzeug eine Kiste ab. Sie steht dann auf der Karte',
 'Plündere eine Absturz':'Alle vier Tage stürzt ein Hubschrauber ab. Folge dem Rauch oder schau auf die Karte',
 'Bring Strom':'Bau einen Stromkasten und dazu ein Windrad oder eine Solarplatte daneben',
 'Baue 6 Stahlwände':'Schmelze Erz im Ofen zu Metall und werte dann sechs Wände mit dem Hammer auf',
 'Wehre einen Überfall':'Andere überfallen dich erst, wenn sich deine Basis lohnt. Mauern, Türen und Geschütztürme helfen',
 'Raide eine fremde':'Such eine fremde Basis und spreng dich durch die schwächste Wand. Rechne mit Rache',
 'Segle aufs offene':'Stell dich ans Ruder deines Floßes und fahr geradeaus aufs Meer',
 'Erreiche die Palmeninsel':'Segle aufs Meer. Die Seekarte zeigt dir die Insel',
 'Durchsuche das Schiffswrack':'Es liegt auf der Palmeninsel. Such im Rumpf nach der Linse',
 'Vergrößere dein Floß':'Bau weitere Fundamente direkt an dein Floß',
 'Hole das Kühlmittel':'Es steht in der Kühlkammer der Station auf dem Frostkap',
 'Baue eine Treppe':'Setz sie auf ein Fundament. Darüber kannst du ein zweites Stockwerk bauen',
 'Fang ein Huhn':'Geh auf einer Wiese dicht an ein Huhn heran, tippe auf „Fangen“ und bau einen Hühnerstall',
 'Zähme ein Wildpferd':'Schleich dich geduckt an und gib ihm dreimal Beeren, Mais oder Weizen',
 'Erledige einen Auf':'Beim Händler unter „Aufträge“ steht, was er braucht. Besorg es und gib es dort ab'};
 const alle=new Set([...Q,...QALLE,...KAP.flatMap(k=>k.q)]);for(const q of alle)for(const a in K)if(q[0].startsWith(a))q[2]=K[a];
 // Bauen und Herstellen: immer sagen, was noch fehlt
 Object.assign(SRT.BAU,{'Baue ein Spulengeschütz':'spule','Baue ein Floß':'floss'});
 const M={'Stelle einen Schutzanzug':'schutz','Stelle einen Pelzmantel':'mantel','Stelle eine Titanhacke':'thacke'},w0=SRT.weiter;
 SRT.weiter=function(t){for(const a in M)if(t.startsWith(a)){const k=M[a],p=this.plan(k);if(p)return p;const r=REC.find(r=>r.o===k);if(r)return this.satz(r.c)||'Du hast alles. Tippe auf „Herstellen“'}return w0.call(this,t)}}
