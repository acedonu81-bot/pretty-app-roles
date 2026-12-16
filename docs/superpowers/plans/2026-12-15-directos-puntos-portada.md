# Directos: puntos, regalo y portada Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Los profesionales suman 100 puntos por directo válido, a los 1000 reciben 2 meses de Premium y la insignia «Rey del directo», y mientras emiten salen en la portada y suben al 4.º puesto.

**Architecture:** Los puntos y los regalos viven en la base de datos (tabla de apuntes, disparador al cerrar un directo, funciones para el admin); el navegador solo los lee. La portada y el directorio reutilizan `useDirectoAhora`. El vídeo de la portada se monta con `EmbedDiferido`/`DirectoPlayer` solo si hay un directo de vídeo en marcha.

**Tech Stack:** React + Vite + TypeScript, Vitest + Testing Library, Supabase (Postgres, RLS, pg_cron), Tailwind.

**Spec:** `docs/superpowers/specs/2026-12-15-directos-puntos-portada-design.md`

## Global Constraints

- Directo válido: 59 minutos o más entre el inicio y el cierre (manual o por caducidad). Constantes: `MIN_MINUTOS_DIRECTO = 59`, `PUNTOS_POR_DIRECTO = 100`, `META_PUNTOS = 1000`.
- Solo puntúa un directo por semana natural, lunes a domingo, hora Europe/Madrid. Se puede emitir más veces sin puntuar.
- Regalo a los 1000: 2 meses de Premium (o 2 meses añadidos si ya es Premium de pago) + insignia «Rey del directo». Segunda vez: descuento en el plan anual en lugar de otros 2 meses.
- Los puntos se calculan en la base de datos, nunca en el navegador. El inicio del directo que cuenta lo fija el servidor, no el cliente.
- Texto visible obligatorio: «Revisamos los directos: los que no emitan de verdad no suman puntos ni salen en portada.»
- Sin emojis como iconos: solo lucide. Español de España.
- Nada de lo nuevo toca la portada cuando no hay directos de vídeo en marcha, ni descarga el reproductor.
- Rama desde `main` local (no `origin/main`): `git worktree add ~/xpeak-directos -b directos-puntos main`.
- El SQL que haya que lanzar a mano se pega entero en el chat. Nada se despliega sin que Daniel lo pida.

## Review Focus

- Un profesional pone en el navegador un `live_started_at` anterior para falsear la duración: debe contar el inicio del servidor.
- Dos directos de 59+ min en la misma semana: el segundo se guarda sin error y no suma.
- El directo termina por caducidad (nadie pulsa terminar): puntúa igual si pasó de 59 min.
- Quien ya es Premium de pago recibe el regalo sin que se le baje ni se le revierta el plan; quien paga durante el regalo no pierde el plan al caducar.
- Directo de Hearthis (solo audio): sube al 4.º puesto pero no sale en la portada.
- Hay un ganador del concurso 4.º y Luceral 5.º en DJs: durante un directo el profesional pasa al 4.º y ellos se desplazan un puesto, y al terminar vuelven.

## File Structure

- Create `supabase/migrations/20261215100000_directo_puntos.sql`: tablas, disparadores, funciones, cron.
- Create `supabase/migrations/20261215110000_directo_regalo.sql`: regalo, insignia, reversión.
- Create `src/lib/directoPuntos.ts` (+ `.test.ts`): constantes y cálculo del progreso.
- Create `src/hooks/usePuntosDirecto.ts`: lee los puntos propios.
- Modify `src/components/dashboard/views/DirectoView.tsx`: orden nuevo, beneficios, barra.
- Modify `src/lib/directo.ts` (+ test): `subirEnDirecto`, `elegirDirectoPortada`.
- Modify `src/pages/DirectorioPublico.tsx`: aplicar `subirEnDirecto`.
- Create `src/components/directo/HeroDirecto.tsx` (+ test); modify `src/pages/Landing.tsx`.
- Modify `src/components/dashboard/views/admin/AdminDirectos.tsx` (+ test): apagar sin puntos, anular, regalos pendientes.
- Modify `supabase/functions/stripe-webhook/index.ts`: borrar el regalo cuando entra un pago real.
- Modify la ficha del profesional para pintar la insignia (usar `src/components/Medalla.tsx` como modelo).

