import { relExterno } from '@/lib/relExterno';
import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Scissors, Search, Zap } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import { DatoCurioso, FotoAncha, Subrayado } from '@/components/blog-dj/Piezas';

/**
 * Artículo de peluquería a domicilio, rehecho con el molde de revista (21 dic 2026).
 * Precios de partida y consejos: una peluquera profesional de bodas, que eligió la opción C
 * («Elige tu peinado»). Fuente externa: Cronoshare.
 * Fotos CC0: rawpixel (recogido, ondas), Alvin Mahmudov y Anne Edgar vía StockSnap (trenza, flores), Candace McDaniel (tijeras).
 */
const RUTA = '/blog/peluqueria-domicilio-eventos-precio';
const CRONOSHARE = 'https://www.cronoshare.com/servicios/peluqueria-bodas';

type Camino = 'busco' | 'soy';

const PEINADOS = [
  {
    id: 'recogido', nombre: 'Recogido', foto: '/images/blog/peluqueria/recogido.jpg', pos: '50% 40%',
    precio: 'desde 120 €', extra: 'La novia, desde 120 €. Una invitada, desde 60 €.',
    texto: 'La novia se peina la primera: así queda lista unas 4 horas antes de que llegue el fotógrafo.',
  },
  {
    id: 'trenza', nombre: 'Trenza', foto: '/images/blog/peluqueria/trenza.jpg', pos: '50% 55%',
    precio: 'desde 40 €', extra: 'Para novia, invitada o madrina.',
    texto: 'Cada pelo es distinto, y cada trenza lleva el tiempo que necesite.',
  },
  {
    id: 'ondas', nombre: 'Ondas', foto: '/images/blog/peluqueria/ondas.jpg', pos: '50% 50%',
    precio: 'desde 40 €', extra: 'Para novia, invitada o madrina.',
    texto: 'Un peinado suelto también se cuida: se dedica a cada persona su tiempo.',
  },
];

const FAQ = [
  { q: '¿Cuánto cuesta una peluquera a domicilio para una boda?', a: 'Una peluquera profesional con experiencia en bodas parte de 120 € por el peinado de la novia, 60 € por el de una invitada y 40 € por una trenza o unas ondas. Son precios de partida: el final depende del peinado y de cada persona. Cronoshare sitúa el servicio de peluquería de boda entre 100 y 150 €.' },
  { q: '¿Cuánto se tarda en peinar a una novia?', a: 'Depende del peinado y del pelo de cada una, y no hay un tiempo único. A cada persona se le dedica el suyo. Pregúntale a la peluquera cuánto necesita para tu peinado y cuántas personas peina ese día.' },
  { q: '¿A quién se peina primero?', a: 'A la novia. Así queda lista con tiempo, unas 4 horas antes de que llegue el fotógrafo, y el resto del grupo se peina después.' },
  { q: '¿Se puede pedir el mismo precio para todas las novias?', a: 'No. Cada novia es un mundo y el trato es totalmente personalizado, así que lo normal es que la peluquera te dé el precio después de ver qué peinado quieres.' },
];

const INDICE: { id: string; label: string; camino?: Camino }[] = [
  { id: 'peinado', label: 'Elige tu peinado' },
  { id: 'precios', label: 'Lo que cuesta, en una cifra' },
  { id: 'elegir', label: 'Cómo elegir bien', camino: 'busco' },
  { id: 'soy', label: 'Si eres peluquera', camino: 'soy' },
  { id: 'preguntas', label: 'Preguntas frecuentes' },
];

