import { Helmet } from 'react-helmet-async';
import PreciosDj from '@/components/PreciosDj';
import { CONVENIO_DJ } from '@/data/preciosDjFuentes';
import { TARIFAS_MADRID as M } from '@/data/tarifasDj';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogInlineCTA from '@/components/BlogInlineCTA';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogAnswerBox from '@/components/BlogAnswerBox';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import DJResourcesAffiliate from '@/components/DJResourcesAffiliate';

const h = (n: number) => `${n * M.p25}-${n * M.p75} €`;
const PRECIO = `La mitad de los ${M.djs} DJs de Madrid que publican tarifa en XPEAK cobra entre ${M.p25} y ${M.p75} € la hora (${M.fecha}): ${h(4)} por 4 horas. Son DJs de todos los estilos, no solo de techno. Si una sala lo contrata para una actuación suelta, el mínimo del convenio es de ${CONVENIO_DJ.bolo}.`;

const article = {
  '@context': 'https://schema.org', '@type': 'Article',
  headline: 'DJ de Techno en Madrid: tarifas, escena y cómo contratar 2026',
  description: 'Guía completa para contratar un DJ de techno en Madrid. Precios con su fuente, los clubs más activos, la escena underground y qué piden las salas.',
  datePublished: '2026-06-08', dateModified: '2026-12-26',
  author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
  publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
  url: 'https://xpeak.es/blog/dj-techno-madrid',
};

const breadcrumb = {
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'DJ Techno Madrid', item: 'https://xpeak.es/blog/dj-techno-madrid' },
  ],
};

const faqStructured = {
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: [
    { '@type': 'Question', name: '¿Cuánto cobra un DJ de techno en Madrid?', acceptedAnswer: { '@type': 'Answer', text: PRECIO } },
    { '@type': 'Question', name: '¿Cuáles son los mejores clubs de techno en Madrid?', acceptedAnswer: { '@type': 'Answer', text: 'La escena techno madrileña tiene referentes como Fabrik, Teatro Kapital (planta techno), Mondo Disko, Sala Caracol y Sala El Sol. El circuito underground de salas medianas (200-600 personas) es muy activo los viernes y sábados.' } },
    { '@type': 'Question', name: '¿Cómo consigo un DJ de techno para un evento privado en Madrid?', acceptedAnswer: { '@type': 'Answer', text: 'Plataformas como XPEAK permiten buscar DJs especializados en techno en Madrid con tarifas públicas y disponibilidad en tiempo real. También puedes contactar directamente con los residentes de los clubs o con agencias de booking especializadas.' } },
  ],
};

const PRECIOS = [
  { que: 'DJ de Madrid, por hora', precio: `${M.p25}-${M.p75} €` },
  { que: 'DJ de Madrid para tu fiesta, 3 horas', precio: h(3) },
  { que: 'DJ de Madrid para tu fiesta, 4 horas', precio: h(4) },
  { que: 'Actuación suelta en sala, mínimo por convenio', precio: CONVENIO_DJ.bolo },
];

