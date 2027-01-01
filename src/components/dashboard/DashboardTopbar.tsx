import { Search, LogOut, Menu, X, User, ExternalLink, Settings, LifeBuoy, Home, ChevronDown, ArrowLeft } from 'lucide-react';
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { isNative } from '@/lib/capacitor';
import { useDashboardBadges, EVENTO_AVISOS_MENSAJES } from '@/hooks/useDashboardBadges';
import GigWonPopup from '@/components/GigWonPopup';
import { useIsAdmin } from '@/hooks/useIsAdmin';
import { useAvisoCobros, useJackpotCobro } from '@/hooks/useAvisoCobros';
import { useTimbreDj } from '@/hooks/useTimbreDj';
import { useAvisoAltas } from '@/hooks/useAvisoAltas';
import BilletesEuro from './BilletesEuro';
import BandejaAvisos from './avisos/BandejaAvisos';
import { tarjetasDe, type Aviso, type AvisoBD } from './avisos/avisos';

interface TopbarProps {
  onMenuToggle?: () => void;
  isMobile?: boolean;
  onSearch?: (q: string) => void;
  searchQuery?: string;
  onHome?: () => void;
  userId?: string;
  isEmpresario?: boolean;
  onViewChange?: (view: string) => void;
  /** En móvil, pantallas secundarias (Ajustes, Estadísticas, un listado...):
   *  la flecha de volver sustituye al menú. En la app instalada del iPhone no
   *  hay botón atrás del navegador y no había forma de volver (15 oct 2026). */
  onBack?: () => void;
}

