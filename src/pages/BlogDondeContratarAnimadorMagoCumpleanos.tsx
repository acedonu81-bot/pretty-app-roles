import { Helmet } from 'react-helmet-async';
import { Check, PartyPopper } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogAnswerBox from '@/components/BlogAnswerBox';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import KomvoBanner from '@/components/dashboard/views/KomvoBanner';

/* 4 dic 2026, a partir del buscador de prompts de Geoptie ("¿Dónde puedo
   encontrar animadores para un cumpleaños infantil?" y "¿Qué webs recomiendas
   para contratar un mago para una fiesta?").
   Datos de XPEAK: /como-funciona (confirmados por Daniel). Precios: guías
   /blog/animadores-infantiles-comuniones-cumpleanos y
   /blog/mago-precio-eventos-espana. Si cambian allí, cambiar aquí.
   En dic 2026 hay pocos magos y animadores en XPEAK: el texto no promete
   oferta y explica qué hacer si no hay perfiles cerca. */

const PATH = '/blog/donde-contratar-animador-mago-cumpleanos';
const URL_ART = `https://xpeak.es${PATH}`;

const OPCIONES = [
  {
    nombre: 'Directorio de profesionales (como XPEAK)',
    pros: 'Ves precio orientativo, fotos y vídeos de fiestas reales y reseñas antes de escribir. Una solicitud llega a todos los de tu zona.',
    contras: 'Depende de cuántos animadores o magos haya cerca. El acuerdo y el pago se cierran directamente con ellos.',
  },
  {
    nombre: 'Empresas de animación infantil',
    pros: 'Packs cerrados (monitor, juegos, pintacaras, globoflexia) y, si alguien falla, suelen mandar a otra persona.',
    contras: 'Añaden su margen y no siempre sabes qué animador irá.',
  },
  {
    nombre: 'Ludotecas y locales de cumpleaños',
    pros: 'Sitio, merienda y animación en el mismo precio. No tienes que preparar nada en casa.',
    contras: 'Horarios y programa fijos; poca libertad para elegir animador o espectáculo.',
  },
  {
    nombre: 'Instagram y TikTok',
    pros: 'Ves cómo trabaja con niños de verdad.',
    contras: 'Hay que escribir a cada uno para saber precio y disponibilidad, y las reseñas no se pueden comprobar.',
  },
  {
    nombre: 'Recomendaciones de otros padres',
    pros: 'Mucha confianza: lo han visto en otro cumpleaños.',
    contras: 'Los buenos se reservan pronto y puede que no esté libre tu fecha.',
  },
];

const ANIMADOR_O_MAGO = [
  { t: 'Animador', d: 'Juegos, música, pintacaras y globoflexia durante 2 o 3 horas. Mantiene a los niños entretenidos toda la fiesta. Funciona bien de 3 a 8 años.' },
  { t: 'Mago', d: 'Un espectáculo de 45 a 60 minutos con los niños participando. Es el momento estrella de la fiesta y funciona muy bien a partir de 5 años.' },
  { t: 'Las dos cosas', d: 'Si la fiesta es larga: animador durante la fiesta y el mago como sorpresa en el centro.' },
];

const PRECIOS = [
  { servicio: 'Monitor y juegos (2 h, hasta 20 niños)', precio: '150-220 €' },
  { servicio: 'Espectáculo de magia (45-60 min)', precio: '200-400 €' },
  { servicio: 'Talleres temáticos (2 h, material incluido)', precio: '180-320 €' },
  { servicio: 'Gymkana y juegos al aire libre (3 h)', precio: '250-450 €' },
];

const CHECKLIST = [
  { t: 'Certificado de delitos sexuales', d: 'La ley exige el certificado negativo del Registro Central de Delincuentes Sexuales a quien trabaja con menores de forma habitual. Es normal pedirlo y un profesional lo tiene a mano.' },
  { t: 'Edad y número de niños', d: 'No se anima igual a niños de 3 años que de 9. Dile cuántos serán y de qué edades, y pregunta cuántos monitores lleva.' },
  { t: 'Qué incluye', d: 'Material, música, maquillaje, globos, regalos o diploma: confirma qué entra en el precio.' },
  { t: 'Espacio', d: 'En casa, en un parque o en un local: pregunta cuánto sitio necesita y si hace falta enchufe para la música.' },
  { t: 'Duración y hora de llegada', d: 'Deja claro cuándo llega, cuándo empieza y cuándo termina.' },
  { t: 'Señal y cancelación por escrito', d: 'Cuánto se adelanta y qué pasa si alguien se pone malo y hay que cambiar la fecha.' },
];

