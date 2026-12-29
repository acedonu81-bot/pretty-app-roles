import { Helmet } from 'react-helmet-async';
import { Zap, TrendingUp, Star } from 'lucide-react';
import PreciosOficio from '@/components/PreciosOficio';
import { MAQUILLAJE, respuestaMaquillaje } from '@/data/preciosOficios';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import DJResourcesAffiliate from '@/components/DJResourcesAffiliate';

const FAQ = [
  { q: '¿Cuánto cuesta una maquilladora para eventos?', a: respuestaMaquillaje },
  { q: '¿La maquilladora lleva sus propios productos?', a: 'Sí, siempre. Una maquilladora profesional lleva su maletín completo con productos de marcas profesionales (MAC, NARS, Charlotte Tilbury, etc.). Solo debes comunicar alergias o preferencias de acabado (natural, glam, smoky).' },
  { q: '¿Es necesaria la prueba de maquillaje para una boda?', a: 'Se recomienda siempre, sobre todo para la novia. Sirve para ajustar colores y ver cuánto aguanta. Pregunta si va incluida, porque muchos salones la cobran aparte.' },
  { q: '¿Con cuánta antelación hay que reservar la maquilladora?', a: 'Para bodas en temporada alta (mayo-julio, septiembre-octubre), al menos 3-4 meses. Para eventos corporativos o sesiones de foto, con 1-2 semanas suele ser suficiente.' },
];

