import { useEffect, useState, type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { Search, SlidersHorizontal } from 'lucide-react';
import SueldosConvenio from '@/components/SueldosConvenio';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import FichasRealesTira from '@/components/FichasRealesTira';
import { DatoCurioso, FotoAncha, Subrayado } from '@/components/blog-dj/Piezas';
import Mesa from '@/components/blog-sonido/Mesa';
import { CONVENIO, URL_CONVENIO } from '@/data/convenioDiscoteca';
import { rangoDiscoMovil } from '@/data/preciosDjFuentes';
import { logEvent } from '@/lib/track';
import { trackBlogCtaClick } from '@/lib/blogAnalytics';

// Rehecho el 30 dic 2026 como revista, sin el panel amarillo en la portada.
const RUTA = '/blog/tecnico-de-sonido-para-eventos';

const FAQ = [
  { q: '¿Cuánto cuesta un técnico de sonido para un evento?', a: `No hay una tarifa oficial para eventos: depende de las horas, del montaje y de quién pone el equipo. La única referencia pública es el convenio de discotecas, que marca ${CONVENIO.sonido.dia} brutos por día suelto para un oficial de sonido. A eso se suman el equipo y el montaje.` },
  { q: '¿Cuándo necesito contratar un técnico de sonido?', a: 'Cuando hay música en directo, varios micrófonos o mucha gente. En una fiesta pequeña con un DJ no hace falta: el propio DJ controla su sonido. En un concierto, una gala o un congreso, no te la juegues.' },
  { q: '¿Qué diferencia hay entre técnico FOH y técnico de monitor?', a: 'El técnico FOH (Front of House) mezcla el sonido que escucha el público desde la mesa principal. El técnico de monitor mezcla el sonido que escuchan los artistas en el escenario. En eventos grandes se necesitan ambos; en eventos medianos, uno puede hacer las dos funciones.' },
  { q: '¿El técnico de sonido lleva su propio equipo?', a: 'Depende del acuerdo. Algunos técnicos trabajan con el PA del venue; otros son autónomos y llevan su propio sistema (PA, mesa, procesadores). Pregunta siempre quién pone el equipo: cambia mucho el precio.' },
  { q: '¿Con cuánta antelación hay que contratar el técnico de sonido?', a: 'Para bodas y eventos corporativos, con 2-4 semanas es suficiente. Para festivales y conciertos, al menos 1-2 meses para coordinar riders de artistas y confirmaciones técnicas con el venue.' },
];

const DIA = [
  { cuando: 'Antes del evento', que: 'Montaje', como: 'Coloca altavoces y mesa, y conecta micros, instrumentos y líneas.' },
  { cuando: 'Antes de abrir', que: 'Prueba de sonido', como: 'Cada micro y cada instrumento, uno a uno, con quien vaya a actuar.' },
  { cuando: 'Durante el evento', que: 'Mezcla en directo', como: 'Ajusta volúmenes y ecualización en cada momento: discurso, actuación, baile.' },
  { cuando: 'Toda la noche', que: 'Que nada falle', como: 'Caza el acople, la distorsión y el cable que da guerra antes de que lo note la sala.' },
];

const PEDIR = [
  { que: 'Horas', como: 'Desde qué hora monta y hasta cuándo se queda.' },
  { que: 'Equipo', como: 'Quién pone altavoces, mesa y micros: cambia mucho el precio.' },
  { que: 'Transporte y montaje', como: 'Dentro del precio o aparte.' },
  { que: 'Cuántos micros', como: 'Di cuántas personas hablan y si hay música en directo.' },
];

type Camino = 'busco' | 'soy';
const INDICE: { id: string; label: string; camino?: Camino }[] = [
  { id: 'mesa', label: 'Haz la prueba de sonido' },
  { id: 'precio', label: 'Cuánto cobra' },
  { id: 'que-hace', label: 'Qué hace ese día' },
  { id: 'cuando', label: '¿Lo necesitas?', camino: 'busco' },
  { id: 'pedir', label: 'Qué poner en el presupuesto', camino: 'busco' },
  { id: 'trabajo', label: 'Si eres tú', camino: 'soy' },
  { id: 'preguntas', label: 'Preguntas frecuentes' },
];

const P = ({ children }: { children: ReactNode }) => <p className="text-lg leading-relaxed mb-5" style={{ color: '#222' }}>{children}</p>;

export default function BlogTecnicoSonido() {
  const [camino, setCamino] = useState<Camino>('busco');
  useEffect(() => {
    const destino = INDICE.find(i => `#${i.id}` === window.location.hash);
    if (destino?.camino) setCamino(destino.camino);
  }, []);
  const irA = (id: string, c?: Camino) => {
    if (c) setCamino(c);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }));
  };

  const indice = (
    <nav aria-label="Índice del artículo" className="my-10 lg:my-0 py-1 pl-5" style={{ borderLeft: '4px solid #6D28D9' }}>
      <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#6D28D9' }}>En este artículo</p>
      <ul className="space-y-2.5">{INDICE.map(i => (
        <li key={i.id}><a href={`#${i.id}`} onClick={e => { e.preventDefault(); irA(i.id, i.camino); }} className="text-base lg:text-sm font-bold hover:underline underline-offset-4" style={{ color: '#161412' }}>{i.label}</a></li>
      ))}</ul>
    </nav>
  );

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Técnico de sonido para eventos: funciones y precios en España (2026)',
    description: 'Qué hace un técnico de sonido en un evento, cuándo te hace falta, cuánto marca el convenio de 2026 y qué tiene que incluir el presupuesto.',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    datePublished: '2026-05-23',
    dateModified: '2026-12-30',
    image: 'https://xpeak.es/images/blog/sonido/portada.jpg',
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
        <meta property="og:image" content="https://xpeak.es/images/blog/sonido/portada.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://xpeak.es/images/blog/sonido/portada.jpg" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#fff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 max-w-7xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#6D28D9' }}>XPEAK</a>
          <a href="/auth?mode=register&role=tecnico" className="px-4 py-2 rounded-lg text-sm font-bold" style={{ background: '#6D28D9', color: '#fff' }}>Unirse</a>
        </nav>
        <a href="/blog" className="block px-4 sm:px-6 lg:px-8 pb-3 max-w-7xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

        <header>
          <figure className="relative">
            <img src="/images/blog/sonido/portada.jpg" alt="Un técnico de sonido ajusta los faders de una mesa digital en un concierto" className="block w-full h-56 sm:h-80 lg:h-[22rem] object-cover" />
            <figcaption className="absolute right-2 bottom-2 text-xs px-2 py-1 rounded" style={{ background: 'rgba(0,0,0,0.6)', color: '#fff' }}>Foto: Ivan Radic (CC BY 2.0)</figcaption>
          </figure>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10">
            <p className="text-xs font-bold mb-4" style={{ color: '#6D28D9' }}><a href="/">XPEAK</a> › <a href="/blog">Blog</a> › <span>Técnico de sonido</span></p>
            <h1 className="text-3xl sm:text-5xl xl:text-6xl font-black tracking-tight leading-[1.08] mb-5 max-w-4xl">Técnico de sonido para eventos: funciones y precios</h1>
            <p className="text-lg sm:text-2xl leading-snug mb-5 max-w-3xl">Si lo hace bien, nadie se acuerda de él. Qué hace, cuándo te hace falta y qué referencia hay de precio.</p>
            <p className="text-sm font-bold">Por Daniel, fundador de XPEAK · Actualizado el <time dateTime="2026-12-30">30 de diciembre de 2026</time></p>
          </div>
        </header>

        <Mesa articulo={RUTA} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <article className="min-w-0 pt-12 pb-20">
            <div id="precio" className="sm:flex items-center gap-8 py-8 mb-8 scroll-mt-4" style={{ borderTop: '4px solid #161412', borderBottom: '4px solid #161412' }}>
              <p className="text-5xl sm:text-6xl font-black whitespace-nowrap mb-3 sm:mb-0" style={{ color: '#6D28D9' }}>{CONVENIO.sonido.dia}</p>
              <div>
                <h2 className="text-lg font-black mb-1">¿Cuánto cobra un técnico de sonido?</h2>
                <p className="text-lg leading-snug">Es el mínimo bruto por día suelto de un oficial de sonido según el <a href={URL_CONVENIO} target="_blank" rel="noopener noreferrer" className="underline font-bold">convenio de discotecas</a>. No hay tarifa oficial para eventos.</p>
              </div>
            </div>
            <SueldosConvenio puestos={['sonido']} color="#6D28D9" />
            <div className="mt-6">
              <P><Subrayado>Es un sueldo, no el precio de un evento.</Subrayado> Al presupuesto se le suman el equipo, el transporte y el montaje. Si lo que quieres es música con su propio sonido, una disco móvil lo trae todo por {rangoDiscoMovil(6)} las 6 horas, según las que publican precio en XPEAK.</P>
            </div>

            <h2 id="que-hace" className="text-2xl sm:text-3xl font-black mt-12 mb-3 scroll-mt-4">Qué hace ese día</h2>
            <ol className="mb-6">{DIA.map(p => (
              <li key={p.que} className="sm:grid grid-cols-[13rem_1fr] gap-6 py-4" style={{ borderTop: '1px solid #E7E2D6' }}>
                <span className="block"><span className="block text-xs font-black uppercase tracking-widest" style={{ color: '#C2410C' }}>{p.cuando}</span><span className="block text-xl font-black" style={{ color: '#6D28D9' }}>{p.que}</span></span>
                <span className="block text-lg leading-relaxed" style={{ color: '#222' }}>{p.como}</span>
              </li>))}</ol>
            <P>Con artistas, además, coordina el <Subrayado>rider técnico</Subrayado>: la lista de lo que necesitan para sonar, que hay que comprobar con la sala antes del día.</P>
            <FotoAncha src="/images/blog/sonido/sala.jpg" alt="Técnico de sonido en su mesa al fondo de un auditorio con público" pie="La mesa va frente al escenario para oír lo mismo que el público. Foto: Prayitno (CC BY 2.0)." />

            <FichasRealesTira roles={['tecnico']} titulo="Técnicos que ya están en XPEAK" articlePath={RUTA} />

            <div className="lg:hidden">{indice}</div>

            <h2 className="text-3xl sm:text-4xl font-black mt-14 mb-4">¿A qué lado de la mesa estás?</h2>
            <div className="flex gap-6 sm:gap-10 mb-8" role="tablist" style={{ borderBottom: '2px solid #E7E2D6' }}>
              {([
                { id: 'busco', titulo: 'Busco técnico', Icon: Search, color: '#6D28D9' },
                { id: 'soy', titulo: 'Soy técnico', Icon: SlidersHorizontal, color: '#C2410C' },
              ] as const).map(({ id, titulo, Icon, color }) => (
                <button key={id} type="button" role="tab" aria-selected={camino === id} aria-controls={`camino-${id}`}
                  onClick={() => { setCamino(id); void logEvent('cta_click', RUTA, `blog_sonido camino ${id}`); }}
                  className="flex items-center gap-2 pb-3 -mb-[2px] text-lg sm:text-2xl font-black text-left"
                  style={{ color: camino === id ? color : '#6B7280', borderBottom: `6px solid ${camino === id ? color : 'transparent'}` }}><Icon size={22} className="hidden sm:block shrink-0" /> {titulo}</button>))}
            </div>

            {/* Los dos caminos van siempre en el HTML (Google los lee); solo se oculta uno. */}
            <div id="camino-busco" role="tabpanel" hidden={camino !== 'busco'}>
              <h2 id="cuando" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">¿Lo necesitas?</h2>
              <div className="grid sm:grid-cols-2 gap-8 mb-6">
                <div><h3 className="text-xl font-black" style={{ color: '#047857' }}>Sí</h3><P>Banda en directo, discursos, varios micrófonos o mucha gente. En un concierto, una gala o un congreso, no te la juegues.</P></div>
                <div><h3 className="text-xl font-black" style={{ color: '#C2410C' }}>No hace falta</h3><P>Una fiesta pequeña donde solo pincha un DJ: controla su propio sonido.</P></div>
              </div>
              <DatoCurioso titulo="Con cuánta antelación" color="#6D28D9">Boda o evento de empresa: de 2 a 4 semanas. Festival o concierto: de 1 a 2 meses.</DatoCurioso>
              <h2 id="pedir" className="text-2xl sm:text-3xl font-black mb-3 scroll-mt-4">Qué poner en el presupuesto</h2>
              <ol className="mb-6">{PEDIR.map(p => (
                <li key={p.que} className="sm:grid grid-cols-[13rem_1fr] gap-6 py-4" style={{ borderTop: '1px solid #E7E2D6' }}>
                  <span className="block text-xl font-black" style={{ color: '#6D28D9' }}>{p.que}</span>
                  <span className="block text-lg leading-relaxed" style={{ color: '#222' }}>{p.como}</span>
                </li>))}</ol>
              <div className="p-7 sm:p-10 my-10 text-center" style={{ background: '#6D28D9', color: '#fff' }}>
                <p className="text-3xl font-black mb-2">Que se te oiga hasta el fondo</p>
                <p className="text-lg mb-6">Mira quién hay y escríbele con tu fecha.</p>
                <a href="/contratar-tecnico-sonido" onClick={() => trackBlogCtaClick({ component: 'inline', role: 'general', href: '/contratar-tecnico-sonido', article_path: RUTA })}
                  className="inline-block px-7 py-3.5 rounded-xl font-black" style={{ background: '#fff', color: '#4C1D95' }}>Ver técnicos de sonido</a>
              </div>
            </div>

            <div id="camino-soy" role="tabpanel" hidden={camino !== 'soy'}>
              <h2 id="trabajo" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">Di qué traes y qué cobras</h2>
              <P>Pon tu precio con horas, <Subrayado>si llevas equipo propio o trabajas con el de la sala</Subrayado>, y qué va aparte. Quien contrata compara mejor.</P>
              <P>Si empiezas, está explicado en <a href="/blog/como-trabajar-de-tecnico-de-sonido-eventos" className="font-bold underline">cómo trabajar de técnico de sonido</a>.</P>
              <div className="p-7 sm:p-10 my-10 text-center" style={{ background: '#C2410C', color: '#fff' }}>
                <p className="text-3xl font-black mb-2">Que te encuentren para el próximo bolo</p>
                <p className="text-lg mb-6">Crea tu perfil con tus fotos, tu equipo, tu tarifa y tu ciudad.</p>
                <a href="/auth?mode=register&role=tecnico&utm_source=blog&utm_medium=cta&utm_campaign=tecnico-sonido&utm_content=final_crear_perfil"
                  onClick={() => trackBlogCtaClick({ component: 'inline', role: 'general', href: '/auth', article_path: RUTA })}
                  className="inline-block px-7 py-3.5 rounded-xl font-black" style={{ background: '#fff', color: '#7C2D12' }}>Crear mi perfil</a>
              </div>
            </div>

            <h2 id="preguntas" className="text-2xl sm:text-3xl font-black mb-4 mt-12 scroll-mt-4">Preguntas frecuentes</h2>
            <div className="mb-8" style={{ borderTop: '1px solid #E7E2D6' }}>{FAQ.map(f => (
              <details key={f.q} className="py-4" style={{ borderBottom: '1px solid #E7E2D6' }}>
                <summary className="text-lg font-bold cursor-pointer">{f.q}</summary>
                <p className="text-base leading-relaxed mt-2" style={{ color: '#374151' }}>{f.a}</p>
              </details>))}</div>
            <p className="text-xs mb-8" style={{ color: '#4b5563' }}>Sonidos de la mesa, todos CC0, de Freesound: voz de dynamique, acople de Breviceps y una base de disco-funk.</p>
            <BlogAuthor />
            <BlogShare />
          </article>
          <aside className="hidden lg:block pt-12"><div className="sticky top-20">{indice}</div></aside>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><BlogRelatedPosts currentSlug={RUTA} tag="Eventos" /></div>
        <FooterPublic />
      </div>
    </>
  );
}
