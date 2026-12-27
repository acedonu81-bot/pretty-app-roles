import { Helmet } from 'react-helmet-async';
import { Camera, ClipboardList, Flower2, Music, Sparkles, UtensilsCrossed } from 'lucide-react';
import PreciosDj from '@/components/PreciosDj';
import { BODA_TOTAL, discoMovilTexto, EN_VIVO, rangoDiscoMovil, soloDjTexto } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogInlineCTA from '@/components/BlogInlineCTA';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogAnswerBox from '@/components/BlogAnswerBox';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';

const slug = 'boda-low-cost-checklist-completo';

const articleSchema = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'Boda low cost: checklist completo de todo lo que necesitas contratar',
  description: 'Boda con poco presupuesto: checklist de qué contratar, dónde se puede ahorrar de verdad y cuánto cuesta la música, con precios de DJs reales.',
  author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
  publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
  datePublished: '2026-06-07',
  dateModified: '2026-12-27',
  url: `https://xpeak.es/blog/${slug}`,
  mainEntityOfPage: { '@type': 'WebPage', '@id': `https://xpeak.es/blog/${slug}` },
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Boda low cost: checklist completo', item: `https://xpeak.es/blog/${slug}` },
  ],
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: '¿Cuánto cuesta una boda low cost en España?',
      acceptedAnswer: { '@type': 'Answer', text: `No hay una cifra oficial. Como referencia, la boda media sale por ${BODA_TOTAL.media}, según una encuesta de Raisin a 1.500 personas. Para bajar de ahí, lo que más ayuda es invitar a menos gente, evitar el sábado de verano y comparar dos o tres presupuestos iguales.` },
    },
    {
      '@type': 'Question',
      name: '¿En qué servicios de boda puedo ahorrar más?',
      acceptedAnswer: { '@type': 'Answer', text: `En el catering, porque se paga por persona. En la música también: ${soloDjTexto(6)}, y una banda de versiones completa va de ${EN_VIVO.banda}, según Musiqua. Las flores de temporada y las invitaciones digitales también ayudan.` },
    },
    {
      '@type': 'Question',
      name: '¿Cómo contratar todo lo necesario para una boda sin intermediarios?',
      acceptedAnswer: { '@type': 'Answer', text: 'Habla directamente con cada profesional. En XPEAK ves perfiles, precios y trabajos, les escribes y cerráis entre vosotros. Si quieres, podéis firmar un contrato digital.' },
    },
    {
      '@type': 'Question',
      name: '¿Qué no puede faltar en una boda low cost?',
      acceptedAnswer: { '@type': 'Answer', text: 'Los intocables en cualquier presupuesto: fotógrafo (los recuerdos son para siempre), DJ o música (marca el ritmo de toda la noche) y catering (la comida es lo más comentado). En estas partidas, bajar la calidad afecta directamente a la experiencia. El resto, flores, decoración, invitaciones, tiene mucho margen de optimización.' },
    },
  ],
};

const CHECKLIST = [
  { categoria: 'Música', icon: Music, items: [
    { servicio: 'DJ para el baile', ahorro: 'Si el sitio ya tiene altavoces y luces, contrata solo al DJ. Si no, una disco móvil trae el equipo.' },
    { servicio: 'Música de la ceremonia', ahorro: 'Pregunta al DJ si puede ponerla él antes de contratar a otra persona.' },
    { servicio: 'Horas', ahorro: 'Cierra las horas justas y pregunta cuánto cuesta alargar. Lo caro es decidirlo esa noche.' },
  ] },
  { categoria: 'Foto y vídeo', icon: Camera, items: [
    { servicio: 'Fotógrafo', ahorro: 'Pide ver una boda entera, no solo las diez mejores fotos. Ahí se nota si es regular.' },
    { servicio: 'Álbum', ahorro: 'Pídelo aparte. Puedes imprimirlo más adelante, sin prisa.' },
    { servicio: 'Vídeo', ahorro: 'Si hay que quitar algo, quita el vídeo antes que las fotos.' },
  ] },
  { categoria: 'Comida', icon: UtensilsCrossed, items: [
    { servicio: 'Menú', ahorro: 'Quita entrantes antes que calidad. Nadie se queja de que haya dos menos.' },
    { servicio: 'Tarta', ahorro: 'Pregunta en la pastelería de tu barrio, sin decir de entrada que es para una boda.' },
    { servicio: 'Barra libre', ahorro: 'Ponle hora de cierre desde el principio.' },
  ] },
  { categoria: 'Maquillaje y peluquería', icon: Sparkles, items: [
    { servicio: 'Prueba', ahorro: 'Pregunta si va incluida o se cobra aparte.' },
    { servicio: 'Desplazamiento', ahorro: 'Si va a tu casa o a la finca, pide el precio total por escrito.' },
  ] },
  { categoria: 'Flores y decoración', icon: Flower2, items: [
    { servicio: 'Ramo y centros', ahorro: 'Elige flor de temporada y mézclala con velas o eucalipto.' },
    { servicio: 'Arco de la ceremonia', ahorro: 'Hay floristas que lo alquilan. Pregunta antes de comprarlo.' },
  ] },
  { categoria: 'Personal', icon: ClipboardList, items: [
    { servicio: 'Camareros', ahorro: 'Mira si ya van dentro del catering para no pagarlos dos veces.' },
    { servicio: 'Alguien que coordine', ahorro: 'Un amigo tranquilo con el horario impreso puede bastar en una boda pequeña.' },
  ] },
];

