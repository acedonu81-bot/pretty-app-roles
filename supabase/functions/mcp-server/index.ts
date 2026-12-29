import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { coordenadas } from '../_shared/coordenadas.ts';
import { elegirParaBusqueda, esTodaEspana } from '../_shared/mcpBusqueda.ts';
import { claveLugar } from '../_shared/repartoCercania.ts';
import { responderProtocolo } from '../_shared/mcpProtocolo.ts';
import { esRevision, origenIA, paraLog, prepararSolicitud, ROLES_REPARTIBLES, TEXTO_REVISION, textoSolicitud } from '../_shared/mcpSolicitud.ts';
import { ESTILOS_VALIDOS } from '../_shared/musicaSolicitud.ts';
import { textoSeguro } from '../_shared/textoSeguro.ts';

/**
 * MCP server de XPEAK — expone el directorio de profesionales de eventos
 * a agentes de IA (Claude, ChatGPT, Perplexity...) vía el Model Context
 * Protocol (JSON-RPC 2.0 sobre HTTP). Tres herramientas:
 *   - buscar_profesionales: lectura pública, sin fricción.
 *   - consultar_precio_medio: promedio en vivo sobre profiles.hourly_rate,
 *     sin dataset propio — cubre el patrón de búsqueda "cuánto cuesta un
 *     DJ en Madrid" directamente vía tool-use (auditoría GEO 22 sep 2026).
 *   - solicitar_presupuesto: desde el 28 dic 2026 entra por particular-solicitud,
 *     la misma función que el formulario de la web: a varios profesionales de
 *     la zona o a uno en concreto, con sus límites, su comprobación del correo
 *     y sus avisos. Antes hacía un insert propio que solo iba a uno.
 *
 * Cada llamada queda registrada en mcp_query_log — es el activo de
 * retroalimentación: qué pregunta la gente vía IA, si eso convierte. Sin el
 * nombre, el correo ni el mensaje de quien pide (ver paraLog).
 */

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, mcp-session-id, x-xpeak-voz',
};

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

// Misma lista que KNOWN_ROLES en src/pages/Auth.tsx (fuente de verdad del
// signup) — las edge functions no comparten build con el frontend, así que
// se duplica a mano. Si se añade un rol nuevo al signup y no aquí, el MCP
// responde "rol no reconocido" a profesionales que sí existen (bug real
// encontrado en la auditoría del 10 sep 2026).
const KNOWN_ROLES = ['dj', 'grupo-musical', 'media', 'makeup', 'peluqueria', 'staff', 'azafata', 'promotor', 'empresario', 'catering', 'mago', 'humorista', 'animador', 'bailarin', 'speaker', 'photo-booth', 'food-truck', 'disco-movil', 'tecnico', 'alquiler', 'local_eventos'];

// Alias de rol — misma fuente que ROLE_ALIASES en src/lib/constants.ts.
// Sin esto, buscar_profesionales con rol="staff" no encontraba a quien está
// guardado en BD como "camarero" (y viceversa para makeup/peluqueria).
const ROLE_ALIASES: Record<string, string[]> = {
  staff: ['staff', 'camarero'],
  makeup: ['makeup', 'peluqueria'],
};
const expandRole = (dbRole: string): string[] => ROLE_ALIASES[dbRole] ?? [dbRole];

