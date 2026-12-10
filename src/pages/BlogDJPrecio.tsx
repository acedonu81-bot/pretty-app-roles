import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Headphones, Search, Zap } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import FichasRealesTira from '@/components/FichasRealesTira';
import BlogAnswerBox from '@/components/BlogAnswerBox';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import { urlWarmUp, clicWarmUp } from '@/components/WarmUpAcademyBanner';
import BlogDJEquipoPrecio from '@/components/BlogDJEquipoPrecio';
import { trackBlogCtaClick } from '@/lib/blogAnalytics';
import CalculadoraPrecioDJ, { TARIFAS } from '@/components/CalculadoraPrecioDJ';
import { ComparaTuTarifa, DatoCurioso, GanchoPrecio, GraficoTarifas, Subrayado, VideoLigero, medirBlogDJ } from '@/components/blog-dj/Piezas';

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

const { p25, p75, mediana, djs, fecha } = TARIFAS;

const FAQ = [
  { q: '¿Cuánto cobra un DJ por una hora?', a: `La mitad de los DJs de XPEAK cobra entre ${p25}€ y ${p75}€ la hora, y la tarifa del medio son ${mediana}€ (${djs} DJs, ${fecha}).` },
  { q: '¿Cuánto vale un DJ para una boda en España?', a: `Seis horas de música salen entre ${6 * p25}€ y ${6 * p75}€ con las tarifas de los DJs de XPEAK. La ceremonia, el cóctel, las luces y el desplazamiento suelen ir aparte.` },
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
  { id: 'precios', label: 'Lo que cobran, en un gráfico' },
  { id: 'calculadora', label: 'Calcula tu fiesta', camino: 'busco' },
  { id: 'elegir', label: 'Cómo elegir bien', camino: 'busco' },
  { id: 'compara', label: 'Si eres DJ: compara tu tarifa', camino: 'dj' },
  { id: 'impuestos', label: 'Si eres DJ: IVA e IRPF', camino: 'dj' },
  { id: 'preguntas', label: 'Preguntas frecuentes' },
];

