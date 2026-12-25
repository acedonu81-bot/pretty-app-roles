import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { esLlamadaInterna, noAutorizado } from '../_shared/soloInterno.ts';
import { decidirRelevo, todosHanDichoQueNo, FIN_RELEVOS_MS } from '../_shared/repartoEscalonado.ts';

// Reparto escalonado de solicitudes de particulares (4 dic 2026, ficha XDS 77,0).
// Lo lanza el cron cada 5 min, de día y de noche:
//   1. A las 2 h (o antes si el Premium dice que no) manda la solicitud a los que esperaban detrás del Premium,
//      salvo que el cliente ya le haya dicho algo al Premium (botón o chat).
//   2. Relevo: quien no contesta en 2 h deja el hueco al siguiente suplente, y
//      el hueco de quien dice que no se llena sin esperar.
// Con el interruptor 'reparto_premium_relevo' apagado: los que esperaban salen
// ya y no hay relevos (vuelta a como era antes).

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'Content-Type': 'application/json' } });

interface EnCola {
  id: string; created_by: string; event_date: string; event_location: string;
  professional_user_id: string; professional_name: string | null; professional_role: string | null;
  tipo: 'diferido' | 'suplente'; orden: number; enviar_en: string | null; escaparate: boolean;
  fila: Record<string, unknown>;
  tope?: number;
}
interface Fila {
  id: string; created_by: string; event_date: string | null; professional_user_id: string | null;
  status: string; created_at: string; escaparate: boolean; relevada_at: string | null;
}

serve(async (req) => {
  if (!esLlamadaInterna(req)) return noAutorizado();
  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const admin = createClient(url, key);

  const { data: sw } = await admin.from('interruptores').select('activo').eq('clave', 'reparto_premium_relevo').maybeSingle();
  const activo = sw?.activo === true;

  const { data: colaData, error: ec } = await admin.from('reparto_cola').select('*').order('orden');
  if (ec) { console.error('[particular-reparto] cola', ec); return json({ error: ec.message }, 500); }
  const cola = (colaData ?? []) as EnCola[];

  const desde = new Date(Date.now() - FIN_RELEVOS_MS - 3_600_000).toISOString();
  const { data: filasData, error: ef } = await admin.from('flash_bookings')
    .select('id, created_by, event_date, professional_user_id, status, created_at, escaparate, relevada_at')
    .eq('source', 'particular').not('created_by', 'is', null).not('professional_user_id', 'is', null)
    .gte('created_at', desde);
  if (ef) { console.error('[particular-reparto] filas', ef); return json({ error: ef.message }, 500); }

  // Una solicitud = mismo cliente y misma fecha (igual que la comparativa).
  const clave = (u: string, f: string | null) => `${u}|${f ?? ''}`;
  const solicitudes = new Map<string, { filas: Fila[]; cola: EnCola[] }>();
  const de = (k: string) => solicitudes.get(k) ?? (solicitudes.set(k, { filas: [], cola: [] }), solicitudes.get(k)!);
  for (const f of (filasData ?? []) as Fila[]) de(clave(f.created_by, f.event_date)).filas.push(f);
  for (const c of cola) de(clave(c.created_by, c.event_date)).cola.push(c);

  const resultado: Record<string, string> = {};
  for (const [k, s] of solicitudes) {
    try {
      const r = await procesar(admin, url, key, s.filas, s.cola, activo);
      if (r) resultado[k] = r;
    } catch (e) {
      console.error('[particular-reparto]', k, e);
      resultado[k] = 'error';
    }
  }
  return json({ ok: true, activo, resultado });
});

