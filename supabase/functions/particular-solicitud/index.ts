import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { ocultarContacto } from '../_shared/ocultarContacto.ts';
import { comprobarEmail } from '../_shared/comprobarEmail.ts';
import { leerEstilos, nivelEstilo, VARIADA } from '../_shared/musicaSolicitud.ts';
import { claveLugar,elegirDestinatarios, esDeLaZona, esPremium, filtroOficios, oficioPedido, premiumSinPrioridad, type Coords } from '../_shared/repartoCercania.ts';
import { firmarAcceso } from '../_shared/accesoParticular.ts';
import { MAX_ACTIVOS, MAX_SIN_CONFIRMAR, MAX_SUPLENTES, VENTAJA_PREMIUM_MS, planReparto } from '../_shared/repartoEscalonado.ts';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// "Soy particular" de la landing (17 oct 2026). El particular no se registra:
// deja su email y lo que necesita. Esta función le crea una cuenta sin
// contraseña (solo entra por el enlace que recibe cuando un profesional
// acepta), manda la solicitud directa a los profesionales aprobados de ese
// oficio y avisa al admin. Si no hay a quién mandársela, queda como lead
// general para repartirla a mano, igual que antes.
//
// 18 oct 2026: nada se reparte hasta que el particular confirma su email.
// Antes cualquiera ponía "r" de nombre y de ciudad y salía aviso a 10 DJs.
// Ahora el formulario exige fecha y ciudad, la función le manda un email con
// un botón "Confirmar y enviar" (enlace firmado a /solicitud-confirmada, que
// vale 48 h) y solo al pulsarlo se crean las solicitudes, a 5 como mucho.

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

// Servicio del formulario -> roles de profesional que lo ofrecen.
const ROLES_POR_SERVICIO: Record<string, string[]> = {
  'DJ': ['dj'],
  'Disco móvil': ['disco-movil'],
  'Música en directo': ['grupo-musical'],
  'Fotógrafo / vídeo': ['media'],
  // 'staff' es el rol con el que se dan de alta los camareros: sin él, el
  // botón no llegaba a casi ninguno (30 oct 2026).
  'Camareros': ['staff', 'camarero'],
  'Catering': ['catering'],
  // Solicitudes antiguas o formularios en caché.
  'Camareros / catering': ['catering', 'staff', 'camarero'],
  'Food truck': ['food-truck'],
  // En el formulario sale como "Mago o animador" (9 dic 2026). Antes solo llegaba
  // a los animadores (2-3) y nunca a los magos.
  'Animación': ['animador', 'mago'],
  'Azafatas': ['azafata'],
  'Limpieza': ['limpieza'],
  'Alquiler de equipo': ['alquiler'],
};

// Último dato que se pide en el email de "faltan datos", según el oficio.
const ULTIMO_DATO: Record<string, string> = {
  'DJ': 'Estilo de música que te gusta',
  'Disco móvil': 'Estilo de música que te gusta',
  'Música en directo': 'Estilo de música que buscas',
  'Fotógrafo / vídeo': 'Si quieres foto, vídeo o las dos',
  'Camareros': 'Cuántos camareros y si es barra, sala o las dos',
  'Catering': 'Si es comida, bebida o las dos, y cuántos servicios',
  'Camareros / catering': 'Si es comida, bebida o las dos, y cuántos servicios',
  'Food truck': 'Qué tipo de comida te gustaría',
  'Animación': 'Edad de los asistentes',
  'Alquiler de equipo': 'Qué equipo necesitas',
};

const MAX_ESCAPARATE = 3;
// Con poca oferta se manda a todos aunque no coincida la ciudad: el profesional
// decide si puede. Con mucha, sin ciudad que coincida, lo reparte el admin.
const OFERTA_PEQUENA = 5;
const MAX_FILAS_POR_EMAIL_DIA = 30;
const MAX_FILAS_GLOBAL_HORA = 150;
// Envíos directos (sin confirmar el correo): tope más bajo, cada uno avisa a profesionales.
const MAX_DIRECTOS_SIN_CONFIRMAR_HORA = 45;

const limpio = (v: unknown, max: number) => String(v ?? '').replace(/<[^>]*>/g, '').trim().slice(0, max);

type Perfil = {
  user_id: string; display_name: string; role: string; roles?: string[] | null; zone: string | null; region: string | null;
  city_ref: string | null; is_seed: boolean | null; is_seed_profile: boolean | null; viaja_fuera?: boolean | null;
  genres?: string[] | null;
  subscription_tier?: string | null;
};

type Datos = {
  name: string; email: string; eventType: string; service: string;
  date: string; location: string; budget: string; message: string; iat: number;
  // Obligatorios desde el 20 oct 2026; opcionales en el tipo para no invalidar enlaces ya enviados.
  personas?: string; horario?: string;
  // Estilos de música separados por | (obligatorio para el DJ desde el 31 oct 2026).
  musica?: string;
  // Teléfono opcional (20 nov 2026), normalizado y CIFRADO (AES-GCM): el enlace del email no lleva
  // el número legible. Solo lo usa XPEAK; al confirmar se descifra y va a profile_private_data.
  telefono?: string;
  // Dónde quiere los presupuestos (4 dic 2026). Con WhatsApp el teléfono es
  // obligatorio; mientras Meta no apruebe la plantilla, Daniel le escribe a mano.
  canal?: 'whatsapp' | 'email';
  // Solicitud directa (10 dic 2026): user_id del único profesional que la recibe.
  profesional?: string;
  // Anuncio de donde viene la visita (21 dic 2026), p. ej. meta|xpeak_madrid|reel. Solo lo ve XPEAK.
  origen?: string;
};

// Misma regla que src/lib/telefonoSolicitud.ts (Deno no importa de src/).
const normalizarTelefono = (v: string): string | null => {
  const l = v.replace(/[\s.\-()]/g, '');
  if (/^(\+34|0034)?[6-9]\d{8}$/.test(l)) return '+34' + l.slice(-9);
  if (/^\+\d{8,15}$/.test(l)) return l;
  return null;
};

// Enlace de confirmación: los datos van en el propio enlace, firmados con
// HMAC (clave de servicio), así no hace falta tabla de pendientes.
const CADUCA_MS = 48 * 3600_000;
const enc = new TextEncoder();
const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64url = (s: string) => Uint8Array.from(
  atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
const clave = () => crypto.subtle.importKey('raw', enc.encode(Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''),
  { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

// Cifrado del teléfono dentro del enlace (clave derivada de la clave de servicio, distinta de la del HMAC).
const claveAes = async () => crypto.subtle.importKey('raw',
  await crypto.subtle.digest('SHA-256', enc.encode('telefono:' + (Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''))),
  'AES-GCM', false, ['encrypt', 'decrypt']);
async function cifrar(texto: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await claveAes(), enc.encode(texto)));
  const todo = new Uint8Array(iv.length + ct.length);
  todo.set(iv); todo.set(ct, iv.length);
  return b64url(todo);
}
async function descifrar(s: string): Promise<string | null> {
  try {
    const b = deB64url(s);
    const claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, await claveAes(), b.slice(12));
    return new TextDecoder().decode(claro);
  } catch { return null; }
}

