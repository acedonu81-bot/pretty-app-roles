# Invitaciones: por dónde íbamos (29 dic 2026)

Fase 1 terminada y probada en local. **Nada publicado, nada subido, nada tocado en producción.**

- Abrir: `bash scripts/invitaciones-local/abrir.sh` (Ctrl+C para cerrar). Cada arranque empieza con la base vacía.
- Pruebas: con lo anterior recién abierto, `node scripts/invitaciones-local/probar-gratis.mjs` (16); luego `navegador/recorrido.mjs`, `navegador/oferta.mjs` y `navegador/textos-largos.mjs`. Las capturas van a `capturas/`.
- Compilar pide un `.env` con las claves públicas `VITE_SUPABASE_*` (no va en git).
- Diseño y plan: `docs/superpowers/specs/2026-12-25-invitaciones-y-extras-design.md` y `docs/superpowers/plans/2026-12-25-invitaciones-fase-1.md`
- Interruptores: `VITE_INVITACIONES=1` (web) e `INVITACIONES_ACTIVAS=true` (servidor). Apagados no se ve nada.

- **Gratis una temporada** (Daniel, 29 dic), para ver si la gente las usa. El cobro sigue entero tras `VITE_INVITACIONES_COBRAR=1` (web) e `INVITACIONES_COBRAR=true` (servidor). Probarlo: `COBRAR=1 bash …/abrir.sh`, `probar-servidor.mjs` (103) y `COBRAR=1 node …/recorrido.mjs`.
- Topes sin cobro: 10 al día por correo, 20 por conexión y 300 en total.

## Siguiente paso
Daniel la prueba en local. No se publica sin su permiso.

## Antes de lanzar
1. Gestoría (devoluciones y desistimiento solo si se cobra): condiciones (`src/pages/CondicionesInvitaciones.tsx`, borrador), privacidad (no habla aún de los invitados) y función de desistimiento de la UE.
2. `main` traído el 29 dic; repetirlo si ha cambiado.
3. Migración `20261226100000_invitaciones.sql`, cuatro funciones `invitacion-*`, y volver a desplegar `stripe-webhook` y `send-email`.
4. Solo al cobrar, Stripe: tres avisos nuevos en el webhook (ver el diseño y `supabase/functions/stripe-webhook/index.ts`).
5. Variables, cron de limpieza (en un comentario al final de la migración) y un alta real de prueba (una compra, si se cobra).

## Después
Extras por fases: canciones para el DJ, álbum con QR, dedicatorias y resumen. Precios ya aprobados en el diseño.
