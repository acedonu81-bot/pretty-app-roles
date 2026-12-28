import { COMUNION, DISCO_MOVIL, EN_VIVO, MAGO, STAFF, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import { useParams, useLocation, Navigate } from 'react-router-dom';
import { apareceEnRol } from '@/lib/rolesVisibles';
import { Helmet } from 'react-helmet-async';
import { Zap, Star, Shield, ArrowRight, CheckCircle, Sparkles } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { CATEGORIES } from '@/pages/CityLanding';
import { GUIAS_FOTOGRAFO_BODA } from '@/data/guiasCiudad';
import { toSlug } from '@/data/profiles';
import { passesPhotoGate } from '@/lib/constants';
import DjOcasionMadrid, { esDjOcasion } from '@/components/DjOcasionMadrid';
import ParticularRequestModal from '@/components/ParticularRequestModalLazy';

// Oficio de la página → servicio del formulario del particular. Lo que no está
// aquí abre el formulario sin oficio y la persona lo elige.
const SERVICIO_FORM: Record<string, string> = {
  'disco-movil': 'Disco móvil', fotografo: 'Fotógrafo / vídeo', catering: 'Catering',
  'food-truck': 'Food truck', camareros: 'Camareros', 'grupo-musical': 'Música en directo',
  animador: 'Animación', mago: 'Animación',
};
const TIPO_FORM: Record<string, string> = {
  boda: 'Boda', cumpleanos: 'Cumpleaños', comunion: 'Comunión', 'fiesta-privada': 'Fiesta privada',
};

/**
 * OccasionLanding — eje ocasión × rol (ej: /boda/contratar-dj).
 * Calca la query comercial que domina la competencia (Gigstarter) y la
 * supera con answer box + FAQPage que ellos no tienen. Sin filtro de ciudad:
 * lista profesionales del rol a nivel nacional.
 */

// Fecha de última modificación (congelada al renderizar; en prerender = build).
// Señal de frescura para motores generativos, que penalizan contenido stale.

interface Prof { id: string; display_name: string; photo_url: string | null; bio: string | null; city: string | null; role: string; score: number; slug: string | null; is_verified: boolean; }

// Roles (categoría) → roles reales en la tabla profiles. Reutiliza la lógica de CityLanding.
// Mismos roles que CityLanding y el directorio. Este mapa se habia quedado
// atras: 'camareros' se saltaba el alias legacy 'camarero' (perdia perfiles),
// 'catering' apuntaba a 'empresario' (que son salas, no caterings) y mago,
// animador y grupo-musical caian en roles ajenos, asi que esas paginas
// mostraban a gente de otro oficio.
const ROLE_MAP: Record<string, string[]> = {
  dj: ['dj'], fotografo: ['media'], catering: ['catering'],
  camareros: ['staff', 'camarero'], 'grupo-musical': ['grupo-musical'],
  animador: ['animador'], mago: ['mago'], maquillaje: ['makeup', 'peluqueria'],
  'locales-eventos': ['local_eventos'], 'food-truck': ['food-truck'],
  'disco-movil': ['disco-movil', 'dj'],
};

function useRoleProfessionals(categorySlug: string) {
  const [profs, setProfs] = useState<Prof[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setProfs([]);
    const roles = ROLE_MAP[categorySlug] ?? ['dj'];
    // profiles no tiene columnas city ni slug: pedirlas hacía fallar la
    // consulta entera (400) y estas páginas nunca enseñaban a nadie. Mismo
    // criterio que CityLanding: ciudad de city_ref/zone y slug del nombre.
    const map = (p: any): Prof => ({ id: p.user_id, display_name: p.display_name ?? 'Profesional', photo_url: p.photo_url, bio: p.bio, city: p.city_ref ?? p.zone, role: p.role, score: p.score ?? 0, slug: toSlug(p.display_name ?? p.user_id), is_verified: p.is_verified ?? false });
    // Match por el array `roles` ademas de por el `role` singular — ver
    // CityLanding.tsx: filtrar solo por `role` deja fuera a quien tenga un
    // segundo rol, que es donde se guarda.
    const roleFilter = [
      ...roles.map(r => `role.eq.${r}`),
      ...roles.map(r => `roles.cs.{${r}}`),
    ].join(',');
    supabase
      .from('profiles')
      .select('user_id,display_name,photo_url,directorio_ok,bio,zone,city_ref,role,roles,score,is_verified,created_at')
      .or(roleFilter)
      // Ver CityLanding.tsx: excluye empresarios que tengan este oficio en
      // `roles` por dato legacy o error — buscan y contratan, no les contratan.
      .neq('role', 'empresario')
      // Ver CityLanding.tsx: is_primary distingue el perfil principal de una
      // agencia, no "perfil publicable". Filtrar por él escondía a casi todos.
      .or('is_public.is.null,is_public.eq.true')
      .order('is_primary', { ascending: false })
      .order('score', { ascending: false })
      .limit(6)
      .then(({ data }) => {
        // Sin foto no se publica, retroactivo desde el 16 sep 2026 (ver
        // DirectorioPublico.tsx para el motivo).
        const gated = (data ?? []).filter((p: any) => passesPhotoGate(p) && apareceEnRol(p, roles));
        setProfs(gated.map(map));
        setLoaded(true);
      });
  }, [categorySlug]);

  return { profs, loaded };
}

