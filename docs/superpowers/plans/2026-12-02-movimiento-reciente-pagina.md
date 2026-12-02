# Movimiento reciente: página propia por plan. Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sacar Movimiento reciente a `/dashboard?view=movimiento`, donde cada plan ve una parte distinta de cada solicitud, y dejar en el Inicio una sola fila que rota con "Ver todo".

**Architecture:** El servidor decide qué ve cada uno. Una función nueva (`movimiento_reciente_pagina`) devuelve las filas con los campos ocultos ya quitados y la lista de qué se ha ocultado. El cliente solo pinta: lógica pura en `src/lib/movimientoPagina.ts` y una vista nueva `MovimientoView`.

**Tech Stack:** Vite, React 18, TypeScript, Tailwind, Supabase (plpgsql) y Vitest.

**Spec:** `docs/superpowers/specs/2026-12-02-movimiento-reciente-pagina-design.md`

## Global Constraints

- Trabajar en un worktree desde HEAD (`../pretty-app-roles-movimiento`, rama `movimiento-pagina`), porque en `~/pretty-app-roles` hay cambios de otra sesión sin commitear en `Dashboard.tsx`, `DashboardSidebar.tsx` y `App.tsx`. Enlazar `node_modules` con un symlink.
- Lo oculto no puede llegar nunca al navegador: ni en el JSON ni en el HTML. En lo difuminado se pinta texto de relleno fijo.
- Sin datos del cliente. `quien` solo para admin (`es_admin()`), como hoy.
- Sin emojis, sin rayas (— y –), sin "gratis" ni "0 comisión". Iconos de lucide-react.
- Colores: verde `#16a34a` (En vivo), azul `#2563eb` (ya están hablando), azul claro `#A8C5DA` (Profesional), dorado `#D4AF37`, con texto en `#8B6A00` (Premium), y verde eléctrico `#00E85C` sobre `#032310` ("Nueva hoy", menos de 24 h).
- Textos de los botones: base, "Contesta a clientes con Profesional · 6,99 €" que lleva a `/dashboard?view=subscription`. Profesional, "Sube a Premium · 14,99 €". Premium, sin botón.
- Texto de Premium: "Mira lo que piden de verdad" y "Prioridad en las solicitudes de tu zona". Nunca "te llega antes" ni "te llegó primero".
- Sin cifras inventadas: si una cifra es 0 o no llega, no se pinta.
- Migraciones: se aplican con `supabase db query --linked -f` y `migration repair`, NUNCA `db push`. No se despliega sin que Daniel lo pida.

## Review Focus

- Una respuesta del servidor para un usuario base o Profesional contiene `horario`, `musica` o `n`. Debe faltar la clave, no venir vacía ni difuminada por CSS. (Test en Task 1, paso de verificación SQL.)
- El usuario sin perfil o con un plan desconocido debe ver el nivel base, nunca Premium. (Task 1)
- La lista vacía o un fallo de la llamada deben mostrar un estado vacío honesto, nunca filas de ejemplo. (Task 3)
- Con "reducir movimiento" activado, la fila del Inicio no rota. (Task 4)
- En móvil (375 px), el bloque del plan va abajo y no tapa las tarjetas. (Task 5)

---

### Task 0: Worktree

- [ ] `git worktree add ../pretty-app-roles-movimiento -b movimiento-pagina && ln -s ~/pretty-app-roles/node_modules ../pretty-app-roles-movimiento/node_modules && cp ~/pretty-app-roles/.env* ../pretty-app-roles-movimiento/ 2>/dev/null`
- [ ] `cd ../pretty-app-roles-movimiento && npx vitest run src/lib` termina en verde.

### Task 1: Servidor

**Files:**
- Create: `supabase/migrations/20261202160000_movimiento_reciente_pagina.sql`

