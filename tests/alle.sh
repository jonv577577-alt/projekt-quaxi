#!/bin/bash
# Alle Tests in Gruppen: tests/alle.sh <Ordner der alten Fassung>. Meldet nur Auffälliges und Zeitüberschreitungen.
cd "$(dirname "$0")"; export RL_ALT=$1; L=${LOG:-/tmp/rl}; mkdir -p $L; export OUT=${OUT:-$L/}
lauf(){ local n=$(echo "$*"|tr ' ' _);  timeout 110 node $1.js ${@:2} >$L/$n.txt 2>&1; echo $? >$L/$n.rc; }
gruppe(){ for t in "$@"; do lauf $t & done; wait; for t in "$@"; do n=$(echo "$t"|tr ' ' _); r=$(cat $L/$n.rc); b=$(grep -cE "^BAD|^FEHL|^FEHLER |^PROBLEME|nicht ok|TypeError|[1-9][0-9]* Probleme" $L/$n.txt); echo "$n rc=$r auffällig=$b $(tail -1 $L/$n.txt|cut -c1-110)"; done; }
case ${2:-a} in
a) gruppe strom technik leben alt; gruppe tsave etagen reparatur; gruppe raub handel kleid hoehle leute erfolge neuling neuling2; gruppe grab kampf klinik musik auto orte; gruppe arten wohnen panzer bunker kapitel endg; gruppe festung gefahr; gruppe welt dach welten; gruppe ruine kueche tiefe pferd; gruppe tag bequem natur anhang; gruppe fische hund garten hai hilfe wechsel ideen lebendig bauen;;
b) gruppe "affe 8901 511" "affe 8902 512" "affe 8905 397 mine" "affe 8906 172 tief" "tplay 8903 1213" tuer; gruppe "meer 8904 203" inseln tweb;;
c1) gruppe sim3 ev tboss tperf;;
c) gruppe passt figuren "laufen 4" tgen; gruppe spar;;
s) gruppe tsave strom technik leben etagen;;
esac
