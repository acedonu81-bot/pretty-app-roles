import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { normalizarTelefono } from '../_shared/whatsapp.ts';
import { esPremium } from '../_shared/repartoCercania.ts';
import { entrar, type EnCola } from '../_shared/repartoEntrar.ts';
import {
  CONFIRMADOS, MOTIVOS_NINGUNO, archivoCalendario, citaDe, condiciones, estadoAcuerdo, estadoFiesta, euros, fiestaVale, hilo, leerFiesta, leerPeticion, mismoServicio,
  preciosEnTexto, textoAjuste, textoDuda, tocaAvisarSinConfirmar, ultimoMensaje, type DatosFiesta, type Mensaje,
} from '../_shared/tuFiesta.ts';

// Página xpeak.es/mi-fiesta (30 dic 2026): el cliente llega desde el WhatsApp o el correo con un
// enlace firmado, sin entrar en su cuenta. Todo va por POST:
//   { t, accion: 'ver', refresco? }                         → propuestas y en qué punto está cada una
//   { t, accion: 'quiero', id, precio, oferta, otraFecha?, otraCiudad? } → acepta: escribe el acuerdo en el chat del profesional
//   { t, accion: 'duda', id, opciones, texto }   → pregunta en el chat
//   { t, accion: 'ajuste', id, opciones, tope }  → pide otro precio en el chat
//   { t, accion: 'ninguno', motivos }            → aparta a los vistos y mete a los siguientes
//   GET ?t=…&id=…                               → el archivo del calendario
//   { t, accion: 'mide', que }                   → escucha | compara
// Abrir la página nunca contesta por el cliente. No devuelve su correo ni su teléfono,
// tampoco si los escribió en el chat (el enlace se puede reenviar).

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

interface Fila {
  id: string; created_by: string; created_at: string; status: string; event_date: string; event_location: string | null;
  event_description: string | null; requester_name: string | null; professional_user_id: string | null;
  professional_name: string | null; professional_role: string | null; precio_orientativo: number | null;
  precio_total: boolean; precio_horas: number | null; incluye: string[] | null; professional_note: string | null;
  agreed_price: number | null; disponible_at: string | null; relevada_at: string | null; descartada_at: string | null;
  quiero_at: string | null; escaparate: boolean; fecha_pedida: string | null; oferta_n: number;
}
const CAMPOS = 'id, created_by, created_at, status, event_date, event_location, event_description, requester_name, professional_user_id, professional_name, professional_role, precio_orientativo, precio_total, precio_horas, incluye, professional_note, agreed_price, disponible_at, relevada_at, descartada_at, quiero_at, escaparate, fecha_pedida, oferta_n';
const FOTO = /^https:\/\/[^\s"'<>]+$/;
const ES_VIDEO = /\.(mp4|mov|webm|m4v|avi)(\?|$)/i;

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  // GET ?t=…&id=…: el archivo para «Guardar la fecha». El iPhone solo lo abre en su calendario si viene de un servidor.
  if (req.method !== 'POST' && req.method !== 'GET') return json({ error: 'Método no permitido' }, 405);
  try {
    const q = new URL(req.url).searchParams;
    const cuerpo = req.method === 'GET' ? { t: q.get('t'), accion: 'calendario', id: q.get('id') } : await req.json().catch(() => null);
    if (!cuerpo || typeof cuerpo.t !== 'string') return json({ ok: false, motivo: 'invalido' });
    const lectura = await leerFiesta(cuerpo.t);
    if (!lectura.ok) return json({ ok: false, motivo: lectura.motivo });
    const { d } = lectura;

    const url = Deno.env.get('SUPABASE_URL') ?? '';
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const admin = createClient(url, key);
    const { data: sw } = await admin.from('interruptores').select('activo').eq('clave', 'tu_fiesta').maybeSingle();
    if (sw?.activo !== true) return json({ ok: false, motivo: 'apagado' });
    // Si la cuenta cambió de correo, o el enlace fue a un teléfono que ya no es el suyo, no abre.
    if (!await fiestaVale(admin, d, normalizarTelefono)) return json({ ok: false, motivo: 'invalido' });

    const x = { admin, url, key, d };
    switch (cuerpo.accion) {
      case 'ver': {
        const v = await ver(x);
        if (!cuerpo.refresco) await medir(admin, d.u, 'abre', String((v.pros as unknown[])?.length ?? 0));
        return json(v);
      }
      case 'quiero': return json(await quiero(x, cuerpo));
      case 'duda': case 'ajuste': return json(await escribir(x, cuerpo));
      case 'ninguno': return json(await ninguno(x, cuerpo));
      case 'calendario': {
        const v = await ver(x) as { pros: { id: string; nombre: string; otraFecha: string | null; otraCiudad: string | null }[]; evento: string; ciudad: string; horario: string };
        const p = v.pros.find(o => o.id === cuerpo.id);
        if (!p) return json({ ok: false, motivo: 'accion' }, 404);
        const ics = archivoCalendario(citaDe({ evento: v.evento, horario: v.horario, nombre: p.nombre, fecha: p.otraFecha ?? d.f, ciudad: p.otraCiudad ?? v.ciudad }), p.id);
        return new Response(ics, { headers: { ...cors, 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'inline; filename="mi-fiesta.ics"', 'Cache-Control': 'no-store' } });
      }
      case 'mide':
        if (['escucha', 'compara'].includes(cuerpo.que)) await medir(admin, d.u, cuerpo.que, String(cuerpo.id ?? '').slice(0, 36));
        return json({ ok: true });
      default: return json({ ok: false, motivo: 'accion' }, 400);
    }
  } catch (err) {
    console.error('[mi-fiesta]', err);
    return json({ ok: false, motivo: 'error' }, 500);
  }
});