**Interfaces:**
- Produces:
  - `movimiento_nivel() RETURNS text`: `'base' | 'profesional' | 'premium'`. Usa el perfil principal de `auth.uid()` y `plan_para_limites`: `business` es premium; `starter`, `pre` y fundador son profesional; `free`, sin perfil o cualquier otro valor son base; admin es premium. **Es el interruptor**: para volver a "todo a la vista", se reemplaza para que devuelva `'premium'`.
  - `movimiento_reciente_pagina() RETURNS TABLE(tipo text, servicio text, lugar text, creado timestamptz, detalle jsonb, oculto text[], muestra boolean)`: las mismas CTE que `actividad_reciente_panel_v2` (última versión, `20261201210000`), con `LIMIT 50`. Según el nivel:
    - base: quita `personas`, `horario`, `musica` y `n`.
    - profesional: quita `horario`, `musica` y `n`.
    - premium: no quita nada.
    - `oculto` lista las claves quitadas que existían.
    - `muestra = true` en la solicitud más reciente de hoy (hora de Madrid) para el nivel profesional, que la recibe entera.
  - `movimiento_resumen() RETURNS jsonb`: `{solicitudes, conversaciones, zonas}` de los últimos 30 días, con los mismos filtros. `zonas` es el número de `lugar_publico` distintos.
  - Las tres: solo con sesión no anónima (el mismo `RAISE` que v2), `SECURITY DEFINER`, `search_path public`, `REVOKE ... FROM PUBLIC, anon` y `GRANT ... TO authenticated`.

- [ ] **Paso 1:** escribir la migración. El quitado se hace con `detalle - ARRAY[...]` sobre el jsonb.
- [ ] **Paso 2: verificación** (no hay tests de SQL en el repo). Se ejecuta en una transacción con `ROLLBACK`, cuando Daniel lo autorice:
  - `set local request.jwt.claims` con el `sub` de un perfil base: ninguna fila tiene las claves `personas`, `horario`, `musica` ni `n`.
  - Lo mismo con un fundador: hay `personas`, pero no `horario`, `musica` ni `n`, salvo en la fila con `muestra`.
  - Lo mismo con Alvany (Premium): hay todas.
  - Con un usuario que no existe: el nivel es `'base'`.
- [ ] **Paso 3:** commit con el mensaje "Movimiento: función de la página con lo oculto quitado en el servidor".

### Task 2: Lógica pura del cliente

**Files:**
- Create: `src/lib/movimientoPagina.ts`, `src/lib/movimientoPagina.test.ts`

**Interfaces:**
- Consumes: `textoContacto` y `articulo` de `MovimientoReciente.tsx`, y `servicioCorto` de `movimientoReciente.ts`.
- Produces:
  - `type Nivel = 'base' | 'profesional' | 'premium'`
  - `type FilaPagina = { tipo: 'solicitud' | 'oferta' | 'contacto'; servicio: string | null; lugar: string | null; creado: string; detalle: Record<string, unknown> | null; oculto: string[]; muestra: boolean }`
  - `ctaDe(n: Nivel): { titulo: string; texto: string; boton: string } | null`
  - `esNuevaHoy(creado: string, ahora?: Date): boolean`, que es true si tiene menos de 24 h.
  - `filtrar(filas: FilaPagina[], f: { ambito: 'cerca' | 'todo'; ciudad: string | null; oficio: string | null }): FilaPagina[]`. En "cerca", la fila pasa si `lugar` contiene la ciudad del usuario sin tener en cuenta tildes ni mayúsculas. Si el usuario no tiene ciudad, "cerca" se comporta como "todo".
  - `oficiosDeFilas(filas): string[]`, los oficios únicos en el orden en que aparecen.

- [ ] **Paso 1: tests**
  - `ctaDe('base')!.boton === 'Contesta a clientes con Profesional · 6,99 €'`
  - `ctaDe('profesional')!.boton === 'Sube a Premium · 14,99 €'`
  - `ctaDe('premium') === null`
  - Ningún texto de `ctaDe` encaja con `/antes|primero|gratis|—|–/`
  - `esNuevaHoy` da true a las 23 h y false a las 25 h
  - `filtrar` en "cerca" con ciudad `'Madrid'` deja `'Madrid'` y quita `'Cerca de Castellón de la Plana'`. Con `'castellon'` encaja `'Cerca de Castellón de la Plana'`. Con `ciudad: null` devuelve todas.
  - `filtrar` con `oficio: 'dj'` solo deja `servicio === 'dj'`
- [ ] **Paso 2:** `npx vitest run src/lib/movimientoPagina.test.ts` falla.
- [ ] **Paso 3:** implementar.
- [ ] **Paso 4:** pasa. Commit.

### Task 3: Vista `MovimientoView`

**Files:**
- Create: `src/components/dashboard/views/MovimientoView.tsx`, `src/components/dashboard/views/__tests__/MovimientoView.test.tsx`
- Modify: `src/pages/Dashboard.tsx` (lazy import junto a `SubscriptionView`, línea 52; `case 'movimiento'` junto a la línea 776)

**Interfaces:**
- Consumes: Task 1 (las RPC `movimiento_nivel`, `movimiento_reciente_pagina` y `movimiento_resumen`) y Task 2 (todo lo que produce).
- Produces: `export default function MovimientoView()`.

