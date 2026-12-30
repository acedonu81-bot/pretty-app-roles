// Aviso de Stripe: lo único que cambia el plan de un usuario.
// Sin JWT (lo llama Stripe); lo que da paso es la firma del evento.
import Stripe from 'npm:stripe@17';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { procesarEventoStripe, huellaTarjeta, type DbStripe } from '../_shared/procesarEventoStripe.ts';
import { huellaDePrueba, esPagoReal } from '../_shared/pruebaTarjeta.ts';
import { fechaPrimerCobro } from '../_shared/avisoPrimerCobro.ts';
import { eventoDeInvitacion } from '../_shared/invitacionServidor.ts';
import { aplicarDescuentoReferidos, cuponesReferido, type DepsReferidos } from '../_shared/referidos.ts';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '');
const cripto = Stripe.createSubtleCryptoProvider();
const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

const db: DbStripe = {
  async registrarEvento(id, tipo) {
    const { error } = await admin.from('stripe_eventos').insert({ id, tipo });
    if (!error) return true;
    if (error.code === '23505') return false; // ya procesado
    throw error;
  },
  async leerSuscripcion(userId) {
    const { data, error } = await admin.from('suscripciones').select('stripe_evento_at').eq('user_id', userId).maybeSingle();
    if (error) throw error;
    return data;
  },
  async userIdDeCustomer(customerId) {
    const { data, error } = await admin.from('suscripciones').select('user_id').eq('stripe_customer_id', customerId).maybeSingle();
    if (error) throw error;
    return data?.user_id ?? null;
  },
  async guardarSuscripcion(fila) {
    const { error } = await admin.from('suscripciones').upsert({ ...fila, updated_at: new Date().toISOString() });
    if (error) throw error;
  },
  async ponerTierEnPerfiles(userId, tier) {
    const { error } = await admin.from('profiles').update({ subscription_tier: tier }).eq('user_id', userId);
    if (error) throw error;
  },
  async planApple(userId) {
    const { data, error } = await admin.rpc('plan_apple', { p_user: userId });
    if (error) throw error;
    return data ?? null;
  },
  // Regalo de Premium en curso (premium_regalos, por usuario). Best effort: el caller captura errores.
  async regaloPremium(userId, tier) {
    const { data } = await admin.from('premium_regalos').select('user_id').eq('user_id', userId).maybeSingle();
    if (!data) return false;
    if (tier === 'business') {
      const { error } = await admin.from('premium_regalos').delete().eq('user_id', userId);
      if (error) console.error('premium_regalos: no se pudo borrar', error.message);
      return false;
    }
    // Plan menor (starter/free): se queda 'business' hasta que acabe el regalo y se restaura este.
    const { error } = await admin.from('premium_regalos').update({ tier_previo: tier }).eq('user_id', userId);
    if (error) { console.error('premium_regalos: no se pudo anotar', error.message); return false; }
    return true;
  },
};

const env = Deno.env.toObject();

// Descuento por amigos: lo que necesita aplicarDescuentoReferidos, con Stripe y la BD reales.
const referidos: DepsReferidos = {
  async suscripcionDe(userId) {
    const { data, error } = await admin.from('suscripciones').select('stripe_subscription_id, estado').eq('user_id', userId).maybeSingle();
    if (error) throw error;
    return data;
  },
  async amigosQuePagan(userId) {
    const { data, error } = await admin.rpc('amigos_que_pagan', { p_padrino: userId });
    if (error) throw error;
    return (data as number) ?? 0;
  },
  async cuponReferidoActual(subId) {
    const sub = await stripe.subscriptions.retrieve(subId, { expand: ['discounts'] });
    const mios = cuponesReferido(env);
    const d = (sub.discounts as any[] ?? []).find(x => typeof x === 'object' && mios.includes(x?.coupon?.id));
    return d?.coupon?.id ?? null;
  },
  async ponerCuponReferido(subId, cupon) {
    // Se conservan los demás descuentos (p. ej. el del primer año) y se cambia solo el de referido.
    const sub = await stripe.subscriptions.retrieve(subId, { expand: ['discounts'] });
    const mios = cuponesReferido(env);
    const otros = (sub.discounts as any[] ?? [])
      .filter(x => typeof x === 'object' && !mios.includes(x?.coupon?.id))
      .map(x => ({ discount: x.id }));
    await stripe.subscriptions.update(subId, { discounts: [...otros, ...(cupon ? [{ coupon: cupon }] : [])] });
  },
};

// Recalcula el descuento de quien paga (por sus amigos) y el de su padrino (por él).
// Si falla no se tumba el aviso: se recalcula en el siguiente.
async function recalcularReferidos(s: any) {
  try {
    const { data: fila } = await admin.from('suscripciones').select('user_id').eq('stripe_subscription_id', s.id).maybeSingle();
    const userId = s.metadata?.user_id || fila?.user_id;
    if (!userId) return;
    const { data: padrino } = await admin.from('referrals').select('inviter_user_id').eq('invitee_user_id', userId).maybeSingle();
    for (const u of [userId, padrino?.inviter_user_id].filter(Boolean) as string[]) {
      console.log('[referidos]', u, await aplicarDescuentoReferidos(u, referidos, env));
    }
  } catch (e) {
    console.error('[referidos]', s?.id, e);
  }
}