export default function BlogMaquillajeEventos() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Maquilladora para eventos: precios y qué incluye en España (2026)',
    description: 'Cuánto cobra una maquilladora para bodas y eventos en 2026: novia, invitada y prueba, con precios publicados por salones y qué incluye el servicio.',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    datePublished: '2026-05-23',
    dateModified: '2026-12-27',
    url: 'https://xpeak.es/blog/maquilladora-para-eventos-precio',
    mainEntityOfPage: { '@type': 'WebPage', '@id': 'https://xpeak.es/blog/maquilladora-para-eventos-precio' },
  };
  const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Maquilladora para eventos: precios y qué incluye en España (2026)', item: 'https://xpeak.es/blog/maquilladora-para-eventos-precio' },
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
        <title>Maquilladora para eventos: precios 2026 | XPEAK</title>
        <meta name="description" content="Cuánto cobra una maquilladora para bodas y eventos en 2026: novia, invitada y prueba, con precios publicados por salones y qué incluye el servicio." />
        <meta name="keywords" content="maquilladora eventos precio, maquilladora boda precio, contratar maquilladora evento España, precio maquillaje profesional 2026" />
        <link rel="canonical" href="https://xpeak.es/blog/maquilladora-para-eventos-precio" />
        <meta property="og:title" content="Maquilladora para eventos: precios 2026" />
        <meta property="og:description" content="Cuánto cobra una maquilladora para bodas y eventos en 2026: novia, invitada y prueba, con precios publicados por salones y qué incluye el servicio." />
        <meta property="og:url" content="https://xpeak.es/blog/maquilladora-para-eventos-precio" />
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
            <a href="/" className="hover:text-[#8A6D0F] transition-colors">XPEAK</a> › <a href="/contratar-maquillaje" className="hover:text-[#8A6D0F] transition-colors">Contratar maquilladora</a> › <span>Precios</span>
          </p>

          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={14} style={{ color: '#DB2777' }} />
            <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#DB2777' }}>Blog · Guía de precios</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight mb-4 leading-tight">
            Maquilladora para eventos: precios y qué incluye en España (2026)
          </h1>
          <p className="text-sm mb-8" style={{ color: '#555' }}>XPEAK · 27 de diciembre de 2026 · 4 min de lectura</p>

          <p className="text-base leading-relaxed mb-6" style={{ color: '#222' }}>
            Contratar una maquilladora profesional para un evento no es solo cosa de novias. Bodas, comuniones, galas corporativas, sesiones de foto y vídeo: en todos estos contextos la imagen importa y el maquillaje profesional marca la diferencia. Aquí tienes cuánto cuesta y de dónde sale cada cifra.
          </p>

          <div className="p-4 rounded-xl mb-8" style={{ background: 'rgba(219,39,119,0.06)', border: '1px solid rgba(219,39,119,0.15)' }}>
            <p className="text-sm font-bold mb-1" style={{ color: '#DB2777' }}>Resumen rápido</p>
            <p className="text-sm leading-relaxed" style={{ color: '#333' }}>
              Maquillaje de novia: <strong style={{ color: '#111' }}>{MAQUILLAJE.novia}</strong>. Invitada o madrina: <strong style={{ color: '#111' }}>{MAQUILLAJE.invitada}</strong>. La prueba, aparte: <strong style={{ color: '#111' }}>{MAQUILLAJE.prueba}</strong>. Son precios de salón; a domicilio suele costar más.
            </p>
          </div>

          <h2 className="text-xl font-black mb-4">Cuánto cuesta una maquilladora</h2>
          <div className="mb-10"><PreciosOficio oficio="maquillaje" /></div>

          <h2 className="text-xl font-black mb-4">Qué incluye el servicio de maquillaje profesional</h2>
          <ul className="space-y-3 mb-10">
            {[
              { label: 'Maletín profesional completo', text: 'Productos de gama alta (primers, bases, correctores, sombras, labiales, fixers). No necesitas llevar nada.' },
              { label: 'Adaptación al tipo de piel', text: 'Maquillaje adaptado a piel seca, grasa o mixta, y al tono natural. Las buenas profesionales hacen una breve consulta antes de empezar.' },
              { label: 'Durabilidad larga jornada', text: 'El maquillaje de evento está formulado para durar 8-12 horas con fijadores profesionales, resistente a la humedad y al calor.' },
              { label: 'Desplazamiento', text: 'Muchas maquilladores se desplazan al domicilio o al hotel. Confirma si el desplazamiento tiene suplemento.' },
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
                ¿Eres maquilladora?
              </span>
              <h2 className="text-xl font-black mb-2 leading-snug">Publica tu perfil y recibe bookings de eventos</h2>
              <p className="text-base mb-5 leading-relaxed" style={{ color: 'rgba(255,255,255,0.6)' }}>
                Sube tu portfolio, publica tus tarifas y activa Flash Booking para disponibilidad de última hora.
              </p>
              <a href="/auth?mode=register&role=makeup"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black text-sm transition-all hover:scale-105"
                style={{ background: 'linear-gradient(90deg,#DB2777,#B8941E)', color: '#000' }}>
                <Zap size={15} /> Crear mi perfil
              </a>
            </div>
            <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4" style={{ background: 'rgba(0,0,0,0.02)' }}>
              <div>
                <p className="text-sm font-black mb-0.5">¿Buscas maquilladora para tu evento?</p>
                <p className="text-xs" style={{ color: '#333' }}>Directorio verificado · Tarifas públicas · Flash Booking</p>
              </div>
              <a href="/contratar-maquillaje"
                className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs transition-all hover:scale-105"
                style={{ background: 'rgba(219,39,119,0.1)', color: '#DB2777', border: '1px solid rgba(219,39,119,0.25)', whiteSpace: 'nowrap' }}>
                Ver maquilladoras →
              </a>
            </div>
          </div>

          <div className="mt-12">
            <h2 className="text-lg font-black mb-5" style={{ color: '#111' }}>Artículos relacionados</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { href: '/blog/maquillaje-nupcial-precio-guia', tag: 'Maquillaje', title: 'Maquillaje nupcial: precios y guía 2026', desc: 'Guía específica de maquillaje para novias.' },
                { href: '/blog/fotografo-boda', tag: 'Fotografía', title: 'Fotógrafo de bodas: precio y guía 2026', desc: 'Cómo elegir el fotógrafo perfecto para tu boda.' },
                { href: '/blog/cuanto-cuesta-una-boda-en-espana', tag: 'Bodas', title: '¿Cuánto cuesta una boda en España?', desc: 'Presupuesto completo por partidas para 2026.' },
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
          <DJResourcesAffiliate role="maquillaje" />
          <BlogAuthor />
          <BlogShare />
        </article>
          <BlogEmailCapture variant="presupuestos" intent="contratar-makeup" articlePath="/blog/maquilladora-para-eventos-precio" />
        <BlogRelatedPosts currentSlug='/blog/maquilladora-para-eventos-precio' tag='Maquillaje' />
        <FooterPublic />
        <BlogScrollCTA role="makeup" storageKey="xpeak_scrollcta_maquillaje_eventos" articlePath="/blog/maquilladora-para-eventos-precio" />
      </div>
    </>
  );
}
