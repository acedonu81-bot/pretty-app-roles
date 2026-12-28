import { useState, useRef, useEffect, useCallback, useMemo, lazy, Suspense } from 'react';
import { ALL_CITIES } from '@/lib/regions';
import { concursoActivo } from '@/lib/concursoMadrid';
import { halloweenActivo } from '@/lib/halloween';
import { movemberActivo } from '@/lib/movember';
import { dia25nActivo } from '@/lib/dia25n';
import { navidadActiva, faseNavidad } from '@/lib/navidad';
import { HeroNavidad, Estrella } from '@/components/navidad/Navidad';
import { usePrecioReal } from '@/lib/precioReal';
import { cobrosActivos } from '@/lib/pagos';
import { subscriptionPlans } from '@/lib/subscriptions';
import { ROLE_MAP } from '@/lib/rolesPorCategoria';
import { Cinta25N, Bloque25N, Lazo } from '@/components/dia25n/Dia25N';
import { MovemberPastilla, MovemberCinta, Bigote } from '@/components/movember/Movember';
import HalloweenHero, { SombreroBruja } from '@/components/halloween/HalloweenHero';
import { resolverVistaDeBusqueda } from '@/pages/Dashboard';
import { directorioSlugDeRol } from '@/pages/DirectorioPublico';



