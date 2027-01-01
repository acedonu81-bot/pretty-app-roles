import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { esLlamadaInterna, noAutorizado } from '../_shared/soloInterno.ts';
import { enlaceWhatsApp, firmarAcceso, firmarRespuesta } from '../_shared/accesoParticular.ts';
import { decidir, eventoPasado, generosQueEncajan, leerDescripcion, type FilaComparativa } from '../_shared/comparativa.ts';
import { cierreDesde, vigilarCierre } from '../_shared/cierreSolicitud.ts';
import { enlaceFiesta, sinApartados, textoOferta } from '../_shared/tuFiesta.ts';
import { vigilarElegidos } from '../_shared/tuFiestaAvisos.ts';
import { esPremium } from '../_shared/repartoCercania.ts';
import { enviarWhatsAppCliente, normalizarTelefono, resumenOfertas, soltarAplazados, tocaAvisarCliente } from '../_shared/whatsapp.ts';

// Solo solicitudes desde que existe el aviso: nada de WhatsApp a clientes antiguos.
const WHATSAPP_CLIENTE_DESDE = '2026-12-13T00:00:00Z';

// Correo al particular que compara a los profesionales que pueden ir (ficha XDS
// 81,7, 30 nov 2026). Antes le llegaba un correo suelto por cada "disponible" y
// por cada mensaje: en 60 días, 33 mensajes a 7 particulares, 5 leídos y 0
// respuestas, y ningún "disponible" con precio. Ahora: un correo con todos, su
// precio "desde", lo que incluye, lo que le han escrito y "Me interesa" de un
// toque; y un único recordatorio. Lo lanza el cron cada 15 min.

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'Content-Type': 'application/json' } });

interface Fila extends FilaComparativa {
  created_by: string;
  created_at: string;
  event_date: string | null;
  event_location: string | null;
  event_description: string | null;
  requester_name: string | null;
  professional_user_id: string | null;
  professional_name: string | null;
  precio_orientativo: number | null;
  professional_note: string | null;
  precio_total: boolean;
  precio_horas: number | null;
  incluye: string[] | null;
  descartada_at: string | null;
  aviso_premium_at: string | null;
  recordatorio2_at: string | null;
  cerrada_at: string | null;
}

serve(async (req) => {
  if (!esLlamadaInterna(req)) return noAutorizado();

  // A cualquier hora (Daniel, 4 dic 2026: "como hacen todas las empresas").
  // Antes solo de 9 a 22 h, y el Premium que contestaba de noche perdía su ventaja.

  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const admin = createClient(url, key);
  // Reparto escalonado (4 dic 2026, ficha XDS 77,0): precio del Premium al
  // momento y comparativa con 3 precios o a las 4 h 30 min.
  const { data: sw } = await admin.from('interruptores').select('activo').eq('clave', 'reparto_premium_relevo').maybeSingle();
  const escalonado = sw?.activo === true;
  const cierre = await cierreDesde(admin);

  const { data, error } = await admin.from('flash_bookings')
    .select('id, status, disponible_at, comparativa_at, comparativa_recordatorio_at, aviso_premium_at, created_by, created_at, event_date, event_location, event_description, requester_name, professional_user_id, professional_name, precio_orientativo, professional_note, precio_total, precio_horas, incluye, descartada_at, recordatorio2_at, cerrada_at')
    .eq('source', 'particular').in('status', ['pending', 'disponible'])
    .not('created_by', 'is', null).not('professional_user_id', 'is', null)
    .gte('created_at', new Date(Date.now() - 30 * 86_400_000).toISOString());
  if (error) { console.error('[particular-comparativa] leer', error); return json({ error: error.message }, 500); }

  // Una solicitud = mismo particular y misma fecha (las filas que se añaden a
  // mano después tienen otra hora de creación).
  const grupos = new Map<string, Fila[]>();
  for (const f of (data ?? []) as Fila[]) {
    const k = `${f.created_by}|${f.event_date ?? ''}`;
    grupos.set(k, [...(grupos.get(k) ?? []), f]);
  }

  const resultado: Record<string, string> = {};
  for (const [k, filas] of grupos) {
    try {
      resultado[k] = await procesar(admin, url, key, filas, escalonado, cierre);
    } catch (e) {
      console.error('[particular-comparativa]', k, e);
      resultado[k] = 'error';
    }
  }
  const elegidos = await vigilarElegidos(admin, url, key);
  const aplazados = await soltarAplazados(admin);
  return json({ ok: true, resultado, elegidos, aplazados });
});

