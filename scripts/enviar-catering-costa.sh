#!/bin/bash
# Captación caterings Costa del Sol (1 dic 2026). Plantilla captacion_catering_costa.
# Uso: bash scripts/enviar-catering-costa.sh
set -u
cd "$(dirname "$0")/.."
K=$(supabase projects api-keys --project-ref ddrqhwravupjzysriblq -o json | python3 -c "import sys,json;print([k['api_key'] for k in json.load(sys.stdin) if k['name']=='service_role'][0])")
URL="https://ddrqhwravupjzysriblq.supabase.co/functions/v1/send-email"
while IFS='|' read -r NAME EMAIL; do
  BODY=$(python3 -c "import json,sys;print(json.dumps({'type':'captacion_catering_costa','data':{'name':sys.argv[1],'email':sys.argv[2]}}))" "$NAME" "$EMAIL")
  R=$(curl -s -X POST "$URL" -H "Authorization: Bearer $K" -H "Content-Type: application/json" -d "$BODY")
  echo "$NAME <$EMAIL> -> $R"
  sleep 3
done <<'EOF'
Goyo Catering|catering@goyomarbella.com
Villa Catering Marbella|villacateringmarbella@hotmail.com
Catering Antonio Ramos|info@cateringantonioramos.com
King Catering Marbella|info@kingcateringmarbella.com
Salduna Catering|events@saldunacatering.com
Flex Food & Catering|flexfoodmarbella@gmail.com
One Catering Estepona|hello@cateringmarbella.com
Alabardero Catering Marbella|marbella@alabarderocatering.es
EOF
