import { useEffect, useState, type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { Mic, Search } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogAuthor from '@/components/BlogAuthor';
import BlogShare from '@/components/BlogShare';
import { DatoCurioso, Subrayado } from '@/components/blog-dj/Piezas';
import Teleprompter from '@/components/blog-speaker/Teleprompter';
import { euros } from '@/data/tarifasDj';
import { logEvent } from '@/lib/track';
import { trackBlogCtaClick } from '@/lib/blogAnalytics';

// Rehecho el 29 dic 2026. Las cifras de antes no tenían fuente; ahora son las
// franjas que publica Enric Company (18 may 2026), conferenciante y presentador.
const RUTA = '/blog/cuanto-cobra-un-speaker-de-eventos';
const URL_ARTICULO = `https://xpeak.es${RUTA}`;
const FUENTE = 'https://enriccompany.com/blog/cuanto-cobra-un-conferenciante/';
const HACIENDA = '/blog/cuanto-cobra-un-dj-en-espana#impuestos';
const FOTO = '/images/pexels/roles/speaker.jpg';
const TITULO = 'Cuánto cobra un speaker o presentador de eventos (2027) | XPEAK';
const DESC = 'Cuánto cobran speakers, ponentes y presentadores de eventos en España, por franjas y con su fuente. Qué sube el precio y qué preguntar antes de contratar.';

const FRANJAS = [
  { quien: 'Ponente que empieza', nota: 'Poco tiempo en el circuito o un tema muy concreto', min: 500, max: 1500 },
  { quien: 'Presentador de gala o acto', nota: 'Lleva el evento entero, de principio a fin', min: 1500, max: 6000, destaca: true },
  { quien: 'Ponente con trayectoria', nota: 'Vive de dar conferencias', min: 1500, max: 5000 },
  { quien: 'Cara conocida', nota: 'Deportistas de élite, autores, gente de la tele', min: 5000, max: 20000 },
];
const TOPE = 20000;

const FAQ = [
  { q: '¿Cuánto cobra un presentador de eventos corporativos?', a: 'Entre 1.500 y 6.000 euros por evento si es un presentador profesional, según las franjas que publica el conferenciante y presentador Enric Company (mayo de 2026). Depende de lo conocido que sea, de las horas y de cuánto haya que preparar.' },
  { q: '¿Qué es un keynote speaker y cuánto cobra?', a: 'Es quien da la charla principal sobre un tema propio. Según la misma fuente, de 500 a 1.500 euros si está empezando, de 1.500 a 5.000 con trayectoria y de 5.000 a 20.000 si es una cara conocida.' },
  { q: '¿Un presentador bilingüe cuesta más?', a: 'Suele costar más, porque prepara el guion en dos idiomas. No hay un porcentaje fijo: pide el precio con y sin segundo idioma y compara.' },
  { q: '¿El precio incluye la preparación del evento?', a: 'Pregúntalo siempre. Una llamada previa es habitual; un guion a medida o un ensayo en la sala pueden ir aparte.' },
];

const PASOS = [
  { cuando: 'Antes', que: 'Lee el guion, llama a quien va a subir al escenario y aprende a decir los nombres.' },
  { cuando: 'Al llegar', que: 'Prueba el micro, mira por dónde se sube y pacta una señal con sonido.' },
  { cuando: 'En directo', que: 'Presenta, enlaza y recorta cuando un ponente se alarga.' },
  { cuando: 'Si algo falla', que: 'Habla mientras arreglan el vídeo. Aquí es donde se nota lo que has pagado.' },
];

type Camino = 'busco' | 'soy';
const INDICE: { id: string; label: string; camino?: Camino }[] = [
  { id: 'teleprompter', label: 'Abre tú la gala' },
  { id: 'precio', label: 'Lo que cobran' },
  { id: 'trabajo', label: 'Qué hace por ese dinero' },
  { id: 'cual', label: '¿Presentador o ponente?', camino: 'busco' },
  { id: 'pedir', label: 'Qué contarle para que dé precio', camino: 'busco' },
  { id: 'tarifa', label: 'Si eres tú: cómo poner precio', camino: 'soy' },
  { id: 'preguntas', label: 'Preguntas frecuentes' },
];

const DATOS = [
  { '@context': 'https://schema.org', '@type': 'Article', headline: 'Cuánto cobra un speaker o presentador de eventos en España (2027)', description: DESC, datePublished: '2026-07-16', dateModified: '2026-12-29',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } },
    image: `https://xpeak.es${FOTO}`, url: URL_ARTICULO },
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Cuánto cobra un speaker de eventos', item: URL_ARTICULO } ] },
];

