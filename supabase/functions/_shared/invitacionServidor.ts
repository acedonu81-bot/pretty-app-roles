// Lo común de las funciones invitacion-* y del aviso de Stripe (26 dic 2026).
import Stripe from 'npm:stripe@17';
import { firmarPanel, resumir } from './invitacionFirma.ts';
import { fechaLarga, hoyMadrid, redDe, titulo, euros } from './invitacionReglas.ts';

// deno-lint-ignore no-explicit-any
type Db = any;

/** STRIPE_LOCAL_PUERTO solo existe en scripts/invitaciones-local: apunta a un Stripe simulado. */
export function nuevoStripe() {
  const local = Deno.env.get('STRIPE_LOCAL_PUERTO');
  return new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', local ? { host: '127.0.0.1', port: Number(local), protocol: 'http' } : {});
}

/** Web de los enlaces que van por correo. Nunca la de la petición: quien llama elige su Origin. */
export const WEB = Deno.env.get('INVITACIONES_WEB') ?? 'https://xpeak.es';

/**
 * Quién llama, como resumen que cambia cada día. Solo la IP que pone Cloudflare:
 * x-forwarded-for lo puede inventar quien llama. Sin ella, todos comparten cupo.
 */
export async function origenDe(req: Request): Promise<string> {
  const ip = req.headers.get('cf-connecting-ip')?.trim() || 'sin-ip';
  return resumir(`${hoyMadrid()}|${redDe(ip)}`);
}

export async function hayCupo(db: Db, clave: string, max: number, minutos: number): Promise<boolean> {
  const { data, error } = await db.rpc('evento_frecuencia_ok', { p_clave: clave, p_max: max, p_minutos: minutos });
  if (error) throw new Error(error.message);
  return data === true;
}

const idPago = (s: Stripe.Checkout.Session) => (typeof s.payment_intent === 'string' ? s.payment_intent : s.payment_intent?.id ?? null);

/** Activa lo pagado en una sesión de Stripe. Repetirla no cambia nada. Devuelve la invitación. */
export async function activarSesion(db: Db, s: Stripe.Checkout.Session): Promise<string | null> {
  if (s.metadata?.tipo !== 'evento' || s.payment_status !== 'paid') return null;
  const { data, error } = await db.rpc('evento_activar_compra', {
    p_sesion: s.id, p_pago: idPago(s), p_centimos: s.amount_total, p_moneda: s.currency,
  });
  if (error) throw new Error(error.message);
  if (!data) console.error('[invitaciones] pago sin compra', s.id);
  return data ?? null;
}

const enlacePanel = async (id: string, version: number) => `${WEB}/mis-invitaciones#t=${await firmarPanel(id, version)}`;

