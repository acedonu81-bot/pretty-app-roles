import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { ciudadReal } from '@/lib/ciudadAsistente';
import { registrarPadrinoPendiente } from '@/lib/referidos';
import { useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { AnimatePresence } from 'framer-motion';
import DashboardSidebar, { DashboardSidebarInner } from '@/components/dashboard/DashboardSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import DashboardTopbar from '@/components/dashboard/DashboardTopbar';
import RecentBusinessViewLine from '@/components/dashboard/RecentBusinessViewLine';
import TodaysRequestsLine from '@/components/dashboard/TodaysRequestsLine';
import NuevaOfertaBanner from '@/components/dashboard/NuevaOfertaBanner';
import BannerPlanes from '@/components/dashboard/BannerPlanes';
import ComunicadosCarrusel from '@/components/comunicados/ComunicadosCarrusel';
import PendingReviewsBanner from '@/components/dashboard/PendingReviewsBanner';
import { marcarFlashVisto } from '@/hooks/useDashboardBadges';
import MobileBottomNav from '@/components/dashboard/MobileBottomNav';
import { NativeStackTransition } from '@/components/dashboard/NativeStackTransition';
import { isNative } from '@/lib/capacitor';
import { useSwipeBack } from '@/hooks/useSwipeBack';
import AdminGuard from '@/components/AdminGuard';
import type { Profile } from '@/data/profiles';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import AvisoOyentes from '@/components/dashboard/AvisoOyentes';
import PushAskCard from '@/components/PushAskCard';
import AppIconBadge from '@/components/AppIconBadge';
import { askForPush } from '@/lib/pushAsk';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { ProfileProvider } from '@/hooks/useProfile';

const DJView = lazy(() => import('@/components/dashboard/views/DJView'));
const StaffView = lazy(() => import('@/components/dashboard/views/StaffView'));
const AzafataView = lazy(() => import('@/components/dashboard/views/AzafataView'));
const EventManagerView = lazy(() => import('@/components/dashboard/views/EventManagerView'));
const MakeupView = lazy(() => import('@/components/dashboard/views/MakeupView'));
const PeluqueriaView = lazy(() => import('@/components/dashboard/views/PeluqueriaView'));
const MediaView = lazy(() => import('@/components/dashboard/views/MediaView'));
const AmbassadorView = lazy(() => import('@/components/dashboard/views/AmbassadorView'));
const VestuarioView = lazy(() => import('@/components/dashboard/views/VestuarioView'));
const DesignView = lazy(() => import('@/components/dashboard/views/DesignView'));
const PromotorView = lazy(() => import('@/components/dashboard/views/PromotorView'));
const CateringView = lazy(() => import('@/components/dashboard/views/CateringView'));
const MagoView = lazy(() => import('@/components/dashboard/views/MagoView'));
const BailarinView = lazy(() => import('@/components/dashboard/views/BailarinView'));
const HumoristaView = lazy(() => import('@/components/dashboard/views/HumoristaView'));
const MonologoView = lazy(() => import('@/components/dashboard/views/MonologoView'));
const AnimadorView = lazy(() => import('@/components/dashboard/views/AnimadorView'));
const SpeakerView = lazy(() => import('@/components/dashboard/views/SpeakerView'));
const SettingsView = lazy(() => import('@/components/dashboard/views/SettingsView'));
const SubscriptionView = lazy(() => import('@/components/dashboard/views/SubscriptionView'));
const MovimientoView = lazy(() => import('@/components/dashboard/views/MovimientoView'));
const MessagesView = lazy(() => import('@/components/dashboard/views/MessagesView'));
const FeedView = lazy(() => import('@/components/dashboard/views/FeedView'));
const CalendarView = lazy(() => import('@/components/dashboard/views/CalendarView'));
const ProfileView = lazy(() => import('@/components/dashboard/views/ProfileView'));
const MapaView = lazy(() => import('@/components/dashboard/views/MapaView'));
const FlashBookingWallView = lazy(() => import('@/components/dashboard/views/FlashBookingWallView'));
const TopWeekendView = lazy(() => import('@/components/dashboard/views/TopWeekendView'));
const StatsView = lazy(() => import('@/components/dashboard/views/StatsView'));
const AdminView = lazy(() => import('@/components/dashboard/views/AdminView'));
const EmpresarioView = lazy(() => import('@/components/dashboard/views/EmpresarioView'));
const PhotoBoothView = lazy(() => import('@/components/dashboard/views/PhotoBoothView'));
const FoodTruckView = lazy(() => import('@/components/dashboard/views/FoodTruckView'));
const DiscoMovilView = lazy(() => import('@/components/dashboard/views/DiscoMovilView'));
const TecnicoView = lazy(() => import('@/components/dashboard/views/TecnicoView'));
const AlquilerView = lazy(() => import('@/components/dashboard/views/AlquilerView'));
const NavidadView = lazy(() => import('@/components/dashboard/views/NavidadView'));
const LimpiezaView = lazy(() => import('@/components/dashboard/views/LimpiezaView'));
const ExplorarView = lazy(() => import('@/components/dashboard/views/ExplorarView'));
const GrupoMusicalView = lazy(() => import('@/components/dashboard/views/GrupoMusicalView'));
const EmergentesView = lazy(() => import('@/components/dashboard/views/EmergentesView'));
const ContractView = lazy(() => import('@/components/dashboard/views/ContractView'));
import PerfilTabs from '@/components/dashboard/PerfilTabs';
const FichaView = lazy(() => import('@/components/dashboard/views/FichaView'));
const OrganizadoresView = lazy(() => import('@/components/dashboard/views/OrganizadoresView'));
const AgencyView = lazy(() => import('@/components/dashboard/views/AgencyView'));
const UltraDJView = lazy(() => import('@/components/dashboard/ultradj/UltraDJView'));
const ResourcesView = lazy(() => import('@/components/dashboard/views/ResourcesView'));
const DirectoView = lazy(() => import('@/components/dashboard/views/DirectoView'));
const ComunicadosView = lazy(() => import('@/components/dashboard/views/ComunicadosView'));
const ResenasView = lazy(() => import('@/components/dashboard/views/ResenasView'));
const LegalView = lazy(() => import('@/components/dashboard/views/LegalView').then(m => ({ default: m.LegalView })));
const ProfessionalProfilePage = lazy(() => import('@/components/dashboard/ProfessionalProfilePage'));
const SupportChat = lazy(() => import('@/components/dashboard/SupportChat'));
const FeedbackWebCard = lazy(() => import('@/components/FeedbackWebCard'));
const LocalEventosView = lazy(() => import('@/components/dashboard/views/LocalEventosView'));
const OnboardingTour = lazy(() => import('@/components/dashboard/OnboardingTour'));
const ConsejosPanel = lazy(() => import('@/components/dashboard/ConsejosPanel'));
const OnboardingWizard = lazy(() => import('@/components/OnboardingWizard'));
const AmbientBackground = lazy(() => import('@/components/AmbientBackground'));
import { logProfileView, track } from '@/lib/track';
import { appSinVenta, leerMiSuscripcion } from '@/lib/pagos';
import { useComprasApple } from '@/hooks/useComprasApple';
import { computeProfileCompleteness } from '@/hooks/useProfileCompleteness';
import FuegosArtificiales from '@/components/FuegosArtificiales';
import HalloweenPanel from '@/components/halloween/HalloweenPanel';
import { movemberActivo } from '@/lib/movember';
import { MovemberFranja } from '@/components/movember/Movember';
import { dia25nActivo } from '@/lib/dia25n';
import { Franja25N } from '@/components/dia25n/Dia25N';
import { navidadActiva } from '@/lib/navidad';
import { FranjaNavidad } from '@/components/navidad/Navidad';

const PROFILE_VIEWS = new Set(['profile', 'ficha', 'stats']);

// "Home" del stack nativo (ver NativeStackTransition): entrar en cualquier
// otra vista es un nivel hacia adelante; volver aquí es un "back".
const HOME_VIEWS = new Set(['explorar', 'profile']);
// Pantallas de la barra inferior del móvil (Inicio, Flash, Chat, Perfil). El
// resto son secundarias y llevan flecha de volver en la cabecera móvil.
const ROOT_VIEWS = new Set(['explorar', 'flashbooking', 'messages', 'profile']);

const ProfileIncompleteBanner = ({ onNavigate, activeView }: { onNavigate: (v: string) => void; activeView: string }) => {
  const ctx = useProfile();
  const [dismissed, setDismissed] = useState(false);

  // Alta de pago sin terminar (22 dic 2026): la BD la tiene oculta hasta que entra el pago.
  // No se puede cerrar: sin esto quien se echó atrás en Stripe no sabría por qué no sale.
  if (!ctx.loading && ctx.oculta_por_pago) {
    return (
      <div role="status" className="clay-card mx-4 mt-3 mb-0 flex items-center gap-3 px-4 py-3 rounded-xl text-xs"
        style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.25)' }}>
        <span className="flex-1 min-w-0" style={{ color: '#222' }}>
          <strong>Tu ficha todavía no se ve.</strong> {appSinVenta() ? 'La hemos guardado con todos tus datos.' : 'En Madrid y Barcelona, DJs y discos móviles entran con un plan. En cuanto lo actives, sale publicada.'}
        </span>
        {activeView !== 'subscription' && !appSinVenta() && (
          <button onClick={() => { track('plan_base_ver_planes', { origen: 'ficha_oculta' }); onNavigate('subscription'); }}
            className="clay-btn flex-shrink-0 px-3 py-1.5 rounded-lg font-bold transition-all hover:scale-105"
            style={{ background: 'rgba(212,175,55,0.15)', color: '#8a6d12', border: '1px solid rgba(212,175,55,0.25)' }}>
            Elegir plan
          </button>
        )}
      </div>
    );
  }

  // En "Mi Perfil" la tarjeta de completitud (con checklist accionable) ya
  // cubre este aviso — mostrar también el banner ahí duplica el mismo % y
  // mensaje dos veces seguidas en la misma pantalla.
  if (ctx.loading || dismissed) return null;

  // Nivel base sin bio (24 nov 2026): la BD lo saca del directorio (directorio_ok).
  // Se avisa también en "Mi Perfil", que es donde se arregla. Al escribir la bio
  // el aviso desaparece sin esperar a recargar.
  const bioLen = (ctx.bio ?? '').trim().length;
  if (ctx.directorio_ok === false && bioLen < 40) {
    return (
      <div className="clay-card mx-4 mt-3 mb-0 flex items-center gap-3 px-4 py-3 rounded-xl text-xs"
        style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.25)' }}>
        <span className="flex-1 min-w-0" style={{ color: '#222' }}>
          <strong>No sales en el directorio.</strong> Te falta una bio de al menos 40 caracteres ({bioLen}/40).{appSinVenta() ? '' : ' Con Profesional sales aunque no la tengas.'}
        </span>
        <button onClick={() => onNavigate('profile')}
          className="clay-btn flex-shrink-0 px-3 py-1.5 rounded-lg font-bold transition-all hover:scale-105"
          style={{ background: 'rgba(212,175,55,0.15)', color: '#8a6d12', border: '1px solid rgba(212,175,55,0.25)' }}>
          Escribir bio
        </button>
      </div>
    );
  }

  if (activeView === 'profile') return null;

  // Misma cuenta que ProfileView.tsx y el email profile_incomplete_reminder
  // (useProfileCompleteness) — antes este banner tenía su propia copia de
  // los pasos, con riesgo de divergir en silencio.
  const { steps: completenessSteps, percent } = computeProfileCompleteness(ctx);
  const hasInstagram = !!(ctx.instagram && ctx.instagram.trim().length > 0);
  const missingCount = completenessSteps.filter(s => !s.done).length;

  if (percent >= 100) return null;

  // Cuando Instagram es lo único que falta, un mensaje específico apela al
  // motivo real (confianza/validación) en vez del genérico "aparece mejor"
  // — mismo texto que ya usa el campo en ProfileView, reforzado aquí donde
  // el profesional lo ve sin tener que entrar a editar el perfil.
  const instagramOnlyMissing = !hasInstagram && missingCount === 1;

  return (
    <div className="clay-card mx-4 mt-3 mb-0 flex items-center gap-3 px-4 py-3 rounded-xl text-xs"
      style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.18)' }}>
      <div className="flex-1 flex items-center gap-3 min-w-0">
        <div className="w-20 h-1.5 rounded-full flex-shrink-0" style={{ background: 'rgba(0,0,0,0.08)' }}>
          <div className="h-full rounded-full" style={{ width: `${percent}%`, background: 'linear-gradient(90deg,#D4AF37,#B8941E)' }} />
        </div>
        <span style={{ color: '#222' }}>
          {instagramOnlyMissing
            ? 'Solo te falta el Instagram'
            : (<>Perfil al <strong style={{ color: '#D4AF37' }}>{percent}%</strong></>)}
          <span className="hidden sm:inline">
            {instagramOnlyMissing
              ? ' · da confianza a quien te contrate'
              : ' · los perfiles con foto, bio y portfolio salen primero en el directorio'}
          </span>
        </span>
      </div>
      <button onClick={() => onNavigate('profile')}
        className="clay-btn flex-shrink-0 px-3 py-1.5 rounded-lg font-bold transition-all hover:scale-105"
        style={{ background: 'rgba(212,175,55,0.15)', color: '#D4AF37', border: '1px solid rgba(212,175,55,0.25)' }}>
        Completar
      </button>
      <button onClick={() => setDismissed(true)} className="flex-shrink-0 text-lg leading-none transition-opacity hover:opacity-60"
        style={{ color: '#333' }}>×</button>
    </div>
  );
};

