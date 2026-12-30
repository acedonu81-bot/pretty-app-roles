import { useState, type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { Briefcase, Heart } from 'lucide-react';
import { DatoCurioso, FotoAncha, Subrayado } from '@/components/blog-dj/Piezas';
import RelojBoda from '@/components/blog-tendencias/RelojBoda';
import PreciosDj from '@/components/PreciosDj';
import CtaProfesional from '@/components/CtaProfesional';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import { BODA_TOTAL, EN_VIVO } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';
import { trackBlogCtaClick } from '@/lib/blogAnalytics';
import { logEvent } from '@/lib/track';

// Sin año en la dirección (30 dic 2026): así no hay que cambiarla cada enero.
const RUTA = '/blog/tendencias-bodas';
const URL = `https://xpeak.es${RUTA}`;
const FOTO = '/images/blog/tendencias/portada.jpg';
const TITULO = 'Tendencias de bodas 2027: qué buscan las parejas y qué merece la pena';
const DESC = 'Flash directo, plata en vez de dorado, barras donde eliges tú y pista como en un club. Las tendencias de bodas de 2027 con sus datos, precios y fechas clave.';

/** Leído el 30 dic 2026. El informe es de un portal de bodas y mide búsquedas, no contratos. */
const F = {
  informe: 'https://www.libertaddigital.com/chic/vida-estilo/2026-11-22/el-estilo-bridgerton-y-el-lujo-silencioso-estas-son-las-tendencias-de-boda-para-2027-7495183/',
  meses: 'https://www.libertaddigital.com/chic/vida-estilo/2026-11-07/ni-mayo-ni-junio-este-es-el-mes-en-el-que-se-celebran-mas-bodas-en-espana-7487638/',
  ine: 'https://www.ine.es/dyngs/Prensa/MNP2025.htm',
  ign: 'https://astronomia.ign.es/eclipses-de-sol-y-luna/eclipse-total-sol-de-2-de-agosto-2027',
};
const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener" className="font-bold underline underline-offset-4">{children}</a>
);
const P = ({ children }: { children: ReactNode }) => <p className="text-lg leading-relaxed mb-5" style={{ color: '#222' }}>{children}</p>;

const BUSQUEDAS = [
  { que: 'Fotos con flash directo («dirty flash»)', sube: 1300, color: '#DB2777' },
  { que: 'Casquete de crochet', sube: 1018, color: '#7C3AED' },
  { que: 'Mantillas largas', sube: 200, color: '#2563EB' },
  { que: 'Bodas en color plata', sube: 100, color: '#64748B' },
  { que: 'Lujo silencioso', sube: 100, color: '#64748B' },
  { que: 'Azul luminoso', sube: 27, color: '#0284C7' },
  { que: 'Barras de matcha', sube: 27, color: '#4D7C0F' },
  { que: 'Amarillo mantequilla', sube: 23, color: '#CA8A04' },
];

const LLEVAR = [
  { que: 'Flash directo', como: 'Pide al fotógrafo una galería entera hecha con flash en la pista, no tres fotos sueltas. Y que el resto siga siendo luz natural.', href: '/directorio/fotografo', enlace: 'Ver fotógrafos' },
  { que: 'Barras interactivas', como: 'Un food truck o una barra de postres cumple la idea. Pregunta cuántas raciones salen por hora: ahí se forma la cola.', href: '/directorio/food-truck', enlace: 'Ver food trucks' },
  { que: 'Pista de club', como: 'Lo hacen las luces y quien pincha. Pregunta al DJ qué luces trae y si van en el precio.', href: '/directorio/dj', enlace: 'Ver DJs' },
  { que: 'Ceremonia en círculo', como: 'Queda más cercana, pero siempre habrá alguien detrás de quien habla. Con un micro de solapa se oye igual desde cualquier silla.', href: '/directorio/tecnico-sonido', enlace: 'Ver técnicos de sonido' },
  { que: 'Plata y colores', como: 'Empieza por lo que se alquila: vajilla, manteles y velas. Un toque de azul o amarillo en las flores cambia la mesa sin rehacerla.', href: '/directorio/wedding-planner', enlace: 'Ver wedding planners' },
];

