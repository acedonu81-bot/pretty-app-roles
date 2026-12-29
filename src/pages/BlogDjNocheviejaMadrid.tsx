import { Suspense, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Headphones, Search, Zap } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogAuthor from '@/components/BlogAuthor';
import BlogShare from '@/components/BlogShare';
import FichasRealesTira from '@/components/FichasRealesTira';
import ParticularRequestModal from '@/components/ParticularRequestModalLazy';
import { DatoCurioso, FotoAncha, Subrayado } from '@/components/blog-dj/Piezas';
import Campanadas from '@/components/blog-nochevieja/Campanadas';
import { ENTRADA, FUENTE_ENTRADAS, PorCabeza, RUTA, medirNochevieja } from '@/components/blog-nochevieja/Piezas';
import { trackBlogCtaClick } from '@/lib/blogAnalytics';
import { TARIFAS_MADRID as M } from '@/data/tarifasDj';

// Rehecho con el molde de revista el 29 dic 2026. Cifras: tarifas por hora de los
// DJs de Madrid en XPEAK (tarifasDj.ts) y entradas según prensa. Nada inventado.
const URL_ARTICULO = `https://xpeak.es${RUTA}`;
const FOTO = '/images/blog/nochevieja/puerta-del-sol.jpg';
const TITULO = 'DJ para una fiesta privada de Nochevieja en Madrid: precio | XPEAK';
const DESC = 'Cuánto cuesta un DJ para una fiesta privada de Nochevieja en Madrid, en casa, una finca o un local. Tarifas reales por hora, qué incluye y qué preguntar antes de cerrar.';
const H1 = 'DJ para una fiesta privada de Nochevieja en Madrid: cuánto cuesta';
const OCU = 'https://www.ocu.org/fincas-y-casas/gestion/comunidad-de-propietarios/analisis-gratis/2020/12/denuncia-ruidos-madrid';

// DJs de Madrid y Alcalá con buena foto (de la selección a mano de BlogDJPrecio).
const DJS_MADRID = [
  'ad0ba7a8-5da2-4ae0-86e2-2a3937daec3f', '2c8a5977-0516-4f01-97ad-a9d89f887644', '21c61d8b-a892-41ff-82e8-1d5cfef83413',
  '869543a9-47a0-42c8-afc7-3f4bbf12c5bc', 'd100e104-8a7a-481c-90e2-ba471bf28bc5', '93d516b7-fbe6-4e16-a05a-63a048d239c3',
  '1440f39d-bd72-46b8-8761-2b3b192a5875', '9c94a53b-0532-45ac-af69-488329a5d73f',
];

const PLANES = [
  { plan: 'De las uvas a las 4', horas: 4 },
  { plan: 'De las uvas a las 5', horas: 5 },
  { plan: 'Cena, uvas y fiesta', horas: 7 },
];

const PREGUNTAS = [
  { t: '¿A qué hora llegas y hasta cuándo pinchas?', d: 'Si tiene que estar montado antes de las uvas, que llegue con tiempo. Pregunta también cuánto cuesta la hora extra, porque esa noche casi siempre se alarga.' },
  { t: '¿Qué entra en el precio?', d: 'Altavoces, mesa, luces, micro para las campanadas y desplazamiento. Que te diga qué va incluido y qué va aparte.' },
  { t: '¿Cómo vamos a oír las campanadas?', d: 'Que pruebe antes la tele o el directo por los altavoces. Es el único momento de la noche que no se puede repetir.' },
  { t: '¿Pinchas para todas las edades?', d: 'Pásale una lista corta de canciones que no pueden faltar y otra de las que no queréis oír.' },
];

