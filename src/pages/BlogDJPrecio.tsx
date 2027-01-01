import { Suspense, useEffect, useState } from 'react';
import UnEvento from '@/components/UnEvento';
import { Helmet } from 'react-helmet-async';
import { Headphones, Search, Zap } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import FichasRealesTira from '@/components/FichasRealesTira';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import { urlWarmUp, clicWarmUp } from '@/components/WarmUpAcademyBanner';
import BlogDJEquipoPrecio from '@/components/BlogDJEquipoPrecio';
import { trackBlogCtaClick } from '@/lib/blogAnalytics';
import CalculadoraPrecioDJ from '@/components/CalculadoraPrecioDJ';
import { TARIFAS, TARIFAS_MADRID as MAD } from '@/data/tarifasDj';
import { ComparaTuTarifa, DatoCurioso, FotoAncha, GanchoPrecio, GraficoTarifas, Subrayado, VideoLigero, medirBlogDJ } from '@/components/blog-dj/Piezas';
import Platos from '@/components/blog-dj/Platos';
import ParticularRequestModal from '@/components/ParticularRequestModalLazy';

// DJs de la tira con precio: solo fotos buenas, elegidas a mano el 4 nov 2026
// sobre el recorte real de la tira (fuera selfies, fotos sin persona, logos y
// fotos oscuras). Si alguno cambia la foto, revisar. Rotan cada día.
const DJS_FOTO_BUENA = [
  'ad0ba7a8-5da2-4ae0-86e2-2a3937daec3f', // Amhara Sound
  '2c8a5977-0516-4f01-97ad-a9d89f887644', // Andreww.madd
  '21c61d8b-a892-41ff-82e8-1d5cfef83413', // deejayantuan
  '869543a9-47a0-42c8-afc7-3f4bbf12c5bc', // DJ Angel La Esencia
  '58af7119-09c3-47ab-a36a-046a31766389', // Dj Dafra
  '7e2bcda5-13d6-48b1-bf0c-752e39f9e954', // Dj Karloss
  '28240c0a-b094-42ee-ae9f-f0bdd2cddf3c', // Dj Manu
  'd100e104-8a7a-481c-90e2-ba471bf28bc5', // DJ NaTX
  '93d516b7-fbe6-4e16-a05a-63a048d239c3', // DJ Vizard
  '9b737ebc-e2b6-478b-83dd-99c10ab06ef2', // Jsus
  '1440f39d-bd72-46b8-8761-2b3b192a5875', // MarcosKillerDJ
  'ac31aefe-ad0e-48c8-b964-890647162bec', // N.MARTIN
  '9c94a53b-0532-45ac-af69-488329a5d73f', // Ruben Trias
];

const RUTA = '/blog/cuanto-cobra-un-dj-en-espana';
const HACIENDA = 'https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/folleto-actividades-economicas/7-otras-obligaciones-fiscales-retenciones.html';

const { p25, p75, mediana, min, max, djs, fecha } = TARIFAS;

const FAQ = [
  { q: '¿Cuánto cobra un DJ por una hora?', a: `La mitad de los DJs de XPEAK cobra entre ${p25}€ y ${p75}€ la hora, y la tarifa del medio son ${mediana}€ (${djs} DJs, ${fecha}).` },
  { q: '¿Cuánto cuesta un DJ en Madrid?', a: `La mitad de los ${MAD.djs} DJs de Madrid que publican su precio en XPEAK cobra entre ${MAD.p25}€ y ${MAD.p75}€ la hora, y lo más habitual son ${MAD.mediana}€ (${MAD.fecha}). Para 4 horas, entre ${4 * MAD.p25}€ y ${4 * MAD.p75}€, sin desplazamiento ni extras.` },
  { q: '¿Cuánto vale un DJ para una boda en España?', a: `Seis horas de música salen entre ${6 * p25}€ y ${6 * p75}€ con las tarifas de los DJs de XPEAK, para un DJ solo con equipo básico. La ceremonia, el cóctel, las luces y el desplazamiento suelen ir aparte, y en las fichas de proveedores de bodas los paquetes con equipo propio llegan a unos 800€.` },
  { q: '¿Cuánto cobra un DJ para un cumpleaños?', a: `Para 4 horas, entre ${4 * p25}€ y ${4 * p75}€ con las tarifas de los DJs de XPEAK. Pregunta si el equipo de sonido y las luces van incluidos.` },
  { q: '¿El precio incluye equipo de sonido?', a: 'Depende de cada DJ. Antes de comparar presupuestos pregunta si lleva altavoces, controladora y luces, y si cobra el montaje aparte.' },
  { q: '¿Se puede negociar el precio con un DJ?', a: 'Muchas veces sí, sobre todo si contratas varias fechas, muchas horas o un día entre semana. Pídelo antes de cerrar y déjalo por escrito.' },
  { q: '¿Hay que retener IRPF al pagar a un DJ?', a: 'Un particular no retiene nada. Una empresa o un autónomo que contrata a un DJ profesional retiene con carácter general un 15% en la factura, o un 7% el año en que el DJ empieza su actividad y los dos siguientes.' },
];

