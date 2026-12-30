# Invitaciones y extras para eventos: diseño

Fecha: 25 dic 2026. Estado: **aprobado por Daniel el 25 dic 2026, sin lanzar**: se construye en local y no se publica hasta que él lo diga.
Prototipo de referencia (solo aspecto y recorrido, no es código a reutilizar tal cual): `~/xpeak-invitaciones-prototipo/index.html`.

Las decisiones marcadas **[Daniel]** las ha tomado él. Las marcadas **[propuesta]** son mías y puede cambiarlas al revisar.

## 1. Qué es y por qué

Una página propia, `xpeak.es/invitaciones`, donde cualquiera crea la invitación de su fiesta, la manda por WhatsApp y ve quién viene. Encima se venden cuatro extras. Es la primera línea de ingresos de XPEAK que no depende de las suscripciones **[Daniel]**.

Pedir DJ, mago u otro profesional sigue siendo gratis para el cliente y no cambia.

**Va bien si** desconocidos pagan. **Es un fracaso aunque funcione si** baja el número de solicitudes de profesionales, si se filtra el enlace o la foto de una fiesta, o si da trabajo manual en cada venta.

### Fuera de este proyecto
- Bodas como público (mesas, menús, listas de boda) **[Daniel]**. Quien pide DJ de boda ve la oferta igualmente, con el tipo «Otra celebración».
- Venta dentro de las apps de iPhone y Android: Apple puede exigir su propio sistema de pago.
- Suscripciones, marca blanca, invitación por correo o SMS, foto del homenajeado en la portada.
- Archivo de vídeo descargable del resumen. Primero se ve en la web.

## 2. Precios **[Daniel]**

| Clave | Producto | Precio, IVA incluido |
|---|---|---|
| `invitacion` | Invitación | 9,99 € |
| `canciones` | Canciones para el DJ | 3,99 € |
| `album` | Álbum con QR | 5,99 € |
| `dedicatorias` | Libro de dedicatorias | 3,99 € |
| `resumen` | Resumen de la fiesta | 4,99 € |
| (tope) | Pack completo | 19,99 € |

Mismo precio para todos los eventos. Pago único por evento, invitados sin límite.

Reglas:
1. `total = min(19,99, 9,99 + extras)`. Al añadir extras más tarde se cobra `total nuevo - ya pagado`. Nadie pasa de 19,99 € por evento.
2. `resumen` necesita `album`: al elegirlo se añade el álbum, y al quitar el álbum se quita el resumen.
3. Si la diferencia es menor de 0,50 € (mínimo de Stripe) no se cobra y se activa al momento. Caso real: invitación + canciones + álbum son 19,97 €, así que las dedicatorias costarían 0,02 €.
4. Ningún extra sale marcado al pagar. Está prohibido cobrar a consumidores por casillas premarcadas.
5. El cálculo lo hace siempre el servidor, en céntimos. El navegador solo manda qué extras quiere.
6. El pack se anuncia cuando los cuatro extras están a la venta. El tope se aplica desde el primer día.

Queda por venta, aproximadamente, tras IVA (21 %) y Stripe (1,5 % + 0,25 €): 7,86 € de la invitación y 15,97 € del pack, antes de impuestos sobre la renta.

## 3. Formas de construirlo

| | Qué es | Pega |
|---|---|---|
| A | Solo ofrecerla tras publicar una solicitud | 6 solicitudes en diciembre: casi sin ventas |
| **B, elegida [Daniel]** | Página propia abierta a todos, y además ofrecida tras la solicitud | Hay que atraer visitas |
| C | Web y cuentas separadas de XPEAK | Duplica cobros y mantenimiento |

## 4. Recorrido

### 4.1 Portada, `/invitaciones`
Pública, prerenderizada, indexable y en el sitemap. Titular, plantillas, qué resuelve, extras y precios. Botón «Crear mi invitación». Fondo claro: nada de negro en páginas públicas.