async function firmar(d: Datos): Promise<string> {
  const datos = enc.encode(JSON.stringify(d));
  const firma = new Uint8Array(await crypto.subtle.sign('HMAC', await clave(), datos));
  return `${b64url(datos)}.${b64url(firma)}`;
}

async function leerToken(t: string): Promise<Datos | null> {
  try {
    const [a, b] = t.split('.');
    if (!a || !b) return null;
    const datos = deB64url(a);
    if (!(await crypto.subtle.verify('HMAC', await clave(), deB64url(b), datos))) return null;
    const d = JSON.parse(new TextDecoder().decode(datos)) as Datos;
    return Date.now() - d.iat > CADUCA_MS ? null : d;
  } catch { return null; }
}

// Coordenadas por clave de lugar (tabla geo_lugares). Si el lugar del evento no
// está, se busca una vez en OpenStreetMap (solo el nombre del sitio, nada del
// cliente) y se guarda, también si no existe (lat NULL) para no repetir.
// deno-lint-ignore no-explicit-any
async function coordenadas(admin: any, lugares: (string | null)[]): Promise<Map<string, Coords>> {
  const claves = [...new Set(lugares.map(claveLugar).filter(c => c.length >= 3))];
  const out = new Map<string, Coords>();
  if (!claves.length) return out;
  const { data } = await admin.from('geo_lugares').select('clave, lat, lng').in('clave', claves);
  const vistas = new Set<string>();
  for (const r of (data ?? []) as { clave: string; lat: number | null; lng: number | null }[]) {
    vistas.add(r.clave);
    if (r.lat !== null && r.lng !== null) out.set(r.clave, { lat: r.lat, lng: r.lng });
  }
  const evento = claveLugar(lugares[0]);
  if (evento.length >= 3 && !vistas.has(evento)) {
    try {
      const url = 'https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ q: `${evento}, España`, format: 'json', limit: '1', countrycodes: 'es' });
      // 23 dic 2026: un fallo puntual (timeout, 429) dejaba el lugar sin coordenadas y
      // la solicitud de Miño salió a Madrid. Se reintenta una vez con más margen.
      let j: { lat: string; lon: string }[] | null = null;
      for (const ms of [4000, 8000]) {
        try {
          const r = await fetch(url, { headers: { 'User-Agent': 'xpeak-reparto/1.0' }, signal: AbortSignal.timeout(ms) });
          if (r.ok) { j = await r.json() as { lat: string; lon: string }[]; break; }
          console.warn('[particular-solicitud] nominatim', r.status, evento);
        } catch (e) { console.warn('[particular-solicitud] nominatim falló', evento, e); }
      }
      if (j) {
        const c = j[0] ? { lat: Number(j[0].lat), lng: Number(j[0].lon) } : null;
        await admin.from('geo_lugares').upsert({ clave: evento, lat: c?.lat ?? null, lng: c?.lng ?? null });
        if (c) out.set(evento, c);
      }
    } catch (e) { console.warn('[particular-solicitud] sin coordenadas de', evento, e); }
  }
  return out;
}

// Teclazos, repeticiones o palabras de prueba (mismo criterio que src/lib/solicitudCompleta.ts).
const textoBasura = (texto: string): boolean => {
  const t = texto.trim().toLowerCase();
  const letras = (t.match(/\p{L}/gu) ?? []).length;
  if (letras < 2) return true;
  const sinEsp = t.replace(/\s+/g, '');
  if (/^(.)\1{2,}$/u.test(sinEsp)) return true;
  if (sinEsp.length >= 4 && /^[jhaeiou]+$/u.test(sinEsp) && (sinEsp.match(/j/g) ?? []).length >= 2) return true;
  if (/\b(asdf|qwer|zxcv|xxxx|test|prueba|pruebas|probando|fake|nada|ninguno)\b/u.test(t)) return true;
  if (letras >= 4 && !/[aeiouáéíóúü]/u.test(t)) return true;
  return false;
};

const fechaValida = (f: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f)) return false;
  const dia = new Date(`${f}T23:59:59Z`).getTime();
  return dia >= Date.now() - 86_400_000 && dia <= Date.now() + 2 * 365 * 86_400_000;
};

