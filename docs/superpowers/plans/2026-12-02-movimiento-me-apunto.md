# Movimiento reciente: "Me apunto" para Premium. Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** que un Premium de la zona y del oficio pueda apuntarse desde Movimiento reciente a una solicitud de particular con menos de 5 "Sí, puedo" pasadas 2 horas.

**Architecture:** todo se decide en el servidor. `movimiento_filas` mete una clave opaca (id de la primera fila del grupo) en `detalle`; `movimiento_reciente_pagina` la quita siempre y devuelve una columna nueva `apunte jsonb` calculada por `movimiento_apunte(clave, nivel)`. `movimiento_apuntarme(clave)` revalida con bloqueo e inserta la fila del profesional (estado `pending`, `via_movimiento = true`). Desde ahí sigue el flujo existente: Solicitudes, "Sí, puedo" con precio, comparativa al cliente.

**Tech Stack:** Supabase (Postgres, plpgsql), React 18 + TS, vitest.

**Spec:** `docs/superpowers/specs/2026-12-02-movimiento-me-apunto-design.md`

## Global Constraints

- 2 horas desde la creación; menos de 5 "Sí, puedo" (`disponible`, `confirmed`, `accepted`, `completed`); máximo 3 `via_movimiento` por solicitud; radio 150 km o misma ciudad; evento hoy o futuro ("Por confirmar" vale).
- Grupo de solicitud = `source = 'particular'` y mismo `created_by`, `event_date`, `event_location` (igual que `sol` en `movimiento_filas`).
- La clave nunca sale en `detalle`; en `apunte` solo sale si `puede`.
- Insertar con la marca de sesión `xpeak.via_movimiento = '1'`: con ella no saltan `flash_bookings_exige_datos`, `notify_new_flash_booking_trigger`, `trg_flash_booking_reply_notification` ni `trg_push_nueva_reserva_flash` (avisarían al cliente de un mensaje que no existe y exigirían perfil de organizador).
- `via_movimiento` solo puede ser true con la marca (trigger BEFORE INSERT que lo fuerza).
- Copy sin emojis, sin rayas (— –), sin "gratis".

## Review Focus

- Dos Premium pulsan a la vez con 1 plaza: solo entra uno (advisory lock por grupo).
- Solicitud "general" (no se repartió a nadie): el oficio sale de la etiqueta del servicio y se traduce a rol.
- Premium que ya la recibió en el reparto: no ve el botón ni puede apuntarse.
- Profesional o base: ve el candado, nunca la clave.
- Lugar del profesional sin coordenadas: vale la coincidencia de texto con la ciudad o zona.

---

### Task 1: Migración

**Files:** Create `supabase/migrations/20261202200000_movimiento_me_apunto.sql`

- [ ] Columna `flash_bookings.via_movimiento boolean NOT NULL DEFAULT false` + trigger `flash_bookings_via_movimiento` que la fija a `current_setting('xpeak.via_movimiento', true) = '1'`.
- [ ] Recrear los 4 triggers con `WHEN (... AND current_setting('xpeak.via_movimiento', true) IS DISTINCT FROM '1')`.
- [ ] `movimiento_clave_lugar(text) RETURNS text IMMUTABLE`: misma normalización que `claveLugar` de `repartoCercania.ts`.
- [ ] `movimiento_rol_servicio(text) RETURNS text IMMUTABLE`: etiqueta del formulario a primer rol de `ROLES_POR_SERVICIO`.
- [ ] `movimiento_filas`: añadir `'clave'` al `detalle` de `sol` (resto igual que producción).
- [ ] `movimiento_apunte(p_clave uuid, p_nivel text) RETURNS jsonb`: `{abierta, puede, apuntado, plazas, si, _rol, _nombre}`; interna (sin GRANT).
- [ ] DROP y CREATE `movimiento_reciente_pagina()` con columna `apunte jsonb`; `detalle - 'clave'` siempre.
- [ ] `movimiento_apuntarme(p_clave uuid) RETURNS jsonb` (`{ok, motivo?}`), GRANT a authenticated; avisa a los admins con una notificación propia.
- [ ] Aplicar y comprobar en producción dentro de `BEGIN ... ROLLBACK` haciéndose pasar por el Premium real: `apunte` sale, apuntarse inserta 1 fila y el segundo intento falla con `ya_la_tienes`.

### Task 2: Lógica de la tarjeta

**Files:** Modify `src/lib/movimientoPagina.ts`, `src/lib/movimientoPagina.test.ts`

- [ ] Tipo `Apunte = { abierta: boolean; puede: boolean; apuntado: boolean; plazas: number; si: number; clave?: string }`; `FilaPagina.apunte?: Apunte | null`.
- [ ] `bloqueApunte(a: Apunte | null | undefined, nivel: Nivel): 'apuntarse' | 'apuntado' | 'candado' | null`. Tests: apuntado gana; puede → apuntarse; abierta y no premium → candado; abierta, premium y no puede → null; null → null.
- [ ] `textoSi(si: number): string`. Tests: 0 → "Nadie ha dicho que puede todavía"; 1 → "Solo 1 profesional ha dicho que puede"; 2 → "Solo 2 profesionales han dicho que pueden".
- [ ] `textoPlazas(n)`: 1 → "Queda 1 plaza", n → "Quedan n plazas".

### Task 3: Vista

**Files:** Modify `src/components/dashboard/views/MovimientoView.tsx`, `src/components/dashboard/views/__tests__/MovimientoView.test.tsx`

- [ ] Etiqueta "Abierta a Premium" (negro `#0a0908`, texto `#E9C766`) cuando el bloque es apuntarse o candado.
- [ ] Bloques según la maqueta aprobada. Apuntarse llama `rpc('movimiento_apuntarme', { p_clave })`; si `ok`, la fila pasa a apuntado; si no, texto de error en el bloque.
- [ ] Bloque Premium del lateral: línea "Si una solicitud de tu zona tiene pocas respuestas, puedes apuntarte."
- [ ] Tests: premium con `puede` ve "Me apunto" y al pulsar sale "Te has apuntado" y se llama la RPC con la clave; profesional con `abierta` ve "Sube a Premium" en la tarjeta y no "Me apunto".
- [ ] `npx tsc --noEmit`, `npm test`, `npm run build`; commit.
