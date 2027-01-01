import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Search, Wand2 } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogAuthor from '@/components/BlogAuthor';
import BlogShare from '@/components/BlogShare';
import FichasRealesTira from '@/components/FichasRealesTira';
import { trackBlogCtaClick } from '@/lib/blogAnalytics';
import { DatoCurioso, FotoAncha, Subrayado } from '@/components/blog-dj/Piezas';
import { GraficoMagia, ReelMago, RUTA_MAGOS as RUTA, medirBlogMagos, type Reel } from '@/components/blog-magos/Piezas';

const URL_ARTICULO = `https://xpeak.es${RUTA}`;
const TITULO = 'Cuánto cobra un mago para eventos y fiestas en España 2027';
const DESCRIPCION = 'Cuánto cuesta un mago para un cumpleaños, una boda o un evento de empresa, con precios y fuentes, vídeos de magos reales y qué preguntar antes de contratar.';

const CRONOSHARE = 'https://www.cronoshare.com/cuanto-cuesta/contratar-mago';
const FISM = 'https://fism.org';
const HACIENDA = 'https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/folleto-actividades-economicas/7-otras-obligaciones-fiscales-retenciones.html';

// Lo que piden distintas webs por un cumpleaños de alrededor de una hora (consultado el 10 dic 2026).
const CUMPLES = [
  { quien: 'Cronoshare', que: 'Portal de presupuestos', precio: '120 a 250 €', href: CRONOSHARE },
  { quien: 'Más que Magos', que: 'Empresa de magia', precio: '195 €', href: 'https://www.masquemagos.com/blog/cuanto-cuesta-mago-cumpleanos-infantil' },
  { quien: 'Magia y Danza', que: 'Empresa de magia', precio: 'desde 200 €', href: 'https://magiaydanza.com/precios-cuanto-cuesta-contratar-un-mago/' },
  { quien: 'TUMAGO', que: 'Agencia', precio: '350 € (premium, 500 €)', href: 'https://tumago.com/eventos-fiestas/mago-a-domicilio/' },
];

// Vídeos publicados por magos de XPEAK en su Instagram.
const REELS: Reel[] = [
  { id: 'Dfb3URKTq7L', poster: '/images/blog/magos/reel-cerca.jpg', titulo: 'Magia de cerca con cartas', mago: 'Mago Ancos', usuario: 'magoancos' },
  { id: 'De7MybZouUP', poster: '/images/blog/magos/reel-calle.jpg', titulo: 'Magia en la calle', mago: 'Guille Magic', usuario: 'guille.magic' },
  { id: 'DXrx3JZjMjh', poster: '/images/blog/magos/reel-empresa.jpg', titulo: 'En un evento de empresa', mago: 'Mago Ancos', usuario: 'magoancos' },
  { id: 'DZj9nXRsbHC', poster: '/images/blog/magos/reel-escenario.jpg', titulo: 'Sobre un escenario', mago: 'Mago Ancos', usuario: 'magoancos' },
];

const TIPOS = [
  { nombre: 'Magia de cerca', para: 'Cócteles, bodas, cenas', desc: 'El mago pasa mesa por mesa y todo ocurre a un palmo de tus ojos: cartas, monedas, tu propio anillo. No necesita escenario.' },
  { nombre: 'Magia de salón o escenario', para: 'Galas, teatros, banquetes', desc: 'Un show para todos a la vez, con números más grandes. Pide algo de espacio, micrófono y que la gente esté sentada.' },
  { nombre: 'Mentalismo', para: 'Empresas y público adulto', desc: 'Adivina lo que estás pensando. Es el que más conversación deja después.' },
  { nombre: 'Magia cómica', para: 'Fiestas con edades mezcladas', desc: 'Mitad truco, mitad risa, con la gente saliendo a ayudar.' },
  { nombre: 'Magia infantil', para: 'Cumpleaños y comuniones', desc: 'Ritmo rápido, mucho color y los niños como ayudantes.' },
];

const FAQ = [
  { q: '¿Cuánto cuesta contratar un mago para un cumpleaños?', a: 'Para un cumpleaños infantil de 45 a 60 minutos, la guía de Cronoshare (enero de 2026) da entre 120 y 250 euros. Algunas empresas y agencias piden entre 195 y 350 euros por una hora.' },
  { q: '¿Cuánto cuesta un mago para una boda?', a: 'Según Cronoshare, magia de cerca durante el cóctel (1 a 2 horas) sale entre 200 y 450 euros, y un show en el banquete (30 a 60 minutos) entre 300 y 700 euros.' },
  { q: '¿Cuánto cuesta un mago para un evento de empresa?', a: 'Cronoshare da entre 350 y 1.500 euros o más para actuaciones de 1 a 3 horas. La diferencia es grande porque depende del formato y de la trayectoria del mago.' },
  { q: '¿Qué diferencia hay entre magia de cerca y de escenario?', a: 'La magia de cerca se hace a pocos centímetros, en grupos pequeños y sin montaje. La de escenario es un show para todo el público a la vez y suele pedir espacio y micrófono.' },
  { q: '¿Con cuánta antelación hay que contratar un mago?', a: 'En temporada de bodas y comuniones o en Navidad conviene reservar con uno o varios meses. Para una fecha entre semana suele bastar con unas semanas.' },
];

