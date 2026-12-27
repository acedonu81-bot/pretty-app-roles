import { Helmet } from 'react-helmet-async';
import SueldosConvenio from '@/components/SueldosConvenio';
import { calleConvenio, rrppConvenio } from '@/data/convenioDiscoteca';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';

const PERFILES = [
  { perfil: 'Promotor de calle', kpi: 'Personas captadas, flyers distribuidos' },
  { perfil: 'RRPP con lista propia', kpi: 'Reservas, taquilla atribuida, lista VIP' },
  { perfil: 'Promotor digital', kpi: 'Seguidores, alcance, ventas de entradas online' },
  { perfil: 'Brand ambassador', kpi: 'Interacciones, contenido generado, leads' },
  { perfil: 'Promotor de festival', kpi: 'Entradas vendidas, campings, acreditaciones' },
];

const FAQ = [
  { q: '¿Cuánto cobra un promotor de discoteca en España?', a: `${rrppConvenio}. ${calleConvenio}. Si va a comisión, el precio lo pacta con la sala: no hay cifras oficiales.` },
  { q: '¿Qué diferencia hay entre un promotor y un relaciones públicas?', a: 'El promotor trabaja principalmente en captación: flyers, redes sociales, grupos de WhatsApp y presencia en calle. El RRPP gestiona relaciones: listas de invitados, reservas de mesa VIP, comunicación con clientes premium y fidelización. Hay quien hace las dos cosas.' },
  { q: '¿Cómo mido el rendimiento de un promotor contratado?', a: 'Decidid antes de la primera noche qué se va a contar: gente que entra por su lista, reservas cerradas o entradas vendidas con su código. Apuntadlo cada noche y revisadlo juntos. Si añades un incentivo, escribe a partir de qué número se cobra.' },
];

export default function BlogPromotoresEventos() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Promotores de eventos: qué hacen y cuánto cobran en España (2026)',
    description: 'Qué hace un promotor de eventos, tipos que hay, cuánto cobra en una discoteca según el convenio de 2026 y qué dejar por escrito al contratarlo.',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    datePublished: '2026-05-03',
    dateModified: '2026-12-27',
    url: 'https://xpeak.es/blog/promotores-de-eventos-que-hacen',
    mainEntityOfPage: { '@type': 'WebPage', '@id': 'https://xpeak.es/blog/promotores-de-eventos-que-hacen' },
  };

  const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Promotores de eventos: qué hacen y cuánto cobran en España (2026)', item: 'https://xpeak.es/blog/promotores-de-eventos-que-hacen' },
  ],
};

