import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Search, Truck, Zap } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import { DatoCurioso, FotoAncha, Subrayado, VideoLigero } from '@/components/blog-dj/Piezas';
import Plancha from '@/components/blog-foodtruck/Plancha';
import { GraficoProvincias, TrucksXpeak } from '@/components/blog-foodtruck/Piezas';
import { logEvent } from '@/lib/track';

/**
 * Precio de un food truck, rehecho con el molde de revista (25 dic 2026).
 * Todos los precios salen de Bodas.net y llevan enlace; se quitaron los rangos sin fuente.
 */
const RUTA = '/blog/cuanto-cuesta-un-food-truck-para-evento';
const FICHAS = 'https://www.bodas.net/food-truck-y-mesas-dulces';
const medir = (que: string) => void logEvent('cta_click', RUTA, `blog_foodtruck ${que}`);

type Camino = 'busco' | 'soy';

const PUBLICADOS = [
  { nombre: 'Glotón', que: 'Hamburguesas smash', zona: 'Barcelona', desde: '650 €', invitados: '25 a 600', href: `${FICHAS}/gloton--e254937` },
  { nombre: 'Delicias y Sueños', que: 'Caravana y catering', zona: 'Madrid', desde: '400 €', invitados: 'No lo indica', href: `${FICHAS}/delicias-y-suenos-catering--e85112` },
  { nombre: 'AristoTrucks', que: 'Food truck', zona: 'Madrid', desde: '300 €', invitados: '50 a 600', href: `${FICHAS}/aristotrucks--e274015` },
  { nombre: 'La Canalla', que: 'Food truck', zona: 'Málaga', desde: '300 €', invitados: 'No lo indica', href: `${FICHAS}/la-canalla-foodtruck--e77723` },
  { nombre: 'Eventos con Sabor', que: 'Food truck', zona: 'Madrid', desde: '250 €', invitados: '50 a 800', href: `${FICHAS}/eventos-con-sabor--e282193` },
];

const FAQ = [
  { q: '¿Cuánto cuesta un food truck para un evento?', a: 'En bodas, la media que publica Bodas.net es de 789 € en Madrid, 799 € en Barcelona, 820 € en Sevilla y 595 € en Valencia, contando food trucks y mesas dulces. Los precios de partida de los food trucks consultados van de 250 a 650 €. El final depende del menú, los invitados, las horas y el desplazamiento.' },
  { q: '¿Cuánto cuesta un food truck para una boda de 100 invitados?', a: 'No hay una tarifa única. Como referencia, Glotón, un food truck de hamburguesas de Barcelona, parte de 650 € y trabaja de 25 a 600 invitados. Ese «desde» no es el precio para 100 personas: pide un presupuesto cerrado con tu número de invitados y tu menú.' },
  { q: '¿El food truck cobra por hora o por evento?', a: 'Lo habitual es un precio cerrado por servicio o un precio por persona. Las horas de más pueden ir aparte: Eventos con Sabor, por ejemplo, publica 30 € por hora extra. Pregunta cuántas horas entran antes de comparar.' },
  { q: '¿El desplazamiento está incluido?', a: 'Depende de cada food truck y de la distancia. Delicias y Sueños publica un transporte desde 50 € y Rousse52 cobra 350 € fuera de Barcelona, Tarragona y Gerona. Pide que aparezca en el presupuesto.' },
  { q: '¿Hace falta permiso para poner un food truck en mi evento?', a: 'Si es en la calle o en un espacio público, pregunta al ayuntamiento, porque cada municipio pone sus normas. En una finca o un jardín privado, confirma con el dueño que deja entrar el vehículo. En los dos casos, pide al food truck su registro sanitario y su seguro de responsabilidad civil.' },
  { q: '¿Un food truck o varios?', a: 'Con muchos invitados comiendo a la vez, dos food trucks reparten la cola y dan variedad. Si solo contratas uno, pregúntale cuántas raciones saca por hora.' },
];

