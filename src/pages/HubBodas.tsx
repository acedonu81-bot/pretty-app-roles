import { Helmet } from 'react-helmet-async';
import PreciosDj from '@/components/PreciosDj';
import { BODA_TOTAL, EN_VIVO, rangoDiscoMovil, soloDjTexto } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogAuthor from '@/components/BlogAuthor';

const ARTICLES = [
  { href: '/boda/contratar-dj', tag: 'Música', title: 'DJ para bodas: contratar DJ para tu boda', desc: 'Compara DJs con experiencia en bodas, mira precios y pide propuestas.' },
  { href: '/blog/cuanto-cuesta-una-boda-en-espana', tag: 'Presupuesto', title: 'Cuánto cuesta una boda en España 2027', desc: 'La media en España, cuánto vale la música y cómo gastar menos.' },
  { href: '/blog/musica-para-bodas-guia', tag: 'Música', title: 'Música para bodas: DJ, banda o playlist 2027', desc: 'Comparativa DJ vs banda en directo vs lista propia. Precios y cuándo elegir cada opción.' },
  { href: '/blog/dj-boda-civil-precio-canciones', tag: 'Música', title: 'DJ boda civil: precio y canciones 2027', desc: 'Cuánto cuesta el DJ y qué música poner en la entrada, firma, cóctel y pista.' },
  { href: '/blog/fotografo-boda', tag: 'Fotografía', title: 'Contratar fotógrafo de bodas: guía y precios', desc: 'Precios reales por ciudad. Qué incluye y cómo elegir el fotógrafo perfecto.' },
  { href: '/blog/videografo-bodas-precio', tag: 'Fotografía', title: 'Videógrafo bodas: precio y qué incluye 2027', desc: 'Cuánto cuesta un videógrafo. Precios por paquete y diferencias con el fotógrafo.' },
  { href: '/blog/maquillaje-nupcial-precio-guia', tag: 'Imagen', title: 'Maquillaje nupcial: precios y cómo elegir 2027', desc: 'Guía de precios de maquillaje para novias. Qué incluye y cómo no equivocarte.' },
  { href: '/blog/cuanto-cobra-un-camarero-de-eventos', tag: 'Camareros', title: 'Cuánto cobra un camarero de eventos 2027', desc: 'Precios reales para bodas, eventos de empresa y fiestas privadas.' },
  { href: '/blog/cuantos-camareros-necesito-para-mi-boda', tag: 'Camareros', title: 'Cuántos camareros necesito para mi boda', desc: 'Tabla de ratios por número de invitados y formato de servicio.' },
  { href: '/blog/catering-boda-precio-por-persona', tag: 'Catering', title: 'Catering boda: precio por persona 2027', desc: 'Cuánto cuesta el catering de una boda. Precios por formato y qué incluye.' },
  { href: '/blog/saxofonista-para-bodas-precio', tag: 'Música', title: 'Saxofonista para bodas: precio 2027', desc: 'Cuánto cuesta un saxofonista. Precios por ceremonia, cóctel y pista.' },
  { href: '/blog/cantante-para-bodas-precio', tag: 'Música', title: 'Cantante para bodas: precio en España 2027', desc: 'Precios por formato: solista, dúo acústico, trío jazz o banda completa.' },
  { href: '/blog/musica-en-vivo-para-bodas', tag: 'Música', title: 'Música en vivo para bodas: precios 2027', desc: 'Solistas, bandas, jazz y cuartetos. Cuánto cuesta cada formato.' },
  { href: '/blog/maestro-de-ceremonias-boda-precio-guia', tag: 'Ceremonia', title: 'Maestro de ceremonias: precio y guía 2027', desc: 'Qué hace un MC, cuánto cobra y cómo elegirlo para tu boda.' },
  { href: '/blog/wedding-planner-precio-espana', tag: 'Organización', title: 'Wedding Planner: precio en España 2027', desc: 'Cuánto cobra un wedding planner. Coordinador del día vs planificación integral.' },
  { href: '/blog/tendencias-bodas', tag: 'Tendencias', title: 'Tendencias de bodas 2027', desc: 'Lo que más buscan las parejas, cuánto cuesta y las fechas clave del año.' },
  { href: '/blog/10-errores-contratar-dj-boda', tag: 'Guía', title: '10 errores al contratar DJ para tu boda', desc: 'Los errores más frecuentes y cómo evitarlos antes de firmar.' },
];

const FAQ = [
  { q: '¿Cuánto cuesta una boda en España en 2027?', a: `De media, ${BODA_TOTAL.media}, según una encuesta de Raisin de 2026 a 1.500 personas. Lo más caro es el catering, con ${BODA_TOTAL.catering} de media.` },
  { q: '¿Qué profesionales necesito para mi boda?', a: 'Los básicos son: catering (o restaurante), DJ o música en directo, fotógrafo y personal de sala (camareros). Opcionales pero recomendados: videógrafo, maquilladora para la novia, maestro de ceremonias y wedding planner para coordinación.' },
  { q: '¿Cuándo contratar a los proveedores de la boda?', a: 'El catering y la finca: 12-18 meses antes. DJ y fotógrafo: 8-12 meses. Maquilladora y videógrafo: 6 meses. Personal de sala: 1-3 meses. Con XPEAK puedes hacer reservas Flash con menos de 1 semana de antelación para perfiles específicos.' },
  { q: '¿Es mejor DJ o banda en directo para la boda?', a: `Un DJ sirve para toda la noche, ocupa poco y pone de todo. ${soloDjTexto(6)}. Una banda de versiones da más espectáculo, pero va de ${EN_VIVO.banda}, según Musiqua. Puedes juntar las dos cosas: música en directo en el cóctel y DJ para el baile.` },
];

