import { useState, type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { PartyPopper, Speaker } from 'lucide-react';
import { DatoCurioso, FotoAncha, Subrayado } from '@/components/blog-dj/Piezas';
import MesaFiesta from '@/components/blog-discomovil/MesaFiesta';
import { logEvent } from '@/lib/track';
import { trackBlogCtaClick } from '@/lib/blogAnalytics';
import PreciosDj from '@/components/PreciosDj';
import { discoMovilTexto, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import CtaProfesional from '@/components/CtaProfesional';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';

const PRECIOS = [
  { que: 'Disco móvil, 3 horas', precio: rangoDiscoMovil(3) },
  { que: 'Disco móvil, 4 horas', precio: rangoDiscoMovil(4) },
  { que: 'Disco móvil, 6 horas', precio: rangoDiscoMovil(6) },
];

const FAQ = [
  { q: '¿Cuánto cuesta una disco móvil para una comunión?', a: `Como orientación, ${discoMovilTexto(4)}. El confeti, las pompas o la pantalla pueden ir aparte.` },
  { q: '¿Qué diferencia hay entre contratar un DJ suelto y una disco móvil para la comunión?', a: 'Un DJ suelto solo pone la música. Una disco móvil es el DJ con su equipo: altavoces, mesa de mezclas y luces. El confeti o las pompas dependen de cada una. Si el local no tiene sonido propio, necesitas una disco móvil.' },
  { q: '¿Puede el DJ de disco móvil poner música para todas las edades?', a: 'Sí. Los DJs de disco móvil para comuniones están especializados en adaptarse a diferentes públicos en el mismo evento: canciones actuales para los niños, clásicos para los adultos y una selección de baile para el final de la noche. Especifica en tu solicitud las preferencias musicales al contratar.' },
  { q: '¿Puedo pedir presupuesto a varios a la vez?', a: 'Sí. En XPEAK tocas el «+» en las fichas que te gusten, se guardan en «Mi evento» (hasta 8) y envías un solo formulario. Sirve para comparar varias disco móviles o para juntar disco móvil, animador, mago y fotógrafo para el mismo día. Cada uno recibe su solicitud y te contacta directamente.' },
  { q: '¿La disco móvil incluye montaje y desmontaje?', a: 'Lo normal es que sí, pero confírmalo en el presupuesto. Suelen llegar con una o dos horas de margen para montar y lo recogen todo al terminar. Tú solo necesitas el espacio y un enchufe cerca.' },
];

const PASOS = [
  { titulo: 'Guarda a los que te gusten', texto: 'En cada ficha del directorio, toca el «+» de la foto. Se van juntando en «Mi evento», hasta 8 profesionales.' },
  { titulo: 'Abre la bolsa dorada', texto: 'Es el botón redondo de abajo a la derecha. Verás tu lista y puedes quitar a quien quieras.' },
  { titulo: 'Rellena un solo formulario', texto: 'Nombre, contacto, fecha, sitio, horas y cuántos seréis. Para enviarlo se crea una cuenta gratis de organizador, y lo que hayas escrito se guarda.' },
  { titulo: 'Cada uno te contesta', texto: 'A cada profesional le llega su propia solicitud y te contacta directamente. Comparas y eliges.' },
];

const OFICIOS = [
  { slug: 'disco-movil', nombre: 'Disco móviles' },
  { slug: 'animador', nombre: 'Animadores' },
  { slug: 'mago', nombre: 'Magos' },
  { slug: 'fotografo', nombre: 'Fotógrafos' },
];

type Camino = 'busco' | 'soy';
const RUTA = '/blog/disco-movil-para-comuniones';
const FOTO = '/images/blog/discomovil/comunion.jpg';

const INCLUYE = [
  { que: 'DJ', como: 'Con experiencia en fiestas familiares, para niños y mayores a la vez.' },
  { que: 'Sonido', como: 'Altavoces, graves y mesa de mezclas. Pregunta la potencia para tu salón o jardín.' },
  { que: 'Luces', como: 'Focos de colores y efectos para la pista.' },
  { que: 'Montaje', como: 'Llegan una o dos horas antes y lo recogen todo al terminar.' },
  { que: 'Repertorio', como: 'Actuales para los niños, clásicos para los adultos y baile al final.' },
  { que: 'Seguro', como: 'No lo tienen todas: pregunta si está al día.' },
];

const INDICE: { id: string; label: string; camino?: Camino }[] = [
  { id: 'mesa', label: 'Haz tú la fiesta' },
  { id: 'precio', label: 'Precio por horas' },
  { id: 'incluye', label: 'Qué incluye' },
  { id: 'varios', label: 'Pedir a varios a la vez', camino: 'busco' },
  { id: 'pedir', label: 'Qué contarle', camino: 'busco' },
  { id: 'tuya', label: 'Si tienes disco móvil', camino: 'soy' },
  { id: 'preguntas', label: 'Preguntas frecuentes' },
];

const P = ({ children }: { children: ReactNode }) => <p className="text-lg leading-relaxed mb-5" style={{ color: '#222' }}>{children}</p>;

export default function BlogDiscoMovilComuniones() {
  const [camino, setCamino] = useState<Camino>('busco');
  const irA = (id: string, c?: Camino) => {
    if (c) setCamino(c);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }));
  };
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Disco móvil para comuniones: precios y qué incluye en 2027',
    description: 'Guía completa para contratar una disco móvil para tu comunión en España: precios por horas, qué incluye y cómo elegir bien.',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    datePublished: '2026-05-03',
    dateModified: '2026-12-30',
    url: 'https://xpeak.es/blog/disco-movil-para-comuniones',
    image: `https://xpeak.es${FOTO}`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': 'https://xpeak.es/blog/disco-movil-para-comuniones' },
  };

  const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Disco móvil para comuniones: precios y qué incluye en 2027', item: 'https://xpeak.es/blog/disco-movil-para-comuniones' },
  ],
};

