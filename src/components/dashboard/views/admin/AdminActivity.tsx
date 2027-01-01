import { useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAdminActivityAlert } from '@/hooks/useAdminActivityAlert';
import { UserPlus, CalendarClock, UserMinus, Star, Phone, RefreshCw, AlertTriangle, X, HelpCircle, Mail, CheckCheck, Megaphone, Hand, UserCheck, Handshake, User } from 'lucide-react';
import { toast } from 'sonner';
import { ciudadReal } from '@/lib/ciudadAsistente';
import { esDeParticular, juntarPeticiones, textoAlta, type Agrupada } from '@/lib/actividadAdmin';
import AdminSolicitudesColumnas from './AdminSolicitudesColumnas';

// Línea temporal de TODO lo que pasa en XPEAK, en un solo sitio.
//
// "Ahora que estamos empezando necesito saber cada movimiento de cada cosa,
// cada mosca que se mueva lo tengo que saber" (4 sep 2026). Hasta ahora cada
// suceso vivía en su tabla y había que ir a buscarlo: la solicitud de Ramón
// (22 ago) estuvo 12 días sin que nadie la viera porque nada la ponía delante.
//
// Lo pendiente sube arriba del todo con su contacto a mano, porque el objetivo
// no es mirar estadísticas: es poder actuar sobre lo que está esperando.

interface Movimiento {
  tipo: 'alta' | 'solicitud' | 'solicitud_pendiente' | 'baja' | 'resena'
    | 'oferta_evento' | 'oferta_flash' | 'respuesta_oferta' | 'eleccion_oferta' | 'contratacion';
  cuando: string;
  quien: string;
  detalle: string | null;
  lugar: string | null;
  contacto: string | null;
  ref: string;
  pendiente: boolean;
  // Solo vienen informados en las solicitudes: qué pidió el cliente con sus
  // palabras y para qué día es el evento. Sin esto la línea decía "Ramón ·
  // sin responder · Valencia" y había que abrir la BD para saber si quería
  // un camarero para el sábado o un DJ para diciembre.
  que_pide?: string | null;
  cuando_evento?: string | null;
  // Con esto se busca en email_send_log qué se le mandó a esta persona en
  // concreto. Puede venir null (bajas, reseñas, ofertas sin usuario resuelto).
  user_id?: string | null;
}

interface EmailEnviado {
  id: string;
  type: string;
  subject: string;
  html: string;
  sent_at: string;
}

const ESTILO: Record<Movimiento['tipo'], { icon: typeof UserPlus; color: string; fondo: string; etiqueta: string }> = {
  alta:                { icon: UserPlus,      color: '#16a34a', fondo: 'rgba(22,163,74,0.10)',  etiqueta: 'Alta' },
  solicitud:           { icon: CalendarClock, color: '#0369a1', fondo: 'rgba(3,105,161,0.10)',  etiqueta: 'Solicitud' },
  solicitud_pendiente: { icon: CalendarClock, color: '#b45309', fondo: 'rgba(180,83,9,0.12)',   etiqueta: 'Solicitud' },
  baja:                { icon: UserMinus,     color: '#b91c1c', fondo: 'rgba(185,28,28,0.10)',  etiqueta: 'Baja' },
  resena:              { icon: Star,          color: '#a16207', fondo: 'rgba(161,98,7,0.10)',   etiqueta: 'Reseña' },
  // Estos cinco venían de la vista pero la pantalla solo conocía los de arriba:
  // todos caían en el estilo "Alta" y una contratación se leía como un alta nueva
  // (13 oct 2026).
  oferta_evento:       { icon: Megaphone,     color: '#0369a1', fondo: 'rgba(3,105,161,0.10)',  etiqueta: 'Oferta' },
  oferta_flash:        { icon: Megaphone,     color: '#0369a1', fondo: 'rgba(3,105,161,0.10)',  etiqueta: 'Oferta urgente' },
  respuesta_oferta:    { icon: Hand,          color: '#b45309', fondo: 'rgba(180,83,9,0.12)',   etiqueta: 'Se apuntó' },
  eleccion_oferta:     { icon: UserCheck,     color: '#7c3aed', fondo: 'rgba(124,58,237,0.10)', etiqueta: 'Elegido' },
  contratacion:        { icon: Handshake,     color: '#16a34a', fondo: 'rgba(22,163,74,0.12)',  etiqueta: 'Contratado' },
};

