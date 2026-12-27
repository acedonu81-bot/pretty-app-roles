# Compras en la app de iPhone: plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** vender Profesional y Premium dentro de la app con las compras de Apple, activando el mismo plan que la web.
**Architecture:** plugin StoreKit 2 propio → función `apple-compra` (verifica y guarda) y `apple-avisos` (renovaciones). Una sola función SQL, `recalcular_plan`, decide el plan entre web, Apple y regalo.
**Tech Stack:** Swift StoreKit 2 (iOS 15+), Capacitor 8, Supabase Edge Functions (Deno), React, Vitest.
**Spec:** docs/superpowers/specs/2026-12-27-compras-iphone-design.md

## Global Constraints
- Productos: `com.xpeak.app.{profesional|premium}.{mensual|anual}` → `starter|business`, `mensual|anual`.
- El precio en la app es siempre el que devuelve Apple, nunca uno escrito a mano.
- En la app no hay enlaces a pagar en la web ni se nombra Stripe.
- Nada en producción sin el sí de Daniel. Android no cambia: sigue sin venta.

## Review Focus
- Baja en la web con plan de Apple en vigor: el plan se mantiene (Tarea 1 y 2).
- La misma compra presentada desde otra cuenta de XPEAK: se rechaza (Tarea 2).
- Aviso antiguo que llega tarde: no revive ni baja el plan (Tarea 2).
- Compra cobrada y sin conexión con el servidor: se reintenta al abrir la app (Tarea 3 y 4).
- Reembolso: se pierde el plan al momento (Tarea 2).

### Tarea 1: base de datos
**Files:** `supabase/migrations/20261227150000_compras_apple.sql`
**Produces:** tabla `apple_suscripciones`; `guardar_compra_apple(p_user uuid, p_original text, p_producto text, p_plan text, p_ciclo text, p_expira timestamptz, p_revocada timestamptz, p_renueva boolean, p_entorno text, p_firmada timestamptz) → text` ('ok'|'viejo'|'otra_cuenta'); `recalcular_plan(p_user uuid) → text`; `plan_apple(p_user uuid) → text`. Solo service_role.
- [ ] Migración, `revertir_premium_regalado` con Apple, repaso nocturno de caducadas.
- [ ] Comprobación en Postgres local o en transacción con ROLLBACK (pedir permiso).

### Tarea 2: servidor
**Files:** `_shared/appleCompras.ts` (+ test), `apple-compra/index.ts`, `apple-avisos/index.ts`, `procesarEventoStripe.ts`, `stripe-webhook/index.ts`, `decidirCheckout.ts`, `crear-checkout/index.ts`, `config.toml`.
**Produces:** `planDeProducto(id)`, `filaDeTransaccion(tx, renovacion?)`, `verificarFirma(jws, raices) → payload`.
- [ ] Pruebas: firma buena, firma de otra raíz, cuerpo cambiado, otra app, producto desconocido, otra cuenta, reembolso.
- [ ] `decidirCheckout` con `planApple` → error `ya_apple`.

### Tarea 3: plugin nativo
**Files:** `ios/App/App/AppDelegate.swift`
**Produces (jsName `Compras`):** `productos({ids})`, `comprar({id, usuario}) → {estado, firma?, transaccion?}`, `vigentes()`, `restaurar()`, `terminar({transaccion})`, `gestionar()`, evento `transaccion`.

### Tarea 4: web de la app
**Files:** `src/lib/comprasApple.ts` (+ test), `src/lib/pagos.ts`, `src/components/dashboard/PlanesApple.tsx` (+ test), `SubscriptionView.tsx`, `App.tsx`.
- [ ] Una compra solo se termina si el servidor responde ok; lo pendiente se reintenta al abrir.
- [ ] Sin botones si ya paga en la web; fundador solo puede comprar Premium.

### Tarea 5: textos y borrado de cuenta
- [ ] Vuelven en iPhone las entradas a planes ocultadas en la versión 13; aviso al borrar la cuenta; privacidad y condiciones.

### Tarea 6: cierre
- [ ] Suite completa, tipos, compilación en GitHub y revisión de la rama entera.
- [ ] Con permiso: migración, funciones, productos y URL de avisos. Después, prueba en TestFlight.
