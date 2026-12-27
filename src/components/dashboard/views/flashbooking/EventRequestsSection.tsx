import { appSinVenta } from '@/lib/pagos';
import { useState, useEffect, useRef } from 'react';
import { fechasDeOferta, fechasOcupadasEnOferta, parsePrecio } from '@/lib/ofertaPrecioFechas';
import { createPortal } from 'react-dom';
import { Calendar, MapPin, Euro, Users, Plus, X, Send, ChevronDown, ChevronUp, Check, Pencil, FileText, MessageSquare, ExternalLink } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { ROLE_TAGS, ALQUILER_TAGS, ROL_UI_A_SLUG, jobWord, canonicalRole } from '@/lib/constants';
import ContractModal, { type ContractPrefill } from '@/components/dashboard/ContractModal';
import FechasEvento, { hoyLocalISO } from './FechasEvento';
import { celebrar } from '@/components/FuegosArtificiales';
import ValorarContratado, { eventoYaOcurrio } from './ValorarContratado';
import { ReviewModal, type Booking } from '@/components/dashboard/views/empresario/HistorialTab';
import type { Profile } from '@/data/profiles';
import { EVENTO_INTERESADOS } from '@/hooks/useInteresadosPendientes';
import { pideDeTodo, noEncajaEnDeTodo, listarEstilos } from '@/lib/estilosOferta';
import { useOfertasMes } from '@/hooks/useOfertasMes';
import { avisoOfertasMes, sinOfertasEsteMes, soloConPlan, MENSAJE_MADRID_SIN_PLAN } from '@/lib/ofertasMes';
import { track } from '@/lib/track';
import { isPushSupported, isPushSubscribed, requestPushPermission } from '@/lib/pushNotifications';

interface EventRequest {
  id: string;
  client_name: string;
  client_user_id: string | null;
  event_type: string;
  city: string;
  exact_address: string | null;
  event_date: string | null;
  event_dates: string[] | null;
  budget_min: number | null;
  budget_max: number | null;
  roles_needed: string[];
  estilos?: string[] | null;
  description: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  created_at: string;
  expires_at: string;
  status: string;
}

const EVENT_TYPES = ['Boda', 'Comunión', 'Evento corporativo', 'Fiesta privada', 'Festival', 'Cumpleaños', 'Inauguración', 'Concierto'];

// Familias para agrupar los géneros de DJ: quien contrata no distingue Tech
// House de Minimal, pide "electrónica" o "de todo". El resto de roles no
// necesita agrupar (sus tags de ROLE_TAGS ya son pocos y concretos, tipo
// "Magia de bodas" o "Payaso clásico"), así que se ofrecen sueltos.
const FAMILIAS_DJ: { label: string; incluye: string[] }[] = [
  { label: 'House / Electrónica', incluye: ['Tech House','Deep House','House','Afro House','Organic House','Funky House','Tribal House','Progressive House','Latin House','Electro','Nu-Disco'] },
  { label: 'Techno', incluye: ['Techno','Melodic Techno','Minimal','Hard Techno','Industrial','Dub Techno'] },
  { label: 'Flamenco / Fusión', incluye: ['Techno Flamenco','Flamenco House'] },
  { label: 'Comercial / Hits', incluye: ['Comercial','Top 40','Hits actuales','EDM'] },
  { label: 'Reggaetón / Latino', incluye: ['Reggaetón','Dembow','Moombahton','Dancehall','Latin House'] },
  { label: 'Hip Hop / R&B', incluye: ['Hip Hop','Trap','R&B','Afrobeats','Amapiano'] },
  { label: 'Remember / Pachanga', incluye: ['Remember','Pachanga','Disco','Funk'] },
  { label: 'Ambiente / Chill', incluye: ['Ambient','Downtempo','Chillout'] },
];

// Etiqueta del formulario → slug real de profiles.role: ROL_UI_A_SLUG vive en
// constants.ts para poder leer ROLE_TAGS y saber qué especialidades tiene ese
// rol (lo mismo que ya declara cada profesional en su perfil).
const ROLES_LIST = ['DJ / Artista', 'Fotógrafo', 'Camarero / Staff', 'Maquilladora', 'Grupo musical', 'Disco móvil', 'Animador', 'Promotor / RRPP', 'Photo Booth', 'Catering', 'Food truck', 'Técnico de sonido', 'Alquiler de equipos'];

// Opciones de estilo para un rol pedido: familias para DJ, tags sueltos (los
// mismos que declara el profesional en su perfil) para el resto.
const opcionesEstilo = (rolesUI: string[]): { label: string; incluye: string[] }[] => {
  if (rolesUI.includes('DJ / Artista')) return FAMILIAS_DJ;
  // Alquiler guarda su equipo en rental_equipment, no en ROLE_TAGS.
  if (rolesUI.includes('Alquiler de equipos')) return ALQUILER_TAGS.map(t => ({ label: t, incluye: [t] }));
  const slug = rolesUI.map(r => ROL_UI_A_SLUG[r]).find(s => s && ROLE_TAGS[s]);
  if (!slug) return [];
  return ROLE_TAGS[slug].tags.map(t => ({ label: t, incluye: [t] }));
};

const daysLeft = (expires: string) => {
  const diff = new Date(expires).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 86400000));
};

// La fecha se pintaba en crudo ("2026-09-14"); el resto de la app usa formato es-ES.
const fmtDate = (iso: string | null) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return isNaN(d.getTime()) ? iso : d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
};

interface EventRequestsSectionProps {
  /** Oferta que debe quedar abierta y a la vista (aviso, email o campana). */
  foco?: { requestId: string; n: number } | null;
  /** Abre el chat con un usuario (lo da el Dashboard). */
  onMessage?: (userId: string, name: string) => void;
}

