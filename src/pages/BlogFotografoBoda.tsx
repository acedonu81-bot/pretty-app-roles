import { relExterno } from '@/lib/relExterno';
import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Camera, Search } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogAuthor from '@/components/BlogAuthor';
import BlogShare from '@/components/BlogShare';
import FichasRealesTira from '@/components/FichasRealesTira';
import { trackBlogCtaClick } from '@/lib/blogAnalytics';
import { logEvent } from '@/lib/track';
import { DatoCurioso, FotoAncha, Subrayado } from '@/components/blog-dj/Piezas';
import Camara from '@/components/blog-fotografos/Camara';

const RUTA = '/blog/fotografo-boda';
const URL_ARTICULO = `https://xpeak.es${RUTA}`;
const TITULO = 'Fotógrafo de boda: precio y guía completa 2027';
const DESCRIPCION = 'Cuánto cuesta un fotógrafo de boda en España, por provincia y con fuentes. Dispara la cámara, mira fotos reales y descubre qué preguntar antes de contratar.';
const IMAGEN = 'https://xpeak.es/images/blog/fotografos/portada.jpg';
const medir = (que: string) => void logEvent('cta_click', RUTA, `blog_fotografos ${que}`);

const BODA_ES = 'https://boda.es/fotografia/cuanto-cuesta-fotografo-boda';
const CRONOSHARE = 'https://www.cronoshare.com/cuanto-cuesta/fotografo-boda';
const DATOSDE = 'https://datosde.com/un-fotografo-de-boda';
const FDB = 'https://fotografos-de-boda.net/consejos-para-novios/precio-medio-de-un-fotografo-de-bodas-en-espana/';
const HACIENDA = 'https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/folleto-actividades-economicas/7-otras-obligaciones-fiscales-retenciones.html';

// Medias por provincia que publica boda.es (octubre 2026).
const PROVINCIAS = [
  { nombre: 'Madrid', media: 1574 },
  { nombre: 'Barcelona', media: 1546 },
  { nombre: 'A Coruña', media: 1468 },
  { nombre: 'Murcia', media: 1401 },
  { nombre: 'Sevilla', media: 1383 },
  { nombre: 'Valencia', media: 1357 },
  { nombre: 'Málaga', media: 1343 },
  { nombre: 'Asturias', media: 1340 },
  { nombre: 'Vizcaya', media: 1334 },
  { nombre: 'Navarra', media: 1308 },
  { nombre: 'Baleares', media: 1236 },
  { nombre: 'Las Palmas', media: 1051 },
];
const TOPE = 1700;

// Lo que publica cada web por un reportaje completo (consultado el 10 dic 2026).
const FUENTES = [
  { quien: 'Fotógrafos de boda', que: 'Directorio de fotógrafos · 10 horas, entrega digital', precio: '1.300 a 1.700 €', href: FDB },
  { quien: 'datosde.com', que: 'Guía de precios · reportaje completo', precio: '1.200 a 3.500 €', href: DATOSDE },
  { quien: 'Cronoshare', que: 'Portal de presupuestos · 8 a 12 horas', precio: '2.000 a 7.500 €', href: CRONOSHARE },
];

const EXTRAS = [
  { que: 'Segundo fotógrafo', precio: '300 a 600 €' },
  { que: 'Álbum físico', precio: '200 a 600 €' },
  { que: 'Sesión preboda', precio: '150 a 400 €' },
  { que: 'Vídeo', precio: '500 a 1.500 €' },
  { que: 'Dron', precio: '150 a 350 €' },
];

const ESTILOS = [
  { estilo: 'Documental', desc: 'Captura lo que pasa sin pedir poses. Si queréis veros riendo de verdad, es este.' },
  { estilo: 'Editorial', desc: 'Luz cuidada y poses dirigidas, con estética de revista. Pide más tiempo para las fotos.' },
  { estilo: 'Clásico', desc: 'Formal y atemporal, con las fotos de familia de siempre. A las abuelas les encanta.' },
  { estilo: 'Mixto', desc: 'Reportaje natural más unas cuantas posadas. Es lo que acaba eligiendo mucha gente.' },
];

