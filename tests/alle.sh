#!/bin/bash
# Alle Tests in Gruppen: tests/alle.sh <Ordner der alten Fassung>. Meldet nur Auffälliges und Zeitüberschreitungen.
cd "$(dirname "$0")"; export RL_ALT=$1; L=${LOG:-/tmp/rl}; mkdir -p $L; export OUT=${OUT:-$L/}
lauf(){ local n=$(echo "$*"|tr ' ' _);  timeout 300 node $1.js ${@:2} >$L/$n.txt 2>&1; echo $? >$L/$n.rc; }
gruppe(){ for t in "$@"; do lauf $t & done; wait; for t in "$@"; do n=$(echo "$t"|tr ' ' _); r=$(cat $L/$n.rc); b=$(grep -cE "^BAD|^FEHL|^FEHLER |^PROBLEME|nicht ok|TypeError|[1-9][0-9]* Probleme" $L/$n.txt); echo "$n rc=$r auffällig=$b $(tail -1 $L/$n.txt|cut -c1-110)"; done; }
melde(){ for n in "$@"; do r=$(cat $L/$n.rc); b=$(grep -cE "^BAD|^FEHL|^FEHLER |^PROBLEME|nicht ok|TypeError|[1-9][0-9]* Probleme" $L/$n.txt); echo "$n rc=$r auffällig=$b $(tail -1 $L/$n.txt|cut -c1-110)"; done; }
vorrat(){ export -f lauf; export L; printf '%s\n' "$@" | xargs -d '\n' -P3 -I{} bash -c 'lauf {}'; for t in "$@"; do melde "$(echo "$t"|tr ' ' _)"; done; }
if [ "${2:-a}" = ab ]; then gruppe(){ V+=("$@"); }; V=(); eval "$(sed -n 's/^[ab]) \(.*\);;$/\1/p' alle.sh)"; vorrat "${V[@]}"; exit; fi
case ${2:-a} in
a) gruppe strahlen zielwart hoefe aufstellen ankunft ankunftzwei wald relief modul modulnetz hausweg kerben weitsicht nachbarbau blickfrei vorschau mitnehmen wanddicht lunte teambett bogen2 waffen6 werk forschung motor chat herstellen leiser kartenbild ansehen dranbleiben signal fallen boot bohrer kahn kahn2 stimme hammer still boden mitfahren wunden helfen stand strom technik leben alt schritte feuer2 tour mahnung suess taktik frieden zeitkiste leib verlust; gruppe tsave etagen reparatur; gruppe faellen handschlag techbaum feindbasis raid stufen schuetze server leitung wegpunkt raub handel kleid hoehle leute erfolge neuling neuling2; gruppe grab kampf klinik musik auto orte; gruppe arten wohnen panzer bunker kapitel; gruppe festung gefahr; gruppe welt dach welten; gruppe ruine kueche tiefe pferd; gruppe tag bequem natur anhang; gruppe fische hund garten hai hilfe wechsel ideen lebendig bauen effekte nacht gefecht bewegung schiff infiziert bande klang erstertag;;
b) gruppe baufach "bauraus 0 6" "bauraus 6 12" "bauraus 12 18" "affe 8901 1014" "affe 8902 1015" "affe 8905 897 mine" "affe 8906 672 tief" "tplay 8903 1693" tuer; gruppe "meer 8904 673" inseln tweb; gruppe "freunde mit" "freunde gegen" zuzweit heli aufsatz abbau schrank treppe verdeckt patrouille leiter vorrat steg bauteile treppen decke einsturz start echt loch greifen umbau sparsich seil palis luke koerper treffer zielen vorrat2 echtton fackel zonen bosse bogen doppeltuer brand handsicht gestein ferne fell hundtod wacht progr schlafsack navi umzug dreh landung physik vorhang rohstoffe mitspieler begegnung dauer presse ziele fern technikraum "mitlang 42 9592";;
c1) gruppe endg finger schwung knoepfe knopfplatz jagd; gruppe ego; gruppe sim3 ev tboss tperf;;
c) gruppe passt figuren "laufen 4" tgen; gruppe spar gleich;;
s) gruppe tsave strom technik leben etagen;;
esac