const TOOLS = [
  {
    name: 'buscar_profesionales',
    title: 'Buscar profesionales de eventos en XPEAK',
    description: 'Busca profesionales de eventos en XPEAK (DJs, fotógrafos, staff, catering, animación, etc.) por rol, ciudad y presupuesto. Devuelve perfiles reales con su precio por hora, si lo tienen publicado, y si tienen disponibilidad inmediata (Flash Booking). Si en la ciudad hay pocos o ninguno, añade los que están cerca y dice a cuántos kilómetros.',
    annotations: {
      title: 'Buscar profesionales de eventos en XPEAK',
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        rol: { type: 'string', description: `Tipo de profesional buscado. Uno de: ${KNOWN_ROLES.join(', ')}` },
        ciudad: { type: 'string', description: 'Ciudad o zona de España donde se necesita el profesional (ej. "Madrid", "Valencia")' },
        presupuesto_max: { type: 'number', description: 'Presupuesto máximo por hora en euros, opcional' },
      },
      required: ['rol'],
    },
  },
  {
    name: 'solicitar_presupuesto',
    title: 'Pedir presupuesto a profesionales de XPEAK',
    description: 'Envía una solicitud real de presupuesto, igual que el formulario de xpeak.es. Sin professional_user_id llega a varios profesionales del rol que estén en la zona; con professional_user_id, solo a ese. No reserva ni cobra nada. Antes de usarla, enseña al usuario los datos que se van a enviar y espera su visto bueno: avisa a personas reales y no se puede deshacer. Su nombre y su correo se guardan en XPEAK, que le abre una cuenta para leer las respuestas (https://xpeak.es/privacidad).',
    annotations: {
      title: 'Pedir presupuesto a profesionales de XPEAK',
      readOnlyHint: false,
      // Manda correos a personas reales y no se puede deshacer.
      destructiveHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        rol: { type: 'string', description: `Tipo de profesional que se busca. Para pedir a varios a la vez, uno de: ${ROLES_REPARTIBLES.join(', ')}. Mándalo también si se manda professional_user_id.` },
        professional_user_id: { type: 'string', description: 'Opcional. user_id de un profesional obtenido de buscar_profesionales, solo si el usuario quiere pedírselo a ese en concreto.' },
        nombre_solicitante: { type: 'string', description: 'Nombre real de la persona que pide el presupuesto' },
        contacto_solicitante: { type: 'string', description: 'Email real de esa persona: ahí le llegan las respuestas' },
        tipo_evento: { type: 'string', description: 'Tipo de evento, concreto: Cumpleaños, Fiesta privada, Boda, Comunión, Bautizo, Despedida, Aniversario, Navidad / Nochevieja, Cena de empresa...' },
        fecha_evento: { type: 'string', description: 'Fecha del evento como AAAA-MM-DD, por ejemplo 2027-03-14' },
        ubicacion_evento: { type: 'string', description: 'Ciudad o pueblo del evento' },
        personas: { type: 'string', description: 'Opcional. Cuántas personas van, aproximado' },
        horario: { type: 'string', description: 'Opcional. Horario aproximado, por ejemplo "21:00 a 02:00"' },
        estilos_musica: { type: 'array', items: { type: 'string', enum: ESTILOS_VALIDOS }, description: 'Opcional, para DJ, disco móvil o música en directo. Hasta 3 estilos.' },
        descripcion: { type: 'string', description: 'Opcional. Otros detalles que quiera contar. Sin teléfonos ni correos.' },
      },
      required: ['nombre_solicitante', 'contacto_solicitante', 'tipo_evento', 'fecha_evento', 'ubicacion_evento'],
    },
  },
  {
    name: 'consultar_precio_medio',
    title: 'Consultar precio medio de un profesional de eventos en XPEAK',
    description: 'Calcula en vivo el precio medio por hora de un tipo de profesional (opcionalmente filtrado por ciudad), a partir de los perfiles reales publicados en XPEAK. Devuelve también el mínimo, el máximo y el tamaño de la muestra, con pocos perfiles el dato es orientativo, no una media de mercado.',
    annotations: {
      title: 'Consultar precio medio de un profesional de eventos en XPEAK',
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        rol: { type: 'string', description: `Tipo de profesional. Uno de: ${KNOWN_ROLES.join(', ')}` },
        ciudad: { type: 'string', description: 'Ciudad o zona de España, opcional. Sin ciudad, calcula sobre toda España.' },
      },
      required: ['rol'],
    },
  },
];

