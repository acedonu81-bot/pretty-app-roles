#!/bin/bash
# Cierra lo que abrió arrancar.mjs desde esta carpeta y lo vuelve a abrir con la base vacía.
cd "$(dirname "$0")" || exit 1
[ -f local.pid ] && kill "$(cat local.pid)" 2>/dev/null && sleep 1.5
for p in $(lsof -tnP -iTCP:54491 -sTCP:LISTEN); do ps -o command= -p "$p" | grep -q tu-fiesta-local && kill -9 "$p"; done
for _ in 1 2 3 4 5 6; do lsof -tnP -iTCP:54491 -sTCP:LISTEN > /dev/null || break; sleep 0.5; done
node arrancar.mjs > local.log 2>&1 & echo $! > local.pid; disown
for _ in $(seq 80); do grep -q LISTO local.log && exit 0; sleep 0.5; done
echo "No ha arrancado:"; tail -5 local.log; exit 1
