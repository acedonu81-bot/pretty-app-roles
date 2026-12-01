import { lazy, Suspense, useState, type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogAuthor from '@/components/BlogAuthor';
import BlogShare from '@/components/BlogShare';
import { logEvent } from '@/lib/track';
import { Estrella } from '@/components/navidad/Navidad';

const ParticularRequestModal = lazy(() => import('@/components/ParticularRequestModal'));

// Plantilla de los blogs de la campaña de Navidad 2026 (1 dic): misma línea que
// la portada (verde abeto y dorado). Precios: solo rangos que publican agencias
// y profesionales en España, nunca cifras inventadas.
const VERDE = '#1E4634';
const ORO = '#B8941E';

export type FilaPrecio = { tipo: string; precio: string; incluye: string };
export type Faq = { q: string; a: string };

export default function BlogNavidad(props: {
  slug: string; title: string; metaDesc: string; h1: string; entradilla: string; migas: string;
  fecha: string; fechaIso: string; antetitulo: string;
  precios?: { titulo: string; filas: FilaPrecio[]; nota: string };
  faqs: Faq[]; servicio: string; tipoEvento: string; ctaTitulo: string; ctaTexto: string;
  children: ReactNode;
}) {
  const url = `https://xpeak.es${props.slug}`;
  const [pedir, setPedir] = useState(false);
  const abrir = (donde: string) => { void logEvent('cta_click', props.slug, `blog_navidad pedir ${donde}`); setPedir(true); };
  const article = {
    '@context': 'https://schema.org', '@type': 'Article', headline: props.h1, description: props.metaDesc,
    datePublished: props.fechaIso, dateModified: props.fechaIso,
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } },
    image: 'https://xpeak.es/og-image.jpg', url,
  };
  const faq = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: props.faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: props.migas, item: url },
  ] };

  const Cta = ({ donde }: { donde: string }) => (
    <section className="relative overflow-hidden rounded-2xl p-6 sm:p-8 text-center"
      style={{ background: 'radial-gradient(120% 140% at 50% 0%, #1E4634 0%, #0F2A1E 55%, #07140E 100%)', border: '1px solid rgba(212,175,55,0.6)' }}>
      <Estrella ancho={34} className="mx-auto" />
      <p className="mt-3 text-lg sm:text-xl font-black" style={{ color: '#FFF8E7' }}>{props.ctaTitulo}</p>
      <p className="mt-2 mb-5 text-sm" style={{ color: 'rgba(255,248,231,0.85)' }}>{props.ctaTexto}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button onClick={() => abrir(donde)} className="rounded-xl px-6 py-3 text-sm font-black"
          style={{ background: 'linear-gradient(90deg,#F3D774,#D4AF37 55%,#B8941E)', color: '#1a1208' }}>Pedir presupuesto</button>
        <a href="/navidad" onClick={() => void logEvent('cta_click', props.slug, `blog_navidad especial ${donde}`)}
          className="rounded-xl px-5 py-3 text-sm font-bold" style={{ color: '#F3D774', border: '1px solid rgba(243,215,116,0.45)' }}>Ver especial Navidad</a>
      </div>
    </section>
  );

  return (
    <>
      <Helmet>
        <title>{props.title}</title>
        <meta name="description" content={props.metaDesc} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={props.title} />
        <meta property="og:description" content={props.metaDesc} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(faq)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>
      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#1a1208' }}>XPEAK</a>
          <div className="flex items-center gap-3">
            <a href="/blog" className="text-xs font-bold" style={{ color: '#3d3d4e' }}>Blog</a>
            <button onClick={() => abrir('nav')} className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#1a1208' }}>Pedir presupuesto</button>
          </div>
        </nav>
        <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6 hover:opacity-70" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
          <header className="mb-8">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-3" style={{ color: VERDE }}><Estrella ancho={14} /> {props.antetitulo}</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">{props.h1}</h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>{props.entradilla}</p>
            <time dateTime={props.fechaIso} className="text-xs mt-3 block" style={{ color: '#666' }}>{props.fecha}</time>
          </header>
          <div className="space-y-10 blog-navidad">
            {props.precios && (
              <section>
                <h2 className="text-lg font-black mb-4">{props.precios.titulo}</h2>
                <div className="overflow-x-auto rounded-xl" style={{ border: '1px solid rgba(0,0,0,0.08)' }}>
                  <table className="w-full text-sm">
                    <thead><tr style={{ background: 'rgba(30,70,52,0.08)' }}>
                      <th className="text-left px-4 py-3 font-bold">Servicio</th>
                      <th className="px-4 py-3 font-bold text-right">Precio orientativo</th>
                      <th className="px-4 py-3 font-bold text-left hidden sm:table-cell">Qué suele incluir</th>
                    </tr></thead>
                    <tbody>{props.precios.filas.map(r => (
                      <tr key={r.tipo} style={{ borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                        <td className="px-4 py-3 font-medium">{r.tipo}</td>
                        <td className="px-4 py-3 text-right font-black whitespace-nowrap" style={{ color: ORO }}>{r.precio}</td>
                        <td className="px-4 py-3 hidden sm:table-cell" style={{ color: '#3d3d4e' }}>{r.incluye}</td>
                      </tr>))}</tbody>
                  </table>
                </div>
                <p className="text-xs mt-3" style={{ color: '#555' }}>{props.precios.nota}</p>
              </section>
            )}
            {props.children}
            <Cta donde="medio" />
            <section>
              <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
              <div className="space-y-4">{props.faqs.map(f => (
                <div key={f.q} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.07)' }}>
                  <h3 className="text-sm font-bold mb-2">{f.q}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: '#444' }}>{f.a}</p>
                </div>))}</div>
            </section>
            <Cta donde="final" />
          </div>
          <BlogAuthor />
          <BlogShare />
        </main>
        <BlogRelatedPosts currentSlug={props.slug} tag="Navidad" />
        <FooterPublic />
      </div>
      {pedir && (
        <Suspense fallback={null}>
          <ParticularRequestModal onClose={() => setPedir(false)} inicial={{ service: props.servicio, eventType: props.tipoEvento }} />
        </Suspense>
      )}
    </>
  );
}

// Bloques de texto con el estilo de los blogs.
export const Seccion = ({ titulo, children }: { titulo: string; children: ReactNode }) => (
  <section>
    <h2 className="text-lg font-black mb-4">{titulo}</h2>
    <div className="space-y-4 text-base leading-relaxed" style={{ color: '#222' }}>{children}</div>
  </section>
);
export const Tarjetas = ({ items }: { items: { t: string; d: string }[] }) => (
  <div className="space-y-3">{items.map(i => (
    <div key={i.t} className="p-4 rounded-xl" style={{ background: 'rgba(30,70,52,0.04)', border: '1px solid rgba(30,70,52,0.12)' }}>
      <p className="text-sm font-black mb-1">{i.t}</p>
      <p className="text-sm leading-relaxed" style={{ color: '#3d3d4e' }}>{i.d}</p>
    </div>))}</div>
);
