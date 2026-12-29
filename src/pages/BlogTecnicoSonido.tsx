import { Helmet } from 'react-helmet-async';
import { Zap, TrendingUp, Star } from 'lucide-react';
import SueldosConvenio from '@/components/SueldosConvenio';
import { CONVENIO } from '@/data/convenioDiscoteca';
import { rangoDiscoMovil } from '@/data/preciosDjFuentes';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';

const FAQ = [
  { q: '¿Cuánto cuesta un técnico de sonido para un evento?', a: `No hay una tarifa oficial para eventos: depende de las horas, del montaje y de quién pone el equipo. La única referencia pública es el convenio de discotecas, que marca ${CONVENIO.sonido.dia} brutos por día suelto para un oficial de sonido. A eso se suman el equipo y el montaje.` },
  { q: '¿Cuándo necesito contratar un técnico de sonido?', a: 'Cuando hay música en directo, varios micrófonos o mucha gente. En una fiesta pequeña con un DJ no hace falta: el propio DJ controla su sonido. En un concierto, una gala o un congreso, no te la juegues.' },
  { q: '¿Qué diferencia hay entre técnico FOH y técnico de monitor?', a: 'El técnico FOH (Front of House) mezcla el sonido que escucha el público desde la mesa principal. El técnico de monitor mezcla el sonido que escuchan los artistas en el escenario. En eventos grandes se necesitan ambos; en eventos medianos, uno puede hacer las dos funciones.' },
  { q: '¿El técnico de sonido lleva su propio equipo?', a: 'Depende del acuerdo. Algunos técnicos trabajan con el PA del venue; otros son autónomos y llevan su propio sistema (PA, mesa, procesadores). Pregunta siempre quién pone el equipo: cambia mucho el precio.' },
  { q: '¿Con cuánta antelación hay que contratar el técnico de sonido?', a: 'Para bodas y eventos corporativos, con 2-4 semanas es suficiente. Para festivales y conciertos, al menos 1-2 meses para coordinar riders de artistas y confirmaciones técnicas con el venue.' },
];

