#!/bin/bash
# Abre las invitaciones en local: base, funciones, pago simulado y web. Ctrl+C lo para todo.
# No toca producción ni manda correos. Uso: bash scripts/invitaciones-local/abrir.sh (gratis) o COBRAR=1 bash … (pago simulado)
cd "$(dirname "$0")" || exit 1
mkdir -p capturas
[ -d node_modules ] || npm install
if lsof -nP -iTCP:5173 -sTCP:LISTEN >/dev/null || lsof -nP -iTCP:54399 -sTCP:LISTEN >/dev/null; then echo "Ya hay algo abierto en el puerto 5173 o 54399: ciérralo antes."; exit 1; fi
node arrancar.mjs > local.log 2>&1 & BASE=$!
trap 'kill $BASE $WEB 2>/dev/null; wait' EXIT
trap 'exit 0' INT TERM
for _ in $(seq 60); do grep -q LISTO local.log && break; sleep 1; done
grep -q LISTO local.log || { echo "No ha arrancado:"; tail local.log; exit 1; }
ANON=$(node -p "JSON.parse(require('fs').readFileSync('datos/claves.json')).ANON")
cd ../..
VITE_INVITACIONES=1 VITE_INVITACIONES_ANUNCIADAS=1 VITE_INVITACIONES_COBRAR="$COBRAR" VITE_SUPABASE_URL=http://127.0.0.1:54399 VITE_SUPABASE_PUBLISHABLE_KEY="$ANON" node_modules/.bin/vite --port 5173 --strictPort & WEB=$!
sleep 4; [ -n "$SIN_ABRIR" ] || open "http://localhost:5173/invitaciones?interno=1"
wait $WEB
