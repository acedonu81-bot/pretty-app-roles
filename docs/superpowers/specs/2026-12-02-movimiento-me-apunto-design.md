# Movimiento reciente: "Me apunto" para Premium

Fecha: 2 dic 2026. Idea de una DJ Premium (Alvany) y decisiones de Daniel en la conversación del 2 dic. Maqueta aprobada en local.

## Por qué

En Movimiento reciente se ven solicitudes reales que ya se han repartido, pero un profesional al que no le llegó no puede hacer nada con ellas. Un "Sí, puedo" no garantiza que al cliente le cuadre (precio, estilo, trato), así que más opciones le vienen bien. Y a Premium le da una ventaja concreta y vendible.

Datos de los últimos 30 días: 8 solicitudes de particular; todas con 2 o menos "Sí, puedo"; el primer "Sí, puedo" llegó en menos de 6 minutos cuando lo hubo. Con esta regla, casi todas acaban abiertas a Premium pasadas 2 horas: es lo buscado.

## Regla (decidida)

Una solicitud de particular está **abierta a Premium** cuando:

1. Han pasado 2 horas desde que se creó.
2. Tiene menos de 5 "Sí, puedo" (estados `disponible`, `confirmed`, `accepted`, `completed`).
3. El evento no ha pasado (fecha `YYYY-MM-DD` de hoy o futura; "Por confirmar" cuenta como no pasado).
4. Quedan plazas: como mucho 3 profesionales apuntados así por solicitud.

Un profesional **puede apuntarse** si además:

5. Es Premium (`movimiento_nivel() = 'premium'`).
6. Su oficio coincide con el de la solicitud.
7. Está en la zona: misma ciudad o a menos de 150 km (mismo radio que el reparto).
8. No la tiene ya (no le llegó en el reparto ni se apuntó antes).

## Qué pasa al apuntarse

Se le crea su fila de la solicitud, igual que si le hubiera llegado en el reparto (estado `pending`, marcada como `via_movimiento`). La ve en Solicitudes y desde ahí dice "Sí, puedo" con su precio "desde", que es obligatorio en solicitudes de particular. El cliente lo recibe en la comparativa que ya existe (`particular-comparativa`). Nada nuevo para el cliente.

## Qué ve cada plan

- **Premium que puede:** etiqueta "Abierta a Premium" y bloque con "Solo N profesional(es) ha(n) dicho que puede(n)" (o "Nadie ha dicho que puede todavía"), botón "Me apunto" y "Quedan N plazas".
- **Premium ya apuntado:** bloque verde "Te has apuntado" y botón "Ver en Solicitudes".
- **Profesional y nivel base, solicitud abierta:** etiqueta y bloque con candado: "Con Premium podrías apuntarte a esta solicitud y a las de tu zona que tengan pocas respuestas" y botón "Sube a Premium · 14,99 €".
- **Premium al que no le toca** (otro oficio, lejos, ya la tiene, sin plazas): nada nuevo.
- Bloque lateral de Premium añade: "Si una solicitud de tu zona tiene pocas respuestas, puedes apuntarte".

## Antiobjetivos

- Que un profesional vea datos del cliente desde Movimiento reciente. La clave que identifica la solicitud es opaca y todo se comprueba en el servidor.
- Que se pase de 3 apuntados por carreras entre dos clics.
- Prometer algo que no pasa: el cliente no recibe nada hasta que el profesional dice que puede con precio.
- Emojis, rayas (— y –), "gratis".

## Medición

`cta_click` con `movimiento apuntarme`, `movimiento apuntarme_ok`, `movimiento apuntarme_premium_cta <nivel>`.
