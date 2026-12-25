# Oferta fundadores: plan

Spec: ../specs/2026-12-25-oferta-fundadores-design.md

1. `_shared/stripePlanes.ts`: FIN_OFERTA_FUNDADORES, `ofertaFundadores(plan, ciclo, ahora, fundador, yaTuvoPlan)`. Tests.
2. `crear-checkout`: cargo único de 699 + `trial_period_days: 60` cuando aplica.
3. `src/lib/ofertaFundadores.ts`: misma fecha, `restante(ahora)`. Test de que coincide con el servidor.
4. `OfertaFundadores.tsx` (contador) en Mi plan; texto de la tarjeta de quien está en los 2 meses.
5. Condiciones: párrafo de la oferta.
6. Aviso antes del primer cobro: `customer.subscription.trial_will_end` en stripe-webhook (+ evento en el webhook live al publicar).

Casos a vigilar: oferta caducada con la pantalla abierta; anual no la lleva; fundador con plan anterior;
doble toque; plan en `trialing` no debe decir «se renueva por 14,99» como si fuera cuota normal.