const article = { '@context': 'https://schema.org', '@type': 'Article', headline: 'Guía completa para organizar tu boda: profesionales y precios (2027)', description: 'Guías para contratar DJ, música en directo, fotógrafo, camareros, catering y maquillaje para tu boda, con lo que cuesta la música y qué preguntar.', datePublished: '2026-05-27', dateModified: '2026-12-27', author: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' }, publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } }, image: 'https://xpeak.es/og-image.jpg', url: 'https://xpeak.es/blog/profesionales-bodas' };
const faqSchema = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' }, { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' }, { '@type': 'ListItem', position: 3, name: 'Profesionales para bodas', item: 'https://xpeak.es/blog/profesionales-bodas' }] };

const TAG_COLOR: Record<string, string> = { Presupuesto: '#DB2777', Música: '#a78bfa', Fotografía: '#818cf8', Imagen: '#f472b6', Camareros: '#60a5fa', Catering: '#fbbf24', Ceremonia: '#34d399', Organización: '#DB2777', Tendencias: '#f472b6', Guía: '#DB2777' };

export default function HubBodas() {
  return (
    <>
      <Helmet>
        <title>Profesionales para bodas España: guía 2027 | XPEAK</title>
        <meta name="description" content="Guías para contratar DJ, música en directo, fotógrafo, camareros, catering y maquillaje para tu boda, con lo que cuesta la música y qué preguntar." />
        <link rel="canonical" href="https://xpeak.es/blog/profesionales-bodas" />
        <meta property="og:title" content="Profesionales para bodas España: guía completa 2027 | XPEAK" />
        <meta property="og:description" content="Guías para contratar DJ, música en directo, fotógrafo, camareros, catering y maquillaje para tu boda, con lo que cuesta la música y qué preguntar." />
        <meta property="og:url" content="https://xpeak.es/blog/profesionales-bodas" />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#DB2777' }}>XPEAK</a>
          <div className="flex items-center gap-3">
            <a href="/blog" className="text-xs font-bold hidden sm:block" style={{ color: '#3d3d4e' }}>Blog</a>
            <a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#DB2777,#B8941E)', color: '#000' }}>Unirse</a>
          </div>
        </nav>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6 transition-opacity hover:opacity-70" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#DB2777' }}>Bodas · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">Guía completa para organizar tu boda: profesionales y precios (2027)</h1>
            <p className="text-sm leading-relaxed" style={{ color: '#3d3d4e' }}>Todas nuestras guías de boda en un solo sitio: música, foto, comida y personal. Empieza por la que más te preocupe.</p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
          </div>

          <div className="space-y-10">
            <section>
              <p className="text-sm leading-relaxed mb-4" style={{ color: '#222' }}>
                Una boda son muchas decisiones seguidas. Aquí tienes una guía para cada una y qué preguntar antes de decir que sí.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">Guías por profesional y partida</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ARTICLES.map(a => (
                  <a key={a.href} href={a.href} data-articulo className="block p-4 rounded-xl transition-all hover:scale-[1.02]" style={{ background: 'rgba(0,0,0,0.025)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}>
                    <span className="inline-block text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded mb-2" style={{ background: 'rgba(219,39,119,0.1)', color: TAG_COLOR[a.tag] || '#DB2777', border: `1px solid ${TAG_COLOR[a.tag] || '#DB2777'}22` }}>{a.tag}</span>
                    <p data-articulo-titulo className="text-sm font-black leading-snug mb-1">{a.title}</p>
                    <p className="text-xs leading-relaxed" style={{ color: '#333' }}>{a.desc}</p>
                  </a>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">Cuánto cuesta la música de una boda</h2>
              <PreciosDj
                filas={[
                  { que: 'Solo el DJ, 6 horas de fiesta', precio: rangoHoras(6) },
                  { que: 'Disco móvil, el DJ con su equipo, 6 horas', precio: rangoDiscoMovil(6) },
                  { que: 'Solista para la ceremonia', precio: EN_VIVO.solista },
                  { que: 'Dúo acústico', precio: EN_VIVO.duo },
                  { que: 'Banda de versiones, cinco o más músicos', precio: EN_VIVO.banda },
                ]}
                fuentes={['xpeak', 'disco', 'vivo']}
              />
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
              <div className="space-y-4">
                {FAQ.map(f => (
                  <div key={f.q} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}>
                    <p className="text-sm font-bold mb-2">{f.q}</p>
                    <p className="text-xs leading-relaxed" style={{ color: '#222' }}>{f.a}</p>
                  </div>
                ))}
              </div>
            </section>

            <div className="p-6 rounded-2xl text-center" style={{ background: 'rgba(219,39,119,0.04)', border: '1px solid rgba(219,39,119,0.12)' }}>
              <p className="text-sm font-black mb-2">¿Organizas una boda?</p>
              <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>En XPEAK encuentras DJs, fotógrafos, camareros y maquilladoras verificados para bodas en toda España. Flash Booking para urgencias.</p>
              <a href="/bodas" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#DB2777,#B8941E)', color: '#000' }}>Ver profesionales para bodas →</a>
            </div>
            <BlogAuthor />
          </div>
        </main>
        <BlogRelatedPosts currentSlug='/blog/profesionales-bodas' tag='Bodas' />
        <FooterPublic />
      </div>
    </>
  );
}