// deno-lint-ignore no-explicit-any
interface Ctx { admin: any; url: string; key: string; d: DatosFiesta }

// deno-lint-ignore no-explicit-any
async function medir(admin: any, u: string, que: string, detalle = ''): Promise<void> {
  const { error } = await admin.from('analytics_events').insert({ event_name: 'tu_fiesta', user_id: u, detalle: `${que}|${detalle}`.slice(0, 120), path: '/mi-fiesta' });
  if (error) console.warn('[mi-fiesta] medir', error.message);
}

async function leerFilas({ admin, d }: Ctx): Promise<Fila[]> {
  const { data, error } = await admin.from('flash_bookings').select(CAMPOS)
    .eq('created_by', d.u).eq('source', 'particular').or(`event_date.eq.${d.f},fecha_pedida.eq.${d.f}`).order('created_at');
  if (error) throw new Error(`flash_bookings: ${error.message}`);
  return (data ?? []) as Fila[];
}

/** Mensajes con cada profesional, solo desde que se le mandó la solicitud. */
async function leerMensajes({ admin, d }: Ctx, filas: Fila[]): Promise<Map<string, Mensaje[]>> {
  const porPro = new Map<string, Mensaje[]>();
  const { data: convs, error } = await admin.from('conversations').select('id, participant_a, participant_b')
    .or(`participant_a.eq.${d.u},participant_b.eq.${d.u}`);
  if (error) throw new Error(`conversations: ${error.message}`);
  const de = new Map<string, Fila>();
  for (const c of (convs ?? []) as { id: string; participant_a: string; participant_b: string }[]) {
    const fila = filas.find(f => f.professional_user_id === (c.participant_a === d.u ? c.participant_b : c.participant_a));
    if (fila) de.set(c.id, fila);
  }
  if (!de.size) return porPro;
  const desde = [...de.values()].map(f => f.created_at).sort()[0];
  const { data: msgs, error: em } = await admin.from('messages').select('id, conversation_id, sender_id, content, created_at, deleted_at')
    .in('conversation_id', [...de.keys()]).gte('created_at', desde).order('created_at').order('id').limit(1000);
  if (em) throw new Error(`messages: ${em.message}`);
  for (const m of (msgs ?? []) as (Mensaje & { conversation_id: string })[]) {
    const f = de.get(m.conversation_id)!;
    if (Date.parse(m.created_at) < Date.parse(f.created_at)) continue;
    porPro.set(f.professional_user_id!, [...(porPro.get(f.professional_user_id!) ?? []), m]);
  }
  return porPro;
}

const otraCiudad = (c: string, f: Fila) => c.trim().toLowerCase() !== (f.event_location ?? '').trim().toLowerCase();

