# Fahrplan: Godot-Fassung auf den Stand der Web-Version bringen – und besser machen

Ziel des Nutzers (17.12.2026): „Bau so lange dran, bis wir den gleichen Stand haben wie das jetzige Spiel,
nur viel, viel besser und detaillierter.“ Die Web-Version (`jagd/`) bleibt so lange online.

Legende: [x] fertig · [~] angefangen · [ ] offen

## 1. Grundlage
- [x] Projekt für Godot 4.4 / Xogot, Mobile-Renderer, Querformat
- [x] Sicheres Speichern (Zwischendatei, Sicherungskopie, Speichern beim Wechsel in den Hintergrund)
- [x] Mehrfinger-Steuerung: Joystick, Kamera drehen, Zunge halten
- [x] Fliegenberg als Höhenfeld, wird beim Fressen abgetragen
- [x] Sack, Spinnen-Waage, Münzen, Laden (Werkzeuge, Verbesserungen)
- [x] Eigene Schrift (Fredoka)
- [x] Eigene Symbole (41 SVG aus dem Web-Symbol-Set) in Anzeige, Laden und Zungen-Knopf
- [x] Ton: Schmatzen, Knuspern, Kasse, Kaufen, Bonk, Fanfare, Tipp – alles selbst erzeugt
- [x] Teich-Kulisse: Vögel und Quaken zufällig
- [x] Eigene Musik (Teil A fröhlich / Teil B träumerisch, A A B A), Schlagzeug blendet beim Fressen ein; Musik-Knopf (gespeichert)
- [ ] Mehr Musikstücke je Welt, Grillen am Abend

## 2. Grafik – besser als die Web-Version
- [x] Shader für den Fliegenberg (glänzende Fliegenkörper, Flügel-Schimmer, rote Augen, Glitzern)
- [x] Beim Fressen schwirren Fliegen aus dem Krater ins Maul
- [x] Gras mit Wind (14 000 Halme), Wiesen-Shader mit Erdring um den Berg
- [x] Blumen (4 Farben)
- [ ] mehr Steine, Trampelpfade
- [x] Wasser-Shader für den Teich (Wellen, Glanz, Tiefe)
- [x] Seerosen mit Blüten
- [ ] Spiegelung
- [ ] Quaxi detaillierter: glatte Haut, Animationen (Hüpfen, Landen, Zunge, Jubeln, Schlafen)
- [x] Spinne an der Waage mit Netz und Animation (Frau Wiegebein: Streifen, 8 Beine mit Knie, Kulleraugen blinzeln und schauen zu Quaxi, Balkenwaage, Netz mit Tau; jubelt beim Verkaufen)
- [ ] Tag/Nacht, Wetter, Glühwürmchen, Licht und Schatten
- [ ] Partikel: Fliegen-Schwärme, Münz-Regen, Staub, Funken

## 3. Inhalte aus der Web-Version
- [ ] 50 Werkzeuge mit sichtbaren 3D-Modellen in Quaxis Hand
- [x] Level & Erfahrung wie im Web (sys/level.gd, G.lv): Erfahrung für Bissen, Erfolge, Berg-Viertel und ganzen Berg; Web-Level wird übernommen – Anzeige fehlt noch
- [x] Upgrade „Schlauer Frosch“ (+8 % Erfahrung) und 3 Talente (Schwere Waage, Weiser Frosch, Meister-Zunge) in game_state.gd (G.TALENTS, buy_talent …), Web-Stufen werden übernommen – Talent-Fenster fehlt noch
- [ ] restliche Verbesserungen (Auto-Zunge, Schatz-Spürsinn) und Talente (Splitter, Nest, Ereignisse, Relikte) – brauchen erst diese Systeme
- [ ] 6 Welten und mehrere Berge (Doppelgipfel, Vulkan …) mit Bossen
- [ ] 5 Maschinen rund um den Berg und Maschinen-Werkstatt mit Upgrades
- [ ] 6 Begleiter mit Talenten, Nest und Eier, Freundschaft, Leckerli
- [ ] Hüte, Brillen, Häute (Garderobe)
- [ ] Begehbare Orte: Laden, Schmiede, Auftragsbrett, Glücksbrunnen, Pilz-Schrein, Angelsteg, Fallen-Garten, Museum
- [ ] Tagesaufträge, Tagesbelohnung, Wochen-Ziel, Quaxis Pfad (100 Stationen)
- [x] Ereignisse am Berg (sys/events.gd, G.evs): Waage-Glückstag ×1,5 Münzen, Zungen-Rausch ×2 Erfahrung; Talent Ereignis-Riecher (l1) – Leiste und Toasts fehlen noch
- [ ] Relikte, Geheim-Sammlung, Schätze im Berg, Goldener Schwarm, weitere Ereignisse (Ei-Fieber, Relikt-Regen, Glitzer-Stunde)
- [x] Erfolge (31, gleiche IDs wie Web, werden übernommen), Titel, Statistik, Bestzeiten pro Berg, Restzeit-Schätzung: Logik in scripts/sys/achievements.gd (G.ach) – Oberfläche fehlt noch
- [x] Wiedergeburt (Froschperlen, +10 % Fliegen pro Bissen je Perle, wie im Web) in game_state.gd: G.rb_gain(), G.rebirth(), signal reborn – Knopf und Berg-Neuaufbau fehlen noch
- [ ] Erste Schritte (Anleitung), Neuigkeiten
- [x] Spielstand aus der Web-Version übernehmen: Logik fertig (G.import_code / G.import_from_clipboard, Code „QJ1.…“ oder Link mit #qj=), Knopf in der Oberfläche fehlt noch
- [x] Speichern abgesichert: 5 ältere Stände (alle 5 Min.), Stand mit dem meisten Fortschritt gewinnt, Versionsnummer + Umwandlung alter Stände, kaputte Werte werden repariert, eigener Code „QG1.…“ zum Sichern

## 4. Neu und besser als vorher
- [ ] Kombo und „Fieber“ beim schnellen Fressen
- [ ] Seltene goldene Nadel im Berg
- [ ] Meilensteine bei 10/25/50/75 % des Berges
- [ ] Haptik (Vibration) auf dem Handy

## Oberflächen (Grafik-Sitzung)
- [x] Menü (☰): Musik, Geräusche, Spielstand-Übernahme, Code kopieren, rückgängig
- [x] Erfolge-Fenster: Titel, Fortschritt, Bestzeit/Letzter Berg/Restzeit, Liste mit Balken; Toasts bei neuem Erfolg und Bestzeit
- [x] Level-Anzeige mit Erfahrungsbalken; Meldungen bei Level-Aufstieg und Berg-Viertel
- [x] Laden-Reiter „Talente“ nach Pfad gruppiert, Stufen-Balken, Sperrgrund; aktiver Reiter hervorgehoben; Symbol für „Schlauer Frosch“
- [x] Wiedergeburt: Knopf im Menü (nur wenn Perlen möglich), zwei Rückfragen, Perlen-Anzeige neben dem Level, Berg baut sich neu auf
- [x] Ereignis-Leiste oben Mitte (Symbol, Name, Restzeit, Balken), Fanfare und Meldung bei Start und Ende; Symbol für Talent „Ereignis-Riecher“
- [x] Quaxi detaillierter: Haut-Shader mit Flecken, goldene Iris, Lächeln, Nasenlöcher, Vorder- und Hinterbeine mit Schwimmhaut-Füßen
