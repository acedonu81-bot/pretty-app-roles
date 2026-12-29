// Abre el pago de Stripe para un plan, o el portal si ya tiene uno vivo.
import Stripe from 'npm:stripe@17';
import { decidirCheckout } from '../_shared/decidirCheckout.ts';
import { priceIdDe, cuponDe, extrasCheckout, esProfesional, ofertaPremium, extrasOfertaPremium, pruebaProfesional, tieneOficioDePago, DIAS_PRUEBA_PROFESIONAL, MENSAJE_PRUEBA_PROFESIONAL, type PlanPago, type Ciclo } from '../_shared/stripePlanes.ts';
import { admin, respuesta, usuarioDe, cabeceras, URL_WEB, webDe, vueltaMiPlan } from '../_shared/cobrosHttp.ts';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cabeceras(req) });
  const user = await usuarioDe(req);
  if (!user) return respuesta(req, { error: 'sin_sesion' }, 401);

  const { plan, ciclo, prueba: esperaPrueba } = await req.json().catch(() => ({}));
  const db = admin();
  const [{ data: perfiles }, { data: suscripcion }] = await Promise.all([
    db.from('profiles').select('id, role, roles, zone').eq('user_id', user.id),
    db.from('suscripciones').select('estado, stripe_customer_id, stripe_subscription_id').eq('user_id', user.id).maybeSingle(),
  ]);

  // Fundador: todos sus perfiles profesionales tienen el año de Profesional en vigor.
  const pros = (perfiles ?? []).filter(esProfesional).map(p => p.id);
  let fundador = false;
  if (pros.length) {
    const { count } = await db.from('redes_fundadores').select('profile_id', { count: 'exact', head: true })
      .in('profile_id', pros).gt('hasta', new Date().toISOString());
    fundador = count === pros.length;
  }

  const { data: planApple, error: errorApple } = await db.rpc('plan_apple', { p_user: user.id });
  if (errorApple) return respuesta(req, { error: 'no_disponible' }, 500);

  const decision = decidirCheckout({
    planApple,
    cobrosActivos: Deno.env.get('COBROS_ACTIVOS') === 'true',
    perfiles: perfiles ?? [],
    suscripcion,
    fundador,
    plan,
    ciclo,
  });
  if (decision.tipo === 'error') return respuesta(req, { error: decision.codigo }, decision.codigo === 'cobros_apagados' ? 403 : 400);

  const yaTuvoPlan = !!suscripcion?.stripe_subscription_id;
  let prueba = false;
  if (decision.tipo === 'checkout' && pruebaProfesional({ plan: plan as PlanPago, ciclo: ciclo as Ciclo, ahora: new Date(), yaTuvoPlan, enZona: true })) {
    // Quien ya tuvo un plan de Apple tampoco lo estrena.
    const { count: conApple, error: eApple } = await db.from('apple_suscripciones').select('user_id', { count: 'exact', head: true }).eq('user_id', user.id);
    if (eApple) return respuesta(req, { error: 'no_disponible' }, 500);
    for (const p of conApple ? [] : (perfiles ?? []).filter(tieneOficioDePago)) {
      const { data: enZona, error } = await db.rpc('es_zona_de_pago', { p_zone: p.zone ?? '' });
      if (error) return respuesta(req, { error: 'no_disponible' }, 500);
      if (enZona) { prueba = true; break; }
    }
  }
  // La pantalla ofrecía el mes de prueba y no le corresponde: se avisa antes de cobrar nada.
  if (decision.tipo === 'checkout' && esperaPrueba === 'si' && !prueba) return respuesta(req, { error: 'sin_prueba' }, 400);

  try {
    if (decision.tipo === 'portal') {
      const s = await stripe.billingPortal.sessions.create({ customer: suscripcion!.stripe_customer_id, return_url: vueltaMiPlan(webDe(req)) });
      return respuesta(req, { url: s.url });
    }

    let customer = suscripcion?.stripe_customer_id;
    if (!customer) {
      const c = await stripe.customers.create({ email: user.email, metadata: { user_id: user.id } });
      customer = c.id;
      const { error } = await db.from('suscripciones').insert({ user_id: user.id, stripe_customer_id: customer });
      if (error?.code === '23505') {
        // Doble toque: otra petición ya guardó su cliente. Se usa ese y se borra el repetido.
        await stripe.customers.del(c.id).catch(() => {});
        const { data: ya, error: e2 } = await db.from('suscripciones').select('stripe_customer_id').eq('user_id', user.id).single();
        if (e2) throw new Error(e2.message);
        customer = ya.stripe_customer_id;
      } else if (error) throw new Error(error.message);
    }

    const env = Deno.env.toObject();
    const cupon = cuponDe(plan as PlanPago, ciclo as Ciclo, new Date(), env, !!suscripcion?.stripe_subscription_id);
    const oferta = ofertaPremium({ plan: plan as PlanPago, ciclo: ciclo as Ciclo, ahora: new Date(), yaTuvoPlan: !!suscripcion?.stripe_subscription_id })
      ? extrasOfertaPremium(env.STRIPE_TAX_RATE_IVA) : null;
    const sesion = await stripe.checkout.sessions.create({
      mode: 'subscription',
      // Solo tarjeta (18 nov 2026): condiciones y cobros recurrentes probados con tarjeta;
      // Klarna, Amazon Pay o Satispay salían por los métodos dinámicos del panel.
      payment_method_types: ['card'],
      // También en la prueba de 0 €: sin tarjeta no se podría cobrar al terminar.
      payment_method_collection: 'always',
      customer,
      client_reference_id: user.id,
      subscription_data: { metadata: { user_id: user.id }, ...(oferta ? { trial_period_days: oferta.trial_period_days } : prueba ? { trial_period_days: DIAS_PRUEBA_PROFESIONAL } : {}) },
      line_items: [
        { price: priceIdDe(plan as PlanPago, ciclo as Ciclo, env), quantity: 1, tax_rates: [env.STRIPE_TAX_RATE_IVA] },
        ...(oferta ? [oferta.linea] : []),
      ],
      ...(cupon ? { discounts: [{ coupon: cupon }] } : {}),
      ...extrasCheckout(ciclo as Ciclo),
      locale: 'es',
      consent_collection: { terms_of_service: 'required' },
      custom_text: {
        ...(oferta ? { submit: { message: oferta.mensaje } } : prueba ? { submit: { message: MENSAJE_PRUEBA_PROFESIONAL } } : {}),
        terms_of_service_acceptance: {
          message: `Acepto las [condiciones de suscripción](${URL_WEB}/condiciones-suscripcion) y pido que el servicio empiece ya. Sé que, una vez prestado por completo, pierdo el derecho de desistimiento de 14 días.`,
        },
      },
      billing_address_collection: 'required',
      tax_id_collection: { enabled: true },
      success_url: vueltaMiPlan(webDe(req), 'ok'),
      cancel_url: vueltaMiPlan(webDe(req), 'cancelado'),
    });
    return respuesta(req, { url: sesion.url });
  } catch (e) {
    console.error('[crear-checkout]', user.id, e instanceof Stripe.errors.StripeError ? `${e.type}:${e.code}` : String(e));
    return respuesta(req, { error: 'stripe' }, 500);
  }
});