// deno-lint-ignore no-explicit-any
async function procesar(admin: any, url: string, key: string, todas: Fila[], escalonado: boolean, cierre: number | null): Promise<string> {
  // Tras «No me convence ninguno», los nuevos se avisan como si fuera el principio.
  const filas = sinApartados(todas);
  if (!filas.length) return 'todos apartados';
  // Antes que nada: el correo del primero y el WhatsApp van por delante de decidir().
  if (eventoPasado(filas[0].event_date, Date.now())) return 'evento pasado';
  const u = filas[0].created_by;
  const desde = filas.map(f => f.created_at).sort()[0];
  const pros = [...new Set(filas.map(f => f.professional_user_id!))];

  // ¿Ha contestado ya a alguno (botón del correo o chat)? Entonces no se le insiste.
  const { data: convs } = await admin.from('conversations').select('id, participant_a, participant_b')
    .or(`participant_a.eq.${u},participant_b.eq.${u}`);
  const convDe = new Map<string, string>();
  for (const c of (convs ?? []) as { id: string; participant_a: string; participant_b: string }[]) {
    const otro = c.participant_a === u ? c.participant_b : c.participant_a;
    if (pros.includes(otro)) convDe.set(otro, c.id);
  }
  let contesto = false;
  if (convDe.size) {
    const { count } = await admin.from('messages').select('id', { count: 'exact', head: true })
      .in('conversation_id', [...convDe.values()]).eq('sender_id', u).gte('created_at', desde);
    contesto = (count ?? 0) > 0;
  }

  if (!contesto && desde >= WHATSAPP_CLIENTE_DESDE) {
    await avisarPorWhatsApp(admin, filas, convDe, desde);
  }
  // El primero que dice que sí sale solo y al momento, sea Premium o no: es el
  // premio por contestar antes (18 dic 2026). Los demás se comparan después.
  let primeroEnviado = false;
  if (escalonado && !contesto && !filas.some(f => f.aviso_premium_at || f.comparativa_at)) {
    const primero = filas.filter(f => f.status === 'disponible')
      .sort((a, b) => (a.disponible_at ?? '').localeCompare(b.disponible_at ?? ''))[0];
    if (primero) {
      const { data: marcada } = await admin.from('flash_bookings').update({ aviso_premium_at: new Date().toISOString() })
        .eq('id', primero.id).is('aviso_premium_at', null).select('id');
      if (marcada?.length) {
        const ok = await enviarCorreo(admin, url, key, filas, [primero], convDe, 'premium', null);
        if (!ok) await admin.from('flash_bookings').update({ aviso_premium_at: null }).eq('id', primero.id);
        else { primeroEnviado = true; primero.aviso_premium_at = new Date().toISOString(); }
      }
    }
  }

  const conCierre = cierre !== null && Date.parse(desde) >= cierre;
  // Cerrada y sin nadie nuevo: nada que decirle.
  if (filas.some(f => f.cerrada_at) && !filas.some(f => f.status === 'disponible' && !f.cerrada_at)) return 'cerrada';
  const d = decidir(filas, { ahora: Date.now(), contesto, fecha: filas[0].event_date, escalonado, recordarPrimero: conCierre });
  if (d.tipo === 'nada') {
    const r = conCierre && !primeroEnviado ? await vigilarCierre(admin, url, key, filas, contesto, (ids, cierra) =>
      enviarCorreo(admin, url, key, filas, filas.filter(f => ids.includes(f.id)), convDe, 'recordatorio', null, cierra)) : null;
    return r ?? (primeroEnviado ? 'primero solo' : d.motivo);
  }

  // Se marca ANTES de enviar y solo lo que sigue sin marcar: si el cron se
  // solapa, el segundo no encuentra nada y no duplica el correo.
  const columna = d.tipo === 'comparativa' ? 'comparativa_at' : 'comparativa_recordatorio_at';
  const { data: marcadas } = await admin.from('flash_bookings').update({ [columna]: new Date().toISOString() })
    .in('id', d.ids).is(columna, null).select('id');
  if (!marcadas?.length) return 'ya marcada';

  // En el escalonado el correo lleva solo a los que se comparan (el primero ya salió solo).
  const disp = filas.filter(f => f.status === 'disponible' && (!(escalonado && d.tipo === 'comparativa' && !d.actualizacion) || d.ids.includes(f.id)));
  const modo = d.tipo === 'recordatorio' ? 'recordatorio' : d.actualizacion ? 'actualizacion' : 'primera';
  const ok = await enviarCorreo(admin, url, key, filas, disp, convDe, modo, null);
  if (!ok) {
    // Sin correo no cuenta como enviada: se desmarca para el siguiente pase.
    await admin.from('flash_bookings').update({ [columna]: null }).in('id', marcadas.map((m: { id: string }) => m.id));
    return 'error envío';
  }
  return d.tipo === 'recordatorio' ? 'recordatorio' : 'comparativa';
}

