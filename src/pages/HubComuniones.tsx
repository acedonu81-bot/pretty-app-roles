import { Helmet } from 'react-helmet-async';
import PreciosDj from '@/components/PreciosDj';
import { COMUNION, discoMovilTexto, rangoDiscoMovil, soloDjTexto } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogAuthor from '@/components/BlogAuthor';

const ARTICLES = [
  { href: '/blog/cuanto-cuesta-una-comunion-en-espana', tag: 'Presupuesto', title: '¿Cuánto cuesta una comunión en España 2027?', desc: 'Desglose por partidas: catering, DJ, fotógrafo, animación y decoración.' },
  { href: '/blog/dj-para-comunion-precio', tag: 'Música', title: 'DJ para comunión: precio y qué incluye 2027', desc: 'Precios por horas, DJ vs disco móvil y qué música poner.' },
  { href: '/blog/fotografo-para-comunion-precio', tag: 'Fotografía', title: 'Fotógrafo para comunión: precio y guía 2027', desc: 'Paquetes, precios por ciudad y checklist antes de contratar.' },
  { href: '/blog/disco-movil-para-comuniones', tag: 'Música', title: 'Disco móvil comuniones: precio y qué incluye', desc: 'Paquetes, diferencias con DJ y cómo elegir para tu comunión.' },
  { href: '/blog/catering-comuniones-precio-persona', tag: 'Catering', title: 'Catering comuniones: precio por persona 2027', desc: 'Precios por formato (aperitivo, banquete, todo incluido) y consejos para ahorrar.' },
  { href: '/blog/animadores-infantiles-comuniones-cumpleanos', tag: 'Animación', title: 'Animadores infantiles: precios 2027 España', desc: 'Tipos de animación, ratios por edad y qué preguntar antes de contratar.' },
];

const FAQ = [
  { q: '¿Cuánto cuesta una comunión en España en 2027?', a: `De media, ${COMUNION.media}, según la Asociación Española de Consumidores en 2026. El cubierto sale por ${COMUNION.cubierto} de media, entre ${COMUNION.cubiertoRango}, así que lo que más cuenta es cuánta gente invitas.` },
  { q: '¿DJ o disco móvil para una comunión?', a: `Si el restaurante tiene sonido, basta con el DJ. Si no, pide una disco móvil, que trae altavoces y luces. ${soloDjTexto(4)}, y ${discoMovilTexto(4)}.` },
  { q: '¿Qué animación se contrata para una comunión?', a: `Un animador con juegos, un mago o un hinchable. Según Cronoshare, la animación cuesta ${COMUNION.animacion} y un mago ${COMUNION.mago}. Di cuántos niños van y de qué edad: con muchos, pide más de una persona.` },
  { q: '¿Con cuánta antelación organizar una comunión?', a: 'Las comuniones se celebran mayoritariamente en mayo y junio. Empieza a reservar los proveedores principales (finca o restaurante, fotógrafo, catering) con 8-12 meses de antelación. DJ, animadores y decoración pueden reservarse con 3-4 meses.' },
];

const article = { '@context': 'https://schema.org', '@type': 'Article', headline: 'Comuniones en España: guía completa de presupuesto y profesionales (2027)', description: 'Organizar una comunión en España: cuesta de media 6.800 €. Precio del cubierto, el DJ, la disco móvil, la animación y el mago, con su fuente.', datePublished: '2026-05-28', dateModified: '2026-12-27', author: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' }, publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } }, image: 'https://xpeak.es/og-image.jpg', url: 'https://xpeak.es/blog/comuniones-guia-completa' };
const faqSchema = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' }, { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' }, { '@type': 'ListItem', position: 3, name: 'Comuniones guía completa', item: 'https://xpeak.es/blog/comuniones-guia-completa' }] };

const TAG_COLOR: Record<string, string> = { Presupuesto: '#6D28D9', Música: '#a78bfa', Fotografía: '#818cf8', Catering: '#fbbf24', Animación: '#34d399' };

