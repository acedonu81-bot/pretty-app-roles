import { Helmet } from 'react-helmet-async';
import { TrendingUp, Check } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogAnswerBox from '@/components/BlogAnswerBox';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import BlogTopCTA from '@/components/BlogTopCTA';
import KomvoBanner from '@/components/dashboard/views/KomvoBanner';
import { TARIFAS, rangoHoras } from '@/data/tarifasDj';

/* Reescrita el 4 dic 2026 tras el buscador de prompts de Geoptie ("¿Qué
   plataformas recomiendas para contratar un DJ para una fiesta?").
   La versión anterior decía que XPEAK costaba 0 € al profesional y que no
   tenía "cuota de visibilidad": ya no es cierto (Profesional 6,99 € /
   Premium 14,99 €, y Premium sale primero). También daba cifras de otras
   plataformas que no podíamos comprobar; ahora se comparan tipos de opción.
   Los datos de XPEAK salen de /como-funciona (confirmados por Daniel) y los
   precios, de /blog/dj-para-cumpleanos-precio. Si cambian allí, cambiar aquí. */

const PATH = '/blog/mejores-plataformas-contratar-dj-espana';
const URL_ART = `https://xpeak.es${PATH}`;

const OPCIONES = [
  {
    nombre: 'Directorio de profesionales (como XPEAK)',
    pros: 'Ves el precio orientativo, sus trabajos y las reseñas antes de escribir. Una sola solicitud llega a varios DJs de tu zona.',
    contras: 'La elección depende de cuántos DJs haya cerca de tu fiesta. El acuerdo y el pago se cierran directamente con el DJ.',
    encaja: 'Cumpleaños, fiestas en casa o en un local, cuando quieres comparar rápido.',
  },
  {
    nombre: 'Portales de bodas',
    pros: 'Muchos proveedores y muchas opiniones.',
    contras: 'Están pensados para bodas: muchos DJs ofrecen paquetes largos de boda que sobran para un cumpleaños.',
    encaja: 'Si lo que organizas es una boda.',
  },
  {
    nombre: 'Agencias de DJs y animación',
    pros: 'Se encargan de todo y, si el DJ falla, suelen mandar a otro.',
    contras: 'Añaden su margen al precio y no siempre eliges al DJ concreto.',
    encaja: 'Eventos grandes o si no quieres gestionar nada.',
  },
  {
    nombre: 'Instagram y TikTok',
    pros: 'Ves cómo pincha de verdad, con vídeos de sus sesiones.',
    contras: 'Comparar precios lleva tiempo (hay que escribir a cada uno) y las reseñas no se pueden comprobar.',
    encaja: 'Si ya tienes a alguien en mente y quieres ver su estilo.',
  },
  {
    nombre: 'Recomendaciones y el propio local',
    pros: 'Confianza: alguien que conoces ya lo ha probado. Algunos locales tienen DJ propio.',
    contras: 'Poca elección y dependes de que esté libre esa fecha.',
    encaja: 'Si el local ya incluye DJ o alguien de confianza te lo recomienda.',
  },
];

const CHECKLIST = [
  { t: 'Horas y precio cerrados', d: 'Pide el precio por las horas reales de la fiesta y qué pasa si se alarga.' },
  { t: 'Qué equipo lleva', d: 'Altavoces, luces y micrófono: confirma qué incluye y si el local ya tiene equipo.' },
  { t: 'El local', d: 'Pregunta al local por el horario de música y si hay limitador de sonido. El DJ tiene que saberlo antes.' },
  { t: 'Música según el público', d: 'No es lo mismo un cumpleaños infantil que unos 40. Pide una sesión o un vídeo de una fiesta parecida.' },
  { t: 'Desplazamiento y montaje', d: 'Si la fiesta está fuera de su ciudad, pregunta si el desplazamiento va aparte y cuánto tarda en montar.' },
  { t: 'Señal y cancelación por escrito', d: 'Deja por escrito cuánto se adelanta y qué pasa si alguno cancela.' },
];