const FAQ = [
  { q: '¿Dónde puedo encontrar animadores para un cumpleaños infantil?', a: 'En directorios de profesionales como XPEAK, en empresas de animación infantil, en ludotecas y locales de cumpleaños que la incluyen, en Instagram o por recomendación de otros padres. En un directorio ves el precio orientativo y fotos de fiestas reales antes de escribir, y una sola solicitud llega a los animadores que están a menos de 150 km.' },
  { q: '¿Qué web recomiendas para contratar un mago para una fiesta?', a: 'Un directorio donde puedas ver vídeos del espectáculo, su precio orientativo y reseñas de fiestas reales, como XPEAK. Si en tu zona hay pocos magos, envía una solicitud con la fecha y el lugar: llega a todos los magos que están a menos de 150 km.' },
  { q: '¿Cuánto cuesta un animador o un mago para un cumpleaños?', a: 'En España, un monitor con juegos durante 2 horas (hasta 20 niños) cuesta entre 150 y 220 €, y un espectáculo de magia de 45 a 60 minutos, entre 200 y 400 €. Son rangos orientativos: cada profesional fija su tarifa.' },
  { q: '¿Qué tengo que pedirle a un animador infantil?', a: 'El certificado negativo del Registro Central de Delincuentes Sexuales, que la ley exige para trabajar con menores; qué incluye el precio; cuántos niños y de qué edades puede atender; cuánto espacio necesita, y las condiciones de señal y cancelación por escrito.' },
  { q: '¿XPEAK cobra a las familias?', a: 'No. Buscar, enviar solicitudes y hablar con los profesionales es gratis, y XPEAK no se queda con ningún porcentaje del precio. Quien paga es el profesional, con una suscripción mensual de 6,99 € o 14,99 € (Premium, cuyos perfiles salen primero).' },
];