---

### Task 1: Puntos en la base de datos

**Files:**
- Create: `supabase/migrations/20261215100000_directo_puntos.sql`

**Interfaces:**
- Produces (SQL): tabla `public.directo_puntos(id uuid pk, profile_id uuid, user_id uuid, semana date, puntos int default 100, inicio timestamptz, fin timestamptz, anulado boolean default false, created_at timestamptz)` con `unique (profile_id, semana)`; columna `profiles.live_started_server timestamptz`; función `public.mis_puntos_directo() returns table(total int, meta int, pendiente boolean)`; función `public.admin_apagar_directo(p_profile uuid) returns void`; función `public.admin_anular_puntos(p_apunte uuid) returns void`; función `public.cerrar_directos_caducados() returns int` con cron cada 10 min.

- [ ] **Step 1: Escribir las comprobaciones SQL** en un bloque comentado al final de la migración (se ejecutan con `execute_sql` dentro de `BEGIN … ROLLBACK`): un perfil de prueba que empieza a las 10:00 y cierra a las 11:05 suma 1 apunte de 100; el mismo perfil cierra otro directo esa semana y no suma; un directo de 30 min no suma; un directo con `live_started_at` falseado 3 h atrás cerrado a los 5 min no suma.
- [ ] **Step 2: Ejecutarlas y ver que fallan** (las tablas no existen).
- [ ] **Step 3: Implementar la migración.** Trigger BEFORE UPDATE en `profiles`: cuando `is_live` pasa de false a true, `NEW.live_started_server := now()`. Trigger AFTER UPDATE: cuando `is_live` pasa de true a false y `current_setting('xpeak.sin_puntos', true)` no es `'1'`, si `OLD.live_started_server` es no nulo y `now() - OLD.live_started_server >= interval '59 minutes'`, inserta en `directo_puntos` con `semana = date_trunc('week', now() at time zone 'Europe/Madrid')::date` y `ON CONFLICT (profile_id, semana) DO NOTHING`. `cerrar_directos_caducados()` pone `is_live=false` donde `live_ends_at < now()` (esto dispara el mismo trigger). RLS: el dueño solo lee sus apuntes; escribir, solo las funciones `SECURITY DEFINER`. `admin_apagar_directo` y `admin_anular_puntos` exigen rol admin (reutilizar la comprobación que ya usan las demás funciones `admin_*`) y `admin_apagar_directo` hace `set_config('xpeak.sin_puntos','1', true)` antes del update.
- [ ] **Step 4: Ejecutar las comprobaciones y ver que pasan** (cada una devuelve lo esperado en el paso 1).
- [ ] **Step 5: Commit** `feat(directos): puntos por directo en la base de datos`

### Task 2: Constantes y progreso en el navegador

**Files:**
- Create: `src/lib/directoPuntos.ts`, `src/lib/directoPuntos.test.ts`, `src/hooks/usePuntosDirecto.ts`

**Interfaces:**
- Produces: `MIN_MINUTOS_DIRECTO = 59`, `PUNTOS_POR_DIRECTO = 100`, `META_PUNTOS = 1000`; `progresoPuntos(total: number): { total: number; porcentaje: number; faltan: number; directosQueFaltan: number; completo: boolean }`; `usePuntosDirecto(): { total: number; pendiente: boolean; cargado: boolean }` (llama a `mis_puntos_directo`).

- [ ] **Step 1: Test:** `progresoPuntos(300)` → `{ porcentaje: 30, faltan: 700, directosQueFaltan: 7, completo: false }`; `progresoPuntos(1000).completo === true`; `progresoPuntos(1200).porcentaje === 100`; `progresoPuntos(-5).total === 0`.
- [ ] **Step 2: Ejecutar `npx vitest run src/lib/directoPuntos.test.ts`** → FALLA (módulo inexistente).
- [ ] **Step 3: Implementar** `progresoPuntos` y el hook (si la llamada falla, `total: 0`, `cargado: true`).
- [ ] **Step 4: Ejecutar el test** → PASA.
- [ ] **Step 5: Commit** `feat(directos): progreso de puntos`

