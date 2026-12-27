import { Helmet } from 'react-helmet-async';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogInlineCTA from '@/components/BlogInlineCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import BlogAnswerBox from '@/components/BlogAnswerBox';
import DJResourcesAffiliate from '@/components/DJResourcesAffiliate';
import BlogTopCTA from '@/components/BlogTopCTA';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const article = { '@context': 'https://schema.org', '@type': 'Article', headline: 'DJ para bodas en Barcelona: precio y cómo contratar en 2026', description: 'Cuánto cuesta un DJ para una boda en Barcelona. Precios reales, zonas de celebración (Maresme, Penedès, Costa) y cómo contratar el mejor DJ en Cataluña.', datePublished: '2026-05-28', dateModified: '2026-12-27', author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' }, publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } }, image: 'https://xpeak.es/og-image.jpg', url: 'https://xpeak.es/blog/dj-bodas-barcelona' };
const faqStructured = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
  { '@type': 'Question', name: '¿Cuánto cuesta un DJ para una boda en Barcelona?', acceptedAnswer: { '@type': 'Answer', text: respuestaPrecioBoda('barcelona') } },
  { '@type': 'Question', name: '¿Cuáles son las mejores zonas para casarse en Barcelona?', acceptedAnswer: { '@type': 'Answer', text: 'Las zonas más populares para bodas en Barcelona son: el Maresme (fincas con vistas al mar), el Penedès y Garraf (fincas entre viñedos, muy fotogénicas), la Costa Daurada (Tarragona) y Barcelona capital (palacios, hoteles de lujo, rooftops).' } },
  { '@type': 'Question', name: '¿Con cuánta antelación reservar el DJ de una boda en Barcelona?', acceptedAnswer: { '@type': 'Answer', text: 'Barcelona tiene temporada alta muy marcada en junio y septiembre. Para bodas en sábados de mayo, junio, septiembre u octubre, reserva con mínimo 10-12 meses de antelación. El Maresme se agota antes que ninguna otra zona. Para bodas en julio, agosto o entre semana, 6-8 meses suelen ser suficientes.' } },
  { '@type': 'Question', name: '¿El DJ cobra desplazamiento en fincas fuera de Barcelona?', acceptedAnswer: { '@type': 'Answer', text: 'Depende del DJ y de la distancia: unos lo incluyen y otros lo cobran aparte. Di la dirección de la finca al pedir precio y pregunta si el desplazamiento va incluido.' } },
] };
const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' }, { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' }, { '@type': 'ListItem', position: 3, name: 'DJ bodas Barcelona', item: 'https://xpeak.es/blog/dj-bodas-barcelona' }] };

const ZONAS = [
  { zona: 'Maresme', fincas: 'Calella, Mataró, Blanes, Arenys', nota: 'Vistas al mar, muy demandadas' },
  { zona: 'Penedès / Garraf', fincas: 'Sitges, Vilafranca, El Vendrell', nota: 'Fincas entre viñedos' },
  { zona: 'Costa Daurada', fincas: 'Tarragona, Salou, Cambrils', nota: 'Playa y resorts' },
  { zona: 'Barcelona capital', fincas: 'Palacios, hoteles 5*, rooftops', nota: 'Las más exclusivas' },
];

