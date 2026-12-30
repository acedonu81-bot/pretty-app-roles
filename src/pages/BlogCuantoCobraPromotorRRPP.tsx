import { Helmet } from 'react-helmet-async';
import SueldosConvenio from '@/components/SueldosConvenio';
import { CONVENIO, calleConvenio, rrppConvenio } from '@/data/convenioDiscoteca';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogAuthor from '@/components/BlogAuthor';
import BlogShare from '@/components/BlogShare';
import BlogScrollCTA from '@/components/BlogScrollCTA';

const article = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'Cuánto cobra un promotor o RRPP en España (2027)',
  description: 'Cuánto cobra un promotor o RRPP de discoteca en España: el mínimo por día y por mes del convenio de 2026 y qué pactar si vas a comisión.',
  datePublished: '2026-07-16',
  dateModified: '2026-12-27',
  author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
  publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } },
  image: 'https://xpeak.es/og-image.jpg',
  url: 'https://xpeak.es/blog/cuanto-cobra-un-promotor-rrpp',
};

const faqStructured = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    { '@type': 'Question', name: '¿Un promotor cobra fijo o a comisión?', acceptedAnswer: { '@type': 'Answer', text: 'Depende del acuerdo con la sala. Los dos modelos más habituales son tarifa fija por noche (independientemente del público que traiga) y comisión por entrada vendida a través de su lista. Algunos promotores combinan ambos: una base fija más un incentivo por volumen.' } },
    { '@type': 'Question', name: '¿Cuánto cobra un promotor o RRPP de discoteca?', acceptedAnswer: { '@type': 'Answer', text: `${rrppConvenio}. ${calleConvenio}. Si va a comisión, el precio lo pacta con la sala: no hay cifras oficiales.` } },
    { '@type': 'Question', name: '¿Cambia el precio entre temporada alta y baja?', acceptedAnswer: { '@type': 'Answer', text: 'El mínimo del convenio es el mismo todo el año. Lo que cambia es lo que se pacta por encima: en verano y en zonas de costa hay más noches y más salas buscando gente, y ahí tienes más margen para negociar.' } },
    { '@type': 'Question', name: '¿El promotor incluye gestión de redes sociales en su tarifa?', acceptedAnswer: { '@type': 'Answer', text: 'No siempre. Es un servicio adicional que algunos promotores ofrecen (creación de contenido, stories, difusión del evento) y que se cobra aparte si así se acuerda. Conviene preguntarlo explícitamente antes de cerrar el acuerdo.' } },
  ],
};

const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Cuánto cobra un promotor o RRPP', item: 'https://xpeak.es/blog/cuanto-cobra-un-promotor-rrpp' },
  ],
};

const FACTORES = [
  { factor: 'Red de contactos', detalle: 'Cuantas más personas puede movilizar el promotor de forma recurrente, mayor es su tarifa o su peso en la comisión.' },
  { factor: 'Ciudad y temporada', detalle: 'En la costa en verano hay más noches y más salas buscando gente que en una ciudad de interior en invierno.' },
  { factor: 'Tipo de sala', detalle: 'Una sala grande puede ofrecer un fijo. En una pequeña es más fácil que te propongan ir solo a comisión.' },
  { factor: 'Servicios adicionales', detalle: 'Gestión de prensa, contenido para redes o coordinación de otros promotores incrementan la tarifa base.' },
];

export default function BlogCuantoCobraPromotorRRPP() {
  return (
    <>
      <Helmet>
        <title>Cuánto cobra un promotor o RRPP en España (2027) | XPEAK</title>
        <meta name="description" content="Cuánto cobra un promotor o RRPP de discoteca en España: el mínimo por día y por mes del convenio de 2026 y qué pactar si vas a comisión." />
        <link rel="canonical" href="https://xpeak.es/blog/cuanto-cobra-un-promotor-rrpp" />
        <meta property="og:title" content="Cuánto cobra un promotor o RRPP en España | XPEAK Blog" />
        <meta property="og:description" content="Cuánto cobra un promotor o RRPP de discoteca en España: el mínimo por día y por mes del convenio de 2026 y qué pactar si vas a comisión." />
        <meta property="og:url" content="https://xpeak.es/blog/cuanto-cobra-un-promotor-rrpp" />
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
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#D97706' }}>XPEAK</a>
          <div className="flex items-center gap-3">
            <a href="/blog" className="text-xs font-bold hidden sm:block" style={{ color: '#3d3d4e' }}>Blog</a>
            <a href="/auth?mode=register&role=promotor" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#D97706,#B8941E)', color: '#000' }}>
              Unirse
            </a>
          </div>
        </nav>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6 transition-opacity hover:opacity-70" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#D97706' }}>Promotores · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">Cuánto cobra un promotor o RRPP en España</h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>
              Tarifa fija, comisión por entrada o ambas: así se paga el trabajo de promotor en discotecas. Te contamos el mínimo que marca el convenio y qué pactar cuando cobras a comisión.
            </p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
          </div>

          <div className="space-y-10">
            <section>
              <h2 className="text-lg font-black mb-4">Lo mínimo si la sala te contrata</h2>
              <SueldosConvenio puestos={['rrpp', 'animadorSala', 'calle', 'jefeSala']} color="#B45309" />
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">Si vas a comisión</h2>
              <p className="text-sm leading-relaxed" style={{ color: '#333' }}>Aquí no hay tabla oficial. Cada sala paga lo suyo, por entrada vendida, por persona de tu lista o por mesa reservada. Para saber si te compensa, multiplica la comisión por la gente que entra de verdad y compáralo con los {CONVENIO.rrpp.dia} brutos de una noche contratada. Y deja por escrito qué cuenta como tuyo, cómo se cuenta y qué día cobras.</p>
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">Qué hace subir o bajar el precio</h2>
              <div className="space-y-3">
                {FACTORES.map((f, i) => (
                  <div key={f.factor} className="p-4 rounded-xl" style={{ background: i % 2 === 0 ? 'rgba(0,0,0,0.025)' : 'rgba(0,0,0,0.015)', border: '1px solid rgba(0,0,0,0.04)' }}>
                    <p className="text-xs font-black mb-1">{f.factor}</p>
                    <p className="text-sm leading-relaxed" style={{ color: '#333' }}>{f.detalle}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
              <div className="space-y-4">
                {faqStructured.mainEntity.map((f) => (
                  <div key={f.name} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}>
                    <p className="text-sm font-black mb-2">{f.name}</p>
                    <p className="text-sm leading-relaxed" style={{ color: '#333' }}>{f.acceptedAnswer.text}</p>
                  </div>
                ))}
              </div>
            </section>

            <div className="p-6 rounded-2xl text-center" style={{ background: 'rgba(217,119,6,0.04)', border: '1px solid rgba(217,119,6,0.12)' }}>
              <p className="text-sm font-black mb-2">Publica tu tarifa como promotor</p>
              <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>
                Crea tu perfil en XPEAK y consigue que salas y organizadores te contacten directamente.
              </p>
              <a href="/auth?mode=register&role=promotor" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#D97706,#B8941E)', color: '#000' }}>
                Publicar mi perfil →
              </a>
            </div>
          </div>
          <BlogAuthor />
          <BlogShare />
        </main>

        <BlogRelatedPosts currentSlug='/blog/cuanto-cobra-un-promotor-rrpp' tag='Promotores' />
        <FooterPublic />
        <BlogScrollCTA role="staff_pro" storageKey="xpeak_scrollcta_promotor_precio_v2" articlePath="/blog/cuanto-cobra-un-promotor-rrpp" />
      </div>
    </>
  );
}
