import { relExterno } from '@/lib/relExterno';
import { useState, type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import type { LucideIcon } from 'lucide-react';
import { Subrayado } from '@/components/blog-dj/Piezas';
import { logEvent } from '@/lib/track';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';

/**
 * Armazón de las guías para profesionales (30 dic 2026): cabecera, datos para
 * Google, índice, pestañas y preguntas. Lo que cuenta cada una (la pieza que se
 * toca, el orden, el color y los textos) va en su propio archivo: Daniel no
 * quiere artículos hechos en serie.
 */
export interface Credito { autor: string; url: string; licencia: string; licenciaUrl?: string }
export interface Foto { src: string; alt: string; pos?: string; credito: Credito }
type Camino = { id: string; titulo: string; Icon: LucideIcon; color: string; indice: { id: string; label: string }[]; contenido: ReactNode };
export interface GuiaProps {
  path: string; titulo: string; h1: string; metaDesc: string; entradilla: string; publicada: string;
  migas: { nombre: string; href?: string }[];
  foto: Foto; color: string;
  pieza: ReactNode; indice: { id: string; label: string }[];
  children: ReactNode;
  pregunta: string; caminos: [Camino, Camino];
  faqs: { q: string; a: string }[];
  sigue: ReactNode; tag: string;
  /** Día de la última revisión del texto, si no es el del lanzamiento de las guías. */
  revisada?: { iso: string; texto: string };
}

const LICENCIAS: Record<string, string> = {
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/', 'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/',
  'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/', 'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/', 'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'CC BY 2.5': 'https://creativecommons.org/licenses/by/2.5/',
  'CC BY-SA 2.5': 'https://creativecommons.org/licenses/by-sa/2.5/',
  'CC BY-SA 3.0 es': 'https://creativecommons.org/licenses/by-sa/3.0/es/',
  'CC BY-SA 3.0 de': 'https://creativecommons.org/licenses/by-sa/3.0/de/',
  'CC BY-SA 2.1 es': 'https://creativecommons.org/licenses/by-sa/2.1/es/',
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0/', 'Arte Libre': 'https://artlibre.org/licence/lal/es/',
};
export const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: relExterno(href) } : {})} className="font-bold underline underline-offset-4">{children}</a>
);
export const Firma = ({ c }: { c: Credito }) => (
  <>Foto: <A href={c.url}>{c.autor}</A>{LICENCIAS[c.licencia] ? <>, <A href={LICENCIAS[c.licencia]}>{c.licencia}</A></> : `, ${c.licencia}`}.</>
);
export const P = ({ children }: { children: ReactNode }) => <p className="text-lg leading-relaxed mb-5" style={{ color: '#222' }}>{children}</p>;
export const H2 = ({ id, children }: { id?: string; children: ReactNode }) => <h2 id={id} className="text-2xl sm:text-3xl font-black mt-14 mb-4 scroll-mt-4">{children}</h2>;
export const S = Subrayado;
export const Lista = ({ filas, color }: { filas: { que: string; como: ReactNode }[]; color: string }) => (
  <ol className="mb-6">{filas.map(f => (
    <li key={f.que} className="sm:grid grid-cols-[12rem_1fr] gap-6 py-4" style={{ borderTop: '1px solid #E7E2D6' }}>
      <span className="block text-xl font-black" style={{ color }}>{f.que}</span>
      <span className="block text-lg leading-relaxed" style={{ color: '#222' }}>{f.como}</span>
    </li>))}</ol>
);
export const Cifra = ({ n, color, children }: { n: string; color: string; children: ReactNode }) => (
  <div className="sm:flex items-center gap-8 py-8 mb-12" style={{ borderTop: '4px solid #161412', borderBottom: '4px solid #161412' }}>
    <p className="text-5xl sm:text-6xl font-black whitespace-nowrap mb-3 sm:mb-0" style={{ color }}>{n}</p>
    <p className="text-lg leading-snug">{children}</p>
  </div>
);
export const FotoGrande = ({ foto, pie }: { foto: Foto; pie?: string }) => (
  <figure className="my-10">
    <img src={foto.src} alt={foto.alt} loading="lazy" className="w-full h-64 sm:h-[28rem] object-cover" style={{ objectPosition: foto.pos }} />
    <figcaption className="text-sm mt-2" style={{ color: '#4b5563' }}>{pie} <Firma c={foto.credito} /></figcaption>
  </figure>
);
export const Invitacion = ({ titulo, texto, boton, href, color, alPulsar }: { titulo: string; texto?: string; boton: string; href: string; color: string; alPulsar?: () => void }) => (
  <div className="p-7 sm:p-10 my-10 text-center" style={{ background: color, color: '#fff' }}>
    <p className="text-3xl font-black mb-2">{titulo}</p>
    {texto && <p className="text-lg mb-6">{texto}</p>}
    <a href={href} onClick={alPulsar} className="inline-block mt-3 px-7 py-3.5 rounded-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>{boton}</a>
  </div>
);

