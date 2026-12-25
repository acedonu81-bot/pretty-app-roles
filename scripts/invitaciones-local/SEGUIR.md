# Invitaciones: por dónde íbamos (25 dic 2026)

Fase 1 terminada y probada en local. **Nada publicado, nada subido, nada tocado en producción.**

- Abrir: `bash scripts/invitaciones-local/abrir.sh` (Ctrl+C para cerrar). Cada arranque empieza con la base vacía.
- Pruebas: con lo anterior recién abierto, `node scripts/invitaciones-local/probar-servidor.mjs` (103); luego `navegador/recorrido.mjs`, `navegador/oferta.mjs` y `navegador/textos-largos.mjs`. Las capturas van a `capturas/`.
- Compilar pide un `.env` con las claves públicas `VITE_SUPABASE_*` (no va en git).
- Diseño y plan: `docs/superpowers/specs/2026-12-25-invitaciones-y-extras-design.md` y `docs/superpowers/plans/2026-12-25-invitaciones-fase-1.md`
- Interruptores: `VITE_INVITACIONES=1` (web) e `INVITACIONES_ACTIVAS=true` (servidor). Apagados no se ve nada.

## Siguiente paso
Daniel tiene que probarla y decir qué cambia. No se publica sin su permiso.

## Antes de lanzar
1. Gestoría: condiciones (`src/pages/CondicionesInvitaciones.tsx`, borrador), privacidad (no habla aún de los invitados) y función de desistimiento de la UE.
2. Traer los cambios nuevos de `main` a esta rama y repetir pruebas.
3. Migración `20261226100000_invitaciones.sql`, cuatro funciones `invitacion-*`, y volver a desplegar `stripe-webhook` y `send-email`.
4. Stripe: tres avisos nuevos en el webhook (ver el diseño y `supabase/functions/stripe-webhook/index.ts`).
5. Variables, cron de limpieza (en un comentario al final de la migración) y una compra real de prueba.

## Después
Extras por fases: canciones para el DJ, álbum con QR, dedicatorias y resumen. Precios ya aprobados en el diseño.
