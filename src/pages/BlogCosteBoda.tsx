import { Helmet } from 'react-helmet-async';
import { Music, Camera, UtensilsCrossed, Flower2, Users, Car, Calculator, ChevronRight } from 'lucide-react';
import PreciosDj from '@/components/PreciosDj';
import { BODA_TOTAL, discoMovilTexto, EN_VIVO, rangoDiscoMovil, soloDjTexto } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogInlineCTA from '@/components/BlogInlineCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';

const PARTIDAS = [
  { icon: UtensilsCrossed, label: 'Catering', nota: 'Se cobra por persona: cada invitado menos baja la cuenta entera. Pregunta si el precio lleva camareros, bebida y barra libre.' },
  { icon: Flower2, label: 'Finca o salón', nota: 'Pregunta hasta qué hora puede sonar la música, si te obligan a usar sus proveedores y qué pasa si llueve.' },
  { icon: Camera, label: 'Foto y vídeo', nota: 'Compara horas de trabajo y fotos entregadas, no solo el precio. El álbum suele ir aparte.' },
  { icon: Music, label: 'Música', nota: 'Es lo que mejor conocemos. Abajo tienes el detalle, con precios de verdad.' },
  { icon: Users, label: 'Camareros', nota: 'Mira primero si van dentro del catering. Así no lo pagas dos veces.' },
  { icon: Car, label: 'Transporte', nota: 'Un autobús para los invitados solo hace falta si el sitio está lejos o no tiene dónde aparcar.' },
];

const FAQ = [
  {
    q: '¿Cuánto cuesta de media una boda en España en 2027?',
    a: `Según una encuesta de Raisin de 2026 a 1.500 personas, la media es de ${BODA_TOTAL.media}. Es una media: lo que más la mueve es el número de invitados, porque el catering se paga por persona.`,
  },
  {
    q: '¿Cuál es la partida más cara de una boda?',
    a: `El catering. En la encuesta de Raisin, el gasto medio es de ${BODA_TOTAL.catering}.`,
  },
  {
    q: '¿Cómo ahorrar en una boda sin perder calidad?',
    a: 'Lo que más ahorra es recortar invitados. Después, casarte un viernes, un domingo o fuera de verano, pedir presupuesto a dos o tres por servicio con el mismo encargo y contratar directamente al profesional.',
  },
  {
    q: '¿Cuánto cobra un DJ para una boda en España?',
    a: `${soloDjTexto(6)}. Con su equipo, ${discoMovilTexto(6)}. La ceremonia, el cóctel y el desplazamiento pueden ir aparte.`,
  },
  {
    q: '¿Cuántos camareros necesito para mi boda?',
    a: 'Depende de si sirves en mesa, pones bufé o haces cóctel. Pregunta primero si van incluidos en el catering. Tenemos una guía aparte con la cuenta según tus invitados.',
  },
];

export default function BlogCosteBoda() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: '¿Cuánto cuesta una boda en España en 2027? Guía de presupuesto',
    description: 'Una boda en España cuesta de media 32.355 € según Raisin. Cuánto vale la música, qué preguntar en cada partida y cinco formas de gastar menos.',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    datePublished: '2026-04-30',
    dateModified: '2026-12-27',
    url: 'https://xpeak.es/blog/cuanto-cuesta-una-boda-en-espana',
    mainEntityOfPage: { '@type': 'WebPage', '@id': 'https://xpeak.es/blog/cuanto-cuesta-una-boda-en-espana' },
  };

  const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: '¿Cuánto cuesta una boda en España en 2027? Presupuesto completo', item: 'https://xpeak.es/blog/cuanto-cuesta-una-boda-en-espana' },
  ],
};