export default function BlogDJPrecio() {
  const [camino, setCamino] = useState<Camino>('busco');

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
    headline: '¿Cuánto cobra un DJ en España? Tarifas y precios 2026',
    description: 'Cuánto cobra un DJ en España según las tarifas publicadas por los DJs de XPEAK, con calculadora, IVA e IRPF.',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    datePublished: '2026-04-28',
    dateModified: '2026-12-10',
    url: 'https://xpeak.es/blog/cuanto-cobra-un-dj-en-espana',
    mainEntityOfPage: { '@type': 'WebPage', '@id': 'https://xpeak.es/blog/cuanto-cobra-un-dj-en-espana' },
  };

  const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: '¿Cuánto cobra un DJ en España? Tarifas y precios 2026', item: 'https://xpeak.es/blog/cuanto-cobra-un-dj-en-espana' },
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

  return (
    <>
      <Helmet>
        <title>¿Cuánto cobra un DJ en 2026? Tabla por hora, boda y ciudad | XPEAK</title>
        <meta name="description" content="¿Cuánto cobra un DJ? Depende de las horas, la ciudad y la experiencia. Mira la tabla con precios reales y qué incluye cada tarifa antes de contratar." />
        <meta name="keywords" content="cuánto cobra un DJ, precio DJ España, tarifa DJ boda, DJ precio hora España, cuánto cuesta DJ 2026" />
        <link rel="canonical" href="https://xpeak.es/blog/cuanto-cobra-un-dj-en-espana" />
        <meta property="og:title" content="¿Cuánto cobra un DJ en 2026? Tabla por hora, boda y ciudad" />
        <meta property="og:description" content="¿Cuánto cobra un DJ? Depende de las horas, la ciudad y la experiencia. Mira la tabla con precios reales y qué incluye cada tarifa antes de contratar." />
        <meta property="og:url" content="https://xpeak.es/blog/cuanto-cobra-un-dj-en-espana" />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="¿Cuánto cobra un DJ en 2026? Tabla por hora, boda y ciudad" />
        <meta name="twitter:description" content="¿Cuánto cobra un DJ? Depende de las horas, la ciudad y la experiencia. Mira la tabla con precios reales y qué incluye cada tarifa antes de contratar." />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>

        {/* Nav */}
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#D4AF37' }}>XPEAK</a>
          <a href="/auth?mode=register&utm_source=blog&utm_medium=cta&utm_campaign=registro-dj-precio&utm_content=cabecera_unirse"
            className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
            style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
            Unirse
          </a>
        </nav>

        <a href="/blog" className="block px-4 sm:px-6 pb-2 max-w-5xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
        <article className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-20">
          <p className="text-xs mb-4 font-bold" style={{ color: '#666' }}>
            <a href="/">XPEAK</a> › <a href="/contratar-dj">Contratar DJ</a> › <span>Precios 2026</span>
          </p>

          <span className="inline-block text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-3" style={{ background: '#FBF3DD', color: '#8B6A00' }}>Guía de precios</span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight mb-3 leading-tight">
            ¿Cuánto cobra un DJ en España? Tarifas y precios 2026
          </h1>
          <p className="text-sm mb-5" style={{ color: '#555' }}>Por Daniel, fundador de XPEAK · Actualizado el 10 de diciembre de 2026 · 5 min</p>

          <p className="text-lg leading-relaxed mb-2" style={{ color: '#222' }}>
            Pregunta a tres amigos cuánto cuesta un DJ y te darán tres cifras que no se parecen en nada. Así que hemos mirado lo que de verdad piden <Subrayado>{djs} DJs en XPEAK</Subrayado>. Hay quien cobra 15 € la hora y quien cobra 350 €.
          </p>

          <GanchoPrecio />

          <BlogAnswerBox question="¿Cuánto cobra un DJ en España en 2026?">
            La mitad de los DJs de XPEAK cobra <Subrayado>entre {p25} € y {p75} € la hora</Subrayado>. Una fiesta de 6 horas sale entre {6 * p25} € y {6 * p75} €.
          </BlogAnswerBox>

          <picture>
            <source srcSet="/images/blog/dj-boda-precio.webp" type="image/webp" />
            <img src="/images/blog/dj-boda-precio.jpg" alt="DJ pinchando en el banquete de una boda, con la novia y los invitados junto a las mesas"
              className="w-full rounded-2xl my-6 object-cover" style={{ maxHeight: 340 }} loading="lazy" width={1280} height={512} />
          </picture>

          <GraficoTarifas />

          <nav aria-label="Índice del artículo" className="my-8 rounded-2xl p-5" style={{ background: '#EEF4FF' }}>
            <p className="text-xs font-black uppercase tracking-widest mb-2" style={{ color: '#1D4ED8' }}>En este artículo</p>
            <ol className="list-decimal pl-5 space-y-1.5">
              {INDICE.map(i => (
                <li key={i.id}>
                  <a href={`#${i.id}`} onClick={e => { e.preventDefault(); irA(i.id, i.camino); }} className="text-base font-bold underline underline-offset-4" style={{ color: '#1E3A8A' }}>{i.label}</a>
                </li>
              ))}
            </ol>
          </nav>

          <h2 className="text-2xl font-black mb-3 text-center">¿Y tú quién eres?</h2>
          <div className="grid grid-cols-2 gap-3 mb-6" role="tablist">
            {([
              { id: 'busco', titulo: 'Busco un DJ', sub: 'Quiero saber cuánto me costaría', Icon: Search, color: '#2563EB' },
              { id: 'dj', titulo: 'Soy DJ', sub: 'Quiero saber cuánto cobrar', Icon: Headphones, color: '#047857' },
            ] as const).map(({ id, titulo, sub, Icon, color }) => (
              <button key={id} type="button" role="tab" aria-selected={camino === id} aria-controls={`camino-${id}`}
                onClick={() => elegir(id)} className="rounded-2xl p-4 text-center transition-all"
                style={camino === id
                  ? { background: color, color: '#fff', border: `2px solid ${color}`, boxShadow: '0 8px 20px rgba(0,0,0,0.12)' }
                  : { background: '#fff', color, border: `2px solid ${color}` }}>
                <Icon size={26} className="mx-auto mb-1" />
                <span className="block text-lg font-black">{titulo}</span>
                <span className="block text-xs">{sub}</span>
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
            <p className="text-xs mb-8" style={{ color: '#4b5563' }}>Horas por la tarifa de los DJs de XPEAK. Sin IVA, desplazamiento ni extras.</p>

            <h2 id="elegir" className="text-2xl font-black mb-3 scroll-mt-4">Cómo elegir bien (y no llevarte un susto)</h2>
            <p className="text-base leading-relaxed mb-2" style={{ color: '#222' }}>
              El precio por hora es solo la mitad de la historia. Antes de decir que sí, <Subrayado>escúchale pinchar</Subrayado>, pregunta qué equipo lleva y <Subrayado>deja por escrito horario, precio y qué pasa si se cancela</Subrayado>.
            </p>
            <VideoLigero id="c03BdTKJhaM" titulo="Cómo elegir al dj para tu boda (5 tips)" canal="WhiteLion Events" />
            <DatoCurioso titulo="Truco" color="#2563EB" fondo="#EFF6FF">Pídele que te cuente qué haría si la pista se vacía. Quien ha pinchado en muchas fiestas contesta sin pensarlo.</DatoCurioso>

            <BlogDJEquipoPrecio />

            <FichasRealesTira roles={['dj', 'disco-movil']} titulo="Mira lo que cobran DJs de verdad" articlePath={RUTA} conPrecio verTodosHref="/contratar-dj" soloIds={DJS_FOTO_BUENA} />

            <div className="rounded-3xl p-6 my-8 text-center" style={{ background: '#2563EB', color: '#fff' }}>
              <p className="text-2xl font-black mb-1">Ahora ponle cara y precio</p>
              <p className="text-base mb-4">Elige tu ciudad y mira los DJs con su tarifa a la vista.</p>
              <div className="flex flex-wrap justify-center gap-2">
                {CIUDADES.map(c => (
                  <a key={c.slug} href={`/contratar-dj/${c.slug}`}
                    onClick={() => trackBlogCtaClick({ component: 'inline', role: 'dj_org', href: `/contratar-dj/${c.slug}`, article_path: RUTA })}
                    className="px-4 py-2 rounded-xl text-sm font-black" style={{ background: '#fff', color: '#1D4ED8' }}>DJ en {c.label}</a>
                ))}
              </div>
            </div>
          </div>

          <div id="camino-dj" role="tabpanel" hidden={camino !== 'dj'}>
            <ComparaTuTarifa />

            <h2 className="text-2xl font-black mb-3">Antes de poner precio, suma lo que te cuesta</h2>
            <p className="text-base leading-relaxed mb-2" style={{ color: '#222' }}>
              Una sesión de 4 horas no son 4 horas de trabajo: hay que preparar la música, cargar, montar, desmontar y volver. <Subrayado>Si llevas tu equipo, cóbralo</Subrayado>, y di en el presupuesto qué incluye.
            </p>
            <VideoLigero id="kgo_U6gDYUY" titulo="¿CUÁNTO DEBES COBRAR COMO DJ?" canal="Elite Store Dj" />
            <DatoCurioso color="#047857" fondo="#ECFDF5">Entre el DJ más barato y el más caro de XPEAK hay una diferencia de más de 20 veces: de 15 € a 350 € la hora.</DatoCurioso>

            <h2 id="impuestos" className="text-2xl font-black mb-3 scroll-mt-4">IVA e IRPF, en cristiano</h2>
            <ul className="space-y-3 mb-3 list-disc pl-5 text-base leading-relaxed" style={{ color: '#222' }}>
              <li><strong>IVA:</strong> con carácter general tu factura lleva un 21 % encima del precio.</li>
              <li><strong>IRPF:</strong> si te paga una empresa o un autónomo, <Subrayado>te retiene un 15 %</Subrayado>; un 7 % el año en que empiezas y los dos siguientes.</li>
              <li><strong>Si te paga un particular</strong> (un cumpleaños, una boda), no te retiene nada.</li>
            </ul>
            <p className="text-xs mb-8" style={{ color: '#4b5563' }}>
              Fuente: <a href={HACIENDA} target="_blank" rel="noopener" className="underline">Agencia Tributaria, retenciones en actividades económicas</a>. Hay casos especiales; confírmalo con tu gestor.
            </p>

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
          <div className="space-y-3 mb-8">
            {FAQ.map(f => (
              <details key={f.q} className="rounded-xl p-4" style={{ background: '#FFFDF7', border: '1px solid #F1E3B0' }}>
                <summary className="text-base font-bold cursor-pointer">{f.q}</summary>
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
        <div className="max-w-3xl mx-auto px-4 sm:px-6"><BlogRelatedPosts currentSlug={RUTA} tag="DJ" /></div>
        <FooterPublic />
      </div>
    </>
  );
}
