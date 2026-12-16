// Neuigkeiten: kurze Übersicht über Updates – gemeinsam für Fliegenjagd und Abenteuer.
// Neue Einträge OBEN anfügen und die id hochzählen. Kurz halten: Titel + 2–4 Stichpunkte.
// g: "jagd" | "welt" | "beide"
(function(){
const NEWS=[
 {id:40,d:"16.12.2026",g:"jagd",t:"Online-Speicher zeigt, wann gesichert wurde",p:["Im Menü steht jetzt, wann dein Spielstand zuletzt online gesichert wurde","Ist der Speicher mal nicht erreichbar, siehst du das sofort"]},
 {id:39,d:"16.12.2026",g:"jagd",t:"Online-Speicher mit Spieler-Code",p:["Im Menü: „Online-Speicher einschalten“ – dein Spielstand wird automatisch online gesichert","Du bekommst einen Spieler-Code: aufschreiben oder Bildschirmfoto machen","Auf einem neuen Handy: „Mit Spieler-Code laden“ – und weiter geht's"]},
 {id:38,d:"16.12.2026",g:"welt",t:"Zunge trifft sicher – auch quer",p:["Angreifende Wespen werden jetzt immer zuerst und aus größerer Entfernung getroffen","Neu: Zungen-Knopf gedrückt halten = Quaxi schnappt automatisch nach allem in Reichweite","Tippen neben den Knopf schießt nicht mehr ins Leere"]},
 {id:37,d:"16.12.2026",g:"jagd",t:"Neue Schatztruhen",p:["Truhen im Fliegenberg sind jetzt echte 3D-Truhen mit Beschlägen, Schloss und Edelstein","Jede Fundart hat ihre eigene Farbe","Beim Fund springt der Deckel auf, mit Lichtsäule, Funken und Münzregen","Auch die Tagestruhe am Pilz-Schrein ist neu"]},
 {id:36,d:"16.12.2026",g:"welt",t:"Neue Kisten im Kistenladen",p:["Jede Kiste ist neu gezeichnet, mit Metallbeschlägen, Glanz und Edelstein","Beim Öffnen leuchtet die Kiste auf und Lichtstrahlen und Funken sprühen","Je seltener der Fund, desto größer das Feuerwerk"]},
 {id:35,d:"16.12.2026",g:"jagd",t:"Spielstand als Datei sichern",p:["Im Menü gibt es jetzt „Spielstand als Datei sichern“","Leg die Datei in „Dateien“ oder iCloud ab – dann ist dein Fortschritt doppelt sicher","Mit „Spielstand aus Datei laden“ holst du ihn jederzeit zurück, auch auf einem neuen Handy"]},
 {id:34,d:"16.12.2026",g:"welt",t:"Neue Effekte im Abenteuer",p:["Fliegen fangen sprüht jetzt Funken, seltene Fliegen ziehen Glitzer hinter sich her","Neues Combo-Abzeichen mit Flamme ab 5er-Combo","Level-Aufstieg mit Lichtsäule, Treffer mit rotem Rand","Schönere Wasserspritzer und Portal-Wirbel"]},
 {id:33,d:"16.12.2026",g:"jagd",t:"5 neue Erfolge",p:["Erfolge für 10, 60 und 150 ausgebaute Talent-Stufen","Erfolge für den ersten und den 25. Glitzer-Splitter","Jetzt gibt es 52 Erfolge zu sammeln"]},
 {id:32,d:"16.12.2026",g:"jagd",t:"Stick bleibt nicht mehr hängen",p:["Wenn du den Finger loslässt, springt der Stick jetzt sicher zurück","Auch beim Öffnen eines Fensters bleibt Quaxi stehen","Gedrückt halten funktioniert wie immer"]},
 {id:31,d:"16.12.2026",g:"welt",t:"Neue Truhen mit Öffnungs-Show",p:["Alle Truhen sind neu gezeichnet – Holz, königlich, Kristall, Schiffbruch und Glut","Geschlossene Truhen glänzen und leuchten in ihrer Farbe","Beim Öffnen: Rütteln, Deckel klappt auf, Lichtstrahlen und ein Münzregen, der zu Quaxi fliegt"]},
 {id:30,d:"16.12.2026",g:"jagd",t:"Talent-Pfade",p:["Bei den Upgrades gibt es jetzt 4 Pfade mit 235 Stufen","Waage, Nest, Glück und – nach dem ersten Berg – die Meister-Zunge","Neue Talente schalten sich frei, wenn du die vorherigen ausbaust","Die Talente bleiben auch bei einer Wiedergeburt"]},
 {id:29,d:"16.12.2026",g:"beide",t:"Spielauswahl im Startmenü",p:["Quaxis Abenteuer steht jetzt gut sichtbar direkt unter „Spielen“","Die Karte zeigt deine Froschstufe, entdeckte Gebiete und Münzen","Im Querformat ist das Startmenü nicht mehr oben abgeschnitten"]},
 {id:28,d:"16.12.2026",g:"welt",t:"Joystick und obere Leiste",p:["Der Joystick kann nicht mehr hängen bleiben – auch nicht bei verlorenen Fingern oder Wechsel der App","Laden-, Karten- und Menü-Knopf verdecken keine Herzen mehr","Die Uhr steht jetzt unter der Minikarte","Meldungen und Banner rutschen automatisch unter die Leiste"]},
 {id:27,d:"16.12.2026",g:"welt",t:"Froschstufen und Talent-Pfade",p:["Quaxi sammelt jetzt Erfahrung und steigt bis Stufe 60 auf – tipp oben links auf die Stufe","Jede Stufe bringt einen Talentpunkt für drei Pfade: Jäger, Springer und Sammler","18 Talente, z. B. Fliegen-Magnet, Glückstreffer, Dreifachsprung, Doppelzunge und Schwarmruf","Bisherige Fänge zählen schon als Erfahrung"]},
 {id:26,d:"16.12.2026",g:"welt",t:"Die Welt ist fast doppelt so groß",p:["5 neue Gebiete: Herbstwald, Kristallhöhen, Leuchtpilz-Hain, Sonnenstrand mit Meer und Glutberg mit Vulkan","Neue Orte: Kisten-Kontor am Strand, Glut-Schmiede für Waffen-Splitter, Kristall-Orakel mit täglichem Hinweis","12 neue Geheimnisse, 4 neue Truhen, 2 neue Fliegenarten und 5 neue Missionen","Eigene Musik, Geräusche und Effekte in jedem neuen Gebiet"]},
 {id:25,d:"16.12.2026",g:"jagd",t:"Dein Tagesrekord",p:["Quaxi zählt jetzt, wie viele Fliegen du heute gefressen hast","Schaffst du mehr als je zuvor, gibt es eine Meldung","Bei 25.000 Fliegen an einem Tag wartet der Morgenrot-Frosch","Du findest alles bei den Erfolgen"]},
 {id:24,d:"16.12.2026",g:"welt",t:"Kistenladen und Geheimwaffen",p:["Neuer Laden-Knopf oben rechts: Holz-, Silber-, Gold- und Kristallkisten – die Holzkiste gibt es jeden Tag gratis","Tagesangebote wechseln täglich, ganz selten sogar die mythische Sternenkiste","4 Geheimwaffen für die Zunge (Blitz, Frost, Sternen, Drache) – nur mit seltenen Splittern","5 neue Kisten-Hüte vom Zauberhut bis zum Heiligenschein"]},
 {id:23,d:"16.12.2026",g:"jagd",t:"Quaxi von hinten und neuer Wegweiser",p:["Quaxis Rücken hat jetzt Streifen, Warzen, Flecken und gestreifte Beine","Passt sich jeder Hautfarbe aus der Garderobe an","Der Wegweiser hat große Schilder, ein Dach und einen Steinsockel"]},
 {id:22,d:"16.12.2026",g:"jagd",t:"Der Fliegenberg glänzt",p:["Der Berg ist kein dunkler Klumpen mehr","Man sieht jetzt einzelne Fliegen glänzen, grün und blau wie in echt","Oben auf den Kuppen ist er etwas heller"]},
 {id:21,d:"16.12.2026",g:"welt",t:"Zunge trifft Gegner und Tagesaufgaben",p:["Die Zunge zielt jetzt automatisch auf angreifende Wespen und springende Hechte","Rotes ! und Zielring zeigen, wann du zuschlagen kannst","Jeden Tag 3 neue Tagesaufgaben – alle geschafft gibt Bonus-Münzen","7 Tage in Folge: die neue Sonnenkrone"]},
 {id:20,d:"16.12.2026",g:"jagd",t:"Funkel-Feuerwerk",p:["Glitzer-Splitter gefunden? Es funkelt und klingelt","Gold-Splitter: großes Gold-Feuerwerk mit Fanfare","Nach der Wiedergeburt begrüßt dich ein Blätterregen"]},
 {id:19,d:"16.12.2026",g:"jagd",t:"Glitzer-Splitter an der Waage",p:["Beim Wiegen liegt manchmal ein Glitzer-Splitter in der Waage","Ganz selten ist es sogar ein Gold-Splitter","Wer genug sammelt, bekommt neue Frosch-Farben: Spiegel, Sterne und Glanz","Deine Splitter siehst du im Laden bei den Waage-Rekorden"]},
 {id:18,d:"16.12.2026",g:"welt",t:"Schönerer Boden und schlanke Missionsleiste",p:["Dichteres Gras mit geschwungenen Halmen und Farbflecken","Wege mit Grasrändern und Kieseln, Teiche mit nassem Sand, Ufersteinen und Lichtspiegelungen","Missionsleiste zeigt nur noch die wichtigste Mission – antippen klappt alle auf"]},
 {id:17,d:"16.12.2026",g:"jagd",t:"Wiedergeburt für Profis",p:["Wenn du den ersten Berg geschafft hast, kannst du Quaxi neu beginnen lassen","Dafür gibt es Froschperlen: jede macht Quaxis Bissen für immer 10 % stärker","Level, Aussehen, Erfolge und Begleiter behältst du","Du findest sie im Berge-Menü – ganz freiwillig"]},
 {id:16,d:"16.12.2026",g:"welt",t:"Quaxi ist jetzt gut zu sehen",p:["Größer, kräftigere Farben und ein heller Rand – auf jedem Untergrund sichtbar","Leuchtender Ring unter den Füßen, hinter Bäumen scheint Quaxi durch","Treffer-Blinken leuchtet jetzt hell auf statt durchsichtig zu werden"]},
 {id:15,d:"16.12.2026",g:"welt",t:"Abenteuer komplett neu: echte offene Welt",p:["Lauf, schwimm und spring in alle Richtungen – riesige Karte mit 7 Gebieten und Höhle","20 Geheimnisse, Schatztruhen, Grabstellen, Goldfliegen und seltene Gegenstände wie Glücksklee oder Wolkenfeder","Tag und Nacht, Regen, Laternenlicht, Minikarte mit Nebel und Portale zum Reisen","Läuft flüssiger: Bildqualität passt sich automatisch dem Handy an – dein Spielstand bleibt erhalten"]},
 {id:14,d:"16.12.2026",g:"jagd",t:"Die Ziel-Tafel ist da",p:["8 große Ziele für echte Profis – du findest sie unter Erfolge","Jedes Ziel schenkt Quaxi ein besonderes Aussehen, z. B. Minz-Frosch oder Gipfel-Krone","Ein Balken zeigt dir immer, wie weit du schon bist"]},
 {id:13,d:"16.12.2026",g:"welt",t:"Neue Steuerung im Abenteuer",p:["Moderner Joystick: Daumen links irgendwo aufsetzen und ziehen – er wandert mit","Langsam schleichen oder voll rennen, je nachdem wie weit du ziehst","Neue Glas-Knöpfe für Sprung und Zunge, mit Vibration auf Android"]},
 {id:12,d:"16.12.2026",g:"welt",t:"Boss: Storch Klapperschnabel",p:["Am Ende der Blumenwiese wartet der Storch – 8 Treffer, 3 Stufen, eigener Kampf-Song","Triff ihn, wenn sein Schnabel im Boden steckt","Belohnung: Münzen und der Hut „Storchenfeder“"]},
 {id:11,d:"16.12.2026",g:"welt",t:"Zeitrennen mit Medaillen",p:["Wiesen-Sprint, Klippen-Rennen und Wolken-Hüpfer","Bronze, Silber, Gold – und ein Geister-Quaxi läuft deine Bestzeit mit","Gold in allen drei Rennen bringt den „Rennhelm“"]},
 {id:10,d:"16.12.2026",g:"jagd",t:"Überraschungs-Ereignisse",p:["Waage-Glückstag (×1,5 Münzen), Ei-Fieber und Zungen-Rausch (doppelte XP)","Mit großem Banner, leuchtendem Rand, Fanfare und eigener Musik"]},
 {id:9,d:"16.12.2026",g:"welt",t:"Quaxi lebt",p:["Neue Animationen: Laufen, Strecken, Salto, Schallblase, Augen folgen Fliegen","Bewohner vor jedem Laden, eigene Stimmung in jedem Gebiet","Ereignis „Goldener Schwarm“"]},
 {id:8,d:"16.12.2026",g:"beide",t:"Neue Musik und Geräusche",p:["3 neue Songs, die Musik wechselt je nach Gebiet","Wasserfall, Bienen, Tropfen, Windspiel und Schritte auf Gras, Holz und Stein"]},
 {id:7,d:"16.12.2026",g:"welt",t:"Abenteuer ausgebaut",p:["Quaxis Hütte mit Tagesgeschenk, Schreinerei mit Deko fürs Dorf","Pilz-Händler, Sternwarte mit Fliegen-Album, seltene Fliegen, Combos","20 Missionen, doppelt gesicherter Spielstand und Spielstand-Link"]},
 {id:6,d:"16.12.2026",g:"jagd",t:"Begleiter und Erfolge",p:["Begleiter-Nest: seltene Eier aus der Waagschale, 6 Begleiter laufen in 3D mit","10 neue Erfolge, XP für jedes volle Prozent vom Berg"]},
 {id:5,d:"16.12.2026",g:"jagd",t:"Viel flüssiger",p:["60-Bilder-Takt für schnelle Handys (weniger Hitze)","Weniger Ruckler beim Start, Auflösung passt sich automatisch an"]},
 {id:4,d:"16.12.2026",g:"welt",t:"Neue offene Welt",p:["„Quaxis Abenteuer“ ersetzt die alte freie Welt komplett","6 Gebiete vom Seerosendorf bis zum Wolkengipfel – ohne Chat, einfach spielen"]},
 {id:3,d:"16.12.2026",g:"jagd",t:"Begehbare Orte",p:["Laden, Schmiede, Auftragsbrett, Glücksbrunnen, Pilz-Schrein","Angelsteg mit Angel-Minispiel, Fallen-Garten und Quaxis Museum"]},
 {id:2,d:"16.12.2026",g:"jagd",t:"Neuer Look",p:["Frosch und Spinne neu gestaltet, eigene handgezeichnete Symbole","Querformat überarbeitet, kleinere obere Leiste"]}
];
const KEY="quaxinews_seen",TAG={jagd:["Fliegenjagd","#5fb03a"],welt:["Abenteuer","#3f9ad8"],beide:["Beide Spiele","#e0a020"]};
const seen=()=>{try{return +localStorage.getItem(KEY)||0}catch(e){return 0}};
const unseen=()=>NEWS.filter(n=>n.id>seen()).length;
const IC=n=>window.QXI&&QXI.ic?QXI.ic(n):"";
let css=false;function addCss(){if(css)return;css=true;const s=document.createElement("style");s.textContent=`
.qxn-btn{position:relative;display:inline-flex;align-items:center;gap:7px;padding:7px 14px 7px 9px;border-radius:999px;border:2px solid #2a1a0e;background:linear-gradient(180deg,#fff6dc,#f2d9a0);color:#2a1a0e;font:600 14px Fredoka,system-ui,sans-serif;box-shadow:0 3px 0 #2a1a0e;cursor:pointer}
.qxn-btn .qi{width:22px;height:22px}.qxn-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #2a1a0e}
.qxn-dot{position:absolute;right:-6px;top:-7px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#e2463c;color:#fff;font:700 12px/16px Fredoka,sans-serif;border:2px solid #2a1a0e;text-align:center;animation:qxnp 1.4s ease-in-out infinite}
@keyframes qxnp{50%{transform:scale(1.15)}}
.qxn-ov{position:fixed;inset:0;z-index:100;background:rgba(8,20,16,.6);display:flex;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top) + 12px) 12px calc(env(safe-area-inset-bottom) + 12px);animation:qxnf .18s ease-out}
@keyframes qxnf{from{opacity:0}}
.qxn-box{width:100%;max-width:560px;max-height:100%;overflow:auto;-webkit-overflow-scrolling:touch;border-radius:22px;padding:16px 16px 18px;background:linear-gradient(180deg,#1c4a39,#11312a);border:2.5px solid #2a1a0e;box-shadow:0 10px 40px rgba(0,0,0,.4);color:#fff2d2;font:500 14px/1.4 Fredoka,system-ui,sans-serif;position:relative;text-align:left;animation:qxnu .22s ease-out}
@keyframes qxnu{from{transform:translateY(20px) scale(.97)}}
.qxn-box h2{margin:0 0 2px;font:700 23px Fredoka,sans-serif;display:flex;align-items:center;gap:8px;text-shadow:0 2px 0 #2a1a0e}.qxn-box h2 .qi{width:32px;height:32px}
.qxn-sub{opacity:.75;font-size:13px;margin-bottom:12px}
.qxn-x{position:absolute;right:12px;top:12px;width:38px;height:38px;border-radius:12px;border:2.5px solid #2a1a0e;background:#2c5a47;color:#fff2d2;font-size:18px;cursor:pointer}
.qxn-it{padding:10px 12px;border-radius:14px;background:rgba(255,241,207,.07);border:1.5px solid rgba(255,241,207,.14);margin-bottom:8px}
.qxn-it.new{background:rgba(255,215,90,.12);border-color:rgba(255,215,90,.45)}
.qxn-h{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.qxn-t{font-weight:700;font-size:15.5px}
.qxn-tag{font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;color:#fff;border:1.5px solid rgba(0,0,0,.35)}
.qxn-new{font-size:11px;font-weight:700;padding:2px 7px;border-radius:999px;background:#e2463c;color:#fff}
.qxn-d{margin-left:auto;font-size:11.5px;opacity:.6}
.qxn-it ul{margin:6px 0 0;padding-left:18px}.qxn-it li{margin:2px 0;font-size:13.5px;opacity:.92}
`;document.head.appendChild(s)}
function refresh(){const n=unseen();document.querySelectorAll(".qxn-btn").forEach(b=>{let d=b.querySelector(".qxn-dot");if(n&&!d){d=document.createElement("span");d.className="qxn-dot";b.appendChild(d)}if(d){if(n)d.textContent=n;else d.remove()}})}
function open(onClose){addCss();const last=seen();const o=document.createElement("div");o.className="qxn-ov";
 let h=`<div class="qxn-box"><button class="qxn-x" aria-label="Schließen">✕</button><h2>${IC("news")} Neuigkeiten</h2><div class="qxn-sub">Die neuesten Updates rund um Quaxi – kurz und knapp.</div>`;
 for(const n of NEWS){const tg=TAG[n.g]||TAG.beide;h+=`<div class="qxn-it ${n.id>last?"new":""}"><div class="qxn-h"><span class="qxn-t">${n.t}</span><span class="qxn-tag" style="background:${tg[1]}">${tg[0]}</span>${n.id>last?'<span class="qxn-new">NEU</span>':""}<span class="qxn-d">${n.d}</span></div><ul>${n.p.map(x=>"<li>"+x+"</li>").join("")}</ul></div>`}
 o.innerHTML=h+"</div>";const close=()=>{o.remove();if(typeof onClose==="function")onClose()};o.addEventListener("pointerdown",e=>{e.stopPropagation();if(e.target===o)close()});o.querySelector(".qxn-x").onclick=close;
 ["pointerup","pointermove","touchstart","touchmove"].forEach(ev=>o.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
 document.body.appendChild(o);try{localStorage.setItem(KEY,String(NEWS[0].id))}catch(e){}refresh()}
function button(label){addCss();const b=document.createElement("button");b.className="qxn-btn";b.type="button";b.innerHTML=IC("news")+"<span>"+(label||"Neuigkeiten")+"</span>";b.addEventListener("pointerdown",e=>e.stopPropagation());b.onclick=e=>{e.stopPropagation();open()};setTimeout(refresh,0);return b}
function mount(el,label){if(!el)return null;const b=button(label);el.appendChild(b);return b}
window.QXNEWS={list:NEWS,open,button,mount,unseen,refresh};
})();
