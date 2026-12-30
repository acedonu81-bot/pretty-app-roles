import { Helmet } from 'react-helmet-async';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogInlineCTA from '@/components/BlogInlineCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogAnswerBox from '@/components/BlogAnswerBox';
import BlogAuthor from '@/components/BlogAuthor';
import BlogShare from '@/components/BlogShare';
import DJResourcesAffiliate from '@/components/DJResourcesAffiliate';
import PreciosOficio from '@/components/PreciosOficio';
import { respuestaComparar, respuestaOficio } from '@/data/preciosOficios';

const article = { '@context': 'https://schema.org', '@type': 'Article', headline: 'Precio de maquilladora para eventos en Palma de Mallorca: guía 2027', description: 'Cuánto cobra una maquilladora para bodas de lujo en villas y fincas de Mallorca. Precios con su fuente y su fecha.', datePublished: '2026-03-08', dateModified: '2026-12-27', author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' }, publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } }, image: 'https://xpeak.es/og-image.jpg', url: 'https://xpeak.es/blog/maquillaje-eventos-palma' };
const faqStructured = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
  { '@type': 'Question', name: '¿Cuánto cobra una maquilladora para eventos en Palma de Mallorca?', acceptedAnswer: { '@type': 'Answer', text: respuestaOficio('maquillaje', 'Palma de Mallorca') } },
  { '@type': 'Question', name: '¿Dónde se concentra la demanda de maquilladoras en Mallorca?', acceptedAnswer: { '@type': 'Answer', text: 'Las villas y fincas de lujo del interior concentran la mayoría de bodas internacionales en temporada alta. También hay demanda de maquillaje para eventos náuticos a bordo de yates y para presentaciones de marca en hoteles de gama alta de Palma capital.' } },
  { '@type': 'Question', name: '¿Con cuánta antelación reservar maquilladora para una boda en Mallorca?', acceptedAnswer: { '@type': 'Answer', text: 'En Mallorca, temporada alta de bodas (mayo-octubre), reserva con 3-4 meses de antelación como mínimo, especialmente si quieres una prueba de maquillaje previa. Las maquilladoras con experiencia en bodas internacionales se agotan primero.' } },
  { '@type': 'Question', name: '¿Se cobra más en Palma de Mallorca que en otras ciudades?', acceptedAnswer: { '@type': 'Answer', text: respuestaComparar('Palma de Mallorca') } },
] };
const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' }, { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' }, { '@type': 'ListItem', position: 3, name: 'Maquillaje Palma', item: 'https://xpeak.es/blog/maquillaje-eventos-palma' }] };

