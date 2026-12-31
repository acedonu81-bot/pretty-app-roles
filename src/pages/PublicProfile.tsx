import { fuenteVisita } from '@/lib/fuenteVisita';
import { ALTO_HEARTHIS } from '@/lib/altoHearthis';
import { ocultarContacto } from '@/lib/ocultarContacto';
import { useLimitesPlan } from '@/hooks/useLimitesPlan';
import { setsVisibles, portafolioVisible } from '@/lib/limitesPlan';
import { unidadTarifa } from '@/lib/constants';
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import FalloCarga from '@/components/FalloCarga';
import { RedesFicha } from '@/components/RedesFicha';
import { Star, MapPin, Clock, ArrowLeft, Zap, MessageCircle, BadgeCheck, UserPlus, Headphones, Disc3, BookOpen, Video, Music, Instagram, Send, X, Shield, Check, Plus, Share2, Link2, Building2, Moon, Navigation, Flag } from 'lucide-react';
import { toast } from 'sonner';
import { addToCart, useEventCart, MAX_CART_ITEMS } from '@/lib/eventCart';
import CondicionesPublicas from '@/components/CondicionesPublicas';
import { parseStreamUrl, resolveHearthisProfile, resolveHearthisTrack } from '@/lib/streaming';
import SetCard from '@/components/SetCard';
import SetFilaArtista from '@/components/SetFilaArtista';
import InsigniaReyDirecto from '@/components/directo/InsigniaReyDirecto';
import BloqueDirectoFicha, { PildoraHeroDirecto } from '@/components/directo/BloqueDirectoFicha';
import { useDirectoAhora } from '@/hooks/useDirectoAhora';
import PestanasPerfilDJ, { ContadoresDJ, PanelPerfilDJ, type PestanaDJ } from '@/components/PestanasPerfilDJ';
import CabeceraArtistaDJ from '@/components/CabeceraArtistaDJ';
import FichaPrevia from '@/components/FichaPrevia';
import { olvidarPista, pistaFicha, viajeEnCurso, volverDeFicha } from '@/lib/viajeFicha';
import LateralArtistaDJ from '@/components/LateralArtistaDJ';
import { useDjBanner } from '@/hooks/useDjBanner';
import { usePodioSets } from '@/hooks/usePodioSets';
import { useRepostsDe, useRepostsSets, useResumenArtista, useSeguidores } from '@/hooks/useComunidadArtista';
import { ListaReposts, PanelSeguidores } from '@/components/ComunidadArtista';
import { enlacesDeSesiones } from '@/lib/enlacesArtista';
import { subirImagenArtista } from '@/lib/imagenesArtista';
import { useSetFichas } from '@/hooks/useSetFichas';
import { useSetOndas } from '@/hooks/useSetOndas';
import ProductionLink from '@/components/ProductionLink';
import { profiles, toSlug } from '@/data/profiles';
import { elegirFichaPorSlug } from '@/lib/elegirFicha';
import { useAuth } from '@/hooks/useAuth';
import { useScarcitySignal } from '@/hooks/useScarcitySignal';
import PublicContactModal from '@/components/PublicContactModal';
import GeometricAvatar from '@/components/dashboard/GeometricAvatar';
import AvailabilityCalendar from '@/components/AvailabilityCalendar';
import { premioConcursoDe } from '@/lib/concursoMadrid';
import FlashBookingRequestModal from '@/components/dashboard/FlashBookingRequestModal';
import ParticularRequestModal from '@/components/ParticularRequestModalLazy';
import { servicioDeRol } from '@/lib/servicioDeRol';
import CalendarHowItWorksModal from '@/components/CalendarHowItWorksModal';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { instagramUrl, tiktokUrl, facebookRuta, facebookUrl } from '@/lib/social';
import { directorioSlugDeRol } from '@/pages/DirectorioPublico';
import { fotoOptimizada } from '@/lib/imagen';
import EmbedDiferido from '@/components/EmbedDiferido';
import FollowButton from '@/components/FollowButton';
import PostCard from '@/components/PostCard';
import ReviewsSection from '@/components/ReviewsSection';
import TrayectoriaSection from '@/components/profile/TrayectoriaSection';
import { trayectoriaPublica, type EventoTrayectoria } from '@/lib/trayectoria';
import { ajustarFotoCaptura, fotoVerticalEnHuecoAncho } from '@/lib/fotoCaptura';
import { logContactClick } from '@/lib/track';
// Se reexporta para los tests que lo importan desde aquí.
export { reviewQuestionStats } from '@/components/ReviewsSection';

const ShareProfileButton = ({ name, roleLabel, url, claro }: { name: string; roleLabel: string; url: string; claro?: boolean }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const shareText = `Mira el perfil de ${name} (${roleLabel}) en XPEAK`;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `${name} | XPEAK`, text: shareText, url });
      } catch (e) {
        // Si lo cancela, nada. Si el navegador no lo deja abrir (tocó antes de que cargara la app), el menú propio.
        if ((e as Error)?.name === 'NotAllowedError') setMenuOpen(true);
      }
      return;
    }
    setMenuOpen(v => !v);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url);
    toast.success('Enlace copiado');
    setMenuOpen(false);
  };

  const handleWhatsapp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText}: ${url}`)}`, '_blank', 'noopener,noreferrer');
    setMenuOpen(false);
  };

  return (
    <div className="relative inline-block">
      <button type="button" onClick={handleShare} aria-label="Compartir perfil" data-toque="compartir"
        className={`inline-flex items-center justify-center rounded-full transition-all hover:scale-105 active:scale-95 ${claro ? 'w-9 h-9' : 'w-8 h-8'}`}
        style={claro
          ? { background: '#fff', border: '1.5px solid rgba(0,0,0,0.12)', color: '#555' }
          : { background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.25)', color: '#fff' }}>
        <Share2 size={14} />
      </button>
      {menuOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
          <div className="absolute left-0 top-full mt-2 z-50 rounded-xl overflow-hidden shadow-lg"
            style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)', minWidth: 180 }}>
            <button type="button" onClick={handleCopy}
              className="w-full flex items-center gap-2 px-4 py-3 text-sm font-semibold text-left hover:bg-black/5"
              style={{ color: '#222' }}>
              <Link2 size={14} /> Copiar enlace
            </button>
            <button type="button" onClick={handleWhatsapp}
              className="w-full flex items-center gap-2 px-4 py-3 text-sm font-semibold text-left hover:bg-black/5"
              style={{ color: '#222' }}>
              <MessageCircle size={14} /> WhatsApp
            </button>
          </div>
        </>
      )}
    </div>
  );
};



const BASE_URL = 'https://xpeak.es';

// UUID v4 pattern
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface SupabaseProfile {
  id: string;
  google_review_url: string | null;
  user_id: string;
  display_name: string;
  role: string;
  specialty: string | null;
  zone: string | null;
  bio: string | null;
  photo_url: string | null;
  hourly_rate: number | null;
  created_at: string;
  // "Mis condiciones" — lo que el profesional fija y quien contrata lee ANTES
  // de escribirle. Todas opcionales: un perfil sin condiciones no muestra nada.
  min_hours?: number | null;
  overtime_after_hours?: number | null;
  overtime_surcharge_pct?: number | null;
  night_surcharge_pct?: number | null;
  holiday_surcharge_pct?: number | null;
  payment_days_max?: number | null;
  travel_free_km?: number | null;
  languages?: string[] | null;
  travel_fee?: number | null;
  excluded_services?: string[] | null;
  uniform_provided_by?: string | null;
  available_weekdays?: number[] | null;
  min_notice_hours?: number | null;
  conditions_note?: string | null;
  genres: string[] | null;
  is_live: boolean;
  is_verified: boolean;
  rey_directo?: boolean | null;
  is_seed: boolean;
  is_flash_active: boolean;
  subscription_tier: string;
  stream_url: string | null;
  instagram: string | null;
  tiktok: string | null;
  facebook: string | null;
  audio_embed_url: string | null;
  portfolio_urls: string[] | null;
  offers_classes: boolean | null;
  class_styles: string[] | null;
  rental_equipment: string[] | null;
  class_price: number | null;
  seeking_dance_partner: boolean | null;
  dance_level: string | null;
  dance_role: string | null;
  response_bucket: string | null;
}

interface RelatedProfile {
  user_id: string;
  display_name: string;
  role: string;
  specialty: string | null;
  zone: string | null;
  photo_url: string | null;
}

// Antigüedad real en XPEAK (profiles.created_at) — nunca "eventos completados"
// ni cifras similares, porque esa columna no existe y no hay que inventarla.
function antiguedadEnXpeak(createdAt: string | undefined): string | null {
  if (!createdAt) return null;
  const months = Math.floor((Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24 * 30));
  if (months < 1) return null; // recién llegado: no aporta como señal de confianza
  if (months < 12) return `En XPEAK desde hace ${months} ${months === 1 ? 'mes' : 'meses'}`;
  const years = Math.floor(months / 12);
  return `En XPEAK desde hace ${years} ${years === 1 ? 'año' : 'años'}`;
}


export function responseBucketLabel(bucket: string | null): string {
  switch (bucket) {
    case 'minutos': return 'Responde en minutos';
    case 'menos_1h': return 'Responde en menos de 1 hora';
    case 'unas_horas': return 'Responde en unas horas';
    case '1_dia': return 'Responde en 1 día';
    case 'mas_1_dia': return 'Suele tardar en responder';
    // Sin dato aún calculado por el cron (nunca ha respondido a un primer
    // mensaje de un empresario) — no se deja la cabecera sin este indicador,
    // se muestra un estado neutro en vez de ocultar el chip por completo.
    default: return 'Nuevo en XPEAK';
  }
}

