// Alta de una invitación. Gratis salvo con INVITACIONES_COBRAR=true: entonces `crear` abre el pago y `comprobar` atiende la vuelta de Stripe.
// Sin sesión: quien paga no tiene cuenta. El precio lo calcula siempre este servidor.
import Stripe from 'npm:stripe@17';
import { admin, respuesta, cabeceras, webDe, URL_WEB } from '../_shared/cobrosHttp.ts';
import { buzon, calcular, correoValido, fechaBorrado, hoyMadrid, plantillaValida, validarDatos, type Servicio } from '../_shared/invitacionReglas.ts';
import { firmarPanel, nuevoCodigo, resumir } from '../_shared/invitacionFirma.ts';
import { activarSesion, hayCupo, mandarAcceso, nuevoStripe, origenDe } from '../_shared/invitacionServidor.ts';

const COBRAR = Deno.env.get('INVITACIONES_COBRAR') === 'true';
const stripe = nuevoStripe();
const db = admin();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const espera = (ms: number) => new Promise(r => setTimeout(r, ms));
const falla = (e: { message: string } | null) => { if (e) throw new Error(e.message); };

// deno-lint-ignore no-explicit-any
type Json = any;

async function crear(req: Request, b: Json, vuelta = 0): Promise<Response> {
  const mal = (error: string, campo?: string, status = 400) => respuesta(req, { error, campo }, status);
  const hoy = hoyMadrid();
  const v = validarDatos(b.datos, hoy);
  if (!v.ok) return mal(v.error, v.campo);
  if (!plantillaValida(b.plantilla)) return mal('Elige un diseño.', 'plantilla');
  const correo = correoValido(b.correo);
  if (!correo) return mal('Revisa tu correo.', 'correo');
  if (COBRAR && b.acepta !== true) return mal('Marca la casilla para poder activarla ya.', 'acepta');
  if (!UUID.test(b.intento ?? '')) return mal('Vuelve a cargar la página.');

  const { data: servicios, error: eS } = await db.from('servicios_evento').select('clave, nombre, centimos, requiere, a_la_venta').order('orden');
  falla(eS);
  let calculo;
  try { calculo = calcular(servicios as Servicio[], Array.isArray(b.extras) ? b.extras.slice(0, 10).map(String) : []); }
  catch { return mal('Alguno de los extras no está disponible.', 'extras'); }

  const web = webDe(req);
  const listo = (sesion: string) => `${web}/invitaciones/listo?s=${sesion}`;
  const campos = {
    correo, plantilla: b.plantilla, datos: v.datos, fecha: v.datos.fecha,
    origen: b.origen === 'solicitud' ? 'solicitud' : 'web', borrar_el: fechaBorrado(v.datos.fecha, calculo.conceptos),
  };

  // El `intento` es del navegador: volver atrás y cambiar algo reutiliza el mismo borrador.
  let { data: inv, error: eI } = await db.from('invitaciones').select('id, estado').eq('intento', b.intento).maybeSingle();
  falla(eI);
  if (inv && inv.estado !== 'borrador') {
    if (!COBRAR) return entregarGratis(req, inv.id);
    const { data: c } = await db.from('compras_evento').select('stripe_sesion').eq('invitacion_id', inv.id).eq('estado', 'pagada').limit(1).maybeSingle();
    return c?.stripe_sesion ? respuesta(req, { url: listo(c.stripe_sesion) }) : mal('Esta invitación ya no se puede pagar. Empieza una nueva.', 'intento', 409);
  }
  if (!inv) {
    // Sin pago de por medio, estos topes impiden mandar correos en masa a otros. Solo gastan las
    // invitaciones nuevas: repetir una petición no. El total va el último, para que nadie lo agote solo.
    if (!COBRAR && vuelta === 0) {
      const dia = 24 * 60;
      if (!(await hayCupo(db, `gratis:${await origenDe(req)}`, 20, dia)) || !(await hayCupo(db, `gratis:${await resumir(`${hoy}|${buzon(correo)}`)}`, 5, dia)))
        return mal('Has creado muchas invitaciones hoy. Prueba mañana.', undefined, 429);
      if (!(await hayCupo(db, 'gratis:todas', 300, dia))) {
        console.error('[invitacion-compra] tope diario de gratis alcanzado');
        return mal('Hoy no podemos crear más invitaciones. Prueba mañana.', undefined, 429);
      }
    }
    const r = await db.from('invitaciones').insert({ ...campos, intento: b.intento, codigo: nuevoCodigo() }).select('id, estado').single();
    if (r.error?.code === '23505' && vuelta < 6) { await espera(400); return crear(req, b, vuelta + 1); }
    falla(r.error);
    inv = r.data;
  } else falla((await db.from('invitaciones').update(campos).eq('id', inv.id).eq('estado', 'borrador')).error);

  if (!COBRAR) {
    falla((await db.rpc('evento_activar_gratis', { p_invitacion: inv!.id, p_conceptos: calculo.conceptos })).error);
    return entregarGratis(req, inv!.id);
  }

  const { data: pend, error: eP } = await db.from('compras_evento').select('id, conceptos, centimos, stripe_sesion, creada_en')
    .eq('invitacion_id', inv!.id).eq('estado', 'pendiente').maybeSingle();
  falla(eP);
  if (pend) {
    if (pend.stripe_sesion) {
      let s = await stripe.checkout.sessions.retrieve(pend.stripe_sesion);
      const igual = pend.centimos === calculo.aCobrar && pend.conceptos.join() === calculo.conceptos.join() && s.customer_email === correo;
      if (s.status === 'open' && igual && s.url) return respuesta(req, { url: s.url });
      if (s.status === 'open') {
        // Cambió algo: se anula la anterior. Si acaba de pagarse, Stripe no deja y se activa esa.
        s = await stripe.checkout.sessions.expire(s.id).catch(() => stripe.checkout.sessions.retrieve(s.id));
      }
      if (s.payment_status === 'paid') { await activarSesion(db, s); return respuesta(req, { url: listo(s.id) }); }
      if (s.status === 'open') throw new Error('sesión sin anular');
    } else if (Date.now() - Date.parse(pend.creada_en) < 15_000 && vuelta < 6) {
      // Doble toque: la otra petición está abriendo el pago. Se espera y se usa el suyo.
      await espera(700);
      return crear(req, b, vuelta + 1);
    }
    falla((await db.from('compras_evento').update({ estado: 'caducada' }).eq('id', pend.id).eq('estado', 'pendiente')).error);
  }

  const { data: compra, error: eC } = await db.from('compras_evento').insert({
    invitacion_id: inv!.id, conceptos: calculo.conceptos, centimos: calculo.aCobrar, consentimiento_en: new Date().toISOString(),
  }).select('id').single();
  if (eC?.code === '23505' && vuelta < 6) { await espera(700); return crear(req, b, vuelta + 1); }
  falla(eC);

  const metadata = { tipo: 'evento', compra_id: compra!.id };
  const iva = Deno.env.get('STRIPE_TAX_RATE_IVA');
  const nombres = (servicios as Servicio[]).filter(s => calculo.conceptos.includes(s.clave)).map(s => s.nombre).join(', ');
  try {
    const sesion = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      customer_email: correo,
      line_items: [{
        price_data: { currency: 'eur', unit_amount: calculo.aCobrar, product_data: { name: `XPEAK: ${nombres}` } },
        quantity: 1, ...(iva ? { tax_rates: [iva] } : {}),
      }],
      metadata,
      payment_intent_data: { metadata, receipt_email: correo, description: `XPEAK: ${nombres}` },
      locale: 'es',
      custom_text: { submit: { message: `Pago único. [Condiciones de compra](${URL_WEB}/condiciones-invitaciones)` } },
      success_url: `${web}/invitaciones/listo?s={CHECKOUT_SESSION_ID}`,
      cancel_url: `${web}/invitaciones/ultimo-paso?cancelado=1`,
    }, { idempotencyKey: `evento-${compra!.id}` });
    falla((await db.from('compras_evento').update({ stripe_sesion: sesion.id }).eq('id', compra!.id)).error);
    return respuesta(req, { url: sesion.url });
  } catch (e) {
    await db.from('compras_evento').update({ estado: 'caducada' }).eq('id', compra!.id).eq('estado', 'pendiente');
    throw e;
  }
}