// WhatsApp "te han escrito" con un Premium o 2 presupuestos (13 dic 2026). Antes de
// enviarlo, lo que contestó cada uno queda en el chat: el botón lleva allí.
// deno-lint-ignore no-explicit-any
async function avisarPorWhatsApp(admin: any, filas: Fila[], convDe: Map<string, string>, desde: string): Promise<void> {
  const u = filas[0].created_by;
  const ofertas = filas.filter(f => f.status === 'disponible' && f.precio_orientativo);
  if (!ofertas.length) return;
  const { data: perfiles } = await admin.from('profiles').select('user_id, display_name, subscription_tier')
    .in('user_id', ofertas.map(f => f.professional_user_id!));
  const lista = (perfiles ?? []) as { user_id: string; display_name: string | null; subscription_tier: string | null }[];
  const premium = new Set(lista.filter(p => esPremium(p.subscription_tier)).map(p => p.user_id));
  const esPrem = (f: Fila) => premium.has(f.professional_user_id!);
  if (!tocaAvisarCliente(ofertas.map(esPrem))) return;
  ofertas.sort((a, b) => Number(esPrem(b)) - Number(esPrem(a))); // Premium se nombra primero
  const { data: auth } = await admin.auth.admin.getUserById(u);
  if (auth?.user?.user_metadata?.particular !== 'true') return;

  // El nombre público sale del perfil, como en el correo.
  const nombres = new Map<string, string>(lista
    .filter(p => p.display_name).map(p => [p.user_id, p.display_name!.trim()]));

  await enviarWhatsAppCliente(admin, {
    user_id: u,
    nombre: (filas[0].requester_name ?? '').trim() || 'Hola',
    resumen: resumenOfertas(ofertas.map(f => nombres.get(f.professional_user_id!) ?? (f.professional_name ?? 'Un profesional').trim())),
    url: async tel => await enlaceFiesta(admin, u, { fecha: filas[0].event_date, tel: { numero: tel, normalizar: normalizarTelefono } })
      ?? await enlaceWhatsApp(admin, u, '/dashboard?view=messages', tel, normalizarTelefono),
    desde,
  }, () => escribirOfertasEnChat(admin, u, ofertas, convDe));
}

// Abre el chat de cada profesional que ha dicho que sí, con su precio, si aún no
// le ha escrito. Así "Ver mis conversaciones" le enseña al cliente quién puede
// ir y desde ahí entra a su perfil (18 dic 2026: antes el chat solo existía tras
// "Me interesa" o el WhatsApp, y el cliente no encontraba a nadie).
// deno-lint-ignore no-explicit-any
async function escribirOfertasEnChat(admin: any, u: string, ofertas: Fila[], convDe: Map<string, string>): Promise<void> {
  for (const f of ofertas) {
    if (!f.precio_orientativo) continue;
    const pro = f.professional_user_id!;
    let conv = convDe.get(pro);
    if (!conv) {
      const [a, b] = [u, pro].sort();
      const { data: nueva, error } = await admin.from('conversations')
        .insert({ participant_a: a, participant_b: b }).select('id').single();
      if (error || !nueva) { console.error('[particular-comparativa] conversación', error); continue; }
      conv = nueva.id as string;
      convDe.set(pro, conv);
    }
    const { count } = await admin.from('messages').select('id', { count: 'exact', head: true })
      .eq('conversation_id', conv).eq('sender_id', pro);
    if (count) continue; // ya le ha escrito él
    const { error } = await admin.from('messages').insert({
      conversation_id: conv, sender_id: pro, content: textoOferta({ precio: Number(f.precio_orientativo), total: f.precio_total, horas: f.precio_horas && Number(f.precio_horas), incluye: f.incluye, nota: f.professional_note }),
    });
    if (error) { console.error('[particular-comparativa] mensaje', error); continue; }
    await admin.from('conversations').update({ last_message_at: new Date().toISOString() }).eq('id', conv);
  }
}

