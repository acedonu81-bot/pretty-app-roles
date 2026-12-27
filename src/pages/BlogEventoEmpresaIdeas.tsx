import { Helmet } from 'react-helmet-async';
import CtaProfesional from '@/components/CtaProfesional';
import { EN_VIVO, MAGO, rangoDiscoMovil, soloDjTexto } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogAuthor from '@/components/BlogAuthor';
import BlogShare from '@/components/BlogShare';
import BlogScrollCTA from '@/components/BlogScrollCTA';

const article = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: '10 ideas para eventos de empresa originales en España 2026',
  description: 'Diez ideas para eventos de empresa: cocina, escape room, magia, jazz, DJ, flamenco y más. Cuándo encaja cada una y cuánto cuesta la música.',
  datePublished: '2026-06-14',
  dateModified: '2026-12-27',
  author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
  publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } },
  image: 'https://xpeak.es/og-image.jpg',
  url: 'https://xpeak.es/blog/ideas-eventos-empresa-originales',
};

const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Ideas eventos empresa originales', item: 'https://xpeak.es/blog/ideas-eventos-empresa-originales' },
  ],
};

const faqStructured = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    { '@type': 'Question', name: '¿Cuánto cuesta un DJ para un evento de empresa?', acceptedAnswer: { '@type': 'Answer', text: `${soloDjTexto(4)}. Con su equipo, una disco móvil sale por ${rangoDiscoMovil(4)}. El desplazamiento puede ir aparte.` } },
    { '@type': 'Question', name: '¿Qué actividad de team building es más económica?', acceptedAnswer: { '@type': 'Answer', text: 'Las que podéis montar vosotros: un concurso de preguntas o una yincana por el barrio. Solo necesitas un buen guion y a alguien con gracia que lo lleve.' } },
    { '@type': 'Question', name: '¿Qué idea funciona mejor con equipos internacionales?', acceptedAnswer: { '@type': 'Answer', text: 'El taller de flamenco: no hace falta hablar el mismo idioma para dar palmas. La magia de cerca también funciona, porque se entiende sin palabras.' } },
  ],
};

const IDEAS: { num: string; titulo: string; desc: string; precio?: string; ideal: string }[] = [
  {
    num: '01',
    titulo: 'Team building gastronómico',
    desc: 'Los equipos compiten cocinando platos bajo la guía de un chef profesional. Ideal para grupos de hasta 40 personas. Las variantes más populares son la paella, los pintxos vascos o la cocina mediterránea. Combina trabajo en equipo, creatividad y una cena al final.',
    ideal: 'Cenas de empresa de fin de año o bienvenida a nuevos equipos.',
  },
  {
    num: '02',
    titulo: 'Escape room privado',
    desc: 'Una sala de escape reservada en exclusiva para el equipo. Muchos proveedores ofrecen modalidad en vuestras propias instalaciones con material montado al momento. La presión del tiempo y la resolución de puzzles en equipo generan conversaciónes que el trabajo diario no facilita.',
    ideal: 'Grupos de 10 a 30 personas. Onboarding o cierres de proyecto.',
  },
  {
    num: '03',
    titulo: 'Taller de coctelería',
    desc: 'Un bartender profesional enseña a preparar cócteles clásicos y versiones sin alcohol. Cada persona prepara sus propias bebidas. La actividad es muy social, no requiere habilidad previa y el resultado es la cena o aperitivo del mismo evento.',
    ideal: 'Afterworks, presentaciones de producto o celebraciones de hitos.',
  },
  {
    num: '04',
    titulo: 'Actuación de magia close-up',
    desc: 'Un mago profesional circula entre las mesas o grupos haciendo trucos a pocos centímetros de los asistentes. No necesita escenario ni preparación especial del espacio. Es uno de los formatos que más conversación genera después del evento.',
    precio: `${MAGO.rango}, según Cronoshare`,
    ideal: 'Cócteles, recepciones y cenas de gala. Grupos de cualquier tamaño.',
  },
  {
    num: '05',
    titulo: 'Photobooth 360',
    desc: 'Una plataforma giratoria con cámara que graba vídeos cortos al estilo de las redes sociales. Los empleados suben al plato, el sistema genera el clip con música y efectos, y pueden descargarlo al instante. Genera contenido que la gente comparte voluntariamente.',
    ideal: 'Fiestas de empresa, presentaciones de marca o lanzamientos de producto.',
  },
  {
    num: '06',
    titulo: 'Cuarteto de jazz en vivo',
    desc: 'Un cuarteto de jazz crea una atmósfera completamente distinta a cualquier playlist. La música en directo hace que las conversaciónes fluyan de forma diferente. Funciona especialmente bien en cenas de empresa con invitados externos o clientes.',
    precio: `${EN_VIVO.trio}, según Musiqua`,
    ideal: 'Cenas de gala, presentaciones a clientes, eventos de marca.',
  },
  {
    num: '07',
    titulo: 'DJ set privado',
    desc: 'Un DJ profesional con equipo propio convierte cualquier sala en una experiencia de fiesta. A diferencia del playlist en Spotify, el DJ lee la energía del grupo y adapta la música en tiempo real. Muchos DJs especializados en eventos corporativos saben gestionar el paso de cena a afterwork sin cortar la velada.',
    precio: `${rangoHoras(4)}, 4 horas, tarifas de XPEAK`,
    ideal: 'Fiestas de empresa, premios anuales, apertura de oficinas.',
  },
  {
    num: '08',
    titulo: 'Taller de flamenco',
    desc: 'Un bailaor o bailaora profesional con guitarrista en directo enseña los elementos básicos del flamenco. No hace falta experiencia. La combinación de ritmo, palmas y movimiento genera un ambiente muy festivo. Especialmente impactante con equipos internacionales o en eventos con visitantes extranjeros.',
    ideal: 'Eventos con asistentes internacionales, team days culturales.',
  },
  {
    num: '09',
    titulo: 'Quiz night corporativo',
    desc: 'Un presentador profesional conduce una noche de preguntas y respuestas por equipos con categorías personalizadas para la empresa: historia de la compañia, trivia del sector, cultura general. Muy competitivo, muy divertido y no necesita espacio especial.',
    ideal: 'Afterwork en sala privada de bar o restaurante. Grupos de 20-100 personas.',
  },
  {
    num: '10',
    titulo: 'Yincana urbana',
    desc: 'Los equipos compiten resolviendo retos y pistas por el centro de la ciudad o por las instalaciones de la empresa. Hay versiones digitales con app y versiones clásicas con sobre y mapa. La yincana genera conversación espontánea y competitividad sana entre departamentos.',
    ideal: 'Team days, bienvenidas a nuevos empleados, integración de equipos remotos.',
  },
];