### 4.2 Oferta tras la solicitud
Aparece debajo del mensaje de «Enviado» en `ParticularRequestModal` y en `/solicitud-confirmada`, cuando la solicitud **ya está enviada**. Botones «Crear mi invitación» y «Ahora no».
- No sale si es la solicitud de organización completa (`SERVICIO_ORGANIZA`), ni en la app nativa.
- Si queda por confirmar el correo, el aviso de confirmar va primero y la oferta debajo, más discreta.
- En `/solicitud-confirmada`, «Ir a mis mensajes» sigue siendo el botón principal.
- Pasa por `sessionStorage` el tipo de evento, la fecha, la ciudad y el horario si lo hay. La solicitud no pide dirección exacta y la hora es opcional, así que esos dos campos se completan en el creador.
- «Ahora no» la oculta en ese navegador durante 30 días **[propuesta]**.

### 4.3 Creador, `/invitaciones/crear`
Sin registro. Plantilla, tipo, nombre, edad (solo cumpleaños), fecha, hora, lugar, mensaje y si se admiten acompañantes. Vista previa real: al lado en ordenador, con el botón «Ver» en móvil. El borrador vive en `localStorage`; al servidor no llega nada hasta pagar.

Tipos: Cumpleaños, Aniversario, Comunión, Bautizo, Graduación, Despedida, Fiesta privada, Evento de empresa y Otra celebración.

Límites: nombre 28 caracteres, lugar 90, mensaje 300, acompañantes de 0 a 5 por respuesta, fecha futura y a menos de 2 años.

### 4.4 Pago, `/invitaciones/pago`
Elige extras, ve el total, escribe su correo y acepta que se active ya, perdiendo los 14 días de desistimiento. Va a Stripe Checkout, solo tarjeta, como las suscripciones.
- Al volver (`/invitaciones/listo`) el servidor comprueba la sesión en Stripe, no se fía de la dirección. Si está pagada, entra directo a su panel.
- Si cancela, vuelve al pago con todo como lo dejó.
- Recibe un correo con el enlace a su panel y las condiciones aceptadas.

### 4.5 Panel del organizador, `/mis-invitaciones`
Se entra con el **enlace firmado del correo**, sin contraseña (de 13 cuentas de particulares, solo 6 han entrado alguna vez). Si lo pierde, escribe su correo y se le reenvía; la respuesta es la misma exista o no.

Si tiene cuenta de XPEAK con ese mismo correo verificado, un acceso «Mis invitaciones» en el menú de su panel le lleva aquí ya identificado. No se crean cuentas nuevas por comprar.

Contiene: cuántos vienen, quién sí y quién no, enviar y recordar por WhatsApp, copiar enlace, editar, descargar CSV, quitar una respuesta, desactivar o reactivar, borrar para siempre, y los extras comprados o por añadir.

### 4.6 Lo que ve el invitado, `/i/<codigo>`
Portada animada, mensaje, cuenta atrás, mapa, calendario, «Sí, voy» y «No puedo ir», y las secciones de los extras comprados. Sin registro. Puede cambiar su respuesta desde el mismo navegador. Pie discreto: «Invitación creada en XPEAK».

Si está desactivada, borrada o no existe, el mensaje es el mismo: «Esta invitación ya no está disponible».

## 5. Extras

**Canciones.** El invitado pide y vota (un voto por navegador y canción); las repetidas suman voto. El organizador tiene un enlace de solo lectura para mandárselo a su DJ, sea o no de XPEAK. Esa página lleva una invitación discreta a crear perfil, sin decir «gratis».

**Dedicatorias.** Nombre y texto de hasta 200 caracteres. El organizador puede quitar cualquiera. Los invitados no ven las de los demás hasta que se publica el libro o el resumen **[propuesta]**.

