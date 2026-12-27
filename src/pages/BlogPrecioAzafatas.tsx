import { Helmet } from 'react-helmet-async';
import PreciosOficio from '@/components/PreciosOficio';
import { respuestaAzafatas } from '@/data/preciosOficios';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogInlineCTA from '@/components/BlogInlineCTA';
import FichasRealesTira from '@/components/FichasRealesTira';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogAnswerBox from '@/components/BlogAnswerBox';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import DJResourcesAffiliate from '@/components/DJResourcesAffiliate';
import BlogPrimerPaso from '@/components/BlogPrimerPaso';

const article = { '@context': 'https://schema.org', '@type': 'Article', headline: 'Precio de azafatas para eventos en España: guía completa 2026', description: 'Una azafata de eventos cobra de 14,50 a 23,75 € la hora. Cuánto sale una jornada, qué marca la ley, qué incluye el precio y cómo contratar.', datePublished: '2026-05-04',
  dateModified: '2026-12-27', author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' }, publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } }, image: 'https://xpeak.es/og-image.jpg', url: 'https://xpeak.es/blog/precio-azafatas-eventos-espana' };
const faqStructured = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
  { '@type': 'Question', name: '¿Cuánto cobran las azafatas de eventos en España?', acceptedAnswer: { '@type': 'Answer', text: respuestaAzafatas } },
  { '@type': 'Question', name: '¿Qué diferencia hay entre azafata de stand y azafata de imagen?', acceptedAnswer: { '@type': 'Answer', text: 'La azafata de stand trabaja en ferias y exposiciones atendiendo a visitantes, recogiendo contactos y explicando el producto. La azafata de imagen trabaja en eventos de marca, entregas de premios o actos de representación, priorizando la presencia y protocolo sobre las ventas.' } },
  { '@type': 'Question', name: '¿Se necesita contrato para contratar azafatas?', acceptedAnswer: { '@type': 'Answer', text: 'Sí. Si la contratas tú, tienes que darla de alta en la Seguridad Social, aunque sea para un solo día. Si es autónoma, te hace factura. Y si vas con una agencia, el alta la hace la agencia. En XPEAK el contrato digital es opcional.' } },
  { '@type': 'Question', name: '¿Con cuánta antelación debo contratar azafatas para una feria?', acceptedAnswer: { '@type': 'Answer', text: 'Para ferias grandes (FITUR, MWC, IFEMA) reserva con 4-8 semanas de antelación. Para eventos corporativos pequeños con 2-3 semanas suele ser suficiente. Los perfiles más demandados (bilingües, con experiencia en sectores específicos) se agotan antes.' } },
] };
const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' }, { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' }, { '@type': 'ListItem', position: 3, name: 'Precio azafatas eventos', item: 'https://xpeak.es/blog/precio-azafatas-eventos-espana' }] };

