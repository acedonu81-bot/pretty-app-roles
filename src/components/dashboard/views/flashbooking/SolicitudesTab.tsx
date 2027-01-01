import { useState, useEffect, useCallback, useRef } from 'react';
import { ocultarContacto } from '@/lib/ocultarContacto';
import { conContacto } from '@/lib/flashBookings';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Clock, Calendar, MapPin, User, RefreshCw, Phone, FileText, Star, MessageCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { toast } from 'sonner';
import ContractModal, { type ContractPrefill } from '@/components/dashboard/ContractModal';
import type { Profile } from '@/data/profiles';
import { useOfertasMes } from '@/hooks/useOfertasMes';
import { soloConPlan, MENSAJE_SOLICITUDES_SIN_PLAN } from '@/lib/ofertasMes';
import { track } from '@/lib/track';
import ConsejoRespuesta from './ConsejoRespuesta';
import PlanParaContestar from './PlanParaContestar';
import { cobrosActivos } from '@/lib/pagos';
import { isNative } from '@/lib/capacitor';
import OfertaParticular, { precioValido, resumenOferta, type Oferta, type OfertaGuardada } from './OfertaParticular';

interface Solicitud extends OfertaGuardada {
  id: string;
  requester_name: string | null;
  requester_contact: string | null;
  created_by: string | null;
  event_date: string | null;
  event_location: string | null;
  exact_address: string | null;
  event_description: string | null;
  status: string | null;
  created_at: string | null;
  agreed_price?: number | null;
  // flash_bookings.source ('particular', 'chat'…). En las de particular el
  // precio es obligatorio (ficha XDS 81,7, 30 nov 2026): el cliente recibe un
  // correo que compara a los que pueden y, sin precio, no elige a nadie.
  origen?: string | null;
  professional_role?: string | null;
  // El cliente ya le ha dicho que sí a este precio: no se cambia por debajo.
  quiero_at?: string | null;
  // XPEAK la cerró porque el cliente no contestó a los precios (1 ene 2027).
  cerrada_at?: string | null;
  // 'request' = viene de event_request_responses (13 sep 2026): esta tabla
  // no tiene pending/reject (la respuesta ya nace "sent" y solo pasa a
  // hired_at o se queda así), así que no tiene sentido mostrarle a este tipo
  // de fila los botones de Aceptar/Rechazar — sí Generar contrato y Valorar,
  // idénticos a un flash_booking confirmado.
  source: 'flash' | 'request';
}

// El resto de la app (Gastos, Historial, Ajustes, export RGPD, RLS de reseñas)
// lee 'confirmed'/'completed'. Esta pestaña escribía 'accepted', un valor que
// nadie más reconocía: el empresario nunca veía el trabajo aceptado en sus
// métricas ni podía reseñarlo. Se escribe 'confirmed', y se mantienen aquí las
// etiquetas de 'accepted'/'rejected' para los registros históricos ya guardados.
const STATUS: Record<string, { label: string; color: string; bg: string }> = {
  pending:   { label: 'Pendiente',  color: '#8A6D0F', bg: 'rgba(212,175,55,0.08)' },
  // "Sí, puedo" (19 oct 2026): ha dicho que puede, falta cerrar en el chat.
  // No es un bolo: sin calendario, contrato ni reseña hasta el acuerdo.
  disponible: { label: 'Puedes, falta cerrar', color: '#2563EB', bg: 'rgba(37,99,235,0.08)' },
  confirmed: { label: 'Aceptada',   color: '#22c55e', bg: 'rgba(34,197,94,0.08)' },
  accepted:  { label: 'Aceptada',   color: '#22c55e', bg: 'rgba(34,197,94,0.08)' },
  completed: { label: 'Completada', color: '#22c55e', bg: 'rgba(34,197,94,0.08)' },
  closed:    { label: 'Completada', color: '#22c55e', bg: 'rgba(34,197,94,0.08)' },
  cancelled: { label: 'Cancelada',  color: '#ff5f56', bg: 'rgba(255,95,86,0.08)' },
  rejected:  { label: 'Rechazada',  color: '#ff5f56', bg: 'rgba(255,95,86,0.08)' },
  open:      { label: 'Abierta',    color: '#60a5fa', bg: 'rgba(96,165,250,0.08)' },
};

/** Cerrada sin respuesta, salvo que después el cliente le haya elegido. */
export const cerradaSinRespuesta = (s: { status: string | null; cerrada_at?: string | null; quiero_at?: string | null }) =>
  !!s.cerrada_at && !s.quiero_at && ['disponible', 'cancelled'].includes(s.status ?? '');
const CERRADA = { label: 'Cerrada', color: '#4b5563', bg: 'rgba(0,0,0,0.05)' };