// El asistente de voz sigue con la solicitud a un solo profesional para la que
// se configuró: no cambia nada hasta que se actualicen sus instrucciones.
const SOLICITAR_VOZ = {
  name: 'solicitar_presupuesto',
  title: 'Solicitar presupuesto a un profesional de XPEAK',
  description: 'Crea una solicitud real de presupuesto ("Flash Booking") a un profesional concreto de XPEAK. El profesional recibe la solicitud por email y contacta directamente al organizador: esto NO reserva ni cobra nada automáticamente, solo inicia el contacto, igual que el botón "Solicitar presupuesto" de la web.',
  annotations: {
    title: 'Solicitar presupuesto a un profesional de XPEAK',
    readOnlyHint: false,
    destructiveHint: false,
    openWorldHint: true,
  },
  inputSchema: {
    type: 'object',
    properties: {
      professional_user_id: { type: 'string', description: 'user_id del profesional elegido, obtenido de buscar_profesionales' },
      professional_name: { type: 'string', description: 'Nombre del profesional, obtenido de buscar_profesionales' },
      professional_role: { type: 'string', description: 'Rol del profesional, obtenido de buscar_profesionales' },
      nombre_solicitante: { type: 'string', description: 'Nombre de la persona u organización que pide el presupuesto' },
      contacto_solicitante: { type: 'string', description: 'Email o teléfono real donde el profesional puede contactar al solicitante' },
      fecha_evento: { type: 'string', description: 'Fecha del evento (formato libre, ej. "2026-09-12" o "próximo sábado")' },
      ubicacion_evento: { type: 'string', description: 'Ciudad o lugar del evento' },
      descripcion: { type: 'string', description: 'Detalles adicionales del evento (tipo, horas, público esperado...)' },
      pagina_origen: { type: 'string', description: 'Opcional. Página de xpeak.es desde la que se hace la solicitud, si se conoce.' },
    },
    required: ['professional_user_id', 'professional_name', 'professional_role', 'nombre_solicitante', 'contacto_solicitante', 'fecha_evento'],
  },
};
const TOOLS_VOZ = TOOLS.map(t => t.name === 'solicitar_presupuesto' ? SOLICITAR_VOZ : t);

// --- Asistente de voz de XPEAK (ElevenLabs, piloto 4 dic 2026) ----------
// El agente de voz llama a este mismo servidor con la cabecera
// x-xpeak-voz = VOZ_AGENT_SECRET (solo cabecera, nunca en la URL). Sin la clave correcta se trata
// como cualquier otro agente de IA: nadie puede hacerse pasar por el
// asistente para mandar avisos a Daniel ni saltarse el límite por IP.
const VOZ_SECRET = Deno.env.get('VOZ_AGENT_SECRET') ?? '';
const ROL_LEGIBLE: Record<string, string> = {
  mago: 'mago', animador: 'animador', dj: 'DJ', bailarin: 'bailarín', humorista: 'humorista',
  'disco-movil': 'disco móvil', 'photo-booth': 'photo booth', catering: 'catering', 'food-truck': 'food truck',
};

function esAgenteVoz(req: Request): boolean {
  if (!VOZ_SECRET) return false;
  const k = req.headers.get('x-xpeak-voz') ?? '';
  // Comparación en tiempo constante.
  const a = new TextEncoder().encode(k);
  const b = new TextEncoder().encode(VOZ_SECRET);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

// Las claves que empiezan por "_" son internas (p. ej. _origen): nunca se
// aceptan del llamante, o cualquiera podría falsear el origen en el log.
function argsLimpios(raw: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (!k.startsWith('_')) out[k] = v;
    }
  }
  return out;
}

// Avisos en directo a todos los admins (push web/iOS vía send-push). Se
// autentica con INTERNAL_SECRET, igual que bolo-reminder-24h: con solo la
// clave de servicio send-push devolvía 401 (visto el 4 dic 2026). Se espera
// a que salga: en una edge function un fetch suelto puede cortarse al
// devolver la respuesta.
async function avisarAdmin(title: string, body: string, url = 'https://xpeak.es/dashboard') {
  try {
    const { data: admins } = await supabase.from('user_roles').select('user_id').eq('role', 'admin');
    const tag = `agente-voz-${Date.now()}`;
    await Promise.all((admins ?? []).map((a: { user_id: string }) =>
      fetch(`${SUPABASE_URL}/functions/v1/send-push`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
          'x-internal-secret': Deno.env.get('INTERNAL_SECRET') ?? '',
        },
        body: JSON.stringify({ user_id: a.user_id, title, body, url, tag }),
      }).then((r) => { if (!r.ok) console.warn('[mcp-server] send-push', r.status); })
        .catch((err: unknown) => console.warn('[mcp-server] aviso admin falló:', err))));
  } catch (err) {
    console.warn('[mcp-server] aviso admin falló:', err);
  }
}

