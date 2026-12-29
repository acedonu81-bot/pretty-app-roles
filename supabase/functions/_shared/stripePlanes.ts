// Lógica pura de planes de pago. Sin imports de Deno ni npm: la usan
// las Edge Functions y Vitest.

export type PlanPago = 'starter' | 'business';
export type Ciclo = 'mensual' | 'anual';
type Env = Record<string, string | undefined>;

const PLANES: PlanPago[] = ['starter', 'business'];
const CICLOS: Ciclo[] = ['mensual', 'anual'];

const claveDe = (plan: PlanPago, ciclo: Ciclo) =>
  `STRIPE_PRICE_${plan.toUpperCase()}_${ciclo.toUpperCase()}`;

export function esPlanPago(x: unknown): x is PlanPago {
  return PLANES.includes(x as PlanPago);
}
export function esCiclo(x: unknown): x is Ciclo {
  return CICLOS.includes(x as Ciclo);
}

export function priceIdDe(plan: PlanPago, ciclo: Ciclo, env: Env): string {
  const id = env[claveDe(plan, ciclo)];
  if (!id) throw new Error(`Falta el secreto ${claveDe(plan, ciclo)}`);
  return id;
}

export function planDesdePriceId(priceId: string, env: Env): { plan: PlanPago; ciclo: Ciclo } | null {
  for (const plan of PLANES) for (const ciclo of CICLOS) {
    if (env[claveDe(plan, ciclo)] === priceId) return { plan, ciclo };
  }
  return null;
}

// past_due: Stripe sigue reintentando el cobro, se conserva el plan.
const ESTADOS_CON_PLAN = ['active', 'trialing', 'past_due'];
export function tierDesdeEstado(estado: string, plan: PlanPago): 'free' | PlanPago {
  return ESTADOS_CON_PLAN.includes(estado) ? plan : 'free';
}

const NO_PROFESIONALES = ['empresario', 'particular', 'local_eventos', 'event_manager', 'organizador', 'pending'];
export function esProfesional(p: { role: string | null; roles: string[] | null }): boolean {
  const todos = [p.role, ...(p.roles ?? [])].filter((r): r is string => !!r);
  return todos.some(r => !NO_PROFESIONALES.includes(r));
}

const MUSICA = ['dj', 'grupo-musical', 'disco-movil'];
export function esMusica(role: string | null): boolean {
  return !!role && MUSICA.includes(role);
}

// Black Friday 2026: del miércoles 25 nov 00:00 (adelantado, 25 nov 2026) al domingo 30 nov 23:59, hora de Madrid (UTC+1).
// Debe ser igual que en src/lib/subscriptions.ts: si la web enseña el precio y el cobro no lo aplica, se cobra de más.
export const INICIO_BLACK_FRIDAY = new Date('2026-11-24T23:00:00Z');
export const FIN_BLACK_FRIDAY = new Date('2026-11-30T23:00:00Z');

// En el anual se pide la dirección: el regalo de bienvenida (merchandising) se envía
// a casa (23 nov 2026). Solo envíos a España.
// Con NIF (tax_id_collection) y un cliente ya creado, Stripe exige guardar en el
// cliente lo que se pide en el pago; en el anual, también la dirección de envío
// (23 nov 2026: sin shipping:'auto' el anual daba error y no abría el pago).
export function extrasCheckout(ciclo: Ciclo): Record<string, unknown> {
  return ciclo === 'anual'
    ? { shipping_address_collection: { allowed_countries: ['ES'] }, customer_update: { address: 'auto', name: 'auto', shipping: 'auto' } }
    : { customer_update: { address: 'auto', name: 'auto' } };
}

// El anual ya lleva el ahorro de 2 meses en su precio (23 nov 2026): fuera del Black
// Friday no hay cupón. En Black Friday, 35 % sobre el anual el primer año, con un cupón
// de importe fijo por plan para que el total cuadre al céntimo (45,44 / 97,44 €).
// yaTuvoPlan: el descuento es solo para la primera suscripción de la persona.
export function cuponDe(plan: PlanPago, ciclo: Ciclo, ahora: Date, env: Env, yaTuvoPlan = false): string | null {
  if (ciclo !== 'anual' || yaTuvoPlan) return null;
  const bf = ahora >= INICIO_BLACK_FRIDAY && ahora < FIN_BLACK_FRIDAY;
  if (!bf) return null;
  const clave = `STRIPE_CUPON_${plan.toUpperCase()}_BF`;
  const id = env[clave];
  if (!id) throw new Error(`Falta el secreto ${clave}`);
  return id;
}

// Oferta de Premium (25 dic 2026), para quien nunca ha tenido plan, fundador o nuevo: 6,99 € al momento por 2 meses de Premium y después
// 14,99 €/mes. Hasta el 31 ene 2027 23:59 de Madrid. Misma fecha en src/lib/ofertaPremium.ts.
export const FIN_OFERTA_PREMIUM = new Date('2027-01-31T23:00:00Z');

export function ofertaPremium(e: { plan: PlanPago; ciclo: Ciclo; ahora: Date; yaTuvoPlan: boolean }): boolean {
  return !e.yaTuvoPlan && e.plan === 'business' && e.ciclo === 'mensual' && e.ahora < FIN_OFERTA_PREMIUM;
}

// Mes de prueba de Profesional (29 dic 2026, Daniel): DJs y discos móviles de las zonas de
// pago (es_zona_de_pago en la BD) que nunca han tenido plan. La tarjeta se pone el primer día,
// se cobra 0 € y a los 30 días empieza la cuota de 6,99 €. Mismas fechas y días en
// src/lib/pruebaProfesional.ts.
export const FIN_PRUEBA_PROFESIONAL = new Date('2027-01-31T23:00:00Z');
export const DIAS_PRUEBA_PROFESIONAL = 30;

export function tieneOficioDePago(p: { role: string | null; roles: string[] | null }): boolean {
  return [p.role, ...(p.roles ?? [])].some(r => r === 'dj' || r === 'disco-movil');
}

export function pruebaProfesional(e: { plan: PlanPago; ciclo: Ciclo; ahora: Date; yaTuvoPlan: boolean; enZona: boolean }): boolean {
  return e.enZona && !e.yaTuvoPlan && e.plan === 'starter' && e.ciclo === 'mensual' && e.ahora < FIN_PRUEBA_PROFESIONAL;
}

export const MENSAJE_PRUEBA_PROFESIONAL = 'Hoy pagas 0 €. Tienes un mes de prueba de Profesional (30 días) y después se cobran 6,99 € al mes en esta tarjeta. Si cancelas antes, no se cobra nada.';

// Cargo único que Stripe cobra en la primera factura + 60 días antes de la primera cuota.
export function extrasOfertaPremium(taxRate: string) {
  return {
    linea: {
      price_data: { currency: 'eur', unit_amount: 699, product_data: { name: 'XPEAK Premium: tus 2 primeros meses' } },
      quantity: 1,
      tax_rates: [taxRate],
    },
    trial_period_days: 60,
    mensaje: 'Hoy pagas 6,99 € por tus 2 primeros meses de Premium. Después, 14,99 € al mes. Cancela cuando quieras.',
  };
}
