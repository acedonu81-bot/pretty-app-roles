import { Helmet } from 'react-helmet-async';
import { Zap, TrendingUp, Star } from 'lucide-react';
import CtaProfesional from '@/components/CtaProfesional';
import PreciosDj from '@/components/PreciosDj';
import { COMUNION, discoMovilTexto, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import { euros, rangoHoras } from '@/data/tarifasDj';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';

/** Solo la comida, con el cubierto medio de la Asociación Española de Consumidores. */
const COMIDA = [30, 50, 80].map(n => ({ que: `Comida para ${n} personas, a ${COMUNION.cubierto}`, precio: `${euros(n * parseInt(COMUNION.cubierto))} €` }));

const FAQ = [
  { q: '¿Cuánto cuesta una comunión de media en España?', a: `De media, ${COMUNION.media} en 2026, según la Asociación Española de Consumidores. La comida es lo que más pesa: el cubierto sale por ${COMUNION.cubierto} de media.` },
  { q: '¿Cuántos invitados es lo habitual en una comunión?', a: 'No hay un número oficial. Haz la lista en dos partes, familia cercana y el resto, y calcula el cubierto con cada una. Verás enseguida cuánto te cuesta la segunda.' },
  { q: '¿Se puede ahorrar en el DJ de la comunión?', a: `Sí. Pregunta al restaurante si ya tiene altavoces: así contratas solo al DJ. Si no hay, ${discoMovilTexto(4)}, con el equipo puesto.` },
  { q: '¿El fotógrafo de la comunión también hace vídeo?', a: 'Algunos sí. Si quieres las dos cosas, pide un solo presupuesto y compáralo con el de contratarlas por separado.' },
];

export default function BlogComunionCosto() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: '¿Cuánto cuesta una comunión en España? Presupuesto completo 2027',
    description: 'Una comunión cuesta de media 6.800 € en 2026. Cuánto sale la comida según los invitados, el DJ, la animación y el mago, con la fuente de cada precio.',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    datePublished: '2026-05-23',
    dateModified: '2026-12-27',
    url: 'https://xpeak.es/blog/cuanto-cuesta-una-comunion-en-espana',
    mainEntityOfPage: { '@type': 'WebPage', '@id': 'https://xpeak.es/blog/cuanto-cuesta-una-comunion-en-espana' },
  };
  const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: '¿Cuánto cuesta una comunión en España? Presupuesto completo 2027', item: 'https://xpeak.es/blog/cuanto-cuesta-una-comunion-en-espana' },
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
        <title>Cuánto cuesta una comunión en España 2027 | XPEAK</title>
        <meta name="description" content="Una comunión cuesta de media 6.800 € en 2026. Cuánto sale la comida según los invitados, el DJ, la animación y el mago, con la fuente de cada precio." />
        <meta name="keywords" content="cuánto cuesta una comunión, precio comunión España, presupuesto comunión 2027, comunión precio total" />
        <link rel="canonical" href="https://xpeak.es/blog/cuanto-cuesta-una-comunion-en-espana" />
        <meta property="og:title" content="¿Cuánto cuesta una comunión en España? Presupuesto 2027" />
        <meta property="og:description" content="Una comunión cuesta de media 6.800 € en 2026. Cuánto sale la comida según los invitados, el DJ, la animación y el mago, con la fuente de cada precio." />
        <meta property="og:url" content="https://xpeak.es/blog/cuanto-cuesta-una-comunion-en-espana" />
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
            <a href="/" className="hover:text-[#8A6D0F] transition-colors">XPEAK</a> › <a href="/blog" className="hover:text-[#8A6D0F] transition-colors">Blog</a> › <span>Presupuesto comunión</span>
          </p>

          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={14} style={{ color: '#6D28D9' }} />
            <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#6D28D9' }}>Blog · Guía de precios</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight mb-4 leading-tight">
            ¿Cuánto cuesta una comunión en España? Presupuesto completo 2027
          </h1>
          <p className="text-sm mb-8" style={{ color: '#555' }}>XPEAK · 27 de diciembre de 2026 · 4 min de lectura</p>

          <p className="text-base leading-relaxed mb-6" style={{ color: '#222' }}>
            De media, <strong style={{ color: '#111' }}>{COMUNION.media}</strong>, según la Asociación Española de Consumidores en 2026. La mayor parte se va en la comida, así que el número de invitados lo decide casi todo.
          </p>

          <h2 className="text-xl font-black mb-4">Cuánto cuesta cada cosa</h2>
          <div className="mb-10">
            <PreciosDj
              filas={[
                { que: 'Comunión completa, gasto medio', precio: COMUNION.media },
                ...COMIDA,
                { que: 'Solo el DJ, 4 horas', precio: rangoHoras(4) },
                { que: 'Disco móvil, el DJ con su equipo, 4 horas', precio: rangoDiscoMovil(4) },
                { que: 'Animación infantil', precio: COMUNION.animacion },
                { que: 'Mago', precio: COMUNION.mago },
                { que: 'Mesa dulce', precio: COMUNION.mesaDulce },
              ]}
              fuentes={['comunion', 'xpeak', 'disco']}
            >
              El cubierto va de {COMUNION.cubiertoRango} según el sitio y el menú. Para fotógrafo, traje y recordatorios no tenemos una fuente fiable: pide dos o tres presupuestos con el mismo encargo.
            </PreciosDj>
          </div>

          <h2 className="text-xl font-black mb-4">Cómo ahorrar sin sacrificar calidad</h2>
          <ul className="space-y-3 mb-10">
            {[
              { label: 'Huye de los domingos de mayo', text: 'Es cuando todo el mundo celebra. Un sábado, o una fecha fuera de mayo y junio, te da más sitios donde elegir y más margen para negociar.' },
              { label: 'Junta servicios', text: 'Pregunta al DJ si también anima a los niños, y al fotógrafo si hace vídeo. Un solo encargo da pie a pedir mejor precio.' },
              { label: 'Menú aparte para los niños', text: 'Comen menos y quieren otra cosa. Pide precio de menú infantil y no pagues por ellos un cubierto de adulto.' },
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
                Profesionales para comuniones
              </span>
              <h2 className="text-xl font-black mb-2 leading-snug">DJ, fotógrafo y animadores para tu comunión</h2>
              <p className="text-base mb-5 leading-relaxed" style={{ color: 'rgba(255,255,255,0.6)' }}>
                Mira perfiles y precios, y escríbeles con tu fecha.
              </p>
              <a href="/auth?mode=register&role=empresario"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black text-sm transition-all hover:scale-105"
                style={{ background: 'linear-gradient(90deg,#6D28D9,#B8941E)', color: '#000' }}>
                <Zap size={15} /> Ver profesionales disponibles
              </a>
            </div>
            <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4" style={{ background: 'rgba(0,0,0,0.02)' }}>
              <div>
                <p className="text-sm font-black mb-0.5">¿Eres DJ o fotógrafo de comuniones?</p>
                <p className="text-xs" style={{ color: '#333' }}>Crea tu perfil y empieza a recibir solicitudes</p>
              </div>
              <a href="/auth?mode=register"
                className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs transition-all hover:scale-105"
                style={{ background: 'rgba(109,40,217,0.1)', color: '#6D28D9', border: '1px solid rgba(109,40,217,0.25)', whiteSpace: 'nowrap' }}>
                Crear perfil →
              </a>
            </div>
          </div>

          <div className="mt-12">
            <h2 className="text-lg font-black mb-5" style={{ color: '#111' }}>Artículos relacionados</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { href: '/blog/comuniones-guia-completa', tag: 'Hub Comuniones', title: 'Comuniones en España: guía completa 2027', desc: 'Presupuesto, DJ, fotógrafo, catering y animación para tu comunión.' },
                { href: '/blog/disco-movil-para-comuniones', tag: 'DJ', title: 'Disco móvil para comuniones: precios 2027', desc: 'Qué incluye el servicio y cómo elegir el DJ.' },
                { href: '/blog/catering-comuniones-precio-persona', tag: 'Catering', title: 'Catering para comuniones: precio por persona', desc: 'Formatos, precios y cómo ahorrar sin perder calidad.' },
                { href: '/blog/animadores-infantiles-comuniones-cumpleanos', tag: 'Staff', title: 'Animadores infantiles: precios 2027', desc: 'Tipos de animación y cuánto cuestan.' },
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
          <BlogEmailCapture variant="presupuestos" intent="contratar-dj" articlePath="/blog/cuanto-cuesta-una-comunion-en-espana" />
        <BlogRelatedPosts currentSlug='/blog/cuanto-cuesta-una-comunion-en-espana' tag='Eventos' />
        <CtaProfesional slug="" origen="blog" />
        <FooterPublic />
        <BlogScrollCTA role="empresario" storageKey="xpeak_scrollcta_comunion_costo" articlePath="/blog/cuanto-cuesta-una-comunion-en-espana" />
      </div>
    </>
  );
}