// Opt-in de marketing (migración 20260927) para usuarios registrados antes
// de que existiera la casilla en el alta — no había base legal para incluirlos
// en campañas de email. Se pregunta una sola vez: aceptar o rechazar marcan
// marketing_consent_asked_at y el banner no vuelve a aparecer en ningún caso.
const MarketingConsentBanner = () => {
  const profile = useProfile();
  const [hidden, setHidden] = useState(false);

  if (profile.loading || hidden || profile.marketing_consent_asked_at) return null;

  const respond = async (accept: boolean) => {
    setHidden(true);
    await profile.updateField({
      marketing_consent: accept,
      marketing_consent_asked_at: new Date().toISOString(),
    });
  };

  return (
    <div className="clay-card mx-4 mt-3 mb-0 flex items-center gap-3 px-4 py-3 rounded-xl text-xs"
      style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.18)' }}>
      <span className="flex-1" style={{ color: '#222' }}>
        ¿Quieres recibir novedades y ofertas de XPEAK por email?
      </span>
      <button onClick={() => respond(true)}
        className="clay-btn flex-shrink-0 px-3 py-1.5 rounded-lg font-bold transition-all hover:scale-105"
        style={{ background: 'rgba(212,175,55,0.15)', color: '#D4AF37', border: '1px solid rgba(212,175,55,0.25)' }}>
        Sí, quiero
      </button>
      <button onClick={() => respond(false)}
        className="flex-shrink-0 px-3 py-1.5 rounded-lg font-bold transition-all hover:opacity-70"
        style={{ color: '#666' }}>
        No, gracias
      </button>
    </div>
  );
};

// NOTA: aquí vivían ROLE_DEFAULT_VIEW y el componente RoleDefaultView, un
// TERCER mecanismo que cambiaba la vista tras montar según su propio mapa —
// con criterios distintos a ROLE_TO_VIEW (p.ej. mandaba los 'dj' a 'profile').
// Competía en carrera con el estado inicial y con el efecto de ajuste, y por
// eso recargar el dashboard te dejaba en un sitio distinto cada vez. Toda esa
// decisión vive ahora en resolverVistaInicial().

