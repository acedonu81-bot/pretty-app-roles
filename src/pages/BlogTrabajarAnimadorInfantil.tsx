import { useEffect, useState, type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { Building2, PartyPopper } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogAuthor from '@/components/BlogAuthor';
import BlogShare from '@/components/BlogShare';
import { DatoCurioso, FotoAncha, Subrayado } from '@/components/blog-dj/Piezas';
import Globo from '@/components/blog-animador/Globo';
import { logEvent } from '@/lib/track';
import { trackBlogCtaClick } from '@/lib/blogAnalytics';

// Rehecho el 29 dic 2026. Citaba el art. 13.5 de la LO 1/1996, suprimido en 2021:
// el certificado lo exige hoy el art. 57 de la LO 8/2021. Aquí los dos caminos no
// son «busco / soy», sino las dos formas de trabajar: contratado o por tu cuenta.
const RUTA = '/blog/como-trabajar-de-animador-infantil';
const URL_ARTICULO = `https://xpeak.es${RUTA}`;
const LEY = 'https://www.boe.es/buscar/act.php?id=BOE-A-2021-9347#a5-9';
const CERTIFICADO = 'https://www.mjusticia.gob.es/es/ciudadania/tramites/solicitud-certificado-delitos-naturaleza-sexual';
const CONVENIO = 'https://www.boe.es/boe/dias/2026/03/11/pdfs/BOE-A-2026-5694.pdf';
const INDEED = 'https://es.indeed.com/career/animador-de-eventos/salaries';
const SAMADRY = 'https://animacionesinfantilesmusicales.com/cuanto-cuesta-animador-infantil-espana/';
const FOTO = '/images/blog/animador/paracaidas.jpg';
const TITULO = 'Cómo trabajar de animador infantil en comuniones y cumpleaños (2026) | XPEAK';
const DESC = 'Cómo empezar de animador infantil: el certificado obligatorio, cuánto se gana contratado y cuánto paga una familia por una animación, con fuentes.';

const CIUDADES = [
  { ciudad: 'Madrid', min: 250, max: 380 },
  { ciudad: 'Barcelona', min: 240, max: 360 },
  { ciudad: 'Valencia', min: 190, max: 280 },
  { ciudad: 'Málaga', min: 190, max: 270 },
  { ciudad: 'Sevilla', min: 180, max: 260 },
];
const TOPE = 400;

const FAQ = [
  { q: '¿Qué certificado necesito para ser animador infantil?', a: 'El Certificado de Delitos de Naturaleza Sexual del Ministerio de Justicia. Lo exige el artículo 57 de la Ley Orgánica 8/2021 para los trabajos con contacto habitual con menores. Es gratuito y se puede pedir por internet o de forma presencial.' },
  { q: '¿Cuánto cobra un animador infantil?', a: 'Contratado, el sueldo medio de un animador de eventos es de 10,50 euros por hora, según Indeed (octubre de 2026). Por el servicio completo, una familia paga entre 180 y 380 euros por 2 horas en gama media, según la ciudad y los rangos que publica la empresa Mundo Samadry (mayo de 2026).' },
  { q: '¿Necesito el título de monitor de ocio y tiempo libre?', a: 'Depende de quien contrate. El convenio estatal del sector habla de la titulación que exija la ley o de experiencia acreditada, y las normas de tiempo libre cambian según la comunidad autónoma. Para una fiesta privada, pregunta a la empresa o a la familia qué te piden.' },
  { q: '¿Cuándo hay más trabajo de animador infantil?', a: 'En primavera, sobre todo en mayo y junio, por las comuniones, y en Navidad. Así lo cuenta la empresa de animación Mundo Samadry, que recomienda reservar con 4 a 8 semanas.' },
];

const FIESTA = [
  { cuando: 'Antes de que lleguen', que: 'Mira el sitio, busca la sombra y el enchufe, y decide dónde os metéis si llueve.' },
  { cuando: 'Los primeros diez minutos', que: 'Un juego en el que entre cualquiera, aunque llegue tarde. Todavía no se conocen todos.' },
  { cuando: 'El centro de la fiesta', que: 'Aquí va lo que más corre: paracaídas, gincana o baile. Es cuando tienen más ganas.' },
  { cuando: 'Cuando se cansan', que: 'Baja el ritmo con pintacaras, globos o una manualidad. Así llegan tranquilos a la tarta.' },
];

type Camino = 'contratado' | 'cuenta';
const INDICE: { id: string; label: string; camino?: Camino }[] = [
  { id: 'globo', label: 'Infla el globo' },
  { id: 'dinero', label: 'Cuánto se cobra' },
  { id: 'certificado', label: 'El papel obligatorio' },
  { id: 'fiesta', label: 'Una fiesta, por dentro' },
  { id: 'empresa', label: 'Con una empresa', camino: 'contratado' },
  { id: 'cuenta', label: 'Por tu cuenta', camino: 'cuenta' },
  { id: 'preguntas', label: 'Preguntas frecuentes' },
];

const DATOS = [
  { '@context': 'https://schema.org', '@type': 'Article', headline: 'Cómo trabajar de animador infantil en comuniones y cumpleaños', description: DESC, datePublished: '2026-10-26', dateModified: '2026-12-29',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } },
    image: `https://xpeak.es${FOTO}`, url: URL_ARTICULO },
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Animador infantil', item: URL_ARTICULO } ] },
];