const CitySearch = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    return ALL_CITIES.filter(c =>
      c.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q)
    ).slice(0, 8);
  }, [query]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const select = (city: string) => {
    setQuery(city);
    onChange(city);
    setOpen(false);
  };

  const clear = () => {
    setQuery('');
    onChange('');
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative flex-1">
      <input
        type="text"
        name="city"
        value={query}
        placeholder="Ciudad (opcional)"
        autoComplete="off"
        onChange={e => { setQuery(e.target.value); onChange(''); setOpen(true); }}
        onFocus={() => setOpen(true)}
        className="w-full py-3.5 px-4 rounded-xl text-base focus:outline-none"
        style={{
          background: '#FFFFFF',
          border: `1px solid ${open && suggestions.length ? 'rgba(212,175,55,0.5)' : 'rgba(212,175,55,0.3)'}`,
          color: '#333',
          boxShadow: '0 1px 6px rgba(0,0,0,0.06)',
        }}
      />
      {query && (
        <button
          type="button"
          onClick={clear}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          tabIndex={-1}
        >
          <X size={13} />
        </button>
      )}
      {open && suggestions.length > 0 && (
        <ul
          className="absolute z-50 w-full mt-1 rounded-xl overflow-hidden"
          style={{ background: '#fff', border: '1px solid rgba(212,175,55,0.25)', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
        >
          {suggestions.map(city => (
            <li key={city}>
              <button
                type="button"
                onMouseDown={() => select(city)}
                className="w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-amber-50"
                style={{ color: '#333' }}
              >
                {city}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Helmet } from 'react-helmet-async';
import { motion, useInView, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import LandingMegaMenu from '@/components/LandingMegaMenu';
import { Music, UtensilsCrossed, Users, Camera, Sparkles, X, ChevronLeft, ChevronRight, Building2, Scissors, Headphones, Zap, Star, CalendarDays, Search, Award, Globe, CheckCircle, Smartphone, Video, Heart, SlidersHorizontal, LayoutDashboard, PartyPopper } from 'lucide-react';
import xpeakLogo from '@/assets/xpeak-logo.png';
import bentoMusica from '@/assets/bento-musica.jpg';
import bentoGastro from '@/assets/bento-gastro.jpg';
import bentoStaff from '@/assets/bento-staff.jpg';
import bentoImagen from '@/assets/bento-imagen.jpg';
const bentoAnimacion = 'https://images.pexels.com/photos/1405528/pexels-photo-1405528.jpeg?auto=compress&cs=tinysrgb&w=800';
import LegalFooter from '@/components/LegalFooter';
import DemoVideoModal from '@/components/DemoVideoModal';
import GigWonPopup from '@/components/GigWonPopup';
import BlackFridayPortada from '@/components/BlackFridayPortada';
import OfertaPremium from '@/components/OfertaPremium';
import BarraDirecto from '@/components/directo/BarraDirecto';
import { useDirectoAhora } from '@/hooks/useDirectoAhora';
import { useEspectadoresDirecto } from '@/hooks/useEspectadoresDirecto';
import { elegirDirectoPortada } from '@/lib/directo';
import { NAV_LABELS } from '@/design/brand';
import { ventanaActiva } from '@/config/ventanasPrueba';

const ConcursoFeedBanner = lazy(() => import('@/components/dashboard/views/ConcursoFeedBanner'));
import HeroDirectoReserva from '@/components/directo/HeroDirectoReserva';
const HeroDirecto = lazy(() => import('@/components/directo/HeroDirecto'));
const SupportChat = lazy(() => import('@/components/dashboard/SupportChat'));
const NovedadesFranja = lazy(() => import('@/components/comunicados/NovedadesFranja'));
const FilaDjsPortada = lazy(() => import('@/components/FilaDjsPortada'));
import type { DjPortada } from '@/lib/djsPortada';
import ParticularRequestModal from '@/components/ParticularRequestModalLazy';

/* ── Fade-in wrapper ── */
const FadeIn = ({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) => {
  const ref = useRef(null);
  // El margen superior compensa el nav sticky (~84px): sin él, useInView
  // consideraba "visible" un título que seguía tapado detrás del header
  // durante el scroll, así que la animación de entrada arrancaba a medio
  // ocultar (visto en "Antes de contratar, infórmate").
  const inView = useInView(ref, { once: true, margin: '-84px 0px -40px 0px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0 }}
      animate={inView ? { opacity: 1 } : {}}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/* ── Rotating word ── */
/* Contenido de la portada con enfoque cumpleaños (4 dic 2026). */
type TipoEvento = { label: string; color: string; border: string; img: string; href: string };
const pxImg = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=400`;
const EV = {
  boda: { label: 'Boda', color: '#c084fc', border: 'rgba(192,132,252,0.3)', img: pxImg(1024993), href: '/bodas' },
  cumple: { label: 'Cumpleaños', color: '#fb923c', border: 'rgba(251,146,60,0.3)', img: pxImg(1405528), href: '/directorio/animador' },
  cumpleInfantil: { label: 'Cumple infantil', color: '#fb923c', border: 'rgba(251,146,60,0.3)', img: pxImg(1857157), href: '/cumpleanos/contratar-animador' },
  cumpleAdulto: { label: 'Cumpleaños', color: '#f472b6', border: 'rgba(244,114,182,0.3)', img: pxImg(7180617), href: '/cumpleanos' },
  fiestaCasa: { label: 'Fiesta en casa', color: '#D4AF37', border: 'rgba(212,175,55,0.3)', img: pxImg(5778899), href: '/fiesta-privada/contratar-dj' },
  corporativo: { label: 'Corporativo', color: '#60a5fa', border: 'rgba(96,165,250,0.3)', img: pxImg(3184418), href: '/directorio/staff' },
  comunion: { label: 'Comunión', color: '#34d399', border: 'rgba(52,211,153,0.3)', img: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=400&q=80&auto=format&fit=crop', href: '/directorio/fotografo' },
  festival: { label: 'Festival', color: '#f472b6', border: 'rgba(244,114,182,0.3)', img: pxImg(1190297), href: '/directorio/dj' },
  fiestaPrivada: { label: 'Fiesta privada', color: '#D4AF37', border: 'rgba(212,175,55,0.3)', img: pxImg(1763075), href: '/directorio/promotores' },
} satisfies Record<string, TipoEvento>;
type Guia = { href: string; label: string; title: string; color: string; bg: string };
const G = {
  djPrecio: { href: '/blog/cuanto-cobra-un-dj-en-espana', label: 'DJ', title: '¿Cuánto cobra un DJ en España?', color: '#8a6a00', bg: 'rgba(212,175,55,0.14)' },
  fotoBoda: { href: '/blog/fotografo-boda', label: 'Fotografía', title: 'Fotógrafo de boda: precios y qué mirar', color: '#1d5fc9', bg: 'rgba(96,165,250,0.16)' },
  camarerosBoda: { href: '/blog/cuantos-camareros-necesito-para-mi-boda', label: 'Staff', title: '¿Cuántos camareros necesitas en tu boda?', color: '#0f7a52', bg: 'rgba(52,211,153,0.16)' },
  maquillajeNupcial: { href: '/blog/maquillaje-nupcial-precio-guia', label: 'Belleza', title: 'Maquillaje nupcial: guía de precios', color: '#c22a72', bg: 'rgba(244,114,182,0.16)' },
  djCumple: { href: '/blog/dj-para-cumpleanos-precio', label: 'DJ', title: 'DJ para un cumpleaños: cuánto cuesta', color: '#8a6a00', bg: 'rgba(212,175,55,0.14)' },
  animadores: { href: '/blog/animadores-infantiles-comuniones-cumpleanos', label: 'Animación', title: 'Animadores infantiles para cumpleaños', color: '#c2410c', bg: 'rgba(251,146,60,0.16)' },
  magoPrecio: { href: '/blog/mago-precio-eventos-espana', label: 'Magia', title: '¿Cuánto cuesta un mago para tu fiesta?', color: '#6d28d9', bg: 'rgba(139,92,246,0.14)' },
  dondeAnimador: { href: '/blog/donde-contratar-animador-mago-cumpleanos', label: 'Cumpleaños', title: 'Dónde contratar animador o mago', color: '#c2410c', bg: 'rgba(251,146,60,0.16)' },
  elegirMago: { href: '/blog/como-elegir-mago-para-tu-evento', label: 'Magia', title: 'Cómo elegir mago sin equivocarte', color: '#1d5fc9', bg: 'rgba(96,165,250,0.16)' },
  djFiestaPrivada: { href: '/blog/dj-para-fiesta-privada-precio', label: 'Fiesta', title: 'DJ para una fiesta privada: precios', color: '#0f7a52', bg: 'rgba(52,211,153,0.16)' },
} satisfies Record<string, Guia>;
type VarPortada = { palabras: string[]; subtitulo: string; particular: string; eventos: TipoEvento[]; guias: Guia[] };
// Opción B elegida por Daniel el 4 dic 2026: todo cumpleaños y fiestas
// pequeñas, la boda sale de la portada (la demanda real es de particulares).
const PORTADA: VarPortada = {
  palabras: ['tu cumpleaños', 'el cumple de tu hijo', 'tu fiesta en casa', 'tus 40', 'tu comunión'],
  subtitulo: 'Magos, animadores y DJs para cumpleaños y fiestas pequeñas',
  particular: 'Cumpleaños y fiestas. Sin registro',
  eventos: [EV.cumpleInfantil, EV.cumpleAdulto, EV.fiestaCasa, EV.comunion, EV.fiestaPrivada, EV.corporativo],
  guias: [G.animadores, G.dondeAnimador, G.magoPrecio, G.djCumple],
};

const RotatingWord = () => {
  const ROTATING_WORDS = PORTADA.palabras;
  const [index, setIndex] = useState(0);
  const containerRef = useRef<HTMLSpanElement>(null);
  // Se mide cada frase al montarse (callback ref): con AnimatePresence
  // mode="wait" un useEffect sobre [index] medía la frase que salía, no la
  // que entraba, y las largas se cortaban. Si no cabe, baja el tamaño de
  // letra en proporción (antes estrechaba las letras con scaleX).
  const ajustar = (el: HTMLSpanElement | null) => {
    const parent = containerRef.current;
    if (!el || !parent) return;
    el.style.fontSize = '';
    const ratio = parent.offsetWidth / el.scrollWidth;
    if (ratio < 1) el.style.fontSize = `${(ratio * 0.96).toFixed(3)}em`;
  };

  useEffect(() => {
    const iv = setInterval(() => setIndex(i => (i + 1) % ROTATING_WORDS.length), 2200);
    return () => clearInterval(iv);
  }, []);

  return (
    <span ref={containerRef} className="relative block w-full overflow-visible" style={{ height: '1.3em' }}>
      <AnimatePresence mode="wait">
        <motion.span
          key={index}
          initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -20, filter: 'blur(8px)' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="text-gradient absolute inset-x-0 top-0 bottom-0 flex items-center justify-center overflow-visible"
          style={{ transformOrigin: 'center' }}
        >
          <span ref={ajustar} style={{ whiteSpace: 'nowrap', display: 'inline-block' }}>
          {ROTATING_WORDS[index]}
          </span>
        </motion.span>
      </AnimatePresence>
    </span>
  );
};


/* ── Bento card ── */
const BentoCard = ({
  image, icon, title, subtitle, className = '', href, children, isFresh = false, compact = false,
}: {
  image: string; icon: React.ReactNode; title: string; subtitle: string; className?: string; href: string; children?: React.ReactNode; isFresh?: boolean; compact?: boolean;
}) => {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const shinePosX = useMotionValue(50);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), { stiffness: 180, damping: 18 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), { stiffness: 180, damping: 18 });
  const shineOpacity = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const shineBg = useTransform(
    shinePosX,
    x => `radial-gradient(ellipse 55% 75% at ${x}% 50%, rgba(212,175,55,0.18) 0%, transparent 65%)`
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
    shinePosX.set(((e.clientX - rect.left) / rect.width) * 100);
    shineOpacity.set(1);
  };
  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    shineOpacity.set(0);
  };

  return (
    <motion.a
      href={href}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformPerspective: 900, border: '1px solid rgba(212,175,55,0.15)', display: 'block', textDecoration: 'none' }}
      whileHover={{ scale: 1.04, y: -10, borderColor: 'rgba(212,175,55,0.5)' }}
      transition={{ type: 'spring', stiffness: 220, damping: 22 }}
      className={`relative overflow-hidden rounded-2xl cursor-pointer group ${className}`}
    >
      <img src={image} alt={title} loading="lazy"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        style={{ filter: 'saturate(0.75) brightness(0.95)' }} />
      {/* Dark overlay */}
      <div className="absolute inset-0" style={{
        background: 'linear-gradient(180deg, rgba(10,10,10,0) 0%, rgba(10,10,10,0.35) 50%, rgba(10,10,10,0.65) 100%)',
      }} />
      {/* Shine que sigue el ratón */}
      <motion.div className="absolute inset-0 pointer-events-none" style={{ background: shineBg, opacity: shineOpacity }} />
      {/* Borde dorado al hover */}
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ boxShadow: 'inset 0 0 60px rgba(212,175,55,0.1)' }} />
      {isFresh && (
        <span className="absolute top-2 right-2 md:top-3 md:right-3 z-10 flex items-center gap-1 px-2 py-1 rounded-full text-[0.75rem] font-black uppercase tracking-wide"
          style={{ background: '#15803d', color: '#fff' }}>
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> Nuevo<span className="hidden md:inline">&nbsp;esta semana</span>
        </span>
      )}
      {/* Contenido */}
      <div className={`relative z-10 h-full flex flex-col justify-end p-3 md:p-5`}>
        {children && (
          <div className="mb-2 md:mb-3">{children}</div>
        )}
        <h3 className="text-base leading-tight md:text-xl font-bold text-gradient mb-1">{title}</h3>
        <p className="hidden md:block text-sm" style={{ color: 'rgba(255,255,255,0.85)' }}>{subtitle}</p>
        <p className="text-xs font-bold mt-1 md:mt-2 tracking-widest uppercase transition-transform duration-300 group-hover:translate-x-1" style={{ color: '#D4AF37' }}>
          <span className="md:hidden">Ver →</span><span className="hidden md:inline">¿Quién hay aquí? →</span>
        </p>
      </div>
    </motion.a>
  );
};


/* ── Pexels helpers ── */
const px = (id: number) => `/images/pexels/${id}.jpg`;

// All IDs verified visually via Chrome DevTools:
// 1540406=DJ decks | 164745=DJ controller lit | 1190297=concert crowd | 1105666=concert orange lights
// 2747449=audience from stage | 1763075=venue interior | 2608517=VIP staff formal | 3379934=photographer
// 196644=creative notebook | 3685530=makeup artist | 2681751=woman with glam makeup | 34321369=catering tray
// 36933463=gourmet buffet bowls | 29068721=catering shot glasses | 544961=cocktails toast

/* ── Role detail data ── */
/* Mapa categoría de la home → destino real (los keys de ROLE_DETAILS no son slugs del directorio) */
const CATEGORY_DEST: Record<string, string> = {
  musica: '/directorio/dj',
  gastro: '/directorio/staff',
  imagen: '/directorio/fotografo',
  staff: '/directorio/azafata',
  belleza: '/directorio/maquillaje',
  animacion: '/directorio/animador',
  tecnica: '/directorio/tecnico-sonido',
  locales: '/directorio/locales-eventos',
  empresario: '/auth?mode=register&role=empresario',
};

const ROLE_DETAILS = [
  {
    key: 'musica', title: 'Música', icon: <Music size={28} />, tagline: 'DJs, productores, artistas en vivo y VJs',
    steps: [
      { icon: <Headphones size={22} />, image: px(1540406), title: '¿Qué es este rol?',  body: 'DJs, productores, artistas en vivo y VJs para bodas, festivales, eventos corporativos y privados en toda España.' },
      { icon: <Music size={22} />,      image: px(164745),  title: 'Tu perfil, tu marca', body: 'Incrusta tus sesiones de Mixcloud o SoundCloud. Los organizadores escuchan tu trabajo antes de contactarte, sin intermediarios.' },
      { icon: <Zap size={22} />,        image: px(1190297), title: 'Flash Booking',       body: 'Activa tu disponibilidad en tiempo real y recibe ofertas urgentes de eventos que necesitan cubrir una fecha con pocas horas de antelación.' },
      { icon: <Star size={22} />,       image: px(1105666), title: 'Reputación verificada', body: 'Cada evento suma una valoración real. Tu historial habla más que cualquier recomendación de boca en boca y te abre puertas a mejores contratos.' },
      { icon: <Heart size={22} />,      image: px(2747449), title: 'Mi Ficha Pública',    body: 'Comparte posts, audio, vídeo e imágenes con organizadores y fans. Tu ficha es tu tarjeta de presentación permanente en xpeak.es.' },
    ],
  },
  {
    key: 'gastro', title: 'Camareros & Catering', icon: <UtensilsCrossed size={28} />, tagline: 'Camareros, bartenders, chefs y catering',
    steps: [
      { icon: <UtensilsCrossed size={22} />, image: px(34321369), title: '¿Qué es este rol?',         body: 'Bartenders, camareros VIP, chefs de eventos y catering premium para hostelería nocturna y eventos exclusivos en toda Europa.' },
      { icon: <Video size={22} />,           image: px(544961),   title: 'Muestra tu talento',        body: 'Sube vídeos cortos de tus creaciones y cócteles. Tu portfolio habla por ti antes de cualquier entrevista.' },
      { icon: <CalendarDays size={22} />,    image: px(36933463), title: 'Gestión de disponibilidad', body: 'Define tu calendario. Recibe ofertas directas de salas y eventos sin perder tiempo con llamadas interminables.' },
      { icon: <Star size={22} />,            image: px(29068721), title: 'Reputación verificada',     body: 'Cada evento suma una valoración real. La mejor carta de presentación para eventos de mayor categoría.' },
    ],
  },
  {
    key: 'imagen', title: 'Imagen & Media', icon: <Camera size={28} />, tagline: 'Fotógrafos, videógrafos y creadores',
    steps: [
      { icon: <Camera size={22} />,  image: px(3379934), title: '¿Qué es este rol?', body: 'Fotógrafos de eventos, videógrafos, realizadores de contenido y técnicos visuales especializados en el entretenimiento nocturno.' },
      { icon: <Video size={22} />,   image: px(196644),  title: 'Portfolio visual',  body: 'Sube imágenes y vídeos cortos de tu trabajo real. Una galería que muestra tu estilo mejor que cualquier CV.' },
      { icon: <Search size={22} />,  image: px(3379934), title: 'Visibilidad SEO',   body: 'Tu perfil aparece indexado en buscadores. Salas, productoras y agencias de Europa te encuentran cuando te necesitan.' },
      { icon: <Zap size={22} />,     image: px(196644),  title: 'Booking directo',   body: 'Los empresarios filtran por especialidad, zona y precio. Contacto directo sin agencias.' },
    ],
  },
  {
    key: 'staff', title: 'Azafatas & RRPP', icon: <Users size={28} />, tagline: 'Azafatas, RRPP, promotores y speakers',
    steps: [
      { icon: <Users size={22} />,   image: px(2608517), title: '¿Qué es este rol?',                  body: 'Relaciones públicas, promotores, hostess, azafatas y coordinadores de acceso para clubs, festivales y eventos privados.' },
      { icon: <Globe size={22} />,   image: px(1763075), title: 'Primera plataforma formal para RRPP', body: 'XPEAK formaliza el trabajo de RRPP en España. Define tus tarifas y condiciones sin depender de contactos informales.' },
      { icon: <Zap size={22} />,     image: px(2608517), title: 'Ingresos transparentes',              body: 'Publica tus tarifas y disponibilidad. Sin intermediarios. El empresario ve tu perfil y te contacta directamente.' },
      { icon: <Award size={22} />,   image: px(1763075), title: 'Construye reputación',                body: 'Valoraciones verificadas de cada evento. Tu historial habla más que cualquier recomendación de boca en boca.' },
    ],
  },
  {
    key: 'belleza', title: 'Belleza & Estética', icon: <Scissors size={28} />, tagline: 'Maquilladores y peluquería a domicilio',
    steps: [
      { icon: <Scissors size={22} />,   image: px(3685530), title: '¿Qué es este rol?',        body: 'Maquilladores artísticos y peluqueras/os a domicilio: para eventos, bodas o para el día a día, caracterizadores y técnicos de efectos especiales.' },
      { icon: <Sparkles size={22} />,   image: px(2681751), title: 'Tu trabajo habla',          body: 'Sube fotos y vídeos de tus transformaciones. Los artistas y salas buscan talento visual antes de contactar.' },
      { icon: <Star size={22} />,       image: px(2681751), title: 'Especialización nocturna',  body: 'XPEAK es el único directorio donde artistas, managers y productoras buscan profesionales de belleza del sector nocturno.' },
      { icon: <Smartphone size={22} />, image: px(3685530), title: 'Contacto directo',          body: 'Sin agencias ni intermediarios. Artistas y productoras te encuentran en XPEAK y contactan directamente a través de la plataforma.' },
    ],
  },
  {
    key: 'tecnica', title: 'Técnica & Producción', icon: <SlidersHorizontal size={28} />, tagline: 'Técnicos de sonido, montaje y alquiler de equipos',
    steps: [
      { icon: <SlidersHorizontal size={22} />, image: px(1540406), title: '¿Qué es este rol?',      body: 'Técnicos de sonido, iluminadores y equipos de montaje para bodas, festivales, salas y eventos corporativos: desde cubrir una boda en finca hasta montar el escenario de un festival.' },
      { icon: <Zap size={22} />,               image: px(1190297), title: 'Con equipo o sin equipo', body: 'Deja claro en tu ficha si aportas material propio (P.A., mesa, microfonía, luces) o trabajas como mano de obra sobre la instalación del local. Es la primera pregunta que hace quien contrata.' },
      { icon: <CalendarDays size={22} />,      image: px(36933463), title: 'Tarifa por jornada',     body: 'Publica tu precio por jornada, por montaje o por evento, y tus condiciones: horas mínimas, carga y descarga, pruebas de sonido previas. Sin regateos por WhatsApp.' },
      { icon: <Star size={22} />,              image: px(1105666), title: 'Reputación verificada',   body: 'Cada evento suma una valoración real. En un oficio que se mueve por contactos, tu historial en XPEAK te abre puertas fuera de tu círculo.' },
    ],
  },
  {
    key: 'locales', title: 'Locales para Eventos', icon: <Building2 size={28} />, tagline: 'Discotecas, salas, terrazas y fincas para bodas y eventos',
    steps: [
      { icon: <Building2 size={22} />,    image: px(1763075),  title: '¿Qué es este rol?',        body: 'Discotecas, salas privadas, terrazas y fincas que se alquilan para bodas, cumpleaños, despedidas y eventos de empresa en toda España.' },
      { icon: <Camera size={22} />,       image: px(3379934),  title: 'Tu espacio, tu ficha',      body: 'Sube fotos reales del local, indica aforo, tipo de espacio y si el catering es propio o libre. Los organizadores comparan antes de escribir.' },
      { icon: <CalendarDays size={22} />, image: px(36933463), title: 'Precio y condiciones claros', body: 'Publica tu precio orientativo, fianza y horario. Menos mensajes preguntando lo mismo, más reservas directas.' },
      { icon: <Star size={22} />,         image: px(1105666),  title: 'Reputación verificada',     body: 'Cada evento suma una valoración real. Tu historial en XPEAK te distingue de un anuncio suelto en redes.' },
    ],
  },
  {
    key: 'empresario', title: 'Empresario', icon: <Building2 size={28} />, tagline: 'Salas, promotoras y agencias de eventos',
    steps: [
      { icon: <Building2 size={22} />,   image: px(1763075), title: '¿Para quién es?',                   body: 'Propietarios de clubs, salas de conciertos, agencias de eventos y promotoras que necesitan contratar talento profesional verificado.' },
      { icon: <Search size={22} />,      image: px(1540406), title: 'Encuentra al profesional ideal',     body: 'Filtra por rol, especialidad, zona y precio. Escucha sesiones, ve portfolios y lee valoraciones reales antes de contactar.' },
      { icon: <Zap size={22} />,         image: px(1190297), title: 'Flash Booking', body: 'Publica una oferta urgente y recibe respuestas de profesionales disponibles en tu zona. Función en fase de lanzamiento.' },
      { icon: <CheckCircle size={22} />, image: px(2747449), title: 'Sin sorpresas',                      body: 'Perfiles con historial verificado, valoraciones reales y tarifas transparentes. El sistema XPEAK protege a ambas partes en cada contratación.' },
    ],
  },
];

/* ── Landing ── */
const FAQ_ITEMS = [
  { q: '¿Necesito experiencia profesional para unirme?', a: 'No es imprescindible tener una trayectoria larga. XPEAK permite a profesionales emergentes crear su perfil y mostrar su trabajo; la información y el portfolio ayudan a los organizadores a valorar si encajan con su evento.' },
  { q: '¿Cómo funciona el Flash Booking?', a: 'Un organizador publica una necesidad urgente con la fecha, el lugar y el presupuesto. Los profesionales que pueden atenderla reciben la oferta y pueden responder; después, el organizador revisa las candidaturas y elige con quién contactar.' },
  { q: '¿Cómo contacto con profesionales para mi evento?', a: 'Crea una cuenta de organizador, busca por tipo de servicio y zona, compara la información de los perfiles y contacta directamente con los profesionales disponibles. Antes de reservar, confirma con ellos el precio, el alcance del servicio y las condiciones.' },
  { q: '¿En qué ciudades puedo encontrar profesionales?', a: 'XPEAK publica profesionales de distintas ciudades de España, incluidas Madrid, Barcelona, Valencia, Sevilla, Málaga e Ibiza. La disponibilidad depende del servicio y de cada perfil; consulta la ficha y confirma la fecha directamente con el profesional.' },
  { q: '¿Qué significa que un perfil está verificado?', a: 'Antes de publicar un perfil, el equipo de XPEAK comprueba a mano que su Instagram es real, está activo y es de quien dice ser, que la ficha muestra trabajos reales en eventos y habla con el profesional por el chat de XPEAK. Los criterios completos están en xpeak.es/como-funciona. La verificación no sustituye a que el organizador confirme referencias, disponibilidad, precio y condiciones para su evento.', enlace: { href: '/como-funciona#verificacion', texto: 'Ver los criterios de verificación' } },
  { q: '¿Puedo cancelar mi suscripción?', a: 'Las condiciones dependen del plan contratado. Revisa el apartado «Plan» de tu perfil para consultar el ciclo de facturación, la fecha efectiva de cancelación y el acceso que conservarás; si necesitas ayuda, contacta con soporte antes de renovar.' },
];



const FaqSection = () => {
  return (
    <section className="max-w-[800px] mx-auto px-6 md:px-8 pb-16 md:pb-24">
      <FadeIn className="text-center mb-10">
        <p className="text-[0.75rem] font-bold uppercase tracking-[0.25em] mb-4" style={{ color: '#7A5800' }}>Preguntas frecuentes</p>
        <h2 className="text-3xl md:text-4xl font-black tracking-tight font-display">
          Todo lo que necesitas <span className="text-gradient">saber</span>
        </h2>
      </FadeIn>
      <div className="flex flex-col gap-2">
        {FAQ_ITEMS.map((item, i) => (
          <FadeIn key={i} delay={i * 0.04}>
            <details
              key={item.q}
              className="group glass-panel overflow-hidden transition-all"
              style={{ background: '#FFFFFF', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 1px 6px rgba(0,0,0,0.05)' }}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 gap-3 [&::-webkit-details-marker]:hidden">
                <span className="text-sm font-bold leading-snug text-[#333] group-open:text-[#8B6A00]">
                  {item.q}
                </span>
                <span className="flex-shrink-0 text-lg font-light leading-none text-[#444] transition-transform group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="px-5 pb-5 text-sm leading-relaxed text-[#444]">
                {item.a}
                {'enlace' in item && item.enlace && (
                  <>{' '}<a href={item.enlace.href} className="font-bold underline decoration-dotted underline-offset-4" style={{ color: '#8B6A00' }}>{item.enlace.texto}</a></>
                )}
              </p>
            </details>
          </FadeIn>
        ))}
      </div>
    </section>
  );
};

// Dispara estas dos queries en cuanto este módulo se evalúa (import del
// chunk lazy), no cuando React monta <Landing> y corre el useEffect —
// evita el salto extra de "esperar a que el árbol de componentes termine
// de montar" antes de empezar a pedir los datos. El useEffect de abajo
// simplemente consume esta misma promesa si ya está en marcha.
/* Los datos de la portada salen de /home-data.json (generado en el build y
   servido por la CDN) para que una visita sin sesión no toque Supabase. Si el
   archivo no existe (dev, prerender SSR, build sin credenciales) se hacen las
   consultas en vivo de siempre. */
const homeDataPromise: Promise<{ reviews: any[]; freshRoles: Record<string, string>; roleCounts: Record<string, number>; djs?: DjPortada[] } | null> =
  typeof window === 'undefined'
    ? Promise.resolve(null)
    : fetch('/home-data.json').then(r => { if (!r.ok) throw new Error('sin home-data'); return r.json(); }).catch(() => null);

// "2026-10-17" -> "17 oct 2026". Fecha de la reserva real de la reseña.
function fechaEvento(iso?: string | null): string | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '');
}

/* Las reseñas ya no salen del archivo del build: /api/resenas las sirve desde la CDN con
   5 minutos de caché, así que una reseña aprobada aparece en la portada sin desplegar.
   Si falla, se usa el archivo del build y, si tampoco está, la consulta en vivo. */
const reseñasVivasPromise: Promise<any[] | null> = typeof window === 'undefined'
  ? Promise.resolve(null)
  : fetch('/api/resenas').then(r => { if (!r.ok) throw new Error('sin api'); return r.json(); })
      .then(j => (Array.isArray(j?.reviews) ? j.reviews : null)).catch(() => null);

const communityReviewsPromise: Promise<{ data: any[] | null }> = reseñasVivasPromise.then(vivas => vivas
  ? { data: vivas }
  : homeDataPromise.then(h => h?.reviews
  ? { data: h.reviews }
  : supabase.from('reviews')
      .select('id, reviewer_name, reviewer_role, reviewer_avatar, comment, rating, event_type, event_date')
      // event_date = fecha de la reserva real en XPEAK; si no consta, la
      // tarjeta sale sin esa línea (todas las aprobadas son reales, 3 nov 2026).
      .eq('approved', true).order('created_at', { ascending: false }).limit(30)));

const freshRolesPromise: Promise<{ data: any[] | null }> = homeDataPromise.then(h => {
  if (h?.freshRoles) {
    const corte = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    return { data: Object.entries(h.freshRoles).filter(([, t]) => t >= corte).map(([role]) => ({ role, display_name: 'ok' })) };
  }
  return supabase.from('profiles' as any)
    .select('role, display_name')
    .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());
});

/* Nº total de perfiles por rol real — para ordenar las categorías del bento
   por popularidad real, siempre actualizado (no hardcodear un orden fijo). */
const categoryCountsPromise: Promise<{ data: any[] | null }> = homeDataPromise.then(h => h?.roleCounts
  ? { data: Object.entries(h.roleCounts).flatMap(([role, n]) => Array.from({ length: n }, () => ({ role }))) }
  : supabase.from('profiles' as any)
      .select('role')
      .not('role', 'in', '("empresario","pending")'));

/* Categoría agregada del bento → roles reales que la componen (mismo mapeo que CATEGORY_DEST/isFresh). */
const CATEGORY_ROLES: Record<string, string[]> = {
  musica: ['dj', 'grupo-musical', 'disco-movil'],
  // 'staff' (camareros) cuenta en gastro, no aquí: es la agrupación del sidebar
  // y de /descubrir, y además es a donde apunta CATEGORY_DEST.gastro. Contarlo
  // en las dos categorías lo duplicaría en el ranking del bento.
  staff: ['promotor', 'azafata', 'event_manager', 'speaker'],
  imagen: ['media', 'photo-booth', 'design'],
  belleza: ['makeup', 'peluqueria'],
  // 'camarero' es el rol legacy equivalente a 'staff' (ver ROLE_ALIASES).
  // Contando solo 'catering' esta categoría daba 0 con 7 camareros dados de
  // alta: quedaba la última del bento y sin marca de "nuevo", como si estuviera
  // vacía, aunque al pulsarla lleva a /directorio/staff y sí hay gente.
  gastro: ['staff', 'camarero', 'catering', 'food-truck'],
  animacion: ['animador', 'mago', 'humorista', 'bailarin', 'navidad'],
  tecnica: ['tecnico', 'alquiler'],
  locales: ['local_eventos'],
};

/* Datos fijos de cada tarjeta del bento (imagen/icono/texto) — el ORDEN se decide
   en runtime vía categoryOrder, nunca aquí. */
const BENTO_CARD_DATA: Record<string, { image: string; icon: React.ReactNode; title: string; subtitle: string; freshRoles: string[] }> = {
  musica:  { image: bentoMusica, icon: <Music size={20} />, title: 'Música', subtitle: 'DJs, productores, artistas en vivo, VJs y técnicos de sonido', freshRoles: ['dj'] },
  staff:   { image: bentoStaff, icon: <Users size={20} />, title: 'Azafatas & RRPP', subtitle: 'Azafatas, RRPP, promotores y speakers', freshRoles: ['promotor', 'azafata', 'event_manager', 'speaker'] },
  imagen:  { image: bentoImagen, icon: <Camera size={20} />, title: 'Imagen & Media', subtitle: 'Fotógrafos, videógrafos y creadores', freshRoles: ['media'] },
  belleza: { image: '/images/pexels/2681751.jpg', icon: <Scissors size={20} />, title: 'Belleza & Estética', subtitle: 'Maquilladores y peluquería a domicilio', freshRoles: ['makeup', 'peluqueria'] },
  gastro:  { image: bentoGastro, icon: <UtensilsCrossed size={20} />, title: 'Camareros & Catering', subtitle: 'Camareros, bartenders, chefs, catering y food trucks', freshRoles: ['staff', 'camarero', 'catering', 'food-truck'] },
  animacion: { image: bentoAnimacion, icon: <Sparkles size={20} />, title: 'Animación', subtitle: 'Magos, humoristas, bailarines y animadores', freshRoles: ['animador', 'mago', 'humorista', 'bailarin'] },
};

/* Forma de cada una de las 6 posiciones del bento, de la más grande a la más
   pequeña. La categoría con más inscritos ocupa la posición 0 (hueco más
   ancho) — así el bento se reordena solo, sin tocar código. Grid base de 6
   columnas por fila SIN row-span: cada fila reparte su propio ancho de forma
   independiente, así ninguna fila puede depender de la altura de otra y dejar
   un hueco vacío si el contenido varía.

   El reparto era 3+2+1 en la primera fila: suma 6 y por tanto "cuadraba", pero
   una tarjeta a 1/6 del ancho se queda en 176 px contra los 368 px de las
   demás — medido en producción. A ese ancho la imagen se deforma y el título
   se solapa con el subtítulo, que es como se veía "Animación" desde que se
   añadió como sexta categoría (31 ago). Ahora las dos filas reparten 2+2+2:
   seis tarjetas iguales, que además es lo que ya hacía bien la fila de abajo. */
const BENTO_SLOT_CLASS = ['md:col-span-2', 'md:col-span-2', 'md:col-span-2', 'md:col-span-2', 'md:col-span-2', 'md:col-span-2'];

const Landing = () => {
  // El vídeo de fondo (1,4 MB) espera a que la página esté pintada e inactiva,
  // y se salta del todo en conexiones lentas o con ahorro de datos activado.
  // Es decoración: debajo ya hay un <picture> con el poster.
  const [mostrarVideoHero, setMostrarVideoHero] = useState(false);
  useEffect(() => {
    const conn = (navigator as any).connection;
    const redLenta = conn && (conn.saveData === true || /2g|slow-2g|3g/.test(conn.effectiveType ?? ''));
    const menosMovimiento = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (redLenta || menosMovimiento) return;

    const activar = () => setMostrarVideoHero(true);
    // requestIdleCallback: solo cuando el navegador no tiene nada mejor que
    // hacer. El timeout es el tope por si nunca llega ese hueco.
    const w = window as any;
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(activar, { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = setTimeout(activar, 1500);
    return () => clearTimeout(t);
  }, []);

  // Durante el concurso el hero pierde el titular y el subtítulo para dar paso al
  // banner; al cerrar el plazo vuelven solos (se queda sr-only para SEO).
  const concursoEnCurso = concursoActivo();
  // Cabecera con el directo: solo si alguien emite por vídeo y no hay concurso. Sin directo no se importa el reproductor.
  const { directos: directosAhora } = useDirectoAhora();
  const espectadoresDirecto = useEspectadoresDirecto(useMemo(() => directosAhora.map(d => d.user_id), [directosAhora]));
  const directoPortada = elegirDirectoPortada(directosAhora, espectadoresDirecto);
  const heroDirecto = !!directoPortada && !concursoEnCurso;
  const halloween = halloweenActivo();
  const movember = movemberActivo();
  const dia25n = dia25nActivo();
  const navidad = navidadActiva();
  const navigate = useNavigate();
  const [showParticular, setShowParticular] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const [demoOpen, setDemoOpen] = useState(false);
  const [cityValue, setCityValue] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const [communityReviews, setCommunityReviews] = useState<{ id: string; reviewer_name: string; reviewer_role: string; reviewer_avatar: string | null; comment: string; rating: number | null; event_type: string | null; event_date?: string | null }[]>([]);
  // Testimonios: 3 al principio y "Ver más reseñas" suma 3 cada vez.
  const [reviewsVisible, setReviewsVisible] = useState(3);
  const [freshRoles, setFreshRoles] = useState<Set<string>>(new Set());
  // Orden de las 6 categorías del bento, de más a menos profesionales inscritos.
  // Se recalcula en cada carga — nunca hardcodear un orden fijo aquí.
  const [categoryOrder, setCategoryOrder] = useState<string[]>(['musica', 'animacion', 'staff', 'imagen', 'belleza', 'gastro']);

  // App instalada (PWA o nativa) con sesión: la portada pública no pinta nada.
  // El logo de XPEAK y los "Volver" de las páginas públicas llevan a "/", y
  // en la app eso parecía sacarte de la sesión (aviso del 15 oct 2026). Se va
  // siempre al panel; "/?stay=1" (opción "Ir a la portada" del menú) la deja ver.
  useEffect(() => {
    if (authLoading || !user) return;
    try {
      if (new URLSearchParams(window.location.search).get('stay') === '1') return;
      const instalada = window.matchMedia('(display-mode: standalone)').matches
        || (navigator as Navigator & { standalone?: boolean }).standalone === true
        // App nativa (Capacitor) sin importar su librería en la portada.
        || !!(window as Window & { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.();
      if (instalada) navigate('/dashboard', { replace: true });
    } catch { /* sin matchMedia: se queda en la portada */ }
  }, [user, authLoading, navigate]);

  // Login inteligente: si ya estás logueado como ORGANIZADOR, entras directo al
  // feed (es tu experiencia principal). Al profesional NO se le fuerza a ningún
  // sitio: se queda en la landing ligera y decide (botón "Descubrir" al feed, o
  // "Acceder" a su dashboard) — así nunca queda atrapado sin ver el feed.
  // Se salta una vez por pestaña; "/?stay=1" desactiva el redirect.
  useEffect(() => {
    if (authLoading || !user) return;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('stay') === '1') return;
      if (sessionStorage.getItem('xpeak_landing_seen') === '1') return;
    } catch { /* sin sessionStorage: continúa */ }

    let cancelled = false;
    supabase
      .from('profiles')
      .select('role')
      .eq('user_id', user.id)
      .order('is_primary', { ascending: false })
      .limit(1)
      .then(({ data }) => {
        if (cancelled) return;
        try { sessionStorage.setItem('xpeak_landing_seen', '1'); } catch { /* noop */ }
        const role = data?.[0]?.role;
        // El organizador salta a su panel (vista clásica), no al feed swipe:
        // el swipe no termina de funcionar como el de Instagram y no debe ser
        // la entrada por defecto de nadie (decisión del usuario, 7 sep 2026).
        // Queda accesible en /descubrir para quien lo busque.
        if (role === 'empresario') navigate('/dashboard', { replace: true });
      });
    return () => { cancelled = true; };
  }, [user, authLoading, navigate]);

  useEffect(() => {
    communityReviewsPromise.then(({ data }) => { if (data && data.length > 0) setCommunityReviews((data as { id: string; reviewer_name: string; reviewer_role: string; reviewer_avatar: string | null; comment: string; rating: number | null; event_type: string | null; event_date?: string | null }[])); });
  }, []);

  useEffect(() => {
    freshRolesPromise.then(({ data }) => {
      if (!data) return;
      const roles = new Set<string>();
      for (const row of data as { role: string; display_name: string | null }[]) {
        if (row.role && row.display_name && row.display_name.trim().length > 1) roles.add(row.role);
      }
      setFreshRoles(roles);
    });
  }, []);

  useEffect(() => {
    categoryCountsPromise.then(({ data }) => {
      if (!data) return;
      const roleCounts: Record<string, number> = {};
      for (const row of data as { role: string | null }[]) {
        if (!row.role) continue;
        roleCounts[row.role] = (roleCounts[row.role] ?? 0) + 1;
      }
      const categoryCounts = Object.entries(CATEGORY_ROLES).map(([category, roles]) => ({
        category,
        count: roles.reduce((sum, r) => sum + (roleCounts[r] ?? 0), 0),
      }));
      categoryCounts.sort((a, b) => b.count - a.count);
      // Animación va fija en 2º lugar, detrás de la más poblada (4 dic 2026):
      // la demanda de particulares es de cumpleaños y fiestas pequeñas.
      const orden = categoryCounts.map(c => c.category).filter(c => c !== 'animacion');
      orden.splice(1, 0, 'animacion');
      setCategoryOrder(orden);
    });
  }, []);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterLoading(true);
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const cleanEmail = newsletterEmail.trim().toLowerCase();
      const { error } = await (supabase.from as any)('newsletter_leads').insert({ email: cleanEmail });
      setNewsletterDone(true);
      // Solo enviar si el email era nuevo (23505 = ya suscrito). Antes se
      // reenviaba en cada submit aunque el insert fallara por duplicado.
      if (!error) {
        supabase.functions.invoke('send-email', {
          body: { type: 'lead_welcome', data: { email: cleanEmail, intent: 'newsletter', variant: 'landing' } },
        }).catch(() => {}); // silencioso si falla
      }
    } catch {
      navigate('/auth');
    } finally {
      setNewsletterLoading(false);
    }
  };

  // Precio real de los DJs (tarifas que ellos mismos publican; con menos de 5 no hay cifra).
  const precioDj = usePrecioReal(ROLE_MAP.dj);

  return (
    <>
    <Helmet>
      <title>XPEAK | Contratar DJs, Staff y Profesionales de Eventos</title>
      {/* El preload real vive en index.html generado por prerender-meta.mjs
          (solo ruta '/') — un <link rel="preload"> aquí, vía react-helmet-async,
          no llega al navegador hasta después de montar React, perdiendo la
          ventana de prioridad temprana que un preload necesita para servir de
          algo (medido: ~1.1s de "load delay" evitable en el LCP con Chrome
          DevTools). En dev (sin prerender) el navegador simplemente descubre
          el poster un poco más tarde vía el propio <video poster>, sin preload
          — no hay forma de adelantarlo sin HTML estático real. */}
      <meta name="description" content="Encuentra y contrata DJ, fotógrafo, camarero y staff para eventos y bodas en España. Profesionales verificados y Flash Booking." />
      <link rel="canonical" href="https://xpeak.es/" />
      <meta property="og:title" content="XPEAK | Contratar DJs, Staff y Profesionales de Eventos" />
      <meta property="og:description" content="Contrata DJs, fotógrafos, camareros, maquilladores y profesionales verificados para bodas, comuniones y eventos en España. Flash Booking." />
      <meta property="og:type" content="website" />
      <meta property="og:url" content="https://xpeak.es/" />
      <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:site_name" content="XPEAK" />
      <meta property="og:locale" content="es_ES" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content="XPEAK | Contratar DJs y Profesionales para Eventos" />
      <meta name="twitter:description" content="DJs, magos, animadores, fotógrafos y más para tu fiesta, con su precio y sus fotos." />
      <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": FAQ_ITEMS.map(item => ({
          "@type": "Question",
          "name": item.q,
          "acceptedAnswer": { "@type": "Answer", "text": item.a }
        }))
      })}</script>
      {precioDj && (
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          "name": "Contratar DJ para eventos en España",
          "serviceType": "DJ para eventos",
          "provider": { "@type": "Organization", "name": "XPEAK", "url": "https://xpeak.es" },
          "areaServed": { "@type": "Country", "name": "ES" },
          "offers": { "@type": "AggregateOffer", "priceCurrency": "EUR", "lowPrice": precioDj.p25, "highPrice": precioDj.p75, "offerCount": precioDj.n, "unitText": "hora" }
        })}</script>
      )}
    </Helmet>
    <div className="min-h-screen relative flex flex-col" data-landing="true" style={{ background: '#ffffff', color: '#222', overflowX: 'clip' }}>



      {/* Directo en vivo: solo pinta algo si hay alguien emitiendo de verdad. */}
      <BarraDirecto />

      {/* ─ Nav ─ */}
      <nav className="sticky top-0 z-50"
        style={{
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(0,0,0,0.07)',
        }}>
        <div className="max-w-[1800px] mx-auto px-4 min-[375px]:px-6 md:px-10 py-4 md:py-5 flex justify-between items-center">
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-2xl font-black tracking-tight transition-opacity hover:opacity-70 font-display whitespace-nowrap shrink-0"
            style={{ color: '#1a1208' }}>
            {halloween ? (
              // Halloween: sombrero de bruja pequeño sobre la X.
              <span className="relative inline-block">
                <SombreroBruja className="absolute -top-[13px] -left-[3px] -rotate-12" />X
              </span>
            ) : movember ? (
              <span className="relative inline-block">
                <Bigote ancho={30} className="absolute left-1/2 -translate-x-1/2 -top-[10px] -rotate-6" />X
              </span>
            ) : dia25n ? (
              <><Lazo ancho={13} className="inline-block align-[-3px] mr-1.5" />X</>
            ) : navidad ? (
              <span className="relative inline-block">
                <Estrella ancho={15} className="absolute left-1/2 -translate-x-1/2 -top-[11px]" />X
              </span>
            ) : 'X'}<span className="text-gradient">PEAK</span>
          </button>
          <LandingMegaMenu onParticular={() => setShowParticular(true)} />
          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
            {/* Logueado (profesional que se queda en la landing, ver efecto
                arriba): antes era un botón de texto gris casi invisible, el
                mismo peso que el "Acceder" de un visitante sin cuenta. Es la
                acción principal para quien ya tiene cuenta, así que lleva el
                mismo tratamiento (fondo, sombra, tamaño) que el CTA dorado. */}
            {user ? (
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/dashboard')}
                className="text-xs sm:text-sm font-black px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl flex items-center gap-1.5"
                style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000', boxShadow: '0 8px 24px rgba(212,175,55,0.35)' }}>
                <LayoutDashboard size={15} /><span className="hidden sm:inline">Mi Panel</span><span className="sm:hidden">Panel</span>
              </motion.button>
            ) : (
              <>
                {/* Enlace rastreable a Precios en la cabecera: el megamenú no está en el
                    HTML hasta que se abre y Google elige los sitelinks sobre todo por la
                    navegación (29 nov 2026). En móvil se oculta para no apretar la barra. */}
                <Link to="/precios"
                  className="hidden sm:inline-block text-xs font-semibold px-4 py-2 rounded-lg transition-all hover:bg-black/5"
                  style={{ color: '#444' }}>
                  Precios
                </Link>
                <button onClick={() => navigate('/auth')}
                  className="text-xs font-semibold px-4 py-2 rounded-lg transition-all hover:bg-black/5"
                  style={{ color: '#444' }}>
                  Acceder
                </button>
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate('/descubrir')}
                  className="text-xs font-bold px-3 sm:px-5 py-2.5 rounded-xl flex items-center gap-1.5"
                  style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
                  <Sparkles size={13} /><span>Descubrir</span>
                </motion.button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ─ Hero ─ */}
      <main>
      <div className="relative" data-hero-dark="true" style={{ background: '#fff', overflowX: 'clip' }}>
        {/* Hero background video — DJ + crowd + lights.
            El primer fotograma va en un <picture> propio detrás del vídeo para
            poder servir WebP (50 KB) en vez del poster JPG (87 KB): <video>
            solo admite un poster y no negocia formato. El vídeo conserva el
            poster JPG como red de seguridad si WebP no está disponible. */}
        <picture aria-hidden="true">
          {/* Móvil (≤767 px): los mismos 1280x720 del vídeo pero en 29 KB. Va oscurecida
              al 50 %, no se nota la calidad. Con la de 720 px el vídeo tenía más
              resolución que la foto y pasaba a contar como lo principal a los 6 s.
              El preload de scripts/prerender-meta.mjs usa los mismos media. */}
          <source media="(max-width: 767px)" srcSet="/videos/hero-poster-movil.webp" type="image/webp" />
          <source media="(min-width: 768px)" srcSet="/videos/hero-poster.webp" type="image/webp" />
          <img
            src="/videos/hero-poster.jpg"
            alt=""
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            style={{ filter: 'saturate(1.2) brightness(0.5)', opacity: 0.9, objectPosition: 'center 30%' }}
          />
        </picture>
        {/* hero.mp4 pesa 1,4 MB — el 99,9% del peso de toda la portada. Con
            autoPlay el navegador lo descarga entero AUNQUE lleve preload="none"
            (autoPlay lo anula), así que en 4G lento era lo único que hacía
            sentir la página lenta. Medido: 1.406 KB de 1.407 KB totales.

            Ahora solo se monta cuando: la página ya está pintada e inactiva
            (requestIdleCallback), la conexión no es lenta ni con ahorro de
            datos, y el usuario no pide reducir movimiento. Debajo ya hay un
            <picture> con el poster, así que sin vídeo la portada se ve igual
            de bien — solo pierde el movimiento de fondo. */}
        {mostrarVideoHero && (
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="none"
            aria-hidden="true"
            // Entra fundido cuando ya se mueve. Antes aparecía de golpe con otro poster de
            // 50 KB encima de la foto, que es la misma imagen: en móvil la portada contaba
            // como cargada a los 7 s y no a los 1,6 s de la foto (22 dic 2026).
            onPlaying={e => { e.currentTarget.style.opacity = '0.9'; }}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-700"
            style={{ filter: 'saturate(1.2) brightness(0.5)', opacity: 0, objectPosition: 'center 30%' }}
          >
            <source src="/videos/hero.mp4" type="video/mp4" />
          </video>
        )}
        {/* Gradient: subtle top → fades to white at bottom */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.1) 40%, rgba(0,0,0,0.3) 70%, #ffffff 100%)'
        }} />
        {halloween && <HalloweenHero />}
      <header className="relative max-w-[1200px] mx-auto px-5 md:px-8 pt-6 pb-8 md:pt-16 md:pb-16 text-center">
        {/* md:pt-16 deja sitio a la píldora "Nuevo bolo conseguido". */}
        <GigWonPopup />
        {/* Sin FadeIn: es el LCP de la portada, no puede depender de JS/
            animación para pintarse — con opacity:0 hasta que Framer Motion
            hidrata, el navegador tarda de más en marcarlo como "pintado". */}
        {movember && !concursoEnCurso && <MovemberCinta />}
        {dia25n && !concursoEnCurso && <Cinta25N />}
        {heroDirecto && directoPortada && (
          <Suspense fallback={<HeroDirectoReserva />}><HeroDirecto directo={directoPortada} onPedir={() => setShowParticular(true)} /></Suspense>
        )}
        {navidad && !concursoEnCurso && !heroDirecto && <HeroNavidad fase={faseNavidad()} onPedir={() => setShowParticular(true)} />}
        {/* Fila de DJs (23 dic 2026): aquí arriba por decisión de Daniel, para que se vea sin bajar. */}
        <div className="-mx-5 md:-mx-8 mt-4 md:mt-6 mb-8 min-h-[312px] md:min-h-[384px]">
          <Suspense fallback={null}><FilaDjsPortada datos={homeDataPromise} /></Suspense>
        </div>
        <h1
            aria-label="Los mejores profesionales para tu evento en España: DJ, fotógrafo, camareros y staff verificados"
            className={`${concursoEnCurso || heroDirecto ? 'sr-only' : 'text-3xl sm:text-5xl md:text-7xl font-black mb-3 md:mb-7 max-w-5xl mx-auto tracking-tight text-center font-display'}`}
            style={{ lineHeight: 1.1, paddingBottom: '0.15em', overflow: 'visible' }}
          >
            <span className="block" style={{ color: 'rgba(255,255,255,0.95)' }}>Los mejores profesionales</span>{" "}
            <span className="block" style={{ minHeight: '1.3em' }}><span className="text-gradient">para </span><RotatingWord /></span>
          </h1>
        {/* Subtítulo con las keywords del H1 en texto visible (no solo en el
            aria-label): auditorías SEO/GEO del 13 sep 2026. Oculto en móvil
            para no empujar el selector "¿Qué quieres hacer?" fuera de la vista. */}
        <p className={concursoEnCurso || heroDirecto ? 'sr-only' : 'hidden md:block text-lg font-medium mb-8 max-w-2xl mx-auto'} style={{ color: 'rgba(255,255,255,0.75)' }}>
          {PORTADA.subtitulo}
        </p>
        {/* Selector de las dos vías reales de tráfico: quien quiere
            CONTRATAR (organizador) y quien quiere ANUNCIARSE (profesional).
            Antes había un solo CTA hacia "Descubrir profesionales" con la
            vía de profesional como enlace de texto discreto debajo — parte
            del tráfico de profesionales llegaba sin un camino claro y
            terminaba navegando a ciegas hasta /auth vía navbar/footer. */}
        {/* Concurso DJ Madrid (13 oct - 2 nov 2026): primera cosa del hero para verse
            sin scroll en móvil; se apaga solo al cerrar el plazo. */}
        {halloween && (
          <p className="max-w-2xl mx-auto mt-6 md:mt-0 mb-4 text-center text-2xl sm:text-4xl font-black tracking-tight font-display"
            style={{ color: '#fff', lineHeight: 1.15, textShadow: '0 3px 18px rgba(74,29,122,0.7)' }}>
            La noche más terrorífica del año,{' '}
            <span style={{ color: '#FFB25E' }}>sin miedo a quedarte sin DJ</span>
          </p>
        )}
        {movember && <MovemberPastilla />}
        {dia25n && <Bloque25N />}
        <BlackFridayPortada />
        <div className="max-w-2xl mx-auto mb-5 text-left">
          <Suspense fallback={null}><ConcursoFeedBanner sinTexto /></Suspense>
        </div>
        <FadeIn delay={0.25}>
          <div className="max-w-2xl mx-auto mb-3">
            <p className="text-center text-sm font-black uppercase tracking-[0.15em] mb-4" style={{ color: '#D4AF37', textShadow: '0 0 10px rgba(212,175,55,0.4)' }}>
              ¿Qué quieres hacer?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Particular: sin registro, solo email. Va a XPEAK como lead
                  genérico (Ficha XDS 73,6, aprobada 11 oct 2026). */}
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  (window as any).gtag?.('event', 'select_content', { content_type: 'landing_perfil', item_id: 'particular' });
                  setShowParticular(true);
                }}
                className="relative flex flex-col items-start justify-center gap-1 px-5 py-6 rounded-2xl text-left transition-all overflow-hidden"
                // 9 dic 2026: la demanda es de particulares (0 empresarios desde el
                // 4 dic): su tarjeta lleva el dorado macizo y la de empresario, la crema.
                style={{
                  background: 'linear-gradient(135deg,#F4D35E,#D4AF37 45%,#B8941E)',
                  color: '#000',
                  border: '1px solid rgba(0,0,0,0.5)',
                  boxShadow: '0 0 0 1px rgba(255,224,130,0.5), 0 0 18px rgba(0,0,0,0.55), 0 0 36px rgba(0,0,0,0.35), 0 12px 28px rgba(0,0,0,0.5)',
                }}
              >
                <span className="flex items-center gap-2 text-lg font-black tracking-tight"><PartyPopper size={20} /> Soy particular</span>
                <span className="text-xs font-bold" style={{ color: '#1a1208' }}>{PORTADA.particular}</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  navigate('/auth?mode=register&role=empresario');
                }}
                className="relative flex flex-col items-start justify-center gap-1 px-5 py-6 rounded-2xl text-left transition-all overflow-hidden"
                style={{
                  background: 'linear-gradient(135deg,#fff8e1,#f6ecd0 55%,#efe0b8)',
                  color: '#111',
                  border: '1px solid rgba(212,175,55,0.7)',
                  boxShadow: '0 0 0 1px rgba(255,224,130,0.35), 0 0 18px rgba(212,175,55,0.35), 0 12px 28px rgba(0,0,0,0.45)',
                }}
              >
                <span className="flex items-center gap-2 text-lg font-black tracking-tight"><Building2 size={20} /> Soy empresario</span>
                <span className="text-xs font-bold" style={{ color: '#333' }}>Local, empresa u organizador</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  navigate('/auth?mode=register&role=profesional');
                }}
                className="relative flex flex-col items-start justify-center gap-1 px-5 py-6 rounded-2xl text-left transition-all overflow-hidden"
                style={{
                  // Azul de marca claro en vez de azul casi negro (auditoría 15 oct
                  // 2026: la paleta no lleva fondos oscuros en páginas públicas).
                  background: 'linear-gradient(135deg,#EFF6FF,#DBEAFE 60%,#BFDBFE)',
                  border: '1.5px solid #2563EB',
                  color: '#1E3A8A',
                  boxShadow: '0 0 0 1px rgba(37,99,235,0.12), 0 0 18px rgba(37,99,235,0.28), 0 12px 28px rgba(30,58,138,0.25)',
                }}
              >
                <span className="flex items-center gap-2 text-lg font-black tracking-tight" style={{ color: '#1E40AF' }}>
                  <Headphones size={20} /> Soy profesional
                </span>
                <span className="text-xs font-bold" style={{ color: '#1E3A8A' }}>Soy DJ, fotógrafo, staff…</span>
              </motion.button>
            </div>
          </div>

          <div className="max-w-md mx-auto flex flex-col items-center gap-3 mb-6 md:mb-8">
            {/* Buscador secundario (para quien ya sabe qué busca) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget as HTMLFormElement);
                const q = (fd.get('q') as string) || '';
                const city = cityValue;
                // 'dj' es el único fallback seguro: si el término no matchea
                // ningún oficio conocido, seguimos mostrando algo con contenido
                // real en vez de una vista vacía o un directorio genérico.
                const vistaResuelta = resolverVistaDeBusqueda(q);
                const dbRole = vistaResuelta ?? 'dj';
                // Si "mago" ya resolvió la categoría (vistaResuelta), NO se
                // reutiliza como filtro de texto dentro de ella: DirectoryView
                // filtra por nombre/bio/zona, y un mago real (p.ej. "Andres
                // Madruga", bio vacía) no contiene la palabra "mago" en ningún
                // campo — la búsqueda que sí acertó de categoría terminaba
                // devolviendo 0 resultados por su propio término (bug real,
                // 12 sep 2026: "busco mago y no salen resultados").
                const searchFilter = vistaResuelta ? '' : q;
                if (user) {
                  navigate('/dashboard', { state: { view: dbRole, search: searchFilter, city } });
                } else {
                  const slug = directorioSlugDeRol(dbRole);
                  const params = new URLSearchParams();
                  // Sin match de oficio: se avisa en el directorio de que
                  // "q" no se reconoció en vez de aterrizar en DJs en
                  // silencio (antes "city" no coincidía con el nombre que
                  // lee DirectorioPublico, "ciudad", y el filtro se perdía).
                  if (!vistaResuelta && q) params.set('q', q);
                  if (city) params.set('ciudad', city);
                  navigate(`/directorio/${slug}` + (params.toString() ? '?' + params.toString() : ''));
                }
              }}
              className="w-full flex gap-2 mt-1"
            >
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#D4AF37' }} />
                <input
                  name="q"
                  placeholder="O busca directamente: DJ, fotógrafo…"
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-base focus:outline-none"
                  style={{ background: '#FFFFFF', border: '1px solid rgba(212,175,55,0.3)', color: '#111' }}
                />
              </div>
              <button type="submit" aria-label="Buscar" className="flex-shrink-0 px-4 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <Search size={15} color="#fff" />
              </button>
            </form>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 mt-5">
            {[
              '✓ Verificados cada semana',
              '✓ Contacto directo',
              '✓ Sin tarjeta',
            ].map(t => (
              <span key={t} className="text-xs font-bold" style={{ color: 'rgba(255,255,255,0.85)' }}>{t}</span>
            ))}
          </div>
        </FadeIn>


      </header>
      </div>


      {/* ─ TIPOS DE EVENTO ─ */}
      <FadeIn>
        <section id="como-funciona" className="max-w-[1200px] mx-auto px-6 md:px-8 pt-8 pb-10 md:pt-14 md:pb-16" style={{ scrollMarginTop: 80 }}>
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-black tracking-tight" style={{ lineHeight: 1.2 }}>¿Qué estás organizando?</h2>
          </div>
          <div className={`grid grid-cols-2 sm:grid-cols-3 gap-3 ${{ 6: 'lg:grid-cols-6', 7: 'lg:grid-cols-7', 8: 'lg:grid-cols-8' }[6 + Number(ventanaActiva('healthyZone')) + Number(ventanaActiva('despedidas'))]}`}>
            {PORTADA.eventos.map(ev => (
              <a key={ev.label} href={ev.href}
                className="group relative rounded-2xl overflow-hidden flex flex-col items-center justify-end text-center transition-all hover:scale-105"
                style={{ aspectRatio: '3/4', border: `1px solid ${ev.border}` }}>
                <img src={ev.img} alt={ev.label} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)' }} />
                <div className="relative z-10 p-3 w-full">
                  <p className="text-sm font-black tracking-wide" style={{ color: '#fff', textShadow: '0 1px 8px rgba(0,0,0,0.8)' }}>{ev.label}</p>
                  <div className="mt-1 h-0.5 w-6 mx-auto rounded-full" style={{ background: ev.color }} />
                </div>
              </a>
            ))}
            {ventanaActiva('healthyZone') && (
            <a href="/healthy-zone"
              onClick={() => (window as any).gtag?.('event', 'select_content', { content_type: 'landing_tipo_evento', item_id: 'healthy_zone' })}
              className="group relative rounded-2xl overflow-hidden flex flex-col items-center justify-end text-center transition-all hover:scale-105 col-span-2 sm:col-span-3 lg:col-span-1 aspect-[16/7] lg:aspect-[3/4]"
              style={{ border: '1px solid rgba(52,211,153,0.3)' }}>
              <img src={px(9630128)} alt="Tardeo healthy" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)' }} />
              <div className="relative z-10 p-3 w-full">
                <p className="text-sm font-black tracking-wide" style={{ color: '#fff', textShadow: '0 1px 8px rgba(0,0,0,0.8)' }}>Tardeo healthy</p>
                <div className="mt-1 h-0.5 w-6 mx-auto rounded-full" style={{ background: '#34d399' }} />
              </div>
            </a>
            )}
            {ventanaActiva('despedidas') && (
            <a href="/despedidas-madrid"
              onClick={() => (window as any).gtag?.('event', 'select_content', { content_type: 'landing_tipo_evento', item_id: 'despedidas' })}
              className="group relative rounded-2xl overflow-hidden flex flex-col items-center justify-end text-center transition-all hover:scale-105 col-span-2 sm:col-span-3 lg:col-span-1 aspect-[16/7] lg:aspect-[3/4]"
              style={{ border: '1px solid rgba(212,175,55,0.3)' }}>
              <img src={px(6113603)} alt="Despedidas" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)' }} />
              <div className="relative z-10 p-3 w-full">
                <p className="text-sm font-black tracking-wide" style={{ color: '#fff', textShadow: '0 1px 8px rgba(0,0,0,0.8)' }}>Despedidas</p>
                <div className="mt-1 h-0.5 w-6 mx-auto rounded-full" style={{ background: '#D4AF37' }} />
              </div>
            </a>
            )}
          </div>
        </section>
      </FadeIn>


      {/* ─ Mobile Categories ─ */}
      <section id="categorias-mobile" className="block md:hidden max-w-[1200px] mx-auto px-6 pb-10" style={{ scrollMarginTop: 80 }}>
        <FadeIn>
          <div className="text-center mb-5">
            <p className="uppercase tracking-[0.3em] text-xs font-semibold mb-2" style={{ color: '#8B6A00' }}>Categorías</p>
            <h2 className="text-2xl font-black tracking-tight font-display">
              Encuentra al <span className="text-gradient">profesional</span>
            </h2>
          </div>
        </FadeIn>
        <div className="relative">
          <div
            className="flex gap-3 overflow-x-auto pb-2"
            style={{ scrollbarWidth: 'none' }}
          >
            {categoryOrder.map(key => ROLE_DETAILS.find(r => r.key === key)).filter((role): role is typeof ROLE_DETAILS[number] => !!role).map(role => (
              <a
                key={role.key}
                href={CATEGORY_DEST[role.key]}
                className="flex-none flex items-center gap-2.5 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all active:scale-95"
                style={{ background: '#FFFFFF', border: '1px solid rgba(212,175,55,0.2)', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', whiteSpace: 'nowrap', color: 'inherit', textDecoration: 'none' }}
              >
                <span style={{ color: '#D4AF37' }}>{role.icon}</span>
                {role.title}
              </a>
            ))}
            <div className="flex-none w-6" />
          </div>
          {/* Indicador de scroll — más explícito que el degradado solo */}
          <div
            className="pointer-events-none absolute right-0 top-0 bottom-2 w-12 flex items-center justify-end pr-1"
            style={{ background: 'linear-gradient(to right, transparent, #FFFFFF 70%)' }}
          >
            <ChevronRight size={18} style={{ color: '#D4AF37' }} />
          </div>
        </div>
      </section>

      {/* ─ Bento Grid ─ */}
      <section id="categorias" className="hidden md:block max-w-[1200px] mx-auto px-6 md:px-8 pb-10 md:pb-16" style={{ scrollMarginTop: 80 }}>
        <FadeIn>
          <div className="text-center mb-14">
            <p className="uppercase tracking-[0.3em] text-xs font-semibold mb-4" style={{ color: '#f97316' }}>
              Categorías
            </p>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight font-display" style={{ color: '#111' }}>
              Encuentra al <span className="text-gradient">profesional</span> de tu evento
            </h2>
          </div>
        </FadeIn>
        <p className="text-center text-xs text-muted-foreground mb-6" style={{ color: '#333' }}>
          Haz clic en cada categoría para ver los perfiles disponibles
        </p>
        {/*
          Bento asimétrico ordenado por nº real de profesionales inscritos por
          categoría (categoryOrder, calculado en runtime desde Supabase) — la
          categoría con más inscritos siempre cae en el hueco más ancho, sin
          necesidad de tocar este código cuando la plataforma crezca.

          Grid único de 6 columnas × 2 filas, SIN row-span: cada fila reparte
          su propio ancho de forma independiente (3+2+1=6, luego 2+2+2=6). Dos
          grids separados con alturas fijas en píxeles causaron un hueco vacío
          real en producción (fila de arriba con row-span-2 vs fila de abajo
          con alto fijo, sin relación entre sí) — este diseño no puede
          reproducir ese bug porque ninguna celda depende de la altura de otra.
        */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 md:gap-4 auto-rows-[170px] md:auto-rows-[260px]">
          {categoryOrder.slice(0, 6).map((key, i) => {
            const card = BENTO_CARD_DATA[key];
            if (!card) return null;
            return (
              <FadeIn key={key} delay={i * 0.1} className={BENTO_SLOT_CLASS[i]}>
                <BentoCard image={card.image} icon={card.icon} title={card.title} subtitle={card.subtitle} className="h-full"
                  isFresh={card.freshRoles.some(r => freshRoles.has(r))}
                  compact={i === 2}
                  href={CATEGORY_DEST[key]} />
              </FadeIn>
            );
          })}
        </div>
      </section>


      {/* ─ Testimonios (solo si hay reseñas reales aprobadas) ─ */}
      {communityReviews.length > 0 && (
        <section className="relative overflow-hidden pb-16 pt-16" style={{ background: '#f8f7f4' }}>
          <div className="relative max-w-[1200px] mx-auto px-6 md:px-8">
          <FadeIn className="text-center mb-10">
            <p className="text-[0.75rem] font-bold uppercase tracking-[0.25em] mb-4" style={{ color: '#8b5cf6' }}>Lo que dicen los profesionales</p>
            <h2 className="text-3xl md:text-4xl font-black tracking-tight font-display" style={{ color: '#111' }}>
              La comunidad <span className="text-gradient">habla</span>
            </h2>
            {/* Auditoría GEO 4 dic 2026: "no explica cómo se recogen las reseñas
                ni si van ligadas a reservas". Reglas reales: ReviewsSection.tsx
                (organizador → profesional) y SolicitudesTab.tsx (profesional →
                organizador); todas entran con approved:false. */}
            <p className="mt-4 max-w-[640px] mx-auto text-sm leading-relaxed" style={{ color: 'rgba(0,0,0,0.65)' }}>
              Solo se puede valorar después de un trabajo cerrado en XPEAK: el organizador valora al profesional que contrató y el profesional, al organizador que le contrató. El equipo revisa cada reseña antes de publicarla.{' '}
              <a href="/como-funciona#verificacion" className="font-bold underline decoration-dotted underline-offset-4" style={{ color: '#8B6A00' }}>Cómo verificamos perfiles y reseñas</a>
            </p>
          </FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {communityReviews.slice(0, reviewsVisible).map((r) => ({
              id: r.id, name: r.reviewer_name, role: r.reviewer_role,
              avatar: r.reviewer_avatar ?? r.reviewer_name.charAt(0).toUpperCase(),
              text: r.comment,
              rating: r.rating ?? 5,
              // Sin event_type real todavía no se inventa uno: se cae a la
              // referencia genérica "trabajo contratado en XPEAK" para que la
              // tarjeta nunca quede en el aire sin decir a qué se refiere.
              // event_type guarda el rol ("makeup"): se muestra su nombre.
              // Solo claves propias del mapa: un event_type como "constructor"
              // devolvería una función del prototipo y rompería la portada.
              contexto: (() => {
                const k = typeof r.event_type === 'string' ? r.event_type.trim() : '';
                return (k && (Object.prototype.hasOwnProperty.call(NAV_LABELS, k) ? NAV_LABELS[k] : k)) || 'trabajo contratado en XPEAK';
              })(),
              fecha: fechaEvento(r.event_date),
            })).map((t, i) => (
              <FadeIn key={t.id} delay={(i % 3) * 0.08} className="h-full">
                {/* h-full: todas las tarjetas de una fila miden lo mismo y el
                    nombre queda alineado abajo, sea cual sea el largo del texto. */}
                <div className="relative h-full rounded-2xl flex flex-col gap-3.5 p-6 transition-transform hover:-translate-y-1"
                  style={{
                    background: '#fff',
                    border: '2px solid #111',
                    boxShadow: '7px 7px 0 0 #D4AF37',
                  }}>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star key={s} size={16}
                        fill={s < t.rating ? '#D4AF37' : 'none'}
                        color={s < t.rating ? '#D4AF37' : 'rgba(0,0,0,0.2)'} />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed font-medium" style={{ color: '#111' }}>
                    "{t.text}"
                  </p>
                  <p className="text-[0.75rem] font-bold uppercase tracking-wide" style={{ color: '#B8941E' }}>
                    Sobre: {t.contexto}
                  </p>
                  {t.fecha && (
                    <p className="text-[0.75rem] -mt-2" style={{ color: 'rgba(0,0,0,0.55)' }}>
                      Reserva en XPEAK, evento del {t.fecha}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-auto pt-3" style={{ borderTop: '1px solid rgba(0,0,0,0.08)' }}>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0"
                      style={{ background: 'rgba(212,175,55,0.12)', color: '#B8941E', border: '1px solid rgba(212,175,55,0.3)' }}>
                      {t.avatar}
                    </div>
                    <div>
                      <p className="text-xs font-black" style={{ color: '#111' }}>{t.name}</p>
                      <p className="text-[0.75rem]" style={{ color: 'rgba(0,0,0,0.5)' }}>{t.role}</p>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
          {reviewsVisible < communityReviews.length && (
            <div className="flex justify-center mt-10">
              <button type="button" onClick={() => setReviewsVisible(n => n + 3)}
                className="min-h-[44px] px-6 rounded-xl text-sm font-black transition-transform hover:-translate-y-0.5"
                style={{ background: '#fff', color: '#111', border: '2px solid #111', boxShadow: '4px 4px 0 0 #D4AF37' }}>
                Ver más reseñas
              </button>
            </div>
          )}
          </div>
        </section>
      )}


      {/* ─ Novedades de la comunidad (tablón público; no pinta nada si no hay) ─ */}
      <Suspense fallback={null}><NovedadesFranja /></Suspense>

      {/* ─ Guías destacadas (puente blog → directorio) ─ */}
      <section className="max-w-[1200px] mx-auto px-6 md:px-8 pb-16 md:pb-20">
        <FadeIn>
          <div className="text-center mb-10">
            <p className="uppercase tracking-[0.3em] text-xs font-semibold mb-3" style={{ color: '#8b5cf6' }}>Precios orientativos antes de contratar</p>
            <h2 className="text-2xl md:text-4xl font-black tracking-tight font-display" style={{ color: '#111' }}>
              Antes de contratar, infórmate
            </h2>
            {/* Auditoría GEO 4 dic 2026: el antetítulo prometía "fuentes citadas"
                y estas guías no citan ninguna. Se dice lo que de verdad son. */}
            <p className="mt-4 max-w-[640px] mx-auto text-sm leading-relaxed" style={{ color: 'rgba(0,0,0,0.65)' }}>
              Rangos habituales en España en 2026, escritos por el equipo de XPEAK. Son una referencia: cada profesional fija su tarifa, así que confírmala en su ficha o pídele presupuesto.
            </p>
          </div>
        </FadeIn>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PORTADA.guias.map(g => (
            <a key={g.href} href={g.href}
              className="group block p-5 rounded-2xl transition-all hover:scale-[1.02]"
              style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
              <span className="inline-block text-[0.75rem] font-black uppercase tracking-widest px-2 py-1 rounded-md mb-3"
                style={{ background: g.bg, color: g.color }}>
                {g.label}
              </span>
              <p className="text-sm font-bold leading-snug mb-3" style={{ color: '#111' }}>{g.title}</p>
              <p className="text-xs font-bold transition-transform duration-300 group-hover:translate-x-1" style={{ color: g.color }}>
                Leer guía →
              </p>
            </a>
          ))}
        </div>
        <p className="text-center mt-6">
          <a href="/blog" className="inline-block py-3 px-2 text-sm font-bold underline decoration-dotted underline-offset-4" style={{ color: '#333' }}>
            Ver todas las guías del blog →
          </a>
        </p>
        {/* Enlazado interno a las páginas de ciudad completas (DJs y precios reales).
            Solo Madrid y Barcelona: el resto usa plantilla común (ver CIUDADES_PAGINA_COMPLETA). */}
        <p className="text-center text-sm" style={{ color: '#333' }}>
          <span className="font-semibold">DJs por ciudad: </span>
          <a href="/contratar-dj/madrid" className="inline-block py-3 px-2 font-bold underline decoration-dotted underline-offset-4">DJ en Madrid</a>
          <span aria-hidden="true">·</span>
          <a href="/contratar-dj/barcelona" className="inline-block py-3 px-2 font-bold underline decoration-dotted underline-offset-4">DJ en Barcelona</a>
        </p>
      </section>

      {/* ─ Precio real de los DJs, al final de la página (no en la portada) ─ */}
      {precioDj && (
        <p className="max-w-[800px] mx-auto px-6 pb-12 text-center text-sm md:text-base font-semibold" style={{ color: '#333' }}>
          DJs entre {precioDj.p25} y {precioDj.p75} € la hora, según las tarifas de {precioDj.n} perfiles reales.{' '}
          <a href="/directorio/dj" className="underline decoration-dotted underline-offset-4 font-bold">Ver DJs y sus precios</a>
        </p>
      )}

      {/* ─ Planes para profesionales (solo con cobros activos, igual que /precios) ─ */}
      {cobrosActivos() && (() => {
        const eur = (n: number) => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
        const plan = (id: 'starter' | 'business') => subscriptionPlans.find(p => p.id === id)!;
        const tarjetas = [
          { nombre: 'Profesional', precio: eur(plan('starter').monthlyPrice), nota: 'al mes, IVA incluido', destacado: false },
          { nombre: 'Premium', precio: eur(plan('business').monthlyPrice), nota: 'al mes, IVA incluido', destacado: true },
        ];
        return (
          <section id="planes" className="max-w-[1000px] mx-auto px-6 md:px-8 pb-16 md:pb-20" style={{ scrollMarginTop: 80 }}>
            <FadeIn>
              <div className="text-center mb-8">
                <p className="uppercase tracking-[0.3em] text-xs font-semibold mb-3" style={{ color: '#8b6a00' }}>Para DJs, fotógrafos, camareros y staff</p>
                <h2 className="text-2xl md:text-4xl font-black tracking-tight font-display" style={{ color: '#111' }}>Planes para profesionales</h2>
                <p className="mt-3 max-w-[600px] mx-auto text-sm leading-relaxed" style={{ color: 'rgba(0,0,0,0.65)' }}>
                  Sin permanencia. Y si traes a otros profesionales, tu cuota baja un 10 % con un amigo y hasta un 20 % con dos.
                </p>
              </div>
            </FadeIn>
            {/* La misma oferta que en /precios y /para-djs; desaparece sola al acabar el plazo. */}
            <OfertaPremium className="max-w-[640px] mx-auto mb-6 [&_h3]:text-xl md:[&_h3]:text-3xl" onElegir={() => navigate('/auth?mode=register&role=profesional')} />
            <div className="grid grid-cols-1 sm:grid-cols-2 max-w-[640px] mx-auto gap-4">
              {tarjetas.map(t => (
                <div key={t.nombre} className="rounded-2xl p-6 text-center"
                  style={{ background: t.destacado ? '#fff8e1' : '#fff', border: t.destacado ? '1.5px solid #D4AF37' : '1px solid rgba(0,0,0,0.08)', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
                  <p className="text-sm font-black uppercase tracking-widest" style={{ color: '#8b6a00' }}>{t.nombre}</p>
                  <p className="mt-2 text-3xl font-black font-display" style={{ color: '#111' }}>{t.precio}</p>
                  <p className="mt-1 text-xs" style={{ color: 'rgba(0,0,0,0.6)' }}>{t.nota}</p>
                </div>
              ))}
            </div>
            <p className="text-center mt-6">
              <a href="/precios" className="inline-block py-3 px-2 text-sm font-bold underline decoration-dotted underline-offset-4" style={{ color: '#333' }}>
                Ver qué incluye cada plan →
              </a>
            </p>
          </section>
        );
      })()}

      {/* ─ FAQ ─ */}
      <div id="faq" style={{ scrollMarginTop: 80 }}><FaqSection /></div>

      {/* ─ CTA final limpio ─ */}
      <FadeIn>
        <div className="max-w-[1200px] mx-auto px-6 md:px-8 py-16 md:py-20 text-center">
          <p className="text-[0.75rem] font-bold uppercase tracking-[0.25em] mb-4" style={{ color: '#D4AF37' }}>
            Sé de los primeros en publicarte
          </p>
          <h2 className="text-2xl md:text-4xl font-black mb-4 tracking-tight font-display" style={{ color: '#111', lineHeight: 1.3, overflow: 'visible', clipPath: 'none', WebkitClipPath: 'none' }}>
            <span style={{ display: 'block', paddingBottom: '0.05em' }}>Publica tu tarifa.</span>
            <span style={{ display: 'inline-block', paddingBottom: '0.35em' }}>Recibe bookings.</span>
          </h2>
          <p className="text-sm mb-8 max-w-sm mx-auto" style={{ color: '#333' }}>
            Los organizadores ven tu perfil, tu tarifa y te contactan directamente. Sin intermediarios.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <motion.button
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/auth?mode=register&role=profesional')}
              className="inline-flex items-center justify-center gap-2 text-sm font-black px-8 py-4 rounded-xl transition-all"
              style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000', boxShadow: '0 8px 30px rgba(212,175,55,0.25)' }}>
              <Headphones size={16} /> Soy Profesional
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/auth?mode=register&role=empresario')}
              className="inline-flex items-center justify-center gap-2 text-sm font-black px-8 py-4 rounded-xl transition-all"
              style={{ background: 'rgba(22,20,18,0.06)', border: '1px solid rgba(22,20,18,0.12)', color: '#333' }}>
              <Building2 size={16} /> Organizo un Evento
            </motion.button>
          </div>
          <p className="mt-5 text-xs" style={{ color: '#444' }}>
            Sin tarjeta de crédito
          </p>
        </div>
      </FadeIn>

      </main>
      <LegalFooter />
      <DemoVideoModal open={demoOpen} onClose={() => setDemoOpen(false)} />
      {showParticular && (
        <Suspense fallback={null}><ParticularRequestModal onClose={() => setShowParticular(false)} /></Suspense>
      )}
      <Suspense fallback={null}><div className="hidden sm:block"><SupportChat /></div></Suspense>
    </div>
    </>
  );
};

export default Landing;