// Un aviso de "alguien está hablando" por conversación. ElevenLabs no
// siempre reenvía mcp-session-id, así que además se limita a uno cada 5 min.
async function avisarConversacionVoz(sessionId: string, rol: string, ciudad: string) {
  const desde = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  const { count } = await supabase.from('mcp_query_log')
    .select('id', { count: 'exact', head: true })
    .eq('raw_params->>_origen', 'agente-voz')
    .gte('created_at', desde);
  const { count: deSesion } = await supabase.from('mcp_query_log')
    .select('id', { count: 'exact', head: true })
    .eq('session_id', sessionId);
  if ((count ?? 0) > 0 || (deSesion ?? 0) > 0) return;
  const que = ROL_LEGIBLE[rol] ?? rol;
  await avisarAdmin('Alguien habla con el asistente de voz', `Busca ${que}${ciudad ? ` en ${ciudad}` : ''}. Mira la conversación en ElevenLabs.`,
    'https://elevenlabs.io/app/agents/history');
}

async function logQuery(entry: {
  session_id?: string; action: string; role_requested?: string; city_requested?: string;
  budget_requested?: number; result_count?: number; raw_params: Record<string, unknown>;
}) {
  try {
    await supabase.from('mcp_query_log').insert({ ...entry, raw_params: paraLog(entry.raw_params) });
  } catch (err) {
    console.warn('[mcp-server] log failed (non-fatal):', err);
  }
}

// Coordenadas para buscar por cercanía. El sitio que escribe el agente solo se
// busca en el mapa si no se han buscado ya muchos nuevos: por IP y, como la IP
// se puede falsear, también en total. Los intentos rechazados no cuentan: si
// contaran, uno solo insistiendo dejaría el mapa cerrado para todos. Con el tope
// lleno la búsqueda sigue funcionando con los lugares ya guardados.
async function mapaPara(ciudad: string, pros: { zone: string | null; city_ref: string | null }[], ip: string) {
  if (esTodaEspana(ciudad)) return new Map();
  const lugares = [ciudad, ...pros.flatMap(p => [p.zone, p.city_ref])];
  const guardadas = await coordenadas(supabase, lugares, false);
  if (guardadas.has(claveLugar(ciudad))
    || await isRateLimited(ip, 'mcp-mapa', 20, false)
    || await isRateLimited('global', 'mcp-mapa-global', 40, false)) return guardadas;
  return await coordenadas(supabase, lugares);
}

async function buscarProfesionales(args: Record<string, unknown>, sessionId: string, ip: string, voz = false) {
  const rol = typeof args.rol === 'string' ? args.rol.toLowerCase().trim() : '';
  const ciudad = typeof args.ciudad === 'string' ? args.ciudad.trim().slice(0, 80) : '';
  if (voz) await avisarConversacionVoz(sessionId, rol, ciudad);
  const presupuestoMax = typeof args.presupuesto_max === 'number' ? args.presupuesto_max : null;

  if (!rol || !KNOWN_ROLES.includes(rol)) {
    return { content: [{ type: 'text', text: `Rol no reconocido. Roles válidos: ${KNOWN_ROLES.join(', ')}` }], isError: true };
  }

  let query = supabase.from('profiles')
    .select('user_id, display_name, role, specialty, zone, city_ref, region, hourly_rate, is_flash_active, is_verified')
    .in('role', expandRole(rol))
    // Un profesional que se ocultó del directorio (is_public=false) no debe
    // aparecer tampoco vía agentes de IA — mismo filtro que fetchDirectorioProfiles
    // en DirectorioPublico.tsx. Bug real encontrado el 10 sep 2026: el MCP
    // exponía y permitía "reservar" un perfil que su dueño había ocultado.
    .eq('is_public', true)
    .limit(1000);

  if (presupuestoMax) query = query.lte('hourly_rate', presupuestoMax);

  const { data: todos, error } = await query;
  const data = elegirParaBusqueda(todos ?? [], ciudad, await mapaPara(ciudad, todos ?? [], ip), 10);

  await logQuery({
    session_id: sessionId, action: 'buscar_profesionales',
    role_requested: rol, city_requested: ciudad || undefined,
    budget_requested: presupuestoMax ?? undefined,
    result_count: data.length, raw_params: args,
  });

  if (error) {
    return { content: [{ type: 'text', text: 'Error buscando profesionales. Inténtalo de nuevo.' }], isError: true };
  }
  if (data.length === 0) {
    return { content: [{ type: 'text', text: `No se encontraron profesionales de tipo "${rol}"${ciudad ? ` en "${ciudad}" ni cerca` : ''}. Prueba con otra ciudad o amplía el presupuesto.` }] };
  }

  const sitio = textoSeguro(ciudad, 60);
  const resumen = data.map(({ p, km }) =>
    `- ${textoSeguro(p.display_name, 60)} (${textoSeguro(p.specialty || p.role, 90)}): ${textoSeguro(p.zone, 40)}${km === null ? '' : `, a unos ${km} km de ${sitio}`} · ${Number(p.hourly_rate) > 0 ? `${p.hourly_rate}€/hora` : 'precio a consultar (no lo tiene publicado)'}` +
    `${p.is_flash_active ? ' · disponibilidad inmediata (Flash Booking)' : ''}` +
    `${p.is_verified ? ' · verificado' : ''}: user_id: ${p.user_id}` +
    ` · perfil: https://xpeak.es/p/${p.user_id}`
  ).join('\n');
  const deCerca = data.every(x => x.km !== null) ? `En ${sitio} no hay ninguno, pero estos están cerca. ` : '';
  const siguiente = voz
    ? 'Para solicitar presupuesto a uno, usa la herramienta solicitar_presupuesto con su professional_user_id.'
    : `Para pedir presupuesto usa solicitar_presupuesto: con el professional_user_id de uno va solo a ese${ROLES_REPARTIBLES.includes(rol) ? '; sin él, va a varios de la zona a la vez' : ''}.`;

  return { content: [{ type: 'text', text: `${deCerca}${data.length === 1 ? '1 profesional encontrado' : `${data.length} profesionales encontrados`}:\n\n${resumen}\n\n${siguiente}` }] };
}