La estructura, de arriba abajo:
1. Cabecera: píldora verde "En vivo" que late con `ofertaParpadeo`, el título "Lo que piden los clientes" en Syne y las cifras del resumen (solo las mayores que 0).
2. Filtros: "Cerca de mí / Toda España" y chips de oficio a partir de `oficiosDeFilas`.
3. A la izquierda, la lista de tarjetas:
   - Cabecera de la tarjeta con "Hace X" y "Nueva hoy" si `esNuevaHoy`.
   - Título con `textoContacto` o con "Nueva solicitud de ...".
   - Celdas (Fecha, Horario, Invitados, Evento) y chips de música.
   - Caja azul "N profesionales ya están hablando".
   - Cada clave de `oculto` se pinta como un relleno fijo con `blur(6px)` y `aria-hidden`, más la línea con candado (`Lock` de lucide).
   - Si `muestra`, etiqueta "Muestra de hoy: entera".
4. A la derecha, el bloque del plan (`ctaDe`): `sticky top-4` desde `lg`; en móvil, al final.
   - Premium ve un recuadro verde: "Eres Premium: tienes prioridad en las solicitudes de tu zona".
   - Debajo del bloque va la línea del reparto del modal actual ("Las solicitudes se reparten por cercanía...").
5. Medición: `logEvent('cta_click', path, 'movimiento pagina_vista <nivel>')` al cargar, y `'movimiento plan_cta <nivel>'` al pulsar el botón.

- [ ] **Paso 1: tests** con `supabase.rpc` simulado, como en los tests de vistas que ya hay.
  - Con nivel base y una fila con `oculto: ['horario','musica','n','personas']`: aparece el texto del botón base y no aparece ningún valor real (no puede, porque no llega).
  - Con `rpc` que devuelve `[]`: aparece "Ahora mismo no hay solicitudes nuevas" y ninguna tarjeta.
  - Con nivel premium: no hay botón de plan.
  - Con un error en `rpc`: aparece el estado vacío, sin errores.
- [ ] **Paso 2:** fallan. **Paso 3:** implementar y enlazarlo en `Dashboard.tsx`. **Paso 4:** pasan, y `npx tsc --noEmit -p tsconfig.app.json` no da errores nuevos en los archivos tocados. Commit.

### Task 4: Inicio con una sola fila y modal corregido

**Files:**
- Modify: `src/components/dashboard/views/MovimientoReciente.tsx`
- Test: `src/components/dashboard/views/MovimientoReciente.test.tsx`

**Interfaces:**
- Consumes: la navegación del panel. El enlace "Ver todo" usa `Link to="/dashboard?view=movimiento"`, como el enlace de suscripción que ya existe.

Cambios:
- Se pinta una sola fila con `filas[i]`. `i` rota cada 5 s entre las que llegan (hasta 5) con la animación `nuevoFundido`. No rota si `matchMedia('(prefers-reduced-motion: reduce)')` está activo.
- A la derecha: "{delMes} este mes · Ver todo", más evento `movimiento ver_todo`.
- En el modal, "Llega antes que nadie" pasa a "Mira lo que piden de verdad". El párrafo pasa a "Con Premium ves la solicitud entera y tienes prioridad en las solicitudes de tu zona."

- [ ] **Paso 1: tests**
  - Con 3 filas se pinta 1 `li`.
  - Hay un enlace con `href` que contiene `view=movimiento`.
  - Con `prefers-reduced-motion` y timers falsos a 6 s, la fila no cambia.
  - El texto del modal no encaja con `/antes que/`.
- [ ] **Paso 2 a 4:** que fallen, implementar y que pasen. Commit.

### Task 5: Verificación en local con estilos reales

- [ ] `npm run dev` en el worktree. Con sesión, abrir `localhost:5173/dashboard?view=movimiento`. Las RPC necesitan la migración aplicada; si Daniel aún no la ha autorizado, simular la respuesta en `MovimientoView` solo para la captura y no guardar ese cambio.
- [ ] Capturas a 1440 px y 375 px de los tres niveles, y del Inicio con la fila rotando. Abrirlas para Daniel.
- [ ] `npm run build` y `node scripts/check-bundle-size.mjs` dan OK. Buscar en los archivos tocados emojis (`grep -P "[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]"`) y rayas (`—|–`): ninguno.
- [ ] Integrar en `main` (fast-forward o merge) y quitar el worktree. Sin desplegar.
