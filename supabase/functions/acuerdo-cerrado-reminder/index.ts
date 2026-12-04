// Trayectoria verificada (22 nov 2026): a los 3 días del evento XPEAK pregunta
// a cada parte de una contratación "¿se cerró el acuerdo?" (Sí / No). Sirve para
// medir cuántos acuerdos salen de XPEAK y cuántos coinciden entre las dos partes.
// Lo lanza el cron (secreto interno, ver _shared/soloInterno.ts). Cada parte
// recibe UNA sola pregunta por contratación. Todo sale como XPEAK.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { esLlamadaInterna, noAutorizado } from '../_shared/soloInterno.ts';
import { contratacionesParaPreguntar, dejoContacto, firmarAcuerdo, firmarGrupo, gruposClienteParaPreguntar, type Contratacion, type ItemCliente } from '../_shared/trayectoria.ts';
import { leerDescripcion } from '../_shared/comparativa.ts';
import { enviarWhatsApp } from '../_shared/whatsapp.ts';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const esDemo = (e: string) => e.trim().toLowerCase().startsWith('demo.') && e.trim().toLowerCase().endsWith('@xpeak.es');

Deno.serve(async (req) => {
  if (!esLlamadaInterna(req)) return noAutorizado();
  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const db = createClient(url, service);

  const ahora = new Date();
  const dia = (d: number) => new Date(ahora.getTime() - d * 24 * 3600_000).toISOString().slice(0, 10);
  const desde = dia(60), hasta = dia(3);

  const contrataciones: Contratacion[] = [];
  // Lado del cliente de las conversaciones sin contratación formal: un solo
  // correo por solicitud con todos los profesionales (4 dic 2026).
  const itemsCliente: ItemCliente[] = [];

  // Contrataciones por Flash Booking (sin los autorregistros: son pruebas propias).
  const { data: flash, error: errFlash } = await db.from('flash_bookings')
    .select('id, created_by, professional_user_id, professional_name, event_description, event_date, es_autorregistro')
    .in('status', ['confirmed', 'completed'])
    .gte('event_date', desde).lte('event_date', hasta)
    .not('professional_user_id', 'is', null).not('created_by', 'is', null);
  if (errFlash) { console.error('[acuerdo-cerrado-reminder] flash', errFlash); return json({ error: errFlash.message }, 500); }
  for (const b of flash ?? []) {
    if (b.es_autorregistro) continue;
    contrataciones.push({
      origen: 'flash', origen_id: b.id, fecha: b.event_date,
      titulo: (b.event_description || `Evento con ${b.professional_name}`).slice(0, 80),
      partes: [b.created_by, b.professional_user_id],
    });
  }

  // Contrataciones por solicitud de evento (el organizador eligió y contrató).
  const { data: resp, error: errResp } = await db.from('event_request_responses')
    .select('id, professional_user_id, event_requests!inner(client_user_id, event_type, city, event_date)')
    .not('hired_at', 'is', null)
    .gte('event_requests.event_date', desde).lte('event_requests.event_date', hasta);
  if (errResp) { console.error('[acuerdo-cerrado-reminder] solicitudes', errResp); return json({ error: errResp.message }, 500); }
  for (const r of (resp ?? []) as any[]) {
    const q = Array.isArray(r.event_requests) ? r.event_requests[0] : r.event_requests;
    if (!q || !UUID.test(q.client_user_id ?? '')) continue;
    contrataciones.push({
      origen: 'solicitud', origen_id: r.id, fecha: q.event_date,
      titulo: [q.event_type, q.city].filter(Boolean).join(' en ').slice(0, 80) || 'Evento',
      partes: [q.client_user_id, r.professional_user_id],
    });
  }
  // Conversaciones con fecha pero sin contratación formal (3 dic 2026): el DJ
  // se puso "disponible" a una oferta, o respondió a una solicitud sin que lo
  // contrataran, y hablaron por chat. No sabemos si se cerró: se pregunta igual
  // y, si los DOS dicen Sí, pueden valorarse (política reviews_insert_acuerdo_doble_si).
  const hayChat = async (a: string, b: string) => {
    const { data } = await db.from('conversations').select('id')
      .or(`and(participant_a.eq.${a},participant_b.eq.${b}),and(participant_a.eq.${b},participant_b.eq.${a})`)
      .limit(1);
    return (data ?? []).length > 0;
  };

  const { data: disp, error: errDisp } = await db.from('flash_bookings')
    .select('id, created_by, professional_user_id, professional_name, event_description, event_date, es_autorregistro')
    .eq('status', 'disponible')
    .gte('event_date', desde).lte('event_date', hasta)
    .not('professional_user_id', 'is', null).not('created_by', 'is', null);
  if (errDisp) { console.error('[acuerdo-cerrado-reminder] disponibles', errDisp); return json({ error: errDisp.message }, 500); }
  for (const b of disp ?? []) {
    if (b.es_autorregistro || b.created_by === b.professional_user_id) continue;
    if (!(await hayChat(b.created_by, b.professional_user_id))) continue;
    contrataciones.push({
      origen: 'flash', origen_id: b.id, fecha: b.event_date,
      titulo: (b.event_description || `Evento con ${b.professional_name}`).slice(0, 80),
      // Al cliente se le pregunta aparte, una sola vez con la lista (itemsCliente):
      // antes le llegaba un correo idéntico por cada profesional.
      partes: [b.professional_user_id],
    });
    itemsCliente.push({ origen: 'flash', origen_id: b.id, fecha: b.event_date, cliente: b.created_by, clave: b.event_description ?? '' });
  }

  const { data: sinContratar, error: errSin } = await db.from('event_request_responses')
    .select('id, request_id, professional_user_id, event_requests!inner(client_user_id, event_type, city, event_date)')
    .is('hired_at', null)
    .gte('event_requests.event_date', desde).lte('event_requests.event_date', hasta);
  if (errSin) { console.error('[acuerdo-cerrado-reminder] sin contratar', errSin); return json({ error: errSin.message }, 500); }
  for (const r of (sinContratar ?? []) as any[]) {
    const q = Array.isArray(r.event_requests) ? r.event_requests[0] : r.event_requests;
    if (!q || !UUID.test(q.client_user_id ?? '') || q.client_user_id === r.professional_user_id) continue;
    if (!(await hayChat(q.client_user_id, r.professional_user_id))) continue;
    contrataciones.push({
      origen: 'solicitud', origen_id: r.id, fecha: q.event_date,
      titulo: [q.event_type, q.city].filter(Boolean).join(' en ').slice(0, 80) || 'Evento',
      partes: [r.professional_user_id], // al cliente, en un solo correo (ver arriba)
    });
    itemsCliente.push({ origen: 'solicitud', origen_id: r.id, fecha: q.event_date, cliente: q.client_user_id, clave: String(r.request_id ?? '') });
  }

  if (!contrataciones.length && !itemsCliente.length) return json({ ok: true, preguntadas: 0 });

  const todosIds = [...new Set([...contrataciones.map(c => c.origen_id), ...itemsCliente.map(c => c.origen_id)])];
  const { data: hechas } = todosIds.length
    ? await db.from('acuerdo_respuestas').select('origen, origen_id, user_id').in('origen_id', todosIds)
    : { data: [] as { origen: string; origen_id: string; user_id: string }[] };
  const ya = new Set((hechas ?? []).map(h => `${h.origen}:${h.origen_id}:${h.user_id}`));

  let enviadas = 0;
  const errores: string[] = [];
  for (const p of contratacionesParaPreguntar(ahora, contrataciones, ya)) {
    // Sin correo real (cuenta demo o sin correo) no se pregunta ni se cuenta como "preguntada".
    const { data: u } = await db.auth.admin.getUserById(p.user_id);
    const email = u?.user?.email;
    if (!email || esDemo(email)) continue;

    // Se reserva la fila antes de enviar: si dos ejecuciones coinciden, solo una envía.
    // Solo un duplicado (23505) se salta en silencio; cualquier otro error se anota.
    const { error: errIns } = await db.from('acuerdo_respuestas')
      .insert({ origen: p.origen, origen_id: p.origen_id, user_id: p.user_id });
    if (errIns) {
      if (errIns.code !== '23505') { console.error('[acuerdo-cerrado-reminder] reserva', errIns); errores.push(p.user_id); }
      continue;
    }
    const { data: perfil } = await db.from('profiles').select('display_name')
      .eq('user_id', p.user_id).order('is_primary', { ascending: false }).limit(1).maybeSingle();
    const enlace = await firmarAcuerdo(p.origen, p.origen_id, p.user_id);
    let res: Response;
    try {
      res = await fetch(`${url}/functions/v1/send-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${service}`, 'x-internal-secret': Deno.env.get('INTERNAL_SECRET') ?? '' },
        body: JSON.stringify({
          type: 'acuerdo_cerrado',
          data: { email, name: perfil?.display_name || 'Hola', titulo: p.titulo, fecha: p.fecha, enlace },
        }),
      });
    } catch (e) {
      // Error de red: no sabemos si el correo salió. La fila se queda reservada para
      // no mandar dos correos (preferimos una pregunta perdida a una repetida).
      console.error('[acuerdo-cerrado-reminder] envío ambiguo', e);
      errores.push(p.user_id);
      continue;
    }
    if (res.ok) {
      enviadas++;
      // Premium con WhatsApp activado: la misma pregunta por WhatsApp, con el
      // botón a la página donde responde y valora. Sin claves de Meta no hace nada.
      await enviarWhatsApp(db, { user_id: p.user_id, title: '', body: p.titulo, url: enlace }, 'servicio');
      continue;
    }
    // send-email contestó con un error: el correo no salió. Se libera la fila para
    // reintentar mañana y no contar como "sin respuesta".
    errores.push(p.user_id);
    await db.from('acuerdo_respuestas').delete()
      .eq('origen', p.origen).eq('origen_id', p.origen_id).eq('user_id', p.user_id).is('respuesta', null);
  }
  // ── Cliente: "¿con quién lo cerraste?", un correo por solicitud ──
  // Interruptor 'pregunta_cliente_grupo' (sin fila = apagado): no se manda
  // hasta que la página /acuerdo-cerrado que entiende el enlace esté publicada.
  const { data: sw } = await db.from('interruptores').select('activo').eq('clave', 'pregunta_cliente_grupo').maybeSingle();
  const gruposCliente = sw?.activo ? gruposClienteParaPreguntar(ahora, itemsCliente, ya) : [];
  for (const g of gruposCliente) {
    const { data: u } = await db.auth.admin.getUserById(g.user_id);
    const email = u?.user?.email;
    if (!email || esDemo(email)) continue;

    // Profesionales de cada fila, en el orden del grupo.
    const opciones: { id: string; pro: string; nombre: string }[] = [];
    let evento: string | null = null, lugar = '';
    if (g.origen === 'flash') {
      const { data: fs } = await db.from('flash_bookings')
        .select('id, professional_user_id, professional_name, event_description, event_location').in('id', g.ids);
      for (const id of g.ids) {
        const f = (fs ?? []).find(x => x.id === id);
        if (f?.professional_user_id) opciones.push({ id, pro: f.professional_user_id, nombre: (f.professional_name ?? '').trim() });
        if (f && !evento) { evento = leerDescripcion(f.event_description).tipo; lugar = f.event_location ?? ''; }
      }
    } else {
      const { data: rs } = await db.from('event_request_responses')
        .select('id, professional_user_id, event_requests!inner(event_type, city)').in('id', g.ids);
      for (const id of g.ids) {
        const r = (rs ?? []).find((x: any) => x.id === id) as any;
        const q = r && (Array.isArray(r.event_requests) ? r.event_requests[0] : r.event_requests);
        if (r?.professional_user_id) opciones.push({ id, pro: r.professional_user_id, nombre: '' });
        if (q && !evento) { evento = q.event_type ?? null; lugar = q.city ?? ''; }
      }
    }
    if (!opciones.length) continue;
    // Solo si hubo trato (4 dic 2026, caso Patricia): el cliente escribió a alguno
    // o algún profesional le dejó teléfono, Instagram o WhatsApp (pudieron seguir
    // por fuera). Si nadie pasó de saludar, "¿con quién lo cerraste?" no tiene sentido.
    const { data: convs } = await db.from('conversations').select('id')
      .or(opciones.map(o => `and(participant_a.eq.${g.user_id},participant_b.eq.${o.pro}),and(participant_a.eq.${o.pro},participant_b.eq.${g.user_id})`).join(','));
    const convIds = (convs ?? []).map((c: { id: string }) => c.id);
    const { count: escritos } = convIds.length
      ? await db.from('messages').select('id', { count: 'exact', head: true }).in('conversation_id', convIds).eq('sender_id', g.user_id).is('deleted_at', null)
      : { count: 0 };
    let huboTrato = !!escritos;
    if (!huboTrato && convIds.length) {
      const { data: suyos } = await db.from('messages').select('content, photo_url')
        .in('conversation_id', convIds).in('sender_id', opciones.map(o => o.pro)).is('deleted_at', null).limit(200);
      huboTrato = (suyos ?? []).some((m: { content: string | null }) => dejoContacto(m.content));
      // Teléfono dentro de una foto: la lee el modelo de visión (solo leer, no oculta ni registra).
      const fotos = (suyos ?? []).map((m: { photo_url: string | null }) => m.photo_url).filter((x: string | null): x is string => !!x).slice(0, 5);
      for (const name of fotos) {
        if (huboTrato) break;
        try {
          const r = await fetch(`${url}/functions/v1/scan-image-contact`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${service}`, 'x-internal-secret': Deno.env.get('INTERNAL_SECRET') ?? '' },
            body: JSON.stringify({ action: 'solo_leer', bucket: 'message-attachments', name }),
          });
          if (!r.ok) console.error('[acuerdo-cerrado-reminder] foto', r.status, (await r.text()).slice(0, 200));
          else huboTrato = (await r.json())?.contacto === true;
        } catch (e) { console.error('[acuerdo-cerrado-reminder] foto', e); }
      }
    }
    if (!huboTrato) continue;
    const { data: perfiles } = await db.from('profiles').select('user_id, display_name, specialty, zone, photo_url, is_primary')
      .in('user_id', opciones.map(o => o.pro)).order('is_primary', { ascending: false });
    const perfilDe = (id: string) => (perfiles ?? []).find(p => p.user_id === id);
    const { data: cli } = await db.from('profiles').select('display_name')
      .eq('user_id', g.user_id).order('is_primary', { ascending: false }).limit(1).maybeSingle();

    const ids = opciones.map(o => o.id);
    const { error: errIns } = await db.from('acuerdo_respuestas')
      .insert(ids.map(id => ({ origen: g.origen, origen_id: id, user_id: g.user_id })));
    if (errIns) {
      if (errIns.code !== '23505') { console.error('[acuerdo-cerrado-reminder] reserva cliente', errIns); errores.push(g.user_id); }
      continue;
    }
    const enlace = await firmarGrupo(g.origen, ids, g.user_id);
    const tarjetas = opciones.map(o => {
      const p = perfilDe(o.pro);
      return {
        nombre: (p?.display_name ?? o.nombre ?? '').trim() || 'Profesional',
        oficio: p?.specialty ?? '', zona: p?.zone ?? '', foto: p?.photo_url ?? '',
        enlace: `${enlace}&e=${o.id}`,
      };
    });
    let ok = false;
    try {
      const res = await fetch(`${url}/functions/v1/send-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${service}`, 'x-internal-secret': Deno.env.get('INTERNAL_SECRET') ?? '' },
        body: JSON.stringify({
          type: 'acuerdo_cliente',
          data: { email, name: cli?.display_name?.trim() || 'Hola', evento, lugar, fecha: g.fecha, tarjetas, enlace_ninguno: `${enlace}&e=ninguno` },
        }),
      });
      ok = res.ok;
      if (!ok) console.error('[acuerdo-cerrado-reminder] send-email cliente', res.status, await res.text());
    } catch (e) {
      console.error('[acuerdo-cerrado-reminder] envío ambiguo cliente', e);
      errores.push(g.user_id);
      continue; // no sabemos si salió: la reserva se queda (mejor perder una que repetirla)
    }
    if (ok) { enviadas++; continue; }
    errores.push(g.user_id);
    await db.from('acuerdo_respuestas').delete()
      .eq('origen', g.origen).in('origen_id', ids).eq('user_id', g.user_id).is('respuesta', null);
  }

  return json({ ok: errores.length === 0, preguntadas: enviadas, errores: errores.length });
});