const EventRequestsSection = ({ foco, onMessage }: EventRequestsSectionProps = {}) => {
  const profile = useProfile();
  const { user } = useAuth();
  const isEmpresario = profile.role === 'empresario';
  // Profesionales que este organizador ya ha valorado: el botón Valorar de la
  // tarjeta pasa a "Valorado".
  const [valorados, setValorados] = useState<Set<string>>(new Set());
  const [valorando, setValorando] = useState<Booking | null>(null);
  useEffect(() => {
    if (!isEmpresario || !user?.id) return;
    supabase.from('reviews').select('reviewed_user_id').eq('reviewer_id', user.id)
      .then(({ data }) => setValorados(new Set((data ?? []).map((r: any) => String(r.reviewed_user_id)))));
  }, [isEmpresario, user?.id]);

  const [requests, setRequests] = useState<EventRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  // Tras publicar, un recuadro fijo (no un toast que se va solo) que le dice al
  // organizador que esté pendiente: quien antes contesta, antes cierra. Las
  // respuestas llegan a la OFERTA (Interesados), no a Mensajes: el 13 oct un
  // organizador fue a Mensajes y no encontró nada. No se promete un tiempo de
  // respuesta: con 2 ofertas en 90 días no hay dato para prometerlo (30 nov).
  const [recienPublicada, setRecienPublicada] = useState(false);
  const [avisosActivados, setAvisosActivados] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  // Candidato cuyo "Elegir a este profesional" espera confirmación explícita.
  const [confirmando, setConfirmando] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [cancelling, setCancelling] = useState<string | null>(null);

  const [responses, setResponses] = useState<Record<string, { id: string; professionalUserId: string; name: string; photo: string | null; message: string | null; slot_id: string | null; chosen_at: string | null; hired_at: string | null; precio: number | null; disponibilidad: 'libre' | 'ocupado' | 'sin_datos' }[]>>({});
  const [contractFor, setContractFor] = useState<{ req: EventRequest; professionalUserId: string; name: string } | null>(null);
  const [contractProfile, setContractProfile] = useState<Profile | null>(null);
  const [loadingContract, setLoadingContract] = useState(false);
  const [slots, setSlots] = useState<Record<string, { id: string; role: string }[]>>({});
  const [hiring, setHiring] = useState<string | null>(null);
  const [applied, setApplied] = useState<Record<string, { responseId: string; chosenAt: string | null }>>({});
  // Estilos que declara cada candidato, para que el organizador vea si encaja con lo que pidió.
  const [generos, setGeneros] = useState<Record<string, string[]>>({});
  const [applyText, setApplyText] = useState<Record<string, string>>({});
  const [applyPrecio, setApplyPrecio] = useState<Record<string, string>>({});
  // Fechas que el propio profesional tiene ocupadas (null = aún sin cargar).
  // availability solo la lee su dueño, así que esto es solo lo suyo.
  const [misOcupadas, setMisOcupadas] = useState<Set<string> | null>(null);
  useEffect(() => {
    if (isEmpresario || !user?.id) return;
    let cancelado = false;
    (async () => {
      const { data } = await supabase.from('availability').select('blocked_date').eq('user_id', user.id);
      if (!cancelado) setMisOcupadas(new Set((data ?? []).map((r: { blocked_date: string }) => r.blocked_date)));
    })();
    return () => { cancelado = true; };
  }, [isEmpresario, user?.id]);
  const [applying, setApplying] = useState<string | null>(null);
  // Nivel base: una oferta al mes. El tope real lo pone la BD; esto solo avisa.
  const [ofertasRecarga, setOfertasRecarga] = useState(0);
  const ofertasMes = useOfertasMes(isEmpresario ? null : user?.id, ofertasRecarga);
  const sinOfertas = sinOfertasEsteMes(ofertasMes);
  const avisoOfertas = avisoOfertasMes(ofertasMes);
  // Una vez por visita a la pantalla: cuántos nivel base ven el aviso (y en qué estado).
  const avisoRegistrado = useRef(false);
  useEffect(() => {
    if (!avisoOfertas || avisoRegistrado.current) return;
    avisoRegistrado.current = true;
    track('plan_base_aviso_visto', { estado: soloConPlan(ofertasMes) ? 'madrid' : sinOfertas ? 'sin_oferta' : 'con_oferta' });
  }, [avisoOfertas, sinOfertas]);

  const [form, setForm] = useState({
    client_name: '',
    event_type: '',
    city: '',
    exact_address: '',
    event_dates: [] as string[],
    estilos: [] as string[],
    budget_min: '',
    budget_max: '',
    roleCounts: {} as Record<string, number>,
    description: '',
    contact_email: '',
    contact_phone: '',
  });

  useEffect(() => {
    // Sin cancelar, dos cargas seguidas (auth y perfil llegan tarde) podían
    // contestar en orden inverso y la antigua pisaba a la filtrada. Y la lista
    // no se refrescaba nunca: una ventana abierta días seguía enseñando como
    // abierta una oferta ya cerrada (Burguerfest, 18 oct 2026). Se recarga al
    // volver a la pestaña.
    let cancelado = false;
    const cargar = () => {
    // El empresario necesita seguir viendo SU oferta ya cerrada (contratación
    // hecha) para poder generar el contrato después — antes desaparecía del
    // listado en cuanto pasaba a 'closed' y no había forma de volver a abrirla.
    // expires_at es la caducidad de la oferta ABIERTA: una vez cerrada puede
    // ya haber pasado, así que esa rama filtra por created_at en su lugar.
    //
    // El profesional CONTRATADO tiene el mismo problema: en cuanto la oferta
    // se cierra (justo al ser elegido) desaparecía de su lista y el email
    // "¡El bolo es tuyo!" llevaba a una vista vacía (11 sep 2026, caso Gonzalo
    // DJ / Burger Gourmet Fest). Se resuelve con una subquery a sus propias
    // event_request_responses con hired_at relleno — igual que el empresario,
    // solo ve sus propias contrataciones cerradas, no las de otros.
    const catorceDiasAtras = new Date(Date.now() - 14 * 86400000).toISOString();
    supabase
      .from('event_requests' as any)
      .select(isEmpresario || !user?.id ? '*' : '*, event_request_responses(hired_at, professional_user_id)')
      .or(
        isEmpresario && user?.id
          ? `and(status.eq.open,expires_at.gt.${new Date().toISOString()}),and(status.eq.closed,client_user_id.eq.${user.id},created_at.gt.${catorceDiasAtras})`
          : `and(status.eq.open,expires_at.gt.${new Date().toISOString()}),and(status.eq.closed,created_at.gt.${catorceDiasAtras})`
      )
      .order('created_at', { ascending: false })
      .limit(20)
      .then(async ({ data, error }) => {
        if (cancelado) return;
        // Sin manejar `error` ni rechazo, un fallo (RLS, tabla ausente) dejaba
        // los skeletons pulsando indefinidamente o fingía "sin solicitudes".
        if (error) console.error('[EventRequestsSection] load failed:', error.message);
        let rows = (data ?? []) as (EventRequest & { event_request_responses?: { hired_at: string | null; professional_user_id: string }[] })[];
        // Adelanto Premium (1 dic 2026): mientras su aviso espera en la cola, la
        // oferta no sale en su lista (la BD tampoco le deja apuntarse).
        if (!isEmpresario && user?.id && rows.length > 0) {
          // Si esta consulta falla, se enseña la lista igual: la BD sigue
          // impidiendo apuntarse antes de su aviso.
          try {
            const { data: cola } = await supabase.from('avisos_oferta_diferidos' as any)
              .select('request_id').gt('enviar_en', new Date().toISOString());
            const ocultas = new Set(((cola ?? []) as unknown as { request_id: string }[]).map(c => c?.request_id).filter(Boolean));
            if (ocultas.size > 0) rows = rows.filter(r => !ocultas.has(r.id));
          } catch { /* lista sin filtrar */ }
          if (cancelado) return;
        }
        // Para el profesional, una oferta 'closed' solo debe quedarse si él
        // mismo fue el contratado (hired_at relleno en su respuesta) — nunca
        // las cerradas de otros profesionales.
        // Se aplica SIEMPRE al profesional, también si aún no se conoce su
        // usuario y también si es admin: a un admin la RLS le entrega todas las
        // filas, y solo este filtro hacía que viera lo mismo que cualquier DJ.
        if (!isEmpresario) {
          rows = rows.filter(r =>
            r.status === 'open' ||
            (!!user?.id && (r.event_request_responses ?? []).some(resp => resp.professional_user_id === user.id && resp.hired_at))
          );
        }
        setRequests(rows as EventRequest[]);
        setLoading(false);
      }, (err: unknown) => {
        console.error('[EventRequestsSection] load rejected:', err);
        if (!cancelado) setLoading(false);
      });
    };
    cargar();
    const alVolver = () => { if (document.visibilityState === 'visible') cargar(); };
    document.addEventListener('visibilitychange', alVolver);
    return () => { cancelado = true; document.removeEventListener('visibilitychange', alVolver); };
  }, [isEmpresario, user?.id]);

  // Quién se ha apuntado a MIS ofertas, ya ordenado por completitud de perfil:
  // cuando varios responden al mismo bolo, el organizador decide en segundos y
  // un perfil sin foto no compite. La RPC hace el orden en BD y comprueba que
  // la oferta es de quien pregunta.
  useEffect(() => {
    if (!user?.id || !isEmpresario || requests.length === 0) return;
    let cancelado = false;
    (async () => {
      const agrupado: Record<string, { id: string; professionalUserId: string; name: string; photo: string | null; message: string | null; slot_id: string | null; chosen_at: string | null; hired_at: string | null; precio: number | null; disponibilidad: 'libre' | 'ocupado' | 'sin_datos' }[]> = {};
      for (const req of requests) {
        const { data } = await (supabase.rpc as any)('interesados_en_oferta', { p_request_id: req.id });
        const filas = (data ?? []) as { id: string; professional_user_id: string; nombre: string; foto: string | null; mensaje: string | null; slot_id: string | null; chosen_at: string | null; hired_at: string | null; precio?: number | null; disponibilidad?: 'libre' | 'ocupado' | 'sin_datos' | null }[];
        if (filas.length > 0) {
          agrupado[req.id] = filas.map(f => ({
            id: f.id, professionalUserId: f.professional_user_id, name: f.nombre, photo: f.foto,
            message: f.mensaje, slot_id: f.slot_id, chosen_at: f.chosen_at, hired_at: f.hired_at,
            precio: f.precio ?? null, disponibilidad: f.disponibilidad ?? 'sin_datos',
          }));
        }
      }
      if (!cancelado) setResponses(agrupado);
      const ids = [...new Set(Object.values(agrupado).flat().map(c => c.professionalUserId))];
      if (ids.length > 0) {
        const { data: perfiles } = await supabase.from('profiles').select('user_id, genres').in('user_id', ids);
        const mapa: Record<string, string[]> = {};
        for (const p of (perfiles ?? []) as { user_id: string; genres: string[] | null }[]) {
          if (Array.isArray(p.genres) && p.genres.length > 0 && !mapa[p.user_id]) mapa[p.user_id] = p.genres;
        }
        if (!cancelado) setGeneros(mapa);
      }
    })();
    return () => { cancelado = true; };
  }, [user?.id, isEmpresario, requests]);

  // Con candidatos sin elegir, la tarjeta se abre sola y se centra: antes el
  // organizador tenía que adivinar que debía pulsar "Ver detalle" (13 oct 2026,
  // Burguerfest: un DJ se apuntó y el organizador no veía nada).
  const hiredByMe = (r: EventRequest) => !!user?.id &&
    ((r as unknown as { event_request_responses?: { hired_at: string | null; professional_user_id: string }[] }).event_request_responses ?? [])
      .some(x => x.professional_user_id === user.id && !!x.hired_at);
  const tocoTarjetas = useRef(false);
  const focoAplicado = useRef(0);
  // El temporizador se cancela al desmontar: si no, dispara tras cerrarse la pantalla
  // (y en los tests, tras cerrarse el entorno: "document is not defined", 7 nov 2026).
  const temporizadoresCentrar = useRef<number[]>([]);
  useEffect(() => () => { temporizadoresCentrar.current.forEach(t => window.clearTimeout(t)); }, []);
  const centrar = (id: string) => {
    temporizadoresCentrar.current.push(window.setTimeout(() => {
      document.getElementById(`oferta-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80));
  };
  useEffect(() => {
    if (!foco || foco.n === focoAplicado.current) return;
    if (!requests.some(r => r.id === foco.requestId)) return;
    focoAplicado.current = foco.n;
    tocoTarjetas.current = true;
    setExpanded(foco.requestId);
    centrar(foco.requestId);
  }, [foco, requests]);
  useEffect(() => {
    if (!isEmpresario || tocoTarjetas.current) return;
    const conCandidatos = requests.find(r =>
      r.client_user_id === user?.id &&
      (responses[r.id] ?? []).some(c => !c.hired_at && !c.chosen_at));
    if (!conCandidatos) return;
    tocoTarjetas.current = true;
    setExpanded(conCandidatos.id);
    centrar(conCandidatos.id);
  }, [isEmpresario, requests, responses, user?.id]);

  // Plazas de cada oferta (1 DJ + 2 camareros = 3 filas: dj, camarero, camarero).
  useEffect(() => {
    if (requests.length === 0) return;
    let cancelado = false;
    (async () => {
      const { data } = await supabase
        .from('event_request_slots' as any)
        .select('id, role, request_id')
        .in('request_id', requests.map(r => r.id));
      if (cancelado || !data) return;
      const agrupado: Record<string, { id: string; role: string }[]> = {};
      for (const s of data as { id: string; role: string; request_id: string }[]) {
        (agrupado[s.request_id] ??= []).push({ id: s.id, role: s.role });
      }
      setSlots(agrupado);
    })();
    return () => { cancelado = true; };
  }, [requests]);

  // Candidaturas ya enviadas: sin esto el botón "Me interesa" reaparecía al
  // recargar y el profesional creía que no se había apuntado.
  useEffect(() => {
    if (!user?.id || isEmpresario) return;
    supabase
      .from('event_request_responses' as any)
      .select('id, request_id, chosen_at, hired_at')
      .eq('professional_user_id', user.id)
      .is('hired_at', null)
      .then(({ data }) => {
        if (!data) return;
        setApplied(Object.fromEntries(
          (data as { id: string; request_id: string; chosen_at: string | null }[])
            .map(r => [r.request_id, { responseId: r.id, chosenAt: r.chosen_at }])
        ));
      }, () => {});
  }, [user?.id, isEmpresario]);

  // Elegir un candidato: NO cierra la oferta todavía. Avisa al elegido y
  // espera su confirmación (aceptar/rechazar) — hasta entonces la oferta
  // sigue abierta y los demás inscritos no ven ningún cambio.
  const chooseProfessional = async (req: EventRequest, responseId: string, nombre: string) => {
    setHiring(responseId);
    setConfirmando(null);
    const ahora = new Date().toISOString();
    // .select() para comprobar que la fila se actualizó de verdad: una política
    // RLS que la oculte no da error, devuelve 0 filas, y el aviso decía
    // "Avisado" sin haber avisado a nadie.
    const { data: actualizadas, error } = await supabase
      .from('event_request_responses' as any)
      // Elegir cierra el bolo (13 oct 2026): apuntarse ya es aceptar, así que no
      // hay segunda confirmación del profesional. chosen_at + hired_at a la vez:
      // dispara notify_contratacion (aviso al contratado, calendario, chat, aviso a
      // los demás y cierre de la plaza).
      .update({ chosen_at: ahora, hired_at: ahora })
      .eq('id', responseId)
      .select('id');
    setHiring(null);

    if (error || !actualizadas || actualizadas.length === 0) {
      toast.error('No se pudo contratar. Recarga la página e inténtalo otra vez.');
      return;
    }
    window.dispatchEvent(new Event(EVENTO_INTERESADOS));

    setResponses(prev => ({
      ...prev,
      [req.id]: (prev[req.id] ?? []).map(r =>
        r.id === responseId ? { ...r, chosen_at: ahora, hired_at: ahora } : r
      ),
    }));
    const elegido = (responses[req.id] ?? []).find(r => r.id === responseId);
    celebrar('¡Enhorabuena!', `Has contratado a ${nombre}.`, `contratado-${responseId}`);
    toast.success(`Contratado: ${nombre}. Le hemos avisado y ya puedes escribirle.`, {
      duration: 12000,
      action: onMessage && elegido
        ? { label: 'Escribirle', onClick: () => onMessage(elegido.professionalUserId, nombre) }
        : undefined,
    });
  };

  // El profesional preseleccionado acepta: esto SÍ dispara notify_contratacion
  // (avisa a los descartados, cierra la oferta).
  const acceptChoice = async (responseId: string, req: EventRequest) => {
    setHiring(responseId);
    const ahora = new Date().toISOString();
    const { data: filas, error } = await supabase
      .from('event_request_responses' as any)
      .update({ hired_at: ahora })
      .eq('id', responseId)
      .select('id');
    setHiring(null);
    if (error || !filas || filas.length === 0) { toast.error('No se pudo confirmar. Recarga la página e inténtalo otra vez.'); return; }
    // La tarjeta se queda, ahora en "contratado", en vez de desaparecer sin decir qué sigue.
    setRequests(prev => prev.map(r => r.id === req.id
      ? ({ ...r, status: 'closed', event_request_responses: [{ hired_at: ahora, professional_user_id: user?.id ?? '' }] } as unknown as EventRequest)
      : r));
    window.dispatchEvent(new Event(EVENTO_INTERESADOS));
    toast.success(`Bolo confirmado. Ya está en tu calendario y el chat con ${req.client_name} está abierto.`, {
      duration: 15000,
      action: onMessage && req.client_user_id
        ? { label: 'Abrir el chat', onClick: () => onMessage(req.client_user_id as string, req.client_name) }
        : undefined,
    });
  };

  // El profesional contratado dice que no: borra su candidatura (el trigger avisa al
  // organizador de que relance la oferta y quita el bolo del calendario).
  const [bajando, setBajando] = useState<string | null>(null);
  const declinarContratado = async (req: EventRequest) => {
    if (!window.confirm(`¿Seguro que ya no puedes ir a ${req.client_name}? Se avisará al organizador para que busque a otro.`)) return;
    setBajando(req.id);
    const { data: filas, error } = await supabase
      .from('event_request_responses' as any)
      .delete()
      .eq('request_id', req.id)
      .eq('professional_user_id', user?.id ?? '')
      .select('id');
    setBajando(null);
    if (error || !filas || filas.length === 0) { toast.error('No se pudo avisar. Recarga la página e inténtalo otra vez.'); return; }
    setRequests(prev => prev.filter(r => r.id !== req.id));
    window.dispatchEvent(new Event(EVENTO_INTERESADOS));
    toast('Hecho. Hemos avisado al organizador para que busque a otro.');
  };

  // El organizador relanza la oferta tras la baja del contratado: vuelve a abrirse 7 días.
  const [relanzando, setRelanzando] = useState<string | null>(null);
  const relanzarOferta = async (req: EventRequest) => {
    const contratado = (responses[req.id] ?? []).find(c => c.hired_at);
    if (contratado && !window.confirm(`Se anulará la contratación de ${contratado.name} y la oferta volverá a abrirse. ¿Seguro?`)) return;
    setRelanzando(req.id);
    if (contratado) {
      // Anula la contratación: el bolo vuelve a estar libre.
      await supabase.from('event_request_responses' as any).update({ hired_at: null, chosen_at: null }).eq('id', contratado.id);
      setResponses(prev => ({ ...prev, [req.id]: (prev[req.id] ?? []).map(c => c.id === contratado.id ? { ...c, hired_at: null, chosen_at: null } : c) }));
    }
    const { data: filas, error } = await supabase
      .from('event_requests' as any)
      .update({ status: 'open', expires_at: new Date(Date.now() + 7 * 86400000).toISOString() })
      .eq('id', req.id)
      .select('id');
    setRelanzando(null);
    if (error || !filas || filas.length === 0) { toast.error('No se pudo relanzar. Inténtalo otra vez.'); return; }
    setRequests(prev => prev.map(r => r.id === req.id ? ({ ...r, status: 'open', expires_at: new Date(Date.now() + 7 * 86400000).toISOString() } as EventRequest) : r));
    window.dispatchEvent(new Event(EVENTO_INTERESADOS));
    toast.success('Oferta relanzada: los profesionales vuelven a verla durante 7 días.');
  };

  // El profesional rechaza: chosen_at vuelve a NULL, la oferta sigue abierta
  // para que el organizador elija a otro.
  const rejectChoice = async (responseId: string, reqId: string) => {
    setHiring(responseId);
    const { data: filas, error } = await supabase
      .from('event_request_responses' as any)
      .update({ chosen_at: null })
      .eq('id', responseId)
      .select('id');
    setHiring(null);
    if (error || !filas || filas.length === 0) { toast.error('No se pudo rechazar. Recarga la página e inténtalo otra vez.'); return; }
    // Antes la tarjeta seguía diciendo "Te han elegido" hasta recargar.
    setApplied(a => ({ ...a, [reqId]: { ...(a[reqId] ?? { responseId }), chosenAt: null } }));
    window.dispatchEvent(new Event(EVENTO_INTERESADOS));
    toast('Has rechazado. La plaza queda libre para otro candidato.');
  };

  // El profesional ya está contratado (hired_at) pero ContractModal exige un
  // Profile completo, no solo el id — se carga bajo demanda al pulsar el botón.
  const openContract = async (req: EventRequest, professionalUserId: string, name: string) => {
    setLoadingContract(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', professionalUserId)
      .single();
    setLoadingContract(false);
    if (error || !data) { toast.error('No se pudo cargar el perfil del profesional.'); return; }
    const p = data as Record<string, any>;
    setContractProfile({
      id: 0,
      userId: p.user_id,
      name: p.display_name || name,
      role: (p.role as Profile['role']) || 'dj',
      specialty: p.specialty ?? '',
      rating: 0, reviews: 0,
      location: p.zone ?? '', zone: p.zone ?? '', experience: '',
      price: p.hourly_rate ?? 0, priceUnit: '/hora',
      avatar: '', gradient: '', badges: [], description: p.bio ?? '',
      phone: p.phone ?? '', instagram: p.instagram ?? '',
      topWeekend: false, photo: p.photo_url ?? '',
      subscriptionTier: (p.subscription_tier as Profile['subscriptionTier']) ?? 'free',
      isFlashActive: p.is_flash_active ?? false,
      profileViews: 0, contactClicks: 0,
    });
    setContractFor({ req, professionalUserId, name });
  };

  // El organizador cierra su propia oferta a mano — si nadie se apunta, o ya
  // no la necesita, no hay que esperar a que expire sola.
  const cancelRequest = async (req: EventRequest) => {
    if (!window.confirm('¿Cancelar esta oferta? Ya no aparecerá para los profesionales.')) return;
    setCancelling(req.id);
    const { error } = await supabase
      .from('event_requests' as any)
      .update({ status: 'closed' })
      .eq('id', req.id);
    setCancelling(null);
    if (error) { toast.error('No se pudo cancelar.'); return; }
    setRequests(prev => prev.filter(r => r.id !== req.id));
    window.dispatchEvent(new Event(EVENTO_INTERESADOS));
    toast.success('Oferta cancelada.');
  };

  // Quitar UNA plaza sin cubrir (ej. tiene DJ pero ya no encuentra camareros
  // y no quiere seguir esperando esa plaza) — no toca las demás plazas ni
  // cierra la oferta entera.
  const removeSlot = async (slotId: string, roleLabel: string) => {
    if (!window.confirm(`¿Seguro que ya no necesitas ${roleLabel}? Se quitará esa plaza de la oferta.`)) return;
    setCancelling(slotId);
    const { error } = await supabase
      .from('event_request_slots' as any)
      .delete()
      .eq('id', slotId);
    setCancelling(null);
    if (error) { toast.error('No se pudo quitar esa plaza.'); return; }
    setSlots(prev => {
      const next = { ...prev };
      for (const reqId of Object.keys(next)) {
        next[reqId] = next[reqId].filter(s => s.id !== slotId);
      }
      return next;
    });
    toast.success('Plaza eliminada.');
  };

  const applyToRequest = async (req: EventRequest) => {
    if (!user?.id) { toast.error('Inicia sesión para apuntarte.'); return; }
    // Con varios roles en una misma oferta (1 DJ + 2 camareros), el
    // profesional se apunta automáticamente a UNA plaza libre de su propio
    // rol — nunca elige él, solo se filtra por lo que ya declara su perfil.
    // Cuentan también los oficios secundarios: un DJ que alquila su equipo
    // (roles = ['dj','alquiler']) debe poder apuntarse a una plaza de alquiler.
    // Primero su oficio principal, si la oferta tiene plaza para él.
    const misOficios = [profile.role, ...((profile as { roles?: string[] | null }).roles ?? [])]
      .map(r => canonicalRole(r)).filter(Boolean) as string[];
    const plazas = slots[req.id] ?? [];
    const miPlaza = misOficios.map(o => plazas.find(s => ROL_UI_A_SLUG[s.role] === o)).find(Boolean);
    if (!miPlaza) { toast.error('No hay ninguna plaza de tu rol en esta oferta.'); return; }
    const precioEscrito = (applyPrecio[req.id] ?? '').trim();
    const precio = precioEscrito ? parsePrecio(precioEscrito) : null;
    if (precioEscrito && precio === null) {
      toast.error('El precio tiene que ser mayor que 0 y como mucho 100.000 €.');
      return;
    }
    setApplying(req.id);
    const { data, error } = await supabase.from('event_request_responses' as any).insert({
      request_id: req.id,
      slot_id: miPlaza.id,
      professional_user_id: user.id,
      message: (applyText[req.id] ?? '').trim() || null,
      // Solo si hay precio: sin él la fila no depende de la columna nueva.
      ...(precio !== null ? { precio } : {}),
    }).select().single();
    setApplying(null);

    if (error) {
      // 23505 = ya existe: se había apuntado antes, no es un fallo que contar.
      if ((error as { code?: string }).code === '23505') {
        setApplied(a => ({ ...a, [req.id]: { responseId: '', chosenAt: null } }));
        toast.info('Ya te habías apuntado a esta oferta.');
        return;
      }
      if (String((error as { message?: string }).message ?? '').includes('limite_ofertas_mes_madrid')) {
        track('plan_base_tope', { origen: 'intento_madrid' });
        setOfertasRecarga(n => n + 1);
        toast.info(MENSAJE_MADRID_SIN_PLAN);
        return;
      }
      if (String((error as { message?: string }).message ?? '').includes('limite_ofertas_mes')) {
        track('plan_base_tope', { origen: 'intento' });
        setOfertasRecarga(n => n + 1);
        toast.info(appSinVenta() ? 'No disponible en tu cuenta.' : 'Ya has usado tu oferta de este mes. Con Profesional te apuntas a todas.');
        return;
      }
      if (String((error as { message?: string }).message ?? '').includes('oferta_adelanto_premium')) {
        setRequests(prev => prev.filter(r => r.id !== req.id));
        toast.info(appSinVenta() ? 'Esta oferta te llega en unos minutos.' : 'Los profesionales Premium ven esta oferta antes. En unos minutos te llega a ti.');
        return;
      }
      if (String((error as { message?: string }).message ?? '').includes('oferta_cerrada')) {
        setRequests(prev => prev.filter(r => r.id !== req.id));
        toast.info('Esta oferta ya está cerrada. La quitamos de tu lista.');
        return;
      }
      toast.error('No se pudo enviar. Inténtalo de nuevo.');
      return;
    }

    setApplied(a => ({ ...a, [req.id]: { responseId: (data as { id: string }).id, chosenAt: null } }));
    setOfertasRecarga(n => n + 1);
    toast.success('Te has apuntado. El organizador ya lo sabe. Si te elige, te avisamos y tendrás que confirmar.');
    // El aviso al organizador (campana, push y email "se ha apuntado a tu
    // oferta") lo manda el trigger de base de datos. Aquí se mandaba además un
    // email de tipo new_message ("X te ha enviado un mensaje") cuando no había
    // ningún mensaje: el organizador de Burguerfest lo abrió, entró a Mensajes y
    // no encontró nada (13 oct 2026).
  };

  // El organizador se equivoca en la ciudad o el pago y hasta ahora tenía que
  // borrar la oferta entera y publicar otra — perdiendo las respuestas que ya
  // tuviera. Reutiliza el mismo modal de publicar, precargado.
  const startEdit = (req: EventRequest) => {
    setForm({
      client_name: req.client_name,
      event_type: req.event_type,
      city: req.city,
      exact_address: req.exact_address ?? '',
      event_dates: req.event_dates ?? (req.event_date ? [req.event_date] : []),
      estilos: [],
      budget_min: req.budget_min?.toString() ?? '',
      budget_max: req.budget_max?.toString() ?? '',
      // Las plazas ya no se editan aquí (pueden tener respuestas): se añaden
      // o quitan una a una desde la propia tarjeta de la oferta.
      roleCounts: {},
      description: req.description ?? '',
      contact_email: req.contact_email ?? '',
      contact_phone: req.contact_phone ?? '',
    });
    setEditingId(req.id);
    setShowForm(true);
  };

  const saveEdit = async () => {
    if (!editingId) return;
    const falta = camposIncompletos(form, rolesNeededFlat(form.roleCounts));
    if (falta) { toast.error(`Falta: ${falta}`); return; }
    setSavingEdit(true);
    const { data, error } = await supabase
      .from('event_requests' as any)
      .update({
        client_name: form.client_name.trim(),
        event_type: form.event_type,
        city: form.city.trim(),
        exact_address: form.exact_address.trim() || null,
        event_date: form.event_dates[0] || null,
        event_dates: form.event_dates.length > 0 ? form.event_dates : null,
        budget_min: form.budget_min ? parseInt(form.budget_min) : null,
        budget_max: form.budget_max ? parseInt(form.budget_max) : null,
        description: form.description.trim() || null,
        contact_email: form.contact_email.trim() || null,
        contact_phone: form.contact_phone.trim() || null,
      })
      .eq('id', editingId)
      .select()
      .single();
    setSavingEdit(false);
    if (error) { toast.error('No se pudo guardar el cambio.'); return; }
    setRequests(prev => prev.map(r => r.id === editingId ? (data as EventRequest) : r));
    setShowForm(false);
    setEditingId(null);
    setForm({ client_name: '', event_type: '', city: '', exact_address: '', event_dates: [], estilos: [], budget_min: '', budget_max: '', roleCounts: {}, description: '', contact_email: '', contact_phone: '' });
    toast.success('Oferta actualizada.');
  };

  // Añadir una plaza más de un rol que la oferta YA tenía, sin tocar el
  // formulario de edición — la X de la tarjeta quita, este botón suma.
  const addSlot = async (req: EventRequest, role: string) => {
    const { data, error } = await supabase
      .from('event_request_slots' as any)
      .insert({ request_id: req.id, role })
      .select()
      .single();
    if (error || !data) { toast.error('No se pudo añadir la plaza.'); return; }
    setSlots(prev => ({ ...prev, [req.id]: [...(prev[req.id] ?? []), data as { id: string; role: string }] }));
  };

  // Cantidad por rol, tipo carrito: +/- sube o baja, nunca baja de 0. El array
  // plano que espera roles_needed (compatibilidad con lo que ya lee el resto
  // del código) se deriva repitiendo cada rol tantas veces como su cantidad.
  const setRoleCount = (r: string, delta: number) => {
    setForm(f => {
      const current = f.roleCounts[r] ?? 0;
      const next = Math.max(0, current + delta);
      const roleCounts = { ...f.roleCounts };
      if (next === 0) delete roleCounts[r]; else roleCounts[r] = next;
      return { ...f, roleCounts };
    });
  };

  const rolesNeededFlat = (counts: Record<string, number>): string[] =>
    Object.entries(counts).flatMap(([role, n]) => Array(n).fill(role));

  // Todos los campos son obligatorios para publicar — una oferta a medias
  // (sin fecha, sin presupuesto, sin descripción) no le sirve al profesional
  // que la ve para decidir si le interesa. El contacto con el elegido se
  // hace por el chat interno de XPEAK, no por email/teléfono del formulario
  // — por eso no se piden aquí.
  const camposIncompletos = (f: typeof form, roles_needed: string[]): string | null => {
    if (!f.client_name.trim()) return 'tu nombre o empresa';
    if (!f.event_type) return 'el tipo de evento';
    if (!f.city.trim()) return 'la ciudad';
    if (f.event_dates.length === 0) return 'al menos una fecha';
    if (!f.budget_min || !f.budget_max) return 'el presupuesto (mínimo y máximo)';
    if (roles_needed.length === 0) return 'qué profesionales necesitas';
    if (!f.description.trim()) return 'la descripción del evento';
    return null;
  };

  // Autorrelleno al publicar (14 oct 2026): el organizador escribía cada vez
  // su nombre, ciudad y dirección aunque ya los tenemos. Se toman de su última
  // oferta y, si es la primera, de su perfil. Fechas, presupuesto,
  // profesionales y descripción cambian en cada evento: esos se dejan vacíos.
  // Solo rellena lo que esté vacío, nunca pisa lo que ya haya escrito.
  const [autorrellenado, setAutorrellenado] = useState(false);
  const abrirNuevaOferta = async () => {
    setEditingId(null);
    setShowForm(true);
    if (!user?.id) return;
    const { data: ultima } = await (supabase
      .from('event_requests' as any)
      .select('client_name, city, exact_address, event_type')
      .eq('client_user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle() as any);
    const zona = profile.zone && !/^(españa|pending)$/i.test(profile.zone) ? profile.zone : '';
    const previo = {
      client_name: ultima?.client_name || profile.display_name || '',
      city: ultima?.city || zona,
      exact_address: ultima?.exact_address || '',
      event_type: ultima?.event_type && EVENT_TYPES.includes(ultima.event_type) ? ultima.event_type : '',
    };
    let relleno = false;
    setForm(f => {
      const n = { ...f };
      (Object.keys(previo) as (keyof typeof previo)[]).forEach(k => {
        if (!f[k] && previo[k]) { n[k] = previo[k]; relleno = true; }
      });
      return n;
    });
    setAutorrellenado(relleno);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const roles_needed = rolesNeededFlat(form.roleCounts);
    const falta = camposIncompletos(form, roles_needed);
    if (falta) { toast.error(`Falta: ${falta}`); return; }
    // Publicar avisa de verdad a profesionales reales (push + email) en
    // segundos. El 10 sep 2026 una oferta de prueba con nombre "Verify Test
    // Co" se publicó, avisó a 19 profesionales y contrató a uno real
    // (Gonzalo DJ) antes de borrarla — nadie se dio cuenta de que no era una
    // oferta real hasta que el profesional preguntó por qué no veía los
    // detalles. No se bloquea (puede ser un nombre real de empresa), solo se
    // pide confirmar.
    if (/\b(test|prueba|verify|demo)\b/i.test(form.client_name)) {
      const seguro = window.confirm(
        `"${form.client_name}" parece un nombre de prueba. Al publicar se avisa YA a profesionales reales por email y push: ¿seguro que quieres continuar?`
      );
      if (!seguro) return;
    }
    setSubmitting(true);
    const { data, error } = await (supabase
      .from('event_requests' as any)
      .insert({
        client_name: form.client_name.trim(),
        client_user_id: user?.id ?? null,
        event_type: form.event_type,
        city: form.city.trim(),
        exact_address: form.exact_address.trim() || null,
        // event_date conserva la primera fecha por compatibilidad (la lee el
        // trigger de aviso y el cron de valoración); event_dates lleva todas.
        event_date: form.event_dates[0] || null,
        event_dates: form.event_dates.length > 0 ? form.event_dates : null,
        estilos: form.estilos.length > 0 ? form.estilos : null,
        budget_min: form.budget_min ? parseInt(form.budget_min) : null,
        budget_max: form.budget_max ? parseInt(form.budget_max) : null,
        roles_needed,
        description: form.description.trim() || null,
        contact_email: form.contact_email.trim() || null,
        contact_phone: form.contact_phone.trim() || null,
      })
      .select()
      .single() as any);
    if (error) { setSubmitting(false); toast.error('Error al publicar. Inténtalo de nuevo.'); return; }

    // Una plaza por unidad: "2 camareros" son 2 filas, cada una con su propio
    // estado independiente (ver event_request_slots).
    const nuevaOferta = data as EventRequest;
    const { error: slotsError } = await supabase
      .from('event_request_slots' as any)
      .insert(roles_needed.map(role => ({ request_id: nuevaOferta.id, role })));
    setSubmitting(false);
    if (slotsError) { toast.error('La oferta se creó pero hubo un problema con las plazas.'); }

    setRecienPublicada(true);
    setExpanded(nuevaOferta.id);
    track('oferta_publicada_aviso');
    setRequests(prev => [nuevaOferta, ...prev]);
    setShowForm(false);
    setForm({ client_name: '', event_type: '', city: '', exact_address: '', event_dates: [], estilos: [], budget_min: '', budget_max: '', roleCounts: {}, description: '', contact_email: '', contact_phone: '' });
  };

  return (
    <div className="mb-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
        <div className="min-w-0">
          <h3 className="text-sm font-black" style={{ color: '#222', fontFamily: 'Syne, sans-serif' }}>
            Solicitudes de Evento
          </h3>
          <p className="text-xs" style={{ color: '#333' }}>
            {isEmpresario ? 'Publica lo que necesitas: los profesionales te contactan' : 'Clientes buscando profesionales ahora'}
          </p>
        </div>
        {/* Publicar una solicitud de evento es cosa del empresario: al
            profesional (que viene a RESPONDERLAS) se le ofrecía el mismo CTA. */}
        {isEmpresario && (
          <button
            onClick={abrirNuevaOferta}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all hover:scale-105 flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000' }}>
            <Plus size={12} /> Publicar evento
          </button>
        )}
      </div>

      {recienPublicada && (
        <div className="relative mb-4 p-4 pr-10 rounded-2xl" style={{ background: '#FBF3DD', border: '1px solid rgba(122,98,22,0.16)' }}>
          <button type="button" aria-label="Cerrar" onClick={() => setRecienPublicada(false)}
            className="absolute top-3 right-3 p-1 rounded-lg" style={{ color: '#6b7280' }}>
            <X size={16} />
          </button>
          <p className="text-sm font-black mb-1" style={{ color: '#111' }}>Oferta publicada</p>
          <p className="text-sm" style={{ color: '#374151' }}>
            Ya hemos avisado a los profesionales de tu zona. Los que se apunten aparecen aquí, dentro de tu oferta, y te avisamos al momento.
            Échale un ojo en las próximas horas: quien antes contesta, antes cierra.
          </p>
          {user && isPushSupported() && !isPushSubscribed() && !avisosActivados
            && typeof Notification !== 'undefined' && Notification.permission !== 'denied' && (
            <button type="button"
              onClick={async () => {
                const ok = await requestPushPermission(user.id);
                track('oferta_publicada_avisos', { ok });
                if (ok) { setAvisosActivados(true); toast.success('Avisos activados en este dispositivo.'); }
              }}
              className="mt-3 px-4 py-2 rounded-xl text-sm font-bold"
              style={{ background: '#111', color: '#fff' }}>
              Avisarme en este dispositivo
            </button>
          )}
        </div>
      )}

      {/* List */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[1,2].map(i => <div key={i} className="glass-panel animate-pulse rounded-2xl h-28" />)}
        </div>
      )}

      {!loading && requests.length === 0 && (
        <div className="py-8 text-center rounded-2xl" style={{ background: 'rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.06)' }}>
          <Calendar size={24} className="mx-auto mb-2" style={{ color: 'rgba(212,175,55,0.3)' }} />
          <p className="text-xs font-bold mb-1" style={{ color: '#333' }}>Sin solicitudes abiertas</p>
          <p className="text-xs" style={{ color: 'rgba(22,20,18,0.5)' }}>
            {isEmpresario ? 'Publica tu evento y los pros disponibles te contactarán.' : 'Cuando un cliente publique un evento aparecerá aquí.'}
          </p>
        </div>
      )}

      {!loading && requests.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {requests.map(req => {
            const open = expanded === req.id;
            const days = daysLeft(req.expires_at);
            return (
              <div key={req.id} id={`oferta-${req.id}`} className="rounded-2xl overflow-hidden transition-all scroll-mt-4"
                style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
                <div className="p-4">
                  {/* Top row */}
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded-full text-[0.75rem] font-black"
                          style={{ background: 'rgba(212,175,55,0.12)', color: '#B8941E' }}>
                          {req.event_type}
                        </span>
                        <span className="text-[0.75rem]" style={{ color: days <= 2 ? '#ef4444' : '#333' }}>
                          {days}d restantes
                        </span>
                      </div>
                      <p className="text-sm font-black truncate" style={{ color: '#111' }}>
                        {req.client_name}
                      </p>
                    </div>
                    {/* Solo el dueño de la oferta la edita. Antes había que
                        borrarla y publicar otra, perdiendo las respuestas ya
                        recibidas. */}
                    {req.client_user_id === user?.id && (
                      <div className="flex-shrink-0 flex items-center gap-1.5">
                        <button type="button" onClick={() => startEdit(req)}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg text-[0.75rem] font-bold transition-all hover:scale-105"
                          style={{ background: 'rgba(0,0,0,0.04)', border: '1px solid rgba(0,0,0,0.08)', color: '#555' }}>
                          <Pencil size={10} /> Editar
                        </button>
                        <button type="button" onClick={() => cancelRequest(req)}
                          disabled={cancelling === req.id}
                          title="Cancelar toda la oferta"
                          className="flex items-center gap-1 px-2 py-1 rounded-lg text-[0.75rem] font-bold transition-all hover:scale-105 disabled:opacity-60"
                          style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', color: '#dc2626' }}>
                          <X size={10} /> {cancelling === req.id ? '…' : 'Cancelar'}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Meta */}
                  <div className="flex flex-wrap gap-3 mb-3">
                    <span className="flex items-center gap-1 text-xs" style={{ color: '#333' }}>
                      <MapPin size={10} /> {req.city}
                    </span>
                    {req.event_dates && req.event_dates.length > 1 ? (
                      <span className="flex items-center gap-1 text-xs" style={{ color: '#333' }}>
                        <Calendar size={10} /> {req.event_dates.map(fmtDate).join(' y ')}
                      </span>
                    ) : req.event_date && (
                      <span className="flex items-center gap-1 text-xs" style={{ color: '#333' }}>
                        <Calendar size={10} /> {fmtDate(req.event_date)}
                      </span>
                    )}
                    {(req.budget_min || req.budget_max) && (
                      <span className="flex items-center gap-1 text-xs font-bold" style={{ color: '#8A6D0F' }}>
                        <Euro size={10} />
                        {req.budget_min && req.budget_max
                          ? `${req.budget_min}-${req.budget_max}€`
                          : req.budget_max ? `hasta ${req.budget_max}€` : `desde ${req.budget_min}€`}
                      </span>
                    )}
                  </div>

                  {/* Roles agrupados por cantidad + cuántos ya están cubiertos —
                      "2 Sala & Barra · 1/2 cubiertos" en vez de repetir el chip. */}
                  {(slots[req.id]?.length ?? 0) > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {Object.entries(
                        (slots[req.id] ?? []).reduce((acc, s) => {
                          (acc[s.role] ??= []).push(s.id);
                          return acc;
                        }, {} as Record<string, string[]>)
                      ).map(([role, slotIds]) => {
                        const cubiertos = (responses[req.id] ?? []).filter(
                          r2 => r2.hired_at && slotIds.includes(r2.slot_id ?? '')
                        ).length;
                        return (
                          <span key={role} className="px-2 py-0.5 rounded-full text-[0.75rem] font-semibold"
                            style={{
                              background: cubiertos === slotIds.length ? 'rgba(34,197,94,0.1)' : 'rgba(0,0,0,0.04)',
                              color: cubiertos === slotIds.length ? '#16a34a' : '#333',
                              border: `1px solid ${cubiertos === slotIds.length ? 'rgba(34,197,94,0.3)' : 'rgba(0,0,0,0.07)'}`,
                            }}>
                            {slotIds.length > 1 ? `${slotIds.length} ${role}` : role}
                            {cubiertos > 0 && ` · ${cubiertos}/${slotIds.length} cubiertos`}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Se cayó el contratado: aviso claro y un botón. */}
                  {isEmpresario && req.client_user_id === user?.id && req.status === 'closed' && (
                    <div className="mb-3 p-3 rounded-xl" style={{ background: 'rgba(245,158,11,0.12)', border: '1.5px solid #d97706' }}>
                      <p className="text-xs font-black mb-2" style={{ color: '#7c4a03' }}>
                        {(responses[req.id] ?? []).some(c => c.hired_at)
                          ? '¿Se ha caído el profesional? Relanza la oferta para buscar a otro.'
                          : 'El profesional ha dicho que no. Relanza la oferta para buscar a otro.'}
                      </p>
                      <button type="button" onClick={() => relanzarOferta(req)} disabled={relanzando === req.id}
                        className="w-full px-3 py-2.5 rounded-lg text-xs font-black disabled:opacity-60"
                        style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000' }}>
                        {relanzando === req.id ? 'Relanzando…' : 'Relanzar oferta'}
                      </button>
                    </div>
                  )}

                  {/* Qué música se pide, dicho claro antes de apuntarse. */}
                  {(req.roles_needed ?? []).includes('DJ / Artista') && (
                    <p className="text-xs mb-3" style={{ color: '#333' }}>
                      <strong>Música:</strong>{' '}
                      {pideDeTodo(req.roles_needed, req.estilos)
                        ? 'de todo un poco (comercial, latino, hits)'
                        : (req.estilos ?? []).join(', ')}
                    </p>
                  )}

                  {/* Candidatos sin elegir: se ven SIN abrir la tarjeta. */}
                  {(() => {
                    const sinElegir = isEmpresario && req.client_user_id === user?.id
                      ? (responses[req.id] ?? []).filter(c => !c.hired_at && !c.chosen_at)
                      : [];
                    if (sinElegir.length === 0 || open) return null;
                    return (
                      <button type="button"
                        onClick={() => { tocoTarjetas.current = true; setExpanded(req.id); }}
                        className="w-full flex items-center gap-2 px-3 py-2.5 mb-2 rounded-xl text-left"
                        style={{ background: 'rgba(22,163,74,0.1)', border: '1.5px solid #16a34a' }}>
                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 motion-safe:[animation:ofertaParpadeo_1.3s_ease-in-out_infinite]" style={{ background: '#16a34a' }} />
                        <span className="flex-1 min-w-0 text-xs font-black truncate" style={{ color: '#15803d' }}>
                          {sinElegir.length === 1
                            ? `${sinElegir[0].name} se ha apuntado`
                            : `${sinElegir.length} profesionales apuntados`}
                        </span>
                        <span className="px-2.5 py-1.5 rounded-lg text-[0.75rem] font-black flex-shrink-0" style={{ background: '#16a34a', color: '#fff' }}>
                          Ver y elegir
                        </span>
                      </button>
                    );
                  })()}

                  {/* Expand */}
                  <button onClick={() => { tocoTarjetas.current = true; setExpanded(open ? null : req.id); }}
                    className="w-full flex items-center justify-center gap-1 py-1.5 rounded-xl text-xs transition-all hover:bg-black/5"
                    style={{ color: '#333', border: '1px solid rgba(0,0,0,0.06)' }}>
                    {open ? <><ChevronUp size={12} /> Cerrar</> : <><ChevronDown size={12} /> Ver detalle y contactar</>}
                  </button>

                  {open && (
                    <div className="mt-3 pt-3" style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                      {req.description && (
                        <p className="text-xs leading-relaxed mb-3" style={{ color: '#222' }}>
                          {req.description}
                        </p>
                      )}
                      {/* El contacto se hace DENTRO de XPEAK. Antes se pintaban
                          mailto: y tel: con los datos del organizador: la
                          conversación se iba fuera y no quedaba registro de
                          quién se había apuntado ni de si el bolo se cerró. */}
                      {isEmpresario ? (
                        (slots[req.id]?.length ?? 0) > 0 ? (
                          <div className="flex flex-col gap-4">
                            {slots[req.id].map(slot => {
                              const candidatos = (responses[req.id] ?? []).filter(r2 => r2.slot_id === slot.id);
                              const cubierta = candidatos.some(c => c.hired_at);
                              return (
                                <div key={slot.id}>
                                  <div className="flex items-center justify-between mb-1.5">
                                    <p className="text-[0.75rem] font-black uppercase tracking-wider" style={{ color: '#8A6D0F' }}>
                                      {slot.role} · {candidatos.length} interesado{candidatos.length === 1 ? '' : 's'}
                                    </p>
                                    {candidatos.length === 0 && (
                                      <button type="button"
                                        onClick={() => removeSlot(slot.id, slot.role)}
                                        disabled={cancelling === slot.id}
                                        title={`Ya no necesito ${slot.role}`}
                                        className="p-1 rounded-lg hover:bg-black/5 disabled:opacity-50">
                                        <X size={12} style={{ color: '#999' }} />
                                      </button>
                                    )}
                                  </div>
                                  {candidatos.length === 0 ? (
                                    <p className="text-xs text-center py-2 rounded-xl" style={{ color: '#888', background: 'rgba(0,0,0,0.02)' }}>
                                      Aún no se ha apuntado nadie.
                                    </p>
                                  ) : (
                                    <div className="flex flex-col gap-2">
                                      {candidatos.map(resp => (
                                        <div key={resp.id} className="px-3 py-2 rounded-xl"
                                          style={{
                                            background: resp.hired_at ? 'rgba(34,197,94,0.08)' : resp.chosen_at ? 'rgba(212,175,55,0.1)' : 'rgba(212,175,55,0.06)',
                                            border: `1px solid ${resp.hired_at ? 'rgba(34,197,94,0.3)' : resp.chosen_at ? 'rgba(212,175,55,0.4)' : 'rgba(212,175,55,0.18)'}`,
                                          }}>
                                          <div className="flex items-center gap-2 min-w-0">
                                            {resp.photo ? (
                                              <img src={resp.photo} alt={resp.name}
                                                className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                                                style={{ border: '1px solid rgba(0,0,0,0.08)' }} />
                                            ) : (
                                              <div className="w-8 h-8 rounded-full flex items-center justify-center text-[0.75rem] font-black flex-shrink-0"
                                                style={{ background: 'rgba(0,0,0,0.06)', color: '#666' }}>
                                                {resp.name.charAt(0).toUpperCase()}
                                              </div>
                                            )}
                                            <div className="min-w-0">
                                              <p className="text-xs font-bold leading-tight break-words" style={{ color: '#111' }}>{resp.name}</p>
                                              {/* Un estado, escrito con todas las letras. */}
                                              {resp.hired_at ? (
                                                <span className="flex items-center gap-1 text-[0.75rem] font-black mt-0.5" style={{ color: '#15803d' }}>
                                                  <Check size={11} /> CONTRATADO
                                                </span>
                                              ) : resp.chosen_at ? (
                                                <span className="block text-[0.75rem] font-black mt-0.5" style={{ color: '#8A6D0F' }}>
                                                  ELEGIDO, ESPERANDO QUE CONFIRME
                                                </span>
                                              ) : cubierta ? (
                                                <span className="block text-[0.75rem] font-black mt-0.5" style={{ color: '#666' }}>
                                                  PLAZA YA CUBIERTA
                                                </span>
                                              ) : (
                                                <span className="block text-[0.75rem] font-black mt-0.5" style={{ color: '#15803d' }}>
                                                  APUNTADO, SIN ELEGIR
                                                </span>
                                              )}
                                            </div>
                                          </div>

                                          {(resp.precio != null || resp.disponibilidad !== 'sin_datos') && (
                                            <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs font-bold mt-1" style={{ color: '#111' }}>
                                              {resp.precio != null && (
                                                <span>{resp.precio.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}</span>
                                              )}
                                              {resp.disponibilidad === 'libre' && <span style={{ color: '#15803d' }}>Libre ese día</span>}
                                              {resp.disponibilidad === 'ocupado' && <span style={{ color: '#b45309' }}>Ocupado ese día</span>}
                                            </p>
                                          )}
                                          {resp.message && (
                                            <p className="text-xs mt-1" style={{ color: '#333' }}>{resp.message}</p>
                                          )}
                                          {(req.roles_needed ?? []).includes('DJ / Artista') && generos[resp.professionalUserId] && (
                                            <p className="text-[0.75rem] mt-1" style={{ color: '#333' }}>
                                              <strong>Estilos:</strong> {listarEstilos(generos[resp.professionalUserId])}
                                            </p>
                                          )}
                                          {!resp.hired_at && pideDeTodo(req.roles_needed, req.estilos) && noEncajaEnDeTodo(generos[resp.professionalUserId]) && (
                                            <p className="text-[0.75rem] leading-snug mt-1 px-2 py-1.5 rounded-lg" style={{ background: 'rgba(245,158,11,0.12)', color: '#7c4a03' }}>
                                              Pediste de todo un poco y solo declara {listarEstilos(generos[resp.professionalUserId])}. Pregúntale por el chat antes de elegir.
                                            </p>
                                          )}

                                          {/* Qué pasa a continuación, según el estado: sin sobreentendidos. */}
                                          {resp.hired_at && (
                                            <div className="mt-2">
                                              <p className="text-[0.75rem] leading-snug mb-2" style={{ color: '#166534' }}>
                                                Contratado. La plaza está cubierta. Escríbele para cerrar los detalles.
                                              </p>
                                              <button type="button"
                                                onClick={() => openContract(req, resp.professionalUserId, resp.name)}
                                                disabled={loadingContract}
                                                className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-black transition-all hover:scale-105 disabled:opacity-60"
                                                style={{ background: 'rgba(212,175,55,0.12)', border: '1px solid rgba(212,175,55,0.35)', color: '#8A6D0F' }}>
                                                <FileText size={12} /> {loadingContract ? '…' : 'Hacer el contrato'}
                                              </button>
                                            </div>
                                          )}
                                          {!resp.hired_at && resp.chosen_at && (
                                            <p className="text-[0.75rem] leading-snug mt-2" style={{ color: '#6b5200' }}>
                                              Le hemos avisado. Puedes escribirle ya. Si no responde, puedes elegir a otro.
                                            </p>
                                          )}
                                          {!resp.hired_at && !resp.chosen_at && !cubierta && confirmando !== resp.id && (
                                            <button type="button"
                                              onClick={() => setConfirmando(resp.id)}
                                              className="w-full mt-2 px-3 py-2.5 rounded-lg text-xs font-black transition-all hover:scale-[1.01]"
                                              style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000' }}>
                                              Elegir a este profesional
                                            </button>
                                          )}
                                          {!resp.hired_at && !resp.chosen_at && !cubierta && confirmando === resp.id && (
                                            <div role="group" aria-label={`Confirmar la elección de ${resp.name}`} className="mt-2 p-3 rounded-lg"
                                              style={{ background: '#fff', border: '1.5px solid #B8941E' }}>
                                              <p className="text-xs font-black mb-1.5" style={{ color: '#111' }}>
                                                ¿Elegir a {resp.name} para {req.client_name}?
                                              </p>
                                              <p className="text-[0.75rem] leading-snug mb-3" style={{ color: '#333' }}>
                                                Queda contratado: le avisamos ahora mismo y se avisa a los demás candidatos.
                                              </p>
                                              <div className="flex gap-2">
                                                <button type="button"
                                                  onClick={() => chooseProfessional(req, resp.id, resp.name)}
                                                  disabled={hiring === resp.id}
                                                  className="flex-1 px-3 py-2.5 rounded-lg text-xs font-black disabled:opacity-60"
                                                  style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000' }}>
                                                  {hiring === resp.id ? 'Avisando…' : `Sí, elegir a ${resp.name}`}
                                                </button>
                                                <button type="button"
                                                  onClick={() => setConfirmando(null)}
                                                  disabled={hiring === resp.id}
                                                  className="px-3 py-2.5 rounded-lg text-xs font-bold disabled:opacity-60"
                                                  style={{ background: 'transparent', color: '#444', border: '1px solid rgba(0,0,0,0.2)' }}>
                                                  No, volver atrás
                                                </button>
                                              </div>
                                            </div>
                                          )}

                                          {/* Mirarle antes de elegir, o preguntarle algo: sin salir de XPEAK. */}
                                          <div className="flex flex-wrap gap-2 mt-2">
                                            <a href={`/p/${resp.professionalUserId}`} target="_blank" rel="noopener noreferrer"
                                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[0.75rem] font-bold"
                                              style={{ background: 'rgba(0,0,0,0.04)', border: '1px solid rgba(0,0,0,0.1)', color: '#333' }}>
                                              <ExternalLink size={11} /> Ver perfil
                                            </a>
                                            {onMessage && (
                                              <button type="button" onClick={() => onMessage(resp.professionalUserId, resp.name)}
                                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[0.75rem] font-bold"
                                                style={{ background: 'rgba(37,99,235,0.08)', border: '1px solid rgba(37,99,235,0.25)', color: '#1d4ed8' }}>
                                                <MessageSquare size={11} /> Escribir
                                              </button>
                                            )}
                                          </div>
                                          {isEmpresario && resp.hired_at && (
                                            <ValorarContratado
                                              nombre={resp.name}
                                              yaOcurrio={eventoYaOcurrio(req.event_dates ?? [req.event_date], hoyLocalISO())}
                                              valorado={valorados.has(resp.professionalUserId)}
                                              onValorar={() => setValorando({
                                                id: resp.id, professional_name: resp.name, professional_role: null,
                                                professional_user_id: resp.professionalUserId, event_date: req.event_date,
                                                event_location: req.city, event_description: null, agreed_price: null,
                                                status: 'confirmed', created_at: resp.hired_at, source: 'request',
                                              })} />
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-xs text-center py-2" style={{ color: '#333' }}>
                            Aún no se ha apuntado nadie. Te avisaremos en tus notificaciones.
                          </p>
                        )
                      ) : hiredByMe(req) ? (
                        <div className="flex flex-col gap-2">
                          <div className="px-3 py-2 rounded-xl text-xs font-bold text-center flex items-center justify-center gap-1.5"
                            style={{ background: 'rgba(34,197,94,0.1)', color: '#15803d', border: '1px solid rgba(34,197,94,0.3)' }}>
                            <Check size={12} /> Te han contratado. Está en tu calendario y el chat con {req.client_name} está abierto.
                          </div>
                          {onMessage && req.client_user_id && (
                            <button type="button" onClick={() => onMessage(req.client_user_id as string, req.client_name)}
                              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-black"
                              style={{ background: 'rgba(37,99,235,0.08)', border: '1px solid rgba(37,99,235,0.25)', color: '#1d4ed8' }}>
                              <MessageSquare size={12} /> Abrir el chat
                            </button>
                          )}
                          <button type="button" onClick={() => declinarContratado(req)} disabled={bajando === req.id}
                            className="px-3 py-2 rounded-xl text-xs font-bold disabled:opacity-60"
                            style={{ background: 'transparent', color: '#b91c1c', border: '1px solid rgba(185,28,28,0.35)' }}>
                            {bajando === req.id ? 'Avisando…' : 'Ya no puedo ir'}
                          </button>
                        </div>
                      ) : applied[req.id]?.chosenAt ? (
                        <div className="flex flex-col gap-2">
                          <div className="px-3 py-2 rounded-xl text-xs font-bold text-center"
                            style={{ background: 'rgba(212,175,55,0.12)', color: '#6b5200', border: '1px solid rgba(212,175,55,0.35)' }}>
                            {req.client_name} te ha elegido. Confirma tu plaza para cerrar el {jobWord(profile.role)}. Si no respondes, puede elegir a otro.
                          </div>
                          <div className="flex gap-2">
                            <button type="button"
                              onClick={() => acceptChoice(applied[req.id].responseId, req)}
                              disabled={hiring === applied[req.id].responseId}
                              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all hover:scale-105 disabled:opacity-60"
                              style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000' }}>
                              <Check size={12} /> {hiring === applied[req.id].responseId ? '…' : 'Aceptar el bolo'}
                            </button>
                            <button type="button"
                              onClick={() => rejectChoice(applied[req.id].responseId, req.id)}
                              disabled={hiring === applied[req.id].responseId}
                              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all hover:bg-black/5 disabled:opacity-60"
                              style={{ background: 'transparent', color: '#666', border: '1px solid rgba(0,0,0,0.15)' }}>
                              <X size={12} /> Rechazar
                            </button>
                          </div>
                          {onMessage && req.client_user_id && (
                            <button type="button" onClick={() => onMessage(req.client_user_id as string, req.client_name)}
                              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold"
                              style={{ background: 'rgba(37,99,235,0.08)', border: '1px solid rgba(37,99,235,0.25)', color: '#1d4ed8' }}>
                              <MessageSquare size={12} /> Escribir a {req.client_name}
                            </button>
                          )}
                        </div>
                      ) : applied[req.id] ? (
                        <div className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold"
                          style={{ background: 'rgba(34,197,94,0.1)', color: '#16a34a', border: '1px solid rgba(34,197,94,0.25)' }}>
                          <Check size={12} /> Te has apuntado. El organizador ya lo sabe. Si te elige, te avisamos y tendrás que confirmar.
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2">
                          {pideDeTodo(req.roles_needed, req.estilos) && noEncajaEnDeTodo((profile as { genres?: string[] | null }).genres) && (
                            <p className="text-xs leading-snug px-3 py-2 rounded-xl" style={{ background: 'rgba(245,158,11,0.12)', color: '#7c4a03', border: '1px solid rgba(245,158,11,0.35)' }}>
                              Esta oferta pide de todo un poco de música y en tu perfil solo tienes {listarEstilos((profile as { genres?: string[] | null }).genres)}. Si te apuntas, aclara con el organizador por el chat qué vas a pinchar.
                            </p>
                          )}
                          <textarea
                            value={applyText[req.id] ?? ''}
                            onChange={e => setApplyText(t => ({ ...t, [req.id]: e.target.value }))}
                            placeholder="Preséntate en una línea (opcional): disponibilidad, equipo, experiencia…"
                            rows={2} maxLength={300}
                            className="w-full px-3 py-2 rounded-xl text-base sm:text-xs focus:outline-none resize-none"
                            style={{ background: '#f9f8f6', border: '1px solid rgba(0,0,0,0.1)' }} />
                          <input
                            type="text" inputMode="decimal"
                            aria-label="Tu precio (€)"
                            value={applyPrecio[req.id] ?? ''}
                            onChange={e => setApplyPrecio(t => ({ ...t, [req.id]: e.target.value }))}
                            placeholder="Tu precio en € (opcional)"
                            maxLength={10}
                            className="w-full px-3 py-2 rounded-xl text-base sm:text-xs focus:outline-none"
                            style={{ background: '#f9f8f6', border: '1px solid rgba(0,0,0,0.1)' }} />
                          {(() => {
                            if (misOcupadas === null) return null;
                            if (misOcupadas.size === 0) {
                              return (
                                <p className="text-xs leading-snug px-3 py-2 rounded-xl" style={{ background: 'rgba(0,0,0,0.04)', color: '#444' }}>
                                  Marca tus fechas ocupadas en tu calendario para que el organizador vea que estás libre. Lo encuentras en Calendario, en el menú.
                                </p>
                              );
                            }
                            const choque = fechasOcupadasEnOferta(fechasDeOferta(req), misOcupadas);
                            if (choque.length === 0) return null;
                            const txt = choque.map(f => `${f.slice(8, 10)}/${f.slice(5, 7)}`).join(', ');
                            return (
                              <p className="text-xs leading-snug px-3 py-2 rounded-xl" style={{ background: 'rgba(245,158,11,0.12)', color: '#7c4a03', border: '1px solid rgba(245,158,11,0.35)' }}>
                                Tienes ocupado el {txt} en tu calendario. Puedes apuntarte igualmente si ya no es así.
                              </p>
                            );
                          })()}
                          {avisoOfertas && !appSinVenta() && (
                            <p className="text-xs leading-snug px-3 py-2 rounded-xl" style={{ background: sinOfertas ? 'rgba(212,175,55,0.14)' : 'rgba(0,0,0,0.04)', color: '#444', border: sinOfertas ? '1px solid rgba(212,175,55,0.45)' : 'none' }}>
                              {avisoOfertas}{' '}
                              <a href="/dashboard?view=subscription" className="font-bold underline"
                                onClick={() => track('plan_base_ver_planes', { origen: soloConPlan(ofertasMes) ? 'madrid' : sinOfertas ? 'tope' : 'aviso' })}>
                                Ver planes
                              </a>
                            </p>
                          )}
                          <button
                            type="button"
                            onClick={() => applyToRequest(req)}
                            disabled={applying === req.id || sinOfertas}
                            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all hover:scale-105 disabled:opacity-60"
                            style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000' }}>
                            <Send size={11} /> {applying === req.id ? 'Enviando…' : soloConPlan(ofertasMes) ? (appSinVenta() ? 'No disponible en tu cuenta' : 'Necesitas un plan para apuntarte') : 'Me interesa esta oferta'}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Form modal */}
      {showForm && createPortal(
        <div className="fixed inset-0 z-[80] flex items-end md:items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', paddingBottom: 'max(env(safe-area-inset-bottom), 16px)', paddingTop: 'max(env(safe-area-inset-top), 16px)' }}
          onClick={e => { if (e.target === e.currentTarget) { setShowForm(false); setEditingId(null); } }}>
          <div className="w-full max-w-lg rounded-3xl overflow-hidden"
            style={{ background: '#fff', boxShadow: '0 24px 64px rgba(0,0,0,0.2)', maxHeight: '100%', overflowY: 'auto', overscrollBehavior: 'contain' }}>
            <div className="sticky top-0 flex items-center justify-between px-6 py-4"
              style={{ background: '#fff', borderBottom: '1px solid rgba(0,0,0,0.07)', zIndex: 1 }}>
              <div>
                <h4 className="font-black text-base" style={{ fontFamily: 'Syne, sans-serif' }}>
                  {editingId ? 'Editar solicitud de evento' : 'Publicar solicitud de evento'}
                </h4>
                <p className="text-xs" style={{ color: '#333' }}>
                  {editingId ? 'Los profesionales ya apuntados verán los cambios' : 'Visible 7 días para todos los profesionales'}
                </p>
                {!editingId && autorrellenado && (
                  <p className="text-xs mt-0.5" style={{ color: '#7a6216' }}>
                    Hemos puesto tus datos de la última vez. Cámbialos si hace falta.
                  </p>
                )}
              </div>
              <button onClick={() => { setShowForm(false); setEditingId(null); }} className="p-1.5 rounded-lg hover:bg-black/5">
                <X size={16} style={{ color: '#333' }} />
              </button>
            </div>

            <form onSubmit={e => { e.preventDefault(); editingId ? saveEdit() : handleSubmit(e); }} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-xs font-black mb-1.5 block" style={{ color: '#333' }}>TU NOMBRE O EMPRESA *</label>
                  <input value={form.client_name} onChange={e => setForm(f => ({ ...f, client_name: e.target.value }))}
                    placeholder="María García / Eventos Sol" required
                    className="w-full px-3 py-2.5 rounded-xl text-base sm:text-sm focus:outline-none"
                    style={{ background: '#f9f8f6', border: '1px solid rgba(0,0,0,0.1)' }} />
                </div>

                <div>
                  <label className="text-xs font-black mb-1.5 block" style={{ color: '#333' }}>TIPO DE EVENTO *</label>
                  <select value={form.event_type} onChange={e => setForm(f => ({ ...f, event_type: e.target.value }))} required
                    className="w-full px-3 py-2.5 rounded-xl text-base sm:text-sm focus:outline-none appearance-none"
                    style={{ background: '#f9f8f6', border: '1px solid rgba(0,0,0,0.1)' }}>
                    <option value="">Seleccionar...</option>
                    {EVENT_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-black mb-1.5 block" style={{ color: '#333' }}>CIUDAD *</label>
                  <input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                    placeholder="Madrid, Sevilla..." required
                    className="w-full px-3 py-2.5 rounded-xl text-base sm:text-sm focus:outline-none"
                    style={{ background: '#f9f8f6', border: '1px solid rgba(0,0,0,0.1)' }} />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-black mb-1.5 block" style={{ color: '#333' }}>
                    DIRECCIÓN EXACTA (opcional)
                  </label>
                  {/* Solo la ve el profesional una vez confirmado el evento
                      (SolicitudesTab). Antes de eso el resto de profesionales
                      solo ve la ciudad, para que nadie se salte la plataforma. */}
                  <input value={form.exact_address} onChange={e => setForm(f => ({ ...f, exact_address: e.target.value }))}
                    placeholder="Calle Mayor 1, 28001 Madrid"
                    className="w-full px-3 py-2.5 rounded-xl text-base sm:text-sm focus:outline-none"
                    style={{ background: '#f9f8f6', border: '1px solid rgba(0,0,0,0.1)' }} />
                </div>

                <div>
                  <label className="text-xs font-black mb-1.5 block" style={{ color: '#333' }}>
                    FECHAS DEL EVENTO
                  </label>
                  {/* Varias fechas: el Burger Gourmet Fest era viernes Y sábado
                      y solo cabía una, así que el segundo día acabó explicado
                      en la descripción, donde ningún recordatorio lo lee. */}
                  <FechasEvento fechas={form.event_dates}
                    onChange={event_dates => setForm(f => ({ ...f, event_dates }))} />
                </div>

                <div>
                  <label className="text-xs font-black mb-1.5 block" style={{ color: '#333' }}>PRESUPUESTO (€)</label>
                  <div className="flex gap-2">
                    <input type="number" value={form.budget_min} onChange={e => setForm(f => ({ ...f, budget_min: e.target.value }))}
                      placeholder="Mín" className="w-1/2 px-3 py-2.5 rounded-xl text-base sm:text-sm focus:outline-none"
                      style={{ background: '#f9f8f6', border: '1px solid rgba(0,0,0,0.1)' }} />
                    <input type="number" value={form.budget_max} onChange={e => setForm(f => ({ ...f, budget_max: e.target.value }))}
                      placeholder="Máx" className="w-1/2 px-3 py-2.5 rounded-xl text-base sm:text-sm focus:outline-none"
                      style={{ background: '#f9f8f6', border: '1px solid rgba(0,0,0,0.1)' }} />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-black mb-1 block" style={{ color: '#333' }}>¿QUÉ PROFESIONALES NECESITAS?</label>
                <p className="text-[0.75rem] mb-2" style={{ color: '#888' }}>
                  Ej. 1 DJ y 2 camareros: cada uno se elige y confirma por separado.
                </p>
                <div className="flex flex-col gap-1.5">
                  {ROLES_LIST.map(r => {
                    const count = form.roleCounts[r] ?? 0;
                    return (
                      <div key={r} className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl"
                        style={{
                          background: count > 0 ? 'rgba(212,175,55,0.1)' : 'rgba(0,0,0,0.03)',
                          border: `1px solid ${count > 0 ? 'rgba(212,175,55,0.4)' : 'rgba(0,0,0,0.07)'}`,
                        }}>
                        <span className="text-xs font-semibold" style={{ color: count > 0 ? '#B8941E' : '#333' }}>{r}</span>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button type="button" onClick={() => setRoleCount(r, -1)}
                            disabled={count === 0}
                            className="w-6 h-6 rounded-lg flex items-center justify-center text-sm font-black disabled:opacity-30"
                            style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.15)', color: '#333' }}>
                            −
                          </button>
                          <span className="w-4 text-center text-sm font-black" style={{ color: '#111' }}>{count}</span>
                          <button type="button" onClick={() => setRoleCount(r, 1)}
                            className="w-6 h-6 rounded-lg flex items-center justify-center text-sm font-black"
                            style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000' }}>
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Especialidad pedida: no solo para DJ. Antes una oferta de DJ
                  avisaba a los 47 géneros por igual — al de techno le llegaba
                  una boda de pachanga — y lo mismo pasaba en el resto de
                  roles (a un mago de bodas le llegaba una oferta de magia
                  infantil). Se usan las mismas tags que cada rol declara en
                  su perfil (ROLE_TAGS), así no hay que mantener dos listas. */}
              {(() => {
                const rolesSeleccionados = Object.keys(form.roleCounts);
                const opciones = opcionesEstilo(rolesSeleccionados);
                if (opciones.length === 0) return null;
                const esDJ = rolesSeleccionados.includes('DJ / Artista');
                return (
                  <div>
                    <label className="text-xs font-black mb-2 block" style={{ color: '#333' }}>
                      {esDJ ? '¿QUÉ ESTILO DE MÚSICA QUIERES?' : '¿ALGUNA ESPECIALIDAD CONCRETA?'}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button type="button"
                        onClick={() => setForm(f => ({ ...f, estilos: [] }))}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all"
                        style={{
                          background: form.estilos.length === 0 ? 'rgba(212,175,55,0.15)' : 'rgba(0,0,0,0.04)',
                          border: `1px solid ${form.estilos.length === 0 ? 'rgba(212,175,55,0.5)' : 'rgba(0,0,0,0.08)'}`,
                          color: form.estilos.length === 0 ? '#B8941E' : '#222',
                        }}>
                        De todo un poco
                      </button>
                      {opciones.map(e => {
                        const sel = e.incluye.every(g => form.estilos.includes(g)) && form.estilos.length > 0;
                        return (
                          <button key={e.label} type="button"
                            onClick={() => setForm(f => ({ ...f, estilos: e.incluye }))}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all"
                            style={{
                              background: sel ? 'rgba(212,175,55,0.15)' : 'rgba(0,0,0,0.04)',
                              border: `1px solid ${sel ? 'rgba(212,175,55,0.5)' : 'rgba(0,0,0,0.08)'}`,
                              color: sel ? '#B8941E' : '#222',
                            }}>
                            {e.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              <div>
                <label className="text-xs font-black mb-1.5 block" style={{ color: '#333' }}>DESCRIPCIÓN</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Cuéntanos más sobre el evento: nº de personas, estilo, necesidades especiales..."
                  rows={3} className="w-full px-3 py-2.5 rounded-xl text-base sm:text-sm focus:outline-none resize-none"
                  style={{ background: '#f9f8f6', border: '1px solid rgba(0,0,0,0.1)' }} />
              </div>

              {!editingId && (
                <p className="text-[0.75rem]" style={{ color: '#333' }}>
                  Al publicar aceptas que los profesionales de XPEAK puedan ver y responder a tu solicitud. Visible 7 días. El contacto con el profesional elegido se hace dentro de XPEAK (chat), no hace falta dar tu email ni tu teléfono.
                </p>
              )}

              <button type="submit"
                disabled={submitting || savingEdit || (!editingId && Object.keys(form.roleCounts).length === 0)}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-black text-sm transition-all disabled:opacity-40"
                style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000', opacity: (submitting || savingEdit) ? 0.7 : 1 }}>
                <Send size={14} /> {editingId
                  ? (savingEdit ? 'Guardando...' : 'Guardar cambios')
                  : (submitting ? 'Publicando...' : 'Publicar solicitud')}
              </button>
            </form>
          </div>
        </div>,
        document.body,
      )}

      {valorando && user?.id && (
        <ReviewModal
          booking={valorando}
          reviewerId={user.id}
          onClose={() => setValorando(null)}
          onDone={(targetId) => {
            setValorados(prev => new Set(prev).add(targetId));
            setValorando(null);
          }}
        />
      )}

      {contractFor && contractProfile && (
        <ContractModal
          professional={contractProfile}
          prefill={{
            contratanteNombre: contractFor.req.client_name,
            nombreEvento: contractFor.req.event_type,
            fechaEvento: contractFor.req.event_dates?.[0] ?? contractFor.req.event_date ?? '',
            nombreLocal: contractFor.req.city,
            direccionLocal: contractFor.req.exact_address ?? '',
            precioNeto: contractFor.req.budget_max != null
              ? String(contractFor.req.budget_max)
              : contractFor.req.budget_min != null ? String(contractFor.req.budget_min) : '',
          } satisfies ContractPrefill}
          onClose={() => { setContractFor(null); setContractProfile(null); }}
        />
      )}
    </div>
  );
};

export default EventRequestsSection;