### Task 3: Panel «Directo»

**Files:**
- Modify: `src/components/dashboard/views/DirectoView.tsx`

**Interfaces:**
- Consumes: `usePuntosDirecto`, `progresoPuntos`, `MIN_MINUTOS_DIRECTO`.

- [ ] **Step 1: Test** (`DirectoView.test.tsx`, nuevo): el bloque «Directos ahora mismo» aparece antes en el DOM que «Sube tu directo»; el bloque «Sube tu directo» contiene los tres beneficios (portada, 4.º puesto, 100 puntos y regalo a los 1000), el texto de revisión exacto de Global Constraints y «un directo por semana, de 59 minutos o más»; con `total: 300` muestra «300 / 1000».
- [ ] **Step 2: Ejecutar** `npx vitest run src/components/dashboard/views/DirectoView.test.tsx` → FALLA.
- [ ] **Step 3: Implementar el reordenado** y la barra de progreso (estilo oro ya usado en el archivo, iconos lucide). Mostrar «Rey del directo» como el premio.
- [ ] **Step 4: Ejecutar** → PASA. Abrir el panel en el navegador y mirar móvil y escritorio.
- [ ] **Step 5: Commit** `feat(directos): panel con beneficios y puntos`

### Task 4: Subir al 4.º puesto en el directorio

**Files:**
- Modify: `src/lib/directo.ts`, `src/lib/directo.test.ts`, `src/pages/DirectorioPublico.tsx`

**Interfaces:**
- Produces: `subirEnDirecto<T>(lista: T[], idDe: (x: T) => string | null | undefined, idsEnDirecto: Set<string>): T[]` (reusa `asegurarPuesto` de `src/lib/podio.ts` con mínimo 4; solo sube, nunca baja).

- [ ] **Step 1: Tests:** uno en directo en la posición 12 pasa a la 4.ª y el orden del resto no cambia; si ya está 2.º, se queda 2.º; varios en directo ocupan 4.º, 5.º…; con lista vacía o sin nadie en directo devuelve la lista igual (misma referencia); los ids de DJ fijos (concurso 4.º, Luceral 5.º) bajan un puesto mientras dura y recuperan el suyo si `idsEnDirecto` está vacío.
- [ ] **Step 2: Ejecutar** `npx vitest run src/lib/directo.test.ts` → FALLA.
- [ ] **Step 3: Implementar.** En `DirectorioPublico.tsx` aplicarlo como último paso del `useMemo` de `profiles`, con los `user_id` de `useDirectoAhora()`. Orden: `fijarDestacadosDj` primero, `subirEnDirecto` después.
- [ ] **Step 4: Ejecutar** → PASA. Comprobar en `/directorio/dj` con un directo de prueba y quitarlo después.
- [ ] **Step 5: Commit** `feat(directos): el directo sube al 4.º puesto`

### Task 5: Cabecera de portada con el directo (opción C)

**Files:**
- Create: `src/components/directo/HeroDirecto.tsx`, `src/components/directo/HeroDirecto.test.tsx`
- Modify: `src/lib/directo.ts` (+ test), `src/pages/Landing.tsx` (el bloque del hero, ~línea 885, junto a `HeroNavidad` y el del concurso)

**Interfaces:**
- Produces: `elegirDirectoPortada(directos: DirectoActivo[], espectadores: Record<string, number>): DirectoActivo | null` (solo Twitch o YouTube; gana el de más espectadores; a igualdad, el que empezó antes; `null` si no hay); `HeroDirecto({ directo, onPedir }: { directo: DirectoActivo; onPedir: () => void })`.

