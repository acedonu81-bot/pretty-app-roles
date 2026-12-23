import {
  LayoutGrid, Home, Search, MessageSquare, Megaphone, Settings,
  BarChart3, FileText, CalendarDays, Sparkles, Rss, Newspaper,
  ChevronDown, ChevronLeft, ChevronRight, Plus, User, Briefcase, Building2, Shield, ThumbsUp, Crown, Radio, Disc3,
  type LucideIcon,
} from 'lucide-react';
import { cobrosActivos } from '@/lib/pagos';
import GeometricAvatar from './GeometricAvatar';
import { useProfile } from '@/hooks/useProfile';
import { useDirectoAhora } from '@/hooks/useDirectoAhora';
import { useAuth } from '@/hooks/useAuth';
import { useIsAdmin } from '@/hooks/useIsAdmin';
import { useEffect, useState, useRef } from 'react';
import { useDashboardBadges } from '@/hooks/useDashboardBadges';
import { concursoActivo } from '@/lib/concursoMadrid';
import { halloweenActivo } from '@/lib/halloween';
import { movemberActivo } from '@/lib/movember';
import { dia25nActivo } from '@/lib/dia25n';
import { navidadActiva } from '@/lib/navidad';
import { Estrella } from '@/components/navidad/Navidad';
import { Lazo } from '@/components/dia25n/Dia25N';
import { Bigote } from '@/components/movember/Movember';
import { SombreroBruja } from '@/components/halloween/HalloweenHero';
import { useAdminActivityAlert } from '@/hooks/useAdminActivityAlert';
import { useAvisoCobros } from '@/hooks/useAvisoCobros';
import { useTablonPendientes } from '@/hooks/useTablonPendientes';
import { useAvisoCantera } from '@/hooks/useAvisoCantera';
import BilletesEuro from './BilletesEuro';
import { useTablonNuevos } from '@/hooks/useTablonNuevos';
import { useFeedAlert } from '@/hooks/useFeedAlert';
import { useNovedadesSinLeer } from '@/hooks/useComunicados';
import { useOrganizadoresNuevos } from '@/hooks/useOrganizadoresNuevos';
import { REGIONS, ALL_REGIONS_LABEL, getPresetRegion, setPresetRegion } from '@/lib/regions';
import { toast } from 'sonner';
import {
  Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem,
  SidebarMenuButton, SidebarMenuBadge, SidebarProvider, useSidebar,
} from '@/components/ui/sidebar';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  // El Sheet móvil de Dashboard.tsx reutiliza este mismo componente para no
  // duplicar la navegación — ahí nunca debe colapsar a icon-rail (no hay
  // Sidebar-en-Sheet anidado: el Sheet ya lo pone el padre).
  forceExpanded?: boolean;
  // Mismo destino que ya usa PendingReviewsBanner y el email pedir_valoracion:
  // Flash Booking → Solicitudes (profesional) o Empresario → Historial
  // (organizador). El sidebar necesita navigate() de react-router para fijar
  // ?tab=solicitudes, que no tiene aquí — se recibe ya resuelto desde
  // Dashboard.tsx en vez de duplicar esa lógica.
  onGoToReviews?: () => void;
}

// El directorio ya no usa un color distinto por rol (arcoíris sin
// relación con la marca) — un único acento dorado indica "activo",
// coherente con el resto de XPEAK.
const DIRECTORY_ITEMS: { id: string; label: string }[] = [
  { id: 'grupo-musical', label: 'Grupos Musicales' },
  { id: 'disco-movil', label: 'Disco Móvil' },
  { id: 'dj', label: 'DJs, Artistas & Música en Vivo' },
  { id: 'emergentes', label: 'Cantera XPEAK' },
  { id: 'staff', label: 'Sala & Barra' },
  { id: 'azafata', label: 'Azafatas' },
  { id: 'event_manager', label: 'Coordinación de eventos' },
  { id: 'bailarin', label: 'Instructores & Bailarines' },
  { id: 'makeup', label: 'Maquillaje & Peluquería' },
  { id: 'media', label: 'Media & Contenido' },
  { id: 'photo-booth', label: 'Photo Booth' },
  { id: 'mago', label: 'Magos & Ilusionistas' },
  { id: 'animador', label: 'Payasos, Animadores & Humor' },
  { id: 'catering', label: 'Catering & Chef' },
  { id: 'food-truck', label: 'Food Trucks' },
  { id: 'promotor', label: 'Promotor & RRPP' },
  { id: 'speaker', label: 'Speakers & Presentadores' },
  { id: 'tecnico', label: 'Técnicos de Sonido y Montaje' },
  { id: 'alquiler', label: 'Alquiler de Equipos' },
  { id: 'limpieza', label: 'Servicio de Limpieza' },
  { id: 'navidad', label: 'Especial Navidad' },
  { id: 'local_eventos', label: 'Locales para eventos' },
];
const DIRECTORY_IDS = new Set(DIRECTORY_ITEMS.map(i => i.id));

