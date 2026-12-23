#!/bin/bash
# Symbole neu aufnehmen: tests/symbole.sh <three-voll.js> — schreibt restlicht/symbole.webp und restlicht/js/symbole.js
cd "$(dirname "$0")"; T=$(mktemp -d); node symbole.js "$1" $T/a.png | tail -4; python3 - $T <<'P'
import sys,json
from PIL import Image
t=sys.argv[1];a=Image.open(t+'/a.png');l=json.load(open(t+'/a.json'));r=-(-len(l)//16);a=a.crop((0,0,a.width,r*128));a.save('../restlicht/symbole.webp',quality=84,method=6,alpha_quality=88)
open('../restlicht/js/symbole.js','w').write("// Reihenfolge der Bilder in symbole.webp, 16 je Zeile. Erzeugt mit tests/symbole.sh\nconst SYMB='"+','.join(l)+"';\n");print(len(l),'Symbole',a.size)
P
rm -r $T; ls -l ../restlicht/symbole.webp