// Correo al particular con las tarjetas de los que pueden ir. Premium arriba.
// premiumIds: si ya se sabe quién es Premium; si no, se mira aquí.
async function enviarCorreo(
  // deno-lint-ignore no-explicit-any
  admin: any, url: string, key: string, filas: Fila[], disponibles: Fila[], convDe: Map<string, string>,
  modo: 'primera' | 'actualizacion' | 'recordatorio' | 'premium', premiumIds: Set<string> | null, cierra?: string,
): Promise<boolean> {
  const u = filas[0].created_by;
  const { data: auth } = await admin.auth.admin.getUserById(u);
  if (auth?.user?.user_metadata?.particular !== 'true' || !auth.user.email) return false;

  const { estilos, tipo } = leerDescripcion(filas[0].event_description);
  const ids = disponibles.map(f => f.professional_user_id!);
  const { data: perfiles } = await admin.from('profiles')
    .select('user_id, display_name, photo_url, zone, genres, is_verified, is_primary, subscription_tier')
    .in('user_id', ids).order('is_primary', { ascending: false });
  const perfil = new Map<string, { display_name: string | null; photo_url: string | null; zone: string | null; genres: string[] | null; is_verified: boolean | null; subscription_tier: string | null }>();
  for (const p of perfiles ?? []) if (!perfil.has(p.user_id)) perfil.set(p.user_id, p);
  const esPrem = (id: string) => premiumIds ? premiumIds.has(id) : esPremium(perfil.get(id)?.subscription_tier);
  const disp = [...disponibles].sort((a, b) =>
    (Number(esPrem(b.professional_user_id!)) - Number(esPrem(a.professional_user_id!)))
    || (a.disponible_at ?? '').localeCompare(b.disponible_at ?? ''));

  const tarjetas = [];
  let resueltoT: string | null = null;
  for (const f of disp) {
    const p = f.professional_user_id!;
    const pr = perfil.get(p);
    const conv = convDe.get(p);
    let mensaje: string | null = null;
    if (conv) {
      const { data: ult } = await admin.from('messages').select('content').eq('conversation_id', conv)
        .eq('sender_id', p).is('deleted_at', null).order('created_at', { ascending: false }).limit(1).maybeSingle();
      const txt = String(ult?.content ?? '');
      if (txt && !txt.startsWith('[[')) mensaje = txt.length > 220 ? `${txt.slice(0, 220)}…` : txt;
    }
    const t = await firmarRespuesta(u, p);
    if (!t) continue;
    resueltoT ??= t;
    tarjetas.push({
      nombre: (pr?.display_name ?? f.professional_name ?? 'Profesional').trim(),
      foto: pr?.photo_url ?? null,
      zona: pr?.zone ?? null,
      verificado: !!pr?.is_verified,
      premium: esPrem(p),
      generos: generosQueEncajan(pr?.genres ?? null, estilos),
      precio: f.precio_orientativo,
      precio_total: f.precio_total,
      precio_horas: f.precio_horas,
      incluye: f.incluye,
      nota: f.professional_note,
      mensaje,
      perfil: `https://xpeak.es/p/${p}`,
      t,
    });
  }
  if (!tarjetas.length) return false;
  // El chat se abre antes del correo: el botón "Ver mis conversaciones" ya los muestra.
  await escribirOfertasEnChat(admin, u, disp, convDe);

  const r = await fetch(`${url}/functions/v1/send-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      type: 'particular_comparativa',
      data: {
        user_id: u,
        name: (filas[0].requester_name ?? '').trim() || 'Hola',
        evento: tipo,
        fecha: filas[0].event_date,
        ciudad: filas[0].event_location,
        tarjetas,
        pendientes: filas.filter(f => f.status === 'pending').length,
        modo,
        cierra,
        resuelto_t: resueltoT,
        action_url: await firmarAcceso(u, '/dashboard?view=messages'),
        fiesta_url: await enlaceFiesta(admin, u, { fecha: filas[0].event_date }),
      },
    }),
  });
  if (!r.ok) console.error('[particular-comparativa] send-email', r.status, await r.text());
  return r.ok;
}