const faqStructured = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };


  const indice = (
    <nav aria-label="Índice del artículo" className="my-10 lg:my-0 py-1 pl-5" style={{ borderLeft: '4px solid #7E22CE' }}>
      <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#7E22CE' }}>En este artículo</p>
      <ul className="space-y-2.5">{INDICE.map(i => (
        <li key={i.id}><a href={`#${i.id}`} onClick={e => { e.preventDefault(); irA(i.id, i.camino); }} className="text-base lg:text-sm font-bold hover:underline underline-offset-4" style={{ color: '#161412' }}>{i.label}</a></li>
      ))}</ul>
    </nav>
  );

  return (
    <>
      <Helmet>
        <title>Disco móvil comuniones: precio y qué incluye | XPEAK</title>
        <meta name="description" content="Guía para contratar disco móvil para comuniones en España 2027: precios por horas, qué incluye el servicio y cómo elegir el DJ correcto." />
        <meta name="keywords" content="disco móvil comunión España, precio disco móvil comunión, contratar DJ comunión, disco movil comunion precio" />
        <link rel="canonical" href="https://xpeak.es/blog/disco-movil-para-comuniones" />
        <meta property="og:title" content="Disco móvil para comuniones: precios 2027" />
        <meta property="og:description" content="Guía completa: precios por horas, qué incluye y cómo elegir el DJ para tu comunión." />
        <meta property="og:url" content="https://xpeak.es/blog/disco-movil-para-comuniones" />
        <meta property="og:type" content="article" />
        <meta property="og:image" content={`https://xpeak.es${FOTO}`} />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Disco móvil para comuniones: precios 2027" />
        <meta name="twitter:description" content="Precios por horas, qué incluye y cómo elegir el DJ para tu comunión en España." />
        <meta name="twitter:image" content={`https://xpeak.es${FOTO}`} />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#fff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 max-w-7xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#1a1208' }}>XPEAK</a>
          <a href="/auth?mode=register" className="px-4 py-2 rounded-lg text-sm font-bold" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#1a1208' }}>Unirse</a>
        </nav>
        <a href="/blog" className="block px-4 sm:px-6 lg:px-8 pb-2 max-w-7xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

        <header className="grid lg:grid-cols-2" style={{ background: '#FFD84D', color: '#161412' }}>
          <div className="flex flex-col justify-center px-5 sm:px-10 py-10 lg:py-12 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <p className="text-xs font-bold mb-5"><a href="/">XPEAK</a> › <a href="/contratar-disco-movil">Disco móvil</a> › <span>Comuniones</span></p>
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight leading-[1.1] mb-5">Disco móvil para comuniones: precios y qué incluye</h1>
            <p className="text-lg sm:text-xl leading-snug mb-6 max-w-xl">Después de la tarta viene el baile. Cuánto cuesta, qué trae y qué preguntar antes de reservar.</p>
            <p className="text-sm font-bold">Por Daniel, fundador de XPEAK · Actualizado el <time dateTime="2026-12-30">30 de diciembre de 2026</time></p>
          </div>
          <img src={FOTO} alt="Una niña sonríe con su vestido de comunión en un jardín" className="block w-full h-96 sm:h-[30rem] lg:h-full lg:min-h-[32rem] lg:max-h-[40rem] object-cover order-first lg:order-none" style={{ objectPosition: '50% 22%' }} />
        </header>

        <MesaFiesta articulo={RUTA} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <article className="min-w-0 pt-12 pb-20">
            <div id="precio" className="sm:flex items-center gap-8 py-8 mb-12 scroll-mt-4" style={{ borderTop: '4px solid #161412', borderBottom: '4px solid #161412' }}>
              <p className="text-4xl sm:text-5xl xl:text-6xl font-black whitespace-nowrap mb-3 sm:mb-0" style={{ color: '#7E22CE' }}>{rangoDiscoMovil(4)}</p>
              <div>
                <h2 className="text-lg font-black mb-1">¿Cuánto cuesta una disco móvil para una comunión?</h2>
                <p className="text-lg leading-snug">Orientativo para <Subrayado>cuatro horas</Subrayado>. ¿Es en Madrid? Mira los <a href="/comunion/contratar-dj" className="font-bold underline">DJs y discomóviles para comuniones</a> con su precio por hora.</p>
              </div>
            </div>

            <PreciosDj filas={PRECIOS} fuentes={['disco']} />

            <h2 id="incluye" className="text-2xl sm:text-3xl font-black mt-12 mb-3 scroll-mt-4">Qué suele incluir</h2>
            <ol className="mb-6">{INCLUYE.map(p => (
              <li key={p.que} className="sm:grid grid-cols-[10rem_1fr] gap-6 py-4" style={{ borderTop: '1px solid #E7E2D6' }}>
                <span className="block text-xl font-black" style={{ color: '#7E22CE' }}>{p.que}</span>
                <span className="block text-lg leading-relaxed" style={{ color: '#222' }}>{p.como}</span>
              </li>))}</ol>
            <FotoAncha src="/images/blog/discomovil/mesa.jpg" alt="Un técnico ajusta la mesa de sonido en un evento al aire libre" pie="Antes de que empiece el baile hay que probar el sonido. Foto: Pexels." />

            <div className="lg:hidden">{indice}</div>

            <h2 className="text-3xl sm:text-4xl font-black mt-14 mb-4">¿De qué lado de la mesa estás?</h2>
            <div className="flex gap-6 sm:gap-10 mb-8" role="tablist" style={{ borderBottom: '2px solid #E7E2D6' }}>
              {([
                { id: 'busco', titulo: 'Busco disco móvil', Icon: PartyPopper, color: '#7E22CE' },
                { id: 'soy', titulo: 'Tengo disco móvil', Icon: Speaker, color: '#C2410C' },
              ] as const).map(({ id, titulo, Icon, color }) => (
                <button key={id} type="button" role="tab" aria-selected={camino === id} aria-controls={`camino-${id}`}
                  onClick={() => { setCamino(id); void logEvent('cta_click', RUTA, `blog_discomovil camino ${id}`); }}
                  className="flex items-center gap-2 pb-3 -mb-[2px] text-lg sm:text-2xl font-black text-left"
                  style={{ color: camino === id ? color : '#6B7280', borderBottom: `6px solid ${camino === id ? color : 'transparent'}` }}><Icon size={22} className="hidden sm:block shrink-0" /> {titulo}</button>))}
            </div>

            {/* Los dos caminos van siempre en el HTML (Google los lee); solo se oculta uno. */}
            <div id="camino-busco" role="tabpanel" hidden={camino !== 'busco'}>
              <h2 id="varios" className="text-2xl sm:text-3xl font-black mb-3 scroll-mt-4">Cómo pedir presupuesto a varios a la vez</h2>
              <P>Sirve para <Subrayado>comparar varias disco móviles</Subrayado> o para juntar en la misma comunión música, animación, magia y fotos, sin escribir a cada uno.</P>
              <ol className="mb-6">{PASOS.map((p, i) => (
                <li key={p.titulo} className="flex gap-5 py-4" style={{ borderTop: '1px solid #E7E2D6' }}>
                  <span className="text-4xl font-black leading-none w-7 shrink-0" style={{ color: '#BE185D' }}>{i + 1}</span>
                  <span>
                    <span className="block text-xl font-black mb-1">{p.titulo}</span>
                    <span className="block text-lg leading-relaxed" style={{ color: '#222' }}>{p.texto}</span>
                  </span>
                </li>))}</ol>
              <p className="text-base font-bold mb-12">Empieza por aquí: {OFICIOS.map((o, i) => (
                <span key={o.slug}>{i > 0 && ' · '}<a href={`/directorio/${o.slug}`} className="underline underline-offset-4" style={{ color: '#7E22CE' }}>{o.nombre}</a></span>))}</p>

              <h2 id="pedir" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">Qué contarle para que te dé precio</h2>
              <P><Subrayado>La fecha, el sitio, las horas, cuántos niños y cuántos adultos.</Subrayado> Y si el local tiene enchufes, horario límite de música o escaleras.</P>
              <DatoCurioso titulo="Antes de pagar la señal" color="#7E22CE">Pide por escrito qué entra: horas, confeti, pompas y desplazamiento.</DatoCurioso>
              <div className="p-7 sm:p-10 my-10 text-center" style={{ background: '#6B21A8', color: '#fff' }}>
                <p className="text-3xl font-black mb-5">¿Buscas quién ponga la fiesta?</p>
                <a href="/directorio/disco-movil" onClick={() => trackBlogCtaClick({ component: 'inline', role: 'disco_org', href: '/directorio/disco-movil', article_path: RUTA })}
                  className="inline-block px-7 py-3.5 rounded-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>Ver disco móviles</a>
              </div>
            </div>
            <div id="camino-soy" role="tabpanel" hidden={camino !== 'soy'}>
              <h2 id="tuya" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">Las familias comparan lo que ven</h2>
              <P>Sube una foto de tu montaje de día, en un jardín o un salón, y <Subrayado>di qué entra en cada paquete</Subrayado>. Las comuniones se llenan en primavera.</P>
              <CtaProfesional slug="disco-movil" origen="blog" />
            </div>

            <h2 id="preguntas" className="text-2xl sm:text-3xl font-black mb-4 mt-12 scroll-mt-4">Preguntas frecuentes</h2>
            <div className="mb-8" style={{ borderTop: '1px solid #E7E2D6' }}>{FAQ.map(f => (
              <details key={f.q} className="py-4" style={{ borderBottom: '1px solid #E7E2D6' }}>
                <summary className="text-lg font-bold cursor-pointer">{f.q}</summary>
                <p className="text-base leading-relaxed mt-2" style={{ color: '#374151' }}>{f.a}</p>
              </details>))}</div>
            <p className="text-base mb-8">Sigue con la <a href="/blog/comuniones-guia-completa" className="font-bold underline">guía de comuniones</a>.</p>
            <BlogAuthor />
            <BlogShare />
          </article>
          <aside className="hidden lg:block pt-12"><div className="sticky top-20">{indice}</div></aside>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><BlogRelatedPosts currentSlug="/blog/disco-movil-para-comuniones" tag="DJ" /></div>
        <FooterPublic />
      </div>
    </>
  );
}