export default function BlogBodaLowCost() {
  return (
    <>
      <Helmet>
        <title>Boda low cost: checklist completo de todo lo que necesitas contratar | XPEAK</title>
        <meta name="description" content="Boda con poco presupuesto: checklist de qué contratar, dónde se puede ahorrar de verdad y cuánto cuesta la música, con precios de DJs reales." />
        <link rel="canonical" href={`https://xpeak.es/blog/${slug}`} />
        <meta property="og:title" content="Boda low cost: checklist completo 2026 | XPEAK" />
        <meta property="og:description" content="Boda con poco presupuesto: checklist de qué contratar, dónde se puede ahorrar de verdad y cuánto cuesta la música, con precios de DJs reales." />
        <meta property="og:url" content={`https://xpeak.es/blog/${slug}`} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>

        {/* Nav */}
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#DB2777' }}>XPEAK</a>
          <div className="flex items-center gap-3">
            <a href="/blog" className="text-xs font-bold hidden sm:block" style={{ color: '#3d3d4e' }}>Blog</a>
            <a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold" style={{ background: 'linear-gradient(90deg,#DB2777,#B8941E)', color: '#000' }}>Unirse</a>
          </div>
        </nav>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

          {/* Header */}
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#DB2777' }}>Bodas · Presupuesto · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">
              Boda low cost: checklist completo de todo lo que necesitas contratar
            </h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>
              Organizar una boda bonita sin arruinarse es posible. La clave está en saber exactamente qué contratar, en qué orden y dónde está el margen real de ahorro en cada partida.
            </p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
            <BlogAnswerBox
              question="¿Cuánto cuesta una boda low cost en España?"
              answer={faqSchema.mainEntity[0].acceptedAnswer.text}
            />
            <picture>
              <source srcSet="/images/blog/boda-low-cost-presupuesto-completo.webp" type="image/webp" />
              <img
                src="/images/blog/boda-low-cost-presupuesto-completo.jpg"
                alt="Copas de cóctel en boda: guía boda low cost presupuesto completo España 2026"
                className="w-full rounded-xl my-6 object-cover"
                style={{ maxHeight: 320, filter: 'brightness(0.9)' }}
                loading="lazy"
                width={800}
                height={450}
              />
            </picture>
          </div>

          <BlogEmailCapture variant="presupuestos" intent="contratar-dj" articlePath={`/blog/${slug}`} />

          <section className="mb-10">
            <h2 className="text-lg font-black mb-2">Cuánto cuesta la música, que es donde podemos ayudarte</h2>
            <p className="text-base leading-relaxed mb-5" style={{ color: '#222' }}>Un DJ llena la pista por mucho menos que una banda. Estos son los precios que podemos demostrar.</p>
            <PreciosDj
              filas={[
                { que: 'Solo el DJ, 4 horas', precio: rangoHoras(4) },
                { que: 'Solo el DJ, 6 horas', precio: rangoHoras(6) },
                { que: 'Disco móvil, el DJ con su equipo, 6 horas', precio: rangoDiscoMovil(6) },
                { que: 'Solista para la ceremonia', precio: EN_VIVO.solista },
                { que: 'Banda de versiones, cinco o más músicos', precio: EN_VIVO.banda },
              ]}
              fuentes={['xpeak', 'disco', 'vivo']}
            />
          </section>

          <BlogInlineCTA role="dj" variant="upgrade" articlePath="/blog/boda-low-cost-checklist-completo" />

          <section className="mb-10">
            <h2 className="text-lg font-black mb-6">Checklist: qué contratar y dónde ahorrar</h2>
            <div className="space-y-8">
              {CHECKLIST.map(cat => (
                <div key={cat.categoria}>
                  <p className="flex items-center gap-2 text-base font-black mb-3"><cat.icon size={18} style={{ color: '#DB2777' }} />{cat.categoria}</p>
                  <ul className="space-y-2">
                    {cat.items.map(item => (
                      <li key={item.servicio} className="pl-4 text-sm leading-relaxed" style={{ color: '#333', borderLeft: '2px solid rgba(219,39,119,0.25)' }}>
                        <strong style={{ color: '#111' }}>{item.servicio}.</strong> {item.ahorro}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-10">
            <h2 className="text-lg font-black mb-4">Lo que de verdad baja la cuenta</h2>
            <ol className="list-decimal pl-5 space-y-3 text-base leading-relaxed" style={{ color: '#222' }}>
              <li><strong>Menos invitados.</strong> Baja a la vez la comida, el sitio y el personal.</li>
              <li><strong>Otro día.</strong> Un viernes, un domingo o un mes frío tienen menos demanda, y ahí se puede negociar.</li>
              <li><strong>El mismo encargo a dos o tres.</strong> Si cada uno te presupuesta cosas distintas, no estás comparando.</li>
              <li><strong>DJ en vez de banda.</strong> Es la diferencia de precio más clara de toda la lista.</li>
              <li><strong>Todo por escrito.</strong> Horario, precio, qué incluye y qué pasa con la señal si se cancela.</li>
            </ol>
          </section>

          {/* FAQ */}
          <section className="mb-10">
            <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
            <div className="space-y-3">
              {faqSchema.mainEntity.map(f => (
                <div key={f.name} className="p-5 rounded-xl"
                  style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}>
                  <h3 className="text-sm font-bold mb-2">{f.name}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: '#333' }}>{f.acceptedAnswer.text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Artículos relacionados */}
          <section className="mt-8">
            <h2 className="text-base font-black mb-3" style={{ color: '#111' }}>Artículos relacionados</h2>
            <div className="space-y-2">
              {[
                { href: '/blog/cuanto-cuesta-una-boda-en-espana', cat: 'Bodas', title: 'Cuánto cuesta una boda en España 2026: desglose completo' },
                { href: '/blog/cuanto-cobra-un-dj-en-espana', cat: 'DJ', title: '¿Cuánto cobra un DJ en España? Precios 2026' },
                { href: '/blog/fotografo-boda', cat: 'Foto', title: 'Contratar fotógrafo de bodas: guía y precios' },
                { href: '/blog/profesionales-bodas', cat: 'Hub Bodas', title: 'Profesionales para bodas: guía completa 2026' },
              ].map(link => (
                <a key={link.href} href={link.href}
                  className="flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80"
                  style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}>
                  <span className="text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded shrink-0"
                    style={{ background: 'rgba(219,39,119,0.1)', color: '#DB2777', border: '1px solid rgba(219,39,119,0.15)' }}>{link.cat}</span>
                  <span className="text-xs font-medium" style={{ color: '#222' }}>{link.title}</span>
                </a>
              ))}
            </div>
          </section>

          {/* CTA final */}
          <div className="mt-8 p-6 rounded-2xl text-center" style={{ background: 'rgba(219,39,119,0.04)', border: '1px solid rgba(219,39,119,0.12)' }}>
            <p className="text-sm font-black mb-2">Contrata DJ, fotógrafo y catering directamente</p>
            <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>Mira perfiles y precios, escríbeles y cerrad entre vosotros. El contrato digital es opcional.</p>
            <a href="/auth?mode=register&role=empresario"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#DB2777,#B8941E)', color: '#000' }}>
              Buscar profesionales →
            </a>
          </div>

          <BlogEmailCapture variant="presupuestos" intent="contratar-dj" articlePath={`/blog/${slug}`} />
        </main>

        <BlogAuthor />

        <BlogShare />
        <BlogRelatedPosts currentSlug='/blog/boda-low-cost-checklist-completo' tag='Bodas' />
        <FooterPublic />
        <BlogScrollCTA role="dj" storageKey="xpeak_scrollcta_boda_low_cost" articlePath="/blog/boda-low-cost-checklist-completo" />
      </div>
    </>
  );
}