const CIUDADES = [
  { label: 'Madrid', slug: 'madrid' }, { label: 'Barcelona', slug: 'barcelona' }, { label: 'Valencia', slug: 'valencia' },
  { label: 'Sevilla', slug: 'sevilla' }, { label: 'Málaga', slug: 'malaga' }, { label: 'Ibiza', slug: 'ibiza' },
  { label: 'Bilbao', slug: 'bilbao' }, { label: 'Mallorca', slug: 'palma' }, { label: 'Zaragoza', slug: 'zaragoza' },
];

const EVENTOS_PRECIO = [
  { evento: 'Cumpleaños', horas: 4 }, { evento: 'Fiesta privada', horas: 5 }, { evento: 'Boda', horas: 6 },
];

type Camino = 'busco' | 'dj';

const INDICE: { id: string; label: string; camino?: Camino }[] = [
  { id: 'platos', label: 'Pincha tú' },
  { id: 'precios', label: 'Lo que cobran, en un gráfico' },
  { id: 'calculadora', label: 'Calcula tu fiesta', camino: 'busco' },
  { id: 'elegir', label: 'Cómo elegir bien', camino: 'busco' },
  { id: 'compara', label: 'Si eres DJ: compara tu tarifa', camino: 'dj' },
  { id: 'impuestos', label: 'Si eres DJ: IVA e IRPF', camino: 'dj' },
  { id: 'preguntas', label: 'Preguntas frecuentes' },
];

export default function BlogDJPrecio() {
  const [camino, setCamino] = useState<Camino>('busco');
  const [pedirFinal, setPedirFinal] = useState(false);

  // Un enlace con #compara o #impuestos abre directamente el camino del DJ.
  useEffect(() => {
    const destino = INDICE.find(i => `#${i.id}` === window.location.hash);
    if (destino?.camino) setCamino(destino.camino);
  }, []);

  const elegir = (c: Camino) => { setCamino(c); medirBlogDJ(`camino ${c}`); };

  const irA = (id: string, c?: Camino) => {
    if (c) setCamino(c);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }));
  };

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: '¿Cuánto cobra un DJ en España? Tarifas y precios 2027',
    description: 'Cuánto cobra un DJ en España según las tarifas publicadas por los DJs de XPEAK, con calculadora, IVA e IRPF.',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    datePublished: '2026-04-28',
    dateModified: '2026-12-29',
    url: 'https://xpeak.es/blog/cuanto-cobra-un-dj-en-espana',
    mainEntityOfPage: { '@type': 'WebPage', '@id': 'https://xpeak.es/blog/cuanto-cobra-un-dj-en-espana' },
  };

  const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: '¿Cuánto cobra un DJ en España? Tarifas y precios 2027', item: 'https://xpeak.es/blog/cuanto-cobra-un-dj-en-espana' },
  ],
};

