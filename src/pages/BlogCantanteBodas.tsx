import { Helmet } from 'react-helmet-async';
import { Zap, TrendingUp, Star } from 'lucide-react';
import PreciosDj from '@/components/PreciosDj';
import { EN_VIVO } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogInlineCTA from '@/components/BlogInlineCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';

const FAQ = [
  { q: '¿Cuánto cuesta un cantante para una boda?', a: `Un solista cuesta ${EN_VIVO.solista}, un dúo acústico ${EN_VIVO.duo} y una banda de versiones completa ${EN_VIVO.banda}, según la guía de Musiqua (septiembre de 2026). Puedes poner cantante en la ceremonia y DJ para el baile.` },
  { q: '¿Es mejor un cantante o un DJ para la pista de baile?', a: `Para el baile, el DJ es más práctico: pone de todo, no descansa y sale por ${rangoHoras(6)} las 6 horas, según las tarifas de XPEAK. Una banda de versiones da más espectáculo y va de ${EN_VIVO.banda}, según Musiqua.` },
  { q: '¿Los cantantes de bodas aceptan peticiones de canciones?', a: 'Casi siempre, dentro de su repertorio. Pide la lista antes y elige los temas importantes: la entrada, los anillos y la salida. Si quieres una canción que no canta, pregunta si la prepara y si cobra por ello.' },
  { q: '¿Qué equipo necesita un cantante para una boda?', a: 'Un solista necesita micrófono, sistema de PA (altavoces) y monitor de escenario. Algunos lo llevan incluido; otros requieren que el local lo provea. Siempre hay que confirmarlo en el contrato.' },
];