async function consultarPrecioMedio(args: Record<string, unknown>, sessionId: string, ip: string) {
  const rol = typeof args.rol === 'string' ? args.rol.toLowerCase().trim() : '';
  const ciudad = typeof args.ciudad === 'string' ? args.ciudad.trim().slice(0, 80) : '';

  if (!rol || !KNOWN_ROLES.includes(rol)) {
    return { content: [{ type: 'text', text: `Rol no reconocido. Roles válidos: ${KNOWN_ROLES.join(', ')}` }], isError: true };
  }

  const { data: todos, error } = await supabase.from('profiles')
    .select('hourly_rate, zone, city_ref, region')
    .in('role', expandRole(rol))
    .eq('is_public', true)
    .not('hourly_rate', 'is', null)
    .gt('hourly_rate', 0)
    .limit(1000);

  // Con alguno en la ciudad, la media es solo de la ciudad; si no hay ninguno,
  // de los que están cerca.
  const elegidos = elegirParaBusqueda(todos ?? [], ciudad, await mapaPara(ciudad, todos ?? [], ip), 1000);
  const deCerca = elegidos.length > 0 && elegidos.every(x => x.km !== null);
  const data = elegidos.filter(x => deCerca || x.km === null).map(x => x.p);

  await logQuery({
    session_id: sessionId, action: 'consultar_precio_medio',
    role_requested: rol, city_requested: ciudad || undefined,
    result_count: data.length, raw_params: args,
  });

  if (error) {
    return { content: [{ type: 'text', text: 'Error consultando precios. Inténtalo de nuevo.' }], isError: true };
  }
  if (data.length === 0) {
    return { content: [{ type: 'text', text: `No hay perfiles de tipo "${rol}"${ciudad ? ` en "${ciudad}"` : ''} con tarifa publicada. Prueba sin ciudad o con otro rol.` }] };
  }

  const rates = data.map(p => p.hourly_rate as number);
  const avg = Math.round(rates.reduce((s, r) => s + r, 0) / rates.length);
  const min = Math.min(...rates);
  const max = Math.max(...rates);
  const muestraPequena = rates.length < 3;

  const texto = `Precio medio de "${rol}"${ciudad ? ` ${deCerca ? 'cerca de' : 'en'} "${ciudad}"` : ' en España'}: ${avg}€/hora ` +
    `(rango ${min}€-${max}€/hora, calculado sobre ${rates.length} perfil${rates.length === 1 ? '' : 'es'} publicado${rates.length === 1 ? '' : 's'} en XPEAK).` +
    (muestraPequena ? ' Aviso: con menos de 3 perfiles la muestra es pequeña, trátalo como orientativo, no como precio de mercado.' : '');

  return { content: [{ type: 'text', text: texto }] };
}