/** La llave sale solo en la primera hora y sin cambiar: después, por el correo. */
async function entregarGratis(req: Request, id: string) {
  // Si el correo falla, lo repite la tarea diaria.
  await mandarAcceso(db, id).catch(e => console.error('[invitacion-compra] correo', id, String(e)));
  const { data: i, error } = await db.from('invitaciones').select('version_acceso, activada_en').eq('id', id).maybeSingle();
  falla(error);
  const reciente = i?.activada_en && Date.now() - Date.parse(i.activada_en) < 3600_000;
  if (!i || i.version_acceso !== 1 || !reciente) return respuesta(req, { estado: 'correo' });
  return respuesta(req, { estado: 'lista', llave: await firmarPanel(id, 1) });
}

async function comprobar(req: Request, b: Json) {
  if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(b.sesion ?? '')) return respuesta(req, { estado: 'desconocida' }, 404);
  const s = await stripe.checkout.sessions.retrieve(b.sesion).catch((e: Json) => { if (e?.statusCode === 404) return null; throw e; });
  if (!s || s.metadata?.tipo !== 'evento') return respuesta(req, { estado: 'desconocida' }, 404);
  if (s.payment_status !== 'paid') return respuesta(req, { estado: 'pendiente' });
  const id = await activarSesion(db, s);
  if (!id) return respuesta(req, { estado: 'correo' });
  // El correo no puede tumbar la entrada de quien ya ha pagado: si falla, lo repite Stripe o la tarea diaria.
  await mandarAcceso(db, id).catch(e => console.error('[invitacion-compra] correo', id, String(e)));
  const [{ data: inv }, { data: c }] = await Promise.all([
    db.from('invitaciones').select('version_acceso, estado').eq('id', id).maybeSingle(),
    db.from('compras_evento').select('pagada_en').eq('stripe_sesion', s.id).maybeSingle(),
  ]);
  // Esta dirección abre el panel durante 1 hora; después, solo el enlace del correo. Tampoco si
  // ya se cambió la llave: anular los enlaces anteriores incluye este.
  const reciente = c?.pagada_en && Date.now() - Date.parse(c.pagada_en) < 3600_000;
  if (!inv || inv.estado === 'borrador' || inv.version_acceso !== 1 || !reciente) return respuesta(req, { estado: 'correo' });
  return respuesta(req, { estado: 'pagada', llave: await firmarPanel(id, inv.version_acceso) });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cabeceras(req) });
  if (req.method !== 'POST') return respuesta(req, { error: 'metodo' }, 405);
  try {
    const b = await req.json().catch(() => ({}));
    if (b.accion !== 'crear' && b.accion !== 'comprobar') return respuesta(req, { error: 'accion' }, 400);
    if (b.accion === 'crear' && Deno.env.get('INVITACIONES_ACTIVAS') !== 'true') return respuesta(req, { error: 'Las invitaciones todavía no están disponibles.' }, 403);
    if (!(await hayCupo(db, `${b.accion}:${await origenDe(req)}`, b.accion === 'crear' ? 10 : 40, 10)))
      return respuesta(req, { error: 'Demasiados intentos. Espera unos minutos.' }, 429);
    return b.accion === 'crear' ? await crear(req, b) : await comprobar(req, b);
  } catch (e) {
    console.error('[invitacion-compra]', e instanceof Stripe.errors.StripeError ? `${e.type}:${e.code}` : String(e));
    return respuesta(req, { error: COBRAR ? 'No se ha podido abrir el pago. No se ha cobrado nada. Prueba otra vez.' : 'No se ha podido crear. Prueba otra vez.' }, 500);
  }
});
