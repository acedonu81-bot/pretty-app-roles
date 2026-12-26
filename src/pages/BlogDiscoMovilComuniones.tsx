import { Helmet } from 'react-helmet-async';
import PreciosDj from '@/components/PreciosDj';
import { discoMovilTexto, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import CtaProfesional from '@/components/CtaProfesional';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';

const PRECIOS = [
  { que: 'Disco móvil, 3 horas', precio: rangoDiscoMovil(3) },
  { que: 'Disco móvil, 4 horas', precio: rangoDiscoMovil(4) },
  { que: 'Disco móvil, 6 horas', precio: rangoDiscoMovil(6) },
  { que: 'Disco móvil anunciada para bodas, desde', precio: '250-900 €' },
];

const FAQ = [
  { q: '¿Cuánto cuesta una disco móvil para una comunión?', a: `Como orientación, ${discoMovilTexto(4)}. El humo, la pantalla o el confeti pueden ir aparte.` },
  { q: '¿Qué diferencia hay entre contratar un DJ suelto y una disco móvil para la comunión?', a: 'Un DJ suelto solo pone la música. Una disco móvil es el DJ con su equipo: altavoces, mesa de mezclas y luces. El humo o el confeti dependen de cada una. Si el local no tiene sonido propio, necesitas una disco móvil.' },
  { q: '¿Puede el DJ de disco móvil poner música para todas las edades?', a: 'Sí. Los DJs de disco móvil para comuniones están especializados en adaptarse a diferentes públicos en el mismo evento: canciones actuales para los niños, clásicos para los adultos y una selección de baile para el final de la noche. Especifica en tu solicitud las preferencias musicales al contratar.' },
  { q: '¿La disco móvil incluye montaje y desmontaje?', a: 'Lo normal es que sí, pero confírmalo en el presupuesto. Suelen llegar con una o dos horas de margen para montar y lo recogen todo al terminar. Tú solo necesitas el espacio y un enchufe cerca.' },
];

export default function BlogDiscoMovilComuniones() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Disco móvil para comuniones: precios y qué incluye en 2026',
    description: 'Guía completa para contratar una disco móvil para tu comunión en España: precios por horas, qué incluye y cómo elegir bien.',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    datePublished: '2026-05-03',
    dateModified: '2026-12-26',
    url: 'https://xpeak.es/blog/disco-movil-para-comuniones',
    mainEntityOfPage: { '@type': 'WebPage', '@id': 'https://xpeak.es/blog/disco-movil-para-comuniones' },
  };

  const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Disco móvil para comuniones: precios y qué incluye en 2026', item: 'https://xpeak.es/blog/disco-movil-para-comuniones' },
  ],
};

