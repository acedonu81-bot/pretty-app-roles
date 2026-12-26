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
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const article = { '@context': 'https://schema.org', '@type': 'Article', headline: 'DJ para bodas en Mallorca: precio y cómo contratar en 2026', description: 'Cuánto cuesta un DJ para una boda en Mallorca. Precios reales 2026, fincas de lujo, bodas internacionales y cómo contratar el mejor DJ en las Islas Baleares.', datePublished: '2026-06-03', dateModified: '2026-12-26', author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' }, publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } }, image: 'https://xpeak.es/og-image.jpg', url: 'https://xpeak.es/blog/dj-bodas-mallorca' };
const faqStructured = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
  { '@type': 'Question', name: '¿Cuánto cuesta un DJ para una boda en Mallorca?', acceptedAnswer: { '@type': 'Answer', text: respuestaPrecioBoda('mallorca') } },
  { '@type': 'Question', name: '¿Cuándo es la temporada de bodas en Mallorca?', acceptedAnswer: { '@type': 'Answer', text: 'La temporada alta de bodas en Mallorca es de mayo a octubre. El mes más popular es septiembre por el calor más suave y la luz dorada del atardecer. Julio y agosto tienen bodas pero el calor puede ser extremo en el interior: las fincas con piscina son las más demandadas en esos meses. El mercado de bodas internacionales funciona incluso en primavera temprana y otoño tardío.' } },
  { '@type': 'Question', name: '¿El DJ necesita hablar inglés o alemán para bodas en Mallorca?', acceptedAnswer: { '@type': 'Answer', text: 'Para bodas internacionales en Mallorca, sí es muy recomendable. Hay muchas bodas de parejas extranjeras, sobre todo alemanas, británicas y escandinavas. Si tu boda tiene invitados de múltiples países, el DJ necesita gestionar el MC de forma inclusiva.' } },
  { '@type': 'Question', name: '¿Cómo llega el DJ a las fincas más remotas de Mallorca?', acceptedAnswer: { '@type': 'Answer', text: 'Con su furgoneta y el equipo. Las fincas del interior y de la Serra de Tramuntana tienen a veces carreteras estrechas y accesos difíciles: di la dirección al pedir precio, pregunta si el desplazamiento va incluido y cuánto tiempo necesita para montar.' } },
] };
const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' }, { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' }, { '@type': 'ListItem', position: 3, name: 'DJ bodas Mallorca', item: 'https://xpeak.es/blog/dj-bodas-mallorca' }] };
const ZONAS = [
  { zona: 'Serra de Tramuntana', fincas: 'Valldemossa, Deià, Sóller', nota: 'UNESCO, máxima exclusividad' },
  { zona: 'Interior / Es Pla', fincas: 'Randa, Algaida, Sineu', nota: 'Fincas rústicas, muy fotogénicas' },
  { zona: 'Levante', fincas: 'Manacor, Felanitx, Porto Cristo', nota: 'Fincas grandes con piscina' },
  { zona: 'Palma y alrededores', fincas: 'Palma, Génova, Son Vida', nota: 'Palacios y hoteles de lujo' },
];
const serviceSchema = { '@context': 'https://schema.org', '@type': 'Service', name: 'DJs para bodas en Mallorca', description: 'Encuentra y contrata DJs verificados para bodas y eventos en Mallorca. Contrato digital opcional.', serviceType: 'DJ para bodas y eventos', areaServed: { '@type': 'City', name: 'Mallorca' }, provider: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' }, url: 'https://xpeak.es/blog/dj-bodas-mallorca' };

export default function BlogDJBodaMallorca() {
  return (
    <>
      <Helmet>
        <title>DJ para bodas en Mallorca: precio 2026 | XPEAK</title>
        <meta name="description" content="Cuánto cuesta un DJ para una boda en Mallorca. Precios reales 2026, fincas de lujo, bodas internacionales y temporada alta en Baleares." />
        <link rel="canonical" href="https://xpeak.es/blog/dj-bodas-mallorca" />
        <meta property="og:title" content="DJ para bodas en Mallorca: precio 2026 | XPEAK Blog" />
        <meta property="og:description" content="Precios DJs boda Mallorca. Fincas de lujo, bodas internacionales y cómo elegir DJ en Baleares." />
        <meta property="og:url" content="https://xpeak.es/blog/dj-bodas-mallorca" />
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
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#8B6A00' }}>DJ · Mallorca · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">DJ para bodas en Mallorca: precio y cómo contratar en 2026</h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>Mallorca es el destino de bodas de lujo más internacional de España. Fincas centenarias en la Serra de Tramuntana, atardeceres sobre el Mediterráneo.</p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>26 diciembre 2026</time>
            <BlogAnswerBox
              question="¿Cuánto cuesta un DJ para una boda en Mallorca?"
              answer={respuestaPrecioBoda('mallorca')}
            />
          </div>
          <div className="space-y-10">
            <section>
              <h2 className="text-lg font-black mb-4">Precios de DJ para boda en Mallorca (2026)</h2>
              <PreciosBodaCiudad ciudad="mallorca" />
            </section>
            <BlogInlineCTA role="dj" articlePath="/blog/dj-bodas-mallorca" />
            <section>
              <h2 className="text-lg font-black mb-4">Zonas de boda en Mallorca</h2>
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
                  { href: '/blog/dj-bodas-malaga', cat: 'SEO Local', title: 'DJ para bodas en Málaga (Costa del Sol) 2026' },
                  { href: '/blog/dj-bodas-barcelona', cat: 'SEO Local', title: 'DJ para bodas en Barcelona: precio 2026' },
                  { href: '/blog/cuanto-cobra-un-dj-en-espana', cat: 'DJ', title: 'Cuánto cobra un DJ en España: precios 2026' },
                ].map(link => (
                  <a key={link.href} href={link.href} className="flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}>
                    <span className="text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded shrink-0" style={{ background: 'rgba(212,175,55,0.1)', color: '#8B6A00', border: '1px solid rgba(212,175,55,0.15)' }}>{link.cat}</span>
                    <span className="text-xs font-medium" style={{ color: '#222' }}>{link.title}</span>
                  </a>
                ))}
              </div>
            </section>
            <div className="p-6 rounded-2xl text-center" style={{ background: 'rgba(212,175,55,0.04)', border: '1px solid rgba(212,175,55,0.12)' }}>
              <p className="text-sm font-black mb-2">¿Buscas DJ para tu boda en Mallorca?</p>
              <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>XPEAK tiene DJs con experiencia en bodas de lujo en Mallorca, incluyendo bodas internacionales en inglés y alemán. Perfiles verificados y contrato digital.</p>
              <a href="/contratar-dj/palma" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>Ver DJs de bodas en Mallorca →</a>
            </div>
          </div>
                  <DJResourcesAffiliate role="dj" />

                  <BlogEmailCapture variant="presupuestos" intent="contratar-dj" articlePath="/blog/dj-bodas-mallorca" />
</main>
        <BlogAuthor />
        <BlogShare />
        <BlogRelatedPosts currentSlug='/blog/dj-bodas-mallorca' tag='DJ' />
        <FooterPublic />
        <BlogScrollCTA role="dj" storageKey="xpeak_scrollcta_dj_boda_mallorca" articlePath="/blog/dj-bodas-mallorca" />
      </div>
    </>
  );
}