// Llamada directa, como el resto de funciones: functions.invoke de supabase-js llegaba sin
// Authorization en producción y send-email contestaba 401 (29 dic 2026).
async function correo(type: string, data: Record<string, unknown>) {
  const r = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`, 'x-internal-secret': Deno.env.get('INTERNAL_SECRET') ?? '' },
    body: JSON.stringify({ type, data }),
  });
  if (!r.ok) throw new Error(`send-email ${r.status}`);
  await r.body?.cancel();
}

/**
 * Cómo se nombra una fiesta en un correo. Gratis, cualquiera puede poner un correo ajeno: ahí
 * solo va el tipo («Cumpleaños»), nunca lo que escribió. Lo usan todos los correos de aquí.
 */
async function nombresParaCorreo(db: Db, invs: Db[]): Promise<Map<string, string>> {
  const { data, error } = await db.from('compras_evento').select('invitacion_id').in('invitacion_id', invs.map(i => i.id)).gt('centimos', 0).in('estado', ['pagada', 'devuelta']);
  if (error) throw new Error(error.message);
  const pagadas = new Set((data ?? []).map((c: Db) => c.invitacion_id));
  return new Map(invs.map(i => [i.id, pagadas.has(i.id) ? titulo(i.datos) : i.datos.tipo]));
}

/**
 * Correo «tu invitación está lista», una sola vez aunque el aviso de Stripe y la vuelta del
 * cliente lleguen a la vez: quien pone la marca lo manda, y si falla la quita.
 */
export async function mandarAcceso(db: Db, id: string): Promise<void> {
  const { data: inv, error } = await db.from('invitaciones').update({ correo_enviado_en: new Date().toISOString() })
    .eq('id', id).is('correo_enviado_en', null).select('id, correo, datos, codigo, version_acceso').maybeSingle();
  if (error) throw new Error(error.message);
  if (!inv) return;
  try {
    const { data: c } = await db.from('compras_evento').select('centimos').eq('invitacion_id', id).eq('estado', 'pagada').order('pagada_en').limit(1).maybeSingle();
    await correo('invitacion_lista', {
      email: inv.correo, titulo: (await nombresParaCorreo(db, [inv])).get(inv.id), fecha: fechaLarga(inv.datos.fecha), importe: c?.centimos ? euros(c.centimos) : '',
      panel: await enlacePanel(inv.id, inv.version_acceso), enlace: `${WEB}/i/${inv.codigo}`,
    });
  } catch (e) {
    await db.from('invitaciones').update({ correo_enviado_en: null }).eq('id', id);
    throw e;
  }
}

export async function mandarRecuperar(db: Db, destino: string): Promise<void> {
  const { data, error } = await db.from('invitaciones').select('id, datos, version_acceso')
    .eq('correo', destino).neq('estado', 'borrador').order('fecha', { ascending: false }).limit(50);
  if (error) throw new Error(error.message);
  if (!data?.length) return;
  const nombres = await nombresParaCorreo(db, data);
  const lista = await Promise.all(data.map(async (i: Db) => ({ titulo: nombres.get(i.id), fecha: fechaLarga(i.datos.fecha), panel: await enlacePanel(i.id, i.version_acceso) })));
  await correo('invitacion_recuperar', { email: destino, lista });
}

export async function mandarAvisoBorrado(db: Db, inv: Db): Promise<void> {
  await correo('invitacion_borrado', {
    email: inv.correo, titulo: (await nombresParaCorreo(db, [inv])).get(inv.id), dia: fechaLarga(inv.borrar_el), panel: await enlacePanel(inv.id, inv.version_acceso),
  });
}

/**
 * Avisos de Stripe de un pago de evento. null = no es de aquí y sigue el camino de las
 * suscripciones. Se actúa ANTES de anotar el evento: si algo falla, Stripe lo reintenta.
 */
export async function eventoDeInvitacion(
  // deno-lint-ignore no-explicit-any
  evento: any, db: Db, registrar: (id: string, tipo: string) => Promise<boolean>,
): Promise<string | null> {
  const o = evento.data?.object;
  if (o?.metadata?.tipo !== 'evento') return null;
  let r: string;
  if (evento.type === 'checkout.session.completed') {
    const id = await activarSesion(db, o);
    if (id) await mandarAcceso(db, id);
    r = id ? 'activada' : 'sin_activar';
  } else if (evento.type === 'checkout.session.expired') {
    const { error } = await db.from('compras_evento').update({ estado: 'caducada' }).eq('stripe_sesion', o.id).eq('estado', 'pendiente');
    if (error) throw new Error(error.message);
    r = 'caducada';
  } else if (evento.type === 'charge.refunded') {
    const pago = typeof o.payment_intent === 'string' ? o.payment_intent : o.payment_intent?.id;
    const { data, error } = await db.rpc('evento_devolver_compra', { p_pago: pago, p_devuelto: o.amount_refunded });
    if (error) throw new Error(error.message);
    // La devolución puede llegar antes que el pago: que Stripe la repita.
    if (data === 'sin_compra') throw new Error(`devolución sin compra: ${pago}`);
    r = `devolucion_${data}`;
  } else return null;
  await registrar(evento.id, evento.type);
  return r;
}
