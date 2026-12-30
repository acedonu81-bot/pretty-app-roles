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
import { respuestaOficio } from '@/data/preciosOficios';

const article = { '@context': 'https://schema.org', '@type': 'Article', headline: 'Precio de azafatas para eventos en Pamplona: guía 2027', description: 'Cuánto cobran las azafatas para eventos corporativos, bodas en fincas de Navarra y ferias en Pamplona. Precios con su fuente y su fecha.', datePublished: '2026-05-31', dateModified: '2026-12-27', author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' }, publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } }, image: 'https://xpeak.es/og-image.jpg', url: 'https://xpeak.es/blog/precio-azafatas-pamplona' };
const faqStructured = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
  { '@type': 'Question', name: '¿Cuánto cobran las azafatas de eventos en Pamplona?', acceptedAnswer: { '@type': 'Answer', text: respuestaOficio('azafatas', 'Pamplona') } },
  { '@type': 'Question', name: '¿Dónde se concentran los eventos en Pamplona?', acceptedAnswer: { '@type': 'Answer', text: 'Pamplona tiene un tejido empresarial fuerte ligado a la industria y el sector agroalimentario de Navarra, lo que genera demanda constante de eventos corporativos todo el año. Las fincas de Navarra en el entorno de la ciudad son el escenario habitual de bodas fuera de la temporada de San Fermín, que en julio convierte a la ciudad en el mayor polo de demanda de personal de hostelería y eventos del norte de España.' } },
  { '@type': 'Question', name: '¿Es San Fermín un buen momento para contratar azafatas en Pamplona?', acceptedAnswer: { '@type': 'Answer', text: 'San Fermín (6-14 julio) dispara la demanda de personal de hostelería y eventos en Pamplona hasta niveles muy por encima del resto del año, por lo que conviene reservar con mucha antelación si necesitas personal en esas fechas concretas. Para eventos corporativos o bodas fuera de esas fechas, el mercado funciona con la normalidad habitual del resto de plazas medianas.' } },
  { '@type': 'Question', name: '¿Con cuánta antelación reservar azafatas para un evento en Pamplona?', acceptedAnswer: { '@type': 'Answer', text: 'Para eventos corporativos o bodas en fincas de Navarra fuera de San Fermín, 3-4 semanas de antelación suele ser suficiente. Si el evento cae en fechas cercanas a San Fermín, reserva con 2-3 meses de margen porque la disponibilidad de personal se reduce mucho.' } },
] };
const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' }, { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' }, { '@type': 'ListItem', position: 3, name: 'Azafatas Pamplona', item: 'https://xpeak.es/blog/precio-azafatas-pamplona' }] };

