# Movimiento reciente: página propia por plan

Fecha: 2 dic 2026. Decisiones de Daniel en la conversación del 2 dic.

## Por qué

Movimiento reciente es la principal vía de ingresos por suscripción: enseña que en XPEAK hay clientes pidiendo trabajo de verdad y empuja a contratar un plan para poder contestar. Hoy son 5 filas en el Inicio que ocupan media pantalla y compiten con "Explorar XPEAK". Pasa a una página propia con un diseño a la altura, y en el Inicio queda solo un gancho.

## Objetivos

- Inicio: una sola fila "en vivo" y un enlace "Ver todo".
- Página nueva con todas las solicitudes de los últimos 30 días, diseñada para convertir.
- Cada plan ve una parte distinta de cada solicitud, para que haya motivo para pasar de nivel base a Profesional y de Profesional a Premium.

## No objetivos

- Página pública sin sesión, para compartir por redes. Queda para más adelante, porque obligaría a repensar la privacidad.
- Construir el adelanto de Premium en Flash, que sigue como "Próximamente".
- Cambiar el reparto de solicitudes.

## Antiobjetivos (aunque funcione, sería un fracaso)

- Que un profesional vea datos del cliente: nombre, contacto o sitio exacto. Los nombres (`quien`) solo los ve el admin, como ahora.
- Que lo difuminado se pueda leer en el navegador. Lo oculto no puede llegar al navegador: lo quita el servidor, no basta con difuminarlo por CSS.
- Prometer una ventaja que no existe. No se usa "te llegó primero" ni "adelanto".
- Que parezca un cebo: el titular siempre es real y se ve entero.
- Emojis decorativos, rayas (— y –), "gratis" o "0 comisión".

## Qué ve cada plan (decidido)

El plan sale de `mi_plan_efectivo`: los fundadores y `pre` cuentan como Profesional, y `free` (no fundador) es el nivel base.

| | Nivel base | Profesional (6,99 € y fundadores) | Premium (14,99 €) |
|---|---|---|---|
| Servicio, zona, mes, tipo de evento | Sí | Sí | Sí |
| Invitados | Oculto | Sí | Sí |
| Horario y música | Oculto | Oculto | Sí |
| Cuántos ya están hablando | Oculto | Oculto | Sí |
| Llamada a pagar | "Contesta a clientes con Profesional · 6,99 €" | "Sube a Premium · 14,99 €" | Ninguna |

Además, para Profesional, la primera solicitud del día va entera como muestra (decisión mía, ver "Lo que queda al constructor").

## Colores (decidido)

- Verde `#16a34a`: píldora "En vivo" que late, porque pide acción.
- Azul `#2563eb`: caja "N profesionales ya están hablando con este cliente", que es informativa.
- Azul claro `#A8C5DA`: etiqueta del plan Profesional.
- Dorado `#D4AF37`: Premium (borde y botón).
- Verde eléctrico `#00E85C` (el de los directos): etiqueta "Nueva hoy" en las de menos de 24 h.

## Enfoques considerados

1. **Vista dentro del panel, `/dashboard?view=movimiento`.** Elegido. Se navega igual que el resto de vistas, reutiliza la sesión y la función del servidor, y se mide con los eventos que ya existen.
2. **Página pública fuera del login.** Descartado por ahora: la función exige sesión y habría que rehacer la privacidad.
3. **Panel lateral en vez de página.** Descartado: no da espacio para el diseño que se busca.

## Cómo se construye

- **Servidor.** Función nueva `movimiento_reciente_pagina()` basada en `actividad_reciente_panel_v2`: últimos 30 días, sin el límite de 5 (tope razonable de unas 50) y con los campos ocultos según el plan de quien pregunta, decidido en el servidor. Devuelve además un indicador por fila de qué se ha ocultado, para pintar el difuminado con texto de relleno. `actividad_reciente_panel_v2` se queda para el Inicio.
- **Inicio.** `MovimientoReciente.tsx` pasa a enseñar una fila, la más reciente, rotando entre las 5 últimas cada pocos segundos (sin rotación si el usuario tiene activado "reducir movimiento"). Al lado, el contador del mes y "Ver todo".
- **Página.** Vista nueva `MovimientoView` en el panel:
  - Cabecera "En vivo" con cifras reales del mes: solicitudes, conversaciones y zonas.
  - Filtros "Cerca de mí / Toda España" y por oficio.
  - Lista de tarjetas con el detalle dentro, sin modal.
  - Bloque del plan fijo al hacer scroll en escritorio; abajo, en móvil.
- **Textos de Premium.** "Mira lo que piden de verdad" y "Prioridad en las solicitudes de tu zona", que es lo que ya existe en el reparto. Se corrige el modal actual, que dice "te llega antes".
- **Medición.** Eventos `cta_click` con detalle `movimiento pagina_vista`, `movimiento ver_todo` y `movimiento plan_cta` con el plan de origen, para comparar con la línea base actual (`movimiento vista`, `premium_cta`).

## Lo que queda al constructor (decisiones mías, corregibles)

- La "primera del día entera" para Profesional se decide en el servidor y es la misma para todos.
- Sin cifras inventadas. Si un dato es 0 o no hay, la cifra no se muestra.
- Si la página se queda sin datos, se muestra un estado vacío honesto, nunca filas de ejemplo.
- Antes de construir, maqueta en local con los estilos reales de la app para que Daniel la vea.
