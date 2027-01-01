// Enlace «Pide tu reseña» (1 ene 2027), sin sesión. La página xpeak.es/valorar llama aquí:
//   { p, accion: 'ver' }            → a quién se valora
//   { p, accion: 'enviar', ... }    → guarda la reseña aparte y manda el correo para confirmarla
//   { c, accion: 'ver' }            → qué se va a confirmar (no cambia nada)
//   { c, accion: 'confirmar' }      → correo confirmado: pasa a moderación (approved=false)
// Se confirma con un POST al pulsar: un antivirus que abra el correo no confirma por nadie.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { comprobarEmail } from '../_shared/comprobarEmail.ts';
import { hoyMadrid } from '../_shared/invitacionReglas.ts';
import { hayCupo, origenDe } from '../_shared/invitacionServidor.ts';
import { esUuid, firmarResena, leerResena, validarResena } from '../_shared/resenaEnlace.ts';
import { correosDelUsuario, esCorreoPropio } from '../_shared/trayectoria.ts';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
// Los avisos para quien escribe van con 200: el navegador no lee el texto de un error 4xx.
const aviso = (texto: string) => json({ ok: false, aviso: texto });

const DIA = 24 * 60;
const SIN_RESENAS = ['empresario', 'pending'];

// Solo fichas aprobadas, lo mismo que puede ver cualquiera sin sesión.
// deno-lint-ignore no-explicit-any
async function profesional(db: any, userId: string) {
  const { data } = await db.from('profiles').select('display_name, photo_url, specialty, zone, role')
    .eq('user_id', userId).eq('validation_status', 'approved').order('is_primary', { ascending: false }).limit(1).maybeSingle();
  if (!data || SIN_RESENAS.includes(data.role)) return null;
  return { nombre: data.display_name || 'el profesional', foto: data.photo_url, oficio: data.specialty, zona: data.zone };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  try {
    const body = await req.json();
    const url = Deno.env.get('SUPABASE_URL') ?? '';
    const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const db = createClient(url, service);

    if (typeof body?.c === 'string') {
      const id = await leerResena(body.c);
      if (!id) return json({ error: 'El enlace no es válido' }, 400);
      const { data: fila } = await db.from('resenas_por_confirmar').select('reviewed_user_id, rating, comment, confirmado_at').eq('id', id).maybeSingle();
      const pro = fila && await profesional(db, fila.reviewed_user_id);
      if (!fila || !pro) return json({ error: 'El enlace no es válido' }, 400);
      const datos = { ok: true, ...pro, rating: fila.rating, comment: fila.comment };
      if (body.accion === 'ver') return json({ ...datos, ya: !!fila.confirmado_at });
      if (body.accion !== 'confirmar') return json({ error: 'Acción no válida' }, 400);
      const { data: resultado, error } = await db.rpc('confirmar_resena', { p_id: id });
      if (error) throw error;
      if (resultado === 'no_existe') return json({ error: 'El enlace no es válido' }, 400);
      // El aviso al admin lo manda el disparador de la tabla reviews.
      if (resultado === 'ok') {
        await db.from('analytics_events').insert({ event_name: 'resena_enlace', detalle: `confirma|${fila.reviewed_user_id}|${fila.rating}`, path: '/valorar' });
      }
      return json({ ...datos, ya: resultado !== 'ok' });
    }

    if (!esUuid(body?.p)) return json({ error: 'El enlace no es válido' }, 400);
    const pro = await profesional(db, body.p);
    if (!pro) return json({ error: 'El enlace no es válido' }, 404);
    if (body.accion === 'ver') return json({ ok: true, ...pro });
    if (body.accion !== 'enviar') return json({ error: 'Acción no válida' }, 400);

    const v = validarResena(body, hoyMadrid());
    if (!v.ok) return aviso(v.error);
    const { email, email_normalizado } = v.valor;

    // Topes: por conexión, por conexión y profesional (que nadie se escriba las suyas desde
    // casa), por buzón (que nadie llene el de otra persona), por profesional y en total.
    const red = await origenDe(req);
    const cupos: [string, number, number][] = [
      [`resena:red:${red}`, 6, 60],
      [`resena:red-pro:${red}:${body.p}`, 4, DIA],
      [`resena:buzon:${email_normalizado}`, 3, DIA],
      [`resena:pro:${body.p}`, 30, DIA],
      ['resena:total', 200, DIA],
    ];
    for (const [clave, max, minutos] of cupos) {
      if (!(await hayCupo(db, clave, max, minutos))) return aviso('Se han enviado muchas reseñas seguidas. Prueba mañana.');
    }

    const buzon = await comprobarEmail(db, email);
    if (!buzon.ok) return aviso(buzon.error);

    // Con el correo del profesional o uno que ya le valoró no se guarda ni se manda nada, pero
    // se contesta igual (y tras una espera parecida): si no, probando correos se sabría cuál es
    // el suyo o quién le contrató. La página avisa de los dos casos sin decir cuál es.
    const [{ data: cuenta }, { data: previa }] = await Promise.all([
      db.auth.admin.getUserById(body.p),
      db.from('resenas_por_confirmar').select('id')
        .eq('reviewed_user_id', body.p).eq('email_normalizado', email_normalizado).not('confirmado_at', 'is', null).limit(1).maybeSingle(),
    ]);
    if (previa || esCorreoPropio(email, correosDelUsuario(cuenta?.user ?? {}))) {
      await new Promise((r) => setTimeout(r, 1000 + Math.random() * 1500));
      return json({ ok: true });
    }

    // Las que nadie confirmó en 30 días se borran: no hay motivo para guardar ese correo.
    await db.from('resenas_por_confirmar').delete().is('confirmado_at', null).lt('created_at', new Date(Date.now() - 30 * 86400_000).toISOString());

    const { data: fila, error } = await db.from('resenas_por_confirmar').insert({ reviewed_user_id: body.p, ...v.valor }).select('id').single();
    if (error || !fila) throw error ?? new Error('Sin fila');

    const envio = await fetch(`${url}/functions/v1/send-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${service}`, 'x-internal-secret': Deno.env.get('INTERNAL_SECRET') ?? '' },
      body: JSON.stringify({ type: 'confirmar_resena', data: {
        email, p: body.p, profesional: pro.nombre, enlace: await firmarResena(fila.id),
      } }),
    });
    if (!envio.ok) {
      console.error('[resena-enlace] correo', await envio.text());
      await db.from('resenas_por_confirmar').delete().eq('id', fila.id);
      return aviso('No hemos podido mandarte el correo. Prueba otra vez en un momento.');
    }
    await db.from('analytics_events').insert({ event_name: 'resena_enlace', detalle: `envia|${body.p}|${v.valor.rating}`, path: '/valorar' });
    return json({ ok: true });
  } catch (e) {
    console.error('[resena-enlace]', e);
    return json({ error: 'Error inesperado' }, 500);
  }
});