export default function BlogPrecioAzafatasPamplona() {
  return (
    <>
      <Helmet>
        <title>Precio azafatas para eventos en Pamplona 2027 | XPEAK</title>
        <meta name="description" content="Cuánto cobran las azafatas para eventos corporativos y bodas en fincas de Navarra en Pamplona. Guía 2027." />
        <link rel="canonical" href="https://xpeak.es/blog/precio-azafatas-pamplona" />
        <meta property="og:title" content="Precio azafatas eventos Pamplona 2027 | XPEAK Blog" />
        <meta property="og:description" content="Tarifas de azafatas para eventos corporativos y bodas en Pamplona." />
        <meta property="og:url" content="https://xpeak.es/blog/precio-azafatas-pamplona" />
        <meta property="og:type" content="article" /><meta property="og:image" content="https://xpeak.es/og-image.jpg" /><meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" /><meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>
      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#059669' }}>XPEAK</a>
          <div className="flex items-center gap-3"><a href="/blog" className="text-xs font-bold " style={{ color: '#3d3d4e' }}>Blog</a><a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#059669,#B8941E)', color: '#000' }}>Unirse</a></div>
        </nav>
        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6 transition-opacity hover:opacity-70" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#059669' }}>Staff · Pamplona · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">Precio de azafatas para eventos en Pamplona: guía 2027</h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>Pamplona combina un tejido corporativo sólido ligado a la industria agroalimentaria de Navarra con un calendario de bodas en fincas del entorno. San Fermín, en julio, es aparte: dispara la demanda de personal de hostelería y eventos muy por encima del resto del año.</p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
            <BlogAnswerBox
              question="¿Cuánto cobran las azafatas en Pamplona?"
              answer={respuestaOficio('azafatas', 'Pamplona')}
            />
          </div>
          <BlogInlineCTA role="azafata" variant="upgrade" articlePath="/blog/precio-azafatas-pamplona" />
          <div className="space-y-10">
            <section>
              <h2 className="text-lg font-black mb-4">Cuánto cuesta una azafata en Pamplona</h2>
              <PreciosOficio oficio="azafatas" />
            </section>
            <section>
              <h2 className="text-lg font-black mb-3">Dónde se concentra la demanda en Pamplona</h2>
              <div className="space-y-2">{['San Fermín (6-14 julio): el mayor pico de demanda de personal de hostelería y eventos del año en la ciudad','Fincas de Navarra en el entorno de Pamplona: bodas de temporada alta (mayo-septiembre)','Polígonos industriales y sector agroalimentario: eventos corporativos durante todo el año','Casco antiguo de Pamplona: eventos institucionales y celebraciones privadas'].map((item,i) => (<div key={i} className="flex items-start gap-3 p-3 rounded-lg" style={{ background: 'rgba(0,0,0,0.02)' }}><span className="text-xs font-black shrink-0 mt-0.5" style={{ color: '#059669' }}>✓</span><p className="text-xs" style={{ color: '#111' }}>{item}</p></div>))}</div>
            </section>
            <section>
              <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
              <div className="space-y-4">{faqStructured.mainEntity.map(f => (<div key={f.name} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}><h3 className="text-sm font-bold mb-2">{f.name}</h3><p className="text-sm leading-relaxed" style={{ color: '#222' }}>{f.acceptedAnswer.text}</p></div>))}</div>
            </section>
            <section className="mt-8">
              <h2 className="text-base font-black mb-3" style={{ color: '#111' }}>Artículos relacionados</h2>
              <div className="space-y-2">
                {[
                  { href: '/blog/staff-para-eventos', cat: 'Hub Staff', title: 'Staff para eventos: guía completa 2027' },
                  { href: '/blog/precio-azafatas-eventos-espana', cat: 'Nacional', title: 'Precio azafatas para eventos en España: guía 2027' },
                  { href: '/blog/dj-bodas-pamplona', cat: 'DJ Bodas', title: 'DJ para bodas en Pamplona: precio 2027' },
                  { href: '/blog/precio-azafatas-vitoria', cat: 'Norte', title: 'Precio azafatas para eventos en Vitoria-Gasteiz 2027' },
                ].map(link => (
                  <a key={link.href} href={link.href} className="flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}>
                    <span className="text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded shrink-0" style={{ background: 'rgba(5,150,105,0.1)', color: '#059669', border: '1px solid rgba(5,150,105,0.15)' }}>{link.cat}</span>
                    <span className="text-xs font-medium" style={{ color: '#222' }}>{link.title}</span>
                  </a>
                ))}
              </div>
            </section>
            <div className="p-6 rounded-2xl text-center" style={{ background: 'rgba(5,150,105,0.04)', border: '1px solid rgba(5,150,105,0.12)' }}>
              <p className="text-sm font-black mb-2">¿Necesitas azafatas para tu evento en Pamplona?</p>
              <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>XPEAK conecta organizadores con staff profesional verificado en Pamplona. Contrato digital opcional.</p>
              <a href="/contratar-staff/pamplona" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#059669,#B8941E)', color: '#000' }}>Ver staff en Pamplona →</a>
            </div>
          </div>
          <BlogEmailCapture variant="presupuestos" intent="contratar-azafata" articlePath="/blog/precio-azafatas-pamplona" />
        </main>
        <DJResourcesAffiliate role="azafata" />
        <BlogAuthor />
        <BlogShare />
        <BlogRelatedPosts currentSlug='/blog/precio-azafatas-pamplona' tag='Staff' />
        <FooterPublic />
        <BlogScrollCTA role="azafata_pro" storageKey="xpeak_scrollcta_precio_azafatas_pamplona_v2" articlePath="/blog/precio-azafatas-pamplona" />
      </div>
    </>
  );
}