const faqStructured = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };


  return (
    <>
      <Helmet>
        <title>Cuánto cuesta una boda en España 2027 | XPEAK</title>
        <meta name="description" content="Una boda en España cuesta de media 32.355 € según Raisin. Cuánto vale la música, qué preguntar en cada partida y cinco formas de gastar menos." />
        <meta name="keywords" content="cuánto cuesta una boda España, presupuesto boda 2027, precio boda España, coste boda media España, cuánto vale organizar una boda" />
        <link rel="canonical" href="https://xpeak.es/blog/cuanto-cuesta-una-boda-en-espana" />
        <meta property="og:title" content="¿Cuánto cuesta una boda en España en 2027? Guía completa de presupuesto" />
        <meta property="og:description" content="Una boda en España cuesta de media 32.355 € según Raisin. Cuánto vale la música, qué preguntar en cada partida y cinco formas de gastar menos." />
        <meta property="og:url" content="https://xpeak.es/blog/cuanto-cuesta-una-boda-en-espana" />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="¿Cuánto cuesta una boda en España en 2027? Guía completa" />
        <meta name="twitter:description" content="Una boda en España cuesta de media 32.355 € según Raisin. Cuánto vale la música, qué preguntar en cada partida y cinco formas de gastar menos." />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>

        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#DB2777' }}>XPEAK</a>
          <a href="/auth?mode=register"
            className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
            style={{ background: 'linear-gradient(90deg,#DB2777,#B8941E)', color: '#000' }}>
            Unirse
          </a>
        </nav>
        <a href="/blog" className="block px-4 sm:px-6 pb-2 max-w-5xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

        <article className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-20 sm:pb-24">

          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-xs mb-6" style={{ color: '#555' }}>
            <a href="/" style={{ color: '#555' }} className="hover:text-[#8A6D0F] transition-colors">Inicio</a>
            <ChevronRight size={12} />
            <a href="/blog" style={{ color: '#555' }} className="hover:text-[#8A6D0F] transition-colors">Blog</a>
            <ChevronRight size={12} />
            <span style={{ color: '#333' }}>Cuánto cuesta una boda</span>
          </div>

          {/* Header */}
          <header className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider"
                style={{ background: 'rgba(219,39,119,0.12)', color: '#DB2777', border: '1px solid rgba(219,39,119,0.25)' }}>
                Bodas · Guía de presupuesto
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black leading-tight tracking-tight mb-4">
              ¿Cuánto cuesta una boda en España en 2027?
            </h1>
            <p className="text-base sm:text-lg leading-relaxed" style={{ color: '#333' }}>
              Lo que gasta la gente de media, cuánto cuesta la música y qué preguntar en cada partida para que no se te vaya de las manos.
            </p>
            <div className="flex items-center gap-4 mt-5 text-xs" style={{ color: '#555' }}>
              <span>XPEAK · Actualizado el 27 de diciembre de 2026</span>
              <span>·</span>
              <span>4 min de lectura</span>
            </div>
          </header>

          <section className="mb-12">
            <h2 className="text-xl sm:text-2xl font-black mb-3">La respuesta corta</h2>
            <p className="text-base leading-relaxed mb-5" style={{ color: '#222' }}>
              De media, <strong>{BODA_TOTAL.media}</strong>, según una encuesta de Raisin de 2026 a 1.500 personas. Lo más caro es el catering. La música cuesta bastante menos de lo que la gente cree, y es lo que tus invitados van a recordar.
            </p>
            <PreciosDj
              filas={[
                { que: 'Boda completa, gasto medio', precio: BODA_TOTAL.media },
                { que: 'Catering, gasto medio', precio: BODA_TOTAL.catering },
                { que: 'Solo el DJ, 6 horas de fiesta', precio: rangoHoras(6) },
                { que: 'Disco móvil, el DJ con su equipo, 6 horas', precio: rangoDiscoMovil(6) },
                { que: 'Dúo acústico para la ceremonia o el cóctel', precio: EN_VIVO.duo },
                { que: 'Banda de versiones, cinco o más músicos', precio: EN_VIVO.banda },
              ]}
              fuentes={['bodaTotal', 'xpeak', 'disco', 'vivo']}
            />
          </section>

          <section className="mb-12">
            <h2 className="text-xl sm:text-2xl font-black mb-2">Qué preguntar en cada partida</h2>
            <p className="text-base leading-relaxed mb-6" style={{ color: '#444' }}>Solo damos precio cuando podemos decirte de dónde sale. Para el resto, esto es lo que cambia la factura.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
              {PARTIDAS.map(x => (
                <div key={x.label} className="flex items-start gap-3">
                  <x.icon size={18} style={{ color: '#DB2777', flexShrink: 0, marginTop: 3 }} />
                  <p className="text-sm leading-relaxed" style={{ color: '#333' }}><strong style={{ color: '#111' }}>{x.label}.</strong> {x.nota}</p>
                </div>
              ))}
            </div>
          </section>

          <BlogInlineCTA role="general" articlePath="/blog/cuanto-cuesta-una-boda-en-espana" />

          <section className="mb-12">
            <h2 className="text-xl sm:text-2xl font-black mb-3">La música: DJ, disco móvil o grupo</h2>
            <p className="text-base leading-relaxed mb-3" style={{ color: '#222' }}>Si la finca ya tiene altavoces y luces, te basta con el DJ. Si no, pide una disco móvil, que trae el equipo. Un dúo o un saxofonista queda muy bien en la ceremonia y el cóctel, y después el DJ se encarga del baile.</p>
            <p className="text-base leading-relaxed" style={{ color: '#222' }}>
              Antes de decir que sí, escúchale una sesión, pregunta cuántas horas entran y deja por escrito el horario y qué pasa si se cancela. Puedes ver a los DJs, su precio por hora y sus sesiones en{' '}
              <a href="/boda/contratar-dj" className="font-bold underline" style={{ color: '#DB2777' }}>DJ para bodas</a>, y contar camareros con{' '}
              <a href="/blog/cuantos-camareros-necesito-para-mi-boda" className="font-bold underline" style={{ color: '#DB2777' }}>esta otra guía</a>.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-xl sm:text-2xl font-black mb-4">Cinco formas de gastar menos</h2>
            <ol className="list-decimal pl-5 space-y-3 text-base leading-relaxed" style={{ color: '#222' }}>
              <li><strong>Recorta invitados.</strong> Es lo único que baja a la vez el catering, el sitio y los camareros.</li>
              <li><strong>Huye del sábado de verano.</strong> Un viernes, un domingo o un mes frío te dan más donde elegir y más margen para negociar.</li>
              <li><strong>Pide lo mismo a dos o tres.</strong> Misma fecha, mismas horas, mismos invitados. Así comparas de verdad.</li>
              <li><strong>Habla con el profesional, no con un intermediario.</strong> Sabes a quién contratas y qué incluye.</li>
              <li><strong>No pagues dos veces el equipo.</strong> Pregunta a la finca si ya tiene sonido antes de contratarlo.</li>
            </ol>
          </section>

          {/* FAQ */}
          <section className="mb-12">
            <h2 className="text-xl sm:text-2xl font-black mb-6">Preguntas frecuentes</h2>
            <div className="space-y-4">
              {FAQ.map((f, i) => (
                <div key={i} className="rounded-xl p-5" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.07)' }}>
                  <p className="font-bold mb-2">{f.q}</p>
                  <p className="text-base leading-relaxed" style={{ color: '#333' }}>{f.a}</p>
                </div>
              ))}
            </div>
          </section>

          {/* CTA */}
          <div className="rounded-2xl p-6 sm:p-8 text-center" style={{ background: 'linear-gradient(135deg, rgba(219,39,119,0.1) 0%, rgba(219,39,119,0.04) 100%)', border: '1px solid rgba(219,39,119,0.25)' }}>
            <p className="text-lg sm:text-xl font-black mb-2">Empieza por la música de tu boda</p>
            <p className="text-sm mb-6" style={{ color: '#222' }}>
              Mira perfiles, precios y sesiones, o cuéntanos tu fecha y te escriben ellos.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href="/contratar-dj"
                className="px-5 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105"
                style={{ background: 'linear-gradient(90deg,#DB2777,#B8941E)', color: '#000' }}>
                Contratar DJ para mi boda
              </a>
              <a href="/contratar-camareros"
                className="px-5 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105"
                style={{ background: 'rgba(0,0,0,0.06)', border: '1px solid #777', color: '#111' }}>
                Contratar camareros
              </a>
            </div>
          </div>

          {/* Artículos relacionados */}
          {/* Planificador CTA */}
          <section className="mt-10 mb-4">
            <a href="/presupuesto-boda"
              className="flex flex-col sm:flex-row items-center gap-4 p-5 rounded-2xl transition-all hover:scale-[1.01]"
              style={{ background: 'rgba(219,39,119,0.05)', border: '1px solid rgba(219,39,119,0.2)' }}>
              <Calculator size={30} className="flex-shrink-0" style={{ color: '#DB2777' }} />
              <div className="flex-1 text-center sm:text-left">
                <p className="text-sm font-black mb-1">Calcula tu presupuesto de boda al instante</p>
                <p className="text-xs" style={{ color: '#333' }}>
                  Añade DJ, catering, fotógrafo y camareros. Las fichas se suman en tiempo real con el total estimado.
                </p>
              </div>
              <span className="text-xs font-black px-4 py-2 rounded-lg flex-shrink-0"
                style={{ background: 'linear-gradient(90deg,#DB2777,#B8941E)', color: '#000' }}>
                Ir al planificador →
              </span>
            </a>
          </section>

          <section className="mt-8">
            <p className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: '#666' }}>Artículos relacionados</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { href: '/blog/profesionales-bodas', cat: 'Hub Bodas', title: 'Profesionales para bodas: guía completa 2027' },
                { href: '/blog/cuantos-camareros-necesito-para-mi-boda', title: 'Cuántos camareros necesito para mi boda', cat: 'Bodas' },
                { href: '/blog/cuanto-cobra-un-camarero-de-eventos', title: 'Cuánto cobra un camarero de eventos en España', cat: 'Precios' },
                { href: '/blog/cuanto-cobra-un-dj-en-espana', title: '¿Cuánto cobra un DJ en España? Tarifas 2027', cat: 'Precios' },
                { href: '/blog/dj-para-bodas-vs-discoteca', title: 'DJ para bodas vs DJ para discoteca', cat: 'Bodas' },
              ].map(a => (
                <a key={a.href} href={a.href}
                  className="flex items-start gap-3 rounded-xl p-4 transition-all hover:scale-[1.01]"
                  style={{ background: 'rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}>
                  <ChevronRight size={14} style={{ color: '#DB2777', marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <p className="text-xs font-bold mb-0.5" style={{ color: '#DB2777' }}>{a.cat}</p>
                    <p className="text-sm font-semibold" style={{ color: '#111' }}>{a.title}</p>
                  </div>
                </a>
              ))}
            </div>
          </section>

          <BlogAuthor />
          <BlogShare />
        </article>
          <BlogEmailCapture variant="presupuestos" intent="contratar-dj" articlePath="/blog/cuanto-cuesta-una-boda-en-espana" />
      <BlogRelatedPosts currentSlug='/blog/cuanto-cuesta-una-boda-en-espana' tag='Bodas' />
        <FooterPublic />
      <BlogScrollCTA role="empresario" storageKey="xpeak_scrollcta_coste_boda" articlePath="/blog/cuanto-cuesta-una-boda-en-espana" />
      </div>
    </>
  );
}
