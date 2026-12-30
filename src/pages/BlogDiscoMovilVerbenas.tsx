import { useState, type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { PartyPopper, Speaker } from 'lucide-react';
import { DatoCurioso, FotoAncha, Subrayado } from '@/components/blog-dj/Piezas';
import CartelFiestas from '@/components/blog-verbenas/CartelFiestas';
import PreciosDj from '@/components/PreciosDj';
import { ALBOCASSER, CONSUEGRA, CONTRATO_MENOR, TUREGANO, discoMovilTexto, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import { logEvent } from '@/lib/track';
import { trackBlogCtaClick } from '@/lib/blogAnalytics';
import CtaProfesional from '@/components/CtaProfesional';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';

const RUTA = '/blog/disco-movil-verbenas-fiestas-pueblo';
const URL = `https://xpeak.es${RUTA}`;
const FOTO = '/images/blog/verbena/portada.jpg';
const TITULO = 'Disco móvil para verbenas y fiestas de pueblo: precios 2027';
const DESC = 'Cuánto cuesta una disco móvil para una verbena, con lo que han pagado pueblos de verdad. Compárala con la orquesta, monta tu cartel y mira qué dejar por escrito.';

const F = {
  ruido: 'https://www.boe.es/buscar/act.php?id=BOE-A-2003-20976#a9',
  sgae: 'https://valenciaplaza.com/valenciaplaza/la-tarifa-plana-de-la-sgae-atrae-ya-a-166-pueblos-de-la-comunitat',
  portada: 'https://commons.wikimedia.org/wiki/File:Orquestra_Panorama_Barrantes.jpg',
  charanga: 'https://commons.wikimedia.org/wiki/File:Joselontxos_txaranga.jpg',
  cohete: 'https://commons.wikimedia.org/wiki/File:Noche-tapia-casariego.jpg',
  licencia: 'https://creativecommons.org/licenses/by-sa/4.0/deed.es',
};

const PRECIOS = [
  { que: 'Disco móvil, 4 horas', precio: rangoDiscoMovil(4) },
  { que: 'Disco móvil, 6 horas', precio: rangoDiscoMovil(6) },
  { que: 'Disco móvil con DJ animador (Turégano)', precio: TUREGANO.discoMovil },
  { que: 'Macro disco (Turégano)', precio: TUREGANO.macroDisco },
  { que: 'Disco móvil, 5 días de ferias (Consuegra)', precio: CONSUEGRA.precio },
  { que: 'Orquesta con disco móvil después (Turégano)', precio: TUREGANO.orquestaConDisco },
  { que: 'Orquesta grande de Galicia, por actuación', precio: '7.000-35.000 €' },
];

const ELEGIR = [
  { que: 'Disco móvil', como: 'Cuando hay varias noches que llenar, el dinero es justo o la gente es joven. Pasa de un pasodoble a reguetón sin parar y necesita menos sitio.' },
  { que: 'Orquesta', como: 'Para la noche grande. Hay músicos, coreografía y gente mirando además de bailar. Pregunta si trae su propio escenario.' },
  { que: 'Las dos', como: `La orquesta abre y el DJ sigue hasta el cierre. En Turégano costó ${TUREGANO.orquestaConDisco}, un tercio de lo que pagaron por la orquesta grande.` },
];

const FIRMAR = [
  { que: 'Horas', como: 'Hora de inicio, hora de fin y qué cuesta cada hora de más. Las fiestas se alargan.' },
  { que: 'Luz', como: 'Cuántos kilovatios necesita y quién pone el enganche. Enséñale una foto del cuadro de la plaza.' },
  { que: 'Sitio', como: 'Metros de escenario, por dónde entra la furgoneta y a qué hora se corta la calle.' },
  { que: 'Lluvia', como: 'Quién decide que se para, si hay carpa y qué se paga si no se puede tocar.' },
  { que: 'Seguro', como: 'Pide el recibo de responsabilidad civil al día y pregunta en el ayuntamiento qué cobertura exige.' },
  { que: 'Extras', como: 'Humo, CO₂, pantalla o espuma: di cuáles quieres. No los trae todo el mundo.' },
];

const FECHAS = [
  { dia: '24 de junio', texto: 'San Juan cae en jueves. La verbena es la noche del miércoles.' },
  { dia: '15 de agosto', texto: 'La Asunción cae en domingo. Muchos pueblos querrán el mismo sábado: si es tu caso, llama ya.' },
  { dia: '16 de agosto', texto: 'San Roque, en lunes. Buena noche para una disco móvil: es más fácil encontrar una libre que el sábado.' },
  { dia: '8 de septiembre', texto: 'Cae en miércoles. Mira si las fiestas se pasan al fin de semana de antes o al de después.' },
];

const PASOS = [
  { titulo: 'Guarda varias', texto: 'En cada ficha del directorio, toca el «+» de la foto. Caben hasta ocho en «Mi evento», y puedes mezclar disco móviles, grupos y animadores.' },
  { titulo: 'Envía un solo formulario', texto: 'Fecha, pueblo, horas y cuánta gente esperáis. A cada profesional le llega su propia solicitud.' },
  { titulo: 'Compara lo mismo con lo mismo', texto: 'Te contestan directamente. Pide a todos las mismas horas y los mismos extras, y lleva los presupuestos a la comisión.' },
];

const CIUDADES = [
  ['Madrid', 'madrid'], ['Valencia', 'valencia'], ['Zaragoza', 'zaragoza'], ['Murcia', 'murcia'], ['Sevilla', 'sevilla'], ['Málaga', 'malaga'],
];

const FAQ = [
  { q: '¿Cuánto cuesta una disco móvil para una verbena?', a: `Depende del montaje. En las fiestas de Turégano (Segovia) de 2024, el ayuntamiento pagó ${TUREGANO.discoMovil} por una disco móvil y entre ${TUREGANO.macroDisco.replace('-', ' y ')} por una macro disco, sin IVA. Para una verbena pequeña, ${discoMovilTexto(6)}.` },
  { q: '¿Qué es mejor para una fiesta de pueblo, disco móvil u orquesta?', a: `Por precio, la disco móvil. En Turégano, en 2024, costó ${TUREGANO.discoMovil} y la orquesta más cara ${TUREGANO.orquesta}, sin IVA. La orquesta es un espectáculo con músicos en directo. También se pueden juntar: otra orquesta con disco móvil después costó ${TUREGANO.orquestaConDisco}.` },
  { q: '¿Qué incluye una disco móvil para verbena?', a: 'Lo normal es el DJ, el sonido, las luces y el montaje. El humo, el CO₂, la pantalla o el escenario dependen de cada empresa. Pide que lo pongan por escrito, junto con la potencia del equipo.' },
  { q: '¿Con cuánta antelación hay que contratarla?', a: 'Para agosto y los sábados, meses. Turégano publicó en febrero de 2024 el contrato de la música de sus fiestas de ese año y lo adjudicó en marzo. Para un día entre semana hay más margen.' },
  { q: '¿Quién paga los derechos de autor de la música?', a: 'Habla con la SGAE antes de cerrar el cartel y deja escrito quién se encarga. En la Comunitat Valenciana hay una tarifa plana anual para municipios de hasta 3.000 habitantes que también cubre las discotecas móviles.' },
  { q: '¿Hasta qué hora puede sonar la música en una verbena?', a: 'Lo decide cada ayuntamiento. La Ley del Ruido permite relajar los límites de forma temporal en actos culturales, religiosos o parecidos. Pide el horario por escrito y pásaselo a quien toque.' },
];

type Camino = 'organizo' | 'tengo';
const INDICE: { id: string; label: string; camino?: Camino }[] = [
  { id: 'cartel', label: 'Monta tu cartel' },
  { id: 'precio', label: 'Cuánto cuesta' },
  { id: 'elegir', label: '¿Disco móvil u orquesta?' },
  { id: 'firmar', label: 'Qué dejar por escrito' },
  { id: 'fechas', label: 'Fechas de 2027' },
  { id: 'comision', label: 'Si organizas las fiestas', camino: 'organizo' },
  { id: 'tuya', label: 'Si tienes disco móvil', camino: 'tengo' },
  { id: 'preguntas', label: 'Preguntas frecuentes' },
];

const articulo = {
  '@context': 'https://schema.org', '@type': 'Article', headline: TITULO, description: DESC,
  author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
  publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } },
  datePublished: '2026-06-10', dateModified: '2026-12-30', url: URL, image: `https://xpeak.es${FOTO}`, mainEntityOfPage: { '@type': 'WebPage', '@id': URL },
};
const migas = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
  { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
  { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
  { '@type': 'ListItem', position: 3, name: 'Disco móvil para verbenas', item: URL },
] };
const faqDatos = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };

