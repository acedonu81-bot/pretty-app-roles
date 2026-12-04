// Trayectoria verificada (22 nov 2026): respuesta a "¿se cerró el acuerdo?"
// desde el correo, sin cuenta. xpeak.es/acuerdo-cerrado llama aquí:
//   { t, accion: 'ver' }                         → qué evento se pregunta
//   { t, accion: 'responder', r: 'si' | 'no' }   → guarda la respuesta, una vez
//   { t, accion: 'anadir' }                      → el profesional que dijo Sí lo añade a su trayectoria
// Se responde solo por POST tras pulsar un botón. Cuando las DOS partes dicen
// Sí, el evento de la trayectoria del profesional pasa a "Contrato XPEAK".
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { acuerdoCerrado, eventoCoincide, leerAcuerdo, leerGrupo, respuestasDeEleccion } from '../_shared/trayectoria.ts';
import { leerDescripcion } from '../_shared/comparativa.ts';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// deno-lint-ignore no-explicit-any
type Db = any;

// Datos del evento, según de dónde venga la contratación.
async function cargarEvento(db: Db, o: 'flash' | 'solicitud', i: string) {
  let titulo = 'tu evento', fecha = '', profesionalId: string | null = null, nombre = '', tipo: string | null = null, lugar = '';
  if (o === 'flash') {
    const { data: b } = await db.from('flash_bookings')
      .select('event_description, professional_name, event_date, professional_user_id, event_location').eq('id', i).maybeSingle();
    if (b) {
      titulo = (b.event_description || `Evento con ${b.professional_name}`).slice(0, 80); fecha = b.event_date; profesionalId = b.professional_user_id;
      nombre = (b.professional_name ?? '').trim(); tipo = leerDescripcion(b.event_description).tipo; lugar = b.event_location ?? '';
    }
  } else {
    const { data: x } = await db.from('event_request_responses')
      .select('professional_user_id, event_requests!inner(event_type, city, event_date)').eq('id', i).maybeSingle();
    const q = x && ((Array.isArray((x as any).event_requests) ? (x as any).event_requests[0] : (x as any).event_requests));
    if (x && q) {
      titulo = ([q.event_type, q.city].filter(Boolean).join(' en ') || 'Evento').slice(0, 80); fecha = q.event_date; profesionalId = x.professional_user_id;
      tipo = q.event_type ?? null; lugar = q.city ?? '';
    }
  }
  return { titulo, fecha, profesionalId, nombre, tipo, lugar };
}

// Las DOS partes dijeron Sí: aviso para valorar y, si el profesional ya tiene el
// evento en su trayectoria, sube a "Contrato XPEAK".
async function alDobleSi(db: Db, o: 'flash' | 'solicitud', filas: { user_id: string; evento_id: string | null }[],
  ev: { titulo: string; fecha: string; profesionalId: string | null }, ahora: string) {
  const { titulo, fecha, profesionalId } = ev;
  const cliente = filas.map(f => f.user_id).find(u => u !== profesionalId);
  if (cliente && profesionalId) {
    await db.from('notifications').insert({
      user_id: cliente, type: 'pedir_valoracion',
      title: 'Ya puedes valorar el servicio',
      body: `Los dos habéis confirmado que se hizo ${titulo}. Cuéntanos qué tal fue.`,
      link: `/p/${profesionalId}#resenas`,
    });
  }
  if (profesionalId && o === 'flash') {
    await db.from('notifications').insert({
      user_id: profesionalId, type: 'pedir_valoracion',
      title: 'Ya puedes valorar al organizador',
      body: `Los dos habéis confirmado que se hizo ${titulo}. Cuéntanos qué tal fue la experiencia.`,
      link: '/dashboard?view=flashbooking&tab=solicitudes&valorar=1',
    });
  }
  const eventoId = filas.find(f => f.evento_id)?.evento_id;
  if (eventoId) {
    // Solo sube si el evento no se editó después de añadirlo desde el acuerdo.
    const { data: tev } = await db.from('trayectoria_eventos').select('titulo, fecha, user_id').eq('id', eventoId).maybeSingle();
    if (eventoCoincide(tev, { titulo, fecha, profesionalId })) {
      await db.from('trayectoria_eventos').update({ origen: 'xpeak', estado: 'confirmado', confirmado_at: ahora }).eq('id', eventoId);
    }
  }
}