const faqStructured = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const indice = (
    <nav aria-label="Índice del artículo" className="my-10 lg:my-0 py-1 pl-5" style={{ borderLeft: '4px solid #F4511E' }}>
      <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#C2410C' }}>En este artículo</p>
      <ul className="space-y-2.5">
        {INDICE.map(i => (
          <li key={i.id}>
            <a href={`#${i.id}`} onClick={e => { e.preventDefault(); irA(i.id, i.camino); }} className="text-base lg:text-sm font-bold hover:underline underline-offset-4" style={{ color: '#161412' }}>{i.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <>
      <Helmet>
        <title>¿Cuánto cobra un DJ en 2027? Tabla por hora, boda y ciudad | XPEAK</title>
        <meta name="description" content="¿Cuánto cobra un DJ? Depende de las horas, la ciudad y la experiencia. Mira la tabla con precios reales y qué incluye cada tarifa antes de contratar." />
        <meta name="keywords" content="cuánto cobra un DJ, precio DJ España, tarifa DJ boda, DJ precio hora España, cuánto cuesta DJ 2027" />
        <link rel="canonical" href="https://xpeak.es/blog/cuanto-cobra-un-dj-en-espana" />
        <meta property="og:title" content="¿Cuánto cobra un DJ en 2027? Tabla por hora, boda y ciudad" />
        <meta property="og:description" content="¿Cuánto cobra un DJ? Depende de las horas, la ciudad y la experiencia. Mira la tabla con precios reales y qué incluye cada tarifa antes de contratar." />
        <meta property="og:url" content="https://xpeak.es/blog/cuanto-cobra-un-dj-en-espana" />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="¿Cuánto cobra un DJ en 2027? Tabla por hora, boda y ciudad" />
        <meta name="twitter:description" content="¿Cuánto cobra un DJ? Depende de las horas, la ciudad y la experiencia. Mira la tabla con precios reales y qué incluye cada tarifa antes de contratar." />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>

        {/* Nav */}
        <nav className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 max-w-7xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#D4AF37' }}>XPEAK</a>
          <a href="/auth?mode=register&utm_source=blog&utm_medium=cta&utm_campaign=registro-dj-precio&utm_content=cabecera_unirse"
            className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
            style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
            Unirse
          </a>
        </nav>

        <a href="/blog" className="block px-4 sm:px-6 lg:px-8 pb-2 max-w-7xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
        <header className="grid lg:grid-cols-2" style={{ background: '#FFD84D' }}>
          <div className="flex flex-col justify-center px-5 sm:px-10 py-10 lg:py-8 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <p className="text-xs font-bold mb-5" style={{ color: '#161412' }}>
              <a href="/">XPEAK</a> › <a href="/contratar-dj">Contratar DJ</a> › <span>Precios 2027</span>
            </p>
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight leading-[1.1] mb-5" style={{ color: '#161412' }}>
              ¿Cuánto cobra un DJ en España? Tarifas y precios 2027
            </h1>
            <p className="text-lg sm:text-xl leading-snug mb-6 max-w-xl" style={{ color: '#161412' }}>
              Hay quien cobra {min} € la hora y quien cobra {max} €. Hemos mirado lo que de verdad piden {djs} DJs.
            </p>
            <p className="text-sm font-bold" style={{ color: '#161412' }}>Por Daniel, fundador de XPEAK · 10 de diciembre de 2026 · 5 min</p>
          </div>
          <img src="/images/pexels/1763075.jpg" alt="Público con las manos en alto durante una sesión de música"
            className="w-full h-64 lg:h-full lg:min-h-[30rem] object-cover order-first lg:order-none" />
        </header>

        <GanchoPrecio />

        <Platos />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
        <article className="min-w-0 pt-10 pb-20">
          <p className="text-xl leading-relaxed mb-10 first-letter:float-left first-letter:text-7xl first-letter:font-black first-letter:leading-[0.85] first-letter:mr-3 first-letter:mt-1 first-letter:text-[#F4511E]" style={{ color: '#222' }}>
            Pregunta a tres amigos cuánto cuesta un DJ y te darán tres cifras que no se parecen en nada. Normal: no es lo mismo alguien que empieza y pincha con su portátil que quien lleva años llenando bodas con su equipo, sus luces y su furgoneta. Así que en vez de opinar hemos mirado las tarifas que <Subrayado>{djs} DJs han publicado en XPEAK</Subrayado>.
          </p>

          <div className="sm:flex items-center gap-8 py-8 mb-12" style={{ borderTop: '4px solid #161412', borderBottom: '4px solid #161412' }}>
            <p className="text-5xl sm:text-6xl font-black whitespace-nowrap mb-3 sm:mb-0" style={{ color: '#F4511E' }}>{p25}-{p75} €</p>
            <div>
              <p className="text-sm font-black mb-1 xpeak-speakable-question">¿Cuánto cobra un DJ en España en 2027?</p>
              <p className="text-lg leading-snug xpeak-speakable-answer">La mitad de los DJs de XPEAK cobra <Subrayado>entre {p25} € y {p75} € la hora</Subrayado>. Una fiesta de 6 horas sale entre {6 * p25} € y {6 * p75} €.</p>
            </div>
          </div>

          <GraficoTarifas />

          <FotoAncha src="/images/blog/dj-boda-precio.jpg" alt="DJ pinchando en el banquete de una boda, con la novia y los invitados junto a las mesas" pie="Una boda suele ser el encargo más largo: ceremonia, cóctel y fiesta." />

          <div className="lg:hidden">{indice}</div>

          <h2 className="text-3xl sm:text-4xl font-black mt-14 mb-4">¿Y tú quién eres?</h2>
          <div className="flex gap-6 sm:gap-10 mb-8" role="tablist" style={{ borderBottom: '2px solid #E7E2D6' }}>
            {([
              { id: 'busco', titulo: 'Busco un DJ', Icon: Search, color: '#2563EB' },
              { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#047857' },
            ] as const).map(({ id, titulo, Icon, color }) => (
              <button key={id} type="button" role="tab" aria-selected={camino === id} aria-controls={`camino-${id}`}
                onClick={() => elegir(id)} className="flex items-center gap-2 pb-3 -mb-[2px] text-xl sm:text-2xl font-black"
                style={{ color: camino === id ? color : '#6B7280', borderBottom: `6px solid ${camino === id ? color : 'transparent'}` }}>
                <Icon size={24} /> {titulo}
              </button>
            ))}
          </div>

          {/* Los dos caminos van siempre en el HTML (Google los lee); solo se oculta uno. */}
          <div id="camino-busco" role="tabpanel" hidden={camino !== 'busco'}>
            <CalculadoraPrecioDJ articlePath={RUTA} />

            <h2 className="text-2xl font-black mb-3">Lo que te saldría según tu fiesta</h2>
            <div className="overflow-hidden rounded-2xl mb-3" style={{ border: '1px solid #BFDBFE' }}>
              <table className="w-full text-sm sm:text-base">
                <thead><tr style={{ background: '#2563EB', color: '#fff' }}>
                  <th className="p-3 text-left">Fiesta</th><th className="p-3 text-left">Horas</th><th className="p-3 text-left">Precio habitual</th>
                </tr></thead>
                <tbody>{EVENTOS_PRECIO.map((e, i) => (
                  <tr key={e.evento} style={{ background: i % 2 ? '#EFF6FF' : '#fff' }}>
                    <td className="p-3 font-bold">{e.evento}</td><td className="p-3">{e.horas} h</td>
                    <td className="p-3 font-black" style={{ color: '#1D4ED8' }}>{e.horas * p25} a {e.horas * p75} €</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <p className="text-xs mb-4" style={{ color: '#4b5563' }}>Horas por la tarifa de los DJs de XPEAK. Sin IVA, desplazamiento ni extras.</p>
            <p className="text-base leading-relaxed mb-6" style={{ color: '#222' }}>
              Si tu fiesta es en Madrid, que es donde más DJs hay en XPEAK, <Subrayado>la mitad cobra entre {MAD.p25} y {MAD.p75} € la hora</Subrayado> y lo más habitual son {MAD.mediana} € ({MAD.djs} DJs, {MAD.fecha}). Puedes{' '}
              <a href="/contratar-dj/madrid" onClick={() => trackBlogCtaClick({ component: 'inline', role: 'dj_org', href: '/contratar-dj/madrid', article_path: RUTA })} className="font-bold underline" style={{ color: '#1D4ED8' }}>contratar DJ en Madrid</a>{' '}
              viendo antes la foto, la tarifa por hora y una sesión de cada uno.
            </p>
            <p className="text-base leading-relaxed mb-8" style={{ color: '#222' }}>
              <strong>¿Y fuera de XPEAK?</strong> Para una boda, otras guías dan cifras parecidas: de 200 a 675 € por un DJ solo, para 3 o 4 horas, según{' '}
              <a href="https://www.cronoshare.com/cuanto-cuesta/musica-boda" target="_blank" rel="nofollow noopener noreferrer" className="underline">Cronoshare</a>,
              y de 150 a 600 € según <a href="https://donporque.com/djs-profesionales-para-bodas/" target="_blank" rel="noopener noreferrer" className="underline">Don Porqué</a>.
              Son orientaciones, no tarifas oficiales. Una boda con luces, equipo propio y ceremonia suele quedarse en la parte alta.
            </p>

            <FotoAncha src="/images/pexels/544961.jpg" alt="Amigos brindando con copas en una fiesta" pie="La música es lo que hace que la gente se quede después del brindis." />

            <h2 id="elegir" className="text-2xl font-black mb-3 scroll-mt-4">Cómo elegir bien (y no llevarte un susto)</h2>
            <p className="text-base leading-relaxed mb-2" style={{ color: '#222' }}>
              El precio por hora es solo la mitad de la historia. Antes de decir que sí, <Subrayado>escúchale pinchar</Subrayado>, pregunta qué equipo lleva y <Subrayado>deja por escrito horario, precio y qué pasa si se cancela</Subrayado>.
            </p>
            <VideoLigero id="c03BdTKJhaM" titulo="Cómo elegir al dj para tu boda (5 tips)" canal="WhiteLion Events" />
            <DatoCurioso titulo="Truco" color="#2563EB">Pídele que te cuente qué haría si la pista se vacía. Quien ha pinchado en muchas fiestas contesta sin pensarlo.</DatoCurioso>

            <BlogDJEquipoPrecio />

            <FichasRealesTira roles={['dj', 'disco-movil']} titulo="Mira lo que cobran DJs de verdad" articlePath={RUTA} conPrecio verTodosHref="/contratar-dj" soloIds={DJS_FOTO_BUENA} />

            <div className="rounded-3xl p-6 my-8 text-center" style={{ background: '#2563EB', color: '#fff' }}>
              <p className="text-2xl font-black mb-1">¿Ya sabes la fecha?</p>
              <p className="text-base mb-4">Cuéntanosla y te contestan DJs reales, cada uno con su precio. Sin registrarte y sin pagar nada.</p>
              <button type="button"
                onClick={() => { medirBlogDJ('final pedir'); setPedirFinal(true); }}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black text-base" style={{ background: '#fff', color: '#1D4ED8' }}>
                <Zap size={17} /> Pedir DJ para mi fecha
              </button>
              <p className="text-sm mt-5 mb-2" style={{ color: '#DBEAFE' }}>¿Prefieres mirar antes? Elige tu ciudad:</p>
              <div className="flex flex-wrap justify-center gap-2">
                {CIUDADES.map(c => (
                  <a key={c.slug} href={`/contratar-dj/${c.slug}`}
                    onClick={() => trackBlogCtaClick({ component: 'inline', role: 'dj_org', href: `/contratar-dj/${c.slug}`, article_path: RUTA })}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold" style={{ background: 'rgba(255,255,255,.16)', color: '#fff' }}>{`DJ en ${c.label}`}</a>
                ))}
              </div>
            </div>
            {pedirFinal && (
              <Suspense fallback={null}>
                <ParticularRequestModal onClose={() => setPedirFinal(false)} inicial={{ service: 'DJ' }} />
              </Suspense>
            )}
          </div>

          <div id="camino-dj" role="tabpanel" hidden={camino !== 'dj'}>
            <ComparaTuTarifa />

            <FotoAncha src="/images/pexels/164745.jpg" alt="Controladora de DJ iluminada en azul y rosa" pie="El equipo también se paga: súmalo a tu tarifa." />

            <h2 className="text-2xl font-black mb-3">Antes de poner precio, suma lo que te cuesta</h2>
            <p className="text-base leading-relaxed mb-2" style={{ color: '#222' }}>
              Una sesión de 4 horas no son 4 horas de trabajo: hay que preparar la música, cargar, montar, desmontar y volver. <Subrayado>Si llevas tu equipo, cóbralo</Subrayado>, y di en el presupuesto qué incluye.
            </p>
            <VideoLigero id="kgo_U6gDYUY" titulo="¿CUÁNTO DEBES COBRAR COMO DJ?" canal="Elite Store Dj" />
            <DatoCurioso color="#047857">Entre el DJ más barato y el más caro de XPEAK hay una diferencia de más de 20 veces: de {min} € a {max} € la hora.</DatoCurioso>

            <h2 id="impuestos" className="text-2xl font-black mb-3 scroll-mt-4">IVA e IRPF, en cristiano</h2>
            <ul className="space-y-3 mb-3 list-disc pl-5 text-base leading-relaxed" style={{ color: '#222' }}>
              <li><strong>IVA:</strong> con carácter general tu factura lleva un 21 % encima del precio.</li>
              <li><strong>IRPF:</strong> si te paga una empresa o un autónomo, <Subrayado>te retiene un 15 %</Subrayado>; un 7 % el año en que empiezas y los dos siguientes.</li>
              <li><strong>Si te paga un particular</strong> (un cumpleaños, una boda), no te retiene nada.</li>
            </ul>
            <p className="text-xs mb-8" style={{ color: '#4b5563' }}>
              Fuente: <a href={HACIENDA} target="_blank" rel="noopener" className="underline">Agencia Tributaria, retenciones en actividades económicas</a>. Hay casos especiales; confírmalo con tu gestor.
            </p>

            <UnEvento className="my-10" />

            <div className="rounded-3xl p-6 my-8 text-center" style={{ background: '#047857', color: '#fff' }}>
              <p className="text-2xl font-black mb-1">Que te encuentren con tu precio puesto</p>
              <p className="text-base mb-4">Crea tu perfil de DJ en XPEAK con tu tarifa, tus fotos y tu música.</p>
              <a href="/auth?mode=register&role=dj&utm_source=blog&utm_medium=cta&utm_campaign=registro-dj-precio&utm_content=final_crear_perfil_dj"
                onClick={() => trackBlogCtaClick({ component: 'inline', role: 'dj_pro', href: '/auth', article_path: RUTA })}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black text-base" style={{ background: '#fff', color: '#047857' }}>
                <Zap size={17} /> Crear mi perfil de DJ
              </a>
            </div>
          </div>

          <h2 id="preguntas" className="text-2xl font-black mb-4 mt-10 scroll-mt-4">Preguntas frecuentes</h2>
          <div className="mb-8" style={{ borderTop: '1px solid #E7E2D6' }}>
            {FAQ.map(f => (
              <details key={f.q} className="py-4" style={{ borderBottom: '1px solid #E7E2D6' }}>
                <summary className="text-lg font-bold cursor-pointer">{f.q}</summary>
                <p className="text-base leading-relaxed mt-2" style={{ color: '#374151' }}>{f.a}</p>
              </details>
            ))}
          </div>

          <p className="text-xs mt-6 leading-relaxed" style={{ color: '#4b5563' }}>
            Agradecemos a{' '}
            <a href={urlWarmUp('blog-nota')} onClick={() => clicWarmUp('blog-nota')} target="_blank" rel="noopener" className="underline" style={{ color: '#8B6A00' }}>Warm Up Academy</a>,
            escuela de DJ y producción musical en Madrid, la información que nos ha facilitado sobre tarifas y equipo para esta guía.
          </p>
          <BlogAuthor />
          <BlogShare />
        </article>
        <aside className="hidden lg:block pt-4">
          <div className="sticky top-20">{indice}</div>
        </aside>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><BlogRelatedPosts currentSlug={RUTA} tag="DJ" /></div>
        <FooterPublic />
      </div>
    </>
  );
}