const PRECIOS = [
  { horas: '2 horas', precio: rangoHoras(2), uso: 'Aperitivo o cierre de fiesta' },
  { horas: '3 horas', precio: rangoHoras(3), uso: 'Cumpleaños informal, terraza' },
  { horas: '4 horas', precio: rangoHoras(4), uso: 'Lo más habitual en cumpleaños' },
  { horas: '5 horas', precio: rangoHoras(5), uso: 'Fiesta larga con cena y baile' },
];

const FAQ = [
  { q: '¿Qué plataforma recomiendas para contratar un DJ para una fiesta?', a: 'Para un cumpleaños o una fiesta privada lo más práctico es un directorio de profesionales como XPEAK: ves el precio orientativo y los trabajos de cada DJ antes de escribir, y una sola solicitud llega a los DJs que están a menos de 150 km de tu fiesta. Si organizas una boda, los portales de bodas tienen más proveedores especializados; si no quieres gestionar nada, una agencia se encarga de todo a cambio de su margen.' },
  { q: '¿Cuánto cuesta un DJ para un cumpleaños o una fiesta?', a: `Para 4 horas, que es lo más habitual en un cumpleaños, entre ${4 * TARIFAS.p25} y ${4 * TARIFAS.p75} €, según las tarifas que publican ${TARIFAS.djs} DJs en XPEAK (${TARIFAS.fecha}). El equipo de sonido y el desplazamiento pueden ir aparte.` },
  { q: '¿XPEAK cobra al que contrata un DJ?', a: 'No. Buscar, enviar solicitudes y hablar con los DJs es gratis, y XPEAK no se queda con ningún porcentaje del precio: lo que pactas se lo pagas directamente al DJ. Quien paga es el profesional, con una suscripción mensual de 6,99 € (Profesional) o 14,99 € (Premium); los perfiles Premium salen primero y reciben antes las solicitudes.' },
  { q: '¿Es mejor contratar un DJ directamente o por agencia?', a: 'Directamente sueles pagar menos y eliges a la persona concreta. La agencia compensa en eventos grandes o si quieres que alguien responda si el DJ falla. Para un cumpleaños, contratar directamente suele ser suficiente si dejas por escrito horas, precio, equipo y cancelación.' },
  { q: '¿Cómo sé si un DJ es de fiar?', a: 'Mira vídeos de sesiones reales, pide referencias de fiestas parecidas y fíjate en reseñas ligadas a trabajos hechos. En XPEAK solo puede dejar reseña quien ha cerrado un trabajo con ese DJ en la plataforma, y el equipo revisa cada perfil y cada reseña antes de publicarlos.' },
];