**Álbum.** Lo llenan los invitados con su móvil a través del QR o del enlace. XPEAK no aporta fotos.
- Tope por fiesta: 500 fotos y 30 clips de 20 segundos y 25 MB **[propuesta]**. Como mucho, alrededor de 1 GB.
- Las fotos se reducen en el móvil antes de subir (1600 px de lado mayor), lo que además borra la ubicación guardada en ellas.
- El organizador puede quitar, cerrar las subidas y descargarlo todo. QR en PDF listo para imprimir.
- Cualquiera puede pulsar «Quitar esta foto»: se oculta al momento y decide el organizador.

**Resumen.** Pase vertical hecho en el navegador con la portada, cuántos fuisteis, fotos y clips, dedicatorias, la canción más votada y el cierre. El organizador quita y ordena antes de publicarlo. Sin coste de generar vídeo. Música: una selección corta con licencia que permita este uso, con su crédito; si no hay ninguna clara, sale sin música.

## 6. Plantillas

Diez al salir **[Daniel]**: Sobre lacrado, Cabina, Globos, Cartel, Verbena, Tarta, Piscina, Embarque, Marquesina y Arcade. Se irán sumando.

Añadir una debe ser crear **un archivo** (nombre, colores, tipografías, portada) y registrarlo, sin tocar pago, panel ni base de datos. Cada una carga solo sus tipografías, servidas desde XPEAK.

Exigencias: nombres de hasta 28 caracteres sin cortarse, contraste AA, respeto de «reducir movimiento», y ningún personaje ni marca ajena (en el prototipo hubo que cambiar un muñeco del Arcade que recordaba a Mario). Iconos de línea, sin emojis.

## 7. Arquitectura

### 7.1 Dos partes en la web
1. **Venta**: `/invitaciones`, `/crear`, `/pago` y `/listo`. Páginas normales de la app, en trozos cargados aparte.
2. **Privada**: `/i/*` y `/mis-invitaciones`. **Entrada propia de Vite (`invitacion.html`), sin Google, Meta, GTM ni aviso de cookies.** `index.html` carga esos rastreadores en todas las páginas y les mandaría la dirección, que aquí es la llave de una fiesta. Además pesa menos y abre antes dentro de WhatsApp.

`/invitaciones/listo` quita sus parámetros de la barra de direcciones antes de cargar nada más; el identificador de sesión de Stripe solo sirve para entrar durante 1 hora desde el pago.

La parte privada lleva `X-Robots-Tag: noindex, nofollow`, `Referrer-Policy: no-referrer` y `Cache-Control: no-store`. No se bloquea en `robots.txt`, porque entonces Google no vería el noindex. Queda fuera del sitemap.

**Vista previa de WhatsApp:** `api/invitacion.js` responde a `/i/<codigo>` con ese HTML y el título («Lucía cumple 40»), la fecha y una imagen fija por plantilla. Sin lugar ni lista. `vercel.json` manda ahí `/i/*` antes de la regla final de 404.

### 7.2 Base de datos
Todas las tablas con RLS activado, **sin políticas y sin permisos para `anon` ni `authenticated`**. Solo entran las funciones de servidor.

- `servicios_evento`: clave, nombre, precio en céntimos, qué requiere, a la venta sí/no. Única fuente de precios.
- `invitaciones`: código, correo, origen, estado (`borrador`, `activa`, `desactivada`), plantilla, datos del evento, versión de acceso, visitas, fecha de borrado.
- `compras_evento`: invitación, conceptos, importe, estado (`pendiente`, `pagada`, `caducada`, `devuelta`), sesión y pago de Stripe (únicos), fecha del consentimiento. Como mucho una `pendiente` por invitación.
- `invitacion_respuestas`, `invitacion_canciones`, `invitacion_votos`, `invitacion_dedicatorias`, `invitacion_archivos`: cuelgan de la invitación y se borran con ella.