export default function BlogDondeContratarAnimadorMagoCumpleanos() {
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Dónde contratar un animador o un mago para un cumpleaños (2027)',
    description: 'Dónde encontrar animadores y magos para un cumpleaños infantil: directorios, empresas de animación, ludotecas, redes y recomendaciones. Precios y qué pedir.',
    author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
    publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } },
    datePublished: '2026-12-04',
    dateModified: '2026-12-04',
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
      { '@type': 'ListItem', position: 3, name: 'Dónde contratar animador o mago para un cumpleaños', item: URL_ART },
    ],
  };
  const faqStructured = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  const celda = { borderBottom: '1px solid rgba(0,0,0,0.05)' };
  const enlace = 'font-bold underline decoration-dotted underline-offset-4';

  return (
    <>
      <Helmet>
        <title>Dónde contratar un animador o un mago para un cumpleaños (2027) | XPEAK</title>
        <meta name="description" content="Dónde encontrar animadores y magos para un cumpleaños infantil: directorios, empresas de animación, ludotecas, redes y recomendaciones. Precios y qué pedir." />
        <link rel="canonical" href={URL_ART} />
        <meta property="og:title" content="Dónde contratar un animador o un mago para un cumpleaños" />
        <meta property="og:description" content="Las 5 opciones, cuánto cuesta y qué pedirle antes de contratar." />
        <meta property="og:url" content={URL_ART} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#8B6A00' }}>XPEAK</a>
          <a href="/contratar-animador" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
            style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
            Ver animadores
          </a>
        </nav>

        <a href="/blog" className="block px-4 sm:px-6 pb-2 max-w-5xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
        <article className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-20 sm:pb-24">
          <div className="flex items-center gap-2 mb-4">
            <PartyPopper size={14} style={{ color: '#c2410c' }} />
            <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#c2410c' }}>Blog · Cumpleaños</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight mb-4 leading-tight">
            Dónde contratar un animador o un mago para un cumpleaños (2027)
          </h1>
          <p className="text-sm mb-8" style={{ color: '#555' }}>
            Daniel, fundador de XPEAK · 4 de diciembre de 2026 · 5 min de lectura
          </p>

          <p className="text-base leading-relaxed mb-6" style={{ color: '#222' }}>
            Para un cumpleaños infantil puedes buscar animador o mago en un directorio de profesionales, en una empresa de animación, en una ludoteca, en redes sociales o preguntando a otros padres. Te contamos qué ofrece cada opción, cuánto cuesta y qué pedir antes de contratar. Aviso: XPEAK es nuestra plataforma, y por eso explicamos también lo que cobra y sus límites.
          </p>

          <BlogAnswerBox
            question="¿Dónde puedo encontrar animadores o magos para un cumpleaños infantil?"
            answer="En directorios de profesionales como XPEAK, empresas de animación infantil, ludotecas y locales de cumpleaños, Instagram o por recomendación de otros padres. En un directorio ves precio orientativo y fotos de fiestas reales, y una solicitud llega a los profesionales a menos de 150 km. Un monitor con juegos cuesta 150-220 € (2 h) y un show de magia, 200-400 €."
          />

          <h2 className="text-xl font-black mb-4 mt-10">Las 5 opciones, comparadas</h2>
          <div className="overflow-x-auto mb-10 rounded-xl" style={{ border: '1px solid rgba(0,0,0,0.08)' }}>
            <table className="w-full text-xs min-w-[600px]">
              <thead>
                <tr style={{ background: 'rgba(0,0,0,0.04)' }}>
                  {['Opción', 'Ventajas', 'Inconvenientes'].map(h => (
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="text-xl font-black mb-4">¿Animador o mago?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-10">
            {ANIMADOR_O_MAGO.map(a => (
              <div key={a.t} className="p-4 rounded-xl" style={{ background: '#FFFDF7', border: '1px solid rgba(212,175,55,0.25)' }}>
                <p className="text-sm font-black mb-1" style={{ color: '#8B6A00' }}>{a.t}</p>
                <p className="text-sm leading-relaxed" style={{ color: '#333' }}>{a.d}</p>
              </div>
            ))}
          </div>

          <h2 className="text-xl font-black mb-4">Cuánto cuesta</h2>
          <p className="text-base mb-4 leading-relaxed" style={{ color: '#222' }}>
            Rangos habituales en España. Cada profesional fija su tarifa.
          </p>
          <div className="overflow-x-auto mb-3 rounded-xl" style={{ border: '1px solid rgba(0,0,0,0.08)' }}>
            <table className="w-full text-sm">
              <tbody>
                {PRECIOS.map(p => (
                  <tr key={p.servicio}>
                    <td className="px-4 py-3" style={celda}>{p.servicio}</td>
                    <td className="px-4 py-3 font-black whitespace-nowrap" style={{ ...celda, color: '#8B6A00' }}>{p.precio}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm mb-10" style={{ color: '#444' }}>
            Más detalle en <a href="/blog/animadores-infantiles-comuniones-cumpleanos" className={enlace} style={{ color: '#8B6A00' }}>precios de animadores infantiles</a> y <a href="/blog/mago-precio-eventos-espana" className={enlace} style={{ color: '#8B6A00' }}>cuánto cuesta un mago</a>.
          </p>

          <h2 className="text-xl font-black mb-4">Qué pedir antes de contratar</h2>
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
            <li>Entras en la ficha de un animador o un mago y pulsas <strong>Escríbele</strong>, o pulsas <strong>Pedir presupuesto</strong> para preguntar a varios. Dices la fecha, el lugar y el tipo de fiesta. El teléfono es opcional.</li>
            <li>La solicitud llega a los profesionales de ese servicio que están a menos de 150 km.</li>
            <li>Los que están libres pulsan <strong>Me interesa</strong> y te escriben por el chat.</li>
            <li>Habláis de precio y detalles, y cerráis el acuerdo en la propia conversación.</li>
          </ol>
          <p className="text-sm leading-relaxed mb-3" style={{ color: '#222' }}>
            <strong>Si en tu zona ves pocos perfiles,</strong> envía igualmente la solicitud: llega a todos los de ese servicio en 150 km, también a los que se acaban de dar de alta.
          </p>
          <p className="text-sm leading-relaxed mb-10" style={{ color: '#222' }}>
            <strong>Lo que cuesta:</strong> para las familias, nada, y XPEAK no se queda con ningún porcentaje del precio. Pagan los profesionales, con una suscripción de 6,99 € o 14,99 € al mes (Premium, cuyos perfiles salen primero). Antes de publicar un perfil revisamos su Instagram y sus trabajos y hablamos con él; solo puede dejar reseña quien ha cerrado un trabajo en XPEAK. <a href="/como-funciona#verificacion" className={enlace} style={{ color: '#8B6A00' }}>Ver los criterios</a>.
          </p>

          <p className="text-base font-black mb-2">¿Buscas sitio para el cumpleaños en Madrid?</p>
          <p className="text-sm mb-2" style={{ color: '#444' }}>XPEAK colabora con Komvo, que reserva locales para fiestas de grupo en Madrid.</p>
          <div className="mb-10"><KomvoBanner origen="blog" /></div>

          <h2 className="text-xl font-black mb-5">Preguntas frecuentes</h2>
          <div className="space-y-4 mb-12">
            {FAQ.map(faq => (
              <div key={faq.q} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.07)' }}>
                <p className="text-sm font-bold mb-2">{faq.q}</p>
                <p className="text-sm leading-relaxed" style={{ color: '#444' }}>{faq.a}</p>
              </div>
            ))}
          </div>

          <div className="p-6 rounded-2xl text-center mb-12" style={{ background: '#FBF3DD', border: '1px solid rgba(212,175,55,0.35)' }}>
            <p className="text-base font-black mb-2">¿Organizas un cumpleaños?</p>
            <p className="text-sm mb-4" style={{ color: '#444' }}>Mira animadores y magos con precio orientativo, o envía una solicitud a los de tu zona.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href="/contratar-animador" className="inline-flex items-center px-6 py-3 rounded-xl text-sm font-black transition-all hover:scale-105"
                style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>Ver animadores →</a>
              <a href="/contratar-mago" className="inline-flex items-center px-6 py-3 rounded-xl text-sm font-black transition-all hover:scale-105"
                style={{ background: '#fff', color: '#111', border: '2px solid #111' }}>Ver magos →</a>
            </div>
          </div>
          <BlogAuthor />
          <BlogShare />
        </article>
        <BlogRelatedPosts currentSlug={PATH} tag='Animador' />
        <FooterPublic />
        <BlogScrollCTA role="general" storageKey="xpeak_scrollcta_donde_animador" articlePath={PATH} />
      </div>
    </>
  );
}