export default function BlogPeluqueriaEventos() {
  const [camino, setCamino] = useState<Camino>('busco');
  const [sel, setSel] = useState(0);
  const peinado = PEINADOS[sel];

  useEffect(() => {
    if (window.location.hash === '#soy') setCamino('soy');
  }, []);

  const irA = (id: string, c?: Camino) => {
    if (c) setCamino(c);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }));
  };

  const url = `https://xpeak.es${RUTA}`;
  const titulo = 'Peluquería a domicilio para eventos: precios y qué incluye en España (2027)';
  const structuredData = {
    '@context': 'https://schema.org', '@type': 'Article', headline: titulo,
    description: 'Cuánto cuesta una peluquera a domicilio para una boda o un evento: precios de partida por peinado y cómo elegirla.',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    datePublished: '2026-09-09', dateModified: '2026-12-21', url, mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  };
  const breadcrumb = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
      { '@type': 'ListItem', position: 3, name: titulo, item: url },
    ],
  };
  const faqStructured = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  const indice = (
    <nav aria-label="Índice del artículo" className="my-10 lg:my-0 py-1 pl-5" style={{ borderLeft: '4px solid #DB2777' }}>
      <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#BE185D' }}>En este artículo</p>
      <ul className="space-y-2.5">
        {INDICE.map(i => (
          <li key={i.id}>
            <a href={`#${i.id}`} onClick={e => { e.preventDefault(); irA(i.id, i.camino); }} className="text-base lg:text-sm font-bold hover:underline underline-offset-4" style={{ color: '#161412' }}>{i.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <>
      <Helmet>
        <title>Peluquería a domicilio para eventos: precios 2027 | XPEAK</title>
        <meta name="description" content="Cuánto cuesta una peluquera a domicilio para una boda o un evento: recogido de novia desde 120 €, invitada desde 60 €, trenzas y ondas desde 40 €." />
        <meta name="keywords" content="peluquera a domicilio precio, peinado novia precio, peluquería a domicilio eventos España, contratar peluquera evento 2027" />
        <link rel="canonical" href={url} />
        <meta property="og:title" content="Peluquería a domicilio para eventos: precios 2027" />
        <meta property="og:description" content="Cuánto cuesta una peluquera a domicilio para una boda o un evento, peinado por peinado." />
        <meta property="og:url" content={url} />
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
        <nav className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 max-w-7xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#D4AF37' }}>XPEAK</a>
          <a href="/auth?mode=register&role=peluqueria" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
            style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>Unirse</a>
        </nav>
        <a href="/blog" className="block px-4 sm:px-6 lg:px-8 pb-2 max-w-7xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

        <header className="grid lg:grid-cols-2" style={{ background: '#FFD84D' }}>
          <div className="flex flex-col justify-center px-5 sm:px-10 py-10 lg:py-8 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <p className="text-xs font-bold mb-5" style={{ color: '#161412' }}>
              <a href="/">XPEAK</a> › <a href="/contratar-peluqueria">Contratar peluquería</a> › <span>Precios 2027</span>
            </p>
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight leading-[1.1] mb-5" style={{ color: '#161412' }}>
              Peluquería a domicilio para eventos: lo que cuesta cada peinado
            </h1>
            <p className="text-lg sm:text-xl leading-snug mb-6 max-w-xl" style={{ color: '#161412' }}>
              Una novia, una invitada, una trenza, unas ondas. Cada una lleva su tiempo y su precio. Toca el peinado y míralo.
            </p>
            <p className="text-sm font-bold" style={{ color: '#161412' }}>Por Daniel, fundador de XPEAK · 21 de diciembre de 2026 · 3 min</p>
          </div>
          <img src="/images/blog/peluqueria/recogido.jpg" alt="Una peluquera coloca el recogido de una novia junto a una ventana"
            className="w-full h-64 lg:h-full lg:min-h-[30rem] object-cover order-first lg:order-none" />
        </header>

        <section id="peinado" className="scroll-mt-4 px-4 sm:px-6 lg:px-8 py-14" style={{ background: '#FBF3DD' }}>
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-2" style={{ color: '#161412' }}>Elige <Subrayado>tu peinado</Subrayado></h2>
            <p className="text-lg mb-8" style={{ color: '#374151' }}>Toca una foto.</p>
            <div className="grid grid-cols-3 gap-2 sm:gap-6" role="radiogroup" aria-label="Peinado">
              {PEINADOS.map((p, i) => (
                <button key={p.id} type="button" role="radio" aria-checked={sel === i} onClick={() => setSel(i)}
                  className="text-left transition-transform hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
                  style={{ outlineColor: '#DB2777' }}>
                  <img src={p.foto} alt={p.nombre} loading="lazy" className="w-full h-40 sm:h-80 object-cover rounded-2xl"
                    style={{ objectPosition: p.pos, border: `4px solid ${sel === i ? '#DB2777' : 'transparent'}` }} />
                  <span className="block text-base sm:text-2xl font-black mt-2 sm:mt-3" style={{ color: sel === i ? '#BE185D' : '#161412' }}>{p.nombre}</span>
                </button>
              ))}
            </div>
            <div className="mt-10 sm:flex items-end gap-10" aria-live="polite">
              <p className="text-6xl sm:text-8xl font-black tracking-tight leading-none whitespace-nowrap mb-4 sm:mb-0" style={{ color: '#BE185D' }}>{peinado.precio}</p>
              <div className="max-w-xl">
                <p className="text-xl font-black mb-1">{peinado.extra}</p>
                <p className="text-lg leading-snug" style={{ color: '#374151' }}>{peinado.texto}</p>
              </div>
            </div>
            <p className="text-sm mt-6" style={{ color: '#4b5563' }}>Precios de partida de una peluquera profesional que trabaja bodas a domicilio. El precio final depende del peinado y de cada persona.</p>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <article className="min-w-0 pt-12 pb-20">
            <p className="text-xl leading-relaxed mb-10 first-letter:float-left first-letter:text-7xl first-letter:font-black first-letter:leading-[0.85] first-letter:mr-3 first-letter:mt-1 first-letter:text-[#DB2777]" style={{ color: '#222' }}>
              Llevar a la peluquera a casa no es solo cosa de novias, pero ahí es donde más se nota. Una boda tiene hora, fotos y gente esperando, y <Subrayado>cada peinado se hace con calma y a medida</Subrayado>. Por eso no hay un precio único: hay precios de partida.
            </p>

            <div id="precios" className="sm:flex items-center gap-8 py-8 mb-12 scroll-mt-4" style={{ borderTop: '4px solid #161412', borderBottom: '4px solid #161412' }}>
              <p className="text-5xl sm:text-6xl font-black whitespace-nowrap mb-3 sm:mb-0" style={{ color: '#DB2777' }}>120 €</p>
              <div>
                <p className="text-sm font-black mb-1">¿Cuánto cuesta peinar a una novia a domicilio?</p>
                <p className="text-lg leading-snug">El peinado de la novia <Subrayado>parte de 120 €</Subrayado>; el de una invitada, de 60 €. Cronoshare sitúa el servicio de peluquería de boda <a href={CRONOSHARE} target="_blank" rel={relExterno(CRONOSHARE)} className="underline">entre 100 y 150 €</a>.</p>
              </div>
            </div>

            <FotoAncha src="/images/blog/peluqueria/novia-flores.jpg" alt="Novia de espaldas con una trenza adornada con flores entre árboles en flor" pie="Una trenza con flores: cada novia pide algo distinto." />

            <div className="lg:hidden">{indice}</div>

            <h2 className="text-3xl sm:text-4xl font-black mt-14 mb-4">¿Y tú quién eres?</h2>
            <div className="flex gap-6 sm:gap-10 mb-8" role="tablist" style={{ borderBottom: '2px solid #E7E2D6' }}>
              {([
                { id: 'busco', titulo: 'Busco peluquera', Icon: Search, color: '#2563EB' },
                { id: 'soy', titulo: 'Soy peluquera', Icon: Scissors, color: '#047857' },
              ] as const).map(({ id, titulo: t, Icon, color }) => (
                <button key={id} type="button" role="tab" aria-selected={camino === id} aria-controls={`camino-${id}`}
                  onClick={() => setCamino(id)} className="flex items-center gap-2 pb-3 -mb-[2px] text-xl sm:text-2xl font-black"
                  style={{ color: camino === id ? color : '#6B7280', borderBottom: `6px solid ${camino === id ? color : 'transparent'}` }}>
                  <Icon size={24} /> {t}
                </button>
              ))}
            </div>

            {/* Los dos caminos van siempre en el HTML (Google los lee); solo se oculta uno. */}
            <div id="camino-busco" role="tabpanel" hidden={camino !== 'busco'}>
              <h2 id="elegir" className="text-2xl font-black mb-3 scroll-mt-4">Cómo elegir bien</h2>
              <ul className="space-y-3 mb-3 list-disc pl-5 text-base leading-relaxed" style={{ color: '#222' }}>
                <li><strong>Pide el precio para tu peinado,</strong> no uno genérico: cada novia es un mundo y el trato es personalizado.</li>
                <li><strong>Pregunta cuánto tiempo necesita</strong> para tu peinado y cuántas personas peina ese día. No es lo mismo una novia sola que un grupo.</li>
                <li><strong>La novia, la primera.</strong> <Subrayado>Queda lista unas 4 horas antes del fotógrafo</Subrayado> y el resto se peina después.</li>
              </ul>
              <DatoCurioso titulo="Truco" color="#2563EB">Enséñale una foto del peinado que quieres. Con eso, el precio y el tiempo salen al momento.</DatoCurioso>
              <div className="rounded-3xl p-6 my-8 text-center" style={{ background: '#2563EB', color: '#fff' }}>
                <p className="text-2xl font-black mb-1">¿Ya sabes la fecha?</p>
                <p className="text-base mb-4">Mira peluqueras de XPEAK, cada una con sus precios y sus fotos.</p>
                <a href="/contratar-peluqueria" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black text-base" style={{ background: '#fff', color: '#1D4ED8' }}>
                  <Zap size={17} /> Ver peluqueras
                </a>
              </div>
            </div>

            <div id="camino-soy" role="tabpanel" hidden={camino !== 'soy'}>
              <h2 id="soy" className="text-2xl font-black mb-3 scroll-mt-4">Si eres peluquera: pon precio de partida</h2>
              <p className="text-base leading-relaxed mb-2" style={{ color: '#222' }}>
                Cada novia es un mundo, así que un precio cerrado se te queda corto. <Subrayado>Publica un «desde»</Subrayado> por peinado (novia, invitada, trenza, ondas) y ajústalo cuando veas qué quiere cada una.
              </p>
              <DatoCurioso color="#047857">Una foto de tu trabajo vende más que cualquier tarifa: ponla junto a cada precio.</DatoCurioso>
              <div className="rounded-3xl p-6 my-8 text-center" style={{ background: '#047857', color: '#fff' }}>
                <p className="text-2xl font-black mb-1">Que te encuentren con tus precios puestos</p>
                <p className="text-base mb-4">Crea tu perfil de peluquera en XPEAK con tus fotos y tus tarifas.</p>
                <a href="/auth?mode=register&role=peluqueria" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black text-base" style={{ background: '#fff', color: '#047857' }}>
                  <Zap size={17} /> Crear mi perfil
                </a>
              </div>
            </div>

            <h2 id="preguntas" className="text-2xl font-black mb-4 mt-10 scroll-mt-4">Preguntas frecuentes</h2>
            <div className="mb-8" style={{ borderTop: '1px solid #E7E2D6' }}>
              {FAQ.map(f => (
                <details key={f.q} className="py-4" style={{ borderBottom: '1px solid #E7E2D6' }}>
                  <summary className="text-lg font-bold cursor-pointer">{f.q}</summary>
                  <p className="text-base leading-relaxed mt-2" style={{ color: '#374151' }}>{f.a}</p>
                </details>
              ))}
            </div>

            <p className="text-xs mt-6 leading-relaxed" style={{ color: '#4b5563' }}>
              Precios de partida: una peluquera profesional de bodas a domicilio. Referencia externa: <a href={CRONOSHARE} target="_blank" rel={relExterno(CRONOSHARE)} className="underline">Cronoshare, peluquería para bodas</a>.
              Fotos con licencia CC0: rawpixel (recogido y ondas), Alvin Mahmudov y Anne Edgar en <a href="https://stocksnap.io" target="_blank" rel="noopener noreferrer" className="underline">StockSnap</a> (trenza y flores).
            </p>
            <BlogAuthor />
            <BlogShare />
          </article>
          <aside className="hidden lg:block pt-4">
            <div className="sticky top-20">{indice}</div>
          </aside>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><BlogRelatedPosts currentSlug={RUTA} tag="Maquillaje" /></div>
        <FooterPublic />
      </div>
    </>
  );
}
