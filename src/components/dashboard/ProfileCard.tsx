import { useState, useEffect, useRef } from 'react';
import { ProduccionesMovil } from '@/components/FundaProducciones';
import { supabase } from '@/integrations/supabase/client';
import { Star, MapPin, BadgeCheck, MessageCircle, FileText, Zap, Users, Building2, Moon, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
import { Profile } from '@/data/profiles';
import GeometricAvatar from './GeometricAvatar';
import TruncatedDescription from '@/components/TruncatedDescription';
import { ocultarContacto } from '@/lib/ocultarContacto';
import VoteButton from './VoteButton';
import LegalModal from '@/components/LegalModal';
import ContractModal from './ContractModal';
import { useProfile } from '@/hooks/useProfile';
import { timeAgo } from '@/lib/timeAgo';
import { isNative } from '@/lib/capacitor';
import { fotoOptimizada } from '@/lib/imagen';
import FollowButton from '@/components/FollowButton';
import { ajustarFotoCaptura } from '@/lib/fotoCaptura';
import { esDestacado } from '@/lib/dailyRotation';
import { premioConcursoDe } from '@/lib/concursoMadrid';
import { cobrosActivos } from '@/lib/pagos';
import { ANILLO_DESTACADO, EtiquetaDestacado } from '@/components/Destacado';
import { ficha3dDe } from '@/lib/ficha3d';
import { Ficha3dFondo, Ficha3dRecorte, estiloFicha3d, useFicha3dActiva } from '@/components/Ficha3d';
import BarraPodio from '@/components/BarraPodio';
import BotonSesion from '@/components/BotonSesion';
import ReproductorFicha from '@/components/ReproductorFicha';
import VisorVideo from '@/components/VisorVideo';
import type { PuestoPodio } from '@/hooks/usePodioSets';

const HearthisIcon = ({ size = 14 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
  </svg>
);

const milestones = [
  { votes: 50, label: 'Novato Prometedor', color: '#6ee7b7' },
  { votes: 150, label: 'En Ascenso', color: '#fbbf24' },
  { votes: 300, label: 'Favorito del Público', color: '#8A6D0F' },
  { votes: 500, label: '¡Candidato a PRO!', color: '#8A6D0F' },
];

interface ProfileCardProps {
  profile: Profile;
  /** Set del podio de los más escuchados: barra con play al pie de la foto. */
  podio?: PuestoPodio;
  onBook?: (profile: Profile) => void;
  compact?: boolean;
  showPortfolio?: boolean;
  onMessage?: (userId: string, name: string) => void;
  onNavigateSubscription?: () => void;
  /** `'resenas'` abre la ficha directamente en las reseñas (clic en la nota). */
  onViewProfile?: (profile: Profile, seccion?: 'resenas') => void;
  /** Eventos de su trayectoria confirmados por el organizador (o con contrato XPEAK). */
  eventosConfirmados?: number;
}

const ProfileCard = ({ podio, profile: p, onBook, compact, showPortfolio, onMessage, onNavigateSubscription, onViewProfile, eventosConfirmados }: ProfileCardProps) => {
  const currentUser = useProfile();
  const isRookie = p.category === 'rookie';
  const [accepted, setAccepted] = useState(() => localStorage.getItem('xpeak_norms_accepted') === 'true');
  const [showLegal, setShowLegal] = useState(false);
  const [showContract, setShowContract] = useState(false);
  const [imgError, setImgError] = useState(false);
  const realProfileId = (p as any).userId ?? p.userId ?? null;
  // Visible en cualquier card, no solo la propia (17 sep 2026): la idea es
  // que un profesional vea las vistas de otros y se fije en qué hace bien
  // quien le va mejor — mismo espíritu que el rating, que ya es público.
  // Calculado en fetchDirectoryProfiles (una sola query agregada para todo
  // el listado) en vez de un RPC por card, para no disparar 40+ peticiones
  // simultáneas en un listado de 20 perfiles.
  const weeklyViews = p.weeklyViews ?? null;
  const [voteCount, setVoteCount] = useState(0);
  const [hasVotedToday, setHasVotedToday] = useState(false);

  useEffect(() => {
    if (!isRookie || !realProfileId) return;
    supabase.from('profile_vote_counts').select('vote_count').eq('profile_id', realProfileId)
      .maybeSingle().then(({ data }) => setVoteCount(data?.vote_count ?? 0));
    if (currentUser.id) {
      supabase.from('votes' as any).select('id').eq('profile_id', realProfileId).eq('voter_id', currentUser.id)
        .maybeSingle().then(({ data }) => setHasVotedToday(!!data));
    }
  }, [isRookie, realProfileId, currentUser.id]);

  const progress = Math.min((voteCount / 500) * 100, 100);
  const currentMilestone = milestones.filter(m => voteCount >= m.votes).pop();
  const nextMilestone = milestones.find(m => voteCount < m.votes);

  const isDJ = p.role === 'dj';
  const audioUrl = (p as any).audio_embed_url || p.streamUrl;
  const audioLabel = audioUrl
    ? audioUrl.includes('mixcloud') ? 'Mixcloud'
    : audioUrl.includes('soundcloud') ? 'SoundCloud'
    : audioUrl.includes('hearthis') ? 'hearthis.at'
    : null : null;

  // Play en la foto: DJs con sesión fuera del podio (el podio ya lo lleva en su barra).
  const conPlay = !podio && isDJ && !!p.sesionUrl && !!realProfileId;

  const hasPhoto = p.photo && p.photo.length > 5 && !imgError;
  // local_eventos no usa el precio genérico (hourly_rate): tiene su propio
  // precio/hora y precio/evento, mostrado más abajo junto al aforo — mostrar
  // también "A consultar" aquí sería redundante o directamente engañoso.
  const showsPrice = !['makeup', 'peluqueria', 'vestuario', 'media', 'design', 'local_eventos'].includes(p.role);
  const priceLabel = showsPrice && p.price > 0 ? `${p.price}€${p.priceUnit}` : null;
  // No todos los roles pueden fijar tarifa de antemano (Wedding Planner,
  // Magos, artistas con caché por evento) — "A consultar" en vez de dejar
  // el precio en blanco sin explicación.
  const priceOnRequest = showsPrice && !(p.price > 0);
  // Recalculado en cada render con Date.now() — antes venía precalculado
  // desde la queryFn y quedaba congelado en la caché de React Query, así que
  // un perfil de hace 40 días seguía viéndose "Nuevo" hasta el próximo
  // refetch real (ver comentario en DirectoryView.tsx).
  const createdAtMs = (p as any).createdAt ? new Date((p as any).createdAt).getTime() : null;
  const isNew = !!(createdAtMs && (Date.now() - createdAtMs) < 30 * 24 * 60 * 60 * 1000);
  // Opt-in, no automático por fecha: ver src/lib/newOnPlatform.ts — un grupo
  // consolidado que se da de alta hoy es "nuevo en la plataforma" pero no
  // "nuevo en el sector", así que el propio grupo decide si lo activa.
  const showNewBadge = p.showNewBadge ?? false;
  // Posición destacada de Premium (18 nov 2026): solo perfiles reales de la BD; los de
  // demostración de data/profiles.ts llevan tiers de ejemplo y no deben llevar aro.
  const premio = premioConcursoDe(realProfileId);
  const destacado = !!realProfileId && esDestacado({ subscription_tier: p.subscriptionTier, photo_url: p.photo });
  // Ficha 3D (lib/ficha3d.ts): solo Premium con recorte y los dos de prueba. El DJ sale de la foto.
  const f3d = ficha3dDe(realProfileId, p.subscriptionTier, p.photo, undefined, { url: p.ficha3dUrl, foto: p.ficha3dFoto, off: p.ficha3dOff });
  const heroRef = useRef<HTMLDivElement>(null);
  useFicha3dActiva(heroRef, !!f3d);

  // Locales para eventos: aforo + precio orientativo (precio/evento si lo
  // declaran, si no precio/hora) — el copy SEO público promete que "cada
  // ficha muestra aforo y precio orientativo" y hasta ahora estos 5 campos
  // (guardados en BD) no se pintaban en ningún sitio.
  const isLocalEventos = p.role === ('local_eventos' as any) || (p as any).roles?.includes?.('local_eventos');
  const venueCapacity = isLocalEventos ? (p as any).venueCapacity : null;
  const venuePriceLabel = isLocalEventos
    ? (p as any).pricePerEvent > 0
      ? `${(p as any).pricePerEvent}€/evento`
      : (p as any).pricePerHour > 0
        ? `${(p as any).pricePerHour}€/hora`
        : null
    : null;
  const allowsOvernight = isLocalEventos ? (p as any).allowsOvernight : null;
  // Perfil de ejemplo (id fijo, ccbceb86...) del rol local_eventos: se
  // muestra en el directorio para que la categoría no se vea vacía, pero no
  // es un local real que vaya a contestar — se desactiva solo el botón de
  // contacto de ESTA ficha en concreto, sin etiquetarla como "demo" y sin
  // tocar la lógica de ningún otro perfil ni del resto de roles.
  const isEjemploNoAccionable = p.id === 'ccbceb86-556c-49b0-b09f-d325989e188e';

  return (
    <motion.div
      className={`rounded-2xl ${f3d ? 'f3d-carta overflow-visible hover:z-20' : 'overflow-x-hidden'} flex flex-col transition-all duration-200 hover:scale-[1.01]${isNative ? ' clay-card' : ''}`}
      style={{
        background: '#ffffff',
        border: destacado ? '1px solid rgba(212,175,55,0.6)' : '1px solid rgba(0,0,0,0.08)',
        boxShadow: destacado ? ANILLO_DESTACADO : '0 1px 3px rgba(0,0,0,0.06)',
      }}
      whileHover={{ boxShadow: destacado ? ANILLO_DESTACADO : '0 8px 28px rgba(0,0,0,0.12)' }}
    >
      {/* ── FOTO HERO ── */}
      {/* Cuadrado en desktop, no apaisado: con pb-62% solo cabía una franja de
          un retrato vertical (el 42% de la foto), así que o se cortaba la
          cabeza o el cuerpo — no había object-position que lo salvara. En
          cuadrado entra el 67%: cara y torso, que es lo que se quiere ver.
          Móvil ya iba bien porque su hueco es vertical. */}
      <div ref={heroRef} className={`relative pb-[100%]${f3d ? ' f3d-hero' : ''}`} style={f3d ? estiloFicha3d(f3d) : undefined}>
        <div className="absolute inset-0 rounded-t-2xl sm:rounded-b-none" style={{ overflow: 'hidden' }}>
          {hasPhoto ? (
            <img src={fotoOptimizada(p.photo, 600)} alt={p.name} loading="lazy" className="w-full h-full object-cover"
              // Los retratos traen la cara en el tercio superior: centrar el
              // recorte la dejaba a ras del borde. 10% da aire sobre la cabeza.
              style={{ objectPosition: '50% 10%' }}
              ref={ajustarFotoCaptura} onLoad={e => ajustarFotoCaptura(e.currentTarget)}
              onError={() => setImgError(true)} />
          ) : (
            /* Sin foto el hueco es grande (214px de alto en móvil): un avatar
               de 80px centrado dejaba ~63% de fondo vacío, y el degradado a
               rgba(0,0,0,0.6) sobre tarjeta blanca se leía como un bloque gris.
               Un avatar mayor y un fondo dorado suave lo integran con la
               tarjeta en vez de dejar ese hueco gris. */
            <div className="w-full h-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,rgba(212,175,55,0.18),rgba(212,175,55,0.06))' }}>
              <GeometricAvatar role={p.role as any} seed={p.id} size={110} isLive={p.isLive} />
            </div>
          )}
          {f3d && <Ficha3dFondo nombre={p.name} />}
          {/* gradient bottom — desktop only (mobile shows name below photo) */}
          <div className="absolute inset-0 hidden sm:block" style={{ background: 'linear-gradient(to top, rgba(7,7,16,0.9) 0%, transparent 50%)' }} />
        </div>

        {f3d && <Ficha3dRecorte src={f3d.src} nombre={p.name} />}

        {/* Seguir — esquina superior derecha de la foto, como en Instagram.
            realProfileId es undefined para perfiles seed/demo sin user_id real. */}
        {realProfileId && currentUser.user_id && currentUser.user_id !== realProfileId && (
          <div className={`absolute top-2.5 right-2.5 ${f3d ? 'z-[4]' : 'z-10'}`}>
            <FollowButton viewerId={currentUser.user_id} followedUserId={realProfileId} compact />
          </div>
        )}

        {/* En móvil la etiqueta no va sobre la foto: el Seguir es un círculo
            de 28px y la píldora quedaba colgando debajo, tapando la cara.
            Ahí va junto al nombre (más abajo); aquí solo en escritorio. */}
        {destacado && <EtiquetaDestacado className="max-sm:!hidden absolute top-12 right-2.5 z-10" />}
        {!!eventosConfirmados && eventosConfirmados > 0 && cobrosActivos() && (
          <span className={`absolute bottom-2.5 ${conPlay || p.video ? 'left-14' : 'left-2.5'} z-10 text-[11px] font-bold px-2 py-1 rounded-full`}
            style={{ background: 'rgba(255,253,247,.92)', color: '#8B6A00', border: '1px solid rgba(212,175,55,.45)' }}>
            {`${eventosConfirmados} ${eventosConfirmados === 1 ? 'evento confirmado' : 'eventos confirmados'}`}
          </span>
        )}

        {/* Móvil: "Visto" va sobre la foto para no alargar la ficha (13 dic 2026,
            deben caber 4 en pantalla). Si hay eventos confirmados, manda ese. */}
        {p.lastViewedAt && !(eventosConfirmados && cobrosActivos()) && (
          <span className="sm:hidden absolute bottom-2 right-2 z-10 text-[0.6875rem] font-semibold px-2 py-0.5 rounded-full"
            style={{ background: 'rgba(255,253,247,.92)', color: '#5c554a' }}>
            Visto {timeAgo(p.lastViewedAt)}
          </span>
        )}

        {/* Badges top-left — single most-relevant badge on mobile, full set on desktop */}
        <div className={`absolute top-2.5 left-2.5 flex gap-1.5 flex-wrap ${f3d ? 'z-[4]' : 'z-10'} ${realProfileId && currentUser.user_id && currentUser.user_id !== realProfileId ? 'right-[6.5rem]' : 'right-2.5'}`}>
          {/* Mobile: only ONE badge, priority Disponible > Pro > Nuevo */}
          <span className="sm:hidden">
            {p.isFlashActive ? (
              <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[0.6875rem] font-black"
                style={{ background: 'rgba(34,197,94,0.95)', color: '#fff' }}>
                <Zap size={9} fill="#fff" /> Disponible
              </span>
            ) : (p as any).hasPriorityBadge ? (
              <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[0.6875rem] font-black"
                style={{ background: 'rgba(37,99,235,0.95)', color: '#fff' }}>
                <BadgeCheck size={9} /> Prioridad
              </span>
            ) : showNewBadge ? (
              <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[0.6875rem] font-black"
                style={{ background: 'rgba(212,175,55,0.95)', color: '#000' }}>
                <Users size={9} /> Nuevo en XPEAK
              </span>
            ) : isNew ? (
              <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[0.6875rem] font-black"
                style={{ background: 'rgba(212,175,55,0.95)', color: '#000' }}>
                Nuevo
              </span>
            ) : null}
          </span>
          {/* Desktop: full set */}
          {/* Grupos musicales, opt-in: se muestra en vez de "Nuevo" genérico
              cuando el propio grupo lo activa en Ajustes — ver newOnPlatform.ts */}
          {showNewBadge && (
            <span className="hidden sm:flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[0.75rem] font-black"
              style={{ background: 'rgba(212,175,55,0.9)', color: '#000' }}>
              <Users size={9} /> Nuevo en XPEAK
            </span>
          )}
          {!showNewBadge && isNew && (
            <span className="hidden sm:flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[0.75rem] font-black"
              style={{ background: 'rgba(212,175,55,0.9)', color: '#000' }}>
              Nuevo
            </span>
          )}
          {p.topWeekend && (
            <span className="hidden sm:inline px-2 py-0.5 rounded-full text-[0.75rem] font-black"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>TOP WEEKEND</span>
          )}
          {(p as any).hasPriorityBadge && (
            <span className="hidden sm:flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[0.75rem] font-black"
              style={{ background: 'rgba(37,99,235,0.9)', color: '#fff' }}>
              <BadgeCheck size={9} /> Prioridad
            </span>
          )}
          {p.isFlashActive && (
            <span className="hidden sm:flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[0.75rem] font-black animate-pulse"
              style={{ background: 'rgba(34,197,94,0.9)', color: '#000' }}>
              <Zap size={9} fill="#000" /> Disponible
            </span>
          )}
          {p.role === 'bailarin' && (p as any).seekingDancePartner && (() => {
            // dance_role es lo que la persona ES al bailar ("Tu rol al bailar"
            // en el perfil), pero la insignia decía "Busca pareja (leader)",
            // que se lee como lo que BUSCA — y es justo lo contrario: un leader
            // busca follower. Ahora se nombra a quien busca, que es el dato que
            // le sirve a quien lee la tarjeta.
            const rol = (p as any).danceRole;
            const busca = rol === 'lead' ? 'follower' : rol === 'follow' ? 'leader' : null;
            return (
              <span className="hidden sm:flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[0.75rem] font-black"
                style={{ background: 'rgba(212,175,55,0.9)', color: '#000' }}>
                <Users size={9} /> {busca ? `Busca ${busca}` : 'Busca pareja'}
              </span>
            );
          })()}
        </div>

        {/* Name + specialty overlaid — desktop only */}
        <div className={`absolute bottom-0 left-0 right-0 z-10 p-3 pt-10 hidden sm:block ${podio || conPlay || p.video ? 'sm:pb-14' : ''}`} style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.6) 55%, transparent 100%)' }}>
          <div className="flex items-end justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-black line-clamp-2 break-words" style={{ color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,0.5)', lineHeight: 1.2 }}>{p.name}</h3>
              {p.specialty && <p className="text-xs line-clamp-1" style={{ color: '#F5D77A', textShadow: '0 1px 3px rgba(0,0,0,0.6)' }}>{p.specialty}</p>}
            </div>
            {priceLabel && (
              <span className="text-sm font-black shrink-0" style={{ color: '#F5D77A' }}>{priceLabel}</span>
            )}
            {priceOnRequest && (
              <span className="text-xs font-bold shrink-0" style={{ color: '#F5D77A' }}>A consultar</span>
            )}
          </div>
        </div>
        {podio && <BarraPodio set={podio} autor={p.name} />}
        {p.video && !podio && !conPlay && <VisorVideo video={p.video} nombre={p.name} />}
        {conPlay && <BotonSesion url={p.sesionUrl!} djUserId={realProfileId} autor={p.name} foto={p.photo ? fotoOptimizada(p.photo, 100) : null} />}
        {!!p.produccionesUrls?.length && realProfileId && <ProduccionesMovil urls={p.produccionesUrls} djUserId={realProfileId} autor={p.name} />}
      </div>

      {!!p.produccionesUrls?.length && realProfileId && <ReproductorFicha djUserId={realProfileId} />}

      {/* Name + info below photo — mobile only */}
      <div className="px-3 pt-2 sm:hidden">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[0.95rem] font-bold leading-snug line-clamp-1 break-all min-w-0" style={{ fontFamily: 'Inter, sans-serif', color: '#111', letterSpacing: '-0.01em' }}>{p.name}</h3>
          {p.rating > 0 && (
            <button type="button" disabled={!onViewProfile}
              onClick={e => { e.stopPropagation(); onViewProfile?.(p, 'resenas'); }}
              aria-label={`Ver reseñas de ${p.name}`}
              className="flex items-center gap-0.5 shrink-0 text-xs enabled:hover:underline" style={{ color: '#111' }}>
              <Star size={11} style={{ color: '#111' }} fill="#111" />
              <span className="font-semibold">{p.rating}</span>
            </button>
          )}
        </div>
        {destacado && <EtiquetaDestacado className="mt-1 !px-1.5 !py-0.5 !text-[0.6875rem]" />}
        <p className="text-xs truncate mt-0.5" style={{ color: '#717171' }}>
          {[p.location, p.badges?.[0] || p.specialty].filter(Boolean).join(' · ')}
        </p>
        {priceLabel && <p className="text-sm mt-0.5" style={{ color: '#111' }}><span className="font-bold">{priceLabel.split('€')[0]}€</span><span style={{ color: '#717171' }}>{priceLabel.includes('/') ? priceLabel.slice(priceLabel.indexOf('/')) : ''}</span></p>}
        {priceOnRequest && <p className="text-sm mt-0.5 font-bold" style={{ color: '#111' }}>A consultar</p>}
      </div>

      {/* ── CUERPO ── */}
      <div className="px-3 pb-2 sm:p-3 flex flex-col flex-1 gap-2">

        {premio && (
          <span className="flex items-center gap-1.5 self-start px-2.5 py-1 rounded-xl text-[0.75rem] font-black leading-tight mt-1 sm:mt-0"
            style={{ background: 'linear-gradient(90deg,#F5D77A,#D4AF37)', color: '#1a1208' }}>
            <Trophy size={13} className="flex-shrink-0" aria-hidden="true" /> {premio}
          </span>
        )}

        {/* Rating + zona — desktop only (mobile shows it below photo) */}
        <div className="hidden sm:flex items-center gap-2 text-xs" style={{ color: '#3d3d4e' }}>
          {/* La nota lleva a leer las reseñas: una media sin poder ver qué
              hay detrás (y con una sola reseña) no genera confianza. */}
          {p.rating > 0 && (
            <button type="button" disabled={!onViewProfile}
              onClick={e => { e.stopPropagation(); onViewProfile?.(p, 'resenas'); }}
              title="Ver reseñas"
              className="flex items-center gap-1 enabled:hover:underline underline-offset-2">
              <Star size={11} style={{ color: '#8A6D0F' }} fill="#D4AF37" />
              <span className="font-bold" style={{ color: '#222' }}>{p.rating}</span>
              <span>({p.reviews} {p.reviews === 1 ? 'reseña' : 'reseñas'})</span>
            </button>
          )}
          {p.zone && (
            <span className="flex items-center gap-1"><MapPin size={10} />{p.zone.split(',')[0]}</span>
          )}
        </div>

        {/* Descripción — desktop only */}
        {!compact && p.description && (
          <TruncatedDescription
            text={ocultarContacto(p.description)}
            className="hidden sm:block text-xs leading-relaxed"
            style={{ color: '#333' }}
          />
        )}

        {/* Locales para eventos: aforo, precio orientativo, pernocta — visible
            en móvil y desktop (son datos de decisión, no adorno). */}
        {isLocalEventos && (venueCapacity || venuePriceLabel || allowsOvernight) && (
          <div className="flex flex-wrap gap-1.5">
            {venueCapacity && (
              <span className="flex items-center gap-1 text-[0.75rem] font-semibold px-1.5 py-0.5 rounded"
                style={{ background: 'rgba(212,175,55,0.08)', color: '#8A6D0F', border: '1px solid rgba(212,175,55,0.15)' }}>
                <Building2 size={10} /> Aforo {venueCapacity}
              </span>
            )}
            {venuePriceLabel && (
              <span className="text-[0.75rem] font-semibold px-1.5 py-0.5 rounded"
                style={{ background: 'rgba(212,175,55,0.08)', color: '#8A6D0F', border: '1px solid rgba(212,175,55,0.15)' }}>
                {venuePriceLabel}
              </span>
            )}
            {allowsOvernight && (
              <span className="flex items-center gap-1 text-[0.75rem] font-semibold px-1.5 py-0.5 rounded"
                style={{ background: 'rgba(212,175,55,0.08)', color: '#8A6D0F', border: '1px solid rgba(212,175,55,0.15)' }}>
                <Moon size={10} /> Permite pernoctar
              </span>
            )}
          </div>
        )}

        {/* Badges géneros — desktop only */}
        {p.badges.length > 0 && (
          <div className="hidden sm:flex flex-wrap gap-1">
            {p.badges.slice(0, 3).map(b => (
              <span key={b} className="text-[0.75rem] font-semibold px-1.5 py-0.5 rounded"
                style={{ background: 'rgba(212,175,55,0.08)', color: '#8A6D0F', border: '1px solid rgba(212,175,55,0.15)' }}>
                {b}
              </span>
            ))}
          </div>
        )}

        {/* Audio link — desktop only */}
        {isDJ && audioUrl && audioLabel && (
          <a href={audioUrl} target="_blank" rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold w-fit transition-all hover:scale-105"
            style={{ background: 'rgba(212,175,55,0.08)', color: '#8A6D0F', border: '1px solid rgba(212,175,55,0.2)' }}>
            <HearthisIcon size={12} /> {audioLabel}
          </a>
        )}

        {/* Portfolio — desktop only */}
        {showPortfolio && p.portfolioUrls && p.portfolioUrls.length > 0 && (
          <div className="hidden sm:grid grid-cols-3 gap-1">
            {p.portfolioUrls.slice(0, 3).map((url, i) => {
              const isVideo = /\.(mp4|webm|mov)$/i.test(url) || /youtube|vimeo|twitch/i.test(url);
              return isVideo ? (
                <div key={i} className="rounded-lg overflow-hidden aspect-square" style={{ background: 'rgba(0,0,0,0.4)' }}>
                  <video src={url} className="w-full h-full object-cover" muted loop playsInline
                    onMouseEnter={e => (e.target as HTMLVideoElement).play()}
                    onMouseLeave={e => { const v = e.target as HTMLVideoElement; v.pause(); v.currentTime = 0; }} />
                </div>
              ) : (
                <div key={i} className="rounded-lg overflow-hidden aspect-square" style={{ background: 'rgba(0,0,0,0.4)' }}>
                  <img src={url} alt="" loading="lazy" className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    onError={e => { (e.currentTarget.parentElement as HTMLElement).style.display = 'none'; }} />
                </div>
              );
            })}
          </div>
        )}

        {/* Rookie votes */}
        {isRookie && (
          <div onClick={e => e.stopPropagation()}>
            <VoteButton profileId={realProfileId ?? String(p.id)} voteCount={voteCount}
              hasVotedToday={hasVotedToday} category="rookie"
              onVoted={() => { setVoteCount(c => c + 1); setHasVotedToday(true); }} />
          </div>
        )}

        {/* CTAs */}
        <div className="mt-auto flex flex-col gap-2 pt-1">
          {/* Mobile: single primary CTA → opens profile (Airbnb-style card→detail) */}
          {onViewProfile && (
            <button type="button" onClick={() => onViewProfile(p)}
              className={`sm:hidden w-full py-1.5 rounded-xl text-[0.8rem] font-bold transition-all active:scale-[0.98]${isNative ? ' clay-btn-primary' : ''}`}
              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              Ver perfil
            </button>
          )}

          {/* Desktop: full CTA set */}
          {onViewProfile && (
            <button type="button" onClick={() => onViewProfile(p)}
              className="hidden sm:block w-full py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000', boxShadow: '0 4px 15px rgba(212,175,55,0.25)' }}>
              Ver perfil completo →
            </button>
          )}

          <div className="hidden sm:flex gap-2">
            {currentUser.role === 'empresario' && (
              <button type="button" onClick={() => setShowContract(true)}
                className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold transition-all hover:scale-105"
                style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.2)', color: '#8A6D0F' }}>
                <FileText size={11} /> Contrato
              </button>
            )}
            <button type="button"
              disabled={isEjemploNoAccionable}
              onClick={() => {
                if (isEjemploNoAccionable) return;
                if (!accepted) { setShowLegal(true); return; }
                if (onMessage && p.userId) onMessage(p.userId, p.name);
              }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
              style={{
                background: 'rgba(0,0,0,0.04)',
                border: '1px solid rgba(0,0,0,0.08)',
                color: '#222',
              }}>
              <MessageCircle size={13} />
              Contactar
            </button>
          </div>
        </div>
      </div>

      {/* Vistas de la semana — visible en cualquier card, no solo la propia.
          Umbral de 3 (igual que el badge de PublicProfile.tsx): "1 vista
          esta semana" desanima más de lo que motiva. */}
      {weeklyViews && weeklyViews.count >= 3 && (
        <div className="hidden sm:flex items-center justify-between px-3.5 py-2 text-xs"
          style={{ background: 'rgba(212,175,55,0.06)', borderTop: '1px solid rgba(212,175,55,0.15)' }}>
          <span style={{ color: '#22c55e', fontWeight: 700 }}>
            {weeklyViews.count} vistas <span style={{ color: '#9c9584', fontWeight: 400 }}>esta semana</span>
          </span>
          {weeklyViews.delta !== 0 && (
            <span style={{ color: weeklyViews.delta > 0 ? '#22c55e' : '#9c9584', fontWeight: 700 }}>
              {weeklyViews.delta > 0 ? '↑' : '↓'} {Math.abs(weeklyViews.delta)}
              <span style={{ color: '#9c9584', fontWeight: 400 }}> vs. semana pasada</span>
            </span>
          )}
        </div>
      )}

      {/* Última vez visto — solo si hubo actividad en las últimas 48h
          (last_viewed_batch ya filtra esto en la query, no aquí). Mismo
          criterio de "ocultar en vez de mostrar un dato flojo": un perfil
          sin visitas recientes no muestra nada, en vez de "nunca visto"
          o una fecha antigua al lado de otros con actividad. */}
      {p.lastViewedAt && !podio && (
        <div className="hidden sm:block px-3.5 py-2 text-xs" style={{ borderTop: '1px solid rgba(0,0,0,0.06)', color: '#6b6458' }}>
          Visto {timeAgo(p.lastViewedAt)}
        </div>
      )}

      <LegalModal open={showLegal} onClose={() => setShowLegal(false)} onAccept={() => { setAccepted(true); localStorage.setItem('xpeak_norms_accepted', 'true'); }} />
      {showContract && <ContractModal professional={p} onClose={() => setShowContract(false)} />}
    </motion.div>
  );
};

export default ProfileCard;