const enviar = (type: string, data: Record<string, unknown>) =>
  fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''}` },
    body: JSON.stringify({ type, data }),
  }).catch(err => console.warn('[particular-solicitud] email', type, err));

// Sin corchetes en el texto libre: movimiento_apunte saca el oficio del último [..] de la descripción.
const sinCorchetes = (t: string) => t.replace(/[\[\]]/g, '');

// deno-lint-ignore no-explicit-any
async function limites(admin: any, email: string): Promise<Response | null> {
  const hace1h = new Date(Date.now() - 3600_000).toISOString();
  const hace24h = new Date(Date.now() - 86_400_000).toISOString();
  const { count: porEmail } = await admin.from('flash_bookings').select('id', { count: 'exact', head: true })
    .eq('requester_contact', email).gte('created_at', hace24h);
  if ((porEmail ?? 0) >= MAX_FILAS_POR_EMAIL_DIA) return json({ error: 'Demasiadas solicitudes hoy, escríbenos a info@xpeak.site' }, 429);
  const { count: global } = await admin.from('flash_bookings').select('id', { count: 'exact', head: true })
    .eq('source', 'particular').gte('created_at', hace1h);
  if ((global ?? 0) >= MAX_FILAS_GLOBAL_HORA) return json({ error: 'Ahora mismo no podemos atender más solicitudes, inténtalo en un rato' }, 429);
  return null;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);

  try {
    const body = await req.json();
    const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');

    // Paso 2: el particular pulsó el botón del email.
    if (body.confirmar) {
      const d = await leerToken(String(body.confirmar));
      if (!d) return json({ error: 'El enlace ha caducado o no es válido. Vuelve a enviar la solicitud desde xpeak.es.' }, 400);
      if (d.profesional) return await enviarDirecta(admin, d);
      // Pulsar dos veces no reparte dos veces.
      const { count: ya } = await admin.from('flash_bookings').select('id', { count: 'exact', head: true })
        .eq('requester_contact', d.email).eq('source', 'particular').gte('created_at', new Date(d.iat).toISOString());
      if (ya) {
        const { data: fila } = await admin.from('flash_bookings').select('created_by')
          .eq('requester_contact', d.email).eq('source', 'particular').gte('created_at', new Date(d.iat).toISOString())
          .not('created_by', 'is', null).limit(1).maybeSingle();
        return json({ ok: true, ya: true, servicio: d.service, acceso: await accesoMensajes(admin, fila?.created_by ?? null) });
      }
      const tope = await limites(admin, d.email);
      if (tope) return tope;
      return await repartir(admin, d);
    }

    // Paso 1: formulario. Se valida y se manda el email de confirmación.
    // Campo trampa: invisible para personas, los bots lo rellenan.
    if (body.website) return json({ ok: true, verificar: true });

    const d: Datos = {
      name: limpio(body.name, 60),
      email: limpio(body.email, 254).toLowerCase(),
      eventType: limpio(body.eventType, 40) || 'Otro',
      service: limpio(body.service, 40),
      date: limpio(body.date, 20),
      location: limpio(body.location, 80),
      personas: limpio(body.personas, 30).replace(/[\[\]]/g, ''),
      horario: limpio(body.horario, 40).replace(/[\[\]]/g, ''),
      musica: leerEstilos(body.musica).join('|'),
      budget: limpio(body.budget, 40),
      message: limpio(body.message, 600),
      origen: limpio(body.origen, 80).replace(/[^a-zA-Z0-9_.|-]/g, '') || undefined,
      iat: Date.now(),
    };

    // Solicitud directa desde el perfil o la tarjeta del directorio: solo a ese profesional.
    let directo: Directo | null = null;
    if (body.profesional_id) {
      directo = await profesionalDirecto(admin, limpio(body.profesional_id, 40));
      if (!directo) return json({ error: 'Este profesional no puede recibir solicitudes ahora mismo. Pide presupuesto a otros en xpeak.es/directorio' }, 400);
      d.profesional = directo.user_id;
      if (!d.service) d.service = directo.role;
    }

    if (d.name.length < 2 || !d.service) return json({ error: 'Faltan datos' }, 400);
    // Sin todos los datos no se manda nada a nadie (20 oct 2026): tampoco con texto de
    // prueba ("r", "jajaja", "test"...), que avisaba a profesionales reales.
    if (!limpio(body.eventType, 40)) return json({ error: 'Elige el tipo de evento' }, 400);
    // 9 dic 2026: personas, horario y música ya no son obligatorios (0 solicitudes desde
    // Ads con 9 campos). Sin estilo, el DJ entra como "variada" y se concreta por el chat.
    if (d.horario && (d.horario.length < 4 || !/\d/.test(d.horario))) d.horario = '';
    if (d.service === 'DJ' && !d.musica) d.musica = VARIADA;
    if (textoBasura(d.name)) return json({ error: 'Pon tu nombre real para que los profesionales sepan con quién hablan' }, 400);
    if (textoBasura(d.location)) return json({ error: 'Pon la ciudad o el lugar del evento' }, 400);
    if (!fechaValida(d.date)) return json({ error: 'Pon la fecha del evento' }, 400);
    if (d.location.length < 3 || !/\p{L}{3}/u.test(d.location)) return json({ error: 'Pon la ciudad del evento' }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) return json({ error: 'Email no válido' }, 400);
    // Teléfono opcional: vacío vale; si viene, tiene que ser un número real.
    // Si pide los presupuestos por WhatsApp, es obligatorio.
    const telRaw = limpio(body.phone, 30);
    // Con teléfono, los presupuestos van por WhatsApp; sin él, por correo.
    d.canal = telRaw ? 'whatsapp' : 'email';
    if (telRaw) {
      const tel = normalizarTelefono(telRaw);
      if (!tel) return json({ error: 'El teléfono no es válido. Escríbelo con 9 cifras o déjalo en blanco' }, 400);
      d.telefono = await cifrar(tel);
    }

    // Un profesional que usa este formulario con su propio correo (caso DJ DERRE, 20 oct):
    // primero que cree un perfil de organizador; si no, aquí todo el mundo prueba.
    try {
      const { data: esPro } = await admin.rpc('cuenta_profesional_sin_organizador', { p_email: d.email });
      if (esPro === true) {
        return json({ error: 'Este correo ya es de una cuenta de profesional. Para pedir un profesional entra en xpeak.es, ve a Ajustes, pulsa Añadir perfil y elige Empresa / Sala. Luego publica tu solicitud desde ahí.' }, 400);
      }
    } catch (e) { console.warn('[particular-solicitud] comprobación de profesional no disponible', e); }

    const chequeo = await comprobarEmail(admin, d.email);
    if (!chequeo.ok) return json({ error: chequeo.error }, 400);
    const tope = await limites(admin, d.email);
    if (tope) return tope;
    // Como mucho 5 emails de confirmación por dirección y hora.
    const { count: confirmaciones } = await admin.from('email_send_log').select('id', { count: 'exact', head: true })
      .eq('type', 'particular_confirmar').eq('to_email', d.email).gte('sent_at', new Date(Date.now() - 3600_000).toISOString());
    if ((confirmaciones ?? 0) >= 5) return json({ error: 'Ya te hemos mandado el email de confirmación, míralo en tu correo (también en spam)' }, 429);

    // 14 dic 2026: sin paso por el correo (se perdía 1 de cada 4). Solo si el correo no
    // tiene cuenta: con cuenta, cualquiera que lo supiera podría escribir en su nombre,
    // así que ahí se sigue pidiendo confirmar. Nunca se devuelve el enlace de acceso.
    // El tope se mira antes de crear la cuenta, y cuenta las dos vías: filas del
    // reparto y mensajes directos a un profesional (estos no escriben en flash_bookings).
    const desde = new Date(Date.now() - 3600_000).toISOString();
    const [{ count: filas }, { count: directos }] = await Promise.all([
      admin.from('flash_bookings').select('id', { count: 'exact', head: true }).eq('source', 'particular').not('professional_name', 'like', 'Directa a %').gte('created_at', desde),
      admin.from('messages').select('id', { count: 'exact', head: true }).like('content', `${PREFIJO_DIRECTA}%`).gte('created_at', desde),
    ]);
    if ((filas ?? 0) + (directos ?? 0) < MAX_DIRECTOS_SIN_CONFIRMAR_HORA && await esCorreoNuevo(admin, d)) {
      return directo ? await enviarDirecta(admin, d, true) : await repartir(admin, d, true);
    }
    const url = `https://xpeak.es/solicitud-confirmada?t=${await firmar(d)}`;
    await enviar('particular_confirmar', { name: d.name, email: d.email, oficio: d.service, fecha: d.date, ciudad: d.location, url, profesional: directo?.display_name });
    return json({ ok: true, verificar: true });
  } catch (err) {
    console.error('[particular-solicitud]', err);
    return json({ error: 'No se pudo registrar la solicitud' }, 500);
  }
});