const FILTROS = [
  // "Nuevo" por defecto: la lista volcaba los 74 movimientos desde abril, así
  // que lo recién ocurrido se perdía entre el histórico. El escudo del sidebar
  // ya se apagaba bien, pero aquí no había forma de distinguir qué era nuevo.
  { id: 'nuevo',     label: 'Nuevo' },
  { id: 'todo',      label: 'Todo' },
  { id: 'pendiente', label: 'Pendientes' },
  { id: 'solicitud', label: 'Solicitudes' },
  { id: 'oferta',    label: 'Ofertas' },
  { id: 'alta',      label: 'Altas' },
] as const;

// Icono "?" con los emails mandados a esta persona: al pasar el ratón se
// carga (una vez, se cachea en el propio estado) y se pinta el HTML real en
// un iframe — así el CSS del email (tablas, estilos inline) no pelea con el
// del panel. "Ahora quiero tener control absoluto" (12 sep 2026, con pocos
// usuarios); se quitará cuando haya demasiada gente para mirarlos uno a uno.
const EmailsTooltip = ({ userId }: { userId: string }) => {
  const [abierto, setAbierto] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [emails, setEmails] = useState<EmailEnviado[] | null>(null);
  const [activo, setActivo] = useState(0);
  // La vista previa del tooltip es pequeña y corta el email; "Ver completo"
  // lo abre entero en grande (29 oct 2026).
  const [completo, setCompleto] = useState(false);

  const cargar = async () => {
    if (emails !== null || cargando) return;
    setCargando(true);
    const { data, error } = await (supabase.rpc as any)('admin_emails_de_usuario', { p_user_id: userId });
    setCargando(false);
    if (error) { setEmails([]); return; }
    setEmails((data as EmailEnviado[]) ?? []);
  };

  return (
    <span
      className="relative inline-flex"
      onClick={e => e.stopPropagation()}
      onMouseEnter={() => { setAbierto(true); cargar(); }}
      onMouseLeave={() => setAbierto(false)}
    >
      <button type="button" title="Qué significa cada aviso" className="inline-flex items-center justify-center w-4 h-4 rounded-full hover:opacity-70" style={{ color: '#999' }}>
        <HelpCircle size={13} />
      </button>
      {abierto && (
        <div
          className="absolute z-50 top-4 left-0 rounded-xl overflow-hidden shadow-2xl"
          style={{ width: 340, background: '#fff', border: '1px solid rgba(0,0,0,0.12)' }}
          onClick={e => e.stopPropagation()}
        >
          <div className="px-3 py-2 flex items-center gap-1.5" style={{ borderBottom: '1px solid rgba(0,0,0,0.08)', background: 'rgba(0,0,0,0.02)' }}>
            <Mail size={12} style={{ color: '#8A6D0F' }} />
            <span className="text-xs font-bold">Emails enviados</span>
          </div>
          {cargando && <p className="text-xs px-3 py-4 text-center" style={{ color: '#888' }}>Cargando…</p>}
          {!cargando && emails?.length === 0 && (
            <p className="text-xs px-3 py-4 text-center" style={{ color: '#888' }}>Ningún email registrado todavía.</p>
          )}
          {!cargando && emails && emails.length > 0 && (
            <>
              <div className="flex gap-1 px-2 pt-2 flex-wrap">
                {emails.map((e, i) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => setActivo(i)}
                    className="px-2 py-1 rounded-lg text-[0.65rem] font-bold truncate max-w-[100px]"
                    style={i === activo
                      ? { background: '#0a0908', color: '#fff' }
                      : { background: 'rgba(0,0,0,0.05)', color: '#555' }}
                    title={e.subject}
                  >
                    {e.type}
                  </button>
                ))}
              </div>
              <div className="px-3 pt-1.5 pb-1">
                <p className="text-[0.65rem]" style={{ color: '#888' }}>{new Date(emails[activo].sent_at).toLocaleString('es-ES')}</p>
                <p className="text-xs font-bold truncate">{emails[activo].subject}</p>
                <button type="button" onClick={() => { setCompleto(true); setAbierto(false); }}
                  className="mt-1 text-[0.7rem] font-bold underline" style={{ color: '#8A6D0F' }}>
                  Ver completo
                </button>
              </div>
              <iframe
                title="preview-email"
                srcDoc={emails[activo].html}
                sandbox=""
                style={{ width: '100%', height: 280, border: 'none', background: '#fff' }}
              />
            </>
          )}
        </div>
      )}
      {completo && emails && emails[activo] && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.45)' }}
          onClick={() => setCompleto(false)}>
          <div className="w-full max-w-[680px] rounded-2xl overflow-hidden shadow-2xl flex flex-col" style={{ background: '#fff', height: '90vh' }}
            onClick={e => e.stopPropagation()}>
            <div className="px-4 py-3 flex items-center gap-2" style={{ borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
              <span className="flex-1 min-w-0">
                <span className="block text-[0.7rem]" style={{ color: '#888' }}>
                  {emails[activo].type} · {new Date(emails[activo].sent_at).toLocaleString('es-ES')}
                </span>
                <span className="block text-sm font-bold truncate">{emails[activo].subject}</span>
              </span>
              <button type="button" onClick={() => setCompleto(false)} aria-label="Cerrar"
                className="p-1.5 rounded-lg hover:bg-black/5"><X size={16} /></button>
            </div>
            <iframe title="email-completo" srcDoc={emails[activo].html} sandbox=""
              style={{ flex: 1, width: '100%', border: 'none', background: '#fff' }} />
          </div>
        </div>,
        document.body,
      )}
    </span>
  );
};