const CONTRATAR = [
  { label: 'Para un cumpleaños', href: '/cumpleanos/contratar-mago' },
  { label: 'Para una comunión', href: '/comunion/contratar-mago' },
  { label: 'Ver todos los magos', href: '/directorio/mago' },
];

type Camino = 'busco' | 'mago';

const INDICE: { id: string; label: string; camino?: Camino }[] = [
  { id: 'videos', label: 'Míralos en acción' },
  { id: 'precios', label: 'Precios por tipo de magia' },
  { id: 'tipos', label: 'Qué magia encaja con tu fiesta', camino: 'busco' },
  { id: 'preguntar', label: 'Qué preguntar antes de contratar', camino: 'busco' },
  { id: 'cobrar', label: 'Si eres mago: cuánto cobrar', camino: 'mago' },
  { id: 'preguntas', label: 'Preguntas frecuentes' },
];

export default function BlogMagoPrecioEventos() {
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
    datePublished: '2026-06-01', dateModified: '2026-12-10',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } },
    image: 'https://xpeak.es/images/blog/magos/ancos-cartas.jpg', url: URL_ARTICULO,
  };
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  const breadcrumb = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
      { '@type': 'ListItem', position: 3, name: 'Mago precio eventos España', item: URL_ARTICULO },
    ],
  };

  const indice = (
    <nav aria-label="Índice del artículo" className="my-10 lg:my-0 py-1 pl-5" style={{ borderLeft: '4px solid #5B21B6' }}>
      <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#5B21B6' }}>En este artículo</p>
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
        <meta property="og:title" content={`${TITULO} | XPEAK Blog`} />
        <meta property="og:description" content={DESCRIPCION} />
        <meta property="og:url" content={URL_ARTICULO} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/images/blog/magos/ancos-cartas.jpg" />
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
            <p className="text-xs font-bold mb-5"><a href="/">XPEAK</a> › <a href="/directorio/mago">Magos</a> › <span>Precios 2027</span></p>
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight leading-[1.1] mb-5" style={{ color: '#161412' }}>{TITULO}</h1>
            <p className="text-lg sm:text-xl leading-snug mb-6 max-w-xl">Desde un cumpleaños en casa hasta la cena de tu empresa: lo que cuesta, cómo elegir y vídeos para verlo antes.</p>
            <p className="text-sm font-bold">Por Daniel, fundador de XPEAK · 10 de diciembre de 2026 · 5 min</p>
          </div>
          <img src="/images/blog/magos/ancos-cartas.jpg" alt="Mago Ancos haciendo un juego de cartas entre los invitados de un cóctel"
            className="w-full h-80 lg:h-[34rem] object-cover order-first lg:order-none" style={{ objectPosition: '50% 22%' }} />
        </header>

        <section id="videos" className="py-10 scroll-mt-0" style={{ background: '#5B21B6' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl sm:text-4xl font-black mb-1" style={{ color: '#fff' }}>Míralos en acción</h2>
            <p className="text-base mb-6" style={{ color: '#FDE68A' }}>Magos de XPEAK, grabados en sus propias actuaciones. Dale al play.</p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-6 items-start">
              {REELS.map(r => <ReelMago key={r.id} {...r} />)}
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <article className="min-w-0 pt-10 pb-20">
            <p className="text-xl leading-relaxed mb-10 first-letter:float-left first-letter:text-7xl first-letter:font-black first-letter:leading-[0.85] first-letter:mr-3 first-letter:mt-1 first-letter:text-[#5B21B6]" style={{ color: '#222' }}>
              Un mago es de las pocas cosas que consiguen que un salón entero deje el móvil. La pregunta es cuánto cuesta, y la respuesta cambia mucho: <Subrayado>no es lo mismo una hora en un cumpleaños que animar la cena de una empresa</Subrayado>. Hemos juntado precios publicados, cada uno con su fuente, y vídeos de magos que están en XPEAK.
            </p>

            <div className="sm:flex items-center gap-8 py-8 mb-12" style={{ borderTop: '4px solid #161412', borderBottom: '4px solid #161412' }}>
              <p className="text-5xl sm:text-6xl font-black whitespace-nowrap mb-3 sm:mb-0" style={{ color: '#5B21B6' }}>150-250 €</p>
              <div>
                <p className="text-sm font-black mb-1">¿Cuánto cobra un mago en España en 2027?</p>
                <p className="text-lg leading-snug">Es el <Subrayado>precio medio de un mago</Subrayado> según <a href={CRONOSHARE} target="_blank" rel="nofollow noopener" className="underline">Cronoshare</a>. Bodas y empresas suelen pagar más.</p>
              </div>
            </div>

            <div className="lg:hidden">{indice}</div>

            <GraficoMagia fuente={CRONOSHARE} />

            <DatoCurioso color="#5B21B6">
              La magia tiene su mundial. Lo organiza la <a href={FISM} target="_blank" rel="noopener" className="underline">federación internacional (FISM)</a>, en marcha desde 1948, y entre sus ganadores hay españoles como Héctor Mancha y Miguel Muñoz.
            </DatoCurioso>

            <h2 className="text-3xl sm:text-4xl font-black mt-14 mb-4">¿Y tú quién eres?</h2>
            <div className="flex gap-6 sm:gap-10 mb-8" role="tablist" style={{ borderBottom: '2px solid #E7E2D6' }}>
              {([
                { id: 'busco', titulo: 'Busco un mago', Icon: Search, color: '#2563EB' },
                { id: 'mago', titulo: 'Soy mago', Icon: Wand2, color: '#5B21B6' },
              ] as const).map(({ id, titulo, Icon, color }) => (
                <button key={id} type="button" role="tab" aria-selected={camino === id} aria-controls={`camino-${id}`}
                  onClick={() => { setCamino(id); medirBlogMagos(`camino ${id}`); }}
                  className="flex items-center gap-2 pb-3 -mb-[2px] text-xl sm:text-2xl font-black"
                  style={{ color: camino === id ? color : '#6B7280', borderBottom: `6px solid ${camino === id ? color : 'transparent'}` }}>
                  <Icon size={24} /> {titulo}
                </button>
              ))}
            </div>

            <div id="camino-busco" role="tabpanel" hidden={camino !== 'busco'}>
              <h2 id="tipos" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">Qué magia encaja con tu fiesta</h2>
              <div style={{ borderTop: '1px solid #E7E2D6' }}>
                {TIPOS.map(t => (
                  <div key={t.nombre} className="py-4 sm:grid sm:grid-cols-[14rem_1fr] sm:gap-6" style={{ borderBottom: '1px solid #E7E2D6' }}>
                    <div>
                      <h3 className="text-lg font-black">{t.nombre}</h3>
                      <p className="text-sm font-bold" style={{ color: '#5B21B6' }}>{t.para}</p>
                    </div>
                    <p className="text-base leading-relaxed mt-1 sm:mt-0" style={{ color: '#222' }}>{t.desc}</p>
                  </div>
                ))}
              </div>

              <FotoAncha src="/images/blog/magos/ancos-restaurante.jpg" alt="Mago Ancos mostrando una carta a una mesa en un restaurante" pie="Magia de cerca en una cena. Foto: Mago Ancos." />

              <h2 className="text-2xl sm:text-3xl font-black mb-3">Un cumpleaños, cuatro precios</h2>
              <p className="text-base leading-relaxed mb-4" style={{ color: '#222' }}>Esto es lo que publican cuatro webs por un cumpleaños de alrededor de una hora:</p>
              <table className="w-full text-sm sm:text-base mb-3">
                <tbody>{CUMPLES.map(c => (
                  <tr key={c.quien} style={{ borderBottom: '1px solid #E7E2D6' }}>
                    <td className="py-3 pr-2"><a href={c.href} target="_blank" rel={c.href === CRONOSHARE ? 'nofollow noopener' : 'noopener'} className="font-black underline">{c.quien}</a><span className="block text-xs" style={{ color: '#4b5563' }}>{c.que}</span></td>
                    <td className="py-3 text-right font-black" style={{ color: '#5B21B6' }}>{c.precio}</td>
                  </tr>
                ))}</tbody>
              </table>
              <p className="text-xs mb-8" style={{ color: '#4b5563' }}>Consultado el 10 de diciembre de 2026. Pregunta siempre si el desplazamiento y el IVA van incluidos.</p>

              <h2 id="preguntar" className="text-2xl sm:text-3xl font-black mb-3 scroll-mt-4">Qué preguntar antes de contratar</h2>
              <ol className="list-decimal pl-5 space-y-2 text-lg leading-relaxed" style={{ color: '#222' }}>
                <li><Subrayado>¿Puedo ver un vídeo tuyo actuando ante público?</Subrayado> Las reacciones lo dicen todo.</li>
                <li>¿Has actuado para gente de esta edad y en un sitio como este?</li>
                <li>¿Cuánto dura y qué necesitas: mesa, sonido, espacio?</li>
                <li><Subrayado>¿El precio incluye desplazamiento e IVA?</Subrayado></li>
                <li>¿Qué pasa si hay que cancelar? Déjalo por escrito.</li>
              </ol>

              <DatoCurioso titulo="Truco" color="#2563EB">Si es una boda, pon al mago en el cóctel: es cuando la gente espera, no se conoce y más lo agradece.</DatoCurioso>

              <FichasRealesTira roles={['mago']} titulo="Magos en XPEAK" articlePath={RUTA} verTodosHref="/directorio/mago" />

              <div className="p-8 my-8 text-center" style={{ background: '#2563EB', color: '#fff' }}>
                <p className="text-2xl sm:text-3xl font-black mb-4">¿Ya sabes qué magia quieres?</p>
                <div className="flex flex-wrap justify-center gap-3">
                  {CONTRATAR.map(c => (
                    <a key={c.href} href={c.href}
                      onClick={() => trackBlogCtaClick({ component: 'inline', role: 'dj_org', href: c.href, article_path: RUTA })}
                      className="px-5 py-3 rounded-full text-base font-black" style={{ background: '#fff', color: '#1D4ED8' }}>{c.label}</a>
                  ))}
                </div>
              </div>
            </div>

            <div id="camino-mago" role="tabpanel" hidden={camino !== 'mago'}>
              <FotoAncha src="/images/blog/magos/ancos-escenario.jpg" alt="Mago Ancos actuando en un escenario ante el público de una sala" pie="El escenario se cobra distinto que la mesa. Foto: Mago Ancos." />
              <h2 id="cobrar" className="text-2xl sm:text-3xl font-black mb-3 scroll-mt-4">Cuánto cobrar sin regalar tu trabajo</h2>
              <p className="text-lg leading-relaxed mb-4" style={{ color: '#222' }}>
                Usa el gráfico de arriba como referencia y luego suma lo tuyo: el viaje, la preparación y el material que gastas. <Subrayado>Pon un precio distinto para cada formato</Subrayado>, porque media hora de escenario no es lo mismo que dos horas de mesa en mesa.
              </p>
              <h2 className="text-2xl sm:text-3xl font-black mt-10 mb-3">Cómo conseguir más actuaciones</h2>
              <ol className="list-decimal pl-5 space-y-2 text-lg leading-relaxed" style={{ color: '#222' }}>
                <li><Subrayado>Graba reacciones</Subrayado>, no solo trucos. Es lo que vende.</li>
                <li>Di claramente para qué eventos actúas y en qué ciudades.</li>
                <li>Enseña un precio de partida. Quien pregunta ya sabe si le encaja.</li>
                <li>Después de cada actuación, pide una opinión.</li>
              </ol>
              <h2 className="text-2xl sm:text-3xl font-black mt-10 mb-3">IVA e IRPF, en cristiano</h2>
              <p className="text-lg leading-relaxed mb-2" style={{ color: '#222' }}>
                Si te paga una empresa o un autónomo, con carácter general <Subrayado>te retiene un 15 % de IRPF</Subrayado> (un 7 % el año en que empiezas y los dos siguientes). Si te paga un particular, no retiene nada.
              </p>
              <p className="text-xs mb-6" style={{ color: '#4b5563' }}>Fuente: <a href={HACIENDA} target="_blank" rel="noopener" className="underline">Agencia Tributaria</a>. Confirma tu caso, y el IVA que te toca, con tu gestor.</p>

              <div className="p-8 my-8 text-center" style={{ background: '#5B21B6', color: '#fff' }}>
                <p className="text-2xl sm:text-3xl font-black mb-2">Que te vean haciendo magia</p>
                <p className="text-base mb-4">Crea tu perfil en XPEAK con tus fotos, tus vídeos y tu precio.</p>
                <a href="/auth?mode=register&role=mago&utm_source=blog&utm_medium=cta&utm_campaign=registro-mago-precio&utm_content=final_crear_perfil"
                  onClick={() => trackBlogCtaClick({ component: 'inline', role: 'dj_pro', href: '/auth', article_path: RUTA })}
                  className="inline-block px-7 py-3.5 rounded-full text-base font-black" style={{ background: '#FDE68A', color: '#3B0764' }}>Crear mi perfil de mago</a>
              </div>
            </div>

            <FotoAncha src="/images/blog/magos/ancos-terraza.jpg" alt="Mago Ancos con un grupo en una terraza enseñando sus móviles" pie="Después del truco siempre hay foto. Foto: Mago Ancos." />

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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><BlogRelatedPosts currentSlug={RUTA} tag="Mago" /></div>
        <FooterPublic />
      </div>
    </>
  );
}
