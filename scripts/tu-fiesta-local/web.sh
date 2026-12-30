#!/bin/bash
# Compila la página y la deja abierta en http://localhost:54480
cd "$(dirname "$0")" || exit 1
[ -f web.pid ] && kill "$(cat web.pid)" 2>/dev/null && sleep 0.5
node web.mjs > web.log 2>&1 & echo $! > web.pid; disown
for _ in $(seq 90); do grep -q "WEB LISTA" web.log && exit 0; sleep 0.5; done
echo "No ha arrancado:"; tail -8 web.log; exit 1