const FAQ = [
  { q: '¿Cuánto cuesta un fotógrafo de boda en España?', a: 'Según los precios que recogió boda.es en octubre de 2026, la media está en torno a 1.500 euros: 1.574 en Madrid, 1.546 en Barcelona y 1.051 en Las Palmas.' },
  { q: '¿Cuántas fotos se entregan?', a: 'Según la guía de datosde.com, lo habitual son entre 400 y 800 fotos editadas. Pide que el número figure en el contrato.' },
  { q: '¿Con cuánta antelación hay que reservar?', a: 'Para bodas de mayo, junio, septiembre u octubre conviene reservar con un año o más. En temporada baja o entre semana hay más margen.' },
  { q: '¿El álbum va incluido?', a: 'Depende del paquete. Aparte suele costar entre 200 y 600 euros según datosde.com.' },
  { q: '¿Qué pasa si el fotógrafo se pone enfermo?', a: 'Pregúntalo antes de firmar. Un profesional serio tiene un compañero que le sustituya, y conviene dejarlo por escrito.' },
];

type Camino = 'busco' | 'fotografo';

const INDICE: { id: string; label: string; camino?: Camino }[] = [
  { id: 'camara', label: 'Dispara tú' },
  { id: 'precios', label: 'Precio por provincia' },
  { id: 'extras', label: 'Lo que se paga aparte' },
  { id: 'estilos', label: 'Qué estilo te pega', camino: 'busco' },
  { id: 'preguntar', label: 'Qué preguntar antes de firmar', camino: 'busco' },
  { id: 'cobrar', label: 'Si haces fotos: cuánto cobrar', camino: 'fotografo' },
  { id: 'preguntas', label: 'Preguntas frecuentes' },
];