// Crea la cuenta si no existía y dice si era nueva. Un fallo al crearla cuenta como
// "no es nueva": se pide confirmar, como antes.
// deno-lint-ignore no-explicit-any
async function esCorreoNuevo(admin: any, d: Datos): Promise<boolean> {
  const { data } = await admin.auth.admin.createUser({
    email: d.email, email_confirm: true,
    user_metadata: { display_name: d.name, particular: 'true', role: 'pending' },
  });
  return !!data?.user;
}

// Proporción de solicitudes que cada profesional ha contestado en 90 días
// (response_bucket está vacío en casi todos). Sin historial (menos de 2) = 0,5.
// deno-lint-ignore no-explicit-any
async function ritmoDeRespuesta(admin: any, ids: string[]): Promise<Map<string, number>> {
  const out = new Map<string, number>();
  if (!ids.length) return out;
  const { data } = await admin.from('flash_bookings').select('professional_user_id, status')
    .in('professional_user_id', ids).gte('created_at', new Date(Date.now() - 90 * 86_400_000).toISOString());
  const n = new Map<string, { t: number; r: number }>();
  for (const f of (data ?? []) as { professional_user_id: string; status: string }[]) {
    const x = n.get(f.professional_user_id) ?? { t: 0, r: 0 };
    x.t++; if (f.status !== 'pending') x.r++;
    n.set(f.professional_user_id, x);
  }
  for (const [id, x] of n) if (x.t >= 2) out.set(id, x.r / x.t);
  return out;
}

// Los que dejaron sin contestar sus 2 últimas solicitudes (llegadas hace más de
// 24 h, para darles tiempo): van al final de la cola (1 dic 2026, caso Carmen:
// su solicitud fue solo a un DJ que no contestó ni con 2 recordatorios).
// deno-lint-ignore no-explicit-any
async function ignoranUltimas(admin: any, ids: string[]): Promise<Set<string>> {
  const out = new Set<string>();
  if (!ids.length) return out;
  const { data } = await admin.from('flash_bookings').select('professional_user_id, status, created_at')
    .in('professional_user_id', ids).lt('created_at', new Date(Date.now() - 86_400_000).toISOString())
    .gte('created_at', new Date(Date.now() - 90 * 86_400_000).toISOString())
    .order('created_at', { ascending: false });
  const ultimas = new Map<string, string[]>();
  for (const f of (data ?? []) as { professional_user_id: string; status: string }[]) {
    const l = ultimas.get(f.professional_user_id) ?? [];
    if (l.length < 2) l.push(f.status);
    ultimas.set(f.professional_user_id, l);
  }
  for (const [id, l] of ultimas) if (l.length === 2 && l.every(st => st === 'pending')) out.add(id);
  return out;
}

// DJs de Madrid en nivel base (1 dic 2026): ven la solicitud pero solo contestan con plan.
// deno-lint-ignore no-explicit-any
async function soloConPlan(admin: any, ids: string[]): Promise<Set<string>> {
  if (!ids.length) return new Set();
  const { data, error } = await admin.rpc('profesionales_solo_con_plan', { p_users: ids });
  if (error) { console.warn('[particular-solicitud] solo_con_plan', error); return new Set(); }
  return new Set(((data ?? []) as { user_id: string }[]).map(r => r.user_id));
}

// Premium que ha perdido la prioridad por dejar sin contestar sus 2 últimas
// solicitudes (3 dic 2026): campana y correo, como mucho uno al día.
const TITULO_SIN_PRIORIDAD = 'Estás perdiendo tu prioridad Premium';
// deno-lint-ignore no-explicit-any
async function avisarSinPrioridad(admin: any, uid: string, servicio: string, lugar: string, recibida: boolean): Promise<void> {
  try {
    const { count } = await admin.from('notifications').select('id', { count: 'exact', head: true })
      .eq('user_id', uid).eq('title', TITULO_SIN_PRIORIDAD).gte('created_at', new Date(Date.now() - 86_400_000).toISOString());
    if (count) return;
    const sitio = lugar ? ` en ${lugar}` : '';
    const hoy = recibida
      ? `Te ha llegado una solicitud de ${servicio.toLowerCase()}${sitio}, pero después que al resto.`
      : `Hoy se te ha escapado una solicitud de ${servicio.toLowerCase()}${sitio}.`;
    await admin.from('notifications').insert({
      user_id: uid, type: 'booking', title: TITULO_SIN_PRIORIDAD,
      body: `${hoy} Tienes 2 solicitudes sin contestar. Contéstalas, aunque sea para decir que no puedes, y vuelves a ir por delante.`,
      link: '/dashboard?view=flashbooking&tab=solicitudes',
    });
    await enviar('premium_sin_prioridad', { user_id: uid, servicio, lugar, recibida });
  } catch (e) { console.warn('[particular-solicitud] aviso de prioridad', uid, e); }
}

// Cuenta del particular, confirmada y sin contraseña. Como ya ha demostrado
// que el email es suyo (pulsó el enlace), si ya tenía cuenta se usa esa.
// null = no se pudo crear (error 500 para quien llama).
// deno-lint-ignore no-explicit-any
async function cuentaParticular(admin: any, d: Datos): Promise<{ userId: string | null; telefono: string | null } | null> {
  let userId: string | null = null;
  const creado = await admin.auth.admin.createUser({
    email: d.email, email_confirm: true,
    user_metadata: { display_name: d.name, particular: 'true', role: 'pending' },
  });
  if (creado.data?.user) userId = creado.data.user.id;
  else if (/already|registered|exists/i.test(creado.error?.message ?? '')) {
    const { data: link } = await admin.auth.admin.generateLink({ type: 'magiclink', email: d.email });
    userId = link?.user?.id ?? null;
  } else {
    console.error('[particular-solicitud] createUser:', creado.error);
    return null;
  }
  // Teléfono opcional: se guarda en la tabla privada (solo lo lee el dueño y el admin) y
  // solo si esa cuenta no tenía ya uno. Un fallo aquí nunca debe tumbar la solicitud.
  const telefono = d.telefono ? await descifrar(d.telefono) : null;
  // Pidió que se le conteste por WhatsApp (16 dic 2026): lo que diga el profesional le llega
  // por ahí (send-push → enviarWhatsApp). Elegirlo en el formulario es su consentimiento.
  if (userId && telefono && d.canal === 'whatsapp') {
    try {
      // Nunca se pisa un WhatsApp ya guardado ni se toca una cuenta de profesional: el formulario
      // lo puede mandar cualquiera con el correo de otro. Solo cuentas de particular sin número.
      const [{ data: perfil }, { data: previo }] = await Promise.all([
        admin.from('profiles').select('role').eq('user_id', userId).maybeSingle(),
        admin.from('alert_preferences').select('whatsapp_phone').eq('user_id', userId).maybeSingle(),
      ]);
      if ((perfil?.role === 'pending' || perfil?.role === 'particular') && !previo?.whatsapp_phone) {
        await admin.from('alert_preferences').upsert(
          { user_id: userId, whatsapp_phone: telefono, whatsapp_activo: true, whatsapp_optin_at: new Date().toISOString() },
          { onConflict: 'user_id' });
      }
    } catch (e) { console.warn('[particular-solicitud] opt-in WhatsApp no guardado', e); }
  }
  if (userId && telefono) {
    try {
      const { data: previo } = await admin.from('profile_private_data').select('phone').eq('user_id', userId).maybeSingle();
      if (!previo?.phone) await admin.from('profile_private_data').upsert({ user_id: userId, phone: telefono }, { onConflict: 'user_id' });
    } catch (e) { console.warn('[particular-solicitud] teléfono no guardado', e); }
  }
  return { userId, telefono };
}