// La marca "onboarded" vive en localStorage, así que un dispositivo/navegador
// nuevo (p.ej. el WebView del enlace "Ver mensaje" del email) nunca la tiene
// y vuelve a mostrar el wizard aunque el perfil real ya esté completo en
// Supabase. Este gate usa datos reales del perfil para saltarlo y
// re-sincronizar la marca en ese dispositivo.
//
// role/display_name YA existen desde el alta (los pone handle_new_user), así
// que comprobar solo eso cerraba el wizard en el mismo instante en que se
// abría — nadie llegaba nunca al paso de foto/ciudad/tarifa. Empresario no
// pasa por ese paso (ver OnboardingWizard "selectedRole !== 'empresario'"),
// así que para el resto de roles también se exige foto real y ciudad real.
const WizardGate = ({ showWizard, setShowWizard, sinPagar }: { showWizard: boolean; setShowWizard: (v: boolean) => void; sinPagar: boolean }) => {
  const { user } = useAuth();
  const { role, display_name, photo_url, zone, loading } = useProfile();
  // Se decide una vez, con lo que trae el perfil al abrirse. El asistente guarda la foto y la
  // ciudad según se eligen: mirándolo otra vez se cerraría con la persona a medio rellenar.
  const decidido = useRef(false);
  useEffect(() => {
    if (!showWizard || loading || !user || sinPagar || decidido.current) return;
    decidido.current = true;
    const hasPhoto = !!photo_url && photo_url.length > 10;
    const hasRealZone = !!ciudadReal(zone);
    const isComplete = !!role && role !== 'pending' && !!display_name?.trim()
      && (role === 'empresario' || (hasPhoto && hasRealZone));
    if (isComplete) {
      localStorage.setItem(`xpeak_onboarded_${user.id}`, '1');
      setShowWizard(false);
    }
  }, [showWizard, loading, role, display_name, photo_url, zone, user, setShowWizard, sinPagar]);
  return null;
};

// Monta el asistente solo cuando el perfil ya cargó: hasta entonces useProfile
// da role 'dj' por defecto y el asistente lo copiaba como oficio elegido.
// Tiene que vivir DENTRO de <ProfileProvider>: leer `loading` en el cuerpo de
// Dashboard, que está por encima, devuelve siempre el valor por defecto del
// contexto (loading: true) y el asistente no se abría nunca (12-17 nov 2026,
// InusualDJ se quedó en 'pending').
const WizardMount = ({ onClose, onNavigate, pagoCancelado }: { onClose: () => void; onNavigate: (view: string) => void; pagoCancelado: boolean }) => {
  const { loading } = useProfile();
  if (loading) return null;
  return <OnboardingWizard onClose={onClose} onNavigate={onNavigate} pagoCancelado={pagoCancelado} />;
};

// Rol del perfil → vista del dashboard (su propio listado). Un rol no listado
// usa su propio slug como vista.
const ROLE_TO_VIEW: Record<string, string> = {
  dj: 'dj', staff: 'staff', camarero: 'staff', makeup: 'makeup', media: 'media',
  vestuario: 'vestuario', design: 'design', promotor: 'promotor',
  event_manager: 'event_manager', empresario: 'empresario', catering: 'catering',
  'food-truck': 'food-truck', 'disco-movil': 'disco-movil',
  mago: 'mago', bailarin: 'bailarin', humorista: 'humorista', animador: 'animador',
  speaker: 'speaker', monologo: 'monologo', ambassador: 'ambassador',
  // Faltaban aquí y solo funcionaban por el `?? profileRole` de respaldo, que
  // es frágil: cualquier vista cuyo id no coincida exactamente con el rol de BD
  // se rompe en silencio.
  'grupo-musical': 'grupo-musical', azafata: 'azafata', peluqueria: 'peluqueria',
  // photo-booth no tiene vista propia → usa la de media (fotografía/vídeo)
  'photo-booth': 'media',
  // Sin rol elegido todavía: NO se le manda al directorio de DJs (ver más
  // abajo), sino a completar su perfil.
  pending: 'profile',
  // 'rookie' (Promesa) es un profesional que empieza, no un DJ: mandarlo al
  // directorio de DJs daba por hecho su oficio. Va a su perfil, como cualquier
  // rol sin oficio resuelto.
  rookie: 'profile',
};

/**
 * ÚNICO punto que decide qué vista abre el dashboard.
 *
 * Antes lo decidían tres mecanismos con criterios distintos: el estado inicial
 * de activeView (que caía en 'dj'), el componente RoleDefaultView con su propio
 * mapa ROLE_DEFAULT_VIEW, y un efecto con ROLE_TO_VIEW. Según cuál ganase la
 * carrera, recargar el dashboard te dejaba en un sitio o en otro sin lógica
 * aparente.
 *
 * Prioridad, de más a menos específica:
 *   1. Navegación explícita (state del router o ?view=) — un enlace de email
 *      manda a una sección concreta y eso siempre gana.
 *   2. Última vista usada (localStorage) — donde el usuario estaba.
 *   3. 'explorar' — el mapa de gremios, para quien entra por primera vez.
 *   4. 'profile' — sin rol resuelto se completa el perfil, nunca el directorio
 *      de DJs.
 *
 * Por qué 'explorar' y no la vista del propio rol: quien entraba por primera
 * vez caía en el listado de su gremio (un DJ veía DJs) sin haber visto nunca
 * qué más hay aquí, y se quedaba sin saber por dónde moverse. En cuanto
 * navega una vez, la vista guardada manda y ya no vuelve a ver el mapa.
 *
 * Excepciones, porque su destino actual ya está pensado para ellos:
 * empresario (tiene panel propio: viene a contratar, no a explorar gremios)
 * y pending/rookie (tienen que completar el perfil antes que nada).
 */
// A la analítica solo va un nombre de vista con forma de nombre de vista: activeView puede
// venir de ?view= en la URL y ahí cabe cualquier texto (nunca se registra la URL entera).
const vistaSegura = (v: string) => (/^[a-z][a-z0-9_-]{0,23}$/.test(v) ? v : 'otra');

const SIN_EXPLORAR = new Set(['empresario', 'pending', 'rookie']);

// Términos por los que alguien buscaría cada directorio desde el buscador del
// topbar. Sirve para resolver a qué vista mandar una búsqueda escrita fuera de
// un directorio (ver handleSearch) — antes SIEMPRE mandaba a 'dj' sin mirar el
// texto, así que buscar "camarero" te dejaba filtrando el directorio de DJs y
// devolvía 0 resultados aunque camareros sí existen en XPEAK. Mismo bug de
// fondo que ya se corrigió para el aterrizaje inicial (ver roleRouting.test.ts
// y el comentario de ROLE_TO_VIEW): un valor cae en 'dj' por defecto en vez de
// resolverse de verdad.
// Cubre los 19 oficios que ofrece hoy el wizard de alta (OnboardingWizard.tsx)
// más 'staff' (alias de 'camarero') y los roles legado que ya no se dan de
// alta pero pueden seguir teniendo perfiles reales (design, monologo,
// ambassador) — estos últimos con menos sinónimos porque nadie nuevo elige
// ya ese oficio, pero un perfil existente sigue siendo buscable.
const BUSQUEDA_POR_VISTA: Record<string, string[]> = {
  dj: ['dj', 'disc jockey', 'pincha'],
  'disco-movil': ['disco movil', 'discomovil', 'disco-movil', 'discomoviles', 'discoteca movil', 'sonido y luces'],
  'grupo-musical': ['grupo musical', 'grupo', 'banda', 'orquesta', 'musico', 'musicos', 'saxofonista', 'saxofon', 'violinista', 'trio musical', 'cuarteto'],
  media: ['fotografo', 'fotografa', 'foto', 'video', 'videografo', 'videografa'],
  makeup: ['maquillaje', 'maquilladora', 'maquillador', 'makeup'],
  peluqueria: ['peluqueria', 'peluquero', 'peluquera'],
  staff: ['camarero', 'camarera', 'camare', 'staff', 'sala y barra'],
  azafata: ['azafata', 'azafato', 'hostess', 'congreso'],
  promotor: ['promotor', 'rrpp', 'promocion'],
  catering: ['catering', 'chef', 'cocina', 'cocinero'],
  'food-truck': ['food truck', 'foodtruck', 'food-truck', 'foodtrucks'],
  mago: ['mago', 'maga', 'magia', 'ilusionista'],
  humorista: ['humorista', 'comico', 'comica', 'monologuista', 'stand-up', 'standup'],
  animador: ['animador', 'animadora', 'payaso'],
  bailarin: ['bailarin', 'bailarina', 'danza', 'gogo'],
  speaker: ['speaker', 'presentador', 'presentadora', 'maestro de ceremonias', 'ponente'],
  vestuario: ['vestuario', 'estilista', 'styling', 'moda'],
  'photo-booth': ['photo booth', 'photobooth', 'cabina de fotos', 'fotomaton'],
  navidad: ['navidad', 'reyes magos', 'baltasar', 'papa noel', 'paje'],
  limpieza: ['limpieza', 'limpiar', 'limpiador', 'post evento', 'desinfeccion'],
  alquiler: ['alquiler', 'alquilar', 'equipo', 'altavoces', 'luces', 'controladora'],
  tecnico: ['tecnico', 'tecnica', 'sonido', 'iluminacion', 'montaje de escenario'],
  local_eventos: ['local', 'locales', 'evento', 'eventos', 'finca', 'discoteca', 'sala', 'terraza', 'despedida'],
  // Legado: sin alta activa, sinónimos mínimos por si queda algún perfil real.
  design: ['diseno', 'diseño', 'decoracion'],
  event_manager: ['event manager', 'organizador de eventos', 'wedding planner', 'encargada de eventos', 'encargado de eventos', 'coordinadora de eventos', 'coordinador de eventos'],
  monologo: ['monologo', 'monologuista'],
  ambassador: ['ambassador', 'embajador', 'embajadora'],
};

