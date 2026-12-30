import { useEffect, useState, type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { IdCard, Search } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogAuthor from '@/components/BlogAuthor';
import BlogShare from '@/components/BlogShare';
import FichasRealesTira from '@/components/FichasRealesTira';
import PreciosOficio from '@/components/PreciosOficio';
import { DatoCurioso, FotoAncha, Subrayado } from '@/components/blog-dj/Piezas';
import Acreditaciones from '@/components/blog-azafata/Acreditaciones';
import { respuestaAzafatas } from '@/data/preciosOficios';
import { STAFF } from '@/data/preciosDjFuentes';
import { logEvent } from '@/lib/track';
import { trackBlogCtaClick } from '@/lib/blogAnalytics';

// Rehecho el 30 dic 2026 como revista. Los precios no se escriben a mano: salen de
// preciosOficios (tarifas publicadas en XPEAK, convenio y BOE).
const RUTA = '/blog/precio-azafatas-eventos-espana';
const URL_ARTICULO = `https://xpeak.es${RUTA}`;
const FOTO = '/images/blog/azafata/mostrador.jpg';
const TITULO = 'Precio azafatas para eventos 2026: de 14,50 a 23,75 €/hora | XPEAK';
const DESC = 'Una azafata de eventos cobra de 14,50 a 23,75 € la hora. Cuánto sale una jornada, qué marca la ley, qué incluye el precio y cómo contratar.';

const FAQ = [
  { q: '¿Cuánto cobran las azafatas de eventos en España?', a: respuestaAzafatas },
  { q: '¿Qué diferencia hay entre azafata de stand y azafata de imagen?', a: 'La azafata de stand trabaja en ferias y exposiciones atendiendo a visitantes, recogiendo contactos y explicando el producto. La azafata de imagen trabaja en eventos de marca, entregas de premios o actos de representación, priorizando la presencia y protocolo sobre las ventas.' },
  { q: '¿Se necesita contrato para contratar azafatas?', a: 'Sí. Si la contratas tú, tienes que darla de alta en la Seguridad Social, aunque sea para un solo día. Si es autónoma, te hace factura. Y si vas con una agencia, el alta la hace la agencia. En XPEAK el contrato digital es opcional.' },
  { q: '¿Con cuánta antelación debo contratar azafatas para una feria?', a: 'Para ferias grandes (FITUR, MWC, IFEMA) reserva con 4-8 semanas de antelación. Para eventos corporativos pequeños con 2-3 semanas suele ser suficiente. Los perfiles más demandados (bilingües, con experiencia en sectores específicos) se agotan antes.' },
];

const INCLUYE = [
  { que: 'La jornada acordada', como: 'Presencia de principio a fin. Aclara si el montaje y la recogida cuentan.' },
  { que: 'Uniforme', como: 'El suyo, o el que tú marques. Si quieres uno concreto, di quién lo paga.' },
  { que: 'El briefing', como: 'Que sepa qué vendes, a quién y qué contestar. Sin esto solo sonríe.' },
  { que: 'Acreditar y atender', como: 'Registro de asistentes, orientar en el stand y recoger contactos si se lo pides.' },
];

const CIUDADES = ['Madrid', 'Barcelona', 'Sevilla', 'Valencia', 'Málaga', 'Ibiza'].map(c => ({ c, href: `/contratar-staff/${c.toLowerCase().replace('á', 'a')}` }));

type Camino = 'busco' | 'soy';
const INDICE: { id: string; label: string; camino?: Camino }[] = [
  { id: 'equipo', label: 'Monta tu mostrador' },
  { id: 'precio', label: 'Lo que cuesta' },
  { id: 'incluye', label: 'Qué entra en el precio' },
  { id: 'perfiles', label: 'Stand o imagen', camino: 'busco' },
  { id: 'papeles', label: 'El alta y la factura', camino: 'busco' },
  { id: 'tarifa', label: 'Si eres tú: tu precio', camino: 'soy' },
  { id: 'preguntas', label: 'Preguntas frecuentes' },
];

const DATOS = [
  { '@context': 'https://schema.org', '@type': 'Article', headline: 'Precio de azafatas para eventos en España: guía completa 2026', description: DESC, datePublished: '2026-05-04', dateModified: '2026-12-30',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } },
    image: `https://xpeak.es${FOTO}`, url: URL_ARTICULO },
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Precio azafatas eventos', item: URL_ARTICULO } ] },
];