const ProfGrid = ({ profs }: { profs: Prof[] }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
    {profs.map(p => (
      <a key={p.id} href={p.slug ? `/p/${p.slug}` : '/directorio'}
        className="p-4 rounded-xl transition-all hover:scale-[1.02] block"
        style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full flex-shrink-0 overflow-hidden" style={{ background: 'rgba(212,175,55,0.15)' }}>
            {p.photo_url
              ? <img src={p.photo_url} alt={`${p.display_name}, profesional verificado en XPEAK`} loading="lazy" className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-sm font-black" style={{ color: '#8B6A00' }}>{p.display_name.charAt(0)}</div>}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold truncate flex items-center gap-1">
              {p.display_name}
              {p.is_verified && <CheckCircle size={12} style={{ color: '#8B6A00' }} />}
            </p>
            {p.city && <p className="text-xs truncate" style={{ color: '#6b7280' }}>{p.city}</p>}
          </div>
        </div>
        {p.bio && <p className="text-xs mt-2 line-clamp-2" style={{ color: '#5b6472' }}>{p.bio}</p>}
      </a>
    ))}
  </div>
);

type OccasionInfo = {
  label: string;        // "Boda"
  slug: string;         // "boda"
  labelLong: string;    // "tu boda"
  // Contenido por rol: keyword del rol → textos específicos ocasión×rol
  answer: (rol: string) => string;                          // respuesta rápida extraíble
  intro: (rol: string) => string;                           // párrafo intro
  faqs: (rol: string, precio?: Precio) => { q: string; a: string }[];
  precio: Record<string, Precio>;                           // solo con fuente
};

// Precio por rol y ocasión: solo cifras con fuente (27 dic 2026). Antes cada
// ocasión llevaba su tabla escrita a mano y sin fuente. Lo que no está aquí no
// lleva cifra: se dice que cada profesional pone la suya.
type Precio = { corto: string; frase: string };
const horas = (n: number) => `${n} horas`;
const discoMovil = (h: number): Precio => ({ corto: `${rangoDiscoMovil(h)}, ${horas(h)}`, frase: `sale por ${rangoDiscoMovil(h)} las ${horas(h)}, según las ${DISCO_MOVIL.n} discos móviles que publican su tarifa en XPEAK` });
const personalSala: Precio = { corto: `${STAFF.rango} la hora`, frase: `cuesta ${STAFF.rango} la hora, según los ${STAFF.n} que publican su tarifa en XPEAK` };
const magoCualquiera: Precio = { corto: MAGO.rango, frase: `cuesta ${MAGO.rango}, según Cronoshare` };
const PRECIO_BODA: Record<string, Precio> = {
  'Disco Móvil': discoMovil(6), Camareros: personalSala,
  'Grupo Musical': { corto: `${EN_VIVO.duo}, un dúo`, frase: `cuesta ${EN_VIVO.duo} si es un dúo y ${EN_VIVO.banda} si es una banda de versiones, según la guía de Musiqua` },
};
const PRECIO_CUMPLE: Record<string, Precio> = { 'Disco Móvil': discoMovil(4), 'Mago e Ilusionista': magoCualquiera };
const PRECIO_EMPRESA: Record<string, Precio> = { Camareros: personalSala };
const PRECIO_COMUNION: Record<string, Precio> = {
  'Disco Móvil': discoMovil(4), 'Mago e Ilusionista': { corto: COMUNION.mago, frase: `cuesta ${COMUNION.mago} en una comunión, según Cronoshare` },
  'Payaso y Animador de Eventos': { corto: COMUNION.animacion, frase: `cuesta ${COMUNION.animacion} en una comunión, según Cronoshare` },
  Catering: { corto: `${COMUNION.cubiertoRango} por persona`, frase: `cuesta ${COMUNION.cubierto} por persona de media, según la Asociación Española de Consumidores` },
};
const PRECIO_FIESTA: Record<string, Precio> = { 'Disco Móvil': discoMovil(4), Camareros: personalSala };

/** "El precio …" para la respuesta rápida y las preguntas. */
const frasePrecio = (p?: Precio) => (p ? `Como orientación, ${p.frase}.` : 'Cada profesional pone su precio: te lo dice en la propuesta, antes de que decidas.');

// Rol en minúscula para meterlo en una frase, respetando siglas: "DJ" sigue
// siendo "DJ" (antes salía "dj"), "Grupo Musical" pasa a "grupo musical".
export const rolEnFrase = (rol: string) => (rol === rol.toUpperCase() ? rol : rol.toLowerCase());

// Constructor de FAQs genérico por ocasión — coherente entre todas.
// Las frases no dependen del número ni del género del rol: antes salían
// "¿Los dj de XPEAK…?", "acertar con el camareros", "los técnico de sonido".
const buildFaqs = (occLabel: string, occLong: string, antelacion: string) =>
  (rol: string, precio?: Precio) => [
    { q: `¿Cuánto cuesta contratar ${rolEnFrase(rol)} para ${occLong}?`, a: `${frasePrecio(precio)} Cambia con las horas, la fecha y la zona. Pide presupuesto a dos o tres con el mismo encargo y compara.` },
    { q: `¿Con cuánta antelación debo contratar ${rolEnFrase(rol)} para ${occLong}?`, a: `${antelacion} Si es urgente, pide presupuesto en XPEAK: avisamos al momento a los profesionales de tu zona.` },
    { q: `¿Los perfiles de ${rolEnFrase(rol)} en XPEAK están verificados?`, a: 'Sí. Cada semana se verifican perfiles: identidad, experiencia y trabajos previos. Puedes ver valoraciones reales antes de contratar.' },
  ];

export const OCCASIONS: Record<string, OccasionInfo> = {
  boda: {
    label: 'Boda', slug: 'boda', labelLong: 'tu boda',
    precio: PRECIO_BODA,
    answer: (rol) =>
      `Para contratar ${rolEnFrase(rol)} para una boda en España, publica tu evento en XPEAK y recibe propuestas de profesionales verificados. ${frasePrecio(PRECIO_BODA[rol])}`,
    intro: (rol) =>
      `Una boda es uno de los eventos donde más importa acertar con cada proveedor. En XPEAK conectas directamente con perfiles verificados de ${rolEnFrase(rol)} con experiencia en bodas de toda España: comparas perfiles, precios públicos y valoraciones, y cierras el contrato directamente. Publica tu boda y recibe propuestas reales con Flash Booking.`,
    faqs: buildFaqs('Boda', 'una boda', 'Los mejores profesionales de boda se reservan con 3-6 meses de antelación, sobre todo en temporada alta (mayo-octubre).'),
  },
  cumpleanos: {
    label: 'Cumpleaños', slug: 'cumpleanos', labelLong: 'tu cumpleaños',
    precio: PRECIO_CUMPLE,
    answer: (rol) =>
      `Para contratar ${rolEnFrase(rol)} para un cumpleaños en España, publica tu fiesta en XPEAK y recibe propuestas de profesionales verificados. ${frasePrecio(PRECIO_CUMPLE[rol])}`,
    intro: (rol) =>
      `Un cumpleaños memorable empieza por elegir bien a quién contratas. En XPEAK encuentras perfiles verificados de ${rolEnFrase(rol)} para fiestas de cumpleaños de todas las edades en toda España: precios públicos, valoraciones reales y contratación directa. Publica tu fiesta y recibe propuestas.`,
    faqs: buildFaqs('Cumpleaños', 'un cumpleaños', 'Para cumpleaños suele bastar con 2-4 semanas de antelación, aunque en fechas señaladas conviene reservar antes.'),
  },
  'evento-empresa': {
    label: 'Evento de Empresa', slug: 'evento-empresa', labelLong: 'tu evento de empresa',
    precio: PRECIO_EMPRESA,
    answer: (rol) =>
      `Para contratar ${rolEnFrase(rol)} para un evento de empresa en España, publica tu evento en XPEAK y recibe propuestas de profesionales verificados con factura. ${frasePrecio(PRECIO_EMPRESA[rol])}`,
    intro: (rol) =>
      `Los eventos corporativos exigen proveedores fiables y con factura. En XPEAK conectas con perfiles verificados de ${rolEnFrase(rol)} con experiencia en juntas, cenas de empresa, galas y team building por toda España: precios públicos, contrato digital y factura. Publica tu evento y recibe propuestas.`,
    faqs: buildFaqs('Evento de Empresa', 'un evento de empresa', 'Para eventos corporativos recomendamos reservar con 3-8 semanas de antelación según el tamaño del evento.'),
  },
  comunion: {
    label: 'Comunión', slug: 'comunion', labelLong: 'tu comunión',
    precio: PRECIO_COMUNION,
    answer: (rol) =>
      `Para contratar ${rolEnFrase(rol)} para una comunión en España, publica tu celebración en XPEAK y recibe propuestas de profesionales verificados. ${frasePrecio(PRECIO_COMUNION[rol])}`,
    intro: (rol) =>
      `Una comunión reúne a toda la familia y merece acertar con cada proveedor. En XPEAK encuentras perfiles verificados de ${rolEnFrase(rol)} especializados en comuniones por toda España: precios públicos, valoraciones y contratación directa. Publica tu celebración y recibe propuestas.`,
    faqs: buildFaqs('Comunión', 'una comunión', 'La temporada de comuniones (mayo-junio) concentra mucha demanda: reserva con 2-4 meses de antelación.'),
  },
  'fiesta-privada': {
    label: 'Fiesta Privada', slug: 'fiesta-privada', labelLong: 'tu fiesta privada',
    precio: PRECIO_FIESTA,
    answer: (rol) =>
      `Para contratar ${rolEnFrase(rol)} para una fiesta privada en España, publica tu evento en XPEAK y recibe propuestas de profesionales verificados. ${frasePrecio(PRECIO_FIESTA[rol])}`,
    intro: (rol) =>
      `Una fiesta privada en villa, ático o local necesita proveedores a la altura. En XPEAK conectas con perfiles verificados de ${rolEnFrase(rol)} con experiencia en eventos privados por toda España, incluidos destinos como Ibiza y Marbella: precios públicos y contrato directo. Publica tu fiesta y recibe propuestas.`,
    faqs: buildFaqs('Fiesta Privada', 'una fiesta privada', 'Para fiestas privadas conviene reservar con 2-4 semanas; en destinos y fechas de temporada alta, con más margen.'),
  },
};

// Qué roles tienen sentido para cada ocasión (evita combinaciones absurdas).
// 'alquiler-equipos' NO va aquí: las plantillas de arriba hablan de personas
// ("¿Los ${rol} están verificados?", "acertar con el ${rol}") y con un
// servicio de alquiler el texto sale roto. Lo cubren su landing y las de ciudad.
// Cada combinación necesita su <Route> en App.tsx: de aquí salen también el sitemap y los
// enlaces entre páginas (src/test/rutasOcasion.test.ts lo comprueba).
export const ROLES_POR_OCASION: Record<string, string[]> = {
  boda: ['dj', 'fotografo', 'catering', 'food-truck', 'camareros', 'grupo-musical', 'disco-movil', 'animador', 'locales-eventos'],
  cumpleanos: ['dj', 'fotografo', 'catering', 'food-truck', 'animador', 'mago', 'disco-movil'],
  'evento-empresa': ['dj', 'fotografo', 'catering', 'food-truck', 'camareros', 'speaker', 'locales-eventos'],
  comunion: ['fotografo', 'catering', 'food-truck', 'animador', 'mago', 'dj', 'disco-movil'],
  'fiesta-privada': ['dj', 'fotografo', 'catering', 'food-truck', 'camareros', 'animador', 'locales-eventos', 'disco-movil'],
};

export default function OccasionLanding() {
  const { pathname } = useLocation();
  // 9 dic 2026: los botones abrían el registro de empresa. Quien llega aquí es
  // un particular que quiere un mago o un animador para una fiesta: pide con el
  // mismo formulario que las páginas de DJ, sin registrarse.
  const [pedir, setPedir] = useState(false);
  // /boda/contratar-dj → occasion='boda', rol='dj'
  const parts = pathname.split('/').filter(Boolean);
  const occasionSlug = parts[0] ?? '';
  const categorySlug = (parts[1] ?? '').replace('contratar-', '');

  // DJ para boda, empresa, fiesta privada y cumpleaños: página propia con los DJs
  // de Madrid y sus precios (25 nov 2026, ver components/DjOcasionMadrid.tsx).
  if (esDjOcasion(occasionSlug, categorySlug)) return <DjOcasionMadrid ocasion={occasionSlug} />;

  const occ = OCCASIONS[occasionSlug];
  const catData = CATEGORIES[categorySlug];
  const rolesOk = ROLES_POR_OCASION[occasionSlug]?.includes(categorySlug);

  if (!occ || !catData || !rolesOk) {
    return (
      <>
        <Helmet><meta name="robots" content="noindex, follow" /></Helmet>
        <Navigate to={catData ? `/contratar-${categorySlug}` : '/'} replace />
      </>
    );
  }

  const rol = catData.keyword;                       // "DJ", "Fotógrafo"...
  const precio = occ.precio[rol];
  const canonical = `/${occ.slug}/contratar-${categorySlug}`;
  const { profs, loaded } = useRoleProfessionals(categorySlug);
  const h1 = `Contratar ${rol} para ${occ.label} en España`;
  // "DJ para bodas" (plural) es la búsqueda real; el resto sigue la plantilla.
  const tituloSEO = canonical === '/boda/contratar-dj'
    ? 'DJ para bodas: contratar DJ para tu boda | XPEAK'
    : `Contratar ${rol} para ${occ.label} | XPEAK`;
  const desc = occ.answer(rol);

  const faqStructured = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: occ.faqs(rol, precio).map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  const serviceData = {
    '@context': 'https://schema.org', '@type': 'Service', name: h1,
    provider: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    areaServed: { '@type': 'Country', name: 'España' },
    description: desc, url: `https://xpeak.es${canonical}`,
    serviceType: `Contratación de ${rol} para ${occ.label.toLowerCase()}`,
    // En SSR/prerender se congela con la fecha del build (lo que leen los bots).
  };
  const breadcrumbData = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
      { '@type': 'ListItem', position: 2, name: `Contratar ${rol}`, item: `https://xpeak.es/contratar-${categorySlug}` },
      { '@type': 'ListItem', position: 3, name: occ.label, item: `https://xpeak.es${canonical}` },
    ],
  };

  const otrosRoles = ROLES_POR_OCASION[occ.slug].filter(s => s !== categorySlug);

  return (
    <>
      <Helmet>
        <title>{tituloSEO}</title>
        <meta name="description" content={desc} />
        {/* El noindex de las páginas sin inventario se aplica en el prerender
            (prerender-content.mjs), no aquí: el robots global de index.html
            gana en el HTML servido y Helmet no lo sustituye. */}
        <link rel="canonical" href={`https://xpeak.es${canonical}`} />
        <meta property="og:title" content={tituloSEO} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={`https://xpeak.es${canonical}`} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(serviceData)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbData)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#FFFFFF', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#8B6A00' }}>XPEAK</a>
          <div className="flex items-center gap-3 sm:gap-4">
            <a href="/blog" className="text-xs font-bold hidden sm:block transition-opacity hover:opacity-70" style={{ color: '#374151' }}>Blog</a>
            <a href="/precios" className="text-xs font-bold hidden sm:block transition-opacity hover:opacity-70" style={{ color: '#374151' }}>Precios</a>
            <button type="button" onClick={() => setPedir(true)} className="px-3 sm:px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>Pedir presupuesto</button>
          </div>
        </nav>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-8">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={14} style={{ color: '#8B6A00' }} />
            <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#8B6A00' }}>{occ.label} · España</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight mb-4 leading-tight">{h1}</h1>
          <p className="text-sm sm:text-lg mb-8 max-w-2xl leading-relaxed" style={{ color: '#4b5563' }}>{occ.intro(rol)}</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button type="button" onClick={() => setPedir(true)} className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-black text-sm transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              <Zap size={15} /> Pedir presupuesto
            </button>
            <a href={`/directorio/${categorySlug}`} className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105" style={{ background: '#FFFFFF', border: '1.5px solid #2563EB', color: '#2563EB' }}>
              Ver perfiles <ArrowRight size={14} />
            </a>
          </div>
          <p className="text-xs mt-3" style={{ color: '#6b7280' }}>Sin registrarte: te contestan los profesionales que tienen la fecha libre.</p>
        </section>

        {/* Answer box extraíble — la señal que Perplexity/AI Overviews copian */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-4">
          <div className="rounded-2xl px-5 py-4" style={{ background: 'linear-gradient(135deg, rgba(212,175,55,0.08), rgba(212,175,55,0.04))', border: '1px solid rgba(212,175,55,0.25)' }}>
            <p className="text-xs font-black uppercase tracking-widest mb-2" style={{ color: '#8B6A00' }}>Respuesta rápida</p>
            <p className="text-sm leading-relaxed" style={{ color: '#374151' }}>{occ.answer(rol)}</p>
          </div>
        </section>

        <section className="border-y" style={{ borderColor: 'rgba(122,98,22,0.14)', background: '#FBF6E8' }}>
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
            {[
              // Solo sale si hay un precio con fuente.
              ...(precio ? [{ label: 'Precio orientativo', value: precio.corto, icon: <Star size={16} />, tono: '#8B6A00' }] : []),
              { label: 'Para pedir', value: 'Sin registrarte', icon: <Zap size={16} />, tono: '#2563EB' },
              { label: 'Para hablar', value: 'Chat directo con el profesional', icon: <Shield size={16} />, tono: '#059669' },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${s.tono}1A`, color: s.tono }}>{s.icon}</div>
                <div>
                  <p className="text-xs uppercase tracking-widest font-bold mb-0.5" style={{ color: '#6b7280' }}>{s.label}</p>
                  <p className="text-sm font-black">{s.value}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {loaded && profs.length > 0 && (
          <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
            <h2 className="text-xl sm:text-2xl font-black mb-2">{rol} disponibles para {occ.labelLong}</h2>
            <p className="text-sm mb-6" style={{ color: '#5b6472' }}>Profesionales verificados activos en XPEAK. Contacto directo, sin intermediarios.</p>
            <ProfGrid profs={profs} />
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <a href={`/directorio/${categorySlug}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderRadius: 12, fontWeight: 700, fontSize: 13, background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)', color: '#111', textDecoration: 'none' }}>
                Ver todos los {rol} <ArrowRight size={13} />
              </a>
            </div>
          </section>
        )}

        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <h2 className="text-xl sm:text-2xl font-black mb-6 sm:mb-8">Cómo contratar {rol} para {occ.labelLong} con XPEAK</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Cuéntanos tu fiesta', body: `Fecha, ciudad y qué buscas para ${occ.labelLong}. Solo con tu nombre y tu email, sin crear cuenta.` },
              { step: '02', title: 'Te escriben', body: 'Les llega a los profesionales de tu zona y te contestan los que tienen la fecha libre.' },
              { step: '03', title: 'Elige y cerrad el trato', body: 'Habláis por el chat de XPEAK y acordáis precio y detalles directamente.' },
            ].map(s => (
              <div key={s.step} className="p-5 rounded-xl" style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
                <p className="text-3xl font-black mb-3" style={{ color: 'rgba(184,148,30,0.45)' }}>{s.step}</p>
                <p className="text-sm font-bold mb-1.5">{s.title}</p>
                <p className="text-xs leading-relaxed" style={{ color: '#4b5563' }}>{s.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16">
          <h2 className="text-xl sm:text-2xl font-black mb-6 sm:mb-8">Preguntas frecuentes: {rol} para {occ.label}</h2>
          <div className="space-y-4">
            {occ.faqs(rol, precio).map(faq => (
              <div key={faq.q} className="p-5 rounded-xl" style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
                <h3 className="text-sm font-bold mb-2">{faq.q}</h3>
                <p className="text-xs leading-relaxed" style={{ color: '#5b6472' }}>{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {canonical === '/boda/contratar-fotografo' && (
          <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 sm:pb-14">
            <h2 className="text-xl sm:text-2xl font-black mb-3">Precio de un fotógrafo de boda por ciudad</h2>
            <div className="flex flex-wrap gap-2">
              {GUIAS_FOTOGRAFO_BODA.map(([slug, nombre]) => (
                <a key={slug} href={`/blog/fotografo-boda-${slug}`} className="px-4 py-2.5 rounded-xl text-sm font-bold"
                  style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)', color: '#111' }}>{nombre}</a>
              ))}
            </div>
          </section>
        )}

        {/* Otros roles para la misma ocasión — interlinking */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 sm:pb-14">
          <h2 className="text-xl sm:text-2xl font-black mb-6">Otros profesionales para {occ.labelLong}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {otrosRoles.map(slug => (
              <a key={slug} href={`/${occ.slug}/contratar-${slug}`}
                className="flex items-center gap-2 p-4 rounded-xl font-bold text-sm transition-all hover:scale-105"
                style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
                {CATEGORIES[slug]?.keyword ?? slug}
              </a>
            ))}
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-16 sm:pb-20 text-center">
          <div className="rounded-2xl p-7 sm:p-10" style={{ background: 'linear-gradient(135deg,#FFFDF7,#FBF3DD)', border: '1px solid rgba(212,175,55,0.35)' }}>
            <h2 className="text-xl sm:text-3xl font-black mb-3">¿Buscas {rol} para {occ.labelLong}?</h2>
            <p className="text-sm mb-6" style={{ color: '#5b6472' }}>Dinos la fecha y la ciudad y te escriben los que la tienen libre.</p>
            <button type="button" onClick={() => setPedir(true)} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black text-sm transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              <Zap size={15} /> Pedir presupuesto
            </button>
          </div>
        </section>

        <FooterPublic />
      </div>

      {pedir && (
        <ParticularRequestModal onClose={() => setPedir(false)}
          inicial={{ service: SERVICIO_FORM[categorySlug], eventType: TIPO_FORM[occ.slug] }} />
      )}
    </>
  );
}