const PRECIOS = [
  { que: 'Boda completa, gasto medio', precio: BODA_TOTAL.media },
  { que: 'Catering, gasto medio', precio: BODA_TOTAL.catering },
  { que: 'DJ, 6 horas', precio: rangoHoras(6) },
  { que: 'Música en directo, solista', precio: EN_VIVO.solista },
  { que: 'Música en directo, banda', precio: EN_VIVO.banda },
];

const FECHAS = [
  { dia: 'Septiembre', texto: 'El mes con más bodas: 22.912 en 2024. Si es tu mes, reserva con más margen.' },
  { dia: 'Enero', texto: 'El que menos: 6.725. Si no te importa el frío, tendrás mucho más donde elegir.' },
  { dia: '26 a 28 de marzo', texto: 'De Viernes Santo a Domingo de Resurrección. Mucha gente estará de viaje.' },
  { dia: '1 de mayo', texto: 'Cae en sábado, así que el festivo no regala un día libre a quien viene de lejos.' },
  { dia: '2 de agosto', texto: 'Eclipse total de sol por la mañana, sobre las 10:50. Se ve entero en Ceuta, Melilla, casi toda Cádiz y parte de Málaga, Granada y Almería. Es lunes: si te casas allí ese fin de semana, reserva pronto las habitaciones.' },
  { dia: '1 de noviembre', texto: 'Cae en lunes: fin de semana largo para una boda de otoño.' },
];

const FAQ = [
  { q: '¿Cuáles son las tendencias de bodas para 2027?', a: 'Fotos con flash directo, plata en lugar de dorado, estética romántica de época, barras de comida interactivas, ceremonias en círculo y una fiesta con luces de club. Salen de un informe hecho con las búsquedas de parejas en España, publicado en noviembre de 2026.' },
  { q: '¿Qué colores se llevan en las bodas de 2027?', a: 'Tonos neutros con un toque atrevido. Lo que más sube en búsquedas es el azul luminoso (27 %) y el amarillo mantequilla (23 %). También aparecen el marfil, el verde oliva, el fucsia y el marrón chocolate.' },
  { q: '¿Cuánto cuesta una boda en España?', a: `De media, ${BODA_TOTAL.media}, según una encuesta de Raisin de 2026 a 1.500 personas. Lo más caro es el catering, con ${BODA_TOTAL.catering}. Seguir una tendencia no obliga a gastar más: el flash directo o la ceremonia en círculo dependen de cómo se hace, no de comprar nada.` },
  { q: '¿En qué mes hay más bodas?', a: 'En septiembre. En 2024 hubo 22.912, según el INE. Enero fue el mes con menos, 6.725.' },
  { q: '¿DJ o música en directo para una boda de 2027?', a: `Se pueden juntar: música en directo en la ceremonia o el cóctel y DJ en la fiesta. Como orientación, un solista cuesta ${EN_VIVO.solista} y un DJ para 6 horas, ${rangoHoras(6)}.` },
];

type Camino = 'caso' | 'trabajo';
const INDICE: { id: string; label: string; camino?: Camino }[] = [
  { id: 'reloj', label: 'La boda, hora a hora' },
  { id: 'busquedas', label: 'Lo que más se busca' },
  { id: 'precio', label: 'Cuánto cuesta' },
  { id: 'fechas', label: 'Fechas clave de 2027' },
  { id: 'llevar', label: 'Cómo llevarlo a tu boda', camino: 'caso' },
  { id: 'ofrecer', label: 'Si trabajas en bodas', camino: 'trabajo' },
  { id: 'preguntas', label: 'Preguntas frecuentes' },
];