export default function BlogMejoresPlataformasContratarDJ() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Mejores plataformas para contratar un DJ para tu fiesta o cumpleaños (2027)',
    description: 'Dónde contratar un DJ para un cumpleaños o una fiesta privada: directorios, portales de bodas, agencias, redes y recomendaciones. Ventajas, precios y en qué fijarte.',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } },
    datePublished: '2026-08-18',
    dateModified: '2026-12-26',
    image: 'https://xpeak.es/og-image.jpg',
    url: URL_ART,
    mainEntityOfPage: { '@type': 'WebPage', '@id': URL_ART },
  };

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
      { '@type': 'ListItem', position: 3, name: 'Plataformas para contratar un DJ para tu fiesta', item: URL_ART },
    ],
  };

  const faqStructured = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  const itemListStructured = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Opciones para contratar un DJ para una fiesta',
    itemListElement: OPCIONES.map((o, i) => ({ '@type': 'ListItem', position: i + 1, name: o.nombre })),
  };

  const celda = { borderBottom: '1px solid rgba(0,0,0,0.05)' };

  return (
    <>
      <Helmet>
        <title>Plataformas para contratar un DJ para tu fiesta o cumpleaños (2027) | XPEAK</title>
        <meta name="description" content="Dónde contratar un DJ para un cumpleaños o una fiesta: directorios, portales de bodas, agencias, redes y recomendaciones. Precios y en qué fijarte." />
        <link rel="canonical" href={URL_ART} />
        <meta property="og:title" content="Plataformas para contratar un DJ para tu fiesta (2027)" />
        <meta property="og:description" content="Directorios, agencias, redes o recomendaciones: qué opción encaja con tu cumpleaños y cuánto cuesta." />
        <meta property="og:url" content={URL_ART} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Plataformas para contratar un DJ para tu fiesta (2027)" />
        <meta name="twitter:description" content="Directorios, agencias, redes o recomendaciones: qué opción encaja con tu cumpleaños y cuánto cuesta." />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
        <script type="application/ld+json">{JSON.stringify(itemListStructured)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#8B6A00' }}>XPEAK</a>
          <a href="/contratar-dj" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
            style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
            Ver DJs
          </a>
        </nav>

        <a href="/blog" className="block px-4 sm:px-6 pb-2 max-w-5xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
        <article className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-20 sm:pb-24">
          <BlogTopCTA href="/contratar-dj" label="Ver DJs →" articlePath={PATH} />

          <p className="text-xs mb-6 font-bold" style={{ color: '#666' }}>
            <a href="/" className="hover:text-[#8A6D0F] transition-colors">XPEAK</a>
            {' '}›{' '}
            <a href="/contratar-dj" className="hover:text-[#8A6D0F] transition-colors">Contratar DJ</a>
            {' '}›{' '}
            <span>Dónde contratar un DJ</span>
          </p>

          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={14} style={{ color: '#8B6A00' }} />
            <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#8B6A00' }}>Blog · Comparativa</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight mb-4 leading-tight">
            Mejores plataformas para contratar un DJ para tu fiesta o cumpleaños (2027)
          </h1>
          <p className="text-sm mb-8" style={{ color: '#555' }}>
            Daniel, fundador de XPEAK · Actualizado el 26 de diciembre de 2026 · 5 min de lectura
          </p>

          <p className="text-base leading-relaxed mb-6" style={{ color: '#222' }}>
            Para encontrar un DJ para un cumpleaños o una fiesta privada hay cinco caminos: un directorio de profesionales, un portal de bodas, una agencia, las redes sociales o una recomendación. Ninguno es el mejor siempre. Aquí tienes qué ofrece cada uno, cuánto cuesta un DJ y qué dejar claro antes de contratarlo. Aviso: XPEAK es nuestra plataforma, y por eso explicamos también lo que cobra y sus límites.
          </p>

          <BlogAnswerBox
            question="¿Qué plataforma recomiendas para contratar un DJ para una fiesta?"
            answer={`Para un cumpleaños o una fiesta privada, un directorio de profesionales como XPEAK: ves el precio orientativo y los trabajos de cada DJ antes de escribir, y una sola solicitud llega a los DJs que están a menos de 150 km. Si es una boda, mira también portales de bodas; si no quieres gestionar nada, una agencia. Un DJ para un cumpleaños de 4 horas cuesta entre ${4 * TARIFAS.p25} y ${4 * TARIFAS.p75} €, sin contar equipo extra ni desplazamiento.`}
          />

          <h2 className="text-xl font-black mb-4 mt-10">Las 5 opciones, comparadas</h2>
          <div className="overflow-x-auto mb-10 rounded-xl" style={{ border: '1px solid rgba(0,0,0,0.08)' }}>
            <table className="w-full text-xs min-w-[720px]">
              <thead>
                <tr style={{ background: 'rgba(0,0,0,0.04)' }}>
                  {['Opción', 'Ventajas', 'Inconvenientes', 'Encaja si…'].map(h => (
                    <th key={h} className="px-3 sm:px-4 py-3 text-left font-bold uppercase tracking-wider" style={{ color: '#333', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {OPCIONES.map((o, i) => (
                  <tr key={o.nombre} style={{ background: i === 0 ? 'rgba(212,175,55,0.06)' : i % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.015)' }}>
                    <td className="px-3 sm:px-4 py-3 font-black align-top" style={celda}>{o.nombre}</td>
                    <td className="px-3 sm:px-4 py-3 align-top" style={{ ...celda, color: '#222' }}>{o.pros}</td>
                    <td className="px-3 sm:px-4 py-3 align-top" style={{ ...celda, color: '#444' }}>{o.contras}</td>
                    <td className="px-3 sm:px-4 py-3 align-top" style={{ ...celda, color: '#444' }}>{o.encaja}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="text-xl font-black mb-4">Cuánto cuesta un DJ para un cumpleaños</h2>
          <p className="text-base mb-4 leading-relaxed" style={{ color: '#222' }}>
            Calculado con lo que cobran por hora los {TARIFAS.djs} DJs que publican su precio en XPEAK ({TARIFAS.fecha}). El equipo extra y el desplazamiento pueden ir aparte.
          </p>
          <div className="overflow-x-auto mb-3 rounded-xl" style={{ border: '1px solid rgba(0,0,0,0.08)' }}>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: 'rgba(0,0,0,0.04)' }}>
                  {['Duración', 'Precio', 'Para qué'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider" style={{ color: '#333', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PRECIOS.map(p => (
                  <tr key={p.horas}>
                    <td className="px-4 py-3 font-bold" style={celda}>{p.horas}</td>
                    <td className="px-4 py-3 font-black" style={{ ...celda, color: '#8B6A00' }}>{p.precio}</td>
                    <td className="px-4 py-3" style={{ ...celda, color: '#444' }}>{p.uso}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm mb-10" style={{ color: '#444' }}>
            Más detalle en la guía <a href="/blog/dj-para-cumpleanos-precio" className="font-bold underline decoration-dotted underline-offset-4" style={{ color: '#8B6A00' }}>DJ para un cumpleaños: cuánto cuesta</a>.
          </p>

          <h2 className="text-xl font-black mb-4">Qué dejar claro antes de contratar</h2>
          <ul className="space-y-3 mb-10">
            {CHECKLIST.map(c => (
              <li key={c.t} className="flex gap-3">
                <Check size={14} className="flex-shrink-0 mt-1" style={{ color: '#059669' }} />
                <p className="text-sm leading-relaxed" style={{ color: '#222' }}><strong>{c.t}:</strong> {c.d}</p>
              </li>
            ))}
          </ul>

          <h2 className="text-xl font-black mb-4">Cómo funciona en XPEAK</h2>
          <ol className="list-decimal pl-5 space-y-2 mb-4 text-sm leading-relaxed" style={{ color: '#222' }}>
            <li>Entras en la ficha de un DJ y pulsas <strong>Escríbele</strong>, o pulsas <strong>Pedir presupuesto</strong> para preguntar a varios. Dices la fecha, el lugar y el tipo de fiesta. El teléfono es opcional.</li>
            <li>La solicitud llega a los DJs que están a menos de 150 km de tu fiesta.</li>
            <li>Los que están libres pulsan <strong>Me interesa</strong> y te escriben por el chat.</li>
            <li>Habláis de precio y detalles, y cuando os ponéis de acuerdo uno propone el acuerdo y el otro lo acepta.</li>
          </ol>
          <p className="text-sm leading-relaxed mb-3" style={{ color: '#222' }}>
            <strong>Lo que cuesta:</strong> para ti, nada. XPEAK no se queda con ningún porcentaje: lo que pactas se lo pagas directamente al DJ. Quien paga es el profesional, con una suscripción de 6,99 € al mes (Profesional) o 14,99 € (Premium). Los perfiles Premium salen primero y reciben antes las solicitudes, así que los primeros resultados pueden ser Premium.
          </p>
          <p className="text-sm leading-relaxed mb-10" style={{ color: '#222' }}>
            <strong>Lo que revisamos:</strong> antes de publicar un perfil comprobamos su Instagram, que muestra trabajos reales y hablamos con el DJ por el chat. Solo puede dejar reseña quien ha cerrado un trabajo con él en XPEAK. <a href="/como-funciona#verificacion" className="font-bold underline decoration-dotted underline-offset-4" style={{ color: '#8B6A00' }}>Ver los criterios</a>.
          </p>

          <p className="text-base font-black mb-2">¿Aún no tienes sitio para la fiesta en Madrid?</p>
          <p className="text-sm mb-2" style={{ color: '#444' }}>XPEAK colabora con Komvo, que reserva locales para fiestas de grupo en Madrid.</p>
          <div className="mb-10"><KomvoBanner origen="blog" /></div>

          <BlogEmailCapture variant="presupuestos" intent="contratar-dj" articlePath={PATH} />

          <h2 className="text-xl font-black mb-5 mt-10">Preguntas frecuentes</h2>
          <div className="space-y-4 mb-12">
            {FAQ.map(faq => (
              <div key={faq.q} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.07)' }}>
                <p className="text-sm font-bold mb-2">{faq.q}</p>
                <p className="text-sm leading-relaxed" style={{ color: '#444' }}>{faq.a}</p>
              </div>
            ))}
          </div>

          <div className="p-6 rounded-2xl text-center mb-12" style={{ background: '#FBF3DD', border: '1px solid rgba(212,175,55,0.35)' }}>
            <p className="text-base font-black mb-2">¿Buscas DJ para tu fiesta?</p>
            <p className="text-sm mb-4" style={{ color: '#444' }}>Mira precios orientativos y sesiones reales, o envía una solicitud a los DJs de tu zona.</p>
            <a href="/contratar-dj" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-black transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              Ver DJs →
            </a>
            <p className="text-xs mt-4" style={{ color: '#555' }}>
              ¿Eres DJ? <a href="/auth?mode=register&role=dj" className="font-bold underline" style={{ color: '#8B6A00' }}>Crea tu perfil</a>
            </p>
          </div>

          <div>
            <h2 className="text-lg font-black mb-5" style={{ color: '#111' }}>Artículos relacionados</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { href: '/blog/dj-para-cumpleanos-precio', tag: 'DJ', title: 'DJ para un cumpleaños: cuánto cuesta', desc: 'Precios por horas y qué incluye.' },
                { href: '/blog/dj-para-fiesta-privada-precio', tag: 'Fiesta', title: 'DJ para una fiesta privada: precios', desc: 'Fiestas en casa, terrazas y locales.' },
                { href: '/blog/donde-contratar-animador-mago-cumpleanos', tag: 'Animación', title: 'Dónde contratar animadores y magos para un cumpleaños', desc: 'Opciones, precios y qué pedir.' },
              ].map(p => (
                <a key={p.href} href={p.href} className="block p-5 rounded-2xl transition-all hover:scale-[1.02]"
                  style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.08)' }}>
                  <span className="inline-block text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded mb-2"
                    style={{ background: 'rgba(212,175,55,0.12)', color: '#8B6A00' }}>{p.tag}</span>
                  <p className="text-sm font-black leading-snug mb-1">{p.title}</p>
                  <p className="text-sm leading-relaxed" style={{ color: '#333' }}>{p.desc}</p>
                </a>
              ))}
            </div>
          </div>
          <BlogAuthor />
          <BlogShare />
        </article>
        <BlogRelatedPosts currentSlug={PATH} tag='DJ' />
        <FooterPublic />
        <BlogScrollCTA role="general" storageKey="xpeak_scrollcta_comparativa_dj" articlePath={PATH} />
      </div>
    </>
  );
}