const P = ({ children }: { children: ReactNode }) => <p className="text-lg leading-relaxed mb-5" style={{ color: '#222' }}>{children}</p>;
const A = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4">{children}</a>;
const Lista = ({ filas, color }: { filas: { que: string; como: string }[]; color: string }) => (
  <ol className="mb-6">{filas.map(f => (
    <li key={f.que} className="sm:grid grid-cols-[11rem_1fr] gap-6 py-4" style={{ borderTop: '1px solid #E7E2D6' }}>
      <span className="block text-xl font-black" style={{ color }}>{f.que}</span>
      <span className="block text-lg leading-relaxed" style={{ color: '#222' }}>{f.como}</span>
    </li>))}</ol>
);

export default function BlogDiscoMovilVerbenas() {
  const [camino, setCamino] = useState<Camino>('organizo');
  const irA = (id: string, c?: Camino) => {
    if (c) setCamino(c);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }));
  };

  const indice = (
    <nav aria-label="Índice del artículo" className="my-10 lg:my-0 py-1 pl-5" style={{ borderLeft: '4px solid #B3132B' }}>
      <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#B3132B' }}>En este artículo</p>
      <ul className="space-y-2.5">{INDICE.map(i => (
        <li key={i.id}><a href={`#${i.id}`} onClick={e => { e.preventDefault(); irA(i.id, i.camino); }} className="text-base lg:text-sm font-bold hover:underline underline-offset-4" style={{ color: '#161412' }}>{i.label}</a></li>
      ))}</ul>
    </nav>
  );

  return (
    <>
      <Helmet>
        <title>Disco Móvil para Verbenas y Fiestas de Pueblo: Precios 2027 | XPEAK</title>
        <meta name="description" content={DESC} />
        <link rel="canonical" href="https://xpeak.es/blog/disco-movil-verbenas-fiestas-pueblo" />
        <meta property="og:title" content={TITULO} />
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
            <p className="text-xs font-bold mb-5"><a href="/">XPEAK</a> › <a href="/contratar-disco-movil">Disco móvil</a> › <span>Verbenas</span></p>
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight leading-[1.1] mb-5">Disco móvil para verbenas y fiestas de pueblo: cuánto cuesta en 2027</h1>
            <p className="text-lg sm:text-xl leading-snug mb-6 max-w-xl">Lo que han pagado pueblos de verdad por su música, cuándo compensa la orquesta y qué dejar escrito antes de cortar la plaza.</p>
            <p className="text-sm font-bold">Por Daniel, fundador de XPEAK · Actualizado el <time dateTime="2026-12-30">30 de diciembre de 2026</time></p>
          </div>
          <figure className="relative order-first lg:order-none">
            <img src={FOTO} alt="Escenario de una orquesta gallega lleno de luces moradas y amarillas, con el público delante" className="block w-full h-80 sm:h-[30rem] lg:h-full lg:min-h-[32rem] lg:max-h-[40rem] object-cover" style={{ objectPosition: '50% 60%' }} />
            <figcaption className="absolute left-0 bottom-0 px-2 py-1 text-[10px]" style={{ background: 'rgba(0,0,0,.7)', color: '#fff' }}>La Panorama en Barrantes (Pontevedra). <a href={F.portada} target="_blank" rel="noopener noreferrer" className="underline">Adrián Estévez</a>, <a href={F.licencia} target="_blank" rel="noopener noreferrer" className="underline">CC BY-SA 4.0</a></figcaption>
          </figure>
        </header>

        <CartelFiestas articulo={RUTA} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <article className="min-w-0 pt-12 pb-20">
            <div className="sm:flex items-center gap-8 py-8 mb-12" style={{ borderTop: '4px solid #161412', borderBottom: '4px solid #161412' }}>
              <p className="text-5xl sm:text-6xl font-black whitespace-nowrap mb-3 sm:mb-0" style={{ color: '#B3132B' }}>{ALBOCASSER.discoOchoNoches}</p>
              <p className="text-lg leading-snug">por <Subrayado>ocho noches de disco móvil</Subrayado> en Albocàsser (Castellón), en agosto de 2023. En el mismo pueblo, una sola noche de orquesta con camión escenario costó {ALBOCASSER.orquestaNoche} en 2025. Los dos sin IVA. Fuente: <A href={ALBOCASSER.url}>contratos menores del ayuntamiento</A>.</p>
            </div>

            <h2 id="precio" className="text-2xl sm:text-3xl font-black mb-3 scroll-mt-4">Cuánto cuesta una disco móvil para una verbena</h2>
            <P>Una furgoneta con dos altavoces no es lo mismo que un escenario con pantalla. Por eso hay tanta diferencia. Son los últimos precios publicados, de 2024 y 2026: <Subrayado>todavía no hay contratos de 2027</Subrayado>.</P>
            <PreciosDj filas={PRECIOS} fuentes={['disco', 'pueblos', 'galicia']} />

            <h2 id="elegir" className="text-2xl sm:text-3xl font-black mt-14 mb-3 scroll-mt-4">¿Disco móvil, orquesta o las dos?</h2>
            <Lista filas={ELEGIR} color="#B3132B" />
            <figure className="my-10">
              <img src="/images/blog/verbena/charanga.jpg" alt="Una charanga con camisetas azules toca en una calle de piedra" loading="lazy" className="w-full h-64 sm:h-[28rem] object-cover" />
              <figcaption className="text-sm italic mt-2" style={{ color: '#4b5563' }}>Y de día, charanga: anima las calles sin escenario ni enchufe. Joselontxos, en San Sebastián. Foto: <A href={F.charanga}>Txapisotegi</A>, <A href={F.licencia}>CC BY-SA 4.0</A>.</figcaption>
            </figure>

            <h2 id="firmar" className="text-2xl sm:text-3xl font-black mt-14 mb-3 scroll-mt-4">Qué dejar por escrito</h2>
            <P>Lo normal es que entren el DJ, el sonido, las luces y el montaje. <Subrayado>Lo demás, pregúntalo.</Subrayado></P>
            <Lista filas={FIRMAR} color="#1D4ED8" />
            <DatoCurioso titulo="Hasta qué hora" color="#1D4ED8">No hay una hora única en España: la pone cada ayuntamiento.</DatoCurioso>
            <P>La <A href={F.ruido}>Ley del Ruido</A> deja relajar los límites durante unos días en actos culturales, religiosos o parecidos. Pide el horario firmado y pásaselo al DJ antes del día.</P>

            <h2 id="fechas" className="text-2xl sm:text-3xl font-black mt-14 mb-3 scroll-mt-4">Las fechas de 2027</h2>
            <P>Turégano publicó en <Subrayado>febrero</Subrayado> el contrato de la música de sus fiestas de 2024 y lo adjudicó en marzo. Si tu noche grande es un sábado de agosto, enero no es pronto.</P>
            <Lista filas={FECHAS.map(f => ({ que: f.dia, como: f.texto }))} color="#B3132B" />
            <FotoAncha src="/images/blog/verbena/cohete.jpg" alt="Un cohete sale disparado junto al mar al anochecer, con gente alrededor" pie="Cohetes en la noche de San Juan, en Tapia de Casariego (Asturias)." />
            <p className="text-sm -mt-8 mb-6" style={{ color: '#4b5563' }}>Foto: <A href={F.cohete}>Pedro M. Martínez Corada</A>, <A href={F.licencia}>CC BY-SA 4.0</A>.</p>

            <div className="lg:hidden">{indice}</div>

            <h2 className="text-3xl sm:text-4xl font-black mt-14 mb-4">¿De qué lado del escenario estás?</h2>
            <div className="flex gap-6 sm:gap-10 mb-8" role="tablist" style={{ borderBottom: '2px solid #E7E2D6' }}>
              {([
                { id: 'organizo', titulo: 'Organizo las fiestas', Icon: PartyPopper, color: '#B3132B' },
                { id: 'tengo', titulo: 'Tengo disco móvil', Icon: Speaker, color: '#1D4ED8' },
              ] as const).map(({ id, titulo, Icon, color }) => (
                <button key={id} type="button" role="tab" aria-selected={camino === id} aria-controls={`camino-${id}`}
                  onClick={() => { setCamino(id); void logEvent('cta_click', RUTA, `blog_verbenas camino ${id}`); }}
                  className="flex items-center gap-2 pb-3 -mb-[2px] text-lg sm:text-2xl font-black text-left"
                  style={{ color: camino === id ? color : '#6B7280', borderBottom: `6px solid ${camino === id ? color : 'transparent'}` }}><Icon size={22} className="hidden sm:block shrink-0" /> {titulo}</button>))}
            </div>

            {/* Los dos caminos van siempre en el HTML (Google los lee); solo se oculta uno. */}
            <div id="camino-organizo" role="tabpanel" hidden={camino !== 'organizo'}>
              <h2 id="comision" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">Tres presupuestos para la comisión, de una vez</h2>
              <ol className="mb-6">{PASOS.map((p, i) => (
                <li key={p.titulo} className="flex gap-5 py-4" style={{ borderTop: '1px solid #E7E2D6' }}>
                  <span className="text-4xl font-black leading-none w-7 shrink-0" style={{ color: '#B3132B' }}>{i + 1}</span>
                  <span>
                    <span className="block text-xl font-black mb-1">{p.titulo}</span>
                    <span className="block text-lg leading-relaxed" style={{ color: '#222' }}>{p.texto}</span>
                  </span>
                </li>))}</ol>
              <P><Subrayado>Si paga el ayuntamiento,</Subrayado> un servicio de menos de {CONTRATO_MENOR.tope} puede ir como <A href={CONTRATO_MENOR.url}>contrato menor</A>, que es más rápido. No vale partir uno grande en trozos para que quepa: pregunta en secretaría antes de cerrar nada.</P>
              <P>Con los derechos de autor pasa lo mismo, mejor antes que después. En la Comunitat Valenciana hay una <A href={F.sgae}>tarifa plana anual</A> para municipios de hasta 3.000 habitantes.</P>
              <div className="p-7 sm:p-10 my-10 text-center" style={{ background: '#B3132B', color: '#fff' }}>
                <p className="text-3xl font-black mb-5">¿Quién pone la música este año?</p>
                <a href="/directorio/disco-movil" onClick={() => trackBlogCtaClick({ component: 'inline', role: 'disco_org', href: '/directorio/disco-movil', article_path: RUTA })}
                  className="inline-block px-7 py-3.5 rounded-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>Ver disco móviles</a>
              </div>
              <p className="text-base font-bold mb-8">Por ciudad: {CIUDADES.map(([c, s], i) => (
                <span key={s}>{i > 0 && ' · '}<a href={`/contratar-disco-movil/${s}`} className="underline underline-offset-4" style={{ color: '#B3132B' }}>{c}</a></span>))}</p>
            </div>
            <div id="camino-tengo" role="tabpanel" hidden={camino !== 'tengo'}>
              <h2 id="tuya" className="text-2xl sm:text-3xl font-black mb-4 scroll-mt-4">Pónselo fácil a la comisión</h2>
              <P>Quien organiza las fiestas suele ser un vecino con poco tiempo, y tiene que enseñar tu presupuesto a otros. <Subrayado>Mándalo en una hoja:</Subrayado> horas, vatios, luces, qué enchufe necesitas y cuánto ocupa.</P>
              <P>Sube un vídeo de una plaza llena, de noche y con tu montaje entero. Y ofrece precio por varias noches: Consuegra pagó {CONSUEGRA.precio} por cinco días de ferias.</P>
              <P>Escribe en invierno. En febrero ya hay ayuntamientos sacando contratos, y en julio lo que queda son huecos.</P>
              <CtaProfesional slug="disco-movil" origen="blog" />
            </div>

            <h2 id="preguntas" className="text-2xl sm:text-3xl font-black mb-4 mt-12 scroll-mt-4">Preguntas frecuentes</h2>
            <div className="mb-8" style={{ borderTop: '1px solid #E7E2D6' }}>{FAQ.map(f => (
              <details key={f.q} className="py-4" style={{ borderBottom: '1px solid #E7E2D6' }}>
                <summary className="text-lg font-bold cursor-pointer">{f.q}</summary>
                <p className="text-base leading-relaxed mt-2" style={{ color: '#374151' }}>{f.a}</p>
              </details>))}</div>
            <p className="text-base mb-8">¿La fiesta es más pequeña? Mira la <a href="/blog/disco-movil-para-comuniones" className="font-bold underline">disco móvil para comuniones</a>.</p>
            <BlogAuthor />
            <BlogShare />
          </article>
          <aside className="hidden lg:block pt-12"><div className="sticky top-20">{indice}</div></aside>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><BlogRelatedPosts currentSlug={RUTA} tag="DJ" /></div>
        <FooterPublic />
      </div>
    </>
  );
}
