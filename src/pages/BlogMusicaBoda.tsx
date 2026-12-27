import { Helmet } from 'react-helmet-async';
import { EN_VIVO, rangoDiscoMovil, soloDjTexto } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';
import PreciosDj from '@/components/PreciosDj';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogInlineCTA from '@/components/BlogInlineCTA';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogAnswerBox from '@/components/BlogAnswerBox';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';

const article = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'Música para bodas: DJ, banda en directo o lista de reproducción, guía 2026',
  description: 'DJ, banda, cuarteto o lista de Spotify para tu boda: qué cuesta cada opción, con su fuente, ventajas, pegas y cuándo elegir cada una.',
  datePublished: '2026-05-03',
  dateModified: '2026-12-27',
  author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
  publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } },
  image: 'https://xpeak.es/og-image.jpg',
  url: 'https://xpeak.es/blog/musica-para-bodas-guia',
};

const faqStructured = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    { '@type': 'Question', name: '¿Qué es mejor para una boda, DJ o banda en directo?', acceptedAnswer: { '@type': 'Answer', text: `Un DJ pone de todo, ocupa poco y aguanta toda la noche. ${soloDjTexto(6)}. Una banda da más espectáculo, pero pide más sitio y va de ${EN_VIVO.banda}, según Musiqua. También puedes juntar las dos cosas: música en directo en el cóctel y DJ para el baile.` } },
    { '@type': 'Question', name: '¿Qué música se pone en la ceremonia civil?', acceptedAnswer: { '@type': 'Answer', text: 'En ceremonias civiles puedes elegir cualquier música, no hay restricciones religiosas. Las opciones más elegidas: entrada de la novia (instrumentales: Canon in D, A Thousand Years, La vie en rose), firma del acta (música de fondo suave) y salida de la pareja (algo más animado).' } },
    { '@type': 'Question', name: '¿Cuándo empieza a tocar el DJ en una boda?', acceptedAnswer: { '@type': 'Answer', text: 'El DJ suele arrancar con música de fondo durante el cóctel de bienvenida (sin volumen alto), luego transita a música más animada durante la cena y abre la pista de baile después del vals. La pista de baile suele durar 3-4 horas.' } },
    { '@type': 'Question', name: '¿Puedo dar una lista de canciones al DJ de mi boda?', acceptedAnswer: { '@type': 'Answer', text: 'Sí, y es muy recomendable. Prepara: una lista de canciones que sí quieres (peticiones), una lista negra de canciones que bajo ningún concepto quieres escuchar, y algunas canciones especiales para momentos concretos (entrada, vals, final de noche). Un buen DJ las integrará de forma natural.' } },
  ],
};

const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Música para bodas', item: 'https://xpeak.es/blog/musica-para-bodas-guia' },
  ],
};

const COMPARATIVA = [
  {
    opcion: 'DJ de bodas',
    precio: `${rangoHoras(6)}, 6 horas`,
    ventajas: ['Versatilidad musical total', 'Ocupa poco espacio', 'Gestión de peticiones en directo', 'Puede traer el equipo', 'Cubre toda la noche'],
    desventajas: ['Menos espectacular visualmente', 'Depende de grabaciones'],
    ideal: 'La mayoría de bodas, especialmente si quieres variedad musical',
  },
  {
    opcion: 'Banda en directo',
    precio: EN_VIVO.banda,
    ventajas: ['Impacto visual y emocional', 'Toque exclusivo y memorable', 'Interacción con los invitados', 'Perfecta para bodas de lujo'],
    desventajas: ['Coste elevado', 'Necesita espacio y camerino', 'Repertorio limitado', 'Descansos entre actuaciones'],
    ideal: 'Bodas con sitio para un escenario y presupuesto alto',
  },
  {
    opcion: 'Cuarteto / Trío',
    precio: EN_VIVO.trio,
    ventajas: ['Elegante para ceremonia y cóctel', 'Más asequible que banda completa', 'Repertorio clásico y pop versiones'],
    desventajas: ['Limitado para pista de baile', 'Suele complementar, no reemplazar al DJ'],
    ideal: 'Ceremonia, cocktail o entrada de la novia',
  },
  {
    opcion: 'Spotify / Lista propia',
    precio: 'Lo que cueste tu suscripción',
    ventajas: ['Control total del repertorio', 'Sin coste de artista', 'Simple'],
    desventajas: ['Sin gestión en vivo', 'Problemas técnicos frecuentes', 'Sin lectura del ambiente', 'Nada especial'],
    ideal: 'Solo para bodas muy íntimas o con presupuesto extremadamente ajustado',
  },
];