// deno-lint-ignore no-explicit-any
async function repartir(admin: any, d: Datos, sinConfirmar = false): Promise<Response> {
  const { name, email, eventType, service, date, location, budget, message } = d;

  const cuenta = await cuentaParticular(admin, d);
  if (!cuenta) return json({ error: 'No se pudo registrar la solicitud' }, 500);
  const { userId, telefono } = cuenta;
  // Profesionales del oficio.
  const roles = ROLES_POR_SERVICIO[service] ?? [];
  let destinatarios: { user_id: string; display_name: string; role: string }[] = [];
  let escaparate = new Set<string>();
  // Premium va primero en el reparto: su email se lo dice (2 dic 2026).
  let premiumIds = new Set<string>();
  // Premium de la zona que va al final por no contestar: se le avisa (3 dic 2026).
  let sinPrioridad: string[] = [];
  // Reparto escalonado (4 dic 2026, ficha XDS 77,0): los que esperan su turno de
  // detrás del Premium y los suplentes del relevo van a reparto_cola.
  type EnCola = { user_id: string; display_name: string; role: string; tipo: 'diferido' | 'suplente'; orden: number; escaparate: boolean };
  let cola: EnCola[] = [];
  const escalonado = await interruptor(admin, 'reparto_premium_relevo');
  if (roles.length && userId) {
    const { data: perfiles } = await admin.from('profiles')
      .select('user_id, display_name, role, roles, zone, region, city_ref, is_seed, is_seed_profile, genres, subscription_tier, viaja_fuera')
      .eq('validation_status', 'approved')
      // Oficio principal o cualquiera de su lista (antes solo el principal, 3 dic 2026).
      .or(filtroOficios(roles));
    const vistos = new Set<string>();
    const todos = ((perfiles ?? []) as Perfil[]).filter(p => {
      if (p.is_seed || p.is_seed_profile || vistos.has(p.user_id)) return false;
      vistos.add(p.user_id);
      return true;
    });
    // 3 dic 2026: quien ya está en este evento con este cliente (pidió, por ejemplo,
    // DJ y disco móvil para el mismo día) no la recibe otra vez y su sitio va a otro.
    // Con los oficios extra ya cuenta un mismo DJ para las dos.
    const ya = new Set<string>();
    if (todos.length) {
      const { data: yaEstan } = await admin.from('flash_bookings').select('professional_user_id')
        .eq('created_by', userId).eq('source', 'particular')
        .eq('event_date', date || 'Por confirmar').eq('event_location', location)
        .in('professional_user_id', todos.map(p => p.user_id));
      for (const r of (yaEstan ?? []) as { professional_user_id: string }[]) ya.add(r.professional_user_id);
    }
    const candidatos = todos.filter(p => !ya.has(p.user_id));
    // Un lugar de 1-2 letras ("r") coincidía por subcadena con casi cualquier zona
    // y el aviso salía a 10 profesionales: por debajo de 3 letras no cuenta como lugar.
    const q = location.length >= 3 ? location.toLowerCase() : '';
    const coincide = (p: Perfil) => !!q && [p.city_ref, p.zone].some(c => (c ?? '').toLowerCase().includes(q) || (q.length > 3 && q.includes((c ?? '').toLowerCase()) && (c ?? '').length > 2));
    // 30 nov 2026: reparto por cercanía. Los de la misma ciudad y los que están a
    // menos de RADIO_MAX_KM; el estilo ordena (encaja > sin estilos) y solo deja
    // fuera al que dice otra cosa. Antes 5 de 11 solicitudes no llegaron a nadie.
    const estilos = d.musica ? d.musica.split('|') : [];
    const coords = await coordenadas(admin, [location, ...candidatos.flatMap(p => [p.city_ref, p.zone])]);
    const lugar = coords.get(claveLugar(location)) ?? null;
    const ids = candidatos.map(p => p.user_id);
    const [ritmo, ignora, sinPlan] = await Promise.all([
      ritmoDeRespuesta(admin, ids), ignoranUltimas(admin, ids), soloConPlan(admin, ids),
    ]);
    const cands = candidatos.map(p => ({
      user_id: p.user_id,
      coincideTexto: coincide(p),
      coords: coords.get(claveLugar(p.city_ref)) ?? coords.get(claveLugar(p.zone)) ?? null,
      nivelEstilo: nivelEstilo(p.genres, estilos),
      premium: esPremium(p.subscription_tier),
      ritmo: ritmo.get(p.user_id) ?? 0.5,
      ignora: ignora.has(p.user_id),
      azar: Math.random(),
      // 15 dic 2026: los food trucks viajan mucho; no se les filtra por distancia (Daniel).
      // Siguen detrás de los de la zona: solo ocupan los huecos que queden.
      viajaFuera: !!p.viaja_fuera || oficioPedido(p, roles) === 'food-truck',
    }));
    // MAX_ACTIVOS que pueden contestar (+ suplentes) + hasta MAX_ESCAPARATE sin plan que la ven
    // (para que se suscriban) sin quitarle sitio al cliente.
    const conPlan = elegirDestinatarios(cands.filter(c => !sinPlan.has(c.user_id)), lugar, MAX_ACTIVOS + MAX_SUPLENTES);
    const vitrina = sinConfirmar ? [] : elegirDestinatarios(cands.filter(c => sinPlan.has(c.user_id)), lugar, MAX_ESCAPARATE);
    // Premium con ventaja = Premium que no ha perdido la prioridad por no contestar.
    const conVentaja = new Set(cands.filter(c => c.premium && !c.ignora && esDeLaZona(c, lugar)).map(c => c.user_id));
    const plan = planReparto(conPlan.map(e => ({ user_id: e.user_id, premium: conVentaja.has(e.user_id) })), escalonado,
      sinConfirmar ? MAX_SIN_CONFIRMAR : MAX_ACTIVOS);
    const elegidos = [...plan.ahora.map(user_id => ({ user_id })), ...(plan.diferidos.length ? [] : vitrina)];
    // Con muy poca oferta del oficio y sin nadie cerca, a todos: el profesional decide si puede ir.
    const porId = new Map(candidatos.map(p => [p.user_id, p]));
    const finales = elegidos.length ? elegidos.map(e => porId.get(e.user_id)!)
      : (!estilos.length && candidatos.length <= OFERTA_PEQUENA ? candidatos.slice(0, sinConfirmar ? MAX_SIN_CONFIRMAR : OFERTA_PEQUENA) : []);
    // Con el oficio pedido: un DJ que también es disco móvil recibe la fila como
    // disco-movil, que es lo que cuentan Movimiento y "Me apunto" por oficio.
    const comoDest = (p: Perfil) => ({ user_id: p.user_id, display_name: p.display_name, role: oficioPedido(p, roles) ?? p.role });
    destinatarios = finales.map(comoDest);
    if (elegidos.length) {
      // Con Premium, los sin plan (que solo la ven) también esperan.
      const diferidos = plan.diferidos.length ? [...plan.diferidos, ...vitrina.map(v => v.user_id)] : [];
      cola = [
        ...diferidos.map((id, i) => ({ ...comoDest(porId.get(id)!), tipo: 'diferido' as const, orden: i, escaparate: sinPlan.has(id) })),
        ...plan.suplentes.map((id, i) => ({ ...comoDest(porId.get(id)!), tipo: 'suplente' as const, orden: i, escaparate: false })),
      ];
    }
    escaparate = sinPlan;
    sinPrioridad = premiumSinPrioridad(cands.filter(c => !sinPlan.has(c.user_id)), lugar);
    premiumIds = new Set(finales.filter(p => esPremium(p.subscription_tier) && cands.some(c => c.user_id === p.user_id && esDeLaZona(c, lugar))).map(p => p.user_id));
  }

  // 15 dic 2026: el contacto que el cliente escribe en el mensaje no sale a los profesionales
  // (descripción tapada) hasta que dicen "puedo": el original va a solicitud_texto_completo.
  const extrasCompleto = [budget && `Presupuesto: ${budget}`, message].filter(Boolean).join(' · ');
  const extras = sinCorchetes([budget && `Presupuesto: ${budget}`, message && ocultarContacto(message)].filter(Boolean).join(' · '));
  const faltan = !date || location.length < 3;
  const detalle = (d.personas && d.horario ? `[Personas: ${d.personas}] [Horario: ${d.horario}] ` : '')
    + (d.musica ? `[Música: ${d.musica.split('|').join(', ')}] ` : '');
  const descripcion = detalle + `Cliente particular que busca ${service.toLowerCase()} para un evento de tipo ${eventType}.`
    + (extras ? ` ${extras}.` : '')
    + (faltan ? ' Falta ' + [!date && 'la fecha', !location && 'el lugar'].filter(Boolean).join(' y ') + ': escríbele para concretarlo.' : '');

  const descripcionCompleta = detalle + `Cliente particular que busca ${service.toLowerCase()} para un evento de tipo ${eventType}.`
    + (extrasCompleto ? ` ${extrasCompleto}.` : '')
    + (faltan ? ' Falta ' + [!date && 'la fecha', !location && 'el lugar'].filter(Boolean).join(' y ') + ': escríbele para concretarlo.' : '');

  const base = {
    requester_name: name, requester_contact: email,
    event_date: date || 'Por confirmar', event_location: location,
    status: 'pending', created_by: userId, source: 'particular', origen: d.origen || null,
  };
  const filas = destinatarios.length
    ? destinatarios.map(d => ({ ...base, professional_name: d.display_name, professional_role: d.role, professional_user_id: d.user_id, event_description: descripcion, escaparate: escaparate.has(d.user_id) }))
    // Sin a quién mandarla: lead general para repartir a mano (como antes).
    : [{ ...base, professional_name: `Solicitud particular: ${service}`, professional_role: 'general', professional_user_id: null,
         event_description: `${detalle}[Particular] [${sinCorchetes(eventType)}] [${sinCorchetes(service)}] ${extras}`.trim() }];

  const { error: errIns } = await admin.from('flash_bookings').insert(filas);
  if (errIns) { console.error('[particular-solicitud] insert:', errIns); return json({ error: 'No se pudo registrar la solicitud' }, 500); }
  if (destinatarios.length && descripcionCompleta !== descripcion) {
    const { error: errTexto } = await admin.from('solicitud_texto_completo').upsert(
      { created_by: userId, event_date: base.event_date, event_location: location, texto: descripcionCompleta },
      { onConflict: 'created_by,event_date,event_location' });
    if (errTexto) console.error('[particular-solicitud] texto completo:', errTexto);
  }
  if (cola.length) {
    const enviarEn = new Date(Date.now() + VENTAJA_PREMIUM_MS).toISOString();
    const { error: errCola } = await admin.from('reparto_cola').insert(cola.map(c => ({
      created_by: userId, event_date: base.event_date, event_location: location,
      professional_user_id: c.user_id, professional_name: c.display_name, professional_role: c.role,
      tipo: c.tipo, orden: c.orden, escaparate: c.escaparate, enviar_en: c.tipo === 'diferido' ? enviarEn : null,
      fila: { ...base, event_description: descripcion },
    })));
    // Sin cola el reparto sigue funcionando (solo el Premium): el admin lo ve en su aviso.
    if (errCola) console.error('[particular-solicitud] cola:', errCola);
  }

  // Avisos por email (admin y confirmación al particular) con la clave de servicio.
  const payload = {
    professional_name: `Solicitud particular: ${service}`, professional_role: 'general',
    requester_name: name, requester_contact: email,
    event_date: date || 'Por confirmar', event_location: location,
    event_description: `[Particular] [${sinCorchetes(eventType)}] [${sinCorchetes(service)}] ${extras}`.trim(),
    agreed_price: null, status: 'pending',
  };
  // Al admin le decimos a quién ha ido (o que a nadie) para saber si moverla.
  const reparto = [...destinatarios.map(p => p.display_name || 'profesional'),
    ...cola.filter(c => c.tipo === 'diferido').map(c => `${c.display_name || 'profesional'} (a las 2 h)`)];
  // Su Instagram real (tabla privada redes_profesional, clave de servicio) para pincharlo desde el aviso.
  const redesPorUsuario = new Map<string, string | null>();
  if (destinatarios.length) {
    try {
      const { data: redes } = await admin.from('redes_profesional').select('user_id, instagram').in('user_id', destinatarios.map(p => p.user_id));
      for (const r of (redes ?? []) as { user_id: string; instagram: string | null }[]) redesPorUsuario.set(r.user_id, r.instagram);
    } catch (e) { console.warn('[particular-solicitud] instagram del reparto no leído', e); }
  }
  const reparto_redes = [...destinatarios.map(p => redesPorUsuario.get(p.user_id) ?? null),
    ...cola.filter(c => c.tipo === 'diferido').map(() => null)];
  const whatsapp = d.canal === 'whatsapp' && telefono ? telefono : undefined;
  const envios: Promise<unknown>[] = [enviar('flash_booking', { ...payload, reparto, reparto_redes, whatsapp }), enviar('flash_booking_confirm', payload)];
  // Faltan fecha o lugar (o el lugar es basura): le pedimos los datos por email
  // para que los profesionales puedan contestar con precio.
  if (faltan || location.length < 3) {
    envios.push(enviar('particular_aclarar_solicitud', {
      user_id: userId, name, email, oficio: service.toLowerCase(),
      n_profesionales: destinatarios.length || undefined,
      ultimo_dato: ULTIMO_DATO[service],
    }));
  }
  // Email a cada profesional del oficio, solo con nombre del cliente, fecha,
  // lugar y qué pide: el contacto del cliente no sale de XPEAK.
  for (const d of destinatarios) {
    envios.push(enviar('booking_received', {
      professional_user_id: d.user_id, requester_name: name,
      event_date: date || 'Por confirmar', event_location: location || 'Por confirmar',
      event_description: descripcion, agreed_price: null,
      solo_con_plan: escaparate.has(d.user_id),
      premium: premiumIds.has(d.user_id) && !escaparate.has(d.user_id),
    }));
  }
  const recibida = new Set(destinatarios.map(p => p.user_id));
  for (const uid of sinPrioridad) envios.push(avisarSinPrioridad(admin, uid, service, location, recibida.has(uid)));
  await Promise.all(envios);

  return json({ ok: true, enviadas: destinatarios.length, manual: destinatarios.length === 0, servicio: service, acceso: sinConfirmar ? null : await accesoMensajes(admin, userId) });
}