- [ ] **Step 1: Tests:** `elegirDirectoPortada` ignora Hearthis; con dos de vídeo elige el de más espectadores; empate → el de `live_started_at` más antiguo; lista vacía → `null`. `HeroDirecto` pinta «EN DIRECTO», el titular con el nombre, el botón «Pedir presupuesto» que llama a `onPedir`, «Ver su perfil», «Activar sonido», y **no** monta el reproductor hasta después del primer pintado (el `iframe` no existe en el primer render).
- [ ] **Step 2: Ejecutar** `npx vitest run src/lib/directo.test.ts src/components/directo/HeroDirecto.test.tsx` → FALLA.
- [ ] **Step 3: Implementar.** El vídeo arranca en silencio y se carga con `requestIdleCallback`/`setTimeout`; con `elegirDirectoPortada === null` la `Landing` renderiza exactamente lo de siempre y no importa el reproductor (carga perezosa con `React.lazy`). Espectadores: contar filas de `live_sessions` con `last_ping` de los últimos 2 min por `streamer_id`. Si hay concurso en curso, manda el concurso. Verificar con `npm run build` que `scripts/check-bundle-size.mjs` sigue pasando.
- [ ] **Step 4: Ejecutar tests y build** → PASAN. Mirar la portada en móvil y escritorio, con y sin directo de prueba.
- [ ] **Step 5: Commit** `feat(directos): cabecera de portada con el directo en marcha`

### Task 6: Regalo, insignia y administración

**Files:**
- Create: `supabase/migrations/20261215110000_directo_regalo.sql`
- Modify: `src/components/dashboard/views/admin/AdminDirectos.tsx`, su test `__tests__/AdminDirectos.test.tsx`, `supabase/functions/stripe-webhook/index.ts`, la ficha del profesional (insignia)

**Interfaces:**
- Produces (SQL): `profiles.rey_directo boolean default false`; tabla `directo_regalos(id, profile_id, entregado_at, tipo text check (tipo in ('premium_2_meses','descuento_anual')))`; tabla `premium_regalos(profile_id pk, tier_previo text, hasta timestamptz)`; `public.admin_entregar_regalo_directo(p_profile uuid) returns text` (devuelve `'premium_aplicado'`, `'ya_premium_aplicar_en_stripe'` o `'descuento_anual'`); `public.revertir_premium_regalado() returns int` con cron diario.
- Consumes: `admin_apagar_directo`, `admin_anular_puntos` de la Task 1.

- [ ] **Step 1: Tests de `AdminDirectos`:** «Apagar directo» llama a `rpc('admin_apagar_directo', { p_profile })` (ya no al `update`); aparece la lista «Regalos pendientes» con quien tiene ≥1000 puntos sin entregar y su botón «Entregar regalo»; con `'ya_premium_aplicar_en_stripe'` el aviso dice que hay que aplicar 2 meses en Stripe a mano.
- [ ] **Step 2: Ejecutar** `npx vitest run src/components/dashboard/views/admin/__tests__/AdminDirectos.test.tsx` → FALLA. Las comprobaciones SQL de la migración (en un bloque comentado, con `BEGIN … ROLLBACK`): perfil `free` → tras entregar es `business` con fila en `premium_regalos`; perfil ya `business` sin fila → no se toca; con `hasta` pasado, `revertir_premium_regalado()` vuelve a `tier_previo`; si el `stripe-webhook` ha borrado la fila, no se revierte.
- [ ] **Step 3: Implementar.** Primera entrega: sube a `business`, guarda `tier_previo` y `hasta = now() + interval '2 months'`, marca `rey_directo = true`. Segunda entrega (ya hay un regalo previo): `'descuento_anual'`, sin tocar el plan. En `stripe-webhook`, justo donde ya actualiza `subscription_tier` a un plan de pago, `delete from premium_regalos where profile_id = …` para no degradar a quien paga. Pintar «Rey del directo» (icono `Crown` de lucide) en la ficha.
- [ ] **Step 4: Ejecutar tests y comprobaciones SQL** → PASAN.
- [ ] **Step 5: Commit** `feat(directos): regalo de 1000 puntos, insignia y administración`

### Task 7: Salida

- [ ] **Step 1:** `npx vitest run` y `npm run lint` completos en verde.
- [ ] **Step 2:** Pegar en el chat el SQL de las dos migraciones y esperar el visto bueno de Daniel para aplicarlas; desplegar las funciones de Supabase solo si lo pide.
- [ ] **Step 3:** Salida por fases: primero base de datos y panel; la portada, al final.
- [ ] **Step 4:** Cuando los puntos funcionen en producción, publicar la novedad y el texto en «Soy profesional». Los puntos cuentan desde la fecha de publicación.