const serviceSchema = { '@context': 'https://schema.org', '@type': 'Service', name: 'DJs para bodas en Barcelona', description: 'Encuentra y contrata DJs verificados para bodas y eventos en Barcelona. Contrato digital opcional.', serviceType: 'DJ para bodas y eventos', areaServed: { '@type': 'City', name: 'Barcelona' }, provider: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' }, url: 'https://xpeak.es/blog/dj-bodas-barcelona' };

export default function BlogDJBodaBarcelona() {
  return (
    <>
      <Helmet>
        <title>DJ para bodas en Barcelona: precio 2026 | XPEAK</title>
        <meta name="description" content="Cuánto cuesta un DJ para una boda en Barcelona. Precios reales 2026, zonas de celebración (Maresme, Penedès, Costa) y cómo contratar el mejor DJ en Cataluña." />
        <link rel="canonical" href="https://xpeak.es/blog/dj-bodas-barcelona" />
        <meta property="og:title" content="DJ para bodas en Barcelona: precio 2026 | XPEAK Blog" />
        <meta property="og:description" content="Precios reales de DJs de boda en Barcelona. Zonas, Maresme, Penedès y cómo elegir el perfil correcto." />
        <meta property="og:url" content="https://xpeak.es/blog/dj-bodas-barcelona" />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
        <script type="application/ld+json">{JSON.stringify(serviceSchema)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#8B6A00' }}>XPEAK</a>
          <div className="flex items-center gap-3">
            <a href="/blog" className="text-xs font-bold hidden sm:block" style={{ color: '#3d3d4e' }}>Blog</a>
            <a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>Unirse</a>
          </div>
        </nav>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6 transition-opacity hover:opacity-70" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#8B6A00' }}>DJ · Barcelona · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">DJ para bodas en Barcelona: precio y cómo contratar en 2026</h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>Barcelona es el segundo mercado de bodas más grande de España. El Maresme, el Penedès y los rooftops de la ciudad mueven miles de bodas cada año: te contamos cuánto cuesta un DJ y cómo encontrar el correcto.</p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
            <BlogAnswerBox
              question="¿Cuánto cuesta un DJ para una boda en Barcelona?"
              answer={respuestaPrecioBoda('barcelona')}
            />
          </div>

          <div className="space-y-10">
            <section>
              <h2 className="text-lg font-black mb-4">Precios de DJ para boda en Barcelona (2026)</h2>
              <PreciosBodaCiudad ciudad="barcelona" />
            </section>

            <BlogInlineCTA role="dj" articlePath="/blog/dj-bodas-barcelona" />

            <section>
              <h2 className="text-lg font-black mb-4">Zonas de boda en Barcelona y el DJ</h2>
              <div className="space-y-3">
                {ZONAS.map((z, i) => (
                  <div key={z.zona} className="p-4 rounded-xl" style={{ background: i % 2 === 0 ? 'rgba(0,0,0,0.025)' : 'rgba(0,0,0,0.015)', border: '1px solid rgba(0,0,0,0.04)' }}>
                    <div className="flex items-start justify-between mb-1">
                      <p className="text-xs font-bold">{z.zona}</p>
                      <span className="text-[0.75rem] font-bold px-2 py-0.5 rounded ml-3 shrink-0" style={{ background: 'rgba(212,175,55,0.1)', color: '#8B6A00' }}>{z.nota}</span>
                    </div>
                    <p className="text-xs" style={{ color: '#3d3d4e' }}>{z.fincas}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs mt-3" style={{ color: '#3d3d4e' }}>Consulta siempre el suplemento de desplazamiento si la finca está a más de 40 km de Barcelona ciudad.</p>
            </section>

            <section>
              <h2 className="text-lg font-black mb-3">Qué diferencia a un DJ de bodas en Barcelona</h2>
              <p className="text-base leading-relaxed mb-3" style={{ color: '#222' }}>
                El mercado de bodas en Barcelona es exigente y cosmopolita. Muchas fincas del Maresme y Garraf tienen limitaciones de horario nocturno y restricciones de decibelios marcadas por los ayuntamientos costeros. Un DJ con experiencia en la zona conoce estos límites y trabaja con equipos capaces de sonar bien a menor volumen sin perder impacto.
              </p>
              <p className="text-base leading-relaxed" style={{ color: '#222' }}>
                Otro factor diferencial en Barcelona es la presencia de invitados internacionales en bodas de expats o turistas residentes. Los DJs con repertorio bilingüe y experiencia en mezclar géneros (comercial español, pop internacional, tech house suave) son muy cotizados. Para fincas de más de 150 invitados en el Penedès, el sistema de audio exterior es clave: muchos DJs trabajan con riders específicos para exteriores.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
              <div className="space-y-4">
                {faqStructured.mainEntity.map(f => (
                  <div key={f.name} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}>
                    <h3 className="text-sm font-bold mb-2">{f.name}</h3>
                    <p className="text-sm leading-relaxed" style={{ color: '#222' }}>{f.acceptedAnswer.text}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-8">
              <h2 className="text-base font-black mb-3" style={{ color: '#111' }}>Artículos relacionados</h2>
              <div className="space-y-2">
                {[
                  { href: '/blog/dj-para-eventos', cat: 'Hub DJ', title: 'DJ para eventos: guía completa de precios 2026' },
                  { href: '/blog/profesionales-bodas', cat: 'Hub Bodas', title: 'Profesionales para bodas: guía completa 2026' },
                  { href: '/blog/dj-bodas-madrid', cat: 'SEO Local', title: 'DJ para bodas en Madrid: precio 2026' },
                  { href: '/blog/cuanto-cobra-un-dj-en-espana', cat: 'DJ', title: 'Cuánto cobra un DJ en España: precios 2026' },
                  { href: '/blog/musica-para-bodas-guia', cat: 'Bodas', title: 'Música para bodas: DJ, banda o playlist 2026' },
                ].map(link => (
                  <a key={link.href} href={link.href} className="flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}>
                    <span className="text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded shrink-0" style={{ background: 'rgba(212,175,55,0.1)', color: '#8B6A00', border: '1px solid rgba(212,175,55,0.15)' }}>{link.cat}</span>
                    <span className="text-xs font-medium" style={{ color: '#222' }}>{link.title}</span>
                  </a>
                ))}
              </div>
            </section>

            <div className="p-6 rounded-2xl text-center" style={{ background: 'rgba(212,175,55,0.04)', border: '1px solid rgba(212,175,55,0.12)' }}>
              <p className="text-sm font-black mb-2">¿Buscas DJ para tu boda en Barcelona?</p>
              <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>XPEAK tiene DJs especializados en bodas en Barcelona, Maresme, Penedès y toda Cataluña. Perfiles verificados, portfolios reales y contrato digital opcional.</p>
              <a href="/contratar-dj/barcelona" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>Ver DJs de bodas en Barcelona →</a>
            </div>
          </div>
                  <BlogEmailCapture variant="presupuestos" intent="contratar-dj" articlePath="/blog/dj-bodas-barcelona" />
                  <DJResourcesAffiliate role="dj" />
</main>
        <BlogAuthor />
        <BlogShare />
        <BlogRelatedPosts currentSlug='/blog/dj-bodas-barcelona' tag='DJ' />
        <FooterPublic />
        <BlogScrollCTA role="dj" storageKey="xpeak_scrollcta_dj_boda_barcelona" articlePath="/blog/dj-bodas-barcelona" />
      </div>
    </>
  );
}