export default function BlogPrecioAzafatas() {
  return (
    <>
      <Helmet>
        <title>Precio azafatas para eventos 2026: de 14,50 a 23,75 €/hora | XPEAK</title>
        <meta name="description" content="Una azafata de eventos cobra de 14,50 a 23,75 € la hora. Cuánto sale una jornada, qué marca la ley, qué incluye el precio y cómo contratar." />
        <link rel="canonical" href="https://xpeak.es/blog/precio-azafatas-eventos-espana" />
        <meta property="og:title" content="Precio azafatas eventos España 2026 | XPEAK Blog" />
        <meta property="og:description" content="Una azafata de eventos cobra de 14,50 a 23,75 € la hora. Cuánto sale una jornada, qué marca la ley, qué incluye el precio y cómo contratar." />
        <meta property="og:url" content="https://xpeak.es/blog/precio-azafatas-eventos-espana" />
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
          <BlogPrimerPaso rol="azafata" articlePath="/blog/precio-azafatas-eventos-espana" />
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#059669' }}>Staff · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">Precio de azafatas para eventos en España: guía completa 2026</h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>Cuánto cobra una azafata en ferias, congresos y eventos de empresa, de dónde sale cada cifra y cómo elegir el perfil correcto.</p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
            <BlogAnswerBox
              question="¿Cuánto cobran las azafatas en España?"
              answer={respuestaAzafatas}
            />
            <picture>
              <source srcSet="/images/blog/precio-azafatas-eventos-espana.webp" type="image/webp" />
              <img
                src="/images/blog/precio-azafatas-eventos-espana.jpg"
                alt="Azafatas de eventos en feria profesional: precio y tarifas de azafatas en España 2026"
                className="w-full rounded-xl my-6 object-cover"
                style={{ maxHeight: 320, filter: 'brightness(0.9)' }}
                loading="lazy"
                width={800}
                height={450}
              />
            </picture>
          </div>
          <FichasRealesTira roles={['azafata', 'staff', 'camarero']} titulo="Azafatas y staff que ya están en XPEAK" articlePath="/blog/precio-azafatas-eventos-espana" />
          <BlogInlineCTA role="azafata" variant="upgrade" articlePath="/blog/precio-azafatas-eventos-espana" />
          <div className="space-y-10">
            <section>
              <h2 className="text-lg font-black mb-4">Cuánto cuesta una azafata</h2>
              <PreciosOficio oficio="azafatas" />
              <p className="text-sm leading-relaxed mt-4" style={{ color: '#222' }}>Los idiomas, la coordinación del equipo y las ferias grandes suben el precio, pero no hay una cifra pública fiable de cuánto. Pide que te lo pongan aparte en el presupuesto y así comparas de verdad.</p>
            </section>
            <section>
              <h2 className="text-lg font-black mb-3">Qué incluye el precio de una azafata de eventos</h2>
              <div className="space-y-2">{['Presencia durante toda la jornada acordada','Uniforme propio (o adaptación al dress code del cliente)','Briefing previo del evento (producto, protocolo, argumentario)','Gestión de registro o acreditación de asistentes','Atención y orientación a los visitantes del stand o evento','Recogida de leads y contactos si se requiere'].map((item,i) => (<div key={i} className="flex items-start gap-3 p-3 rounded-lg" style={{ background: 'rgba(0,0,0,0.02)' }}><span className="text-xs font-black shrink-0 mt-0.5" style={{ color: '#059669' }}>✓</span><p className="text-xs" style={{ color: '#111' }}>{item}</p></div>))}</div>
            </section>
            <section>
              <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
              <div className="space-y-4">{faqStructured.mainEntity.map(f => (<div key={f.name} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}><h3 className="text-sm font-bold mb-2">{f.name}</h3><p className="text-sm leading-relaxed" style={{ color: '#222' }}>{f.acceptedAnswer.text}</p></div>))}</div>
            </section>
            
            <section className="mt-8 mb-8">
              <h2 className="text-base font-black mb-3">Contratar staff y azafatas por ciudad</h2>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Staff Madrid', href: '/contratar-staff/madrid' },
                  { label: 'Staff Barcelona', href: '/contratar-staff/barcelona' },
                  { label: 'Staff Sevilla', href: '/contratar-staff/sevilla' },
                  { label: 'Staff Valencia', href: '/contratar-staff/valencia' },
                  { label: 'Staff Málaga', href: '/contratar-staff/malaga' },
                  { label: 'Staff Ibiza', href: '/contratar-staff/ibiza' },
                ].map(c => (
                  <a key={c.href} href={c.href}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:scale-105"
                    style={{ background: 'rgba(5,150,105,0.08)', color: '#059669', border: '1px solid rgba(5,150,105,0.2)' }}>
                    {c.label}
                  </a>
                ))}
              </div>
            </section>

            <section className="mt-8">
              <h2 className="text-base font-black mb-3" style={{ color: '#111' }}>Artículos relacionados</h2>
              <div className="space-y-2">
                {[
                  { href: '/blog/staff-para-eventos', cat: 'Hub Staff', title: 'Staff para eventos: guía completa 2026' },
                ].map(link => (
                  <a key={link.href} href={link.href} className="flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}>
                    <span className="text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded shrink-0" style={{ background: 'rgba(5,150,105,0.1)', color: '#059669', border: '1px solid rgba(5,150,105,0.15)' }}>{link.cat}</span>
                    <span className="text-xs font-medium" style={{ color: '#222' }}>{link.title}</span>
                  </a>
                ))}
              </div>
            </section>
            <div className="p-6 rounded-2xl text-center" style={{ background: 'rgba(5,150,105,0.04)', border: '1px solid rgba(5,150,105,0.12)' }}>
              <p className="text-sm font-black mb-2">¿Necesitas azafatas para tu evento o feria?</p>
              <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>XPEAK conecta organizadores con staff profesional verificado en toda España. Contrato digital opcional.</p>
              <a href="/contratar-staff" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#059669,#B8941E)', color: '#000' }}>Ver staff en XPEAK →</a>
            </div>
          </div>
                  <BlogEmailCapture variant="presupuestos" intent="contratar-azafata" articlePath="/blog/precio-azafatas-eventos-espana" />
</main>
      <DJResourcesAffiliate role="azafata" />
      <BlogAuthor />
      <BlogShare />
        <BlogRelatedPosts currentSlug='/blog/precio-azafatas-eventos-espana' tag='Staff' />
        <FooterPublic />
      <BlogScrollCTA role="azafata_pro" storageKey="xpeak_scrollcta_precio_azafatas_v2" articlePath="/blog/precio-azafatas-eventos-espana" />
      </div>
    </>
  );
}