const FAQ = [
  { q: '¿Cuánto cobra un DJ por hora en Madrid?', a: `La mitad de los ${M.djs} DJs de Madrid que publican tarifa en XPEAK cobra entre ${M.p25} y ${M.p75} euros la hora, y lo más habitual son ${M.mediana}. En Nochevieja muchos la suben, así que pide el precio de esa noche en concreto.` },
  { q: '¿Sale más barato un DJ que ir de cotillón?', a: `Depende de cuántos seáis. Hay entradas de discoteca en Madrid desde unos ${ENTRADA.min} o ${ENTRADA.max} euros por persona (prensa, diciembre de 2024): para 15 personas, entre ${15 * ENTRADA.min} y ${15 * ENTRADA.max} euros. Un DJ de Madrid para 4 horas sale por ${4 * M.p25}-${4 * M.p75} euros a su tarifa normal. En Nochevieja puede subir, y faltan la bebida y el sitio.` },
  { q: '¿Cuántas horas se contrata un DJ en Nochevieja?', a: 'Si empieza después de las uvas, calcula entre 4 y 5 horas. Si queréis música también durante la cena, dilo al pedir presupuesto, porque son horas extra.' },
  { q: '¿El equipo de sonido va incluido?', a: 'No siempre. Algunos DJs dan el precio solo de la sesión y el equipo va aparte. Pregunta si incluye altavoces, mesa, micro para las uvas y luces, y quién lo monta y lo recoge.' },
  { q: '¿Hasta qué hora puedo tener música en casa?', a: 'En Madrid el horario nocturno de ruido empieza a las 23:00 y en festivos dura hasta las 8:00, según la OCU. Avisa a los vecinos y pide al DJ que controle los graves, que son lo que más atraviesa las paredes.' },
];

type Camino = 'busco' | 'dj';
const INDICE: { id: string; label: string; camino?: Camino }[] = [
  { id: 'campanadas', label: 'Las doce uvas' },
  { id: 'precio', label: 'Lo que cuesta' },
  { id: 'por-cabeza', label: 'A cuánto toca cada uno' },
  { id: 'preguntar', label: 'Qué preguntar antes', camino: 'busco' },
  { id: 'vecinos', label: 'La música y los vecinos', camino: 'busco' },
  { id: 'tarde', label: 'Si vas con el tiempo justo', camino: 'busco' },
  { id: 'soy-dj', label: 'Si eres DJ: tu noche del 31', camino: 'dj' },
  { id: 'preguntas', label: 'Preguntas frecuentes' },
];

const ARTICLE = {
  '@context': 'https://schema.org', '@type': 'Article', headline: H1, description: DESC,
  datePublished: '2026-12-01', dateModified: '2026-12-29',
  author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
  publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } },
  image: `https://xpeak.es${FOTO}`, url: URL_ARTICULO, mainEntityOfPage: { '@type': 'WebPage', '@id': URL_ARTICULO },
};
const FAQ_LD = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
const MIGAS_LD = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
  { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
  { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
  { '@type': 'ListItem', position: 3, name: 'DJ para Nochevieja en Madrid', item: URL_ARTICULO },
] };

const P = ({ children }: { children: React.ReactNode }) => <p className="text-lg leading-relaxed mb-5" style={{ color: '#222' }}>{children}</p>;

