import { Helmet } from 'react-helmet-async';
import PreciosDj from '@/components/PreciosDj';
import { EN_VIVO } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogAuthor from '@/components/BlogAuthor';
import BlogShare from '@/components/BlogShare';
import BlogTopCTA from '@/components/BlogTopCTA';
import FichasRealesTira from '@/components/FichasRealesTira';
import BlogScrollCTA from '@/components/BlogScrollCTA';

const article = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'Cuánto cobra un saxofonista para eventos y bodas en España 2027',
  description: 'Cuánto cobra un saxofonista en bodas, cócteles y eventos de empresa: precio de solista y dúo con su fuente, qué incluye y cuánto suma un DJ.',
  datePublished: '2026-06-01',
  dateModified: '2026-12-27',
  author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
  publisher: {
    '@type': 'Organization',
    name: 'XPEAK',
    url: 'https://xpeak.es',
    logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' },
  },
  image: 'https://xpeak.es/og-image.jpg',
  url: 'https://xpeak.es/blog/saxofonista-precio-espana',
};

const faqStructured = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: '¿Cuánto cobra un saxofonista para una boda?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: `No hay una tarifa oficial de saxofonista. Como referencia, la guía de Musiqua da ${EN_VIVO.solista} por un solista y ${EN_VIVO.duo} por un dúo. Tocar en la ceremonia y en el cóctel cuesta más que en un solo momento.`,
      },
    },
    {
      '@type': 'Question',
      name: '¿Cuánto dura la actuación de un saxofonista en un cóctel?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Lo normal es que toque lo que dura el cóctel, con un descanso en medio. Cierra la duración antes y pregunta cuánto cuesta alargar.',
      },
    },
    {
      '@type': 'Question',
      name: '¿El saxofonista lleva su propio equipo de sonido?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Depende de cada uno. Muchos llevan micrófono y un altavoz pequeño, que basta para un cóctel. Si sois muchos o es al aire libre, pregunta si hace falta más equipo y quién lo pone.',
      },
    },
    {
      '@type': 'Question',
      name: '¿Se puede contratar un saxofonista junto a un DJ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Sí, y queda muy bien. El DJ pone la base y el saxofonista improvisa encima. Son dos profesionales, así que suma los dos precios: ${EN_VIVO.solista} de un solista, según Musiqua, y ${rangoHoras(4)} por 4 horas de DJ, según las tarifas de XPEAK.`,
      },
    },
  ],
};

const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Saxofonista precio España', item: 'https://xpeak.es/blog/saxofonista-precio-espana' },
  ],
};