// Palabras de enlace: no dicen nada del oficio. "Espíritus del Sol" saltaba a
// Presentadores porque "del" casaba con el "de" de "maestro de ceremonias" (10 dic 2026).
const PALABRAS_DE_ENLACE = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'y', 'e', 'en', 'con', 'para', 'por', 'un', 'una', 'al', 'a', 'o']);

/** Rol al que apunta un término escrito en el buscador, o null si no matchea ninguno. */
export function resolverVistaDeBusqueda(q: string): string | null {
  const texto = q.trim().toLowerCase();
  if (!texto || PALABRAS_DE_ENLACE.has(texto)) return null;
  // Comparar también palabra a palabra: sinónimos de varias palabras ("sala y
  // barra", "maestro de ceremonias") deben reconocerse aunque el usuario solo
  // escriba una de ellas ("barra", "ceremonias"), no solo el principio.
  const palabras = texto.split(/\s+/).filter(p => !PALABRAS_DE_ENLACE.has(p));
  // Con 1-2 letras solo vale una coincidencia exacta ("dj"). El buscador del panel
  // navega mientras se teclea: con prefijos, "m" llevaba a Disco móvil y "ma" a
  // Maquillaje antes de terminar "Madrid", y el resto de la palabra se filtraba
  // ahí dentro (9 nov 2026: "busco Madrid y salen las peluqueras").
  if (texto.length < 3) {
    for (const [vista, terminos] of Object.entries(BUSQUEDA_POR_VISTA)) {
      if (terminos.some(t => t === texto || t.split(/\s+/).includes(texto))) return vista;
    }
    return null;
  }
  for (const [vista, terminos] of Object.entries(BUSQUEDA_POR_VISTA)) {
    const matchea = terminos.some(t =>
      t.startsWith(texto) || texto.startsWith(t) ||
      // Palabra a palabra: las de 1-2 letras solo si son idénticas ("busco dj").
      t.split(/\s+/).filter(w => !PALABRAS_DE_ENLACE.has(w)).some(palabraTermino => palabras.some(p =>
        p === palabraTermino || (p.length >= 3 && palabraTermino.length >= 3 && (palabraTermino.startsWith(p) || p.startsWith(palabraTermino)))))
    );
    if (matchea) return vista;
  }
  return null;
}

/**
 * Decide a qué vista debe saltar el buscador del topbar dado el término
 * escrito y la vista donde ya está el usuario.
 *
 * EL bug (9 sep 2026): antes solo se intentaba resolver el oficio cuando la
 * vista activa NO era ya un directorio. Como 'dj' SÍ es un directorio, quien
 * estaba en DJ (la vista por defecto de casi todo el mundo) y buscaba
 * "camarero" se quedaba filtrando dentro de DJ en vez de saltar a Staff —
 * daba 0 resultados con toda razón, y el usuario veía "Directorio Artistas
 * Musicales" para una búsqueda que no tenía nada que ver con música. Ahora
 * SIEMPRE se resuelve el término primero; solo si no apunta a ningún oficio
 * reconocido se respeta quedarse en el directorio actual (o ir a 'explorar'
 * si ni siquiera se estaba en uno).
 */
export function resolverDestinoBusqueda(
  q: string, activeView: string, directoryViews: Set<string>
): string | null {
  if (!q.trim()) return null;
  const vistaDelTermino = resolverVistaDeBusqueda(q);
  if (vistaDelTermino && vistaDelTermino !== activeView) return vistaDelTermino;
  if (!vistaDelTermino && !directoryViews.has(activeView)) return 'explorar';
  return null;
}

// Vista sentinela que pasa Auth.tsx tras login: ignora la última vista
// guardada en localStorage (que ganaría si no fuera por esto) pero sigue
// respetando el destino propio de empresario/pending/rookie — el pedido del
// usuario (11 sep 2026) era "no aterrizar donde se invente", no romper esos
// flujos ya pensados a propósito.
export const VISTA_TRAS_LOGIN = '__post_login__';

export function resolverVistaInicial(opts: {
  stateView?: string | null;
  queryView?: string | null;
  guardada?: string | null;
  rol?: string | null;
  // Cuenta creada por el formulario del particular: viene a sus conversaciones.
  particular?: boolean;
}): string {
  const { stateView, queryView, guardada, rol, particular } = opts;
  if (particular && !queryView && (!stateView || stateView === VISTA_TRAS_LOGIN)) return 'messages';
  if (stateView === VISTA_TRAS_LOGIN) {
    if (rol && SIN_EXPLORAR.has(rol)) return ROLE_TO_VIEW[rol] ?? rol;
    return 'explorar';
  }
  if (stateView) return stateView;
  if (queryView) return queryView;
  if (guardada) return guardada;
  if (rol && SIN_EXPLORAR.has(rol)) return ROLE_TO_VIEW[rol] ?? rol;
  if (rol) return 'explorar';
  return 'profile';
}