export default function BlogDjNocheviejaMadrid() {
  const [camino, setCamino] = useState<Camino>('busco');
  const [pedir, setPedir] = useState(false);
  const abrir = (donde: string) => { medirNochevieja(`pedir ${donde}`); setPedir(true); };

  // Un enlace con #soy-dj abre directamente el camino del DJ.
  useEffect(() => {
    const destino = INDICE.find(i => `#${i.id}` === window.location.hash);
    if (destino?.camino) setCamino(destino.camino);
  }, []);

  const irA = (id: string, c?: Camino) => {
    if (c) setCamino(c);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }));
  };

  const indice = (
    <nav aria-label="Índice del artículo" className="my-10 lg:my-0 py-1 pl-5" style={{ borderLeft: '4px solid #9F1239' }}>
      <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#9F1239' }}>En este artículo</p>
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
        <meta property="og:title" content={TITULO} />
        <meta property="og:description" content={DESC} />
        <meta property="og:url" content={URL_ARTICULO} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content={`https://xpeak.es${FOTO}`} />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(ARTICLE)}</script>
        <script type="application/ld+json">{JSON.stringify(FAQ_LD)}</script>
        <script type="application/ld+json">{JSON.stringify(MIGAS_LD)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#fff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 max-w-7xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#1a1208' }}>XPEAK</a>
          <button type="button" onClick={() => abrir('nav')} className="px-4 py-2 rounded-lg text-sm font-bold" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#1a1208' }}>Pedir presupuesto</button>
        </nav>
        <a href="/blog" className="block px-4 sm:px-6 lg:px-8 pb-2 max-w-7xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

        <header className="grid lg:grid-cols-2" style={{ background: '#FFD84D', color: '#161412' }}>
          <div className="flex flex-col justify-center px-5 sm:px-10 py-10 lg:py-12 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <p className="text-xs font-bold mb-5"><a href="/">XPEAK</a> › <a href="/contratar-dj/madrid">DJ en Madrid</a> › <span>Nochevieja</span></p>
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight leading-[1.1] mb-5">{H1}</h1>
            <p className="text-lg sm:text-xl leading-snug mb-6 max-w-xl">En casa, en una finca o en un local alquilado: lo que cobra un DJ en Madrid y lo que conviene dejar atado antes del 31.</p>
            <p className="text-sm font-bold">Por Daniel, fundador de XPEAK · Actualizado el <time dateTime="2026-12-29">29 de diciembre de 2026</time></p>
          </div>
          <figure className="relative order-first lg:order-none">
            <img src={FOTO} alt="La Real Casa de Correos y su reloj iluminados de noche, en la Puerta del Sol de Madrid" className="block w-full h-72 sm:h-96 lg:h-full lg:min-h-[34rem] object-cover object-top" />
            <figcaption className="absolute right-0 bottom-0 px-2 py-1 text-[11px]" style={{ background: 'rgba(255,255,255,.88)', color: '#161412' }}>
              Puerta del Sol. Foto: <a className="underline" target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Real_Casa_de_Correos_-_Madrid_02.jpg">Javier Perez Montes</a> (CC BY-SA 4.0)
            </figcaption>
          </figure>
        </header>

        <Campanadas alPedir={() => abrir('campanadas')} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-4">
          <p className="text-xl leading-relaxed mb-10 max-w-4xl first-letter:float-left first-letter:text-7xl first-letter:font-black first-letter:leading-[0.85] first-letter:mr-3 first-letter:mt-1 first-letter:text-[#9F1239]" style={{ color: '#222' }}>
            Las campanadas duran medio minuto. Lo que viene después, cuatro o cinco horas, y ahí es donde se nota si alguien lleva la música o si cada uno pone una canción desde su móvil. Esto es lo que cuesta que se ocupe un DJ, con <Subrayado>las tarifas que publican {M.djs} DJs de Madrid en XPEAK</Subrayado>.
          </p>
          <div id="precio" className="sm:flex items-center gap-10 py-8 mb-10 scroll-mt-4" style={{ borderTop: '4px solid #161412', borderBottom: '4px solid #161412' }}>
            <p className="text-6xl lg:text-8xl font-black whitespace-nowrap mb-3 sm:mb-0" style={{ color: '#9F1239' }}>{M.p25}-{M.p75} €</p>
            <div>
              <h2 className="text-lg font-black mb-1 xpeak-speakable-question">¿Cuánto cuesta un DJ por hora en Madrid?</h2>
              <p className="text-lg leading-snug xpeak-speakable-answer">Es lo que cobra la mitad de los DJs, y <Subrayado>lo más habitual son {M.mediana} € la hora</Subrayado>. Es su tarifa normal: en Nochevieja muchos la suben, así que pide el precio cerrado de esa noche.</p>
            </div>
          </div>
          <table className="w-full mb-3">
            <caption className="text-left text-2xl sm:text-3xl font-black mb-4">Según hasta cuándo dure la fiesta</caption>
            <tbody>{PLANES.map(p => (
              <tr key={p.plan} style={{ borderBottom: '1px solid #E7E2D6' }}>
                <th scope="row" className="py-4 pr-3 text-left text-base sm:text-xl font-bold">{p.plan}</th>
                <td className="py-4 pr-3 text-base sm:text-xl whitespace-nowrap" style={{ color: '#4b5563' }}>{p.horas} h</td>
                <td className="py-4 text-right text-xl sm:text-3xl font-black whitespace-nowrap" style={{ color: '#9F1239' }}>{p.horas * M.p25}-{p.horas * M.p75} €</td>
              </tr>))}</tbody>
          </table>
          <p className="text-xs mb-10" style={{ color: '#4b5563' }}>Horas por la tarifa normal de {M.djs} DJs de Madrid en XPEAK ({M.fecha}). El suplemento de Nochevieja, el equipo y el desplazamiento pueden ir aparte.</p>
        </div>

        <PorCabeza />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <article className="min-w-0 pt-10 pb-20">
            <div className="lg:hidden">{indice}</div>
            <h2 className="text-3xl sm:text-4xl font-black mb-4">¿Montas la fiesta o la pinchas?</h2>
            <div className="flex gap-6 sm:gap-10 mb-8" role="tablist" style={{ borderBottom: '2px solid #E7E2D6' }}>
              {([
                { id: 'busco', titulo: 'Busco un DJ', Icon: Search, color: '#9F1239' },
                { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#3F6212' },
              ] as const).map(({ id, titulo, Icon, color }) => (
                <button key={id} type="button" role="tab" aria-selected={camino === id} aria-controls={`camino-${id}`}
                  onClick={() => { setCamino(id); medirNochevieja(`camino ${id}`); }} className="flex items-center gap-2 pb-3 -mb-[2px] text-xl sm:text-2xl font-black"
                  style={{ color: camino === id ? color : '#6B7280', borderBottom: `6px solid ${camino === id ? color : 'transparent'}` }}><Icon size={24} /> {titulo}</button>
              ))}
            </div>

            {/* Los dos caminos van siempre en el HTML (Google los lee); solo se oculta uno. */}
            <div id="camino-busco" role="tabpanel" hidden={camino !== 'busco'}>
              <h2 id="preguntar" className="text-2xl sm:text-3xl font-black mb-6 scroll-mt-4">Cuatro preguntas antes de decir que sí</h2>
              <ol className="mb-10">{PREGUNTAS.map((p, i) => (
                <li key={p.t} className="grid grid-cols-[3rem_1fr] sm:grid-cols-[5rem_1fr] py-5" style={{ borderTop: '1px solid #E7E2D6' }}>
                  <span className="text-4xl sm:text-6xl font-black leading-none" style={{ color: '#9F1239' }} aria-hidden>{i + 1}</span>
                  <div><h3 className="text-xl font-black mb-1">{p.t}</h3><p className="text-lg leading-relaxed" style={{ color: '#374151' }}>{p.d}</p></div>
                </li>))}</ol>

              <FichasRealesTira roles={['dj', 'disco-movil']} titulo="DJs de Madrid, con su tarifa" articlePath={RUTA} conPrecio verTodosHref="/contratar-dj/madrid" soloIds={DJS_MADRID} />

              <h2 id="vecinos" className="text-2xl sm:text-3xl font-black mt-12 mb-4 scroll-mt-4">La música y los vecinos</h2>
              <P>En Madrid el horario nocturno de ruido va <Subrayado>de 23:00 a 8:00 en festivos</Subrayado>, según la <a href={OCU} target="_blank" rel="noopener" className="underline">OCU</a>. Dicho de otra forma: a medianoche, en un piso, ya estás dentro.</P>
              <P>Avisa en el portal unos días antes y cuéntale al DJ que es un piso, para que lleve un equipo pequeño y controle los graves. Si alquiláis un local o una finca, pregunta al dueño hasta qué hora se puede poner música y que quede por escrito.</P>
              <DatoCurioso titulo="Truco" color="#9F1239">Reserva los primeros diez minutos del año para los abrazos. Que el DJ empiece suave y suba cuando la gente suelte la copa.</DatoCurioso>
              <FotoAncha src="/images/pexels/544961.jpg" alt="Amigos brindando con copas en una fiesta" pie="Primero el brindis. La pista se llena después." />

              <h2 id="tarde" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">Si vas con el tiempo justo</h2>
              <P>Pide presupuesto a <Subrayado>varios DJs a la vez</Subrayado>, no de uno en uno, y pon desde el primer mensaje el barrio, la hora y cuántos seréis. Quien tenga la noche libre podrá darte un precio sin más preguntas.</P>
              <P>¿No aparece nadie con equipo? Alquila el sonido por un lado y contrata al DJ por horas. Tendrás más donde elegir.</P>

              <div className="p-7 sm:p-10 my-10 text-center" style={{ background: '#9F1239', color: '#fff' }}>
                <p className="text-3xl font-black mb-2">¿Buscas DJ para tu Nochevieja en Madrid?</p>
                <p className="text-lg mb-6">Cuéntanos dónde es, cuántos seréis y a qué hora empieza. Sin registrarte.</p>
                <button type="button" onClick={() => abrir('final')} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}><Zap size={17} /> Pedir DJ para el 31</button>
              </div>
            </div>

            <div id="camino-dj" role="tabpanel" hidden={camino !== 'dj'}>
              <h2 id="soy-dj" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">Tu noche del 31, bien cerrada</h2>
              <P><Subrayado>Da un precio para esa noche, no por hora.</Subrayado> Incluye el montaje antes de la cena, la espera hasta las uvas y la vuelta de madrugada. Tu tarifa normal no cuenta nada de eso.</P>
              <P>Deja por escrito la hora de llegada, la de fin y lo que cuesta cada hora de más. Decidirlo a las cinco de la mañana, con la pista llena, sale siempre peor.</P>
              <P>Y lleva un plan para las campanadas: de dónde sale el sonido, quién lo pone en los altavoces y qué canción entra justo después de la última uva.</P>
              <FotoAncha src="/images/pexels/164745.jpg" alt="Controladora de DJ iluminada en azul y rosa" pie="La primera canción del año la eliges tú." />
              <P>Si te paga una empresa hay retención en la factura; si te paga un particular, no. Lo explicamos en <a href="/blog/cuanto-cobra-un-dj-en-espana#impuestos" className="font-bold underline">IVA e IRPF para DJs</a>.</P>
              <div className="p-7 sm:p-10 my-10 text-center" style={{ background: '#3F6212', color: '#fff' }}>
                <p className="text-3xl font-black mb-2">Que te encuentren con tu precio puesto</p>
                <p className="text-lg mb-6">Crea tu perfil de DJ con tu tarifa, tus fotos y tu música.</p>
                <a href="/auth?mode=register&role=dj&utm_source=blog&utm_medium=cta&utm_campaign=dj-nochevieja-madrid&utm_content=final_crear_perfil_dj"
                  onClick={() => trackBlogCtaClick({ component: 'inline', role: 'dj_pro', href: '/auth', article_path: RUTA })}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}><Zap size={17} /> Crear mi perfil de DJ</a>
              </div>
            </div>

            <h2 id="preguntas" className="text-2xl sm:text-3xl font-black mb-4 mt-12 scroll-mt-4">Preguntas frecuentes</h2>
            <div className="mb-8" style={{ borderTop: '1px solid #E7E2D6' }}>{FAQ.map(f => (
              <details key={f.q} className="py-4" style={{ borderBottom: '1px solid #E7E2D6' }}>
                <summary className="text-lg font-bold cursor-pointer">{f.q}</summary>
                <p className="text-base leading-relaxed mt-2" style={{ color: '#374151' }}>{f.a}</p>
              </details>))}</div>
            <p className="text-xs leading-relaxed" style={{ color: '#4b5563' }}>
              Fuentes: tarifas publicadas por {M.djs} DJs de Madrid en XPEAK ({M.fecha}); entradas de discoteca, <a href={FUENTE_ENTRADAS} target="_blank" rel="noopener" className="underline">The Objective</a> (27 de diciembre de 2024); horario de ruido, <a href={OCU} target="_blank" rel="noopener" className="underline">OCU</a>.
            </p>
            <BlogAuthor />
            <BlogShare />
          </article>
          <aside className="hidden lg:block pt-12"><div className="sticky top-20">{indice}</div></aside>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><BlogRelatedPosts currentSlug={RUTA} tag="Navidad" /></div>
        <FooterPublic />
      </div>
      {pedir && (
        <Suspense fallback={null}>
          <ParticularRequestModal onClose={() => setPedir(false)} inicial={{ service: 'DJ', eventType: 'Navidad / Nochevieja' }} />
        </Suspense>
      )}
    </>
  );
}