export default function BlogEventoEmpresaIdeas() {
  return (
    <>
      <Helmet>
        <title>10 ideas para eventos de empresa originales en España 2026 | XPEAK</title>
        <meta name="description" content="Diez ideas para eventos de empresa: cocina, escape room, magia, jazz, DJ, flamenco y más. Cuándo encaja cada una y cuánto cuesta la música." />
        <link rel="canonical" href="https://xpeak.es/blog/ideas-eventos-empresa-originales" />
        <meta property="og:title" content="10 ideas para eventos de empresa originales 2026 | XPEAK Blog" />
        <meta property="og:description" content="Diez ideas para eventos de empresa: cocina, escape room, magia, jazz, DJ, flamenco y más. Cuándo encaja cada una y cuánto cuesta la música." />
        <meta property="og:url" content="https://xpeak.es/blog/ideas-eventos-empresa-originales" />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
      </Helmet>
      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#6D28D9' }}>XPEAK</a>
          <div className="flex items-center gap-3">
            <a href="/blog" className="text-xs font-bold" style={{ color: '#3d3d4e' }}>Blog</a>
            <a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#6D28D9,#B8941E)', color: '#000' }}>Unirse</a>
          </div>
        </nav>
        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6 transition-opacity hover:opacity-70" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#6D28D9' }}>Eventos de empresa · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">10 ideas para eventos de empresa originales en España (2026)</h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>Diez ideas para que tu equipo no mire el reloj. Ponemos precio solo donde sabemos de dónde sale; en el resto, pide dos o tres presupuestos.</p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
          </div>
          <div className="space-y-8">
            {IDEAS.map(idea => (
              <section key={idea.num} className="p-5 sm:p-6 rounded-2xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.07)' }}>
                <div className="flex items-start gap-4 mb-3">
                  <span className="text-3xl font-black flex-shrink-0" style={{ color: 'rgba(109,40,217,0.25)' }}>{idea.num}</span>
                  <h2 className="text-lg font-black leading-tight pt-0.5">{idea.titulo}</h2>
                </div>
                <p className="text-base leading-relaxed mb-4" style={{ color: '#222' }}>{idea.desc}</p>
                <div className="flex flex-col sm:flex-row gap-3">
                  {idea.precio && (
                  <div className="flex-1 p-3 rounded-xl" style={{ background: 'rgba(109,40,217,0.06)', border: '1px solid rgba(109,40,217,0.12)' }}>
                    <p className="text-[0.75rem] font-bold uppercase tracking-widest mb-1" style={{ color: 'rgba(109,40,217,0.6)' }}>Precio orientativo</p>
                    <p className="text-sm font-black" style={{ color: '#6D28D9' }}>{idea.precio}</p>
                  </div>
                  )}
                  <div className="flex-1 p-3 rounded-xl" style={{ background: 'rgba(0,0,0,0.025)', border: '1px solid rgba(0,0,0,0.06)' }}>
                    <p className="text-[0.75rem] font-bold uppercase tracking-widest mb-1" style={{ color: '#555' }}>Ideal para</p>
                    <p className="text-xs leading-snug" style={{ color: '#222' }}>{idea.ideal}</p>
                  </div>
                </div>
              </section>
            ))}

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

            <section className="rounded-2xl p-6 sm:p-8 text-center" style={{ background: 'rgba(109,40,217,0.05)', border: '1px solid rgba(109,40,217,0.15)' }}>
              <p className="text-base font-black mb-2">Organiza tu evento de empresa con XPEAK</p>
              <p className="text-xs mb-5" style={{ color: '#444' }}>DJs, magos, grupos musicales, bartenders y animadores. Mira perfiles y escríbeles con tu fecha.</p>
              <a href="/directorio/dj"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-black text-sm transition-all hover:scale-105"
                style={{ background: 'linear-gradient(90deg,#6D28D9,#B8941E)', color: '#000' }}>
                Ver profesionales para eventos
              </a>
            </section>
          </div>
          <BlogAuthor />
          <BlogShare />
        </main>
        <BlogRelatedPosts currentSlug='/blog/ideas-eventos-empresa-originales' tag='Eventos' />
        <CtaProfesional slug="" origen="blog" />
        <FooterPublic />
        <BlogScrollCTA role="empresario" storageKey="xpeak_scrollcta_evento_empresa_ideas" articlePath="/blog/ideas-eventos-empresa-originales" />
      </div>
    </>
  );
}
