import { Helmet } from 'react-helmet-async';
import { FotoGrande } from '@/components/blog-guia/GuiaRevista';
import { CuerpoRevista, PortadaRevista } from '@/components/blog-guia/RevistaSencilla';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogAnswerBox from '@/components/BlogAnswerBox';
import BlogAuthor from '@/components/BlogAuthor';
import BlogShare from '@/components/BlogShare';
import PreciosOficio from '@/components/PreciosOficio';
import { respuestaNoviaInvitada, respuestaOficio } from '@/data/preciosOficios';

const article = { '@context': 'https://schema.org', '@type': 'Article', headline: 'Precio de maquilladora para eventos en Benidorm: guía 2027', description: 'Cuánto cobra una maquilladora para bodas en hoteles y eventos turísticos en Benidorm. Guía 2027.', datePublished: '2026-06-25', dateModified: '2026-12-27', author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' }, publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } }, image: 'https://xpeak.es/og-image.jpg', url: 'https://xpeak.es/blog/maquillaje-eventos-benidorm' };
const faqStructured = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
  { '@type': 'Question', name: '¿Cuánto cobra una maquilladora para eventos en Benidorm?', acceptedAnswer: { '@type': 'Answer', text: respuestaOficio('maquillaje', 'Benidorm') } },
  { '@type': 'Question', name: '¿Dónde se concentra la demanda de maquilladoras en Benidorm?', acceptedAnswer: { '@type': 'Answer', text: 'Los grandes hoteles de la Costa Blanca concentran la mayoría de las bodas y eventos con servicio de maquillaje, especialmente entre abril y octubre. La zona de playa también genera demanda de maquillaje para sesiones de foto y eventos turísticos en verano.' } },
  { '@type': 'Question', name: '¿Con cuánta antelación reservar maquilladora para una boda en Benidorm?', acceptedAnswer: { '@type': 'Answer', text: 'En Benidorm, temporada alta (junio-agosto), reserva con 2-3 meses de antelación, especialmente si quieres prueba de maquillaje previa, ya que coincide con la máxima ocupación hotelera de la Costa Blanca.' } },
  { '@type': 'Question', name: '¿Es más caro el maquillaje de novia que el de invitada en Benidorm?', acceptedAnswer: { '@type': 'Answer', text: respuestaNoviaInvitada } },
] };
const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' }, { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' }, { '@type': 'ListItem', position: 3, name: 'Maquillaje Benidorm', item: 'https://xpeak.es/blog/maquillaje-eventos-benidorm' }] };

export default function BlogMaquillajeBenidorm() {
  return (
    <>
      <Helmet>
        <title>Precio maquilladora para eventos en Benidorm 2027 | XPEAK</title>
        <meta name="description" content="Cuánto cobra una maquilladora para bodas en hoteles y eventos turísticos en Benidorm. Guía 2027." />
        <link rel="canonical" href="https://xpeak.es/blog/maquillaje-eventos-benidorm" />
        <meta property="og:title" content="Precio maquilladora eventos Benidorm 2027 | XPEAK Blog" />
        <meta property="og:description" content="Tarifas de maquilladoras para bodas y eventos hoteleros en Benidorm." />
        <meta property="og:url" content="https://xpeak.es/blog/maquillaje-eventos-benidorm" />
        <meta property="og:type" content="article" /><meta property="og:image" content="https://xpeak.es/og-image.jpg" /><meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" /><meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>
      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <PortadaRevista foto={fotoCiudad('benidorm')!}>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#DB2777' }}>Maquillaje · Benidorm · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">Precio de maquilladora para eventos en Benidorm: guía 2027</h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>Benidorm combina un mercado de bodas en grandes hoteles con una intensa actividad turística de abril a octubre en la Costa Blanca.</p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
        </PortadaRevista>
        <CuerpoRevista>
            <BlogAnswerBox
              question="¿Cuánto cobra una maquilladora en Benidorm?"
              answer={respuestaOficio('maquillaje', 'Benidorm')}
            />
          <div className="space-y-10">
            <section>
              <h2 className="text-lg font-black mb-4">Cuánto cuesta el maquillaje en Benidorm</h2>
              <PreciosOficio oficio="maquillaje" />
            </section>
            <FotoGrande foto={foto('estilista-4', 'El corsé de un vestido de novia atado por la espalda')} />
            <section>
              <h2 className="text-lg font-black mb-3">Dónde se concentra la demanda en Benidorm</h2>
              <div className="space-y-2">{['Grandes hoteles de la Costa Blanca: maquillaje de novia para bodas durante toda la temporada','Zona de playa y Rincón de Loix: sesiones de foto y eventos turísticos en verano','Temporada abril-octubre: máxima actividad de bodas y eventos','Espacios de eventos de hoteles: maquillaje para actos corporativos y de marca'].map((item,i) => (<div key={i} className="flex items-start gap-3 p-3 rounded-lg" style={{ background: 'rgba(0,0,0,0.02)' }}><span className="text-xs font-black shrink-0 mt-0.5" style={{ color: '#DB2777' }}>✓</span><p className="text-xs" style={{ color: '#111' }}>{item}</p></div>))}</div>
            </section>
            <section>
              <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
              <div className="space-y-4">{faqStructured.mainEntity.map(f => (<div key={f.name} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}><h3 className="text-sm font-bold mb-2">{f.name}</h3><p className="text-sm leading-relaxed" style={{ color: '#222' }}>{f.acceptedAnswer.text}</p></div>))}</div>
            </section>
            <section className="mt-8">
              <h2 className="text-base font-black mb-3" style={{ color: '#111' }}>Artículos relacionados</h2>
              <div className="space-y-2">
                {[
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
              <p className="text-sm font-black mb-2">¿Necesitas maquilladora para tu evento en Benidorm?</p>
              <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>XPEAK conecta organizadores con maquilladoras profesionales verificadas en Benidorm. Contrato digital opcional.</p>
              <a href="/contratar-maquillaje/benidorm" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#DB2777,#B8941E)', color: '#000' }}>Ver maquilladoras en Benidorm →</a>
            </div>
          </div>
        </CuerpoRevista>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <BlogAuthor />
        <BlogShare />
        <BlogRelatedPosts currentSlug='/blog/maquillaje-eventos-benidorm' tag='Maquillaje' />
        </div>
        <FooterPublic />
      </div>
    </>
  );
}