const P = ({ children }: { children: ReactNode }) => <p className="text-lg leading-relaxed mb-5" style={{ color: '#222' }}>{children}</p>;
const Fuente = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noopener" className="underline">{children}</a>;

export default function BlogTrabajarAnimadorInfantil() {
  const [camino, setCamino] = useState<Camino>('cuenta');
  useEffect(() => {
    const destino = INDICE.find(i => `#${i.id}` === window.location.hash);
    if (destino?.camino) setCamino(destino.camino);
  }, []);
  const irA = (id: string, c?: Camino) => {
    if (c) setCamino(c);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }));
  };

  const indice = (
    <nav aria-label="Índice del artículo" className="my-10 lg:my-0 py-1 pl-5" style={{ borderLeft: '4px solid #DC2626' }}>
      <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#B91C1C' }}>En este artículo</p>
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
        {DATOS.map(d => <script key={d['@type']} type="application/ld+json">{JSON.stringify(d)}</script>)}
      </Helmet>

      <div className="min-h-screen" style={{ background: '#fff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 max-w-7xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#1a1208' }}>XPEAK</a>
          <a href="/auth?mode=register&role=animador" className="px-4 py-2 rounded-lg text-sm font-bold" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#1a1208' }}>Unirse</a>
        </nav>
        <a href="/blog" className="block px-4 sm:px-6 lg:px-8 pb-2 max-w-7xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

        <header className="grid lg:grid-cols-2" style={{ background: '#FFD84D', color: '#161412' }}>
          <div className="flex flex-col justify-center px-5 sm:px-10 py-10 lg:py-12 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <p className="text-xs font-bold mb-5"><a href="/">XPEAK</a> › <a href="/blog">Blog</a> › <span>Animador infantil</span></p>
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight leading-[1.1] mb-5">Cómo trabajar de animador infantil en comuniones y cumpleaños</h1>
            <p className="text-lg sm:text-xl leading-snug mb-6 max-w-xl">Te pagan por jugar, pero hay un papel obligatorio, un precio que poner y veinte niños que no esperan.</p>
            <p className="text-sm font-bold">Por Daniel, fundador de XPEAK · Actualizado el <time dateTime="2026-12-29">29 de diciembre de 2026</time></p>
          </div>
          <img src={FOTO} alt="Niños con la cara pintada juegan bajo un paracaídas de colores en una fiesta" className="block w-full h-64 sm:h-96 lg:h-full lg:min-h-[32rem] object-cover order-first lg:order-none" />
        </header>

        <Globo articulo={RUTA} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <article className="min-w-0 pt-12 pb-20">
            <div id="dinero" className="sm:flex items-center gap-8 py-8 mb-12 scroll-mt-4" style={{ borderTop: '4px solid #161412', borderBottom: '4px solid #161412' }}>
              <p className="text-5xl xl:text-6xl font-black whitespace-nowrap mb-3 sm:mb-0" style={{ color: '#DC2626' }}>250-380 €</p>
              <div>
                <h2 className="text-lg font-black mb-1 xpeak-speakable-question">¿Cuánto se cobra por una animación infantil?</h2>
                <p className="text-lg leading-snug xpeak-speakable-answer">Es lo que paga una familia en Madrid por <Subrayado>dos horas, en gama media</Subrayado>. Si te contrata una empresa, el sueldo medio es de 10,50&nbsp;€ la hora.</p>
              </div>
            </div>

            <figure className="mb-14">
              <figcaption className="text-2xl sm:text-3xl font-black mb-6">Lo que paga la familia, ciudad por ciudad</figcaption>
              <ul className="space-y-5">{CIUDADES.map(c => (
                <li key={c.ciudad}>
                  <p className="flex items-baseline justify-between gap-4 mb-1.5">
                    <span className="text-lg sm:text-xl font-black">{c.ciudad}</span>
                    <span className="text-xl sm:text-2xl font-black whitespace-nowrap" style={{ color: '#1D4ED8' }}>{c.min}-{c.max} €</span>
                  </p>
                  <span className="relative block h-6" style={{ background: '#EFF6FF' }}>
                    <span className="absolute inset-y-0" style={{ left: `${c.min / TOPE * 100}%`, width: `${(c.max - c.min) / TOPE * 100}%`, background: '#2563EB' }} />
                  </span>
                </li>))}</ul>
              <p className="text-xs mt-6 leading-relaxed" style={{ color: '#4b5563' }}>
                Precio del servicio completo: 2 horas, de 15 a 25 niños, en fin de semana. Fuente: <Fuente href={SAMADRY}>Mundo Samadry</Fuente>, empresa de animación (mayo de 2026). Son sus rangos, no una tarifa oficial. Sueldo por hora: <Fuente href={INDEED}>Indeed</Fuente>, 135 salarios de animador de eventos (16 de octubre de 2026).
              </p>
            </figure>

            <h2 id="certificado" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">El papel sin el que no puedes empezar</h2>
            <P>Se llama <Subrayado>Certificado de Delitos de Naturaleza Sexual</Subrayado>. La ley lo pide para cualquier trabajo que tenga a menores como público principal, cobres o no.</P>
            <P>Es gratuito. Lo pides en la <Fuente href={CERTIFICADO}>web del Ministerio de Justicia</Fuente> con certificado electrónico, DNI electrónico o Cl@ve, y también se puede pedir en persona. Llévalo en el móvil: así lo enseñas antes de que te lo pregunten.</P>
            <p className="text-xs mb-10" style={{ color: '#4b5563' }}>Fuente: <Fuente href={LEY}>artículo 57 de la Ley Orgánica 8/2021</Fuente>, de protección a la infancia (BOE).</p>

            <h2 id="fiesta" className="text-2xl sm:text-3xl font-black mb-3 scroll-mt-4">Una fiesta de dos horas, por dentro</h2>
            <P>Lo que distingue a un buen animador no son los juegos. <Subrayado>Es saber cuál toca en cada momento.</Subrayado></P>
            <ol className="mb-10">{FIESTA.map(p => (
              <li key={p.cuando} className="sm:grid grid-cols-[13rem_1fr] gap-6 py-4" style={{ borderTop: '1px solid #E7E2D6' }}>
                <span className="block text-xl font-black" style={{ color: '#1D4ED8' }}>{p.cuando}</span>
                <span className="block text-lg leading-relaxed" style={{ color: '#222' }}>{p.que}</span>
              </li>))}</ol>
            <FotoAncha src="/images/blog/animador/pintacaras.jpg" alt="Una animadora pinta la cara a una niña en una fiesta al aire libre" pie="El pintacaras calma, pero va de uno en uno: prepara algo para los que esperan. Foto: Pexels." />

            <div className="lg:hidden">{indice}</div>

            <h2 className="text-3xl sm:text-4xl font-black mt-14 mb-4">¿Cómo quieres empezar?</h2>
            <div className="flex gap-5 sm:gap-10 mb-8" role="tablist" style={{ borderBottom: '2px solid #E7E2D6' }}>
              {([
                { id: 'cuenta', titulo: 'Por mi cuenta', Icon: PartyPopper, color: '#B91C1C' },
                { id: 'contratado', titulo: 'Con una empresa', Icon: Building2, color: '#1D4ED8' },
              ] as const).map(({ id, titulo, Icon, color }) => (
                <button key={id} type="button" role="tab" aria-selected={camino === id} aria-controls={`camino-${id}`}
                  onClick={() => { setCamino(id); void logEvent('cta_click', RUTA, `blog_animador camino ${id}`); }}
                  className="flex items-center gap-2 pb-3 -mb-[2px] text-lg sm:text-2xl font-black text-left"
                  style={{ color: camino === id ? color : '#6B7280', borderBottom: `6px solid ${camino === id ? color : 'transparent'}` }}><Icon size={22} className="hidden sm:block shrink-0" /> {titulo}</button>))}
            </div>

            {/* Los dos caminos van siempre en el HTML (Google los lee); solo se oculta uno. */}
            <div id="camino-cuenta" role="tabpanel" hidden={camino !== 'cuenta'}>
              <h2 id="cuenta" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">Las dos horas no son dos horas</h2>
              <P>Suma el viaje, montar, recoger, el material que se gasta y las llamadas con la familia. <Subrayado>Da un precio cerrado por fiesta</Subrayado> y di qué entra: cuántos niños, cuánto tiempo y qué actividades.</P>
              <P>Para facturar tendrás que darte de alta como autónomo. Mira también un seguro de responsabilidad civil: si un niño se hace daño, es lo primero que te van a preguntar.</P>
              <DatoCurioso titulo="Tu mejor anuncio" color="#B91C1C">Un vídeo corto de una fiesta tuya, con permiso de los padres o sin que se vea la cara de ningún niño.</DatoCurioso>
            </div>
            <div id="camino-contratado" role="tabpanel" hidden={camino !== 'contratado'}>
              <h2 id="empresa" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">Aprendes con la fiesta ya montada</h2>
              <P>La empresa pone los clientes, el material y a alguien con más tablas a tu lado. Ganas menos por fiesta, pero <Subrayado>ves cómo se lleva un grupo</Subrayado> antes de hacerlo tú.</P>
              <P>Pregunta tres cosas antes de aceptar: si te dan de alta en la Seguridad Social, si pagan el desplazamiento y si cuentan las horas de montar y recoger.</P>
              <DatoCurioso titulo="El sueldo del convenio" color="#1D4ED8">16.824,64 € brutos al año, a jornada completa, para un monitor de ocio y tiempo libre.</DatoCurioso>
              <p className="text-xs mb-6 leading-relaxed" style={{ color: '#4b5563' }}>
                Fuente: <Fuente href={CONVENIO}>IV Convenio estatal de ocio educativo y animación sociocultural</Fuente> (BOE, 11 de marzo de 2026), tabla B, salario base desde el 1 de octubre de 2026. Se aplica a empresas de ese sector; pregunta cuál es el convenio de la tuya.
              </p>
            </div>

            <div className="p-7 sm:p-10 my-10 text-center" style={{ background: '#B91C1C', color: '#fff' }}>
              <p className="text-3xl font-black mb-2">Que te encuentre la próxima fiesta</p>
              <p className="text-lg mb-6">Crea tu perfil con lo que haces, para qué edades y en qué ciudad.</p>
              <a href="/auth?mode=register&role=animador&utm_source=blog&utm_medium=cta&utm_campaign=animador-trabajar&utm_content=final_crear_perfil"
                onClick={() => trackBlogCtaClick({ component: 'inline', role: 'animador_pro', href: '/auth', article_path: RUTA })}
                className="inline-block px-7 py-3.5 rounded-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>Crear mi perfil</a>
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><BlogRelatedPosts currentSlug={RUTA} tag="Animador" /></div>
        <FooterPublic />
      </div>
    </>
  );
}