export default function BlogMusicaBoda() {
  return (
    <>
      <Helmet>
        <title>Música para bodas: DJ, banda o playlist 2026 | XPEAK</title>
        <meta name="description" content="DJ, banda, cuarteto o lista de Spotify para tu boda: qué cuesta cada opción, con su fuente, ventajas, pegas y cuándo elegir cada una." />
        <link rel="canonical" href="https://xpeak.es/blog/musica-para-bodas-guia" />
        <meta property="og:title" content="Música para bodas: guía completa 2026 | XPEAK Blog" />
        <meta property="og:description" content="DJ, banda, cuarteto o lista de Spotify para tu boda: qué cuesta cada opción, con su fuente, ventajas, pegas y cuándo elegir cada una." />
        <meta property="og:url" content="https://xpeak.es/blog/musica-para-bodas-guia" />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Música para bodas: DJ vs banda 2026 | XPEAK Blog" />
        <meta name="twitter:description" content="DJ, banda, cuarteto o lista de Spotify para tu boda: qué cuesta cada opción, con su fuente, ventajas, pegas y cuándo elegir cada una." />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#8B6A00' }}>XPEAK</a>
          <div className="flex items-center gap-3">
            <a href="/blog" className="text-xs font-bold hidden sm:block" style={{ color: '#3d3d4e' }}>Blog</a>
            <a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              Unirse
            </a>
          </div>
        </nav>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6 transition-opacity hover:opacity-70" style={{ color: '#3d3d4e' }}>
            ← Todos los artículos
          </a>

          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#8B6A00' }}>Bodas · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">
              Música para bodas: DJ, banda en directo o lista de reproducción, guía 2026
            </h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>
              La música es lo que hace bailar a tus invitados a las 3 de la mañana. Te comparamos las cuatro opciones, con su precio y cuándo elegir cada una.
            </p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
            <BlogAnswerBox
              question="¿Qué música poner en una boda?"
              answer="Una boda tiene cuatro momentos musicales: ceremonia (música clásica o acústica), cóctel (jazz o lounge suave), cena (ambiente discreto de fondo) y baile (pop, latino o el género favorito de los novios). Puedes resolver los cuatro con un DJ, o poner música en directo al principio y DJ para el baile."
            />
            <picture>
              <source srcSet="/images/blog/musica-para-bodas-dj-banda.webp" type="image/webp" />
              <img
                src="/images/blog/musica-para-bodas-dj-banda.jpg"
                alt="Público en evento de música en directo: guía de música para bodas: DJ vs banda 2026"
                className="w-full rounded-xl my-6 object-cover"
                style={{ maxHeight: 320, filter: 'brightness(0.85)' }}
                loading="lazy"
                width={800}
                height={450}
              />
            </picture>
          </div>

          <BlogEmailCapture variant="presupuestos" intent="contratar-dj" articlePath="/blog/musica-para-bodas-guia" />
          <BlogInlineCTA role="dj" variant="upgrade" articlePath="/blog/musica-para-bodas-guia" />

          <div className="space-y-10">
            <section>
              <h2 className="text-lg font-black mb-4">Comparativa completa de opciones</h2>
              <div className="space-y-4">
                {COMPARATIVA.map(op => (
                  <div key={op.opcion} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.025)', border: '1px solid rgba(0,0,0,0.06)' }}>
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-sm font-black">{op.opcion}</h3>
                      <span className="text-xs font-bold" style={{ color: '#8B6A00' }}>{op.precio}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                      <div>
                        <p className="text-[0.75rem] font-bold uppercase tracking-wider mb-1.5" style={{ color: '#22c55e' }}>Ventajas</p>
                        <ul className="space-y-1">
                          {op.ventajas.map(v => <li key={v} className="text-xs flex items-start gap-1.5" style={{ color: '#222' }}><span style={{ color: '#22c55e' }}>+</span>{v}</li>)}
                        </ul>
                      </div>
                      <div>
                        <p className="text-[0.75rem] font-bold uppercase tracking-wider mb-1.5" style={{ color: '#ff5f56' }}>Desventajas</p>
                        <ul className="space-y-1">
                          {op.desventajas.map(d => <li key={d} className="text-xs flex items-start gap-1.5" style={{ color: '#222' }}><span style={{ color: '#ff5f56' }}>−</span>{d}</li>)}
                        </ul>
                      </div>
                    </div>
                    <p className="text-[0.75rem] px-3 py-2 rounded-lg" style={{ background: 'rgba(212,175,55,0.06)', color: '#8B6A00', border: '1px solid rgba(212,175,55,0.1)' }}>
                      <strong>Ideal para:</strong> {op.ideal}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <PreciosDj
                  filas={[
                    { que: 'Solo el DJ, 6 horas de fiesta', precio: rangoHoras(6) },
                    { que: 'Disco móvil, el DJ con su equipo, 6 horas', precio: rangoDiscoMovil(6) },
                    { que: 'Solista', precio: EN_VIVO.solista },
                    { que: 'Dúo acústico', precio: EN_VIVO.duo },
                    { que: 'Trío o cuarteto', precio: EN_VIVO.trio },
                    { que: 'Banda de versiones', precio: EN_VIVO.banda },
                  ]}
                  fuentes={['xpeak', 'disco', 'vivo']}
                />
              </div>
            </section>

            <section>
              <h2 className="text-lg font-black mb-3">La combinación perfecta: DJ + cuarteto</h2>
              <p className="text-base leading-relaxed mb-3" style={{ color: '#222' }}>
                Si te llega el presupuesto, queda muy bien juntar un cuarteto de cuerda para la ceremonia y el cóctel (música clásica o versiones instrumentales de pop) y un DJ para la cena y pista de baile.
                Para saber cuánto presupuestar, consulta{' '}
                <a href="/blog/cuanto-cobra-un-dj-en-espana" style={{ color: '#8B6A00' }}>cuánto cobra un DJ en España</a>{' '}
                o usa la <a href="/blog/cuanto-cobra-un-dj-en-espana#calculadora" style={{ color: '#8B6A00' }}>calculadora de tarifa DJ</a>.
                Antes de contratar, infórmate sobre{' '}
                <a href="/blog/contrato-dj-que-debe-incluir" style={{ color: '#8B6A00' }}>qué debe incluir un contrato de DJ</a>{' '}
                y descarga la{' '}
                <a href="/plantilla-contrato-dj" style={{ color: '#8B6A00' }}>plantilla</a>.
              </p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { momento: 'Ceremonia', musica: 'Cuarteto o cuerdas', nota: 'Instrumental, clásico o pop versión' },
                  { momento: 'Cóctel', musica: 'Cuarteto + DJ fondo', nota: 'Transición suave' },
                  { momento: 'Cena + Baile', musica: 'DJ completo', nota: 'De ambiente a full energy' },
                ].map(m => (
                  <div key={m.momento} className="p-3 rounded-xl text-center" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}>
                    <p className="text-xs font-bold mb-1">{m.momento}</p>
                    <p className="text-[0.75rem] font-bold mb-1" style={{ color: '#8B6A00' }}>{m.musica}</p>
                    <p className="text-[0.75rem]" style={{ color: '#3d3d4e' }}>{m.nota}</p>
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

            
            <section className="mt-8 mb-8">
              <h2 className="text-base font-black mb-3">Contratar DJ para bodas por ciudad</h2>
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
                    style={{ background: 'rgba(212,175,55,0.08)', color: '#8B6A00', border: '1px solid rgba(212,175,55,0.2)' }}>
                    {c.label}
                  </a>
                ))}
              </div>
            </section>

            <section className="mt-8">
              <h2 className="text-base font-black mb-3" style={{ color: '#111' }}>Artículos relacionados</h2>
              <div className="space-y-2">
                {[
                  { href: '/blog/profesionales-bodas', cat: 'Hub Bodas', title: 'Profesionales para bodas: guía completa 2026' },
                  { href: '/blog/dj-para-eventos', cat: 'Hub DJ', title: 'DJ para eventos: guía completa de precios 2026' },
                  { href: '/blog/cuanto-cobra-un-dj-en-espana', cat: 'DJ', title: 'Cuánto cobra un DJ en España: precios 2026' },
                  { href: '/blog/dj-boda-civil-precio-canciones', cat: 'Bodas', title: 'DJ boda civil: precio y canciones 2026' },
                  { href: '/blog/saxofonista-para-bodas-precio', cat: 'Música', title: 'Saxofonista para bodas: precio 2026' },
                  { href: '/blog/cantante-para-bodas-precio', cat: 'Música', title: 'Cantante para bodas: precio en España 2026' },
                  { href: '/blog/musica-en-vivo-para-bodas', cat: 'Música', title: 'Música en vivo para bodas: precios 2026' },
                ].map(link => (
                  <a key={link.href} href={link.href} className="flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}>
                    <span className="text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded shrink-0" style={{ background: 'rgba(212,175,55,0.1)', color: '#8B6A00', border: '1px solid rgba(212,175,55,0.15)' }}>{link.cat}</span>
                    <span className="text-xs font-medium" style={{ color: '#222' }}>{link.title}</span>
                  </a>
                ))}
              </div>
            </section>
            <div className="p-6 rounded-2xl text-center" style={{ background: 'rgba(212,175,55,0.04)', border: '1px solid rgba(212,175,55,0.12)' }}>
              <p className="text-sm font-black mb-2">¿Buscas DJ para tu boda?</p>
              <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>En XPEAK encuentras DJs con su precio por hora y sesiones para escuchar. Compara y escríbeles. El contrato digital es opcional.</p>
              <a href="/contratar-dj" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105"
                style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
                Ver DJs de bodas en XPEAK →
              </a>
            </div>
          </div>
        </main>
      <BlogAuthor />
      <BlogShare />
        <BlogRelatedPosts currentSlug='/blog/musica-para-bodas-guia' tag='DJ' />
        <FooterPublic />
      <BlogScrollCTA role="dj" storageKey="xpeak_scrollcta_musica_boda" articlePath="/blog/musica-para-bodas-guia" />
      </div>
    </>
  );
}