const articulo = {
  '@context': 'https://schema.org', '@type': 'Article', headline: TITULO, description: DESC,
  author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
  publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } },
  datePublished: '2026-05-04', dateModified: '2026-12-30', url: URL, image: `https://xpeak.es${FOTO}`, mainEntityOfPage: { '@type': 'WebPage', '@id': URL },
};
const migas = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
  { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
  { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
  { '@type': 'ListItem', position: 3, name: 'Tendencias de bodas 2027', item: URL },
] };
const faqDatos = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };

export default function BlogTendenciasBodas() {
  const [camino, setCamino] = useState<Camino>('caso');
  const irA = (id: string, c?: Camino) => {
    if (c) setCamino(c);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }));
  };

  const indice = (
    <nav aria-label="Índice del artículo" className="my-10 lg:my-0 py-1 pl-5" style={{ borderLeft: '4px solid #BE185D' }}>
      <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#BE185D' }}>En este artículo</p>
      <ul className="space-y-2.5">{INDICE.map(i => (
        <li key={i.id}><a href={`#${i.id}`} onClick={e => { e.preventDefault(); irA(i.id, i.camino); }} className="text-base lg:text-sm font-bold hover:underline underline-offset-4" style={{ color: '#161412' }}>{i.label}</a></li>
      ))}</ul>
    </nav>
  );

  return (
    <>
      <Helmet>
        <title>Tendencias de bodas 2027 en España, con datos | XPEAK</title>
        <meta name="description" content={DESC} />
        <link rel="canonical" href={URL} />
        <meta property="og:title" content="Tendencias de bodas 2027: qué buscan las parejas" />
        <meta property="og:description" content={DESC} />
        <meta property="og:url" content={URL} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content={`https://xpeak.es${FOTO}`} />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={`https://xpeak.es${FOTO}`} />
        <script type="application/ld+json">{JSON.stringify(articulo)}</script>
        <script type="application/ld+json">{JSON.stringify(faqDatos)}</script>
        <script type="application/ld+json">{JSON.stringify(migas)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#fff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 max-w-7xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#1a1208' }}>XPEAK</a>
          <a href="/auth?mode=register" className="px-4 py-2 rounded-lg text-sm font-bold" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#1a1208' }}>Unirse</a>
        </nav>
        <a href="/blog" className="block px-4 sm:px-6 lg:px-8 pb-2 max-w-7xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

        <header className="grid lg:grid-cols-2" style={{ background: '#FFD84D', color: '#161412' }}>
          <div className="flex flex-col justify-center px-5 sm:px-10 py-10 lg:py-12 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <p className="text-xs font-bold mb-5"><a href="/">XPEAK</a> › <a href="/blog/profesionales-bodas">Bodas</a> › <span>Tendencias</span></p>
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight leading-[1.1] mb-5">Tendencias de bodas 2027: qué buscan las parejas y qué merece la pena</h1>
            <p className="text-lg sm:text-xl leading-snug mb-6 max-w-xl">Flash en la cara, plata en la mesa y la pista como en un club. Con datos, precios y las fechas que conviene mirar antes de reservar.</p>
            <p className="text-sm font-bold">Por Daniel, fundador de XPEAK · Actualizado el <time dateTime="2026-12-30">30 de diciembre de 2026</time></p>
          </div>
          <img src={FOTO} alt="Una pareja de recién casados abrazada al sol en un jardín" className="block w-full h-80 sm:h-[30rem] lg:h-full lg:min-h-[32rem] lg:max-h-[40rem] object-cover order-first lg:order-none" style={{ objectPosition: '60% 30%' }} />
        </header>

        <RelojBoda articulo={RUTA} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <article className="min-w-0 pt-12 pb-20">
            <div className="sm:flex items-center gap-8 py-8 mb-12" style={{ borderTop: '4px solid #161412', borderBottom: '4px solid #161412' }}>
              <p className="text-6xl sm:text-7xl font-black whitespace-nowrap mb-3 sm:mb-0" style={{ color: '#BE185D' }}>80 %</p>
              <p className="text-lg leading-snug">de las parejas de la generación Z encuestadas ve importante que <Subrayado>los invitados disfruten</Subrayado>. La comida y la bebida son prioridad para el 73 %. Buena parte de las tendencias de 2027 va por ahí. Fuente: <A href={F.informe}>Libertad Digital</A>.</p>
            </div>

            <h2 id="busquedas" className="text-2xl sm:text-3xl font-black mb-3 scroll-mt-4">Lo que más ha subido en búsquedas</h2>
            <P>Un portal de bodas ha comparado lo que buscan las parejas en España. Esto es lo que más crece de cara a 2027.</P>
            <figure className="my-8">
              <ul className="space-y-4">{BUSQUEDAS.map(b => (
                <li key={b.que}>
                  <p className="flex justify-between gap-4 text-base sm:text-lg font-bold mb-1"><span>{b.que}</span><span className="tabular-nums whitespace-nowrap">+{String(b.sube).replace(/(\d)(\d{3})$/, '$1.$2')} %</span></p>
                  <div className="h-4" style={{ width: `${Math.max(1.2, (b.sube / 1300) * 100)}%`, background: b.color }} />
                </li>))}</ul>
              <figcaption className="text-sm mt-4" style={{ color: '#4b5563' }}>Aumento de las búsquedas. Informe de tendencias de boda 2027, presentado el 12 de noviembre de 2026 y contado por <A href={F.informe}>Libertad Digital</A>.</figcaption>
            </figure>
            <DatoCurioso titulo="Cómo leerlo" color="#BE185D">Son búsquedas, no bodas. Algo que casi nadie buscaba puede subir un 1.000 % y seguir siendo raro.</DatoCurioso>
            <P>Por eso conviene separar. <Subrayado>El flash, las barras y la pista</Subrayado> cambian lo que viven tus invitados. El casquete o el color de las velas son gusto tuyo: si no te gustan, nadie los echará en falta.</P>
            <FotoAncha src="/images/blog/tendencias/mesa.jpg" alt="Mesa de boda larga con platos plateados, copas y un camino de hojas verdes" pie="Platos plateados y verde natural, sin una gota de dorado. Imagen: Mixkit." />

            <h2 id="precio" className="text-2xl sm:text-3xl font-black mt-12 mb-3 scroll-mt-4">Cuánto cuesta una boda</h2>
            <P>Los precios son los últimos publicados, de 2026. No hay cifras serias de 2027 todavía.</P>
            <PreciosDj filas={PRECIOS} fuentes={['bodaTotal', 'xpeak', 'vivo']} />

            <h2 id="fechas" className="text-2xl sm:text-3xl font-black mt-14 mb-3 scroll-mt-4">Las fechas de 2027 que conviene mirar</h2>
            <P>En 2025 hubo <Subrayado>179.823 bodas en España</Subrayado>, un 2,5 % más que el año anterior, según el <A href={F.ine}>INE</A>. Y muchas se juntan en las mismas semanas.</P>
            <ol className="mb-3">{FECHAS.map(f => (
              <li key={f.dia} className="sm:grid grid-cols-[12rem_1fr] gap-6 py-4" style={{ borderTop: '1px solid #E7E2D6' }}>
                <span className="block text-xl font-black" style={{ color: '#BE185D' }}>{f.dia}</span>
                <span className="block text-lg leading-relaxed" style={{ color: '#222' }}>{f.texto}</span>
              </li>))}</ol>
            <p className="text-sm mb-6" style={{ color: '#4b5563' }}>Bodas por mes: datos del INE de 2024, en <A href={F.meses}>Libertad Digital</A>. Eclipse: <A href={F.ign}>Instituto Geográfico Nacional</A>.</p>

            <div className="lg:hidden">{indice}</div>

            <h2 className="text-3xl sm:text-4xl font-black mt-14 mb-4">¿De qué lado del altar estás?</h2>
            <div className="flex gap-6 sm:gap-10 mb-8" role="tablist" style={{ borderBottom: '2px solid #E7E2D6' }}>
              {([
                { id: 'caso', titulo: 'Me caso', Icon: Heart, color: '#BE185D' },
                { id: 'trabajo', titulo: 'Trabajo en bodas', Icon: Briefcase, color: '#1D4ED8' },
              ] as const).map(({ id, titulo, Icon, color }) => (
                <button key={id} type="button" role="tab" aria-selected={camino === id} aria-controls={`camino-${id}`}
                  onClick={() => { setCamino(id); void logEvent('cta_click', RUTA, `blog_tendencias camino ${id}`); }}
                  className="flex items-center gap-2 pb-3 -mb-[2px] text-lg sm:text-2xl font-black text-left"
                  style={{ color: camino === id ? color : '#6B7280', borderBottom: `6px solid ${camino === id ? color : 'transparent'}` }}><Icon size={22} className="hidden sm:block shrink-0" /> {titulo}</button>))}
            </div>

            {/* Los dos caminos van siempre en el HTML (Google los lee); solo se oculta uno. */}
            <div id="camino-caso" role="tabpanel" hidden={camino !== 'caso'}>
              <h2 id="llevar" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">Cómo llevarlo a tu boda</h2>
              <ol className="mb-8">{LLEVAR.map(l => (
                <li key={l.que} className="sm:grid grid-cols-[12rem_1fr] gap-6 py-5" style={{ borderTop: '1px solid #E7E2D6' }}>
                  <span className="block text-xl font-black mb-1" style={{ color: '#BE185D' }}>{l.que}</span>
                  <span className="block text-lg leading-relaxed" style={{ color: '#222' }}>{l.como} <a href={l.href} className="font-bold underline underline-offset-4 whitespace-nowrap">{l.enlace}</a></span>
                </li>))}</ol>
              <div className="p-7 sm:p-10 my-10 text-center" style={{ background: '#831843', color: '#fff' }}>
                <p className="text-3xl font-black mb-2">Pide precio a varios a la vez</p>
                <p className="text-lg mb-6">Guarda con el «+» a quienes te gusten, hasta ocho, y envía un solo formulario.</p>
                <a href="/directorio/dj" onClick={() => trackBlogCtaClick({ component: 'inline', role: 'dj_org', href: '/directorio/dj', article_path: RUTA })}
                  className="inline-block px-7 py-3.5 rounded-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>Empezar por el DJ</a>
              </div>
            </div>
            <div id="camino-trabajo" role="tabpanel" hidden={camino !== 'trabajo'}>
              <h2 id="ofrecer" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">Enseña lo que están buscando</h2>
              <P><Subrayado>Si haces fotos,</Subrayado> sube unas cuantas con flash directo en la pista. Si pinchas, un vídeo de tus luces con gente bailando dice más que la lista de equipo.</P>
              <P>Si tienes barra o food truck, di cuántas raciones sirves por hora. Quien organiza una boda de cien personas necesita saberlo.</P>
              <CtaProfesional slug="" origen="blog" />
            </div>

            <h2 id="preguntas" className="text-2xl sm:text-3xl font-black mb-4 mt-12 scroll-mt-4">Preguntas frecuentes</h2>
            <div className="mb-8" style={{ borderTop: '1px solid #E7E2D6' }}>{FAQ.map(f => (
              <details key={f.q} className="py-4" style={{ borderBottom: '1px solid #E7E2D6' }}>
                <summary className="text-lg font-bold cursor-pointer">{f.q}</summary>
                <p className="text-base leading-relaxed mt-2" style={{ color: '#374151' }}>{f.a}</p>
              </details>))}</div>
            <p className="text-base mb-8">Sigue con <a href="/blog/cuanto-cuesta-una-boda-en-espana" className="font-bold underline">cuánto cuesta una boda, partida a partida</a>.</p>
            <BlogAuthor />
            <BlogShare />
          </article>
          <aside className="hidden lg:block pt-12"><div className="sticky top-20">{indice}</div></aside>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><BlogRelatedPosts currentSlug={RUTA} tag="Bodas" /></div>
        <FooterPublic />
      </div>
    </>
  );
}
