#!/bin/bash
# Alle Tests in Gruppen: tests/alle.sh <Ordner der alten Fassung>. Meldet nur Auffälliges und Zeitüberschreitungen.
cd "$(dirname "$0")"; export RL_ALT=$1; L=${LOG:-/tmp/rl}; mkdir -p $L; export OUT=${OUT:-$L/}
lauf(){ local n=$(echo "$*"|tr ' ' _);  timeout 110 node $1.js ${@:2} >$L/$n.txt 2>&1; echo $? >$L/$n.rc; }
gruppe(){ for t in "$@"; do lauf $t & done; wait; for t in "$@"; do n=$(echo "$t"|tr ' ' _); r=$(cat $L/$n.rc); b=$(grep -cE "^BAD|FEHLER [^0]|nicht ok" $L/$n.txt); echo "$n rc=$r auffällig=$b $(tail -1 $L/$n.txt|cut -c1-110)"; done; }
case ${2:-a} in
a) gruppe strom technik leben alt; gruppe tsave etagen reparatur raub handel;;
b) gruppe "affe 8901 81" "affe 8902 82" "tplay 8903 707" tuer; gruppe "meer 8904 19" inseln tweb;;
c1) gruppe sim3 ev tboss tperf;;
c) gruppe passt figuren "laufen 4" tgen; gruppe spar;;
esac