// ── Solicitud directa a UN profesional (10 dic 2026) ─────────────────────────
// "Escríbele" en un perfil público y "Solicitar presupuesto" en una tarjeta del
// directorio llevaban al visitante sin cuenta al registro de empresa: 6 sesiones
// en 30 días, 0 registros. Ahora deja nombre, correo y fecha, confirma por correo
// y le llega SOLO a ese profesional, como primer mensaje de un chat (igual que el
// "Escríbele" de quien tiene cuenta). Va por el chat y no como Flash Booking
// porque el nivel base (74 de 183 profesionales aprobados el 10 dic) no puede contestar
// "Sí, puedo" a una solicitud, pero sí escribir por el chat. No pasa por el reparto ni por la cola.
const PERFIL_EJEMPLO = 'ccbceb86-556c-49b0-b09f-d325989e188e';
// El primer mensaje empieza siempre así: sirve para los límites y para no mandarlo dos veces.
const PREFIJO_DIRECTA = 'Hola, te escribo desde tu perfil de XPEAK.';
const MAX_DIRECTAS_DIA = 10;
const MAX_DIRECTAS_GLOBAL_HORA = 60;

type Directo = { user_id: string; display_name: string; role: string };

// Solo perfiles aprobados y reales de profesional (ni semilla, ni el de ejemplo, ni cuentas sin oficio).
// deno-lint-ignore no-explicit-any
async function profesionalDirecto(admin: any, userId: string): Promise<Directo | null> {
  if (!/^[0-9a-f-]{36}$/i.test(userId)) return null;
  const { data } = await admin.from('profiles')
    .select('id, user_id, display_name, role, is_seed, is_seed_profile')
    .eq('user_id', userId).eq('validation_status', 'approved')
    .order('is_primary', { ascending: false }).limit(1).maybeSingle();
  if (!data || data.is_seed || data.is_seed_profile || data.id === PERFIL_EJEMPLO || data.role === 'pending') return null;
  return { user_id: data.user_id, display_name: String(data.display_name ?? '').trim().slice(0, 60) || 'el profesional', role: data.role };
}