// deno-lint-ignore no-explicit-any
async function procesar(admin: any, url: string, key: string, filas: Fila[], cola: EnCola[], activo: boolean): Promise<string | null> {
  const ahora = Date.now();
  const cliente = filas[0]?.created_by ?? cola[0]?.created_by;
  const creada = filas.length ? Math.min(...filas.map(f => new Date(f.created_at).getTime())) : ahora;
  const pros = filas.map(f => f.professional_user_id!).filter(Boolean);
  // Cerrada: acuerdo hecho, o el cliente pulsó "ya lo tengo resuelto" (cancela
  // lo abierto). Un "no puedo" (rejected) o un relevo no la cierran.
  const cerrada = filas.some(f => ['confirmed', 'accepted', 'completed', 'closed'].includes(f.status)
    || (f.status === 'cancelled' && !f.relevada_at));
  const contesto = await clienteContesto(admin, cliente, pros, new Date(creada).toISOString());
  const pasos: string[] = [];

  // 1. Los que esperaban detrás del Premium.
  const diferidos = cola.filter(c => c.tipo === 'diferido');
  const premiumNoPuede = todosHanDichoQueNo(filas);
  const tocan = diferidos.filter(c => !activo || premiumNoPuede || !c.enviar_en || new Date(c.enviar_en).getTime() <= ahora);
  if (tocan.length) {
    if (cerrada || (activo && contesto)) {
      // "Me interesa" al Premium (o lo cerró) antes de que salieran: a los demás no les llega.
      await admin.from('reparto_cola').delete().in('id', tocan.map(c => c.id));
      pasos.push(`diferidos descartados ${tocan.length} (${cerrada ? 'cerrada' : 'ya habla con el Premium'})`);
    } else {
      const n = await entrar(admin, url, key, tocan);
      pasos.push(`diferidos enviados ${n}`);
    }
  }
  if (!activo) {
    // Apagado: sin relevos. Los suplentes sobran.
    const suplentes = cola.filter(c => c.tipo === 'suplente');
    if (suplentes.length) await admin.from('reparto_cola').delete().in('id', suplentes.map(c => c.id));
    return pasos.length ? pasos.join(' · ') : null;
  }

  // 2. Relevo. Los sin plan (escaparate) no cuentan: no pueden contestar.
  const suplentes = cola.filter(c => c.tipo === 'suplente').sort((a, b) => a.orden - b.orden);
  const pendientes = diferidos.length - tocan.length;
  const r = decidirRelevo({
    filas: filas.filter(f => !f.escaparate),
    creada, ahora, contesto, cerrada,
    // También los que acaban de entrar en este pase: aún no están en `filas` y, sin
    // contarlos, se metían además suplentes y la solicitud pasaba de 5.
    diferidosPendientes: diferidos.filter(c => !c.escaparate).length,
    quedanSuplentes: suplentes.length,
    tope: suplentes[0]?.tope,
  });
  if ('motivo' in r) {
    // Sin más relevos posibles (contestó, cerrada o pasadas 48 h): la cola sobra.
    if (['cerrada', 'el cliente ya contestó', 'pasadas 48 h'].includes(r.motivo) && suplentes.length && pendientes === 0) {
      await admin.from('reparto_cola').delete().in('id', suplentes.map(c => c.id));
    }
    return pasos.length ? pasos.join(' · ') : null;
  }
  if (r.relevar.length) {
    // Solo si sigue sin contestar en este momento (puede haber contestado ahora mismo).
    const { data: relevadas } = await admin.from('flash_bookings')
      .update({ status: 'cancelled', relevada_at: new Date().toISOString() })
      .in('id', r.relevar).eq('status', 'pending').select('id, professional_user_id, requester_name');
    const avisos = ((relevadas ?? []) as { professional_user_id: string; requester_name: string | null }[]).map(f => ({
      user_id: f.professional_user_id, type: 'solicitud_relevada',
      title: 'Se pasó el plazo de esta solicitud',
      body: `No contestaste en 2 horas y la solicitud de ${String(f.requester_name ?? 'un cliente').trim().slice(0, 60) || 'un cliente'} ha pasado a otro profesional. Contesta antes de 2 horas para no perder las siguientes.`,
      link: '/dashboard?view=flashbooking',
    }));
    if (avisos.length) {
      const { error } = await admin.from('notifications').insert(avisos);
      if (error) console.warn('[particular-reparto] avisos relevo', error);
    }
    pasos.push(`relevados ${relevadas?.length ?? 0}`);
    // Si alguno contestó justo ahora, entra uno menos.
    const sinContestar = relevadas?.length ?? 0;
    const entran = r.entran - (r.relevar.length - sinContestar);
    if (entran > 0) pasos.push(`entran ${await entrar(admin, url, key, suplentes.slice(0, entran))}`);
  } else if (r.entran > 0) {
    pasos.push(`entran ${await entrar(admin, url, key, suplentes.slice(0, r.entran))}`);
  }
  return pasos.join(' · ') || null;
}

// ¿El cliente ha escrito (botón del correo o chat) a alguno de los profesionales de su solicitud?
// deno-lint-ignore no-explicit-any
async function clienteContesto(admin: any, u: string, pros: string[], desde: string): Promise<boolean> {
  if (!u || !pros.length) return false;
  const { data: convs } = await admin.from('conversations').select('id, participant_a, participant_b')
    .or(`participant_a.eq.${u},participant_b.eq.${u}`);
  const ids = ((convs ?? []) as { id: string; participant_a: string; participant_b: string }[])
    .filter(c => pros.includes(c.participant_a === u ? c.participant_b : c.participant_a)).map(c => c.id);
  if (!ids.length) return false;
  const { count } = await admin.from('messages').select('id', { count: 'exact', head: true })
    .in('conversation_id', ids).eq('sender_id', u).gte('created_at', desde);
  return (count ?? 0) > 0;
}

// Crea sus filas de solicitud, avisa a cada uno por correo y los quita de la cola.
// deno-lint-ignore no-explicit-any
async function entrar(admin: any, url: string, key: string, quienes: EnCola[]): Promise<number> {
  if (!quienes.length) return 0;
  // Se quitan de la cola ANTES de crear las filas: si el cron se solapa, el
  // segundo no los encuentra y nadie recibe la solicitud dos veces.
  const { data: quitados } = await admin.from('reparto_cola').delete().in('id', quienes.map(c => c.id)).select('id');
  const vale = new Set(((quitados ?? []) as { id: string }[]).map(q => q.id));
  const van = quienes.filter(c => vale.has(c.id));
  if (!van.length) return 0;
  const filas = van.map(c => ({
    ...c.fila,
    professional_user_id: c.professional_user_id,
    professional_name: c.professional_name,
    professional_role: c.professional_role,
    escaparate: c.escaparate,
    status: 'pending',
  }));
  const { error } = await admin.from('flash_bookings').insert(filas);
  if (error) {
    console.error('[particular-reparto] insert', error);
    // Se devuelven a la cola para el siguiente pase.
    await admin.from('reparto_cola').insert(van.map(({ id: _id, ...resto }) => resto));
    return 0;
  }
  await Promise.all(van.map(c => fetch(`${url}/functions/v1/send-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      type: 'booking_received',
      data: {
        professional_user_id: c.professional_user_id,
        requester_name: c.fila.requester_name,
        event_date: c.fila.event_date || 'Por confirmar',
        event_location: c.fila.event_location || 'Por confirmar',
        event_description: c.fila.event_description,
        agreed_price: null,
        solo_con_plan: c.escaparate,
        premium: false,
        tras_premium: c.tipo === 'diferido',
      },
    }),
  }).catch(err => console.warn('[particular-reparto] email', err))));
  return van.length;
}
