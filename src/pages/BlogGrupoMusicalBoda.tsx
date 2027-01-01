import { relExterno } from '@/lib/relExterno';
import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Music, Search } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogAuthor from '@/components/BlogAuthor';
import BlogShare from '@/components/BlogShare';
import FichasRealesTira from '@/components/FichasRealesTira';
import { trackBlogCtaClick } from '@/lib/blogAnalytics';
import { logEvent } from '@/lib/track';
import { DatoCurioso, FotoAncha, Subrayado, VideoLigero } from '@/components/blog-dj/Piezas';
import Bateria from '@/components/blog-grupos/Bateria';

const RUTA = '/blog/grupo-musical-para-boda-precio';
const URL_ARTICULO = `https://xpeak.es${RUTA}`;
const TITULO = 'Grupo musical para boda: precio y guía completa 2027';
const DESCRIPCION = 'Cuánto cuesta un grupo musical para una boda o un evento, con precios y fuentes. Escucha grupos reales, toca la batería y mira qué preguntar antes de contratar.';
const medir = (que: string) => void logEvent('cta_click', RUTA, `blog_grupos ${que}`);

const MUSIQUA = 'https://www.musiqua.es/blog/cuanto-cuesta-dj-grupo-musica';
const HACIENDA = 'https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/folleto-actividades-economicas/7-otras-obligaciones-fiscales-retenciones.html';

// Rangos de la guía de Musiqua (actualizada el 9 sep 2026).
const FORMATOS = [
  { tipo: 'Solista', quien: '1 músico', min: 400, max: 700, color: '#DB2777' },
  { tipo: 'Dúo acústico', quien: '2 músicos', min: 600, max: 1000, color: '#7C3AED' },
  { tipo: 'Trío o cuarteto', quien: '3-4 músicos', min: 1000, max: 2000, color: '#2563EB' },
  { tipo: 'Banda de versiones', quien: '5 o más, para 100 invitados', min: 2000, max: 4000, color: '#E8430F' },
];
const TOPE = 4500;

// Lo que publican cuatro webs por un dúo (consultado el 10 dic 2026).
const DUOS = [
  { quien: 'Cronoshare', que: 'Solista o dúo · portal de presupuestos', precio: '250 a 1.000 €', href: 'https://www.cronoshare.com/cuanto-cuesta/musica-boda' },
  { quien: 'Deamare', que: 'Empresa de música en Madrid · ceremonia, y ceremonia más cóctel', precio: '500 y 620 €', href: 'https://www.deamare.es/post/dj-orquesta-o-grupo-en-vivo-cu%C3%A1nto-cuesta-grupo-musical-boda' },
  { quien: 'De perdidos al Rock', que: 'Web de grupos · boda pequeña', precio: '500 a 1.200 €', href: 'https://deperdidosalrock.com/cuanto-me-costaria-un-grupo-de-musica-para-una-boda/' },
  { quien: 'Musiqua', que: 'Portal de músicos', precio: '600 a 1.000 €', href: MUSIQUA },
];

// Vídeos que los propios grupos tienen en su perfil de XPEAK.
const VIDEOS = [
  { id: 'bAqNTMxJMCs', titulo: 'El mejor indie español en un solo concierto', grupo: 'Marlene', que: 'Versiones indie · Murcia' },
  { id: '-O6oFv-zNlY', titulo: 'En directo (repertorio en inglés)', grupo: 'Espíritus del Sol', que: 'Dúo pop-rock · Madrid' },
  { id: 'qKz_VGlDnuk', titulo: 'Volare', grupo: 'Lagartijas Colorá', que: 'Flamenquito pop · Madrid' },
  { id: 'U3UNYkIw3-U', titulo: 'Baloo’s Band en concierto', grupo: 'Baloo’s Band', que: 'Charanga · Elda (Alicante)' },
  { id: 'bBgKHf1MUgQ', titulo: 'Varios formatos de Unfrontier Music', grupo: 'Unfrontier', que: 'De dúo a banda · Madrid' },
];