export default function BlogCantanteBodas() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Cantante para bodas: precio y cómo contratar en España (2027)',
    description: 'Cuánto cuesta un cantante para una boda: solista, dúo, trío o banda, con la fuente de cada precio, y cuándo te conviene más un DJ para el baile.',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    datePublished: '2026-05-23',
    dateModified: '2026-12-27',
    url: 'https://xpeak.es/blog/cantante-para-bodas-precio',
    mainEntityOfPage: { '@type': 'WebPage', '@id': 'https://xpeak.es/blog/cantante-para-bodas-precio' },
  };
  const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Cantante para bodas: precio y cómo contratar en España (2027)', item: 'https://xpeak.es/blog/cantante-para-bodas-precio' },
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
        <title>Cantante para bodas: precio en España 2027 | XPEAK</title>
        <meta name="description" content="Cuánto cuesta un cantante para una boda: solista, dúo, trío o banda, con la fuente de cada precio, y cuándo te conviene más un DJ para el baile." />
        <meta name="keywords" content="cantante para bodas precio, contratar cantante boda España, música en vivo boda precio, solista boda precio 2027" />
        <link rel="canonical" href="https://xpeak.es/blog/cantante-para-bodas-precio" />
        <meta property="og:title" content="Cantante para bodas: precio y cómo contratar en España 2027" />
        <meta property="og:description" content="Cuánto cuesta un cantante para una boda: solista, dúo, trío o banda, con la fuente de cada precio, y cuándo te conviene más un DJ para el baile." />
        <meta property="og:url" content="https://xpeak.es/blog/cantante-para-bodas-precio" />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#DB2777' }}>XPEAK</a>
          <a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
            style={{ background: 'linear-gradient(90deg,#DB2777,#B8941E)', color: '#000' }}>
            Unirse
          </a>
        </nav>

        <a href="/blog" className="block px-4 sm:px-6 pb-2 max-w-5xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
        <article className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-20 sm:pb-24">

          <p className="text-xs mb-6 font-bold" style={{ color: '#666' }}>
            <a href="/" className="hover:text-[#8A6D0F] transition-colors">XPEAK</a> › <a href="/blog" className="hover:text-[#8A6D0F] transition-colors">Blog</a> › <span>Cantante para bodas</span>
          </p>

          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={14} style={{ color: '#DB2777' }} />
            <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#DB2777' }}>Blog · Música para bodas</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight mb-4 leading-tight">
            Cantante para bodas: precio y cómo contratar en España (2027)
          </h1>
          <p className="text-sm mb-8" style={{ color: '#555' }}>XPEAK · 27 de diciembre de 2026 · 4 min de lectura</p>

          <p className="text-base leading-relaxed mb-6" style={{ color: '#222' }}>
            Un cantante bien elegido puede transformar la ceremonia o el cóctel en algo único. Pero los precios varían enormemente según el formato: desde un solista con piano hasta una banda completa de 6 músicos. Aquí tienes lo que cuesta cada formato y cuándo encaja.
          </p>

          <div className="p-4 rounded-xl mb-8" style={{ background: 'rgba(219,39,119,0.06)', border: '1px solid rgba(219,39,119,0.15)' }}>
            <p className="text-sm font-bold mb-1" style={{ color: '#DB2777' }}>Resumen rápido</p>
            <p className="text-sm leading-relaxed" style={{ color: '#333' }}>
              Un solista cuesta <strong style={{ color: '#111' }}>{EN_VIVO.solista}</strong> y una banda de versiones, <strong style={{ color: '#111' }}>{EN_VIVO.banda}</strong>.
              Una mezcla que funciona: cantante en la ceremonia y DJ para el baile.
            </p>
          </div>

          <h2 className="text-xl font-black mb-4">Cuánto cuesta cada formato</h2>
          <div className="mb-10">
            <PreciosDj
              filas={[
                { que: 'Solista, voz con guitarra, piano o bases', precio: EN_VIVO.solista },
                { que: 'Dúo acústico', precio: EN_VIVO.duo },
                { que: 'Trío o cuarteto', precio: EN_VIVO.trio },
                { que: 'Banda de versiones, cinco o más músicos', precio: EN_VIVO.banda },
                { que: 'Solo el DJ para el baile, 6 horas', precio: rangoHoras(6) },
              ]}
              fuentes={['vivo', 'xpeak']}
            />
          </div>

          <BlogInlineCTA role="general" variant="upgrade" articlePath="/blog/cantante-para-bodas-precio" />

          <h2 className="text-xl font-black mb-4">¿En qué momento de la boda actúa el cantante?</h2>
          <ul className="space-y-3 mb-10">
            {[
              { label: 'Ceremonia civil o religiosa', text: 'El momento más emotivo. Un solista con voz y guitarra o piano es el formato más popular. Suele durar 30-60 minutos (entrada, firma, salida).' },
              { label: 'Cóctel de bienvenida', text: 'Música ambiental mientras los invitados esperan y felicitan a los novios. Duración habitual: 60-90 minutos. Jazz, soul o pop acústico son los géneros más demandados.' },
              { label: 'Banquete y pista de baile', text: 'Para animar la pista se necesita una banda completa o DJ. Un solista puede actuar durante los primeros platos como transición entre el cóctel y el baile.' },
            ].map(item => (
              <li key={item.label} className="flex gap-3">
                <Star size={13} className="flex-shrink-0 mt-0.5" style={{ color: '#DB2777' }} />
                <div>
                  <span className="text-xs font-bold">{item.label}: </span>
                  <span className="text-xs" style={{ color: '#222' }}>{item.text}</span>
                </div>
              </li>
            ))}
          </ul>

          <h2 className="text-xl font-black mb-5">Preguntas frecuentes</h2>
          <div className="space-y-4 mb-12">
            {FAQ.map(faq => (
              <div key={faq.q} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.07)' }}>
                <p className="text-sm font-bold mb-2">{faq.q}</p>
                <p className="text-sm leading-relaxed" style={{ color: '#444' }}>{faq.a}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl overflow-hidden mb-2" style={{ border: '1px solid rgba(219,39,119,0.2)' }}>
            <div className="p-8" style={{ background: 'linear-gradient(135deg,#0e0e14 0%,#181410 100%)', color: '#fff', borderBottom: '1px solid rgba(219,39,119,0.15)' }}>
              <span className="text-[0.75rem] font-black uppercase tracking-widest px-2.5 py-1 rounded-full mb-3 inline-block"
                style={{ background: 'rgba(219,39,119,0.12)', color: '#DB2777', border: '1px solid rgba(219,39,119,0.25)' }}>
                ¿Organizas una boda?
              </span>
              <h2 className="text-xl font-black mb-2 leading-snug">Encuentra cantantes y músicos para tu boda en XPEAK</h2>
              <p className="text-base mb-5 leading-relaxed" style={{ color: 'rgba(255,255,255,0.6)' }}>
                Directorio de profesionales verificados con tarifas públicas. Filtra por formato, ciudad y disponibilidad.
              </p>
              <a href="/auth?mode=register&role=empresario"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black text-sm transition-all hover:scale-105"
                style={{ background: 'linear-gradient(90deg,#DB2777,#B8941E)', color: '#000' }}>
                <Zap size={15} /> Ver músicos disponibles
              </a>
            </div>
            <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4" style={{ background: 'rgba(0,0,0,0.02)' }}>
              <div>
                <p className="text-sm font-black mb-0.5">¿Eres cantante o músico?</p>
                <p className="text-xs" style={{ color: '#333' }}>Crea tu perfil y empieza a recibir solicitudes de boda</p>
              </div>
              <a href="/auth?mode=register"
                className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs transition-all hover:scale-105"
                style={{ background: 'rgba(219,39,119,0.1)', color: '#DB2777', border: '1px solid rgba(219,39,119,0.25)', whiteSpace: 'nowrap' }}>
                Crear perfil →
              </a>
            </div>
          </div>

          <div className="mt-10 mb-10">
            <h2 className="text-lg font-black mb-4">Contratar DJ y músicos por ciudad</h2>
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'DJ bodas Madrid', href: '/contratar-dj/madrid' },
                { label: 'DJ bodas Barcelona', href: '/contratar-dj/barcelona' },
                { label: 'DJ bodas Sevilla', href: '/contratar-dj/sevilla' },
                { label: 'DJ bodas Valencia', href: '/contratar-dj/valencia' },
                { label: 'DJ bodas Málaga', href: '/contratar-dj/malaga' },
                { label: 'DJ bodas Ibiza', href: '/contratar-dj/ibiza' },
              ].map(c => (
                <a key={c.href} href={c.href}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:scale-105"
                  style={{ background: 'rgba(219,39,119,0.08)', color: '#DB2777', border: '1px solid rgba(219,39,119,0.2)' }}>
                  {c.label}
                </a>
              ))}
            </div>
          </div>

          <div className="mt-12">
            <h2 className="text-lg font-black mb-5" style={{ color: '#111' }}>Artículos relacionados</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { href: '/blog/profesionales-bodas', tag: 'Hub Bodas', title: 'Profesionales para bodas: guía completa 2027', desc: 'DJ, fotógrafo, catering y más. Todo lo que necesitas para tu boda.' },
                { href: '/blog/musica-en-vivo-para-bodas', tag: 'Bodas', title: 'Música en vivo para bodas: guía 2027', desc: 'Grupos, solistas, tríos y cuartetos. Cuánto cuesta cada formato.' },
                { href: '/blog/saxofonista-para-bodas-precio', tag: 'Bodas', title: 'Saxofonista para bodas: precio 2027', desc: 'Qué aporta el saxo y cuánto cuesta en boda.' },
                { href: '/blog/musica-para-bodas-guia', tag: 'Bodas', title: 'DJ vs banda en directo: ¿qué elegir?', desc: 'Comparativa completa para la pista de baile de tu boda.' },
              ].map(p => (
                <a key={p.href} href={p.href}
                  className="block p-5 rounded-2xl transition-all hover:scale-[1.02]"
                  style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.08)' }}>
                  <span className="inline-block text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded mb-2"
                    style={{ background: 'rgba(219,39,119,0.1)', color: '#DB2777', border: '1px solid rgba(219,39,119,0.18)' }}>{p.tag}</span>
                  <p className="text-sm font-black leading-snug mb-1">{p.title}</p>
                  <p className="text-sm leading-relaxed" style={{ color: '#333' }}>{p.desc}</p>
                </a>
              ))}
            </div>
          </div>
          <BlogAuthor />
          <BlogShare />
        </article>
          <BlogEmailCapture variant="presupuestos" intent="contratar-musico" articlePath="/blog/cantante-para-bodas-precio" />
        <BlogRelatedPosts currentSlug='/blog/cantante-para-bodas-precio' tag='Bodas' />
        <FooterPublic />
        <BlogScrollCTA role="general" storageKey="xpeak_scrollcta_cantante_bodas" articlePath="/blog/cantante-para-bodas-precio" />
      </div>
    </>
  );
}
