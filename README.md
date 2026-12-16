# Quaxi

Zwei Browser-Spiele mit dem Frosch Quaxi – alles selbst gezeichnet, selbst komponiert, ohne Server.

- **Fliegenjagd** (`jagd/`): 3D-Spiel (three.js r128). Fliegen fangen, den Haufen erklimmen, Laden, Werkstatt, Brunnen, Angelsteg, Fallen-Garten, Museum, Tag und Nacht.
- **Quaxis Abenteuer** (`welt/`): offene 2D-Welt zum Selbstspielen. Vom Seerosendorf über Teich, Blumenwiese, Dunkelwald und Wasserfall-Klippen bis zum Wolkengipfel. Mit Missionen, Zungen-Schwingen, Portalen, Hüten und Verbesserungen.

Die Startseite `index.html` leitet zur Fliegenjagd weiter, mit `?welt=1` zum Abenteuer.

- Musik und Geräusche: eigene WebAudio-Engine (`jagd/audio.js`)
- Symbole: eigenes, handgezeichnetes SVG-Set (`jagd/icons.js`)
- Spielstände: im Browser (localStorage)