Los extras activos se calculan de las compras pagadas; no se guardan en otro sitio. Al borrar una invitación, su compra se conserva sin correo ni datos de la fiesta, por obligación contable.

El código del enlace son 128 bits aleatorios (22 caracteres).

**Un servicio futuro** es una fila en `servicios_evento`, su tabla si la necesita y su sección en la invitación. No toca el pago.

### 7.3 Funciones de servidor
- `invitacion-compra`: valida, calcula, crea el borrador y la sesión de Stripe. También comprueba la vuelta del pago.
- `invitacion-publica`: leer la invitación, responder, canciones, votos, dedicatorias, permiso para subir y «quitar esta foto».
- `invitacion-panel`: todo lo del organizador. Exige enlace firmado o sesión con el correo verificado.
- `invitacion-limpieza`: tarea diaria con `x-internal-secret`.

La firma del panel usa una clave derivada propia, como las de `_shared/accesoParticular.ts`. Va en el fragmento (`#t=`), se guarda en el navegador y se quita de la barra. Cambiar `version de acceso` anula los enlaces anteriores.

### 7.4 Cobro
`stripe-webhook` atiende además `checkout.session.completed`, `checkout.session.expired` y `charge.refunded`, solo si llevan `tipo = evento`. El camino de las suscripciones no se modifica.
- **Sin duplicados:** se aprovecha `stripe_eventos`, los identificadores únicos y un cambio de estado condicionado. El aviso y la vuelta del cliente llaman a la misma activación; hacerlo dos veces no cambia nada.
- **Orden a prueba de fallos:** la compra se activa antes de dar el evento por procesado, para que un fallo a medias se reintente.
- **Doble toque:** si hay una sesión pendiente con los mismos extras, se reutiliza. Si cambiaron, se anula la anterior; si no se puede anular porque ya está pagada, se activa esa.
- **Comprobación del importe:** se activa solo si lo cobrado coincide con la compra y está en euros.
- **Devolución completa:** quita esos extras; si es la de la invitación, se desactiva. Una parcial solo queda anotada. La devolución la hace Daniel en Stripe.
- `admin-cobros` lista todos los cobros de Stripe: hay que separar estos para que no se sumen a las suscripciones.
- Interruptor propio `INVITACIONES_ACTIVAS`: apagado, no se vende nada nuevo, pero lo ya pagado sigue funcionando.

### 7.5 Archivos
Bucket privado `fiestas`. Se sube con permiso de un solo uso tras comprobar cupo, tipo y tamaño, y se ve con enlaces que caducan en 1 hora. El filtro de imágenes por IA (`scan_image_contact`) solo mira `audio-sessions` y `portfolios`: **no hay que añadir `fiestas`**. El borrado se hace por la API de Storage, porque la base de datos impide borrar esas filas directamente.

### 7.6 Correos
Tres tipos nuevos en `send-email`: invitación lista, recuperar enlace y aviso de borrado. Nunca se escribe a los invitados, ni se persigue a quien no terminó de pagar.

## 8. Privacidad y abuso

- La página del invitado no enseña quién más viene ni datos de contacto del organizador.
- **Borrado:** 30 días después de la fiesta, o 90 si hay álbum, dedicatorias o resumen, con aviso por correo 14 y 3 días antes. Los borradores sin pagar, a los 7 días.
- **Menores:** antes de subir, quien sube confirma que tiene permiso para compartir la foto y, si salen menores, el de sus padres o tutores. El creador recomienda usar solo el nombre de pila.
- **Spam:** campo trampa, tiempo mínimo de relleno y topes por invitación (300 respuestas, 200 canciones, 300 dedicatorias) y por origen (10 envíos cada 10 minutos). El origen es un resumen cifrado de la IP que cambia cada día y se borra a las 24 h. Sin captcha: ha dado problemas y en WhatsApp molestaría más.
- Todo texto se limpia en el servidor y se pinta escapado. El CSV neutraliza fórmulas.
- **Textos legales:** condiciones de compra propias y ampliación de privacidad (invitados, fotos, plazos). Los tiene que revisar la gestoría o un abogado antes de cobrar, incluida la función de desistimiento que la UE exige en contratos a distancia desde junio de 2026.

