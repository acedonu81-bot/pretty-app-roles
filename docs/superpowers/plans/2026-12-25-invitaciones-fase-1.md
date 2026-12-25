# Invitaciones, fase 1 (invitación con pago): plan de trabajo

> **Para quien ejecute:** se hace en esta sesión, tarea a tarea (superpowers:executing-plans). Nada se sube, se despliega ni se aplica en producción sin que Daniel lo pida.

**Objetivo:** que cualquiera pueda crear una invitación, pagarla (9,99 €), mandarla y ver quién viene.
**Arquitectura:** reglas puras compartidas entre web y servidor; cuatro funciones de Supabase con acceso exclusivo a las tablas; páginas de venta dentro de la app y una entrada de Vite aparte, sin rastreadores, para lo privado.
**Diseño:** `docs/superpowers/specs/2026-12-25-invitaciones-y-extras-design.md`

## Condiciones generales
- Precios en céntimos y solo en `servicios_evento`: 999, 399, 599, 399, 499, tope 1999. En esta fase solo está a la venta `invitacion`.
- Límites: nombre 28, lugar 90, mensaje 300, acompañantes 0 a 5, fecha futura y a menos de 2 años, 300 respuestas por invitación, 10 envíos por origen cada 10 minutos.
- Tablas con RLS, sin políticas ni permisos para `anon` y `authenticated`.
- Sin fondos negros en páginas públicas, sin emojis, iconos de línea, «reducir movimiento» respetado, textos en español.
- Interruptor `INVITACIONES_ACTIVAS`, apagado por defecto en servidor. En la web, `VITE_INVITACIONES` apagado: sin él no hay rutas, ni oferta, ni sitemap.

## Cambios respecto al diseño, y por qué
1. **Se entra al panel solo con el enlace del correo.** El diseño dejaba entrar también con la sesión de XPEAK si el correo estaba verificado, pero la confirmación automática está activada: cualquiera podría registrarse con el correo de otro y ver su lista de invitados.
2. **`/invitaciones/listo` va en la entrada privada.** Así la dirección con el identificador del pago nunca pasa por una página con Google o Meta.
3. **Las tablas de canciones, dedicatorias y archivos llegan con su fase.**
4. **Las horas son las del lugar de la fiesta**, sin convertir de zona, también en el calendario.

## Qué puede fallar y nadie ha pedido probar
- Doble toque en «Pagar»: una sola compra y una sola sesión de pago.
- El aviso de Stripe llega antes, después o dos veces respecto a la vuelta del cliente: una activación y un correo.
- El correo falla al activar: la invitación queda activa y se reintenta.
- Nombre de 28 letras seguidas, comillas, etiquetas HTML o emojis: se ve entero y escapado.
- Dos invitados responden desde el mismo móvil o el mismo nombre desde dos: cada navegador tiene una respuesta y la puede cambiar.

## Tareas
- [ ] **1. Base de datos.** `supabase/migrations/20261226100000_invitaciones.sql`. Tablas `servicios_evento`, `invitaciones`, `compras_evento`, `invitacion_respuestas`, `evento_frecuencia`; funciones `evento_activar_compra(p_sesion, p_pago, p_centimos, p_moneda)`, `evento_devolver_compra(p_pago, p_devuelto)`, `invitacion_responder(...)`, `evento_frecuencia_ok(p_clave, p_max, p_minutos)`, `panel_invitaciones(p_dias)`, y `invitacion_paso` en `log_analytics_event`. Prueba: Postgres local, con `anon` y `authenticated` sin acceso.
- [ ] **2. Reglas.** `supabase/functions/_shared/invitacionReglas.ts` y su test: `calcular(servicios, extras, pagado)`, `validarDatos(datos, hoy)`, `validarRespuesta(r)`, `frase(datos)`, `fechaBorrado(fecha, extras)`, `csvInvitados(respuestas)`, `calendario(datos, url)`.
- [ ] **3. Servidor.** `_shared/invitacionFirma.ts`, `_shared/invitacionServidor.ts`, funciones `invitacion-compra`, `-publica`, `-panel`, `-limpieza`; `stripe-webhook`, `admin-cobros` y `send-email`.
- [ ] **4. Plantillas.** `src/invitaciones/plantillas/<id>.ts`, una por diseño, y `Portada.tsx`. Tipografías en `public/fonts/inv/`.
- [ ] **5. Venta.** Portada, creador, pago y condiciones, con rutas y prerender detrás del interruptor.
- [ ] **6. Privada.** `invitacion.html`, invitado, panel y vuelta del pago; `api/invitacion.js` y `vercel.json`.
- [ ] **7. Oferta tras la solicitud, medición y vista en Admin.**
- [ ] **8. Entorno local y recorrido completo.** `scripts/invitaciones-local/`: Postgres, PostgREST, funciones reales y un Stripe simulado. Recorrido en navegador a 360, 390 y 1280 px.