// "¿Con quién lo cerraste?" del cliente (4 dic 2026): un enlace para varios
// profesionales. Elegir uno es Sí en su fila y No en las demás; "ninguno", No en todas.
async function responderGrupo(db: Db, g: { o: 'flash' | 'solicitud'; g: string[]; u: string }, accion: unknown, eleccion: unknown) {
  const { data: mias } = await db.from('acuerdo_respuestas').select('origen_id, respuesta')
    .eq('origen', g.o).eq('user_id', g.u).in('origen_id', g.g);
  if ((mias ?? []).length !== g.g.length) return json({ error: 'El enlace no es válido' }, 400);

  const eventos = await Promise.all(g.g.map(i => cargarEvento(db, g.o, i)));
  const { data: perfiles } = await db.from('profiles').select('user_id, display_name, specialty, zone, photo_url, is_primary')
    .in('user_id', eventos.map(e => e.profesionalId).filter(Boolean) as string[]).order('is_primary', { ascending: false });
  const opciones = g.g.map((id, k) => {
    const p = (perfiles ?? []).find((x: any) => x.user_id === eventos[k].profesionalId);
    return { id, nombre: (p?.display_name ?? eventos[k].nombre ?? '').trim() || 'Profesional', oficio: p?.specialty ?? '', zona: p?.zone ?? '', foto: p?.photo_url ?? '' };
  });
  const elegidoDe = (filas: { origen_id: string; respuesta: string | null }[]) =>
    filas.some(f => f.respuesta) ? (filas.find(f => f.respuesta === 'si')?.origen_id ?? 'ninguno') : null;

  // ¿Puede valorar ya? Solo si el profesional elegido también dijo Sí.
  const valorar = async (elegido: string | null) => {
    if (!elegido || elegido === 'ninguno') return null;
    const k = g.g.indexOf(elegido);
    const pro = eventos[k]?.profesionalId;
    if (!pro) return null;
    const { data: suya } = await db.from('acuerdo_respuestas').select('respuesta')
      .eq('origen', g.o).eq('origen_id', elegido).eq('user_id', pro).maybeSingle();
    return suya?.respuesta === 'si' ? pro : null;
  };

  const e0 = eventos[0];
  const base = { ok: true, grupo: true, tipo: e0.tipo, lugar: e0.lugar, fecha: e0.fecha, opciones };
  const yaElegido = elegidoDe(mias ?? []);
  if (accion === 'ver' || yaElegido) return json({ ...base, elegido: yaElegido, valorarA: await valorar(yaElegido) });

  if (accion !== 'responder' || typeof eleccion !== 'string') return json({ error: 'Respuesta no válida' }, 400);
  const r = respuestasDeEleccion(g.g, eleccion);
  if (!r) return json({ error: 'Respuesta no válida' }, 400);
  const ahora = new Date().toISOString();
  for (const id of g.g) {
    const { error } = await db.from('acuerdo_respuestas').update({ respuesta: r[id], respondido_at: ahora })
      .eq('origen', g.o).eq('origen_id', id).eq('user_id', g.u).is('respuesta', null);
    if (error) throw error;
  }
  await db.from('analytics_events').insert({ event_name: 'acuerdo_respuesta', user_id: g.u, detalle: `${g.o}|grupo|${eleccion}`, path: '/acuerdo-cerrado' });

  if (eleccion !== 'ninguno') {
    const { data: filas } = await db.from('acuerdo_respuestas').select('user_id, respuesta, evento_id').eq('origen', g.o).eq('origen_id', eleccion);
    if (acuerdoCerrado((filas ?? []).map((f: any) => f.respuesta as 'si' | 'no' | null))) {
      await alDobleSi(db, g.o, filas ?? [], eventos[g.g.indexOf(eleccion)], ahora);
    }
  }
  return json({ ...base, elegido: eleccion, valorarA: await valorar(eleccion) });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  try {
    const { t, accion, r, eleccion } = await req.json();
    const db = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
    const d = typeof t === 'string' ? await leerAcuerdo(t) : null;
    if (!d) {
      const g = typeof t === 'string' ? await leerGrupo(t) : null;
      if (g) return await responderGrupo(db, g, accion, eleccion);
      return json({ error: 'El enlace no es válido' }, 400);
    }

    const { data: filas } = await db.from('acuerdo_respuestas')
      .select('user_id, respuesta, evento_id').eq('origen', d.o).eq('origen_id', d.i);
    const mia = (filas ?? []).find(f => f.user_id === d.u);
    if (!mia) return json({ error: 'El enlace no es válido' }, 400);

    const ev = await cargarEvento(db, d.o, d.i);
    const { titulo, fecha, profesionalId } = ev;
    const esProfesional = !!profesionalId && profesionalId === d.u;
    // Valorar (3 dic 2026): con doble Sí, quien no es el profesional puede
    // valorarlo en su ficha (/p/<id>#resenas). La BD lo permite con
    // reviews_insert_acuerdo_doble_si; aquí solo se enseña el botón.
    const valorarA = (dobleSi: boolean) => (dobleSi && !esProfesional && profesionalId) ? profesionalId : null;
    // El DJ valora al organizador desde Solicitudes (solo existe para ofertas flash).
    const valorarOrganizador = (dobleSi: boolean) => dobleSi && esProfesional && d.o === 'flash';
    const respuestas = (filas ?? []).map((f: any) => f.respuesta as 'si' | 'no' | null);
    const base = {
      ok: true, titulo, fecha, respuesta: mia.respuesta, esProfesional, anadido: !!mia.evento_id,
      valorarA: valorarA(acuerdoCerrado(respuestas)), valorarOrganizador: valorarOrganizador(acuerdoCerrado(respuestas)),
    };

    if (accion === 'ver') return json(base);

    if (accion === 'responder') {
      if (r !== 'si' && r !== 'no') return json({ error: 'Respuesta no válida' }, 400);
      if (mia.respuesta) return json(base); // ya contestó: no se pisa
      const ahora = new Date().toISOString();
      const { error } = await db.from('acuerdo_respuestas').update({ respuesta: r, respondido_at: ahora })
        .eq('origen', d.o).eq('origen_id', d.i).eq('user_id', d.u).is('respuesta', null);
      if (error) throw error;
      await db.from('analytics_events').insert({ event_name: 'acuerdo_respuesta', user_id: d.u, detalle: `${d.o}|${d.i}|${r}`, path: '/acuerdo-cerrado' });

      // ¿Las dos partes dicen Sí? Si el profesional ya tiene el evento en su trayectoria, sube a "Contrato XPEAK".
      const todas = (filas ?? []).map(f => (f.user_id === d.u ? r : f.respuesta) as 'si' | 'no' | null);
      if (acuerdoCerrado(todas)) await alDobleSi(db, d.o, filas ?? [], ev, ahora);
      return json({ ...base, respuesta: r, valorarA: valorarA(acuerdoCerrado(todas)), valorarOrganizador: valorarOrganizador(acuerdoCerrado(todas)) });
    }

    if (accion === 'anadir') {
      if (!esProfesional || mia.respuesta !== 'si') return json({ error: 'No se puede añadir' }, 403);
      if (mia.evento_id) return json({ ...base, anadido: true });
      if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !UUID.test(d.u)) return json({ error: 'Faltan datos del evento' }, 400);
      const { data: ev, error } = await db.from('trayectoria_eventos')
        .insert({ user_id: d.u, titulo: titulo.length >= 3 ? titulo : 'Evento', fecha }).select('id').single();
      if (error || !ev) throw error ?? new Error('Sin evento');
      await db.from('acuerdo_respuestas').update({ evento_id: ev.id }).eq('origen', d.o).eq('origen_id', d.i).eq('user_id', d.u);
      // Si el organizador ya había dicho Sí, el evento nace con el sello fuerte.
      const otra = (filas ?? []).filter(f => f.user_id !== d.u).map(f => f.respuesta as 'si' | 'no' | null);
      if (acuerdoCerrado(['si', ...otra])) {
        await db.from('trayectoria_eventos').update({ origen: 'xpeak', estado: 'confirmado', confirmado_at: new Date().toISOString() }).eq('id', ev.id);
      }
      return json({ ...base, anadido: true });
    }
    return json({ error: 'Respuesta no válida' }, 400);
  } catch (e) {
    console.error('[acuerdo-cerrado-responder]', e);
    return json({ error: 'Error inesperado' }, 500);
  }
});