async function ver(x: Ctx, repetir = true): Promise<Record<string, unknown>> {
  const { admin, d } = x;
  const filas = await leerFilas(x);
  // Una por profesional: si hubiera dos, la que esté más adelantada.
  const peso = (f: Fila) => (CONFIRMADOS.includes(f.status) ? 2 : f.status === 'disponible' ? 1 : 0);
  const activas = [...new Map([...filas].sort((a, b) => peso(a) - peso(b)).filter(f => peso(f) && f.professional_user_id).map(f => [f.professional_user_id!, f])).values()];
  // Lo que pidió: mejor de una fila que no haya cambiado de día al acordarlo.
  const suyas = filas.filter(f => f.event_date === d.f);
  const base = suyas.find(f => leerPeticion(f.event_description).horario) ?? suyas[0] ?? filas[0];
  const p = leerPeticion(base?.event_description);
  const estado = estadoFiesta(filas);
  const { data: pref } = await admin.from('alert_preferences').select('whatsapp_activo, whatsapp_phone').eq('user_id', d.u).maybeSingle();
  const cabecera = {
    ok: true, estado, evento: p.tipo, fecha: d.f, ciudad: base?.event_location ?? '', horario: p.horario, servicio: p.servicio,
    canal: pref?.whatsapp_activo && pref?.whatsapp_phone ? 'whatsapp' : 'correo',
    // Quedan por contestar: la página puede decir que quizá lleguen más.
    pendientes: filas.filter(f => f.status === 'pending' && !f.escaparate).length,
  };
  if (!activas.length) return { ...cabecera, pros: [] };

  const [mensajes, { data: perfiles, error }] = await Promise.all([
    leerMensajes(x, activas),
    admin.from('profiles').select('user_id, display_name, photo_url, portfolio_urls, audio_session_urls, audio_url, audio_embed_url, sesion_tarjeta_url, subscription_tier, is_primary')
      .in('user_id', activas.map(f => f.professional_user_id)).order('is_primary', { ascending: false }),
  ]);
  if (error) throw new Error(`profiles: ${error.message}`);
  // deno-lint-ignore no-explicit-any
  const perfil = new Map<string, any>();
  for (const q of perfiles ?? []) if (!perfil.has(q.user_id)) perfil.set(q.user_id, q);

  // Los dos aceptaron pero el navegador se cerró antes de guardarlo: se registra ahora.
  if (repetir) {
    let cerrado = false;
    for (const f of activas) {
      if (f.status !== 'disponible' || estadoAcuerdo(mensajes.get(f.professional_user_id!) ?? [], d.u).estado !== 'cerrado') continue;
      const { data: ok, error: ec } = await admin.rpc('tu_fiesta_cerrar', { p_cliente: d.u, p_booking: f.id });
      if (ec) console.warn('[mi-fiesta] cerrar', ec.message);
      cerrado ||= ok === true;
    }
    if (cerrado) return await ver(x, false);
  }

  const confirmada = (f: Fila) => activas.some(o => o.id !== f.id && CONFIRMADOS.includes(o.status)
    && mismoServicio({ desc: o.event_description, rol: o.professional_role }, { desc: f.event_description, rol: f.professional_role }));
  const pros = activas.map(f => {
    const q = perfil.get(f.professional_user_id!) ?? {};
    const msgs = mensajes.get(f.professional_user_id!) ?? [];
    const a = estadoAcuerdo(msgs, d.u);
    const ultimo = ultimoMensaje(msgs, d.u);
    const hecho = CONFIRMADOS.includes(f.status);
    const situacion = hecho ? 'confirmado' : a.estado === 'elegido' || a.estado === 'propone' ? a.estado : 'libre';
    const pedido = Number(f.precio_orientativo) || null;
    const precio = hecho ? Number(f.agreed_price) || pedido : a.condiciones && situacion !== 'libre' ? a.condiciones.precio : pedido;
    return {
      id: f.id,
      nombre: String(q.display_name ?? f.professional_name ?? 'Profesional').trim(),
      rol: f.professional_role ?? '',
      fotos: [q.photo_url, ...(q.portfolio_urls ?? []).filter((u: string) => !ES_VIDEO.test(u))]
        .filter((u): u is string => typeof u === 'string' && FOTO.test(u)).filter((u, i, l) => l.indexOf(u) === i).slice(0, 3),
      sesiones: q.audio_session_urls ?? [], audio: q.audio_embed_url ?? q.audio_url ?? null, sesionElegida: q.sesion_tarjeta_url ?? null,
      precio,
      // «Desde» solo mientras sea su primer precio; lo propuesto en el chat ya es un precio cerrado.
      desde: situacion === 'libre' && !f.precio_total,
      horas: precio === pedido ? Number(f.precio_horas) || null : null,
      incluye: f.incluye ?? [], nota: f.professional_note ?? '',
      situacion, oferta: f.oferta_n,
      // El profesional propone otro día u otro sitio: el cliente tiene que verlo antes de aceptar.
      // Ya confirmado, lo que vale es lo acordado.
      otraFecha: hecho ? (f.event_date !== d.f ? f.event_date : null) : situacion === 'propone' && a.condiciones && a.condiciones.fecha !== d.f ? a.condiciones.fecha : null,
      otraCiudad: hecho ? (otraCiudad(f.event_location ?? '', base) ? f.event_location : null) : situacion === 'propone' && a.condiciones && otraCiudad(a.condiciones.ciudad, f) ? a.condiciones.ciudad : null,
      tarda: situacion === 'elegido' && !!a.desde && tocaAvisarSinConfirmar(a.desde, d.f),
      mensaje: ultimo, hilo: hilo(msgs, d.u),
      otrosPrecios: ultimo?.de === 'pro' && precio && situacion !== 'confirmado' ? preciosEnTexto(ultimo.texto, precio) : [],
      apartado: !!f.descartada_at,
      cubierto: !hecho && confirmada(f),
      _orden: [hecho ? 0 : 1, f.descartada_at ? 1 : 0, esPremium(q.subscription_tier) ? 0 : 1, Date.parse(f.disponible_at ?? f.created_at)],
    };
  }).sort((a, b) => { for (let i = 0; i < 4; i++) if (a._orden[i] !== b._orden[i]) return a._orden[i] - b._orden[i]; return 0; })
    .map(({ _orden: _, ...r }) => r);
  return { ...cabecera, pros };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
async function laFila(x: Ctx, id: unknown): Promise<Fila | null> {
  if (typeof id !== 'string' || !UUID.test(id)) return null;
  return (await leerFilas(x)).find(f => f.id === id && f.professional_user_id) ?? null;
}

// deno-lint-ignore no-explicit-any
async function quiero(x: Ctx, c: any): Promise<Record<string, unknown>> {
  const { admin, d } = x;
  const f = await laFila(x, c.id);
  if (!f) return { ...(await ver(x)), aviso: 'no_disponible' };
  const msgs = (await leerMensajes(x, [f])).get(f.professional_user_id!) ?? [];
  const a = estadoAcuerdo(msgs, d.u);
  // El precio que ha visto el cliente tiene que ser uno que el profesional haya dado: el suyo, el
  // que propone en el acuerdo o el de su último mensaje. Si cambió mientras miraba, se le enseña.
  const pedido = Number(f.precio_orientativo) || 0;
  const vigente = a.estado === 'propone' || a.estado === 'elegido' ? a.condiciones?.precio ?? pedido : pedido;
  const ultimo = ultimoMensaje(msgs, d.u);
  const validos = [vigente, ...(ultimo?.de === 'pro' ? preciosEnTexto(ultimo.texto, vigente) : [])];
  const precio = Number(c.precio);
  if (!validos.includes(precio) || !(precio > 0)) return { ...(await ver(x)), aviso: 'cambio_precio' };

  // Si ya hay una propuesta suya con ese precio se aceptan sus condiciones exactas (fecha y sitio
  // incluidos), siempre que el cliente las haya visto.
  let cond = a.estado === 'propone' && a.condiciones?.precio === precio ? a.condiciones.cruda : null;
  if (cond && a.condiciones!.fecha !== d.f && c.otraFecha !== a.condiciones!.fecha) return { ...(await ver(x)), aviso: 'cambio_fecha' };
  if (cond && otraCiudad(a.condiciones!.ciudad, f) && c.otraCiudad !== a.condiciones!.ciudad) return { ...(await ver(x)), aviso: 'cambio_ciudad' };
  cond ??= a.estado === 'elegido' && a.condiciones?.precio === precio ? a.condiciones.cruda : null;
  cond ??= condiciones({ fecha: d.f, ciudad: f.event_location, precio, evento: leerPeticion(f.event_description).tipo });
  if (!cond) return { ...(await ver(x)), aviso: 'no_disponible' };

  const { data: r, error } = await admin.rpc('tu_fiesta_quiero', { p_cliente: d.u, p_booking: f.id, p_cond: cond, p_oferta: Number.isInteger(c.oferta) ? c.oferta : -1 });
  if (error) throw new Error(`tu_fiesta_quiero: ${error.message}`);
  if (r.mensaje) {
    await medir(admin, d.u, 'quiere', f.id);
    const campos = Object.fromEntries(cond.split(';').map(p => [p[0], p.slice(2)]));
    await avisarPro(x, f, r.estado === 'propuesto'
      ? { type: 'acuerdo_propuesto', data: { message_id: r.mensaje, fecha: campos.f, ciudad: campos.c, precio: campos.p, evento: campos.e ?? '' } }
      : { type: 'new_message', data: {} });
  }
  return { ...(await ver(x)), aviso: r.estado };
}

/** Correo al profesional, como cuando le escriben desde el chat. El push sale solo de la base. */
async function avisarPro(x: Ctx, f: Fila, correo: { type: string; data: Record<string, unknown> }): Promise<void> {
  const quien = (f.requester_name ?? '').trim().slice(0, 60) || 'Tu cliente';
  await fetch(`${x.url}/functions/v1/send-email`, {
    method: 'POST', headers: { Authorization: `Bearer ${x.key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: correo.type, data: { user_id: f.professional_user_id, sender_name: quien, ...correo.data } }),
  }).then(r => { if (!r.ok) console.warn('[mi-fiesta] correo al profesional', r.status); })
    .catch(err => console.warn('[mi-fiesta] correo al profesional', err));
}

const lista = (v: unknown) => (Array.isArray(v) ? v.filter((o): o is string => typeof o === 'string').slice(0, 6) : []);

// deno-lint-ignore no-explicit-any
async function escribir(x: Ctx, c: any): Promise<Record<string, unknown>> {
  const f = await laFila(x, c.id);
  if (!f) return { ...(await ver(x)), aviso: 'no_disponible' };
  const tope = Number(c.tope);
  const texto = c.accion === 'duda' ? textoDuda(lista(c.opciones), typeof c.texto === 'string' ? c.texto : '')
    : textoAjuste(lista(c.opciones), tope >= 1 && tope <= 100_000 ? Math.round(tope) : null);
  if (!texto) return { ok: false, motivo: 'vacio' };
  const { data: r, error } = await x.admin.rpc('tu_fiesta_escribir', { p_cliente: x.d.u, p_booking: f.id, p_texto: texto });
  if (error) throw new Error(`tu_fiesta_escribir: ${error.message}`);
  if (r.estado === 'enviado') {
    await medir(x.admin, x.d.u, c.accion, f.id);
    await avisarPro(x, f, { type: 'new_message', data: {} });
  }
  return { ...(await ver(x)), aviso: r.estado === 'ya' ? 'enviado' : r.estado };
}

// deno-lint-ignore no-explicit-any
async function ninguno(x: Ctx, c: any): Promise<Record<string, unknown>> {
  const { admin, d, url, key } = x;
  const { data: r, error } = await admin.rpc('tu_fiesta_ninguno', { p_cliente: d.u, p_fecha: d.f });
  if (error) throw new Error(`tu_fiesta_ninguno: ${error.message}`);
  if (r.estado !== 'apartados') return { ...(await ver(x)), aviso: r.estado === 'ya' ? 'buscando' : r.estado };

  const motivos = lista(c.motivos).filter(m => MOTIVOS_NINGUNO.includes(m));
  await medir(admin, d.u, 'ninguno', motivos.join(','));
  const { data: cola } = await admin.from('reparto_cola').select('*').eq('created_by', d.u).eq('event_date', d.f).eq('escaparate', false).order('orden');
  const entran = await entrar(admin, url, key, ((cola ?? []) as EnCola[]).slice(0, 3));
  const filas = await leerFilas(x);
  if (!entran && !filas.some(f => f.status === 'pending' && !f.escaparate)) await avisarXpeak(x, filas[0], motivos);
  return { ...(await ver(x)), aviso: 'buscando' };
}

/** No queda nadie en la cola: lo busca XPEAK a mano. */
async function avisarXpeak(x: Ctx, f: Fila, motivos: string[]): Promise<void> {
  const NOMBRES: Record<string, string> = { precio: 'se le va de precio', estilo: 'busca otro estilo', mas_gente: 'quiere ver a más gente' };
  const p = leerPeticion(f.event_description);
  const precios = (await leerFilas(x)).filter(o => o.descartada_at && o.precio_orientativo).map(o => `${o.professional_name ?? 'Profesional'} ${euros(Number(o.precio_orientativo))} €`);
  const quien = (f.requester_name ?? 'Un cliente').trim();
  const fecha = x.d.f.split('-').reverse().join('/');
  await fetch(`${x.url}/functions/v1/send-email`, {
    method: 'POST', headers: { Authorization: `Bearer ${x.key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'contact_form', data: {
      name: quien, email: 'info@xpeak.es', subject: `${quien} no ha elegido a nadie y no quedan más en la cola`,
      message: `Pide ${p.servicio || 'profesional'} para ${p.tipo || 'su fiesta'} el ${fecha} en ${f.event_location ?? 'sitio por confirmar'}. Motivo: ${motivos.map(m => NOMBRES[m]).join(', ') || 'no lo dice'}. Ha visto a: ${precios.join(', ') || 'nadie con precio'}. Hay que buscarle a alguien a mano.`,
    } }),
  }).catch(err => console.warn('[mi-fiesta] aviso a XPEAK', err));
}