export default function BlogDJTechnoMadrid() {
  return (
    <>
      <Helmet>
        <title>DJ de Techno en Madrid: Tarifas y Guía 2026 | XPEAK</title>
        <meta name="description" content="¿Cuánto cobra un DJ de techno en Madrid? Precios publicados, mejores clubs underground, escena madrileña y cómo contratar un DJ de techno para tu evento." />
        <link rel="canonical" href="https://xpeak.es/blog/dj-techno-madrid" />
        <meta property="og:title" content="DJ de Techno en Madrid: Tarifas y Guía 2026" />
        <meta property="og:url" content="https://xpeak.es/blog/dj-techno-madrid" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
      </Helmet>
      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <article className="max-w-5xl mx-auto px-4 py-12">
          <nav className="text-xs text-[#666] mb-6 flex gap-2">
            <a href="/" className="hover:text-[#8A6D0F]">Inicio</a><span>/</span>
            <a href="/blog" className="hover:text-[#8A6D0F]">Blog</a><span>/</span>
            <span className="text-[#333]">DJ Techno Madrid</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-black mb-4 leading-tight">DJ de Techno en Madrid:<br />Tarifas y Guía 2026</h1>
          <p className="text-[#555] text-sm mb-8">Actualizado el 26 de diciembre de 2026 · 8 min lectura</p>

          <BlogAnswerBox question="¿Cuánto cobra un DJ de techno en Madrid?" answer={PRECIO} />

          <p className="text-[#333] mb-6">
            Madrid tiene una de las escenas techno más activas de Europa. Clubs como Fabrik programan artistas de referencia internacional todas las semanas, mientras el circuito underground de salas medianas alimenta una generación de DJs locales de primer nivel. Si buscas techno para tu evento o sala, aquí tienes todo lo que necesitas saber.
          </p>

          <BlogInlineCTA role="dj" text="¿Buscas DJ de techno en Madrid para tu sala o evento? Encuentra artistas con tarifa pública en XPEAK." articlePath="/blog/dj-techno-madrid" />

          <h2 className="text-2xl font-bold mt-10 mb-4">Tarifas DJ techno Madrid 2026</h2>
          <div className="mb-8">
            <PreciosDj filas={PRECIOS} fuentes={['madrid', 'convenio']}>
              Los artistas internacionales negocian su caché con su agencia y casi nunca lo publican, así que aquí no damos una cifra.
            </PreciosDj>
          </div>

          <h2 className="text-2xl font-bold mt-10 mb-4">La escena techno de Madrid en 2026</h2>
          <p className="text-[#333] mb-4">La escena techno local tiene varias capas:</p>
          <ul className="space-y-3 mb-8 text-[#333]">
            <li><strong className="text-[#111]">Clubs mainstream-techno</strong> (Fabrik, Kapital): Programación con artistas internacionales y grandes aforos.</li>
            <li><strong className="text-[#111]">Salas medianas underground</strong> (200-600 pax): El corazón de la escena local. Residentes que empujan subgéneros: dark techno, industrial, hypnotic.</li>
            <li><strong className="text-[#111]">Afterhours y lofts privados</strong>: Sesiones de 06:00 a 14:00. Muy activo en invierno.</li>
            <li><strong className="text-[#111]">Eventos de marca / corporativos</strong>: Empresas tech y agencias de moda contratan DJs de techno para dar imagen a su evento.</li>
          </ul>

          <h2 className="text-2xl font-bold mt-10 mb-4">Qué piden las salas a un DJ de techno</h2>
          <ul className="list-disc list-inside space-y-2 text-[#333] mb-8">
            <li>EPK actualizado (Electronic Press Kit) con fotos, bio y tracks recientes</li>
            <li>Presencia en SoundCloud / Mixcloud / Beatport con mixes públicos</li>
            <li>Rider técnico claro (CDJ-3000, Pioneer mixer, monitorización)</li>
            <li>Precio cerrado o tarifa horaria antes de la negociación</li>
            <li>Referencias de otras salas o eventos donde hayas actuado</li>
          </ul>

          <DJResourcesAffiliate role="dj" />

          <BlogEmailCapture variant="presupuestos" intent="contratar-dj" articlePath="/blog/dj-techno-madrid" />

          <h2 className="text-2xl font-bold mt-10 mb-4">Preguntas frecuentes</h2>
          {faqStructured.mainEntity.map((faq, i) => (
            <div key={i} className="mb-5 p-4 rounded-xl border border-black/[0.08]">
              <h3 className="font-semibold text-[#111] mb-2">{faq.name}</h3>
              <p className="text-[#555] text-sm">{faq.acceptedAnswer.text}</p>
            </div>
          ))}
          <BlogAuthor />
          <BlogShare />
        </article>
        <BlogRelatedPosts currentSlug='/blog/dj-techno-madrid' tag='DJ' />
        <FooterPublic />
        <BlogScrollCTA role="dj" storageKey="xpeak_scrollcta_dj_techno_madrid" articlePath="/blog/dj-techno-madrid" />
      </div>
    </>
  );
}
