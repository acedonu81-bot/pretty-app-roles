# Compra de los planes dentro de la app de iPhone

## Por qué
Los planes Profesional y Premium desbloquean funciones y visibilidad. La norma 3.1.3(b) de
Apple exige que, si se venden en la web, también se puedan comprar dentro de la app.
Sin eso, el rechazo por pagos es un riesgo real. Objetivo: aprobar la versión 1.0.

## Objetivos
- Comprar Profesional y Premium (mensual y anual) en la app con las compras de Apple.
- Mismo precio que en la web: 6,99 / 14,99 al mes; 69,90 / 149,90 al año.
- El plan comprado vale igual en la app y en la web.
- Nadie paga dos veces.

## No objetivos
- Android, Agencia, packs de streaming, ofertas de Black Friday o de lanzamiento, descuento por amigos en la app.
- Cambiar cómo se cobra en la web.

## Enfoque (elegido por Daniel, 27 dic)
Código propio: StoreKit 2 en un plugin nativo (como AppleLoginPlugin; iOS 15+) y comprobación
en el servidor. Descartado RevenueCat: añade un tercero y su comisión.

## Piezas
1. **Productos** (App Store Connect, un solo grupo, Premium por encima):
   `com.xpeak.app.profesional.mensual|anual`, `com.xpeak.app.premium.mensual|anual`.
2. **Plugin `Compras`**: productos (precio que da Apple), comprar (con `appAccountToken` = id del usuario),
   restaurar, transacciones en vigor, gestionar suscripción. Escucha renovaciones pendientes.
   Cada transacción se termina solo cuando el servidor la ha guardado.
3. **Tabla `apple_suscripciones`** (escribe solo el servidor; el dueño lee la suya):
   user_id, original_transaction_id único, producto, plan, ciclo, expira_at, revocada_at,
   renovacion, entorno, firmada_at. Se borra con la cuenta.
4. **Función `apple-compra`** (con sesión): recibe la transacción firmada, verifica la firma
   hasta la raíz de Apple, app, producto y que sea de ese usuario; guarda y recalcula el plan.
   Admite Sandbox: la revisión de Apple compra en Sandbox.
5. **Función `apple-avisos`** (App Store Server Notifications V2, sin sesión, vale la firma):
   renovación, caducidad, reembolso y cambio de plan. Ignora avisos repetidos o más antiguos.
6. **Plan efectivo**: el mayor entre la web (Stripe), Apple en vigor y regalo.
   - `stripe-webhook` deja de bajar un plan que Apple mantiene.
   - El regalo de Directo no pisa a quien paga por Apple.
   - `crear-checkout` no abre un pago si hay plan de Apple en vigor.
   - Un repaso nocturno baja los planes de Apple caducados de los que no llegó aviso.
7. **Pantalla Mi plan en la app**: tarjetas con precio de Apple, renovación automática explicada,
   enlaces a Términos y Privacidad, "Restaurar compras" y "Gestionar suscripción".
   Sin botones de compra si ya paga en la web o es fundador (para Profesional).
   Vuelven las entradas y avisos de planes (se deshace lo ocultado en la versión 13), sin
   enlaces a la web ni mención a Stripe. El alta de Madrid/Barcelona ofrece la compra de Apple.
8. **Borrar cuenta**: avisa de que la suscripción de Apple se cancela en Ajustes del iPhone.
9. **Legal**: privacidad y condiciones mencionan la compra mediante Apple. La respuesta a Apple
   se reescribe (ya se vende dentro de la app).

## Qué hace Daniel
Contrato de apps de pago, banco e impuestos; programa para pequeñas empresas (15 %);
declaración de comerciante (DSA); probar la compra en TestFlight; nuevo vídeo si la respuesta
a Apple debe enseñar la compra.

## Producción (cada paso se enseña y se pide permiso)
Migración, funciones `apple-compra`, `apple-avisos`, `stripe-webhook`, `crear-checkout`,
productos en App Store Connect y URL de avisos.

## Queda a criterio de quien lo construye
Librería de verificación de firma en Deno; textos de la pantalla.