export default function BlogMaquillajePalma() {
  return (
    <>
      <Helmet>
        <title>Precio maquilladora para eventos en Palma 2027 | XPEAK</title>
        <meta name="description" content="Cuánto cobra una maquilladora para bodas de lujo en villas y fincas de Mallorca. Precios con su fuente y su fecha." />
        <link rel="canonical" href="https://xpeak.es/blog/maquillaje-eventos-palma" />
        <meta property="og:title" content="Precio maquilladora eventos Palma de Mallorca 2027 | XPEAK Blog" />
        <meta property="og:description" content="Tarifas de maquilladoras para bodas de lujo y eventos en Mallorca." />
        <meta property="og:url" content="https://xpeak.es/blog/maquillaje-eventos-palma" />
        <meta property="og:type" content="article" /><meta property="og:image" content="https://xpeak.es/og-image.jpg" /><meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" /><meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>
      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#DB2777' }}>XPEAK</a>
          <div className="flex items-center gap-3"><a href="/blog" className="text-xs font-bold " style={{ color: '#3d3d4e' }}>Blog</a><a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#DB2777,#B8941E)', color: '#000' }}>Unirse</a></div>
        </nav>
        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6 transition-opacity hover:opacity-70" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#DB2777' }}>Maquillaje · Palma de Mallorca · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">Precio de maquilladora para eventos en Palma de Mallorca: guía 2027</h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>Mallorca es uno de los mercados de maquillaje de novia más exigentes de España: bodas internacionales en villas de lujo, temporada muy concentrada entre mayo y octubre, y clientela que espera maquilladoras con experiencia en clima mediterráneo.</p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
            <BlogAnswerBox
              question="¿Cuánto cobra una maquilladora en Palma de Mallorca?"
              answer={respuestaOficio('maquillaje', 'Palma de Mallorca')}
            />
          </div>
          <BlogInlineCTA role="makeup" variant="upgrade" articlePath="/blog/maquillaje-eventos-palma" />
          <div className="space-y-10">
            <section>
              <h2 className="text-lg font-black mb-4">Cuánto cuesta el maquillaje en Palma de Mallorca</h2>
              <PreciosOficio oficio="maquillaje" />
            </section>
            <section>
              <h2 className="text-lg font-black mb-3">Dónde se concentra la demanda en Mallorca</h2>
              <div className="space-y-2">{['Villas y fincas de lujo del interior: bodas internacionales en temporada mayo-octubre','Puerto deportivo de Palma: maquillaje para eventos náuticos y presentaciones a bordo','Hoteles de gama alta de Palma capital: eventos corporativos y presentaciones de marca','Beach clubs de la costa: maquillaje para fiestas y eventos de temporada'].map((item,i) => (<div key={i} className="flex items-start gap-3 p-3 rounded-lg" style={{ background: 'rgba(0,0,0,0.02)' }}><span className="text-xs font-black shrink-0 mt-0.5" style={{ color: '#DB2777' }}>✓</span><p className="text-xs" style={{ color: '#111' }}>{item}</p></div>))}</div>
            </section>
            <section>
              <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
              <div className="space-y-4">{faqStructured.mainEntity.map(f => (<div key={f.name} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}><h3 className="text-sm font-bold mb-2">{f.name}</h3><p className="text-sm leading-relaxed" style={{ color: '#222' }}>{f.acceptedAnswer.text}</p></div>))}</div>
            </section>
            <section className="mt-8">
              <h2 className="text-base font-black mb-3" style={{ color: '#111' }}>Artículos relacionados</h2>
              <div className="space-y-2">
                {[
                  { href: '/blog/maquillaje-eventos-ibiza', cat: 'Temporada alta', title: 'Precio maquilladora para eventos en Ibiza: guía 2027' },
                  { href: '/blog/maquilladora-para-eventos-precio', cat: 'Nacional', title: 'Maquilladora para eventos: precios en España 2027' },
                  { href: '/blog/maquillaje-nupcial-precio-guia', cat: 'Bodas', title: 'Maquillaje nupcial: precios y guía 2027' },
                ].map(link => (
                  <a key={link.href} href={link.href} className="flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}>
                    <span className="text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded shrink-0" style={{ background: 'rgba(219,39,119,0.1)', color: '#DB2777', border: '1px solid rgba(219,39,119,0.15)' }}>{link.cat}</span>
                    <span className="text-xs font-medium" style={{ color: '#222' }}>{link.title}</span>
                  </a>
                ))}
              </div>
            </section>
            <div className="p-6 rounded-2xl text-center" style={{ background: 'rgba(219,39,119,0.04)', border: '1px solid rgba(219,39,119,0.12)' }}>
              <p className="text-sm font-black mb-2">¿Necesitas maquilladora para tu evento en Mallorca?</p>
              <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>XPEAK conecta organizadores con maquilladoras profesionales verificadas en Palma de Mallorca. Contrato digital opcional.</p>
              <a href="/contratar-maquillaje/palma" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#DB2777,#B8941E)', color: '#000' }}>Ver maquilladoras en Palma →</a>
            </div>
          </div>
          <BlogEmailCapture variant="presupuestos" intent="contratar-makeup" articlePath="/blog/maquillaje-eventos-palma" />
        </main>
        <DJResourcesAffiliate role="maquillaje" />
        <BlogAuthor />
        <BlogShare />
        <BlogRelatedPosts currentSlug='/blog/maquillaje-eventos-palma' tag='Maquillaje' />
        <FooterPublic />
        <BlogScrollCTA role="makeup_pro" storageKey="xpeak_scrollcta_maquillaje_palma_v2" articlePath="/blog/maquillaje-eventos-palma" />
      </div>
    </>
  );
}
