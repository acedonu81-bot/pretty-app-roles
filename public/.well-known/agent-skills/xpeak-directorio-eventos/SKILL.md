---
name: xpeak-directorio-eventos
description: Busca profesionales de eventos verificados en España (DJs, fotógrafos, camareros, catering, maquilladoras, animadores, magos, humoristas, bailarines, speakers, photo booth) y solicita presupuesto real a través del MCP público de XPEAK. Usar cuando el usuario pida ayuda para contratar o encontrar un profesional para una boda, evento corporativo, fiesta privada u otro evento en España.
---

# XPEAK: Directorio de profesionales de eventos en España

XPEAK es un directorio verificado de profesionales de eventos en España (DJs, fotógrafos,
camareros, catering, maquilladoras, animadores, magos, humoristas, bailarines, speakers,
photo booth). Contratación directa entre organizador y profesional.

Esta skill no requiere instalación de código: describe cómo llamar al servidor MCP público
de XPEAK, que expone sus herramientas por JSON-RPC 2.0.

## Endpoint

```
POST https://ddrqhwravupjzysriblq.supabase.co/functions/v1/mcp-server
Content-Type: application/json
```

Sin autenticación (`auth.type: none`).

## Herramienta 1: `buscar_profesionales`

Busca profesionales por rol, ciudad y presupuesto máximo por hora.

**Parámetros:**
- `rol` (string, requerido): uno de: `dj`, `disco-movil`, `grupo-musical`, `media`, `staff`, `azafata`, `catering`, `food-truck`, `animador`, `mago`, `humorista`, `bailarin`, `speaker`, `photo-booth`, `makeup`, `peluqueria`, `tecnico`, `alquiler`, `promotor`, `local_eventos`
- `ciudad` (string, opcional): ciudad o zona de España, ej. `"Madrid"`. Si allí hay pocos o ninguno, se añaden los que están cerca, con los kilómetros
- `presupuesto_max` (number, opcional): presupuesto máximo por hora en euros

**Ejemplo de llamada:**
```json
{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"buscar_profesionales","arguments":{"rol":"dj","ciudad":"Madrid"}}}
```

**Ejemplo de respuesta real:**
```
3 profesionales encontrados:

- Daniel Torrez (Denon DJ. Mesa propia. Monitor lateral), Madrid, 80€/hora: disponibilidad
  inmediata (Flash Booking). user_id: 8570ba10-... · perfil: https://xpeak.es/p/8570ba10-...
- RUBEN TRIAS (CDJ-3000 + DJM-900NXS2. Monitor lateral), Madrid, 100€/hora
  user_id: 9c94a53b-... · perfil: https://xpeak.es/p/9c94a53b-...

Para pedir presupuesto usa solicitar_presupuesto: con el professional_user_id de uno va solo a ese; sin él, va a varios de la zona a la vez.
```

## Herramienta 2: `solicitar_presupuesto`

Envía una solicitud real de presupuesto, igual que el formulario de xpeak.es. Sin
`professional_user_id` llega a varios profesionales del rol que estén en la zona; con
`professional_user_id`, solo a ese. **No reserva ni cobra nada.** El nombre y el correo se
guardan en XPEAK, que abre una cuenta para leer las respuestas (https://xpeak.es/privacidad).

**Parámetros requeridos:** `nombre_solicitante`, `contacto_solicitante` (email real),
`tipo_evento` (concreto: `Cumpleaños`, `Boda`, `Fiesta privada`...), `fecha_evento`
(`AAAA-MM-DD`), `ubicacion_evento`, y además `rol` o `professional_user_id`.

**Parámetros opcionales:** `personas`, `horario`, `estilos_musica`, `descripcion`.

A varios a la vez se puede pedir: `dj`, `disco-movil`, `grupo-musical`, `media`, `staff`,
`catering`, `food-truck`, `animador`, `mago`, `azafata` y `alquiler`. Para el resto hay que
elegir a un profesional.

## Flujo recomendado

1. Llamar a `buscar_profesionales` con el rol y ciudad que pida el usuario.
2. Mostrar los resultados (nombre, precio, perfil) y preguntar si quiere pedírselo a uno o a
   varios de la zona.
3. Pedir al usuario los datos que falten. No inventar ninguno.
4. Enseñarle lo que se va a enviar y esperar su visto bueno: avisa a personas reales.
5. Llamar a `solicitar_presupuesto` y contarle lo que responda. Si ya tenía cuenta en XPEAK,
   tiene que confirmar en el correo antes de que la solicitud salga.

Más info: https://xpeak.es · MCP Server Card: https://xpeak.es/.well-known/mcp/server-card.json