export default function BlogFotografoBoda() {
  const [camino, setCamino] = useState<Camino>('busco');

  useEffect(() => {
    const destino = INDICE.find(i => `#${i.id}` === window.location.hash);
    if (destino?.camino) setCamino(destino.camino);
  }, []);

  const irA = (id: string, c?: Camino) => {
    if (c) setCamino(c);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }));
  };

  const article = {
    '@context': 'https://schema.org', '@type': 'Article', headline: TITULO, description: DESCRIPCION,
    datePublished: '2026-05-10', dateModified: '2026-12-10',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    image: IMAGEN, url: URL_ARTICULO,
  };
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  const breadcrumb = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
      { '@type': 'ListItem', position: 3, name: 'Fotógrafo de boda', item: URL_ARTICULO },
    ],
  };

  const indice = (
    <nav aria-label="Índice del artículo" className="my-10 lg:my-0 py-1 pl-5" style={{ borderLeft: '4px solid #0F766E' }}>
      <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#0F766E' }}>En este artículo</p>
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
        <title>{`${TITULO} | XPEAK`}</title>
        <meta name="description" content={DESCRIPCION} />
        <link rel="canonical" href={URL_ARTICULO} />
        <meta property="og:title" content={TITULO} />
        <meta property="og:description" content={DESCRIPCION} />
        <meta property="og:url" content={URL_ARTICULO} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content={IMAGEN} />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(faqLd)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 max-w-7xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#D4AF37' }}>XPEAK</a>
          <a href="/blog" className="text-sm font-bold" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
        </nav>

        <header className="grid lg:grid-cols-2" style={{ background: '#FFD84D' }}>
          <div className="flex flex-col justify-center px-5 sm:px-10 py-10 lg:py-8 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <p className="text-xs font-bold mb-5"><a href="/">XPEAK</a> › <a href="/contratar-fotografo">Fotógrafos</a> › <span>Precios 2027</span></p>
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight leading-[1.1] mb-5" style={{ color: '#161412' }}>{TITULO}</h1>
            <p className="text-lg sm:text-xl leading-snug mb-6 max-w-xl">Cuánto cuesta en tu provincia, fotos de bodas de verdad y una cámara para que dispares tú.</p>
            <p className="text-sm font-bold">Por Daniel, fundador de XPEAK · 10 de diciembre de 2026 · 5 min</p>
          </div>
          <img src="/images/blog/fotografos/portada.jpg" alt="Novios posando en una terraza con montañas al fondo, foto de Milena Ferrín"
            className="w-full h-72 lg:h-full lg:min-h-[30rem] object-cover order-first lg:order-none" />
        </header>

        <Camara articlePath={RUTA} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <article className="min-w-0 pt-10 pb-20">
            <p className="text-xl leading-relaxed mb-10 first-letter:float-left first-letter:text-7xl first-letter:font-black first-letter:leading-[0.85] first-letter:mr-3 first-letter:mt-1 first-letter:text-[#0F766E]" style={{ color: '#222' }}>
              La tarta se come, las flores se secan y el vestido vuelve al armario. Dentro de veinte años, lo que sacaréis para enseñar son las fotos. Por eso conviene saber <Subrayado>cuánto cuestan y qué te dan por ese dinero</Subrayado> antes de elegir.
            </p>

            <div className="sm:flex items-center gap-8 py-8 mb-12" style={{ borderTop: '4px solid #161412', borderBottom: '4px solid #161412' }}>
              <p className="text-5xl sm:text-6xl font-black whitespace-nowrap mb-3 sm:mb-0" style={{ color: '#0F766E' }}>1.500 €</p>
              <div>
                <p className="text-sm font-black mb-1">¿Cuánto cuesta un fotógrafo de boda?</p>
                <p className="text-lg leading-snug">Es la <Subrayado>media en España</Subrayado> que publica <a href={BODA_ES} target="_blank" rel="noopener" className="underline">boda.es</a>. Cambia bastante según la provincia y las horas.</p>
              </div>
            </div>

            <div className="lg:hidden">{indice}</div>

            <figure id="precios" className="my-10 scroll-mt-4">
              <figcaption className="mb-5">
                <span className="block text-2xl sm:text-3xl font-black">Precio medio por provincia</span>
                <span className="text-sm" style={{ color: '#4b5563' }}>Fotógrafo de boda, en euros</span>
              </figcaption>
              <ul className="space-y-2.5">
                {PROVINCIAS.map(p => (
                  <li key={p.nombre} className="grid grid-cols-[6.5rem_1fr_4rem] items-center gap-3 text-sm">
                    <strong>{p.nombre}</strong>
                    <span className="h-4 rounded-full" style={{ background: '#F1EEE6' }}>
                      <span className="block h-4 rounded-full" style={{ width: `${(p.media / TOPE) * 100}%`, background: '#0F766E' }} />
                    </span>
                    <strong className="text-right" style={{ color: '#0F766E' }}>{p.media.toLocaleString('es-ES', { useGrouping: true })} €</strong>
                  </li>
                ))}
              </ul>
              <p className="text-xs mt-4" style={{ color: '#4b5563' }}>Fuente: medias que publica <a href={BODA_ES} target="_blank" rel="noopener" className="underline">boda.es (octubre de 2026)</a>. Orientativas.</p>
            </figure>

            <h2 className="text-2xl sm:text-3xl font-black mt-12 mb-3">Por qué ves precios tan distintos</h2>
            <p className="text-base leading-relaxed mb-4" style={{ color: '#222' }}>No todos miden lo mismo: unas horas más o un álbum cambian la cifra por completo. Esto publica cada uno por un reportaje completo:</p>
            <div className="mb-3" style={{ borderTop: '1px solid #E7E2D6' }}>
              {FUENTES.map(f => (
                <div key={f.quien} className="py-3 flex justify-between gap-4 items-center" style={{ borderBottom: '1px solid #E7E2D6' }}>
                  <div>
                    <a href={f.href} target="_blank" rel={relExterno(f.href)} className="font-black underline">{f.quien}</a>
                    <span className="block text-xs" style={{ color: '#4b5563' }}>{f.que}</span>
                  </div>
                  <strong className="whitespace-nowrap" style={{ color: '#0F766E' }}>{f.precio}</strong>
                </div>
              ))}
            </div>
            <p className="text-xs" style={{ color: '#4b5563' }}>Consultado el 10 de diciembre de 2026.</p>

            <FotoAncha src="/images/blog/fotografos/portada.jpg" alt="Pareja recién casada en una terraza" pie="Foto: Milena Ferrín, fotógrafa en XPEAK." />

            <h2 id="extras" className="text-2xl sm:text-3xl font-black mt-12 mb-3 scroll-mt-4">Lo que se paga aparte</h2>
            <div className="mb-3" style={{ borderTop: '1px solid #E7E2D6' }}>
              {EXTRAS.map(x => (
                <div key={x.que} className="py-3 flex justify-between gap-4" style={{ borderBottom: '1px solid #E7E2D6' }}>
                  <span className="font-bold">{x.que}</span>
                  <strong className="whitespace-nowrap" style={{ color: '#0F766E' }}>{x.precio}</strong>
                </div>
              ))}
            </div>
            <p className="text-xs" style={{ color: '#4b5563' }}>Fuente: <a href={DATOSDE} target="_blank" rel="noopener" className="underline">datosde.com (julio de 2026)</a>.</p>

            <DatoCurioso color="#0F766E">De los miles de disparos de una boda, a los novios les llegan entre 400 y 800 fotos. El resto es el trabajo que no se ve: elegir.</DatoCurioso>

            <h2 className="text-3xl sm:text-4xl font-black mt-14 mb-4">¿Y tú quién eres?</h2>
            <div className="flex gap-6 sm:gap-10 mb-8" role="tablist" style={{ borderBottom: '2px solid #E7E2D6' }}>
              {([
                { id: 'busco', titulo: 'Busco fotógrafo', Icon: Search, color: '#2563EB' },
                { id: 'fotografo', titulo: 'Hago fotos', Icon: Camera, color: '#0F766E' },
              ] as const).map(({ id, titulo, Icon, color }) => (
                <button key={id} type="button" role="tab" aria-selected={camino === id} aria-controls={`camino-${id}`}
                  onClick={() => { setCamino(id); medir(`camino ${id}`); }}
                  className="flex items-center gap-2 pb-3 -mb-[2px] text-lg sm:text-2xl font-black"
                  style={{ color: camino === id ? color : '#6B7280', borderBottom: `6px solid ${camino === id ? color : 'transparent'}` }}>
                  <Icon size={22} /> {titulo}
                </button>
              ))}
            </div>

            <div id="camino-busco" role="tabpanel" hidden={camino !== 'busco'}>
              <h2 id="estilos" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">Qué estilo te pega</h2>
              <div style={{ borderTop: '1px solid #E7E2D6' }}>
                {ESTILOS.map(e => (
                  <div key={e.estilo} className="py-4 sm:grid sm:grid-cols-[10rem_1fr] sm:gap-6" style={{ borderBottom: '1px solid #E7E2D6' }}>
                    <h3 className="text-lg font-black" style={{ color: '#0F766E' }}>{e.estilo}</h3>
                    <p className="text-base leading-relaxed mt-1 sm:mt-0" style={{ color: '#222' }}>{e.desc}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 my-8">
                {[
                  { src: '/images/blog/fotografos/02.jpg', alt: 'Novia a carcajadas con gafas de corazón', pie: 'Documental. Foto: Babucha Photography.' },
                  { src: '/images/blog/fotografos/11.jpg', alt: 'Pareja posando en la escalera de un palacete', pie: 'Editorial. Foto: Milena Ferrín.' },
                ].map(f => (
                  <figure key={f.src}>
                    <img src={f.src} alt={f.alt} loading="lazy" className="w-full aspect-[3/4] object-cover rounded-xl" />
                    <figcaption className="text-xs mt-1.5" style={{ color: '#4b5563' }}>{f.pie}</figcaption>
                  </figure>
                ))}
              </div>

              <h2 id="preguntar" className="text-2xl sm:text-3xl font-black mb-3 scroll-mt-4">Qué preguntar antes de firmar</h2>
              <ol className="list-decimal pl-5 space-y-2 text-lg leading-relaxed" style={{ color: '#222' }}>
                <li><Subrayado>¿Puedo ver una boda entera, no solo las diez mejores fotos?</Subrayado></li>
                <li>¿Vendrás tú o alguien de tu equipo?</li>
                <li><Subrayado>¿Cuántas horas, cuántas fotos y en qué fecha las entregas?</Subrayado></li>
                <li>¿El precio incluye IVA, desplazamiento y álbum?</li>
                <li>¿Quién te sustituye si te pones enfermo?</li>
                <li>¿Podréis publicar nuestras fotos? Decidid vosotros y que quede por escrito.</li>
              </ol>

              <DatoCurioso titulo="Truco" color="#2563EB">Reservad veinte minutos al atardecer solo para vosotros dos. Es la luz que hace que una foto normal parezca de película.</DatoCurioso>

              <FichasRealesTira roles={['media']} titulo="Fotógrafos en XPEAK" articlePath={RUTA} verTodosHref="/contratar-fotografo" />

              <div className="p-8 my-8 text-center" style={{ background: '#2563EB', color: '#fff' }}>
                <p className="text-2xl sm:text-3xl font-black mb-4">¿Quién va a hacer las vuestras?</p>
                <a href="/contratar-fotografo"
                  onClick={() => trackBlogCtaClick({ component: 'inline', role: 'dj_org', href: '/contratar-fotografo', article_path: RUTA })}
                  className="inline-block px-7 py-3.5 rounded-full text-base font-black" style={{ background: '#fff', color: '#1D4ED8' }}>Ver fotógrafos</a>
              </div>
            </div>

            <div id="camino-fotografo" role="tabpanel" hidden={camino !== 'fotografo'}>
              <h2 id="cobrar" className="text-2xl sm:text-3xl font-black mb-3 scroll-mt-4">Cuánto cobrar sin regalar tu trabajo</h2>
              <p className="text-lg leading-relaxed mb-4" style={{ color: '#222' }}>
                Una boda no son las diez horas que estás allí. Son también la reunión, el viaje y <Subrayado>los días de selección y edición</Subrayado>. Suma todas esas horas, añade equipo, seguro e impuestos, y compara con el gráfico de tu provincia.
              </p>
              <FotoAncha src="/images/blog/fotografos/04.jpg" alt="Novia caminando por una calle blanca con el velo al viento" pie="Foto: Babucha Photography, en XPEAK." />
              <h2 className="text-2xl sm:text-3xl font-black mt-10 mb-3">Cómo conseguir más bodas</h2>
              <ol className="list-decimal pl-5 space-y-2 text-lg leading-relaxed" style={{ color: '#222' }}>
                <li><Subrayado>Enseña bodas completas</Subrayado>, no solo la foto estrella.</li>
                <li>Pon un precio de partida: ahorra conversaciones que no van a ningún sitio.</li>
                <li>Pide una reseña cuando entregues las fotos, que es cuando más ilusión hace.</li>
              </ol>
              <p className="text-base mt-3"><a href="/blog/fotografo-como-conseguir-clientes" className="underline font-bold">Guía completa para conseguir clientes →</a></p>
              <h2 className="text-2xl sm:text-3xl font-black mt-10 mb-3">IRPF, en cristiano</h2>
              <p className="text-lg leading-relaxed mb-2" style={{ color: '#222' }}>
                Si facturas como autónomo a una empresa u otro autónomo, con carácter general <Subrayado>te retienen un 15 %</Subrayado> (un 7 % el año en que empiezas y los dos siguientes). Una pareja que te contrata para su boda no retiene nada.
              </p>
              <p className="text-xs mb-6" style={{ color: '#4b5563' }}>Fuente: <a href={HACIENDA} target="_blank" rel="noopener" className="underline">Agencia Tributaria</a>. Confírmalo con tu gestor.</p>

              <div className="p-8 my-8 text-center" style={{ background: '#0F766E', color: '#fff' }}>
                <p className="text-2xl sm:text-3xl font-black mb-2">Que tus fotos hablen por ti</p>
                <p className="text-base mb-4">Crea tu perfil en XPEAK con tu galería y tu precio. Puede que las próximas que salgan de esa cámara sean tuyas.</p>
                <a href="/auth?mode=register&role=media&utm_source=blog&utm_medium=cta&utm_campaign=registro-fotografo-precio&utm_content=final_crear_perfil"
                  onClick={() => trackBlogCtaClick({ component: 'inline', role: 'dj_pro', href: '/auth', article_path: RUTA })}
                  className="inline-block px-7 py-3.5 rounded-full text-base font-black" style={{ background: '#FFD84D', color: '#161412' }}>Crear mi perfil</a>
              </div>
            </div>

            <h2 id="preguntas" className="text-2xl sm:text-3xl font-black mb-4 mt-10 scroll-mt-4">Preguntas frecuentes</h2>
            <div className="mb-8" style={{ borderTop: '1px solid #E7E2D6' }}>
              {FAQ.map(f => (
                <details key={f.q} className="py-4" style={{ borderBottom: '1px solid #E7E2D6' }}>
                  <summary className="text-lg font-bold cursor-pointer">{f.q}</summary>
                  <p className="text-base leading-relaxed mt-2" style={{ color: '#374151' }}>{f.a}</p>
                </details>
              ))}
            </div>
            <BlogAuthor />
            <BlogShare />
          </article>
          <aside className="hidden lg:block pt-10">
            <div className="sticky top-20">{indice}</div>
          </aside>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><BlogRelatedPosts currentSlug={RUTA} tag="Fotografía" /></div>
        <FooterPublic />
      </div>
    </>
  );
}