// Mismos nombres de categoría que la landing y /descubrir. "Staff" y "Sala"
// se han retirado del vocabulario: ambos significan camareros para media
// España, así que "Staff & Promoción" (que son azafatas) y "Gastro & Sala"
// (que sí son camareros) se confundían entre sí. Ahora cada etiqueta nombra
// literalmente a quien contiene.
const DIRECTORY_GROUPS: { label: string; ids: string[] }[] = [
  { label: 'Música', ids: ['dj', 'grupo-musical', 'disco-movil', 'emergentes'] },
  { label: 'Entretenimiento', ids: ['mago', 'animador', 'bailarin', 'navidad'] }, // sube al 2º puesto (4 dic 2026): cumpleaños
  { label: 'Sala, Catering, Locales & Limpieza', ids: ['staff', 'catering', 'food-truck', 'limpieza'] }, // local_eventos fuera (1 dic 2026): los locales van por la colaboración con Komvo
  { label: 'Imagen & Media', ids: ['media', 'photo-booth', 'makeup'] }, // 4 dic 2026: diseño/mapping fuera, maquillaje entra; humor va dentro de Animación
  { label: 'Azafatas & RRPP', ids: ['azafata', 'event_manager', 'promotor', 'speaker'] },
  { label: 'Técnica & Producción', ids: ['tecnico', 'alquiler'] },
];

const ROLE_LABEL: Record<string, string> = { dj: 'DJ', staff: 'Camarero', azafata: 'Azafata', camarero: 'Camarero', makeup: 'Maquillaje', peluqueria: 'Peluquería', media: 'Media', empresario: 'Organizador', event_manager: 'Eventos', rookie: 'Promesa', vestuario: 'Estilista', catering: 'Catering & Chef', 'food-truck': 'Food Truck', 'disco-movil': 'Disco Móvil', promotor: 'Promotor & RRPP', ambassador: 'Embajador', design: 'Diseño', mago: 'Mago & Ilusionista', bailarin: 'Instructor / Bailarín', humorista: 'Humorista & Cómico', monologo: 'Monólogo & Stand-Up', animador: 'Payaso & Animador', speaker: 'Speaker & Presentador', 'photo-booth': 'Photo Booth', 'grupo-musical': 'Grupo Musical', tecnico: 'Técnico de Sonido y Montaje', alquiler: 'Alquiler de Equipos', limpieza: 'Limpieza', navidad: 'Especial Navidad', emergentes: 'DJs Emergentes', local_eventos: 'Locales para eventos' };