const hace = (iso: string): string => {
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'ahora mismo';
  if (m < 60) return `hace ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.floor(h / 24);
  if (d === 1) return 'ayer';
  if (d < 30) return `hace ${d} días`;
  return new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
};

const AdminActivity = () => {
  // Salir de esta pestaña la marca como revisada (el escudo del sidebar se
  // apaga al instante) y además hay un botón "Marcar como visto" explícito.
  const { marcarVisto } = useAdminActivityAlert(true);
  const navigate = useNavigate();
  const [filas, setItems] = useState<Movimiento[]>([]);
  // Una línea por petición, no una por profesional avisado (1 ene 2027).
  const items = useMemo(() => juntarPeticiones(filas), [filas]);
  const nombrePro = useMemo(() => new Map(filas.filter(f => f.tipo === 'alta').map(f => [f.user_id, f.quien])), [filas]);
  // Nombre de canal único por instancia: con uno fijo, dos montajes a la vez
  // rompen con "cannot add postgres_changes callbacks after subscribe()" y
  // tumban el dashboard entero a pantalla en blanco.
  const instanceId = useRef(Math.random().toString(36).slice(2)).current;
  const [filtro, setFiltro] = useState<typeof FILTROS[number]['id']>('nuevo');
  // Momento del último repaso, para separar lo nuevo del histórico. Se lee
  // ANTES de marcar como visto (marcarVisto corre 1,5s después de montar).
  const [vistoHasta, setVistoHasta] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);

  const [borrando, setBorrando] = useState<string | null>(null);

  const borrar = async (m: Movimiento) => {
    setBorrando(m.ref);
    const { data, error } = await (supabase.rpc as any)('admin_borrar_actividad', {
      p_tipo: m.tipo, p_ref: m.ref,
    });
    setBorrando(null);
    if (error || data === false) {
      toast.error(error?.message ?? 'No se pudo borrar.');
      return;
    }
    setItems(prev => prev.filter(i => !(i.tipo === m.tipo && i.ref === m.ref)));
  };
  const borrarTodas = async (m: Agrupada<Movimiento>) => { for (const f of m.filas) await borrar(f); };

  const cargar = async () => {
    setCargando(true);
    // RPC en vez de leer la vista directamente (ver migración 20260909120000
    // — la vista solo da SELECT a postgres/service_role).
    const { data } = await (supabase.rpc as any)('panel_admin_activity');
    // Sin recorte propio: con .slice(0, 300) los contadores (Todo, Altas...) se
    // quedaban clavados en 300 al entrar un movimiento nuevo y salir uno viejo.
    setItems((data as Movimiento[]) ?? []);
    setCargando(false);
  };

  useEffect(() => {
    cargar();
    // La marca de "hasta cuándo he revisado" se lee ANTES de actualizarla:
    // es lo que permite separar en pantalla lo nuevo del histórico, aunque
    // marcarVisto la mueva a "ahora" un segundo y medio después.
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await (supabase.from('admin_activity_seen' as any) as any)
        .select('seen_at').eq('user_id', user.id).maybeSingle();
      if (data?.seen_at) setVistoHasta(data.seen_at as string);
    })();
    // OJO: marcar como visto va en el cleanup, al SALIR de la pestaña.
    //
    // Antes corría a los 1,5s de entrar, y con eso "Nuevo" no podía funcionar:
    // se leía vistoHasta y la marca se movía a "ahora" acto seguido, así que en
    // la siguiente visita todo lo ocurrido entre medias quedaba fuera de la
    // ventana y el panel decía "Nada nuevo" con 92 movimientos detrás.
    //
    // Al marcar en la salida, lo que entra MIENTRAS miras la pestaña sigue
    // contando como nuevo la próxima vez.
    // Realtime sobre las dos tablas que generan los sucesos que urgen.
    const ch = supabase
      .channel(`admin-activity-${instanceId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'flash_bookings' }, cargar)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, cargar)
      .subscribe();
    return () => { marcarVisto(); supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lo que espera acción va primero, por antiguo: quien lleva más tiempo
  // esperando es a quien antes hay que atender.
  const pendientes = items.filter(i => i.pendiente)
    .sort((a, b) => new Date(a.cuando).getTime() - new Date(b.cuando).getTime());
  const resto = items.filter(i => !i.pendiente);

  const nuevos = vistoHasta
    ? items.filter(i => new Date(i.cuando) > new Date(vistoHasta))
    : items;

  const visibles = filtro === 'nuevo' ? nuevos
    : filtro === 'todo' ? [...pendientes, ...resto]
    : filtro === 'pendiente' ? pendientes
    : filtro === 'solicitud' ? items.filter(i => i.tipo.startsWith('solicitud'))
    : filtro === 'oferta' ? items.filter(i => ['oferta_evento', 'oferta_flash', 'respuesta_oferta', 'eleccion_oferta', 'contratacion'].includes(i.tipo))
    : items.filter(i => i.tipo === 'alta');

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <div>
          <h3 className="text-lg font-extrabold">Actividad</h3>
          <p className="text-xs text-muted-foreground">
            Todo lo que pasa en XPEAK, por orden. {pendientes.length > 0 && (
              <span className="font-bold" style={{ color: '#b45309' }}>
                {pendientes.length} {pendientes.length === 1 ? 'cosa espera' : 'cosas esperan'} acción.
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Botón explícito (23 sep 2026): marcar al salir de la pestaña no
              era evidente y el escudo verde parecía no quitarse nunca. */}
          <button
            onClick={async () => {
              await marcarVisto();
              setVistoHasta(new Date().toISOString());
              toast.success('Actividad marcada como vista');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-opacity hover:opacity-80"
            style={{ background: '#16a34a', color: '#fff' }}
          >
            <CheckCheck size={12} /> Marcar como visto
          </button>
          <button
            onClick={cargar}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-opacity hover:opacity-70"
            style={{ borderColor: 'rgba(0,0,0,0.12)' }}
          >
            <RefreshCw size={12} className={cargando ? 'animate-spin' : undefined} /> Actualizar
          </button>
        </div>
      </div>

      <div className="flex gap-1.5 flex-wrap mb-4">
        {FILTROS.map(f => {
          const n = f.id === 'nuevo' ? nuevos.length
            : f.id === 'todo' ? items.length
            : f.id === 'pendiente' ? pendientes.length
            : f.id === 'solicitud' ? items.filter(i => i.tipo.startsWith('solicitud')).length
            : f.id === 'oferta' ? items.filter(i => ['oferta_evento', 'oferta_flash', 'respuesta_oferta', 'eleccion_oferta', 'contratacion'].includes(i.tipo)).length
            : items.filter(i => i.tipo === 'alta').length;
          const activo = filtro === f.id;
          return (
            <button
              key={f.id}
              onClick={() => setFiltro(f.id)}
              className="px-3 py-1.5 rounded-full text-xs font-bold transition-all"
              style={activo
                ? { background: '#0a0908', color: '#fff' }
                : { background: 'rgba(0,0,0,0.05)', color: '#444' }}
            >
              {f.label} <span style={{ opacity: 0.6 }}>{n}</span>
            </button>
          );
        })}
      </div>

      {filtro === 'solicitud' ? (
        <AdminSolicitudesColumnas
          filas={filas.filter(f => f.tipo.startsWith('solicitud'))}
          cargando={cargando}
          onBorrar={async f => { await borrar(f as Movimiento); }}
        />
      ) : visibles.length === 0 ? (
        <div className="px-4 py-10 text-center rounded-xl" style={{ background: 'rgba(0,0,0,0.02)' }}>
          <p className="text-sm font-bold" style={{ color: '#444' }}>
            {cargando ? 'Cargando…'
              : filtro === 'nuevo' ? 'Nada nuevo desde tu última visita.'
              : 'Nada por aquí todavía.'}
          </p>
          {filtro === 'nuevo' && !cargando && items.length > 0 && (
            <button
              onClick={() => setFiltro('todo')}
              className="mt-2 text-xs font-bold underline"
              style={{ color: '#8A6D0F' }}
            >
              Ver todo el histórico ({items.length})
            </button>
          )}
        </div>
      ) : (
        <ul className="space-y-1.5">
          {visibles.map(m => {
            const e = ESTILO[m.tipo] ?? ESTILO.alta;
            const Icon = e.icon;
            const horas = (Date.now() - new Date(m.cuando).getTime()) / 3600000;
            const urgente = m.pendiente && m.tipo === 'solicitud_pendiente' && horas >= 4;
            // Clic en cualquier parte de la tarjeta abre la ficha pública del
            // usuario (en pestaña nueva, no pierde el panel de Actividad) —
            // antes solo el nombre llevaba ahí, un objetivo pequeño y fácil
            // de fallar al querer "ver dónde está esto" rápido (6 oct 2026).
            // Los controles internos (borrar, tooltip de emails, llamar/email)
            // paran la propagación para no disparar también la navegación.
            // En una solicitud user_id es el profesional avisado, no el cliente: su tarjeta lleva
            // a «Solicitudes», y los profesionales van abajo con su nombre (1 ene 2027).
            const esSolicitud = m.tipo.startsWith('solicitud');
            const particular = esDeParticular(m);
            const detalle = m.tipo === 'alta' ? textoAlta(m.detalle) : m.detalle;
            const irAFicha = esSolicitud
              ? () => setFiltro('solicitud')
              : m.user_id
              ? () => window.open(`/p/${m.user_id}`, '_blank', 'noopener,noreferrer')
              : undefined;
            return (
              <li
                key={`${m.tipo}-${m.ref}`}
                onClick={irAFicha}
                role={irAFicha ? (esSolicitud ? 'button' : 'link') : undefined}
                tabIndex={irAFicha ? 0 : undefined}
                onKeyDown={irAFicha ? (ev => { if (ev.key === 'Enter') irAFicha(); }) : undefined}
                className={`flex items-start gap-3 px-3.5 py-3 rounded-xl${irAFicha ? ' cursor-pointer hover:brightness-[0.97] transition-[filter]' : ''}`}
                style={{
                  background: m.pendiente ? e.fondo : 'rgba(0,0,0,0.02)',
                  border: m.pendiente ? `1px solid ${e.color}33` : '1px solid transparent',
                }}
              >
                <span
                  title={e.etiqueta}
                  className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center mt-0.5"
                  style={{ background: e.fondo, color: e.color }}
                >
                  <Icon size={14} strokeWidth={2.5} />
                </span>

                {/* Borrar: el histórico se llena de pruebas ("Block Test",
                    correos @xpeak-verify.internal) y duplicados que tapan lo
                    que hay que atender. Las altas no se borran desde aquí —
                    eso es eliminar la cuenta de alguien real. */}
                {m.tipo !== 'alta' && (
                  <button
                    type="button"
                    onClick={ev => { ev.stopPropagation(); void borrarTodas(m); }}
                    disabled={m.filas.some(f => f.ref === borrando)}
                    title="Borrar del historial"
                    className="order-last flex-shrink-0 w-6 h-6 rounded-lg flex items-center justify-center transition-all hover:bg-black/10 disabled:opacity-40"
                    style={{ color: '#999' }}
                  >
                    <X size={13} strokeWidth={2.5} />
                  </button>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-[0.65rem] font-black uppercase tracking-wider" style={{ color: e.color }}>
                      {e.etiqueta}
                    </span>
                    {particular && (
                      <span className="self-center inline-flex items-center gap-1 text-[0.7rem] font-bold px-2 py-0.5 rounded-full" style={{ background: '#ede9fe', color: '#5b21b6' }}>
                        <User size={11} strokeWidth={2.5} /> Particular
                      </span>
                    )}
                    {/* El nombre nunca llevaba a ningún sitio — había que ir a
                        buscar al usuario a mano en otra pestaña del admin para
                        ver su ficha (reportado por el usuario, 5 oct 2026).
                        _blank + mismo patrón que AdminUserManagement/
                        AdminBusinesses/AdminNewProfileAlert: no pierde el
                        panel de actividad al mirar la ficha. */}
                    {m.user_id && !esSolicitud ? (
                      <a
                        href={`/p/${m.user_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Ver ficha pública"
                        className="text-sm font-bold truncate hover:underline"
                        style={{ color: '#111' }}
                      >
                        {m.quien}
                      </a>
                    ) : (
                      <span className="text-sm font-bold truncate">{m.quien}</span>
                    )}
                    {m.user_id && !esSolicitud && <EmailsTooltip userId={m.user_id} />}
                    {detalle && <span className="text-xs" style={{ color: '#555' }}>· {detalle}</span>}
                    {m.lugar && m.lugar !== '—' && <span className="text-xs" style={{ color: '#777' }}>· {ciudadReal(m.lugar) ?? 'sin ciudad'}</span>}
                    {/* La fecha del evento es el dato que decide si esto corre
                        prisa o no, así que va arriba y en negrita, no perdida
                        entre el resto. */}
                    {m.cuando_evento && (
                      <span className="text-xs font-bold" style={{ color: e.color }}>· evento {m.cuando_evento}</span>
                    )}
                  </div>

                  {/* Lo que el cliente escribió. Es la diferencia entre saber
                      qué quiere y tener que llamarle para preguntárselo. */}
                  {m.que_pide && (
                    <p className="text-xs mt-1 italic" style={{ color: '#666' }}>«{m.que_pide}»</p>
                  )}

                  {esSolicitud && m.filas.some(f => f.user_id) && (
                    <p className="text-xs mt-1 flex items-center gap-x-2 gap-y-1 flex-wrap" style={{ color: '#555' }}>
                      Enviada a
                      {m.filas.filter(f => f.user_id).map(f => (
                        <span key={f.ref} className="inline-flex items-center gap-1">
                          <a href={`/p/${f.user_id}`} target="_blank" rel="noopener noreferrer" onClick={ev => ev.stopPropagation()}
                            className="font-bold hover:underline" style={{ color: '#111' }}>{nombrePro.get(f.user_id) ?? 'Profesional'}</a>
                          <EmailsTooltip userId={f.user_id!} />
                        </span>
                      ))}
                    </p>
                  )}

                  <div className="flex items-center gap-2 flex-wrap mt-1">
                    <span className="text-[0.7rem]" style={{ color: '#888' }}>{hace(m.cuando)}</span>
                    {urgente && (
                      <span
                        className="text-[0.65rem] font-black px-1.5 py-0.5 rounded inline-flex items-center gap-1"
                        style={{ background: 'rgba(185,28,28,0.12)', color: '#b91c1c' }}
                      >
                        <AlertTriangle size={9} strokeWidth={3} /> sin responder
                      </span>
                    )}
                    {/* El contacto va enlazado: el objetivo es poder llamar
                        ahora mismo, no tomar nota para luego. */}
                    {m.contacto && (
                      <a
                        href={m.contacto.includes('@') ? `mailto:${m.contacto}` : `tel:${m.contacto}`}
                        onClick={ev => ev.stopPropagation()}
                        className="text-[0.7rem] font-bold inline-flex items-center gap-1 underline"
                        style={{ color: e.color }}
                      >
                        <Phone size={9} strokeWidth={3} />{m.contacto}
                      </a>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default AdminActivity;