const MOMENTOS = [
  { momento: 'Ceremonia', formato: 'Solista, dúo o cuerdas', desc: 'Tres o cuatro canciones que van a recordar siempre. Aquí manda la emoción, no el volumen.' },
  { momento: 'Cóctel', formato: 'Dúo o trío acústico', desc: 'La gente habla y bebe. Música que acompaña sin obligar a gritar.' },
  { momento: 'Banquete', formato: 'Trío o cuarteto', desc: 'Entre platos funciona el directo suave. Guarda la energía para luego.' },
  { momento: 'Fiesta', formato: 'Banda de versiones o charanga', desc: 'El momento de que nadie se quede sentado. Si quieres seguir hasta tarde, un DJ después.' },
];

const FAQ = [
  { q: '¿Cuánto cuesta un grupo musical para una boda?', a: 'Según la guía de Musiqua (septiembre de 2026), un solista cuesta entre 400 y 700 euros, un dúo acústico entre 600 y 1.000, un trío o cuarteto entre 1.000 y 2.000, y una banda de versiones de cinco o más músicos entre 2.000 y 4.000 euros.' },
  { q: '¿Qué tipo de grupo es mejor para una boda?', a: 'Depende del momento: solista o dúo para la ceremonia, dúo o trío para el cóctel y banda de versiones o charanga para la fiesta.' },
  { q: '¿El grupo lleva su propio equipo de sonido?', a: 'Muchos sí, pero no todos. Pregunta si el equipo está incluido y si basta para el número de invitados, sobre todo al aire libre.' },
  { q: '¿Con cuánta antelación hay que contratar un grupo?', a: 'Para bodas de mayo a octubre conviene reservar con muchos meses, incluso un año. Fuera de temporada suele haber más margen.' },
  { q: '¿Cuántas horas toca un grupo?', a: 'Lo habitual son pases con descansos dentro de un servicio de 3 o 4 horas. Deja por escrito cuántos pases son y cuánto cuesta cada hora extra.' },
];

type Camino = 'busco' | 'grupo';

const INDICE: { id: string; label: string; camino?: Camino }[] = [
  { id: 'bateria', label: 'Toca la batería' },
  { id: 'precios', label: 'Cuánto cuesta cada formato' },
  { id: 'escucha', label: 'Escucha grupos de verdad' },
  { id: 'momentos', label: 'Qué grupo para cada momento', camino: 'busco' },
  { id: 'preguntar', label: 'Qué preguntar antes de contratar', camino: 'busco' },
  { id: 'cobrar', label: 'Si tienes grupo: cuánto cobrar', camino: 'grupo' },
  { id: 'preguntas', label: 'Preguntas frecuentes' },
];