export default function GuiaRevista(g: GuiaProps) {
  const [camino, setCamino] = useState(g.caminos[0].id);
  const { iso, texto } = g.revisada ?? { iso: '2026-12-30', texto: '30 de diciembre de 2026' };
  const url = `https://xpeak.es${g.path}`;
  const imagen = `https://xpeak.es${g.foto.src}`;
  const irA = (id: string, c?: string) => {
    if (c) setCamino(c);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }));
  };
  const articulo = {
    '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.metaDesc,
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } },
    datePublished: g.publicada, dateModified: iso, url, image: imagen, mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  };
  const faqDatos = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: g.faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  const migasDatos = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: g.migas[g.migas.length - 1].nombre, item: url },
  ] };
  const entradas: { id: string; label: string; camino?: string }[] = [
    ...g.indice, ...g.caminos.flatMap(c => c.indice.map(i => ({ ...i, camino: c.id }))), { id: 'preguntas', label: 'Preguntas frecuentes' },
  ];
  const indice = (
    <nav aria-label="Índice del artículo" className="my-10 lg:my-0 py-1 pl-5" style={{ borderLeft: `4px solid ${g.color}` }}>
      <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: g.color }}>En este artículo</p>
      <ul className="space-y-2.5">{entradas.map(i => (
        <li key={i.id}><a href={`#${i.id}`} onClick={e => { e.preventDefault(); irA(i.id, i.camino); }} className="text-base lg:text-sm font-bold hover:underline underline-offset-4" style={{ color: '#161412' }}>{i.label}</a></li>
      ))}</ul>
    </nav>
  );

  return (
    <>
      <Helmet>
        <title>{`${g.titulo} | XPEAK`}</title>
        <meta name="description" content={g.metaDesc} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={g.titulo} />
        <meta property="og:description" content={g.metaDesc} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content={imagen} />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={imagen} />
        <script type="application/ld+json">{JSON.stringify(articulo)}</script>
        <script type="application/ld+json">{JSON.stringify(faqDatos)}</script>
        <script type="application/ld+json">{JSON.stringify(migasDatos)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#fff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 max-w-7xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#1a1208' }}>XPEAK</a>
          <a href="/auth?mode=register" className="px-4 py-2 rounded-lg text-sm font-bold" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#1a1208' }}>Unirse</a>
        </nav>
        <a href="/blog" className="block px-4 sm:px-6 lg:px-8 pb-2 max-w-7xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

        <header className="grid lg:grid-cols-2" style={{ background: '#FFD84D', color: '#161412' }}>
          <div className="flex flex-col justify-center px-5 sm:px-10 py-10 lg:py-12 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <p className="text-xs font-bold mb-5"><a href="/">XPEAK</a>{g.migas.map(m => <span key={m.nombre}> › {m.href ? <a href={m.href}>{m.nombre}</a> : m.nombre}</span>)}</p>
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight leading-[1.1] mb-5">{g.h1}</h1>
            <p className="text-lg sm:text-xl leading-snug mb-6 max-w-xl">{g.entradilla}</p>
            <p className="text-sm font-bold">Por Daniel, fundador de XPEAK · Actualizado el <time dateTime={iso}>{texto}</time></p>
          </div>
          <figure className="relative order-first lg:order-none lg:min-h-[32rem]">
            <img src={g.foto.src} alt={g.foto.alt} className="block w-full h-80 sm:h-[30rem] lg:absolute lg:inset-0 lg:h-full object-cover" style={{ objectPosition: g.foto.pos }} />
            <figcaption className="absolute left-0 bottom-0 px-2 py-1 text-[10px]" style={{ background: 'rgba(0,0,0,.7)', color: '#fff' }}><Firma c={g.foto.credito} /></figcaption>
          </figure>
        </header>

        {g.pieza}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <article className="min-w-0 pt-12 pb-20">
            {g.children}
            <div className="lg:hidden">{indice}</div>

            <h2 className="text-3xl sm:text-4xl font-black mt-14 mb-4">{g.pregunta}</h2>
            <div className="flex gap-6 sm:gap-10 mb-8" role="tablist" style={{ borderBottom: '2px solid #E7E2D6' }}>
              {g.caminos.map(({ id, titulo, Icon, color }) => (
                <button key={id} type="button" role="tab" aria-selected={camino === id} aria-controls={`camino-${id}`}
                  onClick={() => { setCamino(id); void logEvent('cta_click', g.path, `blog_guia camino ${id}`); }}
                  className="flex items-center gap-2 pb-3 -mb-[2px] text-lg sm:text-2xl font-black text-left"
                  style={{ color: camino === id ? color : '#6B7280', borderBottom: `6px solid ${camino === id ? color : 'transparent'}` }}><Icon size={22} className="hidden sm:block shrink-0" /> {titulo}</button>))}
            </div>
            {/* Los dos caminos van siempre en el HTML (Google los lee); solo se oculta uno. */}
            {g.caminos.map(c => <div key={c.id} id={`camino-${c.id}`} role="tabpanel" hidden={camino !== c.id} className="[&>h2:first-child]:mt-0">{c.contenido}</div>)}

            <h2 id="preguntas" className="text-2xl sm:text-3xl font-black mb-4 mt-12 scroll-mt-4">Preguntas frecuentes</h2>
            <div className="mb-8" style={{ borderTop: '1px solid #E7E2D6' }}>{g.faqs.map(f => (
              <details key={f.q} className="py-4" style={{ borderBottom: '1px solid #E7E2D6' }}>
                <summary className="text-lg font-bold cursor-pointer">{f.q}</summary>
                <p className="text-base leading-relaxed mt-2" style={{ color: '#374151' }}>{f.a}</p>
              </details>))}</div>
            <p className="text-base mb-8">{g.sigue}</p>
            <BlogAuthor />
            <BlogShare />
          </article>
          <aside className="hidden lg:block pt-12"><div className="sticky top-20">{indice}</div></aside>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><BlogRelatedPosts currentSlug={g.path} tag={g.tag} /></div>
        <FooterPublic />
      </div>
    </>
  );
}