// Stripe avisa 3 días antes de que acabe el mes de prueba: se manda el correo del cobro.
async function avisarPrimerCobro(evento: any): Promise<string> {
  const fecha = fechaPrimerCobro(evento);
  if (!fecha) return 'ignorado';
  const s = evento.data.object;
  const userId = s.metadata?.user_id || (await db.userIdDeCustomer(s.customer));
  if (!userId) return 'ignorado';
  const { data, error } = await admin.auth.admin.getUserById(userId);
  if (error) throw error;
  if (!data.user?.email) return 'ignorado';
  if (!(await db.registrarEvento(evento.id, evento.type))) return 'duplicado';
  const r = await admin.functions.invoke('send-email', { body: { type: 'premium_primer_cobro', data: { email: data.user.email, user_id: userId, fecha } } });
  if (r.error) {
    // Se borra la marca para que el reintento de Stripe vuelva a mandarlo.
    await admin.from('stripe_eventos').delete().eq('id', evento.id);
    throw r.error;
  }
  return 'avisado';
}

const EXPANDIR = ['default_payment_method', 'customer.invoice_settings.default_payment_method', 'latest_invoice'];
const leerSub = (id: string) => stripe.subscriptions.retrieve(id, { expand: EXPANDIR });
const usuarioDeSub = async (s: any): Promise<string | null> =>
  s.metadata?.user_id || (await db.userIdDeCustomer(typeof s.customer === 'object' ? s.customer?.id : s.customer));

// Una tarjeta, un mes de prueba. Si ya la usó otra cuenta se cancela la prueba SIN cobrar:
// la pantalla le ha dicho «hoy pagas 0 €». Va antes de dar el plan y de registrar el evento:
// si algo falla, Stripe reintenta entero. Después puede contratar pagando desde Mi plan.
async function frenarPruebaRepetida(s: any): Promise<void> {
  const huella = huellaDePrueba(s, env);
  if (!huella) return;
  const userId = await usuarioDeSub(s);
  if (!userId) return;
  const { data: esSuya, error } = await admin.rpc('apuntar_tarjeta', { p_huella: huella, p_user: userId });
  if (error) throw error;
  if (esSuya !== false) return;
  const { error: e2 } = await admin.from('suscripciones').update({ prueba_rechazada_at: new Date().toISOString() }).eq('user_id', userId);
  if (e2) throw e2;
  await stripe.subscriptions.cancel(s.id);
  console.log('[prueba] tarjeta ya usada en otra cuenta, cancelada', s.id);
  try {
    const { data } = await admin.auth.admin.getUserById(userId);
    if (data.user?.email) await admin.functions.invoke('send-email', { body: { type: 'prueba_no_valida', data: { email: data.user.email, user_id: userId } } });
  } catch (e) { console.error('[prueba] correo', e); }
}

// Apunta el primer cobro de verdad: desde entonces cuenta como amigo que paga.
async function apuntarPrimerPago(userId: string): Promise<void> {
  const { error } = await admin.from('suscripciones').update({ primer_pago_at: new Date().toISOString() })
    .eq('user_id', userId).is('primer_pago_at', null);
  if (error) throw error;
}

async function facturaPagada(f: any): Promise<string> {
  if (!esPagoReal(f)) return 'ignorado';
  const { data: fila, error } = await admin.from('suscripciones').select('user_id, stripe_subscription_id')
    .eq('stripe_customer_id', typeof f.customer === 'object' ? f.customer?.id : f.customer).maybeSingle();
  if (error) throw error;
  if (!fila) return 'ignorado';
  await apuntarPrimerPago(fila.user_id);
  if (fila.stripe_subscription_id) await recalcularReferidos({ id: fila.stripe_subscription_id, metadata: { user_id: fila.user_id } });
  return 'procesado';
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Método no permitido', { status: 405 });
  const firma = req.headers.get('stripe-signature') ?? '';
  const cuerpo = await req.text();
  let evento;
  try {
    evento = await stripe.webhooks.constructEventAsync(cuerpo, firma, Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? '', undefined, cripto);
  } catch {
    return new Response('Firma no válida', { status: 400 });
  }
  try {
    if ((evento as any).type === 'customer.subscription.trial_will_end') {
      return Response.json({ resultado: await avisarPrimerCobro(evento) });
    }
    // Pagos de eventos (invitaciones, 26 dic 2026): llevan metadata.tipo = 'evento'. Lo demás sigue igual.
    const deEvento = await eventoDeInvitacion(evento, admin, db.registrarEvento);
    if (deEvento) return Response.json({ resultado: deEvento });
    if ((evento as any).type === 'invoice.paid') {
      return Response.json({ resultado: await facturaPagada((evento as any).data.object) });
    }
    const tipo = (evento as any).type;
    const esAlta = tipo === 'customer.subscription.created' || tipo === 'customer.subscription.updated';
    if (esAlta) await frenarPruebaRepetida(await leerSub((evento as any).data.object.id));
    const resultado = await procesarEventoStripe(evento as any, db, env, leerSub);
    if (resultado === 'procesado' && esAlta) {
      const s: any = await leerSub((evento as any).data.object.id);
      const userId = await usuarioDeSub(s);
      const huella = huellaTarjeta(s);
      // Toda tarjeta con plan queda apuntada, también la de quien paga desde el primer día.
      if (userId && huella) {
        const { error } = await admin.rpc('apuntar_tarjeta', { p_huella: huella, p_user: userId });
        if (error) console.error('[tarjeta]', error.message);
      }
      // Tras la prueba, la renovación llega con la factura aún sin cobrar: se miran también las ya
      // pagadas, por si el webhook no recibe invoice.paid.
      const pagada = esPagoReal(s.latest_invoice) || (s.status !== 'trialing'
        && (await stripe.invoices.list({ subscription: s.id, status: 'paid', limit: 5 })).data.some(esPagoReal));
      if (userId && pagada) await apuntarPrimerPago(userId);
    }
    if (resultado === 'procesado') await recalcularReferidos((evento as any).data.object);
    return Response.json({ resultado });
  } catch (e) {
    console.error('[stripe-webhook]', evento.id, e);
    return new Response('Error procesando el evento', { status: 500 });
  }
});
