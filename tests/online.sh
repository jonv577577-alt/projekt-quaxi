#!/bin/bash
# Veröffentlichen: tests/online.sh "Text". Committet, lädt hoch und vergleicht die Dateien im Netz.
cd "$(dirname "$0")/.."; V=$(cat restlicht/version.txt); B=https://jonv577577-alt.github.io/projekt-quaxi/restlicht
grep -q "data-v=\"$V\"" restlicht/index.html && ! grep -o '?v=[0-9]*' restlicht/index.html | grep -vqx "?v=$V" || { echo "Versionsnummern passen nicht"; exit 1; }
git add restlicht tests && git commit -qm "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_013jxLwFqvpedzds5XHuqBnd"
git push -q -u origin claude/admiring-tesla-n7d7m2 && git push -q origin HEAD:main || exit 1
for i in $(seq 25); do [ "$(curl -s -m 8 "$B/version.txt?$RANDOM")" = "$V" ] && break; sleep 5; done
n=0; for f in $(git ls-files restlicht | sed 's#^restlicht/##'); do curl -s -m 15 "$B/$f?$RANDOM" | cmp -s - restlicht/$f || { echo "anders: $f"; n=1; }; done
echo "online: $(curl -s "$B/version.txt?$RANDOM"), Abweichungen: $n"; git status -sb | head -3