## 9. Métricas

Evento nuevo `invitacion_paso`, que hay que **añadir a la lista cerrada de `log_analytics_event`** o se descartaría en silencio. Detalles: `oferta_vista`, `ahora_no`, `empieza`, `llega_pago`, `compartida`, `abierta` y `responde`. En la parte privada la ruta se guarda siempre como `/i`, sin código.

Las ventas y la facturación salen de `compras_evento`, no de la analítica. Vista «Invitaciones» en Admin: embudo, conversión, facturación por producto, devoluciones, invitaciones compartidas, visitas y confirmaciones, sin contar las pruebas internas.

## 10. Costes

- Fijo nuevo: ninguno previsto. Se usan Supabase, Vercel y Stripe actuales.
- Variable: comisión de Stripe y, con álbum, hasta 1 GB por fiesta durante unos 90 días. Hoy hay 2 GB guardados en total. Supabase cobra 0,021 $ por GB al mes y 0,09 $ por GB descargado por encima de lo incluido. **Confirmar el plan contratado antes de la fase 4.**
- Mantenimiento: devoluciones y dudas por correo.

## 11. Ficha XDS

Puntuación 70,6: «validar con prototipo». Confianza 4, problema 4 y valor 4 (los tres pendientes de evidencia), dominó 4, diferenciación 2, demanda 1, oferta 5, timing 3, escalabilidad 5, comunidad 3, monetización 5, desarrollo 3, riesgo 3.

**Qué la rompe:** nadie paga habiendo opciones gratis (Amoinvitar lo es hasta 20 invitados). **Mitigación:** publicar por fases y mirar las ventas reales antes de cada una.

Un 70,6 no da para «construir ya» según el XDS. La fase 1 es esa validación, con pagos de verdad.

## 12. Fases

Cada una se publica sola, con el visto bueno de Daniel en local.

1. **Invitación con pago.** Portada, 10 plantillas, creador, pago, panel, invitado, oferta tras la solicitud, métricas, borrado y textos legales.
2. **Canciones para el DJ.**
3. **Dedicatorias.**
4. **Álbum con QR.**
5. **Resumen, y se anuncia el pack.**

**Punto de control [propuesta]:** al llegar a 200 personas que empiezan una invitación, si han comprado menos de 4, se para y se revisa precio y oferta antes de seguir. La fase 4, la que añade coste y riesgo, no empieza hasta 10 ventas a desconocidos.

## 13. Se da por terminada la fase 1 cuando

- Pagar en modo de prueba activa la invitación; cancelar no. El mismo aviso de Stripe dos veces deja una sola compra.
- Con la clave pública de Supabase no se lee ninguna de las tablas nuevas.
- El enlace de una fiesta no abre el panel de otra, y un enlace anulado deja de valer.
- `/i/<codigo>` no hace ninguna petición a Google ni Meta, responde noindex y enseña bien su vista previa en WhatsApp.
- Funciona en iPhone y Android, también dentro de WhatsApp, y a 360 px de ancho.
- Los avisos de suscripciones y el envío de solicitudes siguen pasando todas sus pruebas.
- Un cobro real de Daniel, devuelto después, recorre el camino completo.

## 14. Lo que tendrá que hacer Daniel

- Activar en Stripe los tres avisos nuevos del webhook.
- Pasar los textos legales a la gestoría.
- Hacer la compra real de prueba.

## 15. Queda a criterio de quien construya

Nombres internos, reparto de componentes, cómo generar el PDF del QR y la descarga del álbum, y cómo `api/invitacion.js` obtiene el HTML. Respetando siempre que nada toque el formulario de solicitudes más allá de la oferta de 4.2.