const P = ({ children }: { children: ReactNode }) => <p className="text-lg leading-relaxed mb-5" style={{ color: '#222' }}>{children}</p>;

export default function BlogCuantoCobraSpeakerEventos() {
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
    <nav aria-label="Índice del artículo" className="my-10 lg:my-0 py-1 pl-5" style={{ borderLeft: '4px solid #0F766E' }}>
      <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#0F766E' }}>En este artículo</p>
      <ul className="space-y-2.5">{INDICE.map(i => (
        <li key={i.id}><a href={`#${i.id}`} onClick={e => { e.preventDefault(); irA(i.id, i.camino); }} className="text-base lg:text-sm font-bold hover:underline underline-offset-4" style={{ color: '#161412' }}>{i.label}</a></li>
      ))}</ul>
    </nav>
  );

  return (
    <>
      <Helmet>
        <title>{TITULO}</title>
        <meta name="description" content={DESC} />
        <link rel="canonical" href={URL_ARTICULO} />
        <meta property="og:title" content="Cuánto cobra un speaker de eventos | XPEAK Blog" />
        <meta property="og:description" content={DESC} />
        <meta property="og:url" content={URL_ARTICULO} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content={`https://xpeak.es${FOTO}`} />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        {DATOS.map(d => <script key={d['@type']} type="application/ld+json">{JSON.stringify(d)}</script>)}
      </Helmet>

      <div className="min-h-screen" style={{ background: '#fff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 max-w-7xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#1a1208' }}>XPEAK</a>
          <a href="/auth?mode=register&role=speaker" className="px-4 py-2 rounded-lg text-sm font-bold" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#1a1208' }}>Unirse</a>
        </nav>
        <a href="/blog" className="block px-4 sm:px-6 lg:px-8 pb-2 max-w-7xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

        <header className="grid lg:grid-cols-2" style={{ background: '#FFD84D', color: '#161412' }}>
          <div className="flex flex-col justify-center px-5 sm:px-10 py-10 lg:py-12 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <p className="text-xs font-bold mb-5"><a href="/">XPEAK</a> › <a href="/contratar-speaker">Speakers</a> › <span>Precios 2027</span></p>
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight leading-[1.1] mb-5">Cuánto cobra un speaker o presentador de eventos</h1>
            <p className="text-lg sm:text-xl leading-snug mb-6 max-w-xl">De 500 € a 20.000 € por subirse al mismo escenario. Lo que cambia es quién sube y para qué.</p>
            <p className="text-sm font-bold">Por Daniel, fundador de XPEAK · Actualizado el <time dateTime="2026-12-29">29 de diciembre de 2026</time></p>
          </div>
          <img src={FOTO} alt="Un presentador con micrófono habla ante un grupo de gente de pie" className="block w-full h-64 sm:h-96 lg:h-full lg:min-h-[32rem] object-cover order-first lg:order-none" style={{ objectPosition: '20% 50%' }} />
        </header>

        <Teleprompter articulo={RUTA} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <article className="min-w-0 pt-12 pb-20">
            <div id="precio" className="sm:flex items-center gap-8 py-8 mb-12 scroll-mt-4" style={{ borderTop: '4px solid #161412', borderBottom: '4px solid #161412' }}>
              <p className="text-4xl sm:text-5xl xl:text-6xl font-black whitespace-nowrap mb-3 sm:mb-0" style={{ color: '#0F766E' }}>1.500-6.000 €</p>
              <div>
                <h2 className="text-lg font-black mb-1 xpeak-speakable-question">¿Cuánto cobra un presentador de eventos?</h2>
                <p className="text-lg leading-snug xpeak-speakable-answer">Eso es <Subrayado>por evento y con un presentador profesional</Subrayado>. Un ponente que empieza puede costar 500 €; una cara conocida, 20.000 €.</p>
              </div>
            </div>

            <figure className="mb-14">
              <figcaption className="text-2xl sm:text-3xl font-black mb-6">De quien empieza a quien sale en la tele</figcaption>
              <ul className="space-y-7">{FRANJAS.map(f => (
                <li key={f.quien}>
                  <p className="flex flex-wrap items-baseline justify-between gap-x-4 mb-2">
                    <span className="text-lg sm:text-xl font-black">{f.quien}</span>
                    <span className="text-xl sm:text-2xl font-black whitespace-nowrap" style={{ color: '#0F766E' }}>{euros(f.min)}-{euros(f.max)} €</span>
                  </p>
                  <span className="relative block h-6" style={{ background: '#F1EFE8' }}>
                    <span className="absolute inset-y-0" style={{ left: `${f.min / TOPE * 100}%`, width: `${(f.max - f.min) / TOPE * 100}%`, background: f.destaca ? '#F4511E' : '#0F766E' }} />
                  </span>
                  <span className="block text-base mt-1" style={{ color: '#4b5563' }}>{f.nota}</span>
                </li>))}</ul>
              <p className="text-xs mt-6 leading-relaxed" style={{ color: '#4b5563' }}>
                Fuente: <a href={FUENTE} target="_blank" rel="noopener" className="underline">Enric Company</a>, conferenciante y presentador (18 de mayo de 2026). Son sus franjas orientativas para eventos de empresa, no una tarifa oficial. Para un acto pequeño y corto no hemos encontrado cifras fiables: pide presupuesto.
              </p>
            </figure>

            <h2 id="trabajo" className="text-2xl sm:text-3xl font-black mb-3 scroll-mt-4">Qué hace por ese dinero</h2>
            <P>Tú ves dos horas de alguien con un micro. <Subrayado>Estás pagando también lo que no se ve.</Subrayado></P>
            <ol className="mb-10">{PASOS.map(p => (
              <li key={p.cuando} className="sm:grid grid-cols-[11rem_1fr] gap-6 py-4" style={{ borderTop: '1px solid #E7E2D6' }}>
                <span className="block text-xl font-black" style={{ color: '#0F766E' }}>{p.cuando}</span>
                <span className="block text-lg leading-relaxed" style={{ color: '#222' }}>{p.que}</span>
              </li>))}</ol>

            <div className="lg:hidden">{indice}</div>

            <h2 className="text-3xl sm:text-4xl font-black mt-14 mb-4">¿A qué lado del micro estás?</h2>
            <div className="flex gap-6 sm:gap-10 mb-8" role="tablist" style={{ borderBottom: '2px solid #E7E2D6' }}>
              {([
                { id: 'busco', titulo: 'Busco a alguien', Icon: Search, color: '#0F766E' },
                { id: 'soy', titulo: 'Soy yo', Icon: Mic, color: '#C2410C' },
              ] as const).map(({ id, titulo, Icon, color }) => (
                <button key={id} type="button" role="tab" aria-selected={camino === id} aria-controls={`camino-${id}`}
                  onClick={() => { setCamino(id); void logEvent('cta_click', RUTA, `blog_speaker camino ${id}`); }}
                  className="flex items-center gap-2 pb-3 -mb-[2px] text-xl sm:text-2xl font-black"
                  style={{ color: camino === id ? color : '#6B7280', borderBottom: `6px solid ${camino === id ? color : 'transparent'}` }}><Icon size={24} /> {titulo}</button>))}
            </div>

            {/* Los dos caminos van siempre en el HTML (Google los lee); solo se oculta uno. */}
            <div id="camino-busco" role="tabpanel" hidden={camino !== 'busco'}>
              <h2 id="cual" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">¿Presentador o ponente?</h2>
              <div className="grid sm:grid-cols-2 gap-8 mb-6">
                <div><h3 className="text-xl font-black" style={{ color: '#C2410C' }}>Si hay premios, turnos o varios actos</h3><P>Necesitas un presentador. No trae un mensaje propio: hace que la noche no se atasque.</P></div>
                <div><h3 className="text-xl font-black" style={{ color: '#0F766E' }}>Si quieres que se lleven una idea</h3><P>Necesitas un ponente. Trae su charla, su tema y sus ejemplos.</P></div>
              </div>
              <DatoCurioso titulo="Antes de decir que sí" color="#0F766E">Pide un vídeo sin cortes de un evento parecido al tuyo. Un montaje con música no te dice cómo aguanta un silencio.</DatoCurioso>
              <h2 id="pedir" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">Qué contarle para que te dé precio</h2>
              <P>Con <Subrayado>la fecha, la ciudad, las horas, cuánta gente va y el idioma</Subrayado> ya puede responderte. Si además le mandas el orden del acto, sabrá cuánto tiene que preparar.</P>
              <P>Pregunta qué entra: la llamada previa, el guion, el ensayo, el viaje y el hotel. Son las partes que hacen que dos presupuestos iguales no lo sean.</P>
              <div className="p-7 sm:p-10 my-10 text-center" style={{ background: '#115E59', color: '#fff' }}>
                <p className="text-3xl font-black mb-5">¿Le ponemos voz a tu evento?</p>
                <a href="/contratar-speaker" onClick={() => trackBlogCtaClick({ component: 'inline', role: 'speaker_org', href: '/contratar-speaker', article_path: RUTA })}
                  className="inline-block px-7 py-3.5 rounded-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>Buscar presentador</a>
              </div>
            </div>

            <div id="camino-soy" role="tabpanel" hidden={camino !== 'soy'}>
              <h2 id="tarifa" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">Ponle precio al día, no a la hora</h2>
              <P>Un acto de dos horas te ocupa la llamada previa, el guion, el viaje, la prueba de sonido y la espera. <Subrayado>Súmalo todo y da un precio cerrado</Subrayado>, con lo que incluye y lo que no.</P>
              <P>Deja aparte el segundo idioma, el ensayo de otro día y el desplazamiento. Así el cliente puede quitar cosas sin pedirte que bajes tu tarifa.</P>
              <P>Si te contrata una empresa, habrá retención en la factura. Está explicado, con la fuente de Hacienda, en <a href={HACIENDA} className="font-bold underline">IVA e IRPF</a>: lo escribimos para DJs, pero la regla general es la misma para otros profesionales.</P>
              <DatoCurioso titulo="Tu mejor anuncio" color="#C2410C">Un minuto de vídeo real, con el público riéndose o callado cuando toca.</DatoCurioso>
              <div className="p-7 sm:p-10 my-10 text-center" style={{ background: '#C2410C', color: '#fff' }}>
                <p className="text-3xl font-black mb-2">Que te oigan antes de llamarte</p>
                <p className="text-lg mb-6">Crea tu perfil con tu vídeo, tu tarifa y tu ciudad.</p>
                <a href="/auth?mode=register&role=speaker&utm_source=blog&utm_medium=cta&utm_campaign=speaker-precio&utm_content=final_crear_perfil"
                  onClick={() => trackBlogCtaClick({ component: 'inline', role: 'speaker_pro', href: '/auth', article_path: RUTA })}
                  className="inline-block px-7 py-3.5 rounded-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>Crear mi perfil</a>
              </div>
            </div>

            <h2 id="preguntas" className="text-2xl sm:text-3xl font-black mb-4 mt-12 scroll-mt-4">Preguntas frecuentes</h2>
            <div className="mb-8" style={{ borderTop: '1px solid #E7E2D6' }}>{FAQ.map(f => (
              <details key={f.q} className="py-4" style={{ borderBottom: '1px solid #E7E2D6' }}>
                <summary className="text-lg font-bold cursor-pointer">{f.q}</summary>
                <p className="text-base leading-relaxed mt-2" style={{ color: '#374151' }}>{f.a}</p>
              </details>))}</div>
            <BlogAuthor />
            <BlogShare />
          </article>
          <aside className="hidden lg:block pt-12"><div className="sticky top-20">{indice}</div></aside>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><BlogRelatedPosts currentSlug={RUTA} tag="Speaker" /></div>
        <FooterPublic />
      </div>
    </>
  );
}
