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

const article = { '@context': 'https://schema.org', '@type': 'Article', headline: 'Precio de camareros para eventos en Barcelona: guía 2027', description: 'Cuánto cobran los camareros y bartenders para bodas, eventos corporativos y fiestas privadas en Barcelona. Precios con su fuente y su fecha.', datePublished: '2026-05-10', dateModified: '2026-12-27', author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' }, publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } }, image: 'https://xpeak.es/og-image.jpg', url: 'https://xpeak.es/blog/camareros-eventos-barcelona' };
const faqStructured = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
  { '@type': 'Question', name: '¿Cuánto cobra un camarero de eventos en Barcelona?', acceptedAnswer: { '@type': 'Answer', text: respuestaOficio('camareros', 'Barcelona') } },
  { '@type': 'Question', name: '¿Dónde hay más demanda de camareros para eventos en Barcelona?', acceptedAnswer: { '@type': 'Answer', text: 'Las masías y fincas del Penedès, el Maresme y el Garraf concentran gran parte de las bodas de la provincia. En la ciudad, el distrito 22@ y la zona del Fòrum mueven mucho personal para eventos corporativos y presentaciones de producto durante todo el año.' } },
  { '@type': 'Question', name: '¿Con cuánta antelación reservar camareros para una boda en Barcelona?', acceptedAnswer: { '@type': 'Answer', text: 'Para bodas en masías del Penedès en temporada alta (mayo-septiembre) reserva con 2-3 meses de antelación. Muchas fincas tienen proveedores de catering propios, así que confirma si necesitas contratar personal aparte o si va incluido en el paquete.' } },
  { '@type': 'Question', name: '¿Cuántos camareros necesito para una boda en Barcelona?', acceptedAnswer: { '@type': 'Answer', text: 'La proporción estándar es 1 camarero por cada 10 invitados en cena sentada y 1 por cada 15-20 en formato cóctel. Para una boda de 100 invitados en una masía catalana, lo habitual es contar con 7-10 camareros más 1-2 bartenders.' } },
] };
const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' }, { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' }, { '@type': 'ListItem', position: 3, name: 'Camareros Barcelona', item: 'https://xpeak.es/blog/camareros-eventos-barcelona' }] };

export default function BlogCamarerosBarcelona() {
  return (
    <>
      <Helmet>
        <title>Precio camareros para eventos en Barcelona 2027 | XPEAK</title>
        <meta name="description" content="Cuánto cobran los camareros y bartenders para bodas y eventos corporativos en Barcelona. Precios con su fuente y su fecha." />
        <link rel="canonical" href="https://xpeak.es/blog/camareros-eventos-barcelona" />
        <meta property="og:title" content="Precio camareros eventos Barcelona 2027 | XPEAK Blog" />
        <meta property="og:description" content="Tarifas de camareros y bartenders para bodas y eventos corporativos en Barcelona." />
        <meta property="og:url" content="https://xpeak.es/blog/camareros-eventos-barcelona" />
        <meta property="og:type" content="article" /><meta property="og:image" content="https://xpeak.es/og-image.jpg" /><meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" /><meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>
      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#2563EB' }}>XPEAK</a>
          <div className="flex items-center gap-3"><a href="/blog" className="text-xs font-bold " style={{ color: '#3d3d4e' }}>Blog</a><a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#2563EB,#B8941E)', color: '#000' }}>Unirse</a></div>
        </nav>
        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6 transition-opacity hover:opacity-70" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#2563EB' }}>Staff · Barcelona · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">Precio de camareros para eventos en Barcelona: guía 2027</h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>Barcelona reparte la demanda de camareros entre las masías de bodas del entorno rural y un centro de negocios muy activo en eventos corporativos.</p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
            <BlogAnswerBox
              question="¿Cuánto cobran los camareros de eventos en Barcelona?"
              answer={respuestaOficio('camareros', 'Barcelona')}
            />
          </div>
          <BlogInlineCTA role="staff" variant="upgrade" articlePath="/blog/camareros-eventos-barcelona" />
          <div className="space-y-10">
            <section>
              <h2 className="text-lg font-black mb-4">Cuánto cuesta un camarero en Barcelona</h2>
              <PreciosOficio oficio="camareros" />
            </section>
            <section>
              <h2 className="text-lg font-black mb-3">Dónde se concentra la demanda en Barcelona</h2>
              <div className="space-y-2">{['Masías y fincas del Penedès, Maresme y Garraf: la gran mayoría de bodas de la provincia','Distrito 22@ y zona del Fòrum: eventos corporativos y presentaciones de producto tecnológico','Hoteles del centro y Diagonal: congresos y cenas de gala con servicio de sala formal','Espacios con encanto del Barrio Gótico y Born: cócteles privados y celebraciones pequeñas'].map((item,i) => (<div key={i} className="flex items-start gap-3 p-3 rounded-lg" style={{ background: 'rgba(0,0,0,0.02)' }}><span className="text-xs font-black shrink-0 mt-0.5" style={{ color: '#2563EB' }}>✓</span><p className="text-xs" style={{ color: '#111' }}>{item}</p></div>))}</div>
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
                  { href: '/blog/cuanto-cobra-un-camarero-de-eventos', cat: 'Nacional', title: 'Cuánto cobra un camarero de eventos en España 2027' },
                  { href: '/blog/cuantos-camareros-necesito-para-mi-boda', cat: 'Bodas', title: 'Cuántos camareros necesito para mi boda' },
                  { href: '/blog/contratar-barman-evento-privado', cat: 'Staff', title: 'Barman evento privado: precio 2027' },
                ].map(link => (
                  <a key={link.href} href={link.href} className="flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}>
                    <span className="text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded shrink-0" style={{ background: 'rgba(37,99,235,0.1)', color: '#2563EB', border: '1px solid rgba(37,99,235,0.15)' }}>{link.cat}</span>
                    <span className="text-xs font-medium" style={{ color: '#222' }}>{link.title}</span>
                  </a>
                ))}
              </div>
            </section>
            <div className="p-6 rounded-2xl text-center" style={{ background: 'rgba(37,99,235,0.04)', border: '1px solid rgba(37,99,235,0.12)' }}>
              <p className="text-sm font-black mb-2">¿Necesitas camareros para tu evento en Barcelona?</p>
              <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>XPEAK conecta organizadores con staff profesional verificado en Barcelona. Contrato digital opcional.</p>
              <a href="/contratar-staff/barcelona" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#2563EB,#B8941E)', color: '#000' }}>Ver camareros en Barcelona →</a>
            </div>
          </div>
          <BlogEmailCapture variant="presupuestos" intent="contratar-staff" articlePath="/blog/camareros-eventos-barcelona" />
        </main>
        <DJResourcesAffiliate role="camareros" />
        <BlogAuthor />
        <BlogShare />
        <BlogRelatedPosts currentSlug='/blog/camareros-eventos-barcelona' tag='Camareros' />
        <FooterPublic />
        <BlogScrollCTA role="staff_pro" storageKey="xpeak_scrollcta_camareros_barcelona_v2" articlePath="/blog/camareros-eventos-barcelona" />
      </div>
    </>
  );
}