const ProfileSwitcher = ({ onViewChange }: { onViewChange: (v: string) => void }) => {
  const { display_name, role, photo_url, allProfiles, switchProfile, maxProfiles, profileId } = useProfile();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Colapsado: solo el avatar, sin dropdown (cambiar de perfil exige contexto
  // de texto que no cabe en el rail de iconos — se expande el sidebar para eso).
  if (collapsed) {
    return (
      <div className="flex justify-center pb-3">
        <div style={role === 'empresario' ? { borderRadius: 9, boxShadow: '0 0 0 2px #D4AF37, 0 0 0 4px rgba(212,175,55,0.2)', display: 'inline-flex' } : { display: 'inline-flex' }}>
          {photo_url && photo_url.trim().length > 5 ? (
            <img src={photo_url} alt={display_name || 'Mi perfil'} width={32} height={32} className="rounded-lg object-cover flex-shrink-0" style={{ width: 32, height: 32 }} />
          ) : (
            <GeometricAvatar role={role as any} seed={(profileId ?? '').charCodeAt(0) || 0} size={32} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative px-3.5 pb-3">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-2xl transition-all"
        style={{ background: '#fff', border: '1px solid rgba(10,9,8,0.08)' }}
      >
        <div style={role === 'empresario' ? { borderRadius: 9, boxShadow: '0 0 0 2px #D4AF37, 0 0 0 4px rgba(212,175,55,0.2)', display: 'inline-flex' } : { display: 'inline-flex' }}>
          {photo_url && photo_url.trim().length > 5 ? (
            <img src={photo_url} alt={display_name || 'Mi perfil'} width={32} height={32} className="rounded-lg object-cover flex-shrink-0" style={{ width: 32, height: 32 }} />
          ) : (
            <GeometricAvatar role={role as any} seed={(profileId ?? '').charCodeAt(0) || 0} size={32} />
          )}
        </div>
        <div className="flex-1 min-w-0 text-left">
          <p className="text-[0.8rem] font-extrabold truncate leading-tight">{display_name || 'Mi perfil'}</p>
          <p className="text-[0.75rem] font-extrabold uppercase tracking-wider mt-0.5" style={{ color: '#B8941E' }}>
            {ROLE_LABEL[role] ?? role}
          </p>
        </div>
        <ChevronDown size={13} style={{ color: 'rgba(10,9,8,0.35)', transform: open ? 'rotate(180deg)' : undefined, transition: 'transform 0.2s' }} />
      </button>

      {open && (
        <div className="absolute left-3.5 right-3.5 top-full mt-2 rounded-2xl overflow-hidden z-50 p-1"
          style={{ background: '#fff', border: '1px solid rgba(10,9,8,0.1)', boxShadow: '0 8px 24px rgba(10,9,8,0.1)' }}>
          {allProfiles.map(p => (
            <button key={p.id} onClick={() => { switchProfile(p.id); setOpen(false); }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-all hover:bg-black/5 rounded-xl"
              style={{ background: p.id === profileId ? 'rgba(212,175,55,0.08)' : undefined }}>
              <div style={p.role === 'empresario' ? { borderRadius: 6, boxShadow: '0 0 0 2px #D4AF37, 0 0 0 4px rgba(212,175,55,0.25)', display: 'inline-flex' } : { display: 'inline-flex' }}>
                {p.photo_url && p.photo_url.trim().length > 5 ? (
                  <img src={p.photo_url} alt={p.display_name} width={24} height={24} className="rounded-lg object-cover flex-shrink-0" style={{ width: 24, height: 24 }} />
                ) : (
                  <GeometricAvatar role={p.role as any} seed={p.id.charCodeAt(0)} size={24} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold truncate">{p.display_name}</p>
                <p className="text-[0.75rem]" style={{ color: 'rgba(10,9,8,0.45)' }}>{ROLE_LABEL[p.role] ?? p.role}</p>
              </div>
              {p.id === profileId && <span className="text-[0.75rem] font-black" style={{ color: '#8A6D0F' }}>●</span>}
            </button>
          ))}
          {allProfiles.length < maxProfiles && (
            <button onClick={() => { setOpen(false); onViewChange('settings'); }}
              className="w-full flex items-center gap-2 px-3 py-2.5 text-xs font-bold transition-all hover:bg-black/5 rounded-xl"
              style={{ color: 'rgba(212,175,55,0.85)' }}>
              <Plus size={13} /> Añadir perfil
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const NavItem = ({ icon: Icon, label, isActive, onClick, badge, badgeColor, iconAlert, alertTono = 'green', iconColor, navId, etiqueta, iconRing, extra }: {
  icon: LucideIcon;
  label: string;
  /** Adorno a la derecha del texto (p. ej. los billetes de un cobro sin ver). */
  extra?: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
  badge?: number;
  badgeColor?: 'gold' | 'blue' | 'green';
  /** Tiñe el icono de verde y lo hace latir: algo reclama atención aquí.
   *  Se ve incluso con el sidebar colapsado a iconos, que es cuando el número
   *  del badge queda oculto. */
  iconAlert?: boolean;
  /** Tono del aviso: verde = pide acción (ofertas, mensajes); azul = informativo (algo nuevo que mirar). */
  alertTono?: 'green' | 'blue';
  /** Color fijo del icono en reposo (no activo, sin iconAlert) — para
   *  diferenciar visualmente un item concreto del resto del sidebar
   *  (ej. Feed en azul) sin afectar a los demás. iconAlert manda si ambos
   *  están presentes. */
  iconColor?: string;
  /** Ancla de la ventana de consejos (ConsejosPanel busca [data-nav]). */
  navId?: string;
  /** Etiqueta azul de aviso junto al nombre (p. ej. "Concurso DJ" en Feed).
   *  Con el sidebar plegado a iconos queda como un punto verde en el icono. */
  etiqueta?: string;
  /** Aro dorado fino alrededor del icono en reposo (p. ej. la corona de Mi plan). */
  iconRing?: boolean;
}) => (
  <SidebarMenuItem>
    <SidebarMenuButton
      data-nav={navId}
      onClick={onClick}
      isActive={isActive}
      tooltip={etiqueta ? `${label} · ${etiqueta} Madrid activo` : label}
      className="h-auto py-2 px-2.5 rounded-[11px] text-[0.82rem]"
      style={{
        fontWeight: isActive ? 700 : 600,
        color: isActive ? '#B8941E' : '#0a0908',
        background: isActive ? 'rgba(212,175,55,0.16)' : 'transparent',
      }}
    >
      {isActive && (
        <span className="absolute rounded-r-[3px] group-data-[collapsible=icon]:hidden" style={{ left: -14, top: '50%', transform: 'translateY(-50%)', width: 3, height: 16, background: 'linear-gradient(180deg,#D4AF37,#B8941E)' }} />
      )}
      <span
        className={`flex-shrink-0 flex items-center justify-center rounded-full${iconAlert ? (alertTono === 'blue' ? ' motion-safe:[animation:avisoParpadeoAzul_1.3s_ease-in-out_infinite]' : ' motion-safe:[animation:ofertaParpadeo_1.3s_ease-in-out_infinite]') : ''}`}
        style={iconAlert
          ? { width: 26, height: 26, margin: -4.5, color: '#fff', background: alertTono === 'blue' ? '#2563EB' : '#16a34a' }
          : iconColor && !isActive
            ? { width: 24, height: 24, margin: -3.5, color: '#fff', background: iconColor }
            : iconRing
              ? { width: 23, height: 23, margin: -3, color: isActive ? '#B8941E' : '#8A6D0F', boxShadow: 'inset 0 0 0 1px #D4AF37' }
              : { width: 17, height: 17, color: isActive ? '#B8941E' : 'rgba(10,9,8,0.55)' }}
      >
        <Icon size={iconAlert ? 15 : (iconColor && !isActive ? 14 : iconRing ? 14 : 17)} strokeWidth={iconColor && !isActive ? 2.5 : 2} />
      </span>
      <span className="flex-1" style={iconAlert ? { color: alertTono === 'blue' ? '#1d4ed8' : '#166534', fontWeight: 800 } : undefined}>{label}</span>
      {extra}
      {etiqueta && (
        <>
          <span className="flex-shrink-0 text-[0.75rem] font-black uppercase tracking-wide px-1.5 py-1 rounded-full leading-none group-data-[collapsible=icon]:hidden"
            style={{ background: '#2563EB', color: '#fff' }}>
            {etiqueta}
          </span>
          {/* Verde de marca (no azul): sobre el icono azul del Feed el punto
              azul no se distinguía con el menú plegado. */}
          <span aria-hidden className="hidden group-data-[collapsible=icon]:block absolute top-0 right-0 w-2.5 h-2.5 rounded-full"
            style={{ background: '#059669', boxShadow: '0 0 0 2px #fff' }} />
        </>
      )}
    </SidebarMenuButton>
    {typeof badge === 'number' && badge > 0 && (
      <SidebarMenuBadge
        className="text-[0.75rem] px-1.5 py-0.5 rounded-full font-black leading-none static ml-auto mr-1 group-data-[collapsible=icon]:hidden"
        style={badgeColor === 'blue'
          ? { background: 'rgba(37,99,235,0.14)', color: '#2563EB' }
          : badgeColor === 'green'
            ? { background: '#15803d', color: '#fff' }
            : { background: 'rgba(212,175,55,0.18)', color: '#8A6D0F' }}
      >
        {badge}
      </SidebarMenuBadge>
    )}
  </SidebarMenuItem>
);

const GroupLabel = ({ children }: { children: React.ReactNode }) => (
  <div className="text-[0.75rem] font-extrabold uppercase tracking-[0.12em] mb-1.5 px-2.5 group-data-[collapsible=icon]:hidden" style={{ color: 'rgba(10,9,8,0.35)' }}>
    {children}
  </div>
);

// Botón fijo que expande/colapsa el rail — deliberadamente NO usa hover para
// disparar el cambio (con ~10 ítems + submenú de 17 roles, un cursor que
// cruza la franja de refilón dispararía el panel sin que el usuario quisiera
// navegar). El clic es siempre intencional.
//
// Con fondo dorado sólido + flecha simple (no el icono "panel" de lucide,
// que se confundía con otros iconos de documento/panel) — el sidebar arranca
// colapsado por defecto, así que este es el único control visible para
// abrirlo y necesita destacar, no camuflarse con el resto de iconos.
const SidebarCollapseToggle = () => {
  const { state, toggleSidebar } = useSidebar();
  const collapsed = state === 'collapsed';
  return (
    <button
      onClick={toggleSidebar}
      aria-label={collapsed ? 'Abrir menú' : 'Cerrar menú'}
      title={collapsed ? 'Abrir menú' : 'Cerrar menú'}
      className="flex-shrink-0 flex items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-95"
      style={{
        width: 26, height: 26,
        background: 'linear-gradient(135deg,#E0BC4B,#B8941E)',
        color: '#1a1208',
        boxShadow: '0 1px 3px rgba(184,148,30,0.35)',
      }}
    >
      {collapsed ? <ChevronRight size={15} strokeWidth={2.75} /> : <ChevronLeft size={15} strokeWidth={2.75} />}
    </button>
  );
};

export const DashboardSidebarInner = ({ activeView, onViewChange, forceExpanded, onGoToReviews }: SidebarProps) => {
  const { role, subscription_tier } = useProfile();
  const { user } = useAuth();
  const { isAdmin } = useIsAdmin();
  // Verde solo si ha entrado algo NUEVO desde el último repaso. Sin número: un
  // contador fijo se convierte en ruido y deja de mirarse.
  const { hayNuevo } = useAdminActivityAlert(isAdmin);
  const { hayCobro } = useAvisoCobros(isAdmin);
  const { avisos: canteraNuevas } = useAvisoCantera(isAdmin);
  const porAprobar = useTablonPendientes(isAdmin);
  const { hayNuevo: hayNuevoFeed } = useFeedAlert(user?.id);
  const hayNovedades = useNovedadesSinLeer();
  const { nuevos: tablonNuevos } = useTablonNuevos(user?.id);
  const organizadoresNuevos = useOrganizadoresNuevos(user?.id, role !== 'empresario' && role !== 'pending');
  const { state, setOpen } = useSidebar();
  const collapsed = state === 'collapsed';
  const isAgency = subscription_tier === 'agency' || subscription_tier === 'elite';
  const isEmpresario = role === 'empresario';
  const { flashBadge, msgBadge, demandaBadge } = useDashboardBadges(user?.id, isEmpresario);
  // Flash Booking se enciende por reservas pendientes Y por ofertas nuevas de
  // organizadores sin ver (antes solo por lo primero, y un profesional no
  // encontró la oferta de Burguerfest, 13 oct 2026).
  const flashTotal = flashBadge + demandaBadge;
  // El directorio arranca siempre cerrado — evita que la lista de 16
  // roles domine la barra; se abre solo si el usuario quiere explorar,
  // o automáticamente si la vista activa ya es una de directorio.
  const [dirOpen, setDirOpen] = useState(() => DIRECTORY_IDS.has(activeView));
  // Dentro del directorio, los roles van agrupados por categoría (mismo
  // naming que la landing) en vez de una lista plana de 15 — el grupo que
  // contiene la vista activa se abre solo.
  const [openGroup, setOpenGroup] = useState<string | null>(
    () => DIRECTORY_GROUPS.find(g => g.ids.includes(activeView))?.label ?? null
  );
  const [selectedRegion, setSelectedRegion] = useState(() => getPresetRegion());
  // Calendario, Contratos, Recursos y Reseñas se usan poco: plegados bajo
  // "Más" para que el menú enseñe primero lo que trae trabajo (Flash,
  // Mensajes, Perfil). Se abre solo si la vista activa es una de ellas, y en
  // el rail de iconos se ven siempre (no hay texto que plegar).
  const TOOL_VIEWS = ['calendar', 'contracts', 'resources', 'resenas'];
  const [toolsOpen, setToolsOpen] = useState(() => TOOL_VIEWS.includes(activeView));
  // Directos: hay alguien emitiendo ahora (consulta real, caduca a su hora de fin).
  const { directos: directosAhora } = useDirectoAhora();
  useEffect(() => { if (TOOL_VIEWS.includes(activeView)) setToolsOpen(true); }, [activeView]);

  useEffect(() => {
    if (DIRECTORY_IDS.has(activeView)) {
      setDirOpen(true);
      setOpenGroup(DIRECTORY_GROUPS.find(g => g.ids.includes(activeView))?.label ?? null);
    }
  }, [activeView]);

  // Sin rol definido, "Inicio" NO puede llevar al directorio de DJs: ese
  // respaldo hacía que un grupo musical (o cualquiera que no terminase el
  // wizard) viera la pantalla de DJs y creyera que se le había asignado ese
  // rol. Sin rol, lo que necesita es completar su perfil.
  //
  // Mismo destino que el aterrizaje tras el login y que "Inicio" en el móvil
  // (resolverVistaInicial en Dashboard.tsx, MobileBottomNav): el mapa de
  // categorías. Aquí seguía llevando al listado del propio oficio, así que a
  // un DJ le abría el directorio de DJs (su competencia) mientras en el
  // móvil el mismo botón abría Explorar. Excepciones, igual que allí: el
  // empresario tiene su panel y rookie/sin rol van a completar el perfil.
  const homeView = !role || role === 'pending' || role === 'rookie' ? 'profile'
    : role === 'empresario' ? 'empresario'
    : 'explorar';
  const directoryItems = DIRECTORY_ITEMS;

  return (
    <Sidebar collapsible={forceExpanded ? 'none' : 'icon'} style={{ '--sidebar-width': '272px' } as React.CSSProperties}>
      <SidebarHeader className="p-0 overflow-hidden" style={{ background: '#faf9f6' }}>
        <div className="w-full px-5 pb-4 flex items-center justify-between group-data-[collapsible=icon]:w-[--sidebar-width-icon] group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:gap-2 group-data-[collapsible=icon]:items-center" style={{ paddingTop: 'max(22px, calc(env(safe-area-inset-top, 0px) + 14px))', borderBottom: '1px solid rgba(10,9,8,0.05)' }}>
          {/* La marca lleva a la landing pública (no a "Inicio" del dashboard):
              tiene información que no vive dentro del panel (categorías, FAQ,
              cómo funciona...). `?stay=1` evita el redirect automático a
              /dashboard que sufre un empresario logueado (ver Landing.tsx) —
              sin eso, pulsar el logo devolvía al mismo sitio sin moverse. */}
          <a href="/?stay=1" className="text-left transition-opacity hover:opacity-70">
            <h2 className="text-[1.3rem] font-black tracking-[0.02em] font-display group-data-[collapsible=icon]:text-[1.1rem]">
              {halloweenActivo() ? (
                <span className="relative inline-block">
                  <SombreroBruja className="absolute -top-[12px] -left-[3px] -rotate-12" />X
                </span>
              ) : movemberActivo() ? (
                <span className="relative inline-block">
                  <Bigote ancho={26} className="absolute left-1/2 -translate-x-1/2 -top-[9px] -rotate-6" />X
                </span>
              ) : dia25nActivo() ? (
                <><Lazo ancho={13} className="inline-block align-[-3px] mr-1.5" />X</>
              ) : navidadActiva() ? (
                <span className="relative inline-block">
                  <Estrella ancho={14} className="absolute left-1/2 -translate-x-1/2 -top-[10px]" />X
                </span>
              ) : 'X'}<span className="text-gradient group-data-[collapsible=icon]:hidden">PEAK</span>
            </h2>
            <p className="text-[0.75rem] mt-1 tracking-[0.14em] uppercase font-extrabold group-data-[collapsible=icon]:hidden" style={{ color: halloweenActivo() ? '#E0650C' : dia25nActivo() ? '#5B2DA8' : navidadActiva() ? '#1E4634' : movemberActivo() ? '#8B6A00' : 'rgba(10,9,8,0.35)' }}>{halloweenActivo() ? 'Semana de Halloween' : dia25nActivo() ? '25N · Contra la violencia de género' : navidadActiva() ? 'Navidad · Nochevieja · Reyes' : movemberActivo() ? 'Movember' : 'España · Directorio Profesional'}</p>
          </a>
          {!forceExpanded && <SidebarCollapseToggle />}
        </div>
        <div className="pt-3">
          <ProfileSwitcher onViewChange={onViewChange} />
        </div>
      </SidebarHeader>

      <SidebarContent className="px-3 pb-4 no-scrollbar gap-0" style={{ background: '#faf9f6' }}>
        {/* PANEL — lo que se usa cada día, siempre visible sin scroll */}
        <div className="mb-1">
          <GroupLabel>Panel</GroupLabel>
          <SidebarMenu>
            <NavItem icon={Home} label="Inicio" isActive={activeView === homeView} onClick={() => onViewChange(homeView)} navId={homeView === 'profile' ? 'inicio' : homeView} />
            <NavItem icon={Megaphone} label="Flash Booking" isActive={activeView === 'flashbooking'} onClick={() => onViewChange('flashbooking')} iconAlert={flashTotal > 0} badge={flashTotal} badgeColor="green" navId="flashbooking" />
            {!isEmpresario && (
              <NavItem icon={Briefcase} label="Organizadores" isActive={activeView === 'organizadores'} onClick={() => onViewChange('organizadores')} iconAlert={organizadoresNuevos > 0} alertTono="blue" badge={organizadoresNuevos} badgeColor="blue" navId="organizadores" />
            )}
            <NavItem icon={MessageSquare} label="Mensajes" isActive={activeView === 'messages'} onClick={() => onViewChange('messages')} iconAlert={msgBadge > 0} navId="messages" />
            <NavItem icon={Newspaper} label="Novedades" isActive={activeView === 'comunicados' || activeView === 'feed' || activeView === 'comunidad'} onClick={() => onViewChange(tablonNuevos > 0 ? 'comunidad' : 'comunicados')} iconAlert={hayNuevoFeed || hayNovedades || tablonNuevos > 0} badge={tablonNuevos > 0 ? tablonNuevos : undefined} badgeColor="green" navId="comunicados" etiqueta={concursoActivo() ? 'Concurso DJ' : undefined} />
            <NavItem icon={Radio} label="En directo" isActive={activeView === 'directo'} onClick={() => onViewChange('directo')} iconAlert={directosAhora.length > 0} badge={directosAhora.length > 1 ? directosAhora.length : undefined} badgeColor="green" navId="directo" />
          </SidebarMenu>
        </div>

        <hr className="my-2.5 mx-1" style={{ border: 'none', borderTop: '1px solid rgba(10,9,8,0.05)' }} />

        {/* DIRECTORIO — colapsado por defecto; dentro, los roles van agrupados
            por categoría (mismo naming que la landing) en vez de una lista
            plana de 15 roles sueltos. Con el rail en icon-only, un clic
            expande el sidebar entero (no tiene sentido navegar 17 roles en
            modo icono). */}
        <div className="mb-1">
          <GroupLabel>Explorar</GroupLabel>
          <SidebarMenu>
            {/* Mapa visual de gremios — es la pantalla de aterrizaje, y desde
                aquí se puede volver a ella en cualquier momento. Va antes que
                el Directorio: quien no sabe navegar necesita ver el mapa, no
                un desplegable de 18 roles. */}
            {/* Si "Inicio" ya lleva al mapa, este botón sería un duplicado
                exacto (mismo destino, los dos encendidos a la vez). */}
            {homeView !== 'explorar' && (
              <NavItem icon={LayoutGrid} label="Explorar categorías" isActive={activeView === 'explorar'} onClick={() => onViewChange('explorar')} navId="explorar" />
            )}
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => {
                  // En modo icono el submenú no se renderiza (17 roles no caben
                  // en una barra de 48px) — sin esto, pulsar aquí colapsado no
                  // hacía nada visible, dando la sensación de que el Directorio
                  // "no sale". Expandir primero, luego abrir el submenú.
                  if (collapsed) setOpen(true);
                  setDirOpen(o => !o);
                }}
                tooltip="Directorio"
                data-nav="directorio"
                className="h-auto py-2 px-2.5 rounded-[11px]"
              >
                <span className="flex-shrink-0 flex items-center justify-center" style={{ width: 17, height: 17, color: 'rgba(10,9,8,0.55)' }}>
                  <Search size={17} />
                </span>
                <span className="flex-1 text-[0.82rem] font-bold truncate">Directorio</span>
                <ChevronDown size={13} className="group-data-[collapsible=icon]:hidden" style={{ color: 'rgba(10,9,8,0.35)', transform: dirOpen ? 'rotate(180deg)' : undefined, transition: 'transform 0.2s', flexShrink: 0 }} />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>

          {dirOpen && !collapsed && (
            <div className="flex flex-col gap-0.5 mt-0.5 ml-[30px] pl-2.5 py-0.5" style={{ borderLeft: '1px solid rgba(10,9,8,0.06)', maxHeight: 380, overflowY: 'auto' }}>
              {/* Comunidad — el 80-90% busca cerca de su zona; preseleccionar
                  aquí evita repetir el filtro dentro de cada vista de rol
                  (el desplegable de DirectoryView respeta este mismo valor). */}
              <select
                value={selectedRegion}
                onChange={e => {
                  const region = e.target.value;
                  setSelectedRegion(region);
                  setPresetRegion(region);
                  toast.success(
                    region === ALL_REGIONS_LABEL
                      ? 'Filtro de comunidad quitado'
                      : `Filtrando por ${region}: se aplica al entrar a un rol`
                  );
                }}
                className="mb-1.5 w-full text-[0.75rem] font-bold rounded-lg px-2 py-1.5 outline-none"
                style={{ background: 'rgba(10,9,8,0.035)', color: 'rgba(10,9,8,0.75)', border: '1px solid rgba(10,9,8,0.08)' }}
              >
                <option value={ALL_REGIONS_LABEL}>Todas las comunidades</option>
                {REGIONS.map(r => <option key={r.label} value={r.label}>{r.label}</option>)}
              </select>

              {DIRECTORY_GROUPS.map(group => {
                const items = directoryItems.filter(i => group.ids.includes(i.id));
                if (items.length === 0) return null;
                const groupHasActive = items.some(i => i.id === activeView);
                const isGroupOpen = openGroup === group.label;
                return (
                  <div key={group.label} className="flex flex-col">
                    <button
                      onClick={() => setOpenGroup(o => (o === group.label ? null : group.label))}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-[9px] text-left text-[0.78rem] transition-all"
                      style={{
                        fontWeight: groupHasActive ? 700 : 600,
                        color: groupHasActive ? '#B8941E' : 'rgba(10,9,8,0.7)',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(10,9,8,0.035)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                    >
                      <span className="flex-1 truncate">{group.label}</span>
                      <ChevronDown size={11} style={{ color: 'rgba(10,9,8,0.35)', transform: isGroupOpen ? 'rotate(180deg)' : undefined, transition: 'transform 0.2s', flexShrink: 0 }} />
                    </button>

                    {isGroupOpen && (
                      <div className="flex flex-col gap-0.5 ml-2.5 pl-2.5" style={{ borderLeft: '1px solid rgba(10,9,8,0.06)' }}>
                        {items.map(item => {
                          const isActive = activeView === item.id;
                          return (
                            <button
                              key={item.id}
                              onClick={() => onViewChange(item.id)}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-[9px] text-left text-[0.78rem] transition-all"
                              style={{
                                fontWeight: isActive ? 700 : 500,
                                color: isActive ? '#B8941E' : 'rgba(10,9,8,0.6)',
                                background: isActive ? 'rgba(212,175,55,0.1)' : 'transparent',
                              }}
                              onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = 'rgba(10,9,8,0.035)'; e.currentTarget.style.color = '#0a0908'; } }}
                              onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(10,9,8,0.6)'; } }}
                            >
                              <span className="rounded-full flex-shrink-0" style={{ width: 6, height: 6, background: '#D4AF37', opacity: isActive ? 1 : 0.5 }} />
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <hr className="my-2.5 mx-1" style={{ border: 'none', borderTop: '1px solid rgba(10,9,8,0.05)' }} />

        {/* MI CUENTA */}
        <div className="mb-1">
          <GroupLabel>Mi cuenta</GroupLabel>
          <SidebarMenu>
            <NavItem icon={User} label="Mi Perfil" isActive={activeView === 'profile' || activeView === 'ficha'} onClick={() => onViewChange('profile')} navId="profile" />
            {isAgency && (
              <NavItem icon={Building2} label="Panel Agencia" isActive={activeView === 'agency'} onClick={() => onViewChange('agency')} />
            )}
            {/* Entrada propia a los planes: antes solo se llegaba por enlaces sueltos
                ("Ver planes") y un profesional no encontraba dónde contratar.
                Solo con los cobros encendidos y para profesionales. */}
            {cobrosActivos() && !isEmpresario && role !== 'particular' && role !== 'pending' && (
              <NavItem icon={Crown} label="Mi plan" isActive={activeView === 'subscription'} onClick={() => onViewChange('subscription')} navId="subscription" iconRing />
            )}
            <NavItem icon={BarChart3} label="Estadísticas" isActive={activeView === 'stats'} onClick={() => onViewChange('stats')} navId="stats" />
          </SidebarMenu>
        </div>

        <hr className="my-2.5 mx-1" style={{ border: 'none', borderTop: '1px solid rgba(10,9,8,0.05)' }} />

        {/* GOLD · UltraDJ (PROTOTIPO: solo se ve en desarrollo y para DJs) */}
        {import.meta.env.DEV && role === 'dj' && (
          <>
            <div className="mb-1">
              <p className="px-2.5 mb-1.5 text-[0.75rem] font-extrabold uppercase tracking-[0.12em] group-data-[collapsible=icon]:hidden" style={{ color: '#B8941E' }}>Gold</p>
              <SidebarMenu>
                <NavItem icon={Disc3} label="UltraDJ" isActive={activeView === 'ultradj'} onClick={() => onViewChange('ultradj')} navId="ultradj" etiqueta="Gold" />
              </SidebarMenu>
            </div>
            <hr className="my-2.5 mx-1" style={{ border: 'none', borderTop: '1px solid rgba(10,9,8,0.05)' }} />
          </>
        )}

        {/* HERRAMIENTAS */}
        <div className="mb-1">
          <button type="button" onClick={() => setToolsOpen(o => !o)} aria-expanded={toolsOpen || collapsed}
            className="w-full flex items-center justify-between px-2.5 mb-1.5 group-data-[collapsible=icon]:hidden">
            <span className="text-[0.75rem] font-extrabold uppercase tracking-[0.12em]" style={{ color: 'rgba(10,9,8,0.45)' }}>Más</span>
            <ChevronDown size={12} style={{ color: 'rgba(10,9,8,0.4)', transform: toolsOpen ? 'rotate(180deg)' : undefined, transition: 'transform 0.2s' }} />
          </button>
          {(toolsOpen || collapsed) && <SidebarMenu>
            <NavItem icon={CalendarDays} label="Calendario" isActive={activeView === 'calendar'} onClick={() => onViewChange('calendar')} navId="calendar" />
            <NavItem icon={FileText} label="Contratos" isActive={activeView === 'contracts'} onClick={() => onViewChange('contracts')} navId="contracts" />
            {/* El panel de Recursos (guías y material por oficio) no aporta al
                organizador: lo pidió el usuario el 19 oct 2026. */}
            {!isEmpresario && (
              <NavItem icon={Sparkles} label="Recursos" isActive={activeView === 'resources'} onClick={() => onViewChange('resources')} navId="resources" />
            )}
            {/* Mismo destino que el banner "colaboraciones pendientes de
                valorar" — acceso siempre visible, no solo cuando hay pendientes,
                para quien no vio la notificación o el banner y quiere entrar
                a valorar o revisar sus reseñas por su cuenta (pedido por el
                usuario el 5 oct 2026). Sin onGoToReviews cae a la pantalla
                'resenas' (19 oct 2026: antes caía en 'resources'). */}
            <NavItem icon={ThumbsUp} label="Reseñas" isActive={activeView === 'resenas'} onClick={() => (onGoToReviews ?? (() => onViewChange('resenas')))()} navId="resenas" />
          </SidebarMenu>}
        </div>

        <hr className="my-2.5 mx-1" style={{ border: 'none', borderTop: '1px solid rgba(10,9,8,0.05)' }} />

        <div className="mb-1">
          <SidebarMenu>
            <NavItem icon={Settings} label="Ajustes" isActive={activeView === 'settings'} onClick={() => onViewChange('settings')} navId="settings" />
            {isAdmin && (
              <NavItem
                icon={Shield}
                label="Panel Admin"
                isActive={activeView === 'admin'}
                onClick={() => onViewChange('admin')}
                iconAlert={hayNuevo || canteraNuevas.length > 0 || porAprobar > 0}
                extra={(hayCobro || porAprobar > 0) ? (
                  <>
                    {porAprobar > 0 && <span className="ml-auto rounded-full px-1.5 text-[11px] font-extrabold text-white" style={{ background: '#059669' }} title="Anuncios del tablón por aprobar">{porAprobar}</span>}
                    {hayCobro && <BilletesEuro />}
                  </>
                ) : undefined}
              />
            )}
          </SidebarMenu>
        </div>
      </SidebarContent>
    </Sidebar>
  );
};

// El wrapper de SidebarProvider (`flex min-h-svh w-full`) tiene que envolver
// TANTO el sidebar como el <main> para que el layout de shadcn calce bien
// (así lo espera su propio CSS) — por eso en desktop Dashboard.tsx pone el
// provider y usa DashboardSidebarInner directamente. Aquí solo se envuelve
// para el caso móvil, donde el Sheet de Dashboard.tsx ya aísla el contenedor
// y el sidebar es lo único que hay dentro — ahí sí es seguro que el
// SidebarProvider solo contenga al propio sidebar.
// El wrapper de SidebarProvider trae `min-h-svh` de shadcn: dentro del Sheet
// móvil eso lo hace crecer con el contenido (medido: 1690px en una pantalla de
// 843px) en vez de ceñirse al Sheet, así que SidebarContent nunca recibe una
// altura acotada, su `overflow-auto` no tiene nada que recortar y el menú deja
// de hacer scroll — "Ajustes" quedaba fuera de pantalla e inalcanzable.
// Acotarlo a la altura del Sheet devuelve el scroll interno.
const DashboardSidebar = (props: SidebarProps) => (
  <SidebarProvider
    defaultOpen={!props.forceExpanded}
    className="h-full min-h-0"
    style={{ minHeight: 0, height: '100%' } as React.CSSProperties}
  >
    <DashboardSidebarInner {...props} />
  </SidebarProvider>
);

export default DashboardSidebar;