const P = ({ children }: { children: ReactNode }) => <p className="text-lg leading-relaxed mb-5" style={{ color: '#222' }}>{children}</p>;

export default function BlogPrecioAzafatas() {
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
        <meta property="og:title" content="Precio azafatas eventos España 2026 | XPEAK Blog" />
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
          <a href="/auth?mode=register&role=azafata" className="px-4 py-2 rounded-lg text-sm font-bold" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#1a1208' }}>Unirse</a>
        </nav>
        <a href="/blog" className="block px-4 sm:px-6 lg:px-8 pb-2 max-w-7xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

        <header className="grid lg:grid-cols-2" style={{ background: '#FFD84D', color: '#161412' }}>
          <div className="flex flex-col justify-center px-5 sm:px-10 py-10 lg:py-12 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <p className="text-xs font-bold mb-5"><a href="/">XPEAK</a> › <a href="/contratar-azafata">Azafatas</a> › <span>Precios 2026</span></p>
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight leading-[1.1] mb-5">Precio de azafatas para eventos en España</h1>
            <p className="text-lg sm:text-xl leading-snug mb-6 max-w-xl">La primera cara que ven tus invitados. Cuánto cuesta por hora, qué marca la ley y qué pedir.</p>
            <p className="text-sm font-bold">Por Daniel, fundador de XPEAK · Actualizado el <time dateTime="2026-12-30">30 de diciembre de 2026</time></p>
          </div>
          <img src={FOTO} alt="Una azafata recibe a dos asistentes en el mostrador de acreditaciones de un congreso" className="block w-full h-64 sm:h-96 lg:h-full lg:min-h-[32rem] object-cover order-first lg:order-none" style={{ objectPosition: '35% 40%' }} />
        </header>

        <Acreditaciones articulo={RUTA} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <article className="min-w-0 pt-12 pb-20">
            <div id="precio" className="sm:flex items-center gap-8 py-8 mb-12 scroll-mt-4" style={{ borderTop: '4px solid #161412', borderBottom: '4px solid #161412' }}>
              <p className="text-4xl sm:text-5xl xl:text-6xl font-black whitespace-nowrap mb-3 sm:mb-0" style={{ color: '#0F766E' }}>{STAFF.rango}</p>
              <div>
                <h2 className="text-lg font-black mb-1 xpeak-speakable-question">¿Cuánto cobran las azafatas en España?</h2>
                <p className="text-lg leading-snug xpeak-speakable-answer">{respuestaAzafatas}</p>
              </div>
            </div>

            <PreciosOficio oficio="azafatas" />
            <P><span className="block mt-5">Los idiomas, la coordinación del equipo y las ferias grandes suben el precio, pero no hay una cifra pública fiable de cuánto. <Subrayado>Pide que te lo pongan aparte en el presupuesto</Subrayado> y así comparas de verdad.</span></P>

            <h2 id="incluye" className="text-2xl sm:text-3xl font-black mt-12 mb-3 scroll-mt-4">Qué entra en el precio</h2>
            <ol className="mb-6">{INCLUYE.map(p => (
              <li key={p.que} className="sm:grid grid-cols-[13rem_1fr] gap-6 py-4" style={{ borderTop: '1px solid #E7E2D6' }}>
                <span className="block text-xl font-black" style={{ color: '#0F766E' }}>{p.que}</span>
                <span className="block text-lg leading-relaxed" style={{ color: '#222' }}>{p.como}</span>
              </li>))}</ol>
            <FotoAncha src="/images/blog/azafata/manos.jpg" alt="Manos colocando acreditaciones en la mesa de recepción antes de abrir" pie="Antes de abrir puertas, las acreditaciones ya van ordenadas. Foto: RDNE Stock project (Pexels)." />

            <FichasRealesTira roles={['azafata', 'staff', 'camarero']} titulo="Azafatas y staff que ya están en XPEAK" articlePath={RUTA} />

            <div className="lg:hidden">{indice}</div>

            <h2 className="text-3xl sm:text-4xl font-black mt-14 mb-4">¿A qué lado del mostrador estás?</h2>
            <div className="flex gap-6 sm:gap-10 mb-8" role="tablist" style={{ borderBottom: '2px solid #E7E2D6' }}>
              {([
                { id: 'busco', titulo: 'Busco azafatas', Icon: Search, color: '#0F766E' },
                { id: 'soy', titulo: 'Soy azafata', Icon: IdCard, color: '#C2410C' },
              ] as const).map(({ id, titulo, Icon, color }) => (
                <button key={id} type="button" role="tab" aria-selected={camino === id} aria-controls={`camino-${id}`}
                  onClick={() => { setCamino(id); void logEvent('cta_click', RUTA, `blog_azafata camino ${id}`); }}
                  className="flex items-center gap-2 pb-3 -mb-[2px] text-lg sm:text-2xl font-black text-left"
                  style={{ color: camino === id ? color : '#6B7280', borderBottom: `6px solid ${camino === id ? color : 'transparent'}` }}><Icon size={22} className="hidden sm:block shrink-0" /> {titulo}</button>))}
            </div>

            {/* Los dos caminos van siempre en el HTML (Google los lee); solo se oculta uno. */}
            <div id="camino-busco" role="tabpanel" hidden={camino !== 'busco'}>
              <h2 id="perfiles" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">¿Stand o imagen?</h2>
              <div className="grid sm:grid-cols-2 gap-8 mb-6">
                <div><h3 className="text-xl font-black" style={{ color: '#0F766E' }}>Azafata de stand</h3><P>Ferias y exposiciones: atiende, explica el producto y recoge contactos.</P></div>
                <div><h3 className="text-xl font-black" style={{ color: '#C2410C' }}>Azafata de imagen</h3><P>Galas, premios y actos de marca: presencia y protocolo antes que ventas.</P></div>
              </div>
              <DatoCurioso titulo="Para ferias grandes" color="#0F766E">FITUR, MWC, IFEMA: reserva con 4 a 8 semanas. Las bilingües se agotan antes.</DatoCurioso>
              <h2 id="papeles" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">El alta y la factura</h2>
              <P>Si la contratas tú, <Subrayado>tienes que darla de alta en la Seguridad Social</Subrayado>, aunque sea un solo día. Si es autónoma, te hace factura. Si vas con agencia, el alta la hace la agencia.</P>
              <p className="text-base mb-6" style={{ color: '#374151' }}>Por ciudad: {CIUDADES.map((c, i) => <span key={c.href}>{i > 0 && ' · '}<a href={c.href} className="font-bold underline">{c.c}</a></span>)}. Y la <a href="/blog/staff-para-eventos" className="font-bold underline">guía de staff para eventos</a>.</p>
            </div>

            <div id="camino-soy" role="tabpanel" hidden={camino !== 'soy'}>
              <h2 id="tarifa" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">Pon un precio que se entienda</h2>
              <P>Di tu hora, <Subrayado>cuántas horas como mínimo</Subrayado> y qué va aparte: desplazamiento, montaje, segundo idioma. Quien contrata compara mejor y no te pide rebaja a ciegas.</P>
              <P>Si empiezas, está explicado en <a href="/blog/como-trabajar-de-azafata-de-eventos" className="font-bold underline">cómo trabajar de azafata de eventos</a>.</P>
              <div className="p-7 sm:p-10 my-10 text-center" style={{ background: '#C2410C', color: '#fff' }}>
                <p className="text-3xl font-black mb-2">Que te encuentren para la próxima feria</p>
                <p className="text-lg mb-6">Crea tu perfil con tus fotos, tus idiomas, tu tarifa y tu ciudad.</p>
                <a href="/auth?mode=register&role=azafata&utm_source=blog&utm_medium=cta&utm_campaign=azafata-precio&utm_content=final_crear_perfil"
                  onClick={() => trackBlogCtaClick({ component: 'inline', role: 'azafata_pro', href: '/auth', article_path: RUTA })}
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><BlogRelatedPosts currentSlug={RUTA} tag="Staff" /></div>
        <FooterPublic />
      </div>
    </>
  );
}