const DashboardTopbar = ({ onMenuToggle, isMobile, onSearch, searchQuery = '', onHome, userId, isEmpresario = false, onViewChange, onBack }: TopbarProps) => {
  const navigate = useNavigate();
  // En móvil el menú va plegado: los billetes del admin se ven en la barra de arriba.
  const { isAdmin } = useIsAdmin();
  const { hayCobro } = useAvisoCobros(isAdmin);
  useJackpotCobro(isAdmin);
  useTimbreDj(isAdmin);
  useAvisoAltas(isAdmin);
  // En móvil el campo de texto competía por ancho con logo, menú, campana y
  // avatar y el placeholder se cortaba a mitad de palabra ("Q" + letra suelta
  // reportado por el usuario). En vez de seguir acortando texto: solo lupa
  // hasta que se toca, y entonces el input ocupa el sitio del logo/menú.
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  // Único por instancia además de por usuario: dos montajes del mismo
  // componente compartirían canal y el segundo fallaría al suscribirse.
  const instanceIdNotif = useRef(Math.random().toString(36).slice(2)).current;
  const [dismissed, setDismissed] = useState<Set<string>>(() => {
    try {
      const s = localStorage.getItem('xpeak_notif_dismissed');
      return new Set(s ? JSON.parse(s) : []);
    } catch { return new Set(); }
  });
  const [realNotifs, setRealNotifs] = useState<AvisoBD[]>([]);
  // Contadores en vivo (Flash Booking pendientes / mensajes sin leer) —
  // antes vivían en un icono NotificationBell aparte, que en móvil quedaba
  // pegado a este mismo orbe y al avatar (mismo tamaño, mismo dorado, sin
  // espacio real para 3 elementos). Fusionado en un único icono: estos
  // contadores no tienen concepto de "leído" (son un espejo en vivo, no
  // eventos persistidos), así que se muestran aparte de `notifications`
  // abajo y nunca se marcan como leídos.
  const { flashBadge, msgBadge } = useDashboardBadges(userId, isEmpresario);
  const profile = useProfile();
  const { signOut } = useAuth();
  // Menú de cuenta en el avatar, como en cualquier web profesional. Antes el
  // avatar no hacía nada y el botón "Salir" solo llevaba a la portada sin
  // cerrar la sesión: no había forma visible de cerrar sesión salvo Ajustes.
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!showUserMenu) return;
    const onDown = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setShowUserMenu(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setShowUserMenu(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [showUserMenu]);
  const goView = (v: string) => { setShowUserMenu(false); onViewChange?.(v); };
  const handleSignOut = async () => { setShowUserMenu(false); await signOut(); navigate('/'); };

  // Load real in-app notifications + subscribe to new ones (realtime)
  const loadNotifs = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from('notifications' as any)
      .select('id, type, title, body, link, is_read, created_at')
      .eq('user_id', user.id)
      .eq('is_read', false)
      .order('created_at', { ascending: false })
      .limit(50);
    if (data) {
      // Respetar las preferencias de notificación de Ajustes (por tipo)
      const typePref: Record<string, string> = { message: 'xpeak_notif_messages', flash: 'xpeak_notif_flash', booking: 'xpeak_notif_flash', top_weekend: 'xpeak_notif_topweekend' };
      const filtered = (data as unknown as AvisoBD[]).filter(n => {
        const key = typePref[n.type];
        return !key || localStorage.getItem(key) !== 'false';
      });
      setRealNotifs(filtered);
    }
  }, []);

  useEffect(() => {
    loadNotifs();
    let channel: ReturnType<typeof supabase.channel> | null = null;
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      channel = supabase
        .channel(`notif-${user.id}-${instanceIdNotif}`)
        .on('postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` },
          () => loadNotifs())
        .subscribe();
    });
    // Al leer una conversación se apagan sus avisos: refrescar la lista.
    window.addEventListener(EVENTO_AVISOS_MENSAJES, loadNotifs);
    return () => {
      window.removeEventListener(EVENTO_AVISOS_MENSAJES, loadNotifs);
      if (channel) supabase.removeChannel(channel);
    };
  }, [loadNotifs]);

  // Solo mostrar novedades si el perfil tiene menos de 7 días (usuarios nuevos)
  const profileAgeDays = profile.created_at
    ? (Date.now() - new Date(profile.created_at).getTime()) / (1000 * 60 * 60 * 24)
    : 999;
  const isNewUser = profileAgeDays < 7;

  const avisos = useMemo<Aviso[]>(() => {
    const propio = (id: string, titulo: string, texto: string, cuando: string, boton: string, link: string): Aviso =>
      ({ id, ids: [], tema: 'Novedades', icono: 'aviso', titulo, texto, cuando, boton, link, sePuedeLeer: true });
    return [
      ...tarjetasDe(realNotifs, isEmpresario, { solicitudes: flashBadge, mensajes: msgBadge }),
      // !profile.loading: display_name arranca en '' por defecto mientras el
      // perfil real se está cargando (useProfile.tsx:68) — sin este guard, el
      // badge de notificación se "encendía" un instante en cada carga (falso
      // "perfil incompleto") y se apagaba solo en cuanto llegaba el nombre real.
      ...(!profile.loading && !profile.display_name ? [propio('incomplete_profile', 'Perfil incompleto', isEmpresario
        ? 'Añade el nombre de tu empresa o sala y guarda.'
        : 'Añade tu nombre artístico y guarda para aparecer en el directorio.', 'Pendiente', 'Completar', '/dashboard?view=profile')] : []),
      // Los empresarios no tienen ficha pública ni fans (decisión 30 sep 2026):
      // esta novedad solo tiene sentido para profesionales.
      ...(isNewUser && !isEmpresario ? [propio('ficha_nueva', 'Nueva: Tu Ficha Pública',
        'Comparte posts, audio, vídeo e imágenes con fans y empresarios desde Mi Ficha.', 'Novedad', 'Ir a Mi Ficha', '/dashboard?view=ficha')] : []),
    ].filter(a => !dismissed.has(a.id));
  }, [realNotifs, isEmpresario, flashBadge, msgBadge, profile.loading, profile.display_name, isNewUser, dismissed]);

  // Cerrar la bandeja no toca nada: antes «CERRAR» marcaba todos los avisos
  // como leídos y se perdían sin haberlos visto (1 ene 2027).
  const marcarLeidos = async (leidos: Aviso[]) => {
    const propios = leidos.filter(a => a.sePuedeLeer && !a.ids.length).map(a => a.id);
    if (propios.length) {
      const todos = new Set([...dismissed, ...propios]);
      setDismissed(todos);
      try { localStorage.setItem('xpeak_notif_dismissed', JSON.stringify([...todos])); } catch { /* sin almacenamiento */ }
    }
    const ids = leidos.flatMap(a => a.ids);
    if (!ids.length) return;
    setRealNotifs(prev => prev.filter(r => !ids.includes(r.id)));
    const { error } = await supabase.from('notifications' as any).update({ is_read: true }).in('id', ids);
    if (error) loadNotifs();
  };

  const abrirAviso = (a: Aviso) => {
    // «Perfil incompleto» sigue saliendo hasta que lo complete.
    if (a.id !== 'incomplete_profile') void marcarLeidos([a]);
    if (a.link) navigate(a.link);
  };

  return (
    <header
      className={`px-4 md:px-6 flex items-center justify-between sticky top-0 z-30 gap-2 sm:gap-3${isNative ? ' native-topbar-offset' : ''}`}
      style={{
        background: 'rgba(255,255,255,0.95)',
        backdropFilter: 'blur(20px)',
        boxShadow: '0 1px 0 rgba(0,0,0,0.05), 0 8px 24px rgba(0,0,0,0.03)',
        paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
        paddingBottom: '0.75rem',
      }}
    >
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
        {isMobile && !mobileSearchOpen && onBack && (
          <button
            onClick={onBack}
            aria-label="Volver"
            className="clay-round p-3 rounded-2xl flex-shrink-0 transition-colors"
            style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.2)', color: '#8A6D0F' }}
          >
            <ArrowLeft size={20} />
          </button>
        )}
        {isMobile && !mobileSearchOpen && !onBack && (
          <button
            onClick={onMenuToggle}
            aria-label="Abrir menú"
            className="clay-round p-3 rounded-2xl flex-shrink-0 transition-colors"
            style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.2)', color: '#8A6D0F' }}
          >
            <Menu size={20} />
          </button>
        )}
        {isMobile && !mobileSearchOpen && (
          <button onClick={() => onHome?.()} className="font-black tracking-widest text-base transition-opacity hover:opacity-70 flex-shrink-0 font-display max-[345px]:hidden">
            X<span style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>PEAK</span>
          </button>
        )}

        {isMobile && !mobileSearchOpen ? (
          <button
            onClick={() => setMobileSearchOpen(true)}
            aria-label="Buscar"
            className="clay-round p-3 rounded-full flex-shrink-0 transition-colors"
            style={{ background: '#f5f5f5', border: '1px solid rgba(0,0,0,0.1)', color: '#999' }}
          >
            <Search size={15} />
          </button>
        ) : (
          <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2.5 sm:py-2 rounded-full flex-1 min-w-0 max-w-[360px] transition-all"
            style={{
              background: searchQuery ? 'rgba(212,175,55,0.05)' : '#f5f5f5',
              border: searchQuery ? '1px solid rgba(212,175,55,0.3)' : '1px solid rgba(0,0,0,0.1)',
            }}>
            <Search size={15} className="flex-shrink-0" style={{ color: searchQuery ? '#D4AF37' : '#999' }} />
            <input
              type="text"
              autoFocus={isMobile}
              // Placeholder corto en móvil: el contenedor compite por ancho con
              // logo, menú, campana y avatar, y sin overflow declarado el texto
              // se cortaba en seco a mitad de palabra ("Q" + una letra suelta,
              // reportado por el usuario). text-overflow: ellipsis (abajo)
              // cubre el resto de anchos intermedios sin depender solo de
              // acortar el texto.
              placeholder={isMobile ? 'Buscar' : 'Buscar por zona, rol o nombre...'}
              className="bg-transparent border-none outline-none w-full text-base sm:text-sm sm:text-xs"
              style={{ color: '#111', textOverflow: 'ellipsis' }}
              value={searchQuery}
              onChange={e => onSearch?.(e.target.value)}
              onKeyDown={e => e.key === 'Escape' && (onSearch?.(''), setMobileSearchOpen(false))}
            />
            {searchQuery && (
              <button onClick={() => onSearch?.('')} aria-label="Borrar búsqueda" className="flex-shrink-0 transition-opacity hover:opacity-70">
                <X size={12} style={{ color: '#444' }} />
              </button>
            )}
            {isMobile && (
              <button
                onClick={() => { onSearch?.(''); setMobileSearchOpen(false); }}
                aria-label="Cerrar búsqueda"
                className="flex-shrink-0 transition-opacity hover:opacity-70"
              >
                <X size={14} style={{ color: '#444' }} />
              </button>
            )}
          </div>
        )}

        {!isMobile && <GigWonPopup variant="inline" />}
      </div>

      <div className="flex items-center gap-2 sm:gap-5 relative flex-shrink-0">
        {isMobile && !mobileSearchOpen && hayCobro && (
          <button type="button" onClick={() => onViewChange?.('admin')} aria-label="Ver cobros" className="flex-shrink-0 py-1">
            <BilletesEuro ancho={30} />
          </button>
        )}
        <BandejaAvisos avisos={avisos} onAbrir={abrirAviso} onLeidos={marcarLeidos} />

        {/* Avatar: cuadrado y sin dorado, distinto del botón verde de avisos,
            para que en el móvil no se confundan uno al lado del otro. */}
        <div ref={userMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setShowUserMenu(v => !v)}
            aria-haspopup="menu"
            aria-expanded={showUserMenu}
            aria-label="Menú de tu cuenta"
            className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-2xl transition-colors hover:bg-black/[0.06]"
            style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}>
            <div className="w-7 h-7 rounded-lg overflow-hidden flex items-center justify-center text-xs font-black flex-shrink-0"
              style={profile.photo_url
                ? undefined
                : { background: '#3a3632', color: '#fff' }}>
              {profile.photo_url
                ? <img src={profile.photo_url} alt="" className="w-full h-full object-cover" />
                : (profile.display_name ?? 'X').charAt(0).toUpperCase()}
            </div>
            {!isMobile && profile.display_name && (
              <span className="text-xs font-bold max-w-[90px] truncate" style={{ color: '#222' }}>
                {profile.display_name}
              </span>
            )}
            <ChevronDown size={13} className={`transition-transform max-[374px]:hidden${isMobile && hayCobro ? ' hidden' : ''}`} style={{ color: '#666', transform: showUserMenu ? 'rotate(180deg)' : 'none' }} />
          </button>

          {showUserMenu && (
            <div role="menu"
              className="absolute right-0 mt-2 w-64 rounded-2xl overflow-hidden z-50"
              style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 12px 32px rgba(0,0,0,0.14)' }}>
              <div className="px-4 py-3 flex items-center gap-3" style={{ borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center text-sm font-black flex-shrink-0"
                  style={profile.photo_url ? undefined : { background: '#3a3632', color: '#fff' }}>
                  {profile.photo_url
                    ? <img src={profile.photo_url} alt="" className="w-full h-full object-cover" />
                    : (profile.display_name ?? 'X').charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate" style={{ color: '#222' }}>{profile.display_name ?? 'Tu cuenta'}</p>
                  <p className="text-xs truncate" style={{ color: '#666' }}>{isEmpresario ? 'Cuenta de empresa' : 'Cuenta profesional'}</p>
                </div>
              </div>
              <div className="py-1.5">
                {[
                  { icon: User, label: 'Mi perfil', onClick: () => goView('profile') },
                  // Empresarios sin exposición pública: no tienen ficha /p/.
                  ...(!isEmpresario && userId ? [{ icon: ExternalLink, label: 'Ver mi ficha pública', onClick: () => { setShowUserMenu(false); window.open(`/p/${userId}`, '_blank', 'noopener'); } }] : []),
                  { icon: Settings, label: 'Ajustes', onClick: () => goView('settings') },
                  { icon: LifeBuoy, label: 'Ayuda y soporte', onClick: () => goView('legal-soporte') },
                  { icon: Home, label: 'Ir a la portada', onClick: () => { setShowUserMenu(false); navigate('/?stay=1'); } },
                ].map(item => (
                  <button key={item.label} type="button" role="menuitem" onClick={item.onClick}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-colors hover:bg-black/[0.04]"
                    style={{ color: '#222' }}>
                    <item.icon size={15} style={{ color: '#8A6D0F' }} /> {item.label}
                  </button>
                ))}
              </div>
              <div className="py-1.5" style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                <button type="button" role="menuitem" onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-left transition-colors hover:bg-red-50"
                  style={{ color: '#B42318' }}>
                  <LogOut size={15} /> Cerrar sesión
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default DashboardTopbar;