// Por la misma puerta que el formulario de la web (particular-solicitud).
async function solicitarPresupuesto(args: Record<string, unknown>, sessionId: string, origen: string) {
  const pedido = prepararSolicitud(args, origen);
  if (!pedido.ok) return { content: [{ type: 'text', text: pedido.error }], isError: true };

  // particular-solicitud solo mira que esté aprobado. Aquí además tiene que ser
  // visible: quien se ocultó del directorio no recibe solicitudes de una IA. Se
  // mira el mismo perfil que usará profesionalDirecto (aprobado y principal).
  if (pedido.body.profesional_id) {
    const { data: perfil } = await supabase.from('profiles').select('is_public')
      .eq('user_id', pedido.body.profesional_id).eq('validation_status', 'approved')
      .order('is_primary', { ascending: false }).limit(1);
    if (!perfil?.[0]?.is_public) {
      return { content: [{ type: 'text', text: 'Ese profesional no existe o no está visible en XPEAK. Vuelve a buscar con buscar_profesionales.' }], isError: true };
    }
  }

  // Con el correo de revisión no sale nada: ni solicitud, ni cuenta, ni correos.
  if (esRevision(pedido.body.email)) {
    await logQuery({
      session_id: sessionId, action: 'solicitar_presupuesto_revision',
      role_requested: typeof args.rol === 'string' ? args.rol.slice(0, 40) : undefined,
      city_requested: pedido.body.location.slice(0, 80), raw_params: args,
    });
    return { content: [{ type: 'text', text: TEXTO_REVISION }], isError: false };
  }

  const res = await fetch(`${SUPABASE_URL}/functions/v1/particular-solicitud`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${SERVICE_ROLE_KEY}` },
    body: JSON.stringify(pedido.body),
  });
  const { text, isError } = textoSolicitud(res.status, await res.json().catch(() => null));

  await logQuery({
    session_id: sessionId, action: isError ? 'solicitar_presupuesto_error' : 'solicitar_presupuesto',
    role_requested: typeof args.rol === 'string' ? args.rol.slice(0, 40) : undefined,
    city_requested: pedido.body.location.slice(0, 80), raw_params: args,
  });
  return { content: [{ type: 'text', text }], isError };
}

// Asistente de voz: la solicitud a un solo profesional de siempre.
async function solicitarPorVoz(args: Record<string, unknown>, sessionId: string) {
  const required = ['professional_user_id', 'professional_name', 'professional_role', 'nombre_solicitante', 'contacto_solicitante', 'fecha_evento'];
  for (const key of required) {
    if (!args[key] || typeof args[key] !== 'string' || !(args[key] as string).trim()) {
      return { content: [{ type: 'text', text: `Falta el campo requerido: ${key}` }], isError: true };
    }
  }

  // El MCP es un endpoint anónimo (un agente de IA no puede autenticarse
  // como un usuario XPEAK real, no hay login desde ChatGPT/Perplexity), así
  // que no puede cumplir el mismo gate de registro que se exige al resto de
  // la web desde el 09 sep 2026 (ver migración
  // 20260909150000_flash_bookings_require_auth_for_professional.sql).
  // En vez de romper la herramienta (que XPEAK promueve activamente para
  // GEO), se trata como un lead sin calificar: se exige al menos un email
  // de contacto verificable en forma, y se etiqueta el origen sin ambigüedad
  // en el email al profesional/admin (ver event_description más abajo).
  const contacto = String(args.contacto_solicitante).trim();
  if (!/^[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]{1,180}\.[A-Za-z]{2,24}$/.test(contacto)) {
    return { content: [{ type: 'text', text: 'contacto_solicitante debe ser un email válido: un agente de IA no puede verificar un teléfono, y sin email el profesional no puede confirmar quién pregunta.' }], isError: true };
  }

  // El profesional se comprueba en la base de datos y su nombre y rol salen
  // de ahí, no de lo que mande el agente: así un texto manipulado no puede
  // desviar la solicitud a otra cuenta ni a un perfil oculto.
  const { data: prof } = await supabase.from('profiles')
    .select('user_id, display_name, role')
    .eq('user_id', String(args.professional_user_id).trim())
    .eq('is_public', true)
    .maybeSingle();
  if (!prof) {
    return { content: [{ type: 'text', text: 'Ese profesional no existe o no está visible en XPEAK. Vuelve a buscar con buscar_profesionales.' }], isError: true };
  }

  const payload = {
    professional_name: String(prof.display_name ?? '').trim().slice(0, 100),
    professional_role: String(prof.role ?? '').trim().slice(0, 50),
    professional_user_id: prof.user_id as string,
    requester_name: String(args.nombre_solicitante).trim().slice(0, 100),
    requester_contact: contacto.slice(0, 150),
    event_date: String(args.fecha_evento).trim().slice(0, 100),
    event_location: typeof args.ubicacion_evento === 'string' ? args.ubicacion_evento.trim().slice(0, 150) : '',
    event_description: `[Lead vía asistente de voz XPEAK, sin verificar] ${typeof args.descripcion === 'string' ? args.descripcion.trim().slice(0, 480) : ''}${typeof args.pagina_origen === 'string' && args.pagina_origen.trim() ? ` (desde ${args.pagina_origen.trim().slice(0, 120)})` : ''}`.trim(),
    status: 'pending',
    created_by: null,
    source: 'agente_voz',
  };

  const { error } = await supabase.from('flash_bookings').insert(payload);

  await logQuery({
    session_id: sessionId, action: 'solicitar_presupuesto',
    role_requested: payload.professional_role, raw_params: args,
  });

  if (error) {
    // Mismo mensaje de rate-limit que ve un humano, no lo ocultamos al agente.
    const msg = error.message.includes('rate_limit_exceeded')
      ? 'Se ha alcanzado el límite de solicitudes recientes para este contacto. Espera unos minutos antes de volver a intentarlo.'
      : 'No se pudo crear la solicitud. Verifica los datos e inténtalo de nuevo.';
    return { content: [{ type: 'text', text: msg }], isError: true };
  }

  supabase.functions.invoke('send-email', { body: { type: 'flash_booking', data: payload } })
    .catch((err: unknown) => console.warn('[mcp-server] admin email failed:', err));
  const rolTxt = ROL_LEGIBLE[payload.professional_role] ?? textoSeguro(payload.professional_role, 30);
  await avisarAdmin('Nueva solicitud por el asistente de voz',
    `${textoSeguro(payload.requester_name, 40)} pide ${rolTxt} (${textoSeguro(payload.professional_name, 40)}) para el ${textoSeguro(payload.event_date, 30)}${payload.event_location ? ` en ${textoSeguro(payload.event_location, 40)}` : ''}.`);
  if (payload.requester_contact.includes('@')) {
    supabase.functions.invoke('send-email', { body: { type: 'flash_booking_confirm', data: payload } })
      .catch((err: unknown) => console.warn('[mcp-server] confirm email failed:', err));
  }
  supabase.functions.invoke('send-email', { body: { type: 'booking_received', data: payload } })
    .catch((err: unknown) => console.warn('[mcp-server] professional email failed:', err));

  return { content: [{ type: 'text', text: `Solicitud enviada a ${textoSeguro(payload.professional_name, 60)}. Le llegará por email y contactará directamente a ${payload.requester_contact} para confirmar disponibilidad y precio final.` }] };
}

// SEC-06: rate-limit por IP para la operación con efectos secundarios
// (solicitar_presupuesto crea un flash_booking y dispara 3 emails). La
// búsqueda de solo lectura queda sin fricción. Mismo mecanismo y tabla que
// chat-ai, para que un endpoint público sin JWT no pueda martillear la
// creación de solicitudes ni el envío de correos.
// Bajado de 8 a 4 el 10 sep 2026: este endpoint no exige el registro que sí
// exige el resto de la web desde el 09 sep, así que el límite por IP es la
// única barrera real contra abuso — se aprieta a la vez que se añade el
// requisito de email válido.
// 28 dic 2026: todas las personas que usan ChatGPT llegan desde las IP de OpenAI,
// así que por IP se deja un tope mayor. El de 4 sigue por correo, y
// particular-solicitud tiene además los suyos (por correo y globales).
const MCP_RATE_LIMIT_MAX = 4;
const MCP_RATE_LIMIT_MAX_IP = 20;
const MCP_RATE_LIMIT_WINDOW_MIN = 10;

async function isRateLimited(clientIp: string, endpoint: string, max = MCP_RATE_LIMIT_MAX, contarRechazados = true): Promise<boolean> {
  const since = new Date(Date.now() - MCP_RATE_LIMIT_WINDOW_MIN * 60 * 1000).toISOString();
  const { count } = await supabase
    .from('edge_function_rate_limit_log' as any)
    .select('id', { count: 'exact', head: true })
    .eq('endpoint', endpoint)
    .eq('client_ip', clientIp)
    .gte('created_at', since);
  const limitado = typeof count === 'number' && count >= max;
  if (limitado && !contarRechazados) return true;
  // Registrar el intento ANTES de cualquier corte, para que fallos repetidos
  // no impidan que el contador suba (mismo criterio que chat-ai).
  try {
    await supabase.from('edge_function_rate_limit_log' as any).insert({ endpoint, client_ip: clientIp });
  } catch { /* no crítico */ }
  return limitado;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  // Sin GET (canal de avisos) ni DELETE (cerrar sesión): no hay sesiones que guardar.
  if (req.method !== 'POST') return new Response(null, { status: 405, headers: { ...corsHeaders, Allow: 'POST, OPTIONS' } });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  const sessionId = req.headers.get('mcp-session-id') || crypto.randomUUID();
  const cabeceras = { ...corsHeaders, 'Content-Type': 'application/json', 'mcp-session-id': sessionId };

  const servicio = responderProtocolo(body);
  if (servicio) return new Response(servicio.body ? JSON.stringify(servicio.body) : null, { status: servicio.status, headers: cabeceras });

  const { id, method, params } = body;
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? req.headers.get('x-real-ip') ?? 'unknown';

  const respond = (result: unknown) => new Response(JSON.stringify({ jsonrpc: '2.0', id, result }), { headers: cabeceras });

  try {
    switch (method) {
      case 'tools/list':
        return respond({ tools: esAgenteVoz(req) ? TOOLS_VOZ : TOOLS });

      case 'tools/call': {
        const toolName = params?.name;
        const voz = esAgenteVoz(req);
        const args: Record<string, unknown> = { ...argsLimpios(params?.arguments), ...(voz ? { _origen: 'agente-voz' } : {}) };
        if (toolName === 'buscar_profesionales') return respond(await buscarProfesionales(args, sessionId, ip, voz));
        if (toolName === 'consultar_precio_medio') return respond(await consultarPrecioMedio(args, sessionId, ip));
        if (toolName === 'solicitar_presupuesto') {
          // Todas las llamadas del asistente de voz salen de las mismas IPs de
          // ElevenLabs: para él el límite se cuenta por email de contacto y,
          // además, un techo global del asistente (para que rotar emails no
          // sirva para saltárselo).
          // Cada contador vive en su propio endpoint, para que un valor puesto
          // por el llamante (p. ej. una cabecera X-Forwarded-For falsa) no pueda
          // agotar los contadores internos del asistente. El límite por email
          // se aplica a todos los llamantes, no solo al asistente, porque la
          // IP de X-Forwarded-For se puede falsear.
          const email = String(args.contacto_solicitante ?? '').trim().toLowerCase();
          const limitado = voz
            ? (await isRateLimited(email, 'mcp-solicitar-voz-email'))
              || (await isRateLimited('global', 'mcp-solicitar-voz-global'))
            : (await isRateLimited(ip, 'mcp-solicitar', MCP_RATE_LIMIT_MAX_IP))
              // El de revisión no manda nada y lo comparten todos los revisores.
              || (!esRevision(email) && await isRateLimited(email, 'mcp-solicitar-email'));
          if (limitado) {
            return respond({ content: [{ type: 'text', text: 'Se ha alcanzado el límite de solicitudes recientes. Espera unos minutos antes de volver a intentarlo.' }], isError: true });
          }
          return respond(voz
            ? await solicitarPorVoz(args, sessionId)
            : await solicitarPresupuesto(args, sessionId, origenIA(req.headers.get('user-agent'))));
        }
        return new Response(JSON.stringify({ jsonrpc: '2.0', id, error: { code: -32602, message: `Herramienta desconocida: ${toolName}` } }), { headers: cabeceras });
      }
    }
    return new Response(JSON.stringify({ jsonrpc: '2.0', id, error: { code: -32601, message: `Método no soportado: ${method}` } }), { headers: cabeceras });
  } catch (err) {
    console.error('[mcp-server] error:', err);
    return new Response(JSON.stringify({ jsonrpc: '2.0', id, error: { code: -32603, message: 'Internal error' } }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