const DashboardPanel = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState<string>(() => resolverVistaInicial({
    stateView: (location.state as { view?: string })?.view,
    // Enlaces desde email (ej. "Nueva solicitud Flash Booking") pasan la vista
    // por query param — sin esto, el botón del email caería en la vista
    // guardada, nunca en la sección real.
    queryView: new URLSearchParams(location.search).get('view'),
    guardada: (() => { try { return localStorage.getItem('xpeak_view'); } catch { return null; } })(),
    // El rol aún no está cargado en el primer render; lo aplica el efecto.
    rol: null,
  }));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [messagesTarget, setMessagesTarget] = useState<{ userId: string; name: string } | null>(null);
  // El aviso "X ha dicho que sí" (reserva aceptada) lleva a
  // /dashboard?view=messages&con=<id>&nombre=<nombre>: abre directamente el chat
  // con ese profesional (17 oct 2026).
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const con = p.get('con');
    if (con && /^[0-9a-f-]{36}$/i.test(con)) setMessagesTarget({ userId: con, name: p.get('nombre') || 'Profesional' });
  }, [location.key, location.search]);
  const [selectedProfile, setSelectedProfileRaw] = useState<Profile | null>(null);

  // Envoltorio para registrar la apertura de ficha en un solo punto: se pasa
  // como onViewProfile a las ~20 vistas de rol, así que hacerlo aquí evita
  // repetir la llamada (y olvidarla) en cada una.
  // `seccion` = 'resenas' cuando se abre desde la nota de una tarjeta: la
  // ficha arranca en las reseñas en vez de arriba del todo.
  const [seccionPerfil, setSeccionPerfil] = useState<'resenas' | null>(null);
  const setSelectedProfile = useCallback((p: Profile | null, seccion?: 'resenas') => {
    if (p) logProfileView(p.role ?? 'desconocido');
    setSeccionPerfil(seccion ?? null);
    setSelectedProfileRaw(p);
  }, []);
  // El buscador de Landing pasa el término escrito en location.state.search
  // junto con la vista ya resuelta — sin esto llegabas a la vista correcta
  // pero el campo de búsqueda aparecía vacío y perdías lo que habías escrito.
  const [searchQuery, setSearchQuery] = useState<string>(() => (location.state as { search?: string })?.search ?? '');
  // Texto que se ve en el cuadro del buscador. Va aparte de searchQuery (el
  // filtro que reciben los directorios): al escribir "m" el buscador salta al
  // directorio de música y searchQuery se vacía a propósito para no filtrar
  // con el nombre del oficio, pero el cuadro NO debe vaciarse — antes lo
  // mostraba vacío y la letra tecleada desaparecía (reportado 9 nov 2026).
  const [searchText, setSearchText] = useState<string>(() => (location.state as { search?: string })?.search ?? '');
  const [showWizard, setShowWizard] = useState(false);
  const isMobile = useIsMobile();
  const { user, loading } = useAuth();
  // Apunta al padrino del enlace de invitación (?ref=) una vez, ya con sesión.
  useEffect(() => { if (user) registrarPadrinoPendiente(user).catch(() => {}); }, [user?.id]);
  const { role: profileRole, loading: profileLoading, oculta_por_pago: ocultaPorPago, zone: profileZone, refresh: refrescarPerfil } = useProfile();
  useComprasApple(user?.id, refrescarPerfil);
  // Alta de pago (22 dic 2026, Daniel): si no pagan, no siguen. El asistente, con los planes,
  // se queda puesto hasta que hay plan. Quien ya tuvo plan y canceló sí entra al panel (tiene
  // conversaciones y facturas); su ficha sigue oculta. Si la consulta falla no se cierra el paso.
  const [tuvoPlan, setTuvoPlan] = useState<boolean | null>(null);
  useEffect(() => {
    if (!ocultaPorPago) return;
    let vivo = true;
    leerMiSuscripcion().then(s => { if (vivo) setTuvoPlan(!!s?.estado); }).catch(() => { if (vivo) setTuvoPlan(true); });
    return () => { vivo = false; };
  }, [ocultaPorPago]);
  // Se lee al entrar: Mi plan quita ?pago= de la dirección. Recién pagado, Stripe tarda unos
  // segundos en avisar y no se le pueden volver a enseñar los planes.
  const [vueltaPago] = useState(() => new URLSearchParams(location.search).get('pago'));
  // En la app no hay pago: el asistente no puede quedarse puesto esperando uno.
  const altaSinPagar = !isNative && !!ocultaPorPago && tuvoPlan === false && vueltaPago !== 'ok';
  const verAsistente = altaSinPagar || (showWizard && !(ocultaPorPago && vueltaPago === 'ok'));

  // En la app, los avisos se piden solos al terminar el alta (25 dic 2026): antes
  // había que encenderlos en Ajustes y no lo hacía nadie. La espera deja que el
  // asistente se abra primero, si toca.
  useEffect(() => {
    if (!isNative || !user?.id || verAsistente) return;
    const t = setTimeout(() => { void import('@/lib/pushNative').then(m => m.activarAvisosAlEntrar(user.id)).catch(() => {}); }, 2500);
    return () => clearTimeout(t);
  }, [user?.id, verAsistente]);

  // Antes usábamos key={activeView} en el contenedor de la vista para
  // disparar la animación de entrada — pero eso fuerza a React a DESMONTAR
  // y volver a montar todo el subárbol en cada cambio (incluye el import()
  // lazy si la vista no estaba ya cargada), lo que en móvil se percibe como
  // un parpadeo/pantalla en blanco entre secciones. Retriggeamos la misma
  // animación CSS a mano (quitar y reponer la clase en el frame siguiente)
  // para tener el mismo fade de entrada sin destruir el DOM.
  const viewContentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // En nativo, NativeStackTransition (Task 5) ya anima la transición
    // completa (slide horizontal + opacity, ver ese componente) — si además
    // se dispara este fade+translateY CSS, ambas animaciones se solapan y
    // el resultado es un jank visual (opacidad compuesta dos veces, mezcla
    // de movimiento vertical con horizontal). Solo aplica en web.
    if (isNative) return;
    const el = viewContentRef.current;
    if (!el) return;
    el.style.animation = 'none';
    void el.offsetHeight; // fuerza reflow — sin esto el navegador no "ve" el reset
    // "backwards" y no "both": al terminar no puede quedar un transform puesto,
    // o los paneles fixed de la vista se abren dentro de ella y por debajo de
    // la barra inferior (pasó con "¿Qué quieres publicar?", 13 dic 2026).
    el.style.animation = 'viewEnter 0.22s cubic-bezier(0.22,1,0.36,1) backwards';
  }, [activeView]);

  useEffect(() => {
    // Quien llega desde un aviso de chat ("X ha dicho que sí", ?con=) viene a
    // hablar: el asistente de alta le tapaba la conversación (17 oct 2026). No
    // se marca como hecho, así que sale en la siguiente visita normal.
    const params = new URLSearchParams(location.search);
    // Un particular (cuenta creada por su solicitud, sin oficio) no viene a
    // darse de alta: viene a sus conversaciones, y el asistente se las tapaba.
    const vieneDeChat = params.has('con') || user?.user_metadata?.particular === 'true';
    // ?completar=1 viene del correo de "cuenta activada": abre el asistente de datos
    // obligatorios aunque este aparato ya lo tenga marcado como visto. WizardGate lo
    // cierra solo si el perfil ya está completo.
    const pideCompletar = params.get('completar') === '1';
    if (user && !vieneDeChat && (pideCompletar || !localStorage.getItem(`xpeak_onboarded_${user.id}`))) {
      setShowWizard(true);
    }
  }, [user]);

  // Un profesional sin ciudad la elige sí o sí (25 dic 2026, Daniel), aunque este aparato
  // ya diera el asistente por visto. Quien viene a una conversación sigue sin interrumpirse.
  useEffect(() => {
    if (!user || profileLoading || !profileRole || ['pending', 'empresario'].includes(profileRole) || ciudadReal(profileZone)) return;
    if (new URLSearchParams(location.search).has('con') || user.user_metadata?.particular === 'true') return;
    setShowWizard(true);
  }, [user, profileLoading, profileRole, profileZone]); // eslint-disable-line react-hooks/exhaustive-deps

  // Vista inicial según el ROL del usuario (no siempre 'dj'): un camarero debe
  // ver su listado, no el de DJs. Solo ajusta si el usuario no eligió otra vista
  // ni viene de un enlace con vista específica.
  const viewAdjusted = useRef(false);
  // Medición del "rebote" de Mi plan (18 dic 2026): un profesional gratuito pulsaba
  // "Contestar con un plan" y 2-7 s después volvía a Flash Booking sin haber tocado
  // nada registrado. Se anota SOLO cuando se sale de Mi plan en menos de 20 s: a dónde
  // va y por qué vía (toque en el panel, botón atrás, enlace/URL o ninguna = solo).
  const viaCambio = useRef('auto');
  const vistaAnterior = useRef<{ v: string; t: number }>({ v: '', t: Date.now() });
  const urlAplicada = useRef<string | null>(null);
  useEffect(() => {
    // 'pending' (registro sin pasar por el wizard de rol) ya NO se ignora.
    // Antes se salía aquí sin ajustar nada y activeView se quedaba en su valor
    // inicial —'dj'—, así que un grupo musical, una azafata o cualquiera que no
    // terminase el wizard aterrizaba en el directorio de DJs y parecía que el
    // sistema le había asignado ese rol.
    // Hasta que el perfil carga, useProfile da el rol por defecto ('dj'): si se
    // aplicara ya, la vista inicial se fijaría con un rol que no es el suyo.
    if (profileLoading || !profileRole) return;
    if (viewAdjusted.current) {
      // Pulsar una notificación de la campana (navigate('/dashboard?view=...'))
      // estando ya dentro del panel no cambiaba de sección: este efecto salía
      // aquí siempre. El aviso "X se ha apuntado" no llevaba a ningún sitio
      // (13 oct 2026). Un ?view= nuevo se aplica una vez por navegación.
      const destino = new URLSearchParams(location.search).get('view');
      if (destino && urlAplicada.current !== location.key) {
        viaCambio.current = 'url';
        setActiveView(destino);
        try { localStorage.setItem('xpeak_view', destino); } catch { /* sin almacenamiento */ }
      }
      urlAplicada.current = location.key;
      return;
    }
    setActiveView(resolverVistaInicial({
      stateView: (location.state as { view?: string })?.view,
      queryView: new URLSearchParams(location.search).get('view'),
      guardada: (() => { try { return localStorage.getItem('xpeak_view'); } catch { return null; } })(),
      rol: profileRole,
      particular: user?.user_metadata?.particular === 'true',
    }));
    viewAdjusted.current = true;
    urlAplicada.current = location.key;
  }, [profileRole, profileLoading, location]);

  // Al abrir Flash Booking, el empresario ve las respuestas recibidas: el globo
  // se apaga (antes se quedaba encendido para siempre, 13 oct 2026).
  useEffect(() => {
    if (activeView === 'flashbooking' && profileRole === 'empresario' && user?.id) {
      void marcarFlashVisto(user.id);
    }
  }, [activeView, profileRole, user?.id]);

  useEffect(() => {
    if (!selectedProfile) return;
    window.history.pushState({ profileOpen: true }, '');
    const onPop = () => setSelectedProfileRaw(null);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [selectedProfile]);

  // Entrar en una categoría (ej. Explorar -> DJs) no dejaba rastro en el
  // historial del navegador: al pulsar "atrás" no había nada que deshacer
  // dentro del panel, así que saltaba directo a la página anterior a
  // Explorar (la landing). pushState aquí crea esa entrada; popstate deshace
  // volviendo a 'explorar' sin tocar handleViewChange (que sí debe seguir
  // registrando historial en la próxima navegación hacia adelante).
  const viewForPopRef = useRef(activeView);
  viewForPopRef.current = activeView;
  // Última pantalla principal (de la barra inferior) antes de la actual: volver
  // desde Ajustes lleva a Perfil, no siempre a Inicio (15 oct 2026).
  const vistaPreviaRef = useRef(activeView);
  const raizAnteriorRef = useRef('explorar');
  useEffect(() => {
    const previa = vistaPreviaRef.current;
    if (previa !== activeView && ROOT_VIEWS.has(previa)) raizAnteriorRef.current = previa;
    vistaPreviaRef.current = activeView;
  }, [activeView]);
  useEffect(() => {
    const previa = vistaAnterior.current;
    if (previa.v === 'subscription' && previa.v !== activeView) {
      const ms = Date.now() - previa.t;
      if (ms < 20000) {
        try { track('plan_base_salto', { a: vistaSegura(activeView), ms, via: viaCambio.current }); } catch { /* la analítica nunca bloquea */ }
      }
    }
    // Carga del documento (no cambio dentro del panel): distingue una recarga completa
    // (enlace <a href>, reload, atrás del navegador) de un cambio de vista sin recarga.
    if (previa.v === '' && (activeView === 'subscription' || activeView === 'flashbooking')) {
      try {
        const nav = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type ?? '-';
        track('plan_base_entrada', { v: vistaSegura(activeView), nav, ref: document.referrer ? 'si' : 'no' });
      } catch { /* la analítica nunca bloquea */ }
    }
    if (previa.v !== activeView) vistaAnterior.current = { v: activeView, t: Date.now() };
    viaCambio.current = 'auto';
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeView]);
  useEffect(() => {
    if (HOME_VIEWS.has(activeView)) return;
    window.history.pushState({ dashboardView: activeView }, '');
    const onPop = () => {
      const actual = viewForPopRef.current;
      if (HOME_VIEWS.has(actual)) return;
      // Desde Flash o Chat se vuelve a Inicio; desde una secundaria, a la
      // pantalla principal de la que se vino.
      const destino = ROOT_VIEWS.has(actual) ? 'explorar' : raizAnteriorRef.current;
      viaCambio.current = 'atras';
      setActiveView(destino === actual ? 'explorar' : destino);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeView]);

  useEffect(() => {
    if (!loading && !user) {
      // Volver aquí tras entrar: el correo de "cuenta activada" enlaza a
      // /dashboard?completar=1 y sin esto se perdía el destino (21 oct 2026).
      const destino = location.pathname + location.search;
      navigate(destino && destino !== '/dashboard' ? `/auth?mode=login&redirect=${encodeURIComponent(destino)}` : '/auth', { replace: true });
    }
  }, [loading, user, navigate]);

  // keepSearch: la navegación disparada por handleSearch necesita que el
  // término sobreviva al cambio de vista para que el directorio de destino
  // pueda filtrar con él — de lo contrario este mismo setSearchQuery('')
  // borraba la búsqueda un instante antes de que se usara.
  // Dirección del slide nativo (ver NativeStackTransition, solo tiene efecto
  // visual dentro de Capacitor). 'explorar' y 'profile' se tratan como "home"
  // del stack — cualquier otra vista es un nivel hacia adelante, y volver a
  // home es "back".
  const [navDirection, setNavDirection] = useState<'forward' | 'back'>('forward');

  const handleViewChange = (view: string, keepSearch = false) => {
    setNavDirection(HOME_VIEWS.has(view) ? 'back' : 'forward');
    viaCambio.current = 'toque';
    setActiveView(view);
    localStorage.setItem('xpeak_view', view);
    // ?view= y location.state tienen prioridad sobre la vista guardada al cargar
    // (ver resolverVistaInicial) y sobreviven a la recarga: sin limpiarlos aquí,
    // entrar una vez por un enlace a Flash Booking dejaba la URL fija en
    // ?view=flashbooking y cada recarga devolvía ahí aunque estuvieras en otra sección.
    if (location.search || location.state) navigate('/dashboard', { replace: true });
    if (isMobile) setSidebarOpen(false);
    if (!keepSearch) { setSearchQuery(''); setSearchText(''); }
  };

  const nav = (view: string) => handleViewChange(view);

  // FlashBookingWallView abre en la pestaña "oferta" por defecto y solo lee
  // "solicitudes" vía ?tab= en location.search (mismo mecanismo que usa el
  // botón del email "Nueva solicitud Flash Booking") — handleViewChange solo
  // cambia el state interno activeView, no toca la URL, así que sin este
  // navigate() el aviso "solicitud recibida hoy" abriría Flash Booking en la
  // pestaña equivocada.
  const goToSolicitudesFlashBooking = () => {
    handleViewChange('flashbooking');
    navigate('/dashboard?view=flashbooking&tab=solicitudes', { replace: true });
  };

  // Sin ?tab= Flash Booking abre en "Ofertas para ti" (la pestaña demanda).
  const goToOfertasFlashBooking = () => {
    handleViewChange('flashbooking');
    navigate('/dashboard?view=flashbooking', { replace: true });
  };

  // "Reseñas" (barra lateral, banner de pendientes y consejos) lleva a su propia
  // pantalla: valorar lo pendiente y ver lo que dicen de ti. Antes caía en
  // Flash Booking → Solicitudes o Empresario → Historial según el rol y, sin
  // nada pendiente, no enseñaba ninguna reseña (19 oct 2026). Los enlaces de
  // email con ?valorar=1 siguen abriendo directamente el formulario en esas pestañas.
  const goToPendingReviews = () => handleViewChange('resenas');

  // Swipe-back desde el borde izquierdo (solo iOS nativo, ver useSwipeBack):
  // vuelve al "home" del stack, igual que el back gesture nativo. Reutiliza
  // HOME_VIEWS (ya definido arriba para NativeStackTransition) para no
  // duplicar el criterio de qué vistas cuentan como home.
  useSwipeBack(() => {
    if (!HOME_VIEWS.has(activeView)) {
      handleViewChange('explorar');
    }
  });

  // Todas las vistas que son un directorio de profesionales (todos los case
  // del switch de abajo salvo explorar/settings/messages/etc, que no lo son).
  // Estaba incompleto: faltaban mago, bailarin, humorista, monologo, animador,
  // speaker, photo-booth, grupo-musical y tecnico. Con la lista corta, quien
  // ya estaba en, por ejemplo, Técnico y buscaba un nombre propio (sin
  // oficio reconocible) se consideraba "fuera de un directorio" y saltaba a
  // 'explorar' en vez de quedarse filtrando donde ya estaba.
  const directoryViews = new Set([
    'dj', 'staff', 'azafata', 'event_manager', 'makeup', 'peluqueria', 'media',
    'ambassador', 'vestuario', 'design', 'promotor', 'camarero', 'catering',
    'mago', 'bailarin', 'humorista', 'monologo', 'animador', 'speaker',
    'photo-booth', 'food-truck', 'disco-movil', 'grupo-musical', 'tecnico', 'alquiler', 'limpieza', 'navidad', 'emergentes', 'local_eventos',
  ]);

  const busquedaTimer = useRef<number>();
  const handleSearch = (q: string) => {
    const destino = resolverDestinoBusqueda(q, activeView, directoryViews);
    // Si el término resolvió un oficio y saltamos a su directorio (destino),
    // NO se reutiliza también como filtro de texto ahí dentro: DirectoryView
    // filtra por nombre/bio/zona, y un profesional real puede no tener la
    // palabra del oficio en ningún campo — "mago" acertaba la categoría y acto
    // seguido la vaciaba con su propio término (bug real, 12 sep 2026).
    setSearchText(q);
    if (busquedaTimer.current) window.clearTimeout(busquedaTimer.current);
    if (!destino) { setSearchQuery(q); return; }
    // El salto a otro oficio espera a que se deje de teclear: mientras se escribe
    // "Barcelona", "bar" coincide con "barra" (Staff) y arrastraba la búsqueda
    // a esa categoría. Si se sigue escribiendo, este salto se cancela.
    busquedaTimer.current = window.setTimeout(() => {
      setSearchQuery('');
      handleViewChange(destino, true);
    }, 450);
  };
  useEffect(() => () => { if (busquedaTimer.current) window.clearTimeout(busquedaTimer.current); }, []);

  const handleMessage = (userId: string, name: string) => {
    if (userId === user?.id) {
      toast.info('Esta es tu propia ficha. Los mensajes son para hablar con otros usuarios.');
      return;
    }
    setMessagesTarget({ userId, name });
    handleViewChange('messages');
  };

  const renderView = () => {
    switch (activeView) {
      case 'explorar': return <ExplorarView onNavigate={nav} />;
      case 'dj': return <DJView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      // 'camarero' es alias de 'staff' (ROLE_ALIASES). Sin este case caía en el
      // default y a un camarero se le abría la vista de DJs como pantalla de
      // inicio: exactamente el rol que estamos a punto de captar en escuelas.
      case 'camarero':
      case 'staff': return <StaffView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'azafata': return <AzafataView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'event_manager': return <EventManagerView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'makeup': return <MakeupView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'peluqueria': return <PeluqueriaView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'media': return <MediaView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'ambassador': return <AmbassadorView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'vestuario': return <VestuarioView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'design': return <DesignView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'promotor': return <PromotorView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'catering':  return <CateringView  onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'mago':      return <MagoView      onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'bailarin':  return <BailarinView  onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'humorista': return <HumoristaView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'monologo':  return <MonologoView  onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'animador':  return <AnimadorView  onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'speaker':   return <SpeakerView   onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'photo-booth': return <PhotoBoothView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'food-truck': return <FoodTruckView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'disco-movil': return <DiscoMovilView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'grupo-musical': return <GrupoMusicalView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'emergentes': return <EmergentesView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'tecnico':   return <TecnicoView   onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'alquiler':  return <AlquilerView  onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'navidad':   return <NavidadView   onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'limpieza':  return <LimpiezaView  onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'local_eventos': return <LocalEventosView onNavigate={nav} onMessage={handleMessage} searchQuery={searchQuery} onViewProfile={setSelectedProfile} />;
      case 'settings': return <SettingsView onNavigate={nav} />;
      case 'subscription': return <SubscriptionView />;
      case 'movimiento': return <MovimientoView />;
      // Páginas legales/soporte como pantallas internas: mismo texto que las
      // rutas web /privacidad, /terminos, etc. (que se mantienen intactas),
      // aquí dentro del shell del dashboard para quien navega sin salir de
      // la app (útil especialmente en la app nativa iOS).
      case 'legal-privacidad': return <LegalView document="privacidad" />;
      case 'legal-terminos': return <LegalView document="terminos" />;
      case 'legal-cookies': return <LegalView document="cookies" />;
      case 'legal-eliminar-cuenta': return <LegalView document="eliminar-cuenta" />;
      case 'legal-soporte': return <LegalView document="soporte" />;
      case 'empresario': return <EmpresarioView onMessage={handleMessage} onNavigate={nav} />;
      case 'messages': return <MessagesView initialUserId={messagesTarget?.userId} initialName={messagesTarget?.name} />;
      case 'feed': return <ComunicadosView onNavigate={handleViewChange} onMessage={handleMessage} filtroInicial="siguiendo" />;
      case 'comunidad': return <ComunicadosView onNavigate={handleViewChange} onMessage={handleMessage} filtroInicial="comunidad" />;
      case 'calendar':   return <CalendarView />;
      case 'contracts':  return <ContractView />;
      case 'profile': return <><PerfilTabs active="profile" onNavigate={handleViewChange} esEmpresario={profileRole === 'empresario'} /><ProfileView onNavigate={nav} /></>;
      // El empresario no tiene ficha pública (30 sep 2026): los enlaces viejos a 'ficha' le llevan a Mis datos.
      case 'ficha':   return profileRole === 'empresario'
        ? <ProfileView onNavigate={nav} />
        : <><PerfilTabs active="ficha" onNavigate={handleViewChange} /><FichaView onNavigate={handleViewChange} /></>;
      case 'mapa': return <MapaView />;
      case 'flashbooking':
      case 'flash': return <FlashBookingWallView onMessage={handleMessage} />;
      case 'organizadores': return <OrganizadoresView onVerOfertas={goToOfertasFlashBooking} />;
      case 'topweekend': return <TopWeekendView />;
      case 'stats': return <StatsView onNavigate={nav} />;
      case 'agency': return <AgencyView />;
      case 'resources': return <ResourcesView />;
      case 'ultradj': return import.meta.env.DEV ? <UltraDJView /> : null; // PROTOTIPO Gold: solo en desarrollo
      case 'directo': return <DirectoView />;
      case 'comunicados': return <ComunicadosView onNavigate={handleViewChange} onMessage={handleMessage} />;
      case 'resenas': return <ResenasView />;
      case 'admin': return (
        <AdminGuard>
          <AdminView onNavigate={nav} />
        </AdminGuard>
      );
      // Un rol desconocido o sin definir NO debe caer en el directorio de DJs:
      // era la causa de que perfiles nuevos "aparecieran como DJ". Se le manda
      // a completar su perfil, que es lo que de verdad le falta.
      default: return <ProfileView onNavigate={nav} />;
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center" style={{ background: '#f5f4f0' }}>
        <div className="text-xs text-muted-foreground animate-pulse">Cargando...</div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <>
    <Helmet>
      <title>Dashboard | XPEAK</title>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
    <WizardGate showWizard={showWizard} setShowWizard={setShowWizard} sinPagar={!isNative && !!ocultaPorPago && tuvoPlan !== true} />
    {/* h-screen es 100vh, que en Chrome Android mide la ventana CON la barra de
        URL oculta — siempre más alto que el espacio visible real. Con el
        overflow-hidden de este contenedor, el layout acababa midiendo más que
        la pantalla: la topbar sticky quedaba parcialmente bajo la barra de URL
        y la bottom nav bajo la barra de gestos (ambas se veían cortadas).
        100dvh sigue el viewport visible, así que nada se sale. Se deja 100vh
        antes como respaldo para navegadores sin soporte de dvh. */}
    <div data-app="dashboard" className="flex w-screen overflow-hidden grain-overlay dvh-screen" style={{ background: '#f5f4f0' }}>
      <Suspense fallback={null}><AmbientBackground /></Suspense>
      <FuegosArtificiales />

      {isMobile && (
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          {/* Este es el menú que se ve en el móvil. El relleno deja libres las
              franjas del reloj y de la rayita; la X (absoluta) baja aparte. */}
          <SheetContent side="left" className="p-0 w-[272px] max-w-[85vw] border-r-0 [&>button]:top-[calc(env(safe-area-inset-top)+1rem)]"
            style={{ background: '#ffffff', paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
            {/* Radix exige un título accesible en todo DialogContent/SheetContent
                para lectores de pantalla; el sidebar ya muestra "XPEAK" visualmente,
                así que el título solo hace falta para accesibilidad, no visible. */}
            <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
            <SheetDescription className="sr-only">Accede a las secciones del panel: inicio, directorio, mensajes, perfil y ajustes.</SheetDescription>
            <DashboardSidebar activeView={activeView} onViewChange={handleViewChange} onGoToReviews={goToPendingReviews} forceExpanded />
          </SheetContent>
        </Sheet>
      )}

      {/* SidebarProvider debe envolver sidebar + main juntos (así calcula bien
          su CSS de layout, ver ui/sidebar.tsx) — por eso engloba también el
          <main>, no solo el <Sidebar>. En móvil el sidebar vive aparte en el
          Sheet de arriba, así que aquí solo se activa el colapso real en desktop.
          Arranca plegado (icon-rail) a propósito y en cada carga: se abre solo
          con el botón del borde y esa apertura no se persiste entre visitas
          (ver ui/sidebar.tsx). */}
      <SidebarProvider defaultOpen={false} style={{ minHeight: 0, height: '100%' }} className="flex-1 min-w-0">
        {!isMobile && (
          <DashboardSidebarInner activeView={activeView} onViewChange={handleViewChange} onGoToReviews={goToPendingReviews} />
        )}

        <main
          className="clay-fondo flex-1 flex flex-col overflow-y-auto overflow-x-hidden relative min-w-0 no-scrollbar"
          style={{ transition: 'width 300ms cubic-bezier(0.32,0.72,0,1)' }}
        >
          {user?.id && profileRole && profileRole !== 'empresario' && profileRole !== 'particular' && <AvisoOyentes userId={user.id} />}
          <DashboardTopbar onMenuToggle={() => setSidebarOpen(true)} isMobile={isMobile} onSearch={handleSearch} searchQuery={searchText} onHome={() => handleViewChange('dj')} userId={user?.id} isEmpresario={profileRole === 'empresario'} onViewChange={handleViewChange}
            // Las secundarias guardan una entrada en el historial (ver el
            // pushState de arriba): volver es deshacerla, igual que el gesto
            // o el botón atrás de Android.
            onBack={!ROOT_VIEWS.has(activeView) ? () => window.history.back() : undefined} />
          {/* Franjas y avisos del panel. Con una conversación abierta en el
              móvil se esconden (index.css, data-chat-abierto): en diciembre la
              de Navidad y los avisos apilados empujaban la caja de escribir
              fuera de la pantalla en un iPhone SE (9 dic 2026). */}
          <div data-avisos-panel className="flex flex-col shrink-0">
          <HalloweenPanel isEmpresario={profileRole === 'empresario'} onViewChange={handleViewChange} />
          {movemberActivo() && <MovemberFranja />}
          {dia25nActivo() && <Franja25N />}
          {navidadActiva() && <FranjaNavidad esOrganizador={profileRole === 'empresario'} onAccion={profileRole === 'empresario' ? goToOfertasFlashBooking : () => handleViewChange('profile')} />}
          <NuevaOfertaBanner userId={user?.id} isEmpresario={profileRole === 'empresario'} oculto={activeView === 'flashbooking'} onVer={d => (d === 'solicitudes' ? goToSolicitudesFlashBooking() : goToOfertasFlashBooking())} />
          {/* Recién pagado, Stripe tarda unos segundos: no se le dice que su ficha no se ve. */}
          {!(ocultaPorPago && vueltaPago === 'ok') && <ProfileIncompleteBanner onNavigate={handleViewChange} activeView={activeView} />}
          <BannerPlanes onVer={() => handleViewChange('subscription')} activeView={activeView} />
          <PendingReviewsBanner onGoToReviews={goToPendingReviews} />
          <MarketingConsentBanner />
          <RecentBusinessViewLine />
          <TodaysRequestsLine onNavigate={goToSolicitudesFlashBooking} />
          </div>
          {/* Comunicados XPEAK: en la portada del panel. Explorar y Feed, y 'empresario'
              porque los organizadores aterrizan ahí (SIN_EXPLORAR) y nunca pasan por Explorar. */}
          {(activeView === 'explorar' || activeView === 'empresario') && <ComunicadosCarrusel />}
          <div className={`p-3 md:p-6 flex-1 md:pb-6 ${isMobile ? 'pb-[calc(var(--mobile-nav-space)+1.5rem)]' : 'pb-6'}`}
            ref={viewContentRef}>
            <Suspense fallback={<div className="flex items-center justify-center py-20"><div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#D4AF37', borderTopColor: 'transparent' }} /></div>}>
              <NativeStackTransition activeKey={activeView} direction={navDirection}>
                {renderView()}
              </NativeStackTransition>
            </Suspense>
          </div>
        </main>
      </SidebarProvider>

      {isMobile && (
        <MobileBottomNav
          activeView={activeView}
          onViewChange={handleViewChange}
          onMenuToggle={() => setSidebarOpen(true)}
        />
      )}

      <Suspense fallback={null}>
        {!verAsistente && <OnboardingTour onNavigate={handleViewChange} oculto={activeView === 'messages'} />}
        {!verAsistente && <ConsejosPanel isMobile={isMobile} onNavigate={handleViewChange} onGoToReviews={goToPendingReviews} />}
        {activeView !== 'messages' && activeView !== 'admin' && <div className="hidden sm:block"><SupportChat /></div>}
        {user && !verAsistente && <FeedbackWebCard rol={profileRole} oculto={activeView === 'messages'} />}
        {verAsistente && (
          <WizardMount
            pagoCancelado={vueltaPago === 'cancelado'}
            onClose={() => { setShowWizard(false); askForPush('alta'); }}
            onNavigate={handleViewChange}
          />
        )}
      </Suspense>
      {user && <PushAskCard userId={user.id} />}
      {user && <AppIconBadge userId={user.id} isEmpresario={profileRole === 'empresario'} />}

      {/* AnimatePresence aquí, no dentro de ProfessionalProfilePage: el exit de
          framer-motion solo se reproduce si el componente que lo declara sigue
          montado un instante más — si el padre lo desmonta de golpe (como hacía
          antes este `{selectedProfile && ...}` fuera de cualquier AnimatePresence),
          la animación de cierre nunca llega a verse. */}
      <AnimatePresence>
        {selectedProfile && (
          <Suspense fallback={null}>
            <ProfessionalProfilePage
              profile={selectedProfile}
              abrirEn={seccionPerfil}
              onClose={() => setSelectedProfile(null)}
              onMessage={handleMessage}
            />
          </Suspense>
        )}
      </AnimatePresence>
    </div>
    </>
  );
};

// El provider va POR ENCIMA del panel: el cuerpo de DashboardPanel lee
// useProfile() (rol para la vista inicial, avisos de empresario, rol en
// analítica). Pintado dentro de su propio JSX, como estuvo hasta el 17 nov
// 2026, esas lecturas recibían el valor por defecto del contexto ('dj',
// loading: true) en vez del perfil real.
const Dashboard = () => (
  <ProfileProvider>
    <DashboardPanel />
  </ProfileProvider>
);

export default Dashboard;