export default function BlogSaxofonistaEventosPrecio() {
  return (
    <>
      <Helmet>
        <title>Cuánto cobra un saxofonista para eventos y bodas en España 2027 | XPEAK</title>
        <meta
          name="description"
          content="Cuánto cobra un saxofonista en bodas, cócteles y eventos de empresa: precio de solista y dúo con su fuente, qué incluye y cuánto suma un DJ."
        />
        <link rel="canonical" href="https://xpeak.es/blog/saxofonista-precio-espana" />
        <meta property="og:title" content="Cuánto cobra un saxofonista para eventos y bodas en España 2027 | XPEAK Blog" />
        <meta property="og:description" content="Cuánto cobra un saxofonista en bodas, cócteles y eventos de empresa: precio de solista y dúo con su fuente, qué incluye y cuánto suma un DJ." />
        <meta property="og:url" content="https://xpeak.es/blog/saxofonista-precio-espana" />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#6D28D9' }}>XPEAK</a>
          <div className="flex items-center gap-3">
            <a href="/blog" className="text-xs font-bold hidden sm:block" style={{ color: '#3d3d4e' }}>Blog</a>
            <a
              href="/auth?mode=register"
              className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#6D28D9,#B8941E)', color: '#000' }}
            >
              Unirse
            </a>
          </div>
        </nav>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6 transition-opacity hover:opacity-70" style={{ color: '#3d3d4e' }}>
            ← Todos los artículos
          </a>
          <BlogTopCTA href="/directorio/grupo-musical" label="Ver músicos →" text="¿Buscas música en directo para tu evento? Mira perfiles reales con foto y tarifa" highlight role="saxofonista" articlePath="/blog/saxofonista-precio-espana" />
          <FichasRealesTira roles={['dj', 'grupo-musical', 'disco-movil']} titulo="Músicos que ya están en XPEAK" articlePath="/blog/saxofonista-precio-espana" />

          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#6D28D9' }}>Música · Bodas · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">
              Cuánto cobra un saxofonista para eventos y bodas en España 2027
            </h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>
              El saxofón encaja en casi todo: sirve para cócteles, ceremonias y galas corporativas. Aquí tienes cuánto cuesta y qué preguntar antes de contratarlo.
            </p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
          </div>

          <div className="space-y-10">
            {/* TIPOS DE ACTUACIÓN */}
            <section>
              <h2 className="text-lg font-black mb-4">Tipos de actuación de un saxofonista</h2>
              <p className="text-base leading-relaxed mb-4" style={{ color: '#222' }}>
                El saxofonista puede integrarse en distintos momentos de un evento. Los más habituales en España son tres: la ceremonia civil o religiosa, el cóctel de bienvenida y la actuación en gala o evento corporativo. Cada formato tiene una duración y una dinámica diferente que afecta directamente al precio.
              </p>
              <div className="space-y-3">
                {[
                  { tipo: 'Ceremonia civil o religiosa', desc: 'El saxofonista ameniza la entrada, el intercambio de anillos y la salida de los novios. Duración habitual: 30-45 minutos. Repertorio suave, baladas y temas instrumentales.' },
                  { tipo: 'Cóctel de bienvenida', desc: 'La actuación más frecuente. El músico toca en directo mientras los invitados picotean. Duración: 60-90 min. Repertorio más dinámico: lounge, jazz, versiones pop instrumentales.' },
                  { tipo: 'Saxofonista + DJ en directo', desc: 'Combinación muy demandada en bodas modernas y eventos de empresa. El DJ pone la base y el saxo improvisa encima. Resultado: sonido electrónico con presencia de instrumento en vivo.' },
                  { tipo: 'Gala corporativa o show', desc: 'Actuación preparada de 30-60 minutos con escenografía, backing tracks y posible vestuario especial. Habitual en cenas de empresa, presentaciones de producto y premios.' },
                ].map((item, i) => (
                  <div
                    key={item.tipo}
                    className="p-4 rounded-xl"
                    style={{
                      background: i % 2 === 0 ? 'rgba(0,0,0,0.025)' : 'rgba(0,0,0,0.015)',
                      border: '1px solid rgba(0,0,0,0.04)',
                    }}
                  >
                    <p className="text-xs font-black mb-1">{item.tipo}</p>
                    <p className="text-sm leading-relaxed" style={{ color: '#333' }}>{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* PRECIOS */}
            <section>
              <h2 className="text-lg font-black mb-4">Cuánto cuesta un saxofonista</h2>
              <PreciosDj
                filas={[
                  { que: 'Solista, por ejemplo saxo con bases', precio: EN_VIVO.solista },
                  { que: 'Dúo, saxo con piano o guitarra', precio: EN_VIVO.duo },
                  { que: 'Trío o cuarteto', precio: EN_VIVO.trio },
                  { que: 'Solo el DJ, 4 horas, para sumarlo al saxo', precio: rangoHoras(4) },
                ]}
                fuentes={['vivo', 'xpeak']}
              />
            </section>

            {/* QUÉ INCLUYE */}
            <section>
              <h2 className="text-lg font-black mb-4">Qué incluye el precio de un saxofonista</h2>
              <p className="text-base leading-relaxed mb-3" style={{ color: '#222' }}>
                Lo normal es que cubra la actuación, el instrumento y, a veces, un altavoz pequeño. El desplazamiento entra si está cerca: pregunta hasta dónde.
              </p>
              <p className="text-base leading-relaxed mb-3" style={{ color: '#222' }}>
                Suele ir aparte el viaje largo, el alojamiento, el sonido para mucha gente y los temas que tenga que preparar solo para ti.
              </p>
              <p className="text-base leading-relaxed" style={{ color: '#222' }}>
                Antes de firmar contrato, confirma siempre: qué equipo de sonido lleva, cuánto espacio necesita para instalarse, si tiene repertorio definido o acepta peticiones, y si pide señal para reservar.
              </p>
            </section>

            {/* CÓMO CONTRATAR */}
            <section>
              <h2 className="text-lg font-black mb-4">Cómo contratar un saxofonista para tu evento</h2>
              <p className="text-base leading-relaxed mb-3" style={{ color: '#222' }}>
                El primer paso es definir para qué momento del evento lo necesitas (ceremonia, cóctel, show) y cuántos invitados habrá. Eso determina el tamaño del equipo de sonido necesario y el presupuesto aproximado.
              </p>
              <p className="text-base leading-relaxed mb-3" style={{ color: '#222' }}>
                Pide siempre un vídeo de actuación real, no solo grabaciones de estudio. La calidad en directo puede variar mucho y es el mejor indicador del nivel del músico. Busca perfiles con reseñas de bodas o eventos similares al tuyo.
              </p>
              <p className="text-base leading-relaxed" style={{ color: '#222' }}>
                Reserva con al menos 3-4 meses de antelación para bodas en temporada alta (mayo-junio, septiembre-octubre). Para eventos de empresa con menos urgencia en la fecha, 4-6 semanas suelen ser suficientes.
              </p>
            </section>

            {/* FAQ */}
            <section>
              <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
              <div className="space-y-4">
                {faqStructured.mainEntity.map((f) => (
                  <div
                    key={f.name}
                    className="p-5 rounded-xl"
                    style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}
                  >
                    <p className="text-sm font-black mb-2">{f.name}</p>
                    <p className="text-sm leading-relaxed" style={{ color: '#333' }}>{f.acceptedAnswer.text}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* ARTÍCULOS RELACIONADOS */}
            <section>
              <h2 className="text-base font-black mb-3" style={{ color: '#111' }}>Artículos relacionados</h2>
              <div className="space-y-2">
                {[
                  { href: '/blog/cuanto-cobra-un-dj-en-espana', cat: 'DJ', title: 'Cuánto cobra un DJ en España: precios 2027' },
                  { href: '/blog/musica-para-bodas-guia', cat: 'Bodas', title: 'Música para bodas: DJ, banda o playlist 2027' },
                  { href: '/organizar-eventos', cat: 'Hub', title: 'Contratar profesionales para eventos de empresa' },
                  { href: '/blog/mago-precio-eventos-espana', cat: 'Entretenimiento', title: 'Cuánto cobra un mago para eventos 2027' },
                ].map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80"
                    style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}
                  >
                    <span
                      className="text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded shrink-0"
                      style={{ background: 'rgba(109,40,217,0.1)', color: '#6D28D9', border: '1px solid rgba(109,40,217,0.15)' }}
                    >
                      {link.cat}
                    </span>
                    <span className="text-xs font-medium" style={{ color: '#222' }}>{link.title}</span>
                  </a>
                ))}
              </div>
            </section>

            {/* CTA FINAL */}
            <div
              className="p-6 rounded-2xl text-center"
              style={{ background: 'rgba(109,40,217,0.04)', border: '1px solid rgba(109,40,217,0.12)' }}
            >
              <p className="text-sm font-black mb-2">Busca música para tu evento</p>
              <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>
                Mira los músicos que hay en XPEAK y escríbeles con tu fecha.
              </p>
              <a
                href="/directorio/grupo-musical"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105"
                style={{ background: 'linear-gradient(90deg,#6D28D9,#B8941E)', color: '#000' }}
              >
                Ver músicos →
              </a>
            </div>
          </div>
          <BlogAuthor />
          <BlogShare />
        </main>

        <BlogRelatedPosts currentSlug='/blog/saxofonista-precio-espana' tag='Eventos' />
        <FooterPublic />
        <BlogScrollCTA role="profesional_pro" storageKey="xpeak_scrollcta_saxofonista_eventos_precio_v2" articlePath="/blog/saxofonista-precio-espana" />
      </div>
    </>
  );
}