export default function HubComuniones() {
  return (
    <>
      <Helmet>
        <title>Comuniones España: guía completa presupuesto 2027 | XPEAK</title>
        <meta name="description" content="Organizar una comunión en España: cuesta de media 6.800 €. Precio del cubierto, el DJ, la disco móvil, la animación y el mago, con su fuente." />
        <link rel="canonical" href="https://xpeak.es/blog/comuniones-guia-completa" />
        <meta property="og:title" content="Comuniones España: guía completa presupuesto 2027 | XPEAK" />
        <meta property="og:description" content="Organizar una comunión en España: cuesta de media 6.800 €. Precio del cubierto, el DJ, la disco móvil, la animación y el mago, con su fuente." />
        <meta property="og:url" content="https://xpeak.es/blog/comuniones-guia-completa" />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>
      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#6D28D9' }}>XPEAK</a>
          <div className="flex items-center gap-3">
            <a href="/blog" className="text-xs font-bold hidden sm:block" style={{ color: '#3d3d4e' }}>Blog</a>
            <a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#6D28D9,#B8941E)', color: '#000' }}>Unirse</a>
          </div>
        </nav>
        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6 transition-opacity hover:opacity-70" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#6D28D9' }}>Comuniones · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">Comuniones en España: guía completa de presupuesto y profesionales (2027)</h1>
            <p className="text-sm leading-relaxed" style={{ color: '#3d3d4e' }}>Cuánto cuesta, a quién necesitas y cómo no llevarte sorpresas ese día.</p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
          </div>
          <div className="space-y-10">
            <section>
              <p className="text-sm leading-relaxed" style={{ color: '#222' }}>Una comunión tiene dos audiencias completamente distintas: los niños que quieren bailar reggaeton y las tías que quieren hablar tranquilas. Coordinar bien los proveedores para que ambos lo pasen bien es la clave de una buena organización. Esta guía reúne todas las guías de XPEAK sobre comuniones en un solo lugar.</p>
            </section>
            <section>
              <h2 className="text-lg font-black mb-4">Guías por profesional y partida</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ARTICLES.map(a => (
                  <a key={a.href} href={a.href} data-articulo className="block p-4 rounded-xl transition-all hover:scale-[1.02]" style={{ background: 'rgba(0,0,0,0.025)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}>
                    <span className="inline-block text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded mb-2" style={{ background: 'rgba(109,40,217,0.1)', color: TAG_COLOR[a.tag] || '#6D28D9', border: `1px solid ${TAG_COLOR[a.tag] || '#6D28D9'}22` }}>{a.tag}</span>
                    <p data-articulo-titulo className="text-sm font-black leading-snug mb-1">{a.title}</p>
                    <p className="text-xs leading-relaxed" style={{ color: '#333' }}>{a.desc}</p>
                  </a>
                ))}
              </div>
            </section>
            <section>
              <h2 className="text-lg font-black mb-4">Cuánto cuesta cada cosa</h2>
              <PreciosDj
                filas={[
                  { que: 'Comunión completa, gasto medio', precio: COMUNION.media },
                  { que: 'Cubierto por persona, media', precio: COMUNION.cubierto },
                  { que: 'Solo el DJ, 4 horas', precio: rangoHoras(4) },
                  { que: 'Disco móvil, el DJ con su equipo, 4 horas', precio: rangoDiscoMovil(4) },
                  { que: 'Animación infantil', precio: COMUNION.animacion },
                  { que: 'Mago', precio: COMUNION.mago },
                  { que: 'Mesa dulce', precio: COMUNION.mesaDulce },
                ]}
                fuentes={['comunion', 'xpeak', 'disco']}
              />
            </section>
            <section>
              <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
              <div className="space-y-4">
                {FAQ.map(f => (
                  <div key={f.q} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}>
                    <p className="text-sm font-bold mb-2">{f.q}</p>
                    <p className="text-xs leading-relaxed" style={{ color: '#222' }}>{f.a}</p>
                  </div>
                ))}
              </div>
            </section>
            <div className="p-6 rounded-2xl text-center" style={{ background: 'rgba(109,40,217,0.04)', border: '1px solid rgba(109,40,217,0.12)' }}>
              <p className="text-sm font-black mb-2">¿Organizas una comunión?</p>
              <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>XPEAK tiene DJs, fotógrafos, animadores y camareros para comuniones en toda España. Flash Booking para urgencias.</p>
              <a href="/auth?mode=register&role=empresario" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#6D28D9,#B8941E)', color: '#000' }}>Buscar profesionales para mi comunión →</a>
            </div>
            <BlogAuthor />
          </div>
        </main>
        <BlogRelatedPosts currentSlug='/blog/comuniones-guia-completa' tag='Eventos' />
        <FooterPublic />
      </div>
    </>
  );
}