const faqStructured = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  const th = { padding: '10px 14px', textAlign: 'left' as const, fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' as const, letterSpacing: '0.5px', color: '#059669', borderBottom: '1px solid rgba(5,150,105,0.25)', background: 'rgba(5,150,105,0.04)' };
  const td = { padding: '10px 14px', borderBottom: '1px solid rgba(0,0,0,0.05)', color: '#111', fontSize: '0.87rem', verticalAlign: 'top' as const };

  return (
    <>
      <Helmet>
        <title>Promotores de eventos: funciones y precio 2026 | XPEAK</title>
        <meta name="description" content="Qué hace un promotor de eventos, tipos que hay, cuánto cobra en una discoteca según el convenio de 2026 y qué dejar por escrito al contratarlo." />
        <meta name="keywords" content="promotor eventos España, cuánto cobra promotor discoteca, contratar promotor sala, RRPP eventos nocturnos España" />
        <link rel="canonical" href="https://xpeak.es/blog/promotores-de-eventos-que-hacen" />
        <meta property="og:title" content="Promotores de eventos: funciones y tarifas 2026" />
        <meta property="og:description" content="Qué hace un promotor de eventos, tipos que hay, cuánto cobra en una discoteca según el convenio de 2026 y qué dejar por escrito al contratarlo." />
        <meta property="og:url" content="https://xpeak.es/blog/promotores-de-eventos-que-hacen" />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Promotores de eventos: funciones y tarifas 2026" />
        <meta name="twitter:description" content="Qué hace un promotor de eventos, tipos que hay, cuánto cobra en una discoteca según el convenio de 2026 y qué dejar por escrito al contratarlo." />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#059669' }}>XPEAK</a>
          <a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
            style={{ background: 'linear-gradient(90deg,#059669,#B8941E)', color: '#000' }}>
            Unirse
          </a>
        </nav>
        <a href="/blog" className="block px-4 sm:px-6 pb-2 max-w-5xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

        <article className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-20 sm:pb-24">
          <header className="mb-10">
            <time className="text-[0.75rem] font-bold uppercase tracking-wider" style={{ color: '#3d3d4e' }}>27 diciembre 2026</time>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-2 mb-4 leading-tight">
              Promotores de eventos: qué hacen y cuánto cobran en España (2026)
            </h1>
            <p className="text-base leading-relaxed" style={{ color: '#222' }}>
              Un buen promotor puede marcar la diferencia entre una noche vacía y un sold out. Esta guía explica los tipos de promotores, sus funciones reales y cómo fijar las métricas correctas en el contrato.
            </p>
          </header>

          <section className="mb-10">
            <h2 className="text-lg font-black mb-4">Tipos de promotores y qué medir en cada uno</h2>
            <div className="overflow-x-auto rounded-xl" style={{ border: '1px solid rgba(0,0,0,0.08)' }}>
              <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                <thead><tr><th style={th}>Perfil</th><th style={th}>Qué medir</th></tr></thead>
                <tbody>
                  {PERFILES.map(r => (
                    <tr key={r.perfil}>
                      <td style={{ ...td, fontWeight: 600 }}>{r.perfil}</td>
                      <td style={td}>{r.kpi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mb-10">
            <h2 className="text-lg font-black mb-4">Cuánto cobra un promotor de discoteca</h2>
            <SueldosConvenio puestos={['rrpp', 'animadorSala', 'calle']} />
            <p className="text-sm leading-relaxed mt-4" style={{ color: '#222' }}>Para promotores digitales, de festival o de marca no hemos encontrado ninguna tabla oficial, así que no te damos cifra. Pide presupuesto a dos o tres con el mismo encargo y compara.</p>
          </section>

          <section className="mb-10">
            <h2 className="text-lg font-black mb-4">Cómo estructurar el contrato con un promotor</h2>
            <div className="space-y-3">
              {[
                { punto: 'Define el mínimo garantizado', desc: 'Fija el número mínimo de asistentes o reservas que el promotor debe cumplir. Decid también qué pasa si no se llega.' },
                { punto: 'Añade incentivos por objetivos', desc: 'Un fijo más una parte por resultados os conviene a los dos: el promotor tiene la noche asegurada y gana más si llena. Escribe desde qué número empieza a contar.' },
                { punto: 'Especifica el territorio', desc: 'Define si el promotor trabaja exclusivamente para tu sala o puede trabajar también con la competencia. La exclusividad de zona tiene un coste adicional.' },
                { punto: 'Sistema de seguimiento', desc: 'Acordad cómo se mide la atribución: código de descuento propio, nombre en lista, QR personalizado o seguimiento por reservas. Sin seguimiento, no hay forma de medir.' },
              ].map(item => (
                <div key={item.punto} className="p-4 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}>
                  <p className="text-sm font-bold mb-1" style={{ color: '#059669' }}>{item.punto}</p>
                  <p className="text-sm leading-relaxed" style={{ color: '#333' }}>{item.desc}</p>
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

          <div className="p-6 rounded-2xl text-center" style={{ background: 'rgba(5,150,105,0.05)', border: '1px solid rgba(5,150,105,0.15)' }}>
            <p className="text-sm font-black mb-1">Encuentra promotores para tu sala</p>
            <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>Mira perfiles y escríbeles, también si te hace falta alguien para esta semana.</p>
            <a href="/contratar-promotores" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-black transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#059669,#B8941E)', color: '#000' }}>
              Ver promotores →
            </a>
          </div>
          <BlogAuthor />
          <BlogShare />
        </article>
          <BlogEmailCapture variant="guia" intent="ser-profesional" articlePath="/blog/promotores-de-eventos-que-hacen" />
      <BlogRelatedPosts currentSlug='/blog/promotores-de-eventos-que-hacen' tag='Staff' />
        <FooterPublic />
      <BlogScrollCTA role="staff_pro" storageKey="xpeak_scrollcta_promotores_eventos_v2" articlePath="/blog/promotores-de-eventos-que-hacen" />
      </div>
    </>
  );
}
