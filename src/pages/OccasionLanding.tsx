import { COMUNION, DISCO_MOVIL, EN_VIVO, MAGO, STAFF, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import { useParams, useLocation, Navigate } from 'react-router-dom';
import { apareceEnRol } from '@/lib/rolesVisibles';
import { Helmet } from 'react-helmet-async';
import { Zap, Star, Shield, ArrowRight } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import { useState, useEffect, type CSSProperties } from 'react';
import { CierreOficio, PortadaCiudad, TiraOficio, temaOficio } from '@/components/ciudades/PortadaCiudad';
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
              ? <img src={p.photo_url} alt={p.display_name} loading="lazy" className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-sm font-black" style={{ color: '#8B6A00' }}>{p.display_name.charAt(0)}</div>}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold truncate flex items-center gap-1">
              {p.display_name}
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
  lema: string;
  para: string;         // "una boda"
  pregunta: [string, string];
  label: string;        // "Boda"
  slug: string;         // "boda"
  labelLong: string;    // "tu boda"
  // Contenido por rol: keyword del rol → textos específicos ocasión×rol
  answer: (rol: string) => string;                          // respuesta rápida extraíble
  intro: string;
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
const NOMBRE_CORTO: Record<string, string> = { 'Mago e Ilusionista': 'mago', 'Payaso y Animador de Eventos': 'payaso o animador' };
export const rolEnFrase = (rol: string) => NOMBRE_CORTO[rol] ?? (rol === rol.toUpperCase() ? rol : rol.toLowerCase());

// Constructor de FAQs por ocasión. La de «¿están verificados?» decía que sí, que se
// revisaban identidad y experiencia, y no es cierto: fuera (31 dic 2026).
const buildFaqs = (occLong: string, antelacion: string) =>
  (rol: string, precio?: Precio) => [
    { q: `¿Cuánto cuesta contratar ${rolEnFrase(rol)} para ${occLong}?`, a: `${frasePrecio(precio)} Cambia con las horas, la fecha y la zona. Pide presupuesto a dos o tres con el mismo encargo y compara.` },
    { q: `¿Con cuánta antelación debo contratar ${rolEnFrase(rol)} para ${occLong}?`, a: `${antelacion} Si vas con prisa, pídelo en XPEAK: avisamos al momento a los de tu zona.` },
    { q: '¿Cuesta algo pedir presupuesto en XPEAK?', a: 'No. Pones la fecha, el sitio y qué celebras, sin crear cuenta. Le llega a los profesionales que están a menos de 150 km, te escriben los que pueden ese día y el precio lo acordáis entre vosotros.' },
  ];

const respuesta = (occLong: string, precios: Record<string, Precio>) => (rol: string) =>
  `Para contratar ${rolEnFrase(rol)} para ${occLong}, di en XPEAK la fecha y el sitio, sin registrarte. Te escriben los profesionales de la zona que tienen ese día libre. ${frasePrecio(precios[rol])}`;

export const OCCASIONS: Record<string, OccasionInfo> = {
  boda: {
    label: 'Boda', slug: 'boda', labelLong: 'tu boda', para: 'una boda', lema: 'Ese día no se repite',
    precio: PRECIO_BODA,
    answer: respuesta('una boda', PRECIO_BODA),
    intro: 'En una boda todo va encadenado: si uno llega tarde, se retrasan los demás. Pregunta siempre por bodas que haya hecho, no por fiestas en general.',
    pregunta: ['Una boda suya, entera', 'No las cinco mejores fotos ni el mejor minuto. Una de principio a fin, con su lluvia y sus retrasos.'],
    faqs: buildFaqs('una boda', 'Para un sábado de mayo a octubre, de 6 a 12 meses. En invierno o entre semana hay mucho más donde elegir.'),
  },
  cumpleanos: {
    label: 'Cumpleaños', slug: 'cumpleanos', labelLong: 'tu cumpleaños', para: 'un cumpleaños', lema: 'Hoy se sopla',
    precio: PRECIO_CUMPLE,
    answer: respuesta('un cumpleaños', PRECIO_CUMPLE),
    intro: 'No es lo mismo cumplir seis que cumplir cuarenta. Di la edad, cuántos sois y si es en casa o en un local: con eso ya te pueden dar un precio de verdad.',
    pregunta: ['Si ha estado en un salón de casa', 'Hay quien solo trabaja en sitios grandes. En un piso cuentan los enchufes, el ascensor y los vecinos.'],
    faqs: buildFaqs('un cumpleaños', 'Con dos o tres semanas suele bastar. Si cae en puente o en diciembre, con un mes.'),
  },
  'evento-empresa': {
    label: 'Evento de Empresa', slug: 'evento-empresa', labelLong: 'tu evento de empresa', para: 'un evento de empresa', lema: 'Que no parezca una reunión',
    precio: PRECIO_EMPRESA,
    answer: respuesta('un evento de empresa', PRECIO_EMPRESA),
    intro: 'Aquí mandan el horario y los papeles. Manda la agenda con las horas y pide que el presupuesto venga con el IVA aparte, que es lo que te va a pedir administración.',
    pregunta: ['Factura y seguro', 'Pregúntalo lo primero. Muchos edificios de oficinas no dejan montar sin el seguro de responsabilidad civil.'],
    faqs: buildFaqs('un evento de empresa', 'De tres a ocho semanas, según el tamaño. Para los viernes de diciembre, desde septiembre.'),
  },
  comunion: {
    label: 'Comunión', slug: 'comunion', labelLong: 'tu comunión', para: 'una comunión', lema: 'Los primos ya están corriendo',
    precio: PRECIO_COMUNION,
    answer: respuesta('una comunión', PRECIO_COMUNION),
    intro: 'Hay dos fiestas a la vez: la de los mayores, sentados, y la de los niños, que a los veinte minutos ya no lo están. Di cuántos niños van y de qué edades.',
    pregunta: ['Qué hace mientras los mayores comen', 'Es el rato largo. Si nadie se ocupa de los niños entre el primer plato y la tarta, te ocupas tú.'],
    faqs: buildFaqs('una comunión', 'Casi todas caen en los mismos sábados y domingos de mayo. Resérvalo con dos a cuatro meses.'),
  },
  'fiesta-privada': {
    label: 'Fiesta Privada', slug: 'fiesta-privada', labelLong: 'tu fiesta privada', para: 'una fiesta privada', lema: 'En tu casa mandas tú',
    precio: PRECIO_FIESTA,
    answer: respuesta('una fiesta privada', PRECIO_FIESTA),
    intro: 'En una casa, una finca o un barco no hay nadie del local que lo arregle. Manda una foto del sitio y cuenta dónde se aparca y hasta qué hora se puede hacer ruido.',
    pregunta: ['Qué necesita del sitio', 'Enchufes, espacio, sombra, una mesa. Mejor saberlo el lunes que con la gente llamando a la puerta.'],
    faqs: buildFaqs('una fiesta privada', 'Con dos a cuatro semanas suele valer. En la costa y en agosto, con más.'),
  },
};

/** Lo que cambia el precio o arruina el día en cada oficio: dos cosas que preguntar, además de la de la ocasión. */
const PREGUNTAR: Record<string, [string, string][]> = {
  dj: [['Si lleva altavoces', 'Es lo que más cambia el precio. Si el sitio ya tiene, mejor decirlo antes.'], ['Qué pasa con las peticiones', 'Dile tres canciones que sí y tres que no. Con eso ya sabe de qué vais.']],
  'disco-movil': [['Cuándo monta', 'Necesita entrar con furgoneta una o dos horas antes. Que no pille a la gente llegando.'], ['Cuántas luces y cuánto sonido', 'Para sesenta personas en un salón no hace falta lo de una plaza.']],
  fotografo: [['Cuántas fotos te da y cuándo', 'Pide las dos cosas por escrito. Lo de «unas cuantas semanas» acaba en verano.'], ['Las horas', 'Desde cuándo y hasta cuándo. Y qué cobra si la cosa se alarga, que se alarga.']],
  catering: [['Qué va aparte', 'Vajilla, camareros, hielo, transporte. Dos presupuestos parecidos dejan de serlo ahí.'], ['Las alergias', 'Pásalas con nombre y apellido, no «dos celíacos». El día del evento hay que saber quién es quién.']],
  'food-truck': [['Por dónde entra', 'Mide la puerta y mira el suelo. Un camión en césped mojado se queda ahí hasta el martes.'], ['Cuántos platos saca por hora', 'Si sois cien y saca sesenta, hay cola. Se arregla con un segundo camión o con algo de picar antes.']],
  camareros: [['Quién manda', 'Uno del equipo tiene que llevar las bandejas y los tiempos. Si no, te preguntan a ti.'], ['Si montan y recogen', 'Son dos horas más por persona. Que vengan dentro del precio o que lo digan.']],
  'grupo-musical': [['Cuánto tocan y cuánto paran', 'Dos pases de tres cuartos de hora es lo normal. Pregunta qué suena en el descanso.'], ['Si traen sonido', 'Un dúo se apaña con poco. Una banda necesita sitio, corriente y rato para probar.']],
  animador: [['El certificado de menores', 'La ley se lo pide a quien trabaja con niños de forma habitual. El que se dedica a esto lo lleva en el móvil.'], ['Para cuántos niños', 'Uno solo con treinta no anima: vigila. A partir de quince o veinte, dos.']],
  mago: [['Mesa a mesa o en escenario', 'De cerca, entre los invitados, o un pase con todos sentados. Son dos trabajos distintos.'], ['Desde qué edad', 'A partir de seis años siguen el truco y quieren pillarlo. Con tres, prefieren los globos.']],
  speaker: [['Quién escribe el guion', 'Presentar es una cosa y dar una charla, otra. Dile cuál es y cuántos minutos tiene.'], ['Un vídeo hablando', 'Que se le oiga de verdad, no un montaje con música.']],
  'locales-eventos': [['Hasta qué hora se puede hacer ruido', 'Fuera y dentro, que no suele ser la misma. Que conste en el contrato.'], ['A quién dejan entrar', 'Algunos sitios obligan a contratar su catering o su DJ. Pregúntalo antes de dar la señal.']],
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
  const h1 = `Contratar ${rolEnFrase(rol)} para ${occ.para}`;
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

  const tema = temaOficio(categorySlug);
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

      <div className="min-h-screen ciudad-viva" style={{ background: tema.ola, color: '#111', '--cv': tema.fuerte, '--cv-suave': tema.suave } as CSSProperties}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#8B6A00' }}>XPEAK</a>
          <div className="flex items-center gap-3 sm:gap-4">
            <a href="/blog" className="text-xs font-bold hidden sm:block transition-opacity hover:opacity-70" style={{ color: '#374151' }}>Blog</a>
            <a href="/precios" className="text-xs font-bold hidden sm:block transition-opacity hover:opacity-70" style={{ color: '#374151' }}>Precios</a>
            <button type="button" onClick={() => setPedir(true)} className="px-3 sm:px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>Pedir presupuesto</button>
          </div>
        </nav>

        <PortadaCiudad slug="" oficio={categorySlug} titulo={h1} lema={occ.lema} />

        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-6">
          <p className="text-lg sm:text-2xl mb-6 max-w-3xl leading-relaxed" style={{ color: '#222' }}>{occ.intro}</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button type="button" onClick={() => setPedir(true)} className="flex items-center justify-center gap-2 px-7 py-4 rounded-xl font-black text-base transition-all hover:scale-105" style={{ background: '#FFD84D', color: '#161412' }}>
              <Zap size={17} /> Pedir presupuesto
            </button>
            <a href={`/directorio/${categorySlug}`} className="flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-bold text-base transition-all hover:scale-105" style={{ background: '#FFFFFF', border: `2px solid ${tema.fuerte}`, color: tema.fuerte }}>
              Ver perfiles <ArrowRight size={16} />
            </a>
          </div>
          <p className="text-sm mt-3" style={{ color: '#4b5563' }}>Sin registrarte: te contestan los que tienen la fecha libre.</p>
        </section>

        <TiraOficio slug="" oficio={categorySlug} />

        <section className="border-y" style={{ borderColor: 'rgba(122,98,22,0.14)', background: tema.suave }}>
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

        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <h2 className="font-black mb-6">Qué preguntar antes de decir que sí</h2>
          <div className="grid sm:grid-cols-3 gap-6 sm:gap-10">
            {[occ.pregunta, ...(PREGUNTAR[categorySlug] ?? [])].map(([que, como]) => (
              <div key={que} className="pt-4" style={{ borderTop: `4px solid ${tema.fuerte}` }}>
                <h3 className="text-xl font-black leading-tight mb-2" style={{ color: tema.fuerte }}>{que}</h3>
                <p className="text-lg leading-relaxed" style={{ color: '#222' }}>{como}</p>
              </div>
            ))}
          </div>
          {/* Respuesta corta que copian los buscadores con IA */}
          <p className="text-lg leading-relaxed mt-10 max-w-3xl" style={{ color: '#222' }}>{occ.answer(rol)}</p>
        </section>

        {loaded && profs.length > 0 && (
          <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
            <h2 className="text-xl sm:text-2xl font-black mb-2">{rol} para {occ.labelLong}</h2>
            <p className="text-lg mb-6" style={{ color: '#222' }}>Mira sus fotos y sus trabajos, y escríbeles tú.</p>
            <ProfGrid profs={profs} />
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <a href={`/directorio/${categorySlug}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderRadius: 12, fontWeight: 700, fontSize: 13, background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)', color: '#111', textDecoration: 'none' }}>
                Ver todos los {rol} <ArrowRight size={13} />
              </a>
            </div>
          </section>
        )}

        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <h2 className="text-xl sm:text-2xl font-black mb-6 sm:mb-8">Cómo se pide en XPEAK</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Cuéntanos tu fiesta', body: `Fecha, ciudad y qué buscas para ${occ.labelLong}. Solo con tu nombre y tu email, sin crear cuenta.` },
              { step: '02', title: 'Te escriben', body: 'Les llega a los profesionales de tu zona y te contestan los que tienen la fecha libre.' },
              { step: '03', title: 'Elige y cerrad el trato', body: 'Habláis por el chat de XPEAK y acordáis precio y detalles directamente.' },
            ].map(s => (
              <div key={s.step} className="cv-caja p-5 rounded-xl" style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
                <p className="text-3xl font-black mb-3" style={{ color: 'rgba(184,148,30,0.45)' }}>{s.step}</p>
                <p className="text-sm font-bold mb-1.5">{s.title}</p>
                <p className="text-xs leading-relaxed" style={{ color: '#4b5563' }}>{s.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16">
          <h2 className="text-xl sm:text-2xl font-black mb-6 sm:mb-8">Lo que nos preguntan</h2>
          <div className="space-y-4">
            {occ.faqs(rol, precio).map(faq => (
              <div key={faq.q} className="cv-caja cv-pregunta p-5 rounded-xl" style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
                <p className="text-sm font-bold mb-2">{faq.q}</p>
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
                <a key={slug} href={`/blog/fotografo-boda-${slug}`} className="cv-enlace px-4 py-2.5 rounded-xl text-sm font-bold"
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
              // Las de locales por ocasión están vacías y cerradas a Google: a la de toda España.
              <a key={slug} href={slug === 'locales-eventos' ? '/contratar-locales-eventos' : `/${occ.slug}/contratar-${slug}`}
                className="cv-enlace flex items-center gap-2 p-4 rounded-xl font-bold text-sm transition-all hover:scale-105"
                style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
                {CATEGORIES[slug]?.keyword ?? slug}
              </a>
            ))}
          </div>
        </section>

        <CierreOficio oficio={categorySlug}>
          <h2 className="font-black mb-3">¿Buscas {rolEnFrase(rol)} para {occ.labelLong}?</h2>
          <p className="text-lg mb-6 max-w-xl">Di la fecha y la ciudad y te escriben los que la tienen libre.</p>
          <button type="button" onClick={() => setPedir(true)} className="inline-flex items-center gap-2 px-7 py-4 rounded-xl font-black text-base transition-all hover:scale-105" style={{ background: '#FFD84D', color: '#161412' }}>
            <Zap size={17} /> Pedir presupuesto
          </button>
        </CierreOficio>

        <FooterPublic />
      </div>

      {pedir && (
        <ParticularRequestModal onClose={() => setPedir(false)}
          inicial={{ service: SERVICIO_FORM[categorySlug], eventType: TIPO_FORM[occ.slug] }} />
      )}
    </>
  );
}