const faqStructured = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  return (
    <>
      <Helmet>
        <title>Disco móvil comuniones: precio y qué incluye | XPEAK</title>
        <meta name="description" content="Guía para contratar disco móvil para comuniones en España 2026: precios por horas, qué incluye el servicio y cómo elegir el DJ correcto." />
        <meta name="keywords" content="disco móvil comunión España, precio disco móvil comunión, contratar DJ comunión, disco movil comunion precio" />
        <link rel="canonical" href="https://xpeak.es/blog/disco-movil-para-comuniones" />
        <meta property="og:title" content="Disco móvil para comuniones: precios 2026" />
        <meta property="og:description" content="Guía completa: precios por horas, qué incluye y cómo elegir el DJ para tu comunión." />
        <meta property="og:url" content="https://xpeak.es/blog/disco-movil-para-comuniones" />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Disco móvil para comuniones: precios 2026" />
        <meta name="twitter:description" content="Precios por horas, qué incluye y cómo elegir el DJ para tu comunión en España." />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#8B6A00' }}>XPEAK</a>
          <a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
            style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
            Unirse
          </a>
        </nav>
        <a href="/blog" className="block px-4 sm:px-6 pb-2 max-w-5xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

        <article className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-20 sm:pb-24">
          <header className="mb-10">
            <time className="text-[0.75rem] font-bold uppercase tracking-wider" style={{ color: '#3d3d4e' }}>26 dic 2026</time>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-2 mb-4 leading-tight">
              Disco móvil para comuniones: precios y qué incluye en 2026
            </h1>
            <p className="text-base leading-relaxed" style={{ color: '#222' }}>
              La disco móvil convierte el baile de la comunión en un momento que todos recuerdan. Aquí tienes todo lo que necesitas saber antes de contratar.
            </p>
            {/* 25 nov 2026: esta guía posiciona 7-8 en "discomóvil para comunión"; enlaza a la página con DJs reales de Madrid y su precio. */}
            <p className="text-sm leading-relaxed mt-3" style={{ color: '#222' }}>
              ¿Es en Madrid? Mira los <a href="/comunion/contratar-dj" style={{ color: '#8B6A00', fontWeight: 700 }}>DJs y discomóviles para comuniones en Madrid</a> con su precio por hora.
            </p>
          </header>

          <section className="mb-10">
            <h2 className="text-lg font-black mb-4">Precio por horas</h2>
            <PreciosDj filas={PRECIOS} fuentes={['disco', 'anuncios']} />
          </section>

          <section className="mb-10">
            <h2 className="text-lg font-black mb-4">Qué suele incluir una disco móvil</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { item: 'DJ profesional', desc: 'Con experiencia en eventos familiares y para todos los públicos' },
                { item: 'Equipo de sonido', desc: 'Altavoces activos profesionales, subwoofer y mesa de mezclas' },
                { item: 'Iluminación de colores', desc: 'Focos LED, strobo y efectos de luz programados' },
                { item: 'Montaje y desmontaje', desc: '1-2h antes del evento para instalar, recogida al terminar' },
                { item: 'Repertorio adaptable', desc: 'Música para niños, adultos y baile mixto' },
                { item: 'Seguro de responsabilidad', desc: 'No lo tienen todas: pregunta si está al día' },
              ].map(item => (
                <div key={item.item} className="p-3 rounded-lg" style={{ background: 'rgba(212,175,55,0.04)', border: '1px solid rgba(212,175,55,0.1)' }}>
                  <p className="text-xs font-bold" style={{ color: '#8B6A00' }}>{item.item}</p>
                  <p className="text-xs mt-0.5" style={{ color: '#222' }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-10">
            <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
            <div className="space-y-4">
              {FAQ.map(f => (
                <div key={f.q} className="p-4 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}>
                  <p className="text-sm font-bold mb-2">{f.q}</p>
                  <p className="text-sm leading-relaxed" style={{ color: '#222' }}>{f.a}</p>
                </div>
              ))}
            </div>
          </section>

          
            <section className="mt-8">
              <h2 className="text-base font-black mb-3" style={{ color: '#111' }}>Artículos relacionados</h2>
              <div className="space-y-2">
                {[
                  { href: '/blog/comuniones-guia-completa', cat: 'Hub Comuniones', title: 'Comuniones en España: guía completa 2026' },
                  { href: '/blog/dj-para-eventos', cat: 'Hub DJ', title: 'DJ para eventos: guía completa de precios 2026' },
                ].map(link => (
                  <a key={link.href} href={link.href} className="flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}>
                    <span className="text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded shrink-0" style={{ background: 'rgba(212,175,55,0.1)', color: '#8B6A00', border: '1px solid rgba(212,175,55,0.15)' }}>{link.cat}</span>
                    <span className="text-xs font-medium" style={{ color: '#222' }}>{link.title}</span>
                  </a>
                ))}
              </div>
            </section>
            <div className="p-6 rounded-2xl text-center" style={{ background: 'rgba(212,175,55,0.05)', border: '1px solid rgba(212,175,55,0.15)' }}>
            <p className="text-sm font-black mb-1">Encuentra disco móvil para tu comunión</p>
            <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>DJs con equipo completo verificados. En Madrid, con su <a href="/comunion/contratar-dj" style={{ color: '#8B6A00', fontWeight: 700 }}>precio para comuniones</a>.</p>
            <a href="/contratar-disco-movil" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-black transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              Ver disco móvil →
            </a>
          </div>
          <BlogAuthor />
          <BlogShare />
        </article>
          <BlogEmailCapture variant="presupuestos" intent="contratar-dj" articlePath="/blog/disco-movil-para-comuniones" />
      <BlogRelatedPosts currentSlug='/blog/disco-movil-para-comuniones' tag='DJ' />
        <CtaProfesional slug="disco-movil" origen="blog" />
        <FooterPublic />
      <BlogScrollCTA role="dj" storageKey="xpeak_scrollcta_disco_movil_comuniones" articlePath="/blog/disco-movil-para-comuniones" />
      </div>
    </>
  );
}