export default function BlogTecnicoSonido() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Técnico de sonido para eventos: funciones y precios en España (2026)',
    description: 'Qué hace un técnico de sonido en un evento, cuándo te hace falta, cuánto marca el convenio de 2026 y qué tiene que incluir el presupuesto.',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    datePublished: '2026-05-23',
    dateModified: '2026-12-27',
    url: 'https://xpeak.es/blog/tecnico-de-sonido-para-eventos',
    mainEntityOfPage: { '@type': 'WebPage', '@id': 'https://xpeak.es/blog/tecnico-de-sonido-para-eventos' },
  };
  const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Técnico de sonido para eventos: funciones y precios en España (2026)', item: 'https://xpeak.es/blog/tecnico-de-sonido-para-eventos' },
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
        <title>Técnico de sonido eventos: precios 2026 | XPEAK</title>
        <meta name="description" content="Qué hace un técnico de sonido en un evento, cuándo te hace falta, cuánto marca el convenio de 2026 y qué tiene que incluir el presupuesto." />
        <meta name="keywords" content="técnico de sonido precio, técnico sonido eventos España, cuánto cobra técnico sonido, contratar técnico sonido boda" />
        <link rel="canonical" href="https://xpeak.es/blog/tecnico-de-sonido-para-eventos" />
        <meta property="og:title" content="Técnico de sonido para eventos: precios 2026" />
        <meta property="og:description" content="Qué hace un técnico de sonido en un evento, cuándo te hace falta, cuánto marca el convenio de 2026 y qué tiene que incluir el presupuesto." />
        <meta property="og:url" content="https://xpeak.es/blog/tecnico-de-sonido-para-eventos" />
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
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#6D28D9' }}>XPEAK</a>
          <a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
            style={{ background: 'linear-gradient(90deg,#6D28D9,#B8941E)', color: '#000' }}>
            Unirse
          </a>
        </nav>

        <a href="/blog" className="block px-4 sm:px-6 pb-2 max-w-5xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
        <article className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-20 sm:pb-24">

          <p className="text-xs mb-6 font-bold" style={{ color: '#666' }}>
            <a href="/" className="hover:text-[#8A6D0F] transition-colors">XPEAK</a> › <a href="/blog" className="hover:text-[#8A6D0F] transition-colors">Blog</a> › <span>Técnico de sonido</span>
          </p>

          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={14} style={{ color: '#6D28D9' }} />
            <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#6D28D9' }}>Blog · Guía de precios</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight mb-4 leading-tight">
            Técnico de sonido para eventos: funciones y precios en España (2026)
          </h1>
          <p className="text-sm mb-8" style={{ color: '#555' }}>XPEAK · 27 de diciembre de 2026 · 4 min de lectura</p>

          <p className="text-base leading-relaxed mb-6" style={{ color: '#222' }}>
            El técnico de sonido es el profesional invisible que hace que todo suene bien: mezcla las voces, controla los graves, evita los acoples y garantiza que el artista se escuche con claridad desde cualquier punto del espacio. Sin él, incluso el mejor DJ o la mejor banda pueden sonar mal. Te contamos qué hace, cuándo te hace falta y qué referencia hay de precio.
          </p>

          <div className="p-4 rounded-xl mb-8" style={{ background: 'rgba(109,40,217,0.06)', border: '1px solid rgba(109,40,217,0.15)' }}>
            <p className="text-sm font-bold mb-1" style={{ color: '#6D28D9' }}>Resumen rápido</p>
            <p className="text-sm leading-relaxed" style={{ color: '#333' }}>
              Si solo va a pinchar un DJ, no lo necesitas. Si hay banda, discursos o varios micros, sí. No hay tarifa oficial para eventos, así que pide el precio con el equipo y el montaje incluidos.
            </p>
          </div>

          <h2 className="text-xl font-black mb-4">Cuánto cobra</h2>
          <div className="mb-10">
            <SueldosConvenio puestos={['sonido']} color="#6D28D9" />
            <p className="text-base leading-relaxed mt-4" style={{ color: '#222' }}>Es un sueldo, no el precio de un evento. Al presupuesto se le suman el equipo, el transporte y el montaje. Si lo que quieres es música con su propio sonido, una disco móvil lo trae todo por {rangoDiscoMovil(6)} las 6 horas, según las que publican precio en XPEAK.</p>
          </div>

          <h2 className="text-xl font-black mb-4">Qué hace exactamente un técnico de sonido</h2>
          <ul className="space-y-3 mb-10">
            {[
              { label: 'Montaje y prueba de sonido', text: 'Llega 2-4 horas antes del evento para montar el sistema de PA, conectar todos los inputs (micros, instrumentos, líneas) y hacer la prueba de sonido con los artistas.' },
              { label: 'Mezcla en tiempo real', text: 'Durante el evento ajusta volúmenes, ecualizadores y efectos en tiempo real para que el sonido sea óptimo en cada momento: discurso, actuación, baile.' },
              { label: 'Gestión de riders técnicos', text: 'En eventos con artistas, coordina los riders técnicos (lista de necesidades de sonido) y asegura que el venue cumple los requisitos antes del día del evento.' },
              { label: 'Prevención de problemas', text: 'Evita acoples, distorsión y cortes de sonido. Detecta problemas técnicos antes de que afecten al espectáculo.' },
            ].map(item => (
              <li key={item.label} className="flex gap-3">
                <Star size={13} className="flex-shrink-0 mt-0.5" style={{ color: '#6D28D9' }} />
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

          <div className="rounded-2xl overflow-hidden mb-2" style={{ border: '1px solid rgba(109,40,217,0.2)' }}>
            <div className="p-8" style={{ background: 'linear-gradient(135deg,#0e0e14 0%,#181410 100%)', color: '#fff', borderBottom: '1px solid rgba(109,40,217,0.15)' }}>
              <span className="text-[0.75rem] font-black uppercase tracking-widest px-2.5 py-1 rounded-full mb-3 inline-block"
                style={{ background: 'rgba(109,40,217,0.12)', color: '#6D28D9', border: '1px solid rgba(109,40,217,0.25)' }}>
                ¿Eres técnico de sonido?
              </span>
              <h2 className="text-xl font-black mb-2 leading-snug">Publica tu perfil y recibe solicitudes de eventos</h2>
              <p className="text-base mb-5 leading-relaxed" style={{ color: 'rgba(255,255,255,0.6)' }}>
                Crea tu perfil en XPEAK, publica tus tarifas y activa Flash Booking para disponibilidad urgente.
              </p>
              <a href="/auth?mode=register&role=tecnico"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black text-sm transition-all hover:scale-105"
                style={{ background: 'linear-gradient(90deg,#6D28D9,#B8941E)', color: '#000' }}>
                <Zap size={15} /> Crear mi perfil
              </a>
            </div>
            <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4" style={{ background: 'rgba(0,0,0,0.02)' }}>
              <div>
                <p className="text-sm font-black mb-0.5">¿Buscas técnico de sonido para tu evento?</p>
                <p className="text-xs" style={{ color: '#333' }}>Directorio verificado · Tarifas públicas</p>
              </div>
              <a href="/contratar-tecnico-sonido"
                className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs transition-all hover:scale-105"
                style={{ background: 'rgba(109,40,217,0.1)', color: '#6D28D9', border: '1px solid rgba(109,40,217,0.25)', whiteSpace: 'nowrap' }}>
                Ver técnicos →
              </a>
            </div>
          </div>

          <div className="mt-12">
            <h2 className="text-lg font-black mb-5" style={{ color: '#111' }}>Artículos relacionados</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { href: '/blog/cuanto-cobra-un-dj-en-espana', tag: 'DJ', title: '¿Cuánto cobra un DJ en España?', desc: 'Precios de DJs según experiencia y ciudad.' },
                { href: '/blog/como-organizar-evento-corporativo', tag: 'Eventos', title: 'Cómo organizar un evento corporativo', desc: 'Checklist completo: sonido, AV y proveedores.' },
                { href: '/blog/staff-de-discoteca-funciones-y-salario', tag: 'Staff', title: 'Staff de discoteca: funciones y sueldos', desc: 'Todos los perfiles de personal de sala y sus tarifas.' },
              ].map(p => (
                <a key={p.href} href={p.href}
                  className="block p-5 rounded-2xl transition-all hover:scale-[1.02]"
                  style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.08)' }}>
                  <span className="inline-block text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded mb-2"
                    style={{ background: 'rgba(109,40,217,0.1)', color: '#6D28D9', border: '1px solid rgba(109,40,217,0.18)' }}>{p.tag}</span>
                  <p className="text-sm font-black leading-snug mb-1">{p.title}</p>
                  <p className="text-sm leading-relaxed" style={{ color: '#333' }}>{p.desc}</p>
                </a>
              ))}
            </div>
          </div>
          <BlogAuthor />
          <BlogShare />
        </article>
          <BlogEmailCapture variant="guia" intent="ser-profesional" articlePath="/blog/tecnico-de-sonido-para-eventos" />
        <BlogRelatedPosts currentSlug='/blog/tecnico-de-sonido-para-eventos' tag='Eventos' />
        <FooterPublic />
        <BlogScrollCTA role="general" storageKey="xpeak_scrollcta_tecnico_sonido" articlePath="/blog/tecnico-de-sonido-para-eventos" />
      </div>
    </>
  );
}