const fechaCorta = (f: string) => /^\d{4}-\d{2}-\d{2}$/.test(f) ? `${f.slice(8, 10)}/${f.slice(5, 7)}/${f.slice(0, 4)}` : f;

function mensajeDirecto(d: Datos): string {
  const datos: [string, string | undefined][] = [
    // 'Presupuesto' = oficio sin nombre para el particular (src/lib/servicioDeRol.ts).
    ['Busco', d.service === 'Presupuesto' ? undefined : d.service],
    ['Evento', d.eventType],
    ['Fecha', fechaCorta(d.date) || 'por confirmar'],
    ['Lugar', d.location || 'por confirmar'],
    ['Personas', d.personas],
    ['Horario', d.horario],
    ['Música', d.musica ? d.musica.split('|').join(', ') : undefined],
    ['Presupuesto', d.budget],
  ];
  const ficha = datos.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
  return [`${PREFIJO_DIRECTA} ¿Me puedes dar presupuesto?`, ficha, d.message].filter(Boolean).join('\n\n');
}

// deno-lint-ignore no-explicit-any
async function enviarDirecta(admin: any, d: Datos, sinConfirmar = false): Promise<Response> {
  // Se vuelve a mirar: en las 48 h del enlace el perfil puede haber cambiado.
  const pro = await profesionalDirecto(admin, d.profesional ?? '');
  if (!pro) return json({ error: 'Este profesional ya no puede recibir solicitudes. Pide presupuesto a otros en xpeak.es/directorio' }, 400);
  const cuenta = await cuentaParticular(admin, d);
  if (!cuenta?.userId) return json({ error: 'No se pudo registrar la solicitud' }, 500);
  const { userId, telefono } = cuenta;
  if (userId === pro.user_id) return json({ error: 'Este perfil es tuyo' }, 400);

  const alChat = `/dashboard?view=messages&con=${pro.user_id}&nombre=${encodeURIComponent(pro.display_name)}`;
  const respuesta = async (ya: boolean) => json({
    ok: true, ya, enviadas: 1, servicio: d.service, profesional: pro.display_name,
    acceso: sinConfirmar ? null : await accesoMensajes(admin, userId, alChat),
  });

  // La clave de servicio se salta la política de messages: el bloqueo (en cualquier
  // sentido) se respeta aquí.
  const { count: bloqueo } = await admin.from('blocked_users').select('id', { count: 'exact', head: true })
    .or(`and(blocker_id.eq.${userId},blocked_id.eq.${pro.user_id}),and(blocker_id.eq.${pro.user_id},blocked_id.eq.${userId})`);
  if (bloqueo) return json({ error: 'No se puede enviar la solicitud a este profesional. Pide presupuesto a otros en xpeak.es/directorio' }, 400);

  // Mismo orden que src/lib/conversationPair.ts (hay un único chat por pareja).
  const [a, b] = userId < pro.user_id ? [userId, pro.user_id] : [pro.user_id, userId];
  const buscar = () => admin.from('conversations').select('id').eq('participant_a', a).eq('participant_b', b).maybeSingle();
  let { data: conv } = await buscar();
  // Pulsar dos veces el botón del correo no manda dos mensajes.
  if (conv) {
    const { count: ya } = await admin.from('messages').select('id', { count: 'exact', head: true })
      .eq('conversation_id', conv.id).eq('sender_id', userId).like('content', `${PREFIJO_DIRECTA}%`)
      .gte('created_at', new Date(d.iat).toISOString());
    if (ya) return await respuesta(true);
  }
  const [{ count: suyas }, { count: todas }] = await Promise.all([
    admin.from('messages').select('id', { count: 'exact', head: true }).eq('sender_id', userId)
      .like('content', `${PREFIJO_DIRECTA}%`).gte('created_at', new Date(Date.now() - 86_400_000).toISOString()),
    admin.from('messages').select('id', { count: 'exact', head: true })
      .like('content', `${PREFIJO_DIRECTA}%`).gte('created_at', new Date(Date.now() - 3600_000).toISOString()),
  ]);
  if ((suyas ?? 0) >= MAX_DIRECTAS_DIA) return json({ error: 'Demasiadas solicitudes hoy, escríbenos a info@xpeak.site' }, 429);
  if ((todas ?? 0) >= MAX_DIRECTAS_GLOBAL_HORA) return json({ error: 'Ahora mismo no podemos atender más solicitudes, inténtalo en un rato' }, 429);

  if (!conv) {
    const { data: nueva, error } = await admin.from('conversations').insert({ participant_a: a, participant_b: b }).select('id').single();
    if (error?.code === '23505') ({ data: conv } = await buscar());
    else if (error) { console.error('[particular-solicitud] conversación:', error); return json({ error: 'No se pudo registrar la solicitud' }, 500); }
    else conv = nueva;
  }
  if (!conv) return json({ error: 'No se pudo registrar la solicitud' }, 500);
  // El mensaje lo firma el particular: el profesional lo ve en su chat, con aviso
  // en la campana y en el móvil (disparadores de messages).
  const { error: errMsg } = await admin.from('messages').insert({ conversation_id: conv.id, sender_id: userId, content: mensajeDirecto(d) });
  if (errMsg) { console.error('[particular-solicitud] mensaje:', errMsg); return json({ error: 'No se pudo registrar la solicitud' }, 500); }
  // Si alguno había borrado ese chat, vuelve a aparecer con el mensaje nuevo.
  await admin.from('conversations').update({ last_message_at: new Date().toISOString(), deleted_by_a: false, deleted_by_b: false }).eq('id', conv.id);

  // 16 dic 2026: además del chat, queda una fila para que se vea movimiento en "Movimiento
  // reciente" y los del oficio se puedan apuntar. Va como lead general, sin profesional
  // asignado (el mismo formato que el reparto sin destinatarios): no entra en el reparto,
  // la comparativa ni los avisos al profesional. Si falla, la solicitud sigue: ya está en el chat.
  const extrasFila = sinCorchetes([d.budget && `Presupuesto: ${d.budget}`, d.message && ocultarContacto(d.message)].filter(Boolean).join(' · '));
  const detalleFila = (d.personas && d.horario ? `[Personas: ${d.personas}] [Horario: ${d.horario}] ` : '')
    + (d.musica ? `[Música: ${d.musica.split('|').join(', ')}] ` : '');
  const { error: errFila } = await admin.from('flash_bookings').insert({
    requester_name: d.name, requester_contact: d.email,
    event_date: d.date || 'Por confirmar', event_location: d.location,
    status: 'pending', created_by: userId, source: 'particular', origen: d.origen || null,
    professional_name: `Directa a ${pro.display_name}: ${d.service}`, professional_role: 'general', professional_user_id: null,
    event_description: `${detalleFila}[Particular] [${sinCorchetes(d.eventType)}] [${sinCorchetes(d.service)}] ${extrasFila}`.trim(),
  });
  if (errFila) console.warn('[particular-solicitud] fila de movimiento no guardada', errFila);

  let instagram: string | null = null;
  try {
    const { data: redes } = await admin.from('redes_profesional').select('instagram').eq('user_id', pro.user_id).maybeSingle();
    instagram = redes?.instagram ?? null;
  } catch (e) { console.warn('[particular-solicitud] instagram no leído', e); }
  const payload = {
    requester_name: d.name, requester_contact: d.email,
    event_date: d.date || 'Por confirmar', event_location: d.location,
    event_description: `[Particular] [Directa] [${d.eventType}] [${d.service}]`,
    agreed_price: null, status: 'pending',
  };
  await Promise.all([
    // Al admin: a quién ha ido, para seguirla si no contesta.
    enviar('flash_booking', {
      ...payload, professional_name: `Directa a ${pro.display_name}: ${d.service}`, professional_role: pro.role,
      reparto: [`${pro.display_name} (por el chat)`], reparto_redes: [instagram],
      whatsapp: d.canal === 'whatsapp' && telefono ? telefono : undefined,
    }),
    // Al particular: "Solicitud enviada a <nombre>".
    enviar('flash_booking_confirm', { ...payload, professional_name: pro.display_name, professional_role: pro.role }),
    // Al profesional: quién le escribe, qué pide y el botón al chat.
    enviar('particular_directa', {
      user_id: pro.user_id, name: d.name, oficio: d.service, evento: d.eventType,
      fecha: fechaCorta(d.date), lugar: d.location, personas: d.personas, horario: d.horario,
      musica: d.musica ? d.musica.split('|').join(', ') : undefined,
      action_url: `https://xpeak.es/dashboard?view=messages&con=${userId}&nombre=${encodeURIComponent(d.name)}`,
    }),
  ]);
  return await respuesta(false);
}

// 3 dic 2026: "Ir a mis mensajes" de /solicitud-confirmada llevaba al login: el
// particular no tiene contraseña y confirmar no le dejaba dentro. La confirmación
// devuelve el mismo enlace firmado de sus correos (/acceso, 7 días) para entrar al
// chat con un toque. Quien confirma ya ha probado que el correo es suyo. Solo para
// cuentas creadas por este formulario: acceso-particular rechaza las demás, que
// entran con su contraseña o con Google.
// deno-lint-ignore no-explicit-any
async function interruptor(admin: any, clave: string): Promise<boolean> {
  const { data } = await admin.from('interruptores').select('activo').eq('clave', clave).maybeSingle();
  return data?.activo === true;
}

async function accesoMensajes(admin: any, userId: string | null, destino = '/dashboard?view=messages'): Promise<string | null> {
  if (!userId) return null;
  try {
    const { data } = await admin.auth.admin.getUserById(userId);
    if (data?.user?.user_metadata?.particular !== 'true') return null;
    return await firmarAcceso(userId, destino);
  } catch (e) {
    console.warn('[particular-solicitud] acceso no firmado', e);
    return null;
  }
}