const PublicProfile = () => {
  const [espAbierta, setEspAbierta] = useState(false);
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [sbProfile, setSbProfile] = useState<SupabaseProfile | null>(null);
  const [trayectoria, setTrayectoria] = useState<EventoTrayectoria[]>([]);
  useEffect(() => {
    if (!sbProfile?.user_id) return;
    trayectoriaPublica(sbProfile.user_id).then(setTrayectoria);
  }, [sbProfile?.user_id]);
  const scarcity = useScarcitySignal(sbProfile?.user_id);
  const [flashBookingDate, setFlashBookingDate] = useState<string | null>(null);
  const [showCalendarHelp, setShowCalendarHelp] = useState(false);

  // (Antes se abría solo en la primera visita a cualquier ficha: en móvil tapaba
  // medio perfil a todo cliente recién llegado desde Google o un enlace
  // compartido, antes de ver a quién iba a contratar. 30 sep 2026: se abre solo
  // desde el botón de ayuda junto al calendario.)
  const [related, setRelated] = useState<RelatedProfile[]>([]);
  const [loading, setLoading] = useState(true);
  // Foto de la tarjeta desde la que se ha llegado (lib/viajeFicha.ts), o null si se entra directamente.
  const [fotoPrevia, setFotoPrevia] = useState<string | null>(null);
  const [falloCarga, setFalloCarga] = useState(false);
  const [publicPosts, setPublicPosts] = useState<{ id: string; content: string; post_type: string; created_at: string; media_url: string | null }[]>([]);
  const [extraMedia, setExtraMedia] = useState<{ bio_video_url?: string | null; bg_music_url?: string | null; audio_session_urls?: string[] | null; video_session_urls?: string[] | null; production_urls?: string[] | null }>({});

  const { user: authUser, loading: cargandoSesion } = useAuth();
  // Para repetir aquí lo que se tocó en la copia ya pintada (cabecera-ficha.mjs): espera a saber si hay sesión.
  const toque = (cual: string) => ({ 'data-toque': cual, 'data-cargando': cargandoSesion || undefined });
  const { items: cartItems } = useEventCart();
  const [showContact, setShowContact] = useState(false);
  // Visitante sin cuenta que pulsa "Escríbele" (10 dic 2026): deja nombre, correo y
  // fecha y le llega solo a este profesional, por el chat. Antes iba al registro de
  // empresa: 6 sesiones en 30 días, 0 registros.
  const [pedirDirecto, setPedirDirecto] = useState(false);

  const handleContactClick = () => {
    // Paso "Pulsan Contactar" del embudo del panel (28 oct): hasta ahora no se
    // medía en ningún sitio. Se cuenta la intención, tenga o no sesión.
    logContactClick(authUser ? 'perfil_publico' : 'perfil_publico_sin_sesion');
    // Perfil de ejemplo del rol local_eventos (id fijo, ccbceb86...): se
    // muestra en el directorio para que la categoría no se vea vacía, pero
    // no hay nadie real al otro lado que vaya a responder. Se bloquea solo
    // esta ficha en concreto, sin etiqueta visible de "demo".
    if (sbProfile?.id === 'ccbceb86-556c-49b0-b09f-d325989e188e') {
      toast.info('Esta ficha es un ejemplo: de momento no se puede contactar.');
      return;
    }
    if (!authUser) {
      if (sbProfile?.user_id) { setPedirDirecto(true); return; }
      navigate(`/auth?mode=register&role=empresario&redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    // Un profesional puede llegar a su propia ficha pública (vista previa,
    // compartir enlace) y encontrar el mismo botón que ve un cliente. Sin este
    // corte, "contactarse a sí mismo" genera un flash_booking real marcado
    // es_autorregistro (caso real 16 sep: Gonzalo DJ) — confuso y contamina
    // Actividad aunque no cuente en métricas de demanda.
    if (sbProfile && authUser.id === sbProfile.user_id) {
      toast.info('Esta es tu ficha pública: así te ven tus clientes. No puedes contactarte a ti mismo.');
      return;
    }
    setShowContact(true);
  };
  // Con sesión se va directo al chat. También cuenta como "Pulsan Contactar" en el
  // embudo (11 dic 2026): antes estos botones no lo medían y salía 0.
  const abrirChat = (userId: string) => {
    if (authUser?.id !== userId) logContactClick('perfil_publico_chat');
    navigate('/dashboard', { state: { view: 'messages', messageUserId: userId, messageName: profile?.name } });
  };
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  // Cartel o foto vertical en cabecera apaisada: se enseña entera sobre su propio fondo borroso.
  const [fotoEntera, setFotoEntera] = useState(false);
  const medirFotoCabecera = useCallback((img: HTMLImageElement | null) => {
    if (!img || !img.complete || !img.naturalWidth) return;
    const entera = fotoVerticalEnHuecoAncho(img.naturalWidth, img.naturalHeight, img.clientWidth, img.clientHeight);
    setFotoEntera(entera);
    if (!entera) ajustarFotoCaptura(img);
  }, []);
  const [audioEmbed, setAudioEmbed] = useState<ReturnType<typeof parseStreamUrl>>(null);
  const [seoReviews, setSeoReviews] = useState<{ rating: number; comment?: string | null; reviewer_name?: string | null; created_at?: string | null }[]>([]);
  const [weeklyViews, setWeeklyViews] = useState<number | null>(null);
  // Los <video> nativos no se coordinan entre sí — sin esto, dar al play de
  // un clip mientras otro ya suena los deja sonando ambos a la vez.
  const clipVideoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const pauseOtherClips = (index: number) => {
    clipVideoRefs.current.forEach((v, i) => { if (v && i !== index) v.pause(); });
  };
  const isUUID = UUID_RE.test(slug ?? '');

  useEffect(() => {
    const onScroll = () => setScrolledPastHero(window.scrollY > window.innerHeight * 0.6);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Load from Supabase — UUID lookup for real users, slug fallback for legacy/demo
  useEffect(() => {
    if (!slug) { setLoading(false); return; }
    setLoading(true);
    setFalloCarga(false);

    const query = isUUID
      ? supabase.from('profiles')
          .select('id, google_review_url, user_id, display_name, role, specialty, zone, bio, photo_url, hourly_rate, created_at, genres, is_live, is_verified, rey_directo, is_seed, is_flash_active, subscription_tier, stream_url, instagram, tiktok, facebook, audio_embed_url, audio_session_urls, portfolio_urls, offers_classes, class_styles, rental_equipment, class_price, seeking_dance_partner, dance_level, dance_role, min_hours, overtime_after_hours, overtime_surcharge_pct, night_surcharge_pct, holiday_surcharge_pct, payment_days_max, travel_free_km, travel_fee, languages, excluded_services, uniform_provided_by, available_weekdays, min_notice_hours, conditions_note, response_bucket, venue_capacity, allows_overnight, price_per_hour, price_per_event, distance_from_madrid_km')
          .eq('user_id', slug)
          // Un mismo user_id puede tener varios perfiles (varios roles, ej.
          // food-truck + empresario): .maybeSingle() con 2+ filas devuelve
          // error ("more than one row") y la página caía en "Perfil no
          // encontrado" (reportado 8 oct 2026, caso real: Vulcano Grill,
          // reseñado como food-truck pero también con perfil empresario).
          // Se elige un perfil profesional (los empresarios no tienen ficha
          // pública, decisión 30 sep 2026) y, entre ellos, el principal.
          // Ojo: el principal puede ser justo el de empresario (Vulcano Grill).
          .order('is_primary', { ascending: false, nullsFirst: false })
          .then(({ data, error }) => {
            const filas = data ?? [];
            const elegido = filas.find(p => p.role !== 'empresario') ?? filas[0] ?? null;
            return { data: elegido, error };
          })
      : supabase.from('profiles')
          .select('id, google_review_url, user_id, display_name, role, specialty, zone, bio, photo_url, hourly_rate, created_at, genres, is_live, is_verified, rey_directo, is_seed, is_flash_active, subscription_tier, stream_url, instagram, tiktok, facebook, audio_embed_url, audio_session_urls, portfolio_urls, offers_classes, class_styles, rental_equipment, class_price, seeking_dance_partner, dance_level, dance_role, min_hours, overtime_after_hours, overtime_surcharge_pct, night_surcharge_pct, holiday_surcharge_pct, payment_days_max, travel_free_km, travel_fee, languages, excluded_services, uniform_provided_by, available_weekdays, min_notice_hours, conditions_note, response_bucket, venue_capacity, allows_overnight, price_per_hour, price_per_event, distance_from_madrid_km')
          .not('display_name', 'is', null)
          .then(({ data, error }) => {
            // ILIKE no entiende acentos/e\u00f1es (slug.replace('-','%') nunca
            // matchea "Mar~I\u00f1a" porque \u00f1\u2260n para SQL) \u2014 comparamos en JS con
            // la misma normalizaci\u00f3n que genera el slug (toSlug), fiable
            // para cualquier car\u00e1cter no-ASCII del nombre real.
            return { data: elegirFichaPorSlug(data ?? [], slug), error };
          });

    (query as Promise<{ data: SupabaseProfile | null; error: unknown }>)
      .then(({ data, error }) => {
        if (error) { setSbProfile(null); setFalloCarga(true); return; }
        setSbProfile(data ?? null);
        if (data?.user_id) {
          supabase.from('reviews').select('rating, comment, reviewer_name, created_at').eq('reviewed_user_id', data.user_id).eq('approved', true)
            .order('created_at', { ascending: false })
            .then(({ data: rev }) => setSeoReviews(rev ?? []));
        }
        if (isUUID && data?.display_name) {
          const canonical = toSlug(data.display_name);
          if (canonical && canonical !== slug) {
            navigate(`/p/${canonical}${window.location.search}`, { replace: true });
            return;
          }
        }
        if (data?.audio_embed_url) {
          const parsed = parseStreamUrl(data.audio_embed_url);
          if (parsed?.needsResolve && parsed._hearthisUser) {
            const resolver = parsed._hearthisSlug
              ? resolveHearthisTrack(parsed._hearthisUser, parsed._hearthisSlug)
              : resolveHearthisProfile(parsed._hearthisUser);
            resolver.then(url => {
              setAudioEmbed(url ? { type: 'HearThis', embedUrl: url } : null);
            });
          } else {
            setAudioEmbed(parsed);
          }
        }
        if (data?.user_id) {
          // (Aquí se sumaba +1 a profiles.score en cada visita. La RLS solo deja
          // editar la fila propia, así que solo contaba cuando el dueño se miraba
          // a sí mismo; y desde el 30 sep score es solo de admin/servidor, porque
          // el directorio ordena por él. Las visitas reales van abajo.)
          // Log every real visit in profile_business_views — one insert per
          // view, used two ways downstream: (1) RecentBusinessViewLine shows
          // "una sala de {zona} ha visto tu perfil" only when viewer_zone is
          // set (i.e. a logged-in empresario), (2) the public view counter
          // on the profile itself counts ALL rows regardless of viewer_zone.
          if (!authUser || authUser.id !== data.user_id) {
            (authUser
              ? supabase.from('profiles').select('role, zone').eq('user_id', authUser.id).maybeSingle()
              : Promise.resolve({ data: null })
            ).then(({ data: viewerProfile }) => {
              const zone = (viewerProfile as { role?: string; zone?: string } | null)?.role === 'empresario'
                ? (viewerProfile as { zone?: string }).zone ?? null
                : null;
              // Origen de la visita (solo una etiqueta: buscador, redes, Inicio...).
              // Si la columna aún no existe, se reintenta sin ella para no perder la visita.
              // react-router guarda en history.state.idx la posición: 0 = página de entrada.
              const idx = (window.history.state as { idx?: number } | null)?.idx;
              const fuente = fuenteVisita({ search: window.location.search, referrer: document.referrer, hostActual: window.location.hostname, enEntrada: !(typeof idx === 'number' && idx > 0) });
              supabase.from('profile_business_views').insert({
                viewed_user_id: data.user_id,
                viewer_zone: zone,
                fuente,
              } as any).then(({ error }) => {
                if (!error) return;
                supabase.from('profile_business_views').insert({
                  viewed_user_id: data.user_id,
                  viewer_zone: zone,
                }).then(({ error: error2 }) => {
                  if (error2) console.error('[PublicProfile] profile_business_views insert error:', error2);
                });
              });
            });
          }
          // Weekly view count for the on-profile social-proof line. Only
          // shown above a threshold (3) so a near-empty count never reads
          // as a negative signal — omitting it is honest, a low number
          // dressed up as impressive would not be.
          supabase.rpc('profile_views_last_7_days', { p_viewed_user_id: data.user_id })
            .then(({ data: count, error }) => {
              if (error) { console.error('[PublicProfile] view count rpc error:', error); return; }
              setWeeklyViews(typeof count === 'number' ? count : null);
            });
          // Load related profiles
          supabase
            .from('profiles')
            .select('user_id, display_name, role, specialty, zone, photo_url')
            .eq('role', data.role)
            .neq('user_id', data.user_id)
            .not('display_name', 'is', null)
            .limit(3)
            .then(({ data: rel }) => setRelated(rel ?? []));
          // Load public micro-blog posts (fan_tier IS NULL = public)
          supabase
            .from('profile_posts' as any)
            .select('id, content, post_type, created_at, media_url')
            .eq('user_id', data.user_id)
            .is('fan_tier', null)
            .order('created_at', { ascending: false })
            .limit(8)
            .then(({ data: posts }) => setPublicPosts((posts ?? []) as any));
          // Load extended media fields (may not exist yet if migration pending)
          supabase
            .from('profiles')
            .select('bio_video_url, bg_music_url, audio_session_urls, video_session_urls, production_urls')
            .eq('user_id', data.user_id)
            .maybeSingle()
            .then(({ data: m }) => { if (m) setExtraMedia(m as any); })
            .catch(() => {});
        }
      })
      .catch(() => {})
      .finally(async () => {
        // Cambiar la pantalla a media animación la corta en seco: se espera a que acabe (0,4 s).
        const viaje = viajeEnCurso();
        if (viaje) await viaje;
        const pista = pistaFicha();
        if (pista) { setFotoPrevia(pista.foto); olvidarPista(); }
        setLoading(false);
      });
  }, [slug, isUUID]);

  // Perfil de DJ tipo Hearthis (fase 1, 1 nov 2026): contadores y pestañas
  // solo para DJs; el resto de roles se ve igual que antes. Las fichas de set
  // se cargan para cualquier rol con sesiones (sin ficha, el set se ve igual).
  const esDJ = sbProfile?.role === 'dj';
  const { directos: directosDJ } = useDirectoAhora(esDJ ? sbProfile?.user_id : undefined);
  const directoCabecera = esDJ && directosDJ[0] ? { url: directosDJ[0].stream_url, titulo: directosDJ[0].stream_title?.trim() || `Directo de ${sbProfile?.display_name || 'DJ'}`, userId: sbProfile?.user_id } : null;
  const { fichas: fichasSet, recargar: recargarFichas } = useSetFichas(sbProfile?.user_id);
  const ondasSet = useSetOndas(esDJ ? sbProfile?.user_id : undefined);
  const { banner: bannerDJ, recargar: recargarBanner } = useDjBanner(esDJ ? sbProfile?.user_id : undefined);
  const [subiendoImagen, setSubiendoImagen] = useState<'banner' | 'foto' | null>(null);
  // Fase 3: escuchas de cada set y podio de los más escuchados (30 días).
  const podio = usePodioSets();
  const [escuchasSet, setEscuchasSet] = useState<Record<string, number>>({});
  const [versionEscuchas, setVersionEscuchas] = useState(0);
  const recargarEscuchas = useCallback(() => setVersionEscuchas(v => v + 1), []);
  // Comunidad (2 nov 2026): reposts, seguidores y cifras de la lateral.
  const resumenDJ = useResumenArtista(esDJ ? sbProfile?.user_id : undefined, versionEscuchas);
  const { porUrl: repostsSet, alternar: alternarRepost } = useRepostsSets(esDJ ? sbProfile?.user_id : undefined, authUser?.id);
  const listaSeguidores = useSeguidores(esDJ ? sbProfile?.user_id : undefined);
  const repostsHechos = useRepostsDe(esDJ ? sbProfile?.user_id : undefined);
  useEffect(() => {
    if (!esDJ || !sbProfile?.user_id) { setEscuchasSet({}); return; }
    let cancelado = false;
    supabase.rpc('escuchas_sets_dj', { p_dj: sbProfile.user_id })
      .then(({ data, error }) => {
        if (cancelado || error || !data) return;
        setEscuchasSet(Object.fromEntries(data.map(e => [e.set_url, e.escuchas])));
      });
    return () => { cancelado = true; };
  }, [esDJ, sbProfile?.user_id, versionEscuchas]);
  const puestoDe = (url: string) => (podio.find(p => p.set_url === url && p.dj_user_id === sbProfile?.user_id)?.puesto ?? null);
  const mejorPuestoDJ = podio.filter(p => p.dj_user_id === sbProfile?.user_id).map(p => p.puesto).sort()[0] ?? null;
  const esMiPerfilDJ = esDJ && !!authUser && authUser.id === sbProfile?.user_id;

  // Cámaras de la cabecera de artista: el DJ cambia banner y foto desde su perfil.
  const cambiarImagenArtista = async (tipo: 'banner' | 'foto', file: File) => {
    if (!sbProfile || !authUser) return;
    setSubiendoImagen(tipo);
    const r = await subirImagenArtista(authUser.id, file, tipo);
    if ('error' in r) { setSubiendoImagen(null); toast.error(r.error); return; }
    const { error } = tipo === 'banner'
      ? await supabase.from('dj_banners').upsert({ user_id: authUser.id, banner_url: r.url, updated_at: new Date().toISOString() })
      // Por id de perfil y no por user_id: hay usuarios con más de un perfil.
      : await supabase.from('profiles').update({ photo_url: r.url }).eq('id', sbProfile.id);
    setSubiendoImagen(null);
    if (error) { toast.error('La imagen se subió pero no se pudo guardar. Inténtalo de nuevo.'); return; }
    if (tipo === 'banner') recargarBanner();
    else setSbProfile(prev => (prev ? { ...prev, photo_url: r.url } : prev));
    toast.success(tipo === 'banner' ? 'Fondo del banner actualizado.' : 'Foto de perfil actualizada.');
  };
  const [pestanaElegida, setPestanaElegida] = useState<PestanaDJ | null>(null);
  const [seguidores, setSeguidores] = useState<number | null>(null);
  useEffect(() => {
    setSeguidores(null);
    if (!esDJ || !sbProfile?.user_id) return;
    let cancelado = false;
    supabase.rpc('contar_seguidores', { p_user_id: sbProfile.user_id })
      .then(({ data, error }) => { if (!cancelado && !error && typeof data === 'number') setSeguidores(data); });
    return () => { cancelado = true; };
  }, [esDJ, sbProfile?.user_id]);

  // Static profile fallback (demo profiles via name slug)
  const staticProfile = !isUUID
    ? profiles.find(p => toSlug(p.name) === slug || String(p.id) === slug)
    : null;

  // Loading state (only for UUID profiles)
  // Sets y portafolio que enseña la ficha según el plan (18 nov 2026).
  const limites = useLimitesPlan(sbProfile?.id);

  const volver = () => volverDeFicha(() => {
    if (window.history.length > 1) { navigate(-1); }
    else if (authUser) { navigate('/dashboard'); }
    else { navigate('/'); }
  });

  if (loading) {
    const pista = pistaFicha();
    if (pista) return <FichaPrevia pista={pista} onVolver={volver} />;
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#FFFDF7' }}>
        <p className="text-sm animate-pulse" style={{ color: '#6b7280' }}>Cargando perfil…</p>
      </div>
    );
  }

  // La consulta falló: no sabemos si existe, así que ni "no encontrado" ni noindex.
  if (falloCarga && !sbProfile && !staticProfile) return <FalloCarga que="este perfil" />;

  // Not found in either source
  if (!sbProfile && !staticProfile) {
    return (
      <>
        <Helmet>
          <title>Perfil no encontrado | XPEAK</title>
          <meta name="robots" content="noindex" />
        </Helmet>
        <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: '#FFFDF7' }}>
          <p style={{ color: '#4b5563' }}>Perfil no encontrado</p>
          <button onClick={() => navigate(authUser ? '/dashboard' : '/')} className="text-sm font-bold py-3" style={{ color: '#8B6A00' }}>
            ← Volver a XPEAK
          </button>
        </div>
      </>
    );
  }

  // Normalize to common shape regardless of source
  const profile = sbProfile ? {
    name: sbProfile.display_name || 'Sin nombre',
    role: sbProfile.role,
    specialty: sbProfile.specialty ?? '',
    zone: sbProfile.zone ?? 'España',
    location: sbProfile.zone ?? 'España',
    description: ocultarContacto(sbProfile.bio ?? ''),
    photo: sbProfile.photo_url ?? '',
    audioUrl: sbProfile.audio_embed_url ?? '',
    badges: sbProfile.genres ?? [],
    rating: 0,
    reviews: 0,
    experience: '',
    // Empresarios (salas/clubs) no se contratan "por hora" — un hourly_rate
    // residual en su perfil (p.ej. de antes de cambiar de rol) no debe
    // mostrarse como si fuera una tarifa de contratación.
    price: sbProfile.role === 'empresario' ? 0 : (sbProfile.hourly_rate ?? 0),
    isLive: sbProfile.is_live,
    isVerified: sbProfile.is_verified,
    isSeed: sbProfile.is_seed,
    isFlashActive: sbProfile.is_flash_active,
    isPremium: sbProfile.subscription_tier !== 'free',
    subscriptionTier: sbProfile.subscription_tier,
    offersClasses: sbProfile.offers_classes ?? false,
    classStyles: sbProfile.class_styles ?? [],
    rentalEquipment: sbProfile.rental_equipment ?? [],
    classPrice: sbProfile.class_price ?? null,
    seekingDancePartner: sbProfile.seeking_dance_partner ?? false,
    danceLevel: sbProfile.dance_level ?? null,
    danceRole: sbProfile.dance_role ?? null,
    venueCapacity: (sbProfile as any).venue_capacity ?? null,
    allowsOvernight: (sbProfile as any).allows_overnight ?? null,
    pricePerHour: (sbProfile as any).price_per_hour ?? null,
    pricePerEvent: (sbProfile as any).price_per_event ?? null,
    distanceFromMadridKm: (sbProfile as any).distance_from_madrid_km ?? null,
    id: 0,
  } : staticProfile!;

  const profileSlug = sbProfile?.display_name ? toSlug(sbProfile.display_name) : slug!;
  const inCart = sbProfile ? cartItems.some(i => i.userId === sbProfile.user_id) : false;
  const handleAddToCart = () => {
    if (!sbProfile) return;
    const result = addToCart({
      userId: sbProfile.user_id,
      displayName: profile.name,
      role: profile.role,
      photoUrl: profile.photo || null,
      hourlyRate: profile.price || null,
      zone: profile.zone,
      minHours: (sbProfile as any).min_hours ?? null,
    });
    if (result === 'limit_reached') {
      toast.error(`Máximo ${MAX_CART_ITEMS} profesionales por evento. Elimina alguno para añadir más.`);
      return;
    }
    if (result === 'duplicate') return;
    toast.success(`${profile.name} añadido a "Mi evento"`, { description: 'Añade varios profesionales y pide presupuesto conjunto desde el botón dorado de abajo a la derecha.' });
  };
  const profileUrl = `${BASE_URL}/p/${profileSlug}`;
  // Instagram solo con sesión (4 nov 2026): a la vista de cualquiera era demasiado
  // fácil contactar sin pasar por XPEAK. El JSON-LD "sameAs" no se toca (SEO).
  const irARegistroInstagram = `/auth?mode=register&redirect=${encodeURIComponent(`/p/${profileSlug}`)}`;
  const cityShort = profile.zone ? profile.zone.split(',')[0].trim() : 'España';
  const priceStr = (profile as any).price > 0 ? ` Tarifa desde ${(profile as any).price}€/h.` : '';
  const availStr = (profile as any).isFlashActive ? ' Disponible ahora.' : '';
  const verifiedStr = '';
  const antiguedad = antiguedadEnXpeak(sbProfile?.created_at);
  const antiguedadStr = antiguedad ? ` ${antiguedad}.` : '';
  // En DJs "specialty" es texto libre de equipo/rider (con erratas): no va al título.
  const pageTitle = sbProfile?.role === 'dj'
    ? `Contratar ${/^dj\b/i.test(profile.name.trim()) ? '' : 'DJ '}${profile.name} en ${cityShort} | XPEAK`
    : profile.specialty
    ? `Contratar ${profile.name} · ${profile.specialty} en ${cityShort} | XPEAK`
    : `${profile.name}: Profesional de eventos en ${cityShort} | XPEAK`;
  const pageDesc = `Contrata a ${profile.name}${profile.specialty ? `, ${profile.specialty}` : ''} en ${cityShort}.${priceStr}${availStr}${verifiedStr}${antiguedadStr} ${profile.description ? profile.description.slice(0, 100) + (profile.description.length > 100 ? '…' : '') : 'Contacta directamente en XPEAK.'}`;
  const ogImage = profile.photo && profile.photo.trim().length > 5
    ? profile.photo
    : `${BASE_URL}/og-image.jpg`;

  const roleLabel: Record<string, string> = {
    dj: 'DJ & Artista', staff: 'Camarero', azafata: 'Azafata', event_manager: 'Coordinador/a de eventos',
    makeup: 'Belleza & Estética', peluqueria: 'Peluquería a Domicilio', media: 'Imagen & Media', design: 'Diseño & Visuales',
    promotor: 'Promotor', ambassador: 'Embajador', catering: 'Catering & Chef',
    mago: 'Mago & Ilusionista', bailarin: 'Bailarín & Danza', humorista: 'Humorista & Cómico',
    monologo: 'Monólogo & Stand-Up', animador: 'Animador Infantil', speaker: 'Speaker & Presentador',
    vestuario: 'Personal Shopper & Vestuario', 'photo-booth': 'Photo Booth', 'food-truck': 'Food Truck', 'disco-movil': 'Disco Móvil',
    'grupo-musical': 'Grupo Musical', 'wedding-planner': 'Wedding Planner', 'diseno-grafico': 'Diseño Gráfico',
    tecnico: 'Técnico de Sonido y Montaje', alquiler: 'Alquiler de Equipos', limpieza: 'Servicio de Limpieza', navidad: 'Especial Navidad', local_eventos: 'Local para eventos', camarero: 'Camarero',
  };

  // Related profiles: Supabase results for real profiles, static data for
  // demo-only profiles — antes comprobaba isUUID (si la URL era un UUID
  // crudo), pero todas las URLs reales usan slug, así que esa condición
  // siempre era falsa y mostraba profesionales inventados ("Luna Deep",
  // "MC Ráfaga") como "similares" en el 100% de los perfiles reales.
  const relatedProfiles = sbProfile
    ? related.map(r => ({
        key: r.user_id,
        name: r.display_name,
        role: r.role,
        specialty: r.specialty ?? '',
        zone: r.zone ?? '',
        href: `/p/${toSlug(r.display_name ?? '') || r.user_id}`,
        rating: 0,
        id: r.user_id,
        photo: r.photo_url ?? '',
      }))
    : profiles
        .filter(p => p.role === profile.role && p.id !== (staticProfile?.id ?? -1))
        .slice(0, 3)
        .map(p => ({ key: String(p.id), name: p.name, role: p.role, specialty: p.specialty, zone: p.zone ?? '', href: `/p/${toSlug(p.name)}`, rating: p.rating, id: p.id, photo: p.photo ?? '' }));

  const fadeUp: Variants = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } } };
  const stagger = { show: { transition: { staggerChildren: 0.1 } } };
  const responseBucketText = responseBucketLabel(sbProfile?.response_bucket ?? null);

  const sesiones = setsVisibles(extraMedia.audio_session_urls ?? [], limites, 5);
  const portafolio = limites
    ? portafolioVisible(sbProfile?.portfolio_urls ?? [], extraMedia.video_session_urls ?? [], limites)
    : { fotos: (sbProfile?.portfolio_urls ?? []).slice(0, 9), videos: (extraMedia.video_session_urls ?? []).slice(0, 3) };
  const mixAparte = !!audioEmbed && !sesiones.includes(sbProfile?.audio_embed_url ?? '');
  const numSets = sesiones.length + (mixAparte ? 1 : 0);
  const totalSeguidoresDJ = resumenDJ?.seguidores ?? seguidores ?? 0;
  const pestanasDJ: PestanaDJ[] = [
    ...(numSets > 0 || (extraMedia.production_urls?.length ?? 0) > 0 ? ['sets' as const] : []),
    ...(repostsHechos.length > 0 ? ['reposts' as const] : []),
    'sobre',
    'resenas',
    ...(publicPosts.length > 0 ? ['actividad' as const] : []),
    // Seguidores al final y solo con 3 o más: "Todavía no le sigue nadie" como
    // primera pestaña se lee como señal negativa (4 nov 2026).
    ...(totalSeguidoresDJ >= 3 ? ['seguidores' as const] : []),
  ];
  const precioDJ = (profile as { price?: number }).price ? `Desde ${(profile as { price?: number }).price}€${unidadTarifa(profile.role, true)}` : null;
  const pestana: PestanaDJ = pestanaElegida && pestanasDJ.includes(pestanaElegida) ? pestanaElegida : pestanasDJ[0];

  const chipsMovil = (
    <div className="chips-movil">
              {/* Role badge + seguir + compartir */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-black px-3 py-1.5 rounded-full"
                  style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.25)', color: '#fff' }}>
                  {roleLabel[profile.role] ?? profile.role}
                </span>
                {sbProfile && authUser?.id !== sbProfile.user_id && (
                  <FollowButton viewerId={authUser?.id} followedUserId={sbProfile.user_id} />
                )}
                <ShareProfileButton name={profile.name} roleLabel={roleLabel[profile.role] ?? profile.role} url={profileUrl} />
              </div>

              {/* Tags — solo lo que ayuda a decidir de un vistazo lleva el
                  dorado sólido (verificado, en vivo). El resto (vistas,
                  antigüedad, badges de rol) va en un tono neutro para no
                  competir entre sí: con 7-9 chips del mismo peso, nada
                  destacaba. */}
              <div className="flex flex-wrap gap-2 mb-6">
                {profile.isVerified && (
                  <span className="flex items-center gap-1.5 text-xs font-black px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(212,175,55,0.85)', color: '#000', backdropFilter: 'blur(8px)' }}>
                    <BadgeCheck size={12} /> Verificado por XPEAK
                  </span>
                )}
                <InsigniaReyDirecto rey={sbProfile?.rey_directo} />
                <PildoraHeroDirecto userId={sbProfile?.user_id} />
                {seoReviews.length > 0 && (
                  <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}>
                    <Star size={11} fill="#fff" /> {(seoReviews.reduce((s, r) => s + r.rating, 0) / seoReviews.length).toFixed(1)} ({seoReviews.length})
                  </span>
                )}
                {profile.zone && (
                  <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}>
                    <MapPin size={11} /> {profile.zone}
                  </span>
                )}
                {(profile as any).price > 0 ? (
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}>
                    Desde {(profile as any).price}€/h
                  </span>
                ) : (
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}>
                    Precio a consultar
                  </span>
                )}
                <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full"
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.75)' }}>
                  <Zap size={11} /> {responseBucketText}
                </span>
                {weeklyViews !== null && weeklyViews >= 3 && (
                  <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.75)' }}>
                    {weeklyViews} vistas esta semana
                  </span>
                )}
                {antiguedad && (
                  <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.75)' }}>
                    <Clock size={11} /> {antiguedad}
                  </span>
                )}
                {profile.badges.slice(0, 2).map(b => (
                  <span key={b} className="text-xs font-semibold px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.75)' }}>
                    {b}
                  </span>
                ))}
              </div>

              {/* Redes: Instagram, TikTok y Facebook */}
              {sbProfile && <RedesFicha redes={sbProfile} userId={sbProfile.user_id} origen="perfil_publico" estilo="cristal" logueado={!!authUser} registroHref={irARegistroInstagram} className="mb-4" />}

    </div>
  );

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={profileUrl} />

        {/* Open Graph */}
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDesc} />
        <meta property="og:type" content="profile" />
        <meta property="og:url" content={profileUrl} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:site_name" content="XPEAK" />
        <meta property="og:locale" content="es_ES" />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDesc} />
        <meta name="twitter:image" content={ogImage} />

        {/* JSON-LD Person */}
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          "name": profile.name,
          "jobTitle": profile.specialty || roleLabel[profile.role] || profile.role,
          "description": profile.description || `${profile.name}, ${profile.specialty} en ${cityShort}. Disponible para bodas, comuniones y eventos en España.`,
          "url": profileUrl,
          "image": ogImage,
          "address": {
            "@type": "PostalAddress",
            "addressLocality": cityShort,
            "addressCountry": "ES"
          },
          "worksFor": {
            "@type": "Organization",
            "name": "XPEAK",
            "url": BASE_URL
          },
          ...((profile as any).price > 0 ? {
            "offers": {
              "@type": "Offer",
              "name": `Contratar ${profile.name} para eventos`,
              "description": `Tarifa de ${profile.name}, ${profile.specialty} en ${cityShort}`,
              "priceSpecification": {
                "@type": "UnitPriceSpecification",
                "price": (profile as any).price,
                "priceCurrency": "EUR",
                "unitText": "hora"
              },
              "priceValidUntil": `${new Date().getFullYear()}-12-31`,
              "availability": sbProfile?.is_flash_active ? "https://schema.org/InStock" : "https://schema.org/LimitedAvailability",
              "areaServed": {
                "@type": "Country",
                "name": "España"
              },
              "seller": { "@type": "Person", "name": profile.name },
              "potentialAction": {
                "@type": "ReserveAction",
                "target": {
                  "@type": "EntryPoint",
                  "urlTemplate": profileUrl,
                  "actionPlatform": ["https://schema.org/DesktopWebPlatform", "https://schema.org/MobileWebPlatform"]
                },
                "result": { "@type": "Reservation", "name": `Reserva de ${profile.name} para tu evento` }
              }
            }
          } : {}),
          ...(profile.badges && profile.badges.length > 0 ? { "knowsAbout": profile.badges } : {}),
          ...(() => {
            const sameAs = [
              sbProfile?.instagram ? instagramUrl(sbProfile.instagram).replace('instagram.com', 'www.instagram.com') : null,
              sbProfile?.tiktok ? tiktokUrl(sbProfile.tiktok) : null,
              facebookRuta(sbProfile?.facebook) ? facebookUrl(sbProfile!.facebook!) : null,
            ].filter(Boolean);
            return sameAs.length ? { sameAs } : {};
          })(),
          ...(seoReviews.some((r) => (r.comment ?? '').trim().length > 4) ? {
            // Reseñas individuales (20 dic 2026): además de la media, las 5 últimas con texto.
            "review": seoReviews.filter((r) => (r.comment ?? '').trim().length > 4).slice(0, 5).map((r) => ({
              "@type": "Review",
              "author": { "@type": "Person", "name": (r.reviewer_name ?? 'Cliente').trim() || 'Cliente' },
              ...(r.created_at ? { "datePublished": r.created_at.slice(0, 10) } : {}),
              "reviewBody": (r.comment ?? '').trim(),
              "reviewRating": { "@type": "Rating", "ratingValue": r.rating, "bestRating": "5", "worstRating": "1" },
            })),
          } : {}),
          ...(seoReviews.length > 0 ? {
            "aggregateRating": {
              "@type": "AggregateRating",
              "ratingValue": (seoReviews.reduce((s, r) => s + r.rating, 0) / seoReviews.length).toFixed(1),
              "reviewCount": seoReviews.length,
              "bestRating": "5",
              "worstRating": "1"
            }
          } : {}),
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "XPEAK", "item": BASE_URL },
            { "@type": "ListItem", "position": 2, "name": roleLabel[profile.role] || 'Profesionales', "item": `${BASE_URL}/directorio/${directorioSlugDeRol(profile.role)}` },
            ...(cityShort !== 'España' ? [{ "@type": "ListItem", "position": 3, "name": cityShort, "item": `${BASE_URL}/contratar-dj/${toSlug(cityShort)}` }] : []),
            { "@type": "ListItem", "position": cityShort !== 'España' ? 4 : 3, "name": profile.name, "item": profileUrl },
          ]
        })}</script>
      </Helmet>

      {/* pb en móvil (rem, escala con fuente del sistema) reserva el espacio de
          la barra fija inferior para que nunca tape botones/contenido, ni con
          el tamaño de fuente de accesibilidad grande activado. */}
      <div className="min-h-screen pb-[6.5rem] md:pb-0" style={{ background: '#ffffff', color: '#222' }}>
        {/* Nav */}
        <nav className="sticky top-0 z-50 px-5 pb-3 flex items-center justify-between"
          style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(0,0,0,0.07)', paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}>
          <button onClick={volver} className="flex items-center gap-2 text-sm font-bold tracking-widest uppercase transition-all hover:opacity-60"
            style={{ color: '#333' }}>
            <ArrowLeft size={14} /> XPEAK
          </button>
          <div className="flex items-center gap-2">
            {(profile as any).isSeed && (
              <span className="flex items-center gap-1.5 text-xs font-black px-3 py-1.5 rounded-full"
                style={{ background: 'rgba(0,0,0,0.7)', color: '#fff' }}>
                Perfil de ejemplo
              </span>
            )}
            {profile.isFlashActive && (
              <span className="flex items-center gap-1.5 text-xs font-black px-3 py-1.5 rounded-full"
                style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', color: '#16a34a' }}>
                <Zap size={11} fill="#16a34a" /> DISPONIBLE
              </span>
            )}
            {scrolledPastHero && (
              <button
                onClick={handleContactClick}
                className="hidden md:flex items-center gap-1.5 px-4 py-2 rounded-xl font-black text-sm transition-all hover:scale-105 active:scale-95"
                style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000', boxShadow: '0 4px 15px rgba(212,175,55,0.3)' }}>
                <MessageCircle size={14} /> Escríbele
              </button>
            )}
          </div>
        </nav>

        {esDJ ? (
          <CabeceraArtistaDJ
            directo={directoCabecera}
            nombre={profile.name}
            foto={profile.photo || null}
            fotoPrevia={fotoPrevia}
            banner={bannerDJ ?? sesiones.map(u => fichasSet[u]?.portada_url).find(Boolean) ?? (profile.photo || null)}
            zona={profile.zone || null}
            estilos={sbProfile?.genres ?? []}
            verificado={!!profile.isVerified}
            onCambiarBanner={esMiPerfilDJ ? f => cambiarImagenArtista('banner', f) : undefined}
            onCambiarFoto={esMiPerfilDJ ? f => cambiarImagenArtista('foto', f) : undefined}
            subiendo={subiendoImagen}
            podio={mejorPuestoDJ}
            premio={premioConcursoDe(sbProfile?.user_id)}
            acciones={<>
              {/* 9 dic 2026: el botón dorado grande era "Seguir" y quien venía a
                  contratar no veía cómo escribirle. Escribir va primero y en
                  dorado; seguir queda al lado, en blanco. */}
              {sbProfile && authUser?.id !== sbProfile.user_id && (
                <button type="button" {...toque('escribir')}
                  onClick={() => {
                    if (authUser && sbProfile.user_id) abrirChat(sbProfile.user_id);
                    else handleContactClick();
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-black px-5 py-2.5 rounded-full transition-all hover:scale-105"
                  style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000' }}>
                  <MessageCircle size={15} /> Escríbele
                </button>
              )}
              {sbProfile && authUser?.id !== sbProfile.user_id && (authUser ? (
                <FollowButton viewerId={authUser.id} followedUserId={sbProfile.user_id} claro />
              ) : (
                // Sin sesión FollowButton no se pinta: aquí sí, para la cuenta de artista.
                <button type="button" {...toque('seguir')}
                  onClick={() => navigate(`/auth?mode=register&redirect=${encodeURIComponent(window.location.pathname)}`)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold px-5 py-2.5 rounded-full transition-all hover:scale-105"
                  style={{ background: '#fff', border: '1.5px solid rgba(212,175,55,0.6)', color: '#8B6A00' }}>
                  <UserPlus size={15} /> Seguir
                </button>
              ))}
              <ShareProfileButton name={profile.name} roleLabel={roleLabel[profile.role] ?? profile.role} url={profileUrl} />
            </>}
          />
        ) : (<>
        {/* ═══════════ HERO full-width ═══════════ */}
        {/* min(80vw, 75vh), aquí y en el contenido: con minHeight 80vw y maxHeight 92vh, en horizontal
            (iPad 1024x768, escritorio) el mínimo superaba al máximo, ganaba el
            mínimo y nombre y "Escríbele ahora" quedaban bajo el pliegue. */}
        <div className="relative overflow-hidden" style={{ minHeight: 'min(80vw, 75vh)' }}>
          {/* Fondo: foto a pantalla completa o gradiente */}
          {profile.photo && profile.photo.trim().length > 5 ? (
            <div className="absolute inset-0 z-0" style={fotoPrevia ? { background: `url("${fotoPrevia}") 50% 15% / cover` } : undefined}>
              {/* El hero mide hasta 80vw de alto: con object-top la cara
                  queda fuera de encuadre en la mayoría de fotos (retrato
                  vertical estirado). 50% 15% la mantiene visible. */}
              {/* Es el elemento LCP de la página (foto a pantalla completa en el
                  hero). Sin eager/fetchPriority el navegador la trataba como
                  baja prioridad hasta medir el layout, igual que ya corrige
                  el HTML del prerender (prerender-meta.mjs) — aquí faltaba en
                  el componente React real que monta después. */}
              {fotoEntera && (
                <img src={fotoOptimizada(profile.photo, 400)} alt="" aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover scale-110" style={{ filter: 'blur(32px) brightness(0.55)' }} />
              )}
              <img src={fotoOptimizada(profile.photo, 1200)} alt={profile.name} data-viaje="foto"
                className={`relative w-full h-full ${fotoEntera ? 'object-contain' : 'object-cover'}`}
                style={{ objectPosition: fotoEntera ? '78% 50%' : '50% 15%' }} loading="eager" fetchPriority="high"
                ref={medirFotoCabecera} onLoad={e => medirFotoCabecera(e.currentTarget)} />
            </div>
          ) : (
            <div className="absolute inset-0 z-0" style={{ background: 'linear-gradient(135deg, #C8820A 0%, #D4511A 35%, #C23460 65%, #8B1A6B 100%)' }}>
              <div className="absolute inset-0 flex items-center justify-center opacity-10">
                <GeometricAvatar role={profile.role as any} seed={profile.id} size={300} isLive={false} />
              </div>
            </div>
          )}

          {/* Gradiente overlay abajo */}
          <div data-viaje="velo" className="absolute inset-0 z-1" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.6) 70%, rgba(0,0,0,0.9) 100%)' }} />

          {/* Contenido sobre la foto — anclado abajo */}
          <motion.div className="relative z-10 flex flex-col justify-end px-5 md:px-8 pb-8 md:pb-12"
            style={{ minHeight: 'min(80vw, 75vh)' }}
            initial={fotoPrevia || window.__SSR_HTML__?.ruta === window.location.pathname ? false : 'hidden'} animate="show" variants={stagger}>

            <motion.div variants={fadeUp}>
              <div className="hidden md:block">
              {/* Role badge + seguir + compartir */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-black px-3 py-1.5 rounded-full"
                  style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.25)', color: '#fff' }}>
                  {roleLabel[profile.role] ?? profile.role}
                </span>
                {sbProfile && authUser?.id !== sbProfile.user_id && (
                  <FollowButton viewerId={authUser?.id} followedUserId={sbProfile.user_id} />
                )}
                <ShareProfileButton name={profile.name} roleLabel={roleLabel[profile.role] ?? profile.role} url={profileUrl} />
              </div>

              </div>
              {/* Nombre grande */}
              <h1 data-viaje="nombre" className="font-black tracking-tight mb-1 w-fit" style={{ fontSize: 'clamp(1.8rem, 8vw, 5rem)', lineHeight: 1.05, letterSpacing: '-0.03em', color: '#fff', textShadow: '0 2px 20px rgba(0,0,0,0.4)' }}>
                {profile.name}
              </h1>

              {profile.specialty && (
                <div className="mb-3 max-w-[85vw] md:max-w-[80vw]">
                  <p className={`text-xs sm:text-sm font-semibold ${espAbierta ? '' : 'line-clamp-2 md:truncate'}`} style={{ color: 'rgba(255,255,255,0.75)' }}>{profile.specialty}</p>
                  {profile.specialty.length > 70 && (
                    <button type="button" onClick={() => setEspAbierta(v => !v)}
                      className="md:hidden text-xs font-bold underline mt-0.5" style={{ color: '#fff' }}>
                      {espAbierta ? 'Leer menos' : 'Leer más'}
                    </button>
                  )}
                </div>
              )}

              <div className="hidden md:block">
              {/* Tags — solo lo que ayuda a decidir de un vistazo lleva el
                  dorado sólido (verificado, en vivo). El resto (vistas,
                  antigüedad, badges de rol) va en un tono neutro para no
                  competir entre sí: con 7-9 chips del mismo peso, nada
                  destacaba. */}
              <div className="flex flex-wrap gap-2 mb-6">
                {profile.isVerified && (
                  <span className="flex items-center gap-1.5 text-xs font-black px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(212,175,55,0.85)', color: '#000', backdropFilter: 'blur(8px)' }}>
                    <BadgeCheck size={12} /> Verificado por XPEAK
                  </span>
                )}
                <InsigniaReyDirecto rey={sbProfile?.rey_directo} />
                <PildoraHeroDirecto userId={sbProfile?.user_id} />
                {seoReviews.length > 0 && (
                  <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}>
                    <Star size={11} fill="#fff" /> {(seoReviews.reduce((s, r) => s + r.rating, 0) / seoReviews.length).toFixed(1)} ({seoReviews.length})
                  </span>
                )}
                {profile.zone && (
                  <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}>
                    <MapPin size={11} /> {profile.zone}
                  </span>
                )}
                {(profile as any).price > 0 ? (
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}>
                    Desde {(profile as any).price}€/h
                  </span>
                ) : (
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}>
                    Precio a consultar
                  </span>
                )}
                <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full"
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.75)' }}>
                  <Zap size={11} /> {responseBucketText}
                </span>
                {weeklyViews !== null && weeklyViews >= 3 && (
                  <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.75)' }}>
                    {weeklyViews} vistas esta semana
                  </span>
                )}
                {antiguedad && (
                  <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.75)' }}>
                    <Clock size={11} /> {antiguedad}
                  </span>
                )}
                {profile.badges.slice(0, 2).map(b => (
                  <span key={b} className="text-xs font-semibold px-3 py-1.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.75)' }}>
                    {b}
                  </span>
                ))}
              </div>

              </div>
              <div className="hidden md:block">
              {/* Redes: Instagram, TikTok y Facebook */}
              {sbProfile && <RedesFicha redes={sbProfile} userId={sbProfile.user_id} origen="perfil_publico" estilo="cristal" logueado={!!authUser} registroHref={irARegistroInstagram} className="mb-4" />}

              </div>
              {/* CTA — directo a mensajes si logueado. Oculto en móvil: el sticky bottom ya lo cubre */}
              <div className="hidden md:flex gap-3 flex-wrap">
                <button {...toque('escribir')}
                  onClick={() => {
                    if (authUser && sbProfile?.user_id) {
                      abrirChat(sbProfile.user_id);
                    } else {
                      handleContactClick();
                    }
                  }}
                  className="flex items-center gap-2 px-7 py-3.5 rounded-2xl font-black text-base transition-all hover:scale-105 active:scale-95"
                  style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000', boxShadow: '0 8px 30px rgba(212,175,55,0.4)' }}>
                  <MessageCircle size={18} />
                  Escríbele ahora
                </button>
                {sbProfile && (
                  <button {...toque('evento')}
                    onClick={handleAddToCart}
                    disabled={inCart}
                    className="flex items-center gap-2 px-6 py-3.5 rounded-2xl font-black text-base transition-all hover:scale-105 active:scale-95 disabled:hover:scale-100"
                    style={inCart
                      ? { background: 'rgba(34,197,94,0.1)', border: '1.5px solid rgba(34,197,94,0.4)', color: '#16a34a' }
                      : { background: '#fff', border: '1.5px solid rgba(0,0,0,0.12)', color: '#333' }}>
                    {inCart ? <Check size={18} /> : <Plus size={18} />}
                    {inCart ? 'En tu evento' : 'Añadir a mi evento'}
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        </div>
        {/* Móvil: la foto va limpia; chips, seguir/compartir e Instagram debajo */}
        <div className="md:hidden px-4 pt-4 pb-2" style={{ background: '#FFFDF7' }}>
          <div className="rounded-2xl p-4" style={{ background: '#1a160d' }}>{chipsMovil}</div>
        </div>
        </>)}

        {/* ═══════════ CONTENIDO ═══════════ */}
        {/* DJ: dos columnas como Hearthis (contenido + lateral con cifras y contratar). */}
        <div className={esDJ ? 'max-w-6xl mx-auto px-4 sm:px-5 pb-24 pt-4 md:pt-6 md:grid md:grid-cols-[minmax(0,1fr)_18.5rem] md:gap-10' : 'max-w-3xl mx-auto px-5 pb-24 pt-8'}>
          <div className="flex flex-col gap-8">

          {!esDJ && <BloqueDirectoFicha userId={sbProfile?.user_id} nombre={profile.name} onContactar={handleContactClick} />}

          {esDJ && (
            <>
              {/* En móvil no hay columna lateral: precio y cifras van aquí. */}
              <div className="md:hidden flex flex-col gap-3">
                <p className="text-sm" style={{ color: '#333' }}>
                  <b className="text-lg font-black" style={{ color: '#111' }}>{precioDJ ?? 'Precio a consultar'}</b> · Contrato directo
                </p>
                <ContadoresDJ sets={numSets} seguidores={seguidores} resenas={seoReviews.length} onIr={setPestanaElegida} />
              </div>
              <PestanasPerfilDJ pestanas={pestanasDJ} activa={pestana} onCambiar={setPestanaElegida}
                cuentas={{ sets: numSets, reposts: repostsHechos.length, seguidores: resumenDJ?.seguidores ?? seguidores ?? 0, resenas: seoReviews.length, actividad: publicPosts.length }} />
            </>
          )}

          {/* Tarjeta precio — sin CTA duplicado (en el DJ va en la cabecera de artista) */}
          {!esDJ && <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}
            className="rounded-2xl p-5"
            style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.07)' }}>
            <div>
              {(profile as any).price > 0 ? (
                <>
                  <span className="text-3xl font-black" style={{ color: '#111' }}>{(profile as any).price}€</span>
                  <span className="text-sm font-semibold ml-1" style={{ color: '#333' }}>{unidadTarifa((profile as any).role)}</span>
                </>
              ) : (
                <span className="text-2xl font-black" style={{ color: '#111' }}>Precio a consultar</span>
              )}
            </div>
            <p className="text-xs mt-1" style={{ color: '#333' }}>
              {profile.zone && `${profile.zone} · `}Contrato directo · Pago acordado con el profesional
            </p>
          </motion.div>}

          <PanelPerfilDJ id="sobre" esDJ={esDJ} activa={pestana}>
          {esDJ && !profile.description && !extraMedia.bio_video_url && (
            <p className="text-sm rounded-2xl p-5" style={{ color: '#555', background: '#ffffff', border: '1px solid rgba(0,0,0,0.07)' }}>
              {profile.name} todavía no ha escrito su presentación. Puedes escribirle para preguntarle por su estilo y su equipo.
            </p>
          )}
          {/* Video — mobile-first: show before bio for max impact */}
          {extraMedia.bio_video_url && (() => {
            const url = extraMedia.bio_video_url!;
            if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)) {
              return (
                <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
                  <div className="rounded-2xl overflow-hidden" style={{ aspectRatio: '16/9', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                    <video src={url} controls playsInline className="w-full h-full object-cover" />
                  </div>
                </motion.div>
              );
            }
            const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([a-zA-Z0-9_-]{11})/);
            const vm = url.match(/vimeo\.com\/(\d+)/);
            const embed = yt ? `https://www.youtube.com/embed/${yt[1]}` : vm ? `https://player.vimeo.com/video/${vm[1]}` : null;
            if (!embed) return null;
            return (
              <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
                <div className="rounded-2xl overflow-hidden" style={{ aspectRatio: '16/9', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                  <iframe src={embed} className="w-full h-full" allowFullScreen title="Vídeo presentación" loading="lazy" />
                </div>
              </motion.div>
            );
          })()}

          {/* Bio */}
          {profile.description && (
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
              <h2 className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#8B6A00' }}>Sobre mí</h2>
              <p className="text-base leading-relaxed" style={{ color: '#333' }}>{profile.description}</p>
            </motion.div>
          )}

          {/* Condiciones del profesional — antes de cualquier CTA de contacto:
              quien escriba ya sabe a qué atenerse, y quien no las acepte no le
              hace perder el tiempo. Si no ha declarado ninguna, no se pinta. */}
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
            {/* sbProfile, no profile: `profile` es un remapeo a camelCase que no
                copia estas columnas, y duplicarlas ahi solo para esto seria un
                sitio mas donde olvidarse de anadir la siguiente. */}
            <CondicionesPublicas p={(sbProfile ?? {}) as any} nombre={profile.name} />
          </motion.div>

          {/* Detalles del espacio (locales para eventos) — aforo, pernocta,
              precio/hora, precio/evento y distancia desde Madrid: 5 campos
              que ya se guardaban en BD pero no se mostraban en ningún sitio,
              pese a que el copy SEO público afirma "cada ficha muestra
              aforo". Solo se pinta si el local declaró al menos uno. */}
          {profile.role === 'local_eventos' && (
            (profile as any).venueCapacity || (profile as any).allowsOvernight ||
            (profile as any).pricePerHour > 0 || (profile as any).pricePerEvent > 0 ||
            (profile as any).distanceFromMadridKm > 0
          ) && (
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}
              className="rounded-2xl p-5" style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.2)' }}>
              <h2 className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#8B6A00' }}>Detalles del espacio</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {(profile as any).venueCapacity > 0 && (
                  <div className="flex items-start gap-2">
                    <Building2 size={15} style={{ color: '#8A6D0F', marginTop: 1 }} />
                    <div>
                      <p className="text-sm font-bold" style={{ color: '#222' }}>{(profile as any).venueCapacity} personas</p>
                      <p className="text-xs" style={{ color: '#666' }}>Aforo</p>
                    </div>
                  </div>
                )}
                {(profile as any).allowsOvernight && (
                  <div className="flex items-start gap-2">
                    <Moon size={15} style={{ color: '#8A6D0F', marginTop: 1 }} />
                    <div>
                      <p className="text-sm font-bold" style={{ color: '#222' }}>Sí</p>
                      <p className="text-xs" style={{ color: '#666' }}>Permite pernoctar</p>
                    </div>
                  </div>
                )}
                {(profile as any).pricePerHour > 0 && (
                  <div className="flex items-start gap-2">
                    <Clock size={15} style={{ color: '#8A6D0F', marginTop: 1 }} />
                    <div>
                      <p className="text-sm font-bold" style={{ color: '#222' }}>{(profile as any).pricePerHour}€<span className="font-medium" style={{ color: '#666' }}>/hora</span></p>
                      <p className="text-xs" style={{ color: '#666' }}>Precio orientativo</p>
                    </div>
                  </div>
                )}
                {(profile as any).pricePerEvent > 0 && (
                  <div className="flex items-start gap-2">
                    <BadgeCheck size={15} style={{ color: '#8A6D0F', marginTop: 1 }} />
                    <div>
                      <p className="text-sm font-bold" style={{ color: '#222' }}>{(profile as any).pricePerEvent}€<span className="font-medium" style={{ color: '#666' }}>/evento</span></p>
                      <p className="text-xs" style={{ color: '#666' }}>Precio orientativo</p>
                    </div>
                  </div>
                )}
                {(profile as any).distanceFromMadridKm > 0 && (
                  <div className="flex items-start gap-2">
                    <Navigation size={15} style={{ color: '#8A6D0F', marginTop: 1 }} />
                    <div>
                      <p className="text-sm font-bold" style={{ color: '#222' }}>{(profile as any).distanceFromMadridKm} km</p>
                      <p className="text-xs" style={{ color: '#666' }}>Desde Madrid</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Equipo en alquiler (rol 'alquiler', principal o secundario) */}
          {(profile as any).rentalEquipment && (profile as any).rentalEquipment.length > 0 && (
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}
              className="rounded-2xl p-5" style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.2)' }}>
              <h2 className="text-xs font-black uppercase tracking-widest mb-2" style={{ color: '#8B6A00' }}>Equipo en alquiler</h2>
              <p className="text-sm mb-3" style={{ color: '#333' }}>{profile.name} alquila este equipo para eventos.</p>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {(profile as any).rentalEquipment.map((s: string) => (
                  <span key={s} className="text-xs font-bold px-2.5 py-1 rounded-full"
                    style={{ background: '#fff', border: '1px solid rgba(212,175,55,0.3)', color: '#555' }}>
                    {s}
                  </span>
                ))}
              </div>
              <button onClick={handleContactClick}
                className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all hover:scale-[1.02]"
                style={{ background: '#D4AF37', color: '#000' }}>
                Pedir disponibilidad
              </button>
            </motion.div>
          )}

          {/* Clases particulares (bailarines) */}
          {profile.role === 'bailarin' && (profile as any).offersClasses && (
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}
              className="rounded-2xl p-5" style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.2)' }}>
              <h2 className="text-xs font-black uppercase tracking-widest mb-2" style={{ color: '#8B6A00' }}>💃 Clases particulares</h2>
              <p className="text-sm mb-3" style={{ color: '#333' }}>{profile.name} también da clases particulares de baile.</p>
              {(profile as any).classStyles && (profile as any).classStyles.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {(profile as any).classStyles.map((s: string) => (
                    <span key={s} className="text-xs font-bold px-2.5 py-1 rounded-full"
                      style={{ background: '#fff', border: '1px solid rgba(212,175,55,0.3)', color: '#555' }}>
                      {s}
                    </span>
                  ))}
                </div>
              )}
              {(profile as any).classPrice != null && (profile as any).classPrice > 0 && (
                <p className="text-sm font-bold mb-3" style={{ color: '#222' }}>
                  Desde €{(profile as any).classPrice}<span className="font-medium" style={{ color: '#666' }}>/hora</span>
                </p>
              )}
              <button onClick={handleContactClick}
                className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all hover:scale-[1.02]"
                style={{ background: '#D4AF37', color: '#000' }}>
                <MessageCircle size={15} /> Contactar para clases
              </button>
            </motion.div>
          )}

          {/* Busca pareja de baile (bailarines) */}
          {profile.role === 'bailarin' && (profile as any).seekingDancePartner && (
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}
              className="rounded-2xl p-5" style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.2)' }}>
              <h2 className="text-xs font-black uppercase tracking-widest mb-2" style={{ color: '#8B6A00' }}>🤝 Busca pareja de baile</h2>
              <p className="text-sm mb-3" style={{ color: '#333' }}>
                {profile.name} está buscando pareja de baile fija
                {(profile as any).danceRole === 'lead' ? ' · leader' : (profile as any).danceRole === 'follow' ? ' · follower' : (profile as any).danceRole === 'ambos' ? ' · baila ambos roles' : ''}
                {(profile as any).danceLevel ? `, nivel ${(profile as any).danceLevel.toLowerCase()}` : ''}.
              </p>
              <button onClick={handleContactClick}
                className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all hover:scale-[1.02]"
                style={{ background: '#D4AF37', color: '#000' }}>
                <MessageCircle size={15} /> Contactar
              </button>
            </motion.div>
          )}
          </PanelPerfilDJ>

          <PanelPerfilDJ id="sets" esDJ={esDJ} activa={pestana}>
          {audioEmbed && (
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
              <div className="flex items-center gap-2 mb-4">
                <Headphones size={14} style={{ color: '#D4AF37' }} />
                <span className="text-xs font-black uppercase tracking-[0.2em]" style={{ color: '#8B6A00' }}>Mix</span>
              </div>
              <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                <EmbedDiferido src={audioEmbed.embedUrl} tipo={audioEmbed.type} titulo="Mix" autor={profile.name}
                  alto={audioEmbed.type === 'SoundCloud' ? 166 : audioEmbed.type === 'HearThis' ? ALTO_HEARTHIS : 120} />
              </div>
            </motion.div>
          )}

          {sesiones.length > 0 && (
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
              {/* En el perfil de DJ la pestaña ya se llama Sets: sin título repetido. */}
              {!esDJ && (
                <div className="flex items-center gap-2 mb-4">
                  <Headphones size={14} style={{ color: '#D4AF37' }} />
                  <span className="text-xs font-black uppercase tracking-[0.2em]" style={{ color: '#8B6A00' }}>Sesiones</span>
                </div>
              )}
              <div className="flex flex-col gap-3">
                {sesiones.map((url, i) => (
                  <div key={i} className="w-full">
                    {esDJ ? (
                      <SetFilaArtista url={url} autor={profile.name} ficha={fichasSet[url] ?? null} numero={i + 1}
                        destacado={i === 0} estiloPorDefecto={sbProfile?.genres?.[0] ?? null}
                        djUserId={sbProfile?.user_id} viewerId={authUser?.id} onda={ondasSet[url]} onFichaCambiada={recargarFichas}
                        escuchas={escuchasSet[url] ?? 0} puesto={puestoDe(url)} onEscuchaRegistrada={recargarEscuchas}
                        reposts={repostsSet[url]?.reposts ?? 0} yoReposteo={!!repostsSet[url]?.yo}
                        onRepost={() => authUser ? alternarRepost(url) : navigate(`/auth?mode=register&redirect=${encodeURIComponent(window.location.pathname)}`)}
                        onIniciarSesion={() => navigate(`/auth?mode=register&redirect=${encodeURIComponent(window.location.pathname)}`)} />
                    ) : (
                      <SetCard url={url} autor={profile.name} ficha={fichasSet[url]} />
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {extraMedia.production_urls && extraMedia.production_urls.length > 0 && (
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
              <div className="flex items-center gap-2 mb-4">
                <Disc3 size={14} style={{ color: '#D4AF37' }} />
                <span className="text-xs font-black uppercase tracking-[0.2em]" style={{ color: '#8B6A00' }}>Producciones</span>
              </div>
              <div className="flex flex-col gap-3">
                {extraMedia.production_urls.slice(0, 5).map((url, i) => (
                  <div key={i} className="w-full">
                    <ProductionLink url={url} />
                  </div>
                ))}
              </div>
            </motion.div>
          )}
          </PanelPerfilDJ>

          {esDJ && (
            <>
              <PanelPerfilDJ id="reposts" esDJ={esDJ} activa={pestana}>
                <ListaReposts nombre={profile.name} reposts={repostsHechos} viewerId={authUser?.id}
                  onIniciarSesion={() => navigate(`/auth?mode=register&redirect=${encodeURIComponent(window.location.pathname)}`)} />
              </PanelPerfilDJ>
              <PanelPerfilDJ id="seguidores" esDJ={esDJ} activa={pestana}>
                <PanelSeguidores seguidores={listaSeguidores} total={resumenDJ?.seguidores ?? seguidores ?? 0} />
              </PanelPerfilDJ>
            </>
          )}

          <PanelPerfilDJ id="sobre" esDJ={esDJ} activa={pestana} continuacion>
          {/* bio_video already rendered above bio section */}

          {portafolio.fotos.length > 0 && sbProfile && (
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs font-black uppercase tracking-[0.2em]" style={{ color: '#8B6A00' }}>Portfolio</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {portafolio.fotos.map((url, i) => (
                  <div key={i} className="aspect-square rounded-2xl overflow-hidden group cursor-pointer"
                    onClick={() => window.open(url, '_blank', 'noopener')}>
                    <img src={fotoOptimizada(url, 600)} alt={`${sbProfile.display_name} ${i + 1}`}
                      className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
                      loading="lazy" />
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {portafolio.videos.length > 0 && (
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
              <div className="flex items-center gap-2 mb-4">
                <Video size={14} style={{ color: '#D4AF37' }} />
                <span className="text-xs font-black uppercase tracking-[0.2em]" style={{ color: '#8B6A00' }}>Clips</span>
              </div>
              <div className="flex flex-col gap-4">
                {portafolio.videos.map((url, i) => (
                  <video key={i} ref={el => { clipVideoRefs.current[i] = el; }} src={url} controls preload="metadata"
                    onPlay={() => pauseOtherClips(i)}
                    className="w-full rounded-2xl mx-auto"
                    style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.1)', maxHeight: '50vh', objectFit: 'contain', background: '#000' }} />
                ))}
              </div>
            </motion.div>
          )}
          </PanelPerfilDJ>

          <PanelPerfilDJ id="actividad" esDJ={esDJ} activa={pestana}>
          {publicPosts.length > 0 && (
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
              <div className="flex items-center gap-2 mb-4">
                <BookOpen size={14} style={{ color: '#D4AF37' }} />
                <span className="text-xs font-black uppercase tracking-[0.2em]" style={{ color: '#8B6A00' }}>Novedades</span>
              </div>
              <div className="flex flex-col gap-3">
                {publicPosts.map(post => <PostCard key={post.id} post={post} />)}
              </div>
            </motion.div>
          )}
          </PanelPerfilDJ>

          {/* Mismo umbral (3) que weeklyViews más abajo: un número bajo
              no debe leerse como señal negativa, y evita duplicar dos
              contadores de actividad semanal con criterios distintos. */}
          {sbProfile && !scarcity.loading && scarcity.weeklyContactRequests >= 3 && (
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
              <p className="text-xs" style={{ color: '#8A6D0F' }}>
                Contactado por {scarcity.weeklyContactRequests} {scarcity.weeklyContactRequests === 1 ? 'empresario' : 'empresarios'} esta semana
              </p>
            </motion.div>
          )}

          {/* Availability */}
          {sbProfile && (
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
              <div className="flex items-center justify-between mb-1">
                <span />
                <button
                  onClick={() => setShowCalendarHelp(true)}
                  className="text-xs font-semibold underline"
                  style={{ color: '#8A6D0F' }}
                >
                  ¿Cómo funciona?
                </button>
              </div>
              <AvailabilityCalendar
                userId={sbProfile.user_id}
                mode="view-request"
                onRequestDate={(date) => setFlashBookingDate(date)}
              />
            </motion.div>
          )}

          {flashBookingDate && (
            <FlashBookingRequestModal
              professionalName={profile.name}
              professionalRole={profile.role}
              professionalUserId={sbProfile?.user_id}
              prefilledDate={flashBookingDate}
              onClose={() => setFlashBookingDate(null)}
            />
          )}

          {showCalendarHelp && (
            <CalendarHowItWorksModal audience="organizador" onClose={() => setShowCalendarHelp(false)} />
          )}

          {trayectoria.length > 0 && <TrayectoriaSection eventos={trayectoria} />}

          {/* Reviews */}
          <PanelPerfilDJ id="resenas" esDJ={esDJ} activa={pestana}>
          {sbProfile && (
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
              <ReviewsSection
                professionalUserId={sbProfile.user_id}
                professionalName={sbProfile.display_name ?? profile.name}
                googleReviewUrl={sbProfile.google_review_url ?? null}
              />
            </motion.div>
          )}
          {/* ReviewsSection no pinta nada sin reseñas: en la pestaña quedaría en blanco. */}
          {esDJ && seoReviews.length === 0 && (
            <p className="text-sm rounded-2xl p-5" style={{ color: '#555', background: '#ffffff', border: '1px solid rgba(0,0,0,0.07)' }}>
              {profile.name} todavía no tiene reseñas. En XPEAK solo puede dejar reseña quien le ha contratado.
            </p>
          )}
          </PanelPerfilDJ>

          {/* Garantías XPEAK — siempre visible */}
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
            <h2 className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#8B6A00' }}>Por qué contratar en XPEAK</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { icon: <Shield size={20} />, title: 'Contacto directo', desc: 'El precio acordado va directo al profesional.' },
                { icon: <BadgeCheck size={20} />, title: 'Verificados', desc: 'Identidad y experiencia comprobadas por XPEAK.' },
                { icon: <Clock size={20} />, title: 'Respuesta rápida', desc: 'Contacto directo con el profesional.' },
              ].map(({ icon, title, desc }) => (
                <div key={title} className="p-4 rounded-2xl flex items-start gap-3" style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.1)' }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(212,175,55,0.1)', color: '#D4AF37' }}>{icon}</div>
                  <div>
                    <p className="text-sm font-black mb-0.5" style={{ color: '#111' }}>{title}</p>
                    <p className="text-xs leading-relaxed" style={{ color: '#222' }}>{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Profesionales similares */}
          {relatedProfiles.length > 0 && (
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
              <h2 className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#8B6A00' }}>Profesionales similares</h2>
              <div className="flex flex-col gap-2">
                {relatedProfiles.map(r => (
                  <a key={r.key} href={r.href}
                    className="flex items-center gap-3 p-3 rounded-xl transition-all hover:scale-[1.01]"
                    style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.06)' }}>
                    {r.photo ? (
                      <img src={fotoOptimizada(r.photo, 400)} alt={r.name} loading="lazy"
                        className="w-9 h-9 rounded-xl object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black flex-shrink-0"
                        style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000' }}>
                        {(r.name || 'X').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate" style={{ color: '#222' }}>{r.name}</p>
                      <p className="text-xs truncate" style={{ color: '#444' }}>{r.specialty} {r.zone ? `· ${r.zone}` : ''}</p>
                    </div>
                    <span className="text-xs font-bold" style={{ color: '#8B6A00' }}>Ver →</span>
                  </a>
                ))}
              </div>
            </motion.div>
          )}

          </div>

          {esDJ && (
            <div className="hidden md:block">
              <div className="sticky top-24">
                <LateralArtistaDJ
                  seguidores={resumenDJ?.seguidores ?? seguidores}
                  siguiendo={resumenDJ?.siguiendo ?? 0}
                  escuchasHoy={resumenDJ?.escuchas_hoy ?? 0}
                  escuchasAyer={resumenDJ?.escuchas_ayer ?? 0}
                  escuchasTotal={resumenDJ?.escuchas_total ?? 0}
                  enlaces={enlacesDeSesiones([...(extraMedia.audio_session_urls ?? []), sbProfile?.audio_embed_url ?? ''])}
                  onIrA={totalSeguidoresDJ >= 3 ? setPestanaElegida : undefined}
                  idiomas={sbProfile?.languages ?? []}
                  radioKm={sbProfile?.travel_free_km ?? null}
                  respuesta={sbProfile?.response_bucket ? responseBucketText : null}
                  sets={numSets}
                  resenas={seoReviews.length}
                  mediaResenas={seoReviews.length ? seoReviews.reduce((t, r) => t + r.rating, 0) / seoReviews.length : null}
                  precio={precioDJ}
                  zona={profile.zone || null}
                  estilos={sbProfile?.genres ?? []}
                  antiguedad={antiguedad}
                  verificado={!!profile.isVerified}
                  llamadas={<>
                    <button {...toque('escribir')}
                      onClick={() => {
                        if (authUser && sbProfile?.user_id) {
                          abrirChat(sbProfile.user_id);
                        } else {
                          handleContactClick();
                        }
                      }}
                      className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-black text-sm transition-all hover:scale-[1.02] active:scale-95"
                      style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000', boxShadow: '0 6px 20px rgba(212,175,55,0.35)' }}>
                      <MessageCircle size={16} /> Escríbele ahora
                    </button>
                    {sbProfile && (
                      <button {...toque('evento')} onClick={handleAddToCart} disabled={inCart}
                        className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-black text-sm transition-all hover:scale-[1.02] active:scale-95 disabled:hover:scale-100"
                        style={inCart
                          ? { background: 'rgba(34,197,94,0.1)', border: '1.5px solid rgba(34,197,94,0.4)', color: '#16a34a' }
                          : { background: '#fff', border: '1.5px solid rgba(0,0,0,0.12)', color: '#333' }}>
                        {inCart ? <Check size={16} /> : <Plus size={16} />}
                        {inCart ? 'En tu evento' : 'Añadir a mi evento'}
                      </button>
                    )}
                  </>}
                  extra={sbProfile ? <RedesFicha redes={sbProfile} userId={sbProfile.user_id} origen="perfil_publico" estilo="texto" logueado={!!authUser} registroHref={irARegistroInstagram} /> : null}
                />
              </div>
            </div>
          )}
        </div>

        {showContact && profile && (
          <PublicContactModal
            professionalName={profile.name}
            professionalUserId={sbProfile ? sbProfile.user_id : String(profile.id)}
            professionalRole={sbProfile ? sbProfile.role : null}
            professionalZone={sbProfile ? sbProfile.zone : null}
            isFlashActive={sbProfile?.is_flash_active ?? false}
            professionalTags={sbProfile?.genres ?? null}
            onClose={() => setShowContact(false)}
          />
        )}

        {pedirDirecto && sbProfile && profile && (
          <ParticularRequestModal onClose={() => setPedirDirecto(false)}
            profesional={{ userId: sbProfile.user_id, nombre: profile.name, servicio: servicioDeRol(sbProfile.role) }} />
        )}

        {/* Sticky CTA mobile */}
        {/* Con un modal abierto la barra se pintaba encima (mismo z-50) y tapaba el texto y el botón */}
        <div className={`fixed bottom-0 left-0 right-0 z-50 p-4 md:hidden gap-2 ${showContact || flashBookingDate || pedirDirecto ? 'hidden' : 'flex'}`}
          style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', borderTop: '1px solid rgba(0,0,0,0.07)', paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
          {sbProfile && (
            <button {...toque('evento')}
              onClick={handleAddToCart}
              disabled={inCart}
              aria-label={inCart ? 'Ya está en Mi evento' : 'Añadir a Mi evento'}
              title={inCart ? 'Ya está en Mi evento' : 'Añadir a Mi evento'}
              className="flex-shrink-0 w-14 flex items-center justify-center rounded-2xl font-black text-base transition-all active:scale-95 disabled:active:scale-100"
              style={inCart
                ? { background: 'rgba(34,197,94,0.1)', border: '1.5px solid rgba(34,197,94,0.4)', color: '#16a34a' }
                : { background: '#f5f4f0', border: '1.5px solid rgba(0,0,0,0.1)', color: '#333' }}>
              {inCart ? <Check size={18} /> : <Plus size={18} />}
            </button>
          )}
          <button {...toque('escribir')}
            onClick={() => {
              if (authUser && sbProfile?.user_id) {
                abrirChat(sbProfile.user_id);
              } else {
                handleContactClick();
              }
            }}
            className="flex-1 min-w-0 flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-base leading-tight text-center transition-all active:scale-95"
            style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000' }}>
            <MessageCircle size={18} className="flex-shrink-0" /> <span>Escríbele ahora</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default PublicProfile;
