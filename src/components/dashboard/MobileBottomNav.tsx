import { Zap, MessageSquare, User, Home, Users, type LucideIcon } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useDashboardBadges } from '@/hooks/useDashboardBadges';
import { useTablonNuevos } from '@/hooks/useTablonNuevos';

interface MobileBottomNavProps {
  activeView: string;
  onViewChange: (view: string) => void;
  onMenuToggle: () => void;
  unreadCount?: number;
}

interface Tab {
  id: string;
  icon: LucideIcon;
  label: string;
  isActive: boolean;
  badge?: number;
  /** Aviso importante (oferta nueva): icono verde que parpadea y globo verde. */
  alerta?: boolean;
}

// Vistas de listado de gremio: con cualquiera de ellas abierta, el tab
// "Inicio" sigue marcado, porque se llega a ellas desde el mapa de gremios.
const dirViews = new Set(['dj','staff','azafata','makeup','peluqueria','media','vestuario','design','promotor','event_manager','empresario','catering','mago','bailarin','humorista','monologo','animador','speaker','ambassador','photo-booth','food-truck','grupo-musical','disco-movil','tecnico','alquiler','limpieza','navidad','local_eventos']);

// El tab activo lleva una pastilla dorada detrás del icono (como las barras de
// iOS 26 y Android): solo con el color cambiado, los cuatro iconos finos se
// veían iguales y "simplones" (16 oct 2026).
const TabButton = ({ tab, onClick }: { tab: Tab; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    aria-current={tab.isActive ? 'true' : undefined}
    className="flex-1 flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 relative"
  >
    <div className="relative">
      {tab.alerta ? (
        <span className="clay-tab-alerta flex items-center justify-center rounded-full motion-safe:[animation:ofertaParpadeo_1.3s_ease-in-out_infinite]"
          style={{ width: 52, height: 28, background: '#16a34a' }}>
          <tab.icon size={20} strokeWidth={2.5} style={{ color: '#fff' }} />
        </span>
      ) : (
        <span className={`${tab.isActive ? 'clay-tab-activa ' : ''}flex items-center justify-center rounded-full transition-colors`}
          style={{ width: 52, height: 28, background: tab.isActive ? 'rgba(212,175,55,0.18)' : 'transparent' }}>
          <tab.icon
            size={22}
            strokeWidth={tab.isActive ? 2.4 : 2}
            fill={tab.isActive ? 'rgba(212,175,55,0.25)' : 'none'}
            style={{ color: tab.isActive ? '#8B6A00' : '#555' }}
          />
        </span>
      )}
      {tab.badge != null && tab.badge > 0 && (
        <span className="absolute -top-1 right-1 min-w-[16px] h-[16px] px-1 rounded-full flex items-center justify-center text-[0.75rem] font-black"
          style={{ background: tab.alerta ? '#15803d' : '#ef4444', color: '#fff', boxShadow: '0 0 0 2px #fff' }}>
          {tab.badge > 9 ? '9+' : tab.badge}
        </span>
      )}
    </div>
    <span className="text-[0.75rem] leading-none"
      style={{ color: tab.alerta ? '#166534' : tab.isActive ? '#8B6A00' : '#555', fontWeight: tab.alerta || tab.isActive ? 800 : 600 }}>
      {tab.alerta && (tab.id === 'flashbooking' || tab.id === 'comunidad') ? 'Nuevo' : tab.label}
    </span>
  </button>
);

const MobileBottomNav = ({ activeView, onViewChange, onMenuToggle, unreadCount = 0 }: MobileBottomNavProps) => {
  // Los globos salen del mismo cálculo que el menú lateral. Antes el chat no
  // recibía ningún contador y Flash Booking no avisaba de ofertas nuevas
  // (un profesional no encontró la de Burguerfest, 13 oct 2026).
  const { user } = useAuth();
  const { role } = useProfile();
  const { flashBadge, msgBadge, demandaBadge } = useDashboardBadges(user?.id, role === 'empresario');
  const flashTotal = flashBadge + demandaBadge;
  // Comunidad (13 dic 2026): 5.º tab, en verde con el número de anuncios nuevos.
  const { nuevos: tablonNuevos } = useTablonNuevos(user?.id);
  // "Inicio" lleva al mapa de gremios, que es donde aterriza el dashboard.
  // Antes iba al listado del propio gremio; se queda marcado como activo
  // también en esos listados porque se llega a ellos desde aquí — sin eso,
  // navegar a un rol dejaba la barra entera sin ningún tab encendido.
  // Tab bar simétrico de 4: Inicio, Flash Booking, Chat, Perfil — todos con
  // el mismo peso visual, sin FAB elevado (se probó centrado con un hueco
  // invisible y quedó descentrado con solo 3 tabs reales; resucitar el tab
  // de Descubrir no es una opción porque ya no funciona bien, así que se
  // simplifica a un tab bar plano de verdad en vez de fingir simetría).
  const tabs: Tab[] = [
    { id: 'explorar', icon: Home, label: 'Inicio', isActive: activeView === 'explorar' || dirViews.has(activeView) },
    { id: 'flashbooking', icon: Zap, label: 'Flash', isActive: activeView === 'flashbooking' || activeView === 'flash', badge: flashTotal, alerta: flashTotal > 0 },
    { id: 'comunidad', icon: Users, label: 'Comunidad', isActive: activeView === 'comunidad' || activeView === 'comunicados' || activeView === 'feed', badge: tablonNuevos, alerta: tablonNuevos > 0 },
    { id: 'messages', icon: MessageSquare, label: 'Chat', isActive: activeView === 'messages', badge: Math.max(unreadCount, msgBadge) },
    { id: 'profile', icon: User, label: 'Perfil', isActive: activeView === 'profile' || activeView === 'ficha' || activeView === 'settings' },
  ];

  return (
    <nav
      className="mobile-bottom-nav fixed bottom-0 left-0 right-0 z-40 flex items-stretch md:hidden"
      style={{
        background: 'rgba(255,255,255,0.97)',
        borderTop: '1px solid rgba(0,0,0,0.08)',
        backdropFilter: 'blur(20px)',
        // Alto y margen inferior salen de --mobile-nav-sab / --mobile-nav-space
        // (index.css), los mismos que usa el panel para dejarle hueco.
        // Antes eran 64px + el safe-area entero: 98px en iPhone, casi la mitad
        // en blanco (16 oct 2026).
        paddingBottom: 'var(--mobile-nav-sab)',
        height: 'var(--mobile-nav-space)',
        position: 'fixed',
      }}
    >
      {tabs.map(tab => (
        <TabButton key={tab.id} tab={tab} onClick={() => onViewChange(tab.id)} />
      ))}
    </nav>
  );
};

export default MobileBottomNav;