const INDICE: { id: string; label: string; camino?: Camino }[] = [
  { id: 'plancha', label: 'Dales la vuelta' },
  { id: 'precio', label: 'El precio, en una cifra' },
  { id: 'ciudades', label: 'Por provincias' },
  { id: 'tarifas', label: 'Cinco tarifas publicadas' },
  { id: 'elegir', label: 'Qué preguntar antes', camino: 'busco' },
  { id: 'soy', label: 'Si tienes un food truck', camino: 'soy' },
  { id: 'preguntas', label: 'Preguntas frecuentes' },
];

const enlace = 'underline underline-offset-4';

export default function BlogFoodTruckPrecio() {
  const [camino, setCamino] = useState<Camino>('busco');

  useEffect(() => {
    if (window.location.hash === '#soy') setCamino('soy');
  }, []);

  const irA = (id: string, c?: Camino) => {
    if (c) setCamino(c);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }));
  };

  const url = `https://xpeak.es${RUTA}`;
  const foto = 'https://xpeak.es/images/blog/foodtruck/portada.jpg';
  const titulo = '¿Cuánto cuesta un food truck para tu evento? Precios 2026';
  const descripcion = 'Cuánto cuesta un food truck para una boda o un evento: 789 € de media en Madrid y 595 € en Valencia. Precios con su fuente y qué se paga aparte.';
  const structuredData = {
    '@context': 'https://schema.org', '@type': 'Article', headline: titulo, description: descripcion, image: foto,
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    datePublished: '2026-09-24', dateModified: '2026-12-25', url, mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  };
  const breadcrumb = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
      { '@type': 'ListItem', position: 3, name: titulo, item: url },
    ],
  };
  const faqStructured = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  const indice = (
    <nav aria-label="Índice del artículo" className="my-10 lg:my-0 py-1 pl-5" style={{ borderLeft: '4px solid #EA580C' }}>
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
        <title>¿Cuánto cuesta un food truck para un evento? Precios 2026 | XPEAK</title>
        <meta name="description" content={descripcion} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={titulo} />
        <meta property="og:description" content={descripcion} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content={foto} />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={foto} />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 max-w-7xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#D4AF37' }}>XPEAK</a>
          <a href="/auth?mode=register&role=food-truck" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
            style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>Unirse</a>
        </nav>
        <a href="/blog" className="block px-4 sm:px-6 lg:px-8 pb-2 max-w-7xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>

        <header className="grid lg:grid-cols-2" style={{ background: '#FFD84D' }}>
          <div className="flex flex-col justify-center px-5 sm:px-10 py-10 lg:py-8 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <p className="text-xs font-bold mb-5" style={{ color: '#161412' }}>
              <a href="/">XPEAK</a> › <a href="/contratar-food-truck">Contratar food truck</a> › <span>Precios 2026</span>
            </p>
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight leading-[1.1] mb-5" style={{ color: '#161412' }}>
              ¿Cuánto cuesta un food truck para tu evento?
            </h1>
            <p className="text-lg sm:text-xl leading-snug mb-6 max-w-xl" style={{ color: '#161412' }}>
              La cocina llega sobre ruedas, huele desde la entrada y todo el mundo acaba en la cola. Aquí tienes lo que se paga y lo que casi nadie pregunta.
            </p>
            <p className="text-sm font-bold" style={{ color: '#161412' }}>Por Daniel, fundador de XPEAK · 25 de diciembre de 2026 · 5 min</p>
          </div>
          <img src="/images/blog/foodtruck/portada.jpg" alt="Una cocinera atiende a la gente desde la ventana de un food truck azul con bombillas" width={1600} height={1066}
            className="w-full h-64 lg:h-full lg:min-h-[30rem] object-cover order-first lg:order-none" />
        </header>

        <Plancha articlePath={RUTA} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <article className="min-w-0 pt-12 pb-12">
            <p className="text-xl leading-relaxed mb-10 first-letter:float-left first-letter:text-7xl first-letter:font-black first-letter:leading-[0.85] first-letter:mr-3 first-letter:mt-1 first-letter:text-[#EA580C]" style={{ color: '#222' }}>
              Con un food truck no pagas solo la comida. Pagas una cocina que viaja, quien la lleva y un rato de plancha delante de tus invitados. Por eso <Subrayado>casi todos dan un precio «desde»</Subrayado>, y el final sale de cuatro cosas: el menú, la gente, las horas y los kilómetros.
            </p>

            <div id="precio" className="sm:flex items-center gap-8 py-8 mb-12 scroll-mt-4" style={{ borderTop: '4px solid #161412', borderBottom: '4px solid #161412' }}>
              <p className="text-7xl sm:text-8xl font-black tracking-tight leading-none whitespace-nowrap mb-4 sm:mb-0" style={{ color: '#DC2626' }}>789 €</p>
              <div>
                <p className="text-sm font-black mb-1">¿Cuánto cuesta un food truck?</p>
                <p className="text-lg leading-snug">Es <Subrayado>la media en una boda en Madrid</Subrayado>, según <a href="https://www.bodas.net/bodas/proveedores/food-truck-y-mesas-dulces/madrid" target="_blank" rel="noopener noreferrer nofollow" className={enlace}>Bodas.net</a>, que cuenta juntos food trucks y mesas dulces. El precio va de 191 a 1.766 €.</p>
              </div>
            </div>

            <div className="lg:hidden">{indice}</div>

            <GraficoProvincias />

            <FotoAncha src="/images/blog/foodtruck/furgoneta.jpg" alt="Furgoneta Citroën HY convertida en food truck de hamburguesas junto a una playa" pie="Una Citroën HY, la furgoneta clásica de los food trucks, vendiendo hamburguesas junto al mar en Dinard (Francia)." />

            <h2 id="tarifas" className="text-2xl sm:text-4xl font-black mt-14 mb-3 scroll-mt-4">Cinco tarifas publicadas</h2>
            <p className="text-lg leading-relaxed mb-6" style={{ color: '#222' }}>Son precios de partida que cada empresa enseña en su ficha. <Subrayado>«Desde» no es lo que vas a pagar</Subrayado>: es donde empieza la conversación.</p>
            <ul style={{ borderTop: '2px solid #161412' }}>
              {PUBLICADOS.map(p => (
                <li key={p.nombre} className="flex items-center justify-between gap-4 py-4" style={{ borderBottom: '1px solid #E7E2D6' }}>
                  <div className="min-w-0">
                    <a href={p.href} target="_blank" rel="noopener noreferrer nofollow" className="text-lg sm:text-xl font-black hover:underline underline-offset-4" style={{ color: '#161412' }}>{p.nombre}</a>
                    <p className="text-sm sm:text-base" style={{ color: '#4b5563' }}>{p.que}, {p.zona} · Invitados: {p.invitados}</p>
                  </div>
                  <p className="text-right whitespace-nowrap"><span className="block text-xs font-bold" style={{ color: '#4b5563' }}>desde</span><span className="text-2xl sm:text-4xl font-black" style={{ color: '#C2410C' }}>{p.desde}</span></p>
                </li>
              ))}
            </ul>
            <p className="text-xs mt-4" style={{ color: '#4b5563' }}>Fuente: fichas de cada empresa en Bodas.net, consultadas entre octubre y diciembre de 2026. No indican si el precio lleva IVA.</p>

            <DatoCurioso titulo="Ojo con los kilómetros" color="#DC2626">
              Traer el camión puede sumar 50 € o 350 €. Pregúntalo antes que el menú.
            </DatoCurioso>
            <p className="text-base leading-relaxed" style={{ color: '#222' }}>
              <a href={`${FICHAS}/delicias-y-suenos-catering--e85112`} target="_blank" rel="noopener noreferrer nofollow" className={enlace}>Delicias y Sueños</a> publica un transporte desde 50 €. <a href={`${FICHAS}/rousse52--e238202`} target="_blank" rel="noopener noreferrer nofollow" className={enlace}>Rousse52</a> cobra 350 € si sale de Barcelona, Tarragona y Gerona. Y la hora extra también cuenta: <a href={`${FICHAS}/eventos-con-sabor--e282193`} target="_blank" rel="noopener noreferrer nofollow" className={enlace}>Eventos con Sabor</a> la pone a 30 €.
            </p>
          </article>
          <aside className="hidden lg:block pt-12">
            <div className="sticky top-20">{indice}</div>
          </aside>
        </div>

        <TrucksXpeak alPulsar={medir} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20">
          <div className="grid lg:grid-cols-[1fr_1.4fr] gap-x-12 items-center">
            <div>
              <h2 className="text-2xl sm:text-4xl font-black mb-3">Hasta la alta cocina se sube a uno</h2>
              <p className="text-lg leading-relaxed" style={{ color: '#222' }}>Dabiz Muñoz montó el suyo en un aparcamiento de Madrid. En este vídeo prueban todas sus hamburguesas.</p>
            </div>
            <VideoLigero id="rGBJRa1JXyo" titulo="Probamos todas las hamburguesas de GOXO, el nuevo foodtruck de Dabiz Muñoz en Madrid" canal="Two On Trip" alVer={() => medir('video goxo')} />
          </div>

          <h2 className="text-3xl sm:text-4xl font-black mt-12 mb-4">¿Y tú quién eres?</h2>
          <div className="flex gap-5 sm:gap-10 mb-8" role="tablist" style={{ borderBottom: '2px solid #E7E2D6' }}>
            {([
              { id: 'busco', titulo: 'Busco food truck', Icon: Search, color: '#2563EB' },
              { id: 'soy', titulo: 'Tengo uno', Icon: Truck, color: '#047857' },
            ] as const).map(({ id, titulo: t, Icon, color }) => (
              <button key={id} type="button" role="tab" aria-selected={camino === id} aria-controls={`camino-${id}`}
                onClick={() => { setCamino(id); medir(`camino ${id}`); }} className="flex items-center gap-2 pb-3 -mb-[2px] text-lg sm:text-2xl font-black whitespace-nowrap"
                style={{ color: camino === id ? color : '#6B7280', borderBottom: `6px solid ${camino === id ? color : 'transparent'}` }}>
                <Icon size={24} /> {t}
              </button>
            ))}
          </div>

          {/* Los dos caminos van siempre en el HTML (Google los lee); solo se oculta uno. */}
          <div id="camino-busco" role="tabpanel" hidden={camino !== 'busco'}>
            <h2 id="elegir" className="text-2xl sm:text-3xl font-black mb-6 scroll-mt-4">Cinco preguntas antes de decir que sí</h2>
            <ol className="grid sm:grid-cols-2 gap-x-12 gap-y-7 mb-8">
              {[
                ['¿Cuántas raciones sacáis por hora?', 'Es la pregunta que decide la cola. Si no llegan, mejor dos food trucks que uno agobiado.'],
                ['¿Qué entra en ese precio?', 'Horas, personal, platos, servilletas, bebida y transporte. Todo por escrito.'],
                ['¿Cabe y puede entrar?', 'Mide el camino y la puerta de la finca. Pregunta también qué suelo necesita.'],
                ['¿Necesitáis enchufe?', 'Unos traen generador y otros piden una toma. Que lo hable con el sitio antes del día.'],
                ['¿Me enseñáis los papeles?', 'Registro sanitario y seguro de responsabilidad civil. Quien trabaja bien los enseña sin problema.'],
              ].map(([q, a], i) => (
                <li key={q} className="flex gap-4">
                  <span className="text-5xl font-black leading-none" style={{ color: '#2563EB' }}>{i + 1}</span>
                  <div>
                    <p className="text-xl font-black leading-tight mb-1">{q}</p>
                    <p className="text-base leading-relaxed" style={{ color: '#374151' }}>{a}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="text-base leading-relaxed" style={{ color: '#222' }}>¿Dudas entre food truck y catering? Mira <a href="/blog/catering-para-eventos-de-empresa" className={enlace}>cómo funciona el catering de empresa</a> o <a href="/blog/cuanto-cuesta-una-boda-en-espana" className={enlace}>cuánto cuesta una boda entera</a>.</p>
            <div className="rounded-3xl p-8 my-10 text-center" style={{ background: '#2563EB', color: '#fff' }}>
              <p className="text-2xl sm:text-3xl font-black mb-1">¿Ya tienes fecha?</p>
              <p className="text-base mb-5">Mira los food trucks de XPEAK y cuéntales tu evento.</p>
              <a href="/contratar-food-truck" onClick={() => medir('busco')} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black text-base" style={{ background: '#fff', color: '#1D4ED8' }}>
                <Zap size={17} /> Ver food trucks
              </a>
            </div>
          </div>

          <div id="camino-soy" role="tabpanel" hidden={camino !== 'soy'}>
            <h2 id="soy" className="text-2xl sm:text-3xl font-black mb-3 scroll-mt-4">Que tu ficha conteste antes de que llamen</h2>
            <p className="text-lg leading-relaxed mb-4" style={{ color: '#222' }}>
              Quien organiza compara varios a la vez. <Subrayado>Pon tu «desde», para cuánta gente cocinas y hasta dónde vas</Subrayado>, y te escribirá quien de verdad encaja contigo.
            </p>
            <p className="text-lg leading-relaxed" style={{ color: '#222' }}>
              Sigue por aquí: <a href="/blog/como-conseguir-eventos-food-truck" className={enlace}>cómo conseguir eventos con tu food truck</a> y <a href="/blog/donde-publicar-food-truck-eventos" className={enlace}>dónde publicarlo</a>.
            </p>
            <DatoCurioso titulo="Truco" color="#047857">Una foto con la ventana abierta y gente delante cuenta más que diez del camión aparcado.</DatoCurioso>
            <div className="rounded-3xl p-8 my-10 text-center" style={{ background: '#047857', color: '#fff' }}>
              <p className="text-2xl sm:text-3xl font-black mb-1">Pon tu food truck en XPEAK</p>
              <p className="text-base mb-5">Con tus fotos, tu carta y tu zona.</p>
              <a href="/auth?mode=register&role=food-truck" onClick={() => medir('soy')} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black text-base" style={{ background: '#fff', color: '#047857' }}>
                <Zap size={17} /> Crear mi perfil
              </a>
            </div>
          </div>

          <FotoAncha src="/images/blog/foodtruck/navidad.jpg" alt="Food truck rojo decorado de Navidad sobre una alfombra roja, visto desde arriba" pie="También en Navidad: un food truck en San Sebastián de los Reyes (Madrid), en diciembre de 2024." />

          <h2 id="preguntas" className="text-2xl sm:text-3xl font-black mb-4 mt-10 scroll-mt-4">Preguntas frecuentes</h2>
          <div className="mb-8" style={{ borderTop: '1px solid #E7E2D6' }}>
            {FAQ.map(f => (
              <details key={f.q} className="py-4" style={{ borderBottom: '1px solid #E7E2D6' }}>
                <summary className="text-lg font-bold cursor-pointer">{f.q}</summary>
                <p className="text-base leading-relaxed mt-2 max-w-4xl" style={{ color: '#374151' }}>{f.a}</p>
              </details>
            ))}
          </div>

          <p className="text-xs mt-6 leading-relaxed" style={{ color: '#4b5563' }}>
            Fotos de Wikimedia Commons, redimensionadas: <a href="https://commons.wikimedia.org/wiki/File:2022_-_Food_Summit_PO1_5628_(52472315136).jpg" target="_blank" rel="noopener" className="underline">portada</a>, Piaras Ó Mídheach / Web Summit (CC BY 2.0); <a href="https://commons.wikimedia.org/wiki/File:Citroen-HY-FoodTruck-Dinard-Plage-du-Prieure-byRundvald.jpg" target="_blank" rel="noopener" className="underline">Citroën HY</a>, Rundvald (CC BY-SA 4.0); <a href="https://commons.wikimedia.org/wiki/File:M-the-style-outlets-san-sebastian-de-los-reyes-diciembre-2024-i.jpg" target="_blank" rel="noopener" className="underline">Navidad</a>, MottaW (CC BY 4.0). Las de los food trucks de XPEAK son de cada uno de ellos.
          </p>
          <BlogAuthor />
          <BlogShare />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><BlogRelatedPosts currentSlug={RUTA} tag="Catering" /></div>
        <FooterPublic />
      </div>
    </>
  );
}