// La dirección exacta solo se revela con el trato ya cerrado. Mientras la
// solicitud está pendiente (o se rechazó/canceló) el profesional ve únicamente
// la ciudad/zona, para que nadie pueda ir por su cuenta saltándose la
// plataforma con una reserva que aún no ha aceptado.
const ESTADOS_TRATO_CERRADO = ['confirmed', 'accepted', 'completed', 'closed'];
export const puedeVerDireccionExacta = (status: string | null) =>
  ESTADOS_TRATO_CERRADO.includes(status ?? '');

// Teléfono y email del solicitante: hasta que el profesional dice que puede, el
// contacto va por el chat de XPEAK (decisión del 13 oct 2026).
export const puedeVerContacto = (status: string | null) =>
  status === 'disponible' || puedeVerDireccionExacta(status);

const fmt = (iso: string | null) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
};

const columnasOferta = (o: Oferta) => ({
  precio_orientativo: o.precio, precio_total: true, precio_horas: o.horas,
  incluye: o.incluye.length ? o.incluye : null, professional_note: o.nota || null,
});

const SolicitudesTab = ({ onMessage }: { onMessage?: (userId: string, name: string) => void } = {}) => {
  const { user } = useAuth();
  // DJ base de Madrid (1 dic 2026): ve las solicitudes pero solo contesta con plan.
  // El bloqueo real lo pone la BD (guarda_estado_flash_profesional); esto solo cambia el botón.
  const sinPlan = soloConPlan(useOfertasMes(user?.id));
  const vistoSinPlan = useRef(false);
  const [eligiendoPlan, setEligiendoPlan] = useState<Solicitud | null>(null);
  const profile = useProfile();
  const [items, setItems] = useState<Solicitud[]>([]);
  const [loading, setLoading] = useState(true);
  const [textos, setTextos] = useState<Record<string, string>>({});
  const [updating, setUpdating] = useState<string | null>(null);
  const updatingRef = useRef<string | null>(null);
  const [contractFor, setContractFor] = useState<Solicitud | null>(null);
  // Reseñas al organizador: qué created_by ya valoró este profesional (con el
  // contenido de esa reseña, para mostrarla en la propia tarjeta en vez de
  // solo el sello "Valorado" — pedido por el usuario el 5 oct 2026 al ver que
  // no podía recordar qué había puesto) + booking abierto en el modal.
  const [reviewedById, setReviewedById] = useState<Map<string, { rating: number; comment: string | null }>>(new Map());
  // Organizadores de ofertas "disponible" con los que el DJ y el organizador
  // contestaron los dos "Sí, se hizo" tras el evento (3 dic 2026): se pueden
  // valorar aunque no pulsaran ACEPTO. La BD lo permite (reviews_insert_acuerdo_doble_si).
  const [dobleSi, setDobleSi] = useState<Set<string>>(new Set());
  const puedeValorar = (s: Solicitud) => ['confirmed', 'accepted', 'completed'].includes(s.status ?? '')
    || (s.status === 'disponible' && !!s.created_by && dobleSi.has(s.created_by));
  const [reviewing, setReviewing] = useState<Solicitud | null>(null);

  // El banner "Valorar" del panel llega con ?valorar=1: abre el formulario de la
  // primera colaboración sin valorar en vez de dejar al usuario buscando el botón
  // (en iPhone parecía que no hacía nada).
  const location = useLocation();
  const navigate = useNavigate();
  const [reseniasListas, setReseniasListas] = useState(false);
  useEffect(() => {
    if (loading || !reseniasListas || !new URLSearchParams(location.search).get('valorar')) return;
    const objetivo = items.find(s => puedeValorar(s)
      && s.created_by && s.created_by !== user?.id && !reviewedById.has(s.created_by));
    if (objetivo) setReviewing(objetivo);
    navigate('/dashboard?view=flashbooking&tab=solicitudes', { replace: true });
  }, [loading, reseniasListas, items, reviewedById, location.search, user?.id, navigate, dobleSi]);

  const fetch = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [{ data, error }, { data: hiredResponses, error: hiredError }] = await Promise.all([
      supabase
        .from('flash_bookings' as any)
        // agreed_price hace falta para el contrato: sin él, ContractModal arrancaba
        // con su default de 500 € y el profesional podía firmar un importe que
        // nadie habia pactado.
        .select('id, requester_name, created_by, event_date, event_location, exact_address, event_description, status, created_at, agreed_price, origen:source, professional_role, precio_orientativo, precio_total, precio_horas, incluye, professional_note, quiero_at, cerrada_at')
        .eq('professional_user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50),
      // Segunda vía de contratación (13 sep 2026): esta pestaña solo leía
      // flash_bookings, así que una contratación real por event_requests
      // (caso Burger Gourmet Fest → Gonzalo DJ, 11 sep) era invisible aquí —
      // ni aparecía en la lista, ni se podía generar contrato ni valorar,
      // aunque el email de valoración sí se mandara.
      supabase
        .from('event_request_responses' as any)
        .select('id, hired_at, event_requests!inner(client_user_id, client_name, event_date, city, exact_address, description)')
        .not('hired_at', 'is', null)
        .eq('professional_user_id', user.id)
        .order('hired_at', { ascending: false })
        .limit(50),
    ]);
    // Texto original del cliente: la base de datos solo lo entrega si ya dijiste que puedes.
    const idsCliente = [...new Set(((data ?? []) as any[]).map(r => r.created_by).filter(Boolean))];
    if (idsCliente.length) {
      const { data: completos } = await supabase.from('solicitud_texto_completo' as any)
        .select('created_by, event_date, event_location, texto').in('created_by', idsCliente);
      setTextos(Object.fromEntries(((completos ?? []) as any[]).map(t => [`${t.created_by}|${t.event_date}|${t.event_location}`, t.texto as string])));
    }
    setLoading(false);
    if (error) { toast.error('Error al cargar solicitudes'); return; }
    if (hiredError) console.warn('[SolicitudesTab] event_request_responses fetch error:', hiredError);

    const flashItems: Solicitud[] = (await conContacto((data ?? []) as any[])).map(b => ({ ...b, source: 'flash' as const }));
    const requestItems: Solicitud[] = ((hiredResponses ?? []) as any[]).map(r => ({
      id: r.id,
      requester_name: r.event_requests?.client_name ?? null,
      requester_contact: null,
      created_by: r.event_requests?.client_user_id ?? null,
      event_date: r.event_requests?.event_date ?? null,
      event_location: r.event_requests?.city ?? null,
      exact_address: r.event_requests?.exact_address ?? null,
      event_description: r.event_requests?.description ?? null,
      status: 'confirmed',
      created_at: r.hired_at,
      agreed_price: null,
      source: 'request' as const,
    }));
    const all = [...flashItems, ...requestItems].sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''));
    setItems(all);

    // Cargar qué organizadores ya valoró este profesional, con el contenido
    // de la reseña (para ocultar el botón Y mostrar lo que puso).
    const reviewedTargets = all.map(b => b.created_by).filter(Boolean) as string[];
    if (reviewedTargets.length) {
      const { data: rev } = await supabase
        .from('reviews')
        .select('reviewed_user_id, rating, comment')
        .eq('reviewer_id', user.id)
        .in('reviewed_user_id', reviewedTargets);
      const map = new Map<string, { rating: number; comment: string | null }>();
      for (const r of (rev ?? []) as any[]) {
        if (r.reviewed_user_id) map.set(r.reviewed_user_id, { rating: r.rating, comment: r.comment });
      }
      setReviewedById(map);
    }
    const organizadoresDisponibles = [...new Set(all
      .filter(b => b.status === 'disponible' && b.created_by && b.created_by !== user.id)
      .map(b => b.created_by as string))];
    const conDobleSi = new Set<string>();
    await Promise.all(organizadoresDisponibles.map(async (id) => {
      const { data: ok } = await supabase.rpc('acuerdo_doble_si' as any, { p_otro: id });
      if (ok === true) conDobleSi.add(id);
    }));
    setDobleSi(conDobleSi);
    setReseniasListas(true);
  }, [user]);

  useEffect(() => { fetch(); }, [fetch]);

  /* ─── Realtime: nuevas solicitudes aparecen al instante ─── */
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      // Topic único: con un nombre global, un remonte rápido (cambiar de tab e
      // ida y vuelta) hacía que el cleanup del montaje anterior matase la
      // suscripción del nuevo y las solicitudes dejaran de llegar en vivo.
      .channel(`flash_bookings_realtime_${user.id}_${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'flash_bookings',
        filter: `professional_user_id=eq.${user.id}`,
      }, () => { fetch(); toast.info('Nueva solicitud recibida'); })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, fetch]);

  // "Sí, puedo" escribe 'disponible', no 'confirmed' (19 oct 2026): decir que
  // puedes no es un bolo. El acuerdo de verdad (fecha, sitio y precio) se cierra
  // en el chat con ACEPTO y crea su propia reserva confirmada
  // (cerrar_acuerdo_chat). Antes esto disparaba "Bolo aceptado", calendario,
  // email "Trabajo confirmado" y derecho a reseña verificada sin haber nada.
  const updateStatus = async (id: string, status: 'disponible' | 'rejected', precio?: number, oferta?: Oferta) => {
    if (updatingRef.current === id) return;
    const fila = items.find(i => i.id === id);
    if (status === 'disponible' && fila?.origen === 'particular' && !precio) {
      toast.error('Pon tu precio total: el cliente compara precios y sin él no te elige.');
      return;
    }
    updatingRef.current = id;
    setUpdating(id);
    const { error } = await supabase
      .from('flash_bookings' as any)
      .update(status === 'disponible' && precio
        ? { status, ...(oferta ? columnasOferta(oferta) : { precio_orientativo: precio }) }
        : { status })
      .eq('id', id)
      .eq('professional_user_id', user!.id);
    updatingRef.current = null;
    setUpdating(null);
    if (error && String(error.message ?? '').includes('solicitudes_madrid_sin_plan')) {
      track('plan_base_tope', { origen: 'solicitud_madrid' });
      toast.info(MENSAJE_SOLICITUDES_SIN_PLAN);
      return;
    }
    if (error) {
      console.error('[SolicitudesTab] updateStatus error:', error.code, error.message, error.details);
      toast.error(`Error al actualizar: ${error.message}`);
      return;
    }
    setItems(prev => prev.map(i => i.id === id ? { ...i, status, ...(oferta ? columnasOferta(oferta) : {}) } : i));
    // Al decir que puede ya tiene derecho a ver el contacto: se trae ahora.
    if (status === 'disponible') {
      const [conDato] = await conContacto([{ id }]);
      setItems(prev => prev.map(i => i.id === id ? { ...i, requester_contact: conDato.requester_contact } : i));
    }
    toast.success(status === 'disponible'
      ? (fila?.origen === 'particular'
        ? 'Hecho. El cliente recibe tu precio junto al de los demás y, si le interesas, te avisamos.'
        : 'Le avisamos de que puedes. Ahora escríbele por el chat para cerrar fecha, sitio y precio.')
      : 'Solicitud rechazada');

    // Badge Respuesta Rápida: si contesta que puede en <1h desde que llegó
    if (status === 'disponible') {
      const booking = items.find(i => i.id === id);
      const createdAt = booking?.created_at ? new Date(booking.created_at).getTime() : 0;
      const elapsed = Date.now() - createdAt;
      if (elapsed < 60 * 60 * 1000) {
        // Incrementar contador en el perfil
        const { data: prof } = await supabase
          .from('profiles')
          .select('fast_responder_count')
          .eq('user_id', user!.id)
          .single() as any;
        const newCount = ((prof?.fast_responder_count ?? 0) + 1) as number;
        const { error: badgeError } = await supabase
          .from('profiles')
          .update({ fast_responder_count: newCount } as any)
          .eq('user_id', user!.id);
        // Si falla el contador del badge (cosmético) NO se puede cortar aquí:
        // un `return` salía de toda la función y se saltaba el email de estado
        // al empresario, que nunca se enteraba de que le habían aceptado.
        if (badgeError) {
          console.warn('[SolicitudesTab] fast_responder_count update failed:', badgeError);
        } else {
          toast.success('¡Badge Respuesta Rápida obtenido! Apareces destacado en el directorio 30 días.');
          // Email de notificación al profesional
          supabase.functions.invoke('send-email', {
            body: {
              type: 'fast_responder_badge',
              data: {
                professional_user_id: user!.id,
                fast_responder_count: newCount,
              },
            },
          }).catch((err: unknown) => console.warn('[SolicitudesTab] fast_responder email failed:', err));
        }
      }
    }

    // Email al solicitante si dejó email como contacto
    const booking = items.find(i => i.id === id);
    // El destinatario lo pone el servidor a partir de la reserva: el navegador
    // del profesional no necesita el correo del cliente.
    if (booking) {
      const emailSencillo = () => supabase.functions.invoke('send-email', {
        body: {
          type: 'booking_status_update',
          data: {
            booking_id: id,
            requester_name: booking.requester_name,
            professional_user_id: user!.id,
            status,
            event_date: booking.event_date,
            event_location: booking.event_location,
            ...(status === 'disponible' && precio ? { precio_orientativo: precio } : {}),
          },
        },
      }).catch((err: unknown) => console.warn('[SolicitudesTab] status email failed:', err));

      if (status === 'disponible') {
        // Al decir que puede, el servidor manda el email con un botón que entra directo
        // al chat sin contraseña (el particular no tiene sesión). Si falla, sale
        // el email de siempre.
        supabase.functions.invoke('reserva-enlace-chat', { body: { booking_id: id } })
          .then(({ data, error }) => { if (error || !data?.ok) void emailSencillo(); })
          .catch(() => { void emailSencillo(); });
      } else {
        void emailSencillo();
      }
    }
  };

  // Precio orientativo opcional junto al "Sí, puedo" (31 oct 2026): la clienta lo ve en el correo.
  const [precios, setPrecios] = useState<Record<string, string>>({});
  const [cambiando, setCambiando] = useState<string | null>(null);
  // Si tiene precio por evento en su ficha, sale ya puesto.
  const precioFicha = profile.price_per_event ? String(Math.round(Number(profile.price_per_event))) : '';

  // Se puede cambiar después: el cliente lo ve al momento en su página (30 dic 2026).
  const guardarOferta = async (id: string, oferta: Oferta) => {
    if (updatingRef.current === id) return;
    updatingRef.current = id;
    setUpdating(id);
    const { error } = await supabase.from('flash_bookings' as any)
      .update(columnasOferta(oferta)).eq('id', id).eq('professional_user_id', user!.id);
    updatingRef.current = null;
    setUpdating(null);
    if (String(error?.message ?? '').includes('oferta_ya_elegida')) {
      toast.error('El cliente ya te ha elegido con ese precio. Si necesitas otro, propónselo en el chat.');
      void fetch();
      return;
    }
    if (error) { toast.error(`No se ha podido guardar: ${error.message}`); return; }
    setItems(prev => prev.map(i => i.id === id ? { ...i, ...columnasOferta(oferta) } : i));
    setCambiando(null);
    toast.success('Precio guardado. El cliente lo verá junto al de los demás.');
  };

  const pending = items.filter(i => i.status === 'pending').length;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold">Solicitudes recibidas</span>
          {pending > 0 && (
            <span className="text-[0.75rem] font-black px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(212,175,55,0.15)', color: '#8A6D0F', border: '1px solid rgba(212,175,55,0.3)' }}>
              {pending} pendiente{pending > 1 ? 's' : ''}
            </span>
          )}
        </div>
        <button onClick={fetch} className="p-1.5 rounded-lg transition-all hover:scale-105"
          style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid var(--nightlife-border)', color: '#3d3d4e' }}>
          <RefreshCw size={12} />
        </button>
      </div>

      <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
        Aquí entran dos cosas: las <strong>solicitudes directas</strong> de quien te escoge a ti desde tu ficha o desde un reparto de XPEAK (fecha, lugar y lo que necesita), y los <strong>trabajos en los que te han contratado</strong> tras responder a una petición abierta. Aceptas o rechazas cada una; al aceptar se abre el contacto y después puedes generar el contrato y recibir la valoración.
      </p>

      {!loading && pending > 0 && <ConsejoRespuesta />}

      {loading && (
        <div className="flex items-center justify-center py-12">
          <p className="text-xs text-muted-foreground animate-pulse">Cargando solicitudes…</p>
        </div>
      )}

      {!loading && items.length === 0 && (
        <div className="glass-panel p-10 flex flex-col items-center gap-3 text-center">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.1)' }}>
            <Clock size={22} style={{ color: 'rgba(212,175,55,0.35)' }} />
          </div>
          <p className="text-sm font-bold">Sin solicitudes todavía</p>
          <p className="text-xs text-muted-foreground max-w-xs">
            Activa tu disponibilidad en la tab <strong>Oferta</strong> para que los empresarios puedan encontrarte y enviarte solicitudes.
          </p>
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="space-y-3">
          {items.map(s => {
            const cerrada = cerradaSinRespuesta(s);
            const st = cerrada ? CERRADA : STATUS[s.status ?? ''] ?? { label: s.status ?? '—', color: '#3d3d4e', bg: 'rgba(0,0,0,0.04)' };
            const isPending = s.status === 'pending';
            return (
              <div key={s.id} className="glass-panel p-4"
                style={{ border: isPending ? '1px solid rgba(212,175,55,0.2)' : '1px solid rgba(0,0,0,0.05)' }}>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.15)' }}>
                      <User size={15} style={{ color: '#8A6D0F' }} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{s.requester_name || 'Empresario'}</p>
                      {/* Reservas cerradas en el chat: el contacto es la conversación ("chat:<id>"), no un teléfono. */}
                      {s.requester_contact && !s.requester_contact.startsWith('chat:') && puedeVerContacto(s.status) ? (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 truncate">
                          <Phone size={9} className="flex-shrink-0" /> <span className="truncate">{s.requester_contact}</span>
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground">Su contacto se verá cuando aceptes.</p>
                      )}
                    </div>
                  </div>
                  <span className="text-xs font-bold px-2 py-1 rounded-full flex-shrink-0"
                    style={{ background: st.bg, color: st.color }}>
                    {st.label}
                  </span>
                </div>

                <div className="space-y-1.5 mb-3">
                  {s.event_date && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Calendar size={11} style={{ color: '#8A6D0F', flexShrink: 0 }} />
                      {fmt(s.event_date)}
                    </p>
                  )}
                  {s.event_location && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <MapPin size={11} style={{ color: '#8A6D0F', flexShrink: 0 }} />
                      {s.event_location}
                    </p>
                  )}
                  {s.exact_address && puedeVerDireccionExacta(s.status) && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.exact_address)}`}
                      target="_blank" rel="noopener noreferrer"
                      className="text-xs flex items-center gap-1.5 underline hover:opacity-80"
                      style={{ color: '#8A6D0F' }}>
                      <MapPin size={11} style={{ flexShrink: 0 }} />
                      {s.exact_address}: ver en Google Maps
                    </a>
                  )}
                  {s.event_description && (
                    <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line break-words">
                      {puedeVerContacto(s.status) ? (textos[`${s.created_by}|${s.event_date}|${s.event_location}`] ?? s.event_description) : ocultarContacto(s.event_description)}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[0.75rem] text-muted-foreground">{fmt(s.created_at)}</span>
                  {isPending && (
                    <div className="flex gap-2">
                      {/* Dos botones y nada más (17 oct 2026): "No puedo" discreto en
                          rojo y "Sí, puedo" en verde y parpadeando, que es lo que
                          tiene que pulsar. El parpadeo se apaga con "reducir
                          movimiento" del sistema (motion-reduce). */}
                      <button
                        onClick={() => updateStatus(s.id, 'rejected')}
                        disabled={updating === s.id}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all hover:scale-105 disabled:opacity-50"
                        style={{ background: 'rgba(255,95,86,0.08)', border: '1px solid rgba(255,95,86,0.2)', color: '#ff5f56' }}>
                        <XCircle size={12} /> No puedo
                      </button>
                      {sinPlan ? (
                        <a href="/dashboard?view=subscription"
                          ref={el => { if (el && !vistoSinPlan.current) { vistoSinPlan.current = true; track('plan_base_aviso_visto', { estado: 'madrid_solicitud' }); } }}
                          onClick={e => {
                            track('plan_base_ver_planes', { origen: 'madrid_solicitud' });
                            // En las apps cobra Apple o Google: se sigue yendo a Mi plan.
                            if (isNative || !cobrosActivos()) return;
                            e.preventDefault();
                            setEligiendoPlan(s);
                          }}
                          className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-black transition-all hover:scale-105"
                          style={{ background: 'linear-gradient(135deg,#E0BC4B,#B8941E)', color: '#0a0908', boxShadow: '0 4px 14px rgba(212,175,55,0.45)' }}>
                          <CheckCircle size={14} /> Contestar con un plan
                        </a>
                      ) : s.origen === 'particular' ? null : (<>
                      <label className="flex items-center gap-1 px-2 rounded-lg text-xs" style={{ border: '1px solid rgba(0,0,0,0.15)', background: '#fff', color: '#374151' }}>
                        <span className="font-bold whitespace-nowrap">Desde</span>
                        <input type="number" inputMode="numeric" min={1} max={100000}
                          placeholder="€ (opcional)"
                          value={precios[s.id] ?? precioFicha} onChange={e => setPrecios(p => ({ ...p, [s.id]: e.target.value }))}
                          aria-label="Precio orientativo en euros, opcional"
                          className="w-20 py-2 text-xs bg-transparent outline-none" />
                      </label>
                      <button
                        onClick={() => updateStatus(s.id, 'disponible', precioValido(precios[s.id] ?? precioFicha))}
                        disabled={updating === s.id}
                        className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-black transition-all hover:scale-105 disabled:opacity-50 animate-pulse motion-reduce:animate-none"
                        style={{ background: '#16a34a', color: '#fff', boxShadow: '0 4px 14px rgba(22,163,74,0.45)' }}>
                        <CheckCircle size={14} /> {updating === s.id ? '…' : 'Sí, puedo'}
                      </button>
                      </>)}
                    </div>
                  )}
                </div>
                {isPending && sinPlan && (
                  <p className="mt-2 text-xs leading-snug px-3 py-2 rounded-xl" style={{ background: 'rgba(212,175,55,0.14)', color: '#444', border: '1px solid rgba(212,175,55,0.45)' }}>
                    {MENSAJE_SOLICITUDES_SIN_PLAN}
                  </p>
                )}
                {isPending && !sinPlan && s.origen === 'particular' && (
                  <OfertaParticular descripcion={s.event_description} rol={s.professional_role ?? null} precioFicha={precioFicha}
                    ocupado={updating === s.id} boton="Sí, puedo" onEnviar={o => updateStatus(s.id, 'disponible', o.precio, o)} />
                )}
                <div className="flex items-center justify-end">
                  {(s.status === 'disponible' || s.status === 'confirmed' || s.status === 'accepted' || s.status === 'completed') && (
                    <div className="flex flex-col items-end gap-1.5">
                      {/* Tras aceptar, el siguiente paso es hablar con quien pidió: un
                          botón dorado grande y parpadeante abre el chat de XPEAK. No
                          sale en los autorregistros (created_by === yo) ni si falta
                          el organizador. */}
                      {onMessage && (s.status === 'disponible' || s.status === 'confirmed') && !cerrada && s.created_by && s.created_by !== user?.id && (
                        <button
                          onClick={() => onMessage(s.created_by!, s.requester_name || 'Cliente')}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black transition-all hover:scale-105 animate-pulse motion-reduce:animate-none"
                          style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000', boxShadow: '0 4px 16px rgba(212,175,55,0.55)' }}>
                          <MessageCircle size={16} /> Abrir chat con {s.requester_name || 'el cliente'}
                        </button>
                      )}
                      {/* Con 'disponible' aún no hay trato: sin contrato ni valoración
                          hasta que cerréis fecha, sitio y precio en el chat. */}
                      {s.status === 'disponible' && s.origen === 'particular' && !cerrada && (!s.precio_orientativo || cambiando === s.id ? (
                        <div className="w-full max-w-sm">
                          <OfertaParticular descripcion={s.event_description} rol={s.professional_role ?? null} precioFicha={precioFicha} guardada={s}
                            ocupado={updating === s.id} boton="Guardar precio" onEnviar={o => guardarOferta(s.id, o)}
                            onCancelar={cambiando === s.id ? () => setCambiando(null) : undefined} />
                        </div>
                      ) : (
                        <p className="text-xs text-right" style={{ color: '#374151' }}>
                          Tu precio: <strong>{resumenOferta(s)}</strong>{' '}
                          {s.quiero_at
                            ? <span className="block mt-0.5 font-bold" style={{ color: '#1f4d3b' }}>Te ha elegido. Confírmalo en el chat para quedarte la fecha.</span>
                            : <button type="button" onClick={() => setCambiando(s.id)} className="underline font-bold py-2 px-1" style={{ color: '#8B6A00' }}>Cambiar</button>}
                        </p>
                      ))}
                      {s.status === 'disponible' && puedeValorar(s) ? (
                        s.created_by && !reviewedById.has(s.created_by) ? (
                          <button
                            onClick={() => setReviewing(s)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-all hover:scale-105"
                            style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
                            <Star size={11} /> Valorar
                          </button>
                        ) : null
                      ) : cerrada ? (
                        <p className="text-xs text-right max-w-xs leading-snug" style={{ color: '#374151' }}>
                          El cliente no ha contestado. Ya no hace falta que guardes la fecha. Si más adelante te elige, te avisamos.
                        </p>
                      ) : s.status === 'disponible' ? (
                        <p className="text-[0.75rem] text-muted-foreground text-right max-w-xs">
                          Proponed fecha, sitio y precio en el chat. Cuando el otro pulse ACEPTO, pasa a tu calendario.
                        </p>
                      ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={() => setContractFor(s)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:scale-105"
                          style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.3)', color: '#8A6D0F' }}>
                          <FileText size={12} /> Generar contrato
                        </button>
                        {/* created_by === user.id: autorregistro, no hay organizador
                            con cuenta a quien valorar y la BD rechaza la auto-reseña
                            (reviews_no_self_review). El botón se queda y avisa en vez
                            de abrir el modal (pedido por el usuario, 6 oct 2026). */}
                        {s.created_by && !reviewedById.has(s.created_by) && (
                          <button
                            onClick={() => s.created_by === user?.id
                              ? toast.info('No puedes valorarte a ti mismo: este bolo lo apuntaste tú.')
                              : setReviewing(s)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-all hover:scale-105"
                            style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
                            <Star size={11} /> Valorar
                          </button>
                        )}
                      </div>
                      )}
                      {/* Qué puso el propio profesional al valorar a este organizador
                          — antes solo se veía el sello "Valorado", sin recordar la
                          nota ni el comentario (pedido por el usuario, 5 oct 2026). */}
                      {s.status !== 'disponible' && s.created_by && reviewedById.has(s.created_by) && (() => {
                        const r = reviewedById.get(s.created_by)!;
                        return (
                          <div className="flex flex-col items-end gap-0.5 px-2 py-1.5 rounded-lg max-w-xs"
                            style={{ background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.18)' }}>
                            <div className="flex items-center gap-1">
                              <span className="flex items-center gap-0.5" aria-label={`${r.rating} de 5 estrellas`}>
                                {[1, 2, 3, 4, 5].map(n => (
                                  <Star key={n} size={11} fill={n <= r.rating ? '#22c55e' : 'none'} color="#22c55e" />
                                ))}
                              </span>
                              <span className="text-[0.75rem] font-bold" style={{ color: '#22c55e' }}>Valorado</span>
                            </div>
                            {r.comment && (
                              <p className="text-[0.75rem] text-right italic" style={{ color: '#3d5a46' }}>"{r.comment}"</p>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {contractFor && (
        <ContractModal
          professional={{
            id: 0,
            userId: user?.id,
            name: profile.display_name || 'Profesional',
            role: (profile.role as Profile['role']) || 'dj',
            specialty: profile.specialty ?? '',
            rating: 0, reviews: 0,
            location: profile.zone ?? '', zone: profile.zone ?? '', experience: '',
            price: profile.hourly_rate ?? 0, priceUnit: '/hora',
            avatar: '', gradient: '', badges: [], description: profile.bio ?? '',
            phone: profile.phone ?? '', instagram: profile.instagram ?? '',
            topWeekend: false, photo: profile.photo_url ?? '',
            subscriptionTier: (profile.subscription_tier as Profile['subscriptionTier']) ?? 'free',
            isFlashActive: profile.is_flash_active ?? false,
            profileViews: 0, contactClicks: 0,
          }}
          prefill={{
            contratanteNombre: contractFor.requester_name ?? '',
            nombreEvento: contractFor.event_description ?? '',
            fechaEvento: contractFor.event_date ?? '',
            nombreLocal: contractFor.event_location ?? '',
            direccionLocal: contractFor.exact_address ?? '',
            // El importe acordado en la reserva manda sobre cualquier default.
            precioNeto: contractFor.agreed_price != null ? String(contractFor.agreed_price) : '',
          } satisfies ContractPrefill}
          onClose={() => setContractFor(null)}
        />
      )}

      {eligiendoPlan && (
        <PlanParaContestar
          solicitud={{ requester_name: eligiendoPlan.requester_name, fecha: eligiendoPlan.event_date ? fmt(eligiendoPlan.event_date) : null, event_location: eligiendoPlan.event_location }}
          roles={profile.roles?.length ? profile.roles : [profile.role ?? 'dj']}
          ciudad={profile.zone}
          onClose={() => setEligiendoPlan(null)}
        />
      )}

      {reviewing && (
        <ReviewOrganizadorModal
          solicitud={reviewing}
          reviewerId={user?.id ?? ''}
          onClose={() => setReviewing(null)}
          onDone={(targetId, rating, comment) => {
            setReviewedById(prev => new Map(prev).set(targetId, { rating, comment }));
            setReviewing(null);
          }}
        />
      )}
    </div>
  );
};

// Modal para que el profesional valore al organizador que le contrató. La
// reseña queda ligada a created_by (reviewed_user_id) y con approved:false
// (se publica tras moderación admin, igual que las reseñas a profesionales).
function ReviewOrganizadorModal({ solicitud, reviewerId, onClose, onDone }: {
  solicitud: Solicitud;
  reviewerId: string;
  onClose: () => void;
  onDone: (targetId: string, rating: number, comment: string | null) => void;
}) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!solicitud.created_by || rating < 1) return;
    if (comment.trim().length < 5) { toast.error('Escribe un comentario breve (mín. 5 caracteres).'); return; }
    setSaving(true);
    const { data: reviewerProfile } = await supabase
      .from('profiles')
      .select('display_name')
      .eq('user_id', reviewerId)
      .maybeSingle();
    const { error } = await supabase.from('reviews').insert({
      reviewed_user_id: solicitud.created_by,
      reviewer_id: reviewerId || null,
      reviewer_name: reviewerProfile?.display_name || 'Profesional',
      reviewer_role: 'Profesional',
      event_type: null,
      rating,
      comment: comment.trim().slice(0, 500),
      approved: false,
    } as any);
    setSaving(false);
    if (error) { toast.error('No se pudo enviar la valoración. Inténtalo de nuevo.'); return; }
    toast.success('¡Gracias! Tu valoración se publicará tras revisión.');
    onDone(solicitud.created_by, rating, comment.trim().slice(0, 500) || null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="w-full max-w-sm rounded-2xl p-5" style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)' }}>
        <p className="text-sm font-black mb-1">Valorar a {solicitud.requester_name || 'este organizador'}</p>
        <p className="text-xs text-muted-foreground mb-4">Tu valoración se publicará tras revisión.</p>
        <div className="flex gap-1 mb-4">
          {[1, 2, 3, 4, 5].map(n => (
            <button key={n} type="button" onClick={() => setRating(n)}>
              <Star size={22} fill={n <= rating ? '#D4AF37' : 'none'} stroke="#D4AF37" />
            </button>
          ))}
        </div>
        <textarea
          rows={3}
          value={comment}
          onChange={e => setComment(e.target.value)}
          placeholder="¿Qué tal la experiencia con este organizador?"
          className="nightlife-input text-base sm:text-sm w-full resize-y mb-4"
        />
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-lg text-xs font-bold"
            style={{ background: 'rgba(0,0,0,0.03)', color: '#3d3d4e', border: '1px solid var(--nightlife-border)' }}>
            Cancelar
          </button>
          <button onClick={submit} disabled={saving} className="flex-1 py-2.5 rounded-lg text-xs font-black disabled:opacity-50"
            style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
            {saving ? 'Enviando…' : 'Enviar valoración'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default SolicitudesTab;
