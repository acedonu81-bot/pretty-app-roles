#!/bin/bash
# Todo de una vez: base, funciones, página y una fiesta de muestra. Escribe el enlace.
cd "$(dirname "$0")" || exit 1
bash reinicia.sh && bash web.sh && node --input-type=module -e "import('./muestras.mjs').then(async m => { console.log((await m.monta()).url); process.exit(); })"