export default function BlogGrupoMusicalBoda() {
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
    datePublished: '2026-06-08', dateModified: '2026-12-10',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    image: 'https://xpeak.es/images/blog/grupos/7motivos-sala.jpg', url: URL_ARTICULO,
  };
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  const breadcrumb = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
      { '@type': 'ListItem', position: 3, name: 'Grupo musical para boda precio', item: URL_ARTICULO },
    ],
  };

  const indice = (
    <nav aria-label="Índice del artículo" className="my-10 lg:my-0 py-1 pl-5" style={{ borderLeft: '4px solid #E8430F' }}>
      <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#C2410C' }}>En este artículo</p>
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
        <meta property="og:image" content="https://xpeak.es/images/blog/grupos/7motivos-sala.jpg" />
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
            <p className="text-xs font-bold mb-5"><a href="/">XPEAK</a> › <a href="/contratar-grupo-musical">Grupos musicales</a> › <span>Precios 2027</span></p>
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight leading-[1.1] mb-5" style={{ color: '#161412' }}>{TITULO}</h1>
            <p className="text-lg sm:text-xl leading-snug mb-6 max-w-xl">Lo que cuesta de verdad, grupos que puedes escuchar ahora mismo y una batería para que te vayas animando.</p>
            <p className="text-sm font-bold">Por Daniel, fundador de XPEAK · 10 de diciembre de 2026 · 5 min</p>
          </div>
          <img src="/images/blog/grupos/7motivos-sala.jpg" alt="La banda 7Motivos celebrando con el público en una sala llena"
            className="w-full h-72 lg:h-full lg:min-h-[30rem] object-cover order-first lg:order-none" />
        </header>

        <Bateria articlePath={RUTA} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <article className="min-w-0 pt-10 pb-20">
            <p className="text-xl leading-relaxed mb-10 first-letter:float-left first-letter:text-7xl first-letter:font-black first-letter:leading-[0.85] first-letter:mr-3 first-letter:mt-1 first-letter:text-[#E8430F]" style={{ color: '#222' }}>
              Una lista de canciones suena igual en todas las bodas. Un grupo en directo no: mira a la gente, alarga el estribillo cuando la pista se viene arriba y consigue que tu tío acabe cantando con el micrófono. La duda es cuánto cuesta, y depende sobre todo de <Subrayado>cuántos músicos suben a tocar</Subrayado>.
            </p>

            <div className="sm:flex items-center gap-8 py-8 mb-12" style={{ borderTop: '4px solid #161412', borderBottom: '4px solid #161412' }}>
              <p className="text-5xl sm:text-6xl font-black whitespace-nowrap mb-3 sm:mb-0" style={{ color: '#E8430F' }}>600-1.000 €</p>
              <div>
                <p className="text-sm font-black mb-1">¿Cuánto cuesta música en directo para una boda?</p>
                <p className="text-lg leading-snug">Un <Subrayado>dúo acústico</Subrayado>, según <a href={MUSIQUA} target="_blank" rel="noopener" className="underline">Musiqua</a>. Una banda de versiones completa va de 2.000 a 4.000 €.</p>
              </div>
            </div>

            <div className="lg:hidden">{indice}</div>

            <figure id="precios" className="my-10 scroll-mt-4">
              <figcaption className="mb-5">
                <span className="block text-2xl sm:text-3xl font-black">Cuánto cuesta cada formato</span>
                <span className="text-sm" style={{ color: '#4b5563' }}>A más músicos, más precio</span>
              </figcaption>
              <ul className="space-y-4">
                {FORMATOS.map(f => (
                  <li key={f.tipo}>
                    <div className="flex justify-between gap-3 text-sm mb-1">
                      <span><strong>{f.tipo}</strong> · {f.quien}</span>
                      <strong className="whitespace-nowrap" style={{ color: f.color }}>{f.min.toLocaleString('es-ES')} a {f.max.toLocaleString('es-ES')} €</strong>
                    </div>
                    <div className="relative h-4 rounded-full" style={{ background: '#F1EEE6' }}>
                      <span className="absolute h-4 rounded-full" style={{ left: `${(f.min / TOPE) * 100}%`, width: `${((f.max - f.min) / TOPE) * 100}%`, background: f.color }} />
                    </div>
                  </li>
                ))}
              </ul>
              <p className="text-xs mt-4" style={{ color: '#4b5563' }}>
                Fuente: <a href={MUSIQUA} target="_blank" rel="noopener" className="underline">Musiqua, precios de música en directo (septiembre de 2026)</a>. Son orientativos.
              </p>
            </figure>

            <h2 id="escucha" className="text-3xl sm:text-4xl font-black mt-14 mb-2 scroll-mt-4">Escucha grupos de verdad</h2>
            <p className="text-lg leading-relaxed" style={{ color: '#222' }}>Cinco grupos de XPEAK, cada uno de su padre y de su madre. Dale al play.</p>
            {VIDEOS.map(v => (
              <div key={v.id} className="mt-8">
                <h3 className="text-2xl font-black">{v.grupo}</h3>
                <p className="text-sm font-bold" style={{ color: '#C2410C' }}>{v.que}</p>
                <div className="-mt-4"><VideoLigero id={v.id} titulo={v.titulo} canal={v.grupo} alVer={() => medir(`video ${v.id}`)} /></div>
              </div>
            ))}

            <DatoCurioso color="#E8430F">Una charanga no necesita escenario, ni enchufe: toca andando y se lleva a los invitados detrás, de la iglesia al banquete.</DatoCurioso>
            <FotoAncha src="/images/blog/grupos/baloos-charanga.jpg" alt="La charanga Baloo's Band tocando y bailando en una plaza" pie="Baloo's Band en plena calle. Foto: Baloo's Band." />

            <h2 className="text-3xl sm:text-4xl font-black mt-14 mb-4">¿Y tú quién eres?</h2>
            <div className="flex gap-6 sm:gap-10 mb-8" role="tablist" style={{ borderBottom: '2px solid #E7E2D6' }}>
              {([
                { id: 'busco', titulo: 'Busco un grupo', Icon: Search, color: '#2563EB' },
                { id: 'grupo', titulo: 'Tengo un grupo', Icon: Music, color: '#C2410C' },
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
              <h2 id="momentos" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">Qué grupo para cada momento</h2>
              <div style={{ borderTop: '1px solid #E7E2D6' }}>
                {MOMENTOS.map(m => (
                  <div key={m.momento} className="py-4 sm:grid sm:grid-cols-[14rem_1fr] sm:gap-6" style={{ borderBottom: '1px solid #E7E2D6' }}>
                    <div>
                      <h3 className="text-lg font-black">{m.momento}</h3>
                      <p className="text-sm font-bold" style={{ color: '#C2410C' }}>{m.formato}</p>
                    </div>
                    <p className="text-base leading-relaxed mt-1 sm:mt-0" style={{ color: '#222' }}>{m.desc}</p>
                  </div>
                ))}
              </div>

              <FotoAncha src="/images/blog/grupos/espiritus-duo.jpg" alt="El dúo Espíritus del Sol tocando en un jardín con guitarra y cajón" pie="Un dúo en un jardín: el formato típico de cóctel. Foto: Espíritus del Sol." />

              <h2 className="text-2xl sm:text-3xl font-black mb-3">Un dúo, cuatro precios</h2>
              <p className="text-base leading-relaxed mb-4" style={{ color: '#222' }}>Para que veas cuánto cambia según a quién preguntes:</p>
              <div className="mb-3" style={{ borderTop: '1px solid #E7E2D6' }}>
                {DUOS.map(d => (
                  <div key={d.quien} className="py-3 flex justify-between gap-4 items-center" style={{ borderBottom: '1px solid #E7E2D6' }}>
                    <div>
                      <a href={d.href} target="_blank" rel={relExterno(d.href)} className="font-black underline">{d.quien}</a>
                      <span className="block text-xs" style={{ color: '#4b5563' }}>{d.que}</span>
                    </div>
                    <strong className="whitespace-nowrap" style={{ color: '#C2410C' }}>{d.precio}</strong>
                  </div>
                ))}
              </div>
              <p className="text-xs mb-8" style={{ color: '#4b5563' }}>Consultado el 10 de diciembre de 2026.</p>

              <h2 id="preguntar" className="text-2xl sm:text-3xl font-black mb-3 scroll-mt-4">Qué preguntar antes de contratar</h2>
              <ol className="list-decimal pl-5 space-y-2 text-lg leading-relaxed" style={{ color: '#222' }}>
                <li><Subrayado>¿Tenéis un vídeo en directo, sin retoques?</Subrayado></li>
                <li>¿Cuántos músicos vendrán el día de la boda? Que coincida con el vídeo.</li>
                <li><Subrayado>¿El precio incluye equipo de sonido, desplazamiento e IVA?</Subrayado></li>
                <li>¿Cuántos pases tocáis y cuánto cuesta una hora más?</li>
                <li>¿Podéis preparar nuestra canción?</li>
                <li>¿Qué pasa si un músico se pone enfermo? Y quién se ocupa de la SGAE.</li>
              </ol>

              <DatoCurioso titulo="Truco" color="#2563EB">Pregunta al sitio donde celebras si tiene limitador de sonido. Con limitador, un grupo con batería puede tener problemas: si salta, se corta la música.</DatoCurioso>

              <FichasRealesTira roles={['grupo-musical']} titulo="Grupos en XPEAK" articlePath={RUTA} verTodosHref="/contratar-grupo-musical" />

              <div className="p-8 my-8 text-center" style={{ background: '#2563EB', color: '#fff' }}>
                <p className="text-2xl sm:text-3xl font-black mb-4">¿Cuál ponemos en tu boda?</p>
                <a href="/contratar-grupo-musical"
                  onClick={() => trackBlogCtaClick({ component: 'inline', role: 'dj_org', href: '/contratar-grupo-musical', article_path: RUTA })}
                  className="inline-block px-7 py-3.5 rounded-full text-base font-black" style={{ background: '#fff', color: '#1D4ED8' }}>Ver grupos musicales</a>
              </div>
            </div>

            <div id="camino-grupo" role="tabpanel" hidden={camino !== 'grupo'}>
              <FotoAncha src="/images/blog/grupos/baloos-saxos.jpg" alt="Saxofonistas de Baloo's Band tocando de noche" pie="Sección de saxos de Baloo's Band. Foto: Baloo's Band." />
              <h2 id="cobrar" className="text-2xl sm:text-3xl font-black mb-3 scroll-mt-4">Cuánto cobrar sin perder dinero</h2>
              <p className="text-lg leading-relaxed mb-4" style={{ color: '#222' }}>
                Haz la cuenta al revés: lo que quiere ganar cada músico, por cuántos sois, más furgoneta, gasolina, equipo e impuestos. <Subrayado>Si el resultado queda muy por debajo del gráfico, estás regalando el bolo.</Subrayado> Y ofrece una versión reducida, en dúo o trío, para quien no llega al precio de la banda.
              </p>
              <h2 className="text-2xl sm:text-3xl font-black mt-10 mb-3">Cómo conseguir más bolos</h2>
              <ol className="list-decimal pl-5 space-y-2 text-lg leading-relaxed" style={{ color: '#222' }}>
                <li><Subrayado>Un vídeo en directo con público</Subrayado> vale más que diez fotos.</li>
                <li>Publica tu repertorio y los formatos que ofreces.</li>
                <li>Enseña un precio de partida.</li>
              </ol>
              <p className="text-base mt-3"><a href="/blog/como-conseguir-bolos-grupo-musical" className="underline font-bold">Guía completa para conseguir bolos →</a></p>
              <h2 className="text-2xl sm:text-3xl font-black mt-10 mb-3">IRPF, en cristiano</h2>
              <p className="text-lg leading-relaxed mb-2" style={{ color: '#222' }}>
                Si facturas como autónomo a una empresa u otro autónomo, con carácter general <Subrayado>te retienen un 15 %</Subrayado> (un 7 % el año en que empiezas y los dos siguientes). Un particular no retiene nada.
              </p>
              <p className="text-xs mb-6" style={{ color: '#4b5563' }}>Fuente: <a href={HACIENDA} target="_blank" rel="noopener" className="underline">Agencia Tributaria</a>. Los grupos tienen casos especiales: confírmalo con tu gestor.</p>

              <div className="p-8 my-8 text-center" style={{ background: '#C2410C', color: '#fff' }}>
                <p className="text-2xl sm:text-3xl font-black mb-2">Que os escuchen antes de llamar</p>
                <p className="text-base mb-4">Crea el perfil de tu grupo en XPEAK con vídeos, fotos y precio.</p>
                <a href="/auth?mode=register&role=grupo-musical&utm_source=blog&utm_medium=cta&utm_campaign=registro-grupo-precio&utm_content=final_crear_perfil"
                  onClick={() => trackBlogCtaClick({ component: 'inline', role: 'dj_pro', href: '/auth', article_path: RUTA })}
                  className="inline-block px-7 py-3.5 rounded-full text-base font-black" style={{ background: '#FFD84D', color: '#161412' }}>Crear el perfil de mi grupo</a>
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><BlogRelatedPosts currentSlug={RUTA} tag="Bodas" /></div>
        <FooterPublic />
      </div>
    </>
  );
}
